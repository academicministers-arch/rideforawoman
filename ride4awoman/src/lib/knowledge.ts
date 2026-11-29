import "server-only";
import { eq } from "drizzle-orm";
import { db } from "@/lib/db/client";
import { settings } from "@/lib/db/schema";
import { CONTACT } from "@/lib/contact";

/**
 * Verified facts the support assistant may use. Only information published by
 * Ride 4 a Woman belongs here. The admin can edit this in Settings.
 */
export const DEFAULT_KNOWLEDGE = `ABOUT
Ride 4 a Woman is a women-focused guesthouse and restaurant close to Bwindi's gorilla trekking headquarters in Uganda, offering an authentic Ugandan experience. Income from guests supports the women and families of Bwindi: jobs and new skills, safe drinking water, solar power for homes without electricity, and microcredit for local business development.

CONTACT
Phone and WhatsApp: ${CONTACT.whatsappInternational} (WhatsApp link: ${CONTACT.whatsappUrl}). Second phone: ${CONTACT.secondPhone}.
Email: ${CONTACT.email}
Location: ${CONTACT.location}
Postal address: ${CONTACT.postal}
Website: ${CONTACT.website}

ABOUT THE ORGANISATION
Ride 4 a Woman is a Ugandan NGO in Bwindi supporting women facing poverty, HIV, domestic violence, single motherhood, widowhood and lack of schooling. About 60 women come every day to work. Projects: employing women, microfinance, children sponsorship, safe water, light a home (solar), agriculture, goats programme, building a home, primary school (new). Guest activities: traditional cooking, basket weaving, pedal sewing, Bakiga dance, biking community tour, visiting a woman's home. A shop sells handmade products; visitors can donate or volunteer.

ACCOMMODATION
Guests are welcomed with hot towels and fresh passion juice before being shown to their accommodation. Rooms have canopy mosquito nets and African print cushions. There is a veranda and gardens to relax in. Named accommodation includes Noel's Cottage and a house named after Mwebesa. Guests can eat local food in the on-site restaurant during their stay.
The guesthouse is on the doorstep of Bwindi Impenetrable Forest, home of Uganda's mountain gorillas. Room types, prices and availability are NOT published here: guests must contact the reservation desk (WhatsApp or phone). Never quote fees, deposits or cancellation terms.

RESTAURANT
Traditional local food cooked in a charcoal kitchen. Local tea and coffee with service all day. Continental food is also possible. Meals can be adapted to needs: vegetarian, vegan, gluten free and allergens. A small bar with wine, beer and a selection of spirits. Engagi Cafe is also available. To dine in the dining area, guests should make a reservation through the reservation desk. Menu prices and opening hours are NOT published here.

FEEDBACK
Guests can share feedback on the website: Accommodation feedback and Restaurant feedback forms (name is optional, takes a few minutes). Feedback is reviewed by the management team.

SUPPORT
For anything urgent, guests can call ${CONTACT.whatsappInternational}. For other questions they can WhatsApp the same number or email ${CONTACT.email}.`;

export async function getKnowledge() {
  const [row] = await db.select().from(settings).where(eq(settings.key, "ai_knowledge")).limit(1);
  return row?.value?.trim() || DEFAULT_KNOWLEDGE;
}
