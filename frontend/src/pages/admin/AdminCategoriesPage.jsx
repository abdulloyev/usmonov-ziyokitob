import React, { useEffect, useState } from 'react';
import { PlusCircle, Edit2, Trash2, Tag } from 'lucide-react';
import { bookService } from '../../services/bookService';
import { Button } from '../../components/common/Button';
import { Input } from '../../components/common/Input';
import { Modal } from '../../components/common/Modal';
import { useToastStore } from '../../store/useToastStore';

export const AdminCategoriesPage = () => {
  const { addToast } = useToastStore();
  const [categories, setCategories] = useState([]);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingCategory, setEditingCategory] = useState(null);
  const [form, setForm] = useState({ name: '', description: '', icon: 'BookOpen' });
  const [isSubmitting, setIsSubmitting] = useState(false);

  const fetchCategories = async () => {
    try {
      const res = await bookService.getCategories();
      if (res.success) setCategories(res.data || []);
    } catch (err) {
      addToast(err.message, 'error');
    }
  };

  useEffect(() => {
    fetchCategories();
  }, []);

  const handleOpenCreate = () => {
    setEditingCategory(null);
    setForm({ name: '', description: '', icon: 'BookOpen' });
    setModalOpen(true);
  };

  const handleOpenEdit = (cat) => {
    setEditingCategory(cat);
    setForm({ name: cat.name, description: cat.description || '', icon: cat.icon || 'BookOpen' });
    setModalOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    try {
      if (editingCategory) {
        await bookService.updateCategory(editingCategory._id, form);
        addToast('Kategoriya yangilandi', 'success');
      } else {
        await bookService.createCategory(form);
        addToast('Yangi kategoriya yaratildi', 'success');
      }
      setModalOpen(false);
      fetchCategories();
    } catch (err) {
      addToast(err.message, 'error');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async (id, name) => {
    if (!window.confirm(`"${name}" kategoriyasini o‘chirmoqchimisiz?`)) return;
    try {
      await bookService.deleteCategory(id);
      addToast('Kategoriya o‘chirildi', 'success');
      fetchCategories();
    } catch (err) {
      addToast(err.message, 'error');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 border-b border-ivory-300 dark:border-ink-800 gap-4">
        <div>
          <h1 className="font-serif font-black text-2xl text-ink-950 dark:text-ivory-50">
            Kategoriyalar boshqaruvi
          </h1>
          <p className="text-xs text-ink-500 dark:text-ink-400 mt-1">
            Katalogdagi adabiyotlar toifalari
          </p>
        </div>

        <Button onClick={handleOpenCreate} variant="primary" size="sm" icon={PlusCircle}>
          Yangi kategoriya
        </Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {categories.map((cat) => (
          <div
            key={cat._id}
            className="p-5 rounded-lg border border-ivory-300 dark:border-ink-800 bg-white dark:bg-ink-900 shadow-sm flex flex-col justify-between"
          >
            <div>
              <div className="flex items-center justify-between">
                <span className="font-serif font-bold text-base text-ink-900 dark:text-ivory-100">
                  {cat.name}
                </span>
                <span className="text-xs bg-ivory-200 dark:bg-ink-800 px-2 py-0.5 rounded font-bold">
                  {cat.bookCount || 0} ta kitob
                </span>
              </div>
              <p className="text-xs text-ink-500 dark:text-ink-400 mt-2 line-clamp-2">
                {cat.description || 'Tavsif mavjud emas'}
              </p>
            </div>

            <div className="pt-4 mt-4 border-t border-ivory-200 dark:border-ink-800 flex justify-end gap-2">
              <Button onClick={() => handleOpenEdit(cat)} variant="outline" size="sm" icon={Edit2}>
                Tahrirlash
              </Button>
              <Button
                onClick={() => handleDelete(cat._id, cat.name)}
                variant="danger"
                size="sm"
                icon={Trash2}
              >
                O‘chirish
              </Button>
            </div>
          </div>
        ))}
      </div>

      {/* Category Modal */}
      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editingCategory ? 'Kategoriyani tahrirlash' : 'Yangi kategoriya qo‘shish'}
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <Input
            label="Kategoriya nomi"
            required
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            placeholder="O‘zbek adabiyoti"
          />
          <div>
            <label className="block text-xs font-semibold uppercase text-ink-700 dark:text-ink-200 mb-1.5">
              Qisqacha tavsifi
            </label>
            <textarea
              rows={3}
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              placeholder="Ushbu toifaga kiruvchi kitoblar haqida..."
              className="w-full text-xs rounded-md border border-ivory-300 dark:border-ink-700 bg-white dark:bg-ink-900 p-2.5 outline-none focus:ring-1 focus:ring-copper-500"
            />
          </div>
          <Button type="submit" variant="primary" size="md" isLoading={isSubmitting} className="w-full">
            Saqlash
          </Button>
        </form>
      </Modal>
    </div>
  );
};
