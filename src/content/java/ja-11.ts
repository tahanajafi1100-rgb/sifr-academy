import { type LessonFile, adv, bug, ex, fill, h, java, like, mcq, no, p, predict, sort, table, trace, vis, warn, write, yes } from '../dsl.ts';

export default {
  'ja-lists': {
    goal: ['You will use lists that grow and shrink, know the big family they belong to, and remove elements without an accident.', 'ستستخدم قوائم تكبر وتصغر، وتعرف العائلة الكبيرة التي تنتمي إليها، وتحذف العناصر دون حوادث.'],
    blocks: [
      h('Collections framework', 'إطار عمل المجموعات'),
      p('An array has a fixed length. For everything that grows, the class library offers a whole family of containers: the **collections framework**. Each interface describes what a container can do, and there are several classes that fulfil it in different ways.', 'للمصفوفة طول ثابت. ولكل ما ينمو توفر مكتبة الأصناف عائلة كاملة من الحاويات: **إطار عمل المجموعات (collections framework)**. تصف كل واجهة ما تستطيعه الحاوية، وتنفّذها عدة أصناف بطرق مختلفة.'),
      table(
        [['Interface', 'الواجهة'], ['Idea', 'الفكرة'], ['Common classes', 'الأصناف الشائعة'], ['In Python', 'في بايثون']],
        ['List', ['in order, duplicates allowed', 'مرتبة ويُسمح بالتكرار'], 'ArrayList, LinkedList', 'list'],
        ['Set', ['no duplicates', 'دون تكرار'], 'HashSet, TreeSet', 'set'],
        ['Map', ['key → value', 'مفتاح ← قيمة'], 'HashMap, TreeMap', 'dict'],
        ['Queue, Deque', ['a waiting line', 'طابور انتظار'], 'ArrayDeque', 'deque'],
      ),
      p('Between the angle brackets stands what is in the container: `ArrayList<String>`. Primitive types are not allowed there. Instead of `int` you write `Integer`, instead of `double` you write `Double`. Java converts between the two by itself.', 'بين القوسين الزاويين نوع ما في الحاوية: `ArrayList<String>`. ولا تُقبل الأنواع الأولية هناك، فتكتب `Integer` بدل `int` و`Double` بدل `double`، وتحوّل جافا بينهما من نفسها.'),

      h('ArrayList', 'ArrayList'),
      p('This is the everyday list. It corresponds to `list` in Python.', 'هذه قائمة كل يوم، وهي تقابل `list` في بايثون.'),
      java(`
import java.util.ArrayList;

public class Main {
    public static void main(String[] args) {
        ArrayList<String> tasks = new ArrayList<>();
        tasks.add("read");
        tasks.add("code");
        tasks.add(0, "breakfast");
        System.out.println(tasks);
        System.out.println(tasks.get(1) + ", " + tasks.size() + " tasks");
        tasks.set(1, "run");
        tasks.remove("code");
        System.out.println(tasks + " " + tasks.contains("code"));
    }
}
`, '[breakfast, read, code]\nread, 3 tasks\n[breakfast, run] false', {
        notes: {
          5: ['The empty brackets `<>` on the right mean: the same type as on the left.', 'القوسان الفارغان `<>` على اليمين يعنيان: النوع نفسه الذي على اليسار.'],
          8: ['Insert at position 0. The others move back.', 'إدراج في الموضع 0 وتتراجع البقية.'],
          9: ['Unlike an array, a list can be printed directly.', 'بخلاف المصفوفة يمكن طباعة القائمة مباشرة.'],
          10: ['`get(1)` instead of `[1]`, `size()` instead of `length`.', '`get(1)` بدل `[1]`، و`size()` بدل `length`.'],
        },
      }),
      table(
        [['Python', 'بايثون'], ['Java', 'جافا']],
        ['tasks.append(x)', 'tasks.add(x)'],
        ['tasks[i]', 'tasks.get(i)'],
        ['tasks[i] = x', 'tasks.set(i, x)'],
        ['len(tasks)', 'tasks.size()'],
        ['x in tasks', 'tasks.contains(x)'],
        ['tasks.sort()', 'Collections.sort(tasks)'],
      ),
      ex(predict('java', `
import java.util.ArrayList;
import java.util.List;

public class Main {
    public static void main(String[] args) {
        ArrayList<Integer> n = new ArrayList<>(List.of(5, 1, 3));
        n.remove(1);
        System.out.println(n);
        n.remove(Integer.valueOf(5));
        System.out.println(n);
    }
}
`, '[5, 3]\n[3]', ['With an `int`, `remove` takes the **position**: at position 1 stood the 1. To remove a certain number, pass it as an object.', 'مع `int` تأخذ `remove` **الموضع**: وفي الموضع 1 كان العدد 1. ولحذف عدد بعينه مرّره ككائن.'])),

      h('LinkedList', 'LinkedList'),
      p('A `LinkedList` can do the same things but is built differently. An `ArrayList` keeps everything in one row in memory. A `LinkedList` is a chain in which every element only knows its neighbours.', 'تستطيع `LinkedList` الأشياء نفسها لكن بناءها مختلف. تحفظ `ArrayList` كل شيء في صف واحد في الذاكرة، أما `LinkedList` فسلسلة لا يعرف فيها كل عنصر إلا جيرانه.'),
      vis('linked'),
      table(
        [['Task', 'المهمة'], 'ArrayList', 'LinkedList'],
        [['get element no. 5000', 'جلب العنصر رقم 5000'], ['at once', 'فورًا'], ['walk along the chain', 'المشي على السلسلة']],
        [['insert at the front', 'الإدراج في البداية'], ['move all others', 'تحريك كل البقية'], ['bend two references', 'تعديل مرجعين']],
        [['memory per element', 'الذاكرة لكل عنصر'], ['little', 'قليلة'], ['more (two neighbours)', 'أكثر (جاران)']],
      ),
      p('In practice `ArrayList` is almost always the better choice, because modern processors read neighbouring memory very quickly. For a waiting line, take `ArrayDeque`.', 'في الواقع `ArrayList` هي الخيار الأفضل دائمًا تقريبًا، لأن المعالجات الحديثة تقرأ الذاكرة المتجاورة بسرعة كبيرة. ولطابور الانتظار استخدم `ArrayDeque`.'),

      h('Iterators', 'المكرّرات'),
      p('The loop `for (String t : tasks)` works because every collection can supply an [[iterator|iterator]]: a small object that answers two questions, `hasNext()` (is there another one?) and `next()` (give it to me).', 'تعمل الحلقة `for (String t : tasks)` لأن كل مجموعة تستطيع توفير [[iterator|مكرّر]]: كائن صغير يجيب عن سؤالين، `hasNext()` (هل يوجد غيره؟) و`next()` (أعطني إياه).'),
      warn('Do not change a list while a for-each loop is going through it. The iterator notices and stops the program.', 'لا تغيّر قائمة بينما تمر عليها حلقة for-each. ينتبه المكرّر ويوقف البرنامج.'),
      java(`
import java.util.ArrayList;
import java.util.List;

public class Main {
    public static void main(String[] args) {
        List<Integer> ages = new ArrayList<>(List.of(12, 30, 15, 41));
        for (Integer a : ages) {
            if (a < 18) {
                ages.remove(a);
            }
        }
    }
}
`, '', { err: 'java.util.ConcurrentModificationException' }),
      p('Two clean ways. The first uses the iterator itself, the second says in one line what is wanted:', 'وطريقتان سليمتان: الأولى تستخدم المكرّر نفسه، والثانية تقول المطلوب في سطر واحد:'),
      java(`
import java.util.ArrayList;
import java.util.Iterator;
import java.util.List;

public class Main {
    public static void main(String[] args) {
        List<Integer> ages = new ArrayList<>(List.of(12, 30, 15, 41));
        Iterator<Integer> it = ages.iterator();
        while (it.hasNext()) {
            if (it.next() < 18) {
                it.remove();
            }
        }
        System.out.println(ages);

        ages.removeIf(a -> a > 40);
        System.out.println(ages);
    }
}
`, '[30, 41]\n[30]', { notes: { 11: ['Removes the element last delivered. The iterator knows about it.', 'يحذف آخر عنصر سُلّم، والمكرّر على علم بذلك.'], 16: ['A small function decides which ones go. You will learn this notation in module 12.', 'دالة صغيرة تقرر ما يُحذف. ستتعلم هذه الكتابة في الوحدة 12.'] } }),
      adv('`List.of(1, 2, 3)` creates a list that cannot be changed. An `add` on it throws an `UnsupportedOperationException`. That is why it is wrapped in `new ArrayList<>(…)` above.', '`List.of(1, 2, 3)` تنشئ قائمة غير قابلة للتغيير، وترمي `add` عليها `UnsupportedOperationException`. لذلك وُضعت أعلاه داخل `new ArrayList<>(…)`.'),
    ],
    check: [
      mcq(['Which declaration is correct for a growing list of whole numbers?', 'أي تصريح صحيح لقائمة أعداد صحيحة تكبر؟'], [
        no('ArrayList<int> n = new ArrayList<>();', ['Primitive types are not allowed between the brackets.', 'لا تُقبل الأنواع الأولية بين القوسين.']),
        yes('ArrayList<Integer> n = new ArrayList<>();', ['`Integer` is the object form of `int`.', '`Integer` هي صيغة الكائن من `int`.']),
        no('int[] n = new int[];', ['An array needs a length and does not grow.', 'تحتاج المصفوفة إلى طول ولا تكبر.']),
      ]),
      write('java', ['Add up all values of the list and print the sum: 60.', 'اجمع كل قيم القائمة واطبع المجموع: 60.'], `
import java.util.List;

public class Main {
    public static void main(String[] args) {
        List<Integer> values = List.of(10, 20, 30);
        int sum = 0;

        System.out.println(sum);
    }
}
`, `
import java.util.List;

public class Main {
    public static void main(String[] args) {
        List<Integer> values = List.of(10, 20, 30);
        int sum = 0;
        for (int v : values) {
            sum += v;
        }
        System.out.println(sum);
    }
}
`, '60', ['A for-each loop works with lists just as with arrays.', 'تعمل حلقة for-each مع القوائم كما مع المصفوفات.'], ['Java turns every `Integer` into an `int` by itself (“unboxing”).', 'تحوّل جافا كل `Integer` إلى `int` من نفسها (unboxing).']),
      mcq(['Why does `list.remove(x)` inside `for (… : list)` often fail?', 'لماذا يفشل غالبًا `list.remove(x)` داخل `for (… : list)`؟'], [
        yes(['The iterator behind the loop discovers that the list has changed', 'يكتشف المكرّر خلف الحلقة أن القائمة تغيّرت'], ['It prefers to stop rather than skip elements unnoticed.', 'يفضّل التوقف على تجاوز عناصر دون أن يلاحظ أحد.']),
        no(['Lists cannot be shortened', 'لا يمكن تقصير القوائم'], ['They can, just not in the middle of this loop.', 'يمكن، لكن ليس أثناء هذه الحلقة.']),
        no(['`remove` only works with texts', '`remove` تعمل مع النصوص فقط'], ['It works with every kind of element.', 'تعمل مع كل أنواع العناصر.']),
      ]),
    ],
    src: ['ja-coll', 'ja-linked'],
  },

  'ja-hash': {
    goal: ['You will find out whether something is present and look values up by a key, both at once and without searching.', 'ستعرف هل الشيء موجود وتجلب القيم بمفتاح، وكلاهما فورًا دون بحث.'],
    blocks: [
      h('HashSet', 'HashSet'),
      p('A [[set|set]] contains every element only once and answers “is it in there?” very quickly, however large it is.', 'تحتوي [[set|المجموعة (set)]] على كل عنصر مرة واحدة وتجيب عن «هل هو موجود؟» بسرعة كبيرة مهما كان حجمها.'),
      java(`
import java.util.HashSet;

public class Main {
    public static void main(String[] args) {
        HashSet<String> guests = new HashSet<>();
        System.out.println(guests.add("Mona"));
        System.out.println(guests.add("Ali"));
        System.out.println(guests.add("Mona"));
        System.out.println(guests.size() + " " + guests.contains("Ali"));
    }
}
`, 'true\ntrue\nfalse\n2 true', { notes: { 8: ['Already there. `add` reports this with `false`.', 'موجودة أصلًا، وتبلغ `add` بذلك بـ `false`.'] } }),
      p('A `HashSet` promises **no particular order**. If you need one: `LinkedHashSet` keeps the order of insertion, `TreeSet` keeps everything sorted.', 'لا تعد `HashSet` **بأي ترتيب**. وإذا احتجت إلى ترتيب: `LinkedHashSet` تحفظ ترتيب الإدخال و`TreeSet` تبقي كل شيء مرتبًا.'),
      java(`
import java.util.List;
import java.util.TreeSet;

public class Main {
    public static void main(String[] args) {
        List<Integer> draws = List.of(7, 3, 7, 1, 3);
        TreeSet<Integer> unique = new TreeSet<>(draws);
        System.out.println(unique + " first: " + unique.first());
    }
}
`, '[1, 3, 7] first: 1'),
      p('How can a set find something without searching? It calculates the place. From the content of the element, `hashCode` makes a number, and the number says which box to look in:', 'كيف تجد المجموعة شيئًا دون بحث؟ تحسب مكانه. تصنع `hashCode` من محتوى العنصر عددًا، ويحدد العدد الصندوق المناسب:'),
      vis('hash'),

      h('HashMap', 'HashMap'),
      p('A `HashMap` stores pairs: a **key** and the **value** that goes with it. It corresponds to `dict` in Python. Between the brackets there are therefore two types.', 'تخزّن `HashMap` أزواجًا: **مفتاحًا** و**القيمة** التي تتبعه. وهي تقابل `dict` في بايثون. لذلك يوجد بين القوسين نوعان.'),
      java(`
import java.util.HashMap;

public class Main {
    public static void main(String[] args) {
        HashMap<String, Double> prices = new HashMap<>();
        prices.put("tea", 2.5);
        prices.put("cake", 4.0);
        prices.put("tea", 3.0);

        System.out.println(prices.get("tea"));
        System.out.println(prices.get("milk"));
        System.out.println(prices.getOrDefault("milk", 0.0));
        System.out.println(prices.containsKey("cake") + " " + prices.size());
    }
}
`, '3.0\nnull\n0.0\ntrue 2', {
        notes: {
          8: ['The key already exists, so its value is replaced.', 'المفتاح موجود فتُستبدل قيمته.'],
          11: ['An unknown key gives `null`. Python would raise a `KeyError`.', 'المفتاح المجهول يعطي `null`، بينما ترفع بايثون `KeyError`.'],
          12: ['Safer: name a substitute value.', 'أكثر أمانًا: حدد قيمة بديلة.'],
        },
      }),
      warn('`int amount = map.get("x");` looks harmless. If the key is missing, `null` would have to become an `int`, and the program stops with a `NullPointerException`. Use `getOrDefault`.', 'يبدو `int amount = map.get("x");` آمنًا. لكن إذا غاب المفتاح فيجب أن يصبح `null` عددًا من نوع `int` فيتوقف البرنامج بخطأ `NullPointerException`. استخدم `getOrDefault`.'),
      p('The classic use is counting. Every word is a key, and its value goes up by one each time:', 'والاستخدام الكلاسيكي هو العد: كل كلمة مفتاح وتزيد قيمتها واحدًا في كل مرة:'),
      trace('ja-map-count', 'java', `
import java.util.HashMap;

public class Main {
    public static void main(String[] args) {
        String[] votes = {"tea", "cola", "tea", "tea"};
        HashMap<String, Integer> count = new HashMap<>();
        for (String v : votes) {
            count.put(v, count.getOrDefault(v, 0) + 1);
        }
        for (String key : count.keySet()) {
            System.out.println(key + ": " + count.get(key));
        }
    }
}
`, {
        notes: {
          8: ['Old value (or 0) plus one, and back into the box.', 'القيمة القديمة (أو 0) زائد واحد ثم تعود إلى مكانها.'],
          10: ['All keys, in an order you must not rely on.', 'كل المفاتيح بترتيب لا يجوز الاعتماد عليه.'],
        },
      }),
      p('If you need key and value at the same time, go through the entries: `for (Map.Entry<String, Integer> e : count.entrySet())` and then `e.getKey()` and `e.getValue()`.', 'إذا احتجت إلى المفتاح والقيمة معًا فمرّ على المدخلات: `for (Map.Entry<String, Integer> e : count.entrySet())` ثم `e.getKey()` و`e.getValue()`.'),
      ex(fill('java', ['Look up the capital. If the country is unknown, `?` should appear.', 'ابحث عن العاصمة، وإذا كان البلد مجهولًا فلتظهر `?`.'], `
import java.util.HashMap;

public class Main {
    public static void main(String[] args) {
        HashMap<String, String> capitals = new HashMap<>();
        capitals.⟦0⟧("Japan", "Tokyo");
        capitals.put("Peru", "Lima");
        System.out.println(capitals.⟦1⟧("Peru"));
        System.out.println(capitals.⟦2⟧("Mars", "?"));
    }
}
`, [
        ['put', ['Stores a pair.', 'تخزّن زوجًا.']],
        ['get', ['Fetches the value for a key.', 'تجلب القيمة لمفتاح.']],
        ['getOrDefault', ['Gives the second value if the key is missing.', 'تعطي القيمة الثانية إذا غاب المفتاح.']],
      ], 'Lima\n?')),
      adv('If objects of your own class are to be keys, the class needs suitable versions of `equals` **and** `hashCode`. Otherwise two equal keys count as different. A `record` (module 12) brings both along.', 'إذا أردت استخدام كائنات من صنفك كمفاتيح فيحتاج الصنف إلى نسختين مناسبتين من `equals` **و**`hashCode`، وإلا عُدّ مفتاحان متساويان مختلفين. ويجلب `record` (الوحدة 12) كلتيهما معه.'),
    ],
    check: [
      sort(['Which container fits?', 'أي حاوية تناسب؟'], ['ArrayList', 'HashSet', 'HashMap'].map((x) => [x, x] as const), [
        [['Phone book: name → number', 'دليل هاتف: اسم ← رقم'], 2, ['Look up by a key.', 'بحث بمفتاح.']],
        [['Songs of a playlist in order', 'أغاني قائمة تشغيل بالترتيب'], 0, ['The order counts, and a song may occur twice.', 'الترتيب مهم وقد تتكرر الأغنية.']],
        [['Which numbers have already been drawn?', 'أي الأرقام سُحبت من قبل؟'], 1, ['Only “present or not” matters.', 'المهم فقط «موجود أم لا».']],
        [['Stock: article → amount', 'المخزون: سلعة ← كمية'], 2, ['One value for each article.', 'قيمة لكل سلعة.']],
        [['E-mail addresses without duplicates', 'عناوين بريد دون تكرار'], 1, ['A set ignores repetitions.', 'المجموعة تتجاهل التكرار.']],
      ]),
      predict('java', `
import java.util.HashMap;

public class Main {
    public static void main(String[] args) {
        HashMap<String, Integer> m = new HashMap<>();
        m.put("a", 1);
        m.put("a", m.get("a") + 5);
        m.put("b", m.getOrDefault("c", 10));
        System.out.println(m.get("a") + " " + m.get("b") + " " + m.get("c"));
    }
}
`, '6 10 null', ['`a` is replaced by 1 + 5. `c` never became a key; `getOrDefault` only reads.', 'تُستبدل قيمة `a` بـ 1 + 5. ولم تصبح `c` مفتاحًا أبدًا، فـ `getOrDefault` تقرأ فقط.']),
      mcq(['You print a `HashMap` and the order is different from the order of insertion. Is that a mistake?', 'تطبع `HashMap` فيختلف الترتيب عن ترتيب الإدخال. هل هذا خطأ؟'], [
        no(['Yes, the map is damaged', 'نعم، الحاوية تالفة'], ['Everything is fine.', 'كل شيء سليم.']),
        yes(['No, a `HashMap` promises no order', 'لا، فـ `HashMap` لا تعد بأي ترتيب'], ['If you need one, take `LinkedHashMap` or `TreeMap`. A `dict` in Python, however, does keep the order of insertion.', 'إذا احتجت إلى ترتيب فاستخدم `LinkedHashMap` أو `TreeMap`. أما `dict` في بايثون فيحفظ ترتيب الإدخال.']),
        no(['Yes, you have to sort before inserting', 'نعم، يجب الترتيب قبل الإدخال'], ['That would change nothing.', 'لن يغيّر ذلك شيئًا.']),
      ]),
    ],
    src: ['ja-hashmap', 'ja-coll'],
  },

  'ja-generics': {
    goal: ['You will understand the angle brackets and write a class of your own that works with any type and still stays safe.', 'ستفهم الأقواس الزاوية وتكتب صنفًا خاصًا يعمل مع أي نوع ويبقى آمنًا.'],
    blocks: [
      h('Generics', 'الأنواع العامة (Generics)'),
      p('Why `ArrayList<String>` and not simply `ArrayList`? Because the compiler can then watch over the content. Up to 2004 there were no angle brackets. Lists accepted everything, and the mistake was only noticed while running, at the customer’s.', 'لماذا `ArrayList<String>` وليس `ArrayList` فقط؟ لأن المترجم يستطيع عندها مراقبة المحتوى. حتى عام 2004 لم تكن الأقواس الزاوية موجودة. كانت القوائم تقبل كل شيء ولا يُلاحظ الخطأ إلا أثناء التشغيل، عند الزبون.'),
      java(`
import java.util.ArrayList;

public class Main {
    public static void main(String[] args) {
        ArrayList<String> names = new ArrayList<>();
        names.add("Lina");
        names.add(42);
    }
}
`, '', { err: 'incompatible types: int cannot be converted to String' }),
      p('The type between the brackets is a **parameter for types**. You can use this in your own classes too. `T` is a placeholder that is only filled in when the class is used:', 'النوع بين القوسين **مُعامل للأنواع**. ويمكنك استخدام ذلك في أصنافك أيضًا. `T` خانة تُملأ عند استخدام الصنف فقط:'),
      java(`
class Box<T> {
    private T content;

    void put(T thing) {
        content = thing;
    }

    T take() {
        T thing = content;
        content = null;
        return thing;
    }

    boolean isEmpty() {
        return content == null;
    }
}

public class Main {
    public static void main(String[] args) {
        Box<String> letters = new Box<>();
        letters.put("Dear Omar");
        String text = letters.take();
        System.out.println(text + " " + letters.isEmpty());

        Box<Integer> numbers = new Box<>();
        numbers.put(21);
        System.out.println(numbers.take() * 2);
    }
}
`, 'Dear Omar true\n42', {
        notes: {
          1: ['T stands for “type”. The name is free; a single capital letter is customary.', 'الحرف T اختصار type. الاسم حر والمعتاد حرف كبير واحد.'],
          21: ['In this box, T is `String`.', 'في هذا الصندوق T هو `String`.'],
          23: ['No cast needed: the compiler knows that a text comes out.', 'لا حاجة إلى cast: يعرف المترجم أن الخارج نص.'],
          26: ['The same class, now with numbers.', 'الصنف نفسه، والآن مع أعداد.'],
        },
      }),
      like('A generic class is like a label on a storage jar. The jar is always the same, but “sugar” written on it ensures that nobody fills in salt.', 'الصنف العام مثل ملصق على مرطبان. المرطبان واحد دائمًا، لكن كلمة «سكر» المكتوبة عليه تضمن ألا يملأه أحد بالملح.'),
      p('Several placeholders are possible, as with `HashMap<K, V>`: K for the key, V for the value. Methods can also have their own. The placeholder then stands in front of the return type:', 'ويمكن استخدام عدة خانات كما في `HashMap<K, V>`: الحرف K للمفتاح وV للقيمة. ويمكن أن تكون للدوال خاناتها، فتوضع قبل نوع الإعادة:'),
      java(`
import java.util.List;

public class Main {
    static <T> T last(List<T> items) {
        return items.get(items.size() - 1);
    }

    public static void main(String[] args) {
        String city = last(List.of("Rabat", "Doha"));
        int number = last(List.of(3, 8, 5));
        System.out.println(city + " " + number);
    }
}
`, 'Doha 5', { notes: { 4: ['“For any type T: takes a list of T and returns a T.”', '«لأي نوع T: تأخذ قائمة من T وتعيد T.»'], 9: ['Java works out from the arguments that T is `String` here.', 'تستنتج جافا من الوسائط أن T هنا `String`.'] } }),
      p('**Wrapper classes.** As type parameters only reference types are allowed. That is why there is an object form for every primitive type: `Integer`, `Double`, `Boolean`, `Character`. Java converts automatically (**autoboxing**), but it has a trap:', '**الأصناف المغلِّفة.** لا يُقبل في مُعاملات الأنواع إلا الأنواع المرجعية، لذلك لكل نوع أولي صيغة كائن: `Integer` و`Double` و`Boolean` و`Character`. تحوّل جافا تلقائيًا (**autoboxing**) لكن في الأمر فخًا:'),
      java(`
public class Main {
    public static void main(String[] args) {
        Integer a = 100;
        Integer b = 100;
        Integer c = 1000;
        Integer d = 1000;
        System.out.println(a == b);
        System.out.println(c == d);
        System.out.println(c.equals(d));
    }
}
`, 'true\nfalse\ntrue', {
        notes: {
          7: ['Java keeps the values from −128 to 127 ready. So both lead to the same object.', 'تحتفظ جافا بالقيم من ‎−128 إلى 127 جاهزة، فيقود الاسمان إلى الكائن نفسه.'],
          8: ['For larger ones two objects are created, and `==` compares addresses.', 'وللأكبر منها يُنشأ كائنان، و`==` تقارن العناوين.'],
          9: ['As with texts: `equals` compares the content.', 'كما مع النصوص: `equals` تقارن المحتوى.'],
        },
      }),
      ex(write('java', ['Write the generic class `Pair` with two values of any types A and B, a constructor, and the method `show`, which prints them like this: `Lina = 95`.', 'اكتب الصنف العام `Pair` بقيمتين من أي نوعين A وB ومُنشئ ودالة `show` تطبعهما هكذا: `Lina = 95`.'], `
class Pair<A, B> {

}

public class Main {
    public static void main(String[] args) {
        Pair<String, Integer> p = new Pair<>("Lina", 95);
        p.show();
    }
}
`, `
class Pair<A, B> {
    private A first;
    private B second;

    Pair(A first, B second) {
        this.first = first;
        this.second = second;
    }

    void show() {
        System.out.println(first + " = " + second);
    }
}

public class Main {
    public static void main(String[] args) {
        Pair<String, Integer> p = new Pair<>("Lina", 95);
        p.show();
    }
}
`, 'Lina = 95', ['Use A and B like ordinary types: two fields, a constructor with two parameters, and `println(first + " = " + second)`.', 'استخدم A وB كنوعين عاديين: حقلان، ومُنشئ بمُعاملين، و`println(first + " = " + second)`.'], ['In the class itself you need not know what A and B are. When it is used, the compiler makes sure that everything fits.', 'لا تحتاج داخل الصنف إلى معرفة ما هما A وB، وعند الاستخدام يتأكد المترجم من توافق كل شيء.'])),
      adv('You can set conditions for a placeholder: `<T extends Comparable<T>>` accepts only types that can be compared. This is how `Collections.max` works. In Python, type hints such as `list[str]` express the same idea, but there they are not enforced at run time.', 'يمكنك وضع شروط على الخانة: `<T extends Comparable<T>>` تقبل فقط الأنواع القابلة للمقارنة، وهكذا تعمل `Collections.max`. وفي بايثون تعبّر تلميحات الأنواع مثل `list[str]` عن الفكرة نفسها لكنها لا تُفرض أثناء التشغيل.'),
    ],
    check: [
      mcq(['What is gained by `List<String>` compared with a list for everything?', 'ما الفائدة من `List<String>` مقارنة بقائمة تقبل كل شيء؟'], [
        yes(['Wrong elements are noticed by the compiler, and no cast is needed when taking them out', 'يلاحظ المترجم العناصر الخاطئة ولا حاجة إلى cast عند إخراجها'], ['Safety and convenience at once.', 'أمان وراحة معًا.']),
        no(['The list needs less memory', 'تحتاج القائمة إلى ذاكرة أقل'], ['At run time the type information is even gone (“type erasure”).', 'بل إن معلومات النوع تختفي أثناء التشغيل (type erasure).']),
        no(['The list is sorted automatically', 'تُرتَّب القائمة تلقائيًا'], ['Sorting is a separate step.', 'الترتيب خطوة مستقلة.']),
      ]),
      mcq(['What does `T` mean in `class Box<T>`?', 'ماذا يعني `T` في `class Box<T>`؟'], [
        no(['A class called T in the library', 'صنف اسمه T في المكتبة'], ['There is no such class.', 'لا يوجد صنف كهذا.']),
        yes(['A placeholder for a type that is chosen when the class is used', 'خانة لنوع يُختار عند استخدام الصنف'], ['In `Box<String>`, T is `String` throughout.', 'في `Box<String>` يكون T هو `String` في كل مكان.']),
        no(['The value `true`', 'القيمة `true`'], ['It stands for a type, not for a value.', 'يدل على نوع لا على قيمة.']),
      ]),
      bug('java', ['The program should print `true`. Repair the comparison.', 'يجب أن يطبع البرنامج `true`. أصلح المقارنة.'], `
import java.util.List;

public class Main {
    public static void main(String[] args) {
        List<Integer> a = List.of(500, 1);
        List<Integer> b = List.of(500, 2);
        System.out.println(a.get(0) == b.get(0));
    }
}
`, 7, '        System.out.println(a.get(0).equals(b.get(0)));', 'true', ['`get` returns `Integer` objects. For 500 they are two different ones, so `==` says `false`.', 'تعيد `get` كائنات `Integer`. وللعدد 500 هما كائنان مختلفان فتقول `==` القيمة `false`.']),
    ],
    src: ['ja-gen', 'ja-jls-conv'],
  },
} satisfies LessonFile;
