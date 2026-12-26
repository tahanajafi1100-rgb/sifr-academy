import { adv, java, p, py, table, tip } from '../dsl.ts';
import type { ProjectBody } from './index.ts';
import { both, step, whole } from './kit.ts';

const body: ProjectBody = {
  what: ['Kilometres to miles, kilograms to pounds, Celsius to Fahrenheit. The formulas are quickly written. The interesting question is a different one: how do you build the program so that a new conversion costs you **one line**, and not another branch in five places?', 'كيلومترات إلى أميال، وكيلوغرامات إلى أرطال، ومئوية إلى فهرنهايت. المعادلات تُكتب بسرعة. أما السؤال المهم فهو: كيف تبني البرنامج بحيث تكلفك كل تحويلة جديدة **سطرًا واحدًا** لا فرعًا جديدًا في خمسة مواضع؟'],
  needs: [
    ['It shows a menu of the available conversions.', 'يعرض قائمة بالتحويلات المتاحة.'],
    ['The user chooses one and types a value.', 'يختار المستخدم واحدة ويكتب قيمة.'],
    ['The result appears with both units, for example `100.00 km = 62.14 miles`.', 'يظهر الناتج مع الوحدتين، مثل `100.00 km = 62.14 miles`.'],
    ['Unknown choices and values that are not numbers are answered with a message.', 'تُقابَل الاختيارات المجهولة والقيم التي ليست أعدادًا برسالة.'],
    ['An empty line ends the program.', 'ينهي السطر الفارغ البرنامج.'],
  ],
  before: { python: ['py-input', 'py-while', 'py-dicts', 'py-functions', 'py-recursion'], java: ['ja-scanner', 'ja-while', 'ja-methods', 'ja-lists', 'ja-lambdas'] },
  steps: [
    step(['Get the formulas right', 'اضبط المعادلات'],
      p('First on paper. Three of these numbers are exact by definition, not measured. Only temperature needs more than a factor, because the two scales have different zero points.', 'أولًا على الورق. ثلاثة من هذه الأعداد دقيقة بالتعريف وليست قياسات. ودرجة الحرارة وحدها تحتاج إلى أكثر من عامل ضرب، لأن للمقياسين صفرين مختلفين.'),
      table([['Conversion', 'التحويل'], ['Formula', 'المعادلة'], ['To check with', 'للتحقق']],
        [['Miles to kilometres', 'أميال إلى كيلومترات'], 'miles * 1.609344', ['1 mile is 1.609344 km', 'الميل الواحد 1.609344 كم']],
        [['Pounds to kilograms', 'أرطال إلى كيلوغرامات'], 'pounds * 0.45359237', ['1 pound is 0.45359237 kg', 'الرطل الواحد 0.45359237 كغ']],
        [['Inches to centimetres', 'بوصات إلى سنتيمترات'], 'inches * 2.54', ['1 inch is 2.54 cm', 'البوصة الواحدة 2.54 سم']],
        [['Celsius to Fahrenheit', 'مئوية إلى فهرنهايت'], 'c * 9 / 5 + 32', ['Water freezes at 0 °C = 32 °F and boils at 100 °C = 212 °F', 'يتجمد الماء عند 0 °C = 32 °F ويغلي عند 100 °C = 212 °F']]),
      tip('Always look for a pair of values you know for certain. With it you can tell within seconds whether a formula has been typed correctly.', 'ابحث دائمًا عن زوج من القيم تعرفه يقينًا. فبه تعرف خلال ثوانٍ هل كُتبت المعادلة بشكل صحيح.'),
    ),
    ...both(['One conversion as a function', 'تحويلة واحدة كدالة'], [
      p('A conversion takes one number and gives one number back. That is exactly what a function is for.', 'تأخذ التحويلة عددًا وتعيد عددًا، وهذا بالضبط عمل الدالة.'),
      py(`
def c_to_f(c):
    return c * 9 / 5 + 32

def f_to_c(f):
    return (f - 32) * 5 / 9

print(c_to_f(0), c_to_f(100))
print(f_to_c(212))
print(f_to_c(c_to_f(37)))
`, '32.0 212.0\n100.0\n37.0', { notes: { 5: ['Undo the steps in reverse order: first subtract 32, then turn the factor round. Hence the brackets.', 'اعكس الخطوات بترتيب معكوس: اطرح 32 أولًا ثم اقلب العامل. ولهذا القوسان.'], 9: ['There and back again has to give the original value. A cheap and very good test.', 'الذهاب ثم العودة يجب أن يعطيا القيمة الأصلية. اختبار رخيص وجيد جدًا.'] } }),
    ], [
      p('A conversion takes one number and gives one number back. That is exactly what a method is for.', 'تأخذ التحويلة عددًا وتعيد عددًا، وهذا بالضبط عمل الدالة.'),
      java(`
public class Main {
    static double cToF(double c) {
        return c * 9 / 5 + 32;
    }

    static double fToC(double f) {
        return (f - 32) * 5 / 9;
    }

    public static void main(String[] args) {
        System.out.println(cToF(0) + " " + cToF(100));
        System.out.println(fToC(212));
        System.out.println(fToC(cToF(37)));
    }
}
`, '32.0 212.0\n100.0\n37.0', { notes: { 3: ['`c` is a `double`, so everything is calculated with decimals. Writing `9 / 5 * c` would be a trap: `9 / 5` is calculated first, with two `int`, and gives 1.', 'المتغير `c` من نوع `double` فيجري الحساب كله بالكسور. أما كتابة `9 / 5 * c` ففخ: تُحسب `9 / 5` أولًا بعددين من نوع `int` وتعطي 1.'], 13: ['There and back again has to give the original value. A cheap and very good test.', 'الذهاب ثم العودة يجب أن يعطيا القيمة الأصلية. اختبار رخيص وجيد جدًا.'] } }),
    ]),
    ...both(['Notice what repeats', 'لاحظ ما يتكرر'], [
      p('The obvious way is a chain of `if` and `elif`. Try to imagine it with twenty conversions: the menu, the formula and the unit names would stand in three different places, and every addition would have to hit all three.', 'الطريقة البديهية سلسلة من `if` و`elif`. تخيلها مع عشرين تحويلة: القائمة والمعادلة وأسماء الوحدات في ثلاثة مواضع مختلفة، وعلى كل إضافة أن تصيبها كلها.'),
      p('What belongs to one conversion? Two names and a formula. So keep the three together. In Python a formula can be stored like any other value: `lambda x: x * 2.54` is a small function without a name.', 'ما الذي ينتمي إلى تحويلة واحدة؟ اسمان ومعادلة. إذن أبقِ الثلاثة معًا. ويمكن في بايثون حفظ المعادلة كأي قيمة أخرى: `lambda x: x * 2.54` دالة صغيرة بلا اسم.'),
      py(`
CONVERSIONS = [
    ("inches", "cm", lambda x: x * 2.54),
    ("°C", "°F", lambda x: x * 9 / 5 + 32),
]

for source, target, formula in CONVERSIONS:
    print(f"10 {source} = {formula(10):.2f} {target}")
`, '10 inches = 25.40 cm\n10 °C = 50.00 °F', { notes: { 7: ['`formula` holds a function. The brackets call it.', 'تحمل `formula` دالة، والقوسان يستدعيانها.'] } }),
    ], [
      p('The obvious way is a long `switch`. Try to imagine it with twenty conversions: the menu, the formula and the unit names would stand in three different places, and every addition would have to hit all three.', 'الطريقة البديهية `switch` طويل. تخيله مع عشرين تحويلة: القائمة والمعادلة وأسماء الوحدات في ثلاثة مواضع مختلفة، وعلى كل إضافة أن تصيبها كلها.'),
      p('What belongs to one conversion? Two names and a formula. So keep the three together in a small `record`. The formula has the type `Function<Double, Double>`: a function that takes a number and returns a number.', 'ما الذي ينتمي إلى تحويلة واحدة؟ اسمان ومعادلة. إذن أبقِ الثلاثة معًا في `record` صغير. ونوع المعادلة `Function<Double, Double>`: دالة تأخذ عددًا وتعيد عددًا.'),
      java(`
import java.util.List;
import java.util.function.Function;

public class Main {
    record Conversion(String from, String to, Function<Double, Double> formula) { }

    public static void main(String[] args) {
        List<Conversion> all = List.of(
            new Conversion("inches", "cm", x -> x * 2.54),
            new Conversion("°C", "°F", x -> x * 9 / 5 + 32));

        for (Conversion c : all) {
            double result = c.formula().apply(10.0);
            System.out.printf("10 %s = %.2f %s%n", c.from(), result, c.to());
        }
    }
}
`, '10 inches = 25.40 cm\n10 °C = 50.00 °F', { notes: { 5: ['A `record` is the shortest way to keep a few values together under one name.', 'السجل `record` أقصر طريقة لإبقاء بضع قيم معًا تحت اسم واحد.'], 13: ['`formula()` fetches the stored function, `apply` calls it.', 'تجلب `formula()` الدالة المحفوظة وتستدعيها `apply`.'] } }),
    ]),
    ...both(['Build the menu from the same list', 'ابنِ القائمة من البيانات نفسها'], [
      p('Now the reward: the menu writes itself. `enumerate` numbers the entries from 1. Add a line to the list, and it appears in the menu without another change.', 'والآن المكافأة: تُكتب القائمة من نفسها. ترقّم `enumerate` المدخلات بدءًا من 1. أضف سطرًا إلى البيانات فيظهر في القائمة دون أي تغيير آخر.'),
      py(`
CONVERSIONS = [
    ("km", "miles", lambda x: x / 1.609344),
    ("miles", "km", lambda x: x * 1.609344),
]

for number, (source, target, formula) in enumerate(CONVERSIONS, start=1):
    print(f"{number}  {source} to {target}")

choice = input("Your choice: ")
if choice.isdecimal() and 1 <= int(choice) <= len(CONVERSIONS):
    source, target, formula = CONVERSIONS[int(choice) - 1]
    print("Chosen:", source, "to", target)
else:
    print("There is no such entry.")
`, '1  km to miles\n2  miles to km\nYour choice: ‹2›\nChosen: miles to km', { stdin: ['2'], notes: { 11: ['People count from 1, lists from 0. Hence the `- 1`.', 'يعدّ الناس من 1 والقوائم من 0، ولهذا `- 1`.'] } }),
    ], [
      p('Now the reward: the menu writes itself. Add a line to the list, and it appears in the menu without another change.', 'والآن المكافأة: تُكتب القائمة من نفسها. أضف سطرًا إلى البيانات فيظهر في القائمة دون أي تغيير آخر.'),
      java(`
import java.util.List;
import java.util.Scanner;

public class Main {
    record Conversion(String from, String to) { }

    public static void main(String[] args) {
        Scanner in = new Scanner(System.in);
        List<Conversion> all = List.of(new Conversion("km", "miles"), new Conversion("miles", "km"));

        for (int i = 0; i < all.size(); i++) {
            System.out.println((i + 1) + "  " + all.get(i).from() + " to " + all.get(i).to());
        }

        System.out.print("Your choice: ");
        int choice = Integer.parseInt(in.nextLine());
        if (choice >= 1 && choice <= all.size()) {
            Conversion c = all.get(choice - 1);
            System.out.println("Chosen: " + c.from() + " to " + c.to());
        } else {
            System.out.println("There is no such entry.");
        }
    }
}
`, '1  km to miles\n2  miles to km\nYour choice: ‹2›\nChosen: miles to km', { stdin: ['2'], notes: { 18: ['People count from 1, lists from 0. Hence the `- 1`.', 'يعدّ الناس من 1 والقوائم من 0، ولهذا `- 1`.'] } }),
    ]),
    step(['Add the loop and the checks', 'أضف الحلقة والفحوص'],
      p('Two things are still missing: the program should go on until an empty line is entered, and a slip in the value must not crash it. You know both from the calculator. Try it yourself, then compare with the complete program.', 'ينقص أمران: أن يستمر البرنامج حتى يُدخَل سطر فارغ، وألا تُسقطه زلة في القيمة. تعرف كليهما من الآلة الحاسبة. جرّب بنفسك ثم قارن بالبرنامج الكامل.'),
      adv('The idea of this project has a name: **data-driven design**. What varies (the conversions) is data, what always stays the same (menu, input, output) is code. You will meet it again in the quiz project.', 'لفكرة هذا المشروع اسم: **التصميم المقود بالبيانات** (data-driven design). ما يتغير (التحويلات) بيانات، وما يبقى كما هو (القائمة والإدخال والإخراج) شيفرة. وستقابلها ثانية في مشروع الاختبارات.'),
    ),
  ],
  code: {
    python: whole(`
CONVERSIONS = [
    ("km", "miles", lambda x: x / 1.609344),
    ("miles", "km", lambda x: x * 1.609344),
    ("kg", "pounds", lambda x: x / 0.45359237),
    ("pounds", "kg", lambda x: x * 0.45359237),
    ("°C", "°F", lambda x: x * 9 / 5 + 32),
    ("°F", "°C", lambda x: (x - 32) * 5 / 9),
]


def show_menu():
    for number, (source, target, _) in enumerate(CONVERSIONS, start=1):
        print(f"{number}  {source} to {target}")


show_menu()
while True:
    choice = input("Your choice (Enter to stop): ").strip()
    if choice == "":
        break
    if not choice.isdecimal() or not 1 <= int(choice) <= len(CONVERSIONS):
        print("There is no such entry.")
        continue

    source, target, formula = CONVERSIONS[int(choice) - 1]
    try:
        value = float(input(f"How many {source}? "))
    except ValueError:
        print("That is not a number.")
        continue

    print(f"{value:.2f} {source} = {formula(value):.2f} {target}")

print("Bye!")
`, `
1  km to miles
2  miles to km
3  kg to pounds
4  pounds to kg
5  °C to °F
6  °F to °C
Your choice (Enter to stop): ‹1›
How many km? ‹100›
100.00 km = 62.14 miles
Your choice (Enter to stop): ‹9›
There is no such entry.
Your choice (Enter to stop): ‹5›
How many °C? ‹warm›
That is not a number.
Your choice (Enter to stop): ‹5›
How many °C? ‹37›
37.00 °C = 98.60 °F
Your choice (Enter to stop): ‹›
Bye!`, {
      1: ['Everything that belongs to a conversion stands in one line: from, to, formula.', 'كل ما يخص التحويلة في سطر واحد: من، وإلى، والمعادلة.'],
      2: ['To get miles you divide, because a mile is longer than a kilometre. So the result must be the smaller number.', 'للحصول على الأميال نقسم لأن الميل أطول من الكيلومتر، فيجب أن يكون الناتج أصغر.'],
      12: ['The underscore says: there is a third value, but it is not needed here.', 'تقول الشرطة السفلية: توجد قيمة ثالثة لكننا لا نحتاجها هنا.'],
      21: ['First “is it a number?”, then “does this entry exist?”.', 'أولًا «هل هو عدد؟» ثم «هل يوجد هذا المدخل؟».'],
      23: ['Back to the question, without running the rest.', 'العودة إلى السؤال دون تنفيذ الباقي.'],
      25: ['Takes the line apart: from here on `formula` is the chosen function.', 'يفكك السطر: من هنا تكون `formula` هي الدالة المختارة.'],
      32: ['One line of output serves all conversions.', 'سطر إخراج واحد يخدم كل التحويلات.'],
    }, { stdin: ['1', '100', '9', '5', 'warm', '5', '37', ''] }),
    java: whole(`
import java.util.List;
import java.util.Scanner;
import java.util.function.Function;

public class Main {
    record Conversion(String from, String to, Function<Double, Double> formula) { }

    static final List<Conversion> ALL = List.of(
        new Conversion("km", "miles", x -> x / 1.609344),
        new Conversion("miles", "km", x -> x * 1.609344),
        new Conversion("kg", "pounds", x -> x / 0.45359237),
        new Conversion("pounds", "kg", x -> x * 0.45359237),
        new Conversion("°C", "°F", x -> x * 9 / 5 + 32),
        new Conversion("°F", "°C", x -> (x - 32) * 5 / 9));

    static void showMenu() {
        for (int i = 0; i < ALL.size(); i++) {
            System.out.println((i + 1) + "  " + ALL.get(i).from() + " to " + ALL.get(i).to());
        }
    }

    static void convert(Scanner in, String choice) {
        try {
            Conversion c = ALL.get(Integer.parseInt(choice) - 1);
            System.out.print("How many " + c.from() + "? ");
            double value = Double.parseDouble(in.nextLine());
            System.out.printf("%.2f %s = %.2f %s%n", value, c.from(), c.formula().apply(value), c.to());
        } catch (NumberFormatException e) {
            System.out.println("That is not a number.");
        } catch (IndexOutOfBoundsException e) {
            System.out.println("There is no such entry.");
        }
    }

    public static void main(String[] args) {
        Scanner in = new Scanner(System.in);
        showMenu();
        while (true) {
            System.out.print("Your choice (Enter to stop): ");
            String choice = in.nextLine().strip();
            if (choice.isEmpty()) {
                break;
            }
            convert(in, choice);
        }
        System.out.println("Bye!");
    }
}
`, `
1  km to miles
2  miles to km
3  kg to pounds
4  pounds to kg
5  °C to °F
6  °F to °C
Your choice (Enter to stop): ‹1›
How many km? ‹100›
100.00 km = 62.14 miles
Your choice (Enter to stop): ‹9›
There is no such entry.
Your choice (Enter to stop): ‹5›
How many °C? ‹warm›
That is not a number.
Your choice (Enter to stop): ‹5›
How many °C? ‹37›
37.00 °C = 98.60 °F
Your choice (Enter to stop): ‹›
Bye!`, {
      6: ['Everything that belongs to a conversion: from, to, formula.', 'كل ما يخص التحويلة: من، وإلى، والمعادلة.'],
      9: ['To get miles you divide, because a mile is longer than a kilometre. So the result must be the smaller number.', 'للحصول على الأميال نقسم لأن الميل أطول من الكيلومتر، فيجب أن يكون الناتج أصغر.'],
      17: ['The menu is built from the list. Nobody has to maintain it separately.', 'تُبنى القائمة من البيانات فلا يحتاج أحد إلى صيانتها على حدة.'],
      24: ['Two things may go wrong in this line: no number, or a number without an entry. Each has its own `catch` below.', 'قد يفشل في هذا السطر أمران: ليس عددًا، أو عدد بلا مدخل. ولكل منهما `catch` في الأسفل.'],
      27: ['`apply` calls the stored formula. One line of output serves all conversions.', 'تستدعي `apply` المعادلة المحفوظة، ويخدم سطر إخراج واحد كل التحويلات.'],
      30: ['`List` reports a position that does not exist by itself.', 'تبلغ `List` عن الموضع غير الموجود من نفسها.'],
      41: ['An empty line ends the loop.', 'ينهي السطر الفارغ الحلقة.'],
    }, { stdin: ['1', '100', '9', '5', 'warm', '5', '37', ''] }),
  },
  mistakes: [
    [['Multiplying where you have to divide, so that 100 km become 160 miles.', 'الضرب حيث تجب القسمة، فتصبح 100 كم 160 ميلًا.'], ['Consider first whether the result has to be larger or smaller, then check with a pair you know.', 'فكّر أولًا هل يجب أن يكون الناتج أكبر أم أصغر، ثم تحقق بزوج تعرفه.']],
    [['`9 / 5 * c` in Java: `9 / 5` is 1, and every temperature comes out wrong.', 'كتابة `9 / 5 * c` في جافا: `9 / 5` تساوي 1 فتخرج كل درجة حرارة خاطئة.'], ['Put the decimal number first, `c * 9 / 5`, or write `9.0 / 5`.', 'ضع العدد العشري أولًا `c * 9 / 5` أو اكتب `9.0 / 5`.']],
    [['Rounding factors, for example 1.6 instead of 1.609344. Over 1,000 miles that is an error of more than 9 kilometres.', 'تقريب العوامل، مثل 1.6 بدل 1.609344. فعلى مدى 1000 ميل يكون الخطأ أكثر من 9 كيلومترات.'], ['Calculate with the exact factor and round only the output.', 'احسب بالعامل الدقيق ولا تقرّب إلا الإخراج.']],
  ],
  more: [
    ['Add inches, feet, litres and gallons. You should only have to extend the list.', 'أضف البوصة والقدم واللتر والغالون. يجب أن يكفيك تمديد القائمة.'],
    ['Allow `100 km miles` as a single input.', 'اسمح بإدخال واحد مثل `100 km miles`.'],
    ['Refuse impossible values: nothing is colder than -273.15 °C.', 'ارفض القيم المستحيلة: لا شيء أبرد من ‎-273.15 °C.'],
    ['Currencies: why does the idea with fixed factors not work here, and what would you need instead?', 'العملات: لماذا لا تنجح هنا فكرة العوامل الثابتة؟ وماذا تحتاج بدلًا منها؟'],
  ],
  src: ['l-nist', 'py-control', 'ja-lambda', 'ja-records'],
};
export default body;
