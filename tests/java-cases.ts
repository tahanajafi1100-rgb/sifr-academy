/** Programs used to hold the Java tracer to the behaviour of a real JDK. See scripts/record-java-cases.ts. */
export interface Case {
  name: string;
  code: string;
  stdin?: string[];
}
const main = (body: string, extra = '', imports = '') => `${imports}public class Main {\n    public static void main(String[] args) {\n${body.trim().split('\n').map((l) => `        ${l}`).join('\n')}\n    }\n${extra}}\n`;

export const RUN: Case[] = [
  { name: 'arrow switch over an enum, names in full', code: `enum Light { RED, YELLOW, GREEN }
public class Main {
    static String advice(Light l) {
        return switch (l) {
            case RED, YELLOW -> "wait";
            case GREEN -> "go";
        };
    }
    static void say(Light l) {
        switch (l) {
            case RED -> System.out.println("red");
            default -> { System.out.println("other"); }
        }
    }
    public static void main(String[] args) {
        for (Light l : Light.values()) { System.out.print(advice(l) + " "); say(l); }
        java.util.List<Integer> n = new java.util.ArrayList<>(java.util.List.of(3, 1, 2));
        java.util.Collections.sort(n);
        System.out.println(n);
    }
}
` },
  { name: 'a fixed locale', stdin: ['3.5'], code: `import java.util.Locale;
import java.util.Scanner;
public class Main {
    public static void main(String[] args) {
        Locale.setDefault(Locale.US);
        Scanner in = new Scanner(System.in).useLocale(Locale.US);
        System.out.printf("%d %.2f %,d%n", 25, 3.5, 1234567);
        System.out.println(String.format(Locale.US, "%.1f", 2.25) + " " + String.format(Locale.ROOT, "%,.1f", 12345.678));
        System.out.printf(Locale.US, "%.3f%n", 1.0 / 3);
        System.out.println("ABC".toLowerCase(Locale.ROOT) + in.nextDouble());
    }
}
` },
  { name: 'digits of another script', code: `public class Main {
    public static void main(String[] args) {
        String s = "\\u0663\\u0664";
        System.out.println(Integer.parseInt(s) + Integer.valueOf(s) + Long.parseLong(s));
        System.out.println(Character.getNumericValue(s.charAt(0)) + " " + Character.isDigit(s.charAt(1)) + " " + s.matches("\\\\d+"));
        try { System.out.println(Double.parseDouble(s)); } catch (NumberFormatException e) { System.out.println("not a double"); }
        java.util.Random r = new java.util.Random(42);
        System.out.println(r.nextInt(1, 101) + " " + r.nextInt(100) + " " + r.nextInt(3, 9) + " " + r.nextDouble());
    }
}
` },
  { name: 'override in every legal place', code: `interface Named<T> { T name(); boolean same(T other); }
abstract class Base { abstract int size(); }
enum Level { LOW { @Override String text() { return "low"; } }, HIGH; String text() { return "level"; } }
record Point(int x, int y) { @Override public int x() { return x * 10; } @Override public String toString() { return "P" + x() + y; } }
class Item extends Base implements Named<String>, Comparable<Item> {
    @Override int size() { return 3; }
    @Override public String name() { return "item"; }
    @Override public boolean same(String other) { return other.equals(name()); }
    @Override public int compareTo(Item o) { return 0; }
    @Override public boolean equals(Object o) { return o instanceof Item; }
    @Override public int hashCode() { return 7; }
}
class Oops extends RuntimeException { @Override public String getMessage() { return "oops"; } }
public class Main {
    public static void main(String[] args) {
        Item i = new Item();
        System.out.println(i.size() + i.name() + i.same("item") + i.compareTo(i) + i.equals(new Item()) + i.hashCode());
        System.out.println(Level.LOW.text() + Level.HIGH.text() + new Point(1, 2));
        Runnable r = new Runnable() { @Override public void run() { System.out.println("run"); } };
        r.run();
        try { throw new Oops(); } catch (Oops e) { System.out.println(e.getMessage()); }
    }
}
` },
  { name: 'endless recursion', code: `public class Main {
    static int calls = 0;
    static int down(int n) {
        calls++;
        return down(n + 1) + 1;
    }
    public static void main(String[] args) {
        try {
            down(1);
        } catch (StackOverflowError e) {
            System.out.println("caught " + (calls > 100) + " " + e.getMessage());
        }
        System.out.println(down(1));
    }
}
` },
  { name: 'numbers', code: main(`
int a = 7, b = 2;
System.out.println(a / b + " " + a % b + " " + a / (double) b);
System.out.println(-7 / 2 + " " + -7 % 2 + " " + 7.0 / 0 + " " + 0.0 / 0);
System.out.println(Integer.MAX_VALUE + 1);
System.out.println(Long.MAX_VALUE + 1);
long big = 3_000_000_000L * 4;
System.out.println(big);
System.out.println(0.1 + 0.2);
System.out.println(1.0f / 3);
System.out.println(1e10 + " " + 1.5e-5 + " " + 100.0 + " " + 12345678.9 + " " + 0.001);
System.out.println((int) 3.99 + " " + (int) -3.99 + " " + (char) 66 + " " + (int) 'A' + " " + (byte) 200);
System.out.println('a' + 1);
System.out.println((char) ('a' + 1));
System.out.println("" + 'a' + 1);
System.out.println(1 + 2 + "3" + 4 + 5);
int i = 5;
i += 3.7;
System.out.println(i);
System.out.println(i++ + ++i);
System.out.println(5 & 3 | 8 ^ 2);
System.out.println(1 << 10 | 7 >> 1);
System.out.println(-8 >>> 28);
System.out.println(true ? 1 : 2.0);
float f = 16777217;
System.out.println(f);
System.out.println(3.0f * 1.1f);
System.out.println((long) 1e19 + " " + (int) Double.NaN);
short s = (short) 70000;
System.out.println(s);
System.out.println(10 == 10.0);
System.out.println(Math.round(2.5) + " " + Math.round(-2.5) + " " + Math.round(2.4f));
System.out.println(Math.sqrt(2) + " " + Math.pow(2, 10) + " " + Math.abs(-5) + " " + Math.max(3, 4.5));
System.out.println(Math.floorMod(-7, 3) + " " + Math.ceil(4.1) + " " + Math.floor(-4.1));`) },
  { name: 'strings', code: main(`
String s = "Hello, World";
System.out.println(s.length() + " " + s.charAt(4) + " " + s.indexOf("o") + " " + s.lastIndexOf('o') + " " + s.indexOf("zz"));
System.out.println(s.substring(7) + "|" + s.substring(0, 5) + "|" + s.toUpperCase() + "|" + s.replace('l', 'L'));
System.out.println(s.contains("World") + " " + s.startsWith("Hell") + " " + s.endsWith("x") + " " + s.isEmpty());
String a = "java", b = "java", c = new String("java"), d = "ja" + "va";
String e = "ja";
e += "va";
System.out.println((a == b) + " " + (a == c) + " " + a.equals(c) + " " + (a == d) + " " + (a == e) + " " + (a == e.intern()));
System.out.println("b".compareTo("a") + " " + "apple".compareTo("banana") + " " + "abc".compareTo("abcd"));
System.out.println("a,b,,c,,".split(",").length + " " + "a1b2c3".replaceAll("[0-9]", "#"));
for (String w : "  one two   three ".trim().split("\\\\s+")) System.out.print("[" + w + "]");
System.out.println();
System.out.println(String.join("-", "x", "y", "z") + " " + "ab".repeat(3) + " " + " pad ".strip() + "|");
StringBuilder sb = new StringBuilder("abc");
sb.append(1).append('d').append(2.5).append(true).insert(0, "<").reverse();
System.out.println(sb + " " + sb.length());
sb.setLength(3);
sb.setCharAt(0, 'Z');
sb.deleteCharAt(1);
System.out.println(sb);
char[] cs = "hello".toCharArray();
cs[0] = 'J';
System.out.println(new String(cs) + " " + String.valueOf(cs) + " " + cs.length);
System.out.println("tab\\tquote\\"slash\\\\ unicode\\u0041");
System.out.println("Hello".hashCode() + " " + "".isBlank() + " " + "Abc".equalsIgnoreCase("aBC"));
String t = """
    Dear reader,
      indented "quote"
    bye
    """;
System.out.print(t);
System.out.println(Character.isDigit('7') + " " + Character.toUpperCase('q') + " " + Character.getNumericValue('9') + " " + Character.isLetter('_'));
String n = null;
System.out.println("null? " + n);`) },
  { name: 'format', code: main(`
System.out.printf("%d %5d|%-5d|%05d%n", 42, 42, 42, 42);
System.out.printf("%.2f %8.3f %f %.0f%n", 3.14159, 2.71828, 1.5, 2.5);
System.out.printf("%s %10s|%-10s|%c %b%n", "hi", "right", "left", 'x', true);
System.out.printf("%,d %,.2f %+d %x %o%%%n", 1234567, 9876543.21, 5, 255, 8);
System.out.println(String.format("%.2f", 0.125) + " " + String.format("%.2f", 1.005) + " " + String.format("%.1f", 0.25) + " " + String.format("%.2f", 2.675));
System.out.println("Name: %s, age %d".formatted("Taha", 20));
System.out.printf("%6.2f|%-8.1f|%08.2f%n", 3.14159, 2.5, -3.7);
System.out.println(String.format("%e", 12345.678));`) },
  { name: 'control', code: main(`
for (int i = 0; i < 5; i++) { if (i == 1) continue; if (i == 4) break; System.out.print(i + " "); }
System.out.println();
int n = 3;
while (n > 0) System.out.print(n-- + ",");
do { n++; } while (n < 3);
System.out.println(n);
outer:
for (int i = 0; i < 3; i++) for (int j = 0; j < 3; j++) { if (j == 2) continue outer; if (i == 2) break outer; System.out.print(i + "" + j + " "); }
System.out.println();
for (int day = 1; day <= 4; day++) switch (day) { case 1: System.out.print("one "); case 2: System.out.print("two "); break; case 3: System.out.print("three "); break; default: System.out.print("many "); }
System.out.println();
String cmd = "stop";
switch (cmd) { case "go" -> System.out.println("going"); case "stop", "halt" -> { System.out.println("stopping"); System.out.println("now"); } default -> System.out.println("?"); }
int m = 2;
int days = switch (m) { case 4, 6, 9, 11 -> 30; case 2 -> { int y = 2024; yield y % 4 == 0 ? 29 : 28; } default -> 31; };
System.out.println(days);
int x = 5, y = 0;
for (int i = 0, j = 10; i < j; i += 3, j--) y += i * j;
System.out.println(y);
System.out.println(x > 3 && y / 2 > 1 || x == 0 ? "yes" : "no");
if (y != 0 && x / y >= 0) System.out.println("safe");
int g = 85;
if (g >= 90) System.out.println("A"); else if (g >= 80) System.out.println("B"); else System.out.println("C");`) },
  { name: 'arrays', code: main(`
int[] a = {5, 3, 9, 1};
int[] b = a;
b[0] = 100;
System.out.println(a[0] + " " + a.length);
Arrays.sort(a);
System.out.println(Arrays.toString(a));
double[] d = new double[3];
String[] s = new String[2];
boolean[] f = new boolean[1];
char[] c = new char[1];
System.out.println(d[0] + " " + s[1] + " " + f[0] + " " + (int) c[0]);
int[][] g = {{1, 2, 3}, {4, 5, 6}};
int sum = 0;
for (int[] row : g) for (int v : row) sum += v;
System.out.println(sum + " " + g[1][2] + " " + g.length + " " + g[0].length + " " + Arrays.deepToString(g));
int[][] jag = new int[3][];
jag[0] = new int[]{7};
System.out.println(jag[0][0] + " " + (jag[1] == null));
int[][] z = new int[2][3];
z[1][2] = 8;
System.out.println(Arrays.deepToString(z));
int[] copy = Arrays.copyOf(a, 6);
System.out.println(Arrays.toString(copy) + Arrays.equals(a, copy));
int[] idx = {0, 0};
int k = 0;
idx[k++] = k;
System.out.println(idx[0] + " " + k);
Arrays.fill(copy, 7);
System.out.println(copy[5] + " " + Arrays.stream(a).sum());
int[] same = {1, 2}, same2 = {1, 2};
System.out.println((same == same2) + " " + same.equals(same2) + " " + Arrays.equals(same, same2));`, '', 'import java.util.Arrays;\n\n') },
  { name: 'methods', code: `public class Main {
    static int count = 0;
    static int add(int a, int b) { return a + b; }
    static double add(double a, double b) { return a + b; }
    static String add(String a, String b) { return a + "&" + b; }
    static int sum(int... xs) { int t = 0; for (int x : xs) t += x; return t; }
    static void change(int x, int[] arr) { x = 99; arr[0] = 99; }
    static long fact(int n) { return n <= 1 ? 1 : n * fact(n - 1); }
    static int fib(int n) { if (n < 2) return n; return fib(n - 1) + fib(n - 2); }
    static boolean isPrime(int n) { if (n < 2) return false; for (int i = 2; i * i <= n; i++) if (n % i == 0) return false; return true; }
    static void show(Object o) { System.out.println("object " + o); }
    static void show(int n) { System.out.println("int " + n); }
    static void show(long n) { System.out.println("long " + n); }
    static void show(Integer n) { System.out.println("Integer " + n); }
    static int next() { return ++count; }
    public static void main(String[] args) {
        System.out.println(add(1, 2) + " " + add(1, 2.5) + " " + add("x", "y"));
        System.out.println(sum() + " " + sum(1) + " " + sum(1, 2, 3) + " " + sum(new int[]{4, 5}));
        int x = 1;
        int[] arr = {1};
        change(x, arr);
        System.out.println(x + " " + arr[0]);
        System.out.println(fact(20) + " " + fib(15));
        for (int i = 0; i < 30; i++) if (isPrime(i)) System.out.print(i + " ");
        System.out.println();
        show(5);
        show(5L);
        show('c');
        show("s");
        show(Integer.valueOf(7));
        show(2.5);
        System.out.println(next() + next() * next());
    }
}
` },
  { name: 'oop', code: `import java.util.ArrayList;
import java.util.List;

abstract class Shape {
    private static int made = 0;
    protected final String name;
    Shape(String name) { this.name = name; made++; System.out.println("Shape(" + name + ")"); }
    abstract double area();
    String describe() { return name + " with area " + String.format("%.2f", area()); }
    static int getMade() { return made; }
    @Override public String toString() { return describe(); }
}
class Circle extends Shape {
    private final double r;
    Circle(double r) { super("circle"); this.r = r; System.out.println("Circle(" + r + ")"); }
    @Override double area() { return Math.PI * r * r; }
}
class Rect extends Shape {
    private double w = 1, h = 1;
    Rect(double w, double h) { super("rect"); this.w = w; this.h = h; }
    Rect(double side) { this(side, side); System.out.println("square"); }
    @Override double area() { return w * h; }
    @Override String describe() { return "[" + super.describe() + "]"; }
}
interface Speaker { String speak(); default String twice() { return speak() + speak(); } static Speaker of(String s) { return () -> s; } }
class Dog implements Speaker { public String speak() { return "Woof"; } }
class Point {
    int x, y;
    Point(int x, int y) { this.x = x; this.y = y; }
    @Override public boolean equals(Object o) { if (!(o instanceof Point)) return false; Point p = (Point) o; return x == p.x && y == p.y; }
    @Override public int hashCode() { return 31 * x + y; }
}
class Counter { private int n; Counter inc() { n++; return this; } int get() { return n; } }
public class Main {
    public static void main(String[] args) {
        List<Shape> shapes = new ArrayList<>();
        shapes.add(new Circle(1.5));
        shapes.add(new Rect(2, 3));
        shapes.add(new Rect(4));
        for (Shape s : shapes) System.out.println(s);
        System.out.println(Shape.getMade());
        Speaker d = new Dog();
        System.out.println(d.twice() + " " + Speaker.of("hi").twice());
        System.out.println(new Point(1, 2).equals(new Point(1, 2)) + " " + (new Point(1, 2) == new Point(1, 2)));
        System.out.println(new Counter().inc().inc().get());
        Shape c = shapes.get(0);
        if (c instanceof Circle k) System.out.println("circle! " + (k == c));
        System.out.println(c instanceof Shape);
        Speaker anon = new Speaker() { int times = 0; public String speak() { times++; return "anon" + times; } };
        System.out.println(anon.twice());
        System.out.println(c.getClass().getSimpleName());
    }
}
` },
  { name: 'enums-records', code: `import java.util.*;

enum Level { LOW(1), MID(5), HIGH(10); private final int w; Level(int w) { this.w = w; } int weight() { return w; } Level next() { return values()[(ordinal() + 1) % values().length]; } }
enum Op { ADD { int apply(int a, int b) { return a + b; } }, MUL { int apply(int a, int b) { return a * b; } }; abstract int apply(int a, int b); }
record Point(int x, int y) { Point { if (x < 0) throw new IllegalArgumentException("negative"); } double dist() { return Math.sqrt(x * x + y * y); } static Point origin() { return new Point(0, 0); } }
record Person(String name, int age) {}
public class Main {
    static final int MAX = 3;
    static int[] data;
    static { data = new int[MAX]; data[0] = 7; System.out.println("static block"); }
    public static void main(String[] args) {
        Level l = Level.MID;
        System.out.println(l + " " + l.ordinal() + " " + l.weight() + " " + l.next() + " " + Level.valueOf("LOW") + " " + (l == Level.MID));
        switch (l) { case LOW: System.out.println("low"); break; case MID: System.out.println("mid"); break; default: System.out.println("other"); }
        for (Op o : Op.values()) System.out.print(o + "=" + o.apply(3, 4) + " ");
        System.out.println();
        Point p = new Point(3, 4);
        System.out.println(p + " " + p.x() + " " + p.dist() + " " + p.equals(new Point(3, 4)) + " " + Point.origin());
        try { new Point(-1, 0); } catch (IllegalArgumentException e) { System.out.println("caught " + e.getMessage()); }
        Set<Person> set = new HashSet<>();
        set.add(new Person("Sara", 21));
        set.add(new Person("Sara", 21));
        System.out.println(set.size() + " " + set);
        System.out.println(data[0] + " " + MAX);
    }
}
` },
  { name: 'exceptions', code: `class LowBalance extends Exception { private final double missing; LowBalance(String m, double missing) { super(m); this.missing = missing; } double getMissing() { return missing; } }
public class Main {
    static int depth(int n) { return depth(n + 1); }
    static void pay(double b, double x) throws LowBalance { if (x > b) throw new LowBalance("not enough", x - b); System.out.println("paid"); }
    static int tryIt(String s) { try { return Integer.parseInt(s); } catch (NumberFormatException e) { System.out.println(e.getMessage()); return -1; } finally { System.out.println("finally " + s); } }
    static int odd() { int x = 1; try { return x; } finally { x = 2; } }
    public static void main(String[] args) {
        System.out.println(tryIt("12") + tryIt("1x"));
        try { pay(10, 5); pay(10, 50); System.out.println("never"); } catch (LowBalance e) { System.out.println(e.getMessage() + " " + e.getMissing() + " " + e); }
        try { int[] a = new int[2]; a[2] = 1; } catch (ArrayIndexOutOfBoundsException e) { System.out.println(e.getMessage()); }
        try { "abc".charAt(5); } catch (StringIndexOutOfBoundsException e) { System.out.println("SIOOBE"); }
        try { "abc".substring(2, 1); } catch (StringIndexOutOfBoundsException e) { System.out.println(e.getMessage()); }
        try { Object o = "s"; Integer i = (Integer) o; } catch (ClassCastException e) { System.out.println("CCE"); }
        try { String n = null; n.length(); } catch (NullPointerException e) { System.out.println("NPE"); }
        try { depth(0); } catch (StackOverflowError e) { System.out.println("SOE"); }
        try { System.out.println(5 / 0); } catch (IllegalStateException | ArithmeticException e) { System.out.println(e); }
        try { try { throw new RuntimeException("inner"); } finally { System.out.println("cleanup"); } } catch (RuntimeException e) { System.out.println("outer " + e.getMessage()); }
        try { throw new IllegalStateException("wrapped", new RuntimeException("cause")); } catch (IllegalStateException e) { System.out.println(e.getCause().getMessage()); }
        System.out.println(odd());
        int[] data = {1, 2, 3};
        System.out.println(data[3]);
    }
}
` },
  { name: 'collections', code: `import java.util.*;

public class Main {
    public static void main(String[] args) {
        List<Integer> nums = new ArrayList<>(List.of(5, 3, 8, 1));
        nums.add(9);
        nums.add(1, 77);
        nums.remove(0);
        nums.remove(Integer.valueOf(8));
        System.out.println(nums + " " + nums.size() + " " + nums.indexOf(1) + " " + nums.contains(77));
        Collections.sort(nums);
        System.out.println(nums + " " + Collections.max(nums) + " " + Collections.min(nums));
        nums.sort(Comparator.reverseOrder());
        System.out.println(nums);
        nums.removeIf(n -> n > 50);
        nums.set(0, 4);
        System.out.println(nums);
        Map<String, Integer> ages = new HashMap<>();
        for (String s : "sara omar lina yusuf mona taha noor huda ali zain rami dana karim layla sami".split(" ")) ages.put(s, s.length());
        System.out.println(ages);
        System.out.println(ages.get("omar") + " " + ages.get("nobody") + " " + ages.getOrDefault("nobody", 0) + " " + ages.containsKey("ali"));
        ages.remove("ali");
        ages.put("omar", 44);
        for (Map.Entry<String, Integer> e : ages.entrySet()) System.out.print(e.getKey() + ":" + e.getValue() + " ");
        System.out.println();
        for (String k : ages.keySet()) System.out.print(k + " ");
        System.out.println(ages.values());
        Map<Character, Integer> freq = new TreeMap<>();
        for (char c : "mississippi".toCharArray()) freq.put(c, freq.getOrDefault(c, 0) + 1);
        System.out.println(freq);
        Map<String, Integer> m2 = new LinkedHashMap<>();
        for (String w : new String[]{"b", "a", "b"}) m2.merge(w, 1, Integer::sum);
        System.out.println(m2);
        Set<Integer> set = new HashSet<>(Arrays.asList(30, 10, 20, 10, 100, 17));
        System.out.println(set + " " + set.add(10) + " " + set.add(11) + " " + set.size());
        Set<String> tree = new TreeSet<>(List.of("pear", "apple", "fig"));
        System.out.println(tree);
        LinkedList<String> q = new LinkedList<>();
        q.add("a"); q.addFirst("z"); q.addLast("b");
        System.out.println(q + " " + q.getFirst() + " " + q.removeLast() + " " + q.peek() + " " + q.poll() + " " + q);
        Deque<Integer> st = new ArrayDeque<>();
        st.push(1); st.push(2);
        System.out.println(st.pop() + " " + st);
        Iterator<Integer> it = nums.iterator();
        while (it.hasNext()) if (it.next() % 2 == 0) it.remove();
        System.out.println(nums);
        try { for (Integer n : nums) nums.add(n); } catch (ConcurrentModificationException e) { System.out.println("CME"); }
        try { List.of(1).add(2); } catch (UnsupportedOperationException e) { System.out.println("UOE"); }
        try { nums.get(50); } catch (IndexOutOfBoundsException e) { System.out.println(e.getMessage()); }
        Integer a = 127, b = 127, c = 1000, d = 1000;
        System.out.println((a == b) + " " + (c == d) + " " + c.equals(d));
        Random r = new Random(42);
        System.out.println(r.nextInt(100) + " " + r.nextInt(100) + " " + r.nextInt(1, 7) + " " + r.nextDouble() + " " + r.nextBoolean() + " " + r.nextInt(64));
        List<String> names = new ArrayList<>(List.of("Mona", "ali", "Zed"));
        Collections.sort(names);
        System.out.println(names);
        Collections.reverse(names);
        System.out.println(names + " " + String.join("/", names));
    }
}
` },
  { name: 'generics-lambdas-streams', code: `import java.util.*;
import java.util.function.*;
import java.util.stream.*;

class Box<T> { private T v; Box(T v) { this.v = v; } T get() { return v; } <R> Box<R> map(Function<T, R> f) { return new Box<>(f.apply(v)); } @Override public String toString() { return "Box(" + v + ")"; } }
class Pair<A, B> { final A a; final B b; Pair(A a, B b) { this.a = a; this.b = b; } }
@FunctionalInterface interface Calc { int run(int a, int b); }
class Student { String name; double gpa; Student(String n, double g) { name = n; gpa = g; } String getName() { return name; } double getGpa() { return gpa; } @Override public String toString() { return name; } }
public class Main {
    static <T extends Comparable<T>> T largest(List<T> xs) { T best = xs.get(0); for (T x : xs) if (x.compareTo(best) > 0) best = x; return best; }
    static int twice(Calc c, int n) { return c.run(c.run(n, n), n); }
    public static void main(String[] args) {
        Box<Integer> b = new Box<>(20);
        System.out.println(b.get() + 1 + " " + b.map(x -> "n" + x));
        Pair<String, Integer> p = new Pair<>("k", 9);
        System.out.println(p.a + p.b);
        System.out.println(largest(List.of(3, 9, 2)) + largest(List.of("b", "c", "a")));
        Calc add = (x, y) -> x + y;
        System.out.println(add.run(2, 3) + " " + twice(add, 4) + " " + twice((x, y) -> { int z = x * y; return z; }, 3));
        Function<Integer, Integer> dbl = x -> x * 2;
        Predicate<String> longer = s -> s.length() > 3;
        Supplier<String> sup = () -> "supplied";
        System.out.println(dbl.andThen(x -> x + 1).apply(5) + " " + longer.negate().test("abcd") + " " + sup.get());
        List<Integer> n = List.of(5, 12, 7, 20, 3);
        System.out.println(n.stream().filter(x -> x > 5).map(x -> x * 10).toList());
        System.out.println(n.stream().mapToInt(Integer::intValue).sum() + " " + n.stream().mapToInt(x -> x).average().getAsDouble() + " " + n.stream().max(Integer::compare).get());
        System.out.println(IntStream.rangeClosed(1, 5).mapToObj(i -> "#" + i).collect(Collectors.joining(",", "<", ">")));
        System.out.println(Stream.of("pear", "fig", "apple").sorted().collect(Collectors.toList()) + " " + n.stream().reduce(0, Integer::sum) + " " + n.stream().anyMatch(x -> x == 7));
        List<Student> st = new ArrayList<>(List.of(new Student("Omar", 3.1), new Student("Sara", 3.9), new Student("Ali", 3.1)));
        st.sort(Comparator.comparing(Student::getGpa).reversed().thenComparing(Student::getName));
        System.out.println(st);
        System.out.println(st.stream().map(Student::getName).map(String::toUpperCase).collect(Collectors.joining(" ")));
        System.out.println(Stream.of("aa", "b", "cc", "ddd").collect(Collectors.groupingBy(String::length)));
        n.stream().filter(x -> { System.out.print("f" + x + " "); return x > 6; }).map(x -> { System.out.print("m" + x + " "); return x; }).limit(2).forEach(x -> System.out.print("e" + x + " "));
        System.out.println();
        Optional<String> o = Stream.of("x", "yy").filter(s -> s.length() > 5).findFirst();
        System.out.println(o.isPresent() + " " + o.orElse("none"));
        Runnable r = () -> System.out.println("run");
        r.run();
        n.forEach(System.out::print);
        System.out.println();
        Map<String, Integer> score = new TreeMap<>(Map.of("a", 1, "b", 2));
        score.forEach((k, v) -> System.out.print(k + v + ";"));
        System.out.println();
    }
}
` },
  { name: 'scanner', stdin: ['Taha', '20', '3.5 4.5', 'yes no', 'last line here'], code: `import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        Scanner in = new Scanner(System.in);
        System.out.print("Name: ");
        String name = in.nextLine();
        System.out.print("Age: ");
        int age = in.nextInt();
        String rest = in.nextLine();
        System.out.println(name + " " + (age + 1) + " [" + rest + "]");
        System.out.print("Two numbers: ");
        double a = in.nextDouble(), b = in.nextDouble();
        System.out.println(a * b);
        String w = in.next();
        System.out.println(w + in.nextLine() + "|");
        while (in.hasNextLine()) System.out.println("> " + in.nextLine());
        in.close();
    }
}
` },
  { name: 'init-order', code: `class Base { static { System.out.println("Base static"); } int a = log("Base field"); { System.out.println("Base init"); } Base() { System.out.println("Base ctor"); hook(); } void hook() { System.out.println("Base hook"); } static int log(String s) { System.out.println(s); return 1; } }
class Child extends Base { static { System.out.println("Child static"); } int c = log("Child field"); Child() { System.out.println("Child ctor " + c); } @Override void hook() { System.out.println("Child hook " + c); } }
public class Main { public static void main(String[] args) { System.out.println("main"); new Child(); new Child(); } }
` },
  { name: 'messages', code: `import java.util.*;

public class Main {
    interface Act { void run(); }
    static class Node { int value; Node next; }
    static class Animal { }
    static class Dog extends Animal { }
    static Node find(String key) { return null; }
    static void t(Act a) { try { a.run(); } catch (RuntimeException e) { System.out.println(e.getClass().getName() + ": " + e.getMessage()); } }
    public static void main(String[] args) {
        String s = "abc";
        t(() -> s.substring(5)); t(() -> s.substring(-1)); t(() -> s.substring(0, 10)); t(() -> s.charAt(5));
        StringBuilder b = new StringBuilder("abc");
        t(() -> b.charAt(9)); t(() -> b.deleteCharAt(9)); t(() -> b.insert(9, "x")); t(() -> b.setCharAt(9, 'c'));
        List<Integer> l = new ArrayList<>(List.of(1, 2));
        t(() -> l.get(5)); t(() -> l.set(5, 1)); t(() -> l.remove(5)); t(() -> l.add(5, 1)); t(() -> l.get(-1));
        t(() -> List.of(1, 2, 3).get(7)); t(() -> List.of(1, 2).get(7)); t(() -> new LinkedList<>(l).get(7)); t(() -> new ArrayList<Integer>().getFirst());
        t(() -> new ArrayDeque<Integer>().pop()); t(() -> new Stack<Integer>().pop()); t(() -> new LinkedList<Integer>().remove());
        t(() -> Integer.parseInt("")); t(() -> Integer.parseInt("12a")); t(() -> Integer.parseInt(null)); t(() -> Double.parseDouble("x")); t(() -> Integer.parseInt("99999999999")); t(() -> Double.parseDouble(""));
        t(() -> Optional.empty().get()); t(() -> Objects.requireNonNull(null, "name missing")); t(() -> Collections.max(new ArrayList<Integer>()));
        t(() -> String.format("%d", "x")); t(() -> String.format("%d %d", 1)); t(() -> String.format("%.2f", 5)); t(() -> "a".repeat(-1)); t(() -> new Random().nextInt(0));
        t(() -> { int[] x = new int[-1]; }); t(() -> { Object o = "s"; Integer i = (Integer) o; }); t(() -> Math.addExact(Integer.MAX_VALUE, 1)); t(() -> Map.of("a", 1).put("b", 2));
        t(() -> { String q = null; q.length(); });
        t(() -> { String[] names = new String[2]; int i = 1; names[i].trim(); });
        t(() -> { int[] nums = null; nums[0] = 1; });
        t(() -> { int[] nums = null; System.out.println(nums.length); });
        t(() -> { Node n = new Node(); System.out.println(n.next.value); });
        t(() -> { Node n = null; n.value = 3; });
        t(() -> { Integer i = null; int j = i; });
        t(() -> { Map<String, Integer> m = new HashMap<>(); int j = m.get("x"); });
        t(() -> System.out.println(find("k").value));
        t(() -> { Map<String, List<String>> m = new HashMap<>(); m.get("x").add("y"); });
    }
}
` },
  { name: 'compact-source', code: `String greet(String who) {
    return "Hello, " + who;
}

void main() {
    IO.println(greet("Java 25"));
    for (int i = 0; i < 2; i++) IO.print(i + " ");
    var list = List.of(1, 2, 3);
    IO.println(list);
}
` },
];

/** Broken on purpose: [name, program, line javac blames]. The first line of the message must match javac. */
export const BAD: Case[] = [
  { name: 'semicolon', code: main('int x = 5\nSystem.out.println(x);') },
  { name: 'undefined variable', code: main('int count = 1;\nSystem.out.println(cuont);') },
  { name: 'string to int', code: main('int age = "20";') },
  { name: 'int to string', code: main('String s = 5;') },
  { name: 'lossy', code: main('int x = 3.5;') },
  { name: 'lossy long', code: main('long l = 5;\nint i = l;') },
  { name: 'float literal', code: main('float f = 3.5;') },
  { name: 'condition int', code: main('int x = 1;\nif (x = 2) System.out.println("a");') },
  { name: 'missing return', code: `public class Main {\n    static int f(int x) {\n        if (x > 0) return 1;\n    }\n    public static void main(String[] args) { System.out.println(f(1)); }\n}\n` },
  { name: 'unreachable', code: `public class Main {\n    static int f() {\n        return 1;\n        System.out.println("x");\n    }\n    public static void main(String[] args) { f(); }\n}\n` },
  { name: 'uninitialised', code: main('int x;\nif (args.length > 0) x = 1;\nSystem.out.println(x);') },
  { name: 'duplicate', code: main('int x = 1;\nint x = 2;') },
  { name: 'final', code: main('final int MAX = 3;\nMAX = 4;') },
  { name: 'static context', code: `public class Main {\n    int n = 3;\n    void hi() {}\n    public static void main(String[] args) {\n        System.out.println(n);\n    }\n}\n` },
  { name: 'static context method', code: `public class Main {\n    void hi() {}\n    public static void main(String[] args) {\n        hi();\n    }\n}\n` },
  { name: 'private access', code: `class A { private int secret = 1; }\npublic class Main {\n    public static void main(String[] args) {\n        A a = new A();\n        System.out.println(a.secret);\n    }\n}\n` },
  { name: 'missing import', code: main('Scanner in = new Scanner(System.in);') },
  { name: 'unknown class', code: main('string s = "a";') },
  { name: 'unknown method', code: main('String s = "a";\nSystem.out.println(s.size());') },
  { name: 'array length()', code: main('int[] a = {1};\nSystem.out.println(a.length());') },
  { name: 'missing paren', code: main('System.out.println("a";') },
  { name: 'unclosed string', code: main('System.out.println("a);') },
  { name: 'missing brace', code: 'public class Main {\n    public static void main(String[] args) {\n        int x = 1;\n    }\n' },
  { name: 'abstract new', code: `abstract class S { abstract void f(); }\npublic class Main {\n    public static void main(String[] args) {\n        S s = new S();\n    }\n}\n` },
  { name: 'not implemented', code: `interface S { void f(); }\nclass T implements S { }\npublic class Main {\n    public static void main(String[] args) { }\n}\n` },
  { name: 'weaker access', code: `interface S { void f(); }\nclass T implements S { void f() { } }\npublic class Main {\n    public static void main(String[] args) { }\n}\n` },
  { name: 'checked exception', code: `public class Main {\n    static void f() throws Exception { throw new Exception("x"); }\n    public static void main(String[] args) {\n        f();\n    }\n}\n` },
  { name: 'throw checked', code: main('throw new Exception("x");') },
  { name: 'string minus', code: main('String a = "5";\nint b = a - 2;') },
  { name: 'int equals string', code: main('int a = 5;\nSystem.out.println(a == "5");') },
  { name: 'wrong args', code: `public class Main {\n    static int add(int a, int b) { return a + b; }\n    public static void main(String[] args) {\n        System.out.println(add(1));\n    }\n}\n` },
  { name: 'wrong arg type', code: `public class Main {\n    static int add(int a, int b) { return a + b; }\n    public static void main(String[] args) {\n        System.out.println(add(1, "2"));\n    }\n}\n` },
  { name: 'ctor args', code: `class P { int x; P(int x) { this.x = x; } }\npublic class Main {\n    public static void main(String[] args) {\n        P p = new P();\n    }\n}\n` },
  { name: 'super ctor', code: `class P { P(int x) { } }\nclass Q extends P {\n    Q() { System.out.println("q"); }\n}\npublic class Main {\n    public static void main(String[] args) { }\n}\n` },
  { name: 'incompatible class', code: `class Animal { }\nclass Dog extends Animal { }\npublic class Main {\n    public static void main(String[] args) {\n        Animal a = new Dog();\n        Dog d = a;\n    }\n}\n` },
  { name: 'method not on supertype', code: `class Animal { }\nclass Dog extends Animal { void bark() { } }\npublic class Main {\n    public static void main(String[] args) {\n        Animal a = new Dog();\n        a.bark();\n    }\n}\n` },
  { name: 'effectively final', code: main('int n = 1;\nn++;\nRunnable r = () -> System.out.println(n);') },
  { name: 'void value', code: `public class Main {\n    static void f() { }\n    public static void main(String[] args) {\n        int x = f();\n    }\n}\n` },
  { name: 'return in void', code: `public class Main {\n    static void f() { return 5; }\n    public static void main(String[] args) { f(); }\n}\n` },
  { name: 'else without if', code: main('int x = 1;\nif (x > 0);\nSystem.out.println("a");\nelse System.out.println("b");') },
  { name: 'break outside', code: main('break;') },
  { name: 'primitive generic', code: main('ArrayList<int> a = new ArrayList<>();', '', 'import java.util.ArrayList;\n') },
  { name: 'list wrong type', code: main('List<String> a = new ArrayList<>();\na.add(5);', '', 'import java.util.*;\n') },
  { name: 'not a statement', code: main('int x = 1;\nx + 1;') },
  { name: 'char quotes', code: main("char c = 'ab';") },
  { name: 'int too large', code: main('int x = 3000000000;') },
  { name: 'switch missing default', code: main('int x = 1;\nString s = switch (x) { case 1 -> "a"; };') },
  { name: 'println typo', code: main('System.out.printn("a");') },
  { name: 'no return type', code: `public class Main {\n    static add(int a) { return a; }\n    public static void main(String[] args) { }\n}\n` },
  { name: 'scope', code: main('for (int i = 0; i < 2; i++) { }\nSystem.out.println(i);') },
  { name: 'method on primitive', code: main('int x = 5;\nSystem.out.println(x.length());') },
  { name: 'index string', code: main('String s = "abc";\nchar c = s[0];') },
  { name: 'override slip', code: 'class Animal {\n    String sound() { return "..."; }\n}\nclass Cow extends Animal {\n    @Override\n    String sund() { return "Moo"; }\n}\npublic class Main {\n    public static void main(String[] args) {\n        System.out.println(new Cow().sound());\n    }\n}\n' },
  { name: 'diamond with wrong arguments', code: 'class Pair<A, B> {\n}\npublic class Main {\n    public static void main(String[] args) {\n        Pair<String, Integer> p = new Pair<>("Lina", 95);\n    }\n}\n' },
  { name: 'statement in class', code: 'public class Main {\n    int x = 1;\n    System.out.println(x);\n    public static void main(String[] args) { }\n}\n' },
];
