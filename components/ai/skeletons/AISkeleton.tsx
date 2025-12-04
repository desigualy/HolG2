// components/ai/skeletons/AISkeleton.tsx
export default function AISkeleton() {
  return (
    <div className="bg-gradient-to-b from-emerald-50 to-white min-h-screen">
      {/* Hero Skeleton */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-20 md:py-28 flex flex-col md:flex-row items-center">
        <div className="md:w-1/2 space-y-6">
          <div className="h-8 bg-gray-200 rounded w-64 mb-6"></div>
          <div className="h-16 bg-gray-200 rounded w-4/5 mb-6"></div>
          <div className="space-y-3">
            <div className="h-4 bg-gray-200 rounded w-full"></div>
            <div className="h-4 bg-gray-200 rounded w-5/6"></div>
            <div className="h-4 bg-gray-200 rounded w-3/4"></div>
          </div>
          <div className="flex gap-4 mt-8">
            <div className="h-12 bg-gray-200 rounded w-48"></div>
            <div className="h-12 bg-gray-200 rounded w-48"></div>
          </div>
          <div className="h-24 bg-gray-200 rounded w-full mt-8"></div>
        </div>
        <div className="md:w-1/2 mt-12 md:mt-0">
          <div className="bg-gray-200 border-2 border-dashed rounded-xl w-full h-96"></div>
        </div>
      </div>
      
      {/* Content Skeleton */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-12">
        <div className="text-center mb-16">
          <div className="h-10 bg-gray-200 rounded w-1/2 mx-auto mb-6"></div>
          <div className="h-6 bg-gray-200 rounded w-2/3 mx-auto"></div>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-16">
          {[...Array(3)].map((_, i) => (
            <div key={i} className="border rounded-lg p-6">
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
              <div className="space-y-3">
                <div className="h-4 bg-gray-200 rounded w-full"></div>
                <div className="h-4 bg-gray-200 rounded w-5/6"></div>
                <div className="h-4 bg-gray-200 rounded w-4/6"></div>
              </div>
            </div>
          ))}
        </div>
        
        {/* Additional skeleton sections would go here */}
      </div>
    </div>
  );
}