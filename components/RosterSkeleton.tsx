export default function RosterSkeleton() {
  return (
    <div className="max-w-5xl mx-auto p-8 animate-pulse">
      <div className="flex justify-between items-center mb-8">
        <div className="space-y-3">
          <div className="h-8 w-64 bg-gray-200 rounded"></div>
          <div className="h-4 w-40 bg-gray-200 rounded"></div>
        </div>
        <div className="h-10 w-24 bg-gray-200 rounded-lg"></div>
      </div>

      <div className="bg-white border border-gray-200 rounded-lg overflow-hidden">
        <div className="h-12 bg-gray-100 border-b"></div>
        {[...Array(5)].map((_, i) => (
          <div key={i} className="flex border-b p-4 space-x-4">
            <div className="h-6 w-1/4 bg-gray-200 rounded"></div>
            <div className="h-6 w-1/4 bg-gray-200 rounded"></div>
            <div className="h-6 w-1/2 bg-gray-200 rounded"></div>
          </div>
        ))}
      </div>
    </div>
  );
}