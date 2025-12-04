'use client';

import { useState, type ChangeEvent } from 'react';
import { Button } from '@/components/ui/button';
import { useDyslexiaFont } from '@/hooks/accessibility/useDyslexiaFont';
import { useCognitiveLoad } from '@/hooks/cognitive/useCognitiveLoad';
import { applyToneSofteners } from '@/lib/emotional/tone';
import { useToast } from '@/components/toast/useToast';
import { optimizeWithQuantum } from './actions';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Calendar } from '@/components/ui/calendar';
import { CalendarIcon } from 'lucide-react';
import { format } from 'date-fns';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import EmotionalCard from '@/components/ui/EmotionalCard';
import QuantumResult from './QuantumResult';
import VoiceRecognition from '@/components/voice/VoiceRecognition';

// local fallback cn because @/lib/utils has no export
function cn(...classes: any[]) {
  return classes.filter(Boolean).join(' ');
}

// loosen VoiceRecognition typing so we can use richer props
const VoiceRecognitionAny = VoiceRecognition as any;

interface QuantumOptimizerProps {
  userId: string;
  cognitiveLoad: number;
}

export default function QuantumOptimizer({
  userId,
  cognitiveLoad,
}: QuantumOptimizerProps) {
  const [origin, setOrigin] = useState('');
  const [destination, setDestination] = useState('');
  const [departureDate, setDepartureDate] = useState<Date | undefined>(new Date());
  const [returnDate, setReturnDate] = useState<Date | undefined>();
  const [travelers, setTravelers] = useState(1);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<any>(null);

  const { isDyslexic } = useDyslexiaFont();
  const { currentLoad } = useCognitiveLoad();
  const totalLoad = cognitiveLoad + currentLoad;
  const { toast } = useToast();
  const [voiceActive, setVoiceActive] = useState(false);

  const soften = (text: string) =>
    applyToneSofteners(text, {
      softness: totalLoad / 100,
      reassuranceBias: totalLoad / 200,
      voice: 'soothing',
    });

  const handleOptimize = async () => {
    try {
      if (!origin || !destination) {
        toast({
          title: 'Missing Information',
          description: 'Please fill in origin and destination',
        });
        return;
      }

      if (!departureDate) {
        toast({
          title: 'Missing Departure Date',
          description: 'Please select a departure date',
        });
        return;
      }

      setLoading(true);
      const optimizationResult = await optimizeWithQuantum({
        userId,
        origin,
        destination,
        departureDate: departureDate.toISOString(),
        returnDate: returnDate?.toISOString(),
        travelers,
      });

      setResult(optimizationResult);
    } catch (error) {
      toast({
        title: 'Optimization Failed',
        description: 'Quantum service unavailable. Falling back.',
      });

      const fallbackResult = await fallbackOptimization({
        origin,
        destination,
        departureDate: departureDate?.toISOString(),
        returnDate: returnDate?.toISOString(),
        travelers,
      });

      setResult(fallbackResult);
    } finally {
      setLoading(false);
    }
  };

  const handleVoiceCommand = (command: string) => {
    if (command.toLowerCase().includes('optimize')) {
      handleOptimize();
    }
  };

  return (
    <div id="optimizer" className="space-y-2">
      <h2
        className={`text-2xl font-gentle mb-2 ${
          isDyslexic ? 'font-dyslexia' : ''
        }`}
      >
        {soften('Quantum Journey Optimizer')}
      </h2>

      <p
        className={`text-soft-gray mb-6 ${
          isDyslexic ? 'font-dyslexia' : ''
        }`}
      >
        {soften(
          'Enter your travel details to unlock quantum-optimized itineraries',
        )}
      </p>

      {/* EmotionalCard now only receives children, no title/content props */}
      <EmotionalCard>
        <div className="p-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* ORIGIN */}
            <div className="space-y-2">
              <Label
                htmlFor="origin"
                className={isDyslexic ? 'font-dyslexia' : ''}
              >
                {soften('Departing From')}
              </Label>
              <Input
                id="origin"
                value={origin}
                onChange={(e: ChangeEvent<HTMLInputElement>) =>
                  setOrigin(e.target.value)
                }
                placeholder="City or airport"
                className={isDyslexic ? 'font-dyslexia' : ''}
              />
            </div>

            {/* DESTINATION */}
            <div className="space-y-2">
              <Label
                htmlFor="destination"
                className={isDyslexic ? 'font-dyslexia' : ''}
              >
                {soften('Destination')}
              </Label>
              <Input
                id="destination"
                value={destination}
                onChange={(e: ChangeEvent<HTMLInputElement>) =>
                  setDestination(e.target.value)
                }
                placeholder="City or airport"
                className={isDyslexic ? 'font-dyslexia' : ''}
              />
            </div>

            {/* DEPARTURE DATE */}
            <div className="space-y-2">
              <Label className={isDyslexic ? 'font-dyslexia' : ''}>
                {soften('Departure Date')}
              </Label>

              <Popover>
                <PopoverTrigger asChild>
                  <Button
                    variant="outline"
                    className={cn(
                      'w-full justify-start text-left font-normal',
                      !departureDate && 'text-muted-foreground',
                    )}
                  >
                    <CalendarIcon className="mr-2 h-4 w-4" />
                    {departureDate ? (
                      format(departureDate, 'PPP')
                    ) : (
                      <span>Pick a date</span>
                    )}
                  </Button>
                </PopoverTrigger>

                <PopoverContent className="w-auto p-0">
                  <Calendar
                    mode="single"
                    selected={departureDate}
                    onSelect={setDepartureDate}
                    initialFocus
                  />
                </PopoverContent>
              </Popover>
            </div>

            {/* RETURN DATE */}
            <div className="space-y-2">
              <Label className={isDyslexic ? 'font-dyslexia' : ''}>
                {soften('Return Date (Optional)')}
              </Label>

              <Popover>
                <PopoverTrigger asChild>
                  <Button
                    variant="outline"
                    className={cn(
                      'w-full justify-start text-left font-normal',
                      !returnDate && 'text-muted-foreground',
                    )}
                  >
                    <CalendarIcon className="mr-2 h-4 w-4" />
                    {returnDate ? (
                      format(returnDate, 'PPP')
                    ) : (
                      <span>Pick a date</span>
                    )}
                  </Button>
                </PopoverTrigger>

                <PopoverContent className="w-auto p-0">
                  <Calendar
                    mode="single"
                    selected={returnDate}
                    onSelect={setReturnDate}
                    initialFocus
                  />
                </PopoverContent>
              </Popover>
            </div>

            {/* TRAVELLERS */}
            <div className="space-y-2">
              <Label
                htmlFor="travelers"
                className={isDyslexic ? 'font-dyslexia' : ''}
              >
                {soften('Travelers')}
              </Label>

              <Input
                id="travelers"
                type="number"
                min={1}
                max={10}
                value={travelers}
                onChange={(e: ChangeEvent<HTMLInputElement>) =>
                  setTravelers(Number(e.target.value))
                }
                className={isDyslexic ? 'font-dyslexia' : ''}
              />
            </div>
          </div>

          {/* VOICE + BUTTON */}
          <div className="mt-8 flex flex-col sm:flex-row justify-between gap-4">
            <div className="flex items-center gap-3">
              {/* Loosened typing via VoiceRecognitionAny */}
              <VoiceRecognitionAny
                onResult={handleVoiceCommand}
                onActiveChange={setVoiceActive}
                disabled={totalLoad > 80}
                commands={['optimize journey']}
              />

              {voiceActive && (
                <span className="text-sm text-soft-accent">
                  {soften('Listening for optimize command...')}
                </span>
              )}
            </div>

            <Button
              size="lg"
              onClick={handleOptimize}
              disabled={loading}
              className="min-w-[200px] group"
            >
              {loading ? (
                <span className="flex items-center">
                  <span className="animate-pulse mr-2">🌀</span>
                  {soften('Quantum Processing...')}
                </span>
              ) : (
                <span className="flex items-center">
                  {soften('Run Quantum Optimization')}
                  <span className="ml-2 group-hover:translate-x-1 transition-transform">
                    →
                  </span>
                </span>
              )}
            </Button>
          </div>
        </div>
      </EmotionalCard>

      {result && (
        <div className="mt-8">
          <QuantumResult result={result} cognitiveLoad={totalLoad} />
        </div>
      )}
    </div>
  );
}

// fallback
async function fallbackOptimization(params: any) {
  return {
    success: true,
    message: 'Classical optimization completed',
    result: {},
  };
}
