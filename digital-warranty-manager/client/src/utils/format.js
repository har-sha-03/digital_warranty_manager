// Dates are stored as UTC midnight, so they are displayed in UTC to avoid off-by-one days.
export const formatDate = (value) =>
  value
    ? new Date(value).toLocaleDateString('en-GB', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
        timeZone: 'UTC',
      })
    : '-';

export const formatCurrency = (value) =>
  new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 2,
  }).format(value || 0);

export const formatRemaining = (days, status) => {
  if (days == null) return '-';
  if (status === 'expired') return `Expired ${Math.abs(days)} day${Math.abs(days) === 1 ? '' : 's'} ago`;
  if (days === 0) return 'Expires today';
  return `${days} day${days === 1 ? '' : 's'} left`;
};

export const isImageUrl = (url = '') => /\.(jpe?g|png|webp)(\?.*)?$/i.test(url);

// Live preview only. The server calculates the real expiry date.
export const previewExpiry = (dateStr, months) => {
  const m = Number(months);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(dateStr) || !Number.isInteger(m) || m < 1) return null;
  const [y, mo, d] = dateStr.split('-').map(Number);
  const target = new Date(Date.UTC(y, mo - 1 + m, 1));
  const last = new Date(Date.UTC(target.getUTCFullYear(), target.getUTCMonth() + 1, 0)).getUTCDate();
  target.setUTCDate(Math.min(d, last));
  return target;
};

export const todayInputValue = () => {
  const n = new Date();
  const pad = (x) => String(x).padStart(2, '0');
  return `${n.getFullYear()}-${pad(n.getMonth() + 1)}-${pad(n.getDate())}`;
};
