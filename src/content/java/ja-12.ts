import { type LessonFile, adv, bug, ex, fill, h, java, like, mcq, no, order, p, predict, reveal, sort, table, text, ul, vis, warn, write, yes } from '../dsl.ts';

const NO_FILES = ['The browser gives this page no access to your files, so the tracer cannot execute this program. The output shown comes from a run with JDK 25.', 'لا يمنح المتصفح هذه الصفحة وصولًا إلى ملفاتك فلا يستطيع المتتبّع تنفيذ هذا البرنامج. الإخراج المعروض من تشغيل فعلي بـ JDK 25.'] as const;
const NO_THREADS = ['The tracer follows a single thread, so it cannot execute this program. The output shown comes from runs with JDK 25.', 'يتابع المتتبّع خيطًا واحدًا فقط فلا يستطيع تنفيذ هذا البرنامج. الإخراج المعروض من تشغيل فعلي بـ JDK 25.'] as const;
const NO_JUNIT = ['JUnit is a separate library that is not part of Java. Try this in a project with Maven or Gradle.', 'JUnit مكتبة مستقلة ليست جزءًا من جافا. جرّب هذا في مشروع يستخدم Maven أو Gradle.'] as const;

export default {
  'ja-packages': {
    goal: ['You will find your way around projects with many files and get to know two short forms for special kinds of classes.', 'ستتنقل بسهولة في مشاريع كثيرة الملفات، وتتعرف على صيغتين مختصرتين لنوعين خاصين من الأصناف.'],
    blocks: [
      h('Packages', 'الحزم', 'optional'),
      p('A shop program soon has hundreds of classes. [[package|Packages]] bring order into this: they are folders for classes, and at the same time something like a surname. The first line of a file says which package it belongs to, and the folder has to match.', 'برنامج متجر سيضم سريعًا مئات الأصناف. تجلب [[package|الحزم]] النظام: هي مجلدات للأصناف وفي الوقت نفسه ما يشبه اسم العائلة. يقول السطر الأول من الملف إلى أي حزمة ينتمي، ويجب أن يطابقه المجلد.'),
      text(`src/
  com/shop/Main.java          package com.shop;
  com/shop/cart/Basket.java   package com.shop.cart;
  com/shop/cart/Item.java     package com.shop.cart;`),
      p('To use a class from another package, import it. Two files of this project:', 'لاستخدام صنف من حزمة أخرى استورده. وهذان ملفان من المشروع:'),
      text(`package com.shop.cart;

public class Basket {
    private int items;

    public void add() {
        items++;
    }

    public int size() {
        return items;
    }
}`, 'com/shop/cart/Basket.java'),
      text(`package com.shop;

import com.shop.cart.Basket;

public class Main {
    public static void main(String[] args) {
        Basket b = new Basket();
        b.add();
        System.out.println(b.size());
    }
}`, 'com/shop/Main.java'),
      ul(
        ['Everything in `java.lang` (`String`, `System`, `Math`) is imported automatically. For the rest you need a line, for example `import java.util.List;`.', 'كل ما في `java.lang` (مثل `String` و`System` و`Math`) مستورد تلقائيًا، وللبقية تحتاج إلى سطر مثل `import java.util.List;`.'],
        ['`import java.util.*;` makes all classes of the package available. This does not slow the program down.', '`import java.util.*;` يتيح كل أصناف الحزمة ولا يبطئ البرنامج.'],
        ['If no word such as `public` stands in front of a class or a method, it can only be seen inside its own package.', 'إذا لم تسبق الصنفَ أو الدالةَ كلمةٌ مثل `public` فلا يُرى إلا داخل حزمته.'],
        ['The names begin with a reversed web address (`com.google…`), so that two companies never collide.', 'تبدأ الأسماء بعنوان ويب معكوس (`com.google…`) حتى لا يتصادم اسما شركتين.'],
      ),
      p('In Python the file itself is the unit (a module), and a folder of modules is a package. In Java it is the class.', 'الوحدة في بايثون هي الملف نفسه (module)، ومجلد الوحدات حزمة. أما في جافا فالوحدة هي الصنف.'),

      h('Enums', 'التعدادات (Enums)', 'optional'),
      p('Some things have a fixed list of possible values: weekdays, playing cards, the state of an order. If you use texts for them, `"gren"` is as valid as `"green"`. An [[enum|enum]] lists the allowed values, and the compiler accepts nothing else.', 'لبعض الأشياء قائمة ثابتة من القيم: أيام الأسبوع أو أوراق اللعب أو حالة الطلب. إذا استخدمت لها نصوصًا فإن `"gren"` صالح مثل `"green"`. يسرد [[enum|التعداد (enum)]] القيم المسموحة ولا يقبل المترجم غيرها.'),
      java(`
enum Light { RED, YELLOW, GREEN }

public class Main {
    static String advice(Light l) {
        return switch (l) {
            case RED -> "stop";
            case YELLOW -> "get ready";
            case GREEN -> "go";
        };
    }

    public static void main(String[] args) {
        for (Light l : Light.values()) {
            System.out.println(l + ": " + advice(l));
        }
    }
}
`, 'RED: stop\nYELLOW: get ready\nGREEN: go', {
        notes: {
          1: ['Three values, and never a fourth.', 'ثلاث قيم ولا رابعة أبدًا.'],
          5: ['No `default` is needed: the compiler knows the complete list.', 'لا حاجة إلى `default`: يعرف المترجم القائمة كاملة.'],
          13: ['`values()` delivers all of them in order.', '`values()` تعيدها كلها بالترتيب.'],
        },
      }),
      p('This is where the compiler shows its strength. If somebody forgets a value, or adds a new one next year, every incomplete `switch` is reported:', 'وهنا تظهر قوة المترجم: إذا نسي أحد قيمة أو أضاف قيمة جديدة العام القادم بُلّغ عن كل `switch` ناقص:'),
      java(`
enum Light { RED, YELLOW, GREEN }

public class Main {
    public static void main(String[] args) {
        Light l = Light.RED;
        String s = switch (l) {
            case RED -> "stop";
            case GREEN -> "go";
        };
        System.out.println(s);
    }
}
`, '', { err: 'the switch expression does not cover all possible input values' }),
      p('An enum may also carry data. The values are real objects and are created by a constructor:', 'ويمكن للتعداد أن يحمل بيانات، فقيمه كائنات حقيقية ينشئها مُنشئ:'),
      java(`
enum Planet {
    MERCURY(88), EARTH(365), MARS(687);

    private final int days;

    Planet(int days) {
        this.days = days;
    }

    int birthdays(int daysLived) {
        return daysLived / days;
    }
}

public class Main {
    public static void main(String[] args) {
        int days = 20 * 365;
        for (Planet p : Planet.values()) {
            System.out.println(p + ": " + p.birthdays(days));
        }
    }
}
`, 'MERCURY: 82\nEARTH: 20\nMARS: 10', { notes: { 2: ['Days for one trip around the sun, rounded.', 'أيام الدورة الواحدة حول الشمس بالتقريب.'] } }),

      h('Records', 'السجلات (Records)', 'optional'),
      p('Many classes only hold data together: a point, an address, an order line. You would have to write fields, constructor, getters, `equals`, `hashCode` and `toString`, about forty lines without a single idea. A [[record|record]] says it in one:', 'كثير من الأصناف يجمع البيانات فقط: نقطة أو عنوان أو سطر من طلب. وستحتاج إلى كتابة الحقول والمُنشئ وgetters و`equals` و`hashCode` و`toString`، أي نحو أربعين سطرًا دون فكرة واحدة. يقولها [[record|السجل (record)]] في سطر واحد:'),
      java(`
record Point(int x, int y) {
    double distance() {
        return Math.sqrt(x * x + y * y);
    }
}

public class Main {
    public static void main(String[] args) {
        Point p = new Point(3, 4);
        System.out.println(p);
        System.out.println(p.x() + " " + p.distance());
        System.out.println(p.equals(new Point(3, 4)));
    }
}
`, 'Point[x=3, y=4]\n3 5.0\ntrue', {
        notes: {
          1: ['Fields, constructor, and everything else follow from this line.', 'الحقول والمُنشئ وكل ما عداهما تنتج من هذا السطر.'],
          2: ['Methods of your own are still possible.', 'ويمكنك إضافة دوالك.'],
          10: ['A readable text comes for free.', 'نص مقروء دون أي عمل.'],
          11: ['The getter is called `x()`, without `get`.', 'اسم دالة القراءة `x()` دون `get`.'],
          12: ['Compares the content, not the address.', 'تقارن المحتوى لا العنوان.'],
        },
      }),
      p('The fields of a record keep the values they were created with. Not even its own methods can change them:', 'تحتفظ حقول السجل بالقيم التي أُنشئ بها، ولا تستطيع حتى دواله نفسها تغييرها:'),
      java(`
record Point(int x, int y) {
    void moveRight() {
        x = x + 1;
    }
}

public class Main {
    public static void main(String[] args) {
        new Point(3, 4).moveRight();
    }
}
`, '', { err: 'cannot assign a value to final variable x' }),
      p('Instead, the method returns a new point: `Point moveRight() { return new Point(x + 1, y); }`. That sounds inconvenient, but it means that nobody can alter your data behind your back. (If a field holds a list, the list itself can still change, because the record holds only its address.)', 'بدلًا من ذلك تعيد الدالة نقطة جديدة: `Point moveRight() { return new Point(x + 1, y); }`. قد يبدو ذلك غير مريح لكنه يعني ألا يغيّر أحد بياناتك من وراء ظهرك. (وإذا كان أحد الحقول قائمة فالقائمة نفسها ما زالت قابلة للتغيير، لأن السجل لا يحمل إلا عنوانها.)'),
      p('Python knows both ideas too: `class Light(Enum)` and `@dataclass(frozen=True)`.', 'وتعرف بايثون الفكرتين أيضًا: `class Light(Enum)` و`@dataclass(frozen=True)`.'),
      ex(sort(['Which form fits best?', 'أي صيغة هي الأنسب؟'], ['enum', 'record', 'class'].map((x) => [x, x] as const), [
        [['The size of a T-shirt: S, M or L', 'مقاس القميص: S أو M أو L'], 0, ['A fixed, short list.', 'قائمة ثابتة وقصيرة.']],
        [['A pair of coordinates that never changes', 'زوج إحداثيات لا يتغير'], 1, ['Pure data.', 'بيانات صرفة.']],
        [['A bank account whose balance rises and falls', 'حساب بنكي يرتفع رصيده وينخفض'], 2, ['It has a state that changes and rules that protect it.', 'له حالة تتغير وقواعد تحميها.']],
        [['The state of an order: paid, sent, delivered', 'حالة الطلب: مدفوع أو مُرسل أو مُسلَّم'], 0, ['Exactly one of a few values.', 'قيمة واحدة من عدد قليل.']],
        [['A measured value with time and temperature', 'قياس يضم الوقت ودرجة الحرارة'], 1, ['It was measured and stays as it is.', 'قيس وسيبقى كما هو.']],
      ])),
    ],
    check: [
      mcq(['Where must a file with `package com.shop.cart;` be located?', 'أين يجب أن يوجد ملف فيه `package com.shop.cart;`؟'], [
        yes(['In the folder `com/shop/cart`', 'في المجلد `com/shop/cart`'], ['Each dot corresponds to one folder.', 'كل نقطة تقابل مجلدًا.']),
        no(['Anywhere, the line is only a comment', 'في أي مكان، فالسطر مجرد تعليق'], ['The line changes the full name of the class.', 'يغيّر السطر الاسم الكامل للصنف.']),
        no(['In a file called `com.shop.cart.java`', 'في ملف اسمه `com.shop.cart.java`'], ['The file is called like the class.', 'اسم الملف هو اسم الصنف.']),
      ]),
      predict('java', `
enum Size { SMALL, MEDIUM, LARGE }

record Shirt(String color, Size size) { }

public class Main {
    public static void main(String[] args) {
        Shirt a = new Shirt("blue", Size.LARGE);
        Shirt b = new Shirt("blue", Size.LARGE);
        System.out.println(a.size());
        System.out.println(a.equals(b) + " " + (a == b));
    }
}
`, 'LARGE\ntrue false', ['A record compares the content with `equals`. `==` still asks whether it is the same object, and here there are two.', 'يقارن السجل المحتوى بـ `equals`. أما `==` فتسأل كالعادة هل هو الكائن نفسه، وهنا كائنان.']),
      fill('java', ['Complete the program.', 'أكمل البرنامج.'], `
⟦0⟧ Day { SATURDAY, SUNDAY, MONDAY }

⟦1⟧ Meeting(String topic, Day day) { }

public class Main {
    public static void main(String[] args) {
        Meeting m = new Meeting("Planning", Day.SUNDAY);
        System.out.println(m.⟦2⟧() + " on " + m.day());
    }
}
`, [
        ['enum', ['A fixed list of values.', 'قائمة ثابتة من القيم.']],
        ['record', ['Data that belongs together.', 'بيانات ينتمي بعضها إلى بعض.']],
        ['topic', ['The reading method is called like the component.', 'دالة القراءة تحمل اسم المكوّن.']],
      ], 'Planning on SUNDAY'),
    ],
    src: ['ja-packages-doc', 'ja-records', 'ja-jls'],
  },

  'ja-lambdas': {
    goal: ['You will hand small functions over like ordinary values and process whole collections step by step without a loop.', 'ستمرر دوال صغيرة كأنها قيم عادية وتعالج مجموعات كاملة خطوة خطوة دون حلقة.'],
    blocks: [
      h('Lambda expressions', 'تعبيرات Lambda', 'optional'),
      p('Suppose you want to count: how many numbers are greater than 10? How many are even? The loop is the same both times, only the question is different. It would be nice to pass the **question** as an argument. That is possible with a [[lambda|lambda]]: a small function without a name.', 'لنفترض أنك تريد العد: كم عددًا أكبر من 10؟ وكم عددًا زوجيًا؟ الحلقة نفسها في الحالتين والسؤال وحده يختلف. سيكون جميلًا لو مرّرت **السؤال** كوسيط. هذا ممكن مع [[lambda|Lambda]]: دالة صغيرة بلا اسم.'),
      java(`
interface Question {
    boolean ask(int n);
}

public class Main {
    static int count(int[] numbers, Question q) {
        int hits = 0;
        for (int n : numbers) {
            if (q.ask(n)) {
                hits++;
            }
        }
        return hits;
    }

    public static void main(String[] args) {
        int[] data = {4, 7, 12, 15, 20};
        System.out.println(count(data, n -> n > 10));
        System.out.println(count(data, n -> n % 2 != 0));
    }
}
`, '3\n2', {
        notes: {
          1: ['An interface that asks for exactly **one** method is called a “functional interface”.', 'الواجهة التي تطلب دالة **واحدة** بالضبط تسمى «واجهة دالّية (functional interface)».'],
          9: ['Whatever was handed over is asked here.', 'هنا يُطرح السؤال المُمرَّر أيًا كان.'],
          18: ['Read: “n becomes n > 10”. Java creates an object that fulfils `Question`.', 'اقرأها: «n تصبح n > 10». تنشئ جافا كائنًا ينفّذ `Question`.'],
        },
      }),
      table(
        [['Notation', 'الكتابة'], ['Meaning', 'المعنى']],
        ['n -> n * 2', ['one parameter; the result is returned without `return`', 'مُعامل واحد، ويُعاد الناتج دون `return`']],
        ['(a, b) -> a + b', ['several parameters need brackets', 'عدة مُعاملات تحتاج إلى أقواس']],
        ['() -> 42', ['no parameter', 'دون مُعاملات']],
        ['n -> { int d = n * 2; return d; }', ['several statements: braces and `return`', 'عدة جمل: أقواس معقوفة و`return`']],
        ['String::length', ['a **method reference**: short for `s -> s.length()`', '**مرجع دالة (method reference)**: اختصار لـ `s -> s.length()`']],
      ),
      p('You seldom have to write the interface yourself. The library has ready-made ones, among them `Predicate<T>` (true or false), `Function<T, R>` (turns a T into an R) and `Comparator<T>` (which one comes first?). The last one makes sorting easy:', 'نادرًا ما تحتاج إلى كتابة الواجهة بنفسك، ففي المكتبة واجهات جاهزة منها `Predicate<T>` (صح أو خطأ) و`Function<T, R>` (تحوّل T إلى R) و`Comparator<T>` (أيهما أولًا؟). والأخيرة تسهّل الترتيب:'),
      java(`
import java.util.ArrayList;
import java.util.Comparator;
import java.util.List;

public class Main {
    public static void main(String[] args) {
        List<String> names = new ArrayList<>(List.of("Fatima", "Li", "Omar"));
        names.sort((a, b) -> a.length() - b.length());
        System.out.println(names);

        names.sort(Comparator.comparing(String::length).reversed());
        System.out.println(names);

        names.forEach(n -> System.out.print(n.charAt(0) + " "));
    }
}
`, '[Li, Omar, Fatima]\n[Fatima, Omar, Li]\nF O L', {
        notes: {
          8: ['A negative result means: `a` comes first.', 'ناتج سالب يعني: `a` أولًا.'],
          11: ['The same criterion in words, then turned around.', 'المعيار نفسه بالكلمات ثم معكوسًا.'],
        },
      }),
      warn('A lambda may use local variables from its surroundings only if they are never changed again. Otherwise the compiler refuses: `local variables referenced from a lambda expression must be final or effectively final`.', 'يجوز لـ Lambda استخدام متغيّرات محلية من محيطها فقط إذا لم تتغير بعد ذلك أبدًا، وإلا رفض المترجم: `local variables referenced from a lambda expression must be final or effectively final`.'),

      h('Streams', 'التدفقات (Streams)', 'optional'),
      p('A [[stream|stream]] sends the elements of a collection over a conveyor belt. At every station something happens: some are sorted out, others are changed. At the end, the result is collected.', 'يرسل [[stream|التدفق (stream)]] عناصر المجموعة على حزام ناقل، وفي كل محطة يحدث شيء: يُستبعد بعضها ويُغيَّر بعضها، وفي النهاية يُجمع الناتج.'),
      vis('flow-java'),
      java(`
import java.util.List;

public class Main {
    public static void main(String[] args) {
        List<String> guests = List.of("omar", "li", "fatima", "al", "noor");
        List<String> badges = guests.stream()
            .filter(g -> g.length() > 2)
            .map(g -> g.toUpperCase())
            .sorted()
            .toList();
        System.out.println(badges);
        System.out.println(guests);
    }
}
`, '[FATIMA, NOOR, OMAR]\n[omar, li, fatima, al, noor]', {
        notes: {
          6: ['`stream()` puts the elements on the belt.', '`stream()` تضع العناصر على الحزام.'],
          7: ['Station 1: lets only some through.', 'المحطة 1: تسمح بمرور بعضها فقط.'],
          8: ['Station 2: turns each one into something else.', 'المحطة 2: تحوّل كل عنصر إلى شيء آخر.'],
          10: ['The final station. Without it nothing runs at all: streams are “lazy”.', 'المحطة الأخيرة. ومن دونها لا يعمل شيء أبدًا: فالتدفقات «كسولة».'],
          12: ['The original list remains unchanged.', 'القائمة الأصلية لم تتغير.'],
        },
      }),
      p('In Python you would write this as a comprehension: `sorted(g.upper() for g in guests if len(g) > 2)`.', 'وفي بايثون تكتب ذلك بالصيغة المختصرة: `sorted(g.upper() for g in guests if len(g) > 2)`.'),
      p('There are special final stations for numbers and for grouping:', 'وتوجد محطات أخيرة خاصة بالأعداد وبالتجميع:'),
      java(`
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

record Sale(String city, int amount) { }

public class Main {
    public static void main(String[] args) {
        List<Sale> sales = List.of(
            new Sale("Cairo", 120), new Sale("Amman", 80), new Sale("Cairo", 50));

        int total = sales.stream().mapToInt(s -> s.amount()).sum();
        System.out.println("Total: " + total);

        String cities = sales.stream()
            .map(Sale::city)
            .distinct()
            .collect(Collectors.joining(", "));
        System.out.println("Cities: " + cities);

        Map<String, List<Sale>> byCity = sales.stream()
            .collect(Collectors.groupingBy(Sale::city));
        System.out.println("Sales in Cairo: " + byCity.get("Cairo").size());
    }
}
`, 'Total: 250\nCities: Cairo, Amman\nSales in Cairo: 2', { notes: { 12: ['`mapToInt` gives a stream of numbers. Only this one has `sum()` and `average()`.', 'تعطي `mapToInt` تدفق أعداد، ووحده يملك `sum()` و`average()`.'] } }),
      p('**Loop or stream?** Streams read well when you filter, transform and collect. A loop is clearer when several things happen per step, or when you want to stop in the middle. Both are good Java.', '**حلقة أم تدفق؟** التدفقات سهلة القراءة عند التصفية والتحويل والجمع. والحلقة أوضح عندما يحدث أكثر من شيء في كل خطوة أو عندما تريد التوقف في المنتصف. وكلاهما جافا جيدة.'),
      ex(order(['Build the chain: the squares of the even numbers, separated by spaces.', 'ركّب السلسلة: مربعات الأعداد الزوجية مفصولة بمسافات.'], [
        'String s = IntStream.rangeClosed(1, 6)',
        '    .filter(n -> n % 2 == 0)',
        '    .mapToObj(n -> String.valueOf(n * n))',
        '    .collect(Collectors.joining(" "));',
        'System.out.println(s);',
      ], ['First filter, while the elements are still numbers. After `mapToObj` they are texts, and `n % 2` would no longer be possible.', 'التصفية أولًا ما دامت العناصر أعدادًا. فبعد `mapToObj` تصبح نصوصًا ولا يعود `n % 2` ممكنًا.'], 'java', '4 16 36')),
    ],
    check: [
      mcq(['What does `(a, b) -> a * b` mean?', 'ماذا تعني `(a, b) -> a * b`؟'], [
        yes(['A function without a name that takes two values and returns their product', 'دالة بلا اسم تأخذ قيمتين وتعيد حاصل ضربهما'], ['On the left the parameters, on the right the result.', 'المُعاملات على اليسار والناتج على اليمين.']),
        no(['It multiplies a and b immediately', 'تضرب a في b فورًا'], ['Nothing is calculated yet. The function is only created.', 'لم يُحسب شيء بعد، بل أُنشئت الدالة فقط.']),
        no(['It checks whether a is smaller than b', 'تفحص هل a أصغر من b'], ['The arrow `->` is no comparison.', 'السهم `->` ليس مقارنة.']),
      ]),
      predict('java', `
import java.util.List;

public class Main {
    public static void main(String[] args) {
        List<Integer> n = List.of(1, 2, 3, 4, 5);
        System.out.println(n.stream().filter(x -> x > 2).map(x -> x * 10).toList());
        System.out.println(n.stream().filter(x -> x > 2).count());
    }
}
`, '[30, 40, 50]\n3', ['First 3, 4 and 5 are let through, then each is multiplied by ten. The second line only counts them.', 'أولًا تمر 3 و4 و5 ثم يُضرب كل منها في عشرة. والسطر الثاني يعدّها فقط.']),
      write('java', ['Print the sum of all prices above 10, using a stream: 70.', 'اطبع مجموع كل الأسعار الأكبر من 10 باستخدام تدفق: 70.'], `
import java.util.List;

public class Main {
    public static void main(String[] args) {
        List<Integer> prices = List.of(5, 30, 8, 40);

    }
}
`, `
import java.util.List;

public class Main {
    public static void main(String[] args) {
        List<Integer> prices = List.of(5, 30, 8, 40);
        int sum = prices.stream()
            .filter(p -> p > 10)
            .mapToInt(p -> p)
            .sum();
        System.out.println(sum);
    }
}
`, '70', ['`filter`, then `mapToInt(p -> p)`, then `sum()`.', '`filter` ثم `mapToInt(p -> p)` ثم `sum()`.'], ['`mapToInt` turns the `Integer` objects into plain numbers, because only a stream of numbers can calculate a sum.', 'تحوّل `mapToInt` كائنات `Integer` إلى أعداد بسيطة، لأن تدفق الأعداد وحده يستطيع حساب المجموع.']),
    ],
    src: ['ja-lambda', 'ja-stream'],
  },

  'ja-files-threads': {
    goal: ['You will keep data beyond the end of the program, and understand what happens when two things run at the same time.', 'ستحفظ البيانات إلى ما بعد انتهاء البرنامج، وتفهم ما يحدث عندما يعمل شيئان في الوقت نفسه.'],
    blocks: [
      h('File handling', 'التعامل مع الملفات', 'optional'),
      p('Variables vanish when the program ends. A file stays. The class `Files` does the work, and `Path` says where the file is.', 'تختفي المتغيّرات عند انتهاء البرنامج أما الملف فيبقى. يتولى الصنف `Files` العمل ويحدد `Path` مكان الملف.'),
      java(`
import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.StandardOpenOption;
import java.util.List;

public class Main {
    public static void main(String[] args) throws IOException {
        Path file = Path.of("notes.txt");

        Files.writeString(file, "buy milk\\ncall Mona\\n");
        Files.writeString(file, "learn Java\\n", StandardOpenOption.APPEND);

        List<String> lines = Files.readAllLines(file);
        System.out.println(lines.size() + " notes");
        for (String line : lines) {
            System.out.println("- " + line);
        }
        Files.delete(file);
    }
}
`, '3 notes\n- buy milk\n- call Mona\n- learn Java', {
        norun: NO_FILES,
        notes: {
          8: ['Disk full, no permission, no file: `IOException` is a checked exception, so Java insists on an answer.', 'قرص ممتلئ أو لا إذن أو لا ملف: `IOException` استثناء مفحوص فتصر جافا على جواب.'],
          11: ['Creates the file, or **overwrites** an old one.', 'تنشئ الملف أو **تستبدل** القديم.'],
          12: ['`APPEND`: add at the end instead.', '`APPEND`: الإضافة في النهاية بدلًا من ذلك.'],
          14: ['The whole file as a list of lines.', 'الملف كله كقائمة أسطر.'],
          19: ['Only so that the example leaves nothing behind.', 'فقط لكي لا يترك المثال شيئًا وراءه.'],
        },
      }),
      p('A missing file is an everyday case. Do not let the program die of it:', 'غياب الملف أمر يومي، فلا تدع البرنامج يموت بسببه:'),
      java(`
import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.NoSuchFileException;
import java.nio.file.Path;

public class Main {
    public static void main(String[] args) {
        try {
            String text = Files.readString(Path.of("missing.txt"));
            System.out.println(text);
        } catch (NoSuchFileException e) {
            System.out.println("No such file: " + e.getMessage());
        } catch (IOException e) {
            System.out.println("Could not read: " + e.getMessage());
        }
    }
}
`, 'No such file: missing.txt', { norun: NO_FILES }),
      p('For very large files, `Files.lines(path)` delivers the lines one after the other as a stream, so the whole file never has to fit into memory. Put it in `try (…)`, so that the file is closed at the end.', 'وللملفات الكبيرة جدًا تعطي `Files.lines(path)` الأسطر واحدًا بعد آخر كتدفق، فلا يلزم أن يتسع الملف كله في الذاكرة. ضعها داخل `try (…)` ليُغلق الملف في النهاية.'),

      h('Basic multithreading', 'أساسيات تعدد الخيوط', 'optional'),
      p('A [[thread|thread]] is one sequence of steps through the program. So far you have had exactly one. With several, a program can load a picture **while** it reacts to your clicks, or spread a large calculation over several processor cores.', '[[thread|الخيط (thread)]] تسلسل واحد من الخطوات عبر البرنامج، وكان لديك حتى الآن واحد بالضبط. ومع عدة خيوط يستطيع البرنامج تحميل صورة **بينما** يستجيب لنقراتك، أو توزيع حساب كبير على عدة أنوية في المعالج.'),
      java(`
public class Main {
    static long sum(int from, int to) {
        long s = 0;
        for (int i = from; i <= to; i++) {
            s += i;
        }
        return s;
    }

    public static void main(String[] args) throws InterruptedException {
        long[] part = new long[2];
        Thread a = new Thread(() -> part[0] = sum(1, 500_000));
        Thread b = new Thread(() -> part[1] = sum(500_001, 1_000_000));
        a.start();
        b.start();
        a.join();
        b.join();
        System.out.println(part[0] + part[1]);
    }
}
`, '500000500000', {
        norun: NO_THREADS,
        notes: {
          12: ['A thread receives its work as a lambda. Nothing is running yet.', 'يستلم الخيط عمله كـ Lambda، ولا شيء يعمل بعد.'],
          14: ['`start()` starts it and returns at once. Both now work side by side.', '`start()` تبدأه وتعود فورًا، والآن يعمل الاثنان جنبًا إلى جنب.'],
          16: ['`join()` waits until the thread is finished.', '`join()` تنتظر حتى ينتهي الخيط.'],
          18: ['Each thread wrote into its own place, so nothing got mixed up.', 'كتب كل خيط في مكانه الخاص فلم يختلط شيء.'],
        },
      }),
      p('It becomes dangerous when two threads change **the same** variable. Two threads each count to one million here, so 2,000,000 should come out:', 'ويصبح الأمر خطرًا عندما يغيّر خيطان المتغيّر **نفسه**. هنا يعد كل من الخيطين إلى مليون، فيجب أن يكون الناتج 2000000:'),
      java(`
public class Main {
    static int visits = 0;

    static void count() {
        for (int i = 0; i < 1_000_000; i++) {
            visits++;
        }
    }

    public static void main(String[] args) throws InterruptedException {
        Thread a = new Thread(() -> count());
        Thread b = new Thread(() -> count());
        a.start();
        b.start();
        a.join();
        b.join();
        System.out.println(visits);
    }
}
`, undefined, { norun: NO_THREADS }),
      p('Three runs of exactly this program on our computer: **1037685**, **1201048**, **1205152**. Wrong every time, and differently every time. The reason: `visits++` is not one step but three (read, add, write). If both read the same value, one of the two additions is lost. This is called a **race condition**.', 'ثلاث مرات تشغيل لهذا البرنامج نفسه على حاسوبنا: **1037685** و**1201048** و**1205152**. خطأ في كل مرة ومختلف في كل مرة. والسبب أن `visits++` ليست خطوة واحدة بل ثلاث (قراءة ثم جمع ثم كتابة). فإذا قرأ الخيطان القيمة نفسها ضاعت إحدى الزيادتين. يسمى هذا **حالة تسابق (race condition)**.'),
      vis('threads'),
      p('The remedy is a lock. A `synchronized` method lets only one thread in at a time. For a simple counter there is also the ready-made `AtomicInteger`:', 'والعلاج قفل: الدالة المعرّفة بـ `synchronized` لا تُدخل إلا خيطًا واحدًا في كل مرة. وللعدّاد البسيط يوجد `AtomicInteger` جاهزًا:'),
      java(`
public class Main {
    static int visits = 0;

    static synchronized void visit() {
        visits++;
    }

    static void count() {
        for (int i = 0; i < 1_000_000; i++) {
            visit();
        }
    }

    public static void main(String[] args) throws InterruptedException {
        Thread a = new Thread(() -> count());
        Thread b = new Thread(() -> count());
        a.start();
        b.start();
        a.join();
        b.join();
        System.out.println(visits);
    }
}
`, '2000000', { norun: NO_THREADS }),
      like('Two people write into the same shopping list at the same time. Both read “3 eggs”, both want one more, both write “4”. With one pen that is handed over, this cannot happen.', 'شخصان يكتبان في قائمة تسوّق واحدة في الوقت نفسه. يقرأ كلاهما «3 بيضات» ويريد كل منهما واحدة إضافية فيكتبان «4». ومع قلم واحد يتناوبان عليه لا يحدث ذلك.'),
      adv('In practice you rarely create threads yourself. An `ExecutorService` manages a team of them, and since Java 21 there are **virtual threads**, so light that a server can have hundreds of thousands. In Python the standard interpreter lets only one thread execute Python code at a time (the GIL); since version 3.14 there is also an officially supported build without this limit.', 'عمليًا نادرًا ما تنشئ الخيوط بنفسك. يدير `ExecutorService` فريقًا منها، ومنذ جافا 21 توجد **خيوط افتراضية (virtual threads)** خفيفة إلى حد أن الخادم يستطيع تشغيل مئات الآلاف منها. وفي بايثون لا يسمح المفسّر المعتاد إلا لخيط واحد بتنفيذ شيفرة بايثون في كل لحظة (GIL)، ومنذ الإصدار 3.14 توجد أيضًا نسخة مدعومة رسميًا دون هذا القيد.'),
    ],
    check: [
      mcq(['What does `Files.writeString(path, "x")` do if the file already exists?', 'ماذا تفعل `Files.writeString(path, "x")` إذا كان الملف موجودًا؟'], [
        yes(['It replaces the old content', 'تستبدل المحتوى القديم'], ['If you want to add something, pass `StandardOpenOption.APPEND`.', 'للإضافة مرّر `StandardOpenOption.APPEND`.']),
        no(['It adds the text at the end', 'تضيف النص في النهاية'], ['Only with `APPEND`.', 'فقط مع `APPEND`.']),
        no(['It throws an exception', 'ترمي استثناءً'], ['Only with the option `CREATE_NEW`.', 'فقط مع الخيار `CREATE_NEW`.']),
      ]),
      mcq(['Why does the counter without `synchronized` show too small a number?', 'لماذا يعرض العدّاد دون `synchronized` رقمًا أصغر من الصحيح؟'], [
        no(['One thread is slower', 'أحد الخيطين أبطأ'], ['Speed plays no role, `join` waits for both.', 'السرعة لا دور لها، فـ `join` تنتظر الاثنين.']),
        yes(['Both threads sometimes read the same old value, and one step is lost', 'يقرأ الخيطان أحيانًا القيمة القديمة نفسها فتضيع خطوة'], ['`visits++` consists of reading, adding and writing.', '`visits++` تتكون من قراءة وجمع وكتابة.']),
        no(['`int` is too small for 2,000,000', '`int` أصغر من أن يتسع لـ 2000000'], ['`int` reaches beyond two billion.', 'يصل `int` إلى أكثر من ملياري.']),
      ]),
      order(['Put the life of a thread in order.', 'رتّب حياة الخيط.'], [
        ['Create it with its work: `new Thread(…)`', 'إنشاؤه مع عمله: `new Thread(…)`'],
        ['`start()`: it begins to run', '`start()`: يبدأ العمل'],
        ['`join()`: wait until it is finished', '`join()`: الانتظار حتى ينتهي'],
        ['Use the result', 'استخدام الناتج'],
      ], ['If you read the result before `join()`, it may not be there yet.', 'إذا قرأت الناتج قبل `join()` فقد لا يكون جاهزًا بعد.']),
    ],
    src: ['ja-io', 'ja-thread', 'py-gil'],
  },

  'ja-testing': {
    goal: ['You will let the computer check your code, so that you can change it later without fear.', 'ستجعل الحاسوب يفحص شيفرتك لتستطيع تغييرها لاحقًا دون خوف.'],
    blocks: [
      h('Basic testing', 'أساسيات الاختبار', 'optional'),
      p('Up to now you have run a program and looked at the output yourself. That works once. But you would have to look at **everything** again after every change. A [[test|test]] is a piece of code that does the looking: it calls a method with a known input and compares the result with what you expect.', 'حتى الآن كنت تشغّل البرنامج وتنظر إلى الإخراج بنفسك. ينجح هذا مرة، لكن عليك إعادة النظر في **كل شيء** بعد كل تغيير. [[test|الاختبار]] شيفرة تنظر بدلًا منك: تستدعي دالة بإدخال معروف وتقارن الناتج بما تتوقعه.'),
      p('The idea needs no library. Whoever pays 100 or more is supposed to get 10 off:', 'لا تحتاج الفكرة إلى مكتبة. من يدفع 100 أو أكثر يجب أن يحصل على خصم 10:'),
      java(`
public class Main {
    static int discount(int price) {
        if (price > 100) {
            return price - 10;
        }
        return price;
    }

    static void check(String name, int expected, int actual) {
        if (expected == actual) {
            System.out.println("ok    " + name);
        } else {
            System.out.println("FAIL  " + name + ": expected " + expected + ", got " + actual);
        }
    }

    public static void main(String[] args) {
        check("small price", 50, discount(50));
        check("large price", 140, discount(150));
        check("exactly 100", 90, discount(100));
    }
}
`, 'ok    small price\nok    large price\nFAIL  exactly 100: expected 90, got 100', {
        notes: {
          3: ['Here is the mistake: `>` instead of `>=`.', 'هنا الخطأ: `>` بدل `>=`.'],
          20: ['Only the test exactly on the border finds it.', 'لا يكشفه إلا الاختبار عند الحد بالضبط.'],
        },
      }),
      p('Good test values are therefore: a normal case, the values **on** and right next to each border, and nonsense (0, negative, empty).', 'لذلك أفضل قيم الاختبار: حالة عادية، والقيم **عند** كل حد وبجواره مباشرة، والقيم العبثية (0 أو سالبة أو فارغة).'),
      p('In real projects a library takes over the comparing, counting and reporting. In Java this is almost always **JUnit**. A test is a method with the mark `@Test`:', 'وفي المشاريع الحقيقية تتولى مكتبة المقارنة والعد والتقرير، وهي في جافا **JUnit** دائمًا تقريبًا. والاختبار دالة تحمل العلامة `@Test`:'),
      java(`
import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;

import org.junit.jupiter.api.Test;

class ShopTest {
    @Test
    void discountStartsAtExactly100() {
        assertEquals(90, Shop.discount(100));
    }

    @Test
    void smallPricesStayTheSame() {
        assertEquals(99, Shop.discount(99));
    }

    @Test
    void negativePricesAreRefused() {
        assertThrows(IllegalArgumentException.class, () -> Shop.discount(-5));
    }
}
`, undefined, {
        norun: NO_JUNIT,
        file: 'src/test/java/ShopTest.java',
        notes: {
          1: ['`import static`: you may write `assertEquals` without the class name.', '`import static`: تكتب `assertEquals` دون اسم الصنف.'],
          7: ['JUnit looks for this mark and calls the method itself. No `main` is needed.', 'يبحث JUnit عن هذه العلامة ويستدعي الدالة بنفسه. لا حاجة إلى `main`.'],
          8: ['The name says what is supposed to be true. It appears in the report.', 'يقول الاسم ما ينبغي أن يكون صحيحًا، ويظهر في التقرير.'],
          9: ['First what you expect, then what really comes out.', 'أولًا ما تتوقعه ثم ما يخرج فعلًا.'],
          19: ['Passes only if exactly this exception is thrown.', 'ينجح فقط إذا رُمي هذا الاستثناء بالذات.'],
        },
      }),
      ul(
        ['Tests live in their own folder, `src/test/java`, and are not delivered with the finished program.', 'توضع الاختبارات في مجلد خاص `src/test/java` ولا تُسلَّم مع البرنامج النهائي.'],
        ['In IntelliJ IDEA, Eclipse or VS Code you start them with a click. With Maven the command is `mvn test`, with Gradle `gradle test`.', 'تشغّلها بنقرة في IntelliJ IDEA أو Eclipse أو VS Code. ومع Maven الأمر `mvn test` ومع Gradle الأمر `gradle test`.'],
        ['The current version, JUnit 6, needs Java 17 or newer.', 'يحتاج الإصدار الحالي JUnit 6 إلى جافا 17 أو أحدث.'],
      ),
      like('Tests are like the smoke detectors in a house. Most of the time they hang there quietly. But when something starts to burn at night, you know at once, and in which room.', 'الاختبارات مثل أجهزة كشف الدخان في البيت. هي صامتة معظم الوقت، لكن إذا بدأ حريق ليلًا علمت فورًا وفي أي غرفة.'),
      reveal(['You find a mistake that no test has noticed. What should you do first?', 'وجدت خطأ لم يلاحظه أي اختبار. ماذا تفعل أولًا؟'], ['Write a test that fails because of this mistake. Then repair the code until the test passes. In this way you know that the repair works, and the mistake can never come back unnoticed.', 'اكتب اختبارًا يفشل بسبب هذا الخطأ ثم أصلح الشيفرة حتى ينجح. هكذا تعلم أن الإصلاح ناجح ولا يعود الخطأ دون أن يلاحظه أحد.']),
      ex(bug('java', ['The test reports a failure. The rule is: from 18 on, the full price applies. Which line of the program is wrong?', 'يبلغ الاختبار عن فشل. القاعدة: من 18 عامًا يُطبق السعر الكامل. أي سطر في البرنامج خاطئ؟'], `
public class Main {
    static int ticket(int age) {
        if (age <= 18) {
            return 5;
        }
        return 9;
    }

    public static void main(String[] args) {
        int actual = ticket(18);
        System.out.println(actual == 9 ? "ok" : "FAIL: got " + actual);
    }
}
`, 3, '        if (age < 18) {', 'ok', ['With `<=`, an 18-year-old still counted as a child. Never repair the test to make it green, unless the test itself is wrong.', 'مع `<=` كان من عمره 18 يُحسب طفلًا. لا تعدّل الاختبار لينجح إلا إذا كان الاختبار نفسه خاطئًا.'])),
    ],
    check: [
      mcq(['A rule says: free delivery from 50 on. Which values test the border best?', 'تقول القاعدة: التوصيل مجاني ابتداءً من 50. أي القيم تختبر الحد أفضل؟'], [
        no(['10 and 1000', '10 و1000'], ['Both are far away from the border. `>` and `>=` give the same result for them.', 'كلتاهما بعيدة عن الحد، و`>` و`>=` تعطيان لهما الناتج نفسه.']),
        yes(['49 and 50', '49 و50'], ['Right next to the border and on it. This is where mistakes hide.', 'بجوار الحد وعنده تمامًا، وهناك تختبئ الأخطاء.']),
        no(['50 and 51', '50 و51'], ['Both are on the same side. The test would not notice if delivery were always free.', 'كلتاهما في الجهة نفسها، ولن يلاحظ الاختبار لو كان التوصيل مجانيًا دائمًا.']),
      ]),
      mcq(['In `assertEquals(90, discount(100))`, what is the 90?', 'في `assertEquals(90, discount(100))` ما هي 90؟'], [
        yes(['The expected result', 'الناتج المتوقع'], ['It is worked out by hand from the rule, not copied from the program.', 'تُحسب يدويًا من القاعدة ولا تُنسخ من البرنامج.']),
        no(['The input', 'الإدخال'], ['The input is 100.', 'الإدخال هو 100.']),
        no(['The number of the test', 'رقم الاختبار'], ['Tests have names, not numbers.', 'للاختبارات أسماء لا أرقام.']),
      ]),
      write('java', ['Repair nothing here, but write the missing test calls: check that `max(3, 8)` gives 8 and that `max(5, 5)` gives 5.', 'لا تصلح شيئًا هنا بل اكتب استدعاءات الاختبار الناقصة: تأكد أن `max(3, 8)` تعطي 8 وأن `max(5, 5)` تعطي 5.'], `
public class Main {
    static int max(int a, int b) {
        return a > b ? a : b;
    }

    static void check(int expected, int actual) {
        System.out.println(expected == actual ? "ok" : "FAIL");
    }

    public static void main(String[] args) {

    }
}
`, `
public class Main {
    static int max(int a, int b) {
        return a > b ? a : b;
    }

    static void check(int expected, int actual) {
        System.out.println(expected == actual ? "ok" : "FAIL");
    }

    public static void main(String[] args) {
        check(8, max(3, 8));
        check(5, max(5, 5));
    }
}
`, 'ok\nok', ['Call `check` with the expected value and the call of `max`.', 'استدعِ `check` بالقيمة المتوقعة واستدعاء `max`.'], ['Equal numbers are a border case, so they deserve a test of their own.', 'تساوي العددين حالة حدية تستحق اختبارًا خاصًا.']),
    ],
    src: ['l-junit'],
  },
} satisfies LessonFile;
