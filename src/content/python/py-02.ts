import { type LessonFile, adv, bug, ex, fill, h, like, mcq, no, p, predict, py, reveal, sort, table, tip, trace, ul, vis, warn, write, yes } from '../dsl.ts';

export default {
  'py-variables': {
    goal: ['You will store values under names, change them, and choose names that Python accepts and people understand.', 'ستخزّن القيم تحت أسماء وتغيّرها، وتختار أسماء تقبلها بايثون ويفهمها الناس.'],
    blocks: [
      h('Variables', 'المتغيرات'),
      p('A [[variable|variable]] is a name for a value. You make one by writing the name, a single `=`, and the value. Watch the right-hand panel while you step through this program.', '[[variable|المتغيّر]] اسم لقيمة. تنشئه بكتابة الاسم ثم `=` واحدة ثم القيمة. راقب لوحة المتغيرات وأنت تتقدم في هذا البرنامج خطوة بخطوة.'),
      trace('py-variables', 'python', `
name = "Taha"
age = 20
print(name, "is", age)
age = 21
print(name, "is", age)
`, {
        notes: {
          1: ['The text `"Taha"` is stored, and `name` now stands for it.', 'يُخزَّن النص `"Taha"` ويصبح `name` دالًا عليه.'],
          2: ['A second name, for a number this time. No quotation marks, so it is a number and not text.', 'اسم ثانٍ لعدد هذه المرة. لا توجد علامتا اقتباس، فهو عدد وليس نصًا.'],
          3: ['Python looks up both names and prints what they stand for.', 'تبحث بايثون عن الاسمين وتطبع ما يدلان عليه.'],
          4: ['The name exists already, so it simply gets a new value. The old 20 is no longer needed.', 'الاسم موجود مسبقًا، فيحصل ببساطة على قيمة جديدة، ولم تعد القيمة القديمة 20 مطلوبة.'],
          5: ['The same line as before, with a different result. That is what variables are for.', 'السطر نفسه كما في السابق لكن بنتيجة مختلفة. لهذا وُجدت المتغيرات.'],
        },
      }),
      p('The `=` is an order, not a statement of fact: **work out the right side, then give the result this name**. Read `age = 21` as “age becomes 21”.', 'العلامة `=` أمر وليست حقيقة: **احسب الطرف الأيمن ثم أعطِ الناتج هذا الاسم**. اقرأ `age = 21` هكذا: «age تصبح 21».'),
      p('A name has to exist before you use it. Python reads from top to bottom and does not look ahead:', 'يجب أن يوجد الاسم قبل استخدامه. تقرأ بايثون من الأعلى إلى الأسفل ولا تنظر إلى الأمام:'),
      py(`
print(city)
city = "Cairo"
`, '', {
        err: "NameError: name 'city' is not defined",
        notes: { 1: ['At this moment nobody has said what `city` is.', 'في هذه اللحظة لم يحدد أحد ما هو `city`.'] },
      }),
      like('In Python a name is like a luggage tag tied to a value. `b = a` ties a second tag to the same value. Writing `a = 5` afterwards unties the tag `a` and ties it to 5. The tag `b` stays where it was.', 'الاسم في بايثون مثل بطاقة أمتعة مربوطة بقيمة. السطر `b = a` يربط بطاقة ثانية بالقيمة نفسها. وإذا كتبت بعد ذلك `a = 5` تُفك البطاقة `a` وتُربط بـ 5، أما البطاقة `b` فتبقى مكانها.'),
      ex(fill('python', ['A ticket costs 12 and there are 3 people. Complete the program so that it prints 36.', 'سعر التذكرة 12 وعدد الأشخاص 3. أكمل البرنامج ليطبع 36.'], `
ticket = 12
people = 3
total = ticket * ⟦0⟧
print(⟦1⟧)
`, [
        [['people', '3'], ['The name `people` stands for 3. Using the name instead of the number means the line stays right when more people come.', 'الاسم `people` يدل على 3. استخدام الاسم بدل العدد يعني أن السطر يبقى صحيحًا إذا زاد عدد الأشخاص.']],
        ['total', ['`total` holds the result of the line above. In quotation marks it would print the word “total”.', '`total` يحمل ناتج السطر السابق. ولو وضعته بين علامتي اقتباس لطُبعت الكلمة “total”.']],
      ], '36')),

      h('Naming conventions', 'قواعد التسمية'),
      p('Some rules are strict. If you break them, the program does not run:', 'بعض القواعد صارمة، وإذا خالفتها لا يعمل البرنامج:'),
      ul(
        ['Only letters, digits and the underscore `_`. No spaces, no hyphen: `user-name` would mean “user minus name”.', 'حروف وأرقام والشرطة السفلية `_` فقط. لا مسافات ولا شرطة عادية: `user-name` تعني «user ناقص name».'],
        ['The first character must not be a digit: `player2` is fine, `2player` is not.', 'لا يجوز أن يكون الحرف الأول رقمًا: `player2` مقبول و`2player` مرفوض.'],
        ['The 35 reserved words, such as `if`, `for` and `class`, are taken.', 'الكلمات المحجوزة الـ 35 مثل `if` و`for` و`class` غير متاحة.'],
        ['Capital and small letters are different. `Age` and `age` are two variables.', 'الأحرف الكبيرة والصغيرة مختلفة. `Age` و`age` متغيران اثنان.'],
      ),
      p('Other rules are agreements between people, written down in a guide called **PEP 8**. Python programmers write variables in small letters and join words with underscores: `first_name`. This style is called snake_case.', 'وهناك قواعد أخرى هي اتفاق بين الناس، مكتوبة في دليل اسمه **PEP 8**. يكتب مبرمجو بايثون المتغيرات بحروف صغيرة ويربطون الكلمات بالشرطة السفلية: `first_name`. يسمى هذا الأسلوب snake_case.'),
      ex(sort(
        ['What do you think of these names?', 'ما رأيك في هذه الأسماء؟'],
        [['Good', 'جيد'], ['Works, but poor style', 'يعمل لكن أسلوبه ضعيف'], ['Python refuses it', 'ترفضه بايثون']],
        [
          ['max_speed', 0, ['Small letters, an underscore, and a clear meaning.', 'حروف صغيرة وشرطة سفلية ومعنى واضح.']],
          ['mxspd', 1, ['Allowed, but it is a riddle for everybody who reads it.', 'مسموح، لكنه لغز لكل من يقرؤه.']],
          ['2nd_place', 2, ['It begins with a digit. `second_place` would be fine.', 'يبدأ برقم. الاسم `second_place` مناسب.']],
          ['email_address', 0, ['Says exactly what is inside.', 'يقول بالضبط ما بداخله.']],
          ['class', 2, ['A reserved word. You will use it to build your own kinds of objects.', 'كلمة محجوزة ستستخدمها لبناء أنواعك الخاصة من الكائنات.']],
          ['TotalPrice', 1, ['It runs. But this style is used for classes, so readers are misled.', 'يعمل، لكن هذا الأسلوب مخصص للأصناف فيضلّل القارئ.']],
        ],
      )),

      h('Constants and naming conventions', 'الثوابت وطريقة تسميتها'),
      p('Some values are meant to stay the same while the program runs: the number of days in a week, a tax rate, the maximum number of players. Such a value is called a [[constant|constant]].', 'بعض القيم يُراد لها أن تبقى ثابتة طوال عمل البرنامج: عدد أيام الأسبوع، أو نسبة الضريبة، أو أكبر عدد من اللاعبين. تسمى هذه القيمة [[constant|ثابتًا]].'),
      py(`
DAYS_PER_WEEK = 7
weeks = 4
print(weeks * DAYS_PER_WEEK)
`, '28'),
      p('The capital letters are a **message to people**: please do not change this. Python itself does not protect it. Writing `DAYS_PER_WEEK = 8` further down would work without any complaint. (Java is different here. It has the word `final`, and the compiler enforces it.)', 'الحروف الكبيرة **رسالة إلى البشر**: من فضلك لا تغيّر هذا. أما بايثون نفسها فلا تحميه. لو كتبت `DAYS_PER_WEEK = 8` في الأسفل لعمل دون أي اعتراض. (جافا مختلفة هنا: فيها الكلمة `final` ويفرضها المترجم.)'),
      p('Why bother? Because `price * 1.19` makes the reader wonder what 1.19 is, while `price * TAX_FACTOR` explains itself. And when the tax changes, you change a single line.', 'لماذا نهتم؟ لأن `price * 1.19` تجعل القارئ يتساءل ما معنى 1.19، أما `price * TAX_FACTOR` فتشرح نفسها. وعندما تتغير الضريبة تعدّل سطرًا واحدًا فقط.'),
    ],
    check: [
      predict('python', `
x = 4
y = x + 1
x = 10
print(x, y)
`, '10 5', ['`y` was worked out when `x` was still 4. Changing `x` later does not calculate `y` again.', 'حُسبت `y` عندما كانت `x` ما زالت 4. وتغيير `x` لاحقًا لا يعيد حساب `y`.']),
      bug('python', ['This program stops with a NameError. Which line must be corrected so that it prints 90?', 'يتوقف هذا البرنامج بخطأ NameError. أي سطر يجب تصحيحه ليطبع 90؟'], `
hourly_wage = 15
hours = 6
print(hourly_wages * hours)
`, 3, 'print(hourly_wage * hours)', '90', ['Line 1 creates `hourly_wage`, line 3 asks for `hourly_wages`. One extra letter, and it is another name.', 'السطر 1 ينشئ `hourly_wage` والسطر 3 يطلب `hourly_wages`. حرف زائد واحد يجعله اسمًا آخر.']),
      mcq(['Somewhere in a program you read `MAX_LOGIN_ATTEMPTS = 3`. What do the capital letters tell you?', 'قرأت في برنامج `MAX_LOGIN_ATTEMPTS = 3`. ماذا تخبرك الحروف الكبيرة؟'], [
        yes(['The author asks you not to change it while the program runs', 'يطلب منك الكاتب عدم تغييرها أثناء عمل البرنامج'], ['It is a convention between people. Everybody who knows Python understands it.', 'هذا اصطلاح بين الناس يفهمه كل من يعرف بايثون.']),
        no(['Python makes it impossible to change', 'تجعل بايثون تغييرها مستحيلًا'], ['Python does not enforce anything here. Only the agreement protects the value.', 'لا تفرض بايثون شيئًا هنا، ولا يحمي القيمة إلا الاتفاق.']),
        no(['It is text and not a number', 'أنها نص وليست عددًا'], ['The kind of value is decided by the right side. 3 is a number.', 'يحدد الطرف الأيمن نوع القيمة، و3 عدد.']),
      ]),
    ],
    src: ['py-intro', 'py-naming', 'py-pep8'],
  },

  'py-types': {
    goal: ['You will know the four kinds of value that almost every program is made of, and what each of them can do.', 'ستعرف أنواع القيم الأربعة التي يتكون منها كل برنامج تقريبًا، وما يستطيعه كل نوع.'],
    blocks: [
      p('Every value in Python has a [[type|type]]. The type decides what may be done with it. Numbers can be multiplied, text can be turned into capital letters, but not the other way round.', 'لكل قيمة في بايثون [[type|نوع]]، والنوع يحدد ما يمكن فعله بها. الأعداد يمكن ضربها، والنصوص يمكن تحويلها إلى حروف كبيرة، وليس العكس.'),
      h('Integers', 'الأعداد الصحيحة'),
      p('An [[integer|integer]], in Python `int`, is a whole number: 5, 0, −12. It can be as large as you like. For long numbers you may use underscores to make them easier to read; Python ignores them.', '[[integer|العدد الصحيح]]، واسمه في بايثون `int`، عدد بلا كسور: 5 أو 0 أو ‎−12. ويمكن أن يكون كبيرًا كما تشاء. ولتسهيل قراءة الأعداد الطويلة يمكنك وضع شرطات سفلية تتجاهلها بايثون.'),
      py(`
students = 32
population = 8_300_000_000
print(students - 2)
print(population + 1)
`, '30\n8300000001'),

      h('Floats', 'الأعداد العشرية'),
      p('A [[float|float]] is a number with a decimal point: 3.5, 0.25, −1.0. Write a point, not a comma. Dividing with `/` always gives a float, even when the result is a round number.', '[[float|العدد العشري (float)]] عدد فيه فاصلة عشرية: 3.5 أو 0.25 أو ‎−1.0. اكتبها نقطة لا فاصلة. والقسمة بـ `/` تعطي دائمًا عددًا عشريًا حتى لو كان الناتج عددًا كاملًا.'),
      py(`
print(7 / 2)
print(6 / 2)
print(0.1 + 0.2)
print(round(0.1 + 0.2, 2))
`, '3.5\n3.0\n0.30000000000000004\n0.3', {
        notes: {
          2: ['`3.0`, not `3`. The point shows that this is a float.', '`3.0` وليس `3`. النقطة تدل على أنه عدد عشري.'],
          3: ['Not a bug in Python. See below.', 'ليس خطأ في بايثون. اقرأ الشرح بالأسفل.'],
          4: ['`round(number, 2)` rounds to two places after the point.', '`round(number, 2)` تقرّب إلى منزلتين بعد الفاصلة.'],
        },
      }),
      p('Why is `0.1 + 0.2` not exactly `0.3`? The computer stores floats in binary, and 0.1 has no exact form there. It is the same problem you have when you write 1/3 as 0.3333: at some point you must stop. The difference is tiny. In your first programs it matters in only two situations: when you test two floats for equality, and when you handle money.', 'لماذا لا يساوي `0.1 + 0.2` القيمة `0.3` تمامًا؟ لأن الحاسوب يخزّن الأعداد العشرية بالنظام الثنائي، وليس للعدد 0.1 صورة دقيقة فيه. إنها المشكلة نفسها عندما تكتب 1/3 على شكل 0.3333: لا بد أن تتوقف في مكان ما. الفرق ضئيل جدًا، ولا يهم في برامجك الأولى إلا في حالتين: عند اختبار تساوي عددين عشريين، وعند التعامل مع المال.'),
      tip('For money, count in cents and use whole numbers. 4.99 becomes 499, and every sum is exact.', 'في الحسابات المالية احسب بالسنتات واستخدم أعدادًا صحيحة. يصبح 4.99 هو 499 ويكون كل مجموع دقيقًا.'),

      h('Strings', 'النصوص'),
      p('A [[string|string]], in Python `str`, is a piece of text between quotation marks. It can be one letter, a whole book, or empty: `""`.', '[[string|النص (string)]]، واسمه في بايثون `str`، قطعة نص بين علامتي اقتباس. قد يكون حرفًا واحدًا أو كتابًا كاملًا أو فارغًا: `""`.'),
      py(`
first = "Lina"
last = "Haddad"
print(first + " " + last)
print("ha" * 3)
print(len(first))
print("Line one\\nLine two")
`, 'Lina Haddad\nhahaha\n4\nLine one\nLine two', {
        notes: {
          3: ['Between texts, `+` means “join”. The space in the middle has to be added by hand.', 'بين النصوص تعني `+` «اربط». ويجب إضافة المسافة في الوسط بنفسك.'],
          4: ['A text times a number repeats the text.', 'ضرب نص في عدد يكرر النص.'],
          5: ['`len` counts the characters.', '`len` تعدّ الحروف.'],
          6: ['`\\n` inside a text means “new line here”.', '`\\n` داخل النص تعني «سطر جديد هنا».'],
        },
      }),
      ex(predict('python', `
print("3" + "4")
print(3 + 4)
`, '34\n7', ['With quotation marks these are two texts, and `+` joins them. Without quotation marks they are numbers, and `+` adds them. The same sign does a different job for each type.', 'مع علامات الاقتباس هما نصان فتربطهما `+`. ومن دونها هما عددان فتجمعهما `+`. الرمز نفسه يؤدي عملًا مختلفًا لكل نوع.'])),

      h('Booleans', 'القيم المنطقية'),
      p('A [[boolean|boolean]], in Python `bool`, has only two possible values: `True` and `False`. Both begin with a capital letter and have no quotation marks. You usually get one as the answer to a question:', '[[boolean|القيمة المنطقية]]، واسمها في بايثون `bool`، لها قيمتان ممكنتان فقط: `True` (صحيح) و`False` (خطأ). كلتاهما تبدأ بحرف كبير وبلا علامات اقتباس. وغالبًا تحصل عليها جوابًا عن سؤال:'),
      py(`
age = 20
is_adult = age >= 18
print(is_adult)
print(5 > 9)
`, 'True\nFalse', {
        notes: {
          2: ['Python answers the question “is age at least 18?” and stores the answer.', 'تجيب بايثون عن السؤال «هل العمر 18 على الأقل؟» وتخزّن الجواب.'],
        },
      }),
      p('The name honours George Boole, who described the mathematics of true and false in the 19th century. Every decision a program makes comes down to such a value.', 'سُمّيت نسبة إلى George Boole الذي وصف رياضيات الصواب والخطأ في القرن التاسع عشر. وكل قرار يتخذه برنامج يعود في النهاية إلى قيمة كهذه.'),
      ex(sort(
        ['Which type is it?', 'ما نوع هذه القيمة؟'],
        ['int', 'float', 'str', 'bool'].map((t) => [t, t] as const),
        [
          ['42', 0, ['A whole number without a point.', 'عدد صحيح بلا فاصلة عشرية.']],
          ['42.0', 1, ['The point makes it a float, although the value is the same.', 'النقطة تجعله عددًا عشريًا مع أن القيمة نفسها.']],
          ['"42"', 2, ['Quotation marks: two characters, a 4 and a 2. You cannot calculate with it.', 'علامتا اقتباس: حرفان هما 4 و2، ولا يمكن الحساب بهما.']],
          ['True', 3, ['One of the two boolean values.', 'إحدى القيمتين المنطقيتين.']],
          ['"True"', 2, ['A text of four letters that only looks like a boolean.', 'نص من أربعة حروف يشبه القيمة المنطقية فقط.']],
          ['-7', 0, ['Negative whole numbers are integers too.', 'الأعداد الصحيحة السالبة أعداد صحيحة أيضًا.']],
        ],
      )),
    ],
    check: [
      mcq(['A programmer tests `0.1 + 0.2 == 0.3` and gets `False`. What is the best explanation?', 'اختبر مبرمج `0.1 + 0.2 == 0.3` فحصل على `False`. ما أفضل تفسير؟'], [
        no(['Python cannot add', 'لا تجيد بايثون الجمع'], ['Almost every language gives the same result, Java too, because the processor stores floats this way.', 'تعطي كل اللغات تقريبًا النتيجة نفسها، ومنها جافا، لأن المعالج يخزّن الأعداد العشرية بهذه الطريقة.']),
        yes(['Floats are stored in binary, with a tiny rounding error', 'تُخزَّن الأعداد العشرية بالنظام الثنائي مع خطأ تقريب ضئيل'], ['So compare floats only after rounding, or check whether the difference is very small.', 'لذلك قارن الأعداد العشرية بعد التقريب فقط، أو تحقق من أن الفرق صغير جدًا.']),
        no(['`==` only works with text', '`==` تعمل مع النصوص فقط'], ['It compares values of every type.', 'تقارن القيم من كل الأنواع.']),
      ]),
      predict('python', `
print("no" * 2 + "yes")
`, 'nonoyes', ['Repeating comes first, as multiplication does with numbers: `"nono"`. Then `"yes"` is joined on.', 'يأتي التكرار أولًا كما في ضرب الأعداد: `"nono"`، ثم يُربط به `"yes"`.']),
      mcq(['Which line stores a boolean?', 'أي سطر يخزّن قيمة منطقية؟'], [
        no('ready = "True"', ['The quotation marks make it a text.', 'علامتا الاقتباس تجعلانه نصًا.']),
        no('ready = true', ['In Python the word begins with a capital letter. `true` would be a NameError. (Java writes it small.)', 'تبدأ الكلمة في بايثون بحرف كبير، و`true` تسبب NameError. (جافا تكتبها بحرف صغير.)']),
        yes('ready = 3 < 10', ['A comparison always gives `True` or `False`. Here it is `True`.', 'المقارنة تعطي دائمًا `True` أو `False`، وهي هنا `True`.']),
      ]),
    ],
    src: ['py-intro', 'py-types-ref', 'py-float'],
  },

  'py-conversion': {
    goal: ['You will find out what type a value has and turn one type into another, for example the text "42" into the number 42.', 'ستعرف كيف تكتشف نوع القيمة، وكيف تحوّل نوعًا إلى آخر، مثل تحويل النص "42" إلى العدد 42.'],
    blocks: [
      h('Type checking', 'فحص النوع'),
      p('When a program behaves strangely, the reason is often that a value is not of the type you believed. `type` tells you the truth:', 'عندما يتصرف برنامج بغرابة يكون السبب غالبًا أن نوع القيمة ليس ما ظننته. الدالة `type` تخبرك بالحقيقة:'),
      py(`
print(type(42))
print(type(4.2))
print(type("42"))
print(type(True))
`, "<class 'int'>\n<class 'float'>\n<class 'str'>\n<class 'bool'>"),
      p('To ask a yes-or-no question, use `isinstance(value, type)`. It answers with a [[boolean|boolean]], so a program can act on it.', 'ولطرح سؤال جوابه نعم أو لا استخدم `isinstance(value, type)`. تجيب بقيمة [[boolean|منطقية]] يستطيع البرنامج أن يبني عليها قراره.'),
      py(`
answer = "42"
print(isinstance(answer, int))
print(isinstance(answer, str))
`, 'False\nTrue'),
      p('Python does not guess what you mean when the types do not match. It stops:', 'لا تخمّن بايثون ما تقصده عندما لا تتوافق الأنواع، بل تتوقف:'),
      py(`
apples = 3
print("I have " + apples)
`, '', {
        err: 'TypeError: can only concatenate str (not "int") to str',
        notes: { 2: ['On the left of `+` is a text, on the right a number. Join or add? Python refuses to choose. “Concatenate” means “join texts together”.', 'على يسار `+` نص وعلى يمينها عدد. هل نربط أم نجمع؟ ترفض بايثون أن تختار. كلمة concatenate تعني «ربط النصوص معًا».'] },
      }),

      h('Type conversion', 'تحويل النوع'),
      p('Four functions have the same names as the types. Each takes a value and gives back a new one of its own type. The original value does not change.', 'هناك أربع دوال لها أسماء الأنواع نفسها. تأخذ كل منها قيمة وتعيد قيمة جديدة من نوعها، ولا تتغير القيمة الأصلية.'),
      table(
        [['Function', 'الدالة'], ['Example', 'مثال'], ['Result', 'الناتج'], ['Remember', 'تذكّر']],
        ['int', 'int("42")', '42', ['The text may contain only a whole number.', 'يجب أن يحتوي النص على عدد صحيح فقط.']],
        ['int', 'int(3.9)', '3', ['Cuts off the decimals. It does not round!', 'تحذف الكسور ولا تقرّب!']],
        ['float', 'float("2.5")', '2.5', ['Accepts whole numbers too: `float("2")` gives `2.0`.', 'تقبل الأعداد الصحيحة أيضًا: `float("2")` تعطي `2.0`.']],
        ['str', 'str(3)', "'3'", ['Works with every value.', 'تعمل مع كل القيم.']],
        ['bool', 'bool(0)', 'False', ['Zero and empty things become `False`, everything else `True`.', 'الصفر والأشياء الفارغة تصبح `False` وكل ما عداها `True`.']],
      ),
      vis('convert'),
      p('With a conversion the program from above works:', 'مع التحويل يعمل البرنامج السابق:'),
      py(`
apples = 3
print("I have " + str(apples))

text = "15"
number = int(text)
print(number + 1)
`, 'I have 3\n16'),
      warn('`int("3.5")` and `int("three")` stop the program with a `ValueError`. The type is right, but the content cannot be read as a whole number. You will learn to catch such errors in module 10.', '`int("3.5")` و`int("three")` توقفان البرنامج بخطأ `ValueError`. النوع صحيح لكن لا يمكن قراءة المحتوى كعدد صحيح. ستتعلم التقاط هذه الأخطاء في الوحدة 10.'),
      ex(write('python', ['Two numbers arrive as text. Print their sum, 12. The start program prints 75. Why?', 'وصل عددان على شكل نص. اطبع مجموعهما وهو 12. البرنامج المبدئي يطبع 75. لماذا؟'], `
a = "7"
b = "5"
print(a + b)
`, `
a = "7"
b = "5"
print(int(a) + int(b))
`, '12', ['Turn each text into a number before the `+` sees it.', 'حوّل كل نص إلى عدد قبل أن تصل إليه `+`.'], ['`"7" + "5"` joins two texts to `"75"`. After `int`, the `+` stands between two numbers and adds them.', '`"7" + "5"` تربط نصين فينتج `"75"`. بعد `int` تقف `+` بين عددين فتجمعهما.'])),
      reveal(['A trap: what is `bool("False")`?', 'فخ: ما قيمة `bool("False")`؟'], ['`True`! The text `"False"` is not empty, and only the empty text `""` becomes `False`. `bool` does not read what the text says. To check an answer, compare it: `answer == "yes"`.', 'الجواب `True`! النص `"False"` ليس فارغًا، ولا يصبح `False` إلا النص الفارغ `""`. لا تقرأ `bool` معنى النص. للتحقق من جواب قارنه هكذا: `answer == "yes"`.']),
      adv('Python does convert between numbers by itself. In `2 + 0.5` the 2 becomes `2.0` first, because nothing is lost that way. It never does this between text and numbers.', 'تحوّل بايثون بين الأعداد من تلقاء نفسها. في `2 + 0.5` يصبح 2 أولًا `2.0` لأن ذلك لا يضيّع شيئًا. لكنها لا تفعل ذلك أبدًا بين النصوص والأعداد.'),
    ],
    check: [
      mcq(['What is `int(9.99)`?', 'ما قيمة `int(9.99)`؟'], [
        yes('9', ['`int` cuts off everything after the point.', 'تحذف `int` كل ما بعد الفاصلة.']),
        no('10', ['That would be `round(9.99)`. `int` does not round.', 'هذه نتيجة `round(9.99)`. الدالة `int` لا تقرّب.']),
        no(['An error', 'خطأ'], ['Errors come from texts such as `int("9.99")`. A float like this one is simply cut off.', 'تأتي الأخطاء من نصوص مثل `int("9.99")`. أما عدد عشري كهذا فتُحذف كسوره ببساطة.']),
      ]),
      bug('python', ['The program should print 35 but fails with a TypeError. Repair the guilty line.', 'يجب أن يطبع البرنامج 35 لكنه يفشل بخطأ TypeError. أصلح السطر المسؤول.'], `
price = 30
shipping = "5"
total = price + shipping
print(total)
`, 2, 'shipping = 5', '35', ['The quotation marks make the shipping cost a text, and a number cannot be added to a text. The real mistake is where the value is created, not where it is used.', 'علامتا الاقتباس تجعلان تكلفة الشحن نصًا، ولا يمكن جمع عدد مع نص. الخطأ الحقيقي حيث أُنشئت القيمة، لا حيث استُخدمت.']),
      predict('python', `
n = "5"
print(n * 3)
print(int(n) * 3)
`, '555\n15', ['First a text is repeated three times. Then the number 5 is multiplied by 3.', 'أولًا يُكرَّر النص ثلاث مرات، ثم يُضرب العدد 5 في 3.']),
    ],
    src: ['py-functions-ref', 'py-types-ref'],
  },
} satisfies LessonFile;
