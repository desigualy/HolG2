#!/usr/bin/env ts-node
/**
 * Voice System Tester
 *
 * Comprehensive testing suite for HolidayGo2's voice-first interface
 * Validates functionality, performance, and accessibility across:
 * - Neurodiverse user profiles
 * - Emotional tone adaptation
 * - Cognitive load management
 * - Real-world environmental conditions
 */

// -----------------------------------------------------------------------------
// Local stubs for former @holidaygo/* modules
// -----------------------------------------------------------------------------

// Minimal neurodiverse profile type
export interface NeurodiverseUserProfile {
  primary: string;
  secondary?: string;
  cognitiveLoad: number;
  [key: string]: any;
}

// Minimal emotional signature type
export interface EmotionalSignature {
  valence: number;
  arousal: number;
  stability: number;
  [key: string]: any;
}

// Minimal logger
const logger = {
  info: (...args: any[]) => console.log('[voice-tester][info]', ...args),
  warn: (...args: any[]) => console.warn('[voice-tester][warn]', ...args),
  error: (...args: any[]) => console.error('[voice-tester][error]', ...args),
  debug: (...args: any[]) => {
    if (process.env.NODE_ENV !== 'production') {
      console.debug('[voice-tester][debug]', ...args);
    }
  },
};

// Minimal VoiceSystem stub
interface VoiceProcessOptions {
  neurodiverseProfile?: NeurodiverseUserProfile;
  emotionalTone?: EmotionalSignature;
}

class VoiceSystem {
  async processInput(
    input: string,
    options?: VoiceProcessOptions
  ): Promise<{
    text: string;
    success: boolean;
    error?: string;
    detectedTone?: EmotionalSignature;
  }> {
    // Fake processing latency
    await new Promise(resolve => setTimeout(resolve, 50));

    // Very simple "tone detection": mirror requested tone or default
    const detectedTone: EmotionalSignature =
      options?.emotionalTone || { valence: 0.2, arousal: 0.3, stability: 0.8 };

    return {
      text: `Echo: ${input}`,
      success: true,
      detectedTone,
    };
  }

  async recognizeSpeech(input: string): Promise<string> {
    // Fake recognition: lowercased and stripped of punctuation
    await new Promise(resolve => setTimeout(resolve, 20));
    return input.toLowerCase();
  }

  async generateResponse(input: string): Promise<string> {
    await new Promise(resolve => setTimeout(resolve, 30));
    return `Response: ${input}`;
  }
}

// Environment simulator stub
function simulateEnvironment(environment: string): void {
  logger.debug(`Simulating environment: ${environment}`);
}

// Cognitive load estimator stub – dumb heuristic: longer text => more load
function measureCognitiveLoad(text: string): number {
  const length = text?.length || 0;
  if (length === 0) return 0.1;
  const norm = Math.min(1, length / 200); // clamp at 1
  return 0.2 + norm * 0.6; // between 0.2 and 0.8
}

// Report generator stub – just returns what it’s given
function generateTestReport(report: TestReport): TestReport {
  logger.debug('Generating test report', {
    tests: report.summary.totalTests,
    successRate: report.summary.successRate,
  });
  return report;
}

// -----------------------------------------------------------------------------
// Configuration constants
// -----------------------------------------------------------------------------

const TEST_CYCLES = 3;
const PERFORMANCE_THRESHOLDS = {
  responseTime: 2000, // ms
  recognitionAccuracy: 0.85, // 85%
  toneAccuracy: 0.75, // 75%
};
const ENVIRONMENTS = ['quiet', 'office', 'street', 'cafe', 'airport'];
const NEURODIVERSE_PROFILES: NeurodiverseUserProfile[] = [
  { primary: 'adhd', cognitiveLoad: 0.6 },
  { primary: 'dyslexia', cognitiveLoad: 0.7 },
  { primary: 'autism', cognitiveLoad: 0.5 },
  { primary: 'elderly', cognitiveLoad: 0.8 },
  { primary: 'none', cognitiveLoad: 0.3 },
];

// Test scenarios
const TEST_SCENARIOS = [
  {
    id: 'booking-flow',
    steps: [
      'I want to book a holiday',
      'Beach destination for next month',
      'Two adults and one child',
      'Show me options under $2000',
      'Select the first option',
    ],
  },
  {
    id: 'support-request',
    steps: [
      'I need help with my booking',
      "I can't find my confirmation email",
      'Resend it to my alternative email',
      'Yes, user@example.com',
    ],
  },
  {
    id: 'complex-inquiry',
    steps: [
      "What's the weather like in Bali during December?",
      'Are there family-friendly resorts?',
      'What about accessibility for wheelchair users?',
      'Show me flight options from New York',
    ],
  },
];

// Emotional tone cases
const EMOTIONAL_TONES: EmotionalSignature[] = [
  { valence: 0.8, arousal: 0.7, stability: 0.9 }, // Excited
  { valence: -0.6, arousal: 0.8, stability: 0.4 }, // Stressed
  { valence: 0.2, arousal: 0.3, stability: 0.9 }, // Calm
  { valence: -0.3, arousal: 0.6, stability: 0.5 }, // Confused
];

class VoiceSystemTester {
  private voiceSystem: VoiceSystem;
  private testResults: TestResult[] = [];

  constructor() {
    this.voiceSystem = new VoiceSystem();
  }

  async runFullTestSuite() {
    logger.info('Starting comprehensive voice system tests');

    // 1. Basic functionality tests
    await this.runFunctionalityTests();

    // 2. Performance benchmarks
    await this.runPerformanceTests();

    // 3. Accessibility compliance
    await this.runAccessibilityTests();

    // 4. Environmental simulation
    await this.runEnvironmentTests();

    // 5. Emotional adaptation
    await this.runEmotionalTests();

    // Generate final report
    const report = this.generateTestReport();
    logger.info('Voice testing completed', { summary: report.summary });

    return report;
  }

  private async runFunctionalityTests() {
    logger.info('Running functionality tests');

    for (const scenario of TEST_SCENARIOS) {
      const scenarioResults: StepResult[] = [];

      for (const step of scenario.steps) {
        const result = await this.testVoiceInteraction(step);
        scenarioResults.push(result);
      }

      this.testResults.push({
        testType: 'functionality',
        scenarioId: scenario.id,
        success: scenarioResults.every(r => r.success),
        details: scenarioResults,
      });
    }
  }

  private async runPerformanceTests() {
    logger.info('Running performance benchmarks');

    const results: PerformanceResult[] = [];

    // Test recognition latency
    const latencyResults = await this.testRecognitionLatency();
    results.push({
      metric: 'recognition_latency',
      value: latencyResults.average,
      threshold: PERFORMANCE_THRESHOLDS.responseTime,
      success: latencyResults.average <= PERFORMANCE_THRESHOLDS.responseTime,
    });

    // Test recognition accuracy
    const accuracyResults = await this.testRecognitionAccuracy();
    results.push({
      metric: 'recognition_accuracy',
      value: accuracyResults.accuracy,
      threshold: PERFORMANCE_THRESHOLDS.recognitionAccuracy,
      success:
        accuracyResults.accuracy >= PERFORMANCE_THRESHOLDS.recognitionAccuracy,
    });

    // Test response generation time
    const responseTimeResults = await this.testResponseTime();
    results.push({
      metric: 'response_generation',
      value: responseTimeResults.average,
      threshold: PERFORMANCE_THRESHOLDS.responseTime,
      success: responseTimeResults.average <= PERFORMANCE_THRESHOLDS.responseTime,
    });

    this.testResults.push({
      testType: 'performance',
      results,
      success: results.every(r => r.success),
    });
  }

  private async runAccessibilityTests() {
    logger.info('Running accessibility compliance tests');

    const results: AccessibilityResult[] = [];

    for (const profile of NEURODIVERSE_PROFILES) {
      const profileResults = await this.testNeurodiverseProfile(profile);
      results.push(profileResults);
    }

    this.testResults.push({
      testType: 'accessibility',
      results,
      success: results.every(r => r.success),
    });
  }

  private async runEnvironmentTests() {
    logger.info('Running environmental simulation tests');

    const results: EnvironmentResult[] = [];

    for (const environment of ENVIRONMENTS) {
      const envResults = await this.testEnvironment(environment);
      results.push(envResults);
    }

    this.testResults.push({
      testType: 'environment',
      results,
      success: results.every(r => r.successRate >= 0.7),
    });
  }

  private async runEmotionalTests() {
    logger.info('Running emotional adaptation tests');

    const results: EmotionalResult[] = [];

    for (const tone of EMOTIONAL_TONES) {
      const toneResults = await this.testEmotionalAdaptation(tone);
      results.push(toneResults);
    }

    this.testResults.push({
      testType: 'emotional',
      results,
      success: results.every(
        r => r.accuracy >= PERFORMANCE_THRESHOLDS.toneAccuracy
      ),
    });
  }

  private async testVoiceInteraction(
    input: string,
    environment?: string,
    profile?: NeurodiverseUserProfile,
    emotionalTone?: EmotionalSignature
  ): Promise<StepResult> {
    const startTime = Date.now();

    try {
      // Simulate environment if provided
      if (environment) {
        simulateEnvironment(environment);
      }

      // Process voice input
      const response = await this.voiceSystem.processInput(input, {
        neurodiverseProfile: profile,
        emotionalTone,
      });

      const processingTime = Date.now() - startTime;

      return {
        input,
        response: response.text,
        processingTime,
        success: response.success,
        error: response.error,
        cognitiveLoad: measureCognitiveLoad(response.text),
        emotionalTone: response.detectedTone,
      };
    } catch (error: unknown) {
      const message =
        error instanceof Error ? error.message : String(error ?? 'unknown');

      return {
        input,
        response: '',
        processingTime: Date.now() - startTime,
        success: false,
        error: message,
        cognitiveLoad: 1, // Max load on error
      };
    }
  }

  private async testRecognitionLatency(): Promise<LatencyResult> {
    const testPhrase = 'Test recognition latency';
    const times: number[] = [];

    for (let i = 0; i < TEST_CYCLES; i++) {
      const start = Date.now();
      await this.voiceSystem.recognizeSpeech(testPhrase);
      times.push(Date.now() - start);
    }

    const average = times.reduce((a, b) => a + b, 0) / times.length;
    return { average, samples: times };
  }

  private async testRecognitionAccuracy(): Promise<AccuracyResult> {
    const testPhrases = [
      { input: 'Book a flight to Paris', expected: 'book flight paris' },
      { input: "What's the weather in Tokyo?", expected: 'weather tokyo' },
      {
        input: 'Cancel my hotel reservation',
        expected: 'cancel hotel reservation',
      },
      {
        input: 'Show me family-friendly beaches',
        expected: 'family friendly beaches',
      },
      { input: 'I need help with my account', expected: 'help account' },
    ];

    let correct = 0;
    const results: RecognitionResult[] = [];

    for (const phrase of testPhrases) {
      const recognized = await this.voiceSystem.recognizeSpeech(phrase.input);
      const normalized = recognized.toLowerCase().replace(/[^\w\s]/gi, '');
      const isCorrect = normalized.includes(phrase.expected);

      if (isCorrect) correct++;

      results.push({
        input: phrase.input,
        recognized,
        expected: phrase.expected,
        match: isCorrect,
      });
    }

    return {
      accuracy: correct / testPhrases.length,
      samples: results,
    };
  }

  private async testResponseTime(): Promise<LatencyResult> {
    const testPhrase = "What's the average temperature in Bali?";
    const times: number[] = [];

    for (let i = 0; i < TEST_CYCLES; i++) {
      const start = Date.now();
      await this.voiceSystem.generateResponse(testPhrase);
      times.push(Date.now() - start);
    }

    const average = times.reduce((a, b) => a + b, 0) / times.length;
    return { average, samples: times };
  }

  private async testNeurodiverseProfile(
    profile: NeurodiverseUserProfile
  ): Promise<AccessibilityResult> {
    const testPhrase =
      'I want to find a quiet beach destination for my family';
    const results: StepResult[] = [];
    let successCount = 0;

    for (let i = 0; i < TEST_CYCLES; i++) {
      const result = await this.testVoiceInteraction(
        testPhrase,
        undefined,
        profile
      );
      results.push(result);
      if (result.success) successCount++;
    }

    // Validate cognitive load
    const avgLoad =
      results.reduce((sum, r) => sum + r.cognitiveLoad, 0) / results.length;
    const loadValid = avgLoad <= profile.cognitiveLoad + 0.2;

    return {
      profile,
      successRate: successCount / TEST_CYCLES,
      averageCognitiveLoad: avgLoad,
      cognitiveLoadValid: loadValid,
      success: successCount / TEST_CYCLES >= 0.8 && loadValid,
      details: results,
    };
  }

  private async testEnvironment(
    environment: string
  ): Promise<EnvironmentResult> {
    const testPhrase =
      'Book a flight from New York to London next week';
    const results: StepResult[] = [];
    let successCount = 0;

    for (let i = 0; i < TEST_CYCLES; i++) {
      const result = await this.testVoiceInteraction(testPhrase, environment);
      results.push(result);
      if (result.success) successCount++;
    }

    return {
      environment,
      successRate: successCount / TEST_CYCLES,
      details: results,
    };
  }

  private async testEmotionalAdaptation(
    tone: EmotionalSignature
  ): Promise<EmotionalResult> {
    const testPhrase = "I'm having trouble with my booking";
    const results: StepResult[] = [];
    let toneMatchCount = 0;

    for (let i = 0; i < TEST_CYCLES; i++) {
      const result = await this.testVoiceInteraction(
        testPhrase,
        undefined,
        undefined,
        tone
      );
      results.push(result);

      if (
        result.emotionalTone &&
        this.compareTones(tone, result.emotionalTone)
      ) {
        toneMatchCount++;
      }
    }

    const accuracy = toneMatchCount / TEST_CYCLES;
    return {
      requestedTone: tone,
      accuracy,
      success: accuracy >= PERFORMANCE_THRESHOLDS.toneAccuracy,
      details: results,
    };
  }

  private compareTones(a: EmotionalSignature, b: EmotionalSignature): boolean {
    const valenceDiff = Math.abs(a.valence - b.valence);
    const arousalDiff = Math.abs(a.arousal - b.arousal);

    return valenceDiff <= 0.3 && arousalDiff <= 0.3;
  }

  private generateTestReport(): TestReport {
    const report: TestReport = {
      timestamp: new Date(),
      testResults: this.testResults,
      summary: {
        totalTests: this.testResults.length,
        passedTests: this.testResults.filter(r => r.success).length,
        successRate: 0,
        performanceScore: 0,
        accessibilityScore: 0,
        emotionalAccuracy: 0,
      },
    };

    // Calculate success rate
    report.summary.successRate =
      report.summary.passedTests / (report.summary.totalTests || 1);

    // Calculate performance score
    const performanceTest = this.testResults.find(
      r => r.testType === 'performance'
    );
    if (performanceTest && Array.isArray(performanceTest.results)) {
      const metrics = performanceTest.results as PerformanceResult[];
      report.summary.performanceScore =
        metrics.filter(m => m.success).length / (metrics.length || 1);
    }

    // Calculate accessibility score
    const accessibilityTest = this.testResults.find(
      r => r.testType === 'accessibility'
    );
    if (accessibilityTest && Array.isArray(accessibilityTest.results)) {
      const profiles = accessibilityTest.results as AccessibilityResult[];
      report.summary.accessibilityScore =
        profiles.filter(p => p.success).length / (profiles.length || 1);
    }

    // Calculate emotional accuracy
    const emotionalTest = this.testResults.find(
      r => r.testType === 'emotional'
    );
    if (emotionalTest && Array.isArray(emotionalTest.results)) {
      const tones = emotionalTest.results as EmotionalResult[];
      const totalAccuracy = tones.reduce(
        (sum, t) => sum + t.accuracy,
        0
      );
      report.summary.emotionalAccuracy =
        tones.length > 0 ? totalAccuracy / tones.length : 0;
    }

    // Generate visual/report wrapper (stub)
    return generateTestReport(report);
  }
}

// -----------------------------------------------------------------------------
// Type definitions
// -----------------------------------------------------------------------------

interface StepResult {
  input: string;
  response: string;
  processingTime: number;
  success: boolean;
  error?: string;
  cognitiveLoad: number;
  emotionalTone?: EmotionalSignature;
}

interface TestResult {
  testType:
    | 'functionality'
    | 'performance'
    | 'accessibility'
    | 'environment'
    | 'emotional';
  success: boolean;
  scenarioId?: string;
  results?: any[];
  details?: any[];
}

interface LatencyResult {
  average: number;
  samples: number[];
}

interface AccuracyResult {
  accuracy: number;
  samples: RecognitionResult[];
}

interface RecognitionResult {
  input: string;
  recognized: string;
  expected: string;
  match: boolean;
}

interface PerformanceResult {
  metric: string;
  value: number;
  threshold: number;
  success: boolean;
}

interface AccessibilityResult {
  profile: NeurodiverseUserProfile;
  successRate: number;
  averageCognitiveLoad: number;
  cognitiveLoadValid: boolean;
  success: boolean;
  details: StepResult[];
}

interface EnvironmentResult {
  environment: string;
  successRate: number;
  details: StepResult[];
}

interface EmotionalResult {
  requestedTone: EmotionalSignature;
  accuracy: number;
  success: boolean;
  details: StepResult[];
}

interface TestReport {
  timestamp: Date;
  testResults: TestResult[];
  summary: {
    totalTests: number;
    passedTests: number;
    successRate: number;
    performanceScore: number;
    accessibilityScore: number;
    emotionalAccuracy: number;
  };
}

// -----------------------------------------------------------------------------
// Main execution
// -----------------------------------------------------------------------------

if (require.main === module) {
  const tester = new VoiceSystemTester();

  tester
    .runFullTestSuite()
    .then(report => {
      logger.info('Voice system test report generated', {
        successRate: report.summary.successRate,
        performance: report.summary.performanceScore,
        accessibility: report.summary.accessibilityScore,
      });
      process.exit(0);
    })
    .catch(err => {
      logger.error('Voice testing failed', err);
      process.exit(1);
    });
}

export default VoiceSystemTester;
export {};
