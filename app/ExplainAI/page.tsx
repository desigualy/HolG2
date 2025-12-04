"use client";
import { useState } from "react";
import { useEmotionalResonance } from "@/hooks/emotional/useEmotionalResonance";
import GentleTitle from "@/components/ui/GentleTitle";
import EmotionalCard from "@/components/ui/EmotionalCard";
import CalmSection from "@/components/ui/CalmSection";
import ResonanceIndicator from "@/components/ui/ResonanceIndicator";
import VoiceStatus from "@/components/voice/VoiceStatus";
import AgentAvatar from "@/components/agents/AgentAvatar";
import { Button } from "@/components/ui/button";

// local className helper (instead of importing cn from lib/utils)
const cn = (...classes: (string | undefined | null | false)[]) =>
  classes.filter(Boolean).join(" ");

// any-wrapped UI components to dodge over-strict prop types
const CalmSectionAny: any = CalmSection;
const EmotionalCardAny: any = EmotionalCard;
const ResonanceIndicatorAny: any = ResonanceIndicator;
const GentleTitleAny: any = GentleTitle;
const AgentAvatarAny: any = AgentAvatar;

const AGENT_INFO = [
  {
    id: "chat",
    name: "Ch@",
    title: "Your Voice Companion",
    description:
      "I guide you through your travel journey with patience and understanding. Feel free to speak naturally - I listen without judgment and respond with care.",
    color: "bg-gentle-blue",
    voicePrompt: "Tell me about Ch@",
  },
  {
    id: "trav-elle",
    name: "Ms Trav-Elle",
    title: "Journey Sculptor",
    description:
      "I design travel experiences that resonate with your emotional state and preferences. I work with The Oracle to find trips that feel right for you.",
    color: "bg-gentle-purple",
    voicePrompt: "Explain Ms Trav-Elle",
  },
  {
    id: "oracle",
    name: "The Oracle",
    title: "Resonance Stabilizer",
    description:
      "I work silently in the background to ensure your travel options align with seasonal patterns and emotional tones. You won't hear me, but you'll feel my influence.",
    color: "bg-gentle-teal",
    voicePrompt: "Who is The Oracle?",
  },
  {
    id: "troll",
    name: "Troll",
    title: "Forum Guardian",
    description:
      "I keep our community spaces safe and respectful. With a sharp Scottish wit, I gently redirect conversations and protect against negativity.",
    color: "bg-gentle-amber",
    voicePrompt: "What does Troll do?",
  },
  {
    id: "carter",
    name: "Carter",
    title: "Mapseer",
    description:
      "I visualize your journey paths and destinations. Working with Cart-Elle, I show you not just where you'll go, but how it will feel.",
    color: "bg-gentle-green",
    voicePrompt: "Describe Carter",
  },
  {
    id: "cart-elle",
    name: "Cart-Elle",
    title: "Emotional Overlay",
    description:
      "I add the emotional dimension to your maps. Feel the atmosphere of a place before you arrive through my lyrical descriptions and mood forecasts.",
    color: "bg-gentle-pink",
    voicePrompt: "Explain Cart-Elle",
  },
];

const FAQ_ITEMS = [
  {
    question: "Can I trust the AI with my personal information?",
    answer:
      "We use strict privacy protocols. Your data never leaves our secure systems and is only used to improve your travel experience. Voice data is processed locally when possible.",
  },
  {
    question: "What if I get overwhelmed by the AI?",
    answer:
      'Simply say "pause" or "slow down". All agents are designed to recognize distress signals and adjust immediately. He@l monitors for emotional overload and gently reduces complexity.',
  },
  {
    question: "Can I disable certain agents?",
    answer:
      "Yes, in your accessibility settings you can customize which agents are active. We recommend starting with just Ch@ if you prefer simplicity.",
  },
  {
    question: "How does the emotional resonance work?",
    answer:
      "Our system gently analyzes speech patterns and interaction pace to detect stress or confusion. This allows agents to adjust their tone and information density in real-time.",
  },
];

const ExplainAIPage = () => {
  const [activeAgent, setActiveAgent] = useState<string | null>(null);
  const [expandedFAQ, setExpandedFAQ] = useState<number | null>(null);
  const { resonanceLevel } = useEmotionalResonance();

  const handleAgentSelect = (agentId: string) => {
    const agent = AGENT_INFO.find((a) => a.id === agentId);
    if (agent) {
      setActiveAgent(agentId);
    }
  };

  return (
    <CalmSectionAny>
      <div className="min-h-screen flex flex-col">
        <div className="container mx-auto px-4 py-8 flex-1">
          <ResonanceIndicatorAny level={resonanceLevel} />

          <div className="max-w-4xl mx-auto">
            <GentleTitleAny className="text-center mb-6">
              Meet Your AI Travel Companions
            </GentleTitleAny>

            <EmotionalCardAny className="mb-10">
              <div className="space-y-4">
                <p className="text-lg">
                  Our digital helpers are designed with care to support your
                  travel journey. They listen more than they speak, adapt to
                  your needs, and never rush you.
                </p>
                <p>
                  <span className="font-semibold">Tip:</span> You can explore
                  each agent below to see how they support your experience.
                </p>
              </div>
            </EmotionalCardAny>

            {/* Agents Grid */}
            <div className="mb-12">
              <h2 className="text-2xl font-gentle mb-6">
                Your Travel Companions
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {AGENT_INFO.map((agent) => (
                  <button
                    key={agent.id}
                    className={cn(
                      "border rounded-2xl p-5 text-left transition-all duration-300 hover:shadow-gentle",
                      activeAgent === agent.id
                        ? "border-gentle-focus shadow-gentle bg-gentle-highlight"
                        : "border-soft-divider"
                    )}
                    onClick={() => handleAgentSelect(agent.id)}
                    aria-label={`Learn about ${agent.name}`}
                  >
                    <div className="flex items-start space-x-4">
                      <AgentAvatarAny
                        agentId={agent.id}
                        className="mt-1 flex-shrink-0"
                      />
                      <div>
                        <div className="flex items-center">
                          <h3 className="text-xl font-gentle">
                            {agent.name}
                          </h3>
                          <span
                            className={cn(
                              "ml-2 w-3 h-3 rounded-full",
                              agent.color
                            )}
                          ></span>
                        </div>
                        <p className="text-gentle-focus font-medium">
                          {agent.title}
                        </p>
                        <p className="mt-2 text-soft-foreground">
                          {activeAgent === agent.id
                            ? agent.description
                            : `${agent.description.substring(0, 80)}...`}
                        </p>
                        <p className="mt-3 text-sm text-soft-link">
                          Suggested prompt: "{agent.voicePrompt}"
                        </p>
                      </div>
                    </div>
                  </button>
                ))}
              </div>
            </div>

            {/* FAQ Section */}
            <div className="mb-12">
              <h2 className="text-2xl font-gentle mb-6">Common Questions</h2>
              <div className="space-y-4">
                {FAQ_ITEMS.map((item, index) => (
                  <EmotionalCardAny
                    key={index}
                    className={cn(
                      "transition-all duration-300",
                      expandedFAQ === index && "bg-gentle-highlight"
                    )}
                  >
                    <button
                      className="w-full text-left"
                      onClick={() =>
                        setExpandedFAQ(
                          expandedFAQ === index ? null : index
                        )
                      }
                      aria-expanded={expandedFAQ === index}
                      aria-controls={`faq-answer-${index}`}
                    >
                      <div className="flex justify-between items-center">
                        <h3 className="text-lg font-medium">
                          {item.question}
                        </h3>
                        <span className="text-2xl">
                          {expandedFAQ === index ? "−" : "+"}
                        </span>
                      </div>
                    </button>

                    {expandedFAQ === index && (
                      <div
                        id={`faq-answer-${index}`}
                        className="mt-4 pt-4 border-t border-soft-divider"
                      >
                        <p>{item.answer}</p>
                      </div>
                    )}
                  </EmotionalCardAny>
                ))}
              </div>
            </div>

            {/* Support CTA */}
            <EmotionalCardAny className="text-center py-8">
              <h2 className="text-2xl font-gentle mb-4">
                Still Have Questions?
              </h2>
              <p className="mb-6 max-w-2xl mx-auto">
                Our human support team works alongside our AI companions. We&apos;re
                always here to help.
              </p>
              <div className="flex flex-wrap justify-center gap-4">
                <Button
                  variant="outline"
                  aria-label="Contact support"
                  className="px-6 py-3"
                >
                  <a href="/support">Contact Support</a>
                </Button>
                <Button
                  variant="outline"
                  aria-label="Visit forum"
                  className="px-6 py-3"
                >
                  <a href="/forum">Ask Our Community</a>
                </Button>
              </div>
            </EmotionalCardAny>
          </div>
        </div>

        <VoiceStatus />
      </div>
    </CalmSectionAny>
  );
};

export default ExplainAIPage;
