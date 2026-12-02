export const HERO_BANNER_ID = "00000000-0000-0000-0000-000000000003";
export const HERO_CACHE_TAG = "hero-banner";

export const HOME_LIMITS = {
  latest: 12,
  featured: 8,
  bestsellers: 4,
  testimonials: 6,
} as const;

export const NEW_ARRIVALS_AUTOPLAY_MS = 4500;

export const HOME_UNIVERSES = [
  {
    key: "vetements",
    title: "Vêtements",
    eyebrow: "Pour elle et pour lui",
    href: "/catalogue?q=v%C3%AAtements",
    categorySlugs: ["femmes", "hommes"],
    fallbackImage: "/images/so_maya_ci_1718012343_3387255504255434625_13316418128-1819c16c.jpg",
  },
  {
    key: "sacs",
    title: "Sacs",
    eyebrow: "Sacs à main et pochettes",
    href: "/catalogue/sacs",
    categorySlugs: ["sacs"],
    fallbackImage: "/images/so_maya_ci_1763665764_3770224151622122471_13316418128.jpg",
  },
  {
    key: "montres",
    title: "Montres",
    eyebrow: "Femme et homme",
    href: "/catalogue?q=montres",
    categorySlugs: ["montres-femme", "montres-homme"],
    fallbackImage: "/images/646052596_1498385462288033_6860984962415097710_n.jpg",
  },
] as const;

export const HERO_LAYOUTS = ["split", "centered", "fullwidth"] as const;
export const HERO_OVERLAYS = {
  centered: "bg-black/35",
  fullwidth: "bg-[linear-gradient(180deg,rgba(0,0,0,0)_35%,rgba(0,0,0,0.6)_100%)]",
} as const;

export const HERO_MEDIA_TYPES = ["image", "video"] as const;

export const HERO_COLORS = {
  background: "#511f29",
  text: "#ffffff",
  accent: "#f1e1e5",
} as const;

export const HERO_FORM_DEFAULTS = {
  layout: "split",
  eyebrow: "Maison de mode · Abidjan",
  title: "L'élégance",
  title_highlight: "commence",
  title_suffix: "ici.",
  description: "Des pièces sélectionnées pour accompagner chaque femme et chaque homme au quotidien.",
  button_text: "Découvrir la collection",
  button_link: "#collections",
  media_type: "video",
  media_url: "",
  media_position: "center center",
  background_color: HERO_COLORS.background,
  text_color: HERO_COLORS.text,
  accent_color: HERO_COLORS.accent,
  is_active: true,
} as const;

export const HERO_DEFAULTS = {
  eyebrow: "Maison de mode · Abidjan",
  title: "L'élégance",
  titleHighlight: "commence",
  titleSuffix: "ici.",
  description: "Des pièces sélectionnées pour accompagner chaque femme et chaque homme au quotidien.",
  buttonText: "Découvrir la collection",
  buttonLink: "#collections",
  mediaType: "image",
  mediaUrl: "/images/so_maya_ci_1776781082_3880233341219782649_13316418128.jpg",
  mediaPosition: "center 22%",
} as const;
