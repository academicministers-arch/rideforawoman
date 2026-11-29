/** Business contact details, taken from the official Ride 4 a Woman website. */
export const CONTACT = {
  whatsappInternational: "+256 785 999 112",
  whatsappUrl: "https://wa.me/256785999112",
  telUrl: "tel:+256785999112",
  secondPhone: "+256 772 607 317",
  email: "ride4awoman@gmail.com",
  postal: "P.O. Box 156, Kanungu, Uganda",
  location: "Bwindi Buhoma Village, Plot 245, Block 50, Hospital Road",
  instagram: "https://www.instagram.com/ride4awoman/",
  x: "https://x.com/ride4awoman",
  linkedin: "https://www.linkedin.com/company/ride-4-a-woman",
  tripAdvisor: "https://www.tripadvisor.com/Attraction_Review-g319722-d7908951-Reviews-Ride_4_A_Woman-Bwindi_Impenetrable_National_Park_Western_Region.html",
  website: "https://ride4awoman.org",
};
export const WHATSAPP_GREETING = "Hello Ride for a Woman, I need assistance. Could you please help me?";
export const whatsappLink = (text = WHATSAPP_GREETING) => `${CONTACT.whatsappUrl}?text=${encodeURIComponent(text)}`;
