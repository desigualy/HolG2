type FallbackType = 'faq' | 'directions' | 'trivia' | 'emergency';

interface StaticContent {
  content: string;
  lastUpdated: string;
}

const STATIC_CONTENT: Record<string, Record<string, StaticContent>> = {
  directions: {
    'airport navigation': {
      content: "When navigating airports: Arrive 3 hours before international flights, 2 hours for domestic. Keep documents accessible. Follow signage to your gate. Ask airport staff if you need assistance. Security requires removing electronics and liquids from bags.",
      lastUpdated: "2025-06-15"
    },
    'hotel check-in': {
      content: "Hotel check-in typically starts at 3 PM. Have ID and reservation ready. Ask about amenities and breakfast times. Inquire about luggage storage if arriving early. Know the check-out time to avoid fees.",
      lastUpdated: "2025-06-18"
    },
    'local transportation': {
      content: "Research local transport options before arrival. Download transit apps. Validate tickets on trams/buses. Taxis should use meters. Rideshares often require local SIM cards. Walking maps are available at tourist centers.",
      lastUpdated: "2025-06-10"
    }
  },
  emergency: {
    'medical': {
      content: "In medical emergency: 1. Call local emergency number (112 in EU, 911 in US). 2. Describe symptoms clearly. 3. Contact your travel insurance immediately. 4. Keep all medical documents. 5. Contact embassy if hospitalized.",
      lastUpdated: "2025-05-20"
    },
    'lost passport': {
      content: "If passport is lost: 1. File police report. 2. Contact nearest embassy/consulate. 3. Apply for emergency travel document. 4. Keep copy of police report. 5. Contact airline about identification alternatives.",
      lastUpdated: "2025-05-22"
    }
  }
};

export const fetchStaticFallback = async (
  category: FallbackType,
  key: string
): Promise<StaticContent> => {
  try {
    // In production: Fetch from CDN or static store
    if (STATIC_CONTENT[category]?.[key]) {
      return STATIC_CONTENT[category][key];
    }
    
    // Fallback to general category
    if (category === 'directions') {
      return {
        content: "General travel guidance: Pack essential medications in carry-on. Keep copies of important documents separate from originals. Stay hydrated during travel. Allow extra time for connections. Trust official information sources.",
        lastUpdated: "2025-01-01"
      };
    }
    
    throw new Error('Content not found');
  } catch (error) {
    console.error('Static content fetch failed', error);
    return {
      content: "Calm assistance is temporarily unavailable. Please try again shortly or contact support if urgent.",
      lastUpdated: new Date().toISOString()
    };
  }
};