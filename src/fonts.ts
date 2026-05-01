// Typewriter font registry.
//
// Special Elite is the original/default. The 26 "polt" fonts come from Richard
// Polt's typewriter font collection (site.xavier.edu/polt/typewriters/), all
// public domain (CC0).

export type TypewriterFont = {
  id: string;
  label: string;
  // CSS font-family name declared via @font-face in App.css. Must match the
  // family used in the @font-face block exactly.
  family: string;
  // Path under /public/ — used by both @font-face and the PDF exporter.
  file: string;
  description: string;
};

export const TYPEWRITER_FONTS: TypewriterFont[] = [
  {
    id: "special-elite",
    label: "Special Elite",
    family: "SpecialElite",
    file: "/fonts/SpecialElite-Regular.ttf",
    description: "The classic. Even, slightly worn pica.",
  },
  {
    id: "1914-woodstock",
    label: "1914 Woodstock",
    family: "Polt1914Woodstock",
    file: "/fonts/polt/1914Woodstock.ttf",
    description: "1914 Woodstock standard, early American pica.",
  },
  {
    id: "byron-mark-i",
    label: "Byron Mark I",
    family: "PoltByronMarkI",
    file: "/fonts/polt/ByronMarkI.ttf",
    description: "Byron typewriter face, first cut.",
  },
  {
    id: "byron-mark-ii",
    label: "Byron Mark II",
    family: "PoltByronMarkII",
    file: "/fonts/polt/ByronMarkII.ttf",
    description: "Byron typewriter face, second cut.",
  },
  {
    id: "cassandre-classic",
    label: "Cassandre Classic",
    family: "PoltCassandreClassic",
    file: "/fonts/polt/CassandreClassic.otf",
    description: "Cassandre's Graphika for Olivetti — classic cut.",
  },
  {
    id: "cassandre-graphika",
    label: "Cassandre Graphika",
    family: "PoltCassandreGraphika",
    file: "/fonts/polt/CassandreGraphika.ttf",
    description: "Cassandre's modernist Graphika typeface.",
  },
  {
    id: "esteem",
    label: "Esteem",
    family: "PoltEsteem",
    file: "/fonts/polt/Esteem.ttf",
    description: "Olivetti Lexikon variant — Esteem.",
  },
  {
    id: "fox-understroke",
    label: "Fox Understroke",
    family: "PoltFoxUnderstroke",
    file: "/fonts/polt/FoxUnderstroke.ttf",
    description: "Fox understroke (blind-writer) typeface.",
  },
  {
    id: "kent",
    label: "Kent",
    family: "PoltKent",
    file: "/fonts/polt/Kent.ttf",
    description: "Olivetti Lexikon variant — Kent.",
  },
  {
    id: "lucien",
    label: "Lucien",
    family: "PoltLucien",
    file: "/fonts/polt/Lucien.ttf",
    description: "Vintage typewriter face — Lucien.",
  },
  {
    id: "oliver-printype",
    label: "Oliver Printype",
    family: "PoltOliverPrintype",
    file: "/fonts/polt/OliverPrintype.ttf",
    description: "Oliver Printype proportional typeface.",
  },
  {
    id: "olympia-congress",
    label: "Olympia Congress",
    family: "PoltOlympiaCongress",
    file: "/fonts/polt/OlympiaCongress.ttf",
    description: "Olympia Congress — clean German pica.",
  },
  {
    id: "olympia-script",
    label: "Olympia Script",
    family: "PoltOlympiaScript",
    file: "/fonts/polt/OlympiaScript.ttf",
    description: "Olympia Script — cursive typewriter face.",
  },
  {
    id: "patrician",
    label: "Patrician",
    family: "PoltPatrician",
    file: "/fonts/polt/Patrician.ttf",
    description: "Patrician typewriter face.",
  },
  {
    id: "patrician-2",
    label: "Patrician 2",
    family: "PoltPatrician2",
    file: "/fonts/polt/Patrician2.ttf",
    description: "Patrician, alternate cut.",
  },
  {
    id: "raro-italic",
    label: "RaRo Italic",
    family: "PoltRaRoItalic",
    file: "/fonts/polt/RaRoItalic.ttf",
    description: "Ransmayer & Rodrian italic pica, 1930 Erika Modell 5.",
  },
  {
    id: "reiner-graphika",
    label: "Reiner Graphika",
    family: "PoltReinerGraphika",
    file: "/fonts/polt/ReinerGraphika.ttf",
    description: "Reiner's interpretation of Graphika.",
  },
  {
    id: "rem-blick",
    label: "Rem-Blick",
    family: "PoltRemBlick",
    file: "/fonts/polt/Rem-Blick.ttf",
    description: "Remington/Blickensderfer hybrid typeface.",
  },
  {
    id: "remington-noiseless",
    label: "Remington Noiseless",
    family: "PoltRemingtonNoiseless",
    file: "/fonts/polt/RemingtonNoiseless.ttf",
    description: "Remington Noiseless — quiet portable pica.",
  },
  {
    id: "royal-executive",
    label: "Royal Executive",
    family: "PoltRoyalExecutive",
    file: "/fonts/polt/RoyalExecutive.ttf",
    description: "Royal Executive proportional typeface.",
  },
  {
    id: "royal-quiet-deluxe",
    label: "Royal Quiet Deluxe",
    family: "PoltRoyalQuietDeluxe",
    file: "/fonts/polt/RoyalQuietDeluxe.ttf",
    description: "Royal Quiet Deluxe — iconic 1950s portable.",
  },
  {
    id: "royal-vogue",
    label: "Royal Vogue",
    family: "PoltRoyalVogue",
    file: "/fonts/polt/RoyalVogue.ttf",
    description: "Royal Vogue — art deco display face.",
  },
  {
    id: "sholes-glidden",
    label: "Sholes & Glidden",
    family: "PoltSholesGlidden",
    file: "/fonts/polt/SholesGlidden.ttf",
    description: "1874 Sholes & Glidden — the very first typewriter.",
  },
  {
    id: "silva",
    label: "Silva",
    family: "PoltSilva",
    file: "/fonts/polt/Silva.ttf",
    description: "Olivetti Lexikon variant — Silva.",
  },
  {
    id: "spencerian-script",
    label: "Spencerian Script",
    family: "PoltSpencerianScript",
    file: "/fonts/polt/SpencerianScript.ttf",
    description: "Spencerian script typewriter face.",
  },
  {
    id: "testimonial",
    label: "Testimonial",
    family: "PoltTestimonial",
    file: "/fonts/polt/Testimonial.ttf",
    description: "Testimonial — formal upright face.",
  },
  {
    id: "underwood-quiet-tab",
    label: "Underwood Quiet Tab",
    family: "PoltUnderwoodQuietTab",
    file: "/fonts/polt/UnderwoodQuietTab.ttf",
    description: "Underwood Quiet Tab portable.",
  },
  {
    id: "venezia",
    label: "Venezia",
    family: "PoltVenezia",
    file: "/fonts/polt/Venezia.ttf",
    description: "Olivetti Lexikon variant — Venezia.",
  },
  {
    id: "visomatic",
    label: "VisOmatic",
    family: "PoltVisOmatic",
    file: "/fonts/polt/VisOmatic.ttf",
    description: "Visomatic Electrite typeface.",
  },
  {
    id: "visomatic-electrite",
    label: "Visomatic Electrite",
    family: "PoltVisomaticElectrite",
    file: "/fonts/polt/VisomaticElectrite.ttf",
    description: "Visomatic Electrite — alternate cut.",
  },
];

export type TypewriterFontId = (typeof TYPEWRITER_FONTS)[number]["id"];

export const DEFAULT_FONT_ID: TypewriterFontId = "special-elite";

export function getFont(id: string | undefined): TypewriterFont {
  return (
    TYPEWRITER_FONTS.find((f) => f.id === id) ?? TYPEWRITER_FONTS[0]
  );
}
