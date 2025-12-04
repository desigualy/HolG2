/**
 * Voice Interaction Utilities for Neurodiverse Users
 * 
 * Features:
 * - Voice command processing with emotional tone awareness
 * - Dyslexia-friendly text normalization
 * - Cognitive load detection
 * - Gentle error handling
 * - Emotionally calibrated responses
 * 
 * Designed for HolidayGo2.com's emotionally attuned platform
 */

// Emotional tone type definitions
type EmotionalTone = 'calm' | 'excited' | 'confused' | 'stressed' | 'neutral';
type VoiceCommandContext = {
    emotionalTone: EmotionalTone;
    cognitiveLoad: number; // 0-1 scale
    lastCommand?: string;
};

// Voice command structure
export type ProcessedCommand = {
    normalizedText: string;
    intent: string;
    parameters: Record<string, string>;
    emotionalTone: EmotionalTone;
    confidence: number; // 0-1 scale
    requiresConfirmation: boolean;
    suggestedResponses: string[];
};

// Cognitive load thresholds
const COGNITIVE_LOAD_THRESHOLDS = {
    HIGH: 0.7,
    MEDIUM: 0.4
};

/**
 * Normalize text for neurodiverse users
 * - Simplifies complex sentences
 * - Reduces cognitive load
 * - Handles common dyslexia challenges
 */
export const normalizeForNeurodiversity = (text: string): string => {
    if (!text.trim()) return '';
    
    return text
        // Reduce linguistic complexity
        .replace(/\bhowever\b/gi, 'but')
        .replace(/\bnevertheless\b/gi, 'still')
        .replace(/\bfurthermore\b/gi, 'also')
        .replace(/\bconsequently\b/gi, 'so')
        
        // Simplify verb tenses
        .replace(/\bwill be\b/gi, 'is')
        .replace(/\bwould have\b/gi, 'did')
        .replace(/\bcould have\b/gi, 'did')
        
        // Replace ambiguous terms
        .replace(/\btheir\b/gi, 'the')
        .replace(/\bthey're\b/gi, "they are")
        .replace(/\bthere\b/gi, 'that place')
        
        // Remove filler words
        .replace(/\b(just|actually|basically|literally|simply)\b/gi, '')
        
        // Shorten long phrases
        .replace(/\bin order to\b/gi, 'to')
        .replace(/\bwith regard to\b/gi, 'about')
        .replace(/\bat this point in time\b/gi, 'now')
        
        // Trim excessive whitespace
        .replace(/\s+/g, ' ')
        .replace(/\s([.,;:!?])/g, '$1')
        .trim();
};

/**
 * Detect emotional tone from voice input
 * Uses a combination of lexical analysis and prosody hints
 */
export const detectEmotionalTone = (
    text: string,
    prosody: { pitch?: number; speed?: number; volume?: number } = {}
): EmotionalTone => {
    // Default to neutral
    if (!text.trim()) return 'neutral';

    const lowerText = text.toLowerCase();
    let toneScore: Record<EmotionalTone, number> = {
        calm: 0,
        excited: 0,
        confused: 0,
        stressed: 0,
        neutral: 0.5 // Base neutral score
    };

    // Lexical analysis
    const wordWeights: Record<string, Partial<Record<EmotionalTone, number>>> = {
        'help': { stressed: 0.8, confused: 0.5 },
        'urgent': { stressed: 0.9 },
        'confused': { confused: 1.0 },
        'lost': { confused: 0.8, stressed: 0.6 },
        'excited': { excited: 1.0 },
        'wonderful': { excited: 0.7 },
        'calm': { calm: 1.0 },
        'peaceful': { calm: 0.8 },
        'please': { calm: 0.4, stressed: -0.3 },
        'sorry': { stressed: 0.5 }
    };

    // Score words
    Object.entries(wordWeights).forEach(([word, scores]) => {
        if (lowerText.includes(word)) {
            Object.entries(scores).forEach(([tone, weight]) => {
                toneScore[tone as EmotionalTone] += weight!;
            });
        }
    });

    // Prosody analysis (simplified)
    if (prosody.speed && prosody.speed > 4.5) toneScore.excited += 0.4;
    if (prosody.speed && prosody.speed < 2.5) toneScore.calm += 0.3;
    if (prosody.volume && prosody.volume > 0.8) toneScore.stressed += 0.3;
    if (prosody.pitch && prosody.pitch > 0.7) toneScore.excited += 0.2;

    // Question detection
    if (text.includes('?') || /\b(how|what|when|where|why|who)\b/i.test(text)) {
        toneScore.confused += 0.4;
    }

    // Cap scores at 1.0
    Object.keys(toneScore).forEach(tone => {
        toneScore[tone as EmotionalTone] = Math.min(1, toneScore[tone as EmotionalTone]);
    });

    // Determine dominant tone
    let dominantTone: EmotionalTone = 'neutral';
    let maxScore = 0;
    
    Object.entries(toneScore).forEach(([tone, score]) => {
        if (score > maxScore) {
            maxScore = score;
            dominantTone = tone as EmotionalTone;
        }
    });

    return dominantTone;
};

/**
 * Estimate cognitive load based on command complexity and context
 */
export const estimateCognitiveLoad = (
    command: string,
    context: VoiceCommandContext
): number => {
    if (!command.trim()) return 0;
    
    let loadScore = 0;
    const wordCount = command.split(/\s+/).length;
    const uniqueWordRatio = new Set(command.split(/\s+/)).size / wordCount;
    
    // Base load from word count
    loadScore += Math.min(0.5, wordCount * 0.05);
    
    // Load from lexical complexity
    loadScore += uniqueWordRatio * 0.3;
    
    // Contextual load (carryover from previous state)
    loadScore += context.cognitiveLoad * 0.2;
    
    // Emotional load factor
    if (context.emotionalTone === 'stressed') loadScore += 0.2;
    if (context.emotionalTone === 'confused') loadScore += 0.3;
    
    // Recent command repetition reduces load
    if (context.lastCommand && command.includes(context.lastCommand)) {
        loadScore -= 0.15;
    }
    
    // Cap between 0-1
    return Math.min(1, Math.max(0, loadScore));
};

/**
 * Process voice command with neurodiverse considerations
 */
export const processVoiceCommand = (
    rawText: string,
    context: VoiceCommandContext,
    prosody?: { pitch?: number; speed?: number; volume?: number }
): ProcessedCommand => {
    // Normalize for neurodiversity
    const normalizedText = normalizeForNeurodiversity(rawText);
    
    // Detect emotional tone
    const emotionalTone = detectEmotionalTone(rawText, prosody);
    
    // Estimate cognitive load
    const cognitiveLoad = estimateCognitiveLoad(normalizedText, {
        ...context,
        emotionalTone
    });
    
    // Determine if confirmation needed (high cognitive load or stress)
    const requiresConfirmation = cognitiveLoad > COGNITIVE_LOAD_THRESHOLDS.HIGH || 
                                emotionalTone === 'confused' ||
                                emotionalTone === 'stressed';
    
    // Intent extraction (simplified for example)
    let intent = 'unknown';
    const intentMapping: Record<string, string> = {
        'book|reserve': 'booking',
        'flight|fly': 'flight',
        'hotel|stay': 'accommodation',
        'help|support': 'assistance',
        'cancel|stop': 'cancellation',
        'change|modify': 'modification',
        'where|location': 'navigation',
        'when|time': 'schedule',
        'why|reason': 'explanation'
    };
    
    Object.entries(intentMapping).forEach(([patterns, detectedIntent]) => {
        if (new RegExp(patterns.split('|').join('|'), 'i').test(normalizedText)) {
            intent = detectedIntent;
        }
    });
    
    // Parameter extraction (simplified)
    const parameters: Record<string, string> = {};
    const dateMatch = normalizedText.match(/(\b(?:jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)\w* \d{1,2}(?:st|nd|rd|th)?(?:,? \d{4})?|\d{1,2}\/\d{1,2}\/\d{2,4})\b/i);
    if (dateMatch) parameters.date = dateMatch[0];
    
    const locationMatch = normalizedText.match(/\b(?:to|in|at|from) (\w+)\b/i);
    if (locationMatch) parameters.location = locationMatch[1];
    
    // Confidence scoring
    let confidence = 0.7; // Base confidence
    if (intent !== 'unknown') confidence += 0.2;
    if (Object.keys(parameters).length > 0) confidence += 0.1;
    confidence = Math.min(1, confidence);
    
    // Generate suggested responses based on context
    const suggestedResponses = generateSuggestedResponses(intent, emotionalTone, cognitiveLoad);
    
    return {
        normalizedText,
        intent,
        parameters,
        emotionalTone,
        confidence,
        requiresConfirmation,
        suggestedResponses
    };
};

/**
 * Generate emotionally appropriate responses
 */
const generateSuggestedResponses = (
    intent: string,
    tone: EmotionalTone,
    cognitiveLoad: number
): string[] => {
    const responses: string[] = [];
    const simpleLanguage = cognitiveLoad > COGNITIVE_LOAD_THRESHOLDS.MEDIUM;
    
    // Base responses for intents
    if (intent === 'booking') {
        responses.push(
            simpleLanguage ? 
            "I can help book that for you. Where to?" : 
            "I'd be happy to assist with your booking. Could you specify the destination?"
        );
    } else if (intent === 'flight') {
        responses.push(
            simpleLanguage ? 
            "Let's find flights. When?" : 
            "I can help with flight options. When are you planning to travel?"
        );
    } else if (intent === 'assistance') {
        responses.push(
            "I'm here to help. What do you need?"
        );
    } else {
        responses.push(
            simpleLanguage ? 
            "How can I help?" : 
            "I'm here to assist. What would you like to do?"
        );
    }
    
    // Tone-specific additions
    if (tone === 'confused') {
        responses.unshift("Take your time. I'm here when you're ready.");
    } else if (tone === 'stressed') {
        responses.unshift("Let's handle this together. I'll guide you step by step.");
    } else if (tone === 'excited') {
        responses.push("This sounds exciting! Tell me more.");
    }
    
    // Cognitive load considerations
    if (cognitiveLoad > COGNITIVE_LOAD_THRESHOLDS.HIGH) {
        responses.push("Would you like me to repeat that?");
        responses.push("Should I go slower?");
    }
    
    return responses.slice(0, 3); // Return max 3 suggestions
};

/**
 * Format response for voice output
 * - Adds pauses for comprehension
 * - Simplifies complex sentences
 * - Emotional calibration
 */
export const formatForVoiceOutput = (
    text: string,
    tone: EmotionalTone,
    cognitiveLoad: number
): string => {
    if (!text.trim()) return '';
    
    // Apply neurodiverse normalization first
    let output = normalizeForNeurodiversity(text);
    
    // Add pauses for high cognitive load
    if (cognitiveLoad > COGNITIVE_LOAD_THRESHOLDS.MEDIUM) {
        output = output
            .replace(/,/g, ', ... ')
            .replace(/\./g, '. ... ')
            .replace(/\?/g, '? ... ');
    }
    
    // Tone-specific adjustments
    if (tone === 'stressed' || tone === 'confused') {
        output = "It's okay. " + output.replace(/^[a-z]/, char => char.toUpperCase());
    } else if (tone === 'excited') {
        output = "Great! " + output;
    }
    
    // Ensure gentle opening
    if (!/^(okay|well|so|alright)/i.test(output)) {
        output = "Okay, " + output.replace(/^[a-z]/, char => char.toLowerCase());
    }
    
    return output;
};

/**
 * Handle voice processing errors gently
 */
export const handleVoiceError = (error: unknown, context: VoiceCommandContext): string => {
    console.error('Voice processing error:', error);
    
    let message = "I'm having trouble understanding. Could you try again?";
    const errorMessage = typeof error === 'string' ? error : 
                         error instanceof Error ? error.message : 
                         'Unknown error';
    
    if (/network|connection/i.test(errorMessage)) {
        message = "I'm having connection issues. Please check your network.";
    } else if (/audio|microphone/i.test(errorMessage)) {
        message = "I can't hear you clearly. Could you check your microphone?";
    } else if (/timeout/i.test(errorMessage)) {
        message = "I didn't hear anything. Would you like to try again?";
    }
    
    // Emotional adjustment
    if (context.emotionalTone === 'stressed') {
        message = "No need to worry. " + message;
    } else if (context.emotionalTone === 'confused') {
        message = "Let me help. " + message;
    }
    
    return formatForVoiceOutput(message, context.emotionalTone, context.cognitiveLoad);
};