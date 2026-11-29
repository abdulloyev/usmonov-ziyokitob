import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import { connectDB } from '../config/db.js';
import { User } from '../models/User.js';
import { Category } from '../models/Category.js';
import { Book } from '../models/Book.js';
import { Order } from '../models/Order.js';
import { Sale } from '../models/Sale.js';
import { Receipt } from '../models/Receipt.js';
import { Coupon } from '../models/Coupon.js';
import { StoreSettings } from '../models/StoreSettings.js';
import { CashRegisterSession } from '../models/CashRegisterSession.js';
import { InventoryTransaction } from '../models/InventoryTransaction.js';
import {
  generateOrderNumber,
  generateSaleNumber,
  generateReceiptNumber,
  generateSessionNumber,
} from '../utils/numberGenerators.js';

const seedData = async () => {
  try {
    console.log('🌱 Ma’lumotlar bazasiga ulanish va tozalash boshlandi...');
    await connectDB();

    // Drop old indexes if any to ensure clean text index recreation
    await Book.collection.dropIndexes().catch(() => {});

    // Clear previous seed data
    await Promise.all([
      User.deleteMany({}),
      Category.deleteMany({}),
      Book.deleteMany({}),
      Order.deleteMany({}),
      Sale.deleteMany({}),
      Receipt.deleteMany({}),
      Coupon.deleteMany({}),
      StoreSettings.deleteMany({}),
      CashRegisterSession.deleteMany({}),
      InventoryTransaction.deleteMany({}),
    ]);

    console.log('🧹 Eski ma’lumotlar tozalandi.');

    // 1. Create Store Settings
    const storeSettings = await StoreSettings.create({
      storeName: 'ZiyoKitob Adabiyot Markazi',
      storeTagline: 'Ma’rifat va tafakkur maskani',
      phone: '+998 71 200 45 45',
      email: 'info@ziyokitob.uz',
      address: 'Toshkent shahri, Alisher Navoiy ko‘chasi, 24-uy',
      taxNumber: '309876543',
      currency: 'UZS',
      currencySymbol: "so'm",
      shippingCost: 20000,
      freeShippingThreshold: 200000,
      receiptFooterMessage: 'Xaridingiz uchun tashakkur! ZiyoKitob bilan mutolaa zavqini ulashing.',
      lowStockAlertThreshold: 5,
    });

    // 2. Create Users (Admin, Cashier, Test Users)
    const admin = await User.create({
      name: 'Ulug‘bek Usmonov (Bosh Admin)',
      email: 'admin@ziyokitob.uz',
      password: 'admin12345',
      role: 'admin',
      phone: '+998 90 123 45 67',
      address: { city: 'Toshkent', street: 'Amir Temur shoh ko‘chasi, 12' },
      isActive: true,
    });

    const cashier = await User.create({
      name: 'Dilnoza Salimova (Kassir)',
      email: 'kassir@ziyokitob.uz',
      password: 'user12345',
      role: 'cashier',
      phone: '+998 93 456 78 90',
      address: { city: 'Toshkent', street: 'Chilonzor 9-mavze' },
      isActive: true,
    });

    const user1 = await User.create({
      name: 'Javohir Qodirov',
      email: 'javohir@gmail.com',
      password: 'user12345',
      role: 'user',
      phone: '+998 97 765 43 21',
      address: { city: 'Samarqand', street: 'Registon ko‘chasi, 45' },
      isActive: true,
    });

    const user2 = await User.create({
      name: 'Malika Karimova',
      email: 'malika@mail.ru',
      password: 'user12345',
      role: 'user',
      phone: '+998 99 876 54 32',
      address: { city: 'Buxoro', street: 'Labihovuz ko‘chasi, 8' },
      isActive: true,
    });

    console.log('👤 Foydalanuvchilar (Admin, Kassir, Mijozlar) yaratildi.');

    // 3. Create Categories
    const categoriesData = [
      {
        name: 'O‘zbek adabiyoti durdonalari',
        slug: 'ozbek-adabiyoti',
        description: 'Mumtoz va zamonaviy o‘zbek yozuvchilari asarlari',
        icon: 'BookOpen',
        order: 1,
      },
      {
        name: 'Jahon adabiyoti klassikasi',
        slug: 'jahon-adabiyoti',
        description: 'Dunyo xalqlari adabiyoti durdonalari va bestsellerlar',
        icon: 'Globe',
        order: 2,
      },
      {
        name: 'Tarixiy va falsafiy asarlar',
        slug: 'tarix-va-falsafa',
        description: 'Buyuk allomalar, sarkardalar va sivilizatsiyalar tarixi',
        icon: 'Compass',
        order: 3,
      },
      {
        name: 'Shaxsiy rivojlanish va psixologiya',
        slug: 'shaxsiy-rivojlanish',
        description: 'Motivatsiya, odatlar, ruhiyat va muvaffaqiyat sirlari',
        icon: 'TrendingUp',
        order: 4,
      },
      {
        name: 'Biznes, moliya va boshqaruv',
        slug: 'biznes-va-moliya',
        description: 'Investitsiyalar, moliya savodxonligi va yetakchilik',
        icon: 'Briefcase',
        order: 5,
      },
      {
        name: 'Bolalar va o‘smirlar adabiyoti',
        slug: 'bolalar-adabiyoti',
        description: 'Ertaklar, qissalar va yosh kitobxonlar uchun qiziqarli asarlar',
        icon: 'Smile',
        order: 6,
      },
      {
        name: 'Ilm-fan va axborot texnologiyalari',
        slug: 'ilm-fan-va-it',
        description: 'Dasturlash, sun’iy intellekt va ilmiy-ommabop adabiyotlar',
        icon: 'Cpu',
        order: 7,
      },
    ];

    const categories = await Category.insertMany(categoriesData);
    const catMap = {};
    categories.forEach((c) => {
      catMap[c.slug] = c._id;
    });

    console.log('📚 Kategoriyalar yaratildi.');

    // 4. Create 22 Rich Book Records
    const booksData = [
      {
        title: 'O‘tkan kunlar',
        slug: 'otkan-kunlar',
        author: 'Abdulla Qodiriy',
        isbn: '978-9943-01-201-1',
        barcode: '9789943012011',
        description:
          'O‘zbek romanchiligining gultoji bo‘lgan ushbu asarda Otabek va Kumushbibining pok muhabbati fojiasi orqali Turkiston xonliklarining parokandalik davri va o‘zbek xalqining ma’naviy qadriyatlari mahorat bilan tasvirlangan.',
        shortDescription: 'O‘zbek adabiyotidagi ilk roman va beqiyos sevgi dostoni.',
        category: catMap['ozbek-adabiyoti'],
        publisher: 'Sharq Nashriyoti',
        publicationYear: 2023,
        language: "O'zbekcha",
        pageCount: 384,
        coverImage: 'https://images.unsplash.com/photo-1544947950-fa07a98d237f?q=80&w=800&auto=format&fit=crop',
        price: 55000,
        discountPrice: 48000,
        stock: 35,
        lowStockLimit: 5,
        rating: 4.9,
        reviewCount: 42,
        featured: true,
        bestseller: true,
        isActive: true,
      },
      {
        title: 'Mehrobdan chayon',
        slug: 'mehrobdan-chayon',
        author: 'Abdulla Qodiriy',
        isbn: '978-9943-01-202-8',
        barcode: '9789943012028',
        description:
          'XIX asr Qo‘qon xonligi davridagi saroy fitnalari, adolat va qabohat o‘rtasidagi kurash, Anvar va Ra’noning taqdiri orqali xalqning og‘ir hayoti yorqin aks ettirilgan.',
        shortDescription: 'Tarixiy saroy intrigalari va haqiqat yo‘lidagi kurash.',
        category: catMap['ozbek-adabiyoti'],
        publisher: 'Sharq Nashriyoti',
        publicationYear: 2022,
        language: "O'zbekcha",
        pageCount: 320,
        coverImage: 'https://images.unsplash.com/photo-1512820790803-83ca734da794?q=80&w=800&auto=format&fit=crop',
        price: 50000,
        discountPrice: null,
        stock: 22,
        lowStockLimit: 4,
        rating: 4.8,
        reviewCount: 29,
        featured: true,
        bestseller: false,
        isActive: true,
      },
      {
        title: 'Kecha va kunduz',
        slug: 'kecha-va-kunduz',
        author: 'Abdulhamid Cho‘lpon',
        isbn: '978-9943-22-105-3',
        barcode: '9789943221053',
        description:
          'Jadid adabiyotining yorqin namoyandasi Cho‘lpon qalamiga mansub bu asarda millatning uyg‘onish davri, xotin-qizlar taqdiri va jamiyatdagi jaholat fojiasi qalamga olingan.',
        shortDescription: 'Zebining fojiali taqdiri va millat ko‘zgusi bo‘lgan roman.',
        category: catMap['ozbek-adabiyoti'],
        publisher: 'O‘zbekiston Milliy Ensiklopediyasi',
        publicationYear: 2023,
        language: "O'zbekcha",
        pageCount: 296,
        coverImage: 'https://images.unsplash.com/photo-1543002588-bfa74002ed7e?q=80&w=800&auto=format&fit=crop',
        price: 45000,
        discountPrice: 39000,
        stock: 18,
        lowStockLimit: 5,
        rating: 4.9,
        reviewCount: 35,
        featured: true,
        bestseller: true,
        isActive: true,
      },
      {
        title: 'Navoiy (Roman)',
        slug: 'navoiy-roman',
        author: 'Oybek',
        isbn: '978-9943-15-442-9',
        barcode: '9789943154429',
        description:
          'Buyuk mutafakkir va shoir Alisher Navoiyning murakkab hayot yo‘li, Hirot saltanatidagi ijtimoiy-siyosiy ziddiyatlar va uning ijodiy dahosi yuksak mahorat bilan gavdalantirilgan.',
        shortDescription: 'Alisher Navoiy hayoti va davri haqidagi eng muhtasham roman.',
        category: catMap['tarix-va-falsafa'],
        publisher: 'G‘afur G‘ulom Nashriyoti',
        publicationYear: 2021,
        language: "O'zbekcha",
        pageCount: 460,
        coverImage: 'https://images.unsplash.com/photo-1497633762265-9d179a990aa6?q=80&w=800&auto=format&fit=crop',
        price: 65000,
        discountPrice: null,
        stock: 14,
        lowStockLimit: 3,
        rating: 4.7,
        reviewCount: 19,
        featured: false,
        bestseller: false,
        isActive: true,
      },
      {
        title: 'Yulduzli tunlar (Bobur)',
        slug: 'yulduzli-tunlar-bobur',
        author: 'Pirimqul Qodirov',
        isbn: '978-9943-34-881-2',
        barcode: '9789943348812',
        description:
          'Zahiriddin Muhammad Boburning yoshlik yillari, Andijondan tortib Kobul va Hindistongacha bo‘lgan jasoratli safari, uning sarkardalik va shoirlik dahosi ifodalangan mashhur tarixiy roman.',
        shortDescription: 'Bobur Mirzoning hayoti va kurashlariga bag‘ishlangan roman.',
        category: catMap['tarix-va-falsafa'],
        publisher: 'Sharq Nashriyoti',
        publicationYear: 2023,
        language: "O'zbekcha",
        pageCount: 520,
        coverImage: 'https://images.unsplash.com/photo-1476275466078-4007374efbbe?q=80&w=800&auto=format&fit=crop',
        price: 70000,
        discountPrice: 62000,
        stock: 4, // low stock test
        lowStockLimit: 5,
        rating: 5.0,
        reviewCount: 54,
        featured: true,
        bestseller: true,
        isActive: true,
      },
      {
        title: 'Atom odatlar (Atomic Habits)',
        slug: 'atom-odatlar',
        author: 'Jeyms Klir (James Clear)',
        isbn: '978-9943-78-990-1',
        barcode: '9789943789901',
        description:
          'Kichik o‘zgarishlar qanday qilib hayratlanarli natijalarga olib kelishi mumkinligini isbotlagan dunyo miqyosidagi bestseller. Yaxshi odatlarni shakllantirish va yomonlaridan xalos bo‘lishning isbotlangan formulasi.',
        shortDescription: 'Mayda qadamlar bilan buyuk marralarga erishish qo‘llanmasi.',
        category: catMap['shaxsiy-rivojlanish'],
        publisher: 'Nihol Nashriyoti',
        publicationYear: 2024,
        language: "O'zbekcha",
        pageCount: 304,
        coverImage: 'https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?q=80&w=800&auto=format&fit=crop',
        price: 68000,
        discountPrice: 58000,
        stock: 45,
        lowStockLimit: 6,
        rating: 4.9,
        reviewCount: 88,
        featured: true,
        bestseller: true,
        isActive: true,
      },
      {
        title: 'Boy ota, kambag‘al ota',
        slug: 'boy-ota-kambagal-ota',
        author: 'Robert Kiosaki',
        isbn: '978-9943-44-332-0',
        barcode: '9789943443320',
        description:
          'Moliyaviy erkinlikka erishish, aktivlar va passivlar o‘rtasidagi farq, pulni o‘zingizga ishlashga majbur qilish sirlarini o‘rgatuvchi afsonaviy moliyaviy kitob.',
        shortDescription: 'Moliya savodxonligi bo‘yicha dunyoning #1 kitobi.',
        category: catMap['biznes-va-moliya'],
        publisher: 'Hilol Nashr',
        publicationYear: 2023,
        language: "O'zbekcha",
        pageCount: 280,
        coverImage: 'https://images.unsplash.com/photo-1592496431122-2349e0fbc666?q=80&w=800&auto=format&fit=crop',
        price: 52000,
        discountPrice: 45000,
        stock: 30,
        lowStockLimit: 5,
        rating: 4.8,
        reviewCount: 61,
        featured: true,
        bestseller: true,
        isActive: true,
      },
      {
        title: '1984 (Roman)',
        slug: '1984-roman',
        author: 'Jorj Oruell',
        isbn: '978-9943-55-112-4',
        barcode: '9789943551124',
        description:
          'Totalitar tuzum, doimiy nazorat, erkin fikrni bo‘g‘ish va haqiqatni manipulyatsiya qilish xavfi haqida ogohlantiruvchi XX asrning eng mashhur antiutopiya asari.',
        shortDescription: 'Insoniyat ongini larzaga solgan beqiyos antiutopiya.',
        category: catMap['jahon-adabiyoti'],
        publisher: 'Asaxiy Books',
        publicationYear: 2023,
        language: "O'zbekcha",
        pageCount: 336,
        coverImage: 'https://images.unsplash.com/photo-1524995997946-a1c2e315a42f?q=80&w=800&auto=format&fit=crop',
        price: 48000,
        discountPrice: null,
        stock: 19,
        lowStockLimit: 4,
        rating: 4.9,
        reviewCount: 52,
        featured: true,
        bestseller: true,
        isActive: true,
      },
      {
        title: 'Jinoyat va jazo',
        slug: 'jinoyat-va-jazo',
        author: 'Fyodor Dostoyevskiy',
        isbn: '978-9943-11-901-5',
        barcode: '9789943119015',
        description:
          'Rodion Raskolnikovning ichki ruhiy kechinmalari, vijdon azobi, insoniy qadriyatlar va gunohning ma’naviy tovonini ochib beruvchi jahon adabiyoti cho‘qqisi.',
        shortDescription: 'Inson ruhiyatining eng teran qatlamlarini yoritgan psixologik roman.',
        category: catMap['jahon-adabiyoti'],
        publisher: 'Sharq Nashriyoti',
        publicationYear: 2022,
        language: "O'zbekcha",
        pageCount: 560,
        coverImage: 'https://images.unsplash.com/photo-1541963463532-d68292c34b19?q=80&w=800&auto=format&fit=crop',
        price: 75000,
        discountPrice: 65000,
        stock: 16,
        lowStockLimit: 4,
        rating: 4.9,
        reviewCount: 38,
        featured: false,
        bestseller: true,
        isActive: true,
      },
      {
        title: 'Graf Monte-Kristo (1-2 jild)',
        slug: 'graf-monte-kristo',
        author: 'Aleksandr Dyuma',
        isbn: '978-9943-77-654-2',
        barcode: '9789943776542',
        description:
          'Edmon Dantesning xiyonat qurboniga aylanishi, If qal’asidagi mashaqqatlari va boylikka erishib, adolatni o‘z qo‘li bilan tiklash sari hayratlanarli sarguzashtlari.',
        shortDescription: 'Dunyo bo‘ylab millionlab o‘quvchilarni maftun etgan sarguzasht doston.',
        category: catMap['jahon-adabiyoti'],
        publisher: 'Yangi Asr Avlodi',
        publicationYear: 2023,
        language: "O'zbekcha",
        pageCount: 880,
        coverImage: 'https://images.unsplash.com/photo-1516979187457-637abb4f9353?q=80&w=800&auto=format&fit=crop',
        price: 120000,
        discountPrice: 105000,
        stock: 8,
        lowStockLimit: 3,
        rating: 5.0,
        reviewCount: 47,
        featured: true,
        bestseller: false,
        isActive: true,
      },
      {
        title: 'Muvaffaqiyat kaliti (Do‘st orttirish san’ati)',
        slug: 'dost-orttirish-sanati',
        author: 'Deyl Karnegi',
        isbn: '978-9943-09-541-0',
        barcode: '9789943095410',
        description:
          'Insonlar bilan samimiy muloqot o‘rnatish, atrofdagilarga ijobiy ta’sir ko‘rsatish va hayotda ishonchli do‘stlar orttirish bo‘yicha asrlar sinovidan o‘tgan maslahatlar.',
        shortDescription: 'Muloqot madaniyati va ijtimoiy munosabatlar siri.',
        category: catMap['shaxsiy-rivojlanish'],
        publisher: 'O‘qituvchi Nashriyoti',
        publicationYear: 2021,
        language: "O'zbekcha",
        pageCount: 260,
        coverImage: 'https://images.unsplash.com/photo-1495446815901-a7297e633e8d?q=80&w=800&auto=format&fit=crop',
        price: 42000,
        discountPrice: null,
        stock: 25,
        lowStockLimit: 5,
        rating: 4.7,
        reviewCount: 30,
        featured: false,
        bestseller: false,
        isActive: true,
      },
      {
        title: 'Temur tuzuklari',
        slug: 'temur-tuzuklari',
        author: 'Amir Temur',
        isbn: '978-9943-28-765-3',
        barcode: '9789943287653',
        description:
          'Sohibqiron Amir Temurning davlatni boshqarish, harbiy san’at, adolat mezonlari va vazirlar bilan ishlash bo‘yicha qoldirgan nodir o‘git va qonun-qoidalari majmuasi.',
        shortDescription: 'Buyuk Sohibqironning davlatchilik va adolat darsligi.',
        category: catMap['tarix-va-falsafa'],
        publisher: 'O‘zbekiston Nashriyoti',
        publicationYear: 2022,
        language: "O'zbekcha",
        pageCount: 224,
        coverImage: 'https://images.unsplash.com/photo-1457369804613-52c61a468e7d?q=80&w=800&auto=format&fit=crop',
        price: 48000,
        discountPrice: 42000,
        stock: 15,
        lowStockLimit: 4,
        rating: 4.9,
        reviewCount: 33,
        featured: true,
        bestseller: false,
        isActive: true,
      },
      {
        title: 'Alximik (The Alchemist)',
        slug: 'alximik-roman',
        author: 'Paulo Koelo',
        isbn: '978-9943-88-219-4',
        barcode: '9789943882194',
        description:
          'Andalusiyalik cho‘pon Santyagoning o‘z orzusi va xazinasini izlab Misr piramidalariga tomon yo‘l olgani va har bir insonning o‘z Taqdiriga intilishi zarurligini ifodalovchi falsafiy ertak-roman.',
        shortDescription: 'O‘z orzusini izlagan qalb sayohati.',
        category: catMap['jahon-adabiyoti'],
        publisher: 'Zukko Kitobxon',
        publicationYear: 2023,
        language: "O'zbekcha",
        pageCount: 192,
        coverImage: 'https://images.unsplash.com/photo-1532012164546-f432f2e3777a?q=80&w=800&auto=format&fit=crop',
        price: 38000,
        discountPrice: 33000,
        stock: 3, // low stock test
        lowStockLimit: 5,
        rating: 4.8,
        reviewCount: 40,
        featured: false,
        bestseller: true,
        isActive: true,
      },
      {
        title: 'Kichkina shahzoda',
        slug: 'kichkina-shahzoda',
        author: 'Antuan de Sent-Ekzyuperi',
        isbn: '978-9943-12-882-7',
        barcode: '9789943128827',
        description:
          'Katta yoshdagilar va bolalar uchun teng qadrli bo‘lgan, do‘stlik, mas’uliyat, mehr va qalb ko‘zi bilan ko‘rish haqidagi chuqur ma’noli go‘zal asar.',
        shortDescription: 'Yurak bilan ko‘riladigan haqiqatlar haqida hikoya.',
        category: catMap['bolalar-adabiyoti'],
        publisher: 'Akademnashr',
        publicationYear: 2024,
        language: "O'zbekcha",
        pageCount: 120,
        coverImage: 'https://images.unsplash.com/photo-1544717305-2782549b5136?q=80&w=800&auto=format&fit=crop',
        price: 32000,
        discountPrice: null,
        stock: 40,
        lowStockLimit: 5,
        rating: 5.0,
        reviewCount: 72,
        featured: true,
        bestseller: true,
        isActive: true,
      },
      {
        title: 'Shum bola',
        slug: 'shum-bola',
        author: 'G‘afur G‘ulom',
        isbn: '978-9943-02-111-9',
        barcode: '9789943021119',
        description:
          'Toshkentning eski ko‘chalari, o‘tkir zehnli va sho‘x Qoravoyning qiziqarli sarguzashtlari orqali o‘tgan asr boshlaridagi xalqona yumor va hayotiy manzaralar.',
        shortDescription: 'O‘zbek milliy kulgusi va sho‘xliklar ensiklopediyasi.',
        category: catMap['bolalar-adabiyoti'],
        publisher: 'G‘afur G‘ulom Nashriyoti',
        publicationYear: 2022,
        language: "O'zbekcha",
        pageCount: 176,
        coverImage: 'https://images.unsplash.com/photo-1519682337058-a94d519337bc?q=80&w=800&auto=format&fit=crop',
        price: 30000,
        discountPrice: 25000,
        stock: 28,
        lowStockLimit: 5,
        rating: 4.8,
        reviewCount: 26,
        featured: false,
        bestseller: false,
        isActive: true,
      },
      {
        title: 'Grokking Algorithms (Algoritmlarni chuqur anglash)',
        slug: 'grokking-algorithms',
        author: 'Aditya Bhargava',
        isbn: '978-9943-99-443-1',
        barcode: '9789943994431',
        description:
          'Dasturchilar va IT sohasiga qiziqqanlar uchun murakkab kompyuter algoritmlarini sodda va qiziqarli illyustratsiyalar orqali tushuntirib beruvchi ajoyib qo‘llanma.',
        shortDescription: 'Dasturlash algoritmlarini vizual va sodda o‘rganish kitobi.',
        category: catMap['ilm-fan-va-it'],
        publisher: 'Mohirdev Nashriyoti',
        publicationYear: 2023,
        language: "O'zbekcha",
        pageCount: 288,
        coverImage: 'https://images.unsplash.com/photo-1532094349884-543bc11b234d?q=80&w=800&auto=format&fit=crop',
        price: 95000,
        discountPrice: 85000,
        stock: 18,
        lowStockLimit: 4,
        rating: 4.9,
        reviewCount: 37,
        featured: true,
        bestseller: true,
        isActive: true,
      },
      {
        title: 'Clean Code (Toza kod)',
        slug: 'clean-code-toza-kod',
        author: 'Robert S. Martin (Uncle Bob)',
        isbn: '978-9943-99-887-5',
        barcode: '9789943998875',
        description:
          'Professional darajada dasturiy ta’minot yaratish, o‘qilishi oson, sinovdan o‘tadigan va kengaytiriluvchi toza kod yozish madaniyatining oltin standarti.',
        shortDescription: 'Dasturchilar uchun arxitektura va professional kod sirlari.',
        category: catMap['ilm-fan-va-it'],
        publisher: 'IT Academy Press',
        publicationYear: 2023,
        language: "O'zbekcha",
        pageCount: 464,
        coverImage: 'https://images.unsplash.com/photo-1555066931-4365d14bab8c?q=80&w=800&auto=format&fit=crop',
        price: 110000,
        discountPrice: null,
        stock: 12,
        lowStockLimit: 3,
        rating: 4.9,
        reviewCount: 41,
        featured: false,
        bestseller: true,
        isActive: true,
      },
      {
        title: 'Raqamli qala (Digital Fortress)',
        slug: 'raqamli-qala',
        author: 'Den Braun',
        isbn: '978-9943-45-778-9',
        barcode: '9789943457789',
        description:
          'Kriptografiya, xakerlik, sun’iy intellekt va milliy xavfsizlik sirlari bilan to‘qnash kelgan kriptograf Suzan Fletcherning shiddatli intellektual jangi.',
        shortDescription: 'Kriptografiya va axborot xavfsizligiga oid shiddatli triller.',
        category: catMap['jahon-adabiyoti'],
        publisher: 'Asaxiy Books',
        publicationYear: 2022,
        language: "O'zbekcha",
        pageCount: 384,
        coverImage: 'https://images.unsplash.com/photo-1526374965328-7f61d4dc18c5?q=80&w=800&auto=format&fit=crop',
        price: 52000,
        discountPrice: 44000,
        stock: 21,
        lowStockLimit: 4,
        rating: 4.7,
        reviewCount: 22,
        featured: false,
        bestseller: false,
        isActive: true,
      },
      {
        title: 'Sariq devni minib',
        slug: 'sariq-devni-minib',
        author: 'Xudoyberdi To‘xtaboyev',
        isbn: '978-9943-33-019-2',
        barcode: '9789943330192',
        description:
          'Hoshimjonning sehrli qalpoqcha orqali qilgan aqlbovar qilmas ishlari, bolalik orzulari va mehnat qilmay hech nimaga erishib bo‘lmasligini uqtiruvchi o‘lmas sarguzasht asar.',
        shortDescription: 'Sehrli qalpoqcha va Hoshimjonning quvnoq sarguzashtlari.',
        category: catMap['bolalar-adabiyoti'],
        publisher: 'Sharq Nashriyoti',
        publicationYear: 2023,
        language: "O'zbekcha",
        pageCount: 272,
        coverImage: 'https://images.unsplash.com/photo-1512820790803-83ca734da794?q=80&w=800&auto=format&fit=crop',
        price: 36000,
        discountPrice: null,
        stock: 32,
        lowStockLimit: 5,
        rating: 4.9,
        reviewCount: 39,
        featured: true,
        bestseller: true,
        isActive: true,
      },
      {
        title: 'Dunyoning ishlari',
        slug: 'dunyoning-ishlari',
        author: 'O‘tkir Hoshimov',
        isbn: '978-9943-05-998-1',
        barcode: '9789943059981',
        description:
          'Muqaddas Ona siymosi, mehr-oqibat, insoniy burch va o‘tib borayotgan umr hikmatlariga bag‘ishlangan samimiy va ko‘ngilga yaqin qissalar majmuasi.',
        shortDescription: 'Ona mehri va insoniylik qadriyatlariga bag‘ishlangan nodir asar.',
        category: catMap['ozbek-adabiyoti'],
        publisher: 'Yangi Asr Avlodi',
        publicationYear: 2023,
        language: "O'zbekcha",
        pageCount: 304,
        coverImage: 'https://images.unsplash.com/photo-1544947950-fa07a98d237f?q=80&w=800&auto=format&fit=crop',
        price: 46000,
        discountPrice: 40000,
        stock: 2, // very low stock test
        lowStockLimit: 5,
        rating: 5.0,
        reviewCount: 65,
        featured: true,
        bestseller: true,
        isActive: true,
      },
      {
        title: 'Nol dan birga (Zero to One)',
        slug: 'nol-dan-birga',
        author: 'Piter Til (Peter Thiel)',
        isbn: '978-9943-66-880-9',
        barcode: '9789943668809',
        description:
          'Startaplar, yangi texnologiyalar yaratish va kelajakni qurish haqida Silikon vodiysining afsonaviy investori Piter Tilning qiziqarli qarashlari.',
        shortDescription: 'Kelajakni qurish va yangi texnologiyalar yaratish sirlari.',
        category: catMap['biznes-va-moliya'],
        publisher: 'Asaxiy Books',
        publicationYear: 2022,
        language: "O'zbekcha",
        pageCount: 224,
        coverImage: 'https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?q=80&w=800&auto=format&fit=crop',
        price: 58000,
        discountPrice: 49000,
        stock: 20,
        lowStockLimit: 4,
        rating: 4.8,
        reviewCount: 25,
        featured: false,
        bestseller: false,
        isActive: true,
      },
      {
        title: 'Ruhiy tarbiya (3 jildlik)',
        slug: 'ruhiy-tarbiya',
        author: 'Shayx Muhammad Sodiq Muhammad Yusuf',
        isbn: '978-9943-40-001-8',
        barcode: '9789943400018',
        description:
          'Qalb pokligi, nafs tarbiyasi, axloqiy fazilatlar va ruhiy kamolotga yetish yo‘llarini Qur’oni Karim va Hadisi shariflar asosida yoritib bergan buyuk asar.',
        shortDescription: 'Qalbni poklash va ma’naviy kamolotga erishish qo‘llanmasi.',
        category: catMap['tarix-va-falsafa'],
        publisher: 'Hilol Nashr',
        publicationYear: 2023,
        language: "O'zbekcha",
        pageCount: 960,
        coverImage: 'https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?q=80&w=800&auto=format&fit=crop',
        price: 180000,
        discountPrice: 165000,
        stock: 11,
        lowStockLimit: 3,
        rating: 5.0,
        reviewCount: 95,
        featured: true,
        bestseller: true,
        isActive: true,
      },
    ];

    const insertedBooks = await Book.insertMany(booksData);
    console.log(`📖 ${insertedBooks.length} ta kitob kiritildi.`);

    // 5. Initial Inventory Transactions for books
    for (const b of insertedBooks) {
      await InventoryTransaction.create({
        book: b._id,
        type: 'kirim',
        quantity: b.stock,
        previousStock: 0,
        newStock: b.stock,
        referenceType: 'Initial',
        reason: 'Boshlang‘ich ombor zaxirasini yuklash',
        performedBy: admin._id,
      });
    }

    // 6. Create Coupons
    const oneMonthAhead = new Date();
    oneMonthAhead.setMonth(oneMonthAhead.getMonth() + 3);

    const coupons = await Coupon.insertMany([
      {
        code: 'ZIYO10',
        discountType: 'foiz',
        discountValue: 10,
        minOrderAmount: 100000,
        maxDiscountAmount: 30000,
        endDate: oneMonthAhead,
        usageLimit: 200,
        usedCount: 5,
        isActive: true,
      },
      {
        code: 'KITOBXON20',
        discountType: 'foiz',
        discountValue: 20,
        minOrderAmount: 150000,
        maxDiscountAmount: 50000,
        endDate: oneMonthAhead,
        usageLimit: 100,
        usedCount: 2,
        isActive: true,
      },
      {
        code: 'YANGIYIL',
        discountType: 'aniq_summa',
        discountValue: 25000,
        minOrderAmount: 120000,
        endDate: oneMonthAhead,
        usageLimit: 50,
        usedCount: 1,
        isActive: true,
      },
    ]);

    console.log('🎟 Promo-kodlar yaratildi.');

    // 7. Create Test Orders
    const book1 = insertedBooks[0]; // O'tkan kunlar
    const book2 = insertedBooks[5]; // Atom odatlar
    const book3 = insertedBooks[6]; // Boy ota

    const orderNumber1 = generateOrderNumber();
    const order1Subtotal = 48000 + 58000;
    const order1Total = order1Subtotal + 20000;

    const order1 = await Order.create({
      orderNumber: orderNumber1,
      user: user1._id,
      items: [
        {
          book: book1._id,
          title: book1.title,
          author: book1.author,
          isbn: book1.isbn,
          coverImage: book1.coverImage,
          price: 48000,
          quantity: 1,
          subtotal: 48000,
        },
        {
          book: book2._id,
          title: book2.title,
          author: book2.author,
          isbn: book2.isbn,
          coverImage: book2.coverImage,
          price: 58000,
          quantity: 1,
          subtotal: 58000,
        },
      ],
      shippingAddress: {
        fullName: 'Javohir Qodirov',
        phone: '+998 97 765 43 21',
        city: 'Samarqand',
        address: 'Registon ko‘chasi, 45-uy',
      },
      paymentMethod: 'karta',
      paymentStatus: 'to‘langan',
      status: 'Yetkazilmoqda',
      subtotal: order1Subtotal,
      discount: 0,
      shippingCost: 20000,
      totalAmount: order1Total,
    });

    const receiptNumber1 = generateReceiptNumber('order');
    const receipt1 = await Receipt.create({
      receiptNumber: receiptNumber1,
      type: 'order',
      referenceId: order1._id,
      typeRef: 'Order',
      storeInfo: {
        name: storeSettings.storeName,
        address: storeSettings.address,
        phone: storeSettings.phone,
        inn: storeSettings.taxNumber,
      },
      customerInfo: {
        name: 'Javohir Qodirov',
        phone: '+998 97 765 43 21',
      },
      cashierName: 'Onlayn do‘kon',
      items: [
        { title: book1.title, isbn: book1.isbn, price: 48000, quantity: 1, total: 48000 },
        { title: book2.title, isbn: book2.isbn, price: 58000, quantity: 1, total: 58000 },
      ],
      subtotal: order1Subtotal,
      discount: 0,
      shippingCost: 20000,
      totalAmount: order1Total,
      paymentMethod: 'Bank kartasi',
      cashReceived: order1Total,
      changeGiven: 0,
      qrCodeData: `https://ziyokitob.uz/receipt/${receiptNumber1}?order=${orderNumber1}&sum=${order1Total}`,
    });

    order1.receiptId = receipt1._id;
    await order1.save();

    console.log('📦 Test buyurtmasi va elektron cheki yaratildi.');

    // 8. Create Cash Register Session and Test POS Sales
    const sessionNumber = generateSessionNumber();
    const session = await CashRegisterSession.create({
      sessionNumber,
      openedBy: cashier._id,
      openingFloat: 300000, // 300,000 so'm boshlang'ich kassa puli
      openedAt: new Date(Date.now() - 4 * 60 * 60 * 1000), // 4 hours ago
      status: 'ochiq',
    });

    const saleNumber1 = generateSaleNumber();
    const receiptNumberPOS1 = generateReceiptNumber('pos');
    const sale1Total = 48000 + 45000;

    const sale1 = await Sale.create({
      saleNumber: saleNumber1,
      receiptNumber: receiptNumberPOS1,
      cashier: cashier._id,
      cashierName: cashier.name,
      customerName: 'Akmal Zokirov',
      customerPhone: '+998 90 999 88 77',
      session: session._id,
      items: [
        {
          book: book1._id,
          title: book1.title,
          isbn: book1.isbn,
          barcode: book1.barcode,
          price: 48000,
          quantity: 1,
          discount: 0,
          subtotal: 48000,
        },
        {
          book: book3._id,
          title: book3.title,
          isbn: book3.isbn,
          barcode: book3.barcode,
          price: 45000,
          quantity: 1,
          discount: 0,
          subtotal: 45000,
        },
      ],
      subtotal: sale1Total,
      discountAmount: 0,
      totalAmount: sale1Total,
      paymentMethod: 'naqd',
      cashReceived: 100000,
      changeGiven: 7000,
      status: 'yakunlangan',
    });

    const posReceipt1 = await Receipt.create({
      receiptNumber: receiptNumberPOS1,
      type: 'pos_sale',
      referenceId: sale1._id,
      typeRef: 'Sale',
      storeInfo: {
        name: storeSettings.storeName,
        address: storeSettings.address,
        phone: storeSettings.phone,
        inn: storeSettings.taxNumber,
      },
      customerInfo: {
        name: 'Akmal Zokirov',
        phone: '+998 90 999 88 77',
      },
      cashierName: cashier.name,
      items: [
        { title: book1.title, isbn: book1.isbn, price: 48000, quantity: 1, discount: 0, total: 48000 },
        { title: book3.title, isbn: book3.isbn, price: 45000, quantity: 1, discount: 0, total: 45000 },
      ],
      subtotal: sale1Total,
      discount: 0,
      shippingCost: 0,
      totalAmount: sale1Total,
      paymentMethod: 'Naqd pul',
      cashReceived: 100000,
      changeGiven: 7000,
      qrCodeData: `https://ziyokitob.uz/receipt/${receiptNumberPOS1}?sale=${saleNumber1}&total=${sale1Total}`,
    });

    sale1.receiptId = posReceipt1._id;
    await sale1.save();

    session.salesCount += 1;
    session.totalSalesAmount += sale1Total;
    session.totalSalesCash += sale1Total;
    await session.save();

    console.log('🏪 Kassa (POS) sessiyasi va birinchi kassa sotuvi cheki yaratildi.');

    console.log('\n======================================================');
    console.log('🎉 SEEDING MUVAFFAQIYATLI YAKUNLANDI!');
    console.log('======================================================');
    console.log('🔑 ADMIN LOGIN MA’LUMOTLARI:');
    console.log('   Email:    admin@ziyokitob.uz');
    console.log('   Parol:    admin12345');
    console.log('------------------------------------------------------');
    console.log('🔑 KASSIR LOGIN:');
    console.log('   Email:    kassir@ziyokitob.uz');
    console.log('   Parol:    user12345');
    console.log('------------------------------------------------------');
    console.log('🔑 MIJOZ LOGIN:');
    console.log('   Email:    javohir@gmail.com');
    console.log('   Parol:    user12345');
    console.log('======================================================\n');

    process.exit(0);
  } catch (error) {
    console.error('❌ Seeding xatosi:', error);
    process.exit(1);
  }
};

seedData();
