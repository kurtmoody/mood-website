/*
 * Site details in one place. The footer and the SEO/JSON-LD code read from
 * here, so a change to a phone number or link happens once.
 * The site's web address is not here: it is `site` in astro.config.mjs.
 */

export interface SocialLink {
	name: string;
	url: string;
}

/** The address in the parts that search engines expect (schema.org PostalAddress). */
const postalAddress = {
	streetAddress: 'New Street off Regional Road',
	addressLocality: 'Msida',
	postalCode: 'MSD 1111',
	/** Two-letter country code. */
	addressCountry: 'MT',
	countryName: 'Malta',
} as const;

export const site = {
	name: 'Mood',
	/** The logo as a plain image file in public/, for search engines. */
	logoPath: '/mood-logo.png',
	phone: '+356 9991 1386',
	/** One line, as shown in the footer. Built from the parts above. */
	address: `${postalAddress.streetAddress}, ${postalAddress.addressLocality} ${postalAddress.postalCode}, ${postalAddress.countryName}`,
	postalAddress,
	email: 'info@mood.mt',
	socials: [
		{ name: 'LinkedIn', url: 'https://www.linkedin.com/company/mood-malta' },
		{ name: 'Instagram', url: 'https://www.instagram.com/mood.malta/' },
		{ name: 'Facebook', url: 'https://www.facebook.com/mood.malta' },
		{ name: 'Behance', url: 'https://www.behance.net/moodmalta' },
	] satisfies SocialLink[],
} as const;

/** The phone number with no spaces, as machines expect it. */
export const phoneE164 = site.phone.replace(/\s+/g, '');

/** The phone number as a "tel:" link. */
export const phoneHref = `tel:${phoneE164}`;

/** The email address as a "mailto:" link. */
export const emailHref = `mailto:${site.email}`;
