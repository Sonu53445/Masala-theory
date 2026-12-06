export interface RatingCategory {
  id: string;
  label: string;
  score: number; // out of 5
  percent: number; // 0-100 bar width
}

export interface CustomerReview {
  id: string;
  isSample: boolean;
  stars: number;
  text: string;
  name: string;
  dishOrdered: string;
  source: string;
}

/**
 * Launch visibility switch:
 * - While `isSample` reviews are placeholders, set `SHOW_SAMPLE_PREVIEW = false`
 *   before launching if you have not added real customer reviews yet — the section
 *   will hide automatically.
 * - Once you add real reviews with `isSample: false`, the section always displays.
 */
export const SHOW_SAMPLE_PREVIEW = true;

export const GOOGLE_REVIEW_LINK = "[Google review link]";

export const SECTION_COPY = {
  eyebrow: "Ratings & Reviews",
  heading: "Loved at every table",
  subtext:
    "Slow-simmered sauces, hand-ground masalas, and warm hospitality remembered long after the last course.",
  ctaLabel: "Rate us on Google",
  topDish: {
    src: "/images/top-view-dish.png",
    alt: "Top-view Dum Biryani dish rotating slowly with whole spices",
  },
};

export const OVERALL_RATING = {
  score: 4.8,
  outOf: 5,
  isSample: true,
  sampleNote: "Sample rating — replace with real verified aggregate",
};

export const RATING_CATEGORIES: RatingCategory[] = [
  { id: "food", label: "Food", score: 4.9, percent: 98 },
  { id: "service", label: "Service", score: 4.8, percent: 96 },
  { id: "ambience", label: "Ambience", score: 4.7, percent: 94 },
  { id: "value", label: "Value", score: 4.7, percent: 94 },
];

export const REVIEWS: CustomerReview[] = [
  {
    id: "rev-1",
    isSample: true,
    stars: 5,
    text: "Sample review — replace with a real guest quote about the tandoor and slow-cooked curries.",
    name: "Guest name",
    dishOrdered: "Butter Chicken",
    source: "Google",
  },
  {
    id: "rev-2",
    isSample: true,
    stars: 5,
    text: "Sample review — add a real review highlighting fresh spices, plating, and table service.",
    name: "Guest name",
    dishOrdered: "Paneer Tikka",
    source: "Zomato",
  },
  {
    id: "rev-3",
    isSample: true,
    stars: 5,
    text: "Sample review — replace with real customer feedback on aroma, warmth, and family dining.",
    name: "Guest name",
    dishOrdered: "Dum Biryani",
    source: "Google",
  },
  {
    id: "rev-4",
    isSample: true,
    stars: 5,
    text: "Sample review — replace with verified guest remarks about late-night dinner and desserts.",
    name: "Guest name",
    dishOrdered: "Gulab Jamun",
    source: "Swiggy",
  },
  {
    id: "rev-5",
    isSample: true,
    stars: 5,
    text: "Sample review — add a real quote describing the overnight lentils and warm naan.",
    name: "Guest name",
    dishOrdered: "Dal Makhani",
    source: "Google",
  },
  {
    id: "rev-6",
    isSample: true,
    stars: 5,
    text: "Sample review — replace with a verified diner note on crisp starters and spice balance.",
    name: "Guest name",
    dishOrdered: "Chicken 65",
    source: "Zomato",
  },
  {
    id: "rev-7",
    isSample: true,
    stars: 5,
    text: "Sample review — add a real customer note on saffron sweets and attentive hospitality.",
    name: "Guest name",
    dishOrdered: "Rasmalai",
    source: "Google",
  },
  {
    id: "rev-8",
    isSample: true,
    stars: 5,
    text: "Sample review — replace with real feedback from a weekend lunch or celebration table.",
    name: "Guest name",
    dishOrdered: "Hara Bhara Kebab",
    source: "Google",
  },
];
