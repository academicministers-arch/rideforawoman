import type { QDef } from "@/lib/forms/types";
import { DEFAULT_STAR_LABELS } from "@/lib/forms/types";

const GRADE = ["Poor", "Fair", "Good", "Great"];
const grade = (key: string, label: string, category: string | null, extra: Partial<QDef> = {}): QDef => ({
  key, type: "numeric_rating", label, required: false, category, isOverall: false, config: { min: 1, max: 4, scaleLabels: GRADE }, ...extra,
});
const text = (key: string, label: string, extra: Partial<QDef> = {}): QDef => ({ key, type: "long_text", label, required: false, category: null, isOverall: false, config: {}, ...extra });
const short = (key: string, label: string, extra: Partial<QDef> = {}): QDef => ({ key, type: "short_text", label, required: false, category: null, isOverall: false, config: {}, ...extra });

/** Bump when STARTER_FORMS change; databases still on the untouched earlier starter form are upgraded automatically. */
export const SEED_FORMS_VERSION = 2;

/**
 * Based on the printed "Feedback from you - our dear guests" questionnaire.
 * Name, e-mail and date are collected on the final "about you" step of every form.
 */
export const STARTER_FORMS: Record<"accommodation" | "restaurant", { title: string; intro: string; questions: QDef[] }> = {
  accommodation: {
    title: "Feedback from you - our dear guests",
    intro: "Ride 4 a Woman would like to thank you for staying with us. Kindly take a few minutes to fill in this questionnaire.",
    questions: [
      short("acc_nights", "Duration of stay (nights)"),
      short("acc_room", "Room number"),
      grade("acc_service", "Service levels during your visit", "Staff & service", { config: { min: 1, max: 4, scaleLabels: GRADE, newPage: true } }),
      grade("acc_accommodation", "Accommodation", "Rooms & comfort"),
      grade("acc_housekeeping", "House keeping and cleanliness", "Cleanliness"),
      grade("acc_clean", "Main area cleanliness", "Cleanliness"),
      grade("acc_meals", "Meals", "Food & drink"),
      grade("acc_additional", "Additional services, e.g. community visit / forest walk / women's workshop", "Other"),
      text("acc_enjoyed", "Things you most enjoyed about our lodge", { config: { newPage: true } }),
      text("acc_improve", "Further comments and / or suggestions where you feel we could improve upon your experience"),
    ],
  },
  restaurant: {
    title: "Restaurant feedback",
    intro: "Thank you for dining with us. Kindly take a few minutes to tell us about your visit.",
    questions: [
      grade("res_service", "Service levels during your visit", "Staff & service"),
      grade("res_meals", "Meals", "Food & drink"),
      grade("res_clean", "Main area cleanliness", "Cleanliness"),
      text("res_enjoyed", "Things you most enjoyed", { config: { newPage: true } }),
      text("res_improve", "Further comments and / or suggestions where you feel we could improve upon your experience"),
    ],
  },
};

type Seed = { file: string; w: number; h: number; title: string; alt: string; section: "accommodation" | "restaurant" | "grounds"; hero?: boolean; primary?: boolean };
/** Bundled photographs, in website order. Files live in /public/images. */
export const SEED_GALLERY_VERSION = 2;
export const SEED_IMAGES: Seed[] = [
  { file: "acc-garden.jpg", w: 305, h: 305, title: "Mwebesa House and gardens", alt: "Lawn and flowering garden in front of Mwebesa House, a wooden guesthouse with a green sign", section: "accommodation", hero: true, primary: true },
  { file: "acc-canopy-bed.jpg", w: 300, h: 303, title: "Bed with canopy net", alt: "Bed with a white canopy mosquito net and African print cushions against a warm yellow wall", section: "accommodation", hero: true },
  { file: "photo-1.jpg", w: 301, h: 212, title: "Dining hall", alt: "Thatched dining hall with green tablecloths and wooden chairs, with the forest visible through the open sides", section: "restaurant", hero: true },
  { file: "acc-veranda.jpg", w: 303, h: 302, title: "Veranda seating", alt: "Covered veranda with wooden seats, green cushions and potted bamboo on a terracotta tiled floor", section: "accommodation", hero: true },
  { file: "photo-8.jpg", w: 301, h: 213, title: "Restaurant interior", alt: "Dining room with set tables, woven wall decorations and large windows", section: "restaurant", hero: true },
  { file: "acc-twin-beds.jpg", w: 320, h: 303, title: "Twin room", alt: "Twin room with two wooden beds, white canopy nets and colourful African print bedspreads", section: "accommodation" },
  { file: "photo-6.jpg", w: 301, h: 213, title: "Table set for dinner", alt: "Dining table with a green cloth, woven mats and napkins folded in African print", section: "restaurant", hero: true },
  { file: "acc-noels-cottage.jpg", w: 306, h: 303, title: "Noel's Cottage", alt: "Plaque at Noel's Cottage naming it in honour of Noel Ferris, a social justice leader and advocate for women", section: "accommodation" },
  { file: "photo-2.jpg", w: 301, h: 212, title: "Tea and breakfast buffet", alt: "Flasks of tea and coffee on a colourful African print cloth beside jam, eggs and cups", section: "restaurant" },
  { file: "acc-entrance.jpg", w: 304, h: 299, title: "Cottage entrance", alt: "Wooden door and window of a cottage with a green print armchair on a patterned tiled porch", section: "accommodation" },
  { file: "photo-3.jpg", w: 300, h: 212, title: "Dining table and decor", alt: "Table with a green cloth in front of a wall decorated with woven baskets", section: "restaurant" },
  { file: "acc-window.jpg", w: 298, h: 304, title: "Room window", alt: "Window with African print curtains looking out onto the green forest", section: "accommodation" },
  { file: "grounds-chameleon.jpg", w: 298, h: 299, title: "Chameleon on a leaf", alt: "A chameleon resting on a large green leaf in the gardens", section: "grounds" },
  { file: "photo-5.jpg", w: 301, h: 213, title: "Table setting", alt: "Close-up of a table setting with woven mats, glasses and print napkins", section: "restaurant" },
  { file: "grounds-be-kind.jpg", w: 304, h: 315, title: "Be Kind", alt: "Small wooden building painted with a heart, a cyclist and the words Be Kind, surrounded by flowers", section: "grounds" },
  { file: "photo-4.jpg", w: 301, h: 212, title: "Veranda lounge", alt: "Veranda with wooden seats and African print cushions overlooking the forest", section: "accommodation", hero: true },
  { file: "photo-7.jpg", w: 300, h: 213, title: "Hand-washing basin", alt: "Hand-washing basin beneath a wooden-framed mirror with a woven basket", section: "grounds" },
];
