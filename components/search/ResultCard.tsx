// components/Search/ResultCard.tsx
import React, { useState, useEffect, useContext, useCallback } from 'react';
import { 
  EmotionalResonanceContext, 
  VoiceContext, 
  ThemeContext, 
  SessionContext
} from '@/context';
import { useDyslexiaFont, useVoiceNav } from '@/hooks/accessibility';
import { useCognitiveLoad } from '@/hooks/cognitive';
import { useEmotionalResonance } from '@/hooks/emotional';
// ResonanceIndicator now implemented locally in this file
import { VoiceStatus } from '@/components/voice';
import DogsBodLoader from '@/components/DogsBod-i';
import HealMonitor from '@/components/He@l';
import { applyEmotionalStyling } from '@/lib/emotional';
import { emotionalTruncate } from '@/utils/emotionalTruncate';
import { neurodiverseTime } from '@/utils/neurodiverseTime';

// Local, production-grade currency formatter
const formatCurrency = (value: number, currency: string = 'GBP') => {
  try {
    return new Intl.NumberFormat('en-GB', {
      style: 'currency',
      currency,
      maximumFractionDigits: 2
    }).format(value);
  } catch {
    // Fallback – still deterministic and safe
    return `${currency} ${value.toFixed(2)}`;
  }
};

// Local resonance indicator – compact + full variants
interface ResonanceIndicatorProps {
  level: number;
  compact?: boolean;
}

const ResonanceIndicator: React.FC<ResonanceIndicatorProps> = ({ level, compact }) => {
  const safeLevel = Math.max(0, Math.min(100, Math.round(level || 0)));
  const intensity =
    safeLevel >= 75 ? 'bg-emerald-500' :
    safeLevel >= 40 ? 'bg-amber-400' :
    'bg-rose-400';

  const widthClass = compact ? 'w-12' : 'w-20';

  return (
    <div
      className={`flex items-center justify-end ${compact ? 'text-[10px]' : 'text-xs'}`}
      aria-label={`Emotional resonance ${safeLevel}%`}
    >
      <div className={`h-2 rounded-full overflow-hidden bg-black/20 ${widthClass}`}>
        <div
          className={`h-full ${intensity} transition-all duration-300`}
          style={{ width: `${safeLevel}%` }}
        />
      </div>
      {!compact && <span className="ml-1">{safeLevel}%</span>}
    </div>
  );
};

interface ResultCardProps {
  result: {
    id: string;
    type: 'hotel' | 'flight' | 'destination' | 'activity';
    title: string;
    description: string;
    imageUrl?: string;
    price?: number;
    originalPrice?: number;
    rating?: number;
    reviewCount?: number;
    location?: string;
    distance?: string;
    tags?: string[];
    amenities?: string[];
    duration?: string;
    provider?: string;
    deepLink: string;
    emotionalWeight?: number;
    resonanceScore?: number;
  };
  index: number;
}

const ResultCard: React.FC<ResultCardProps> = ({ result, index }) => {
  // Cast through any to avoid ServerContext overload/type issues while preserving runtime behaviour
  const { user } = useContext(SessionContext as any) as any;
  const { resonanceLevel, emotionalState } = useContext(EmotionalResonanceContext as any) as any;
  const { isVoiceActive, registerVoiceCommands, unregisterCommand } = useContext(VoiceContext as any) as any;
  const { theme } = useContext(ThemeContext as any) as any;
  const { dyslexiaFontEnabled } = useDyslexiaFont();
  const { cognitiveLoad } = useCognitiveLoad();
  const { calculateResonance } = useEmotionalResonance();
  
  // State for voice interactions and loading
  const [isActive, setIsActive] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [imageLoaded, setImageLoaded] = useState(false);
  const [calculatedResonance, setCalculatedResonance] = useState(0);
  
  // Calculate emotional resonance
  useEffect(() => {
    if (result.resonanceScore) {
      setCalculatedResonance(result.resonanceScore);
    } else {
      const score = calculateResonance(
        result.description, 
        result.tags || [], 
        emotionalState
      );
      setCalculatedResonance(Math.min(95, Math.max(5, score)));
    }
  }, [result, emotionalState, calculateResonance]);

  // Register voice commands for this card
  useEffect(() => {
    if (!isVoiceActive) return;
    
    const sanitizedTitle = result.title.toLowerCase().replace(/[^a-z0-9\s]/g, '');
    const commands = {
      [`view ${sanitizedTitle}`]: () => handleViewDetails(),
      [`book ${sanitizedTitle}`]: () => handleBook(),
      [`details ${sanitizedTitle}`]: () => handleViewDetails(),
      [`select ${index + 1}`]: () => handleViewDetails(),
    };
    
    registerVoiceCommands(commands);
    
    return () => {
      Object.keys(commands).forEach(command => unregisterCommand(command));
    };
  }, [isVoiceActive, result, index, registerVoiceCommands, unregisterCommand]);

  // Handle view details action
  const handleViewDetails = useCallback(() => {
    if (cognitiveLoad > 85) {
      return; // Block action during high cognitive load
    }
    
    setIsActive(true);
    window.open(result.deepLink, '_blank');
    
    // Reset active state after interaction
    setTimeout(() => setIsActive(false), 1500);
  }, [result.deepLink, cognitiveLoad]);

  // Handle booking action
  const handleBook = useCallback(() => {
    if (cognitiveLoad > 85) {
      return; // Block action during high cognitive load
    }
    
    setIsLoading(true);
    
    // Simulate booking process with cognitive delay
    const delay = cognitiveLoad > 65 ? 1200 : 600;
    setTimeout(() => {
      window.open(result.deepLink, '_blank');
      setIsLoading(false);
    }, delay);
  }, [result.deepLink, cognitiveLoad]);

  // Handle image loading
  const handleImageLoad = () => {
    setImageLoaded(true);
  };

  // Handle image error
  const handleImageError = () => {
    setImageLoaded(true); // Still consider loaded to show fallback
  };

  // Determine card complexity based on cognitive load
  const showComplexCard = cognitiveLoad < 70;
  const showSimplifiedCard = cognitiveLoad >= 70 && cognitiveLoad < 85;
  const showMinimalCard = cognitiveLoad >= 85;

  // Skip rendering during extreme cognitive load
  if (cognitiveLoad > 92) {
    return (
      <div className="p-4 my-2 bg-gray-50 bg-opacity-20 rounded-xl border border-gray-200 border-opacity-30">
        <HealMonitor />
        <p className="mt-2 text-sm text-center opacity-80">Restoring search results...</p>
      </div>
    );
  }

  // Emotional styling
  const cardStyle = applyEmotionalStyling(emotionalState, {
    base: `rounded-xl border transition-all duration-500 overflow-hidden ${
      isActive ? 'ring-2 ring-blue-400 ring-opacity-50' : ''
    }`,
    resonanceLevel: calculatedResonance
  });

  // Determine price display
  const renderPrice = () => {
    if (result.price === undefined) return null;
    
    return (
      <div className="flex items-center">
        <span className={`font-semibold ${
          cognitiveLoad > 75 ? 'text-lg' : 'text-xl'
        }`}>
          {formatCurrency(result.price)}
        </span>
        {result.originalPrice && result.originalPrice > result.price && (
          <span className="ml-2 text-sm line-through opacity-70">
            {formatCurrency(result.originalPrice)}
          </span>
        )}
        {result.duration && cognitiveLoad < 80 && (
          <span className="ml-2 text-sm opacity-80">
            / {result.duration}
          </span>
        )}
      </div>
    );
  };

  // Render rating information
  const renderRating = () => {
    if (result.rating === undefined || cognitiveLoad > 80) return null;
    
    return (
      <div className="flex items-center mt-1">
        <div className="flex text-amber-400">
          {'★'.repeat(Math.round(result.rating))}
          {'☆'.repeat(5 - Math.round(result.rating))}
        </div>
        {result.reviewCount !== undefined && cognitiveLoad < 75 && (
          <span className="ml-2 text-sm opacity-80">
            ({result.reviewCount.toLocaleString()})
          </span>
        )}
      </div>
    );
  };

  return (
    <div 
      className={`${cardStyle} ${dyslexiaFontEnabled ? 'font-dyslexia' : 'font-sans'} mb-4`}
      data-soulprint="safe"
      aria-labelledby={`result-title-${result.id}`}
      aria-describedby={`result-desc-${result.id}`}
    >
      <div className={`flex ${
        showMinimalCard ? 'flex-col' : 'md:flex-row flex-col'
      }`}>
        {/* Image section */}
        <div className={`relative ${
          showMinimalCard ? 'w-full aspect-video' : 'md:w-1/3 w-full aspect-video md:aspect-auto'
        }`}>
          {!imageLoaded && (
            <div className="absolute inset-0 flex items-center justify-center bg-gray-100">
              <DogsBodLoader />
            </div>
          )}
          {result.imageUrl ? (
            <img
              src={result.imageUrl}
              alt={result.title}
              className={`w-full h-full object-cover transition-opacity duration-500 ${
                imageLoaded ? 'opacity-100' : 'opacity-0'
              }`}
              onLoad={handleImageLoad}
              onError={handleImageError}
              loading="lazy"
              decoding="async"
            />
          ) : (
            <div className="bg-gray-200 border-2 border-dashed w-full h-full flex items-center justify-center">
              <span className="text-gray-500">No image available</span>
            </div>
          )}
          
          {/* Resonance indicator */}
          {showComplexCard && (
            <div className="absolute top-2 right-2">
              <ResonanceIndicator level={calculatedResonance} compact={cognitiveLoad > 65} />
            </div>
          )}
          
          {/* Type badge */}
          {!showMinimalCard && (
            <div className="absolute bottom-2 left-2 px-2 py-1 bg-black bg-opacity-50 text-white text-xs rounded-md">
              {result.type.charAt(0).toUpperCase() + result.type.slice(1)}
            </div>
          )}
        </div>
        
        {/* Content section */}
        <div className={`p-4 flex-1 ${
          showMinimalCard ? 'bg-white bg-opacity-90' : 'bg-white bg-opacity-80'
        }`}>
          <div className="flex justify-between items-start">
            <div>
              <h3 
                id={`result-title-${result.id}`}
                className={`font-semibold ${
                  cognitiveLoad > 75 ? 'text-lg' : 'text-xl'
                } mb-1`}
              >
                {emotionalTruncate(result.title, cognitiveLoad)}
              </h3>
              
              {/* Location/distance */}
              {(result.location || result.distance) && cognitiveLoad < 85 && (
                <p className="text-sm opacity-90 mb-1">
                  {result.location && <span>{result.location}</span>}
                  {result.location && result.distance && <span> • </span>}
                  {result.distance && <span>{result.distance} away</span>}
                </p>
              )}
            </div>
            
            {/* Voice status indicator */}
            {isVoiceActive && showComplexCard && (
              <div className="ml-2">
                <VoiceStatus compact />
              </div>
            )}
          </div>
          
          {/* Rating and price */}
          {!showMinimalCard && (
            <div className="mt-2">
              {renderRating()}
              {renderPrice()}
            </div>
          )}
          
          {/* Description */}
          {result.description && showComplexCard && (
            <p 
              id={`result-desc-${result.id}`}
              className={`mt-3 ${
                cognitiveLoad > 65 ? 'text-sm' : 'text-base'
              } opacity-90`}
            >
              {emotionalTruncate(result.description, cognitiveLoad)}
            </p>
          )}
          
          {/* Tags and amenities */}
          {result.tags && result.tags.length > 0 && cognitiveLoad < 75 && (
            <div className="mt-3 flex flex-wrap gap-1">
              {result.tags.slice(0, cognitiveLoad > 70 ? 2 : 4).map(tag => (
                <span 
                  key={tag} 
                  className="px-2 py-1 text-xs rounded-full bg-blue-100 bg-opacity-40"
                >
                  {tag}
                </span>
              ))}
            </div>
          )}
          
          {/* Amenities */}
          {result.amenities && result.amenities.length > 0 && cognitiveLoad < 65 && (
            <div className="mt-3 flex flex-wrap gap-1">
              {result.amenities.slice(0, 3).map(amenity => (
                <span 
                  key={amenity} 
                  className="px-2 py-1 text-xs rounded-full bg-green-100 bg-opacity-40 flex items-center"
                >
                  <span className="mr-1" aria-hidden="true">✓</span>
                  {amenity}
                </span>
              ))}
            </div>
          )}
          
          {/* Provider */}
          {result.provider && cognitiveLoad < 80 && !showMinimalCard && (
            <p className="mt-2 text-sm opacity-80">
              Offered by: {result.provider}
            </p>
          )}
          
          {/* Action buttons */}
          <div className={`mt-4 flex gap-3 ${
            showMinimalCard ? 'justify-center' : ''
          }`}>
            <button
              onClick={handleViewDetails}
              className={`flex-1 py-2 px-4 rounded-lg transition-all duration-300 focus:outline-none focus:ring-2 focus:ring-blue-300 focus:ring-opacity-50 ${
                cognitiveLoad > 70 
                  ? 'bg-blue-100 bg-opacity-50' 
                  : 'bg-blue-100 bg-opacity-70 hover:bg-opacity-90'
              }`}
              aria-label={`View details for ${result.title}`}
              disabled={cognitiveLoad > 85}
            >
              {showMinimalCard ? 'Details' : 'View Details'}
            </button>
            
            {!showMinimalCard && (
              <button
                onClick={handleBook}
                className={`flex-1 py-2 px-4 rounded-lg transition-all duration-300 flex items-center justify-center focus:outline-none focus:ring-2 focus:ring-green-300 focus:ring-opacity-50 ${
                  isLoading || cognitiveLoad > 85
                    ? 'bg-green-100 bg-opacity-50' 
                    : 'bg-green-100 bg-opacity-70 hover:bg-opacity-90'
                }`}
                aria-label={`Book ${result.title}`}
                disabled={isLoading || cognitiveLoad > 85}
              >
                {isLoading ? (
                  <>
                    <DogsBodLoader />
                    <span className="ml-2">Booking...</span>
                  </>
                ) : (
                  'Book Now'
                )}
              </button>
            )}
          </div>
        </div>
      </div>
      
      {/* Cognitive load helper */}
      {cognitiveLoad > 65 && !showMinimalCard && (
        <div className="p-3 bg-yellow-100 bg-opacity-20 text-center text-sm">
          <p className="flex items-center justify-center">
            <span className="mr-2">🌿</span> 
            Take your time deciding. We'll keep this option available.
          </p>
        </div>
      )}
    </div>
  );
};

export default ResultCard;
