import { adv, java, p, py, tip, warn } from '../dsl.ts';
import type { ProjectBody } from './index.ts';
import { both, whole } from './kit.ts';

const body: ProjectBody = {
  what: ['The computer thinks of a number from 1 to 100, and you have to find it. After every guess it answers only “higher” or “lower”. This is a real little game, and there is a strategy in it with which you never need more than seven attempts.', 'يفكر الحاسوب في عدد من 1 إلى 100 وعليك أن تجده. وبعد كل تخمين يجيب فقط بأن العدد أكبر أو أصغر. إنها لعبة صغيرة حقيقية، وفيها خطة لا تحتاج معها أبدًا إلى أكثر من سبع محاولات.'],
  needs: [
    ['The secret number is chosen at random, a new one in every game.', 'يُختار العدد السري عشوائيًا، ويتغير في كل لعبة.'],
    ['After each guess the program answers `Higher!` or `Lower!`.', 'بعد كل تخمين يجيب البرنامج `Higher!` (أكبر) أو `Lower!` (أصغر).'],
    ['It counts the attempts and shows them at the end.', 'يعدّ المحاولات ويعرضها في النهاية.'],
    ['Input that is not a whole number from 1 to 100 is refused and does not count.', 'يُرفض أي إدخال ليس عددًا صحيحًا من 1 إلى 100 ولا يُحسب.'],
  ],
  before: { python: ['py-input', 'py-if', 'py-while'], java: ['ja-scanner', 'ja-if', 'ja-while'] },
  steps: [
    ...both(['Let the computer choose', 'دع الحاسوب يختار'], [
      p('Python’s module `random` delivers numbers that look random. `randint(1, 100)` includes both ends, 1 and 100.', 'تقدم وحدة `random` في بايثون أعدادًا تبدو عشوائية. وتشمل `randint(1, 100)` الطرفين 1 و100.'),
      py(`
import random

secret = random.randint(1, 100)
print("Between 1 and 100?", 1 <= secret <= 100)
`, 'Between 1 and 100? True'),
      tip('While you are building the game, print the secret number too. Otherwise you cannot check whether the answers are right. Delete that line at the end.', 'اطبع العدد السري أثناء بناء اللعبة، وإلا فلن تستطيع التأكد من صحة الأجوبة. واحذف ذلك السطر في النهاية.'),
    ], [
      p('The class `Random` delivers numbers that look random. In `nextInt(1, 101)` the first number is included and the second is not. That is why it says 101.', 'يقدم الصنف `Random` أعدادًا تبدو عشوائية. في `nextInt(1, 101)` يُشمل العدد الأول ولا يُشمل الثاني، ولهذا كُتب 101.'),
      java(`
import java.util.Random;

public class Main {
    public static void main(String[] args) {
        int secret = new Random().nextInt(1, 101);
        System.out.println("Between 1 and 100? " + (secret >= 1 && secret <= 100));
    }
}
`, 'Between 1 and 100? true'),
      tip('While you are building the game, print the secret number too. Otherwise you cannot check whether the answers are right. Delete that line at the end.', 'اطبع العدد السري أثناء بناء اللعبة، وإلا فلن تستطيع التأكد من صحة الأجوبة. واحذف ذلك السطر في النهاية.'),
    ]),
    ...both(['One guess, three answers', 'تخمين واحد وثلاثة أجوبة'], [
      p('First with fixed numbers, without any input. That makes it easy to try all three cases: change `guess` to 50, 70 and 62.', 'أولًا بأعداد ثابتة ودون إدخال، فتسهل تجربة الحالات الثلاث: غيّر `guess` إلى 50 ثم 70 ثم 62.'),
      py(`
secret = 62
guess = 50

if guess < secret:
    print("Higher!")
elif guess > secret:
    print("Lower!")
else:
    print("Right!")
`, 'Higher!'),
      warn('It is easy to mix this up: the answer describes the **secret** number. If the guess is too small, the secret number is higher.', 'من السهل الخلط هنا: يصف الجواب العدد **السري**. فإذا كان التخمين صغيرًا فالعدد السري أكبر.'),
    ], [
      p('First with fixed numbers, without any input. That makes it easy to try all three cases: change `guess` to 50, 70 and 62.', 'أولًا بأعداد ثابتة ودون إدخال، فتسهل تجربة الحالات الثلاث: غيّر `guess` إلى 50 ثم 70 ثم 62.'),
      java(`
public class Main {
    public static void main(String[] args) {
        int secret = 62;
        int guess = 50;

        if (guess < secret) {
            System.out.println("Higher!");
        } else if (guess > secret) {
            System.out.println("Lower!");
        } else {
            System.out.println("Right!");
        }
    }
}
`, 'Higher!'),
      warn('It is easy to mix this up: the answer describes the **secret** number. If the guess is too small, the secret number is higher.', 'من السهل الخلط هنا: يصف الجواب العدد **السري**. فإذا كان التخمين صغيرًا فالعدد السري أكبر.'),
    ]),
    ...both(['Repeat and count', 'كرّر وعُدّ'], [
      p('Nobody knows how many guesses it will take, so this is a job for `while`. The counter starts at 0 and goes up by one in every round.', 'لا أحد يعرف كم تخمينًا سيلزم، فهذه مهمة `while`. ويبدأ العدّاد من 0 ويزيد واحدًا في كل دورة.'),
      py(`
secret = 62
attempts = 0
guess = 0

while guess != secret:
    guess = int(input("Your guess: "))
    attempts += 1
    if guess < secret:
        print("Higher!")
    elif guess > secret:
        print("Lower!")

print("Right! Attempts:", attempts)
`, 'Your guess: ‹50›\nHigher!\nYour guess: ‹75›\nLower!\nYour guess: ‹62›\nRight! Attempts: 3', { stdin: ['50', '75', '62'], notes: { 3: ['A start value that can never be right, so that the loop runs at least once.', 'قيمة بداية لا يمكن أن تكون صحيحة أبدًا حتى تعمل الحلقة مرة واحدة على الأقل.'] } }),
    ], [
      p('Nobody knows how many guesses it will take, but it is always at least one. That fits `do … while` exactly. The counter starts at 0 and goes up by one in every round.', 'لا أحد يعرف كم تخمينًا سيلزم، لكنه واحد على الأقل دائمًا، وهذا يناسب `do … while` تمامًا. ويبدأ العدّاد من 0 ويزيد واحدًا في كل دورة.'),
      java(`
import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        Scanner in = new Scanner(System.in);
        int secret = 62;
        int attempts = 0;
        int guess;

        do {
            System.out.print("Your guess: ");
            guess = in.nextInt();
            attempts++;
            if (guess < secret) {
                System.out.println("Higher!");
            } else if (guess > secret) {
                System.out.println("Lower!");
            }
        } while (guess != secret);

        System.out.println("Right! Attempts: " + attempts);
    }
}
`, 'Your guess: ‹50›\nHigher!\nYour guess: ‹75›\nLower!\nYour guess: ‹62›\nRight! Attempts: 3', { stdin: ['50', '75', '62'], notes: { 8: ['Declared before the loop, because the condition at the bottom needs it.', 'صُرّح به قبل الحلقة لأن الشرط في الأسفل يحتاجه.'] } }),
    ]),
    ...both(['Refuse nonsense', 'ارفض ما لا معنى له'], [
      p('`int("ten")` would end the game with an error, and 500 would count as an attempt. So look at the text first. `isdecimal` is true if it consists only of digits. If something is wrong, `continue` jumps back to the start of the loop, past the counter.', 'ستنهي `int("ten")` اللعبة بخطأ، وسيُحسب العدد 500 محاولة. إذن انظر إلى النص أولًا. تكون `isdecimal` صحيحة إذا تألف النص من أرقام فقط. وإذا كان هناك خطأ قفزت `continue` إلى بداية الحلقة متجاوزة العدّاد.'),
      py(`
for text in ["ten", "500", "", "-3", "42"]:
    if not text.isdecimal() or not 1 <= int(text) <= 100:
        print(f"{text!r} is refused")
        continue
    print(f"{text!r} counts")
`, "'ten' is refused\n'500' is refused\n'' is refused\n'-3' is refused\n'42' counts", { notes: { 2: ['The order matters: if the first part is already true, Python does not look at the second one. So `int("ten")` is never carried out.', 'الترتيب مهم: إذا صح الجزء الأول لم تنظر بايثون إلى الثاني، فلا تُنفَّذ `int("ten")` أبدًا.'], 3: ['`!r` shows a text with its quotation marks, so that even an empty one can be seen.', 'تعرض `!r` النص مع علامتي الاقتباس، فيظهر حتى النص الفارغ.'] } }),
    ], [
      p('`nextInt` would end the game if someone types `ten`, and 500 would count as an attempt. So read the line as text and convert it yourself. If that fails, the method returns 0, a number that is never allowed here. `continue` then jumps past the counter.', 'ستنهي `nextInt` اللعبة إذا كتب أحد `ten`، وسيُحسب العدد 500 محاولة. إذن اقرأ السطر كنص وحوّله بنفسك. وإذا فشل ذلك أعادت الدالة 0، وهو عدد غير مسموح هنا أبدًا، فتتجاوز `continue` العدّاد.'),
      java(`
public class Main {
    static int readNumber(String text) {
        try {
            return Integer.parseInt(text.strip());
        } catch (NumberFormatException e) {
            return 0;
        }
    }

    public static void main(String[] args) {
        for (String text : new String[] {"ten", "500", "", "-3", "42"}) {
            int guess = readNumber(text);
            if (guess < 1 || guess > 100) {
                System.out.println("'" + text + "' is refused");
                continue;
            }
            System.out.println("'" + text + "' counts");
        }
    }
}
`, "'ten' is refused\n'500' is refused\n'' is refused\n'-3' is refused\n'42' counts"),
      adv('In a `do … while` loop, `continue` jumps to the condition at the bottom, not to the top. Here this is just right: 0 is not the secret number, so the loop goes on.', 'في حلقة `do … while` تقفز `continue` إلى الشرط في الأسفل لا إلى الأعلى. وهذا مناسب هنا تمامًا: الصفر ليس العدد السري فتستمر الحلقة.'),
    ]),
    ...both(['Find the winning strategy', 'اكتشف خطة الفوز'], [
      p('Always guess the middle of what is still possible. After the first answer 50 numbers remain at most, then 25, then 12, 6, 3 and 1. This idea is called **binary search**. Let the computer check it: it plays against itself, once for each of the 100 numbers.', 'خمّن دائمًا منتصف ما بقي ممكنًا. بعد الجواب الأول يبقى 50 عددًا على الأكثر ثم 25 ثم 12 ثم 6 ثم 3 ثم 1. تُسمى هذه الفكرة **البحث الثنائي**. ودع الحاسوب يتحقق: يلعب ضد نفسه مرة لكل عدد من المئة.'),
      py(`
def attempts_for(secret):
    low, high = 1, 100
    attempts = 0
    while True:
        guess = (low + high) // 2
        attempts += 1
        if guess == secret:
            return attempts
        if guess < secret:
            low = guess + 1
        else:
            high = guess - 1

results = [attempts_for(n) for n in range(1, 101)]
print("At most:", max(results))
print("On average:", sum(results) / len(results))
`, 'At most: 7\nOn average: 5.8'),
    ], [
      p('Always guess the middle of what is still possible. After the first answer 50 numbers remain at most, then 25, then 12, 6, 3 and 1. This idea is called **binary search**. Let the computer check it: it plays against itself, once for each of the 100 numbers.', 'خمّن دائمًا منتصف ما بقي ممكنًا. بعد الجواب الأول يبقى 50 عددًا على الأكثر ثم 25 ثم 12 ثم 6 ثم 3 ثم 1. تُسمى هذه الفكرة **البحث الثنائي**. ودع الحاسوب يتحقق: يلعب ضد نفسه مرة لكل عدد من المئة.'),
      java(`
public class Main {
    static int attemptsFor(int secret) {
        int low = 1;
        int high = 100;
        int attempts = 0;
        while (true) {
            int guess = (low + high) / 2;
            attempts++;
            if (guess == secret) {
                return attempts;
            }
            if (guess < secret) {
                low = guess + 1;
            } else {
                high = guess - 1;
            }
        }
    }

    public static void main(String[] args) {
        int most = 0;
        int sum = 0;
        for (int n = 1; n <= 100; n++) {
            most = Math.max(most, attemptsFor(n));
            sum += attemptsFor(n);
        }
        System.out.println("At most: " + most);
        System.out.println("On average: " + sum / 100.0);
    }
}
`, 'At most: 7\nOn average: 5.8'),
    ]),
  ],
  code: {
    python: whole(`
import random

secret = random.randint(1, 100)
attempts = 0
print("I am thinking of a number from 1 to 100.")

while True:
    text = input("Your guess: ").strip()
    if not text.isdecimal() or not 1 <= int(text) <= 100:
        print("Please type a whole number from 1 to 100.")
        continue

    guess = int(text)
    attempts += 1

    if guess < secret:
        print("Higher!")
    elif guess > secret:
        print("Lower!")
    else:
        break

print(f"Right, it was {secret}. Attempts: {attempts}")
if attempts <= 7:
    print("Seven or fewer. Luck, or a plan?")
`, `
I am thinking of a number from 1 to 100.
Your guess: ‹50›
Higher!
Your guess: ‹a hundred›
Please type a whole number from 1 to 100.
Your guess: ‹75›
Higher!
Your guess: ‹88›
Lower!
Your guess: ‹81›
Higher!
Your guess: ‹84›
Lower!
Your guess: ‹82›
Right, it was 82. Attempts: 6
Seven or fewer. Luck, or a plan?`, {
      3: ['A new secret number for every start. For the sample output on this page the random numbers are fixed, so that it can be checked.', 'عدد سري جديد عند كل تشغيل. وفي مثال الإخراج في هذه الصفحة ثُبّتت الأعداد العشوائية ليمكن التحقق منه.'],
      7: ['A loop without a condition. It ends at the `break` in line 21.', 'حلقة دون شرط، وتنتهي عند `break` في السطر 21.'],
      9: ['First the check whether it is a number at all, only then the conversion.', 'أولًا الفحص هل هو عدد أصلًا، وبعده فقط التحويل.'],
      11: ['Back to line 8. The counter further down is skipped.', 'العودة إلى السطر 8 مع تجاوز العدّاد في الأسفل.'],
      14: ['Only valid guesses arrive here, so only they are counted.', 'لا يصل إلى هنا إلا التخمين الصالح فلا يُحسب غيره.'],
      21: ['Neither smaller nor larger, so it is right.', 'ليس أصغر ولا أكبر، إذن هو الصحيح.'],
      24: ['Whoever halves the range each time always gets here (see the last step).', 'من ينصّف المدى كل مرة يصل إلى هنا دائمًا (انظر الخطوة الأخيرة).'],
    }, { stdin: ['50', 'a hundred', '75', '88', '81', '84', '82'] }),
    java: whole(`
import java.util.Random;
import java.util.Scanner;

public class Main {
    static int readNumber(String text) {
        try {
            return Integer.parseInt(text.strip());
        } catch (NumberFormatException e) {
            return 0;
        }
    }

    public static void main(String[] args) {
        Scanner in = new Scanner(System.in);
        int secret = new Random().nextInt(1, 101);
        int attempts = 0;
        int guess;
        System.out.println("I am thinking of a number from 1 to 100.");

        do {
            System.out.print("Your guess: ");
            guess = readNumber(in.nextLine());
            if (guess < 1 || guess > 100) {
                System.out.println("Please type a whole number from 1 to 100.");
                continue;
            }
            attempts++;
            if (guess < secret) {
                System.out.println("Higher!");
            } else if (guess > secret) {
                System.out.println("Lower!");
            }
        } while (guess != secret);

        System.out.println("Right, it was " + secret + ". Attempts: " + attempts);
        if (attempts <= 7) {
            System.out.println("Seven or fewer. Luck, or a plan?");
        }
    }
}
`, `
I am thinking of a number from 1 to 100.
Your guess: ‹50›
Lower!
Your guess: ‹a hundred›
Please type a whole number from 1 to 100.
Your guess: ‹25›
Higher!
Your guess: ‹37›
Lower!
Your guess: ‹31›
Right, it was 31. Attempts: 4
Seven or fewer. Luck, or a plan?`, {
      5: ['Turns the text into a number, or into 0 if that is impossible.', 'تحوّل النص إلى عدد، أو إلى 0 إن تعذر ذلك.'],
      15: ['From 1 up to and including 100. A new number for every start; for the sample output on this page the random numbers are fixed, so that it can be checked.', 'من 1 إلى 100 شاملة. عدد جديد عند كل تشغيل، وفي مثال الإخراج في هذه الصفحة ثُبّتت الأعداد العشوائية ليمكن التحقق منه.'],
      17: ['Declared here and not in the loop, because the condition in line 33 needs it.', 'صُرّح به هنا لا داخل الحلقة لأن الشرط في السطر 33 يحتاجه.'],
      22: ['`nextLine` instead of `nextInt`: this way `a hundred` cannot crash the game.', '‏`nextLine` بدل `nextInt`، فلا يستطيع `a hundred` إسقاط اللعبة.'],
      25: ['On to line 33. The counter is skipped.', 'الانتقال إلى السطر 33 مع تجاوز العدّاد.'],
      27: ['Only valid guesses arrive here, so only they are counted.', 'لا يصل إلى هنا إلا التخمين الصالح فلا يُحسب غيره.'],
      33: ['Continue as long as the guess is wrong.', 'الاستمرار ما دام التخمين خاطئًا.'],
      36: ['Whoever halves the range each time always gets here (see the last step).', 'من ينصّف المدى كل مرة يصل إلى هنا دائمًا (انظر الخطوة الأخيرة).'],
    }, { stdin: ['50', 'a hundred', '25', '37', '31'] }),
  },
  mistakes: [
    [['Choosing the secret number inside the loop. Then it changes after every guess, and nobody can win.', 'اختيار العدد السري داخل الحلقة. فيتغير بعد كل تخمين ولا يستطيع أحد الفوز.'], ['Choose it once, before the loop starts.', 'اختره مرة واحدة قبل أن تبدأ الحلقة.']],
    [['Mixing up “higher” and “lower”.', 'الخلط بين «أكبر» و«أصغر».'], ['Print the secret number while testing, and try one guess below it and one above.', 'اطبع العدد السري أثناء التجربة، وجرّب تخمينًا أصغر منه وآخر أكبر.']],
    [['`nextInt(1, 100)` in Java: the 100 is never chosen. In Python, `randint(1, 100)` includes it.', 'كتابة `nextInt(1, 100)` في جافا: لا يُختار 100 أبدًا. أما `randint(1, 100)` في بايثون فتشمله.'], ['With every range, ask whether the end is included. The documentation always says so.', 'مع كل مدى اسأل هل النهاية مشمولة. والتوثيق يذكر ذلك دائمًا.']],
  ],
  more: [
    ['Levels of difficulty: 1 to 10, 1 to 100, 1 to 1000. How many attempts are fair for each?', 'مستويات صعوبة: من 1 إلى 10، ومن 1 إلى 100، ومن 1 إلى 1000. كم محاولة تكفي لكل منها؟'],
    ['Turn it around: you think of a number, and the computer guesses with the strategy from the last step.', 'اعكس الأدوار: أنت تفكر في عدد والحاسوب يخمّن بالخطة من الخطوة الأخيرة.'],
    ['Give additional hints such as “very close” when the distance is less than 5.', 'أضف تلميحات مثل «قريب جدًا» عندما يكون الفرق أقل من 5.'],
    ['Several rounds with a best score that is shown at the end.', 'عدة جولات مع أفضل نتيجة تُعرض في النهاية.'],
  ],
  src: ['py-random', 'ja-random', 'm-algorithm'],
};
export default body;
