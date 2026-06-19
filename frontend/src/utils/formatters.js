export const formatCurrency = (amount, currency = 'INR') => {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency,
    minimumFractionDigits: 2,
  }).format(amount || 0);
};

export const formatDate = (date) => {
  return new Intl.DateTimeFormat('en-IN', {
    year: 'numeric',
    month: 'short',
    day: '2-digit',
  }).format(new Date(date));
};

export const formatDateInput = (date) => {
  return new Date(date).toISOString().split('T')[0];
};

export const MONTHS = [
  'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
  'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec',
];

export const getMonthName = (num) => MONTHS[num - 1] || '';

export const INCOME_CATEGORIES = ['Salary', 'Freelance', 'Business', 'Investment', 'Gift', 'Others'];
export const EXPENSE_CATEGORIES = [
  'Food', 'Travel', 'Shopping', 'Entertainment',
  'Bills', 'Education', 'Health', 'Others',
];

export const CATEGORY_COLORS = {
  Food: '#f97316',
  Travel: '#3b82f6',
  Shopping: '#a855f7',
  Entertainment: '#ec4899',
  Bills: '#ef4444',
  Education: '#06b6d4',
  Health: '#22c55e',
  Others: '#6b7280',
  Salary: '#10b981',
  Freelance: '#f59e0b',
  Business: '#8b5cf6',
  Investment: '#0ea5e9',
  Gift: '#f43f5e',
};
