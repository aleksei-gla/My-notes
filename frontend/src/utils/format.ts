import { format as dateFnsFormat, formatDistanceToNow } from 'date-fns';

export const formatDate = (date: string | Date, format: string = 'dd MMM yyyy'): string => {
  return dateFnsFormat(new Date(date), format);
};

export const formatCurrency = (amount: number, currency: string = 'AUD'): string => {
  return new Intl.NumberFormat('en-AU', {
    style: 'currency',
    currency,
  }).format(amount);
};

export const formatRelativeTime = (date: string | Date): string => {
  return formatDistanceToNow(new Date(date), { addSuffix: true });
};

export const formatAccountType = (type: string): string => {
  return type
    .split('_')
    .map((word) => word.charAt(0) + word.slice(1).toLowerCase())
    .join(' ');
};
