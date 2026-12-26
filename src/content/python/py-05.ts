import { type LessonFile, adv, bug, ex, fill, h, like, mcq, no, p, predict, py, reveal, table, tip, trace, ul, vis, write, yes } from '../dsl.ts';

export default {
  'py-if': {
    goal: ['You will write programs that choose: do this in one case, that in another, and something else in every other case.', 'ستكتب برامج تختار: افعل هذا في حالة، وذاك في حالة أخرى، وشيئًا ثالثًا في كل ما عداهما.'],
    blocks: [
      h('Boolean expressions', 'التعبيرات المنطقية'),
      p('An [[expression|expression]] is any piece of code that produces a value. If that value is `True` or `False`, we speak of a boolean expression. You wrote many of them in the last module: `age >= 18`, `day in weekend`.', '[[expression|التعبير]] هو أي جزء من الشيفرة ينتج قيمة. وإذا كانت القيمة `True` أو `False` سمّيناه تعبيرًا منطقيًا. كتبت كثيرًا منها في الوحدة السابقة مثل `age >= 18` و`day in weekend`.'),
      p('It often helps to give the question a name. The condition further down then reads like a sentence:', 'وكثيرًا ما يفيد أن تعطي السؤال اسمًا، فتصبح قراءة الشرط بعد ذلك كقراءة جملة:'),
      py(`
hour = 14
is_open = 9 <= hour < 18
print(is_open)
`, 'True'),

      h('if', 'if'),
      p('`if` carries out some lines only when a [[condition|condition]] is true. Pay attention to two details: the **colon** at the end of the line, and the **four spaces** in front of the lines that depend on it.', '`if` تنفّذ بعض الأسطر فقط عندما يكون [[condition|الشرط]] صحيحًا. انتبه إلى تفصيلين: **النقطتان** في نهاية السطر، و**المسافات الأربع** قبل الأسطر التابعة له.'),
      py(`
temperature = 31
if temperature > 30:
    print("It is hot.")
    print("Drink some water.")
print("Have a nice day.")
`, 'It is hot.\nDrink some water.\nHave a nice day.', {
        notes: {
          2: ['The question. If the answer is True, the indented lines are carried out.', 'السؤال. إذا كان الجواب True نُفِّذت الأسطر المزاحة إلى الداخل.'],
          3: ['Indented: belongs to the `if`.', 'سطر مزاح: تابع لـ `if`.'],
          5: ['Not indented: is carried out in any case.', 'سطر غير مزاح: يُنفَّذ في كل الأحوال.'],
        },
      }),
      p('With a temperature of 20, only `Have a nice day.` would appear. Try it in the playground.', 'لو كانت درجة الحرارة 20 لظهرت `Have a nice day.` فقط. جرّب ذلك في المختبر.'),
      p('In Python the indentation is not decoration. It is how you say which lines belong together. Such a group is called a **block**. Java uses curly brackets for the same purpose.', 'الإزاحة في بايثون ليست زينة، بل هي طريقتك لتحديد الأسطر التي تنتمي إلى بعضها. تسمى هذه المجموعة **كتلة (block)**. وتستخدم جافا الأقواس المعقوفة للغرض نفسه.'),
      table(
        [['Message', 'الرسالة'], ['Meaning', 'المعنى']],
        ["SyntaxError: expected ':'", ['The colon after the condition is missing.', 'النقطتان بعد الشرط ناقصتان.']],
        ["IndentationError: expected an indented block after 'if' statement on line 2", ['The line below the `if` is not indented.', 'السطر الذي تحت `if` غير مزاح.']],
        ['IndentationError: unexpected indent', ['A line is indented for no reason.', 'سطر مزاح دون سبب.']],
      ),

      h('elif', 'elif'),
      p('Often there are more than two possibilities. `elif` is short for “else if”: if the questions above were answered with no, ask this one.', 'كثيرًا ما توجد أكثر من حالتين. `elif` اختصار لـ else if: إذا كان جواب الأسئلة السابقة لا، فاطرح هذا السؤال.'),
      vis('condition-py'),
      p('Python asks from top to bottom and stops at the **first** yes. Everything below is skipped, even if it were true as well. So the order matters:', 'تسأل بايثون من الأعلى إلى الأسفل وتتوقف عند **أول** نعم، وتتجاوز كل ما تحته حتى لو كان صحيحًا أيضًا. لذلك فالترتيب مهم:'),
      ex(bug('python', ['With 95 points the program should print “excellent”, but it prints “passed”. Repair one line so that the order of the questions no longer matters here.', 'مع 95 نقطة يجب أن يطبع البرنامج “excellent” لكنه يطبع “passed”. أصلح سطرًا واحدًا بحيث لا يعود ترتيب الأسئلة مشكلة هنا.'], `
points = 95
if points >= 50:
    print("passed")
elif points >= 90:
    print("excellent")
`, 2, 'if 50 <= points < 90:', 'excellent', ['95 is also at least 50, so the first question was already answered with yes. Either limit the first question, as here, or ask about 90 before you ask about 50. The second way is more common.', '95 أكبر من 50 أيضًا، فكان جواب السؤال الأول نعم مباشرة. إما أن تحدّ السؤال الأول كما هنا، أو تسأل عن 90 قبل 50. الطريقة الثانية أكثر شيوعًا.'])),

      h('else', 'else'),
      p('`else` catches everything that is left. It has no condition, because no question remains to be asked.', '`else` تلتقط كل ما تبقى. ليس لها شرط لأنه لم يعد هناك سؤال يُطرح.'),
      trace('py-if', 'python', `
age = 15
if age < 6:
    price = 0
elif age < 18:
    price = 5
else:
    price = 9
print("Ticket:", price)
`, {
        notes: {
          2: ['15 < 6 is False. The indented line is skipped.', '15 < 6 خاطئة، فيُتجاوز السطر المزاح.'],
          4: ['15 < 18 is True. This is the path to take.', '15 < 18 صحيحة. هذا هو الطريق.'],
          5: ['`price` becomes 5. Then Python jumps past the `else`.', 'تصبح `price` 5، ثم تقفز بايثون متجاوزة `else`.'],
          8: ['Whatever path was taken, all of them meet again here.', 'أيًا كان الطريق، تلتقي كل الطرق هنا من جديد.'],
        },
      }),
      like('An `if … elif … else` chain is like a row of doors with a sign on each. You walk along the row and go through the first door whose sign fits you. The last door, `else`, has no sign.', 'سلسلة `if … elif … else` مثل صف من الأبواب على كل منها لافتة. تمشي وتدخل من أول باب تنطبق عليك لافتته. أما الباب الأخير `else` فلا لافتة عليه.'),
      ex(write('python', ['Print `even` if the number is even and `odd` if it is not. For 7 the output must be `odd`.', 'اطبع `even` إذا كان العدد زوجيًا و`odd` إذا كان فرديًا. مع العدد 7 يجب أن يكون الإخراج `odd`.'], `
number = 7
print("even")
`, `
number = 7
if number % 2 == 0:
    print("even")
else:
    print("odd")
`, 'odd', ['`number % 2` is the remainder after dividing by 2. For even numbers it is 0.', '`number % 2` هو باقي القسمة على 2، ويساوي 0 للأعداد الزوجية.'], ['7 % 2 is 1, so the condition is false and the `else` block runs. Test your program with 8 as well. One example is not proof.', '7 % 2 تساوي 1 فالشرط خاطئ وتُنفَّذ كتلة `else`. اختبر برنامجك مع 8 أيضًا، فمثال واحد لا يكفي.'])),
      reveal(['What is the difference between `elif` and a second `if`?', 'ما الفرق بين `elif` و`if` ثانية؟'], ['A second `if` is a new, independent question. Both blocks may run. With `elif`, at most **one** block of the whole chain runs. Use `elif` when the cases exclude each other.', '`if` الثانية سؤال جديد مستقل، فقد تُنفَّذ الكتلتان. أما مع `elif` فتُنفَّذ كتلة **واحدة** على الأكثر من السلسلة كلها. استخدم `elif` عندما تستبعد الحالات بعضها بعضًا.']),
      adv('A value that is not a boolean may also stand after `if`. Zero, empty text, empty collections and `None` count as false, everything else as true. `if name:` therefore means “if the name is not empty”. And a short choice fits into one line: `label = "even" if n % 2 == 0 else "odd"`.', 'يمكن أيضًا وضع قيمة غير منطقية بعد `if`. الصفر والنص الفارغ والمجموعات الفارغة و`None` تُعدّ خاطئة، وكل ما عداها صحيح. إذن `if name:` تعني «إذا لم يكن الاسم فارغًا». ويمكن كتابة اختيار قصير في سطر واحد: `label = "even" if n % 2 == 0 else "odd"`.'),
    ],
    check: [
      predict('python', `
x = 10
if x > 5:
    print("A")
if x > 8:
    print("B")
else:
    print("C")
print("D")
`, 'A\nB\nD', ['Two separate `if` questions: both are true, so A and B appear. `else` belongs only to the second `if`. D is not indented and always runs.', 'سؤالان منفصلان بـ `if` وكلاهما صحيح، فتظهر A وB. و`else` تابعة لـ `if` الثانية فقط. أما D فغير مزاحة وتُنفَّذ دائمًا.']),
      mcq(['Which grades are reached by `elif points >= 50:` if the line before it is `if points >= 90:`?', 'ما النقاط التي تصل إلى `elif points >= 50:` إذا كان السطر السابق `if points >= 90:`؟'], [
        no(['All from 50 to 100', 'كل النقاط من 50 إلى 100'], ['From 90 on, the first door has already been taken.', 'ابتداء من 90 يكون الباب الأول قد أُخذ مسبقًا.']),
        yes(['From 50 up to, but not including, 90', 'من 50 إلى ما دون 90'], ['Whoever gets to this question has fewer than 90 points. You need not write `points < 90` again.', 'من يصل إلى هذا السؤال لديه أقل من 90 نقطة، فلا حاجة إلى كتابة `points < 90` من جديد.']),
        no(['Only exactly 50', '50 بالضبط فقط'], ['`>=` means “50 or more”.', '`>=` تعني «50 أو أكثر».']),
      ]),
      mcq(['Python says: `IndentationError: expected an indented block after \'if\' statement on line 3`. What do you do?', 'تقول بايثون: `IndentationError: expected an indented block after \'if\' statement on line 3`. ماذا تفعل؟'], [
        yes(['Put four spaces in front of the line that follows line 3', 'أضع أربع مسافات قبل السطر الذي يلي السطر 3'], ['An `if` without anything that depends on it makes no sense to Python.', 'لا معنى عند بايثون لوجود `if` دون شيء تابع لها.']),
        no(['Delete the colon in line 3', 'أحذف النقطتين من السطر 3'], ['The colon has to stay. It announces the block.', 'يجب أن تبقى النقطتان، فهما تعلنان عن الكتلة.']),
        no(['Put brackets around the condition', 'أضع أقواسًا حول الشرط'], ['Allowed, but it has nothing to do with this message.', 'هذا مسموح، لكن لا علاقة له بهذه الرسالة.']),
      ]),
    ],
    src: ['py-control', 'py-types-ref'],
  },

  'py-nested-if': {
    goal: ['You will place one decision inside another, and learn when a flatter form is easier to read.', 'ستضع قرارًا داخل قرار، وتتعلم متى تكون الصيغة المسطّحة أسهل قراءة.'],
    blocks: [
      h('Nested conditions', 'الشروط المتداخلة'),
      p('Some questions only make sense after another one has been answered. A cash machine first checks the PIN. Only if it is right does it look at the balance. In code, the second `if` then stands **inside** the block of the first, indented by another four spaces.', 'بعض الأسئلة لا معنى لها إلا بعد الإجابة عن سؤال آخر. جهاز الصراف يتحقق أولًا من الرقم السري، ولا ينظر إلى الرصيد إلا إذا كان الرقم صحيحًا. في الشيفرة تكون `if` الثانية **داخل** كتلة الأولى، مزاحة أربع مسافات أخرى.'),
      trace('py-nested-if', 'python', `
pin_ok = True
balance = 80
amount = 100

if pin_ok:
    if amount <= balance:
        print("Here is your money.")
    else:
        print("Not enough money.")
else:
    print("Wrong PIN.")
`, {
        notes: {
          5: ['The outer question. It is true, so we go inside.', 'السؤال الخارجي. جوابه صحيح فندخل.'],
          6: ['The inner question. 100 <= 80 is False.', 'السؤال الداخلي. 100 <= 80 خاطئة.'],
          8: ['This `else` stands under the inner `if`, so it belongs to that one.', '`else` هذه تحت `if` الداخلية فهي تابعة لها.'],
          10: ['And this one belongs to the outer `if`. The indentation decides.', 'وهذه تابعة لـ `if` الخارجية. الإزاحة هي التي تحدد.'],
        },
      }),
      p('To find the partner of an `else`, go straight up from it until you meet an `if` or `elif` that begins in the same column.', 'لمعرفة شريكة `else` اصعد منها عموديًا إلى الأعلى حتى تجد `if` أو `elif` تبدأ في العمود نفسه.'),
      p('Two levels are easy to follow. With four or five, the reader gets lost. Often you can do without the nesting:', 'مستويان يسهل تتبعهما، أما أربعة أو خمسة فيضيع معها القارئ. وكثيرًا ما يمكن الاستغناء عن التداخل:'),
      ul(
        ['**Join the questions with `and`** if only the case “everything is right” matters.', '**اجمع الأسئلة بـ `and`** إذا كانت تهمك حالة «كل شيء صحيح» فقط.'],
        ['**Deal with the problems first** and put the normal case at the end. Then a flat `if … elif … else` chain is enough:', '**عالج المشاكل أولًا** وضع الحالة العادية في النهاية، فتكفي سلسلة مسطّحة `if … elif … else`:'],
      ),
      py(`
pin_ok = True
balance = 80
amount = 100

if not pin_ok:
    print("Wrong PIN.")
elif amount > balance:
    print("Not enough money.")
else:
    print("Here is your money.")
`, 'Not enough money.', {
        notes: {
          5: ['First problem out of the way.', 'انتهينا من المشكلة الأولى.'],
          7: ['We only get here with a right PIN.', 'لا نصل إلى هنا إلا برقم سري صحيح.'],
          9: ['Nothing left to complain about.', 'لم يبقَ ما نعترض عليه.'],
        },
      }),
      p('Both programs do exactly the same. The second can be read from top to bottom like a list.', 'يفعل البرنامجان الشيء نفسه تمامًا، لكن الثاني يُقرأ من الأعلى إلى الأسفل كقائمة.'),
      ex(fill('python', ['Free delivery is given for orders of 50 or more, but only within the country. Complete the inner question.', 'التوصيل مجاني للطلبات من 50 فأكثر، لكن داخل البلد فقط. أكمل السؤال الداخلي.'], `
country = "Egypt"
total = 65

if country == "Egypt":
    if total ⟦0⟧ 50:
        print("Free delivery")
    ⟦1⟧:
        print("Delivery: 4")
else:
    print("Delivery: 15")
`, [
        ['>=', ['“50 or more” includes 50 itself, so `>` would be wrong for exactly 50.', '«50 فأكثر» تشمل 50 نفسها، لذلك تكون `>` خاطئة عند 50 بالضبط.']],
        ['else', ['For every smaller order within the country. It stands in the same column as the inner `if`.', 'لكل طلب أصغر داخل البلد. وهي في عمود `if` الداخلية نفسه.']],
      ], 'Free delivery')),
      ex(mcq(['Which single line replaces the two nested questions `if is_member:` and, inside it, `if age >= 18:`, when there is no `else`?', 'أي سطر واحد يحل محل السؤالين المتداخلين `if is_member:` وبداخله `if age >= 18:` إذا لم توجد `else`؟'], [
        yes('if is_member and age >= 18:', ['The inner block was only reached when both were true, and that is precisely what `and` says.', 'لم نكن نصل إلى الكتلة الداخلية إلا إذا صح الاثنان، وهذا بالضبط ما تقوله `and`.']),
        no('if is_member or age >= 18:', ['Then one of the two would be enough, and non-members would get in.', 'عندها يكفي أحد الشرطين، فيدخل غير الأعضاء.']),
        no('if is_member > age:', ['This compares a boolean with a number, which has nothing to do with the question.', 'هذا يقارن قيمة منطقية بعدد، ولا علاقة له بالسؤال.']),
      ])),
      tip('Before you write nested code, say the rules aloud in one sentence each. If you need the words “but only if” more than twice, look for a flatter way.', 'قبل كتابة شيفرة متداخلة قل القواعد بصوت عالٍ، كل قاعدة في جملة. إذا احتجت إلى عبارة «لكن فقط إذا» أكثر من مرتين فابحث عن طريقة أكثر تسطّحًا.'),
    ],
    check: [
      predict('python', `
a = 5
b = 20
if a > 3:
    if b < 10:
        print("one")
    else:
        print("two")
else:
    print("three")
`, 'two', ['The outer condition is true, so “three” is out. Inside, 20 < 10 is false, which leads to the inner `else`.', 'الشرط الخارجي صحيح فتُستبعد “three”. وفي الداخل 20 < 10 خاطئة، فننتقل إلى `else` الداخلية.']),
      mcq(['In the program above, when would “three” be printed?', 'في البرنامج أعلاه، متى تُطبع “three”؟'], [
        yes(['When `a` is 3 or less, whatever `b` is', 'عندما تكون `a` 3 أو أقل، مهما كانت `b`'], ['The last `else` is in the same column as the outer `if`. The question about `b` is not even asked then.', '`else` الأخيرة في عمود `if` الخارجية نفسه، ولا يُطرح عندها سؤال `b` أصلًا.']),
        no(['When `b` is less than 10', 'عندما تكون `b` أقل من 10'], ['That leads to “one”, provided that `a` is greater than 3.', 'هذا يؤدي إلى “one” بشرط أن تكون `a` أكبر من 3.']),
        no(['Never', 'أبدًا'], ['Try it with `a = 1`.', 'جرّب مع `a = 1`.']),
      ]),
    ],
    src: ['py-control'],
  },
} satisfies LessonFile;
