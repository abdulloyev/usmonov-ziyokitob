# 📚 ZiyoKitob — Zamonaviy Adabiyot Markazi va Kitob Do‘koni (Kassa / POS bilan)

> O‘zbekiston xalqi uchun mumtoz va zamonaviy adabiyot durdonalarini taqdim etuvchi, to‘liq ishlaydigan onlayn kitob do‘koni, buyurtmalar boshqaruvi va do‘kon kassirlari uchun professional **Kassa (POS)** tizimi.

---

## 🌟 Asosiy imkoniyatlar

### 👤 1. Oddiy foydalanuvchi (User)
- Ro‘yxatdan o‘tish, xavfsiz JWT HTTP-only cookie orqali kirish va profilni tahrirlash
- Kitoblar katalogi, tezkor qidiruv (nomi, muallifi, ISBN)
- Toifalar, narx oralig‘i, reyting va ombordagi mavjudlik bo‘yicha ko‘p bosqichli filtrlar
- Kitob tafsilotlari, sahifalar soni, nashriyot, sharhlar va 1-5 yulduzli baho qoldirish
- Savat (Cart) va Sevimlilar (Wishlist) boshqaruvi
- Xavfsiz buyurtma berish (Checkout): Yetkazib berish manzili, to‘lov turi (Naqd kuryerga, Karta, Test to‘lov)
- Buyurtmalar tarixi, buyurtma holatini kuzatish (Yangi, Tasdiqlangan, Tayyorlanmoqda, Yetkazilmoqda, Yakunlangan, Bekor qilingan)
- Har bir xarid uchun avtomatik noyob elektron chek generatsiyasi va uni PDF / brauzerdan chop etish

### 👑 2. Administrator (Admin Dashboard)
- Kunlik, haftalik va oylik daromadlar analitikasi
- Eng ko‘p sotilgan asarlar va kategoriyalar bo‘yicha taqsimot
- Kitoblar CRUD (qo‘shish, tahrirlash, o‘chirish, sotuv holatini to‘xtatish/yoqish)
- Kategoriyalarni boshqarish
- Buyurtmalar monitoringi va holatini real vaqtda o‘zgartirish
- Ombordagi zaxiralarni nazorat qilish, kam qolgan kitoblar haqida ogohlantirish
- Omborga qo‘lda kirim/chiqim kiritish va audit tarixini ko‘rish
- Ro‘yxatdan o‘tgan mijozlar ro‘yxati va ularni bloklash/faollashtirish
- Chegirma kuponlari va promo-kodlarni boshqarish (foiz va aniq summa)
- Do‘kon rekvizitlari va chek sozlamalarini yangilash

### 🏷 3. Kassa — POS Tizimi (Kassir uchun)
- Shtrix-kod skaneri, ISBN yoki kitob nomi orqali lahzali qidiruv
- Kitoblarni kassa savatiga solish, sonini o‘zgartirish, mahsulotga alohida chegirma berish
- Doimiy mijoz yoki «Mehmon mijoz» sifatida sotuv
- Naqd pul yoki terminal (karta) orqali to‘lov
- **Berilgan naqd pulni kiritganda qaytimni avtomatik aniq hisoblash**
- Sotuv yakunlanganda ombordagi tovar sonini **avtomatik kamaytirish**
- 80mm termal printerga va PDF formatiga mos **elektron kassa chekini chop etish**
- Sotuvni bekor qilish / tovarlarni omborga qaytarish operatsiyasi
- Kassa smenasini ochish (boshlang‘ich summa bilan) va yopish
- **Kun yakunidagi kassa Z-Hisoboti** (naqd va karta tushumlari, sof daromad)

---

## 🛠 Texnologiyalar

- **Frontend**: React 18, Vite, Tailwind CSS, Lucide Icons, React Router v6
- **State Management**: Zustand
- **Backend**: Node.js, Express.js
- **Database**: MongoDB Atlas, Mongoose
- **Autentifikatsiya**: JWT (JSON Web Token) va HTTP-only xavfsiz cookie
- **Validatsiya**: Zod
- **Xavfsizlik**: Helmet, CORS, Express Rate Limit, BcryptJS
- **Dizayn**: "Zamonaviy adabiy kitob do‘koni" uslubi (Iliq ivory, chuqur siyoh-ko‘k, sharobiy bordo, mis rang; milliy naqshlar, Playfair Display serif shrifti, Dark va Light rejim)

---

## 🔑 Test Login Ma’lumotlari

Seed skripti orqali bazaga quyidagi foydalanuvchilar yuklanadi:

| Rol | Email | Parol | Tavsif |
|---|---|---|---|
| **Bosh Administrator** | `admin@ziyokitob.uz` | `admin12345` | Barcha huquqlarga ega (Dashboard, Ombor, POS, Sozlamalar) |
| **Kassir** | `kassir@ziyokitob.uz` | `user12345` | Kassa (POS), Sotuvlar va Cheklar bilan ishlash huquqi |
| **Mijoz** | `javohir@gmail.com` | `user12345` | Oddiy foydalanuvchi (Xarid, Savat, Buyurtmalar) |

> ⚠️ **DIQQAT**: Ushbu parollar faqat test va namoyish muhiti uchun mo‘ljallangan. Haqiqiy production muhitiga yuklangandan so‘ng admin parolini albatta murakkab parolga almashtiring!

---

## 💻 Lokal Kompyuterda Ishga Tushirish

### 1. Repozitoriyani yuklash va tayyorlash
Loyiha papkasiga kiring:
```bash
cd c:\Users\Улугбек\Desktop\Usmonov
```

### 2. Backendni sozlash
```bash
cd backend
npm install
```

`backend/.env` faylini yarating (`.env.example` namunasidan):
```env
PORT=5000
NODE_ENV=development
MONGODB_URI=mongodb://127.0.0.1:27017/ziyokitob
JWT_SECRET=super_secret_jwt_key_ziyokitob_2026_change_in_production
CLIENT_URL=http://localhost:5173
```
*(Eslatma: Agar kompyuteringizda lokal MongoDB bo‘lmasa, bepul MongoDB Atlas klasteri havolasini yozishingiz mumkin).*

**Ma’lumotlar bazasini 22+ kitob, kategoriyalar va test buyurtmalari bilan to‘ldirish:**
```bash
npm run seed
```

**Backend testlarini ishga tushirish:**
```bash
npm test
```

**Backend serverini yoqish:**
```bash
npm run dev
```
Server `http://localhost:5000` manzilida ishga tushadi.

### 3. Frontendni sozlash
Yangi terminal oching:
```bash
cd frontend
npm install
```

`frontend/.env` faylini yarating:
```env
VITE_API_URL=/api
```

**Frontendni ishga tushirish:**
```bash
npm run dev
```
Sayt `http://localhost:5173` manzilida ochiladi!

---

## 🚀 Vercel Platformasiga Joylash (Deploy) Bo‘yicha Yo‘riqnoma

Loyiha arxitekturasi Vercel Serverless Functions (`backend/api/index.js`) va Vite frontend (`dist`) uchun to‘liq moslashtirilgan.

### 1-bosqich: MongoDB Atlas bazasini sozlash
1. [mongodb.com/cloud/atlas](https://www.mongodb.com/cloud/atlas) saytiga kiring va bepul M0 klaster yarating.
2. `Database Access` bo‘limida foydalanuvchi va parol yarating.
3. `Network Access` bo‘limida `0.0.0.0/0` (barcha IP manzillarga ruxsat) qo‘shing.
4. `Connect -> Drivers` bo‘limidan ulanish havolasini nusxalang (`mongodb+srv://...`).

### 2-bosqich: GitHub’ga yuklash
Loyiha kodini o‘zingizning GitHub hisobingizga yuklang:
```bash
git add .
git commit -m "ZiyoKitob - Production release with POS and Receipts"
git push origin main
```

### 3-bosqich: Vercel’da loyiha yaratish
1. [vercel.com](https://vercel.com) saytiga kiring va GitHub akkauntingiz orqali kiring.
2. **"Add New Project"** tugmasini bosing va ushbu repozitoriyani tanlang.
3. **Environment Variables** bo‘limiga quyidagi o‘zgaruvchilarni kiriting:
   - `MONGODB_URI` = `mongodb+srv://<user>:<password>@cluster0.mongodb.net/ziyokitob?retryWrites=true&w=majority`
   - `JWT_SECRET` = `juda_uzun_va_maxfiy_kalit_ziyokitob_2026_xavfsiz`
   - `NODE_ENV` = `production`
   - `CLIENT_URL` = `https://sizning-domen.vercel.app` (Vercel beradigan domen)
4. **"Deploy"** tugmasini bosing.
5. Vercel avtomatik ravishda frontendni build qiladi va serverless Express REST API’ni bir nechta daqiqa ichida ishga tushiradi!

---

## 📋 REST API Endpointlari

| Metod | Yo‘l | Ruxsat | Tavsif |
|---|---|---|---|
| `POST` | `/api/auth/register` | Ommaviy | Yangi foydalanuvchi ro‘yxatdan o‘tishi |
| `POST` | `/api/auth/login` | Ommaviy | Tizimga kirish (JWT cookie) |
| `POST` | `/api/auth/logout` | Ommaviy | Tizimdan chiqish |
| `GET` | `/api/auth/me` | Foydalanuvchi | Joriy profil ma’lumotlari |
| `GET` | `/api/books` | Ommaviy | Kitoblar katalogi (qidiruv, filtr, sahifalash) |
| `GET` | `/api/books/slug/:slug` | Ommaviy | Kitob haqida to‘liq ma’lumot |
| `POST` | `/api/books` | Admin | Yangi kitob yaratish |
| `PUT` | `/api/books/:id` | Admin | Kitobni tahrirlash |
| `DELETE` | `/api/books/:id` | Admin | Kitobni o‘chirish |
| `GET` | `/api/cart` | Foydalanuvchi | Foydalanuvchi savati |
| `POST` | `/api/cart/add` | Foydalanuvchi | Savatga kitob qo‘shish |
| `POST` | `/api/orders` | Foydalanuvchi | Xarid buyurtmasini tasdiqlash |
| `GET` | `/api/orders/my-orders` | Foydalanuvchi | Foydalanuvchining o‘z buyurtmalari |
| `GET` | `/api/pos/search` | Admin / Kassir | Kassada kitobni tezkor qidirish (Shtrix-kod / ISBN) |
| `POST` | `/api/pos/checkout` | Admin / Kassir | Kassa savdosini rasmiylashtirish va chek generatsiyasi |
| `POST` | `/api/pos/sales/:id/refund`| Admin / Kassir | Kassadagi sotuvni bekor qilish / tovar qaytarish |
| `GET` | `/api/pos/daily-report`| Admin / Kassir | Kunlik kassa Z-Hisoboti |
| `GET` | `/api/receipts/:number` | Ommaviy | Chek ma’lumotlarini ko‘rish va chop etish |
| `GET` | `/api/admin/dashboard` | Admin | Savdo analitikasi va diagrammalar |
| `GET` | `/api/admin/inventory` | Admin | Ombor qoldiqlari va audit tarixi |
| `POST` | `/api/admin/inventory/adjust`| Admin | Omborga qo‘lda kirim/chiqim qilish |

---

## 📜 Litsenziya
Ushbu loyiha ochiq kodli bo‘lib, tijoriy va ta’lim maqsadlarida foydalanish uchun mo‘ljallangan.
Muallif: **ZiyoKitob Jamoasi** © 2026.
