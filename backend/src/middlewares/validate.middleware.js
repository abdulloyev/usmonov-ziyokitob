export const validate = (schema, source = 'body') => {
  return (req, res, next) => {
    try {
      const parsed = schema.parse(req[source]);
      req[source] = parsed;
      next();
    } catch (err) {
      if (err.errors) {
        const errorMessages = err.errors.map((e) => ({
          field: e.path.join('.'),
          message: e.message,
        }));
        return res.status(400).json({
          success: false,
          message: 'Kiritilgan ma’lumotlarda xatolik bor',
          errors: errorMessages,
        });
      }
      return res.status(400).json({
        success: false,
        message: 'Validatsiya xatosi',
        error: err.message,
      });
    }
  };
};
