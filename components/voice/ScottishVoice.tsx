// components/voice/ScottishVoice.tsx
'use client';

import { useEffect, useRef, useState } from 'react';
import { Button } from '@/components/ui/button';
import { PlayIcon, SquareIcon } from 'lucide-react';
import { playVoicePreview } from '@/lib/voice/voicePreview';
import { useToast } from '@/components/ui/use-toast';

export interface ScottishVoiceProps {
  text?: string;
  agentId?: string;
  voiceProfile?: string;
  size?: 'sm' | 'default';
  className?: string;
}

export function ScottishVoice({
  text = 'You’re doing grand. Let’s keep this journey gentle and focused.',
  agentId = 'scottish-guide',
  voiceProfile = 'scottish_calm',
  size = 'sm',
  className
}: ScottishVoiceProps) {
  const [isPlaying, setIsPlaying] = useState(false);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const { toast } = useToast();

  const stopAudio = () => {
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current = null;
    }
    setIsPlaying(false);
  };

  const handlePlay = async () => {
    if (isPlaying) {
      stopAudio();
      return;
    }

    try {
      setIsPlaying(true);
      const audio = await playVoicePreview(agentId, voiceProfile);
      audioRef.current = audio;

      audio.onended = () => {
        setIsPlaying(false);
        audioRef.current = null;
      };

      audio.onerror = () => {
        setIsPlaying(false);
        audioRef.current = null;
        toast({
          title: 'Scottish voice unavailable',
          description: 'Could not load the Scottish voice preview.',
          variant: 'destructive'
        });
      };

      try {
        (audio as any)._sampleText = text;
      } catch {}
    } catch {
      setIsPlaying(false);
      toast({
        title: 'Preview error',
        description: 'Failed to start Scottish voice preview.',
        variant: 'destructive'
      });
    }
  };

  useEffect(() => {
    return () => {
      if (audioRef.current) {
        audioRef.current.pause();
      }
    };
  }, []);

  return (
    <div className={className}>
      <div className="flex items-center gap-3">
        <Button
          type="button"
          onClick={handlePlay}
          size={size}
          variant="outline"
          className="flex items-center gap-2"
        >
          {isPlaying ? (
            <>
              <SquareIcon className="h-4 w-4" />
              Stop Scottish voice
            </>
          ) : (
            <>
              <PlayIcon className="h-4 w-4" />
              Play Scottish voice
            </>
          )}
        </Button>

        {text && (
          <span className="text-xs sm:text-sm text-gray-600 italic">
            “{text}”
          </span>
        )}
      </div>
    </div>
  );
}

export default ScottishVoice;
