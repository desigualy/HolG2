"use client";

import { useState, useEffect } from "react";
import { useEmotionalResonance } from "@/hooks/emotional/useEmotionalResonance";
import { useCognitiveLoad } from "@/hooks/cognitive/useCognitiveLoad";
import GentleTitle from "@/components/ui/GentleTitle";
import EmotionalCard from "@/components/ui/EmotionalCard";
import CalmSection from "@/components/ui/CalmSection";
import ResonanceIndicator from "@/components/ui/ResonanceIndicator";
import VoiceStatus from "@/components/voice/VoiceStatus";
import AgentAvatar from "@/components/agents/AgentAvatar";
import { Button } from "@/components/ui/button";
import FeatureCard from "@/components/features/FeatureCard";
import FeatureShowcase from "@/components/features/FeatureShowcase";
import { motion, AnimatePresence } from "framer-motion";

// local className helper (instead of importing cn from lib/utils)
const cn = (...classes: (string | undefined | null | false)[]) =>
  classes.filter(Boolean).join(" ");

// any-wrapped UI components to dodge over-strict prop types
const CalmSectionAny: any = CalmSection;
const EmotionalCardAny: any = EmotionalCard;
const ResonanceIndicatorAny: any = ResonanceIndicator;
const GentleTitleAny: any = GentleTitle;
const AgentAvatarAny: any = AgentAvatar;
const FeatureShowcaseAny: any = FeatureShowcase;
const FeatureCardAny: any = FeatureCard;

const FEATURE_CATEGORIES = [
  {
    id: "voice",
    title: "Voice-First Experience",
    description: "Travel planning through natural conversation",
    icon: "🎤",
    features: [
      {
        title: "Speech-Centered Interface",
        description: "Everything starts with your voice - no typing required",
        agents: ["Ch@"],
        color: "bg-gentle-blue",
      },
      {
        title: "Conversational Booking",
        description: "Plan trips through natural dialogue with AI companions",
        agents: ["Ch@", "MsTrav-Elle"],
        color: "bg-gentle-purple",
      },
      {
        title: "Voice-Activated Help",
        description: 'Just say "help" to get assistance at any point',
        agents: ["Ch@", "MissTriv"],
        color: "bg-gentle-teal",
      },
    ],
  },
  {
    id: "agents",
    title: "AI Companions",
    description: "Helpful digital beings tuned to your needs",
    icon: "🤖",
    features: [
      {
        title: "Personal Travel Assistant",
        description: "Ch@ guides you patiently through every step",
        agents: ["Ch@"],
        color: "bg-gentle-blue",
      },
      {
        title: "Emotional Trip Design",
        description: "Ms Trav-Elle crafts journeys that feel right",
        agents: ["MsTrav-Elle"],
        color: "bg-gentle-purple",
      },
      {
        title: "Silent Intelligence",
        description:
          "The Oracle finds the best deals without overwhelming you",
        agents: ["Oracle"],
        color: "bg-gentle-teal",
      },
    ],
  },
  {
    id: "accessibility",
    title: "Neurodiverse Design",
    description: "Built for different thinking styles",
    icon: "🧠",
    features: [
      {
        title: "Cognitive Load Control",
        description: "Automatically simplifies when you feel overwhelmed",
        agents: ["He@l"],
        color: "bg-gentle-amber",
      },
      {
        title: "Dyslexia-Friendly Interface",
        description: "Special fonts, spacing and color schemes",
        agents: [],
        color: "bg-gentle-green",
      },
      {
        title: "No Time Pressure",
        description: "Take as long as you need - no countdowns or rush",
        agents: [],
        color: "bg-gentle-pink",
      },
    ],
  },
  {
    id: "innovation",
    title: "Smart Features",
    description: "Intelligent travel technology",
    icon: "✨",
    features: [
      {
        title: "Mood-Based Recommendations",
        description: "Get suggestions that match your emotional state",
        agents: ["MsTrav-Elle", "Oracle"],
        color: "bg-gentle-purple",
      },
      {
        title: "Price Prediction",
        description: "Know when to book for the best deals",
        agents: ["Oracle"],
        color: "bg-gentle-teal",
      },
      {
        title: "Offline Journey Planning",
        description: "Access your trips without internet connection",
        agents: ["DogsBod-i"],
        color: "bg-gentle-blue",
      },
    ],
  },
];

const SHOWCASE_FEATURES = [
  {
    id: "emotional-resonance",
    title: "Emotional Resonance Technology",
    description:
      "Our system gently senses your mood and adapts accordingly. If you feel overwhelmed, it simplifies the interface. If you're excited, it shows more inspiring options. All without invasive tracking.",
    benefits: [
      "Reduces anxiety during planning",
      "Creates calmer decision-making",
      "Matches information to your emotional state",
    ],
    icon: "💖",
    color: "bg-gentle-pink",
  },
  {
    id: "soulprint-continuity",
    title: "Soulprint Continuity",
    description:
      "Never lose your place. Our system remembers where you left off across devices and sessions. Even if you close the app or lose connection, you can pick up right where you stopped.",
    benefits: [
      "No repetitive explanations needed",
      "Maintains your planning context",
      "Works seamlessly across devices",
    ],
    icon: "🔁",
    color: "bg-gentle-teal",
  },
  {
    id: "voice-community",
    title: "Voice-Based Community",
    description:
      "Connect with other travelers through our voice-first forum. Share experiences, ask questions, and find travel buddies - all through natural speech. Troll keeps conversations safe and respectful.",
    benefits: [
      "No typing required for participation",
      "Authentic voice conversations",
      "Safe space moderated by AI guardians",
    ],
    icon: "🗣️",
    color: "bg-gentle-purple",
  },
];

const FeaturesPage = () => {
  const [activeCategory, setActiveCategory] = useState("voice");
  const [showcaseFeature, setShowcaseFeature] = useState(0);
  const { resonanceLevel } = useEmotionalResonance();
  const { reduceLoad } = useCognitiveLoad();

  // Rotate showcase features
  useEffect(() => {
    const interval = setInterval(
      () =>
        setShowcaseFeature((prev) => (prev + 1) % SHOWCASE_FEATURES.length),
      8000
    );
    return () => clearInterval(interval);
  }, []);

  // Drop cognitive load a notch on entry
  useEffect(() => {
    reduceLoad();
  }, [reduceLoad]);

  const currentCategory =
    FEATURE_CATEGORIES.find((cat) => cat.id === activeCategory) ||
    FEATURE_CATEGORIES[0];
  const currentShowcase = SHOWCASE_FEATURES[showcaseFeature];

  return (
    <CalmSectionAny>
      <div className="min-h-screen flex flex-col">
        <div className="container mx-auto px-4 py-8 flex-1">
          <ResonanceIndicatorAny level={resonanceLevel} />

          <div className="max-w-6xl mx-auto">
            <div className="text-center mb-12">
              <GentleTitleAny className="mb-4">
                Thoughtful Travel Technology
              </GentleTitleAny>
              <p className="text-xl text-soft-foreground max-w-3xl mx-auto">
                Designed for humans who prefer conversation over forms,
                understanding over raw efficiency.
              </p>
            </div>

            {/* Feature Showcase */}
            <div className="mb-16">
              <AnimatePresence mode="wait">
                <motion.div
                  key={showcaseFeature}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -20 }}
                  transition={{ duration: 0.5 }}
                >
                  <FeatureShowcaseAny feature={currentShowcase} />
                </motion.div>
              </AnimatePresence>
            </div>

            {/* Category Navigation */}
            <div className="mb-10">
              <h2 className="text-2xl font-gentle mb-6">Explore Features</h2>
              <div className="flex flex-wrap gap-3 justify-center">
                {FEATURE_CATEGORIES.map((category) => (
                  <Button
                    key={category.id}
                    variant={
                      activeCategory === category.id ? "default" : "outline"
                    }
                    className={cn(
                      "py-3 px-5 rounded-xl transition-all",
                      activeCategory === category.id && "shadow-gentle"
                    )}
                    onClick={() => setActiveCategory(category.id)}
                    aria-pressed={activeCategory === category.id}
                    aria-label={`Show ${category.title} features`}
                  >
                    <span className="mr-2 text-lg">{category.icon}</span>
                    {category.title}
                  </Button>
                ))}
              </div>
              <p className="text-center mt-4 text-soft-foreground">
                Hint: each category highlights a different side of how the
                system looks after you.
              </p>
            </div>

            {/* Category Features */}
            <div className="mb-16">
              <div className="text-center mb-10">
                <h2 className="text-3xl font-gentle flex items-center justify-center">
                  <span className="mr-3">{currentCategory.icon}</span>
                  {currentCategory.title}
                </h2>
                <p className="text-xl text-soft-foreground mt-2">
                  {currentCategory.description}
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {currentCategory.features.map((feature, index) => (
                  <FeatureCardAny
                    key={index}
                    feature={feature}
                    index={index}
                    categoryId={currentCategory.id}
                  />
                ))}
              </div>
            </div>

            {/* Unique Value Proposition */}
            <EmotionalCardAny className="mb-12 p-8">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-8 items-center">
                <div className="text-center">
                  <div className="text-5xl mb-4">🧠</div>
                  <h3 className="text-xl font-gentle mb-2">
                    Neurodiverse First
                  </h3>
                  <p>
                    Designed with dyslexia, ADHD, and autism in mind from day
                    one.
                  </p>
                </div>

                <div className="text-center">
                  <div className="text-5xl mb-4">🛡️</div>
                  <h3 className="text-xl font-gentle mb-2">
                    Emotional Safety
                  </h3>
                  <p>
                    Agents detect distress and adapt before you feel
                    overwhelmed.
                  </p>
                </div>

                <div className="text-center">
                  <div className="text-5xl mb-4">🐢</div>
                  <h3 className="text-xl font-gentle mb-2">No Rush</h3>
                  <p>
                    Take hours, days, or weeks to plan – no pressure, no
                    timeouts.
                  </p>
                </div>
              </div>
            </EmotionalCardAny>

            {/* Agent Showcase */}
            <div className="mb-16">
              <h2 className="text-2xl font-gentle mb-8 text-center">
                Meet Your Digital Travel Companions
              </h2>
              <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
                <div className="text-center">
                  <AgentAvatarAny agentId="chat" className="mx-auto mb-3" />
                  <h3 className="font-gentle">Ch@</h3>
                  <p className="text-sm text-soft-foreground">Voice Guide</p>
                </div>
                <div className="text-center">
                  <AgentAvatarAny
                    agentId="trav-elle"
                    className="mx-auto mb-3"
                  />
                  <h3 className="font-gentle">Ms Trav-Elle</h3>
                  <p className="text-sm text-soft-foreground">
                    Journey Designer
                  </p>
                </div>
                <div className="text-center">
                  <AgentAvatarAny
                    agentId="oracle"
                    className="mx-auto mb-3"
                  />
                  <h3 className="font-gentle">The Oracle</h3>
                  <p className="text-sm text-soft-foreground">
                    Price Intelligence
                  </p>
                </div>
                <div className="text-center">
                  <AgentAvatarAny agentId="troll" className="mx-auto mb-3" />
                  <h3 className="font-gentle">Troll</h3>
                  <p className="text-sm text-soft-foreground">
                    Forum Guardian
                  </p>
                </div>
                <div className="text-center">
                  <AgentAvatarAny
                    agentId="carter"
                    className="mx-auto mb-3"
                  />
                  <h3 className="font-gentle">Carter</h3>
                  <p className="text-sm text-soft-foreground">Mapseer</p>
                </div>
                <div className="text-center">
                  <AgentAvatarAny
                    agentId="cart-elle"
                    className="mx-auto mb-3"
                  />
                  <h3 className="font-gentle">Cart-Elle</h3>
                  <p className="text-sm text-soft-foreground">
                    Emotional Overlay
                  </p>
                </div>
              </div>
            </div>

            {/* CTA Section */}
            <div className="text-center">
              <h2 className="text-2xl font-gentle mb-4">
                Ready for Thoughtful Travel?
              </h2>
              <p className="mb-8 max-w-2xl mx-auto text-soft-foreground">
                Join travelers who plan at their own pace, in their own way.
              </p>
              <div className="flex flex-wrap justify-center gap-4">
                <Button
                  variant="default"
                  className="px-6 py-3 rounded-xl"
                  aria-label="Start your journey"
                >
                  <a href="/register">Start Your Journey</a>
                </Button>
                <Button
                  variant="outline"
                  className="px-6 py-3 rounded-xl"
                  aria-label="Meet your travel assistant"
                >
                  <a href="/ExplainAI">Meet Your Travel Assistant</a>
                </Button>
              </div>
            </div>
          </div>
        </div>

        <VoiceStatus />
      </div>
    </CalmSectionAny>
  );
};

export default FeaturesPage;
