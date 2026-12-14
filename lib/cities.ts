export const CITY_NAMES: Record<string, string> = {
  mumbai: 'Mumbai', delhi: 'Delhi', gurugram: 'Gurugram', noida: 'Noida',
  ghaziabad: 'Ghaziabad', bengaluru: 'Bengaluru', jaipur: 'Jaipur',
};

export function savedCity(): string {
  try {
    const c = localStorage.getItem('flatmate-city');
    if (c && CITY_NAMES[c]) return c;
  } catch {}
  return 'mumbai';
}
