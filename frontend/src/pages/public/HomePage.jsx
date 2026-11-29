import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  BookOpen,
  ArrowRight,
  Search,
  Sparkles,
  TrendingUp,
  Tag,
  Quote,
  CheckCircle2,
  Bookmark,
} from 'lucide-react';
import { bookService } from '../../services/bookService';
import { BookGrid } from '../../components/books/BookGrid';
import { Button } from '../../components/common/Button';

export const HomePage = () => {
  const navigate = useNavigate();
  const [searchQuery, setSearchQuery] = useState('');
  const [categories, setCategories] = useState([]);
  const [featuredBooks, setFeaturedBooks] = useState([]);
  const [newArrivals, setNewArrivals] = useState([]);
  const [bestsellers, setBestsellers] = useState([]);
  const [discountedBooks, setDiscountedBooks] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        setIsLoading(true);
        const [catsRes, featRes, newRes, bestRes, discRes] = await Promise.all([
          bookService.getCategories(),
          bookService.getFeaturedBooks(),
          bookService.getNewArrivals(),
          bookService.getBestsellers(),
          bookService.getDiscountedBooks(),
        ]);

        if (catsRes.success) setCategories(catsRes.data || []);
        if (featRes.success) setFeaturedBooks(featRes.data || []);
        if (newRes.success) setNewArrivals(newRes.data || []);
        if (bestRes.success) setBestsellers(bestRes.data || []);
        if (discRes.success) setDiscountedBooks(discRes.data || []);
      } catch (err) {
        console.error('Home data load error:', err);
      } finally {
        setIsLoading(false);
      }
    };
    fetchData();
  }, []);

  const handleHeroSearch = (e) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/catalog?search=${encodeURIComponent(searchQuery.trim())}`);
    }
  };

  return (
    <div className="space-y-16 pb-16">
      {/* Hero Section */}
      <section className="relative overflow-hidden bg-ivory-200/60 dark:bg-ink-900 border-b border-ivory-300 dark:border-ink-800 py-16 lg:py-24 pattern-uzbek">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            {/* Left Hero Content */}
            <div className="lg:col-span-7 space-y-6 text-center lg:text-left">
              <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-ivory-100 dark:bg-ink-800 border border-copper-400/40 text-xs font-semibold text-copper-700 dark:text-copper-300 shadow-sm">
                <Sparkles className="w-3.5 h-3.5 text-copper-500" />
                <span>O‘zbek va jahon mumtoz adabiyoti durdonalari</span>
              </div>

              <h1 className="font-serif font-black text-3xl sm:text-4xl lg:text-5xl tracking-tight text-ink-950 dark:text-ivory-50 leading-[1.15]">
                Tafakkur sarhadlarini <br className="hidden sm:inline" />
                <span className="text-burgundy-800 dark:text-burgundy-400 italic">
                  ZiyoKitob
                </span>{' '}
                bilan kengaytiring.
              </h1>

              <p className="text-sm sm:text-base text-ink-700 dark:text-ink-300 max-w-xl mx-auto lg:mx-0 leading-relaxed font-sans">
                Kutubxonamizda 10 000 dan ortiq sara kitoblar, tarixiy asarlar, jahon klassikasi va zamonaviy bestsellerlar sizni kutmoqda. Xonadoningizga yetkazib berish xizmati bilan.
              </p>

              {/* Hero Search Box */}
              <form
                onSubmit={handleHeroSearch}
                className="max-w-lg mx-auto lg:mx-0 flex items-center bg-white dark:bg-ink-950 p-1.5 rounded-full border border-ivory-400 dark:border-ink-700 shadow-md"
              >
                <div className="pl-3.5 text-ink-400">
                  <Search className="w-5 h-5" />
                </div>
                <input
                  type="text"
                  placeholder="Sevimli kitobingiz yoki muallifingizni izlang..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full text-xs sm:text-sm bg-transparent px-3 py-2 text-ink-900 dark:text-ivory-100 placeholder-ink-400 focus:outline-none"
                />
                <Button type="submit" variant="primary" size="sm" className="rounded-full shrink-0">
                  Topish
                </Button>
              </form>

              {/* Quick stats */}
              <div className="pt-4 flex items-center justify-center lg:justify-start gap-8 text-ink-800 dark:text-ivory-200">
                <div>
                  <span className="font-serif font-extrabold text-2xl text-copper-700 dark:text-copper-400 block">
                    10 000+
                  </span>
                  <span className="text-[11px] text-ink-500 uppercase tracking-wider">
                    Sara kitoblar
                  </span>
                </div>
                <div className="w-px h-8 bg-ivory-300 dark:bg-ink-700" />
                <div>
                  <span className="font-serif font-extrabold text-2xl text-copper-700 dark:text-copper-400 block">
                    25 000+
                  </span>
                  <span className="text-[11px] text-ink-500 uppercase tracking-wider">
                    Mamnun kitobxonlar
                  </span>
                </div>
                <div className="w-px h-8 bg-ivory-300 dark:bg-ink-700" />
                <div>
                  <span className="font-serif font-extrabold text-2xl text-copper-700 dark:text-copper-400 block">
                    100%
                  </span>
                  <span className="text-[11px] text-ink-500 uppercase tracking-wider">
                    Asl nashrlar
                  </span>
                </div>
              </div>
            </div>

            {/* Right Hero Visual: Book Showcase */}
            <div className="lg:col-span-5 relative flex justify-center">
              <div className="relative w-72 sm:w-80 aspect-[3/4] rounded-lg shadow-2xl overflow-hidden border-4 border-ivory-50 dark:border-ink-800 rotate-1 hover:rotate-0 transition-transform duration-500">
                <img
                  src="https://images.unsplash.com/photo-1544947950-fa07a98d237f?q=80&w=800&auto=format&fit=crop"
                  alt="ZiyoKitob Bosh qahramon kitobi"
                  className="w-full h-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent flex flex-col justify-end p-6 text-white">
                  <span className="text-xs font-semibold uppercase tracking-wider text-copper-300">
                    Hafta tavsiyasi
                  </span>
                  <h3 className="font-serif font-bold text-xl leading-tight mt-1">
                    O‘tkan kunlar — Abdulla Qodiriy
                  </h3>
                  <p className="text-xs text-ivory-200 mt-1 line-clamp-2">
                    O‘zbek adabiyotidagi ilk roman va beqiyos muhabbat fojiasi.
                  </p>
                  <Link
                    to="/books/otkan-kunlar"
                    className="mt-3 inline-flex items-center gap-1.5 text-xs font-bold text-copper-300 hover:text-white"
                  >
                    <span>Batafsil ko‘rish</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Categories Grid */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h2 className="font-serif font-bold text-2xl text-ink-950 dark:text-ivory-50">
              Ommabop kategoriyalar
            </h2>
            <p className="text-xs text-ink-500 dark:text-ink-400 mt-1">
              O‘zingiz qiziqqan yo‘nalish bo‘yicha asarlarni tanlang
            </p>
          </div>
          <Link
            to="/categories"
            className="text-xs font-semibold text-copper-700 dark:text-copper-400 hover:underline flex items-center gap-1"
          >
            <span>Barchasini ko‘rish</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
          {categories.slice(0, 8).map((cat) => (
            <Link
              key={cat._id}
              to={`/catalog?category=${cat.slug}`}
              className="group p-4 rounded-md border border-ivory-300 dark:border-ink-800 bg-white dark:bg-ink-900 hover:border-copper-500/60 transition shadow-sm flex flex-col justify-between"
            >
              <div className="w-10 h-10 rounded-md bg-ivory-200 dark:bg-ink-800 flex items-center justify-center text-copper-700 dark:text-copper-400 group-hover:bg-burgundy-800 group-hover:text-white transition">
                <BookOpen className="w-5 h-5" />
              </div>
              <div className="mt-4">
                <h4 className="font-serif font-bold text-sm text-ink-900 dark:text-ivory-100 group-hover:text-copper-600 transition truncate">
                  {cat.name}
                </h4>
                <p className="text-[11px] text-ink-500 dark:text-ink-400 mt-0.5">
                  {cat.bookCount || 0} ta kitob mavjud
                </p>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* New Arrivals Section */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between mb-8">
          <div>
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-copper-600 dark:text-copper-400">
              <Sparkles className="w-4 h-4" />
              <span>Yangi nashrlar</span>
            </div>
            <h2 className="font-serif font-bold text-2xl text-ink-950 dark:text-ivory-50 mt-1">
              Yangi kelgan kitoblar
            </h2>
          </div>
          <Link
            to="/new-arrivals"
            className="text-xs font-semibold text-copper-700 dark:text-copper-400 hover:underline flex items-center gap-1"
          >
            <span>Barchasi</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        <BookGrid books={newArrivals.slice(0, 4)} isLoading={isLoading} />
      </section>

      {/* Bestsellers Section */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between mb-8">
          <div>
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-burgundy-700 dark:text-burgundy-400">
              <TrendingUp className="w-4 h-4" />
              <span>Eng xaridorgir</span>
            </div>
            <h2 className="font-serif font-bold text-2xl text-ink-950 dark:text-ivory-50 mt-1">
              Eng ko‘p sotilgan kitoblar
            </h2>
          </div>
          <Link
            to="/bestsellers"
            className="text-xs font-semibold text-copper-700 dark:text-copper-400 hover:underline flex items-center gap-1"
          >
            <span>Barchasi</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        <BookGrid books={bestsellers.slice(0, 4)} isLoading={isLoading} />
      </section>

      {/* Special Discounts Section */}
      <section className="bg-ivory-200/50 dark:bg-ink-900/60 py-12 border-y border-ivory-300 dark:border-ink-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between mb-8">
            <div>
              <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-burgundy-700 dark:text-burgundy-400">
                <Tag className="w-4 h-4" />
                <span>Chegirmali aksiyalar</span>
              </div>
              <h2 className="font-serif font-bold text-2xl text-ink-950 dark:text-ivory-50 mt-1">
                Maxsus takliflar va chegirmalar
              </h2>
            </div>
            <Link
              to="/discounts"
              className="text-xs font-semibold text-burgundy-800 dark:text-burgundy-300 hover:underline flex items-center gap-1"
            >
              <span>Barcha chegirmalar</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <BookGrid books={discountedBooks.slice(0, 4)} isLoading={isLoading} />
        </div>
      </section>

      {/* Testimonials */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-xl mx-auto mb-10">
          <h2 className="font-serif font-bold text-2xl text-ink-950 dark:text-ivory-50">
            Kitobxonlarimiz fikrlari
          </h2>
          <p className="text-xs text-ink-500 dark:text-ink-400 mt-1">
            ZiyoKitob mijozlari tomonidan bildirilgan samimiy mulohazalar
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="p-6 rounded-md bg-white dark:bg-ink-900 border border-ivory-300 dark:border-ink-800 shadow-sm relative space-y-3">
            <Quote className="w-6 h-6 text-copper-400 opacity-60" />
            <p className="text-xs text-ink-700 dark:text-ink-300 leading-relaxed italic">
              «ZiyoKitob orqali buyurtma qilgan kitoblarim Toshkentdan Samarqandga bor-yo‘g‘i bir kunda yetib keldi. Muqovasi va bosma sifati a’lo darajada!»
            </p>
            <div className="pt-2 border-t border-ivory-200 dark:border-ink-800 flex items-center gap-3">
              <div className="w-8 h-8 rounded-full bg-copper-600 text-white flex items-center justify-center font-bold text-xs">
                S
              </div>
              <div>
                <h5 className="font-bold text-xs">Sardor Rahimov</h5>
                <span className="text-[10px] text-ink-400">Filolog, Samarqand</span>
              </div>
            </div>
          </div>

          <div className="p-6 rounded-md bg-white dark:bg-ink-900 border border-ivory-300 dark:border-ink-800 shadow-sm relative space-y-3">
            <Quote className="w-6 h-6 text-copper-400 opacity-60" />
            <p className="text-xs text-ink-700 dark:text-ink-300 leading-relaxed italic">
              «Sayt dizayni nihoyatda chiroyli va qulay. Hech qanday keraksiz shovqinsiz, faqat mutolaa ruhini his qilasiz. Ayniqsa elektron chek tizimi juda zamonaviy!»
            </p>
            <div className="pt-2 border-t border-ivory-200 dark:border-ink-800 flex items-center gap-3">
              <div className="w-8 h-8 rounded-full bg-burgundy-800 text-white flex items-center justify-center font-bold text-xs">
                N
              </div>
              <div>
                <h5 className="font-bold text-xs">Nilufar Mahmudova</h5>
                <span className="text-[10px] text-ink-400">O‘qituvchi, Toshkent</span>
              </div>
            </div>
          </div>

          <div className="p-6 rounded-md bg-white dark:bg-ink-900 border border-ivory-300 dark:border-ink-800 shadow-sm relative space-y-3">
            <Quote className="w-6 h-6 text-copper-400 opacity-60" />
            <p className="text-xs text-ink-700 dark:text-ink-300 leading-relaxed italic">
              «Do‘konga borib kitob tanlash va kassadagi tezkor xizmatdan juda mamnun bo‘ldim. Kassir bergan chekda to‘liq ma’lumot va QR kod bor ekan. Rahmat!»
            </p>
            <div className="pt-2 border-t border-ivory-200 dark:border-ink-800 flex items-center gap-3">
              <div className="w-8 h-8 rounded-full bg-ink-800 text-white flex items-center justify-center font-bold text-xs">
                B
              </div>
              <div>
                <h5 className="font-bold text-xs">Bekzod Aliyev</h5>
                <span className="text-[10px] text-ink-400">Dasturchi, Buxoro</span>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};
