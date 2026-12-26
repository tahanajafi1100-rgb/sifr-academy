/** Section address used in `?s=`. Built from the English heading so links work in both languages. */
export const slug = (en: string): string =>
  en
    .toLowerCase()
    .replace(/#/g, 'sharp')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
