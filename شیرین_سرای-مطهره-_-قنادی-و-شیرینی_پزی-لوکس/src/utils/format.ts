
export function formatToman(amount: number): string {
  const safe = Number.isFinite(amount) ? Math.max(0, Math.round(amount)) : 0;
  return `${safe.toLocaleString('fa-IR')} تومان`;
}

export function toPersianDigits(value: string | number): string {
  const digits = ['۰', '۱', '۲', '۳', '۴', '۵', '۶', '۷', '۸', '۹'];
  return String(value).replace(/\d/g, (d) => digits[Number(d)] ?? d);
}

export function formatTimestamp(ts: unknown): string {
  if (!ts) return '—';

  try {
    let date: Date;

    if (
      typeof ts === 'object' &&
      ts !== null &&
      'toDate' in ts &&
      typeof (ts as { toDate: () => Date }).toDate === 'function'
    ) {
      date = (ts as { toDate: () => Date }).toDate();
    } else if (typeof ts === 'string' || typeof ts === 'number') {
      date = new Date(ts);
    } else {
      return '—';
    }

    return new Intl.DateTimeFormat('fa-IR', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    }).format(date);
  } catch {
    return '—';
  }
}

export function generateCode(prefix: string): string {
  const random = Math.floor(100000 + Math.random() * 900000);
  return `${prefix}-${random}`;
}

export function sanitizeImageUrl(
  url: string | undefined,
  fallback: string
): string {
  if (!url) return fallback;

  const trimmed = url.trim();

  if (
    trimmed.startsWith('/images/') ||
    trimmed.startsWith('/my_first_site/images/')
  ) {
    return trimmed;
  }

  if (trimmed.startsWith('https://')) return trimmed;

  return fallback;
}
