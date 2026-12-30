/** Indian phone numbers: the form shows +91 and the field holds the 10 digits after it. */
export const DIAL_CODE = "+91";
const MAX = 10;

const digitsOf = (v: string) => v.replace(/\D/g, "");

/** What the field holds after typing or pasting `raw`: at most 10 digits, without a +91, 91 or 0 in front. */
export function readPhone(raw: string) {
  let v = raw
    .replace(/[^\d+ ()-]/g, "")
    .replace(/(?!^)\+/g, "")
    .replace(/^\+91/, "")
    .replace(/^[ -]+/, "");
  // another country's code: left as it is, so it is marked wrong instead of being cut into a wrong number
  if (v.startsWith("+")) return v.slice(0, 20);
  const full = /^(?:91|0)(\d{10})$/.exec(digitsOf(v));
  if (full) return full[1];
  while (digitsOf(v).length > MAX) v = v.slice(0, -1);
  return v;
}

/** The number as it is checked and sent, "+91 98765 43210"; "" when nothing was entered. */
export function fullPhone(phone: string) {
  const v = phone.trim();
  if (!v) return "";
  const d = digitsOf(v);
  return !v.startsWith("+") && d.length === MAX ? `${DIAL_CODE} ${d.slice(0, 5)} ${d.slice(5)}` : `${DIAL_CODE} ${v}`;
}

/** Checks a number written by fullPhone. Returns the message to show, or "". */
export const phoneError = (full: string) =>
  /^\+91 [1-9]\d{4} \d{5}$/.test(full) ? "" : "Please enter a 10-digit number";
