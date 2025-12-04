// components/ai/BenefitsSection.tsx
import { motion } from 'framer-motion';
import { 
  AccessibilityIcon, 
  HeartIcon, 
  UserCheckIcon, 
  SparklesIcon 
} from '@/components/ui/icons';

export default function BenefitsSection() {
  const benefits = [
    {
      icon: <AccessibilityIcon className="h-12 w-12 text-emerald-600" />,
      title: "Accessible to All",
      description: "Designed with dyslexia-friendly fonts, adjustable interfaces, and voice-first navigation"
    },
    {
      icon: <HeartIcon className="h-12 w-12 text-emerald-600" />,
      title: "Emotionally Aware",
      description: "Agents detect frustration or overwhelm and adjust their approach accordingly"
    },
    {
      icon: <UserCheckIcon className="h-12 w-12 text-emerald-600" />,
      title: "Reduced Decision Fatigue",
      description: "Curated options instead of endless choices that cause cognitive overload"
    },
    {
      icon: <SparklesIcon className="h-12 w-12 text-emerald-600" />,
      title: "Joyful Exploration",
      description: "Rediscover the excitement of travel without the planning stress"
    }
  ];

  return (
    <section>
      <div className="text-center mb-16">
        <h2 className="text-3xl font-bold text-gray-900 mb-4">Why Our AI Makes Travel Better</h2>
        <p className="text-xl text-gray-600 max-w-3xl mx-auto">
          Especially for neurodiverse travelers and those overwhelmed by traditional planning
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
        {benefits.map((benefit, index) => (
          <motion.div
            key={benefit.title}
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: index * 0.1 }}
            viewport={{ once: true }}
          >
            <div className="h-full bg-white rounded-2xl p-8 border border-emerald-100 shadow-sm hover:shadow-md transition-shadow">
              <div className="flex justify-center mb-6">
                {benefit.icon}
              </div>
              <h3 className="text-xl font-bold text-center text-gray-900 mb-4">{benefit.title}</h3>
              <p className="text-gray-600 text-center">{benefit.description}</p>
            </div>
          </motion.div>
        ))}
      </div>

      <div className="mt-16 p-8 bg-gradient-to-br from-emerald-50 to-cyan-50 rounded-3xl">
        <div className="max-w-4xl mx-auto">
          <div className="flex flex-col md:flex-row items-center">
            <div className="md:w-1/3 mb-8 md:mb-0 flex justify-center">
              <div className="bg-emerald-500 rounded-full h-40 w-40 flex items-center justify-center">
                <span className="text-white text-6xl font-bold">82%</span>
              </div>
            </div>
            <div className="md:w-2/3 md:pl-12">
              <h3 className="text-2xl font-bold text-gray-900 mb-4">
                Users report reduced travel planning anxiety
              </h3>
              <p className="text-lg text-gray-700">
                In our beta testing with neurodiverse travelers, 82% reported significantly lower stress levels 
                when planning with our AI companions compared to traditional travel sites.
              </p>
              <blockquote className="mt-6 pl-4 border-l-4 border-emerald-500 italic text-gray-600">
                "For the first time, planning a trip didn't leave me exhausted. The AI understood when I needed breaks and simplified options when I was overwhelmed."
              </blockquote>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}