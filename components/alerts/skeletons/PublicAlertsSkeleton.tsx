// components/alerts/skeletons/PublicAlertsSkeleton.tsx
export default function PublicAlertsSkeleton() {
  return (
    <div className="animate-pulse">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-8">
        <div>
          <div className="h-8 bg-gray-200 rounded w-64 mb-2"></div>
          <div className="h-5 bg-gray-200 rounded w-48"></div>
        </div>
        <div className="h-24 bg-gray-200 rounded-xl w-full md:w-96"></div>
      </div>
      
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        <div className="lg:col-span-1">
          <div className="h-96 bg-gray-200 rounded-xl mb-6"></div>
          <div className="h-48 bg-gray-200 rounded-xl"></div>
        </div>
        
        <div className="lg:col-span-3">
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-6">
            <div className="h-12 bg-gray-200 rounded w-full md:w-64"></div>
            <div className="h-12 bg-gray-200 rounded w-48"></div>
          </div>
          
          <div className="space-y-6">
            {[...Array(5)].map((_, i) => (
              <div key={i} className="h-40 bg-gray-200 rounded-xl"></div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}