export const TEXT_CONTACT_NAME = "Mike Puma";
export const TEXT_PHONE_DISPLAY = "(813) 731-6171";
export const TEXT_PHONE_E164 = "+18137316171";
export const TEXT_SMS_HREF_BASE = `sms:${TEXT_PHONE_E164}`;
export const TEXT_DEFAULT_NOTE = "Interested in Residences at The Beachmaker";

/** Instant native SMS launch for mobile header / menu taps (iOS + Android). */
export const TEXT_INSTANT_SMS_HREF = `sms:${TEXT_PHONE_E164}?&body=${encodeURIComponent(
  "Hi Mike, I'm interested in The Beachmaker Residences.",
)}`;

export function buildTextSmsHref(note: string, name?: string) {
  const intro = name?.trim()
    ? `Hi Mike, this is ${name.trim()}. ${note.trim() || TEXT_DEFAULT_NOTE}`
    : `Hi Mike — ${note.trim() || TEXT_DEFAULT_NOTE}`;
  return `${TEXT_SMS_HREF_BASE}?&body=${encodeURIComponent(intro)}`;
}
