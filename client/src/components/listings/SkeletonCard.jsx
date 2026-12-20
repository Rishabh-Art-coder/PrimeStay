export default function SkeletonCard() {
  return (
    <div className="bg-white rounded-[22px] border border-[#E5DED2] overflow-hidden flex flex-col">
      <div className="aspect-[16/11] w-full skeleton-shimmer" />
      <div className="p-5 space-y-3">
        <div className="h-3 w-24 rounded skeleton-shimmer" />
        <div className="h-5 w-4/5 rounded skeleton-shimmer" />
        <div className="h-3.5 w-3/5 rounded skeleton-shimmer" />
        <div className="pt-3 border-t border-[#EFE9DD] flex justify-between items-center">
          <div className="h-5 w-20 rounded skeleton-shimmer" />
          <div className="h-4 w-16 rounded skeleton-shimmer" />
        </div>
      </div>
    </div>
  );
}
