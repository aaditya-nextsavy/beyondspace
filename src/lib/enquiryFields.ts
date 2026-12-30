/**
 * Rules for the enquiry form's fields, shared by the form (EnquiryDrawer) and the API route.
 * clean*: what may be typed or pasted. fieldError: the message to show, or "" when the value is fine.
 */
import { phoneError } from "./phone";

export type CheckedField = "name" | "email" | "phone" | "city";
export const CHECKED_FIELDS: CheckedField[] = ["name", "email", "phone", "city"];

const letters = (v: string) => (v.match(/\p{L}/gu) ?? []).length;

/** Letters (any script), spaces, hyphens, apostrophes. iPhones type a curly apostrophe: made straight. */
const cleanName = (v: string) => v.replace(/[‘’]/g, "'").replace(/[^\p{L}\p{M} '-]/gu, "");
/** Letters (any script), spaces, hyphens. */
const cleanCity = (v: string) => v.replace(/[^\p{L}\p{M} -]/gu, "");

export const cleaners: Partial<Record<string, (v: string) => string>> = {
  name: cleanName,
  city: cleanCity,
};

/** Dots only between other characters, one @, and a domain ending of 2 letters or more. */
const EMAIL =
  /^(?=.{1,64}@)[a-z0-9_%+'-]+(\.[a-z0-9_%+'-]+)*@([a-z0-9]([a-z0-9-]*[a-z0-9])?\.)+([a-z]{2,63}|xn--[a-z0-9-]+)$/i;

export function fieldError(field: CheckedField, raw: string): string {
  const v = raw.trim();
  switch (field) {
    case "name":
      if (!v) return "Please enter your name";
      if (cleanName(v) !== v) return "Please use letters only";
      return letters(v) < 2 ? "Please enter at least 2 letters" : "";
    case "email":
      if (!v) return "Please enter your email";
      return EMAIL.test(v) ? "" : "Please enter a valid email";
    case "phone":
      return v ? phoneError(v) : ""; // with its country code: see fullPhone
    case "city":
      return !v || (cleanCity(v) === v && letters(v) >= 2) ? "" : "Please enter a valid city";
  }
}
