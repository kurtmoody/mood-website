/*
 * Client testimonials.
 *
 * Only testimonials with `confirmed: true` appear on the site. Set it to
 * true once the person, their company and the wording have been checked.
 * Quotes are used word for word: never shorten or reword one.
 */

export interface Testimonial {
	quote: string;
	name: string;
	/** The person's company, shown under their name. */
	role: string;
	confirmed: boolean;
}

export const testimonials: Testimonial[] = [
	{
		quote:
			"It's been a huge weight off my shoulders knowing we have a team that genuinely understands our vision and delivers consistently.",
		name: 'Nicole Gera',
		role: 'Dean Gera Salons',
		confirmed: true,
	},
	{
		quote:
			'Mood managed to bring my abstract ideas to life. They immediately hit the nail on the head with what I was looking for by taking in all of my ideas and focusing them into exactly what I needed.',
		name: 'Dale Camille',
		role: '4strength Gym',
		confirmed: true,
	},
	{
		// Not shown yet: the name and company still need to be confirmed as a match.
		quote:
			"Mood's web development expertise elevated our online sales and customer retention, leading to significant business growth.",
		name: 'Rebecca Gera',
		role: 'Misco',
		confirmed: false,
	},
];

/** The testimonials that may be shown, in the order above. */
export const confirmedTestimonials = testimonials.filter((testimonial) => testimonial.confirmed);
