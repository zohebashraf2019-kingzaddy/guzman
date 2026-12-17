import type { L10n } from "./catalog";

export type GalleryPhoto = { src: string; alt: L10n; caption: L10n; w: number; h: number };
export type GalleryVideo = { id: string; src: string; poster: string; title: L10n; captions: { en: string; es: string }; permission: string };

export const GALLERY_PHOTOS: GalleryPhoto[] = [
  { src: "/gzm/tent-backyard.jpg", w: 1310, h: 1018, alt: { en: "White high-peak tent beside a castle bounce house in a backyard", es: "Carpa blanca de pico alto junto a un brincolín en un patio" }, caption: { en: "Backyard tent and bounce house", es: "Carpa y brincolín en el patio" } },
  { src: "/gzm/tent-night.jpg", w: 970, h: 1168, alt: { en: "Tent lit at night with string lights, heater, tables and white chairs", es: "Carpa iluminada de noche con luces, calentador, mesas y sillas blancas" }, caption: { en: "Evening setup with lights and heat", es: "Montaje de noche con luces y calor" } },
  { src: "/gzm/castle.jpg", w: 1050, h: 1110, alt: { en: "Purple, red and yellow castle bounce house set up indoors", es: "Brincolín castillo morado, rojo y amarillo armado adentro" }, caption: { en: "Indoor castle setup", es: "Castillo bajo techo" } },
  { src: "/gzm/school.jpg", w: 1306, h: 1014, alt: { en: "Bounce house with striped balloon towers in a school gym", es: "Brincolín con torres de globo a rayas en un gimnasio escolar" }, caption: { en: "School event", es: "Evento escolar" } },
  { src: "/gzm/combo-wide.jpg", w: 910, h: 1022, alt: { en: "Red, blue and green castle combo with slide", es: "Combo castillo rojo, azul y verde con resbaladilla" }, caption: { en: "Bounce & slide combo", es: "Combo con resbaladilla" } },
  { src: "/gzm/outdoor.jpg", w: 1030, h: 1290, alt: { en: "Bright castle bounce house in a backyard at dusk", es: "Brincolín castillo de colores en un patio al atardecer" }, caption: { en: "Backyard at dusk", es: "Patio al atardecer" } },
];

export const GALLERY_VIDEOS: GalleryVideo[] = [
  { id: "reel-b", src: "/gzm/video/reel-b.mp4", poster: "/gzm/video/reel-b-poster.jpg", title: { en: "Inside a GZM tent setup", es: "Dentro de un montaje de carpa de GZM" }, captions: { en: "/gzm/video/reel-b.en.vtt", es: "/gzm/video/reel-b.es.vtt" }, permission: "Original audio removed. Confirm owner approval." },
  { id: "dolphin", src: "/gzm/video/dolphin.mp4", poster: "/gzm/video/dolphin-poster.jpg", title: { en: "15 ft Dolphin water slide", es: "Resbaladilla Dolphin de 15 pies" }, captions: { en: "/gzm/video/dolphin.en.vtt", es: "/gzm/video/dolphin.es.vtt" }, permission: "Child visible. Confirm parent permission. Original audio removed." },
  { id: "reel-a", src: "/gzm/video/reel-a.mp4", poster: "/gzm/video/reel-a-poster.jpg", title: { en: "Castle combo in a backyard", es: "Combo castillo en un patio" }, captions: { en: "/gzm/video/reel-a.en.vtt", es: "/gzm/video/reel-a.es.vtt" }, permission: "Character-print panels visible. Original audio removed." },
  { id: "community", src: "/gzm/video/community.mp4", poster: "/gzm/video/community-poster.jpg", title: { en: "Community event setup", es: "Montaje para evento comunitario" }, captions: { en: "/gzm/video/community.en.vtt", es: "/gzm/video/community.es.vtt" }, permission: "Event promo (CCMW, Revision Brewing). Banner on unit; confirm partner permission and remove promo date if any." },
  { id: "trunk-or-treat", src: "/gzm/video/trunk-or-treat.mp4", poster: "/gzm/video/trunk-or-treat-poster.jpg", title: { en: "Trunk-or-treat evening", es: "Trunk-or-treat al atardecer" }, captions: { en: "/gzm/video/trunk-or-treat.en.vtt", es: "/gzm/video/trunk-or-treat.es.vtt" }, permission: "Old event promo (Lemmon Valley). Filename referenced address/date; confirm before launch." },
];
