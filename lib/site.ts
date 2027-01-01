export const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL ?? 'https://bohemoai.com'

// Shared social-sharing image; relative paths resolve against metadataBase
export const OG_IMAGE = '/assets/banner.png'

/** Public contact and grievance address (Terms, Privacy, Guidelines). Set NEXT_PUBLIC_CONTACT_EMAIL to override. */
export const CONTACT_EMAIL = process.env.NEXT_PUBLIC_CONTACT_EMAIL ?? 'hello@bohemoai.com'

/** Named grievance officer for the IT Rules notice (Terms, Guidelines). Set NEXT_PUBLIC_GRIEVANCE_OFFICER. */
export const GRIEVANCE_OFFICER = process.env.NEXT_PUBLIC_GRIEVANCE_OFFICER ?? 'The Bohemo founder'

/** Date the legal pages were last changed. */
export const LEGAL_UPDATED = '1 January 2027'
