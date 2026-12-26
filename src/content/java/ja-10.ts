import { type LessonFile, adv, ex, fill, h, java, like, mcq, no, ol, p, predict, table, text, trace, vis, warn, write, yes } from '../dsl.ts';

export default {
  'ja-exceptions': {
    goal: ['You will read an error report calmly, catch foreseeable errors, and keep a program running.', 'ستقرأ تقرير الخطأ بهدوء، وتلتقط الأخطاء المتوقعة، وتُبقي البرنامج يعمل.'],
    blocks: [
      h('Exceptions', 'الاستثناءات'),
      p('You now know two moments at which Java complains. **Before** the start, the compiler reports what is wrongly written. **While running**, something may happen that cannot be continued with: a division by zero, a missing file, a letter where a number was expected. Then Java creates an [[exception|exception]], an object that describes the problem, and looks for somebody who can deal with it. If nobody is found, the program ends with a report:', 'تعرف الآن لحظتين تعترض فيهما جافا. **قبل** البدء يبلغ المترجم عما كُتب خطأ. و**أثناء التشغيل** قد يحدث ما لا يمكن المتابعة معه: قسمة على صفر أو ملف غير موجود أو حرف في مكان عدد. عندها تنشئ جافا [[exception|استثناءً]]، وهو كائن يصف المشكلة، وتبحث عمن يتعامل معه. وإذا لم تجد أحدًا انتهى البرنامج بتقرير:'),
      java(`
public class Main {
    static int share(int candies, int children) {
        return candies / children;
    }

    public static void main(String[] args) {
        System.out.println(share(12, 4));
        System.out.println(share(12, 0));
        System.out.println("Never reached");
    }
}
`, '3', { err: 'java.lang.ArithmeticException: / by zero' }),
      p('In the terminal the report looks like this. It is called a **stack trace**:', 'ويبدو التقرير في الطرفية هكذا، ويسمى **stack trace** (تتبع المكدّس):'),
      text(`Exception in thread "main" java.lang.ArithmeticException: / by zero
	at Main.share(Main.java:3)
	at Main.main(Main.java:8)`),
      ol(
        ['**First line:** what happened. The kind (`ArithmeticException`) and a short explanation.', '**السطر الأول:** ماذا حدث. النوع (`ArithmeticException`) وشرح قصير.'],
        ['**Second line:** where. In the method `share`, line 3.', '**السطر الثاني:** أين. في الدالة `share` السطر 3.'],
        ['**The lines below:** who called it. `main`, line 8. The cause is often here, because that is where the 0 comes from.', '**الأسطر التالية:** من استدعاها. `main` في السطر 8. وكثيرًا ما يكون السبب هنا، فمن هنا جاء الصفر.'],
      ),
      p('(In Python the order is reversed: there the actual error is at the bottom.)', '(الترتيب معكوس في بايثون: الخطأ نفسه هناك في الأسفل.)'),

      h('try', 'try'),
      p('Code that may go wrong goes into a `try` block. If an exception occurs in it, Java leaves the block **immediately**. The remaining lines are skipped.', 'الشيفرة التي قد تفشل توضع في جزء `try`. وإذا حدث فيه استثناء غادرته جافا **فورًا** وتجاوزت الأسطر المتبقية.'),
      h('catch', 'catch'),
      p('The `catch` block says which kind of exception it can handle and what to do then. Afterwards the program continues normally.', 'ويقول جزء `catch` أي نوع من الاستثناءات يستطيع التعامل معه وماذا يفعل، ثم يتابع البرنامج طبيعيًا.'),
      trace('ja-try', 'java', `
public class Main {
    static int toNumber(String text) {
        try {
            int n = Integer.parseInt(text);
            return n;
        } catch (NumberFormatException e) {
            System.out.println("Not a number: " + text);
            return 0;
        }
    }

    public static void main(String[] args) {
        int sum = toNumber("40") + toNumber("two");
        System.out.println(sum);
    }
}
`, {
        notes: {
          4: ['With "two" this line fails, and line 5 is skipped.', 'مع "two" يفشل هذا السطر ويُتجاوز السطر 5.'],
          6: ['`e` is the exception object. `e.getMessage()` gives its explanation.', '`e` هو كائن الاستثناء، وتعطي `e.getMessage()` شرحه.'],
          14: ['The program is still alive.', 'البرنامج ما زال يعمل.'],
        },
      }),
      p('Try it with different inputs and follow which way the program takes:', 'جرّب بإدخالات مختلفة وتابع أي طريق يسلكه البرنامج:'),
      vis('error-java'),
      p('Several `catch` blocks may follow each other. The first suitable one is used. That is why the special ones come first and the general ones last. `Exception` is the parent of almost all others and fits nearly everything. The compiler refuses the wrong order:', 'يمكن أن تتتابع عدة أجزاء `catch` ويُستخدم أول ما يناسب، لذلك يأتي الخاص أولًا والعام أخيرًا. `Exception` أب لكل البقية تقريبًا ويناسب كل شيء تقريبًا. ويرفض المترجم الترتيب الخاطئ:'),
      java(`
public class Main {
    public static void main(String[] args) {
        try {
            System.out.println(10 / 0);
        } catch (Exception e) {
            System.out.println("Something went wrong");
        } catch (ArithmeticException e) {
            System.out.println("Division by zero");
        }
    }
}
`, '', { err: 'exception ArithmeticException has already been caught' }),

      h('finally', 'finally'),
      p('What stands in `finally` runs **in every case**: with or without an error, even after a `return`. It is meant for tidying up, such as closing a connection.', 'ما يوضع في `finally` يُنفَّذ **في كل الأحوال**: بخطأ أو دونه، وحتى بعد `return`. وهو مخصص للترتيب بعد العمل مثل إغلاق اتصال.'),
      java(`
public class Main {
    static void open(String door) {
        System.out.println("Light on");
        try {
            if (door.isEmpty()) {
                throw new IllegalStateException("no door");
            }
            System.out.println("Inside: " + door);
        } catch (IllegalStateException e) {
            System.out.println("Problem: " + e.getMessage());
        } finally {
            System.out.println("Light off");
        }
    }

    public static void main(String[] args) {
        open("kitchen");
        open("");
    }
}
`, 'Light on\nInside: kitchen\nLight off\nLight on\nProblem: no door\nLight off'),
      warn('Never write an empty `catch` block. The error is then still there, but nobody learns of it, and the search will later take hours. At the very least print a message.', 'لا تكتب أبدًا جزء `catch` فارغًا. يبقى الخطأ موجودًا دون أن يعلم به أحد، وسيستغرق البحث عنه ساعات لاحقًا. اطبع رسالة على الأقل.'),
      ex(predict('java', `
public class Main {
    public static void main(String[] args) {
        try {
            System.out.println("A");
            int[] a = {1, 2};
            System.out.println(a[2]);
            System.out.println("B");
        } catch (ArrayIndexOutOfBoundsException e) {
            System.out.println("C");
        } finally {
            System.out.println("D");
        }
        System.out.println("E");
    }
}
`, 'A\nC\nD\nE', ['`a[2]` does not exist, so B is skipped. After C comes D in every case, and then the program continues normally with E.', '`a[2]` غير موجود فيُتجاوز B. بعد C يأتي D في كل الأحوال ثم يتابع البرنامج طبيعيًا مع E.'])),
      adv('For things that have to be closed there is a shorter form: `try (Scanner in = new Scanner(file)) { … }`. At the end of the block Java closes them by itself, even after an error. This is called “try-with-resources” and corresponds to `with` in Python.', 'للأشياء التي يجب إغلاقها توجد صيغة أقصر: `try (Scanner in = new Scanner(file)) { … }`. في نهاية الجزء تغلقها جافا بنفسها حتى بعد خطأ. تسمى try-with-resources وتقابل `with` في بايثون.'),
    ],
    check: [
      mcq(['Which line of a stack trace says where the error occurred?', 'أي سطر في stack trace يحدد مكان وقوع الخطأ؟'], [
        yes(['The first line that begins with `at`', 'أول سطر يبدأ بـ `at`'], ['It names method, file and line number. The lines below show how the program got there.', 'يذكر الدالة والملف ورقم السطر، والأسطر التي تحته تبيّن كيف وصل البرنامج إلى هناك.']),
        no(['The last line', 'السطر الأخير'], ['In Java the beginning of the chain is at the bottom, usually `main`.', 'في جافا يكون أول السلسلة في الأسفل، وهو `main` عادة.']),
        no(['None, you have to search', 'لا شيء، عليك البحث'], ['Fortunately it is written there quite precisely.', 'لحسن الحظ المكان مكتوب بدقة.']),
      ]),
      fill('java', ['If the text is not a number, the program should print `oops`.', 'إذا لم يكن النص عددًا فعلى البرنامج أن يطبع `oops`.'], `
public class Main {
    public static void main(String[] args) {
        ⟦0⟧ {
            System.out.println(Integer.parseInt("abc"));
        } ⟦1⟧ (NumberFormatException e) {
            System.out.println("oops");
        }
    }
}
`, [
        ['try', ['The risky part.', 'الجزء المحفوف بالخطر.']],
        ['catch', ['Python writes `except` here.', 'تكتب بايثون هنا `except`.']],
      ], 'oops'),
      mcq(['Which error should you **not** catch but repair?', 'أي خطأ يجب ألا تلتقطه بل **تصلحه**؟'], [
        no(['The user types letters instead of digits', 'يكتب المستخدم حروفًا بدل الأرقام'], ['You cannot prevent that. Catch it and ask again.', 'لا يمكنك منع ذلك. التقطه واسأل من جديد.']),
        no(['The network connection breaks down', 'ينقطع الاتصال بالشبكة'], ['Foreseeable, and not the fault of your program.', 'متوقع وليس خطأ برنامجك.']),
        yes(['A loop runs one step too far through an array', 'حلقة تتجاوز نهاية المصفوفة بخطوة'], ['That is a mistake in the program. Catching it would only hide it.', 'هذا خطأ في البرنامج، والتقاطه يخفيه فقط.']),
      ]),
    ],
    src: ['ja-exc', 'ja-jls'],
  },

  'ja-throw': {
    goal: ['You will report problems yourself, understand why Java sometimes forces you to handle them, and create exceptions with a name of their own.', 'ستبلّغ عن المشكلات بنفسك، وتفهم لماذا تجبرك جافا أحيانًا على التعامل معها، وتنشئ استثناءات باسم خاص.'],
    blocks: [
      h('throw', 'throw'),
      p('A method that receives impossible values should not silently calculate nonsense. With `throw` it stops and says what is wrong. The caller then decides what to do.', 'الدالة التي تتلقى قيمًا مستحيلة لا ينبغي أن تحسب هراءً بصمت. مع `throw` تتوقف وتقول ما الخطأ، ثم يقرر المستدعي ما يفعله.'),
      java(`
public class Main {
    static double average(int[] values) {
        if (values.length == 0) {
            throw new IllegalArgumentException("no values given");
        }
        double sum = 0;
        for (int v : values) {
            sum += v;
        }
        return sum / values.length;
    }

    public static void main(String[] args) {
        System.out.println(average(new int[]{4, 5}));
        try {
            System.out.println(average(new int[]{}));
        } catch (IllegalArgumentException e) {
            System.out.println("Error: " + e.getMessage());
        }
    }
}
`, '4.5\nError: no values given', {
        notes: {
          4: ['`new` creates the exception object, `throw` sends it off. The method ends here at once.', '`new` تنشئ كائن الاستثناء و`throw` ترسله، وتنتهي الدالة هنا فورًا.'],
          16: ['Without the check, 0.0 / 0 would give the strange value `NaN`, and the error would only show much later.', 'من دون الفحص ستعطي 0.0 / 0 القيمة الغريبة `NaN` ولن يظهر الخطأ إلا بعد وقت طويل.'],
        },
      }),
      table(
        [['Exception', 'الاستثناء'], ['Use it when…', 'استخدمه عندما…']],
        ['IllegalArgumentException', ['an argument makes no sense', 'يكون الوسيط غير منطقي']],
        ['IllegalStateException', ['the object is not ready for this call', 'لا يكون الكائن جاهزًا لهذا الاستدعاء']],
        ['UnsupportedOperationException', ['this is not possible here', 'تكون العملية غير ممكنة هنا']],
      ),

      h('throws', 'throws'),
      p('Java distinguishes two groups. **Unchecked** exceptions (children of `RuntimeException`) are mostly mistakes in the program. You may catch them, but you do not have to. **Checked** exceptions (such as `IOException` when working with files) are problems that can hit even a perfect program. With these the compiler insists: either you catch them, or you write `throws` in the head and pass the responsibility on.', 'تميّز جافا مجموعتين. الاستثناءات **غير المفحوصة (unchecked)** (أبناء `RuntimeException`) أخطاء في البرنامج غالبًا، ويمكنك التقاطها دون إلزام. والاستثناءات **المفحوصة (checked)** (مثل `IOException` عند العمل مع الملفات) مشكلات قد تصيب حتى البرنامج المثالي. ومعها يصر المترجم: إما أن تلتقطها أو تكتب `throws` في رأس الدالة وتمرر المسؤولية.'),
      java(`
public class Main {
    static void check(int age) {
        if (age < 0) {
            throw new Exception("impossible age");
        }
    }

    public static void main(String[] args) {
        check(-3);
    }
}
`, '', { err: 'unreported exception Exception; must be caught or declared to be thrown' }),
      p('With `throws` the warning becomes part of the method. Everyone who calls it now sees that something may happen:', 'ومع `throws` يصبح التحذير جزءًا من الدالة، فيرى كل من يستدعيها أن شيئًا قد يحدث:'),
      java(`
public class Main {
    static void check(int age) throws Exception {
        if (age < 0) {
            throw new Exception("impossible age");
        }
        System.out.println("Age " + age + " is fine");
    }

    public static void main(String[] args) {
        try {
            check(30);
            check(-3);
        } catch (Exception e) {
            System.out.println("Caught: " + e.getMessage());
        }
    }
}
`, 'Age 30 is fine\nCaught: impossible age'),
      p('`throw` and `throws` look alike but do different things: `throw` **does** it, `throws` only **announces** it.', '`throw` و`throws` متشابهتان لكن عملهما مختلف: `throw` **تفعل** و`throws` **تعلن** فقط.'),
      like('Checked exceptions are like the warning notice on a medicine: the manufacturer has to print it, and you have to deal with it before you take it. Python has no such duty. There, all exceptions are unchecked.', 'الاستثناءات المفحوصة مثل التحذير على الدواء: على الشركة طباعته وعليك التعامل معه قبل تناوله. ولا يوجد إلزام كهذا في بايثون، فكل الاستثناءات فيها غير مفحوصة.'),

      h('Custom exceptions', 'الاستثناءات المخصصة'),
      p('For the rules of your own program, a type of its own is worthwhile. Then it can be caught by name and can carry extra data.', 'لقواعد برنامجك الخاصة يستحق الأمر نوعًا مستقلًا، فيمكن التقاطه باسمه ويستطيع حمل بيانات إضافية.'),
      java(`
class NotEnoughMoneyException extends Exception {
    private final double missing;

    NotEnoughMoneyException(double missing) {
        super("short by " + missing);
        this.missing = missing;
    }

    double getMissing() {
        return missing;
    }
}

class Wallet {
    private double money = 20;

    void pay(double price) throws NotEnoughMoneyException {
        if (price > money) {
            throw new NotEnoughMoneyException(price - money);
        }
        money -= price;
        System.out.println("Paid " + price);
    }
}

public class Main {
    public static void main(String[] args) {
        Wallet w = new Wallet();
        try {
            w.pay(15);
            w.pay(12.5);
        } catch (NotEnoughMoneyException e) {
            System.out.println("Sorry, " + e.getMessage());
            System.out.println("Please add " + e.getMissing());
        }
    }
}
`, 'Paid 15.0\nSorry, short by 7.5\nPlease add 7.5', {
        notes: {
          1: ['A child of `Exception` is checked. If you extend `RuntimeException`, it is unchecked.', 'ابن `Exception` مفحوص. وإذا ورثت من `RuntimeException` فهو غير مفحوص.'],
          5: ['The message goes to the parent. `getMessage()` returns it later.', 'تذهب الرسالة إلى الأب، وتعيدها `getMessage()` لاحقًا.'],
          32: ['Exactly this case. Other errors would not be swallowed.', 'هذه الحالة بالضبط، ولن تُبتلع أخطاء أخرى.'],
        },
      }),
      ex(write('java', ['Let `setSpeed` throw an `IllegalArgumentException` with the message `too fast` for values above 130.', 'اجعل `setSpeed` ترمي `IllegalArgumentException` بالرسالة `too fast` للقيم التي تتجاوز 130.'], `
public class Main {
    static void setSpeed(int speed) {

        System.out.println("Speed: " + speed);
    }

    public static void main(String[] args) {
        try {
            setSpeed(100);
            setSpeed(200);
        } catch (IllegalArgumentException e) {
            System.out.println("Refused: " + e.getMessage());
        }
    }
}
`, `
public class Main {
    static void setSpeed(int speed) {
        if (speed > 130) {
            throw new IllegalArgumentException("too fast");
        }
        System.out.println("Speed: " + speed);
    }

    public static void main(String[] args) {
        try {
            setSpeed(100);
            setSpeed(200);
        } catch (IllegalArgumentException e) {
            System.out.println("Refused: " + e.getMessage());
        }
    }
}
`, 'Speed: 100\nRefused: too fast', ['Check with `if` at the very beginning of the method, then `throw new …("too fast");`.', 'افحص بـ `if` في أول الدالة ثم `throw new …("too fast");`.'], ['`IllegalArgumentException` is unchecked, so no `throws` is needed. After the `throw`, the `println` below it is no longer reached.', '`IllegalArgumentException` غير مفحوص فلا حاجة إلى `throws`. وبعد `throw` لا يصل البرنامج إلى `println` التي تحتها.'])),
    ],
    check: [
      mcq(['The compiler says: `unreported exception IOException; must be caught or declared to be thrown`. What can you do?', 'يقول المترجم: `unreported exception IOException; must be caught or declared to be thrown`. ماذا يمكنك أن تفعل؟'], [
        yes(['Surround the call with `try`/`catch`, or write `throws IOException` in the head', 'إحاطة الاستدعاء بـ `try`/`catch` أو كتابة `throws IOException` في الرأس'], ['Exactly the two ways the message names.', 'الطريقان اللذان تذكرهما الرسالة بالضبط.']),
        no(['Delete the file', 'حذف الملف'], ['The message comes before the start and has nothing to do with a real file.', 'تأتي الرسالة قبل التشغيل ولا علاقة لها بملف حقيقي.']),
        no(['Nothing, it is only a warning', 'لا شيء، فهو مجرد تحذير'], ['It is an error. The program does not start.', 'هو خطأ ولن يبدأ البرنامج.']),
      ]),
      predict('java', `
public class Main {
    static int test(int n) {
        try {
            if (n < 0) {
                throw new IllegalArgumentException();
            }
            return 1;
        } catch (IllegalArgumentException e) {
            return 2;
        } finally {
            System.out.print("f ");
        }
    }

    public static void main(String[] args) {
        System.out.println(test(5) + " " + test(-5));
    }
}
`, 'f f 1 2', ['Both calls run before the line is printed, and in each one `finally` writes its `f ` before the value is handed back.', 'يُنفَّذ الاستدعاءان قبل طباعة السطر، وفي كل منهما تكتب `finally` حرف `f ` قبل تسليم القيمة.']),
      mcq(['What is the advantage of your own exception class?', 'ما فائدة صنف استثناء خاص بك؟'], [
        yes(['The caller can catch exactly this case and use extra data', 'يستطيع المستدعي التقاط هذه الحالة بالضبط واستخدام بيانات إضافية'], ['`catch (NotEnoughMoneyException e)` is more precise than `catch (Exception e)`.', '`catch (NotEnoughMoneyException e)` أدق من `catch (Exception e)`.']),
        no(['The program becomes faster', 'يصبح البرنامج أسرع'], ['It does not influence the speed.', 'لا يؤثر في السرعة.']),
        no(['The error no longer occurs', 'لا يعود الخطأ يحدث'], ['It is only described better.', 'يصبح وصفه أفضل فقط.']),
      ]),
    ],
    src: ['ja-exc', 'ja-jls'],
  },
} satisfies LessonFile;
