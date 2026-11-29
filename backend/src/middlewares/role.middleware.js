export const authorize = (...roles) => {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({
        success: false,
        message: 'Avtorizatsiyadan o‘tilmagan',
      });
    }

    if (!roles.includes(req.user.role)) {
      return res.status(403).json({
        success: false,
        message: `Sizda ushbu amalni bajarish huquqi yo‘q (Talab: ${roles.join(', ')}; Siz: ${req.user.role})`,
      });
    }

    next();
  };
};
