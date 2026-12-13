/**
 * The Rangrez Club · creates the workshop registration Google Form.
 *
 * How to use:
 *   1. Go to https://script.google.com → New project.
 *   2. Delete everything there, paste this whole file, and click Save (💾).
 *   3. Fill in CONFIG below (at least upiId).
 *   4. Pick "createRegistrationForm" in the function box at the top → Run.
 *      Allow access when Google asks (it needs to create a form and a sheet).
 *   5. Open "Execution log" at the bottom: it shows the form link, the
 *      entry id for the website, and the two questions to add by hand.
 */

const CONFIG = {
  // Your UPI ID, shown under the QR code.
  upiId: 'yourclub@okaxis',
  payeeName: 'The Rangrez Club',

  // Optional: upload your UPI QR image to Google Drive, open it, and copy the
  // id from its link (drive.google.com/file/d/THIS_PART/view). Leave '' to
  // add the QR image by hand later.
  qrDriveFileId: '',

  // Must match the titles on the website (src/data/workshops.ts) exactly.
  workshops: [
    { title: 'Canvas Bedazzling Workshop', priceInr: 1299 },
    { title: 'Tote & Denim Bedazzling', priceInr: 1499 },
    { title: 'Textured Canvas & Coffee', priceInr: 1399 },
  ],
  maxSeats: 4,
};

function createRegistrationForm() {
  const form = FormApp.create('The Rangrez Club · Workshop Registration');
  form
    .setDescription(
      'Create. Connect. Colour Outside. 🎨\n' +
        'Book your seat in 3 quick steps: your details → a photo of the art you want to make → pay by UPI.'
    )
    .setCollectEmail(false)
    .setProgressBar(true)
    .setAllowResponseEdits(false)
    .setConfirmationMessage(
      "Thank you! 🎨 We'll check your payment and confirm your seat on WhatsApp within 24 hours."
    );

  // ── Section 1: details ──────────────────────────────────────────────
  form.addTextItem().setTitle('Full name').setRequired(true);

  form
    .addTextItem()
    .setTitle('Phone / WhatsApp number')
    .setRequired(true)
    .setValidation(
      FormApp.createTextValidation()
        .setHelpText('Please enter a valid phone number (10 digits, may start with +91).')
        .requireTextMatchesPattern('^[0-9+ ]{10,14}$')
        .build()
    );

  form
    .addTextItem()
    .setTitle('Email')
    .setRequired(true)
    .setValidation(
      FormApp.createTextValidation()
        .setHelpText('Please enter a valid email address.')
        .requireTextIsEmail()
        .build()
    );

  form.addTextItem().setTitle('Instagram handle').setHelpText('Optional, e.g. @yourname');

  const workshopQuestion = form
    .addListItem()
    .setTitle('Which workshop?')
    .setChoiceValues(CONFIG.workshops.map((w) => w.title))
    .setRequired(true);

  const seatChoices = [];
  for (let i = 1; i <= CONFIG.maxSeats; i++) seatChoices.push(String(i));
  form.addListItem().setTitle('Number of seats').setChoiceValues(seatChoices).setRequired(true);

  form.addParagraphTextItem().setTitle('Anything else we should know?');

  // ── Section 2: payment ──────────────────────────────────────────────
  const priceLines = CONFIG.workshops
    .map((w) => `• ${w.title}: ₹${w.priceInr.toLocaleString('en-IN')} per seat`)
    .join('\n');

  form
    .addPageBreakItem()
    .setTitle('Payment')
    .setHelpText(
      `Pay the total (price × seats) to ${CONFIG.payeeName}:\n${priceLines}\n\n` +
        `UPI ID: ${CONFIG.upiId}\n` +
        'Scan the QR with GPay, PhonePe or Paytm. On a phone, copy the UPI ID into your UPI app instead.\n' +
        'After paying, enter the 12-digit UTR / UPI transaction ID below.'
    );

  if (CONFIG.qrDriveFileId) {
    const qr = DriveApp.getFileById(CONFIG.qrDriveFileId).getBlob();
    form.addImageItem().setImage(qr).setTitle(`Scan to pay – ${CONFIG.payeeName}`);
  }

  form
    .addTextItem()
    .setTitle('UPI transaction ID / UTR')
    .setRequired(true)
    .setHelpText('Found in your UPI app under the payment details.')
    .setValidation(
      FormApp.createTextValidation()
        .setHelpText('Please enter the UTR / transaction ID exactly as shown in your UPI app.')
        .requireTextMatchesPattern('^[A-Za-z0-9]{10,24}$')
        .build()
    );

  // ── Responses go to a Google Sheet ──────────────────────────────────
  const sheet = SpreadsheetApp.create('The Rangrez Club · Registrations');
  form.setDestination(FormApp.DestinationType.SPREADSHEET, sheet.getId());

  // Newer Google Forms start unpublished; publish it if this is supported.
  if (typeof form.setPublished === 'function') form.setPublished(true);

  // ── Info for the website ────────────────────────────────────────────
  const prefilled = form
    .createResponse()
    .withItemResponse(workshopQuestion.createResponse(CONFIG.workshops[0].title))
    .toPrefilledUrl();
  const entryMatch = prefilled.match(/entry\.\d+/);

  Logger.log('✅ Form created!');
  Logger.log('Edit the form here:  ' + form.getEditUrl());
  Logger.log('Responses sheet:     ' + sheet.getUrl());
  Logger.log('');
  Logger.log('Send these two to Claude for the website:');
  Logger.log('  GOOGLE_FORM_URL            = ' + form.getPublishedUrl());
  Logger.log('  WORKSHOP_QUESTION_ENTRY_ID = ' + (entryMatch ? entryMatch[0] : '(not found)'));
  Logger.log('');
  Logger.log('Still to do by hand (Google does not let scripts add file uploads):');
  Logger.log('  1. In section 1, after "Number of seats", add a File upload question:');
  Logger.log('     "Upload a photo of the art you want to make" · Required · Images only · 1 file · 10 MB');
  Logger.log('  2. In the Payment section, after the UTR question, add a File upload question:');
  Logger.log('     "Payment screenshot" · Optional · Images only · 1 file');
  if (!CONFIG.qrDriveFileId) {
    Logger.log('  3. In the Payment section, add your UPI QR with the 🖼 Add image button, above the UTR question.');
  }
  Logger.log('  Then click Preview (👁) to test it. If you see a "Publish" button, click it.');
}
