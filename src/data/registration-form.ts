/**
 * Google Form used for workshop registration, art photo upload and UPI payment.
 * See GOOGLE_FORM_SETUP.md for how to make the form and fill these in.
 */

/** The form's link, e.g. "https://docs.google.com/forms/d/e/1FAIpQL.../viewform". */
export const GOOGLE_FORM_URL =
  "https://docs.google.com/forms/d/e/1FAIpQLSdgvtC02YUiat81PQammSsuFLShEshpDg0nBCrsdtWtKBCtMw/viewform";

/**
 * Optional: the id of the form's "Which workshop?" question, e.g. "entry.123456789".
 * When set, the Register button of each workshop opens the form with that
 * workshop already chosen. The dropdown options must match the workshop titles
 * in src/data/workshops.ts exactly.
 */
export const WORKSHOP_QUESTION_ENTRY_ID = "entry.1224846273";

/** Link that opens the form, with the workshop pre-selected when possible. */
export function registrationLink(workshopTitle?: string): string | null {
  if (!GOOGLE_FORM_URL) return null;
  const url = new URL(GOOGLE_FORM_URL);
  if (workshopTitle && WORKSHOP_QUESTION_ENTRY_ID) {
    url.searchParams.set("usp", "pp_url");
    url.searchParams.set(WORKSHOP_QUESTION_ENTRY_ID, workshopTitle);
  }
  return url.toString();
}
