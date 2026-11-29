import { Cart } from '../models/Cart.js';
import { Book } from '../models/Book.js';

export const getCart = async (req, res, next) => {
  try {
    let cart = await Cart.findOne({ user: req.user._id }).populate({
      path: 'items.book',
      select: 'title author slug coverImage price discountPrice stock isActive',
    });

    if (!cart) {
      cart = await Cart.create({ user: req.user._id, items: [] });
    }

    // Filter out inactive books or books that no longer exist
    cart.items = cart.items.filter((item) => item.book && item.book.isActive);

    // Calculate totals on backend with actual pricing
    let subtotal = 0;
    const formattedItems = cart.items.map((item) => {
      const book = item.book;
      const effectivePrice = book.discountPrice && book.discountPrice > 0 ? book.discountPrice : book.price;
      const lineTotal = effectivePrice * item.quantity;
      subtotal += lineTotal;

      return {
        bookId: book._id,
        title: book.title,
        author: book.author,
        slug: book.slug,
        coverImage: book.coverImage,
        price: book.price,
        discountPrice: book.discountPrice,
        effectivePrice,
        stock: book.stock,
        quantity: item.quantity,
        subtotal: lineTotal,
      };
    });

    res.status(200).json({
      success: true,
      data: {
        items: formattedItems,
        totalItems: formattedItems.reduce((acc, curr) => acc + curr.quantity, 0),
        subtotal,
      },
    });
  } catch (error) {
    next(error);
  }
};

export const addToCart = async (req, res, next) => {
  try {
    const { bookId, quantity = 1 } = req.body;

    const book = await Book.findById(bookId);
    if (!book || !book.isActive) {
      return res.status(404).json({ success: false, message: 'Kitob topilmadi yoki sotuvda mavjud emas' });
    }

    if (book.stock < quantity) {
      return res.status(400).json({
        success: false,
        message: `Omborda yetarli kitob mavjud emas (Mavjud: ${book.stock} ta)`,
      });
    }

    let cart = await Cart.findOne({ user: req.user._id });
    if (!cart) {
      cart = new Cart({ user: req.user._id, items: [] });
    }

    const existingIndex = cart.items.findIndex(
      (item) => item.book.toString() === bookId.toString()
    );

    const effectivePrice = book.discountPrice && book.discountPrice > 0 ? book.discountPrice : book.price;

    if (existingIndex > -1) {
      const newQty = cart.items[existingIndex].quantity + quantity;
      if (book.stock < newQty) {
        return res.status(400).json({
          success: false,
          message: `Omborda boridan ko‘proq qo‘sha olmaysiz (Mavjud: ${book.stock} ta)`,
        });
      }
      cart.items[existingIndex].quantity = newQty;
      cart.items[existingIndex].priceAtAddition = effectivePrice;
    } else {
      cart.items.push({
        book: book._id,
        quantity,
        priceAtAddition: effectivePrice,
      });
    }

    await cart.save();

    res.status(200).json({
      success: true,
      message: 'Kitob savatga qo‘shildi',
      cart,
    });
  } catch (error) {
    next(error);
  }
};

export const updateCartItem = async (req, res, next) => {
  try {
    const { bookId } = req.params;
    const { quantity } = req.body;

    if (quantity < 1) {
      return res.status(400).json({ success: false, message: 'Soni kamida 1 bo‘lishi kerak' });
    }

    const book = await Book.findById(bookId);
    if (!book) {
      return res.status(404).json({ success: false, message: 'Kitob topilmadi' });
    }

    if (book.stock < quantity) {
      return res.status(400).json({
        success: false,
        message: `Omborda yetarli kitob yo‘q (Mavjud: ${book.stock} ta)`,
      });
    }

    const cart = await Cart.findOne({ user: req.user._id });
    if (!cart) {
      return res.status(404).json({ success: false, message: 'Savat topilmadi' });
    }

    const item = cart.items.find((i) => i.book.toString() === bookId);
    if (!item) {
      return res.status(404).json({ success: false, message: 'Mahsulot savatda yo‘q' });
    }

    item.quantity = quantity;
    await cart.save();

    res.status(200).json({
      success: true,
      message: 'Savat yangilandi',
    });
  } catch (error) {
    next(error);
  }
};

export const removeFromCart = async (req, res, next) => {
  try {
    const { bookId } = req.params;
    const cart = await Cart.findOne({ user: req.user._id });

    if (cart) {
      cart.items = cart.items.filter((item) => item.book.toString() !== bookId);
      await cart.save();
    }

    res.status(200).json({
      success: true,
      message: 'Kitob savatdan olib tashlandi',
    });
  } catch (error) {
    next(error);
  }
};

export const clearCart = async (req, res, next) => {
  try {
    await Cart.findOneAndUpdate({ user: req.user._id }, { items: [] });
    res.status(200).json({ success: true, message: 'Savat tozalandi' });
  } catch (error) {
    next(error);
  }
};
