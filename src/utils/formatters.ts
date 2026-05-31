import { format, parseISO } from 'date-fns';
import { vi } from 'date-fns/locale';

export const formatDate = (date: string | Date | null | undefined): string => {
  if (!date) return '—';
  try {
    const d = typeof date === 'string' ? parseISO(date) : date;
    return format(d, 'dd/MM/yyyy', { locale: vi });
  } catch {
    return '—';
  }
};

export const formatDateTime = (date: string | Date | null | undefined): string => {
  if (!date) return '—';
  try {
    const d = typeof date === 'string' ? parseISO(date) : date;
    return format(d, 'dd/MM/yyyy HH:mm', { locale: vi });
  } catch {
    return '—';
  }
};

export const formatCurrency = (amount: number | null | undefined, currency = 'VND'): string => {
  if (amount == null) return '—';
  return new Intl.NumberFormat('vi-VN', {
    style: 'currency',
    currency,
    maximumFractionDigits: 0,
  }).format(amount);
};

export const formatNumber = (value: number | null | undefined): string => {
  if (value == null) return '—';
  return new Intl.NumberFormat('vi-VN').format(value);
};

export const formatPercent = (value: number | null | undefined): string => {
  if (value == null) return '—';
  return `${value.toFixed(1)}%`;
};

export const formatFileSize = (bytes: number): string => {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
};

export const truncate = (str: string, length = 50): string => {
  if (!str) return '';
  return str.length > length ? `${str.slice(0, length)}…` : str;
};

export const getTodayString = (): string => {
  return format(new Date(), 'yyyy-MM-dd');
};

export const getExportFileName = (module: string, ext = 'xlsx'): string => {
  return `${module}_${format(new Date(), 'yyyy-MM-dd')}.${ext}`;
};
