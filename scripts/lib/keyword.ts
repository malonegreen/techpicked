import { listAllExistingSlugs, listExistingSlugs } from "./state";

export interface KeywordPick {
  keyword: string;
  slug: string;
  angle: string;
}

const YEAR = new Date().getFullYear();

/** Per-category keyword templates — angles rotate so we don't repeat topics. */
const TEMPLATES: Record<string, { keyword: string; slug: string; angle: string }[]> = {
  laptops: [
    { keyword: `best laptops under 1000 ${YEAR}`, slug: `best-laptops-under-1000-${YEAR}`, angle: "mid-range value under $1000" },
    { keyword: `best student laptops ${YEAR}`, slug: `best-student-laptops-${YEAR}`, angle: "college/student use" },
    { keyword: `best gaming laptops under 800 ${YEAR}`, slug: `best-gaming-laptops-under-800-${YEAR}`, angle: "budget gaming" },
    { keyword: `best ultrabooks ${YEAR}`, slug: `best-ultrabooks-${YEAR}`, angle: "thin and light productivity" },
    { keyword: `best chromebooks ${YEAR}`, slug: `best-chromebooks-${YEAR}`, angle: "ChromeOS for everyday use" },
  ],
  headphones: [
    { keyword: `best noise cancelling headphones ${YEAR}`, slug: `best-noise-cancelling-headphones-${YEAR}`, angle: "ANC for travel/commute" },
    { keyword: `best wireless earbuds under 100 ${YEAR}`, slug: `best-wireless-earbuds-under-100-${YEAR}`, angle: "budget true wireless" },
    { keyword: `best studio headphones ${YEAR}`, slug: `best-studio-headphones-${YEAR}`, angle: "mixing and monitoring" },
    { keyword: `best running earbuds ${YEAR}`, slug: `best-running-earbuds-${YEAR}`, angle: "sports and workouts" },
    { keyword: `best over ear headphones under 150 ${YEAR}`, slug: `best-over-ear-headphones-under-150-${YEAR}`, angle: "comfortable daily drivers" },
  ],
  monitors: [
    { keyword: `best ultrawide monitors ${YEAR}`, slug: `best-ultrawide-monitors-${YEAR}`, angle: "productivity ultrawides" },
    { keyword: `best 4k monitors under 400 ${YEAR}`, slug: `best-4k-monitors-under-400-${YEAR}`, angle: "budget 4K" },
    { keyword: `best office monitors ${YEAR}`, slug: `best-office-monitors-${YEAR}`, angle: "work-from-home displays" },
    { keyword: `best 144hz monitors under 250 ${YEAR}`, slug: `best-144hz-monitors-under-250-${YEAR}`, angle: "budget high refresh" },
    { keyword: `best portable monitors ${YEAR}`, slug: `best-portable-monitors-${YEAR}`, angle: "travel/secondary screens" },
  ],
  keyboards: [
    { keyword: `best wireless mechanical keyboards ${YEAR}`, slug: `best-wireless-mechanical-keyboards-${YEAR}`, angle: "wireless mech boards" },
    { keyword: `best gaming keyboards under 80 ${YEAR}`, slug: `best-gaming-keyboards-under-80-${YEAR}`, angle: "budget gaming" },
    { keyword: `best low profile keyboards ${YEAR}`, slug: `best-low-profile-keyboards-${YEAR}`, angle: "slim office boards" },
    { keyword: `best 65 percent keyboards ${YEAR}`, slug: `best-65-percent-keyboards-${YEAR}`, angle: "compact 65% layouts" },
    { keyword: `best ergonomic keyboards ${YEAR}`, slug: `best-ergonomic-keyboards-${YEAR}`, angle: "ergonomics and split layouts" },
  ],
  mice: [
    { keyword: `best gaming mouse under 50 ${YEAR}`, slug: `best-gaming-mouse-under-50-${YEAR}`, angle: "budget gaming mice" },
    { keyword: `best ergonomic mouse ${YEAR}`, slug: `best-ergonomic-mouse-${YEAR}`, angle: "wrist comfort" },
    { keyword: `best vertical mouse ${YEAR}`, slug: `best-vertical-mouse-${YEAR}`, angle: "vertical ergonomic" },
    { keyword: `best wireless mouse for productivity ${YEAR}`, slug: `best-wireless-mouse-productivity-${YEAR}`, angle: "office productivity" },
    { keyword: `best lightweight gaming mouse ${YEAR}`, slug: `best-lightweight-gaming-mouse-${YEAR}`, angle: "ultralight FPS mice" },
  ],
  phones: [
    { keyword: `best android phones under 400 ${YEAR}`, slug: `best-android-phones-under-400-${YEAR}`, angle: "mid-range Android" },
    { keyword: `best camera phones ${YEAR}`, slug: `best-camera-phones-${YEAR}`, angle: "photography-first phones" },
    { keyword: `best phones for battery life ${YEAR}`, slug: `best-phones-battery-life-${YEAR}`, angle: "all-day battery" },
    { keyword: `best foldable phones ${YEAR}`, slug: `best-foldable-phones-${YEAR}`, angle: "foldables" },
    { keyword: `best phones under 300 ${YEAR}`, slug: `best-phones-under-300-${YEAR}`, angle: "strict budget under $300" },
  ],
  tablets: [
    { keyword: `best tablets under 300 ${YEAR}`, slug: `best-tablets-under-300-${YEAR}`, angle: "budget tablets" },
    { keyword: `best android tablets ${YEAR}`, slug: `best-android-tablets-${YEAR}`, angle: "Android alternatives to iPad" },
    { keyword: `best drawing tablets ${YEAR}`, slug: `best-drawing-tablets-${YEAR}`, angle: "artists and note-taking" },
    { keyword: `best tablets for students ${YEAR}`, slug: `best-tablets-for-students-${YEAR}`, angle: "school and study" },
    { keyword: `best kids tablets ${YEAR}`, slug: `best-kids-tablets-${YEAR}`, angle: "kids and parental controls" },
  ],
  "smart-home": [
    { keyword: `best smart speakers ${YEAR}`, slug: `best-smart-speakers-${YEAR}`, angle: "Alexa/Google/HomePod" },
    { keyword: `best smart plugs ${YEAR}`, slug: `best-smart-plugs-${YEAR}`, angle: "energy and automation" },
    { keyword: `best video doorbells ${YEAR}`, slug: `best-video-doorbells-${YEAR}`, angle: "home security doorbells" },
    { keyword: `best smart thermostats ${YEAR}`, slug: `best-smart-thermostats-${YEAR}`, angle: "HVAC automation" },
    { keyword: `best robot vacuums under 400 ${YEAR}`, slug: `best-robot-vacuums-under-400-${YEAR}`, angle: "budget robot vacs" },
  ],
  gaming: [
    { keyword: `best gaming controllers ${YEAR}`, slug: `best-gaming-controllers-${YEAR}`, angle: "PC and console pads" },
    { keyword: `best gaming headsets under 100 ${YEAR}`, slug: `best-gaming-headsets-under-100-${YEAR}`, angle: "budget gaming headsets" },
    { keyword: `best capture cards ${YEAR}`, slug: `best-capture-cards-${YEAR}`, angle: "streaming capture" },
    { keyword: `best gaming chairs under 250 ${YEAR}`, slug: `best-gaming-chairs-under-250-${YEAR}`, angle: "budget gaming chairs" },
    { keyword: `best handheld gaming pcs ${YEAR}`, slug: `best-handheld-gaming-pcs-${YEAR}`, angle: "Steam Deck class handhelds" },
  ],
  routers: [
    { keyword: `best wifi 6 routers ${YEAR}`, slug: `best-wifi-6-routers-${YEAR}`, angle: "Wi-Fi 6 for homes" },
    { keyword: `best mesh wifi systems under 300 ${YEAR}`, slug: `best-mesh-wifi-under-300-${YEAR}`, angle: "budget mesh" },
    { keyword: `best gaming routers ${YEAR}`, slug: `best-gaming-routers-${YEAR}`, angle: "low-latency gaming" },
    { keyword: `best wifi 7 routers ${YEAR}`, slug: `best-wifi-7-routers-${YEAR}`, angle: "next-gen Wi-Fi 7" },
    { keyword: `best travel routers ${YEAR}`, slug: `best-travel-routers-${YEAR}`, angle: "portable travel Wi-Fi" },
  ],
  printers: [
    { keyword: `best all in one printers ${YEAR}`, slug: `best-all-in-one-printers-${YEAR}`, angle: "print/scan/copy" },
    { keyword: `best laser printers for home ${YEAR}`, slug: `best-laser-printers-home-${YEAR}`, angle: "home laser" },
    { keyword: `best photo printers ${YEAR}`, slug: `best-photo-printers-${YEAR}`, angle: "photo printing" },
    { keyword: `best wireless printers under 200 ${YEAR}`, slug: `best-wireless-printers-under-200-${YEAR}`, angle: "budget wireless" },
    { keyword: `best ink tank printers ${YEAR}`, slug: `best-ink-tank-printers-${YEAR}`, angle: "low cost-per-page tanks" },
  ],
  cameras: [
    { keyword: `best mirrorless cameras for beginners ${YEAR}`, slug: `best-mirrorless-beginners-${YEAR}`, angle: "entry mirrorless" },
    { keyword: `best vlogging cameras ${YEAR}`, slug: `best-vlogging-cameras-${YEAR}`, angle: "YouTube/vlog creators" },
    { keyword: `best action cameras ${YEAR}`, slug: `best-action-cameras-${YEAR}`, angle: "GoPro-class action cams" },
    { keyword: `best cameras under 800 ${YEAR}`, slug: `best-cameras-under-800-${YEAR}`, angle: "budget photography" },
    { keyword: `best compact cameras ${YEAR}`, slug: `best-compact-cameras-${YEAR}`, angle: "pocketable compact cams" },
  ],
};

function slugify(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 80);
}

export function pickKeyword(categorySlug: string): KeywordPick {
  const templates = TEMPLATES[categorySlug] ?? [
    {
      keyword: `best ${categorySlug.replace(/-/g, " ")} ${YEAR}`,
      slug: `best-${categorySlug}-${YEAR}`,
      angle: `top picks in ${categorySlug}`,
    },
  ];

  const usedInCategory = listExistingSlugs(categorySlug);
  const usedGlobal = listAllExistingSlugs();

  for (const t of templates) {
    if (!usedInCategory.has(t.slug) && !usedGlobal.has(t.slug)) {
      return t;
    }
  }

  // All templates used — invent a dated variant
  const base = templates[0];
  const stamp = new Date().toISOString().slice(0, 10).replace(/-/g, "");
  const slug = slugify(`${base.slug}-${stamp}`);
  return {
    keyword: `${base.keyword} buying guide`,
    slug,
    angle: `${base.angle} (fresh roundup)`,
  };
}
