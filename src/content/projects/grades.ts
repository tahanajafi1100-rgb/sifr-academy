import { java, p, py, tip } from '../dsl.ts';
import type { ProjectBody } from './index.ts';
import { both, whole } from './kit.ts';

const body: ProjectBody = {
  what: ['You type in the scores of a course, as many as you like. The program shows the average, the best and the worst score, and turns the average into a grade. You will practise lists, a loop with an open end, and decisions in the right order.', 'تكتب درجات مادة ما بأي عدد تريد. فيعرض البرنامج المتوسط وأعلى درجة وأدناها ويحوّل المتوسط إلى تقدير. ستتدرب على القوائم وعلى حلقة مفتوحة النهاية وعلى قرارات بالترتيب الصحيح.'],
  needs: [
    ['It reads scores until an empty line is entered.', 'يقرأ الدرجات حتى يُدخَل سطر فارغ.'],
    ['Only numbers from 0 to 100 are accepted. Everything else leads to a short message.', 'لا يقبل إلا أعدادًا من 0 إلى 100، وكل ما عداها يؤدي إلى رسالة قصيرة.'],
    ['It shows the number of scores, the average with one decimal place, the highest and the lowest.', 'يعرض عدد الدرجات والمتوسط بمنزلة عشرية واحدة والأعلى والأدنى.'],
    ['The average becomes a grade: from 90 A, from 80 B, from 70 C, from 60 D, below that F.', 'يصبح المتوسط تقديرًا: من 90 يعطي A، ومن 80 يعطي B، ومن 70 يعطي C، ومن 60 يعطي D، وما دونها F.'],
    ['Without a single score it does not crash.', 'لا ينهار إذا لم تُدخَل أي درجة.'],
  ],
  before: { python: ['py-if', 'py-for', 'py-lists', 'py-functions'], java: ['ja-if', 'ja-for', 'ja-methods', 'ja-lists'] },
  steps: [
    ...both(['Calculate the average', 'احسب المتوسط'], [
      p('Begin with a fixed list, so that you know the right result: 80 + 90 + 70 is 240, divided by 3 is 80.', 'ابدأ بقائمة ثابتة لتعرف الناتج الصحيح: 80 + 90 + 70 يساوي 240، وتقسيمه على 3 يعطي 80.'),
      py(`
scores = [80, 90, 70]

average = sum(scores) / len(scores)
print(f"Average: {average:.1f}")
print("Highest:", max(scores))
print("Lowest:", min(scores))
`, 'Average: 80.0\nHighest: 90\nLowest: 70', { notes: { 4: ['`.1f` means one decimal place.', 'تعني `.1f` منزلة عشرية واحدة.'] } }),
    ], [
      p('Begin with a fixed list, so that you know the right result: 80 + 90 + 70 is 240, divided by 3 is 80. One loop finds all three values: it adds up and remembers the best and the worst score so far.', 'ابدأ بقائمة ثابتة لتعرف الناتج الصحيح: 80 + 90 + 70 يساوي 240، وتقسيمه على 3 يعطي 80. تجد حلقة واحدة القيم الثلاث: تجمع وتتذكر أعلى درجة وأدنى درجة حتى الآن.'),
      java(`
import java.util.List;

public class Main {
    public static void main(String[] args) {
        List<Double> scores = List.of(80.0, 90.0, 70.0);

        double sum = 0;
        double highest = scores.get(0);
        double lowest = scores.get(0);
        for (double s : scores) {
            sum += s;
            highest = Math.max(highest, s);
            lowest = Math.min(lowest, s);
        }

        System.out.printf("Average: %.1f%n", sum / scores.size());
        System.out.println("Highest: " + highest);
        System.out.println("Lowest: " + lowest);
    }
}
`, 'Average: 80.0\nHighest: 90.0\nLowest: 70.0', { notes: { 9: ['The first real score, not 0. Otherwise the lowest score would always be 0.', 'أول درجة حقيقية وليس 0، وإلا كانت أدنى درجة صفرًا دائمًا.'], 16: ['`sum` is a `double`, so the division keeps its decimals.', 'المتغير `sum` من نوع `double` فتحتفظ القسمة بكسورها.'] } }),
    ]),
    ...both(['From the average to the grade', 'من المتوسط إلى التقدير'], [
      p('The order of the questions decides. 95 is also at least 60. If you asked about 60 first, everyone would get a D. So start with the strictest condition.', 'ترتيب الأسئلة هو ما يحسم. فالعدد 95 أكبر من 60 أيضًا، ولو سألت عن 60 أولًا لحصل الجميع على D. إذن ابدأ بالشرط الأشد.'),
      py(`
def grade(average):
    if average >= 90:
        return "A"
    if average >= 80:
        return "B"
    if average >= 70:
        return "C"
    if average >= 60:
        return "D"
    return "F"

for value in [95, 80, 79.9, 12]:
    print(value, grade(value))
`, '95 A\n80 B\n79.9 C\n12 F'),
      tip('Test the borders on purpose: 80 and 79.9. Most mistakes hide exactly there, for example `>` instead of `>=`.', 'اختبر الحدود عمدًا: 80 و79.9. فمعظم الأخطاء تختبئ هناك بالضبط، مثل `>` بدل `>=`.'),
    ], [
      p('The order of the questions decides. 95 is also at least 60. If you asked about 60 first, everyone would get a D. So start with the strictest condition.', 'ترتيب الأسئلة هو ما يحسم. فالعدد 95 أكبر من 60 أيضًا، ولو سألت عن 60 أولًا لحصل الجميع على D. إذن ابدأ بالشرط الأشد.'),
      java(`
public class Main {
    static char grade(double average) {
        if (average >= 90) {
            return 'A';
        } else if (average >= 80) {
            return 'B';
        } else if (average >= 70) {
            return 'C';
        } else if (average >= 60) {
            return 'D';
        }
        return 'F';
    }

    public static void main(String[] args) {
        for (double value : new double[] {95, 80, 79.9, 12}) {
            System.out.println(value + " " + grade(value));
        }
    }
}
`, '95.0 A\n80.0 B\n79.9 C\n12.0 F'),
      tip('Test the borders on purpose: 80 and 79.9. Most mistakes hide exactly there, for example `>` instead of `>=`.', 'اختبر الحدود عمدًا: 80 و79.9. فمعظم الأخطاء تختبئ هناك بالضبط، مثل `>` بدل `>=`.'),
    ]),
    ...both(['Read any number of scores', 'اقرأ أي عدد من الدرجات'], [
      p('You do not know beforehand how many scores will come. An empty line is the agreed sign for “finished”. Until then every score is added to the list.', 'لا تعرف مسبقًا كم درجة ستأتي. والسطر الفارغ هو الإشارة المتفق عليها لكلمة «انتهيت». وحتى ذلك الحين تُضاف كل درجة إلى القائمة.'),
      py(`
scores = []
while True:
    text = input("Score (Enter to finish): ").strip()
    if text == "":
        break
    scores.append(float(text))

print(scores)
`, 'Score (Enter to finish): ‹80›\nScore (Enter to finish): ‹92.5›\nScore (Enter to finish): ‹›\n[80.0, 92.5]', { stdin: ['80', '92.5', ''] }),
    ], [
      p('You do not know beforehand how many scores will come. That is why an `ArrayList` is needed here and not an array. An empty line is the agreed sign for “finished”.', 'لا تعرف مسبقًا كم درجة ستأتي، ولهذا نحتاج هنا إلى `ArrayList` لا إلى مصفوفة. والسطر الفارغ هو الإشارة المتفق عليها لكلمة «انتهيت».'),
      java(`
import java.util.ArrayList;
import java.util.List;
import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        Scanner in = new Scanner(System.in);
        List<Double> scores = new ArrayList<>();

        while (true) {
            System.out.print("Score (Enter to finish): ");
            String text = in.nextLine().strip();
            if (text.isEmpty()) {
                break;
            }
            scores.add(Double.parseDouble(text));
        }
        System.out.println(scores);
    }
}
`, 'Score (Enter to finish): ‹80›\nScore (Enter to finish): ‹92.5›\nScore (Enter to finish): ‹›\n[80.0, 92.5]', { stdin: ['80', '92.5', ''] }),
    ]),
    ...both(['Only let sensible scores in', 'لا تُدخل إلا الدرجات المعقولة'], [
      p('Check at the door, not later. Whatever is in the list is then guaranteed to be a number from 0 to 100, and the rest of the program can rely on it. One danger remains: with an empty list, `len(scores)` is 0, and dividing by it is an error. So ask first whether there is anything at all.', 'افحص عند الباب لا بعده. فكل ما في القائمة يكون عندها عددًا من 0 إلى 100 حتمًا، ويستطيع بقية البرنامج الاعتماد على ذلك. ويبقى خطر واحد: مع قائمة فارغة تكون `len(scores)` صفرًا والقسمة عليها خطأ. إذن اسأل أولًا هل يوجد شيء أصلًا.'),
      py(`
def valid(text):
    try:
        return 0 <= float(text) <= 100
    except ValueError:
        return False

for text in ["88", "120", "-1", "good"]:
    print(text, valid(text))

scores = []
if scores:
    print(sum(scores) / len(scores))
else:
    print("No scores, no grade.")
`, '88 True\n120 False\n-1 False\ngood False\nNo scores, no grade.', { notes: { 11: ['An empty list counts as false. This is the usual short form of `if len(scores) > 0`.', 'تُعد القائمة الفارغة خطأ. وهذه هي الصيغة القصيرة المعتادة لـ `if len(scores) > 0`.'] } }),
    ], [
      p('Check at the door, not later. Whatever is in the list is then guaranteed to be a number from 0 to 100, and the rest of the program can rely on it. One danger remains: with an empty list, `scores.get(0)` fails. So ask first whether there is anything at all.', 'افحص عند الباب لا بعده. فكل ما في القائمة يكون عندها عددًا من 0 إلى 100 حتمًا، ويستطيع بقية البرنامج الاعتماد على ذلك. ويبقى خطر واحد: مع قائمة فارغة تفشل `scores.get(0)`. إذن اسأل أولًا هل يوجد شيء أصلًا.'),
      java(`
import java.util.ArrayList;
import java.util.List;

public class Main {
    static boolean valid(String text) {
        try {
            double score = Double.parseDouble(text);
            return score >= 0 && score <= 100;
        } catch (NumberFormatException e) {
            return false;
        }
    }

    public static void main(String[] args) {
        for (String text : List.of("88", "120", "-1", "good")) {
            System.out.println(text + " " + valid(text));
        }

        List<Double> scores = new ArrayList<>();
        if (scores.isEmpty()) {
            System.out.println("No scores, no grade.");
        }
    }
}
`, '88 true\n120 false\n-1 false\ngood false\nNo scores, no grade.'),
    ]),
  ],
  code: {
    python: whole(`
LIMITS = [(90, "A"), (80, "B"), (70, "C"), (60, "D")]


def grade(average):
    for limit, letter in LIMITS:
        if average >= limit:
            return letter
    return "F"


def valid(text):
    try:
        return 0 <= float(text) <= 100
    except ValueError:
        return False


def read_scores():
    scores = []
    while True:
        text = input("Score (Enter to finish): ").strip()
        if text == "":
            return scores
        if valid(text):
            scores.append(float(text))
        else:
            print("Please type a number from 0 to 100.")


scores = read_scores()
if scores:
    average = sum(scores) / len(scores)
    print(f"Scores:  {len(scores)}")
    print(f"Average: {average:.1f}")
    print(f"Highest: {max(scores):.1f}")
    print(f"Lowest:  {min(scores):.1f}")
    print(f"Grade:   {grade(average)}")
else:
    print("No scores, no grade.")
`, `
Score (Enter to finish): ‹88›
Score (Enter to finish): ‹120›
Please type a number from 0 to 100.
Score (Enter to finish): ‹74.5›
Score (Enter to finish): ‹91›
Score (Enter to finish): ‹›
Scores:  3
Average: 84.5
Highest: 91.0
Lowest:  74.5
Grade:   B`, {
      1: ['The borders as data, from the strictest downwards. If your school grades differently, change only this line.', 'الحدود كبيانات من الأشد نزولًا. وإذا كان نظام مدرستك مختلفًا فغيّر هذا السطر فقط.'],
      5: ['Each pair is split into its two parts right away.', 'يُفكَّك كل زوج إلى جزأيه مباشرة.'],
      7: ['The first border that is reached counts.', 'أول حد يُبلَغ هو المعتمد.'],
      13: ['Two comparisons in one, as in mathematics.', 'مقارنتان في واحدة كما في الرياضيات.'],
      23: ['An empty line ends the function, and the complete list goes back.', 'ينهي السطر الفارغ الدالة وتعود القائمة كاملة.'],
      25: ['Only checked values get into the list.', 'لا تدخل القائمة إلا القيم المفحوصة.'],
      31: ['Protects the division in the next line from an empty list.', 'يحمي القسمة في السطر التالي من قائمة فارغة.'],
      33: ['The spaces after `Scores:` align the values below each other.', 'المسافات بعد `Scores:` تصفّ القيم تحت بعضها.'],
    }, { stdin: ['88', '120', '74.5', '91', ''] }),
    java: whole(`
import java.util.ArrayList;
import java.util.Collections;
import java.util.List;
import java.util.Scanner;

public class Main {
    static char grade(double average) {
        if (average >= 90) {
            return 'A';
        } else if (average >= 80) {
            return 'B';
        } else if (average >= 70) {
            return 'C';
        } else if (average >= 60) {
            return 'D';
        }
        return 'F';
    }

    static boolean valid(String text) {
        try {
            double score = Double.parseDouble(text);
            return score >= 0 && score <= 100;
        } catch (NumberFormatException e) {
            return false;
        }
    }

    static List<Double> readScores() {
        Scanner in = new Scanner(System.in);
        List<Double> scores = new ArrayList<>();
        while (true) {
            System.out.print("Score (Enter to finish): ");
            String text = in.nextLine().strip();
            if (text.isEmpty()) {
                return scores;
            }
            if (valid(text)) {
                scores.add(Double.parseDouble(text));
            } else {
                System.out.println("Please type a number from 0 to 100.");
            }
        }
    }

    static double average(List<Double> scores) {
        double sum = 0;
        for (double s : scores) {
            sum += s;
        }
        return sum / scores.size();
    }

    public static void main(String[] args) {
        List<Double> scores = readScores();
        if (scores.isEmpty()) {
            System.out.println("No scores, no grade.");
            return;
        }
        double average = average(scores);
        System.out.println("Scores:  " + scores.size());
        System.out.printf("Average: %.1f%n", average);
        System.out.println("Highest: " + Collections.max(scores));
        System.out.println("Lowest:  " + Collections.min(scores));
        System.out.println("Grade:   " + grade(average));
    }
}
`, `
Score (Enter to finish): ‹88›
Score (Enter to finish): ‹120›
Please type a number from 0 to 100.
Score (Enter to finish): ‹74.5›
Score (Enter to finish): ‹91›
Score (Enter to finish): ‹›
Scores:  3
Average: 84.5
Highest: 91.0
Lowest:  74.5
Grade:   B`, {
      7: ['A single letter fits into a `char`. Note the single quotation marks.', 'يكفي `char` لحرف واحد. وانتبه إلى علامتي الاقتباس المفردتين.'],
      8: ['From the strictest condition downwards. The first one that applies counts.', 'من الشرط الأشد نزولًا، وأول شرط يصح هو المعتمد.'],
      20: ['A method that answers with yes or no. That makes line 38 read like a sentence.', 'دالة تجيب بنعم أو لا، فيُقرأ السطر 38 كأنه جملة.'],
      31: ['Grows with every score. `Double` with a capital letter, because lists only hold objects.', 'تكبر مع كل درجة. و`Double` بحرف كبير لأن القوائم لا تحمل إلا الكائنات.'],
      36: ['An empty line ends the method, and the complete list goes back.', 'ينهي السطر الفارغ الدالة وتعود القائمة كاملة.'],
      51: ['`sum` is a `double`, so nothing is cut off here.', 'المتغير `sum` من نوع `double` فلا يُقطع شيء هنا.'],
      58: ['Leaves `main` early. Everything below may rely on there being at least one score.', 'يغادر `main` مبكرًا. ويستطيع كل ما بعده الاعتماد على وجود درجة واحدة على الأقل.'],
      63: ['`Collections` has already solved the search for the largest value.', 'حلّت `Collections` مسألة البحث عن أكبر قيمة مسبقًا.'],
    }, { stdin: ['88', '120', '74.5', '91', ''] }),
  },
  mistakes: [
    [['Asking about the lowest border first. Then even 95 gets a D.', 'السؤال عن أدنى حد أولًا. فيحصل حتى 95 على D.'], ['Go from the strictest condition to the mildest.', 'انتقل من الشرط الأشد إلى الأخف.']],
    [['Starting the search for the lowest score with 0. Nothing is smaller, so the answer is always 0.', 'بدء البحث عن أدنى درجة من 0. فلا شيء أصغر منه ويكون الجواب 0 دائمًا.'], ['Start with the first real value of the list.', 'ابدأ بأول قيمة حقيقية في القائمة.']],
    [['Dividing without checking whether there are any scores.', 'القسمة دون التحقق من وجود درجات.'], ['Deal with the empty case first, then calculate in peace.', 'عالج الحالة الفارغة أولًا ثم احسب باطمئنان.']],
    [['Rounding the average before the comparison: 79.96 becomes 80.0 and suddenly a B.', 'تقريب المتوسط قبل المقارنة: تصبح 79.96 بقيمة 80.0 وتتحول فجأة إلى B.'], ['Calculate with the exact value, and round only when printing.', 'احسب بالقيمة الدقيقة ولا تقرّب إلا عند الطباعة.']],
  ],
  more: [
    ['Give scores a weight: the final exam counts double.', 'أعطِ الدرجات أوزانًا: الاختبار النهائي يُحسب مرتين.'],
    ['Drop the worst score before calculating the average, if there are more than three.', 'احذف أدنى درجة قبل حساب المتوسط إذا كان العدد أكثر من ثلاث.'],
    ['Ask for several courses and show an overall average at the end.', 'اسأل عن عدة مواد واعرض متوسطًا عامًا في النهاية.'],
    ['Draw a small bar for every score, one `#` for every ten points.', 'ارسم شريطًا صغيرًا لكل درجة، رمز `#` لكل عشر نقاط.'],
  ],
  src: ['py-control', 'py-ds', 'ja-basics', 'ja-coll'],
};
export default body;
