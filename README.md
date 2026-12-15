# The Rangrez Club

A one-page website that shows the next workshop, a Google Form to register, and a Google Sheet to run it all.

## Set up once (about 15 minutes, on a computer)

Sign in as the club's Gmail first.

1. **Make the Sheet.** Open [sheets.new](https://sheets.new), then **Extensions → Apps Script**.
2. **Paste the script.** Delete what is there, paste all of [google-form/rangrez-club.gs](google-form/rangrez-club.gs), and press Save.
3. **Run it.** Choose `setUp` at the top, press **Run**, and allow access. On the "Google hasn't verified this app" screen press **Advanced**, then **Go to … (unsafe)**. Do not press the email address. It is your own script.
4. **Refresh the Sheet.** You now have the tabs Workshop, Website and Registrations, and a **🎨 Rangrez Club** menu. The form's edit link is in the Apps Script log.
5. **Add to the form by hand** (Google doesn't let scripts do this):
   - a **File upload** question for the photo of their art
   - in the Payment section, your **QR code** as an image
   - in the Payment section, a **File upload** question for the payment screenshot
6. **Fill in the Workshop tab**, including the UPI ID.
7. **Publish the Website tab only.** File → Share → **Publish to web** → choose **Website** (not "Entire document") and **Comma-separated values (.csv)** → Publish. Put that link in `WEBSITE_CSV_URL` in [src/lib/workshop.ts](src/lib/workshop.ts).
8. Set **Registrations** to **Open** and send one test registration.

If step 3 stops halfway, run `setUp` again. It carries on and never makes a second form.

## Everyday use

**Change the workshop:** edit the Workshop tab. The form changes at once and the website a few minutes later.

You can also edit the form's title and description. Keep the lines that start with `Date:`, `Time:` and `Venue:`. The Sheet picks this up within 5 minutes, then the website follows. The photo can only be changed in the Workshop tab.

**Someone registers:**

1. Open the Registrations tab and check their payment screenshot against your UPI app.
2. Tick **Approve**. A box opens.
3. Press **Send email**, **Open WhatsApp**, or both. WhatsApp opens with the message written; you press Send.

Closed the box? Click the person's row, then **🎨 Rangrez Club → Email or WhatsApp this person**.

**Next workshop:** **🎨 Rangrez Club → Start a new workshop**. Old registrations move to their own tab. Fill in the new details and set Registrations to Open.

## Where the photos go

Uploads are sorted in Google Drive by themselves: **The Rangrez Club → Art photos** and **The Rangrez Club → Payment proofs**. Keep a word like "payment" in the title of the payment screenshot question, so the script can tell the two apart. Links in the Sheet keep working.

## Good to know

- Approve on a computer. The box and the menu don't appear in the Sheets phone app.
- Only approved people use up seats. When seats run out, the form and website close by themselves.
- The Website tab is public. The UPI ID and people's details are never written there.
- File uploads need the person to be signed in to a Google account.
- A free Gmail account can send about 100 emails a day this way.

## For developers

`npm install`, `npm run dev`, `npm run build` (static site in `out/`). The paper images are made by `python tools/make-paper.py` (needs numpy, scipy, Pillow).
