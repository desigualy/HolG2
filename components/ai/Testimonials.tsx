// components/ai/Testimonials.tsx
import { motion } from 'framer-motion';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';

export default function Testimonials() {
  const testimonials = [
    {
      name: "Sarah J.",
      role: "Traveler with Dyslexia",
      content: "Reading travel sites used to give me headaches. Now I just tell Ch@ what I want, and he makes it happen. It's like having a patient travel expert who never rushes me.",
      avatar: ""
    },
    {
      name: "Robert T.",
      role: "Autistic Traveler",
      content: "The emotional overlays help me anticipate what to expect. Cart-Elle shows me how crowded places will be and helps me prepare. Traveling doesn't overwhelm me anymore.",
      avatar: ""
    },
    {
      name: "Margaret L.",
      role: "Senior Traveler",
      content: "I don't 'do technology' well, but talking to Ms Trav-Elle feels natural. She remembers my preferences and guides me step-by-step without making me feel inadequate.",
      avatar: ""
    }
  ];

  return (
    <section>
      <div className="text-center mb-16">
        <h2 className="text-3xl font-bold text-gray-900 mb-4">Travelers Love Their AI Companions</h2>
        <p className="text-xl text-gray-600 max-w-3xl mx-auto">
          Real stories from neurodiverse travelers who found joy in planning again
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        {testimonials.map((testimonial, index) => (
          <motion.div
            key={testimonial.name}
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: index * 0.1 }}
            viewport={{ once: true }}
          >
            <div className="h-full bg-white rounded-2xl p-8 border border-emerald-100 shadow-sm">
              <div className="flex items-center mb-6">
                <Avatar className="h-16 w-16">
                  <AvatarImage src={testimonial.avatar} alt={testimonial.name} />
                  <AvatarFallback className="text-xl">
                    {testimonial.name.charAt(0)}
                  </AvatarFallback>
                </Avatar>
                <div className="ml-4">
                  <h4 className="font-bold text-lg">{testimonial.name}</h4>
                  <p className="text-emerald-600">{testimonial.role}</p>
                </div>
              </div>
              <p className="text-gray-600 italic">"{testimonial.content}"</p>
            </div>
          </motion.div>
        ))}
      </div>
    </section>
  );
}