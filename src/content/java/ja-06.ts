import { type LessonFile, adv, bug, ex, fill, h, java, like, mcq, no, p, predict, table, trace, vis, warn, write, yes } from '../dsl.ts';

export default {
  'ja-for': {
    goal: ['You will repeat instructions a fixed number of times, read the three parts of a `for` loop, and put one loop inside another.', 'ستكرر التعليمات عددًا محددًا من المرات، وتقرأ الأجزاء الثلاثة لحلقة `for`، وتضع حلقة داخل أخرى.'],
    blocks: [
      h('for', 'for'),
      p('A `for` [[loop|loop]] is right when you know how often something should happen. Its head contains three parts, separated by semicolons: **where to start**, **how long to continue**, **what to do after each round**.', '[[loop|حلقة]] `for` مناسبة عندما تعرف كم مرة يجب أن يحدث الشيء. في رأسها ثلاثة أجزاء تفصل بينها فواصل منقوطة: **من أين نبدأ**، و**إلى متى نستمر**، و**ماذا نفعل بعد كل دورة**.'),
      java(`
public class Main {
    public static void main(String[] args) {
        for (int i = 1; i <= 4; i++) {
            System.out.println("Round " + i);
        }
        System.out.println("Finished");
    }
}
`, 'Round 1\nRound 2\nRound 3\nRound 4\nFinished', {
        notes: {
          3: ['Start with `i = 1`. Continue while `i <= 4`. After each round, add 1.', 'ابدأ من `i = 1`، واستمر ما دام `i <= 4`، وأضف 1 بعد كل دورة.'],
          6: ['As soon as `i` is 5, the condition is false and Java continues here.', 'حالما تصبح `i` خمسة يصير الشرط خاطئًا وتتابع جافا من هنا.'],
        },
      }),
      p('Move the sliders and watch which numbers appear. Try what happens if the start is already beyond the end.', 'حرّك المزالق وراقب الأعداد التي تظهر. وجرّب ما يحدث إذا كانت البداية بعد النهاية.'),
      vis('loop-java'),
      p('The usual pattern is to start at 0 and stop **before** the number: `for (int i = 0; i < 5; i++)` gives 0, 1, 2, 3, 4, so five rounds. Programmers count this way because the positions in arrays and texts begin with 0 too.', 'والنمط المعتاد أن تبدأ من 0 وتتوقف **قبل** العدد: `for (int i = 0; i < 5; i++)` تعطي 0 و1 و2 و3 و4 أي خمس دورات. يعدّ المبرمجون هكذا لأن المواضع في المصفوفات والنصوص تبدأ من 0 أيضًا.'),
      p('Very often a loop collects something. For this you need a variable that exists **before** the loop:', 'وكثيرًا ما تجمع الحلقة شيئًا، ولهذا تحتاج إلى متغيّر موجود **قبل** الحلقة:'),
      trace('ja-for-sum', 'java', `
public class Main {
    public static void main(String[] args) {
        int sum = 0;
        for (int i = 1; i <= 4; i++) {
            sum += i;
        }
        System.out.println("Sum: " + sum);
    }
}
`, {
        notes: {
          3: ['Must stand before the loop. Inside, it would start at 0 again every time.', 'يجب أن يكون قبل الحلقة، فلو كان داخلها لبدأ من 0 كل مرة.'],
          5: ['1, then 3, then 6, then 10.', '1 ثم 3 ثم 6 ثم 10.'],
          7: ['`i` no longer exists here. It lives only within the loop.', 'لم تعد `i` موجودة هنا، فهي تعيش داخل الحلقة فقط.'],
        },
      }),
      ex(fill('java', ['Count down from 3 to 1.', 'عدّ تنازليًا من 3 إلى 1.'], `
public class Main {
    public static void main(String[] args) {
        for (int i = ⟦0⟧; i ⟦1⟧ 1; ⟦2⟧) {
            System.out.println(i);
        }
        System.out.println("Go!");
    }
}
`, [
        ['3', ['Where the countdown begins.', 'من حيث يبدأ العد التنازلي.']],
        ['>=', ['Continue as long as `i` is at least 1. With `>` the 1 would be missing.', 'استمر ما دامت `i` لا تقل عن 1. ومع `>` سيغيب العدد 1.']],
        [['i--', '--i', 'i -= 1', 'i = i - 1'], ['Now it has to become smaller after each round.', 'يجب أن تنقص الآن بعد كل دورة.']],
      ], '3\n2\n1\nGo!')),
      warn('Do not put a semicolon after the head: `for (int i = 0; i < 3; i++);` repeats an empty instruction three times. The block after it then runs only once.', 'لا تضع فاصلة منقوطة بعد الرأس: `for (int i = 0; i < 3; i++);` تكرر تعليمة فارغة ثلاث مرات، ثم يُنفَّذ الجزء الذي بعدها مرة واحدة فقط.'),
      p('There is a second form for going through all elements of a collection. You do not need a counter then. It corresponds to `for city in cities` in Python:', 'وتوجد صيغة ثانية للمرور على كل عناصر مجموعة، ولا تحتاج فيها إلى عدّاد. وهي تقابل `for city in cities` في بايثون:'),
      java(`
public class Main {
    public static void main(String[] args) {
        String[] cities = {"Rabat", "Doha", "Oslo"};
        for (String city : cities) {
            System.out.println(city);
        }
    }
}
`, 'Rabat\nDoha\nOslo', { notes: { 4: ['Read the colon as “in”: for each `city` in `cities`.', 'اقرأ النقطتين على أنهما «في»: لكل `city` في `cities`.'] } }),

      h('Nested loops', 'الحلقات المتداخلة'),
      p('If a loop stands inside another, the inner one runs through **completely** for every single round of the outer one. That is how rows and columns come about.', 'إذا كانت حلقة داخل أخرى فإن الداخلية تدور **كاملة** في كل دورة من الخارجية. هكذا تتكون الصفوف والأعمدة.'),
      vis('grid-java'),
      java(`
public class Main {
    public static void main(String[] args) {
        for (int row = 1; row <= 3; row++) {
            for (int col = 1; col <= 4; col++) {
                System.out.printf("%4d", row * col);
            }
            System.out.println();
        }
    }
}
`, '   1   2   3   4\n   2   4   6   8\n   3   6   9  12', {
        notes: {
          5: ['Runs 3 × 4 = 12 times.', 'يُنفَّذ 3 × 4 = 12 مرة.'],
          7: ['After each finished row a line break. It belongs to the outer loop.', 'سطر جديد بعد كل صف مكتمل، وهو يتبع الحلقة الخارجية.'],
        },
      }),
      like('The hands of a clock are nested loops: for every step of the hour hand, the minute hand runs through all 60 minutes.', 'عقارب الساعة حلقات متداخلة: مع كل خطوة لعقرب الساعات يمر عقرب الدقائق على الدقائق الستين كلها.'),
      ex(predict('java', `
public class Main {
    public static void main(String[] args) {
        for (int row = 1; row <= 3; row++) {
            for (int star = 0; star < row; star++) {
                System.out.print("*");
            }
            System.out.println();
        }
    }
}
`, '*\n**\n***', ['The end of the inner loop depends on `row`: in row 1 it runs once, in row 2 twice, in row 3 three times.', 'تعتمد نهاية الحلقة الداخلية على `row`: مرة واحدة في الصف 1 ومرتين في الصف 2 وثلاثًا في الصف 3.'])),
    ],
    check: [
      mcq(['How often does `for (int i = 0; i <= 10; i++)` run?', 'كم مرة تدور `for (int i = 0; i <= 10; i++)`؟'], [
        no('9', ['0 and 10 both count.', '0 و10 محسوبان.']),
        no('10', ['That would be `i < 10`. With `<=` the 10 is included.', 'هذا مع `i < 10`. ومع `<=` يدخل العدد 10.']),
        yes('11', ['From 0 to 10 there are eleven numbers. This “off by one” is among the most frequent mistakes.', 'من 0 إلى 10 أحد عشر عددًا. وهذا الخطأ «بفارق واحد» من أكثر الأخطاء شيوعًا.']),
      ]),
      bug('java', ['The sum of 1 to 5 should be 15, but the program prints 10. Repair the line.', 'مجموع الأعداد من 1 إلى 5 هو 15 لكن البرنامج يطبع 10. أصلح السطر.'], `
public class Main {
    public static void main(String[] args) {
        int sum = 0;
        for (int i = 1; i < 5; i++) {
            sum += i;
        }
        System.out.println(sum);
    }
}
`, 4, '        for (int i = 1; i <= 5; i++) {', '15', ['With `<` the loop ends before the 5. The 5 is exactly what is missing between 10 and 15.', 'مع `<` تنتهي الحلقة قبل 5، والفرق بين 10 و15 هو هذه الخمسة بالضبط.']),
      write('java', ['Print the even numbers from 2 to 8, each on its own line.', 'اطبع الأعداد الزوجية من 2 إلى 8، كل عدد في سطر.'], `
public class Main {
    public static void main(String[] args) {

    }
}
`, `
public class Main {
    public static void main(String[] args) {
        for (int i = 2; i <= 8; i += 2) {
            System.out.println(i);
        }
    }
}
`, '2\n4\n6\n8', ['The third part of the head need not be `i++`. What about `i += 2`?', 'لا يلزم أن يكون الجزء الثالث `i++`. ما رأيك في `i += 2`؟'], ['Start at 2, go on in steps of two. A loop with `i++` and `if (i % 2 == 0)` would be right as well.', 'ابدأ من 2 وتقدم بخطوات من اثنين. والحلقة مع `i++` و`if (i % 2 == 0)` صحيحة أيضًا.']),
    ],
    src: ['ja-basics', 'ja-jls'],
  },

  'ja-while': {
    goal: ['You will repeat something until a goal is reached, leave a loop early, and choose the right kind of loop.', 'ستكرر شيئًا حتى يتحقق هدف، وتخرج من الحلقة مبكرًا، وتختار نوع الحلقة المناسب.'],
    blocks: [
      h('while', 'while'),
      p('Sometimes nobody knows beforehand how many rounds will be needed. How many years does it take until 100 euros at 10% interest have doubled? `while` repeats **as long as** the condition is true.', 'أحيانًا لا يعرف أحد مسبقًا كم دورة ستلزم. كم سنة تحتاج 100 يورو بفائدة 10% حتى تتضاعف؟ تكرر `while` **ما دام** الشرط صحيحًا.'),
      java(`
public class Main {
    public static void main(String[] args) {
        double savings = 100;
        int years = 0;
        while (savings < 200) {
            savings *= 1.1;
            years++;
        }
        System.out.printf("After %d years: %.2f%n", years, savings);
    }
}
`, 'After 8 years: 214.36', {
        notes: {
          5: ['Checked **before** every round. If it is false right away, the block never runs.', 'يُفحص **قبل** كل دورة، وإذا كان خاطئًا من البداية فلا يُنفَّذ الجزء أبدًا.'],
          6: ['Something in the block has to bring the end nearer.', 'يجب أن يقرّب شيء داخل الجزء من النهاية.'],
        },
      }),
      warn('If the condition never becomes false, you have an [[infinite-loop|infinite loop]]. Usually the line that changes something has been forgotten. In a terminal you stop such a program with Ctrl + C. The tracer on this site stops it by itself and tells you.', 'إذا لم يصبح الشرط خاطئًا أبدًا فلديك [[infinite-loop|حلقة لا نهائية]]، والسبب عادة نسيان السطر الذي يغيّر شيئًا. في الطرفية توقف البرنامج بـ Ctrl + C. أما متتبّع هذا الموقع فيوقفه من نفسه ويخبرك.'),
      trace('ja-while', 'java', `
public class Main {
    public static void main(String[] args) {
        int n = 13;
        int steps = 0;
        while (n > 1) {
            if (n % 2 == 0) {
                n = n / 2;
            } else {
                n = n - 1;
            }
            steps++;
        }
        System.out.println(steps + " steps");
    }
}
`, { notes: { 6: ['Even numbers are halved…', 'تُنصَّف الأعداد الزوجية…'], 9: ['…and odd ones reduced by one.', '…وتُنقص الفردية بواحد.'] } }),

      h('do-while', 'do-while'),
      p('A `do-while` loop checks only at the **end**, so it runs at least once. That is just right for questions: you have to ask before you can judge the answer. Python has no such loop.', 'تفحص حلقة `do-while` في **النهاية** فقط فتُنفَّذ مرة واحدة على الأقل. وهذا مناسب تمامًا للأسئلة: يجب أن تسأل قبل أن تحكم على الجواب. ولا توجد حلقة كهذه في بايثون.'),
      java(`
import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        Scanner in = new Scanner(System.in);
        String word;
        do {
            System.out.print("Password: ");
            word = in.nextLine();
        } while (!word.equals("sesame"));
        System.out.println("Come in!");
    }
}
`, 'Password: ‹1234›\nPassword: ‹sesame›\nCome in!', {
        stdin: ['1234', 'sesame'],
        notes: {
          6: ['Declared before the block, because line 10 is already outside it.', 'مُصرَّح عنه قبل الجزء لأن السطر 10 خارجه.'],
          10: ['Here a semicolon belongs at the end. Repeat as long as the word is **not** right.', 'هنا تلزم الفاصلة المنقوطة في النهاية. كرر ما دامت الكلمة **غير** صحيحة.'],
        },
      }),

      h('break', 'break'),
      p('`break` leaves the loop at once. Useful when you have found what you were looking for.', '`break` تخرج من الحلقة فورًا، وهي مفيدة عندما تجد ما تبحث عنه.'),
      java(`
public class Main {
    public static void main(String[] args) {
        for (int n = 50; n <= 100; n++) {
            if (n % 7 == 0 && n % 5 == 0) {
                System.out.println("Found: " + n);
                break;
            }
        }
    }
}
`, 'Found: 70', { notes: { 6: ['The numbers from 71 to 100 are no longer examined.', 'لا تُفحص الأعداد من 71 إلى 100.'] } }),

      h('continue', 'continue'),
      p('`continue` ends only the **current round** and goes on with the next.', '`continue` تنهي **الدورة الحالية** فقط وتنتقل إلى التالية.'),
      java(`
public class Main {
    public static void main(String[] args) {
        for (int floor = 11; floor <= 15; floor++) {
            if (floor == 13) {
                continue;
            }
            System.out.print(floor + " ");
        }
        System.out.println();
    }
}
`, '11 12 14 15', { notes: { 5: ['For 13 the rest of the block is skipped, but `floor++` still happens.', 'يُتجاوز باقي الجزء عند 13 لكن `floor++` تُنفَّذ مع ذلك.'] } }),
      ex(predict('java', `
public class Main {
    public static void main(String[] args) {
        int i = 0;
        while (true) {
            i++;
            if (i == 2) {
                continue;
            }
            if (i == 5) {
                break;
            }
            System.out.println(i);
        }
    }
}
`, '1\n3\n4', ['`while (true)` would run forever, but `break` ends it at 5, before the printing. At 2, `continue` jumps over the printing.', 'كانت `while (true)` ستدور إلى الأبد لكن `break` تنهيها عند 5 قبل الطباعة، وعند 2 تقفز `continue` فوق الطباعة.'])),
      table(
        [['Situation', 'الموقف'], ['Loop', 'الحلقة']],
        [['“Ten times” or “from 1 to n”', '«عشر مرات» أو «من 1 إلى n»'], 'for'],
        [['“For each element”', '«لكل عنصر»'], 'for (x : xs)'],
        [['“Until it fits”, perhaps not at all', '«حتى يتحقق»، وربما ولا مرة'], 'while'],
        [['“At least once, then until it fits”', '«مرة على الأقل ثم حتى يتحقق»'], 'do-while'],
      ),
      adv('`break` leaves only the innermost loop. To leave two nested loops at once, Java allows a label: write `search:` before the outer loop and then `break search;`. Often a method with `return` is the clearer solution.', 'تخرج `break` من الحلقة الأعمق فقط. وللخروج من حلقتين متداخلتين معًا تسمح جافا بعلامة: اكتب `search:` قبل الحلقة الخارجية ثم `break search;`. وكثيرًا ما تكون دالة فيها `return` أوضح.'),
    ],
    check: [
      mcq(['A menu should be shown at least once and then again until the user chooses “quit”. Which loop fits best?', 'يجب أن تُعرض قائمة خيارات مرة واحدة على الأقل ثم تتكرر حتى يختار المستخدم “quit”. أي حلقة هي الأنسب؟'], [
        no('for', ['The number of rounds is unknown.', 'عدد الدورات غير معروف.']),
        no('while', ['Possible, but you would have to prepare the first round separately.', 'ممكن، لكن عليك تجهيز الدورة الأولى على حدة.']),
        yes('do-while', ['Carry out first, then ask whether to go on.', 'نفّذ أولًا ثم اسأل هل نتابع.']),
      ]),
      predict('java', `
public class Main {
    public static void main(String[] args) {
        int n = 5;
        while (n > 10) {
            n++;
        }
        do {
            n++;
        } while (n > 10);
        System.out.println(n);
    }
}
`, '6', ['The `while` block never runs, because 5 > 10 is false. The `do` block runs once before its condition is checked.', 'لا يُنفَّذ جزء `while` أبدًا لأن 5 > 10 خاطئة، أما جزء `do` فيُنفَّذ مرة قبل فحص شرطه.']),
      fill('java', ['Print the numbers from 1 on, but stop before 4.', 'اطبع الأعداد بدءًا من 1 لكن توقف قبل 4.'], `
public class Main {
    public static void main(String[] args) {
        int i = 1;
        while (true) {
            if (i == 4) {
                ⟦0⟧;
            }
            System.out.println(i);
            ⟦1⟧;
        }
    }
}
`, [
        ['break', ['Leaves the loop completely.', 'تخرج من الحلقة نهائيًا.']],
        [['i++', '++i', 'i += 1', 'i = i + 1'], ['Without this line `i` would stay 1 forever.', 'من دون هذا السطر تبقى `i` واحدًا إلى الأبد.']],
      ], '1\n2\n3'),
    ],
    src: ['ja-basics', 'ja-jls'],
  },
} satisfies LessonFile;
