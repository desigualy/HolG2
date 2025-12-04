// components/ai/HowItWorks.tsx
import { motion } from 'framer-motion';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { 
  MicIcon, 
  BrainCircuitIcon, 
  NetworkIcon, 
  SparklesIcon 
} from '@/components/ui/icons';

export default function HowItWorks() {
  const steps = [
    {
      icon: <MicIcon className="h-10 w-10 text-emerald-600" />,
      title: "Speak Naturally",
      description: "Tell us your travel dreams in your own words. No forms, no typing - just conversation."
    },
    {
      icon: <BrainCircuitIcon className="h-10 w-10 text-emerald-600" />,
      title: "Intelligent Understanding",
      description: "Our AI interprets your unique needs, preferences, and emotional state to find perfect matches."
    },
    {
      icon: <NetworkIcon className="h-10 w-10 text-emerald-600" />,
      title: "Agent Collaboration",
      description: "Specialized agents work together to craft your itinerary, find deals, and anticipate needs."
    },
    {
      icon: <SparklesIcon className="h-10 w-10 text-emerald-600" />,
      title: "Personalized Journey",
      description: "Receive a travel plan that feels like it was designed just for you - because it was."
    }
  ];

  return (
    <section>
      <div className="text-center mb-16">
        <h2 className="text-3xl font-bold text-gray-900 mb-4">How Our AI Companions Work</h2>
        <p className="text-xl text-gray-600 max-w-3xl mx-auto">
          A seamless, voice-first experience designed for human connection, not technical complexity
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
        {steps.map((step, index) => (
          <motion.div
            key={step.title}
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: index * 0.1 }}
            viewport={{ once: true }}
          >
            <Card className="h-full border-0 shadow-none bg-transparent">
              <CardHeader className="items-center">
                <div className="bg-emerald-100 p-4 rounded-full mb-4">
                  {step.icon}
                </div>
                <CardTitle className="text-xl">{step.title}</CardTitle>
              </CardHeader>
              <CardContent className="text-center">
                <p className="text-gray-600">{step.description}</p>
              </CardContent>
            </Card>
          </motion.div>
        ))}
      </div>

      <div className="mt-16 bg-emerald-50 rounded-2xl p-8 md:p-12">
        <div className="max-w-4xl mx-auto">
          <h3 className="text-2xl font-bold text-gray-900 mb-4">Neurodiversity at Our Core</h3>
          <p className="text-lg text-gray-700 mb-6">
            Traditional travel platforms overload users with choices and complex interfaces. 
            HolidayGo2's AI agents reduce cognitive load through:
          </p>
          <ul className="grid grid-cols-1 md:grid-cols-2 gap-4 text-gray-700">
            <li className="flex items-start">
              <div className="bg-emerald-500 rounded-full h-6 w-6 flex items-center justify-center mt-1 mr-3">
                <span className="text-white text-lg">✓</span>
              </div>
              <span>Progressive disclosure of information</span>
            </li>
            <li className="flex items-start">
              <div className="bg-emerald-500 rounded-full h-6 w-6 flex items-center justify-center mt-1 mr-3">
                <span className="text-white text-lg">✓</span>
              </div>
              <span>Voice navigation as the primary interface</span>
            </li>
            <li className="flex items-start">
              <div className="bg-emerald-500 rounded-full h-6 w-6 flex items-center justify-center mt-1 mr-3">
                <span className="text-white text-lg">✓</span>
              </div>
              <span>Adaptive information density based on user state</span>
            </li>
            <li className="flex items-start">
              <div className="bg-emerald-500 rounded-full h-6 w-6 flex items-center justify-center mt-1 mr-3">
                <span className="text-white text-lg">✓</span>
              </div>
              <span>Emotionally-aware response modulation</span>
            </li>
          </ul>
        </div>
      </div>
    </section>
  );
}