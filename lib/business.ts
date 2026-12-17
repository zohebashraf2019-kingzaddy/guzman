// The single business record. Every contact surface reads from here.
export const BUSINESS = {
  name: "GZM Party Rentals",
  tagline: "Family-owned",
  city: "Reno, Nevada",
  serviceArea: ["Reno", "Sparks", "Northern Nevada"],
  phoneDisplay: "(775) 895-1228",
  phoneE164: "+17758951228",
  tel: "tel:+17758951228",
  sms: "sms:+17758951228",
  email: "gzmpartyrentals@icloud.com",
  facebook: "https://www.facebook.com/Gzmparty/",
  instagram: "https://www.instagram.com/gzmparty_rentals/",
  // Destination not yet verified, so the label stays neutral.
  google: "https://share.google/2HgBKwyFEq8r4eYMD",
  originalSite: "https://gzmpartyrentals.com",
  originalPolicy: "https://gzmpartyrentals.com/rental-policy/",
  timeZone: "America/Los_Angeles",
} as const;

/** Builds an sms: link with an encoded draft. iOS and Android both accept `?&body=`. */
export function smsHref(body: string) {
  return `${BUSINESS.sms}?&body=${encodeURIComponent(body)}`;
}

export function mailtoHref(subject: string, body: string) {
  return `mailto:${BUSINESS.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
}
