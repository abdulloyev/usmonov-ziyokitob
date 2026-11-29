import React from 'react';
import { BookOpen, ShieldCheck, Heart, Award } from 'lucide-react';

export const AboutPage = () => {
  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-14 space-y-12">
      {/* Header */}
      <div className="text-center max-w-2xl mx-auto space-y-3">
        <span className="text-xs font-bold uppercase tracking-widest text-copper-600 dark:text-copper-400">
          Bizning missiyamiz
        </span>
        <h1 className="font-serif font-black text-3xl sm:text-4xl text-ink-950 dark:text-ivory-50">
          ZiyoKitob — Ma’rifat va tafakkur maskani
        </h1>
        <p className="text-sm text-ink-600 dark:text-ink-300 leading-relaxed">
          Biz har bir xonadonga sifatli adabiyot kirib borishi, yoshlar qalbida kitobxonlik ishtiyoqi alanga olishi uchun xizmat qilamiz.
        </p>
      </div>

      {/* Main Philosophy */}
      <div className="bg-white dark:bg-ink-900 border border-ivory-300 dark:border-ink-800 p-8 rounded-lg shadow-sm space-y-6 leading-relaxed text-sm text-ink-800 dark:text-ivory-200">
        <h3 className="font-serif font-bold text-xl text-burgundy-800 dark:text-burgundy-300">
          Adabiy an’analarga sadoqat va zamonaviy yondashuv
        </h3>
        <p>
          ZiyoKitob shunchaki kitob savdosi do‘koni emas. Bu o‘zbek mumtoz adabiyotidan tortib dunyoning ilg‘or ilmiy, falsafiy va badiiy durdonalarigacha bo‘lgan boy xazinani qamrab olgan madaniyat markazidir.
        </p>
        <p>
          Biz kitobning har bir sahifasi inson kamolotiga hissa qo‘shishiga ishonamiz. Shu sababli katalogimizdagi barcha kitoblar nashr sifati, matn aniqligi va badiiy qimmati bo‘yicha sinchiklab saralanadi.
        </p>
      </div>

      {/* Values Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="p-6 rounded-md bg-ivory-200/50 dark:bg-ink-900 border border-ivory-300 dark:border-ink-800 space-y-2">
          <ShieldCheck className="w-8 h-8 text-copper-600" />
          <h4 className="font-serif font-bold text-base">Asl nusxalar kafolati</h4>
          <p className="text-xs text-ink-600 dark:text-ink-400 leading-relaxed">
            Faqat rasmiy nashriyotlar bilan to‘g‘ridan-to‘g‘ri hamkorlikda ishlaymiz.
          </p>
        </div>

        <div className="p-6 rounded-md bg-ivory-200/50 dark:bg-ink-900 border border-ivory-300 dark:border-ink-800 space-y-2">
          <Heart className="w-8 h-8 text-burgundy-700" />
          <h4 className="font-serif font-bold text-base">Kitobxon manfaati</h4>
          <p className="text-xs text-ink-600 dark:text-ink-400 leading-relaxed">
            Qulay narxlar, doimiy chegirmalar va xolis tavsiyalar berish burchimizdir.
          </p>
        </div>

        <div className="p-6 rounded-md bg-ivory-200/50 dark:bg-ink-900 border border-ivory-300 dark:border-ink-800 space-y-2">
          <Award className="w-8 h-8 text-copper-600" />
          <h4 className="font-serif font-bold text-base">Raqamli qulaylik</h4>
          <p className="text-xs text-ink-600 dark:text-ink-400 leading-relaxed">
            Tezkor kassa (POS), elektron cheklar va shaffof onlayn xarid tizimi.
          </p>
        </div>
      </div>
    </div>
  );
};
