// components/ai/CTA.tsx
import { Button } from '@/components/ui/button';
import Link from 'next/link';
import { motion } from 'framer-motion';

export default function CTA() {
  return (
    <section className="bg-gradient-to-r from-emerald-600 to-teal-700 rounded-3xl overflow-hidden">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 py-16 md:py-24 text-center">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7 }}
          viewport={{ once: true }}
        >
          <h2 className="text-3xl md:text-4xl font-bold text-white mb-6">
            Experience Travel Planning That Understands You
          </h2>
          <p className="text-xl text-emerald-100 max-w-2xl mx-auto mb-10">
            Join thousands of travelers who have discovered the joy of
            voice-first, stress-free travel planning with AI companions.
          </p>

          <div className="flex flex-col sm:flex-row justify-center gap-4">
            <Button
              size="lg"
              className="bg-white text-emerald-700 hover:bg-emerald-50 text-lg"
            >
              <Link href="/register">
                Create Your Free Account
              </Link>
            </Button>

            <Button
              variant="outline"
              size="lg"
              className="bg-transparent border-white text-white hover:bg-white/10 text-lg"
            >
              <Link href="/AgentNetwork">
                Meet Your AI Companions
              </Link>
            </Button>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
