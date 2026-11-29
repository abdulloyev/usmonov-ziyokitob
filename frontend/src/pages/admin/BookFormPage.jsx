import React, { useEffect, useState } from 'react';
import { useNavigate, useParams, Link } from 'react-router-dom';
import { ArrowLeft, Save, BookOpen, Image as ImageIcon } from 'lucide-react';
import { bookService } from '../../services/bookService';
import { useToastStore } from '../../store/useToastStore';
import { Input } from '../../components/common/Input';
import { Button } from '../../components/common/Button';

export const BookFormPage = () => {
  const { id } = useParams();
  const isEdit = Boolean(id);
  const navigate = useNavigate();
  const { addToast } = useToastStore();

  const [categories, setCategories] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [form, setForm] = useState({
    title: '',
    author: '',
    isbn: '',
    barcode: '',
    description: '',
    shortDescription: '',
    category: '',
    publisher: 'Sharq Nashriyoti',
    publicationYear: new Date().getFullYear(),
    language: "O'zbekcha",
    pageCount: 300,
    coverImage: 'https://images.unsplash.com/photo-1544947950-fa07a98d237f?q=80&w=800&auto=format&fit=crop',
    price: 50000,
    discountPrice: '',
    stock: 20,
    lowStockLimit: 5,
    featured: false,
    bestseller: false,
    isActive: true,
  });

  useEffect(() => {
    bookService.getCategories().then((res) => {
      if (res.success) {
        setCategories(res.data || []);
        if (!form.category && res.data?.length > 0) {
          setForm((prev) => ({ ...prev, category: res.data[0]._id }));
        }
      }
    });

    if (isEdit) {
      bookService.getBookById(id).then((res) => {
        if (res.success && res.data) {
          const b = res.data;
          setForm({
            title: b.title || '',
            author: b.author || '',
            isbn: b.isbn || '',
            barcode: b.barcode || '',
            description: b.description || '',
            shortDescription: b.shortDescription || '',
            category: b.category?._id || b.category || '',
            publisher: b.publisher || '',
            publicationYear: b.publicationYear || new Date().getFullYear(),
            language: b.language || "O'zbekcha",
            pageCount: b.pageCount || 200,
            coverImage: b.coverImage || '',
            price: b.price || 0,
            discountPrice: b.discountPrice || '',
            stock: b.stock || 0,
            lowStockLimit: b.lowStockLimit || 5,
            featured: Boolean(b.featured),
            bestseller: Boolean(b.bestseller),
            isActive: b.isActive !== false,
          });
        }
      });
    }
  }, [id, isEdit]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsLoading(true);

    try {
      const payload = {
        ...form,
        price: Number(form.price),
        discountPrice: form.discountPrice ? Number(form.discountPrice) : null,
        stock: Number(form.stock),
        lowStockLimit: Number(form.lowStockLimit),
        publicationYear: Number(form.publicationYear),
        pageCount: Number(form.pageCount),
      };

      if (isEdit) {
        await bookService.updateBook(id, payload);
        addToast('Kitob ma’lumotlari muvaffaqiyatli yangilandi', 'success');
      } else {
        await bookService.createBook(payload);
        addToast('Yangi kitob muvaffaqiyatli qo‘shildi', 'success');
      }
      navigate('/admin/books');
    } catch (err) {
      addToast(err.message || 'Xatolik yuz berdi', 'error');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="flex items-center justify-between pb-4 border-b border-ivory-300 dark:border-ink-800">
        <div>
          <Link
            to="/admin/books"
            className="inline-flex items-center gap-1 text-xs text-copper-700 dark:text-copper-400 hover:underline mb-2"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Kitoblar ro‘yxatiga qaytish</span>
          </Link>
          <h1 className="font-serif font-black text-2xl text-ink-950 dark:text-ivory-50">
            {isEdit ? 'Kitobni tahrirlash' : 'Yangi kitob qo‘shish'}
          </h1>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="bg-white dark:bg-ink-900 rounded-lg border border-ivory-300 dark:border-ink-800 p-6 sm:p-8 shadow-sm space-y-6">
        {/* Core fields */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Input
            label="Kitob nomi"
            required
            value={form.title}
            onChange={(e) => setForm({ ...form, title: e.target.value })}
            placeholder="O‘tkan kunlar"
          />
          <Input
            label="Muallif ismi"
            required
            value={form.author}
            onChange={(e) => setForm({ ...form, author: e.target.value })}
            placeholder="Abdulla Qodiriy"
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-ink-700 dark:text-ink-200 mb-1.5">
              Kategoriya
            </label>
            <select
              required
              value={form.category}
              onChange={(e) => setForm({ ...form, category: e.target.value })}
              className="w-full text-xs rounded-md border border-ivory-300 dark:border-ink-700 bg-white dark:bg-ink-900 p-2.5 outline-none focus:ring-1 focus:ring-copper-500"
            >
              <option value="">Kategoriyani tanlang</option>
              {categories.map((c) => (
                <option key={c._id} value={c._id}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>

          <Input
            label="ISBN raqami"
            required
            value={form.isbn}
            onChange={(e) => setForm({ ...form, isbn: e.target.value })}
            placeholder="978-9943-01-201-1"
          />

          <Input
            label="Shtrix-kod (Barcode)"
            value={form.barcode}
            onChange={(e) => setForm({ ...form, barcode: e.target.value })}
            placeholder="9789943012011"
          />
        </div>

        {/* Pricing & Stock */}
        <div className="grid grid-cols-1 sm:grid-cols-4 gap-4 p-4 rounded bg-ivory-100 dark:bg-ink-950 border border-ivory-300 dark:border-ink-800">
          <Input
            label="Asl narxi (so‘m)"
            type="number"
            required
            min="0"
            value={form.price}
            onChange={(e) => setForm({ ...form, price: e.target.value })}
          />
          <Input
            label="Chegirma narxi (ixtiyoriy)"
            type="number"
            min="0"
            value={form.discountPrice}
            onChange={(e) => setForm({ ...form, discountPrice: e.target.value })}
            placeholder="Bo‘sh qoldirish mumkin"
          />
          <Input
            label="Ombordagi zaxira (ta)"
            type="number"
            required
            min="0"
            value={form.stock}
            onChange={(e) => setForm({ ...form, stock: e.target.value })}
          />
          <Input
            label="Kam qolish ogohlantirish limiti"
            type="number"
            min="1"
            value={form.lowStockLimit}
            onChange={(e) => setForm({ ...form, lowStockLimit: e.target.value })}
          />
        </div>

        {/* Publication details */}
        <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
          <Input
            label="Nashriyot"
            value={form.publisher}
            onChange={(e) => setForm({ ...form, publisher: e.target.value })}
          />
          <Input
            label="Nashr yili"
            type="number"
            value={form.publicationYear}
            onChange={(e) => setForm({ ...form, publicationYear: e.target.value })}
          />
          <Input
            label="Tili"
            value={form.language}
            onChange={(e) => setForm({ ...form, language: e.target.value })}
          />
          <Input
            label="Sahifalar soni"
            type="number"
            value={form.pageCount}
            onChange={(e) => setForm({ ...form, pageCount: e.target.value })}
          />
        </div>

        {/* Cover image url */}
        <div>
          <Input
            label="Muqova surati URL manzili"
            required
            icon={ImageIcon}
            value={form.coverImage}
            onChange={(e) => setForm({ ...form, coverImage: e.target.value })}
            placeholder="https://images.unsplash.com/photo-..."
          />
          {form.coverImage && (
            <div className="mt-2 flex items-center gap-3">
              <img
                src={form.coverImage}
                alt="Ko‘rinishi"
                className="w-12 h-16 object-cover rounded border border-ivory-300 dark:border-ink-700"
              />
              <span className="text-xs text-ink-500">Rasm ko‘rinishi to‘g‘ri yuklandi</span>
            </div>
          )}
        </div>

        {/* Descriptions */}
        <div>
          <label className="block text-xs font-semibold uppercase tracking-wider text-ink-700 dark:text-ink-200 mb-1.5">
            Batafsil tavsif
          </label>
          <textarea
            rows={5}
            required
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
            placeholder="Asarning mazmuni, qahramonlari va ahamiyati haqida to‘liq ma’lumot..."
            className="w-full text-xs rounded-md border border-ivory-300 dark:border-ink-700 bg-white dark:bg-ink-900 p-3 focus:outline-none focus:ring-1 focus:ring-copper-500"
          />
        </div>

        {/* Feature Checkboxes */}
        <div className="flex flex-wrap gap-6 pt-2">
          <label className="flex items-center gap-2 cursor-pointer text-xs font-medium">
            <input
              type="checkbox"
              checked={form.featured}
              onChange={(e) => setForm({ ...form, featured: e.target.checked })}
              className="rounded text-copper-600 focus:ring-copper-500 h-4 w-4"
            />
            <span>Asosiy sahifada ko‘rsatish (Tavsiya etilgan)</span>
          </label>

          <label className="flex items-center gap-2 cursor-pointer text-xs font-medium">
            <input
              type="checkbox"
              checked={form.bestseller}
              onChange={(e) => setForm({ ...form, bestseller: e.target.checked })}
              className="rounded text-copper-600 focus:ring-copper-500 h-4 w-4"
            />
            <span>Bestseller sifatida belgilash</span>
          </label>

          <label className="flex items-center gap-2 cursor-pointer text-xs font-medium">
            <input
              type="checkbox"
              checked={form.isActive}
              onChange={(e) => setForm({ ...form, isActive: e.target.checked })}
              className="rounded text-copper-600 focus:ring-copper-500 h-4 w-4"
            />
            <span>Sotuvda faol</span>
          </label>
        </div>

        <Button
          type="submit"
          variant="primary"
          size="lg"
          isLoading={isLoading}
          icon={Save}
          className="w-full"
        >
          {isEdit ? 'O‘zgarishlarni saqlash' : 'Kitobni yaratish'}
        </Button>
      </form>
    </div>
  );
};
