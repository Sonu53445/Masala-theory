export interface ReviewSlot {
  id: string;
  isPlaceholder: boolean;
  authorLabel: string;
  sourceLabel: string;
  quote: string;
  dishMention?: string;
}

export interface GalleryItem {
  id: string;
  src: string;
  alt: string;
  caption: string;
  span?: "tall" | "wide" | "square";
}

export const SITE_CONFIG = {
  name: "Masala Theory",
  subtitle: "Modern Indian Restaurant",
  description:
    "Whole spices, ground fresh every morning and cooked slowly, the way good Indian food should be.",
  // Replace demo address & contact details below with your verified business details
  cityAndAddress: "Block B, Inner Circle, Connaught Place, New Delhi 110001",
  phoneDisplay: "[Your phone number]",
  whatsappNumber: "", // Digits only with country code, e.g. "9198XXXXXXXX"
  email: "[Your contact email]",
  hours: "Open 12 pm – 11 pm",
  fssaiNumber: "[Your 14-digit FSSAI licence number]",
  foodType: "Veg & Non-Veg",
  googleMapEmbedUrl: "", // Optional custom Google Maps Embed iframe URL
  googleMapQuery: "Connaught Place, New Delhi, India", // Editable address/place query for Google Map area
  socialLinks: {
    instagram: "",
    facebook: "",
    zomato: "",
    swiggy: "",
  },
  story: {
    eyebrow: "Our Story",
    heading: "Ground fresh every morning",
    quote:
      "Whole spices, ground fresh every morning and cooked slowly, the way good Indian food should be.",
    detail:
      "From roaring clay tandoor embers to overnight-simmered handis, every plate pairs regional Indian technique with unhurried warmth.",
    image: "/images/story-spices.webp",
    imageAlt: "Fresh whole Indian spices and slow-cooked kitchen preparation",
  },
  reviewsDishImage: "/images/biryani.webp",
  reviewsDishAlt: "Fragrant saffron Dum Biryani served in an earthen vessel",
};

/**
 * Clearly marked placeholder review slots.
 * Replace each entry with verified customer reviews when ready.
 */
export const REVIEW_SLOTS: ReviewSlot[] = [
  {
    id: "review-slot-1",
    isPlaceholder: true,
    authorLabel: "[Placeholder Customer Review #1]",
    sourceLabel: "Awaiting real customer feedback",
    quote:
      "Add a real diner quote here once collected from Google Reviews or in-house guest cards.",
    dishMention: "Paneer Tikka & Dal Makhani",
  },
  {
    id: "review-slot-2",
    isPlaceholder: true,
    authorLabel: "[Placeholder Customer Review #2]",
    sourceLabel: "Awaiting real customer feedback",
    quote:
      "Add a second verified guest review here — no fabricated ratings or quotes are displayed.",
    dishMention: "Butter Chicken & Dum Biryani",
  },
  {
    id: "review-slot-3",
    isPlaceholder: true,
    authorLabel: "[Placeholder Customer Review #3]",
    sourceLabel: "Awaiting real customer feedback",
    quote:
      "Add a third real customer review here along with their name or platform source.",
    dishMention: "Rasmalai & Malai Kulfi",
  },
];

export const GALLERY_ITEMS: GalleryItem[] = [
  {
    id: "gal-1",
    src: "/gallery/gallery-1.webp",
    alt: "Tandoor-charred Paneer Tikka skewer with peppers and spices",
    caption: "Charred Paneer Tikka",
    span: "tall",
  },
  {
    id: "gal-2",
    src: "/gallery/gallery-2.webp",
    alt: "Signature Butter Chicken finished with fresh cream and coriander",
    caption: "Butter Chicken Handi",
    span: "square",
  },
  {
    id: "gal-3",
    src: "/gallery/gallery-3.webp",
    alt: "Steaming copper handi of saffron Dum Biryani with star anise and mint",
    caption: "Slow-Sealed Dum Biryani",
    span: "square",
  },
  {
    id: "gal-4",
    src: "/gallery/gallery-4.webp",
    alt: "Whole cardamom, star anise, and fresh curry leaves tempering in a cast-iron skillet",
    caption: "Hot Ghee Tempering",
    span: "wide",
  },
  {
    id: "gal-5",
    src: "/gallery/gallery-5.webp",
    alt: "Warm golden cardamom syrup pouring over Gulab Jamun",
    caption: "Warm Syrup Gulab Jamun",
    span: "square",
  },
  {
    id: "gal-6",
    src: "/gallery/gallery-6.webp",
    alt: "Overhead table spread of curries, paneer tikka, biryani, gulab jamun, and rasmalai",
    caption: "The Masala Theory Table",
    span: "square",
  },
];
