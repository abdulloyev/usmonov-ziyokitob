export const formatUZS = (amount) => {
  if (amount === undefined || amount === null) return '0 so‘m';
  return `${Number(amount).toLocaleString('uz-UZ')} so‘m`;
};

export const formatDate = (dateString, includeTime = true) => {
  if (!dateString) return '';
  const date = new Date(dateString);
  const options = {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    ...(includeTime ? { hour: '2-digit', minute: '2-digit' } : {}),
  };
  return date.toLocaleDateString('uz-UZ', options);
};

export const formatReceiptDate = (dateString) => {
  const d = dateString ? new Date(dateString) : new Date();
  const pad = (n) => String(n).padStart(2, '0');
  return `${d.getFullYear()}.${pad(d.getMonth() + 1)}.${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}`;
};
