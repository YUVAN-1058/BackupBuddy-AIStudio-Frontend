export function formatCurrency(amount: number): string {
  const rounded = Math.round(amount);
  const formatted = new Intl.NumberFormat('en-IN', {
    maximumFractionDigits: 0,
  }).format(rounded);
  return `₹${formatted}`;
}

export function formatDistance(km: number, unit: 'km' | 'mi' = 'km'): string {
  if (unit === 'mi') {
    return `${(km * 0.621371).toFixed(1)} mi`;
  }
  return `${km.toFixed(1)} km`;
}

export function formatCategoryLabel(category: 'eco_ev' | 'comfort' | 'xl_share'): string {
  switch (category) {
    case 'eco_ev':
      return 'Eco EV';
    case 'xl_share':
      return 'XL Share';
    case 'comfort':
    default:
      return 'Comfort';
  }
}

export function generateConfirmationCode(seed = Date.now()): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let value = Math.abs(Math.floor(seed));
  let suffix = '';
  for (let i = 0; i < 4; i += 1) {
    suffix += chars[value % chars.length];
    value = Math.floor(value / 7) + i * 13 + 3;
  }
  return `BB-${suffix}`;
}
