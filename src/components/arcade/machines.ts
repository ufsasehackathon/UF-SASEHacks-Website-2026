import { getPublicImageUrl } from "@/lib/images";

import type { MachineId } from "@/lib/screens";

/** Something clickable drawn in a scene's art. Coordinates are in the scene image's pixels. */
export type Hotspot = {
  /** Outline, [x, y]: the click/hover area */
  outline: [number, number][];
  /** Where the cutout image sits: [x1, y1, x2, y2] */
  cutout: [number, number, number, number];
  /** The thing cut out of the art along its real edges */
  src: string;
};

export type Scene = {
  image: string;
  width: number;
  height: number;
  alt: string;
  /**
   * Rows [top, bottom] (image pixels) that must stay visible. The art may be drawn bigger than
   * its space, cropping what's outside this band (the hero clips it), so it fills more width.
   * Default: the whole image.
   */
  keepRows?: [number, number];
  /** Top-left corner (row, column) of the title drawn in the art, kept clear of the MLH badge (see sceneLayout) */
  title?: { row: number; col: number };
  /**
   * The title's box [x1, y1, x2, y2] and its mask (letters + glow), for the title's neon flicker.
   * Built by scripts/arcade-flicker-masks.py, which prints the box.
   */
  titleGlow?: { box: [number, number, number, number]; mask: string };
  /**
   * `screen`: the cabinet's screen [x1, y1, x2, y2], what the zoom fills the window with.
   * `screenMask`: the screen's face (out to its drawn edge) on the `cutout` box's canvas
   * (scripts/arcade-flicker-masks.py), for its flicker.
   */
  cabinets: (Hotspot & { id: MachineId; screen: [number, number, number, number]; screenMask: string })[];
  /** The "Apply now" sign (desktop art), shown only while applications are open */
  applySign?: Hotspot;
};

/**
 * Below lg (1024 px: phones and tablets, with the header's menu): six cabinets, no title in the art (the hero shows the logo above it).
 * Built by scripts/arcade-assets.py (mobile), which prints the outlines and cutout boxes below.
 */
export const MOBILE_SCENE: Scene = {
  image: getPublicImageUrl("/home/machines.webp"),
  width: 2732,
  height: 1945,
  alt: "An arcade room with six cabinets labeled About, Tracks, Schedule, Sponsors, Meet the Team, and FAQ",
  // back to front
  cabinets: [
    {
      id: "tracks",
      screen: [1232, 185, 1485, 410],
      cutout: [1134, 41, 1584, 755],
      outline: [[1440, 754], [1216, 750], [1194, 644], [1184, 630], [1162, 628], [1150, 504], [1170, 228], [1140, 218], [1134, 204], [1126, 56], [1140, 34], [1180, 38], [1192, 74], [1524, 70], [1544, 34], [1572, 34], [1586, 48], [1578, 212], [1546, 228], [1566, 508], [1554, 620], [1548, 634], [1522, 636], [1502, 744]],
    },
    {
      id: "schedule",
      screen: [1764, 181, 1974, 406],
      cutout: [1649, 36, 2097, 733],
      outline: [[1716, 734], [1694, 732], [1642, 588], [1666, 252], [1666, 44], [1804, 30], [1816, 66], [1888, 66], [1952, 62], [1960, 42], [2096, 38], [2098, 180], [2046, 188], [2062, 444], [2098, 464], [2070, 580], [1998, 600], [1964, 698]],
    },
    {
      id: "about",
      screen: [778, 168, 957, 403],
      // includes the character playing at it
      cutout: [513, 34, 1073, 812],
      outline: [[816, 814], [776, 810], [756, 790], [712, 798], [688, 770], [648, 794], [632, 794], [624, 778], [576, 786], [506, 728], [518, 604], [550, 584], [550, 556], [568, 538], [592, 538], [614, 556], [614, 592], [574, 604], [610, 680], [648, 682], [666, 668], [646, 620], [646, 556], [618, 472], [646, 420], [640, 410], [602, 424], [618, 376], [598, 348], [598, 316], [610, 312], [574, 300], [578, 280], [610, 264], [622, 232], [666, 208], [652, 186], [618, 176], [622, 36], [752, 38], [764, 58], [844, 66], [904, 62], [916, 26], [1048, 38], [1074, 556], [1066, 616], [1020, 730], [828, 710], [850, 788]],
    },
    {
      id: "team",
      screen: [1201, 1039, 1531, 1185],
      cutout: [1076, 765, 1656, 1534],
      outline: [[1416, 1534], [1236, 1522], [1194, 1420], [1154, 1396], [1130, 1300], [1146, 1244], [1130, 1108], [1126, 1088], [1102, 1072], [1070, 940], [1156, 758], [1182, 764], [1188, 806], [1264, 810], [1540, 806], [1546, 764], [1572, 758], [1642, 892], [1658, 952], [1626, 1072], [1602, 1088], [1598, 1108], [1582, 1228], [1598, 1300], [1574, 1396], [1534, 1420], [1492, 1522]],
    },
    {
      id: "sponsors",
      screen: [552, 952, 812, 1122],
      // in front of About
      cutout: [362, 672, 1046, 1497],
      outline: [[996, 1498], [960, 1482], [848, 1466], [724, 1422], [684, 1402], [648, 1354], [538, 1312], [474, 1204], [474, 1180], [510, 1140], [490, 936], [476, 918], [410, 944], [354, 800], [364, 778], [532, 666], [546, 672], [564, 722], [648, 742], [844, 774], [864, 774], [896, 738], [914, 744], [986, 1164], [1050, 1348], [1034, 1380], [1018, 1480]],
    },
    {
      id: "faq",
      screen: [1890, 955, 2151, 1136],
      // includes the character playing at it
      cutout: [1686, 672, 2401, 1801],
      outline: [[2308, 1802], [2284, 1802], [2258, 1784], [2246, 1752], [2258, 1716], [2236, 1702], [2124, 1750], [2114, 1728], [2146, 1712], [2066, 1656], [2064, 1590], [2024, 1590], [1996, 1570], [1940, 1602], [1892, 1602], [1874, 1588], [1850, 1544], [1854, 1520], [1904, 1510], [1954, 1468], [1972, 1434], [1880, 1466], [1752, 1486], [1744, 1498], [1710, 1480], [1694, 1380], [1678, 1348], [1742, 1164], [1820, 738], [1864, 774], [2080, 742], [2164, 722], [2182, 672], [2196, 666], [2374, 792], [2318, 944], [2252, 918], [2242, 924], [2234, 1020], [2272, 1010], [2286, 1024], [2280, 1066], [2390, 1108], [2370, 1136], [2402, 1236], [2376, 1242], [2334, 1296], [2332, 1346], [2288, 1326], [2254, 1360], [2178, 1528], [2216, 1586], [2244, 1586], [2278, 1620], [2302, 1664], [2306, 1708], [2342, 1732], [2342, 1776]],
    },
  ].map((c) => ({
    ...c,
    src: getPublicImageUrl(`/home/cabinets/${c.id}.webp`),
    screenMask: getPublicImageUrl(`/home/cabinets/screen-${c.id}.webp`),
  })) as Scene["cabinets"],
};

/**
 * lg (1024 px) and up, the same width where the header switches from the menu to the full nav
 * (which has no Team link): the full-room art with the SASEHACKS title, dates/venue and an "Apply now" sign.
 * Five cabinets (no Meet the Team; it's in the header nav and further down the page).
 * Built by scripts/arcade-assets.py (desktop), which prints the outlines and cutout boxes below.
 */
const desktop = (name: string) => getPublicImageUrl(`/home/desktop/${name}.webp`);
export const DESKTOP_SCENE: Scene = {
  image: desktop("room"),
  width: 2400,
  height: 1813,
  alt: "SASEHACKS, February 26-28, 2027, Harrell Medical Education Building: an arcade room with cabinets labeled About, Tracks, Schedule, Sponsors, and FAQ",
  // Crop some empty wall above the title (it ends up behind the header) and floor at the bottom.
  // Keeps the sign, the title and every cabinet's screen and controls.
  keepRows: [200, 1460],
  title: { row: 270, col: 135 },
  titleGlow: { box: [100, 243, 1235, 505], mask: desktop("title-mask") },
  // back to front
  cabinets: [
    {
      id: "schedule",
      screen: [1084, 639, 1278, 866],
      cutout: [947, 502, 1380, 1242],
      outline: [[1092, 1242], [1072, 1242], [942, 1164], [954, 536], [1164, 510], [1172, 494], [1364, 526], [1366, 632], [1338, 640], [1346, 828], [1376, 838], [1382, 852], [1378, 912], [1354, 932], [1350, 956], [1350, 1108]],
    },
    {
      id: "sponsors",
      screen: [1540, 656, 1757, 884],
      cutout: [1435, 518, 1874, 1228],
      outline: [[1748, 1230], [1466, 1120], [1470, 952], [1430, 940], [1430, 868], [1478, 840], [1494, 660], [1462, 660], [1468, 546], [1644, 510], [1652, 530], [1840, 558], [1874, 552], [1862, 1148]],
    },
    {
      id: "tracks",
      screen: [676, 755, 916, 975],
      // includes the character playing at it
      cutout: [526, 555, 1321, 1459],
      outline: [[672, 1458], [522, 1328], [542, 592], [584, 602], [800, 570], [812, 550], [996, 590], [1002, 688], [1020, 698], [1056, 690], [1072, 722], [1136, 718], [1138, 736], [1114, 768], [1144, 814], [1186, 832], [1158, 860], [1146, 916], [1126, 936], [1130, 988], [1086, 984], [1098, 1024], [1094, 1168], [1110, 1192], [1110, 1244], [1128, 1266], [1192, 1250], [1252, 1258], [1282, 1288], [1286, 1320], [1314, 1336], [1322, 1380], [1300, 1402], [1260, 1402], [1238, 1384], [1242, 1340], [1224, 1334], [1152, 1374], [1096, 1374], [1080, 1394], [1048, 1394], [1030, 1380], [1024, 1330], [1018, 1416], [1000, 1434], [972, 1438], [940, 1430], [926, 1412], [940, 1318]],
    },
    {
      id: "faq",
      screen: [1934, 738, 2154, 963],
      cutout: [1834, 573, 2261, 1398],
      outline: [[2180, 1398], [1846, 1264], [1850, 1080], [1830, 1072], [1830, 988], [1854, 972], [1870, 728], [1830, 732], [1836, 614], [1992, 566], [2000, 590], [2262, 620], [2254, 1268], [2246, 1304]],
    },
    {
      id: "about",
      screen: [127, 803, 474, 1178],
      cutout: [7, 615, 601, 1752],
      outline: [[108, 1754], [94, 1748], [2, 1584], [18, 672], [68, 686], [412, 634], [420, 610], [592, 666], [602, 672], [598, 812], [554, 804], [566, 1120], [590, 1140], [590, 1236], [554, 1256], [550, 1516]],
    },
  ].map((c) => ({ ...c, src: desktop(c.id), screenMask: desktop(`screen-${c.id}`) })) as Scene["cabinets"],
  applySign: {
    src: desktop("apply"),
    cutout: [1551, 218, 2023, 471],
    // the sign board (the posts aren't clickable)
    outline: [[1546, 216], [2024, 222], [2022, 412], [1900, 406], [1632, 386], [1546, 372]],
  },
};

const pct = (v: number, of: number) => `${((v / of) * 100).toFixed(3)}%`;

/** A rectangle's position as CSS percentages of the scene image. */
export function cutoutBox(scene: Scene, [x1, y1, x2, y2]: Hotspot["cutout"]) {
  return {
    left: pct(x1, scene.width),
    top: pct(y1, scene.height),
    width: pct(x2 - x1, scene.width),
    height: pct(y2 - y1, scene.height),
  };
}

/** The outline's bounding box as CSS percentages of the scene image (for positioning a hit area). */
export function outlineBox(scene: Scene, outline: Hotspot["outline"]) {
  const xs = outline.map(([x]) => x);
  const ys = outline.map(([, y]) => y);
  const [minX, maxX, minY, maxY] = [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)];
  return {
    box: {
      left: pct(minX, scene.width),
      top: pct(minY, scene.height),
      width: pct(maxX - minX, scene.width),
      height: pct(maxY - minY, scene.height),
    },
    /** clip-path for the outline relative to that box */
    clipPath: `polygon(${outline
      .map(([x, y]) => `${pct(x - minX, maxX - minX)} ${pct(y - minY, maxY - minY)}`)
      .join(", ")})`,
  };
}

/** Something drawn over the scene's top-left (the MLH badge), in the size container's coordinates */
export type TopLeftObstacle = { right: string; bottom: string };

/**
 * CSS size and position of a scene inside its size container (cq units): as wide as fits while
 * `keepRows` is fully visible, centered when the whole image fits, otherwise moved only as much
 * as needed to keep `keepRows` in view. Overflow is left for the parent to clip.
 *
 * With `avoid`, if the obstacle would cover the art's title at that size, the art is shrunk and
 * moved so the title starts below it instead; if not, nothing changes. CSS can't branch, so the
 * overlap (a length) is multiplied by a huge factor: positive overlap makes the constraint win,
 * negative makes it irrelevant.
 */
export function sceneLayout(scene: Scene, avoid?: TopLeftObstacle) {
  const [y1, y2] = scene.keepRows ?? [0, scene.height];
  const W = scene.width;
  const free = `min(100cqw, calc(100cqh * ${W} / ${y2 - y1}))`;
  const at = (w: string, px: number) => `${w} * ${(px / W).toFixed(5)}`;

  let width = free;
  let highest = `calc(-1 * ${at(free, y1)})`;
  if (avoid && scene.title) {
    const { row, col } = scene.title;
    // how far the obstacle reaches past the title's left edge, at the free size (+8px gap)
    const overlap = `calc(${avoid.right} + 8px - (100cqw - ${free}) / 2 - ${at(free, col)})`;
    const cleared = `calc((100cqh - ${avoid.bottom}) * ${W} / ${y2 - row})`;
    width = `min(${free}, max(${cleared}, calc(${overlap} * -100000)))`;
    highest = `max(calc(-1 * ${at(width, y1)}), min(calc(${avoid.bottom} - ${at(width, row)}), calc(${overlap} * 100000)))`;
  }
  const top = `clamp(${highest}, calc((100cqh - ${at(width, scene.height)}) / 2), calc(100cqh - ${at(width, y2)}))`;
  return { width, top };
}
