// components/alerts/skeletons/AlertsSkeleton.tsx
export default function AlertsSkeleton() {
  return (
    <div className="animate-pulse">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-8">
        <div>
          <div className="h-10 bg-gray-200 rounded w-64 mb-2"></div>
          <div className="h-6 bg-gray-200 rounded w-80"></div>
        </div>
        <div className="h-6 bg-gray-200 rounded w-48"></div>
      </div>
      
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        <div className="lg:col-span-1 space-y-6">
          <div className="bg-white rounded-xl p-6 h-80"></div>
          <div className="bg-white rounded-xl p-6 h-40"></div>
        </div>
        
        <div className="lg:col-span-3 space-y-6">
          {[...Array(5)].map((_, i) => (
            <div key={i} className="bg-gray-100 rounded-xl p-6 h-40"></div>
          ))}
        </div>
      </div>
      
      <div className="mt-8 grid grid-cols-1 md:grid-cols-3 gap-6">
        {[...Array(3)].map((_, i) => (
          <div key={i} className="bg-gray-100 rounded-xl p-6 h-48"></div>
        ))}
      </div>
    </div>
  );
}