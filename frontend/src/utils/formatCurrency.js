const CURRENCY_LOCALES = {
  INR: 'en-IN',
  USD: 'en-US',
  EUR: 'de-DE',
  GBP: 'en-GB',
};

export const formatCurrency = (amount, currency = 'INR') => {
  const num = Number(amount) || 0;
  const locale = CURRENCY_LOCALES[currency] || 'en-IN';
  return new Intl.NumberFormat(locale, {
    style: 'currency',
    currency,
    maximumFractionDigits: 2,
  }).format(num);
};

export const formatCompactCurrency = (amount, currency = 'INR') => {
  const num = Number(amount) || 0;
  const locale = CURRENCY_LOCALES[currency] || 'en-IN';
  return new Intl.NumberFormat(locale, {
    style: 'currency',
    currency,
    notation: Math.abs(num) >= 100000 ? 'compact' : 'standard',
    maximumFractionDigits: 1,
  }).format(num);
};
