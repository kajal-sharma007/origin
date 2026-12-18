export const grindSizes = [
  {
    label: "Coarse",
    suitable: "French press",
    description: "Larger particles leave more room for water to move through the bed. Their smaller total surface area takes longer to extract, which suits a longer steep.",
    grain: 10,
    breakthrough: .32,
    duration: 3500,
  },
  {
    label: "Medium",
    suitable: "Flat-bottom pour-over",
    description: "A medium grind gives water more contact with the grounds while still letting a flat-bottom filter drain steadily.",
    grain: 6.6,
    breakthrough: .39,
    duration: 4200,
  },
  {
    label: "Fine",
    suitable: "Espresso",
    description: "Small particles expose more surface area and pack closely together. The tighter bed slows the flow, which helps a short, pressurized espresso extraction.",
    grain: 3.5,
    breakthrough: .51,
    duration: 4900,
  },
] as const;

export const brewMethods = [
  {
    id: "pour-over",
    label: "Pour-over",
    alt: "A gooseneck kettle pouring into an ivory ceramic dripper above a glass carafe",
    coffee: "30 g",
    amount: "500 g water",
    time: "3½–4 min",
    source: "https://counterculturecoffee.com/pages/quick-easy-v60",
    sourceName: "Counter Culture Coffee",
    steps: [
      { label: "Prepare", detail: "Rinse a paper filter and discard the rinse water. Add 30 g of medium-fine coffee and level the bed." },
      { label: "Bloom", detail: "Wet all the grounds with 60 g of hot water. Give the coffee 30 seconds to bloom." },
      { label: "Pour", detail: "Pour in circles, pausing between additions until the scale reads 500 g. Let the filter drain completely." },
    ],
  },
  {
    id: "french-press",
    label: "French press",
    alt: "A glass French press with a copper frame and dark coffee on a walnut counter",
    coffee: "56 g",
    amount: "850 g water",
    time: "4 min",
    source: "https://www.stumptowncoffee.com/pages/brew-guide-french-press",
    sourceName: "Stumptown Coffee Roasters",
    steps: [
      { label: "Prepare", detail: "Rinse the press with hot water. Empty it, then add 56 g of coarsely ground coffee." },
      { label: "Steep", detail: "Add 450 g of hot water to wet all the grounds. Stir at one minute and top up to 850 g." },
      { label: "Press", detail: "At four minutes, press the plunger and pour the coffee into cups or a carafe." },
    ],
  },
  {
    id: "espresso",
    label: "Espresso",
    alt: "A thin espresso stream entering a handmade ivory cup under a portafilter",
    coffee: "18 g",
    amount: "36 g in cup",
    time: "25–35 sec",
    source: "https://counterculturecoffee.com/pages/quick-easy-espresso",
    sourceName: "Counter Culture Coffee",
    steps: [
      { label: "Dose", detail: "Grind 18 g of coffee finely into the basket and distribute the grounds evenly." },
      { label: "Tamp", detail: "Hold the tamper level and press the coffee into an even puck. Fit the portafilter into the machine." },
      { label: "Pull", detail: "Start the shot and weigh the espresso in the cup. Aim for 36 g in about 25 to 35 seconds, then taste and adjust." },
    ],
  },
] as const;
