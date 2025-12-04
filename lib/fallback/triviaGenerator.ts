import type { ContentBlock } from '../../types/content';

const TRAVEL_TRIVIA = [
  "The world's busiest airport by passenger traffic is Hartsfield-Jackson Atlanta International Airport.",
  "Venice is built on 118 small islands connected by over 400 bridges.",
  "The shortest commercial flight in the world is in Scotland: Westray to Papa Westray, lasting just 90 seconds.",
  "France is the most visited country in the world, with over 89 million visitors annually.",
  "The Great Wall of China is not visible from space with the naked eye, contrary to popular belief.",
  "Canada has the longest coastline of any country in the world at 202,080 kilometers.",
  "The world's oldest continuously operating hotel is in Japan: Nishiyama Onsen Keiunkan, open since 705 AD.",
  "There are more than 24 time zones around the world, not just 24, due to some regions using half-hour offsets.",
  "The driest place on Earth is the Atacama Desert in Chile, where some areas haven't seen rain in over 400 years.",
  "Istanbul is the only city in the world located on two continents: Europe and Asia."
];

const EMOTIONAL_TRIVIA = {
  calm: [
    "Studies show that the sound of ocean waves can reduce cortisol levels by 30%.",
    "Forest bathing (Shinrin-yoku) is a Japanese practice shown to lower stress hormone production.",
    "The scent of lavender has been proven to reduce anxiety and improve sleep quality."
  ],
  energetic: [
    "Adventure travel has grown 65% faster than traditional travel over the past decade.",
    "Zip lining was invented in Costa Rica as a way to study the rainforest canopy.",
    "The fastest elevator in the world is in China's Shanghai Tower, reaching 74 km/h (46 mph)."
  ],
  contemplative: [
    "The world's quietest room is in Minnesota, USA, with background noise measuring -24.9 decibels.",
    "Monastery stays for tourists have increased 140% in the past 5 years as people seek contemplation spaces.",
    "Japan's 'Shukubo' temple lodgings offer visitors a chance to experience monastic life."
  ]
};

export const generateTrivia = (resonanceVector: number[]): ContentBlock => {
  try {
    // Determine emotional tone from resonance vector
    const emotionalTone =
      resonanceVector[0] > 0.7
        ? 'energetic'
        : resonanceVector[1] > 0.6
        ? 'contemplative'
        : 'calm';

    // Select appropriate trivia set
    const pool = [
      ...TRAVEL_TRIVIA,
      ...(EMOTIONAL_TRIVIA[emotionalTone] || [])
    ];

    const trivia = pool[Math.floor(Math.random() * pool.length)];

    return {
      content: trivia,
      lastUpdated: new Date().toISOString()
    };
  } catch (error) {
    console.error('Trivia generation failed', error);
    return {
      content:
        "The most traveled path isn't always the most interesting. Sometimes the detours hold the real treasures.",
      lastUpdated: new Date().toISOString()
    };
  }
};
