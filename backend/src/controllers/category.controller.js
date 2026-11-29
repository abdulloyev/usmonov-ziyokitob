import { Category } from '../models/Category.js';
import { Book } from '../models/Book.js';

const slugify = (text) => {
  return text
    .toString()
    .toLowerCase()
    .trim()
    .replace(/\s+/g, '-')
    .replace(/[^\w\-]+/g, '')
    .replace(/\-\-+/g, '-');
};

export const getCategories = async (req, res, next) => {
  try {
    const categories = await Category.find({ isActive: true }).sort({ order: 1, name: 1 }).lean();

    // Attach book count for each category
    const categoriesWithCount = await Promise.all(
      categories.map(async (cat) => {
        const bookCount = await Book.countDocuments({ category: cat._id, isActive: true });
        return { ...cat, bookCount };
      })
    );

    res.status(200).json({
      success: true,
      data: categoriesWithCount,
    });
  } catch (error) {
    next(error);
  }
};

export const getCategoryBySlug = async (req, res, next) => {
  try {
    const category = await Category.findOne({ slug: req.params.slug }).lean();
    if (!category) {
      return res.status(404).json({ success: false, message: 'Kategoriya topilmadi' });
    }

    const bookCount = await Book.countDocuments({ category: category._id, isActive: true });

    res.status(200).json({
      success: true,
      data: { ...category, bookCount },
    });
  } catch (error) {
    next(error);
  }
};

// Admin: Create category
export const createCategory = async (req, res, next) => {
  try {
    const { name, description, icon, image, order } = req.body;
    const slug = slugify(name);

    const existing = await Category.findOne({ $or: [{ name }, { slug }] });
    if (existing) {
      return res.status(400).json({
        success: false,
        message: 'Bunday nomli kategoriya allaqachon mavjud',
      });
    }

    const category = await Category.create({
      name,
      slug,
      description: description || '',
      icon: icon || 'BookOpen',
      image: image || '',
      order: order || 0,
    });

    res.status(201).json({
      success: true,
      message: 'Kategoriya muvaffaqiyatli yaratildi',
      data: category,
    });
  } catch (error) {
    next(error);
  }
};

// Admin: Update category
export const updateCategory = async (req, res, next) => {
  try {
    const category = await Category.findById(req.params.id);
    if (!category) {
      return res.status(404).json({ success: false, message: 'Kategoriya topilmadi' });
    }

    if (req.body.name && req.body.name !== category.name) {
      category.slug = slugify(req.body.name);
    }

    Object.assign(category, req.body);
    await category.save();

    res.status(200).json({
      success: true,
      message: 'Kategoriya yangilandi',
      data: category,
    });
  } catch (error) {
    next(error);
  }
};

// Admin: Delete category
export const deleteCategory = async (req, res, next) => {
  try {
    const bookCount = await Book.countDocuments({ category: req.params.id });
    if (bookCount > 0) {
      return res.status(400).json({
        success: false,
        message: `Ushbu kategoriyada ${bookCount} ta kitob mavjud. O‘chirishdan oldin ularning kategoriyasini o‘zgartiring.`,
      });
    }

    await Category.findByIdAndDelete(req.params.id);

    res.status(200).json({
      success: true,
      message: 'Kategoriya o‘chirildi',
    });
  } catch (error) {
    next(error);
  }
};
