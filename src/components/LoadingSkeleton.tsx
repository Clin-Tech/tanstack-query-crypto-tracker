export default function LoadingSkeleton() {
  return (
    <div className="animate-pulse space-y-4">
      {Array.from({ length: 10 }).map((_, i) => (
        <div key={i} className="h-16 rounded-lg bg-gray-200" />
      ))}
    </div>
  );
}
