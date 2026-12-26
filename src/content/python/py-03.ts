import { type LessonFile, adv, bug, ex, fill, h, mcq, no, order, p, predict, py, reveal, table, tip, trace, ul, warn, write, yes } from '../dsl.ts';

export default {
  'py-arithmetic': {
    goal: ['You will calculate with Python, use the two division operators that surprise beginners, and predict in which order a calculation is carried out.', 'ستحسب ببايثون، وتستخدم نوعي القسمة اللذين يفاجئان المبتدئين، وتتوقع الترتيب الذي تُنفَّذ به العمليات.'],
    blocks: [
      h('Arithmetic operators', 'المعاملات الحسابية'),
      p('An [[operator|operator]] is a sign that does something with the values beside it. Python has seven for arithmetic. Four of them you know from school; the other three are worth a closer look.', '[[operator|المعامل]] رمز ينفّذ عملية على القيم التي بجانبه. في بايثون سبعة معاملات حسابية. أربعة منها تعرفها من المدرسة، والثلاثة الأخرى تستحق نظرة أدق.'),
      table(
        [['Operator', 'المعامل'], ['Meaning', 'المعنى'], ['Example', 'مثال'], ['Result', 'الناتج']],
        ['+', ['plus', 'جمع'], '17 + 5', '22'],
        ['-', ['minus', 'طرح'], '17 - 5', '12'],
        ['*', ['times', 'ضرب'], '17 * 5', '85'],
        ['/', ['divided by', 'قسمة'], '17 / 5', '3.4'],
        ['//', ['how many times does it fit?', 'كم مرة يتسع؟'], '17 // 5', '3'],
        ['%', ['what is left over?', 'ما الباقي؟'], '17 % 5', '2'],
        ['**', ['to the power of', 'أس'], '17 ** 2', '289'],
      ),
      p('Think of 17 sweets shared among 5 children. Each child gets `17 // 5`, that is 3 whole sweets. `17 % 5`, that is 2 sweets, stay on the table. Neither answer needs a knife.', 'تخيّل 17 قطعة حلوى توزَّع على 5 أطفال. يحصل كل طفل على `17 // 5` أي 3 قطع كاملة، ويبقى على الطاولة `17 % 5` أي قطعتان. ولا يحتاج أي من الجوابين إلى سكين.'),
      py(`
sweets = 17
children = 5
print("Each child gets", sweets // children)
print("Left over:", sweets % children)
`, 'Each child gets 3\nLeft over: 2'),
      p('The remainder `%` is more useful than it looks:', 'باقي القسمة `%` أكثر فائدة مما يبدو:'),
      ul(
        ['**Even or odd?** `n % 2` is 0 for even numbers and 1 for odd ones.', '**زوجي أم فردي؟** `n % 2` يساوي 0 للأعداد الزوجية و1 للفردية.'],
        ['**Is it divisible by 5?** Then `n % 5` is 0.', '**هل يقبل القسمة على 5؟** إذًا `n % 5` يساوي 0.'],
        ['**Clock arithmetic:** 10 o’clock plus 5 hours is `(10 + 5) % 12`, which is 3.', '**حساب الساعة:** الساعة 10 زائد 5 ساعات هي `(10 + 5) % 12` أي 3.'],
      ),
      ex(write('python', ['A film lasts 200 minutes. Print it as hours and minutes: `3 h 20 min`.', 'مدة فيلم 200 دقيقة. اطبعها بالساعات والدقائق هكذا: `3 h 20 min`.'], `
minutes = 200
print(minutes / 60, "h")
`, `
minutes = 200
print(minutes // 60, "h", minutes % 60, "min")
`, '3 h 20 min', ['How many whole times does 60 fit into 200? And how much is left over?', 'كم مرة كاملة يتسع 60 داخل 200؟ وكم يبقى؟'], ['`200 // 60` is 3 full hours, and `200 % 60` is the 20 minutes that do not fill another hour. The two operators are almost always used as a pair.', '`200 // 60` هي 3 ساعات كاملة، و`200 % 60` هي الدقائق العشرون التي لا تملأ ساعة أخرى. يُستخدم المعاملان معًا دائمًا تقريبًا.'])),
      adv('With negative numbers `//` rounds **down**, away from zero: `-7 // 2` is `-4`, not `-3`. Java’s `/` for whole numbers cuts towards zero instead and gives `-3`.', 'مع الأعداد السالبة تقرّب `//` إلى **الأسفل** بعيدًا عن الصفر: `-7 // 2` تساوي `-4` لا `-3`. أما `/` للأعداد الصحيحة في جافا فتقطع باتجاه الصفر وتعطي `-3`.'),

      h('Assignment operators', 'معاملات الإسناد'),
      p('You already know `=`. Very often a variable is changed based on its own old value: add 5 points, take away 1 life. For this there is a short form.', 'تعرف `=` مسبقًا. كثيرًا ما يتغير المتغيّر بناء على قيمته القديمة: أضف 5 نقاط، أو أنقص حياة واحدة. لهذا توجد صيغة قصيرة.'),
      table(
        [['Short', 'المختصر'], ['The same as', 'يعادل'], ['Say', 'يُقرأ']],
        ['score += 5', 'score = score + 5', ['add 5 to score', 'أضف 5 إلى score']],
        ['lives -= 1', 'lives = lives - 1', ['take 1 away from lives', 'أنقص 1 من lives']],
        ['price *= 2', 'price = price * 2', ['double price', 'ضاعف price']],
        ['total /= 4', 'total = total / 4', ['divide total by 4', 'اقسم total على 4']],
      ),
      trace('py-assign', 'python', `
score = 10
score += 5
score *= 2
score -= 1
print(score)
`, {
        notes: {
          2: ['Read the old value, 10. Add 5. Store 15 under the same name.', 'اقرأ القيمة القديمة 10، أضف 5، ثم خزّن 15 تحت الاسم نفسه.'],
          3: ['Now 15 is the old value. Doubled, it is 30.', 'القيمة القديمة الآن 15، وضعفها 30.'],
          4: ['30 minus 1.', '30 ناقص 1.'],
        },
      }),
      warn('The variable must exist already. `score += 5` as the very first line is a `NameError`, because there is no old value to read.', 'يجب أن يكون المتغيّر موجودًا مسبقًا. لو كان `score += 5` أول سطر في البرنامج لحدث `NameError` لأنه لا توجد قيمة قديمة تُقرأ.'),

      h('Operator precedence', 'أولوية المعاملات'),
      p('What is `2 + 3 * 4`? Not 20 but 14, because multiplication comes before addition, as in mathematics. This is the ranking:', 'كم يساوي `2 + 3 * 4`؟ ليس 20 بل 14، لأن الضرب يسبق الجمع كما في الرياضيات. هذا هو الترتيب:'),
      table(
        [['Rank', 'الترتيب'], ['Operators', 'المعاملات']],
        ['1', ['brackets `( )`', 'الأقواس `( )`']],
        ['2', ['powers `**`', 'الأس `**`']],
        ['3', ['`*`  `/`  `//`  `%`', '`*`  `/`  `//`  `%`']],
        ['4', ['`+`  `-`', '`+`  `-`']],
      ),
      p('Within the same rank Python goes from left to right. Only `**` goes from right to left.', 'وضمن الرتبة نفسها تنتقل بايثون من اليسار إلى اليمين. وحده `**` يُحسب من اليمين إلى اليسار.'),
      ex(order(
        ['Work out `2 + 3 * 4 - 6 / 2` on paper: the highest rank first, and from left to right within a rank.', 'احسب `2 + 3 * 4 - 6 / 2` على الورق: الرتبة الأعلى أولًا، ومن اليسار إلى اليمين ضمن الرتبة نفسها.'],
        ['3 * 4 = 12', '6 / 2 = 3.0', '2 + 12 = 14', '14 - 3.0 = 11.0'],
        ['First everything of rank 3 from left to right, then rank 4 from left to right. The result is a float because `/` was involved. Python groups the numbers in the same way and gets 11.0 too.', 'أولًا كل ما في الرتبة 3 من اليسار إلى اليمين، ثم الرتبة 4 من اليسار إلى اليمين. الناتج عدد عشري لأن `/` شاركت في الحساب. وتجمّع بايثون الأعداد بالطريقة نفسها فتحصل على 11.0 أيضًا.'],
      )),
      tip('Nobody gets a prize for leaving out brackets. `(price * amount) - discount` is easier to read than a line that only a precedence table can explain.', 'لا جائزة لمن يستغني عن الأقواس. السطر `(price * amount) - discount` أسهل قراءة من سطر لا يفسره إلا جدول الأولويات.'),
    ],
    check: [
      predict('python', `
print(23 // 4)
print(23 % 4)
`, '5\n3', ['4 fits five whole times into 23, which makes 20. The remaining 3 is what `%` returns.', 'يتسع 4 خمس مرات كاملة داخل 23 فيكون المجموع 20، والباقي 3 هو ما تعيده `%`.']),
      bug('python', ['The average of 10 and 20 should be 15.0. Which line needs repair?', 'متوسط 10 و20 يجب أن يكون 15.0. أي سطر يحتاج إلى إصلاح؟'], `
a = 10
b = 20
average = a + b / 2
print(average)
`, 3, 'average = (a + b) / 2', '15.0', ['Division ranks above addition, so only `b` was halved: 10 + 10.0 = 20.0. The brackets make Python add first.', 'القسمة أعلى رتبة من الجمع، فقُسمت `b` وحدها: 10 + 10.0 = 20.0. الأقواس تجعل بايثون تجمع أولًا.']),
      mcq(['How do you check whether `n` can be divided by 3 without a remainder?', 'كيف تتحقق من أن `n` يقبل القسمة على 3 دون باقٍ؟'], [
        no('n / 3', ['This divides, but you would still have to look at the decimals.', 'هذا يقسم، لكن سيبقى عليك فحص الكسور.']),
        no('n // 3', ['This tells you how often 3 fits, and hides the remainder.', 'هذا يخبرك كم مرة يتسع 3 ويخفي الباقي.']),
        yes('n % 3 == 0', ['The remainder must be zero. With `==` you compare, and the answer is `True` or `False`.', 'يجب أن يكون الباقي صفرًا. تقارن `==` فيكون الجواب `True` أو `False`.']),
      ]),
    ],
    src: ['py-expr', 'py-intro'],
  },

  'py-logic': {
    goal: ['You will write questions that Python answers with True or False. They are the raw material for every decision a program makes.', 'ستكتب أسئلة تجيب عنها بايثون بـ True أو False، وهي المادة الخام لكل قرار يتخذه البرنامج.'],
    blocks: [
      h('Comparison operators', 'معاملات المقارنة'),
      p('A comparison asks a question about two values. The answer is always a [[boolean|boolean]].', 'المقارنة تطرح سؤالًا عن قيمتين، والجواب دائمًا [[boolean|قيمة منطقية]].'),
      table(
        [['Operator', 'المعامل'], ['Question', 'السؤال'], ['Example', 'مثال'], ['Answer', 'الجواب']],
        ['==', ['equal?', 'هل يساوي؟'], '5 == 5', 'True'],
        ['!=', ['different?', 'هل يختلف؟'], '5 != 5', 'False'],
        ['<', ['smaller?', 'هل هو أصغر؟'], '3 < 5', 'True'],
        ['>', ['larger?', 'هل هو أكبر؟'], '3 > 5', 'False'],
        ['<=', ['smaller or equal?', 'أصغر أو يساوي؟'], '5 <= 5', 'True'],
        ['>=', ['larger or equal?', 'أكبر أو يساوي؟'], '4 >= 5', 'False'],
      ),
      warn('One `=` stores. Two `==` compare. `age = 18` makes `age` 18, while `age == 18` asks whether it is 18. This is the most common mix-up in the first weeks.', 'علامة `=` واحدة تخزّن، وعلامتان `==` تقارنان. `age = 18` تجعل `age` تساوي 18، أما `age == 18` فتسأل هل هي 18. هذا أكثر خلط شائع في الأسابيع الأولى.'),
      p('Python lets you chain comparisons the way you would in mathematics. And texts can be compared too, letter by letter:', 'تسمح لك بايثون بسلسلة مقارنات كما في الرياضيات. ويمكن مقارنة النصوص أيضًا حرفًا حرفًا:'),
      py(`
temperature = 22
print(18 <= temperature <= 25)
print("apple" < "banana")
print("Yes" == "yes")
`, 'True\nTrue\nFalse', {
        notes: {
          2: ['Is it between 18 and 25? Both comparisons have to be true.', 'هل هي بين 18 و25؟ يجب أن تكون المقارنتان صحيحتين معًا.'],
          3: ['“Smaller” means earlier in the alphabet.', '«أصغر» تعني أسبق في الترتيب الأبجدي.'],
          4: ['A capital Y is another character than a small y.', 'الحرف Y الكبير غير الحرف y الصغير.'],
        },
      }),

      h('Logical operators', 'المعاملات المنطقية'),
      p('Real questions have several parts: old enough **and** has a ticket; weekend **or** holiday; **not** closed. Python uses exactly these words.', 'الأسئلة الحقيقية لها عدة أجزاء: العمر مناسب **و** معه تذكرة، عطلة أسبوع **أو** عيد، **ليس** مغلقًا. تستخدم بايثون هذه الكلمات نفسها بالإنجليزية: `and` و`or` و`not`.'),
      table(
        ['A', 'B', 'A and B', 'A or B', 'not A'],
        ['True', 'True', 'True', 'True', 'False'],
        ['True', 'False', 'False', 'True', 'False'],
        ['False', 'True', 'False', 'True', 'True'],
        ['False', 'False', 'False', 'False', 'True'],
      ),
      p('In words: `and` is strict, it wants both. `or` is generous, one is enough. `not` turns the answer round.', 'بالكلمات: `and` صارمة تريد الاثنين معًا، و`or` متساهلة يكفيها واحد، و`not` تقلب الجواب.'),
      py(`
age = 16
has_ticket = True
with_parent = True
print(age >= 18 and has_ticket)
print((age >= 18 or with_parent) and has_ticket)
print(not has_ticket)
`, 'False\nTrue\nFalse', {
        notes: {
          4: ['`False and True` is `False`: the age is not enough.', '`False and True` تساوي `False`: العمر غير كافٍ.'],
          5: ['Step by step: (`False or True`) is `True`, and `True and True` is `True`. Come in.', 'خطوة خطوة: (`False or True`) تساوي `True`، ثم `True and True` تساوي `True`. تفضّل بالدخول.'],
        },
      }),
      ex(mcq(['A shop gives a discount to students, and to everyone over 65. Which condition fits?', 'يمنح متجر خصمًا للطلاب ولكل من تجاوز 65. أي شرط مناسب؟'], [
        no('is_student and age > 65', ['Now only students over 65 would get it. There are not many of them.', 'سيحصل عليه الطلاب الذين تجاوزوا 65 فقط، وهم قليلون جدًا.']),
        yes('is_student or age > 65', ['Either reason is enough. In everyday speech we say “students **and** people over 65”, but for one single person the question is **or**.', 'يكفي أي من السببين. في الكلام اليومي نقول «للطلاب **و**كبار السن»، لكن السؤال عن شخص واحد هو **أو**.']),
        no('not is_student', ['This gives it to exactly the wrong people.', 'هذا يعطيه للأشخاص الخطأ تمامًا.']),
      ])),
      warn('`if color == "red" or "blue"` does not do what it says. Python reads it as (`color == "red"`) `or "blue"`, and a non-empty text counts as true. Write `color == "red" or color == "blue"`, or use the operator `in` that comes next.', 'الشرط `if color == "red" or "blue"` لا يفعل ما يبدو عليه. تقرؤه بايثون (`color == "red"`) `or "blue"`، والنص غير الفارغ يُعدّ صحيحًا. اكتب `color == "red" or color == "blue"` أو استخدم المعامل `in` في الفقرة التالية.'),
      reveal(['Does Python always look at both sides?', 'هل تنظر بايثون إلى الطرفين دائمًا؟'], ['No. In `A and B`, if `A` is false the answer is already clear, and `B` is never looked at. That is useful: `count != 0 and total / count > 5` can never divide by zero. This behaviour is called short-circuiting.', 'لا. في `A and B` إذا كانت `A` خاطئة فالجواب معروف ولا يُنظر إلى `B` أبدًا. وهذا مفيد: `count != 0 and total / count > 5` لا يمكن أن يقسم على صفر. يسمى هذا السلوك short-circuiting.']),

      h('Membership operators', 'معاملات العضوية'),
      p('`in` asks: is this thing inside that thing? It works with texts and with every kind of collection, such as the list in square brackets here. `not in` asks the opposite.', '`in` تسأل: هل هذا الشيء موجود داخل ذاك؟ تعمل مع النصوص ومع كل أنواع المجموعات مثل القائمة بين القوسين المربعين هنا. و`not in` تسأل العكس.'),
      py(`
print("cat" in "education")
print("@" in "lina.example.com")

weekend = ["Friday", "Saturday"]
print("Monday" in weekend)
print("Monday" not in weekend)
`, 'True\nFalse\nFalse\nTrue', {
        notes: {
          1: ['The letters c, a, t stand next to each other in edu**cat**ion.', 'الحروف c وa وt متجاورة داخل edu**cat**ion.'],
          2: ['A first, rough check of an e-mail address.', 'فحص أولي بسيط لعنوان بريد إلكتروني.'],
        },
      }),
      ex(fill('python', ['Complete the condition so that it is true for a guest who is on the list.', 'أكمل الشرط ليكون صحيحًا لضيف موجود في القائمة.'], `
guests = ["Lina", "Omar", "Sara"]
name = "Omar"
print(name ⟦0⟧ guests)
print(name ⟦1⟧ "Lina")
`, [
        ['in', ['`in` looks through the whole list, so you do not need three comparisons.', '`in` تبحث في القائمة كلها، فلا تحتاج إلى ثلاث مقارنات.']],
        ['!=', ['Omar is not Lina, so “different?” is answered with True.', 'عمر ليس لينا، فجواب «هل يختلف؟» هو True.']],
      ], 'True\nTrue')),
      adv('Two more operators, `is` and `is not`, ask whether two names point to the very same object in memory. For now you need them only for `x is None`, which asks “is there no value at all?”.', 'هناك معاملان آخران هما `is` و`is not`، يسألان هل يشير اسمان إلى الكائن نفسه تمامًا في الذاكرة. تحتاجهما الآن في `x is None` فقط، أي «ألا توجد قيمة أصلًا؟».'),
    ],
    check: [
      predict('python', `
a = 7
print(a > 5 and a < 10)
print(a == 7 or a == 8)
print(not a == 7)
`, 'True\nTrue\nFalse', ['Line 2: both parts are true. Line 3: the first part is enough. Line 4: `a == 7` is true, and `not` turns that round.', 'السطر 2: الجزآن صحيحان. السطر 3: يكفي الجزء الأول. السطر 4: `a == 7` صحيح و`not` تقلبه.']),
      mcq(['Which line checks correctly whether `day` is Saturday or Sunday?', 'أي سطر يتحقق بشكل صحيح من أن `day` هو السبت أو الأحد؟'], [
        no('day == "Saturday" or "Sunday"', ['The second half is just a non-empty text and counts as true. The condition would be true on a Monday.', 'النصف الثاني مجرد نص غير فارغ ويُعدّ صحيحًا، فيكون الشرط صحيحًا حتى يوم الاثنين.']),
        yes('day in ["Saturday", "Sunday"]', ['Short and right. It is also easy to extend.', 'قصير وصحيح ويسهل توسيعه أيضًا.']),
        no('day == "Saturday" and day == "Sunday"', ['No day is both at once, so this is always false.', 'لا يوجد يوم هو الاثنان معًا، فهذا خاطئ دائمًا.']),
      ]),
      mcq(['What happens in the line `if score = 100:`?', 'ماذا يحدث في السطر `if score = 100:`؟'], [
        yes(['Python reports a syntax error', 'تبلغ بايثون عن خطأ نحوي'], ['A single `=` stores and may not stand here. The message even asks: “Maybe you meant \'==\'…?”', 'علامة `=` واحدة تخزّن ولا يجوز وضعها هنا. وتسألك الرسالة أيضًا: “Maybe you meant \'==\'…?”']),
        no(['It checks whether the score is 100', 'يتحقق من أن score تساوي 100'], ['For that you need two of them: `score == 100`.', 'لذلك تحتاج إلى علامتين: `score == 100`.']),
        no(['It sets the score to 100', 'يجعل score تساوي 100'], ['In some languages that would really happen, and nobody would notice. Python forbids it for exactly that reason.', 'في بعض اللغات يحدث هذا فعلًا دون أن ينتبه أحد، ولهذا السبب بالذات تمنعه بايثون.']),
      ]),
    ],
    src: ['py-expr', 'py-types-ref'],
  },
} satisfies LessonFile;
