/** The program the home page plays step by step, in both languages. */
import type { Block, ProgLang } from './dsl.ts';

type Trace = Extract<Block, { k: 'trace' }>;

export const HOME_TRACE: Record<ProgLang, Trace> = {
  python: {
    k: 'trace',
    id: 'home-py',
    lang: 'python',
    code: `prices = [12, 30, 8]
total = 0

for price in prices:
    total = total + price

print("Total:", total)`,
  },
  java: {
    k: 'trace',
    id: 'home-java',
    lang: 'java',
    code: `public class Main {
    public static void main(String[] args) {
        int[] prices = {12, 30, 8};
        int total = 0;

        for (int price : prices) {
            total = total + price;
        }

        System.out.println("Total: " + total);
    }
}`,
  },
};
