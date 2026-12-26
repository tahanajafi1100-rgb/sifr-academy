import { type LessonFile, adv, ex, fill, h, java, like, mcq, no, p, predict, table, warn, write, yes } from '../dsl.ts';

export default {
  'ja-scanner': {
    goal: ['Your programs will ask questions and work with the answers, and you will know the trap that catches every Java beginner.', 'ستطرح برامجك أسئلة وتعمل بالأجوبة، وستعرف الفخ الذي يقع فيه كل مبتدئ في جافا.'],
    blocks: [
      h('Scanner', 'Scanner'),
      p('What the user types arrives through the channel `System.in`, as a raw stream of characters. A `Scanner` is a tool that reads from this stream and hands you whole lines or finished numbers. It belongs to the class library, but not to the part that is always available. So you have to fetch it with `import` first.', 'ما يكتبه المستخدم يصل عبر القناة `System.in` كتيار خام من الحروف. و`Scanner` أداة تقرأ من هذا التيار وتسلّمك أسطرًا كاملة أو أعدادًا جاهزة. وهي من مكتبة الأصناف لكنها ليست في الجزء المتاح دائمًا، لذلك عليك جلبها أولًا بـ `import`.'),
      java(`
import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        Scanner in = new Scanner(System.in);
        System.out.print("What is your name? ");
        String name = in.nextLine();
        System.out.println("Hello, " + name + "!");
    }
}
`, 'What is your name? ‹Sara›\nHello, Sara!', {
        stdin: ['Sara'],
        notes: {
          1: ['Stands at the very top, before the class.', 'يوضع في الأعلى تمامًا قبل الصنف.'],
          5: ['Create a Scanner that reads from the keyboard. The name `in` is up to you.', 'أنشئ Scanner يقرأ من لوحة المفاتيح. والاسم `in` من اختيارك.'],
          6: ['`print` without `ln`, so that the answer is typed on the same line.', '`print` دون `ln` لكي يُكتب الجواب في السطر نفسه.'],
          7: ['The program waits here until Enter is pressed.', 'ينتظر البرنامج هنا حتى يُضغط Enter.'],
        },
      }),
      like('`System.in` is the conveyor belt in the post office, on which letters arrive one after the other. The Scanner is the employee who stands beside it and makes complete parcels out of them.', '`System.in` هو الحزام الناقل في مكتب البريد الذي تصل عليه الرسائل واحدة تلو الأخرى، وScanner هو الموظف الواقف بجانبه الذي يصنع منها طرودًا كاملة.'),
      p('Without the import, the compiler does not know the name:', 'ومن دون import لا يعرف المترجم هذا الاسم:'),
      java(`
public class Main {
    public static void main(String[] args) {
        Scanner in = new Scanner(System.in);
    }
}
`, '', { err: 'cannot find symbol' }),

      h('Reading user input', 'قراءة إدخال المستخدم'),
      p('For each kind of data there is a method. In Python, `input()` always gives a text, and you convert it yourself. A Scanner can do both.', 'لكل نوع من البيانات دالة. في بايثون تعطي `input()` نصًا دائمًا وتحوّله بنفسك، أما Scanner فيستطيع الأمرين.'),
      table(
        [['Method', 'الدالة'], ['Reads', 'تقرأ'], ['Gives', 'تعطي']],
        ['nextLine()', ['everything up to Enter', 'كل شيء حتى Enter'], 'String'],
        ['next()', ['one word', 'كلمة واحدة'], 'String'],
        ['nextInt()', ['a whole number', 'عددًا صحيحًا'], 'int'],
        ['nextDouble()', ['a decimal number', 'عددًا عشريًا'], 'double'],
        ['hasNextInt()', ['nothing yet; only looks whether an `int` comes next', 'لا شيء بعد، تنظر فقط هل القادم `int`'], 'boolean'],
      ),
      java(`
import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        Scanner in = new Scanner(System.in);
        System.out.print("Length: ");
        int length = in.nextInt();
        System.out.print("Width: ");
        int width = in.nextInt();
        System.out.println("Area: " + length * width);
    }
}
`, 'Length: ‹6›\nWidth: ‹4›\nArea: 24', { stdin: ['6', '4'] }),
      warn('**The Scanner trap.** `nextInt()` takes only the number and leaves the Enter key lying in the stream. A following `nextLine()` finds this leftover, takes it for an empty line, and does not wait at all.', '**فخ Scanner.** تأخذ `nextInt()` العدد فقط وتترك ضغطة Enter في التيار. فتجد `nextLine()` التالية هذه البقية وتعدّها سطرًا فارغًا ولا تنتظر أبدًا.'),
      p('Follow it here. The question for the city appears, but nobody gets a chance to answer:', 'تابع ذلك هنا. يظهر السؤال عن المدينة لكن لا تتاح لأحد فرصة الإجابة:'),
      java(`
import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        Scanner in = new Scanner(System.in);
        System.out.print("Age? ");
        int age = in.nextInt();
        System.out.print("City? ");
        String city = in.nextLine();
        System.out.println(age + ", from [" + city + "]");
    }
}
`, 'Age? ‹20›\nCity? 20, from []', { stdin: ['20'] }),
      p('The simplest way out: always read whole lines and convert them yourself. Then nothing is ever left lying.', 'وأبسط مخرج: اقرأ أسطرًا كاملة دائمًا وحوّلها بنفسك، فلا يبقى شيء أبدًا.'),
      java(`
import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        Scanner in = new Scanner(System.in);
        System.out.print("Age? ");
        int age = Integer.parseInt(in.nextLine());
        System.out.print("City? ");
        String city = in.nextLine();
        System.out.println(age + ", from [" + city + "]");
    }
}
`, 'Age? ‹20›\nCity? ‹Cairo›\n20, from [Cairo]', { stdin: ['20', 'Cairo'] }),
      warn('**Is your computer set to an Arabic region?** Then `nextDouble()` expects numbers the way that region writes them. With Egypt, Saudi Arabia or Jordan it reads `٣٫٥` and refuses `3.5` with an `InputMismatchException`. `Double.parseDouble(in.nextLine())` expects the point on every computer. One more reason to read whole lines.', '**هل حاسوبك مضبوط على منطقة عربية؟** عندها تتوقع `nextDouble()` الأعداد كما تُكتب في تلك المنطقة. مع مصر أو السعودية أو الأردن تقرأ `٣٫٥` وترفض `3.5` بخطأ `InputMismatchException`. أما `Double.parseDouble(in.nextLine())` فتتوقع النقطة على كل حاسوب. وهذا سبب إضافي لقراءة أسطر كاملة.'),
      p('And if somebody types “twenty”? Then `nextInt()` stops the program with an `InputMismatchException`. With `hasNextInt()` you can look first:', 'وماذا لو كتب أحدهم “twenty”؟ عندها توقف `nextInt()` البرنامج بخطأ `InputMismatchException`. ومع `hasNextInt()` يمكنك أن تنظر أولًا:'),
      java(`
import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        Scanner in = new Scanner(System.in);
        System.out.print("Age? ");
        if (in.hasNextInt()) {
            System.out.println("Next year: " + (in.nextInt() + 1));
        } else {
            System.out.println("Please use digits.");
        }
    }
}
`, 'Age? ‹twenty›\nPlease use digits.', { stdin: ['twenty'] }),
      ex(write('java', ['Ask for a price and an amount and print the total. For the inputs 3 and 5 the program should show `Total: 15`. The questions are already there.', 'اسأل عن سعر وكمية واطبع المجموع. مع الإدخالين 3 و5 يجب أن يعرض البرنامج `Total: 15`. والأسئلة موجودة مسبقًا.'], `
import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        Scanner in = new Scanner(System.in);
        System.out.print("Price: ");

        System.out.print("Amount: ");

        System.out.println("Total: ");
    }
}
`, `
import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        Scanner in = new Scanner(System.in);
        System.out.print("Price: ");
        int price = in.nextInt();
        System.out.print("Amount: ");
        int amount = in.nextInt();
        System.out.println("Total: " + price * amount);
    }
}
`, 'Price: ‹3›\nAmount: ‹5›\nTotal: 15', ['After each question: `int price = in.nextInt();`. In the last line, join the product to the text.', 'بعد كل سؤال: `int price = in.nextInt();`. وفي السطر الأخير اربط حاصل الضرب بالنص.'], ['Two numbers one after the other are harmless for `nextInt()`: it skips spaces and line ends **before** a number. Only `nextLine()` stumbles over them.', 'عددان متتاليان لا يضران `nextInt()`: فهي تتجاوز المسافات ونهايات الأسطر التي **قبل** العدد. وحدها `nextLine()` تتعثر بها.'], ['3', '5'])),
      adv('In a compact source file (Java 25) one line is enough: `String name = IO.readln("What is your name? ");`. It always gives a text, like `input()` in Python.', 'في الملف المختصر (Java 25) يكفي سطر واحد: `String name = IO.readln("What is your name? ");`، وهي تعطي نصًا دائمًا مثل `input()` في بايثون.'),
    ],
    check: [
      mcq(['What does `import java.util.Scanner;` do?', 'ماذا يفعل `import java.util.Scanner;`؟'], [
        no(['Installs Scanner from the internet', 'يثبّت Scanner من الإنترنت'], ['It is already in the JDK.', 'هو موجود في JDK مسبقًا.']),
        yes(['Makes the short name `Scanner` known in this file', 'يجعل الاسم القصير `Scanner` معروفًا في هذا الملف'], ['Without it you would have to write `java.util.Scanner` every time.', 'من دونه عليك كتابة `java.util.Scanner` كل مرة.']),
        no(['Starts reading', 'يبدأ القراءة'], ['Reading only begins with a call such as `nextLine()`.', 'لا تبدأ القراءة إلا باستدعاء مثل `nextLine()`.']),
      ]),
      mcq(['After `nextInt()`, `nextLine()` gives an empty text. Why?', 'بعد `nextInt()` تعطي `nextLine()` نصًا فارغًا. لماذا؟'], [
        yes(['The Enter after the number was still in the stream', 'ضغطة Enter بعد العدد ما زالت في التيار'], ['`nextLine()` reads up to the next line end, and that comes immediately.', 'تقرأ `nextLine()` حتى نهاية السطر التالية وهي تأتي فورًا.']),
        no(['The Scanner is broken after one use', 'يتعطل Scanner بعد استخدام واحد'], ['One Scanner serves for the whole program.', 'يكفي Scanner واحد للبرنامج كله.']),
        no(['`nextLine()` cannot read words', 'لا تستطيع `nextLine()` قراءة الكلمات'], ['It reads anything up to Enter.', 'تقرأ أي شيء حتى Enter.']),
      ]),
      fill('java', ['Complete the program. The input is `2.5`, and the output should be `5.0`.', 'أكمل البرنامج. الإدخال `2.5` والإخراج المطلوب `5.0`.'], `
import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        Scanner in = new Scanner(⟦0⟧);
        double x = in.⟦1⟧();
        System.out.println(x * 2);
    }
}
`, [
        ['System.in', ['The keyboard channel.', 'قناة لوحة المفاتيح.']],
        ['nextDouble', ['2.5 is a decimal number, `nextInt` would stop with an error.', '2.5 عدد عشري، وستتوقف `nextInt` بخطأ.']],
      ], '‹2.5›\n5.0', ['2.5']),
    ],
    src: ['ja-scan', 'ja-basics'],
  },

  'ja-printing': {
    goal: ['You will print special characters, several lines and tidy tables with exactly two decimals.', 'ستطبع رموزًا خاصة وعدة أسطر وجداول مرتبة بخانتين عشريتين بالضبط.'],
    blocks: [
      h('Printing output', 'طباعة الإخراج'),
      p('You know `print` and `println`. But how do you print a quotation mark, when quotation marks end the text? With a **backslash**. It gives the next character a special meaning.', 'تعرف `print` و`println`. لكن كيف تطبع علامة اقتباس وهي تنهي النص؟ باستخدام **الشرطة المائلة العكسية** التي تعطي الحرف التالي معنى خاصًا.'),
      table(
        [['You write', 'تكتب'], ['You get', 'تحصل على']],
        ['\\n', ['a new line', 'سطر جديد']],
        ['\\t', ['a tab (jump to the next column)', 'مسافة جدولة (قفزة إلى العمود التالي)']],
        ['\\"', ['a quotation mark', 'علامة اقتباس']],
        ['\\\\', ['a single backslash', 'شرطة مائلة عكسية واحدة']],
      ),
      java(`
public class Main {
    public static void main(String[] args) {
        System.out.println("First line\\nSecond line");
        System.out.println("She said: \\"Hi!\\"");
        System.out.println("C:\\\\Users\\\\Lina");
    }
}
`, 'First line\nSecond line\nShe said: "Hi!"\nC:\\Users\\Lina'),
      p('For longer texts there are **text blocks** with three quotation marks (since Java 15). Line breaks and quotation marks can be written as they are:', 'وللنصوص الأطول توجد **كتل نصية (text blocks)** بثلاث علامات اقتباس (منذ Java 15)، وتُكتب فيها الأسطر الجديدة وعلامات الاقتباس كما هي:'),
      java(`
public class Main {
    public static void main(String[] args) {
        String menu = """
            === MENU ===
            1) Tea
            2) Coffee
            """;
        System.out.print(menu);
    }
}
`, '=== MENU ===\n1) Tea\n2) Coffee', { notes: { 3: ['The text begins on the **next** line.', 'يبدأ النص في السطر **التالي**.'], 7: ['The position of the closing marks decides how much indentation is removed.', 'موضع علامات الإغلاق يحدد مقدار الإزاحة التي تُزال.'] } }),

      h('Formatting', 'التنسيق'),
      p('Joining texts with `+` soon becomes confusing, and it cannot round. `printf` works with a template: a text with placeholders, followed by the values in the same order.', 'ربط النصوص بـ `+` يصبح مربكًا سريعًا، كما أنه لا يقرّب الأعداد. أما `printf` فتعمل بقالب: نص فيه خانات محجوزة ثم القيم بالترتيب نفسه.'),
      java(`
public class Main {
    public static void main(String[] args) {
        String product = "Tea";
        int amount = 3;
        double price = 2.5;
        System.out.printf("%s: %d x %.2f = %.2f%n", product, amount, price, amount * price);
    }
}
`, 'Tea: 3 x 2.50 = 7.50', { notes: { 6: ['Four placeholders, four values. `%n` is the line end, because `printf` does not add one.', 'أربع خانات وأربع قيم. و`%n` نهاية السطر لأن `printf` لا تضيفها.'] } }),
      table(
        [['Placeholder', 'الخانة'], ['For', 'لأجل'], ['Example', 'مثال'], ['Result', 'الناتج']],
        ['%s', ['text (and anything else)', 'نص (وأي شيء آخر)'], '"%s!", "Hi"', 'Hi!'],
        ['%d', ['whole number', 'عدد صحيح'], '"%d", 42', '42'],
        ['%.2f', ['decimal, rounded to 2 places', 'عدد عشري مقرّب إلى خانتين'], '"%.2f", 3.14159', '3.14'],
        ['%,d', ['with separators for thousands', 'مع فواصل الآلاف'], '"%,d", 1234567', '1,234,567'],
        ['%5d', ['at least 5 wide, on the right', 'بعرض 5 على الأقل، إلى اليمين'], '"[%5d]", 42', '[   42]'],
        ['%-5s', ['at least 5 wide, on the left', 'بعرض 5 على الأقل، إلى اليسار'], '"[%-5s]", "Hi"', '[Hi   ]'],
        ['%%', ['a percent sign', 'علامة النسبة'], '"100%%"', '100%'],
      ),
      p('With fixed widths you get clean columns:', 'ومع العروض الثابتة تحصل على أعمدة مرتبة:'),
      java(`
public class Main {
    public static void main(String[] args) {
        System.out.printf("%-10s|%7s%n", "Product", "Price");
        System.out.printf("%-10s|%7.2f%n", "Tea", 2.5);
        System.out.printf("%-10s|%7.2f%n", "Cake", 12.0);
    }
}
`, 'Product   |  Price\nTea       |   2.50\nCake      |  12.00'),
      p('If you want the finished text without printing it, use `String.format`. It takes the same template and returns a `String`:', 'وإذا أردت النص الجاهز دون طباعته فاستخدم `String.format`، فهي تأخذ القالب نفسه وتعيد `String`:'),
      java(`
public class Main {
    public static void main(String[] args) {
        String label = String.format("%.1f km", 12.3456);
        System.out.println(label);
        System.out.println(label.length());
    }
}
`, '12.3 km\n7'),
      p('The placeholder has to match the type. `%d` with a decimal number is accepted by the compiler but stops the program:', 'ويجب أن تناسب الخانة النوع. يقبل المترجم `%d` مع عدد عشري لكن البرنامج يتوقف:'),
      java(`
public class Main {
    public static void main(String[] args) {
        System.out.printf("%d euros%n", 2.5);
    }
}
`, '', { err: 'java.util.IllegalFormatConversionException: d != java.lang.Double' }),
      warn('**`printf` follows the region set on your computer.** With Egypt, Saudi Arabia or Jordan, `printf("%.2f", 2.5)` prints `٢٫٥٠`, with Germany `2,50`. `println` always prints `2.5`. If you want the same output everywhere, make `Locale.setDefault(Locale.US);` the first line of `main` and add `import java.util.Locale;` at the top. After that, `nextDouble()` accepts the point as well.', '**تتبع `printf` المنطقة المضبوطة في حاسوبك.** مع مصر أو السعودية أو الأردن تطبع `printf("%.2f", 2.5)` القيمة `٢٫٥٠`، ومع ألمانيا `2,50`. أما `println` فتطبع `2.5` دائمًا. وإذا أردت الإخراج نفسه في كل مكان فاجعل `Locale.setDefault(Locale.US);` أول سطر في `main` وأضف `import java.util.Locale;` في الأعلى. وبعدها تقبل `nextDouble()` النقطة أيضًا.'),
      ex(fill('java', ['Print the average with exactly one decimal.', 'اطبع المتوسط بخانة عشرية واحدة بالضبط.'], `
public class Main {
    public static void main(String[] args) {
        String name = "Omar";
        double average = 17.0 / 3;
        System.out.printf("⟦0⟧ has an average of ⟦1⟧%n", name, average);
    }
}
`, [
        ['%s', ['`name` is a text.', '`name` نص.']],
        ['%.1f', ['5.666… is rounded to 5.7.', 'تُقرَّب 5.666… إلى 5.7.']],
      ], 'Omar has an average of 5.7')),
    ],
    check: [
      predict('java', `
public class Main {
    public static void main(String[] args) {
        System.out.printf("[%4d]%n", 7);
        System.out.printf("[%-4d]%n", 7);
    }
}
`, '[   7]\n[7   ]', ['Both are 4 characters wide. The minus moves the number to the left.', 'كلاهما بعرض 4 خانات، وعلامة الناقص تنقل العدد إلى اليسار.']),
      mcq(['What does `System.out.println("a\\nb");` print?', 'ماذا تطبع `System.out.println("a\\nb");`؟'], [
        no('a\\nb', ['Java replaces `\\n` while translating.', 'تستبدل جافا `\\n` أثناء الترجمة.']),
        yes(['a, and b on the next line', 'a ثم b في السطر التالي'], ['`\\n` is a single character: the line break.', '`\\n` حرف واحد: السطر الجديد.']),
        no('a b', ['A line break is not a space.', 'السطر الجديد ليس مسافة.']),
      ]),
      mcq(['Which is the right placeholder for a price of 4.999 to appear as 5.00?', 'ما الخانة الصحيحة ليظهر السعر 4.999 هكذا 5.00؟'], [
        no('%d', ['Only for whole numbers; the program would stop.', 'للأعداد الصحيحة فقط، وسيتوقف البرنامج.']),
        yes('%.2f', ['Two decimals, rounded.', 'خانتان عشريتان مع تقريب.']),
        no('%2f', ['That is a minimum width of 2. Without the point there are 6 decimals: 4.999000.', 'هذا عرض أدنى قدره 2. ومن دون النقطة تظهر 6 خانات: 4.999000.']),
      ]),
    ],
    src: ['ja-formatter', 'ja-basics', 'ja-jls'],
  },
} satisfies LessonFile;
