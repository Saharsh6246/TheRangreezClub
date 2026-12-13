/**
 * The Rangrez Club · Google Sheet admin panel + confirmations.
 *
 * Paste this into the RESPONSES SHEET's script editor:
 *   open "The Rangrez Club · Registrations" → Extensions → Apps Script →
 *   delete what is there → paste this file → Save → choose "setUp" → Run.
 *
 * What it does:
 *   • Adds a "Workshops" tab: your admin panel. The website reads it.
 *   • Adds Verified / Pass ID / Status / WhatsApp columns to the responses.
 *   • When someone registers: gives them a pass ID and flags a reused UTR.
 *   • When you tick "Verified": emails them a confirmation, adds a one-click
 *     WhatsApp link, updates seats left, and takes full workshops out of the form.
 */

const CLUB = {
  name: 'The Rangrez Club',
  upiId: 'yourclub@okaxis', // ← your UPI ID (shown in the form's payment section)
  instagram: 'https://instagram.com/therangrezclub',
  contactNote: 'Questions? Just reply to this email or message us on Instagram.',
};

// Form question titles (must match the form).
const Q = {
  name: 'Full name',
  phone: 'Phone / WhatsApp number',
  email: 'Email',
  workshop: 'Which workshop?',
  seats: 'Number of seats',
  utr: 'UPI transaction ID / UTR',
};

// Extra columns this script adds to the responses tab.
const COL = { verified: 'Verified', passId: 'Pass ID', status: 'Status', whatsapp: 'WhatsApp' };

const WORKSHOPS_TAB = 'Workshops';
const WORKSHOP_HEADERS = [
  'Title', 'Subtitle', 'Status', 'Date', 'Time', 'Venue', 'City', 'Price',
  'Total seats', 'Booked (verified)', 'Seats left', 'Tag', 'Image', 'Note', 'Highlights',
];
const W = Object.fromEntries(WORKSHOP_HEADERS.map((h, i) => [h, i])); // header → index
const FORMULA_ROWS = 60;

// Starting workshops (same as the website). Edit them in the sheet afterwards.
const STARTING_WORKSHOPS = [
  ['Canvas Bedazzling Workshop', 'Our inaugural sparkle-on-canvas afternoon in Hyderabad', 'open',
    'Sunday, 27 December 2026', '2:00 PM – 5:00 PM', 'Venissa Cafe & Kitchen', 'Hyderabad', 1299, 20,
    'Inaugural Edition', '/images/workshop-bedazzle.jpg',
    'Customisations available — bring a reference or your own piece!',
    'Pre-primed artist canvas & mini wooden tabletop easel included\n' +
      'Curated tray of champagne gold, ruby, pearl & crystal rhinestones\n' +
      'Precision gold tweezers, studio adhesive & sealing coat\n' +
      'Guided placement layout + customisation tips for beginners'],
  ['Tote & Denim Bedazzling', 'Turn everyday fabric, jackets, or canvas totes into wearable sparkle', 'coming_soon',
    'January 2027 · Date Dropping Soon', '3:00 PM – 6:00 PM', 'Outdoor Courtyard · Hyderabad', 'Hyderabad', 1499, 18,
    'Series 02 · Waitlist Open', '/images/tote-bedazzle.jpg',
    'Upload a photo of the jacket, tote, or sneakers you want to gem!',
    'Heavy-weight canvas tote provided or bring your own denim piece\n' +
      'Wash-safe textile bonding & mixed-cut glass crystal packs\n' +
      'Custom motif stencils & monogram lettering support'],
  ['Textured Canvas & Coffee', 'Palette knives, impasto peaks & warm cafe conversations', 'coming_soon',
    'February 2027 · Date Dropping Soon', '11:00 AM – 2:00 PM', 'Partner Cafe · Jubilee Hills', 'Hyderabad', 1399, 22,
    'Series 03 · Waitlist Open', '/images/cafe-table.jpg',
    'Share your moodboard or colour inspo ahead of the session.',
    'Textured modeling paste, palette knives & stretched cotton canvas\n' +
      'Warm community table setup with zero prior painting experience needed\n' +
      'Take home a framed sculptural piece ready to hang'],
];

/* ───────────────────────── menu ───────────────────────── */

function onOpen() {
  SpreadsheetApp.getUi()
    .createMenu('🎨 Rangrez Club')
    .addItem('Sync form with Workshops tab', 'syncFormWithWorkshops')
    .addItem('Resend confirmation for selected row', 'resendForSelectedRow')
    .addSeparator()
    .addItem('Set up (first time only)', 'setUp')
    .addToUi();
}

/* ───────────────────────── setup ───────────────────────── */

function setUp() {
  const ss = SpreadsheetApp.getActive();
  const responses = getResponsesSheet_();
  const headers = headerMap_(responses);
  for (const title of Object.values(Q)) {
    if (!headers[title]) throw new Error(`The responses tab has no "${title}" column. Check the form question titles.`);
  }

  // 1. Extra columns on the responses tab.
  let lastCol = responses.getLastColumn();
  for (const title of Object.values(COL)) {
    if (!headers[title]) {
      lastCol += 1;
      responses.getRange(1, lastCol).setValue(title).setFontWeight('bold');
    }
  }
  const h = headerMap_(responses);
  const maxRows = Math.max(responses.getMaxRows(), 1000);
  responses.getRange(2, h[COL.verified], maxRows - 1, 1).insertCheckboxes();
  responses.getRange(1, h[COL.verified], 1, 4).setBackground('#fde68a');
  responses.setFrozenRows(1);

  // 2. Workshops tab (admin panel).
  let tab = ss.getSheetByName(WORKSHOPS_TAB);
  if (!tab) {
    tab = ss.insertSheet(WORKSHOPS_TAB, 0);
    tab.getRange(1, 1, 1, WORKSHOP_HEADERS.length).setValues([WORKSHOP_HEADERS]).setFontWeight('bold').setBackground('#fde68a');
    STARTING_WORKSHOPS.forEach((w, i) => {
      const row = i + 2;
      tab.getRange(row, 1, 1, 9).setValues([w.slice(0, 9)]);
      tab.getRange(row, W['Tag'] + 1, 1, 4).setValues([w.slice(9)]);
    });
    tab.setFrozenRows(1);
    tab.setColumnWidth(1, 240);
    tab.getRange(2, W['Status'] + 1, FORMULA_ROWS, 1).setDataValidation(
      SpreadsheetApp.newDataValidation().requireValueInList(['open', 'coming_soon', 'hidden'], true).build()
    );
    tab.getRange(2, W['Highlights'] + 1, FORMULA_ROWS, 1).setWrap(true);
  }

  // Booked = sum of seats of VERIFIED registrations for that title. Seats left = total − booked.
  const r = `'${responses.getName().replace(/'/g, "''")}'!`;
  const col = (title) => columnLetter_(h[title]);
  const formulas = [];
  for (let row = 2; row <= FORMULA_ROWS + 1; row++) {
    const booked =
      `=IF($A${row}="","",SUMPRODUCT((${r}$${col(Q.workshop)}$2:$${col(Q.workshop)}=$A${row})` +
      `*(${r}$${col(COL.verified)}$2:$${col(COL.verified)}=TRUE)` +
      `*IFERROR(VALUE(${r}$${col(Q.seats)}$2:$${col(Q.seats)}),0)))`;
    const left = `=IF($A${row}="","",MAX(0,$I${row}-$J${row}))`;
    formulas.push([booked, left]);
  }
  tab.getRange(2, W['Booked (verified)'] + 1, FORMULA_ROWS, 2).setFormulas(formulas).setBackground('#f3f4f6');

  // 3. Triggers (remove old copies first).
  ScriptApp.getProjectTriggers().forEach((t) => ScriptApp.deleteTrigger(t));
  ScriptApp.newTrigger('handleEdit').forSpreadsheet(ss).onEdit().create();
  ScriptApp.newTrigger('handleFormSubmit').forSpreadsheet(ss).onFormSubmit().create();

  syncFormWithWorkshops();
  SpreadsheetApp.getUi().alert(
    'All set! ✅\n\n' +
      '• Edit workshops in the "Workshops" tab (grey columns update by themselves).\n' +
      '• Tick "Verified" on a registration after checking its UTR → the guest gets an email.\n\n' +
      'Last step: File → Share → Publish to web → choose "Workshops" and "CSV" → Publish, ' +
      'and send that link to Claude for the website.'
  );
}

/* ───────────────────────── triggers ───────────────────────── */

/** Runs on every new registration. */
function handleFormSubmit(e) {
  const sheet = e.range.getSheet();
  const row = e.range.getRow();
  const h = headerMap_(sheet);
  if (!h[COL.verified]) return;

  sheet.getRange(row, h[COL.verified]).insertCheckboxes().uncheck();
  sheet.getRange(row, h[COL.passId]).setValue('RNG-' + Utilities.getUuid().slice(0, 6).toUpperCase());

  const utr = normaliseUtr_(sheet.getRange(row, h[Q.utr]).getValue());
  const others = sheet.getRange(2, h[Q.utr], Math.max(sheet.getLastRow() - 1, 1), 1).getValues()
    .map((v, i) => ({ utr: normaliseUtr_(v[0]), row: i + 2 }))
    .filter((x) => x.row !== row && x.utr && x.utr === utr);
  sheet.getRange(row, h[COL.status]).setValue(
    others.length ? `⚠️ UTR also used in row ${others.map((o) => o.row).join(', ')}` : 'Waiting for UTR check'
  );
}

/** Runs on every edit: a ticked "Verified" box, or a change in the Workshops tab. */
function handleEdit(e) {
  const sheet = e.range.getSheet();
  if (sheet.getName() === WORKSHOPS_TAB) {
    syncFormWithWorkshops();
    return;
  }
  if (!sheet.getFormUrl()) return;

  const h = headerMap_(sheet);
  if (e.range.getColumn() !== h[COL.verified] || e.range.getNumColumns() !== 1) return;

  for (let i = 0; i < e.range.getNumRows(); i++) {
    const row = e.range.getRow() + i;
    if (row < 2) continue;
    if (sheet.getRange(row, h[COL.verified]).getValue() === true) {
      const status = String(sheet.getRange(row, h[COL.status]).getValue());
      if (!status.startsWith('✅')) confirmRow_(sheet, row);
    }
  }
  syncFormWithWorkshops();
}

/* ───────────────────────── confirmation ───────────────────────── */

function confirmRow_(sheet, row) {
  const h = headerMap_(sheet);
  const get = (title) => sheet.getRange(row, h[title]).getValue();
  const name = String(get(Q.name)).trim();
  const email = String(get(Q.email)).trim();
  const title = String(get(Q.workshop)).trim();
  const seats = Number(get(Q.seats)) || 1;
  let passId = String(get(COL.passId)).trim();
  if (!passId) {
    passId = 'RNG-' + Utilities.getUuid().slice(0, 6).toUpperCase();
    sheet.getRange(row, h[COL.passId]).setValue(passId);
  }

  const w = findWorkshop_(title) || {};
  const details = [
    ['Pass ID', passId],
    ['Workshop', title],
    ['Date', w.date || ''],
    ['Time', w.time || ''],
    ['Venue', [w.venue, w.city].filter(Boolean).join(', ')],
    ['Seats', seats],
    ['Paid', w.price ? `₹${(Number(w.price) * seats).toLocaleString('en-IN')}` : ''],
  ].filter((d) => d[1] !== '');

  const firstName = name.split(' ')[0] || 'there';

  // 1. Email
  let statusText;
  try {
    const rows = details
      .map(([k, v]) => `<tr><td style="padding:4px 12px 4px 0;color:#7a4b3a">${k}</td><td style="padding:4px 0"><b>${escapeHtml_(String(v))}</b></td></tr>`)
      .join('');
    MailApp.sendEmail({
      to: email,
      name: CLUB.name,
      subject: `Your seat is confirmed ✨ ${title}`,
      htmlBody:
        `<div style="font-family:Georgia,serif;max-width:520px;color:#2b1a14">` +
        `<h2 style="color:#7a1f1f">Hi ${escapeHtml_(firstName)}, you're in! 🎨</h2>` +
        `<p>We've received your payment and your seat at <b>${escapeHtml_(title)}</b> is confirmed.</p>` +
        `<table style="border-collapse:collapse;margin:16px 0">${rows}</table>` +
        `<p>Please show this email (or your Pass ID) at the entrance.</p>` +
        `<p>${CLUB.contactNote}<br><a href="${CLUB.instagram}">${CLUB.instagram}</a></p>` +
        `<p>See you there!<br><b>${CLUB.name}</b></p></div>`,
    });
    statusText = `✅ Confirmed · email sent ${Utilities.formatDate(new Date(), Session.getScriptTimeZone(), 'd MMM, h:mm a')}`;
  } catch (err) {
    statusText = `⚠️ Verified, but the email failed: ${err.message}`;
  }
  sheet.getRange(row, h[COL.status]).setValue(statusText);

  // 2. One-click WhatsApp link with the message ready to send.
  const phone = whatsappNumber_(get(Q.phone));
  if (phone) {
    const text =
      `Hi ${firstName}! 🎨 Your seat at *${title}* is confirmed.\n` +
      details.map(([k, v]) => `${k}: ${v}`).join('\n') +
      `\n\nSee you there! – ${CLUB.name}`;
    const url = `https://wa.me/${phone}?text=${encodeURIComponent(text)}`;
    sheet.getRange(row, h[COL.whatsapp]).setFormula(`=HYPERLINK("${url}","Send WhatsApp ↗")`);
  }
}

function resendForSelectedRow() {
  const sheet = SpreadsheetApp.getActiveSheet();
  const row = sheet.getActiveRange().getRow();
  if (!sheet.getFormUrl() || row < 2) {
    SpreadsheetApp.getUi().alert('Select a registration row in the responses tab first.');
    return;
  }
  confirmRow_(sheet, row);
  SpreadsheetApp.getUi().alert('Confirmation sent again for row ' + row + '.');
}

/* ───────────────────────── form sync ───────────────────────── */

/**
 * Puts only open workshops with seats left into the form's dropdown, and
 * refreshes the price list in the form's Payment section.
 */
function syncFormWithWorkshops() {
  const tab = SpreadsheetApp.getActive().getSheetByName(WORKSHOPS_TAB);
  if (!tab) return;
  SpreadsheetApp.flush();
  const openWorkshops = readWorkshops_().filter((w) => w.status === 'open' && Number(w.seatsLeft) > 0);
  const open = openWorkshops.map((w) => w.title);

  const form = FormApp.openByUrl(getResponsesSheet_().getFormUrl());
  const item = form.getItems(FormApp.ItemType.LIST).find((i) => i.getTitle() === Q.workshop);
  if (!item) return;

  const payment = form.getItems(FormApp.ItemType.PAGE_BREAK).find((i) => i.getTitle() === 'Payment');
  if (payment && openWorkshops.length) {
    const prices = openWorkshops
      .map((w) => `• ${w.title}: ₹${Number(w.price).toLocaleString('en-IN')} per seat`)
      .join('\n');
    payment.asPageBreakItem().setHelpText(
      `Pay the total (price × seats) to ${CLUB.name}:\n${prices}\n\n` +
        `UPI ID: ${CLUB.upiId}\n` +
        'Scan the QR with GPay, PhonePe or Paytm. On a phone, copy the UPI ID into your UPI app instead.\n' +
        'After paying, enter the 12-digit UTR / UPI transaction ID below.'
    );
  }

  if (open.length) {
    item.asListItem().setChoiceValues(open);
    form.setAcceptingResponses(true);
  } else {
    form.setCustomClosedFormMessage('All our workshops are full right now. Follow us on Instagram for the next one! 🎨');
    form.setAcceptingResponses(false);
  }
}

/* ───────────────────────── helpers ───────────────────────── */

function getResponsesSheet_() {
  const sheet = SpreadsheetApp.getActive().getSheets().find((s) => s.getFormUrl());
  if (!sheet) throw new Error('No form responses tab found. Open the Sheet that is linked to the form.');
  return sheet;
}

/** { "Header title": columnNumber } for row 1. */
function headerMap_(sheet) {
  const lastCol = Math.max(sheet.getLastColumn(), 1);
  const map = {};
  sheet.getRange(1, 1, 1, lastCol).getValues()[0].forEach((v, i) => {
    const key = String(v).trim();
    if (key && !map[key]) map[key] = i + 1;
  });
  return map;
}

function readWorkshops_() {
  const tab = SpreadsheetApp.getActive().getSheetByName(WORKSHOPS_TAB);
  if (!tab || tab.getLastRow() < 2) return [];
  return tab.getRange(2, 1, tab.getLastRow() - 1, WORKSHOP_HEADERS.length).getValues()
    .filter((r) => String(r[W['Title']]).trim())
    .map((r) => ({
      title: String(r[W['Title']]).trim(),
      status: String(r[W['Status']]).trim().toLowerCase(),
      date: r[W['Date']] instanceof Date
        ? Utilities.formatDate(r[W['Date']], Session.getScriptTimeZone(), 'EEEE, d MMMM yyyy')
        : String(r[W['Date']]).trim(),
      time: String(r[W['Time']]).trim(),
      venue: String(r[W['Venue']]).trim(),
      city: String(r[W['City']]).trim(),
      price: r[W['Price']],
      seatsLeft: r[W['Seats left']],
    }));
}

function findWorkshop_(title) {
  return readWorkshops_().find((w) => w.title === title);
}

function normaliseUtr_(v) {
  return String(v || '').toUpperCase().replace(/\s+/g, '');
}

/** Indian numbers → 91XXXXXXXXXX for wa.me links. */
function whatsappNumber_(v) {
  let d = String(v || '').replace(/\D/g, '');
  if (d.length === 11 && d.startsWith('0')) d = d.slice(1);
  if (d.length === 10) d = '91' + d;
  return d.length >= 11 && d.length <= 15 ? d : '';
}

function columnLetter_(n) {
  let s = '';
  while (n > 0) {
    const m = (n - 1) % 26;
    s = String.fromCharCode(65 + m) + s;
    n = Math.floor((n - 1) / 26);
  }
  return s;
}

function escapeHtml_(s) {
  return s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}
