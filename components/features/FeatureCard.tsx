import { motion } from 'framer-motion';
import { cn } from '@/lib/utils';
import AgentAvatar from '../agents/AgentAvatar';

const FeatureCard = ({ feature, index, categoryId }: {
  feature: any;
  index: number;
  categoryId: string;
}) => {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.1 }}
    >
      <div
        className={cn(
          'border rounded-2xl p-6 h-full flex flex-col',
          `border-${feature.color.split('-')[1]}-200`,
          `hover:bg-${feature.color.split('-')[1]}-50`
        )}
      >
        <div className="flex items-start justify-between mb-4">
          <div
            className={cn(
              'w-12 h-12 rounded-lg flex items-center justify-center text-2xl',
              feature.color
            )}
          >
            {index + 1}
          </div>

          <div className="flex -space-x-2">
            {feature.agents.map((agent: string, idx: number) => (
              <div key={idx} className="relative">
                <AgentAvatar
                  name={agent}
                  agentId={agent.toLowerCase().replace(' ', '-')}
                  className="border-2 border-white"
                  size="sm"
                />
              </div>
            ))}
          </div>
        </div>

        <h3 className="text-xl font-gentle mb-2">{feature.title}</h3>
        <p className="text-soft-foreground mb-4 flex-grow">
          {feature.description}
        </p>

        <div className="mt-auto pt-4 border-t border-soft-divider">
          <p className="text-sm text-soft-foreground">
            Voice prompt: "Tell me about {feature.title.toLowerCase()}"
          </p>
        </div>
      </div>
    </motion.div>
  );
};

export default FeatureCard;
