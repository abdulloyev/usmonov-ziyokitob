import React from 'react';
import { Filter, X, RotateCcw } from 'lucide-react';
import { Button } from '../common/Button';

export const FilterSidebar = ({
  categories = [],
  selectedCategory,
  onSelectCategory,
  minPrice,
  maxPrice,
  onPriceChange,
  inStockOnly,
  onStockToggle,
  sortBy,
  onSortChange,
  onResetFilters,
  isOpen,
  onClose,
}) => {
  return (
    <div
      className={`fixed inset-y-0 left-0 z-40 w-72 bg-white dark:bg-ink-900 border-r border-ivory-300 dark:border-ink-800 p-5 transform transition-transform duration-300 ease-in-out md:relative md:translate-x-0 md:w-64 md:border-r-0 md:bg-transparent md:dark:bg-transparent md:p-0 ${
        isOpen ? 'translate-x-0 shadow-2xl' : '-translate-x-full md:translate-x-0'
      }`}
    >
      {/* Mobile Header */}
      <div className="flex md:hidden items-center justify-between pb-3 border-b border-ivory-200 dark:border-ink-800 mb-4">
        <div className="flex items-center gap-2 font-serif font-bold text-ink-900 dark:text-ivory-100">
          <Filter className="w-4 h-4 text-copper-600" />
          <span>Filtrlar</span>
        </div>
        <button
          onClick={onClose}
          className="p-1 rounded-md text-ink-500 hover:text-ink-900 dark:hover:text-ivory-100"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      <div className="space-y-6">
        {/* Sort Option */}
        <div>
          <label className="block text-xs font-semibold uppercase tracking-wider text-ink-700 dark:text-ink-300 mb-2">
            Saralash
          </label>
          <select
            value={sortBy}
            onChange={(e) => onSortChange(e.target.value)}
            className="w-full text-sm rounded-md border border-ivory-300 dark:border-ink-700 bg-white dark:bg-ink-900 text-ink-900 dark:text-ivory-100 py-2 px-3 focus:outline-none focus:ring-1 focus:ring-copper-500"
          >
            <option value="newest">Yangi qo‘shilganlar</option>
            <option value="bestseller">Eng ko‘p sotilganlar</option>
            <option value="price-asc">Narx: arzondan qimmatga</option>
            <option value="price-desc">Narx: qimmatdan arzonga</option>
            <option value="rating">Yuqori reytinglilar</option>
          </select>
        </div>

        {/* Categories */}
        <div>
          <label className="block text-xs font-semibold uppercase tracking-wider text-ink-700 dark:text-ink-300 mb-2">
            Kategoriyalar
          </label>
          <div className="space-y-1 max-h-56 overflow-y-auto pr-1">
            <button
              onClick={() => onSelectCategory('')}
              className={`w-full text-left text-xs py-1.5 px-2.5 rounded transition ${
                !selectedCategory
                  ? 'bg-burgundy-800 text-white font-medium'
                  : 'text-ink-700 dark:text-ink-300 hover:bg-ivory-200 dark:hover:bg-ink-800'
              }`}
            >
              Barchasi
            </button>
            {categories.map((cat) => (
              <button
                key={cat._id}
                onClick={() => onSelectCategory(cat.slug)}
                className={`w-full text-left text-xs py-1.5 px-2.5 rounded flex items-center justify-between transition ${
                  selectedCategory === cat.slug
                    ? 'bg-burgundy-800 text-white font-medium'
                    : 'text-ink-700 dark:text-ink-300 hover:bg-ivory-200 dark:hover:bg-ink-800'
                }`}
              >
                <span className="truncate">{cat.name}</span>
                {cat.bookCount !== undefined && (
                  <span className="text-[11px] opacity-70 ml-1">({cat.bookCount})</span>
                )}
              </button>
            ))}
          </div>
        </div>

        {/* Price Range */}
        <div>
          <label className="block text-xs font-semibold uppercase tracking-wider text-ink-700 dark:text-ink-300 mb-2">
            Narx oralig‘i (so‘m)
          </label>
          <div className="grid grid-cols-2 gap-2">
            <input
              type="number"
              placeholder="Min"
              value={minPrice || ''}
              onChange={(e) => onPriceChange('min', e.target.value)}
              className="text-xs rounded border border-ivory-300 dark:border-ink-700 bg-white dark:bg-ink-900 py-1.5 px-2 focus:ring-1 focus:ring-copper-500 outline-none"
            />
            <input
              type="number"
              placeholder="Maks"
              value={maxPrice || ''}
              onChange={(e) => onPriceChange('max', e.target.value)}
              className="text-xs rounded border border-ivory-300 dark:border-ink-700 bg-white dark:bg-ink-900 py-1.5 px-2 focus:ring-1 focus:ring-copper-500 outline-none"
            />
          </div>
        </div>

        {/* In Stock toggle */}
        <div className="flex items-center gap-2 pt-1">
          <input
            type="checkbox"
            id="inStockOnly"
            checked={inStockOnly}
            onChange={(e) => onStockToggle(e.target.checked)}
            className="rounded border-ivory-400 text-copper-600 focus:ring-copper-500 h-4 w-4"
          />
          <label
            htmlFor="inStockOnly"
            className="text-xs font-medium text-ink-800 dark:text-ivory-200 cursor-pointer select-none"
          >
            Faqat omborda mavjud kitoblar
          </label>
        </div>

        {/* Reset button */}
        <Button
          onClick={onResetFilters}
          variant="outline"
          size="sm"
          className="w-full text-xs"
          icon={RotateCcw}
        >
          Filtrlarni tozalash
        </Button>
      </div>
    </div>
  );
};
