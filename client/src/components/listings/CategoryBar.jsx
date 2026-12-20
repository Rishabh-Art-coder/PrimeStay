import { SlidersHorizontal, LayoutGrid, Map as MapIcon } from 'lucide-react';
import { CATEGORIES } from '../../data/categories';

export default function CategoryBar({
  activeCategory,
  onSelectCategory,
  activeFiltersCount,
  onOpenFilters,
  showTotalBeforeTaxes,
  onToggleTaxes,
  viewMode = 'grid',
  onChangeViewMode,
  totalCount = 0,
}) {
  return (
    <div className="bg-[#EFE9DD] border-y border-[#E5DED2]">
      <div className="max-w-[1480px] mx-auto px-4 sm:px-6 lg:px-10 py-4 space-y-3.5">
        {/* Top Row: Heading/Count + View Switcher + Filters + Total Toggle */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-baseline gap-2.5">
            <h2 className="font-display text-xl sm:text-2xl font-semibold text-[#173A32]">
              {activeCategory === 'All' ? 'Curated collection' : activeCategory}
            </h2>
            <span className="text-xs font-semibold uppercase tracking-[0.14em] text-[#6B665D]">
              {totalCount} {totalCount === 1 ? 'residence' : 'residences'}
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {/* Inline Grid vs Split-Map Toggle */}
            {onChangeViewMode && (
              <div className="inline-flex items-center bg-[#F6F2EA] border border-[#DFD6C7] rounded-xl p-1">
                <button
                  type="button"
                  onClick={() => onChangeViewMode('grid')}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition ${
                    viewMode === 'grid'
                      ? 'bg-[#173A32] text-[#F6F2EA] shadow-xs'
                      : 'text-[#6B665D] hover:text-[#173A32]'
                  }`}
                >
                  <LayoutGrid className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">Gallery</span>
                </button>
                <button
                  type="button"
                  onClick={() => onChangeViewMode('map')}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition ${
                    viewMode === 'map'
                      ? 'bg-[#173A32] text-[#F6F2EA] shadow-xs'
                      : 'text-[#6B665D] hover:text-[#173A32]'
                  }`}
                >
                  <MapIcon className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">Split map</span>
                </button>
              </div>
            )}

            {/* Total price toggle */}
            <button
              type="button"
              onClick={onToggleTaxes}
              className={`hidden md:inline-flex items-center gap-2 px-3.5 py-2 rounded-xl border text-xs font-semibold transition ${
                showTotalBeforeTaxes
                  ? 'bg-[#173A32] text-[#F6F2EA] border-[#173A32]'
                  : 'bg-[#F6F2EA] text-[#1E1D1A] border-[#DFD6C7] hover:border-[#173A32]'
              }`}
            >
              <span>Total stay price</span>
              <span
                className={`w-2 h-2 rounded-full ${
                  showTotalBeforeTaxes ? 'bg-[#E9A584]' : 'bg-[#B9AFA0]'
                }`}
              />
            </button>

            {/* Filters Trigger */}
            <button
              type="button"
              onClick={onOpenFilters}
              className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-xl border text-xs font-semibold transition ${
                activeFiltersCount > 0
                  ? 'bg-[#C86D43] text-white border-[#C86D43]'
                  : 'bg-white text-[#173A32] border-[#DFD6C7] hover:border-[#173A32]'
              }`}
            >
              <SlidersHorizontal className="w-3.5 h-3.5" />
              <span>Refine</span>
              {activeFiltersCount > 0 && (
                <span className="px-1.5 py-0.5 rounded-md bg-white/25 text-[10px] font-bold">
                  {activeFiltersCount}
                </span>
              )}
            </button>
          </div>
        </div>

        {/* Category Pill Chips */}
        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-0.5">
          {CATEGORIES.map((cat) => {
            const Icon = cat.icon;
            const active = activeCategory === cat.id;
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => onSelectCategory(cat.id)}
                className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-full text-xs font-semibold border transition shrink-0 ${
                  active
                    ? 'bg-[#173A32] text-[#F6F2EA] border-[#173A32] shadow-sm'
                    : 'bg-[#F6F2EA] text-[#1E1D1A] border-[#DFD6C7] hover:border-[#173A32] hover:bg-white'
                }`}
              >
                <Icon className="w-3.5 h-3.5 shrink-0" />
                <span>{cat.label}</span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
