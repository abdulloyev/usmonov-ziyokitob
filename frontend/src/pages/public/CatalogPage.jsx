import React, { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Filter, Search, RotateCcw, ChevronLeft, ChevronRight } from 'lucide-react';
import { bookService } from '../../services/bookService';
import { BookGrid } from '../../components/books/BookGrid';
import { FilterSidebar } from '../../components/books/FilterSidebar';
import { Button } from '../../components/common/Button';

export const CatalogPage = () => {
  const [searchParams, setSearchParams] = useSearchParams();

  const [books, setBooks] = useState([]);
  const [categories, setCategories] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, limit: 12, total: 0, pages: 1 });
  const [isLoading, setIsLoading] = useState(true);
  const [mobileFilterOpen, setMobileFilterOpen] = useState(false);

  // Filter States
  const search = searchParams.get('search') || '';
  const selectedCategory = searchParams.get('category') || '';
  const minPrice = searchParams.get('minPrice') || '';
  const maxPrice = searchParams.get('maxPrice') || '';
  const inStockOnly = searchParams.get('inStock') === 'true';
  const sortBy = searchParams.get('sort') || 'newest';
  const currentPage = parseInt(searchParams.get('page') || '1', 10);

  // Fetch categories once
  useEffect(() => {
    bookService.getCategories().then((res) => {
      if (res.success) setCategories(res.data || []);
    });
  }, []);

  // Fetch books on filter change
  useEffect(() => {
    const fetchBooks = async () => {
      try {
        setIsLoading(true);
        const params = {
          page: currentPage,
          limit: 12,
          search: search || undefined,
          category: selectedCategory || undefined,
          minPrice: minPrice || undefined,
          maxPrice: maxPrice || undefined,
          inStock: inStockOnly ? 'true' : undefined,
          sort: sortBy,
        };

        const res = await bookService.getBooks(params);
        if (res.success) {
          setBooks(res.data || []);
          if (res.pagination) setPagination(res.pagination);
        }
      } catch (err) {
        console.error('Failed to load catalog books:', err);
      } finally {
        setIsLoading(false);
      }
    };

    fetchBooks();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [search, selectedCategory, minPrice, maxPrice, inStockOnly, sortBy, currentPage]);

  const updateParam = (key, value) => {
    const newParams = new URLSearchParams(searchParams);
    if (value === undefined || value === null || value === '' || value === false) {
      newParams.delete(key);
    } else {
      newParams.set(key, String(value));
    }
    newParams.set('page', '1'); // reset page on filter change
    setSearchParams(newParams);
  };

  const handlePriceChange = (type, val) => {
    updateParam(type === 'min' ? 'minPrice' : 'maxPrice', val);
  };

  const handleResetFilters = () => {
    setSearchParams(new URLSearchParams());
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      {/* Top Header & Breadcrumb */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 border-b border-ivory-300 dark:border-ink-800 gap-4">
        <div>
          <h1 className="font-serif font-black text-2xl sm:text-3xl text-ink-950 dark:text-ivory-50">
            Kitoblar katalogi
          </h1>
          <p className="text-xs text-ink-500 dark:text-ink-400 mt-1">
            Jami {pagination.total} ta adabiy asar topildi
          </p>
        </div>

        {/* Mobile Filter Button */}
        <div className="flex items-center gap-3 md:hidden">
          <Button
            onClick={() => setMobileFilterOpen(true)}
            variant="outline"
            size="sm"
            icon={Filter}
          >
            Filtrlar
          </Button>
        </div>
      </div>

      {/* Main Catalog Layout */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
        {/* Left Sidebar Filters */}
        <div className="md:col-span-1">
          <FilterSidebar
            categories={categories}
            selectedCategory={selectedCategory}
            onSelectCategory={(slug) => updateParam('category', slug)}
            minPrice={minPrice}
            maxPrice={maxPrice}
            onPriceChange={handlePriceChange}
            inStockOnly={inStockOnly}
            onStockToggle={(checked) => updateParam('inStock', checked)}
            sortBy={sortBy}
            onSortChange={(val) => updateParam('sort', val)}
            onResetFilters={handleResetFilters}
            isOpen={mobileFilterOpen}
            onClose={() => setMobileFilterOpen(false)}
          />
        </div>

        {/* Right Books Grid Area */}
        <div className="md:col-span-3 space-y-6">
          <BookGrid books={books} isLoading={isLoading} />

          {/* Pagination Controls */}
          {pagination.pages > 1 && (
            <div className="pt-6 border-t border-ivory-300 dark:border-ink-800 flex items-center justify-between">
              <span className="text-xs text-ink-500 dark:text-ink-400">
                Sahifa {pagination.page} / {pagination.pages}
              </span>

              <div className="flex items-center gap-2">
                <Button
                  onClick={() => updateParam('page', currentPage - 1)}
                  disabled={currentPage <= 1}
                  variant="outline"
                  size="sm"
                  icon={ChevronLeft}
                >
                  Oldingi
                </Button>
                <Button
                  onClick={() => updateParam('page', currentPage + 1)}
                  disabled={currentPage >= pagination.pages}
                  variant="outline"
                  size="sm"
                  icon={ChevronRight}
                >
                  Keyingi
                </Button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
