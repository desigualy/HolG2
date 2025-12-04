const CAREER_PATHWAYS = {
  calm: [
    "Travel Content Curator",
    "Accessibility Design Specialist",
    "Mindful Travel Consultant",
    "Resort Experience Designer",
    "Cultural Preservation Officer"
  ],
  reflective: [
    "Travel Research Analyst",
    "Ethical Tourism Strategist",
    "Cultural Heritage Manager",
    "Sustainable Travel Planner",
    "Travel Memory Archivist"
  ],
  energetic: [
    "Adventure Tour Developer",
    "Experience Activity Coordinator",
    "Group Travel Facilitator",
    "Dynamic Destination Manager",
    "Travel Event Producer"
  ],
  contemplative: [
    "Travel Philosophy Writer",
    "Deep Journey Designer",
    "Transformative Travel Guide",
    "Solo Travel Experience Curator",
    "Travel Wellness Coordinator"
  ],
  empathetic: [
    "Inclusive Travel Consultant",
    "Accessible Tourism Advocate",
    "Emotional Journey Designer",
    "Family Travel Specialist",
    "Neurodiverse Travel Coordinator"
  ],
  technical: [
    "Travel Tech Developer",
    "Reservation Systems Architect",
    "AI Journey Planner",
    "Digital Experience Engineer",
    "Travel Data Scientist"
  ]
};

const RESONANCE_MAPPING = [
  { index: 0, trait: 'calm', threshold: 0.6 },
  { index: 1, trait: 'reflective', threshold: 0.55 },
  { index: 2, trait: 'energetic', threshold: 0.7 },
  { index: 3, trait: 'contemplative', threshold: 0.65 },
  { index: 4, trait: 'empathetic', threshold: 0.5 },
  { index: 5, trait: 'technical', threshold: 0.75 }
];

export const generateCareerPathSuggestions = (
  resonanceVector: number[]
): string[] => {
  try {
    const activeTraits = RESONANCE_MAPPING
      .filter(mapping => resonanceVector[mapping.index] > mapping.threshold)
      .map(mapping => mapping.trait);
    
    // If no strong traits, use top 2 resonance traits
    if (activeTraits.length === 0) {
      const sortedIndices = resonanceVector
        .map((val, index) => ({ val, index }))
        .sort((a, b) => b.val - a.val)
        .slice(0, 2);
      
      activeTraits.push(...sortedIndices.map(item => 
        RESONANCE_MAPPING.find(m => m.index === item.index)?.trait || 'calm'
      ));
    }
    
    const suggestions = new Set<string>();
    
    // Get suggestions for each active trait
    activeTraits.forEach(trait => {
      const paths = CAREER_PATHWAYS[trait as keyof typeof CAREER_PATHWAYS] || [];
      if (paths.length > 0) {
        // Pick up to 2 random paths per trait
        const selected = [];
        const pool = [...paths];
        
        for (let i = 0; i < Math.min(2, pool.length); i++) {
          const index = Math.floor(Math.random() * pool.length);
          selected.push(pool[index]);
          pool.splice(index, 1);
        }
        
        selected.forEach(path => suggestions.add(path));
      }
    });
    
    // Ensure at least 3 suggestions
    if (suggestions.size < 3) {
      const fallbackTraits = Object.keys(CAREER_PATHWAYS);
      while (suggestions.size < 3) {
        const randomTrait = fallbackTraits[Math.floor(Math.random() * fallbackTraits.length)];
        const randomPath = CAREER_PATHWAYS[randomTrait as keyof typeof CAREER_PATHWAYS][0];
        if (randomPath) suggestions.add(randomPath);
      }
    }
    
    return Array.from(suggestions).slice(0, 5);
  } catch (error) {
    console.error('Career path generation failed', error);
    return [
      "Travel Experience Designer",
      "Sustainable Tourism Coordinator",
      "Cultural Journey Planner"
    ];
  }
};