/**
 * The Rangrez Club: one script for the registration form, the Sheet and the website.
 *
 * Set up once (signed in as the club's Gmail):
 *   1. Make a blank Google Sheet. Extensions → Apps Script.
 *   2. Delete what is there, paste this whole file, Save.
 *   3. Choose "setUp" at the top → Run → allow access.
 *   4. Follow the steps in README.md.
 */

const CLUB = 'The Rangrez Club';

// Rows of the "Workshop" tab: [key, label, starting value, hint].
const FIELDS = [
  ['name', 'Workshop name', 'Canvas Bedazzling Workshop', ''],
  ['about', 'About', 'An easy, sparkly afternoon of art. No experience needed, just bring an idea.', 'One or two lines'],
  ['date', 'Date', 'Sunday, 27 December 2026', ''],
  ['time', 'Time', '2:00 PM – 5:00 PM', ''],
  ['venue', 'Venue', 'Venissa Cafe & Kitchen, Hyderabad', ''],
  ['photo', 'Photo link', '', 'Google Drive link, shared as "Anyone with the link"'],
  ['seats', 'Total seats', '20', 'Leave empty for no limit'],
  ['fee', 'Fee per person', '1299', 'Shown in the form and on the website. Leave empty to hide it'],
  ['upi', 'UPI ID', '', 'Shown only in the form, never on the website'],
  ['open', 'Registrations', 'Closed', 'Open or Closed'],
];
const FORM_FIELDS = ['name', 'about', 'date', 'time', 'venue']; // can also be edited in the form

const Q = { name: 'Full name', phone: 'WhatsApp number', email: 'Email' };
const COL = { approve: 'Approve', status: 'Status', whatsapp: 'WhatsApp' };
const FOLDER = { art: 'Art photos', payment: 'Payment proofs' }; // inside a Drive folder named after the club
const TAB = { workshop: 'Workshop', registrations: 'Registrations', website: 'Website' };

/* ───────────── menu ───────────── */

function onOpen() {
  SpreadsheetApp.getUi()
    .createMenu('🎨 Rangrez Club')
    .addItem('Email or WhatsApp this person', 'messageSelectedPerson')
    .addItem('Update website now', 'syncNow')
    .addSeparator()
    .addItem('Start a new workshop', 'startNewWorkshop')
    .addToUi();
}

/* ───────────── first-time setup ───────────── */

/** Safe to run again: it never makes a second form, it only finishes what is missing. */
function setUp() {
  const props = PropertiesService.getDocumentProperties();
  if (!props.getProperty('formId')) createEverything_(props);
  const ss = SpreadsheetApp.getActive();

  // Google adds the responses tab a moment later.
  let responses = null;
  for (let i = 0; i < 15 && !responses; i++) {
    SpreadsheetApp.flush();
    responses = findResponses_(SpreadsheetApp.openById(ss.getId()));
    if (!responses) Utilities.sleep(1000);
  }
  if (responses && responses.getName() !== TAB.registrations) responses.setName(TAB.registrations);

  // Bring labels and headings up to date if this Sheet was made by an older version.
  const tab = ss.getSheetByName(TAB.workshop);
  tab.getRange(1, 1, FIELDS.length, 1).setValues(FIELDS.map((f) => [f[1]]));
  tab.getRange(1, 3, FIELDS.length, 1).setValues(FIELDS.map((f) => [f[3]]));
  if (responses && responses.getLastRow() > 1) {
    const col = columns_(responses);
    Object.values(COL).forEach((title) => styleHeading_(responses.getRange(1, col[title])));
  }

  ScriptApp.getProjectTriggers().forEach((t) => ScriptApp.deleteTrigger(t));
  ScriptApp.newTrigger('handleEdit').forSpreadsheet(ss).onEdit().create();
  ScriptApp.newTrigger('handleFormSubmit').forSpreadsheet(ss).onFormSubmit().create();
  ScriptApp.newTrigger('syncNow').timeBased().everyMinutes(5).create();

  syncNow();
  withLock_(() => {
    Object.keys(FOLDER).forEach(folder_);
    if (responses) for (let row = 2; row <= responses.getLastRow(); row++) sortUploads_(responses, row);
  });
  Logger.log('All set! Go back to the Sheet and refresh the page.');
  Logger.log('Edit the form here: ' + form_().getEditUrl());
}

function createEverything_(props) {
  const ss = SpreadsheetApp.getActive();
  ss.rename(CLUB);

  // Workshop tab: the only place the club types.
  const tab = ss.insertSheet(TAB.workshop, 0);
  const rows = FIELDS.map(([, label, value, hint]) => [label, value, hint]);
  tab.getRange(1, 1, rows.length, 3).setNumberFormat('@').setValues(rows).setVerticalAlignment('middle').setWrap(true);
  tab.getRange(1, 1, rows.length, 1).setFontWeight('bold');
  tab.getRange(1, 2, rows.length, 1).setBackground('#fff4d6');
  tab.getRange(1, 3, rows.length, 1).setFontColor('#888888');
  tab.setColumnWidth(1, 150).setColumnWidth(2, 380).setColumnWidth(3, 320);
  valueCell_('open').setDataValidation(
    SpreadsheetApp.newDataValidation().requireValueInList(['Open', 'Closed'], true).setAllowInvalid(false).build()
  );

  // Website tab: written by this script and read by the website.
  const site = ss.insertSheet(TAB.website, 1);
  site.getRange('A:B').setNumberFormat('@');
  site.protect().setDescription('Filled in automatically').setWarningOnly(true);

  // The form.
  const form = FormApp.create(CLUB + ' registration');
  form.setCollectEmail(false).setAllowResponseEdits(false);
  form.setConfirmationMessage('Thank you! We will check your payment and confirm your seat soon.');
  const text = () => FormApp.createTextValidation();
  form.addTextItem().setTitle(Q.name).setRequired(true);
  form.addTextItem().setTitle(Q.phone).setRequired(true).setValidation(
    text().setHelpText('Please enter a valid phone number.').requireTextMatchesPattern('^[+]?[0-9 -]{10,16}$').build()
  );
  form.addTextItem().setTitle(Q.email).setRequired(true).setValidation(
    text().setHelpText('Please enter a valid email.').requireTextIsEmail().build()
  );
  const payment = form.addPageBreakItem().setTitle('Payment');
  form.setDestination(FormApp.DestinationType.SPREADSHEET, ss.getId());
  props.setProperties({ formId: form.getId(), paymentId: String(payment.getId()) });
}

/* ───────────── what happens automatically ───────────── */

/** Every 5 minutes: bring over anything that was changed in the form itself. */
function syncNow() {
  withLock_(() => {
    pullFromForm_();
    pushToForm_();
  });
}

/** A new registration arrived. */
function handleFormSubmit(e) {
  withLock_(() => {
    const sheet = e.range.getSheet();
    const row = e.range.getRow();
    const col = columns_(sheet);
    sheet.getRange(row, col[COL.approve]).insertCheckboxes();
    const left = seatsLeft_();
    sheet.getRange(row, col[COL.status]).setValue(
      left !== null && left <= 0 ? 'Check payment (no seats left)' : 'Check payment'
    );
    sortUploads_(sheet, row);
  });
}

/** Someone edited the Sheet. */
function handleEdit(e) {
  const sheet = e.range.getSheet();
  if (sheet.getName() === TAB.workshop) return syncNow();
  if (!sheet.getFormUrl()) return;

  const col = columns_(sheet);
  const first = e.range.getColumn();
  if (col[COL.approve] < first || col[COL.approve] > e.range.getLastColumn() || e.range.getRow() < 2) return;

  const approved = [];
  for (let row = e.range.getRow(); row <= e.range.getLastRow(); row++) {
    const status = sheet.getRange(row, col[COL.status]);
    const sent = String(status.getValue()).startsWith('Email sent');
    if (sheet.getRange(row, col[COL.approve]).getValue() === true) {
      approved.push(row);
      if (!sent) status.setValue('Approved, email not sent yet');
      addWhatsAppLink_(sheet, row, col);
    } else if (!sent) {
      status.setValue('Check payment');
    }
  }
  if (approved.length === 1) showMessageBox_(sheet, approved[0]);
  withLock_(pushToForm_);
}

/* ───────────── uploaded photos ───────────── */

/**
 * Moves one person's uploads into "Art photos" and "Payment proofs". Links in the Sheet keep working.
 * The payment question is the one that mentions paying; if none does, it is the last upload question.
 */
function sortUploads_(sheet, row) {
  try {
    const questions = form_().getItems()
      .filter((item) => item.getType() === FormApp.ItemType.FILE_UPLOAD)
      .map((item) => item.getTitle().trim());
    const named = questions.filter((title) => /pay|\bupi\b|receipt/i.test(title));
    const payment = named.length ? named : questions.slice(1).slice(-1);
    const col = columns_(sheet);
    questions.filter((title) => col[title]).forEach((title) => {
      const folder = folder_(payment.includes(title) ? 'payment' : 'art');
      const ids = String(sheet.getRange(row, col[title]).getValue()).match(/[-\w]{25,}/g) || [];
      ids.forEach((id) => moveFile_(id, folder));
    });
  } catch (err) {
    // A registration must never fail because of its photos.
    Logger.log(`Photos in row ${row} not sorted: ${err.message}`);
  }
}

function moveFile_(id, folder) {
  try {
    const file = DriveApp.getFileById(id);
    const parents = file.getParents();
    if (parents.hasNext() && parents.next().getId() === folder.getId()) return;
    file.moveTo(folder);
  } catch (err) {
    Logger.log(`File ${id} not moved: ${err.message}`); // for example, it was deleted
  }
}

/** The Drive folder for 'art' or 'payment'. Made again if someone deleted it; may be renamed or moved. */
function folder_(kind) {
  const open = (key, make) => {
    const props = PropertiesService.getDocumentProperties();
    const id = props.getProperty(key);
    if (id) {
      try {
        const folder = DriveApp.getFolderById(id);
        if (!folder.isTrashed()) return folder;
      } catch (err) {
        Logger.log(`Folder ${key} is gone, making a new one.`);
      }
    }
    const folder = make();
    props.setProperty(key, folder.getId());
    return folder;
  };
  return open(kind + 'Folder', () =>
    open('clubFolder', () => DriveApp.createFolder(CLUB)).createFolder(FOLDER[kind])
  );
}

/* ───────────── messages to a person ───────────── */

function messageSelectedPerson() {
  const sheet = SpreadsheetApp.getActiveSheet();
  const row = sheet.getActiveRange().getRow();
  if (!sheet.getFormUrl() || row < 2 || sheet.getRange(row, columns_(sheet)[COL.approve]).getValue() !== true) {
    SpreadsheetApp.getUi().alert('First click on an approved person in the Registrations tab.');
    return;
  }
  addWhatsAppLink_(sheet, row, columns_(sheet));
  showMessageBox_(sheet, row);
}

function showMessageBox_(sheet, row) {
  const p = person_(sheet, row);
  const data = JSON.stringify({ row: row, stamp: p.stamp }).replace(/</g, '\\u003c');
  const button =
    'display:block;width:100%;box-sizing:border-box;margin-top:10px;padding:13px;border:0;border-radius:8px;' +
    'font:bold 15px Arial;text-align:center;text-decoration:none;cursor:pointer;color:#fff;';
  const html =
    `<div style="font:15px/1.5 Arial;color:#222">` +
    `<p style="margin:0"><b>${esc_(p.name)}</b><br>${esc_(p.email)}</p>` +
    `<button id="mail" style="${button}background:#8a1316">${p.sent ? 'Send email again' : 'Send email'}</button>` +
    (p.whatsapp
      ? `<a href="${esc_(p.whatsapp)}" target="_blank" style="${button}background:#128c4a">Open WhatsApp</a>`
      : `<p>The phone number doesn't look right, so there is no WhatsApp button.</p>`) +
    `</div><script>
      const person = ${data};
      const mail = document.getElementById('mail');
      mail.onclick = () => {
        mail.disabled = true;
        mail.textContent = 'Sending…';
        google.script.run
          .withSuccessHandler(() => { mail.textContent = 'Email sent ✓'; })
          .withFailureHandler((err) => { mail.disabled = false; mail.textContent = 'Not sent. Try again'; alert(err.message); })
          .sendConfirmation(person.row, person.stamp);
      };
    </script>`;
  SpreadsheetApp.getUi().showModalDialog(
    HtmlService.createHtmlOutput(html).setWidth(340).setHeight(210),
    'Send the confirmation?'
  );
}

/** Called by the "Send email" button. */
function sendConfirmation(row, stamp) {
  const sheet = findResponses_(SpreadsheetApp.getActive());
  const p = person_(sheet, row);
  if (p.stamp !== stamp) throw new Error('The rows moved. Close this box and tick Approve again.');
  if (!p.approved) throw new Error('This person is not approved.');

  const w = workshop_();
  const lines = [['Workshop', w.name], ['Date', w.date], ['Time', w.time], ['Venue', w.venue]]
    .filter((l) => l[1] !== '');
  MailApp.sendEmail({
    to: p.email,
    name: CLUB,
    subject: 'Your seat is confirmed: ' + w.name,
    body: message_(p, w),
    htmlBody:
      `<div style="font:16px/1.6 Arial;color:#35100f;max-width:480px">` +
      `<h2 style="color:#8a1316">You're in, ${esc_(p.firstName)}!</h2><p>Your seat is confirmed.</p>` +
      `<p>${lines.map(([k, v]) => `${k}: <b>${esc_(v)}</b>`).join('<br>')}</p>` +
      `<p>See you there!<br>${CLUB}</p></div>`,
  });
  sheet.getRange(row, columns_(sheet)[COL.status]).setValue(
    'Email sent ✓ ' + Utilities.formatDate(new Date(), Session.getScriptTimeZone(), 'd MMM, h:mm a')
  );
}

function message_(p, w) {
  return (
    `Hi ${p.firstName}! Your seat is confirmed.\n\n` +
    [w.name, w.date, w.time, w.venue].filter(Boolean).join('\n') +
    `\n\nSee you there!\n${CLUB}`
  );
}

function addWhatsAppLink_(sheet, row, col) {
  const url = person_(sheet, row).whatsapp;
  if (!url) return;
  sheet.getRange(row, col[COL.whatsapp]).setRichTextValue(
    SpreadsheetApp.newRichTextValue().setText('Open WhatsApp').setLinkUrl(url).build()
  );
}

function person_(sheet, row) {
  const col = columns_(sheet);
  const get = (title) => sheet.getRange(row, col[title]).getValue();
  const p = {
    stamp: String(new Date(sheet.getRange(row, 1).getValue()).getTime()),
    name: String(get(Q.name)).trim(),
    email: String(get(Q.email)).trim(),
    approved: get(COL.approve) === true,
    sent: String(get(COL.status)).startsWith('Email sent'),
  };
  p.firstName = p.name.split(/\s+/)[0] || 'there';
  let phone = String(get(Q.phone)).replace(/\D/g, '');
  if (phone.length === 11 && phone[0] === '0') phone = phone.slice(1);
  if (phone.length === 10) phone = '91' + phone;
  p.whatsapp =
    phone.length >= 11 && phone.length <= 15
      ? `https://wa.me/${phone}?text=${encodeURIComponent(message_(p, workshop_()))}`
      : '';
  return p;
}

/* ───────────── new workshop ───────────── */

function startNewWorkshop() {
  const ui = SpreadsheetApp.getUi();
  const answer = ui.alert(
    'Start a new workshop?',
    'The current registrations move to their own tab, and registrations close until you set them to Open again.',
    ui.ButtonSet.YES_NO
  );
  if (answer !== ui.Button.YES) return;

  withLock_(() => {
    const ss = SpreadsheetApp.getActive();
    const sheet = findResponses_(ss);
    const count = sheet.getLastRow() - 1;
    if (count > 0) {
      const base = ('Old: ' + workshop_().name).slice(0, 80);
      let name = base;
      for (let i = 2; ss.getSheetByName(name); i++) name = `${base} (${i})`;
      const copy = sheet.copyTo(ss).setName(name);
      SpreadsheetApp.flush();
      if (copy.getLastRow() !== count + 1) throw new Error('The copy looks incomplete, so nothing was removed.');
      sheet.insertRowAfter(sheet.getLastRow());
      sheet.deleteRows(2, count);
    }
    valueCell_('open').setValue('Closed');
    pushToForm_();
  });
  ss_().setActiveSheet(ss_().getSheetByName(TAB.workshop));
  ui.alert('Ready! Fill in the new details here, then set Registrations to Open.');
}

/* ───────────── keeping Sheet, form and website the same ───────────── */

/** Copies changes made in the form (title, description, on/off switch) into the Workshop tab. */
function pullFromForm_() {
  const last = JSON.parse(PropertiesService.getDocumentProperties().getProperty('last') || 'null');
  if (!last) return;
  const now = readForm_(form_());
  FORM_FIELDS.forEach((key) => {
    if (now[key] !== undefined && now[key] !== last[key]) valueCell_(key).setValue(now[key]);
  });
  if (now.accepting !== last.accepting) valueCell_('open').setValue(now.accepting ? 'Open' : 'Closed');
}

/** Writes the Workshop tab to the form and to the Website tab. */
function pushToForm_() {
  SpreadsheetApp.flush();
  const w = workshop_();
  const form = form_();
  const left = seatsLeft_();
  const full = left !== null && left <= 0;
  const open = w.open === 'Open' && !full && w.name !== '';

  const set = (current, next, apply) => { if (current !== next) apply(next); };
  if (w.name) set(form.getTitle(), w.name, (v) => form.setTitle(v));
  set(form.getDescription(), description_(w), (v) => form.setDescription(v));

  const payment = form.getItemById(Number(PropertiesService.getDocumentProperties().getProperty('paymentId')));
  if (payment) {
    const help = [
      feeText_(w.fee),
      w.upi ? `UPI ID: ${w.upi}` : '',
      'Pay with any UPI app, then upload a screenshot of the payment.',
    ].filter(Boolean).join('\n');
    set(payment.getHelpText(), help, (v) => payment.setHelpText(v));
  }

  if (form.isAcceptingResponses() !== open) {
    if (open && typeof form.setPublished === 'function') form.setPublished(true);
    form.setAcceptingResponses(open);
  }
  if (!open) {
    // Google refuses this on a form that was never published. It is only a nicety, so carry on.
    try {
      form.setCustomClosedFormMessage(full ? 'This workshop is full. See you at the next one!' : 'Registrations are closed right now.');
    } catch (err) {
      Logger.log('Closed message not set: ' + err.message);
    }
  }
  PropertiesService.getDocumentProperties().setProperty('last', JSON.stringify(readForm_(form)));

  // No UPI ID or personal details here: this tab is public.
  const rows = [
    ['title', w.name],
    ['about', w.about],
    ['date', w.date],
    ['time', w.time],
    ['venue', w.venue],
    ['photo', w.photo],
    ['fee', feeText_(w.fee)],
    ['status', full ? 'full' : open ? 'open' : 'closed'],
    ['form', form.getPublishedUrl()],
  ];
  const range = ss_().getSheetByName(TAB.website).getRange(1, 1, rows.length, 2);
  if (JSON.stringify(range.getValues()) !== JSON.stringify(rows)) range.setValues(rows);
}

/** "450", "₹450" or "Rs. 450/-" → "₹450 per person". Words such as "Free" stay as they are. */
function feeText_(fee) {
  const number = fee.match(/\d[\d,]*(\.\d+)?/);
  if (!number) return fee;
  const amount = Number(number[0].replace(/,/g, ''));
  return amount ? `₹${amount.toLocaleString('en-IN')} per person` : 'Free';
}

/** "About", a blank line, then Date / Time / Venue lines. */
function description_(w) {
  const details = [['Date', w.date], ['Time', w.time], ['Venue', w.venue]]
    .filter((d) => d[1]).map((d) => d.join(': ')).join('\n');
  return [w.about, details].filter(Boolean).join('\n\n');
}

/** Reads the form back. A missing Date/Time/Venue line counts as "not changed". */
function readForm_(form) {
  const out = { name: form.getTitle().trim(), accepting: form.isAcceptingResponses() };
  const about = [];
  form.getDescription().split('\n').forEach((line) => {
    const m = line.match(/^\s*(date|time|venue)\s*:\s*(.*)$/i);
    if (m) out[m[1].toLowerCase()] = m[2].trim();
    else about.push(line);
  });
  out.about = about.join('\n').trim();
  return out;
}

/* ───────────── helpers ───────────── */

function ss_() {
  return SpreadsheetApp.getActive();
}

function form_() {
  return FormApp.openById(PropertiesService.getDocumentProperties().getProperty('formId'));
}

function findResponses_(ss) {
  return ss.getSheets().find((s) => s.getFormUrl()) || null;
}

function valueCell_(key) {
  return ss_().getSheetByName(TAB.workshop).getRange(FIELDS.findIndex((f) => f[0] === key) + 1, 2);
}

function workshop_() {
  const values = ss_().getSheetByName(TAB.workshop).getRange(1, 2, FIELDS.length, 1).getDisplayValues();
  return Object.fromEntries(FIELDS.map((f, i) => [f[0], values[i][0].trim()]));
}

/** Total seats minus approved people, or null when there is no limit. */
function seatsLeft_() {
  const total = workshop_().seats;
  if (total === '' || isNaN(Number(total))) return null;
  const sheet = findResponses_(ss_());
  if (!sheet || sheet.getLastRow() < 2) return Number(total);
  const col = columns_(sheet);
  const approved = sheet.getRange(2, col[COL.approve], sheet.getLastRow() - 1, 1).getValues()
    .filter((r) => r[0] === true).length;
  return Number(total) - approved;
}

/** { "Column title": number }. Adds Approve / Status / WhatsApp if they are missing. */
function columns_(sheet) {
  const titles = sheet.getRange(1, 1, 1, sheet.getLastColumn()).getValues()[0].map((t) => String(t).trim());
  Object.values(COL).forEach((title) => {
    if (titles.includes(title)) return;
    titles.push(title);
    styleHeading_(sheet.getRange(1, titles.length).setValue(title));
  });
  const map = {};
  titles.forEach((t, i) => { if (t && !map[t]) map[t] = i + 1; });
  return map;
}

function styleHeading_(cell) {
  cell.setFontWeight('bold').setBackground('#fff4d6').setFontColor('#35100f');
}

function withLock_(work) {
  const lock = LockService.getDocumentLock();
  lock.waitLock(25000);
  try {
    work();
    SpreadsheetApp.flush();
  } finally {
    lock.releaseLock();
  }
}

function esc_(s) {
  return String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}
