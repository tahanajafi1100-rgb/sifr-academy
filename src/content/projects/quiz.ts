import { java, p, py, tip } from '../dsl.ts';
import type { ProjectBody } from './index.ts';
import { both, step, whole } from './kit.ts';

const body: ProjectBody = {
  what: ['A quiz with three answers to choose from. It explains every answer and tells you at the end what to look at again. The questions are not woven into the program: they are a list. Swap the list, and the programming quiz becomes a vocabulary trainer.', 'اختبار بثلاثة أجوبة للاختيار من بينها. يشرح كل جواب ويخبرك في النهاية بما عليك مراجعته. والأسئلة ليست منسوجة داخل البرنامج، بل هي قائمة. بدّل القائمة فيتحول اختبار البرمجة إلى مدرّب مفردات.'],
  needs: [
    ['Every question has a text, three answers and an explanation.', 'لكل سؤال نص وثلاثة أجوبة وشرح.'],
    ['The answers appear in a new order each time.', 'تظهر الأجوبة بترتيب جديد كل مرة.'],
    ['Only a, b and c are accepted. A slip of the finger does not count as a wrong answer.', 'لا يُقبل إلا a وb وc، وزلة الإصبع لا تُحسب جوابًا خاطئًا.'],
    ['After each answer the program says whether it was right, and why.', 'بعد كل جواب يقول البرنامج هل كان صحيحًا ولماذا.'],
    ['At the end come the score and the questions to look at again.', 'في النهاية تظهر النتيجة والأسئلة التي تستحق المراجعة.'],
  ],
  before: { python: ['py-nested-data', 'py-functions', 'py-while', 'py-modules'], java: ['ja-lists', 'ja-methods', 'ja-while', 'ja-lambdas'] },
  steps: [
    ...both(['Describe a question as data', 'صِف السؤال كبيانات'], [
      p('What belongs to a question? Its text, the answers, an explanation. We agree on one rule: **in the data, the right answer always comes first**. Then nobody has to write down separately which one is right, and nobody can get it wrong.', 'ما الذي ينتمي إلى السؤال؟ نصه وأجوبته وشرحه. ونتفق على قاعدة واحدة: **الجواب الصحيح يأتي أولًا دائمًا في البيانات**. فلا يحتاج أحد إلى تسجيل الجواب الصحيح على حدة، ولا يمكن أن يخطئ فيه.'),
      py(`
question = {
    "text": "What is the index of the first element of a list?",
    "options": ["0", "1", "-1"],
    "why": "The index counts how far an element is from the start.",
}

print(question["text"])
for letter, option in zip("abc", question["options"]):
    print(f"  {letter}) {option}")
`, 'What is the index of the first element of a list?\n  a) 0\n  b) 1\n  c) -1', { notes: { 8: ['`zip` walks through both at the same time: a with 0, b with 1, c with -1.', 'تمر `zip` عليهما معًا: a مع 0، وb مع 1، وc مع ‎-1.'] } }),
    ], [
      p('What belongs to a question? Its text, the answers, an explanation. A `record` keeps them together. We agree on one rule: **in the data, the right answer always comes first**. Then nobody has to write down separately which one is right, and nobody can get it wrong.', 'ما الذي ينتمي إلى السؤال؟ نصه وأجوبته وشرحه، ويجمعها `record` واحد. ونتفق على قاعدة واحدة: **الجواب الصحيح يأتي أولًا دائمًا في البيانات**. فلا يحتاج أحد إلى تسجيل الجواب الصحيح على حدة، ولا يمكن أن يخطئ فيه.'),
      java(`
import java.util.List;

public class Main {
    record Question(String text, List<String> options, String why) { }

    public static void main(String[] args) {
        Question q = new Question("What is the index of the first element of a list?",
            List.of("0", "1", "-1"), "The index counts how far an element is from the start.");

        System.out.println(q.text());
        for (int i = 0; i < q.options().size(); i++) {
            System.out.println("  " + "abc".charAt(i) + ") " + q.options().get(i));
        }
    }
}
`, 'What is the index of the first element of a list?\n  a) 0\n  b) 1\n  c) -1', { notes: { 12: ['`"abc".charAt(i)` turns the number 0, 1, 2 into the letter a, b, c.', 'تحوّل `"abc".charAt(i)` الأعداد 0 و1 و2 إلى الحروف a وb وc.'] } }),
    ]),
    ...both(['Mix the answers without losing the right one', 'اخلط الأجوبة دون أن تفقد الصحيح'], [
      p('If the right answer always stood first on the screen, too, the quiz would be boring. So the program mixes a **copy** of the list. After that, position 0 means nothing any more. That is why it remembers the right **text** beforehand.', 'لو ظهر الجواب الصحيح أولًا على الشاشة أيضًا لكان الاختبار مملًا. لذلك يخلط البرنامج **نسخة** من القائمة. وبعدها لا يعود للموضع 0 أي معنى، ولهذا يحفظ البرنامج **نص** الجواب الصحيح قبل الخلط.'),
      py(`
import random

options = ["0", "1", "-1"]
right = options[0]

mixed = options.copy()
random.shuffle(mixed)

print("On the screen:", mixed)
print("Right:", right, "at position", mixed.index(right))
print("In the data: ", options)
`, "On the screen: ['1', '0', '-1']\nRight: 0 at position 1\nIn the data:  ['0', '1', '-1']", { notes: { 7: ['Changes the list itself and returns nothing. Your order will usually differ from the one shown here.', 'تغيّر القائمة نفسها ولا تعيد شيئًا. وسيختلف الترتيب عندك غالبًا عن المعروض هنا.'], 11: ['The data is untouched, because only the copy was mixed.', 'البيانات لم تُمس لأن النسخة وحدها خُلطت.'] } }),
    ], [
      p('If the right answer always stood first on the screen, too, the quiz would be boring. So the program mixes a **copy** of the list. After that, position 0 means nothing any more. That is why it remembers the right **text** beforehand.', 'لو ظهر الجواب الصحيح أولًا على الشاشة أيضًا لكان الاختبار مملًا. لذلك يخلط البرنامج **نسخة** من القائمة. وبعدها لا يعود للموضع 0 أي معنى، ولهذا يحفظ البرنامج **نص** الجواب الصحيح قبل الخلط.'),
      java(`
import java.util.ArrayList;
import java.util.Collections;
import java.util.List;
import java.util.Random;

public class Main {
    public static void main(String[] args) {
        List<String> options = List.of("0", "1", "-1");
        String right = options.get(0);

        List<String> mixed = new ArrayList<>(options);
        Collections.shuffle(mixed, new Random());

        System.out.println("On the screen: " + mixed);
        System.out.println("Right: " + right + " at position " + mixed.indexOf(right));
        System.out.println("In the data:   " + options);
    }
}
`, 'On the screen: [1, 0, -1]\nRight: 0 at position 1\nIn the data:   [0, 1, -1]', { notes: { 11: ['A list made with `List.of` cannot be changed. Mixing it directly would end in an `UnsupportedOperationException`. The copy can be changed.', 'القائمة المصنوعة بـ `List.of` لا يمكن تغييرها، وخلطها مباشرة ينتهي بـ `UnsupportedOperationException`. أما النسخة فيمكن تغييرها.'], 12: ['Your order will usually differ from the one shown here.', 'سيختلف الترتيب عندك غالبًا عن المعروض هنا.'] } }),
    ]),
    ...both(['Ask until the answer is valid', 'اسأل حتى يكون الجواب صالحًا'], [
      p('Only a, b or c make sense. Everything else leads to another question, not to a lost point. A small surprise hides in this check: what does `"" in "abc"` give?', 'لا معنى إلا لـ a أو b أو c. وكل ما عدا ذلك يؤدي إلى سؤال جديد لا إلى نقطة ضائعة. وفي هذا الفحص مفاجأة صغيرة: ماذا يعطي `"" in "abc"`؟'),
      py(`
def ask_letter():
    while True:
        answer = input("Your answer: ").strip().lower()
        if len(answer) == 1 and answer in "abc":
            return answer
        print("Please type a, b or c.")

print("" in "abc")
print("Chosen:", ask_letter())
`, 'True\nYour answer: ‹›\nPlease type a, b or c.\nYour answer: ‹x›\nPlease type a, b or c.\nYour answer: ‹B›\nChosen: b', { stdin: ['', 'x', 'B'], notes: { 4: ['The empty text is contained in every text. Without checking the length, a bare Enter would be accepted as an answer.', 'النص الفارغ موجود داخل كل نص. ومن دون فحص الطول تُقبل ضغطة Enter وحدها كجواب.'] } }),
    ], [
      p('Only a, b or c make sense. Everything else leads to another question, not to a lost point. A small surprise hides in this check: what does `"abc".contains("")` give?', 'لا معنى إلا لـ a أو b أو c. وكل ما عدا ذلك يؤدي إلى سؤال جديد لا إلى نقطة ضائعة. وفي هذا الفحص مفاجأة صغيرة: ماذا يعطي `"abc".contains("")`؟'),
      java(`
import java.util.Scanner;

public class Main {
    static String askLetter(Scanner in) {
        while (true) {
            System.out.print("Your answer: ");
            String answer = in.nextLine().strip().toLowerCase();
            if (answer.length() == 1 && "abc".contains(answer)) {
                return answer;
            }
            System.out.println("Please type a, b or c.");
        }
    }

    public static void main(String[] args) {
        System.out.println("abc".contains(""));
        System.out.println("Chosen: " + askLetter(new Scanner(System.in)));
    }
}
`, 'true\nYour answer: ‹›\nPlease type a, b or c.\nYour answer: ‹x›\nPlease type a, b or c.\nYour answer: ‹B›\nChosen: b', { stdin: ['', 'x', 'B'], notes: { 8: ['The empty text is contained in every text. Without checking the length, a bare Enter would be accepted as an answer.', 'النص الفارغ موجود داخل كل نص. ومن دون فحص الطول تُقبل ضغطة Enter وحدها كجواب.'] } }),
    ]),
    step(['Let the main program only keep score', 'دع البرنامج الرئيسي يحسب النتيجة فقط'],
      p('Now one function per question: show, ask, explain. It answers its caller with yes or no. The main program does not need to know how a question looks. It walks through the list and collects the ones that went wrong. From this list follow both the score and the advice at the end.', 'والآن دالة واحدة لكل سؤال: تعرض وتسأل وتشرح، وتجيب المستدعي بنعم أو لا. ولا يحتاج البرنامج الرئيسي أن يعرف شكل السؤال، بل يمر على القائمة ويجمع الأسئلة التي أُخطئ فيها. ومن هذه القائمة تنتج النتيجة والنصيحة في النهاية.'),
      tip('Try this out: add a fourth question to the list. If you have to change anything else in the program, the separation of data and code is not quite there yet.', 'جرّب هذا: أضف سؤالًا رابعًا إلى القائمة. إذا اضطررت إلى تغيير أي شيء آخر في البرنامج فالفصل بين البيانات والشيفرة لم يكتمل بعد.'),
    ),
  ],
  code: {
    python: whole(`
import random

QUESTIONS = [
    {
        "text": "What is the index of the first element of a list?",
        "options": ["0", "1", "-1"],
        "why": "The index counts how far an element is from the start.",
    },
    {
        "text": "How often does a while loop run if its condition is false at the start?",
        "options": ["Not at all", "Once", "Forever"],
        "why": "The condition is checked before the first round.",
    },
    {
        "text": "What does a function without a return give back?",
        "options": ["None", "0", "An error"],
        "why": "None stands for: there is no result.",
    },
]
LETTERS = "abc"


def ask_letter():
    while True:
        answer = input("Your answer: ").strip().lower()
        if len(answer) == 1 and answer in LETTERS:
            return answer
        print("Please type a, b or c.")


def ask(question):
    right = question["options"][0]
    options = question["options"].copy()
    random.shuffle(options)

    print(question["text"])
    for letter, option in zip(LETTERS, options):
        print(f"  {letter}) {option}")

    chosen = options[LETTERS.index(ask_letter())]
    if chosen == right:
        print("Right!", question["why"])
    else:
        print(f"Not quite, the answer is: {right}.", question["why"])
    return chosen == right


print(len(QUESTIONS), "questions. Type a, b or c.")
wrong = []
for number, question in enumerate(QUESTIONS, start=1):
    print(f"\\nQuestion {number}")
    if not ask(question):
        wrong.append(question)

print(f"\\n{len(QUESTIONS) - len(wrong)} of {len(QUESTIONS)} right")
for question in wrong:
    print("Look again at:", question["text"])
`, `
3 questions. Type a, b or c.

Question 1
What is the index of the first element of a list?
  a) 1
  b) 0
  c) -1
Your answer: ‹b›
Right! The index counts how far an element is from the start.

Question 2
How often does a while loop run if its condition is false at the start?
  a) Forever
  b) Once
  c) Not at all
Your answer: ‹x›
Please type a, b or c.
Your answer: ‹b›
Not quite, the answer is: Not at all. The condition is checked before the first round.

Question 3
What does a function without a return give back?
  a) 0
  b) An error
  c) None
Your answer: ‹c›
Right! None stands for: there is no result.

2 of 3 right
Look again at: How often does a while loop run if its condition is false at the start?`, {
      3: ['All the content is in this list. The rest of the program works with any questions.', 'كل المحتوى في هذه القائمة، وبقية البرنامج يعمل مع أي أسئلة.'],
      6: ['Rule: the right answer always comes first here.', 'القاعدة: الجواب الصحيح يأتي أولًا هنا دائمًا.'],
      26: ['Both conditions are needed, because `"" in "abc"` is true.', 'كلا الشرطين ضروري لأن `"" in "abc"` صحيح.'],
      32: ['Remember the text before the order changes.', 'احفظ النص قبل أن يتغير الترتيب.'],
      33: ['A copy. Otherwise the questions themselves would be mixed, and the rule from line 6 would no longer hold.', 'نسخة، وإلا خُلطت الأسئلة نفسها ولم تعد القاعدة في السطر 6 صحيحة.'],
      40: ['From the letter to the position, and from the position to the text.', 'من الحرف إلى الموضع، ومن الموضع إلى النص.'],
      45: ['The comparison itself is the answer: `True` or `False`.', 'المقارنة نفسها هي الجواب: `True` أو `False`.'],
      55: ['The number of right answers follows from the wrong ones. It does not have to be counted separately.', 'عدد الأجوبة الصحيحة ينتج من الخاطئة، فلا حاجة إلى عدّه على حدة.'],
    }, { stdin: ['b', 'x', 'b', 'c'] }),
    java: whole(`
import java.util.ArrayList;
import java.util.Collections;
import java.util.List;
import java.util.Random;
import java.util.Scanner;

public class Main {
    record Question(String text, List<String> options, String why) { }

    static final List<Question> QUESTIONS = List.of(
        new Question("What is the index of the first element of a list?",
            List.of("0", "1", "-1"),
            "The index counts how far an element is from the start."),
        new Question("How often does a while loop run if its condition is false at the start?",
            List.of("Not at all", "Once", "Forever"),
            "The condition is checked before the first round."),
        new Question("What does void in front of a method mean?",
            List.of("It returns nothing", "It is empty", "It is private"),
            "The method does something, but hands nothing back."));

    static final String LETTERS = "abc";
    static final Scanner IN = new Scanner(System.in);
    static final Random RANDOM = new Random();

    static String askLetter() {
        while (true) {
            System.out.print("Your answer: ");
            String answer = IN.nextLine().strip().toLowerCase();
            if (answer.length() == 1 && LETTERS.contains(answer)) {
                return answer;
            }
            System.out.println("Please type a, b or c.");
        }
    }

    static boolean ask(Question question) {
        String right = question.options().get(0);
        List<String> options = new ArrayList<>(question.options());
        Collections.shuffle(options, RANDOM);

        System.out.println(question.text());
        for (int i = 0; i < options.size(); i++) {
            System.out.println("  " + LETTERS.charAt(i) + ") " + options.get(i));
        }

        String chosen = options.get(LETTERS.indexOf(askLetter()));
        boolean good = chosen.equals(right);
        if (good) {
            System.out.println("Right! " + question.why());
        } else {
            System.out.println("Not quite, the answer is: " + right + ". " + question.why());
        }
        return good;
    }

    public static void main(String[] args) {
        System.out.println(QUESTIONS.size() + " questions. Type a, b or c.");
        List<Question> wrong = new ArrayList<>();
        int number = 1;
        for (Question question : QUESTIONS) {
            System.out.println("\\nQuestion " + number);
            if (!ask(question)) {
                wrong.add(question);
            }
            number++;
        }

        System.out.println("\\n" + (QUESTIONS.size() - wrong.size()) + " of " + QUESTIONS.size() + " right");
        for (Question question : wrong) {
            System.out.println("Look again at: " + question.text());
        }
    }
}
`, `
3 questions. Type a, b or c.

Question 1
What is the index of the first element of a list?
  a) 1
  b) 0
  c) -1
Your answer: ‹b›
Right! The index counts how far an element is from the start.

Question 2
How often does a while loop run if its condition is false at the start?
  a) Once
  b) Forever
  c) Not at all
Your answer: ‹x›
Please type a, b or c.
Your answer: ‹a›
Not quite, the answer is: Not at all. The condition is checked before the first round.

Question 3
What does void in front of a method mean?
  a) It is private
  b) It is empty
  c) It returns nothing
Your answer: ‹c›
Right! The method does something, but hands nothing back.

2 of 3 right
Look again at: How often does a while loop run if its condition is false at the start?`, {
      8: ['One question: text, answers, explanation.', 'سؤال واحد: نص وأجوبة وشرح.'],
      10: ['All the content is in this list. The rest of the program works with any questions.', 'كل المحتوى في هذه القائمة، وبقية البرنامج يعمل مع أي أسئلة.'],
      12: ['Rule: the right answer always comes first here.', 'القاعدة: الجواب الصحيح يأتي أولًا هنا دائمًا.'],
      23: ['One source of chance for the whole program.', 'مصدر عشوائية واحد للبرنامج كله.'],
      29: ['Both conditions are needed, because `"abc".contains("")` is true.', 'كلا الشرطين ضروري لأن `"abc".contains("")` صحيح.'],
      38: ['Lists from `List.of` cannot be changed. The copy can.', 'القوائم المصنوعة بـ `List.of` لا يمكن تغييرها، أما النسخة فيمكن.'],
      46: ['From the letter to the position, and from the position to the text.', 'من الحرف إلى الموضع، ومن الموضع إلى النص.'],
      47: ['Texts are compared with `equals`, never with `==`.', 'تُقارن النصوص بـ `equals` لا بـ `==`.'],
      68: ['The brackets are necessary. Otherwise Java would join text first and then fail at the minus.', 'القوسان ضروريان، وإلا لربطت جافا النصوص أولًا ثم فشلت عند الطرح.'],
    }, { stdin: ['b', 'x', 'a', 'c'] }),
  },
  mistakes: [
    [['Remembering the position of the right answer and mixing afterwards. Then position 0 suddenly holds a wrong answer.', 'حفظ موضع الجواب الصحيح ثم الخلط بعده. فيصبح في الموضع 0 جواب خاطئ فجأة.'], ['Remember the text of the answer, or mix first and look for the position afterwards.', 'احفظ نص الجواب، أو اخلط أولًا ثم ابحث عن الموضع.']],
    [['Python: `mixed = random.shuffle(options)`. The variable then contains `None`.', 'في بايثون: `mixed = random.shuffle(options)`. فيحمل المتغير عندها `None`.'], ['`shuffle` changes the list in place. Make a copy first, then mix it.', 'تغيّر `shuffle` القائمة في مكانها. انسخها أولًا ثم اخلطها.']],
    [['Writing each question as its own `if` block. With thirty questions the program is unreadable.', 'كتابة كل سؤال ككتلة `if` خاصة به. فمع ثلاثين سؤالًا يصبح البرنامج غير مقروء.'], ['Questions into the list, one function for all of them.', 'الأسئلة في القائمة ودالة واحدة لها كلها.']],
  ],
  more: [
    ['Mix the order of the questions as well.', 'اخلط ترتيب الأسئلة أيضًا.'],
    ['After the end, repeat only the questions that were answered wrongly, until all are right.', 'بعد النهاية كرر الأسئلة التي أُخطئ فيها فقط حتى تصبح كلها صحيحة.'],
    ['Read the questions from a file, so that others can write some without touching the program.', 'اقرأ الأسئلة من ملف ليستطيع آخرون كتابة أسئلة دون لمس البرنامج.'],
    ['Allow a different number of answers for each question. Where does the program assume that there are three?', 'اسمح بعدد مختلف من الأجوبة لكل سؤال. أين يفترض البرنامج أنها ثلاثة؟'],
  ],
  src: ['py-ds', 'py-random', 'ja-records', 'ja-coll'],
};
export default body;
