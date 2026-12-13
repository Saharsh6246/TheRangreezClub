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

## 5. When a workshop is full or changes

- **Full:** remove that workshop from the dropdown (or turn off
  *Accepting responses* if all are full), and set its `seatsLeft` to `0` in
  `src/data/workshops.ts`.
- **New workshop / new date / new price:** edit `src/data/workshops.ts` and add
  the same title to the dropdown.
