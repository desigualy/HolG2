import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

const FeatureShowcase = ({ feature }: { feature: any }) => {
  return (
    <div className={cn(
      "rounded-3xl overflow-hidden",
      "bg-gradient-to-r from-soft-background to-gentle-background",
      "border border-soft-divider"
    )}>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 p-8">
        <div>
          <div className="flex items-center mb-4">
            <div className={cn(
              "w-14 h-14 rounded-xl flex items-center justify-center text-3xl mr-4",
              feature.color
            )}>
              {feature.icon}
            </div>
            <h2 className="text-3xl font-gentle">{feature.title}</h2>
          </div>
          
          <p className="text-lg mb-6">{feature.description}</p>
          
          <div className="mb-6">
            <h3 className="font-gentle text-xl mb-3">Key Benefits:</h3>
            <ul className="space-y-2">
              {feature.benefits.map((benefit: string, index: number) => (
                <li key={index} className="flex items-start">
                  <span className="text-gentle-focus mr-2">✓</span>
                  <span>{benefit}</span>
                </li>
              ))}
            </ul>
          </div>
          
          <Button className="mt-4 bg-gentle-focus text-soft-background hover:bg-gentle-focus/90 border border-transparent">
            Learn More
          </Button>
        </div>
        
        <div className="bg-soft-background rounded-xl border border-soft-divider flex items-center justify-center p-8">
          <div className="relative">
            <div className={cn(
              "absolute -inset-4 rounded-full opacity-20 blur-lg",
              feature.color
            )}></div>
            <div className="text-9xl relative z-10">
              {feature.icon}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default FeatureShowcase;
