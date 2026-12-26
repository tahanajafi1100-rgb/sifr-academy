import { type LessonFile, adv, bug, ex, fill, h, java, like, mcq, no, p, predict, table, trace, vis, warn, write, yes } from '../dsl.ts';

export default {
  'ja-methods': {
    goal: ['You will cut a program into named building blocks, pass values in, and get results back.', 'ستقسم البرنامج إلى لبنات لها أسماء، وتمرر إليها قيمًا، وتستلم منها النتائج.'],
    blocks: [
      p('In Java every function belongs to a class. That is why it is called a [[method|method]]. The idea is the same as in Python: write a piece of work once, give it a name, use it as often as you like.', 'في جافا تنتمي كل دالة إلى صنف، ولذلك تسمى [[method|method]]. والفكرة كما في بايثون: اكتب العمل مرة وأعطه اسمًا واستخدمه كما تشاء.'),
      h('Defining methods', 'تعريف الدوال'),
      java(`
public class Main {
    static void line() {
        System.out.println("--------");
    }

    public static void main(String[] args) {
        line();
        System.out.println("  MENU");
        line();
    }
}
`, '--------\n  MENU\n--------', {
        notes: {
          2: ['Defined next to `main`, not inside it. `void` means: gives nothing back.', 'تُعرَّف بجانب `main` لا بداخلها. و`void` تعني: لا تعيد شيئًا.'],
          7: ['The call: the name with round brackets. Java jumps to line 2, carries out the block and comes back.', 'الاستدعاء: الاسم مع قوسين دائريين. تقفز جافا إلى السطر 2 وتنفّذ الجزء ثم تعود.'],
        },
      }),
      p('The order of the methods in the file does not matter. Java always starts with `main` and knows all the others already. In Python a function has to be defined before the line that calls it runs.', 'ترتيب الدوال في الملف لا يهم. تبدأ جافا دائمًا بـ `main` وتعرف كل الأخريات مسبقًا. أما في بايثون فيجب تعريف الدالة قبل تنفيذ السطر الذي يستدعيها.'),

      h('Parameters', 'المُعاملات (Parameters)'),
      p('Between the brackets stands what the method needs in order to work, each with its type. These names are called [[parameter|parameters]]. The actual values in the call are the [[argument|arguments]].', 'بين القوسين ما تحتاجه الدالة لتعمل، ولكل واحد نوعه. تسمى هذه الأسماء [[parameter|المُعاملات]]، والقيم الفعلية عند الاستدعاء هي [[argument|الوسائط]].'),
      java(`
public class Main {
    static void greet(String name, int times) {
        for (int i = 0; i < times; i++) {
            System.out.println("Hello, " + name + "!");
        }
    }

    public static void main(String[] args) {
        greet("Lina", 2);
        greet("Omar", 1);
    }
}
`, 'Hello, Lina!\nHello, Lina!\nHello, Omar!', { notes: { 9: ['"Lina" goes to `name`, 2 goes to `times`. The order decides.', '"Lina" تذهب إلى `name` و2 إلى `times`، والترتيب هو الذي يقرر.'] } }),
      p('The compiler checks number and type of the arguments. `greet(2, "Lina")` does not even start:', 'يفحص المترجم عدد الوسائط وأنواعها. لا يبدأ `greet(2, "Lina")` أصلًا:'),
      java(`
public class Main {
    static void greet(String name, int times) {
        System.out.println(name.repeat(times));
    }

    public static void main(String[] args) {
        greet(2, "Lina");
    }
}
`, '', { err: 'incompatible types: int cannot be converted to String' }),

      h('Return values', 'القيم المُعادة'),
      p('Most methods calculate something and hand it back with `return`. The type of the result stands in front of the name, instead of `void`. The call is then worth exactly this value.', 'تحسب معظم الدوال شيئًا وتعيده بـ `return`. ويوضع نوع الناتج قبل الاسم بدل `void`، فيصبح الاستدعاء مساويًا لهذه القيمة بالضبط.'),
      vis('function-java'),
      trace('ja-method', 'java', `
public class Main {
    static int area(int width, int height) {
        int result = width * height;
        return result;
    }

    public static void main(String[] args) {
        int room = area(4, 5);
        int hall = area(room, 2);
        System.out.println(room + " " + hall);
    }
}
`, {
        notes: {
          2: ['The parameters are filled with copies of the arguments.', 'تُملأ المُعاملات بنسخ من الوسائط.'],
          4: ['The value goes back to the place of the call. `width`, `height` and `result` disappear.', 'تعود القيمة إلى مكان الاستدعاء، وتختفي `width` و`height` و`result`.'],
          9: ['A result can go straight into the next call.', 'يمكن للناتج أن يدخل مباشرة في الاستدعاء التالي.'],
        },
      }),
      p('If a type is promised, a value must come back in **every** case. The compiler goes through all the ways and complains if one of them ends without `return`:', 'إذا وُعد بنوع فيجب أن تعود قيمة في **كل** الأحوال. يمر المترجم على كل الطرق ويعترض إذا انتهى أحدها دون `return`:'),
      java(`
public class Main {
    static String size(int cm) {
        if (cm > 180) {
            return "tall";
        }
    }

    public static void main(String[] args) {
        System.out.println(size(190));
    }
}
`, '', { err: 'missing return statement', notes: { 6: ['What about 170 cm? For this way there is no answer.', 'وماذا عن 170 سم؟ لا يوجد جواب لهذا الطريق.'] } }),
      ex(write('java', ['Write the method `isEven` so that it returns `true` for even numbers.', 'اكتب الدالة `isEven` لتعيد `true` للأعداد الزوجية.'], `
public class Main {
    static boolean isEven(int n) {
        return false;
    }

    public static void main(String[] args) {
        System.out.println(isEven(4));
        System.out.println(isEven(7));
    }
}
`, `
public class Main {
    static boolean isEven(int n) {
        return n % 2 == 0;
    }

    public static void main(String[] args) {
        System.out.println(isEven(4));
        System.out.println(isEven(7));
    }
}
`, 'true\nfalse', ['The comparison `n % 2 == 0` already is a `boolean`.', 'المقارنة `n % 2 == 0` هي `boolean` أصلًا.'], ['You can return the comparison directly. `if (…) return true; else return false;` says the same in more words.', 'يمكنك إعادة المقارنة مباشرة. و`if (…) return true; else return false;` تقول الشيء نفسه بكلمات أكثر.'])),
      warn('Arguments are **copied**. If a method changes its parameter, the variable of the caller stays as it was. With arrays and objects the copy is only the address, so changes to the content are visible outside.', 'تُنسخ الوسائط **نسخًا**. إذا غيّرت الدالة مُعاملها بقي متغيّر المستدعي كما كان. أما مع المصفوفات والكائنات فالمنسوخ هو العنوان فقط، لذلك تظهر تغييرات المحتوى في الخارج.'),
      ex(predict('java', `
public class Main {
    static void change(int n, int[] box) {
        n = 99;
        box[0] = 99;
    }

    public static void main(String[] args) {
        int n = 1;
        int[] box = {1};
        change(n, box);
        System.out.println(n + " " + box[0]);
    }
}
`, '1 99', ['The method got a copy of the 1, and overwrote only this copy. From `box` it got a copy of the address, which leads to the same array.', 'حصلت الدالة على نسخة من العدد 1 وغيّرت هذه النسخة فقط. وحصلت من `box` على نسخة من العنوان الذي يقود إلى المصفوفة نفسها.'])),

      h('Static methods', 'الدوال الساكنة'),
      p('`static` means: the method belongs to the class itself and can be called without an object. `main` is static, and so are helpers such as `Math.max` or `Integer.parseInt`. You call them with the name of the class. Within the same class the name may be left out.', '`static` تعني أن الدالة تنتمي إلى الصنف نفسه ويمكن استدعاؤها دون كائن. `main` ساكنة وكذلك دوال مساعدة مثل `Math.max` و`Integer.parseInt`. تستدعيها باسم الصنف، ويمكن حذف الاسم داخل الصنف نفسه.'),
      java(`
public class Main {
    static double toFahrenheit(double celsius) {
        return celsius * 9 / 5 + 32;
    }

    public static void main(String[] args) {
        System.out.println(Main.toFahrenheit(25));
        System.out.println(toFahrenheit(0));
        System.out.println(Math.max(3, 8));
    }
}
`, '77.0\n32.0\n8'),
      p('If you forget `static` on a helper method, the compiler reports `non-static method … cannot be referenced from a static context`. Until module 9 the rule is simple: write `static` in front of all your methods.', 'إذا نسيت `static` في دالة مساعدة أبلغ المترجم `non-static method … cannot be referenced from a static context`. والقاعدة حتى الوحدة 9 بسيطة: اكتب `static` قبل كل دوالك.'),
    ],
    check: [
      mcq(['What does `static int twice(int n)` promise?', 'بماذا تعد `static int twice(int n)`؟'], [
        yes(['It takes one whole number and gives a whole number back', 'تأخذ عددًا صحيحًا وتعيد عددًا صحيحًا'], ['The first `int` is the type of the result, the second the type of the parameter.', '`int` الأولى نوع الناتج والثانية نوع المُعامل.']),
        no(['It prints a number twice', 'تطبع عددًا مرتين'], ['The head says nothing about printing. Only the block shows what happens.', 'لا يقول الرأس شيئًا عن الطباعة، والجزء وحده يبيّن ما يحدث.']),
        no(['It runs exactly two times', 'تُنفَّذ مرتين بالضبط'], ['It runs once for every call.', 'تُنفَّذ مرة لكل استدعاء.']),
      ]),
      fill('java', ['The method should return the larger of two numbers.', 'يجب أن تعيد الدالة أكبر العددين.'], `
public class Main {
    static ⟦0⟧ larger(int a, int b) {
        if (a > b) {
            ⟦1⟧ a;
        }
        return b;
    }

    public static void main(String[] args) {
        System.out.println(larger(3, 9));
    }
}
`, [
        ['int', ['Both ways return an `int`.', 'كلا الطريقين يعيد `int`.']],
        ['return', ['`return` ends the method at once. That is why no `else` is needed.', 'تنهي `return` الدالة فورًا، لذلك لا حاجة إلى `else`.']],
      ], '9'),
      mcq(['What is the difference between `return x;` and `System.out.println(x);` in a method?', 'ما الفرق بين `return x;` و`System.out.println(x);` داخل دالة؟'], [
        no(['None', 'لا فرق'], ['Printing shows something to people. `return` gives a value to the program.', 'الطباعة تعرض شيئًا للبشر، و`return` تعطي قيمة للبرنامج.']),
        yes(['With `return` the caller can go on calculating with the value', 'مع `return` يستطيع المستدعي متابعة الحساب بالقيمة'], ['A method that only prints cannot be used in a formula.', 'الدالة التي تطبع فقط لا يمكن استخدامها في معادلة.']),
        no(['`return` prints on a new line', '`return` تطبع في سطر جديد'], ['`return` shows nothing at all.', '`return` لا تعرض شيئًا إطلاقًا.']),
      ]),
    ],
    src: ['ja-objects', 'ja-basics', 'ja-jls'],
  },

  'ja-overloading': {
    goal: ['You will give several related methods the same name, and know where a variable lives and where it is unknown.', 'ستعطي عدة دوال متقاربة الاسم نفسه، وتعرف أين يعيش المتغيّر وأين يكون مجهولًا.'],
    blocks: [
      h('Method overloading', 'التحميل الزائد للدوال'),
      p('You have been using this all along: `println` works with texts, numbers and characters. In fact there are ten different methods with this name. Several methods may have the same name as long as their **parameters** differ in number or type. Java picks the one that fits the arguments.', 'أنت تستخدم هذا منذ البداية: تعمل `println` مع النصوص والأعداد والحروف. وهي في الحقيقة عشر دوال مختلفة بهذا الاسم. يمكن لعدة دوال أن تحمل الاسم نفسه ما دامت **مُعاملاتها** تختلف في العدد أو النوع، وتختار جافا ما يناسب الوسائط.'),
      java(`
public class Main {
    static int area(int side) {
        return side * side;
    }

    static int area(int width, int height) {
        return width * height;
    }

    static double area(double radius) {
        return Math.PI * radius * radius;
    }

    public static void main(String[] args) {
        System.out.println(area(4));
        System.out.println(area(4, 5));
        System.out.printf("%.2f%n", area(1.5));
    }
}
`, '16\n20\n7.07', {
        notes: {
          15: ['One `int`: the square.', '`int` واحد: المربع.'],
          16: ['Two: the rectangle.', 'اثنان: المستطيل.'],
          17: ['One `double`: the circle. (Three methods called `area` that calculate such different things are allowed, but better names would be kinder.)', '`double` واحد: الدائرة. (ثلاث دوال باسم `area` تحسب أشياء مختلفة هكذا مسموحة، لكن الأسماء الأوضح ألطف.)'],
        },
      }),
      p('The type of the result alone is not enough to tell two methods apart, because the call does not show which one is meant:', 'نوع الناتج وحده لا يكفي للتمييز بين دالتين، لأن الاستدعاء لا يبيّن أيهما المقصودة:'),
      java(`
public class Main {
    static int half(int n) {
        return n / 2;
    }

    static double half(int n) {
        return n / 2.0;
    }

    public static void main(String[] args) {
        System.out.println(half(5));
    }
}
`, '', { err: 'method half(int) is already defined in class Main' }),
      p('Python has no overloading: a second function with the same name simply replaces the first. There one uses default values instead, such as `def area(width, height=None)`. Java in turn has no default values. A common trick is a short version that calls the long one:', 'لا يوجد تحميل زائد في بايثون: الدالة الثانية بالاسم نفسه تحل محل الأولى ببساطة، وتُستخدم هناك قيم افتراضية مثل `def area(width, height=None)`. وفي المقابل لا توجد قيم افتراضية في جافا، والحيلة الشائعة نسخة قصيرة تستدعي الطويلة:'),
      java(`
public class Main {
    static void order(String drink) {
        order(drink, 1);
    }

    static void order(String drink, int cups) {
        System.out.println(cups + " x " + drink);
    }

    public static void main(String[] args) {
        order("tea");
        order("coffee", 3);
    }
}
`, '1 x tea\n3 x coffee'),
      ex(predict('java', `
public class Main {
    static String kind(int x) {
        return "int";
    }

    static String kind(double x) {
        return "double";
    }

    static String kind(String x) {
        return "String";
    }

    public static void main(String[] args) {
        System.out.println(kind(5) + " " + kind(5.0) + " " + kind("5"));
    }
}
`, 'int double String', ['The type of the argument decides. The compiler fixes this before the program starts.', 'نوع الوسيط هو الذي يقرر، ويحدد المترجم ذلك قبل بدء البرنامج.'])),

      h('Scope', 'النطاق'),
      p('[[scope|Scope]] means the part of the program in which a name is known. In Java there is a simple rule: a variable lives from its declaration to the **closing curly bracket** of the block in which it was declared.', '[[scope|النطاق]] هو الجزء من البرنامج الذي يكون فيه الاسم معروفًا. والقاعدة في جافا بسيطة: يعيش المتغيّر من التصريح عنه حتى **القوس المعقوف المغلق** للجزء الذي صُرّح عنه فيه.'),
      java(`
public class Main {
    static int bonus = 10;

    public static void main(String[] args) {
        int points = 5;
        if (points > 0) {
            int extra = points + bonus;
            System.out.println(extra);
        }
        System.out.println(extra);
    }
}
`, '', {
        err: 'cannot find symbol',
        notes: {
          2: ['Declared in the class: known in all methods.', 'مُصرَّح عنه في الصنف: معروف في كل الدوال.'],
          5: ['Known until the end of `main`.', 'معروف حتى نهاية `main`.'],
          7: ['Known only up to line 9.', 'معروف حتى السطر 9 فقط.'],
          10: ['`extra` no longer exists here.', 'لم تعد `extra` موجودة هنا.'],
        },
      }),
      like('Rooms in a house: whoever stands in the kitchen can see the hallway, but from the hallway you cannot see into the closed kitchen. Outer names are visible inside, inner names are not visible outside.', 'غرف في بيت: من يقف في المطبخ يرى الممر، ومن الممر لا يُرى داخل المطبخ المغلق. الأسماء الخارجية مرئية في الداخل، والداخلية غير مرئية في الخارج.'),
      p('This is stricter than Python. There, a variable from an `if` or a loop stays known until the end of the function.', 'وهذا أشد صرامة من بايثون، فهناك يبقى المتغيّر المنشأ داخل `if` أو حلقة معروفًا حتى نهاية الدالة.'),
      ex(bug('java', ['The compiler does not know `result` in line 10. Which line has to be changed? The program should print 12.', 'لا يعرف المترجم `result` في السطر 10. أي سطر يجب تغييره؟ يجب أن يطبع البرنامج 12.'], `
public class Main {
    public static void main(String[] args) {
        int a = 3;
        int result = 0;
        for (int i = 0; i < 4; i++) {
            int sum = result + a;
            result = sum;
        }

        System.out.println(sum);
    }
}
`, 10, '        System.out.println(result);', '12', ['`sum` lives only inside the loop. `result` was declared before it and carries the value outside.', 'تعيش `sum` داخل الحلقة فقط، أما `result` فصُرّح عنها قبلها وهي تحمل القيمة إلى الخارج.'])),
      p('Two methods may use the same variable name without disturbing each other. Every call gets its own. Within one method, however, a name may not be declared twice: `variable x is already defined in method main(String[])`.', 'يمكن لدالتين استخدام اسم المتغيّر نفسه دون أن تزعج إحداهما الأخرى، فلكل استدعاء متغيراته. لكن داخل الدالة الواحدة لا يجوز التصريح عن الاسم مرتين: `variable x is already defined in method main(String[])`.'),
    ],
    check: [
      mcq(['Which two methods may exist side by side in one class?', 'أي دالتين يمكن أن توجدا معًا في صنف واحد؟'], [
        yes(['`int sum(int a, int b)` and `int sum(int a, int b, int c)`', '`int sum(int a, int b)` و`int sum(int a, int b, int c)`'], ['Different number of parameters.', 'عدد المُعاملات مختلف.']),
        no(['`int sum(int a, int b)` and `int sum(int x, int y)`', '`int sum(int a, int b)` و`int sum(int x, int y)`'], ['Only the names differ. For a call both look the same.', 'الأسماء فقط مختلفة، والاثنتان متطابقتان عند الاستدعاء.']),
        no(['`int sum(int a)` and `void sum(int a)`', '`int sum(int a)` و`void sum(int a)`'], ['The type of the result does not count.', 'نوع الناتج لا يُحتسب.']),
      ]),
      predict('java', `
public class Main {
    static int x = 1;

    static void test() {
        int x = 5;
        x++;
    }

    public static void main(String[] args) {
        test();
        System.out.println(x);
    }
}
`, '1', ['Inside `test` there is a separate `x` that hides the outer one. It is gone when the method ends.', 'داخل `test` متغيّر `x` مستقل يحجب الخارجي ويختفي عند انتهاء الدالة.']),
      mcq(['`for (int i = 0; i < 3; i++) { … }` Is `i` still known after the loop?', '`for (int i = 0; i < 3; i++) { … }` هل تبقى `i` معروفة بعد الحلقة؟'], [
        no(['Yes, with the value 3', 'نعم، بقيمة 3'], ['That would be so if `i` had been declared before the loop.', 'سيكون ذلك لو صُرّح عن `i` قبل الحلقة.']),
        yes(['No, the compiler reports `cannot find symbol`', 'لا، يبلغ المترجم `cannot find symbol`'], ['It was declared in the head of the loop and belongs to it.', 'صُرّح عنها في رأس الحلقة وهي تتبعها.']),
        no(['Yes, but it is 0 again', 'نعم، لكنها 0 من جديد'], ['No variable is reset by itself.', 'لا يُعاد ضبط أي متغيّر من نفسه.']),
      ]),
    ],
    src: ['ja-objects', 'ja-jls'],
  },

  'ja-recursion': {
    goal: ['You will understand a method that calls itself, find its stopping point, and recognise when a loop is better.', 'ستفهم دالة تستدعي نفسها، وتجد نقطة توقفها، وتعرف متى تكون الحلقة أفضل.'],
    blocks: [
      h('Recursion', 'الاستدعاء الذاتي'),
      p('A method may call other methods. It may also call **itself**. This is [[recursion|recursion]]. It works if two conditions are met: there is a case that can be answered at once, and every call brings us closer to it.', 'يمكن للدالة أن تستدعي دوال أخرى، ويمكنها أن تستدعي **نفسها**. هذا هو [[recursion|الاستدعاء الذاتي]]. وهو ينجح بشرطين: وجود حالة يمكن الإجابة عنها فورًا، وأن يقرّبنا كل استدعاء منها.'),
      like('You stand in a queue and want to know your place. You ask the person in front, who asks the person in front of them, and so on. The first one says “I am number 1”. Then the answer travels back, and everybody adds one.', 'تقف في طابور وتريد معرفة ترتيبك. تسأل من أمامك فيسأل هو من أمامه وهكذا. يقول الأول «أنا رقم 1»، ثم يعود الجواب ويضيف كل واحد واحدًا.'),
      p('The classic example is the factorial: 4! = 4 × 3 × 2 × 1. Or, looked at differently: **4! = 4 × 3!**.', 'المثال الكلاسيكي هو المضروب: 4! = 4 × 3 × 2 × 1. أو بنظرة أخرى: **4! = 4 × 3!**.'),
      trace('ja-recursion', 'java', `
public class Main {
    static int factorial(int n) {
        if (n <= 1) {
            return 1;
        }
        return n * factorial(n - 1);
    }

    public static void main(String[] args) {
        System.out.println(factorial(4));
    }
}
`, {
        notes: {
          3: ['The **base case**: here the calls stop.', '**الحالة الأساسية**: هنا تتوقف الاستدعاءات.'],
          6: ['The **recursive case**. The multiplication has to wait until the answer for n − 1 is there.', '**الحالة الذاتية**. ينتظر الضرب حتى يصل جواب n − 1.'],
        },
      }),
      p('Every call that waits lies on the [[call-stack|call stack]]. Follow how it grows and is then taken down again from the top:', 'كل استدعاء ينتظر يوضع على [[call-stack|مكدّس الاستدعاءات]]. تابع كيف ينمو ثم يُفك من الأعلى:'),
      vis('recursion-java'),
      p('If the base case is missing, the stack grows until its memory is used up. Then the program ends with a `StackOverflowError`:', 'إذا غابت الحالة الأساسية نما المكدّس حتى تنفد ذاكرته، وينتهي البرنامج بخطأ `StackOverflowError`:'),
      java(`
public class Main {
    static int count(int n) {
        return count(n + 1);
    }

    public static void main(String[] args) {
        System.out.println(count(1));
    }
}
`, '', { err: 'java.lang.StackOverflowError' }),
      p('The factorial could be written just as well with a loop, and it would need less memory. Recursion shows its strength where the **data** is nested: folders in folders, comments on comments, branches of a tree.', 'يمكن كتابة المضروب بحلقة أيضًا وبذاكرة أقل. تظهر قوة الاستدعاء الذاتي حيث تكون **البيانات** متداخلة: مجلدات داخل مجلدات، وتعليقات على تعليقات، وفروع شجرة.'),
      table(
        [['', ''], ['Loop', 'الحلقة'], ['Recursion', 'الاستدعاء الذاتي']],
        [['Memory', 'الذاكرة'], ['stays the same', 'ثابتة'], ['grows with every call', 'تنمو مع كل استدعاء']],
        [['Good for', 'مناسب لأجل'], ['counting, going through lists', 'العد والمرور على القوائم'], ['trees and nested things', 'الأشجار والأشياء المتداخلة']],
        [['Typical mistake', 'الخطأ المعتاد'], ['infinite loop', 'حلقة لا نهائية'], ['missing base case', 'غياب الحالة الأساسية']],
      ),
      ex(fill('java', ['The method adds the digits of a number: 1 + 2 + 3 = 6.', 'تجمع الدالة خانات العدد: 1 + 2 + 3 = 6.'], `
public class Main {
    static int digitSum(int n) {
        if (n < 10) {
            return ⟦0⟧;
        }
        return n % 10 + digitSum(n ⟦1⟧ 10);
    }

    public static void main(String[] args) {
        System.out.println(digitSum(123));
    }
}
`, [
        ['n', ['A number with a single digit is its own digit sum. This is the base case.', 'العدد ذو الخانة الواحدة هو مجموع خاناته. هذه هي الحالة الأساسية.']],
        ['/', ['`n % 10` takes the last digit, `n / 10` cuts it off. So the number becomes shorter with each call.', '`n % 10` تأخذ آخر خانة و`n / 10` تقطعها، فيقصر العدد مع كل استدعاء.']],
      ], '6')),
      adv('An `int` can hold factorials only up to 12!. From 13! on the result overflows without any message. `long` is enough up to 20!, and for everything beyond that there is the class `BigInteger`.', 'لا يتسع `int` إلا للمضروب حتى 12!. ومن 13! يطفح الناتج دون أي رسالة. ويكفي `long` حتى 20!، ولما بعد ذلك يوجد الصنف `BigInteger`.'),
    ],
    check: [
      predict('java', `
public class Main {
    static void down(int n) {
        if (n == 0) {
            return;
        }
        System.out.print(n + " ");
        down(n - 1);
        System.out.print(n + " ");
    }

    public static void main(String[] args) {
        down(3);
        System.out.println();
    }
}
`, '3 2 1 1 2 3', ['On the way down `3 2 1` is printed. When the calls return, each one continues after its own call and prints its number again: `1 2 3`.', 'في طريق النزول يُطبع `3 2 1`. وعند عودة الاستدعاءات يتابع كل منها بعد استدعائه ويطبع رقمه مرة أخرى: `1 2 3`.']),
      mcq(['What is the base case?', 'ما هي الحالة الأساسية؟'], [
        yes(['The case that is answered without a further call', 'الحالة التي يُجاب عنها دون استدعاء آخر'], ['There, the chain ends and the answers start travelling back.', 'عندها تنتهي السلسلة وتبدأ الأجوبة بالعودة.']),
        no(['The first call in `main`', 'الاستدعاء الأول في `main`'], ['That is only the start.', 'هذه هي البداية فقط.']),
        no(['The case for negative numbers', 'حالة الأعداد السالبة'], ['It may be one, but need not be.', 'قد تكون كذلك وليس بالضرورة.']),
      ]),
      mcq(['`factorial(5)` with the program above: how many calls are waiting at most at the same time (without `main`)?', '`factorial(5)` بالبرنامج أعلاه: كم استدعاءً يوجد في المكدّس معًا على الأكثر (دون `main`)؟'], [
        no('1', ['Every call waits for the next one.', 'كل استدعاء ينتظر الذي بعده.']),
        yes('5', ['For n = 5, 4, 3, 2 and 1. Only when the last one answers does the stack shrink.', 'للقيم 5 و4 و3 و2 و1، ولا يصغر المكدّس إلا عندما يجيب الأخير.']),
        no('120', ['That is the result, not the number of calls.', 'هذا هو الناتج وليس عدد الاستدعاءات.']),
      ]),
    ],
    src: ['ja-objects', 'ja-jls', 'ja-jvms'],
  },
} satisfies LessonFile;
