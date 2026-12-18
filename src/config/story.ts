export const chapters = [
  {
    id: "origin", number: "01", name: "The Origin", theme: "origin",
    title: ["Great coffee begins", "long before the first sip."],
    description: "On mist-covered slopes, coffee cherries ripen slowly beneath a canopy of green. The land leaves its first mark on the cup.",
    image: "/film/terraces.webp",
    alt: "Mist drifting over green mountains and rows of coffee plants",
    action: "Grow and ripen",
    beats: [[0, "Highland farm", .32], [.49, "Green cherry", .574], [.67, "Ripens red", .72]],
    playback: [.28, .75, 6.2],
  },
  {
    id: "harvest", number: "02", name: "The Harvest", theme: "harvest",
    title: ["Picked at the", "perfect moment."],
    description: "A ripe cherry gives itself away in crimson. Picked at its peak, it holds the pale seeds that will become the beans we know.",
    image: "/film/harvest-branch.webp",
    alt: "A hand supporting a branch heavy with ripe red coffee cherries",
    action: "Pick by hand",
    beats: [[0, "Ripe cherries", .30], [.38, "Hand-picked", .52], [.65, "Seeds revealed", .70]],
    playback: [.23, .74, 7.6],
  },
  {
    id: "roast", number: "03", name: "The Roast", theme: "roast",
    title: ["Fire changes", "everything."],
    description: "Heat turns the green seeds golden, then brown. The beans expand at first crack, then tumble in a cooling tray to stop the roast.",
    image: "/film/roast.webp",
    alt: "Roasted coffee beans suspended in warm light and drifting embers",
    action: "Heat and brown",
    beats: [[0, "Green bean", .255], [.38, "First crack", .54], [.65, "Cooling tray", .72]],
    playback: [.24, .78, 7.4],
  },
  {
    id: "grind", number: "04", name: "The Grind", theme: "grind",
    title: ["Release what", "lies within."],
    description: "Burrs grind the roasted beans into the basket. A flat tamp packs the grounds evenly before water flows through them.",
    image: "/film/grounds-in-basket.webp",
    alt: "Fresh grounds collecting in a metal portafilter as they fall from the grinder",
    action: "Break into grounds",
    beats: [[0, "Beans go in", .30], [.40, "Grounds fall", .56], [.67, "Tamped flat", .74]],
    playback: [.20, .84, 8.4],
  },
  {
    id: "brew", number: "05", name: "The Brew", theme: "brew",
    title: ["A moment worth", "slowing down for."],
    description: "Water meets the grounds and carries their flavor into the cup. The last thing to do is take a sip.",
    image: "/film/kiln-pour.webp",
    alt: "A thin stream of coffee pouring into a steaming ceramic cup",
    action: "Pour and settle",
    beats: [[0, "Empty cup", .23], [.30, "Coffee pours", .51], [.705, "Crema settles", .752]],
    playback: [.20, .757, 8.3],
  },
] as const;

export const blends = [
  {
    name: "Earth", roast: "Dark roast", notes: "Cocoa, roasted nuts, deep caramel", method: "French press",
    profile: "A full-bodied cup with the depth of dark cocoa and the sweetness of toasted nuts.",
    color: "#4a2b1e", backdrop: "#e6d7c2", ink: "#462a1e", foil: "#d9a26c", image: "/images/earth-pouch.webp",
  },
  {
    name: "Bloom", roast: "Medium roast", notes: "Florals, honey, citrus", method: "Pour-over",
    profile: "Soft floral aromatics open into honey sweetness and a clean citrus finish.",
    color: "#364536", backdrop: "#dce0ce", ink: "#293c2e", foil: "#b7c08c", image: "/images/bloom-pouch.webp",
  },
  {
    name: "Dawn", roast: "Light roast", notes: "Berries, stone fruit, bright acidity", method: "Pour-over",
    profile: "A bright, fruit-forward cup with a lively berry note and a soft stone-fruit finish.",
    color: "#a54f35", backdrop: "#efd4c5", ink: "#6e3627", foil: "#f0ad81", image: "/images/dawn-pouch.webp",
  },
  {
    name: "Grove", roast: "Medium-light roast", notes: "Clementine, almond, vanilla", method: "Pour-over",
    profile: "Sweet clementine gives way to toasted almond and a mellow vanilla finish.",
    color: "#906333", backdrop: "#ebdec0", ink: "#60421f", foil: "#efcf91", image: "/images/grove-pouch.webp",
  },
  {
    name: "Ember", roast: "Dark roast", notes: "Black cherry, cocoa, molasses", method: "Espresso",
    profile: "A dense espresso profile with dark fruit at the front and bittersweet cocoa at the end.",
    color: "#55313d", backdrop: "#e2d1d4", ink: "#542f3c", foil: "#dba087", image: "/images/ember-pouch.webp",
  },
  {
    name: "Drift", roast: "Medium roast · Decaf", notes: "Toffee, pear, brown sugar", method: "French press",
    profile: "Mellow pear and brown-sugar sweetness make this decaf easy to drink at any hour.",
    color: "#3d5a66", backdrop: "#d5dfdd", ink: "#2d4854", foil: "#c2d9d8", image: "/images/drift-pouch.webp",
  },
] as const;

export const navigation = [
  { href: "#origin", name: "The Journey" },
  { href: "#collection", name: "The Collection" },
  { href: "#brew-guide", name: "Brew Guide" },
  { href: "#philosophy", name: "Our Philosophy" },
] as const;
