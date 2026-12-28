export const JEFF_PHONE_DISPLAY = "(813) 245-0015";
export const JEFF_PHONE_E164 = "+18132450015";
export const JEFF_SMS_HREF_BASE = `sms:${JEFF_PHONE_E164}`;
export const TEXT_DEFAULT_NOTE = "Interested in Residences at The Beachmaker";

export function buildJeffSmsHref(note: string, name?: string) {
  const intro = name?.trim()
    ? `Hi Jeff, this is ${name.trim()}. ${note.trim() || TEXT_DEFAULT_NOTE}`
    : `Hi Jeff — ${note.trim() || TEXT_DEFAULT_NOTE}`;
  return `${JEFF_SMS_HREF_BASE}?body=${encodeURIComponent(intro)}`;
}
