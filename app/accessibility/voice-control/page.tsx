// app/accessibility/voice-control/page.tsx
'use client';

import React, { useState, useEffect, useCallback, useRef } from 'react';
import { useVoiceControl } from '@/hooks/accessibility/useVoiceControl';
import { useCognitiveLoad } from '@/hooks/cognitive/useCognitiveLoad';
import GentleTitle from '@/components/ui/GentleTitle';
// IMPORTANT: use the component file directly
import CalmSection from '../../../components/ui/CalmSection';
import { Button } from '@/components/ui/button';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from '@/components/ui/card';
import {
  Volume2,
  Mic,
  MicOff,
  CheckCircle,
  RotateCcw,
  Headphones,
  Info,
} from 'lucide-react';
import { useRouter } from 'next/navigation';

const VoiceControlPage = () => {
  const router = useRouter();
  const [isActive, setIsActive] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [recognitionStatus, setRecognitionStatus] = useState<
    'idle' | 'listening' | 'processing' | 'success' | 'error'
  >('idle');
  const [lastCommand, setLastCommand] = useState('');
  const [commandHistory, setCommandHistory] = useState<string[]>([]);
  const [sensitivity, setSensitivity] = useState(75);
  const [feedbackVolume, setFeedbackVolume] = useState(80);
  const [feedbackEnabled, setFeedbackEnabled] = useState(true);
  const [saveStatus, setSaveStatus] = useState<'idle' | 'saving' | 'saved'>(
    'idle',
  );

  const { isVoiceActive, enableVoice, disableVoice, registerVoiceCommand } =
    useVoiceControl();
  const { reduceLoad } = useCognitiveLoad();
  const recognitionTimeout = useRef<NodeJS.Timeout | null>(null);

  // Sample voice commands
  const voiceCommands = [
    { command: 'go home', description: 'Navigate to homepage' },
    { command: 'search flights', description: 'Open flight search' },
    { command: 'book hotel', description: 'Start hotel booking' },
    { command: 'my trips', description: 'View your itineraries' },
    { command: 'help', description: 'Open help center' },
    { command: 'enable voice control', description: 'Turn on voice commands' },
    { command: 'disable voice control', description: 'Turn off voice commands' },
    { command: 'increase volume', description: 'Make voice feedback louder' },
    { command: 'decrease volume', description: 'Make voice feedback quieter' },
    { command: 'read page', description: 'Read page content aloud' },
    { command: 'stop', description: 'Stop current action' },
  ];

  // Handle test command
  const simulateCommandRecognition = useCallback(
    (command: string) => {
      setRecognitionStatus('processing');
      setLastCommand(command);

      // Simulate processing delay
      setTimeout(() => {
        setRecognitionStatus('success');
        setCommandHistory(prev => [command, ...prev.slice(0, 9)]); // Keep last 10 commands

        if (feedbackEnabled) {
          // Real implementation would play an audio cue here
          // eslint-disable-next-line no-console
          console.log('Playing success sound');
        }

        // Auto stop after successful recognition
        setTimeout(() => {
          if (isListening) {
            stopListening();
          }
        }, 2000);
      }, 1000);
    },
    [feedbackEnabled, isListening],
  );

  const handleTestCommand = useCallback(() => {
    simulateCommandRecognition('test voice control');
  }, [simulateCommandRecognition]);

  // Load settings from localStorage
  useEffect(() => {
    reduceLoad(); // Reduce cognitive load on page open

    const savedSettings = localStorage.getItem('voiceSettings');
    if (savedSettings) {
      try {
        const parsed = JSON.parse(savedSettings);
        setIsActive(parsed.isActive ?? false);
        setSensitivity(parsed.sensitivity ?? 75);
        setFeedbackVolume(parsed.feedbackVolume ?? 80);
        setFeedbackEnabled(parsed.feedbackEnabled ?? true);

        if (parsed.isActive) {
          enableVoice();
        }
      } catch (e) {
        console.error('Failed to parse voice settings', e);
      }
    } else if (isVoiceActive) {
      // If hook says voice is already active, mirror that
      setIsActive(true);
    }

    // Register test command
    registerVoiceCommand('test voice control', handleTestCommand);

    return () => {
      if (recognitionTimeout.current) {
        clearTimeout(recognitionTimeout.current);
      }
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Toggle voice control
  const handleToggleVoiceControl = (checked: boolean) => {
    setIsActive(checked);
    if (checked) {
      enableVoice();
    } else {
      disableVoice();
      stopListening();
    }
  };

  // Start listening for commands
  const startListening = () => {
    if (!isActive) return;

    setIsListening(true);
    setRecognitionStatus('listening');
    setLastCommand('');

    if (recognitionTimeout.current) {
      clearTimeout(recognitionTimeout.current);
    }

    recognitionTimeout.current = setTimeout(() => {
      simulateCommandRecognition('listening started');
    }, 1500);
  };

  // Stop listening
  const stopListening = () => {
    setIsListening(false);
    setRecognitionStatus('idle');
    if (recognitionTimeout.current) {
      clearTimeout(recognitionTimeout.current);
    }
  };

  // Save settings to localStorage
  const handleSave = () => {
    setSaveStatus('saving');
    try {
      const settings = {
        isActive,
        sensitivity,
        feedbackVolume,
        feedbackEnabled,
      };

      localStorage.setItem('voiceSettings', JSON.stringify(settings));
      setTimeout(() => {
        setSaveStatus('saved');
        setTimeout(() => setSaveStatus('idle'), 3000);
      }, 500);
    } catch (e) {
      console.error('Failed to save settings', e);
      setSaveStatus('idle');
    }
  };

  // Reset to default settings
  const handleReset = () => {
    setIsActive(false);
    setSensitivity(75);
    setFeedbackVolume(80);
    setFeedbackEnabled(true);
    setCommandHistory([]);
    setLastCommand('');
    stopListening();
    disableVoice();
    localStorage.removeItem('voiceSettings');
    setSaveStatus('idle');
  };

  const getStatusColor = () => {
    switch (recognitionStatus) {
      case 'listening':
        return 'bg-blue-500';
      case 'processing':
        return 'bg-yellow-500';
      case 'success':
        return 'bg-green-500';
      case 'error':
        return 'bg-red-500';
      default:
        return 'bg-gray-300';
    }
  };

  const getStatusText = () => {
    switch (recognitionStatus) {
      case 'idle':
        return 'Ready to listen';
      case 'listening':
        return 'Listening... Speak now';
      case 'processing':
        return 'Processing your command';
      case 'success':
        return 'Command recognized!';
      case 'error':
        return "Sorry, I didn't catch that";
      default:
        return '';
    }
  };

  return (
    <div className="container mx-auto px-4 py-8 max-w-4xl">
      <GentleTitle className="mb-6 flex items-center gap-3">
        <Volume2 size={32} /> Voice Control Settings
      </GentleTitle>

      <CalmSection title="Voice Control">
        <p className="mb-6 text-lg">
          Control the website using your voice. Enable voice commands to
          navigate, search, and interact without touching your device.
        </p>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
          {/* Settings Card */}
          <Card className="bg-white/90 shadow-lg">
            <CardHeader>
              <CardTitle className="text-xl font-semibold">
                Voice Control Settings
              </CardTitle>
              <CardDescription>
                Configure how voice commands work
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-6">
                {/* Voice Control Toggle */}
                <div className="flex items-center justify-between p-4 bg-blue-50 rounded-lg">
                  <div>
                    <Label className="text-lg font-medium">
                      Enable Voice Control
                    </Label>
                    <p className="text-sm text-gray-600 mt-1">
                      Allow voice commands system-wide
                    </p>
                  </div>
                  <Switch
                    checked={isActive}
                    onCheckedChange={handleToggleVoiceControl}
                    aria-label="Toggle voice control"
                  />
                </div>

                {/* Sensitivity Slider */}
                <div className="space-y-3">
                  <Label className="text-lg font-medium">
                    Microphone Sensitivity: {sensitivity}%
                  </Label>
                  <div className="flex items-center gap-4">
                    <MicOff className="text-gray-500" />
                    <div className="flex-1">
                      <input
                        type="range"
                        min="0"
                        max="100"
                        value={sensitivity}
                        onChange={e =>
                          setSensitivity(Number(e.target.value) || 0)
                        }
                        className="w-full h-2 bg-blue-100 rounded-lg appearance-none cursor-pointer"
                        aria-label="Microphone sensitivity"
                      />
                    </div>
                    <Mic className="text-blue-600" />
                  </div>
                  <p className="text-sm text-gray-600">
                    Adjust if commands aren&apos;t being recognized consistently
                  </p>
                </div>

                {/* Feedback Volume */}
                <div className="space-y-3">
                  <Label className="text-lg font-medium">
                    Feedback Volume: {feedbackVolume}%
                  </Label>
                  <div className="flex items-center gap-4">
                    <Volume2 className="text-gray-500" />
                    <div className="flex-1">
                      <input
                        type="range"
                        min="0"
                        max="100"
                        value={feedbackVolume}
                        onChange={e =>
                          setFeedbackVolume(Number(e.target.value) || 0)
                        }
                        className="w-full h-2 bg-blue-100 rounded-lg appearance-none cursor-pointer"
                        aria-label="Feedback volume"
                      />
                    </div>
                    <Headphones className="text-blue-600" />
                  </div>
                  <p className="text-sm text-gray-600">
                    Volume for voice feedback and confirmation sounds
                  </p>
                </div>

                {/* Feedback Toggle */}
                <div className="flex items-center justify-between p-4 bg-blue-50 rounded-lg">
                  <div>
                    <Label className="text-lg font-medium">
                      Voice Feedback
                    </Label>
                    <p className="text-sm text-gray-600 mt-1">
                      Hear spoken responses to your commands
                    </p>
                  </div>
                  <Switch
                    checked={feedbackEnabled}
                    onCheckedChange={setFeedbackEnabled}
                    aria-label="Toggle voice feedback"
                  />
                </div>

                {/* Action Buttons */}
                <div className="flex flex-wrap gap-4 pt-4">
                  <Button
                    onClick={handleSave}
                    className="flex-1 min-w-[120px]"
                    aria-label="Save settings"
                  >
                    {saveStatus === 'saving' ? (
                      'Saving...'
                    ) : saveStatus === 'saved' ? (
                      <span className="flex items-center gap-2">
                        <CheckCircle size={18} /> Saved
                      </span>
                    ) : (
                      'Save Settings'
                    )}
                  </Button>

                  <Button
                    variant="outline"
                    onClick={handleReset}
                    className="flex-1 min-w-[120px]"
                    aria-label="Reset to default settings"
                  >
                    <span className="flex items-center gap-2">
                      <RotateCcw size={16} /> Reset
                    </span>
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Voice Tester Card */}
          <Card className="bg-white/90 shadow-lg">
            <CardHeader>
              <CardTitle className="text-xl font-semibold">
                Voice Command Tester
              </CardTitle>
              <CardDescription>Test and train voice commands</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-6">
                {/* Status Indicator */}
                <div className="p-4 bg-blue-50 rounded-lg">
                  <div className="flex items-center gap-3 mb-2">
                    <div
                      className={`w-4 h-4 rounded-full ${getStatusColor()} animate-pulse`}
                    />
                    <span className="font-medium">{getStatusText()}</span>
                  </div>

                  {recognitionStatus === 'listening' && (
                    <div className="mt-3">
                      <div className="flex gap-1 h-6">
                        {Array.from({ length: 8 }).map((_, i) => (
                          <div
                            key={i}
                            className="flex-1 bg-blue-400 rounded-md animate-bounce"
                            style={{
                              animationDelay: `${i * 0.1}s`,
                              animationDuration: '0.8s',
                              height: `${
                                Math.floor(Math.random() * 20) + 10
                              }px`,
                            }}
                          />
                        ))}
                      </div>
                    </div>
                  )}

                  {lastCommand && (
                    <div className="mt-3 p-3 bg-white rounded border border-blue-200">
                      <p className="font-medium">Last command:</p>
                      <p className="text-lg mt-1">{lastCommand}</p>
                    </div>
                  )}
                </div>

                {/* Test Controls */}
                <div className="flex flex-wrap gap-3">
                  <Button
                    onClick={startListening}
                    disabled={!isActive || isListening}
                    className="flex-1 min-w-[140px]"
                    aria-label="Start listening"
                  >
                    <span className="flex items-center gap-2">
                      <Mic size={16} /> Start Listening
                    </span>
                  </Button>

                  <Button
                    onClick={stopListening}
                    disabled={!isListening}
                    variant="secondary"
                    className="flex-1 min-w-[140px]"
                    aria-label="Stop listening"
                  >
                    Stop Listening
                  </Button>

                  <Button
                    onClick={handleTestCommand}
                    variant="outline"
                    className="text-blue-600"
                    aria-label="Test voice command"
                  >
                    Test Command
                  </Button>
                </div>

                {/* Command History */}
                <div className="mt-4">
                  <Label className="text-lg font-medium mb-2">
                    Recent Commands
                  </Label>
                  {commandHistory.length > 0 ? (
                    <div className="border rounded-lg divide-y">
                      {commandHistory.map((cmd, index) => (
                        <div key={index} className="p-3 bg-white/80">
                          {cmd}
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="text-gray-500 italic p-3 bg-blue-50 rounded-lg">
                      No commands yet. Try saying something!
                    </p>
                  )}
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Voice Commands Reference */}
        <Card className="bg-white/90 shadow-lg">
          <CardHeader>
            <CardTitle className="text-xl font-semibold flex items-center gap-2">
              <Info size={20} /> Available Voice Commands
            </CardTitle>
            <CardDescription>
              These commands work throughout the website
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {voiceCommands.map((cmd, index) => (
                <div
                  key={index}
                  className="p-4 bg-blue-50 rounded-lg border border-blue-100 hover:border-blue-300 transition-colors"
                >
                  <div className="font-medium text-blue-700">
                    {cmd.command}
                  </div>
                  <div className="text-gray-600 mt-1">
                    {cmd.description}
                  </div>
                </div>
              ))}
            </div>

            <div className="mt-6 p-4 bg-yellow-50 rounded-lg border border-yellow-200">
              <h3 className="font-medium text-yellow-800 flex items-center gap-2">
                <Info size={16} /> Tips for Best Results
              </h3>
              <ul className="list-disc pl-6 mt-2 text-yellow-700 space-y-1">
                <li>Speak clearly at a natural pace</li>
                <li>Use in a quiet environment</li>
                <li>Position yourself close to the microphone</li>
                <li>Pause briefly after saying the command</li>
                <li>
                  Start commands with action words (&quot;search&quot;,
                  &quot;go to&quot;, &quot;show&quot;)
                </li>
              </ul>
            </div>
          </CardContent>
        </Card>

        {/* Help Section */}
        <div className="mt-8 grid grid-cols-1 md:grid-cols-2 gap-6">
          <Card className="bg-blue-50/50 border border-blue-200">
            <CardContent className="p-6">
              <h3 className="text-lg font-semibold mb-3">Need More Help?</h3>
              <p className="mb-4">
                Visit our support center for detailed guides on using voice
                commands.
              </p>
              <Button
                variant="outline"
                className="w-full"
                onClick={() => router.push('/Support')}
              >
                Visit Support Center
              </Button>
            </CardContent>
          </Card>

          <Card className="bg-green-50/50 border border-green-200">
            <CardContent className="p-6">
              <h3 className="text-lg font-semibold mb-3">Troubleshooting</h3>
              <ul className="list-disc pl-6 space-y-1 text-green-700 mb-4">
                <li>Ensure microphone access is allowed</li>
                <li>Check browser supports voice recognition</li>
                <li>Adjust microphone sensitivity if needed</li>
                <li>Try using headphones with a built-in mic</li>
              </ul>
              <Button
                variant="outline"
                className="w-full border-green-300 text-green-700 hover:bg-green-100"
                onClick={handleReset}
              >
                Reset Voice Settings
              </Button>
            </CardContent>
          </Card>
        </div>
      </CalmSection>
    </div>
  );
};

export default VoiceControlPage;
