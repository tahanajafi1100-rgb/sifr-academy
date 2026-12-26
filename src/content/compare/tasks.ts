/** Small programs written in both languages. scripts/ runs both versions of each and compares them with `out`. */
import { INTRO } from './intro.ts';
import type { Task } from './types.ts';

export const TASKS: Task[] = [
  INTRO,
  {
    id: 'input',
    group: 'basics',
    title: ['Asking a question', 'طرح سؤال'],
    java: `import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        Scanner in = new Scanner(System.in);

        System.out.print("Your name: ");
        String name = in.nextLine();
        System.out.print("Your age: ");
        int age = in.nextInt();

        System.out.println(name + " will be " + (age + 10) + " in ten years.");
    }
}`,
    python: `name = input("Your name: ")
age = int(input("Your age: "))

print(f"{name} will be {age + 10} in ten years.")`,
    out: `Your name: ‹Taha›
Your age: ‹20›
Taha will be 30 in ten years.`,
    stdin: ['Taha', '20'],
    pairs: [
      { j: [1, 5], p: [], t: ['Java reads typed text through a tool from its library, the `Scanner`. It has to be imported and created. In Python, `input` is always there.', 'تقرأ جافا ما يُكتب عبر أداة من مكتبتها هي `Scanner`، ويجب استيرادها وإنشاؤها. أما `input` في بايثون فموجودة دائمًا.'] },
      { j: [7, 8], p: [1], t: ['Show the question, then wait for a line. Java needs two statements for this. Python’s `input` does both.', 'اعرض السؤال ثم انتظر سطرًا. تحتاج جافا إلى جملتين، وتقوم `input` في بايثون بالأمرين معًا.'] },
      { j: [9, 10], p: [2], t: ['An age has to be a number. `nextInt` reads one directly. `input` always delivers **text**, so `int(…)` has to turn it into a number.', 'يجب أن يكون العمر عددًا. تقرأه `nextInt` مباشرة. أما `input` فتسلّم **نصًا** دائمًا ولذلك تحوّله `int(…)` إلى عدد.'] },
      { j: [12], p: [4], t: ['Calculate and print. In Java the brackets around `age + 10` are important: without them, `+` would glue the digits 20 and 10 together. The Python f-string puts any value in braces straight into the text.', 'احسب واطبع. الأقواس حول `age + 10` في جافا مهمة: من دونها تلصق `+` الرقمين 20 و10 معًا. وفي بايثون تضع f-string أي قيمة بين الأقواس المعقوفة داخل النص مباشرة.'] },
      { j: [3, 4, 13, 14], p: [], t: ['The frame of every classic Java program: a class with `main` in it. Python needs none.', 'إطار كل برنامج جافا تقليدي: صنف بداخله `main`. ولا تحتاج بايثون إلى إطار.'] },
    ],
    whyJava: ['The keyboard is only one of many possible sources for Java: a `Scanner` can just as well read from a file or a text. That is why you have to say where it should read from: `System.in`.', 'لوحة المفاتيح في جافا مصدر واحد من مصادر كثيرة: يستطيع `Scanner` القراءة من ملف أو من نص أيضًا. لذلك يجب أن تحدد من أين يقرأ: `System.in`.'],
    whyPython: ['Python has built the most frequent case, a question in the terminal, into one short function. For files there is `open`.', 'وضعت بايثون الحالة الأكثر شيوعًا، وهي سؤال في الطرفية، في دالة قصيرة واحدة. وللملفات توجد `open`.'],
    run: ['Both programs stop at the question and wait. Only after Enter does the next line run. If you type `abc` as the age, both fail: Java with an `InputMismatchException`, Python with a `ValueError`.', 'يتوقف البرنامجان عند السؤال وينتظران، ولا يُنفَّذ السطر التالي إلا بعد Enter. وإذا كتبت `abc` مكان العمر فشل كلاهما: جافا بـ `InputMismatchException` وبايثون بـ `ValueError`.'],
  },
  {
    id: 'numbers',
    group: 'basics',
    title: ['Calculating', 'الحساب'],
    java: `public class Main {
    public static void main(String[] args) {
        int a = 7;
        int b = 2;

        System.out.println(a / b);
        System.out.println(a / 2.0);
        System.out.println(a % b);
        System.out.println((int) Math.pow(b, 10));
    }
}`,
    python: `a = 7
b = 2

print(a // b)
print(a / b)
print(a % b)
print(b ** 10)`,
    out: `3
3.5
1
1024`,
    pairs: [
      { j: [3, 4], p: [1, 2], t: ['Two whole numbers.', 'عددان صحيحان.'] },
      { j: [6], p: [4], t: ['Dividing without a remainder. In Java, `/` between two `int` values cuts the decimals off. Python has its own operator for it: `//`.', 'القسمة دون كسور. في جافا يقطع `/` بين قيمتي `int` الجزء العشري. وفي بايثون عامل خاص لذلك: `//`.'] },
      { j: [7], p: [5], t: ['Division with decimals. Java needs at least one decimal number, here `2.0`. In Python, `/` always keeps the decimals.', 'القسمة مع الكسور. تحتاج جافا إلى عدد عشري واحد على الأقل، وهو هنا `2.0`. وفي بايثون يُبقي `/` على الكسور دائمًا.'] },
      { j: [8], p: [6], t: ['The remainder of the division: 7 = 3 × 2 + 1.', 'باقي القسمة: 7 = 3 × 2 + 1.'] },
      { j: [9], p: [7], t: ['2 to the power of 10. In Java this is a method that returns a decimal number; `(int)` turns it into a whole one.', 'العدد 2 أس 10. هي في جافا دالة تعيد عددًا عشريًا، ويحوّله `(int)` إلى صحيح.'] },
      { j: [1, 2, 10, 11], p: [], t: ['The frame of the Java program.', 'إطار برنامج جافا.'] },
    ],
    whyJava: ['In Java the type of a calculation is fixed beforehand: `int` with `int` gives `int`. The processor can carry this out directly, and that is why `7 / 2` is 3. The price is a limit: an `int` ends at 2,147,483,647 and then silently overflows.', 'نوع العملية في جافا محدد مسبقًا: `int` مع `int` يعطي `int`. ينفّذ المعالج ذلك مباشرة ولهذا `7 / 2` تساوي 3. والثمن حدّ أقصى: ينتهي `int` عند 2147483647 ثم يطفح بصمت.'],
    whyPython: ['Python prefers what a person expects: `7 / 2` is 3.5. Whole numbers may become as long as you like, because Python reserves more memory when needed.', 'تفضّل بايثون ما يتوقعه الإنسان: `7 / 2` تساوي 3.5. ويمكن للأعداد الصحيحة أن تطول كما تشاء لأن بايثون تحجز ذاكرة إضافية عند الحاجة.'],
    run: ['Four lines, four results. Watch out with negative numbers: `-7 / 2` in Java is -3 (cut towards zero), `-7 // 2` in Python is -4 (rounded down).', 'أربعة أسطر وأربعة نواتج. وانتبه مع الأعداد السالبة: `-7 / 2` في جافا تساوي ‎-3 (قطع نحو الصفر) و`-7 // 2` في بايثون تساوي ‎-4 (تقريب نحو الأسفل).'],
  },
  {
    id: 'text',
    group: 'basics',
    title: ['Working with text', 'العمل مع النصوص'],
    java: `public class Main {
    public static void main(String[] args) {
        String word = "Academy";

        System.out.println(word.length());
        System.out.println(word.toUpperCase());
        System.out.println(word.substring(0, 4));

        if (word.equals("Academy")) {
            System.out.println("same text");
        }
        System.out.printf("%s costs %.2f%n", word, 9.5);
    }
}`,
    python: `word = "Academy"

print(len(word))
print(word.upper())
print(word[0:4])

if word == "Academy":
    print("same text")
print(f"{word} costs {9.5:.2f}")`,
    out: `7
ACADEMY
Acad
same text
Academy costs 9.50`,
    pairs: [
      { j: [3], p: [1], t: ['A text. Python also accepts single quotes. In Java these are reserved for a single character: `\'A\'`.', 'نص. تقبل بايثون علامات الاقتباس المفردة أيضًا، أما في جافا فهي مخصصة لحرف واحد: `\'A\'`.'] },
      { j: [5], p: [3], t: ['The number of characters. In Java you ask the text itself, in Python the function `len`, which also works for lists and dictionaries.', 'عدد الحروف. في جافا تسأل النص نفسه، وفي بايثون تسأل الدالة `len` التي تعمل أيضًا مع القوائم والقواميس.'] },
      { j: [6], p: [4], t: ['A new text in capital letters. `word` itself stays unchanged in both languages.', 'نص جديد بحروف كبيرة. ويبقى `word` نفسه دون تغيير في اللغتين.'] },
      { j: [7], p: [5], t: ['Positions 0 to 3. The end (4) is not included, in either language.', 'المواضع من 0 إلى 3. والنهاية (4) غير مشمولة في اللغتين.'] },
      { j: [9, 10, 11], p: [7, 8], t: ['Is the content the same? In Java you have to write `equals`. `==` would ask whether both are the same object in memory. In Python, `==` compares the content.', 'هل المحتوى نفسه؟ في جافا يجب أن تكتب `equals`، لأن `==` تسأل هل هما الكائن نفسه في الذاكرة. أما في بايثون فتقارن `==` المحتوى.'] },
      { j: [12], p: [9], t: ['Two decimal places. The pattern `%.2f` and the notation `:.2f` come from the same idea.', 'منزلتان عشريتان. النمط `%.2f` والكتابة `:.2f` من الفكرة نفسها.'] },
      { j: [1, 2, 13, 14], p: [], t: ['The frame of the Java program.', 'إطار برنامج جافا.'] },
    ],
    whyJava: ['A `String` is an object of the class library, not part of the basic types. So it brings its tools as methods, and `==` treats it like every other object: it compares references.', 'النص `String` كائن من مكتبة الأصناف وليس من الأنواع الأساسية. لذلك تأتي أدواته كدوال فيه، وتعامله `==` كأي كائن آخر: تقارن المراجع.'],
    whyPython: ['Python treats texts, lists and tuples alike: all of them are sequences. So `len`, `[0:4]` and `in` work with every one of them, and you learn them only once.', 'تعامل بايثون النصوص والقوائم والصفوف بالطريقة نفسها: كلها متتاليات. لذلك تعمل `len` و`[0:4]` و`in` معها كلها وتتعلمها مرة واحدة.'],
    run: ['Every line creates a new text or number and prints it. Nothing changes `word`: texts are immutable in both languages.', 'ينشئ كل سطر نصًا أو عددًا جديدًا ويطبعه. ولا شيء يغيّر `word`: النصوص غير قابلة للتغيير في اللغتين.'],
  },
  {
    id: 'if',
    group: 'flow',
    title: ['Making a decision', 'اتخاذ قرار'],
    java: `public class Main {
    public static void main(String[] args) {
        int points = 72;
        boolean onTime = true;

        if (points >= 90) {
            System.out.println("excellent");
        } else if (points >= 70 && onTime) {
            System.out.println("very good");
        } else {
            System.out.println("keep going");
        }
    }
}`,
    python: `points = 72
on_time = True

if points >= 90:
    print("excellent")
elif points >= 70 and on_time:
    print("very good")
else:
    print("keep going")`,
    out: 'very good',
    pairs: [
      { j: [3, 4], p: [1, 2], t: ['A number and a truth value. Java writes `true` in lower case, Python `True` with a capital letter. By custom names are `onTime` here and `on_time` there.', 'عدد وقيمة منطقية. تكتب جافا `true` بحرف صغير وبايثون `True` بحرف كبير. وجرت العادة على `onTime` هنا و`on_time` هناك.'] },
      { j: [6, 7], p: [4, 5], t: ['The first question. Java wants brackets around the condition and braces around the block. In Python, the colon and the indentation do this.', 'السؤال الأول. تريد جافا قوسين حول الشرط وأقواسًا معقوفة حول الجزء. وفي بايثون يقوم بذلك رمز النقطتين والإزاحة.'] },
      { j: [8, 9], p: [6, 7], t: ['Only asked if the first answer was no. `&&` and `and` mean the same: both sides must be true.', 'لا يُسأل إلا إذا كان الجواب الأول لا. و`&&` و`and` بالمعنى نفسه: يجب أن يصح الطرفان.'] },
      { j: [10, 11, 12], p: [8, 9], t: ['Everything else.', 'كل ما عدا ذلك.'] },
      { j: [1, 2, 13, 14], p: [], t: ['The frame of the Java program.', 'إطار برنامج جافا.'] },
    ],
    whyJava: ['For Java, line breaks and spaces are only decoration. The structure comes from the braces, so the program would work even if everything stood on one line. That is why good indentation is up to you.', 'الأسطر والمسافات في جافا للزينة فقط. تأتي البنية من الأقواس المعقوفة، ولهذا يعمل البرنامج حتى لو كُتب كله في سطر واحد. لذلك تقع مسؤولية الإزاحة الجيدة عليك.'],
    whyPython: ['Python turns what careful people do anyway into a rule: the indentation **is** the structure. This saves the braces, and the program always looks the way it works.', 'حوّلت بايثون ما يفعله المنظّمون أصلًا إلى قاعدة: الإزاحة **هي** البنية. توفر بذلك الأقواس ويبدو البرنامج دائمًا كما يعمل.'],
    run: ['72 is not at least 90, so the first block is skipped. 72 is at least 70 **and** `onTime` is true, so `very good` appears. The last block is not looked at any more.', 'العدد 72 ليس 90 أو أكثر فيُتجاوز الجزء الأول. و72 أكبر من 70 **و**`onTime` صحيح فتظهر `very good`. ولا يُنظر إلى الجزء الأخير بعد ذلك.'],
  },
  {
    id: 'for',
    group: 'flow',
    title: ['Repeating with for', 'التكرار بـ for'],
    java: `public class Main {
    public static void main(String[] args) {
        int total = 0;
        for (int i = 1; i <= 5; i++) {
            total += i;
        }
        System.out.println(total);

        String[] days = {"Sat", "Sun", "Mon"};
        for (String day : days) {
            System.out.println(day);
        }
    }
}`,
    python: `total = 0
for i in range(1, 6):
    total += i
print(total)

days = ["Sat", "Sun", "Mon"]
for day in days:
    print(day)`,
    out: `15
Sat
Sun
Mon`,
    pairs: [
      { j: [3], p: [1], t: ['The sum starts at 0.', 'يبدأ المجموع من 0.'] },
      { j: [4], p: [2], t: ['Count from 1 to 5. Java states start, condition and step separately. Python takes the numbers from `range(1, 6)`; the 6 is no longer included.', 'العد من 1 إلى 5. تذكر جافا البداية والشرط والخطوة كلًا على حدة، وتأخذ بايثون الأعداد من `range(1, 6)` حيث لا تُشمل 6.'] },
      { j: [5, 6], p: [3], t: ['Add the current number. This line runs five times.', 'أضف العدد الحالي. يُنفَّذ هذا السطر خمس مرات.'] },
      { j: [7], p: [4], t: ['After the loop: print once.', 'بعد الحلقة: طباعة مرة واحدة.'] },
      { j: [9], p: [6], t: ['Several texts in a row. Java uses an array of fixed length here, Python a list that may grow.', 'عدة نصوص متتالية. تستخدم جافا هنا مصفوفة بطول ثابت، وبايثون قائمة يمكن أن تكبر.'] },
      { j: [10, 11, 12], p: [7, 8], t: ['“For every day in days”. Almost word for word the same in both.', '«لكل يوم في الأيام». تكاد تكون الكلمات نفسها في اللغتين.'] },
      { j: [1, 2, 13, 14], p: [], t: ['The frame of the Java program.', 'إطار برنامج جافا.'] },
    ],
    whyJava: ['The notation with three parts comes from the language C. It is longer, but free in every respect: any start, any condition, any step, for example backwards or doubling each time.', 'جاءت الكتابة بأجزائها الثلاثة من لغة C. هي أطول لكنها حرة تمامًا: أي بداية وأي شرط وأي خطوة، كالعد العكسي أو المضاعفة كل مرة.'],
    whyPython: ['Python has only one kind of `for`: it goes through something that already exists. Counting, too, is only going through a range of numbers. This makes it nearly impossible to forget the step and end up in an endless loop.', 'لدى بايثون نوع واحد من `for`: يمر على شيء موجود. وحتى العد مجرد مرور على مدى من الأعداد. وهذا يجعل نسيان الخطوة والوقوع في حلقة لا نهائية شبه مستحيل.'],
    run: ['`total` takes on the values 1, 3, 6, 10, 15. Then the second loop prints each day once.', 'يأخذ `total` القيم 1 و3 و6 و10 و15. ثم تطبع الحلقة الثانية كل يوم مرة واحدة.'],
  },
  {
    id: 'while',
    group: 'flow',
    title: ['Repeating until something happens', 'التكرار حتى يحدث شيء'],
    java: `public class Main {
    public static void main(String[] args) {
        int n = 40;
        int steps = 0;

        while (n > 1) {
            n = n / 2;
            steps++;
        }
        System.out.println("Steps: " + steps);
    }
}`,
    python: `n = 40
steps = 0

while n > 1:
    n = n // 2
    steps += 1
print("Steps:", steps)`,
    out: 'Steps: 5',
    pairs: [
      { j: [3, 4], p: [1, 2], t: ['The number that is halved, and a counter.', 'العدد الذي سيُنصَّف وعدّاد.'] },
      { j: [6], p: [4], t: ['Checked before every round. Nobody knows beforehand how many rounds there will be; that is why it is a `while` loop.', 'يُفحص قبل كل دورة. لا أحد يعرف مسبقًا عدد الدورات ولذلك هي حلقة `while`.'] },
      { j: [7], p: [5], t: ['Halve it and drop the remainder: `/` for `int` in Java, `//` in Python.', 'نصّفه واترك الباقي: `/` مع `int` في جافا و`//` في بايثون.'] },
      { j: [8, 9], p: [6], t: ['One more step. Java has the short form `++`, Python does not.', 'خطوة إضافية. لدى جافا الصيغة القصيرة `++` وليست في بايثون.'] },
      { j: [10], p: [7], t: ['Print the result. `print` puts a space between two values by itself.', 'اطبع الناتج. تضع `print` مسافة بين القيمتين من نفسها.'] },
      { j: [1, 2, 11, 12], p: [], t: ['The frame of the Java program.', 'إطار برنامج جافا.'] },
    ],
    whyJava: ['The condition must be a real `boolean`. `while (n)` is refused by the compiler. This catches slips such as `while (n = 1)`.', 'يجب أن يكون الشرط `boolean` حقيقيًا. يرفض المترجم `while (n)`، وهذا يكشف زلات مثل `while (n = 1)`.'],
    whyPython: ['Python accepts any value as a condition: 0, an empty text and an empty list count as false. So `while n:` would mean “as long as n is not 0”.', 'تقبل بايثون أي قيمة كشرط: يُعد الصفر والنص الفارغ والقائمة الفارغة خطأ. فتعني `while n:` «ما دام n ليس صفرًا».'],
    run: ['`n` becomes 20, 10, 5, 2, 1. After five rounds the condition `n > 1` is false, and the program continues below the loop.', 'يصبح `n` بالتتابع 20 و10 و5 و2 و1. وبعد خمس دورات يصير الشرط `n > 1` خاطئًا ويتابع البرنامج بعد الحلقة.'],
  },
  {
    id: 'switch',
    group: 'flow',
    title: ['Choosing among many cases', 'الاختيار بين حالات كثيرة'],
    java: `public class Main {
    static String kind(String day) {
        return switch (day) {
            case "Friday", "Saturday" -> "weekend";
            case "Thursday" -> "almost there";
            default -> "workday";
        };
    }

    public static void main(String[] args) {
        System.out.println(kind("Saturday"));
        System.out.println(kind("Monday"));
    }
}`,
    python: `def kind(day):
    match day:
        case "Friday" | "Saturday":
            return "weekend"
        case "Thursday":
            return "almost there"
        case _:
            return "workday"

print(kind("Saturday"))
print(kind("Monday"))`,
    out: `weekend
workday`,
    pairs: [
      { j: [2], p: [1], t: ['A function that takes a day and gives back a text. Java names both types.', 'دالة تأخذ يومًا وتعيد نصًا. تذكر جافا النوعين.'] },
      { j: [3, 7, 8], p: [2], t: ['Look at the value of `day`. In Java the whole `switch` produces a value, which is returned.', 'انظر إلى قيمة `day`. في جافا ينتج `switch` كله قيمة تُعاد.'] },
      { j: [4], p: [3, 4], t: ['Two values with the same answer: a comma in Java, a vertical bar in Python.', 'قيمتان بالجواب نفسه: فاصلة في جافا وخط عمودي في بايثون.'] },
      { j: [5], p: [5, 6], t: ['A single value.', 'قيمة واحدة.'] },
      { j: [6], p: [7, 8], t: ['Everything else: `default` in Java, the underscore in Python.', 'كل ما عدا ذلك: `default` في جافا والشرطة السفلية في بايثون.'] },
      { j: [11, 12], p: [10, 11], t: ['Try it with two days.', 'جرّبها بيومين.'] },
      { j: [1, 10, 13, 14], p: [], t: ['The frame of the Java program.', 'إطار برنامج جافا.'] },
    ],
    whyJava: ['As this `switch` has to produce a value, the compiler insists that no case is missing. Without `default` the program would not be accepted.', 'لأن هذا الـ `switch` يجب أن ينتج قيمة يصر المترجم على ألا تنقص أي حالة. ومن دون `default` لا يُقبل البرنامج.'],
    whyPython: ['For a long time Python had only `elif`. `match` came with version 3.10. If no case fits, simply nothing happens; the function would then return `None`.', 'لم يكن في بايثون لفترة طويلة إلا `elif`، ثم جاءت `match` مع الإصدار 3.10. وإذا لم تناسب أي حالة لا يحدث شيء، وتعيد الدالة عندها `None`.'],
    run: ['The cases are compared from top to bottom. The first match counts, the rest is skipped. `Monday` fits none of the named ones, so the last one applies.', 'تُقارن الحالات من أعلى إلى أسفل، وأول تطابق هو المعتمد ويُتجاوز الباقي. ولا يطابق `Monday` أيًا من المذكور فتسري الحالة الأخيرة.'],
  },
  {
    id: 'list',
    group: 'data',
    title: ['A list that grows', 'قائمة تكبر'],
    java: `import java.util.ArrayList;
import java.util.Collections;
import java.util.List;

public class Main {
    public static void main(String[] args) {
        List<String> names = new ArrayList<>();
        names.add("Mona");
        names.add("Ali");
        names.add("Zaid");
        names.remove("Zaid");
        Collections.sort(names);

        System.out.println("First: " + names.get(0));
        System.out.println("Count: " + names.size());
        for (String n : names) {
            System.out.println("- " + n);
        }
    }
}`,
    python: `names = []
names.append("Mona")
names.append("Ali")
names.append("Zaid")
names.remove("Zaid")
names.sort()

print("First:", names[0])
print("Count:", len(names))
for n in names:
    print("-", n)`,
    out: `First: Ali
Count: 2
- Ali
- Mona`,
    pairs: [
      { j: [1, 2, 3], p: [], t: ['In Java, lists come from the class library and have to be imported. In Python they are part of the language.', 'القوائم في جافا من مكتبة الأصناف ويجب استيرادها، وهي في بايثون جزء من اللغة.'] },
      { j: [7], p: [1], t: ['An empty list. `<String>` says that only texts may go in. A Python list accepts anything.', 'قائمة فارغة. تقول `<String>` إن النصوص وحدها تدخلها. أما قائمة بايثون فتقبل أي شيء.'] },
      { j: [8, 9, 10], p: [2, 3, 4], t: ['Add at the end: `add` or `append`.', 'الإضافة في النهاية: `add` أو `append`.'] },
      { j: [11], p: [5], t: ['Remove a certain element. If it is not there, Java returns `false` and Python raises a `ValueError`.', 'حذف عنصر معين. وإذا لم يكن موجودًا أعادت جافا `false` ورفعت بايثون `ValueError`.'] },
      { j: [12], p: [6], t: ['Sort alphabetically. The list itself is changed.', 'ترتيب أبجدي، وتتغير القائمة نفسها.'] },
      { j: [14, 15], p: [8, 9], t: ['Read one element and ask for the length. Java uses methods, Python square brackets and `len`.', 'قراءة عنصر والسؤال عن الطول. تستخدم جافا دوالًا وبايثون الأقواس المربعة و`len`.'] },
      { j: [16, 17, 18], p: [10, 11], t: ['Go through all elements.', 'المرور على كل العناصر.'] },
      { j: [5, 6, 19, 20], p: [], t: ['The frame of the Java program.', 'إطار برنامج جافا.'] },
    ],
    whyJava: ['Java separates **what** a list can do (`List`) from **how** it is built (`ArrayList`, `LinkedList`). You can exchange the kind of list later without touching the rest. The type in brackets lets the compiler check everything that goes in and out.', 'تفصل جافا بين **ما** تستطيعه القائمة (`List`) و**كيف** بُنيت (`ArrayList` أو `LinkedList`). فيمكنك تبديل نوع القائمة لاحقًا دون لمس البقية. ويتيح النوع بين القوسين للمترجم فحص كل ما يدخل ويخرج.'],
    whyPython: ['Lists are so frequent that Python has built them into the grammar: `[]` creates one, `names[0]` reads from it. There is one kind for everyday life, and it is good enough for nearly everything.', 'القوائم شائعة إلى حد أن بايثون جعلتها جزءًا من قواعدها: `[]` تنشئ قائمة و`names[0]` تقرأ منها. يوجد نوع واحد للحياة اليومية ويكفي لكل شيء تقريبًا.'],
    run: ['After the three additions there are three names, after `remove` two. Sorting puts Ali before Mona. Then both are printed.', 'بعد الإضافات الثلاث توجد ثلاثة أسماء، وبعد `remove` اسمان. يضع الترتيب Ali قبل Mona ثم يُطبع الاثنان.'],
  },
  {
    id: 'dict',
    group: 'data',
    title: ['Counting words', 'عدّ الكلمات'],
    java: `import java.util.Map;
import java.util.TreeMap;

public class Main {
    public static void main(String[] args) {
        String text = "to be or not to be";
        Map<String, Integer> count = new TreeMap<>();

        for (String word : text.split(" ")) {
            count.put(word, count.getOrDefault(word, 0) + 1);
        }
        for (String word : count.keySet()) {
            System.out.println(word + ": " + count.get(word));
        }
    }
}`,
    python: `text = "to be or not to be"
count = {}

for word in text.split():
    count[word] = count.get(word, 0) + 1

for word in sorted(count):
    print(f"{word}: {count[word]}")`,
    out: `be: 2
not: 1
or: 1
to: 2`,
    pairs: [
      { j: [6], p: [1], t: ['The text to be examined.', 'النص الذي سنفحصه.'] },
      { j: [1, 2, 7], p: [2], t: ['A container for pairs: word → number. In Java a `Map` from the library, with both types written down. In Python a dictionary, `{}`.', 'حاوية لأزواج: كلمة ← عدد. في جافا `Map` من المكتبة مع كتابة النوعين، وفي بايثون قاموس `{}`.'] },
      { j: [9], p: [4], t: ['Split the text at the spaces and take one word after the other.', 'تقسيم النص عند المسافات وأخذ كلمة بعد أخرى.'] },
      { j: [10, 11], p: [5], t: ['The old number, or 0 if the word is new, plus 1. Then back into the container.', 'العدد القديم، أو 0 إذا كانت الكلمة جديدة، زائد 1، ثم يعود إلى الحاوية.'] },
      { j: [12], p: [7], t: ['All words in alphabetical order. The `TreeMap` keeps itself sorted. In Python, `sorted` does it at the moment it is needed.', 'كل الكلمات بالترتيب الأبجدي. تحافظ `TreeMap` على ترتيبها بنفسها، وفي بايثون ترتبها `sorted` لحظة الحاجة.'] },
      { j: [13, 14], p: [8], t: ['Look the number up by its word and print both.', 'جلب العدد بكلمته وطباعة الاثنين.'] },
      { j: [4, 5, 15, 16], p: [], t: ['The frame of the Java program.', 'إطار برنامج جافا.'] },
    ],
    whyJava: ['`Integer` instead of `int`: only objects are allowed in collections. Java wraps and unwraps the numbers by itself. You choose the fitting kind of map: `HashMap` (fast, no order) or `TreeMap` (sorted).', 'يُكتب `Integer` بدل `int` لأن المجموعات لا تقبل إلا الكائنات، وتغلّف جافا الأعداد وتفكها من نفسها. وتختار النوع المناسب: `HashMap` (سريعة دون ترتيب) أو `TreeMap` (مرتبة).'],
    whyPython: ['The dictionary is a basic building block of Python; the language itself is built with it on the inside. It keeps the order in which the words were added. For counting there is even something ready-made: `collections.Counter(text.split())`.', 'القاموس لبنة أساسية في بايثون، واللغة نفسها مبنية به من الداخل. ويحفظ ترتيب إضافة الكلمات. وللعد يوجد شيء جاهز أيضًا: `collections.Counter(text.split())`.'],
    run: ['`to` and `be` appear a second time and are raised from 1 to 2. At the end there are four different words.', 'تظهر `to` و`be` مرة ثانية فترتفعان من 1 إلى 2. وفي النهاية توجد أربع كلمات مختلفة.'],
  },
  {
    id: 'filter',
    group: 'data',
    title: ['Selecting and converting', 'الاختيار والتحويل'],
    java: `import java.util.List;

public class Main {
    public static void main(String[] args) {
        List<Integer> prices = List.of(5, 30, 12, 8);

        List<Integer> doubled = prices.stream()
            .filter(p -> p >= 10)
            .map(p -> p * 2)
            .toList();

        System.out.println(doubled);
    }
}`,
    python: `prices = [5, 30, 12, 8]

doubled = [p * 2 for p in prices if p >= 10]

print(doubled)`,
    out: '[60, 24]',
    pairs: [
      { j: [1, 5], p: [1], t: ['Four prices. `List.of` creates a list that can no longer be changed.', 'أربعة أسعار. تنشئ `List.of` قائمة لا يمكن تغييرها بعد ذلك.'] },
      { j: [7], p: [3], t: ['A new list is to be created from the old one. `stream()` sends the elements through the following stations one by one.', 'ستُنشأ قائمة جديدة من القديمة. ترسل `stream()` العناصر واحدًا واحدًا عبر المحطات التالية.'] },
      { j: [8], p: [3], t: ['Let only prices from 10 on pass. In Python this is the end of the line: `if p >= 10`.', 'السماح بمرور الأسعار من 10 فما فوق فقط. وهي في بايثون نهاية السطر: `if p >= 10`.'] },
      { j: [9], p: [3], t: ['Double each of them. In Python this is the beginning: `p * 2`.', 'مضاعفة كل منها. وهي في بايثون بداية السطر: `p * 2`.'] },
      { j: [10], p: [3], t: ['Collect the results in a list. In Python the square brackets do this.', 'جمع النواتج في قائمة. وتقوم بذلك الأقواس المربعة في بايثون.'] },
      { j: [12], p: [5], t: ['Print the new list. It looks the same in both languages.', 'طباعة القائمة الجديدة. ولها الشكل نفسه في اللغتين.'] },
      { j: [3, 4, 13, 14], p: [], t: ['The frame of the Java program.', 'إطار برنامج جافا.'] },
    ],
    whyJava: ['Streams use ordinary methods and lambdas instead of a special notation. The chain is read from top to bottom, exactly as it works, and further stations are easy to add.', 'تستخدم التدفقات دوالًا عادية وتعبيرات Lambda بدل كتابة خاصة. تُقرأ السلسلة من أعلى إلى أسفل كما تعمل تمامًا، ومن السهل إضافة محطات أخرى.'],
    whyPython: ['The list comprehension is modelled on mathematics: “all 2p with p from prices, for which p ≥ 10”. Very short, but if there are several conditions, an ordinary loop is easier to read.', 'القائمة المختصرة مأخوذة من الرياضيات: «كل 2p حيث p من prices وp ≥ 10». قصيرة جدًا، لكن مع عدة شروط تصبح الحلقة العادية أسهل قراءة.'],
    run: ['5 and 8 are sorted out. 30 and 12 become 60 and 24. The original list stays as it was.', 'يُستبعد 5 و8، ويصبح 30 و12 العددين 60 و24. وتبقى القائمة الأصلية كما كانت.'],
  },
  {
    id: 'nothing',
    group: 'data',
    title: ['When a value is missing', 'عندما تغيب القيمة'],
    java: `import java.util.HashMap;
import java.util.Map;

public class Main {
    public static void main(String[] args) {
        Map<String, String> phones = new HashMap<>();
        phones.put("Mona", "0100");

        String found = phones.get("Omar");
        if (found == null) {
            System.out.println("no number");
        }
        System.out.println(phones.getOrDefault("Omar", "unknown"));
    }
}`,
    python: `phones = {"Mona": "0100"}

found = phones.get("Omar")
if found is None:
    print("no number")
print(phones.get("Omar", "unknown"))`,
    out: `no number
unknown`,
    pairs: [
      { j: [1, 2, 6, 7], p: [1], t: ['A phone book with one entry. In Python the entry can be written into the braces right away.', 'دليل هاتف بمدخل واحد. وفي بايثون يمكن كتابة المدخل داخل الأقواس مباشرة.'] },
      { j: [9], p: [3], t: ['Omar is not in there. Both return “nothing”: `null` in Java, `None` in Python.', 'لا يوجد Omar فيه. تعيد كلتاهما «لا شيء»: `null` في جافا و`None` في بايثون.'] },
      { j: [10, 11, 12], p: [4, 5], t: ['Check before you use it. Python people write `is None`, not `== None`.', 'افحص قبل الاستخدام. يكتب مبرمجو بايثون `is None` لا `== None`.'] },
      { j: [13], p: [6], t: ['Shorter: name a substitute value right away.', 'أقصر: حدد قيمة بديلة مباشرة.'] },
      { j: [4, 5, 14, 15], p: [], t: ['The frame of the Java program.', 'إطار برنامج جافا.'] },
    ],
    whyJava: ['Every variable of a reference type may be `null`, and the compiler does not warn you. Calling a method on it leads to a `NullPointerException`, one of the most frequent errors in Java. For results that may be missing there is therefore also the class `Optional`.', 'يمكن لكل متغيّر من نوع مرجعي أن يكون `null` ولا يحذرك المترجم. واستدعاء دالة عليه يؤدي إلى `NullPointerException`، من أكثر أخطاء جافا شيوعًا. لذلك يوجد أيضًا الصنف `Optional` للنواتج التي قد تغيب.'],
    whyPython: ['`None` is a real object with a type of its own. `phones["Omar"]` with square brackets would not return `None` but raise a `KeyError`. So you choose yourself whether a missing key is an error.', 'القيمة `None` كائن حقيقي له نوعه. أما `phones["Omar"]` بالأقواس المربعة فلا تعيد `None` بل ترفع `KeyError`. فتختار بنفسك هل غياب المفتاح خطأ.'],
    run: ['The search finds nothing, so the condition is true and `no number` appears. The second request brings its own answer along.', 'لا يجد البحث شيئًا فيصح الشرط وتظهر `no number`. أما الطلب الثاني فيجلب جوابه معه.'],
  },
  {
    id: 'function',
    group: 'functions',
    title: ['A function with a default', 'دالة بقيمة افتراضية'],
    java: `public class Main {
    static double price(double net, double tax) {
        return net + net * tax;
    }

    static double price(double net) {
        return price(net, 0.2);
    }

    public static void main(String[] args) {
        System.out.println(price(50));
        System.out.println(price(50, 0.1));
    }
}`,
    python: `def price(net, tax=0.2):
    return net + net * tax

print(price(50))
print(price(50, tax=0.1))`,
    out: `60.0
55.0`,
    pairs: [
      { j: [2], p: [1], t: ['The head: name and parameters. Java also states every type, and in front the type of the result.', 'الرأس: الاسم والمُعاملات. وتذكر جافا أيضًا كل نوع، وفي البداية نوع الناتج.'] },
      { j: [3, 4], p: [2], t: ['The calculation. `return` hands the result back.', 'الحساب. وتعيد `return` الناتج.'] },
      { j: [6, 7, 8], p: [1], t: ['Java has no default values. A second method with the same name fills in the missing value (overloading). In Python `tax=0.2` is enough.', 'لا توجد في جافا قيم افتراضية. تكمل دالة ثانية بالاسم نفسه القيمة الناقصة (تحميل زائد). وفي بايثون يكفي `tax=0.2`.'] },
      { j: [11], p: [4], t: ['A call without the tax: 20 % is used.', 'استدعاء دون الضريبة: تُستخدم 20%.'] },
      { j: [12], p: [5], t: ['A call with your own tax. In Python you may write the name, which explains what 0.1 means.', 'استدعاء بضريبتك الخاصة. وفي بايثون يمكنك كتابة الاسم فيوضح معنى 0.1.'] },
      { j: [1, 10, 13, 14], p: [], t: ['The frame of the Java program.', 'إطار برنامج جافا.'] },
    ],
    whyJava: ['The compiler picks the version that fits the number and types of the arguments. That is why the types have to be in the head. In return you learn before the start if you pass a text by mistake.', 'يختار المترجم النسخة التي تناسب عدد الوسائط وأنواعها، لذلك يجب أن تكون الأنواع في الرأس. وفي المقابل تعرف قبل البدء إذا مرّرت نصًا بالخطأ.'],
    whyPython: ['In Python a name can stand for only one function. A second `def price` would replace the first one. Default values and named arguments do the job instead.', 'يدل الاسم في بايثون على دالة واحدة فقط، و`def price` ثانية ستستبدل الأولى. لذلك تقوم القيم الافتراضية والوسائط المسماة بالمهمة.'],
    run: ['50 + 50 × 0.2 = 60 and 50 + 50 × 0.1 = 55. Both languages show `.0`, because the results are decimal numbers.', '50 + 50 × 0.2 = 60 و50 + 50 × 0.1 = 55. وتعرض اللغتان `.0` لأن الناتجين عددان عشريان.'],
  },
  {
    id: 'errors',
    group: 'functions',
    title: ['Catching an error', 'التقاط خطأ'],
    java: `public class Main {
    static int read(String text) {
        try {
            return Integer.parseInt(text);
        } catch (NumberFormatException e) {
            System.out.println("Not a number: " + text);
            return 0;
        } finally {
            System.out.println("checked");
        }
    }

    public static void main(String[] args) {
        int sum = read("12") + read("1x");
        System.out.println(sum);
    }
}`,
    python: `def read(text):
    try:
        return int(text)
    except ValueError:
        print("Not a number:", text)
        return 0
    finally:
        print("checked")

total = read("12") + read("1x")
print(total)`,
    out: `checked
Not a number: 1x
checked
12`,
    pairs: [
      { j: [2], p: [1], t: ['A function that turns text into a number.', 'دالة تحوّل نصًا إلى عدد.'] },
      { j: [3, 4], p: [2, 3], t: ['Try it. If the text is not a number, both languages leave the block at this point.', 'المحاولة. وإذا لم يكن النص عددًا غادرت اللغتان الجزء عند هذه النقطة.'] },
      { j: [5, 6, 7], p: [4, 5, 6], t: ['The way out for exactly this kind of error: `catch` in Java, `except` in Python.', 'المخرج لهذا النوع من الأخطاء بالذات: `catch` في جافا و`except` في بايثون.'] },
      { j: [8, 9, 10, 11], p: [7, 8], t: ['Runs in every case, even after a `return`.', 'يُنفَّذ في كل الأحوال حتى بعد `return`.'] },
      { j: [14, 15], p: [10, 11], t: ['12 and the substitute value 0.', 'العدد 12 والقيمة البديلة 0.'] },
      { j: [1, 13, 16, 17], p: [], t: ['The frame of the Java program.', 'إطار برنامج جافا.'] },
    ],
    whyJava: ['Java divides errors into two groups. This one is unchecked, so catching it is voluntary. With others, such as errors when reading files, the compiler forces you to decide: `try` or `throws`.', 'تقسم جافا الأخطاء مجموعتين. هذا الخطأ غير مفحوص فالتقاطه اختياري. ومع غيره، كأخطاء قراءة الملفات، يجبرك المترجم على الاختيار: `try` أو `throws`.'],
    whyPython: ['Python does not force you to do anything. In exchange, trying and catching is a perfectly normal way to work there: “It is easier to ask for forgiveness than for permission” is a saying among Python people.', 'لا تجبرك بايثون على شيء. وفي المقابل تُعد المحاولة ثم الالتقاط طريقة عمل عادية جدًا فيها: «طلب المغفرة أسهل من طلب الإذن» مقولة معروفة بين مبرمجيها.'],
    run: ['For `"12"`, only `finally` reports. For `"1x"`, the conversion fails, the message appears, and `finally` follows. The program does not stop.', 'مع `"12"` لا يظهر إلا `finally`. ومع `"1x"` يفشل التحويل فتظهر الرسالة ويتبعها `finally`. ولا يتوقف البرنامج.'],
  },
  {
    id: 'lambda',
    group: 'functions',
    title: ['Sorting by your own rule', 'الترتيب بقاعدتك'],
    java: `import java.util.ArrayList;
import java.util.Comparator;
import java.util.List;

public class Main {
    public static void main(String[] args) {
        List<String> words = new ArrayList<>(List.of("banana", "fig", "apple"));

        words.sort(Comparator.comparing(w -> w.length()));

        System.out.println(String.join(", ", words));
    }
}`,
    python: `words = ["banana", "fig", "apple"]

words.sort(key=lambda w: len(w))

print(", ".join(words))`,
    out: 'fig, apple, banana',
    pairs: [
      { j: [1, 2, 3, 7], p: [1], t: ['Three words. `List.of` alone could not be sorted, because it cannot be changed. That is why it is copied into an `ArrayList`.', 'ثلاث كلمات. لا يمكن ترتيب `List.of` وحدها لأنها لا تتغير، لذلك تُنسخ إلى `ArrayList`.'] },
      { j: [9], p: [3], t: ['Sort by length. A small function without a name says what to compare: `w -> w.length()` in Java, `lambda w: len(w)` in Python.', 'الترتيب حسب الطول. تحدد دالة صغيرة بلا اسم ما يُقارن: `w -> w.length()` في جافا و`lambda w: len(w)` في بايثون.'] },
      { j: [11], p: [5], t: ['Join the words with a comma and a space.', 'وصل الكلمات بفاصلة ومسافة.'] },
      { j: [5, 6, 12, 13], p: [], t: ['The frame of the Java program.', 'إطار برنامج جافا.'] },
    ],
    whyJava: ['A lambda in Java is always the short form of an object that fulfils an interface, here `Comparator`. That is how the compiler knows what `w` is, although no type is written.', 'تعبير Lambda في جافا دائمًا اختصار لكائن ينفّذ واجهة، وهي هنا `Comparator`. وهكذا يعرف المترجم ما هو `w` مع أن النوع غير مكتوب.'],
    whyPython: ['Functions are values in Python. You could even pass `len` itself: `words.sort(key=len)`. A `lambda` is only needed if there is no suitable function yet.', 'الدوال قيم في بايثون، ويمكنك حتى تمرير `len` نفسها: `words.sort(key=len)`. ولا تحتاج إلى `lambda` إلا إذا لم توجد دالة مناسبة.'],
    run: ['For every word the length is determined (6, 3, 5) and the words are put in order by it. Words of equal length keep their order in both languages.', 'يُحسب طول كل كلمة (6 و3 و5) وتُرتب الكلمات وفقه. والكلمات المتساوية في الطول تحتفظ بترتيبها في اللغتين.'],
  },
  {
    id: 'class',
    group: 'objects',
    title: ['A class of your own', 'صنف خاص بك'],
    java: `class Account {
    double balance;

    Account(double start) {
        this.balance = start;
    }

    void deposit(double amount) {
        this.balance += amount;
    }

    @Override
    public String toString() {
        return "Balance: " + balance;
    }
}

public class Main {
    public static void main(String[] args) {
        Account a = new Account(10);
        a.deposit(5.5);
        System.out.println(a);
    }
}`,
    python: `class Account:
    def __init__(self, start):
        self.balance = start

    def deposit(self, amount):
        self.balance += amount

    def __str__(self):
        return f"Balance: {self.balance}"

a = Account(10)
a.deposit(5.5)
print(a)`,
    out: 'Balance: 15.5',
    pairs: [
      { j: [1], p: [1], t: ['The plan for accounts.', 'مخطط الحسابات.'] },
      { j: [2], p: [3], t: ['Java lists the fields at the beginning. In Python an attribute comes into being when something is assigned to it for the first time.', 'تسرد جافا الحقول في البداية. وفي بايثون تنشأ الخاصية عند أول إسناد إليها.'] },
      { j: [4, 5, 6], p: [2, 3], t: ['Runs when an object is created. In Java it is called like the class, in Python always `__init__`.', 'يُنفَّذ عند إنشاء كائن. اسمه في جافا اسم الصنف وفي بايثون `__init__` دائمًا.'] },
      { j: [8, 9, 10], p: [5, 6], t: ['A method that changes the object. `self` stands visibly among the parameters in Python; in Java `this` is there without being listed.', 'دالة تغيّر الكائن. تظهر `self` بين المُعاملات في بايثون، أما `this` في جافا فموجودة دون ذكرها.'] },
      { j: [12, 13, 14, 15, 16], p: [8, 9], t: ['How should the object appear as text? Both languages ask a method with a fixed name.', 'كيف يظهر الكائن كنص؟ تسأل اللغتان دالة باسم ثابت.'] },
      { j: [20], p: [11], t: ['Create an object. Java writes `new`, Python calls the class like a function.', 'إنشاء كائن. تكتب جافا `new` وتستدعي بايثون الصنف كأنه دالة.'] },
      { j: [21, 22], p: [12, 13], t: ['Use it and print it.', 'استخدامه وطباعته.'] },
      { j: [18, 19, 23, 24], p: [], t: ['The frame of the Java program.', 'إطار برنامج جافا.'] },
    ],
    whyJava: ['The compiler wants to know in advance which fields an object has and of what type. Then it can check every access, and the object gets a fixed layout in memory.', 'يريد المترجم أن يعرف مسبقًا حقول الكائن وأنواعها. عندها يستطيع فحص كل وصول إليها، ويحصل الكائن على ترتيب ثابت في الذاكرة.'],
    whyPython: ['Objects in Python can receive new attributes at any time. This is flexible, but a slip such as `a.balence = 5` creates a new attribute instead of an error.', 'تستطيع الكائنات في بايثون استقبال خصائص جديدة في أي وقت. هذا مرن، لكن زلة مثل `a.balence = 5` تنشئ خاصية جديدة بدل خطأ.'],
    run: ['The object starts with 10, `deposit` makes it 15.5, and `print` or `println` asks the object for its text.', 'يبدأ الكائن بـ 10 وتجعله `deposit` 15.5، ثم تطلب `print` أو `println` من الكائن نصه.'],
  },
  {
    id: 'protect',
    group: 'objects',
    title: ['Protecting data', 'حماية البيانات'],
    java: `class Thermostat {
    private int degrees = 20;

    int getDegrees() {
        return degrees;
    }

    void setDegrees(int value) {
        if (value < 5 || value > 30) {
            System.out.println("Refused: " + value);
            return;
        }
        degrees = value;
    }
}

public class Main {
    public static void main(String[] args) {
        Thermostat t = new Thermostat();
        t.setDegrees(22);
        t.setDegrees(90);
        System.out.println(t.getDegrees());
    }
}`,
    python: `class Thermostat:
    def __init__(self):
        self._degrees = 20

    @property
    def degrees(self):
        return self._degrees

    @degrees.setter
    def degrees(self, value):
        if value < 5 or value > 30:
            print("Refused:", value)
            return
        self._degrees = value

t = Thermostat()
t.degrees = 22
t.degrees = 90
print(t.degrees)`,
    out: `Refused: 90
22`,
    pairs: [
      { j: [1, 2], p: [1, 2, 3], t: ['The protected value. `private` is enforced by the compiler. The underscore in Python is an agreement: “please do not touch”.', 'القيمة المحمية. تفرض جافا `private` عبر المترجم. أما الشرطة السفلية في بايثون فاتفاق: «رجاءً لا تلمس».'] },
      { j: [4, 5, 6], p: [5, 6, 7], t: ['Reading is allowed. `@property` makes the call look like an ordinary attribute.', 'القراءة مسموحة. وتجعل `@property` الاستدعاء يبدو كخاصية عادية.'] },
      { j: [8], p: [9, 10], t: ['Writing only goes through this door.', 'لا تمر الكتابة إلا من هذا الباب.'] },
      { j: [9, 10, 11, 12], p: [11, 12, 13], t: ['The guard: nonsense is refused.', 'الحارس: تُرفض القيم غير المنطقية.'] },
      { j: [13, 14, 15], p: [14], t: ['Everything is fine, so store it.', 'كل شيء سليم فلنخزّنها.'] },
      { j: [19, 20, 21, 22], p: [16, 17, 18, 19], t: ['In Java you see the method calls. In Python it looks like an assignment, but the check runs all the same.', 'في جافا ترى استدعاء الدوال. وفي بايثون يبدو الأمر كإسناد عادي لكن الفحص يعمل كما هو.'] },
      { j: [17, 18, 23, 24], p: [], t: ['The frame of the Java program.', 'إطار برنامج جافا.'] },
    ],
    whyJava: ['In large teams you cannot rely on everyone reading the documentation. `private` makes sure that nobody outside depends on the inner workings, and that they can be changed later.', 'لا يمكن في الفرق الكبيرة الاعتماد على أن يقرأ الجميع التوثيق. تضمن `private` ألا يعتمد أحد في الخارج على التفاصيل الداخلية فيمكن تغييرها لاحقًا.'],
    whyPython: ['Python trusts its users: “We are all consenting adults here” is a popular saying. You start with a plain attribute. If a check becomes necessary later, `@property` adds it without changing the calls.', 'تثق بايثون بمستخدميها، ومن أقوالهم الشائعة «كلنا هنا راشدون». تبدأ بخاصية عادية، وإذا احتجت إلى فحص لاحقًا أضافته `@property` دون تغيير الاستدعاءات.'],
    run: ['22 is accepted. 90 is refused, and the old value remains. So 22 is printed at the end.', 'تُقبل 22 وتُرفض 90 وتبقى القيمة القديمة. لذلك تُطبع 22 في النهاية.'],
  },
  {
    id: 'inherit',
    group: 'objects',
    title: ['Inheriting and changing', 'الوراثة والتغيير'],
    java: `class Animal {
    String name;

    Animal(String name) {
        this.name = name;
    }

    String sound() {
        return "...";
    }
}

class Cat extends Animal {
    Cat(String name) {
        super(name);
    }

    @Override
    String sound() {
        return "Meow";
    }
}

public class Main {
    public static void main(String[] args) {
        Animal[] all = {new Cat("Tom"), new Animal("Fish")};
        for (Animal a : all) {
            System.out.println(a.name + ": " + a.sound());
        }
    }
}`,
    python: `class Animal:
    def __init__(self, name):
        self.name = name

    def sound(self):
        return "..."

class Cat(Animal):
    def sound(self):
        return "Meow"

for a in [Cat("Tom"), Animal("Fish")]:
    print(a.name + ": " + a.sound())`,
    out: `Tom: Meow
Fish: ...`,
    pairs: [
      { j: [1, 2, 4, 5, 6], p: [1, 2, 3], t: ['The parent class with a name.', 'الصنف الأب ومعه اسم.'] },
      { j: [8, 9, 10, 11], p: [5, 6], t: ['What an animal does by default.', 'ما يفعله الحيوان افتراضيًا.'] },
      { j: [13], p: [8], t: ['A cat is an animal. Java says `extends`, Python puts the parent in brackets.', 'القطة حيوان. تقول جافا `extends` وتضع بايثون الأب بين قوسين.'] },
      { j: [14, 15, 16], p: [], t: ['Constructors are not inherited in Java. The cat has to pass the name on to the parent. In Python, `__init__` is inherited like every other method.', 'المُنشئات لا تورَّث في جافا، فعلى القطة تمرير الاسم إلى الأب. وفي بايثون تورَّث `__init__` كأي دالة أخرى.'] },
      { j: [18, 19, 20, 21, 22], p: [9, 10], t: ['The cat replaces the method. In Java, `@Override` lets the compiler check that it really replaces something.', 'تستبدل القطة الدالة. وتتيح `@Override` في جافا للمترجم التأكد من أنها تستبدل شيئًا فعلًا.'] },
      { j: [26, 27, 28, 29], p: [12, 13], t: ['One loop for different animals. The object itself decides which `sound` runs.', 'حلقة واحدة لحيوانات مختلفة. ويقرر الكائن نفسه أي `sound` تُنفَّذ.'] },
      { j: [24, 25, 30, 31], p: [], t: ['The frame of the Java program.', 'إطار برنامج جافا.'] },
    ],
    whyJava: ['The array has the type `Animal[]`. So the compiler permits only calls that **every** animal understands. Exactly one parent class is allowed, which keeps it clear where a method comes from.', 'نوع المصفوفة `Animal[]`، فلا يسمح المترجم إلا باستدعاءات يفهمها **كل** حيوان. ويُسمح بصنف أب واحد فقط، فيبقى مصدر الدالة واضحًا.'],
    whyPython: ['Python only looks at the moment of the call whether `a` has a method `sound`. A class may have several parents; a fixed order (MRO) then decides who is asked first.', 'لا تنظر بايثون إلا لحظة الاستدعاء هل لدى `a` دالة `sound`. ويمكن للصنف أن يكون له عدة آباء، ويحدد ترتيب ثابت (MRO) من يُسأل أولًا.'],
    run: ['In the first round `a` is a cat, so its own version runs. In the second it is a plain animal, so the version of the parent runs.', 'في الدورة الأولى `a` قطة فتُنفَّذ نسختها. وفي الثانية حيوان عادي فتُنفَّذ نسخة الأب.'],
  },
  {
    id: 'interface',
    group: 'objects',
    title: ['Promises between classes', 'وعود بين الأصناف'],
    java: `interface Speaker {
    String speak();
}

class Robot implements Speaker {
    public String speak() {
        return "BEEP";
    }
}

class Parrot implements Speaker {
    public String speak() {
        return "Hello";
    }
}

public class Main {
    static void show(Speaker s) {
        System.out.println(s.speak());
    }

    public static void main(String[] args) {
        show(new Robot());
        show(new Parrot());
    }
}`,
    python: `class Robot:
    def speak(self):
        return "BEEP"

class Parrot:
    def speak(self):
        return "Hello"

def show(s):
    print(s.speak())

show(Robot())
show(Parrot())`,
    out: `BEEP
Hello`,
    pairs: [
      { j: [1, 2, 3], p: [], t: ['Java writes the promise down: “whoever is a Speaker has a method `speak`”. Python gets by without it.', 'تكتب جافا الوعد صراحة: «من كان Speaker فلديه الدالة `speak`». وتستغني بايثون عنه.'] },
      { j: [5, 6, 7, 8, 9], p: [1, 2, 3], t: ['The robot. In Java it announces with `implements` that it keeps the promise.', 'الروبوت. ويعلن في جافا بـ `implements` أنه يفي بالوعد.'] },
      { j: [11, 12, 13, 14, 15], p: [5, 6, 7], t: ['The parrot. It is not related to the robot, but it can do the same thing.', 'الببغاء. لا قرابة بينه وبين الروبوت لكنه يستطيع الشيء نفسه.'] },
      { j: [18, 19, 20], p: [9, 10], t: ['Accepts everything that can speak. In Java the type `Speaker` guarantees it. Python simply tries.', 'تقبل كل ما يستطيع الكلام. يضمن ذلك في جافا النوع `Speaker`، أما بايثون فتجرّب ببساطة.'] },
      { j: [23, 24], p: [12, 13], t: ['Two quite different objects, the same call.', 'كائنان مختلفان تمامًا والاستدعاء نفسه.'] },
      { j: [17, 22, 25, 26], p: [], t: ['The frame of the Java program.', 'إطار برنامج جافا.'] },
    ],
    whyJava: ['The compiler has to know before the start that `s.speak()` exists. The interface is the proof. If `Robot` forgets the method, the program is not translated at all.', 'يجب أن يعرف المترجم قبل البدء أن `s.speak()` موجودة، والواجهة هي الدليل. وإذا نسي `Robot` الدالة فلن يُترجم البرنامج أصلًا.'],
    whyPython: ['“If it walks like a duck and quacks like a duck, it is a duck.” In this **duck typing**, only what an object can do counts, not what it is called. Those who want more certainty can describe the expectation with `typing.Protocol` and have it checked by a tool.', '«إذا مشى كالبطة وصاح كالبطة فهو بطة.» في هذا الأسلوب (**duck typing**) المهم ما يستطيعه الكائن لا اسمه. ومن أراد يقينًا أكبر يصف التوقع بـ `typing.Protocol` وتفحصه أداة.'],
    run: ['`show` is called twice and calls `speak` on whatever it was given. If you passed a number, Java would refuse to start, while Python would raise an `AttributeError` at this line.', 'تُستدعى `show` مرتين وتستدعي `speak` على ما مُرّر إليها. ولو مرّرت عددًا لرفضت جافا البدء، بينما ترفع بايثون `AttributeError` عند هذا السطر.'],
  },
];
