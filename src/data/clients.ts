/*
 * Client names for the "Clients include" strip.
 *
 * Only names with `confirmed: true` appear on the site.
 */

export interface Client {
	name: string;
	confirmed: boolean;
}

export const clients: Client[] = [
	{ name: 'Dean Gera', confirmed: true },
	{ name: 'Misco', confirmed: true },
	{ name: '4strength', confirmed: true },
	// Not shown yet: still to confirm whether the work was for the club or for
	// the GG Polo team (see the todo list in src/content/work/malta-polo-club.md).
	{ name: 'Malta Polo Club', confirmed: false },
	{ name: 'Solar Solutions', confirmed: true },
	{ name: 'Coffee Fellows', confirmed: true },
	{ name: 'Cult Rhea', confirmed: true },
	{ name: 'Propjeta Malta', confirmed: true },
];

/** The client names that may be shown, in the order above. */
export const confirmedClients = clients.filter((client) => client.confirmed);
