const money = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  maximumFractionDigits: 2,
  minimumFractionDigits: 0,
});

export const formatMoney = (rupees: number) => money.format(rupees);

export const formatDateTime = (iso: string) =>
  new Date(iso).toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' });

export const dayOfMonth = (iso: string) => new Date(iso).getDate();

export const monthAndWeekday = (iso: string) =>
  new Date(iso).toLocaleDateString('en-IN', { month: 'short', weekday: 'short' });

export const plural = (count: number, word: string) => `${count} ${word}${count === 1 ? '' : 's'}`;

/** Converts an ISO instant to the local value a datetime-local input expects. */
export const toLocalInput = (iso: string) => {
  const date = new Date(iso);
  return new Date(date.getTime() - date.getTimezoneOffset() * 60_000).toISOString().slice(0, 16);
};
