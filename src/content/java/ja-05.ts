import { type LessonFile, adv, bug, ex, h, java, like, mcq, no, p, predict, trace, vis, warn, write, yes } from '../dsl.ts';

export default {
  'ja-if': {
    goal: ['Your programs will decide what to do, choose between several ways, and stay easy to read while doing it.', 'ستقرر برامجك ماذا تفعل وتختار بين عدة طرق، وتبقى سهلة القراءة.'],
    blocks: [
      h('if', 'if'),
      p('With `if` a block is only carried out when a [[condition|condition]] is `true`. The condition stands in round brackets, the block in curly ones.', 'مع `if` لا يُنفَّذ الجزء إلا إذا كان [[condition|الشرط]] `true`. يوضع الشرط بين قوسين دائريين والجزء بين قوسين معقوفين.'),
      java(`
public class Main {
    public static void main(String[] args) {
        int battery = 15;
        if (battery < 20) {
            System.out.println("Please charge.");
        }
        System.out.println("Done.");
    }
}
`, 'Please charge.\nDone.', {
        notes: {
          4: ['No semicolon here! `if (battery < 20);` would be an empty decision, and the block would always run.', 'لا فاصلة منقوطة هنا! `if (battery < 20);` قرار فارغ وسيُنفَّذ الجزء دائمًا.'],
          7: ['Belongs to no condition and always runs.', 'لا يتبع أي شرط ويُنفَّذ دائمًا.'],
        },
      }),
      warn('In Python the indentation shows what belongs to the `if`. In Java it is only the curly brackets that count. Without them, **one single** instruction belongs to the `if`, no matter how the following lines are indented. So always write the brackets.', 'في بايثون تبيّن الإزاحة ما يتبع `if`. أما في جافا فالأقواس المعقوفة وحدها هي المهمة. ومن دونها تتبع `if` تعليمة **واحدة فقط** مهما كانت إزاحة الأسطر التالية. لذلك اكتب الأقواس دائمًا.'),
      ex(predict('java', `
public class Main {
    public static void main(String[] args) {
        int coins = 0;
        if (coins > 0)
            System.out.println("You can buy something.");
            System.out.println("Your drink, please!");
    }
}
`, 'Your drink, please!', ['Without brackets only line 5 depends on the condition. Line 6 looks as if it belonged to it, but it always runs. This mistake has caused real security holes.', 'من دون أقواس يعتمد السطر 5 فقط على الشرط. يبدو السطر 6 كأنه يتبعه لكنه يُنفَّذ دائمًا. وقد سبّب هذا الخطأ ثغرات أمنية حقيقية.'])),

      h('else', 'else'),
      p('`else` is the other way: it is taken when the condition is `false`. Exactly one of the two blocks runs, never both and never neither.', '`else` هو الطريق الآخر ويُسلك عندما يكون الشرط `false`. يُنفَّذ أحد الجزأين بالضبط، لا كلاهما ولا يُترك كلاهما.'),
      vis('condition-java'),
      h('else if', 'else if'),
      p('For more than two ways, chain them. Java checks from top to bottom and takes the **first** condition that is true. The rest is skipped. Python writes `elif` for this.', 'ولأكثر من طريقين اربطها في سلسلة. تفحص جافا من الأعلى إلى الأسفل وتأخذ **أول** شرط صحيح ثم تتجاوز الباقي. وتكتب بايثون لذلك `elif`.'),
      trace('ja-if', 'java', `
public class Main {
    public static void main(String[] args) {
        int points = 78;
        String grade;
        if (points >= 90) {
            grade = "A";
        } else if (points >= 75) {
            grade = "B";
        } else if (points >= 60) {
            grade = "C";
        } else {
            grade = "D";
        }
        System.out.println("Grade: " + grade);
    }
}
`, {
        notes: {
          4: ['Declared outside, so that it is still known after the brackets.', 'مُصرَّح عنه في الخارج لكي يبقى معروفًا بعد الأقواس.'],
          7: ['The first true condition wins. 78 is also ≥ 60, but Java no longer gets there.', 'يفوز أول شرط صحيح. 78 أكبر من 60 أيضًا لكن جافا لا تصل إلى هناك.'],
          11: ['Catches everything that is left. Thanks to it, `grade` has a value in every case.', 'يلتقط كل ما تبقى، وبفضله يكون لـ `grade` قيمة في كل الأحوال.'],
        },
      }),
      ex(bug('java', ['38 degrees should be reported as “hot”, but the program says “warm”. Repair the line that is responsible.', 'يجب أن تُعرض 38 درجة على أنها “hot” لكن البرنامج يقول “warm”. أصلح السطر المسؤول.'], `
public class Main {
    public static void main(String[] args) {
        int degrees = 38;
        if (degrees > 20 || degrees > 30) {
            System.out.println("warm");
        } else if (degrees > 30) {
            System.out.println("hot");
        } else {
            System.out.println("cool");
        }
    }
}
`, 4, '        if (degrees > 20 && degrees <= 30) {', 'hot', ['38 satisfied the first condition, so the second was never checked. “Warm” has to mean: above 20 **and** at most 30. Another way is to ask for the hottest case first.', 'حققت 38 الشرط الأول فلم يُفحص الثاني أبدًا. يجب أن تعني “warm”: فوق 20 **و**30 على الأكثر. وهناك طريقة أخرى: السؤال عن الحالة الأشد حرارة أولًا.'])),

      h('Nested conditions', 'الشروط المتداخلة'),
      p('A decision may stand inside another one. That is useful if the second question only makes sense after the first.', 'يمكن أن يأتي قرار داخل قرار، وهذا مفيد إذا كان السؤال الثاني لا معنى له إلا بعد الأول.'),
      java(`
public class Main {
    public static void main(String[] args) {
        boolean hasTicket = true;
        int age = 14;
        if (hasTicket) {
            if (age >= 16) {
                System.out.println("Welcome!");
            } else {
                System.out.println("Only with an adult.");
            }
        } else {
            System.out.println("Please buy a ticket.");
        }
    }
}
`, 'Only with an adult.'),
      p('More than two levels are hard to follow. If both questions only lead to **one** result, join them with `&&` instead: `if (hasTicket && age >= 16)`.', 'أكثر من مستويين يصعب تتبعه. وإذا كان السؤالان يقودان إلى نتيجة **واحدة** فقط فاربطهما بـ `&&`: ‏`if (hasTicket && age >= 16)`.'),
      adv('For a choice between two **values** there is a short form, the conditional operator: `String word = count == 1 ? "apple" : "apples";`. In Python: `word = "apple" if count == 1 else "apples"`.', 'للاختيار بين **قيمتين** توجد صيغة قصيرة هي المعامل الشرطي: `String word = count == 1 ? "apple" : "apples";`. وفي بايثون: `word = "apple" if count == 1 else "apples"`.'),
    ],
    check: [
      mcq(['The compiler says `incompatible types: int cannot be converted to boolean` for `if (x = 5)`. What was meant?', 'يقول المترجم `incompatible types: int cannot be converted to boolean` عند `if (x = 5)`. ما المقصود؟'], [
        yes('if (x == 5)', ['One sign stores, two compare. Here Java’s strict types find the slip at once.', 'رمز واحد يخزّن ورمزان يقارنان. وهنا تكتشف أنواع جافا الصارمة الزلة فورًا.']),
        no('if (x.equals(5))', ['An `int` is primitive and has no methods.', '`int` نوع أولي وليس له دوال.']),
        no('if x = 5:', ['That is not Java, and in Python it would be wrong as well.', 'هذه ليست جافا، وهي خاطئة في بايثون أيضًا.']),
      ]),
      predict('java', `
public class Main {
    public static void main(String[] args) {
        int n = 10;
        if (n > 5) {
            System.out.println("A");
        }
        if (n > 8) {
            System.out.println("B");
        } else {
            System.out.println("C");
        }
    }
}
`, 'A\nB', ['These are two independent decisions, not a chain. The `else` belongs only to the second.', 'هذان قراران مستقلان وليسا سلسلة، و`else` تتبع الثاني فقط.']),
      write('java', ['Print `even` if `n` is even, otherwise `odd`. Here `n` is 7.', 'اطبع `even` إذا كان `n` زوجيًا وإلا `odd`. هنا `n` يساوي 7.'], `
public class Main {
    public static void main(String[] args) {
        int n = 7;

    }
}
`, `
public class Main {
    public static void main(String[] args) {
        int n = 7;
        if (n % 2 == 0) {
            System.out.println("even");
        } else {
            System.out.println("odd");
        }
    }
}
`, 'odd', ['An even number leaves no remainder when divided by 2.', 'العدد الزوجي لا يترك باقيًا عند القسمة على 2.'], ['`n % 2 == 0` asks for the remainder. For 7 it is 1, so the `else` branch is taken.', '`n % 2 == 0` تسأل عن الباقي. وهو 1 للعدد 7 فيُسلك طريق `else`.']),
    ],
    src: ['ja-basics', 'ja-jls'],
  },

  'ja-switch': {
    goal: ['You will compare one value with many cases in a tidy way, and recognise both the old and the new spelling.', 'ستقارن قيمة واحدة بحالات كثيرة بطريقة مرتبة، وتتعرف على الصيغتين القديمة والجديدة.'],
    blocks: [
      h('switch', 'switch'),
      p('If you compare one and the same variable with many fixed values, a long `else if` chain becomes tiring. `switch` is made for this: it looks at the value once and jumps to the matching case.', 'إذا كنت تقارن المتغيّر نفسه بقيم ثابتة كثيرة فستصبح سلسلة `else if` الطويلة مرهقة. صُنع `switch` لهذا: ينظر إلى القيمة مرة واحدة ويقفز إلى الحالة المناسبة.'),
      like('A long corridor with many locked doors on which you try your key one after the other: that is `else if`. A reception desk that sends you straight to room 6: that is `switch`.', 'ممر طويل فيه أبواب كثيرة تجرّب مفتاحك فيها بابًا بابًا: هذا هو `else if`. ومكتب استقبال يرسلك مباشرة إلى الغرفة 6: هذا هو `switch`.'),
      java(`
public class Main {
    public static void main(String[] args) {
        int day = 6;
        switch (day) {
            case 1 -> System.out.println("Monday");
            case 5 -> System.out.println("Almost weekend");
            case 6, 7 -> System.out.println("Weekend!");
            default -> System.out.println("An ordinary day");
        }
    }
}
`, 'Weekend!', {
        notes: {
          4: ['The value that is examined.', 'القيمة التي تُفحص.'],
          7: ['Several values for one case, separated by commas.', 'عدة قيم لحالة واحدة تفصل بينها فواصل.'],
          8: ['If nothing fits. Like `else`.', 'إذا لم يناسب شيء، مثل `else`.'],
        },
      }),
      p('This spelling with the arrow has existed since Java 14 (2020). `switch` works with whole numbers, `char`, `String` and enums, but not with ranges such as “over 90”. For those, `if` remains the right choice.', 'توجد هذه الصيغة ذات السهم منذ Java 14 (عام 2020). يعمل `switch` مع الأعداد الصحيحة و`char` و`String` والتعدادات، لكن ليس مع مجالات مثل «أكثر من 90»، فهذه يبقى لها `if`.'),
      p('**A switch can also give back a value.** Then it stands on the right of an `=`, and needs a semicolon at the end:', '**ويستطيع switch أن يعيد قيمة أيضًا.** عندها يوضع يمين `=` ويحتاج إلى فاصلة منقوطة في النهاية:'),
      java(`
public class Main {
    public static void main(String[] args) {
        String month = "April";
        int days = switch (month) {
            case "February" -> 28;
            case "April", "June", "September", "November" -> 30;
            default -> 31;
        };
        System.out.println(month + " has " + days + " days");
    }
}
`, 'April has 30 days', { notes: { 7: ['Required here: there must be a value for every possible month.', 'إلزامي هنا: يجب أن توجد قيمة لكل شهر ممكن.'], 8: ['The semicolon ends the assignment that began in line 4.', 'الفاصلة المنقوطة تنهي الإسناد الذي بدأ في السطر 4.'] } }),
      p('**The old spelling** uses a colon and `break`. You will meet it in a lot of existing code:', '**الصيغة القديمة** تستخدم النقطتين و`break`، وستقابلها في كثير من الشيفرة الموجودة:'),
      java(`
public class Main {
    public static void main(String[] args) {
        char size = 'M';
        switch (size) {
            case 'S':
                System.out.println("small");
                break;
            case 'M':
                System.out.println("medium");
                break;
            default:
                System.out.println("unknown");
        }
    }
}
`, 'medium', { notes: { 10: ['Leaves the `switch`. Without it, Java would simply run on into the next case.', 'يخرج من `switch`. ومن دونه تتابع جافا إلى الحالة التالية ببساطة.'] } }),
      warn('A forgotten `break` is not reported. The program “falls through” into the next case. With the arrow this cannot happen. This is the main reason to prefer the new spelling.', 'لا يُبلَّغ عن `break` المنسية، بل «يسقط» البرنامج إلى الحالة التالية (fall-through). لا يمكن أن يحدث هذا مع السهم، وهو السبب الأهم لتفضيل الصيغة الجديدة.'),
      ex(bug('java', ['The program prints `go` and then `stop`, but only `go` is right. Repair the line.', 'يطبع البرنامج `go` ثم `stop` والصحيح `go` فقط. أصلح السطر.'], `
public class Main {
    public static void main(String[] args) {
        String light = "green";
        switch (light) {
            case "green": System.out.println("go");
            case "red": System.out.println("stop"); break;
            default: System.out.println("careful");
        }
    }
}
`, 5, '            case "green": System.out.println("go"); break;', 'go', ['Without `break` the program falls through into the case `"red"`, although the value does not fit.', 'من دون `break` يسقط البرنامج إلى الحالة `"red"` مع أن القيمة لا تناسبها.'])),
      adv('If a case of a switch **expression** needs several steps, put them in curly brackets and give the value back with `yield`: `case 2 -> { boolean leap = year % 4 == 0; yield leap ? 29 : 28; }`.', 'إذا احتاجت حالة في **تعبير** switch إلى عدة خطوات فضعها بين قوسين معقوفين وأعد القيمة بـ `yield`: ‏`case 2 -> { boolean leap = year % 4 == 0; yield leap ? 29 : 28; }`.'),
      p('Python has had something similar since version 3.10: `match` with `case`. It can do more, for example take apart lists.', 'وفي بايثون شيء مشابه منذ الإصدار 3.10: `match` مع `case`، وهو يستطيع أكثر، مثل تفكيك القوائم.'),
    ],
    check: [
      predict('java', `
public class Main {
    public static void main(String[] args) {
        int stars = 4;
        String text = switch (stars) {
            case 5 -> "great";
            case 3, 4 -> "good";
            default -> "hm";
        };
        System.out.println(text);
    }
}
`, 'good', ['4 is one of the values of the second case. The arrow cannot fall through.', '4 إحدى قيم الحالة الثانية، والسهم لا يسقط إلى التالية.']),
      mcq(['For which task is `switch` **not** suitable?', 'لأي مهمة **لا** يناسب `switch`؟'], [
        no(['Commands such as "start", "stop", "help"', 'أوامر مثل "start" و"stop" و"help"'], ['Fixed texts are ideal.', 'النصوص الثابتة مثالية.']),
        no(['The seven days of the week', 'أيام الأسبوع السبعة'], ['Fixed values: fits well.', 'قيم ثابتة: مناسب جدًا.']),
        yes(['Grades from points: 90 and more, 75 and more, …', 'التقديرات من النقاط: 90 فأكثر، 75 فأكثر، …'], ['These are ranges. `else if` is clearer.', 'هذه مجالات، و`else if` أوضح لها.']),
      ]),
      mcq(['What is `default` for?', 'لماذا `default`؟'], [
        yes(['For all values without a case of their own', 'لكل القيم التي ليس لها حالة خاصة'], ['Like the `else` at the end of a chain.', 'مثل `else` في نهاية السلسلة.']),
        no(['It is always carried out at the end', 'يُنفَّذ دائمًا في النهاية'], ['Only if no other case fits (or if a `break` is missing).', 'فقط إذا لم تناسب حالة أخرى (أو إذا نُسيت `break`).']),
        no(['It sets the variable to 0', 'يجعل المتغيّر صفرًا'], ['It does not change the variable.', 'لا يغيّر المتغيّر.']),
      ]),
    ],
    src: ['ja-basics', 'ja-jls'],
  },
} satisfies LessonFile;
