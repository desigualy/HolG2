// components/ai/VoiceExperience.tsx
import { motion } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { PlayIcon } from 'lucide-react';
import VoiceWave from '@/components/ai/VoiceWave';

export default function VoiceExperience() {
  return (
    <section className="bg-gradient-to-r from-emerald-500 to-teal-600 rounded-3xl overflow-hidden">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-16 md:py-24">
        <div className="flex flex-col md:flex-row items-center">
          <div className="md:w-1/2 mb-12 md:mb-0 md:pr-12">
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              whileInView={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.5 }}
              viewport={{ once: true }}
            >
              <h2 className="text-3xl font-bold text-white mb-6">
                A Voice-First Experience
              </h2>
              <p className="text-xl text-emerald-100 mb-8">
                Designed for those who think differently, communicate differently,
                or simply prefer speaking over typing.
              </p>

              <div className="space-y-6">
                <div className="flex items-start">
                  <div className="bg-white bg-opacity-20 rounded-full h-8 w-8 flex items-center justify-center mt-1 mr-4">
                    <span className="text-white text-lg">1</span>
                  </div>
                  <div>
                    <h3 className="text-lg font-semibold text-white mb-2">
                      Natural Conversations
                    </h3>
                    <p className="text-emerald-100">
                      Speak freely without commands. Our AI understands interruptions,
                      context shifts, and emotional cues.
                    </p>
                  </div>
                </div>

                <div className="flex items-start">
                  <div className="bg-white bg-opacity-20 rounded-full h-8 w-8 flex items-center justify-center mt-1 mr-4">
                    <span className="text-white text-lg">2</span>
                  </div>
                  <div>
                    <h3 className="text-lg font-semibold text-white mb-2">
                      Cognitive Load Control
                    </h3>
                    <p className="text-emerald-100">
                      Agents adapt information density based on your stress levels,
                      time of day, and interaction history.
                    </p>
                  </div>
                </div>

                <div className="flex items-start">
                  <div className="bg-white bg-opacity-20 rounded-full h-8 w-8 flex items-center justify-center mt-1 mr-4">
                    <span className="text-white text-lg">3</span>
                  </div>
                  <div>
                    <h3 className="text-lg font-semibold text-white mb-2">
                      Multi-modal Flexibility
                    </h3>
                    <p className="text-emerald-100">
                      Switch seamlessly between voice and text whenever you prefer.
                    </p>
                  </div>
                </div>
              </div>

              <Button className="mt-8 bg-white text-emerald-700 hover:bg-emerald-100">
                <PlayIcon className="mr-2 h-5 w-5" />
                Experience Voice Demo
              </Button>
            </motion.div>
          </div>

          <div className="md:w-1/2 flex justify-center">
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              whileInView={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.7 }}
              viewport={{ once: true }}
              className="relative"
            >
              <div className="bg-gray-200 border-2 border-dashed rounded-xl w-full h-80 md:h-[400px]" />
              <div className="absolute bottom-8 left-0 right-0">
                {/* VoiceWave expects `active`, not `isActive` */}
                <VoiceWave active={true} />
              </div>
            </motion.div>
          </div>
        </div>
      </div>
    </section>
  );
}
