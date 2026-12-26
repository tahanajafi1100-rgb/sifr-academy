/** How deep may a Java program recurse in the tracer before the browser's own stack is used up?
 *  node scripts/java-depth.ts
 *  For comparison: a real JVM with default settings manages roughly ten thousand calls of small methods. */
import { runJava } from '../src/engine/java/index.ts';

const programs: Record<string, (n: number) => string> = {
  'return n + sum(n - 1)': (n) => `public class Main {
    static int sum(int n) {
        if (n == 0) {
            return 0;
        }
        return n + sum(n - 1);
    }
    public static void main(String[] args) {
        System.out.println(sum(${n}));
    }
}`,
  'inside a loop and an if': (n) => `public class Main {
    static int walk(int n) {
        int best = 0;
        for (int i = 0; i < 1; i++) {
            if (n > 0) {
                best = Math.max(best, 1 + walk(n - 1));
            }
        }
        return best;
    }
    public static void main(String[] args) {
        System.out.println(walk(${n}));
    }
}`,
  'through objects': (n) => `public class Main {
    static class Node {
        Node next;
        int size() {
            return next == null ? 1 : 1 + next.size();
        }
    }
    public static void main(String[] args) {
        Node head = null;
        for (int i = 0; i < ${n}; i++) {
            Node k = new Node();
            k.next = head;
            head = k;
        }
        System.out.println(head.size());
    }
}`,
};

for (const [name, make] of Object.entries(programs)) {
  let lo = 1;
  let hi = 12000;
  while (lo < hi) {
    const mid = (lo + hi + 1) >> 1;
    if (runJava(make(mid)).problem) hi = mid - 1;
    else lo = mid;
  }
  console.log(`${name}: ${lo} calls deep`);
}
