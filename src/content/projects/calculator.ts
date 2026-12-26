import { java, like, p, py, tip } from '../dsl.ts';
import type { ProjectBody } from './index.ts';
import { both, whole } from './kit.ts';

const body: ProjectBody = {
  what: ['A calculator for the terminal. It asks for a number, an operation and a second number, and shows the result. That sounds small, but it contains what almost every program needs: input, a decision, a loop, and an answer to the question “what if someone types nonsense?”', 'آلة حاسبة للطرفية. تطلب عددًا ثم عملية ثم عددًا ثانيًا وتعرض الناتج. يبدو ذلك صغيرًا، لكنه يحتوي ما يحتاجه كل برنامج تقريبًا: الإدخال والقرار والحلقة، وجوابًا عن سؤال «ماذا لو كتب أحد شيئًا بلا معنى؟»'],
  needs: [
    ['It asks for a number, one of the operations `+ - * /`, and a second number.', 'يطلب عددًا، ثم إحدى العمليات `+ - * /`، ثم عددًا ثانيًا.'],
    ['It shows the whole calculation in one line, for example `6 * 7 = 42`.', 'يعرض العملية كاملة في سطر واحد، مثل `6 * 7 = 42`.'],
    ['If something that is not a number is typed, it asks again instead of crashing.', 'إذا كُتب شيء ليس عددًا سأل مرة أخرى بدل أن ينهار.'],
    ['Dividing by zero and unknown operations lead to a clear message.', 'القسمة على صفر والعمليات غير المعروفة تؤديان إلى رسالة واضحة.'],
    ['Afterwards it offers another calculation, until the user has had enough.', 'ثم يعرض عملية أخرى إلى أن يكتفي المستخدم.'],
  ],
  before: { python: ['py-input', 'py-if', 'py-while', 'py-functions', 'py-try'], java: ['ja-scanner', 'ja-switch', 'ja-while', 'ja-methods', 'ja-exceptions'] },
  steps: [
    ...both(['Read two numbers', 'اقرأ عددين'], [
      p('Start with the smallest thing that works: two questions and one addition. `input` always gives you text, so `float` turns it into a number. `float` instead of `int`, so that `2.5` is allowed as well.', 'ابدأ بأصغر شيء يعمل: سؤالان وعملية جمع واحدة. تعطيك `input` نصًا دائمًا فتحوّله `float` إلى عدد. واخترنا `float` بدل `int` ليُسمح بـ `2.5` أيضًا.'),
      py(`
a = float(input("First number: "))
b = float(input("Second number: "))
print(a + b)
`, 'First number: ‹6›\nSecond number: ‹2.5›\n8.5', { stdin: ['6', '2.5'] }),
      tip('Run after every step. If something breaks, the cause is in the few lines you wrote last.', 'شغّل بعد كل خطوة. فإذا تعطل شيء كان السبب في الأسطر القليلة التي كتبتها أخيرًا.'),
    ], [
      p('Start with the smallest thing that works: two questions and one addition. `nextLine` gives you the line as text, `Double.parseDouble` turns it into a number. `double` instead of `int`, so that `2.5` is allowed as well.', 'ابدأ بأصغر شيء يعمل: سؤالان وعملية جمع واحدة. تعطيك `nextLine` السطر كنص، وتحوّله `Double.parseDouble` إلى عدد. واخترنا `double` بدل `int` ليُسمح بـ `2.5` أيضًا.'),
      java(`
import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        Scanner in = new Scanner(System.in);

        System.out.print("First number: ");
        double a = Double.parseDouble(in.nextLine());
        System.out.print("Second number: ");
        double b = Double.parseDouble(in.nextLine());

        System.out.println(a + b);
    }
}
`, 'First number: ‹6›\nSecond number: ‹2.5›\n8.5', { stdin: ['6', '2.5'] }),
      tip('Why not `nextDouble`? It leaves the rest of the line behind, and the next `nextLine` would then read an empty text. Reading whole lines avoids this trap.', 'لماذا لم نستخدم `nextDouble`؟ لأنها تترك بقية السطر، فتقرأ `nextLine` التالية نصًا فارغًا. وقراءة أسطر كاملة تجنّبك هذا الفخ.'),
    ]),
    ...both(['Choose the operation', 'اختر العملية'], [
      p('Now a decision. Keep it in a function of its own: numbers go in, the result comes out. It neither asks nor prints, and that is why you can test it without typing anything.', 'والآن القرار. ضعه في دالة خاصة به: تدخل الأعداد ويخرج الناتج. لا تسأل الدالة ولا تطبع، ولهذا يمكنك تجربتها دون كتابة أي شيء.'),
      py(`
def calculate(a, op, b):
    if op == "+":
        return a + b
    if op == "-":
        return a - b
    if op == "*":
        return a * b
    if op == "/":
        return a / b

print(calculate(6, "*", 7))
print(calculate(1, "/", 4))
print(calculate(2, "^", 3))
`, '42\n0.25\nNone', { notes: { 3: ['`return` leaves the function at once, so no `elif` is needed.', 'تغادر `return` الدالة فورًا، فلا حاجة إلى `elif`.'], 13: ['No `if` matches `^`. The function reaches its end without a `return` and gives back `None`. We will turn that into a proper message soon.', 'لا يطابق أي `if` الرمز `^`. تصل الدالة إلى نهايتها دون `return` فتعيد `None`. وسنجعلها رسالة مفهومة بعد قليل.'] } }),
    ], [
      p('Now a decision. Keep it in a method of its own: numbers go in, the result comes out. It neither asks nor prints, and that is why you can test it without typing anything.', 'والآن القرار. ضعه في دالة خاصة به: تدخل الأعداد ويخرج الناتج. لا تسأل الدالة ولا تطبع، ولهذا يمكنك تجربتها دون كتابة أي شيء.'),
      java(`
public class Main {
    static double calculate(double a, String op, double b) {
        return switch (op) {
            case "+" -> a + b;
            case "-" -> a - b;
            case "*" -> a * b;
            case "/" -> a / b;
            default -> 0;
        };
    }

    public static void main(String[] args) {
        System.out.println(calculate(6, "*", 7));
        System.out.println(calculate(1, "/", 4));
        System.out.println(calculate(1, "/", 0));
    }
}
`, '42.0\n0.25\nInfinity', { notes: { 8: ['A `switch` that has to produce a value needs an answer for everything else. Zero is a poor one: it looks like a real result. We will change that next.', 'يحتاج `switch` الذي يجب أن ينتج قيمة إلى جواب لكل ما عدا ذلك. والصفر جواب سيئ لأنه يبدو ناتجًا حقيقيًا. وسنغيّره في الخطوة التالية.'], 15: ['A surprise: dividing a `double` by zero is not an error in Java. The result is the special value `Infinity`.', 'مفاجأة: قسمة `double` على صفر ليست خطأ في جافا، بل الناتج هو القيمة الخاصة `Infinity`.'] } }),
    ]),
    ...both(['Report what cannot be calculated', 'أبلغ عمّا لا يمكن حسابه'], [
      p('Two things can go wrong here. Python already reports the division by zero by itself (`ZeroDivisionError`). For an unknown operation, `raise` reports an error of our own. The function only says **what** is wrong. What happens then is decided by the caller, with `try`.', 'يمكن أن يفشل هنا أمران. القسمة على صفر تبلغ عنها بايثون من نفسها (`ZeroDivisionError`). وللعملية غير المعروفة نبلّغ نحن عن خطأ بـ `raise`. تقول الدالة **ما** الخطأ فقط، ويقرر من استدعاها ما يحدث بعده باستخدام `try`.'),
      py(`
def calculate(a, op, b):
    if op == "+":
        return a + b
    if op == "/":
        return a / b
    raise ValueError("Unknown operation: " + op)

for b, op in [(4, "/"), (0, "/"), (3, "^")]:
    try:
        print(calculate(1, op, b))
    except ZeroDivisionError:
        print("Nobody can divide by zero.")
    except ValueError as error:
        print(error)
`, '0.25\nNobody can divide by zero.\nUnknown operation: ^'),
    ], [
      p('Two things can go wrong here: a division by zero and an unknown operation. In both cases `throw` stops the method with a message. It only says **what** is wrong. What happens then is decided by the caller, with `try` and `catch`.', 'يمكن أن يفشل هنا أمران: القسمة على صفر وعملية غير معروفة. في الحالتين توقف `throw` الدالة مع رسالة. وهي تقول **ما** الخطأ فقط، ويقرر من استدعاها ما يحدث بعده باستخدام `try` و`catch`.'),
      java(`
public class Main {
    static double calculate(double a, String op, double b) {
        if (op.equals("/") && b == 0) {
            throw new IllegalArgumentException("Nobody can divide by zero.");
        }
        return switch (op) {
            case "+" -> a + b;
            case "/" -> a / b;
            default -> throw new IllegalArgumentException("Unknown operation: " + op);
        };
    }

    static void attempt(double a, String op, double b) {
        try {
            System.out.println(calculate(a, op, b));
        } catch (IllegalArgumentException e) {
            System.out.println(e.getMessage());
        }
    }

    public static void main(String[] args) {
        attempt(1, "/", 4);
        attempt(1, "/", 0);
        attempt(1, "^", 3);
    }
}
`, '0.25\nNobody can divide by zero.\nUnknown operation: ^'),
    ]),
    ...both(['Keep asking until it is a number', 'اسأل حتى يكون عددًا'], [
      p('Type `six` in step 1, and the program dies with a `ValueError`. So catch it, and ask again. The loop has no visible end: the only way out is the `return` after a successful conversion.', 'اكتب `six` في الخطوة 1 فيموت البرنامج بـ `ValueError`. إذن التقطه واسأل من جديد. لا تظهر للحلقة نهاية: المخرج الوحيد هو `return` بعد تحويل ناجح.'),
      py(`
def ask_number(question):
    while True:
        text = input(question)
        try:
            return float(text)
        except ValueError:
            print("That is not a number. Try again.")

print(ask_number("First number: ") * 2)
`, 'First number: ‹six›\nThat is not a number. Try again.\nFirst number: ‹6›\n12.0', { stdin: ['six', '6'] }),
      like('Like a patient official at a counter: “I cannot read that, please fill it in again”, until the form is right.', 'مثل موظف صبور خلف الشباك يقول: «لا أستطيع قراءة هذا، املأه من جديد» إلى أن تصبح الاستمارة صحيحة.'),
    ], [
      p('Type `six` in step 1, and the program dies with a `NumberFormatException`. So catch it, and ask again. The loop has no visible end: the only way out is the `return` after a successful conversion.', 'اكتب `six` في الخطوة 1 فيموت البرنامج بـ `NumberFormatException`. إذن التقطه واسأل من جديد. لا تظهر للحلقة نهاية: المخرج الوحيد هو `return` بعد تحويل ناجح.'),
      java(`
import java.util.Scanner;

public class Main {
    static final Scanner IN = new Scanner(System.in);

    static double askNumber(String question) {
        while (true) {
            System.out.print(question);
            try {
                return Double.parseDouble(IN.nextLine());
            } catch (NumberFormatException e) {
                System.out.println("That is not a number. Try again.");
            }
        }
    }

    public static void main(String[] args) {
        System.out.println(askNumber("First number: ") * 2);
    }
}
`, 'First number: ‹six›\nThat is not a number. Try again.\nFirst number: ‹6›\n12.0', { stdin: ['six', '6'], notes: { 4: ['One `Scanner` for the whole program, so that every method can use it. Two of them on the same keyboard would steal lines from each other.', '‏`Scanner` واحد للبرنامج كله لتستخدمه كل دالة. ولو وُجد اثنان على لوحة المفاتيح نفسها لسرق أحدهما أسطر الآخر.'] } }),
      like('Like a patient official at a counter: “I cannot read that, please fill it in again”, until the form is right.', 'مثل موظف صبور خلف الشباك يقول: «لا أستطيع قراءة هذا، املأه من جديد» إلى أن تصبح الاستمارة صحيحة.'),
    ]),
    ...both(['Put it together and repeat', 'اجمع الأجزاء وكرّر'], [
      p('All parts exist and have been tried out one by one. What is missing is the frame around them: a loop that calculates, asks “another one?” and ends when the answer is anything other than `y`. There is one more detail: `6.0 * 7.0 = 42.0` looks clumsy, so a small function leaves out the `.0`.', 'كل الأجزاء موجودة وجُرّبت واحدًا واحدًا. ينقص الإطار حولها: حلقة تحسب ثم تسأل «عملية أخرى؟» وتنتهي عندما يكون الجواب أي شيء غير `y`. وبقي تفصيل واحد: يبدو `6.0 * 7.0 = 42.0` ثقيلًا، لذلك تحذف دالة صغيرة الجزء `.0`.'),
      p('Now try to assemble it yourself before you look at the complete program below.', 'حاول الآن تجميعه بنفسك قبل أن تنظر إلى البرنامج الكامل في الأسفل.'),
    ], [
      p('All parts exist and have been tried out one by one. What is missing is the frame around them. A calculation always takes place at least once, so `do … while` fits: first the work, then the question. There is one more detail: `6.0 * 7.0 = 42.0` looks clumsy, so a small method leaves out the `.0`.', 'كل الأجزاء موجودة وجُرّبت واحدًا واحدًا. ينقص الإطار حولها. تحدث عملية واحدة على الأقل دائمًا فتناسبها `do … while`: العمل أولًا ثم السؤال. وبقي تفصيل واحد: يبدو `6.0 * 7.0 = 42.0` ثقيلًا، لذلك تحذف دالة صغيرة الجزء `.0`.'),
      p('Now try to assemble it yourself before you look at the complete program below.', 'حاول الآن تجميعه بنفسك قبل أن تنظر إلى البرنامج الكامل في الأسفل.'),
    ]),
  ],
  code: {
    python: whole(`
def ask_number(question):
    while True:
        text = input(question)
        try:
            return float(text)
        except ValueError:
            print("That is not a number. Try again.")


def calculate(a, op, b):
    if op == "+":
        return a + b
    if op == "-":
        return a - b
    if op == "*":
        return a * b
    if op == "/":
        return a / b
    raise ValueError("Unknown operation: " + op)


def show(number):
    if number.is_integer():
        return str(int(number))
    return str(round(number, 4))


while True:
    a = ask_number("First number: ")
    op = input("Operation (+ - * /): ").strip()
    b = ask_number("Second number: ")

    try:
        result = calculate(a, op, b)
        print(show(a), op, show(b), "=", show(result))
    except ZeroDivisionError:
        print("Nobody can divide by zero.")
    except ValueError as error:
        print(error)

    if input("Another one? (y/n) ").strip().lower() != "y":
        break

print("Bye!")
`, `
First number: ‹6›
Operation (+ - * /): ‹*›
Second number: ‹seven›
That is not a number. Try again.
Second number: ‹7›
6 * 7 = 42
Another one? (y/n) ‹y›
First number: ‹1›
Operation (+ - * /): ‹/›
Second number: ‹0›
Nobody can divide by zero.
Another one? (y/n) ‹n›
Bye!`, {
      1: ['Asks until the answer is a number. Used twice below, written once.', 'تسأل حتى يكون الجواب عددًا. تُستخدم مرتين في الأسفل وكُتبت مرة واحدة.'],
      5: ['If the conversion succeeds, the function ends here and with it the loop.', 'إذا نجح التحويل انتهت الدالة هنا وانتهت معها الحلقة.'],
      10: ['Only calculates. No `input`, no `print`.', 'تحسب فقط، دون `input` ودون `print`.'],
      19: ['Is only reached if none of the four operations matched.', 'لا يُنفَّذ إلا إذا لم تطابق أي من العمليات الأربع.'],
      23: ['`is_integer` asks a decimal number whether anything stands after the point: 42.0 yes, 0.25 no.', 'تسأل `is_integer` العدد العشري هل هو صحيح دون كسور: 42.0 نعم و0.25 لا.'],
      25: ['At most four decimal places, so that 1 / 3 does not fill the line.', 'أربع منازل عشرية على الأكثر حتى لا يملأ ناتج 1 / 3 السطر.'],
      28: ['The main loop. It ends at the `break` below.', 'الحلقة الرئيسية، وتنتهي عند `break` في الأسفل.'],
      30: ['`strip` removes spaces typed by accident before or after the sign.', 'تزيل `strip` المسافات المكتوبة سهوًا قبل الرمز أو بعده.'],
      33: ['Everything that may fail stands in the `try` block.', 'كل ما قد يفشل موجود داخل `try`.'],
      36: ['Python raises this error itself when dividing by zero.', 'ترفع بايثون هذا الخطأ من نفسها عند القسمة على صفر.'],
      38: ['This one comes from line 19. `error` contains the message we wrote there.', 'هذا يأتي من السطر 19، ويحتوي `error` الرسالة التي كتبناها هناك.'],
      41: ['`lower` makes `Y` and `y` equal. Everything else ends the program.', 'تجعل `lower` الحرفين `Y` و`y` متساويين. وأي شيء آخر ينهي البرنامج.'],
    }, { stdin: ['6', '*', 'seven', '7', 'y', '1', '/', '0', 'n'] }),
    java: whole(`
import java.util.Scanner;

public class Main {
    static final Scanner IN = new Scanner(System.in);

    static double askNumber(String question) {
        while (true) {
            System.out.print(question);
            try {
                return Double.parseDouble(IN.nextLine());
            } catch (NumberFormatException e) {
                System.out.println("That is not a number. Try again.");
            }
        }
    }

    static double calculate(double a, String op, double b) {
        if (op.equals("/") && b == 0) {
            throw new IllegalArgumentException("Nobody can divide by zero.");
        }
        return switch (op) {
            case "+" -> a + b;
            case "-" -> a - b;
            case "*" -> a * b;
            case "/" -> a / b;
            default -> throw new IllegalArgumentException("Unknown operation: " + op);
        };
    }

    static String show(double number) {
        if (number == (long) number) {
            return String.valueOf((long) number);
        }
        return String.valueOf(Math.round(number * 10000) / 10000.0);
    }

    public static void main(String[] args) {
        String again;
        do {
            double a = askNumber("First number: ");
            System.out.print("Operation (+ - * /): ");
            String op = IN.nextLine().strip();
            double b = askNumber("Second number: ");

            try {
                double result = calculate(a, op, b);
                System.out.println(show(a) + " " + op + " " + show(b) + " = " + show(result));
            } catch (IllegalArgumentException e) {
                System.out.println(e.getMessage());
            }

            System.out.print("Another one? (y/n) ");
            again = IN.nextLine().strip();
        } while (again.equalsIgnoreCase("y"));

        System.out.println("Bye!");
    }
}
`, `
First number: ‹6›
Operation (+ - * /): ‹*›
Second number: ‹seven›
That is not a number. Try again.
Second number: ‹7›
6 * 7 = 42
Another one? (y/n) ‹y›
First number: ‹1›
Operation (+ - * /): ‹/›
Second number: ‹0›
Nobody can divide by zero.
Another one? (y/n) ‹n›
Bye!`, {
      4: ['One `Scanner` that all methods share.', '‏`Scanner` واحد تتشاركه كل الدوال.'],
      6: ['Asks until the answer is a number. Used twice below, written once.', 'تسأل حتى يكون الجواب عددًا. تُستخدم مرتين في الأسفل وكُتبت مرة واحدة.'],
      10: ['If the conversion succeeds, the method ends here and with it the loop.', 'إذا نجح التحويل انتهت الدالة هنا وانتهت معها الحلقة.'],
      17: ['Only calculates. It does not ask and does not print.', 'تحسب فقط، لا تسأل ولا تطبع.'],
      18: ['Must be checked by us. For decimal numbers Java would simply return `Infinity`.', 'علينا فحص ذلك بأنفسنا، فمع الأعداد العشرية تعيد جافا `Infinity` ببساطة.'],
      26: ['Everything that is not one of the four operations.', 'كل ما ليس واحدة من العمليات الأربع.'],
      31: ['`(long)` cuts off the decimals. If nothing changes, there were none.', 'يقطع `(long)` الكسور، فإذا لم يتغير شيء لم تكن هناك كسور.'],
      34: ['Rounds to four decimal places: multiply, round, divide back.', 'يقرّب إلى أربع منازل عشرية: ضرب ثم تقريب ثم قسمة.'],
      38: ['Has to be declared before the loop: names declared inside the braces are not known in line 54.', 'يجب التصريح به قبل الحلقة، لأن الأسماء المصرّح بها داخل القوسين غير معروفة في السطر 54.'],
      39: ['The body runs first, the condition is checked afterwards.', 'يُنفَّذ الجسم أولًا ثم يُفحص الشرط.'],
      42: ['`strip` removes spaces typed by accident before or after the sign.', 'تزيل `strip` المسافات المكتوبة سهوًا قبل الرمز أو بعده.'],
      48: ['Both errors are of this kind, so one `catch` is enough. The message was written where the error arose.', 'الخطآن من هذا النوع فيكفي `catch` واحد. والرسالة كُتبت حيث نشأ الخطأ.'],
      54: ['Accepts `y` and `Y`. Everything else ends the program.', 'يقبل `y` و`Y`، وأي شيء آخر ينهي البرنامج.'],
    }, { stdin: ['6', '*', 'seven', '7', 'y', '1', '/', '0', 'n'] }),
  },
  mistakes: [
    [['Forgetting that keyboard input is text: `"6" + "7"` gives `67`, not 13.', 'نسيان أن ما يُكتب بلوحة المفاتيح نص: `"6" + "7"` يعطي `67` وليس 13.'], ['Convert immediately after reading, in one place, and carry on only with numbers.', 'حوّل مباشرة بعد القراءة وفي مكان واحد، ثم تابع بالأعداد فقط.']],
    [['Putting everything into the loop: asking, calculating and printing in fifty lines.', 'وضع كل شيء في الحلقة: السؤال والحساب والطباعة في خمسين سطرًا.'], ['Three small functions with clear names. Each can be tried out on its own.', 'ثلاث دوال صغيرة بأسماء واضحة، ويمكن تجربة كل منها وحدها.']],
    [['Returning 0 or a text such as `"error"` when something cannot be calculated. The caller might go on calculating with it.', 'إعادة 0 أو نص مثل `"error"` عندما يتعذر الحساب. فقد يتابع المستدعي الحساب به.'], ['Report it with an exception. Then nobody can overlook it.', 'أبلغ عنه باستثناء، فلا يستطيع أحد تجاهله.']],
  ],
  more: [
    ['Add powers (`^`) and the remainder (`%`). How many places do you have to change?', 'أضف الأس (`^`) والباقي (`%`). كم موضعًا عليك تغييره؟'],
    ['Keep a history and show all calculations at the end.', 'احفظ سجلًا واعرض كل العمليات في النهاية.'],
    ['Let the user continue with the last result: an empty first number means “take the previous one”.', 'اسمح بالمتابعة بآخر ناتج: العدد الأول الفارغ يعني «خذ السابق».'],
    ['Harder: accept the whole calculation as one line, such as `6 * 7`, and split it yourself.', 'أصعب: اقبل العملية كلها في سطر واحد مثل `6 * 7` وقسّمها بنفسك.'],
  ],
  src: ['py-tutorial', 'py-errors-doc', 'ja-scan', 'ja-exc'],
};
export default body;
