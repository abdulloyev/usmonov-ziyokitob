import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { BookOpen, Compass, Globe, TrendingUp, Briefcase, Smile, Cpu } from 'lucide-react';
import { bookService } from '../../services/bookService';

export const CategoriesPage = () => {
  const [categories, setCategories] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    bookService.getCategories().then((res) => {
      if (res.success) setCategories(res.data || []);
      setIsLoading(false);
    });
  }, []);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-8">
      <div className="text-center max-w-xl mx-auto">
        <h1 className="font-serif font-black text-3xl text-ink-950 dark:text-ivory-50">
          Kitoblar toifalari
        </h1>
        <p className="text-xs text-ink-500 dark:text-ink-400 mt-2">
          Kutubxonamizdagi barcha adabiyotlar toifalar bo‘yicha tizimlashtirilgan.
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {categories.map((cat) => (
          <Link
            key={cat._id}
            to={`/catalog?category=${cat.slug}`}
            className="group p-6 rounded-lg border border-ivory-300 dark:border-ink-800 bg-white dark:bg-ink-900 shadow-sm hover:shadow-md hover:border-copper-500/50 transition-all flex flex-col justify-between"
          >
            <div>
              <div className="w-12 h-12 rounded-md bg-ivory-200 dark:bg-ink-800 flex items-center justify-center text-copper-700 dark:text-copper-400 group-hover:bg-burgundy-800 group-hover:text-white transition-colors mb-4">
                <BookOpen className="w-6 h-6" />
              </div>
              <h3 className="font-serif font-bold text-lg text-ink-900 dark:text-ivory-50 group-hover:text-copper-600 transition-colors">
                {cat.name}
              </h3>
              <p className="text-xs text-ink-600 dark:text-ink-400 mt-2 leading-relaxed">
                {cat.description || 'Sara mumtoz va zamonaviy kitoblar to‘plami.'}
              </p>
            </div>
            <div className="pt-4 mt-4 border-t border-ivory-200 dark:border-ink-800 flex items-center justify-between text-xs font-semibold text-copper-700 dark:text-copper-400">
              <span>{cat.bookCount || 0} ta kitob</span>
              <span className="group-hover:translate-x-1 transition-transform">Katalogga o‘tish →</span>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
};
