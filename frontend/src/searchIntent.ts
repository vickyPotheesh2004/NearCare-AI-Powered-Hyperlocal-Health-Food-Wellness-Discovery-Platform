import type { Category } from './types';

const aliases: Array<[string, Category]> = [
  ['diagnostic centre', 'diagnostic_center'], ['diagnostic center', 'diagnostic_center'],
  ['vegetarian restaurant', 'vegetarian_restaurant'], ['fresh produce', 'fresh_produce'],
  ['nutrition store', 'nutrition_store'], ['organic stores', 'organic_store'], ['organic store', 'organic_store'],
  ['organic shops', 'organic_store'], ['healthy food', 'healthy_food'], ['wellness', 'wellness'],
  ['pharmacies', 'pharmacy'], ['pharmacy', 'pharmacy'], ['chemist', 'pharmacy'], ['medical store', 'pharmacy'],
  ['clinics', 'clinic'], ['clinic', 'clinic'], ['hospitals', 'hospital'], ['hospital', 'hospital'],
];
const radiusPattern = /\b(?:within|under|in|around)?\s*(\d+(?:\.\d+)?)\s*(km|kilometers?|kilometres?|m|meters?|metres?)\b/i;

export function resolveSearchIntent(query: string, selectedCategory: Category | null, selectedRadius: number | null) {
  const matches = aliases.filter(([alias]) => new RegExp(`\\b${alias.replace(/\s+/g, '\\s+')}\\b`, 'i').test(query));
  const uniqueCategories = [...new Set(matches.map(([, category]) => category))];
  if (uniqueCategories.length > 1) return { category: selectedCategory, radius_m: selectedRadius, error: 'Your search names multiple categories. Please choose one.' };
  let radius = selectedRadius;
  const radiusMatch = radiusPattern.exec(query);
  if (radiusMatch) {
    const value = Number(radiusMatch[1]);
    radius = Math.round(value * (radiusMatch[2].toLocaleLowerCase().startsWith('k') ? 1000 : 1));
    if (radius < 1000 || radius > 10000) return { category: uniqueCategories[0] ?? selectedCategory, radius_m: null, error: 'Choose a radius from 1 km to 10 km.' };
  }
  return { category: uniqueCategories[0] ?? selectedCategory, radius_m: radius, error: null };
}

const categoryTerms: Record<Category, string> = {
  pharmacy: 'pharmacies', clinic: 'clinics', hospital: 'hospitals', healthy_food: 'healthy food',
  organic_store: 'organic stores', wellness: 'wellness', diagnostic_center: 'diagnostic centers',
  fresh_produce: 'fresh produce', nutrition_store: 'nutrition stores', vegetarian_restaurant: 'vegetarian restaurants',
};

export function queryForCategory(category: Category, radius: number | null): string {
  return `${categoryTerms[category]}${radius ? ` within ${radius / 1000} km` : ''}`;
}
