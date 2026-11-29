/**
 * Generates human-friendly sequential-style unique document numbers
 * e.g., ORD-20261128-4829, POS-20261128-9182, RCP-20261128-3721
 */
export const generateOrderNumber = () => {
  const dateStr = new Date().toISOString().slice(0, 10).replace(/-/g, '');
  const randomStr = Math.floor(1000 + Math.random() * 9000);
  return `ORD-${dateStr}-${randomStr}`;
};

export const generateSaleNumber = () => {
  const dateStr = new Date().toISOString().slice(0, 10).replace(/-/g, '');
  const randomStr = Math.floor(1000 + Math.random() * 9000);
  return `POS-${dateStr}-${randomStr}`;
};

export const generateReceiptNumber = (type = 'POS') => {
  const prefix = type === 'order' ? 'RCP-ORD' : 'RCP-POS';
  const dateStr = new Date().toISOString().slice(0, 10).replace(/-/g, '');
  const randomStr = Math.floor(10000 + Math.random() * 90000);
  return `${prefix}-${dateStr}-${randomStr}`;
};

export const generateSessionNumber = () => {
  const dateStr = new Date().toISOString().slice(0, 10).replace(/-/g, '');
  const randomStr = Math.floor(100 + Math.random() * 900);
  return `SES-${dateStr}-${randomStr}`;
};
