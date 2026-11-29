import React from 'react';
import { Link } from 'react-router-dom';
import { BookOpen, Phone, Mail, MapPin, Send, ShieldCheck, Truck, RotateCcw, Clock } from 'lucide-react';

export const Footer = () => {
  return (
    <footer className="bg-ink-950 text-ivory-100 border-t border-ink-800 transition-colors pt-12 pb-8">
      {/* Advantage Features Bar */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mb-12">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 p-6 rounded-lg bg-ink-900 border border-ink-800">
          <div className="flex items-center gap-3">
            <div className="p-3 rounded-full bg-burgundy-950 text-copper-400">
              <Truck className="w-5 h-5" />
            </div>
            <div>
              <h5 className="font-serif font-bold text-sm">Tezkor yetkazib berish</h5>
              <p className="text-xs text-ink-400">O‘zbekiston bo‘ylab 24-48 soatda</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <div className="p-3 rounded-full bg-burgundy-950 text-copper-400">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div>
              <h5 className="font-serif font-bold text-sm">100% Sifat kafolati</h5>
              <p className="text-xs text-ink-400">Faqat original nashrlar</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <div className="p-3 rounded-full bg-burgundy-950 text-copper-400">
              <RotateCcw className="w-5 h-5" />
            </div>
            <div>
              <h5 className="font-serif font-bold text-sm">Oson qaytarish</h5>
              <p className="text-xs text-ink-400">14 kun ichida almashtirish</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <div className="p-3 rounded-full bg-burgundy-950 text-copper-400">
              <Clock className="w-5 h-5" />
            </div>
            <div>
              <h5 className="font-serif font-bold text-sm">24/7 Qo‘llab-quvvatlash</h5>
              <p className="text-xs text-ink-400">Savollaringizga doim javob</p>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-8 pb-10 border-b border-ink-800">
          {/* Brand info */}
          <div className="lg:col-span-2 space-y-4">
            <Link to="/" className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-md bg-burgundy-800 text-ivory-50 flex items-center justify-center">
                <BookOpen className="w-5 h-5 text-copper-300" />
              </div>
              <span className="font-serif font-extrabold text-xl tracking-tight text-ivory-50">
                Ziyo<span className="text-copper-400">Kitob</span>
              </span>
            </Link>
            <p className="text-xs text-ink-300 max-w-sm leading-relaxed">
              ZiyoKitob — xalqimiz ma’rifati, teran tafakkur va kitobxonlik madaniyatini rivojlantirishga xizmat qiluvchi zamonaviy adabiyot markazi va onlayn kitob do‘koni.
            </p>
            <div className="space-y-2 text-xs text-ink-300 pt-1">
              <div className="flex items-center gap-2">
                <MapPin className="w-4 h-4 text-copper-400 shrink-0" />
                <span>Toshkent shahri, Alisher Navoiy ko‘chasi, 24-uy</span>
              </div>
              <div className="flex items-center gap-2">
                <Phone className="w-4 h-4 text-copper-400 shrink-0" />
                <span>+998 71 200 45 45</span>
              </div>
              <div className="flex items-center gap-2">
                <Mail className="w-4 h-4 text-copper-400 shrink-0" />
                <span>info@ziyokitob.uz</span>
              </div>
            </div>
          </div>

          {/* Catalog links */}
          <div>
            <h4 className="font-serif font-bold text-sm text-ivory-100 mb-3 tracking-wide">
              Katalog
            </h4>
            <ul className="space-y-2 text-xs text-ink-300">
              <li>
                <Link to="/catalog?category=ozbek-adabiyoti" className="hover:text-copper-400 transition">
                  O‘zbek adabiyoti
                </Link>
              </li>
              <li>
                <Link to="/catalog?category=jahon-adabiyoti" className="hover:text-copper-400 transition">
                  Jahon klassikasi
                </Link>
              </li>
              <li>
                <Link to="/catalog?category=tarix-va-falsafa" className="hover:text-copper-400 transition">
                  Tarix va falsafa
                </Link>
              </li>
              <li>
                <Link to="/catalog?category=shaxsiy-rivojlanish" className="hover:text-copper-400 transition">
                  Shaxsiy rivojlanish
                </Link>
              </li>
              <li>
                <Link to="/catalog?category=biznes-va-moliya" className="hover:text-copper-400 transition">
                  Biznes va moliya
                </Link>
              </li>
            </ul>
          </div>

          {/* Quick links */}
          <div>
            <h4 className="font-serif font-bold text-sm text-ivory-100 mb-3 tracking-wide">
              Xizmatlar
            </h4>
            <ul className="space-y-2 text-xs text-ink-300">
              <li>
                <Link to="/about" className="hover:text-copper-400 transition">
                  Biz haqimizda
                </Link>
              </li>
              <li>
                <Link to="/contact" className="hover:text-copper-400 transition">
                  Bog‘lanish
                </Link>
              </li>
              <li>
                <Link to="/orders" className="hover:text-copper-400 transition">
                  Buyurtmani kuzatish
                </Link>
              </li>
              <li>
                <Link to="/discounts" className="hover:text-copper-400 transition">
                  Aksiyalar va chegirmalar
                </Link>
              </li>
              <li>
                <Link to="/receipts" className="hover:text-copper-400 transition">
                  Elektron cheklar
                </Link>
              </li>
            </ul>
          </div>

          {/* Newsletter */}
          <div>
            <h4 className="font-serif font-bold text-sm text-ivory-100 mb-3 tracking-wide">
              Yangiliklardan xabardor bo‘ling
            </h4>
            <p className="text-xs text-ink-300 mb-3">
              Yangi kitoblar va maxsus chegirmalar haqida birinchilardan bo‘lib bilib oling.
            </p>
            <form onSubmit={(e) => { e.preventDefault(); alert("Rahmat! Siz muvaffaqiyatli obuna bo'ldingiz."); }} className="flex gap-2">
              <input
                type="email"
                required
                placeholder="Email manzilingiz"
                className="w-full text-xs rounded bg-ink-900 border border-ink-800 text-ivory-100 px-3 py-2 focus:outline-none focus:ring-1 focus:ring-copper-500"
              />
              <button
                type="submit"
                className="p-2 rounded bg-copper-600 hover:bg-copper-700 text-white transition shrink-0"
              >
                <Send className="w-4 h-4" />
              </button>
            </form>
          </div>
        </div>

        {/* Bottom copyright */}
        <div className="pt-6 flex flex-col sm:flex-row items-center justify-between text-xs text-ink-400 gap-3">
          <p>© {new Date().getFullYear()} ZiyoKitob. Barcha huquqlar himoyalangan.</p>
          <div className="flex gap-4">
            <span>Maxfiylik siyosati</span>
            <span>Foydalanish shartlari</span>
            <span>Ommaviy oferta</span>
          </div>
        </div>
      </div>
    </footer>
  );
};
