import { type LessonFile, adv, bug, ex, fill, h, java, mcq, no, ol, p, predict, table, tip, trace, warn, yes } from '../dsl.ts';

export default {
  'ja-arithmetic': {
    goal: ['You will calculate in Java, know what happens to the decimals of whole numbers, and shorten assignments without falling into the `++` trap.', 'ستُجري الحسابات في جافا، وتعرف ماذا يحدث للكسور مع الأعداد الصحيحة، وتختصر الإسناد دون الوقوع في فخ `++`.'],
    blocks: [
      h('Arithmetic', 'العمليات الحسابية'),
      p('Java calculates with five signs. Four of them you know from school. The most important surprise is in the fourth line.', 'تحسب جافا بخمسة رموز، تعرف أربعة منها من المدرسة. والمفاجأة الأهم في السطر الرابع.'),
      table(
        [['Sign', 'الرمز'], ['Meaning', 'المعنى'], ['Example', 'مثال'], ['Result', 'الناتج']],
        ['+', ['add', 'جمع'], '7 + 2', '9'],
        ['-', ['subtract', 'طرح'], '7 - 2', '5'],
        ['*', ['multiply', 'ضرب'], '7 * 2', '14'],
        ['/', ['divide', 'قسمة'], '7 / 2', '3'],
        ['%', ['remainder of the division', 'باقي القسمة'], '7 % 2', '1'],
      ),
      p('Two whole numbers divided give a whole number, and the decimals are cut off. If you want 3.5, at least one of the two has to be a `double`. There is no sign for powers; `Math.pow` takes care of that and always returns a `double`.', 'قسمة عددين صحيحين تعطي عددًا صحيحًا وتُقطع الكسور. إذا أردت 3.5 فيجب أن يكون أحدهما على الأقل `double`. ولا يوجد رمز للقوة، بل تتولاها `Math.pow` وتعيد دائمًا `double`.'),
      java(`
public class Main {
    public static void main(String[] args) {
        int candies = 17;
        int children = 5;
        System.out.println(candies / children);
        System.out.println(candies % children);
        System.out.println((double) candies / children);
        System.out.println(Math.pow(2, 10));
    }
}
`, '3\n2\n3.4\n1024.0', {
        notes: {
          5: ['Every child gets 3 whole candies…', 'كل طفل يأخذ 3 حبات كاملة…'],
          6: ['…and 2 are left over.', '…ويتبقى 2.'],
          7: ['The cast turns 17 into 17.0 first.', 'يحوّل cast العدد 17 إلى 17.0 أولًا.'],
          8: ['2 to the power of 10.', '2 للقوة 10.'],
        },
      }),
      p('The remainder is more useful than it looks. `n % 2` tells even from odd, `n % 10` gives the last digit, and together with `/` it splits a quantity into units:', 'باقي القسمة أنفع مما يبدو. `n % 2` يميّز الزوجي من الفردي، و`n % 10` يعطي آخر خانة، ومع `/` يقسم الكمية إلى وحدات:'),
      ex(fill('java', ['A film lasts 135 minutes. Show that as hours and minutes.', 'مدة الفيلم 135 دقيقة. اعرضها بالساعات والدقائق.'], `
public class Main {
    public static void main(String[] args) {
        int minutes = 135;
        int hours = minutes ⟦0⟧ 60;
        int rest = minutes ⟦1⟧ 60;
        System.out.println(hours + " h " + rest + " min");
    }
}
`, [
        ['/', ['135 / 60 is 2, because the decimals are cut off. Here this is exactly what we want.', '135 / 60 تساوي 2 لأن الكسور تُقطع، وهذا ما نريده هنا بالضبط.']],
        ['%', ['What is left after two full hours: 15.', 'ما يتبقى بعد ساعتين كاملتين: 15.']],
      ], '2 h 15 min')),
      p('Nobody can divide by zero. With whole numbers the program stops. With `double` the result is the special value `Infinity`:', 'لا أحد يستطيع القسمة على صفر. مع الأعداد الصحيحة يتوقف البرنامج، ومع `double` يكون الناتج القيمة الخاصة `Infinity`:'),
      java(`
public class Main {
    public static void main(String[] args) {
        System.out.println(5.0 / 0);
        System.out.println(5 / 0);
    }
}
`, 'Infinity', { err: 'java.lang.ArithmeticException: / by zero' }),
      adv('With negative numbers Java cuts towards zero: `-7 / 2` is `-3` and `-7 % 2` is `-1`. Python rounds down instead: `-7 // 2` is `-4` and `-7 % 2` is `1`. If you need the Python behaviour, use `Math.floorDiv` and `Math.floorMod`.', 'مع الأعداد السالبة تقطع جافا باتجاه الصفر: `-7 / 2` تساوي `-3` و`-7 % 2` تساوي `-1`. أما بايثون فتقرّب إلى الأسفل: `-7 // 2` تساوي `-4` و`-7 % 2` تساوي `1`. إذا احتجت سلوك بايثون فاستخدم `Math.floorDiv` و`Math.floorMod`.'),

      h('Assignment', 'الإسناد'),
      p('The sign `=` does not mean “is equal to”. It means: calculate the right side, then store the result on the left. That is why `balance = balance + 50` makes sense: take the old value, add 50, put it back.', 'الرمز `=` لا يعني «يساوي»، بل: احسب الطرف الأيمن ثم خزّن الناتج في الأيسر. لذلك فإن `balance = balance + 50` منطقية: خذ القيمة القديمة وأضف 50 ثم أعدها.'),
      trace('ja-assign', 'java', `
public class Main {
    public static void main(String[] args) {
        int balance = 100;
        balance = balance + 50;
        balance -= 30;
        balance *= 2;
        System.out.println(balance);
    }
}
`, {
        notes: {
          4: ['The long form: 100 + 50.', 'الصيغة الطويلة: 100 + 50.'],
          5: ['The short form of `balance = balance - 30`.', 'اختصار `balance = balance - 30`.'],
          6: ['Doubled.', 'مضاعف.'],
        },
      }),
      p('The short forms `+=`, `-=`, `*=`, `/=` and `%=` exist in Python too, with the same meaning.', 'الصيغ المختصرة `+=` و`-=` و`*=` و`/=` و`%=` موجودة في بايثون أيضًا بالمعنى نفسه.'),
      adv('The short forms contain a hidden cast. After `int x = 5;` the line `x = x + 1.7;` is refused, but `x += 1.7;` is accepted and gives 6, without a warning.', 'في الصيغ المختصرة cast مخفي. بعد `int x = 5;` يُرفض السطر `x = x + 1.7;` لكن `x += 1.7;` يُقبل ويعطي 6 دون تحذير.'),

      h('Increment and decrement', 'الزيادة والنقصان'),
      p('Counting up by one is so frequent that Java has a sign of its own for it: `i++`. Counting down is `i--`. Python does not have these.', 'الزيادة بواحد متكررة جدًا حتى إن لجافا رمزًا خاصًا بها: `i++`، والنقصان `i--`. ولا يوجد هذان في بايثون.'),
      java(`
public class Main {
    public static void main(String[] args) {
        int visitors = 5;
        visitors++;
        System.out.println(visitors);
        visitors--;
        visitors--;
        System.out.println(visitors);
    }
}
`, '6\n4'),
      p('The sign may also stand in front: `++i`. As long as the instruction stands alone, both do the same. Inside a larger expression there is a difference: `i++` first hands over the **old** value and then counts, `++i` counts first.', 'ويمكن أن يأتي الرمز قبل الاسم: `++i`. ما دامت التعليمة وحدها فكلاهما يفعل الشيء نفسه. أما داخل تعبير أكبر فهناك فرق: `i++` تسلّم القيمة **القديمة** أولًا ثم تزيد، و`++i` تزيد أولًا.'),
      ex(predict('java', `
public class Main {
    public static void main(String[] args) {
        int i = 5;
        int a = i++;
        int b = ++i;
        System.out.println(a + " " + b + " " + i);
    }
}
`, '5 7 7', ['`a` gets the old value 5, then `i` becomes 6. After that `i` first becomes 7, and `b` gets this 7.', 'تأخذ `a` القيمة القديمة 5 ثم تصبح `i` تساوي 6. بعد ذلك تصبح `i` أولًا 7 وتأخذ `b` هذه السبعة.'])),
      tip('Always write `i++` on a line of its own or in the head of a loop. Then nobody has to think about the difference.', 'اكتب `i++` دائمًا في سطر مستقل أو في رأس الحلقة، فلا يحتاج أحد إلى التفكير في هذا الفرق.'),
    ],
    check: [
      predict('java', `
public class Main {
    public static void main(String[] args) {
        int n = 2026;
        System.out.println(n / 100);
        System.out.println(n % 100);
    }
}
`, '20\n26', ['Dividing by 100 cuts off the last two digits, and the remainder is exactly these two digits.', 'القسمة على 100 تقطع آخر خانتين، والباقي هو هاتان الخانتان بالضبط.']),
      mcq(['Which expression gives 2.5?', 'أي تعبير يعطي 2.5؟'], [
        no('5 / 2', ['Two whole numbers: 2.', 'عددان صحيحان: 2.']),
        yes('5 / 2.0', ['One `double` is enough to calculate with decimals.', 'يكفي `double` واحد ليُحسب الناتج بالكسور.']),
        no('(double) (5 / 2)', ['The brackets are calculated first and give 2. The cast then only makes 2.0 out of it.', 'تُحسب الأقواس أولًا فتعطي 2، ثم يجعلها cast 2.0 فقط.']),
      ]),
      mcq(['`points` is 10. What is it after `points += 5; points--;`?', 'قيمة `points` هي 10. كم تصبح بعد `points += 5; points--;`؟'], [
        yes('14', ['10 + 5 is 15, minus one is 14.', '10 + 5 يساوي 15، ناقص واحد 14.']),
        no('5', ['`+=` adds, it does not replace.', '`+=` تضيف ولا تستبدل.']),
        no('15', ['The `--` still takes one away.', 'تطرح `--` واحدًا بعد ذلك.']),
      ]),
    ],
    src: ['ja-basics', 'ja-jls-ops', 'ja-numbers'],
  },

  'ja-logic': {
    goal: ['You will turn questions about values into `true` or `false`, combine them, and know in which order Java works.', 'ستحوّل الأسئلة عن القيم إلى `true` أو `false` وتجمع بينها، وتعرف بأي ترتيب تعمل جافا.'],
    blocks: [
      h('Comparison', 'المقارنة'),
      p('A comparison is a question. The answer is always a `boolean`, and you can store it or use it in a condition.', 'المقارنة سؤال، وجوابها دائمًا `boolean` يمكنك تخزينه أو استخدامه في شرط.'),
      table(
        [['Sign', 'الرمز'], ['Question', 'السؤال'], ['Example', 'مثال'], ['Answer', 'الجواب']],
        ['==', ['equal?', 'هل يساوي؟'], '3 == 3.0', 'true'],
        ['!=', ['not equal?', 'هل لا يساوي؟'], '3 != 4', 'true'],
        ['<', ['smaller?', 'هل أصغر؟'], '5 < 5', 'false'],
        ['<=', ['smaller or equal?', 'هل أصغر أو يساوي؟'], '5 <= 5', 'true'],
        ['>', ['larger?', 'هل أكبر؟'], '7 > 9', 'false'],
        ['>=', ['larger or equal?', 'هل أكبر أو يساوي؟'], '7 >= 9', 'false'],
      ),
      java(`
public class Main {
    public static void main(String[] args) {
        int age = 17;
        boolean adult = age >= 18;
        System.out.println(adult);
        System.out.println(age != 18);
    }
}
`, 'false\ntrue', { notes: { 4: ['First the comparison, then the result is stored.', 'تُجرى المقارنة أولًا ثم يُخزَّن الناتج.'] } }),
      warn('One sign stores (`=`), two signs compare (`==`). And texts are compared with `equals`, never with `==`. You know the reason from the lesson on references.', 'رمز واحد يخزّن (`=`)، ورمزان يقارنان (`==`). أما النصوص فتقارَن بـ `equals` وليس بـ `==` أبدًا، والسبب في درس المراجع.'),
      p('In mathematics you write 0 < x < 10. Python allows that, Java does not: `0 < x` is already `true` or `false`, and this cannot be compared with 10.', 'في الرياضيات تكتب 0 < x < 10. تسمح بايثون بذلك وجافا لا تسمح: `0 < x` أصبحت `true` أو `false` بالفعل ولا يمكن مقارنتها بـ 10.'),
      java(`
public class Main {
    public static void main(String[] args) {
        int x = 5;
        System.out.println(0 < x < 10);
    }
}
`, '', { err: "bad operand types for binary operator '<'" }),

      h('Logical', 'المعاملات المنطقية'),
      p('The solution is to join two questions. Python uses words for this, Java uses signs:', 'والحل ربط سؤالين. تستخدم بايثون لذلك كلمات وتستخدم جافا رموزًا:'),
      table(
        [['Java', 'جافا'], ['Python', 'بايثون'], ['true if…', 'صحيح إذا…']],
        ['&&', 'and', ['both sides are true', 'كان الطرفان صحيحين']],
        ['||', 'or', ['at least one side is true', 'كان أحد الطرفين على الأقل صحيحًا']],
        ['!', 'not', ['the thing after it is false', 'كان ما بعده خاطئًا']],
      ),
      java(`
public class Main {
    public static void main(String[] args) {
        int x = 5;
        boolean member = false;
        System.out.println(x > 0 && x < 10);
        System.out.println(x > 100 || member);
        System.out.println(!member);
    }
}
`, 'true\nfalse\ntrue', { notes: { 5: ['This is how “between 0 and 10” is written in Java.', 'هكذا تُكتب «بين 0 و10» في جافا.'] } }),
      p('Java stops as soon as the answer is certain. If the left side of `&&` is `false`, the right side is no longer looked at. This is called **short-circuit evaluation**, and it protects you from errors:', 'تتوقف جافا حالما يتأكد الجواب. إذا كان الطرف الأيسر من `&&` هو `false` فلن يُنظر إلى الأيمن. يسمى هذا **التقييم المختصر (short-circuit)** وهو يحميك من الأخطاء:'),
      java(`
public class Main {
    public static void main(String[] args) {
        String name = null;
        boolean longName = name != null && name.length() > 8;
        System.out.println(longName);
    }
}
`, 'false', { notes: { 4: ['The left side is `false`, so `name.length()` is never called. The other way round there would be a `NullPointerException`.', 'الطرف الأيسر `false` فلا تُستدعى `name.length()` أبدًا. ولو عكسنا الترتيب لحدث `NullPointerException`.'] } }),
      ex(fill('java', ['A lift may start if the door is closed **and** the load is at most 600.', 'يمكن للمصعد أن يتحرك إذا كان الباب مغلقًا **و**كان الحمل 600 على الأكثر.'], `
public class Main {
    public static void main(String[] args) {
        boolean doorOpen = false;
        int load = 600;
        boolean start = ⟦0⟧doorOpen ⟦1⟧ load ⟦2⟧ 600;
        System.out.println(start);
    }
}
`, [
        ['!', ['“Closed” is the opposite of “open”.', '«مغلق» عكس «مفتوح».']],
        ['&&', ['Both conditions have to be met.', 'يجب أن يتحقق الشرطان معًا.']],
        ['<=', ['“At most 600” includes 600 itself.', '«600 على الأكثر» تشمل 600 نفسها.']],
      ], 'true')),

      h('Operator precedence', 'أولوية المعاملات'),
      p('As in mathematics, some signs are stronger than others. From top to bottom:', 'كما في الرياضيات، بعض الرموز أقوى من غيرها. من الأعلى إلى الأسفل:'),
      table(
        [['Rank', 'المرتبة'], ['Signs', 'الرموز'], ['Kind', 'النوع']],
        ['1', '( )', ['brackets', 'الأقواس']],
        ['2', '!  ++  --', ['single value', 'قيمة واحدة']],
        ['3', '*  /  %', ['multiply and divide', 'الضرب والقسمة']],
        ['4', '+  -', ['add and subtract', 'الجمع والطرح']],
        ['5', '<  <=  >  >=', ['larger or smaller', 'أكبر أو أصغر']],
        ['6', '==  !=', ['equal or not', 'يساوي أو لا']],
        ['7', '&&', ['and', 'و']],
        ['8', '||', ['or', 'أو']],
        ['9', '=  +=  -=', ['store; always last', 'التخزين، وهو الأخير دائمًا']],
      ),
      p('Step by step, with `age = 70` and `member = false`:', 'خطوة خطوة، حيث `age = 70` و`member = false`:'),
      ol(
        ['`age < 6 || age > 65 && member`', '`age < 6 || age > 65 && member`'],
        ['`false || true && false` (comparisons first)', '`false || true && false` (المقارنات أولًا)'],
        ['`false || false` (`&&` before `||`)', '`false || false` (‏`&&` قبل `||`)'],
        ['`false`', '`false`'],
      ),
      tip('You need not learn the table by heart. When in doubt, use brackets. `age < 6 || (age > 65 && member)` means the same and everybody understands it at once.', 'لا تحتاج إلى حفظ الجدول. عند الشك استخدم الأقواس. `age < 6 || (age > 65 && member)` تعني الشيء نفسه ويفهمها الجميع فورًا.'),
      ex(bug('java', ['Entry is free for children under 6 and for people over 65, but only on Mondays. Today is not a Monday, and yet the program says `true`. Repair the line.', 'الدخول مجاني للأطفال دون 6 سنوات ولمن تجاوز 65، لكن يوم الاثنين فقط. اليوم ليس الاثنين ومع ذلك يقول البرنامج `true`. أصلح السطر.'], `
public class Main {
    public static void main(String[] args) {
        int age = 4;
        boolean monday = false;
        boolean free = age < 6 || age > 65 && monday;
        System.out.println(free);
    }
}
`, 5, '        boolean free = (age < 6 || age > 65) && monday;', 'false', ['`&&` is stronger than `||`, so Monday only counted for the older people. The brackets join the two age groups first.', '`&&` أقوى من `||`، لذلك طُبّق شرط الاثنين على كبار السن فقط. تجمع الأقواس الفئتين العمريتين أولًا.'])),
    ],
    check: [
      predict('java', `
public class Main {
    public static void main(String[] args) {
        System.out.println(2 + 3 * 4 == 14 && !false);
    }
}
`, 'true', ['3 * 4 is 12, plus 2 is 14. `14 == 14` is true, `!false` is true, and both together are true.', '3 * 4 يساوي 12، زائد 2 يساوي 14. `14 == 14` صحيحة و`!false` صحيحة، وكلاهما معًا صحيح.']),
      mcq(['Which condition is true for exactly the numbers 1 to 5?', 'أي شرط صحيح للأعداد من 1 إلى 5 بالضبط؟'], [
        no('n >= 1 || n <= 5', ['Every number satisfies at least one of the two. 100 is ≥ 1.', 'كل عدد يحقق أحدهما على الأقل، فالعدد 100 أكبر من 1.']),
        yes('n >= 1 && n <= 5', ['Both limits must hold, and both ends are included.', 'يجب أن يتحقق الحدان معًا، والطرفان مشمولان.']),
        no('1 <= n <= 5', ['Correct in mathematics and in Python, but refused by Java.', 'صحيح في الرياضيات وبايثون لكن جافا ترفضه.']),
      ]),
      mcq(['Why is `list != null && list.length > 0` in this order?', 'لماذا هذا الترتيب في `list != null && list.length > 0`؟'], [
        yes(['If the list is missing, the right side is skipped', 'إذا كانت القائمة غير موجودة يُتجاوز الطرف الأيمن'], ['Short-circuit evaluation prevents the `NullPointerException`.', 'يمنع التقييم المختصر حدوث `NullPointerException`.']),
        no(['The order makes no difference', 'الترتيب لا يهم'], ['The result would be the same, but with a missing list the program would crash first.', 'الناتج واحد، لكن البرنامج سينهار أولًا إذا كانت القائمة غير موجودة.']),
        no(['Because `!=` has a higher rank than `>`', 'لأن `!=` أعلى مرتبة من `>`'], ['It is the other way round, and it is not the reason here.', 'العكس هو الصحيح، وليس هذا هو السبب هنا.']),
      ]),
    ],
    src: ['ja-basics', 'ja-jls-ops'],
  },
} satisfies LessonFile;
