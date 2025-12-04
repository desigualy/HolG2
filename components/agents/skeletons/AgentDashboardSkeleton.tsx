// components/agents/skeletons/AgentDashboardSkeleton.tsx
export default function AgentDashboardSkeleton() {
  return (
    <div className="space-y-10 animate-pulse">
      {[...Array(3)].map((_, catIndex) => (
        <div key={catIndex} className="border-b pb-10 last:border-b-0">
          <div className="h-8 bg-gray-200 rounded w-1/4 mb-6 pb-2"></div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[...Array(3)].map((_, agentIndex) => (
              <div key={agentIndex} className="border rounded-lg p-6">
                <div className="flex items-start gap-4 mb-4">
                  <div className="bg-gray-200 rounded-full w-16 h-16"></div>
                  <div className="flex-1">
                    <div className="h-6 bg-gray-200 rounded w-3/4 mb-2"></div>
                    <div className="h-4 bg-gray-200 rounded w-1/2 mb-3"></div>
                    <div className="flex gap-2">
                      <div className="h-5 bg-gray-200 rounded w-16"></div>
                      <div className="h-5 bg-gray-200 rounded w-16"></div>
                    </div>
                  </div>
                </div>
                
                <div className="space-y-3 mb-6">
                  <div className="h-4 bg-gray-200 rounded w-full"></div>
                  <div className="h-4 bg-gray-200 rounded w-5/6"></div>
                  <div className="h-4 bg-gray-200 rounded w-4/6"></div>
                </div>
                
                <div className="h-10 bg-gray-200 rounded mb-4"></div>
                
                <div className="flex justify-between pt-4 border-t border-gray-100">
                  <div className="h-8 bg-gray-200 rounded w-32"></div>
                  <div className="h-4 bg-gray-200 rounded w-20"></div>
                </div>
              </div>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}