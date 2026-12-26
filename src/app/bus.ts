/** Lets any button open the search palette without threading props through the tree. */
const EVENT = 'sifr:search';
export const openSearch = () => window.dispatchEvent(new Event(EVENT));
export const onOpenSearch = (f: () => void) => {
  window.addEventListener(EVENT, f);
  return () => window.removeEventListener(EVENT, f);
};
