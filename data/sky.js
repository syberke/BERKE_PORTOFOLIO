// Diagrammatic positions for the studio view, not live ephemerides.
export const sky = [
  {
    name: "Saturn",
    kind: "Gas giant",
    fact: "From here the rings look solid. Up close you’d see countless separate pieces of ice and rock, each following its own orbit.",
    source: "https://science.nasa.gov/saturn/facts/",
  },
  {
    name: "Orion",
    kind: "Constellation",
    stars: [
      [26, 10],
      [69, 17],
      [60, 46],
      [50, 50],
      [40, 54],
      [24, 86],
      [78, 92],
    ],
    path: "M26 10 40 54 24 86 M40 54 50 50 60 46 69 17 M60 46 78 92",
    fact: "Find three bright stars in a short row. That’s Orion’s belt. The faint glow below it, in the hunter’s sword, is the Orion Nebula.",
    source: "https://science.nasa.gov/asset/hubble/orion-constellation/",
  },
  {
    name: "Mars",
    kind: "Rocky planet",
    fact: "The red dust is a familiar material. Iron in the Martian soil has oxidized, much like the rust on an old bicycle.",
    source: "https://science.nasa.gov/mars/facts/",
  },
  {
    name: "Cassiopeia",
    kind: "Constellation",
    stars: [
      [5, 36],
      [26, 71],
      [48, 43],
      [71, 56],
      [93, 16],
    ],
    path: "M5 36 26 71 48 43 71 56 93 16",
    fact: "Look for five stars tracing a zigzag in the northern sky. Turn your view halfway around and the familiar W becomes an M.",
    source:
      "https://assets.science.nasa.gov/content/dam/science/hpd/heat/heat-pdfs/Constellations-of-Alaska.pdf",
  },
  {
    name: "Neptune",
    kind: "Ice giant",
    fact: "Sunlight takes about four hours to reach this distant blue planet. One trip around the Sun takes Neptune about 165 Earth years.",
    source: "https://science.nasa.gov/neptune/facts/",
  },
  {
    name: "Jupiter",
    kind: "Gas giant",
    fact: "That red oval is weather. The Great Red Spot is a huge, long-lived storm spinning in Jupiter’s atmosphere.",
    source: "https://science.nasa.gov/jupiter/facts/",
  },
];
