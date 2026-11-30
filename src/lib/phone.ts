import { parsePhoneNumberFromString } from "libphonenumber-js";

export function normalizePhone(phone: string): string {
  const parsed = parsePhoneNumberFromString(phone.trim(), "CA");

  if (!parsed || !parsed.isValid()) {
    throw new Error("Enter a valid Canadian phone number.");
  }

  if (parsed.country !== "CA") {
    throw new Error("Phone number must be Canadian.");
  }

  return parsed.number;
}
