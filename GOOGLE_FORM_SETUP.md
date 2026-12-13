# Setting up the registration Google Form

The website's **Register** buttons open this form. Customers fill in their
details, upload a photo of the art they want to make, pay by UPI and enter
their transaction number (UTR). Every answer lands in a Google Sheet, and
every photo in your Google Drive.

## 1. Make a UPI QR code image

Open your UPI app (GPay / PhonePe / Paytm / your bank app) → **Receive money**
or **My QR** → save or screenshot the QR. Crop it so only the QR and your
name/UPI ID show.

## 2. Create the form

Go to **forms.google.com** → **Blank form**.
Title: `The Rangrez Club · Workshop Registration`

Add these questions in this order (tick **Required** where it says so):

| # | Question | Type | Required | Notes |
|---|---|---|---|---|
| 1 | Full name | Short answer | Yes | |
| 2 | Phone / WhatsApp number | Short answer | Yes | ⋮ → Response validation → Regular expression → *Matches* `^[0-9+ ]{10,14}$` |
| 3 | Email | Short answer | Yes | ⋮ → Response validation → Text → *Email* |
| 4 | Instagram handle | Short answer | No | |
| 5 | Which workshop? | Dropdown | Yes | Options must be **exactly**: `Canvas Bedazzling Workshop`, `Tote & Denim Bedazzling`, `Textured Canvas & Coffee` |
| 6 | Number of seats | Dropdown | Yes | Options: 1, 2, 3, 4 |
| 7 | Upload a photo of the art you want to make | **File upload** | Yes | Allow only *Image*, max 1 file, max size 10 MB |
| 8 | Anything else we should know? | Paragraph | No | |

Then add a **section** (the ☰ "Add section" icon) called **Payment** with:

- An **image** (the 🖼 icon): your UPI QR from step 1.
  Under it, a **title and description** (the "Tt" icon) such as:
  > Pay **₹1,299 per seat** to `yourclub@okaxis` (Tote & Denim: ₹1,499).
  > Scan the QR with any UPI app, then enter the UTR / UPI transaction ID below.
- Question 9: **UPI transaction ID / UTR** · Short answer · Required ·
  ⋮ → Response validation → Regular expression → *Matches* `^[A-Za-z0-9]{10,24}$`
- Question 10: **Payment screenshot** · File upload · Optional · Image, 1 file.

> **Note:** because of the file upload questions, Google asks customers to sign
> in with a Google account before they can submit. That's a Google rule.

## 3. Settings

- **Settings → Responses → Collect email addresses:** *Do not collect*
  (question 3 already asks).
- **Presentation → Confirmation message:**
  > Thank you! 🎨 We'll check your payment and confirm your seat on WhatsApp within 24 hours.
- **Responses tab → Link to Sheets** → *Create a new spreadsheet*.
  In that Sheet, add a column **Verified** and tick it after you match each
  UTR in your bank/UPI app.

## 4. Connect the form to the website

1. Click **Send** → the 🔗 link tab → copy the link (untick "Shorten URL").
   It looks like `https://docs.google.com/forms/d/e/1FAIpQL.../viewform`.
2. Open `src/data/registration-form.ts` and paste it into `GOOGLE_FORM_URL`.

### Optional: pre-select the workshop

So that "Register" on the Tote workshop opens the form with *Tote & Denim
Bedazzling* already chosen:

1. In the form editor: **⋮ (top right) → Get pre-filled link**.
2. Choose any workshop in question 5 → **Get link** → **Copy link**.
3. In the copied link, find the part like `entry.123456789=Canvas+Bedazzling...`.
   Copy just `entry.123456789` into `WORKSHOP_QUESTION_ENTRY_ID` in
   `src/data/registration-form.ts`.

## 5. Admin panel and automatic confirmations

The registrations Sheet becomes your admin panel. Set it up once:

1. **Add the two file-upload questions to the form first** (art photo, payment
   screenshot), so all form columns exist before the next step.
2. Open the Sheet **The Rangrez Club · Registrations** → **Extensions → Apps Script**.
3. Delete what's there, paste all of `google-form/sheet-automation.gs`.
   At the top, set `upiId` (and the Instagram link if different). Click 💾 Save.
4. Choose **setUp** in the function box → **▶ Run** → allow access
   (same "unverified app" screen as before: it's your own script).
5. Back in the Sheet: **File → Share → Publish to web** → first box:
   **Workshops**, second box: **Comma-separated values (.csv)** → **Publish** →
   copy the link. Only the Workshops tab is published; registrations stay private.
6. Paste that link into `WORKSHOPS_SHEET_CSV_URL` in `src/data/workshops-sheet.ts`
   (or send it to Claude).

### Day-to-day

| You want to… | Do this |
|---|---|
| Check a payment | Compare the row's UTR and amount with your bank/UPI app |
| Confirm a guest | Tick **Verified** → they get an email, the row gets a **Send WhatsApp ↗** link, seats left go down |
| Send the WhatsApp | Click **Send WhatsApp ↗** in the row → press Send in WhatsApp |
| Re-send an email | Select the row → menu **🎨 Rangrez Club → Resend confirmation** |
| Add a workshop | New row in **Workshops** (Title, Status `open`, Date, Time, Venue, Price, Total seats…). It appears on the website and in the form dropdown |
| Change date / price / venue | Edit the row. The site updates within ~5 minutes |
| Hide a workshop | Set Status to `hidden` |
| Announce one without bookings yet | Set Status to `coming_soon` |

Good to know:
- Grey columns (**Booked**, **Seats left**) are formulas. Don't type in them.
- When seats left reach 0, the workshop shows **Sold out** on the site and
  disappears from the form's dropdown. If every workshop is full, the form
  closes itself.
- A registration whose UTR was already used gets **⚠️ UTR also used in row …**
  in its Status column.
- Images: a path like `/images/tote-bedazzle.jpg`, or a Google Drive link to a
  photo shared as "Anyone with the link".
- Gmail lets the script send about 100 emails a day.
- Keep workshop titles the same in the Sheet once people have registered, as
  seat counting matches on the title.
