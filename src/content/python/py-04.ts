import { type LessonFile, adv, bug, ex, fill, h, mcq, no, p, predict, py, reveal, table, tip, trace, ul, warn, write, yes } from '../dsl.ts';

export default {
  'py-input': {
    goal: ['You will write programs that ask questions, wait for an answer and use it.', 'ستكتب برامج تطرح أسئلة وتنتظر الجواب ثم تستخدمه.'],
    blocks: [
      h('input()', 'input()'),
      p('`input` shows a question, waits until the user presses Enter, and hands back what was typed. Store the answer under a name, or it is lost. Run this program and answer it yourself.', '`input` تعرض سؤالًا وتنتظر حتى يضغط المستخدم Enter، ثم تعيد ما كُتب. خزّن الجواب تحت اسم وإلا ضاع. شغّل هذا البرنامج وأجب بنفسك.'),
      py(`
name = input("What is your name? ")
print("Nice to meet you,", name)
`, 'What is your name? ‹Omar›\nNice to meet you, Omar', {
        stdin: ['Omar'],
        notes: { 1: ['The space before the closing quotation mark keeps the question and the answer apart on the screen.', 'المسافة قبل علامة الاقتباس الأخيرة تفصل السؤال عن الجواب على الشاشة.'] },
      }),
      warn('What comes back is **always text**, even if the user types a number. Whoever types 20 gives you `"20"`. To calculate, convert it first.', 'ما يعود هو **نص دائمًا** حتى لو كتب المستخدم عددًا. من يكتب 20 يعطيك `"20"`. إذا أردت الحساب فحوّله أولًا.'),
      trace('py-input', 'python', `
text = input("How old are you? ")
age = int(text)
print("Next year:", age + 1)
`, {
        stdin: ['20'],
        notes: {
          1: ['The answer arrives as text. Look at the quotation marks around it in the panel.', 'يصل الجواب على شكل نص. انظر إلى علامتي الاقتباس حوله في اللوحة.'],
          2: ['`int` makes a number out of it. Now the quotation marks are gone.', '`int` تصنع منه عددًا، فتختفي علامتا الاقتباس.'],
          3: ['With a number, `+ 1` means what you expect.', 'مع العدد تعني `+ 1` ما تتوقعه.'],
        },
      }),
      p('Most people write both steps in one line: `age = int(input("How old are you? "))`. Read it from the inside out: first ask, then convert, then store.', 'يكتب معظم الناس الخطوتين في سطر واحد: `age = int(input("How old are you? "))`. اقرأه من الداخل إلى الخارج: اسأل أولًا، ثم حوّل، ثم خزّن.'),
      ex(bug('python', ['The user types 20 and the program should answer 21. Instead it stops with a TypeError. Repair the line that causes it.', 'يكتب المستخدم 20 ويجب أن يجيب البرنامج 21، لكنه يتوقف بخطأ TypeError. أصلح السطر المسبب.'], `
age = input("Age? ")
older = age + 1
print(older)
`, 1, 'age = int(input("Age? "))', 'Age? ‹20›\n21', ['The error shows up in line 2, but its cause is line 1: `age` is the text `"20"`. Converting at the moment of asking makes everything after it right.', 'يظهر الخطأ في السطر 2 لكن سببه السطر 1: `age` هو النص `"20"`. التحويل لحظة السؤال يجعل كل ما بعده صحيحًا.'], ['20'])),

      h('print()', 'print()'),
      p('You have used `print` since the first lesson. Two small settings give you more control. `sep` is what goes **between** the values (normally a space). `end` is what goes **after** the last one (normally a new line).', 'تستخدم `print` منذ الدرس الأول. هناك إعدادان صغيران يمنحانك تحكمًا أكبر. `sep` هو ما يوضع **بين** القيم (وهو مسافة عادة)، و`end` هو ما يوضع **بعد** آخر قيمة (وهو سطر جديد عادة).'),
      py(`
print(2026, 12, 25, sep="-")
print("Loading", end="...")
print("done")
`, '2026-12-25\nLoading...done', {
        notes: {
          1: ['A hyphen between the values, and no spaces.', 'شرطة بين القيم ودون مسافات.'],
          2: ['No new line at the end, so the next `print` continues right here.', 'لا سطر جديد في النهاية، فتكمل `print` التالية من هنا مباشرة.'],
        },
      }),

      h('User interaction', 'التفاعل مع المستخدم'),
      p('A program that talks to people should be easy to talk to. Three habits make the difference:', 'البرنامج الذي يخاطب الناس يجب أن يكون التخاطب معه سهلًا. ثلاث عادات تصنع الفرق:'),
      ul(
        ['**Say what you want.** “Distance in km: ” is better than “Enter value: ”.', '**قل ما تريده.** العبارة “Distance in km: ” أفضل من “Enter value: ”.'],
        ['**Convert at once.** Turn the answer into the right type in the same line in which you ask.', '**حوّل فورًا.** حوّل الجواب إلى النوع الصحيح في السطر الذي تسأل فيه.'],
        ['**Answer in full sentences.** “You pay 33.0” tells more than “33.0”.', '**أجب بجملة كاملة.** “You pay 33.0” أوضح من “33.0”.'],
      ),
      py(`
print("Tip calculator")
bill = float(input("Bill in euros: "))
percent = int(input("Tip in percent: "))
tip = bill * percent / 100
print("Tip:", tip)
print("You pay", bill + tip, "euros")
`, 'Tip calculator\nBill in euros: ‹30›\nTip in percent: ‹10›\nTip: 3.0\nYou pay 33.0 euros', {
        stdin: ['30', '10'],
        notes: {
          2: ['`float`, because a bill can be 29.90.', '`float` لأن الفاتورة قد تكون 29.90.'],
          4: ['Input, processing, output: here is the processing.', 'إدخال ثم معالجة ثم إخراج: هذه هي المعالجة.'],
        },
      }),
      reveal(['What happens if the user types “thirty”?', 'ماذا يحدث إذا كتب المستخدم “thirty”؟'], ['`float("thirty")` fails with a `ValueError`, and the program ends. For your first programs that is fine. In module 10 you will learn to catch the error and ask again.', 'تفشل `float("thirty")` بخطأ `ValueError` وينتهي البرنامج. لا بأس بذلك في برامجك الأولى. ستتعلم في الوحدة 10 كيف تلتقط الخطأ وتسأل من جديد.']),
      ex(write('python', ['Ask for the width and the height of a room in metres and print the area. The user types 4 and 5.', 'اسأل عن عرض غرفة وطولها بالمتر واطبع المساحة. سيكتب المستخدم 4 ثم 5.'], `
width = int(input("Width: "))
`, `
width = int(input("Width: "))
height = int(input("Height: "))
print("Area:", width * height)
`, 'Width: ‹4›\nHeight: ‹5›\nArea: 20', ['Ask with `"Height: "`, then print `"Area:"` and the product, separated by a comma.', 'اسأل بـ `"Height: "` ثم اطبع `"Area:"` والناتج وبينهما فاصلة.'], ['Two questions, two conversions, one multiplication. Without `int`, Python would try to multiply two texts and stop.', 'سؤالان وتحويلان وعملية ضرب واحدة. ومن دون `int` ستحاول بايثون ضرب نصين فتتوقف.'], ['4', '5'])),
    ],
    check: [
      mcq(['The user types 5 at `n = input("Number: ")`. What does `print(n * 2)` show?', 'يكتب المستخدم 5 عند `n = input("Number: ")`. ماذا تعرض `print(n * 2)`؟'], [
        no('10', ['For that, `n` would have to be a number. `input` always gives text.', 'لذلك يجب أن يكون `n` عددًا، لكن `input` تعطي نصًا دائمًا.']),
        yes('55', ['`n` is the text `"5"`, and a text times 2 is repeated. No error, just a wrong answer: a logical error.', '`n` هو النص `"5"`، وضرب النص في 2 يكرره. لا يوجد خطأ، بل جواب غير صحيح: خطأ منطقي.']),
        no(['An error message', 'رسالة خطأ'], ['`"5" * 2` is allowed. `"5" + 2` would be an error.', '`"5" * 2` مسموح. أما `"5" + 2` فخطأ.']),
      ]),
      predict('python', `
print("a", "b", "c", sep="+")
print("x", end="")
print("y")
`, 'a+b+c\nxy', ['`sep` stands between the values. `end=""` leaves out the new line, so `y` lands directly behind `x`.', '`sep` توضع بين القيم. و`end=""` تلغي السطر الجديد، فتأتي `y` بعد `x` مباشرة.']),
      mcq(['Which question is best for a program that wants a temperature?', 'أي سؤال هو الأفضل لبرنامج يريد درجة حرارة؟'], [
        no('input("?")', ['The user has no idea what is expected.', 'لا يعرف المستخدم ما المطلوب منه.']),
        no('input("Enter temperature")', ['Better, but Celsius or Fahrenheit? And the answer sticks to the question because the space is missing.', 'أفضل، لكن هل هي مئوية أم فهرنهايت؟ كما يلتصق الجواب بالسؤال لغياب المسافة.']),
        yes('input("Temperature in °C: ")', ['It names the quantity and the unit, and the space makes it readable.', 'يذكر المقدار والوحدة، والمسافة تجعله مقروءًا.']),
      ]),
    ],
    src: ['py-functions-ref', 'py-io'],
  },

  'py-fstrings': {
    goal: ['You will put values into the middle of a sentence and print prices, percentages and neat columns.', 'ستضع القيم داخل الجمل، وتطبع الأسعار والنسب المئوية والأعمدة المرتبة.'],
    blocks: [
      h('Formatting strings', 'تنسيق النصوص'),
      p('Suppose the output should be: `Lina, 20, pays 7.50 euros.` With what you know so far that becomes tedious:', 'لنفترض أن الإخراج المطلوب هو: `Lina, 20, pays 7.50 euros.` بما تعرفه حتى الآن يصبح الأمر مزعجًا:'),
      py(`
name = "Lina"
age = 20
price = 7.5
print(name + ", " + str(age) + ", pays " + str(price) + " euros.")
`, 'Lina, 20, pays 7.5 euros.', {
        notes: { 4: ['Four plus signs, two conversions, spaces to think of, and still the price has only one decimal.', 'أربع علامات زائد وتحويلان ومسافات يجب تذكرها، ومع ذلك يظهر السعر بمنزلة عشرية واحدة.'] },
      }),
      p('**Formatting** means: write the sentence once with gaps, and let Python fill the gaps in the right form. There have been several ways to do this. In older code you will see `"%s pays" % name` and `"{} pays".format(name)`. Both still work. For new programs use the third and most readable way:', '**التنسيق** يعني: اكتب الجملة مرة واحدة وفيها فراغات، ودع بايثون تملأ الفراغات بالشكل المناسب. توجد عدة طرق لذلك. سترى في الشيفرة القديمة `"%s pays" % name` و`"{} pays".format(name)`، وما زالتا تعملان. أما في البرامج الجديدة فاستخدم الطريقة الثالثة وهي الأوضح:'),

      h('f-strings', 'نصوص f'),
      p('Put an `f` in front of the opening quotation mark. Everything in curly brackets `{ }` is then worked out and placed into the text.', 'ضع الحرف `f` قبل علامة الاقتباس الأولى. عندئذ يُحسب كل ما بين القوسين المعقوفين `{ }` ويوضع داخل النص.'),
      py(`
name = "Lina"
age = 20
price = 7.5
print(f"{name}, {age}, pays {price:.2f} euros.")
print(f"In ten years {name} will be {age + 10}.")
`, 'Lina, 20, pays 7.50 euros.\nIn ten years Lina will be 30.', {
        notes: {
          4: ['`{name}` is replaced by the value. No `str`, no plus signs. `:.2f` means: two places after the point.', 'تُستبدل `{name}` بالقيمة، دون `str` ودون علامات زائد. و`:.2f` تعني: منزلتان بعد الفاصلة.'],
          5: ['A whole calculation may stand in the brackets.', 'يمكن وضع عملية حسابية كاملة بين القوسين.'],
        },
      }),
      warn('Forget the `f`, and Python prints the curly brackets as they are: `{name}, {age}, pays …`. No error message will tell you.', 'إذا نسيت الحرف `f` فستطبع بايثون الأقواس كما هي: `{name}, {age}, pays …`، ولن تنبهك أي رسالة خطأ.'),
      ex(fill('python', ['Complete the line so that it prints `Omar has 3 cats`.', 'أكمل السطر ليطبع `Omar has 3 cats`.'], `
owner = "Omar"
cats = 3
print(⟦0⟧"{owner} has {⟦1⟧} cats")
`, [
        [['f', 'F'], ['The letter `f` switches on the curly brackets.', 'الحرف `f` هو ما يفعّل الأقواس المعقوفة.']],
        [['cats', '3'], ['Inside the brackets stands the name of the variable, without quotation marks.', 'يوضع داخل القوسين اسم المتغير دون علامات اقتباس.']],
      ], 'Omar has 3 cats')),
      p('After a colon you can say **how** the value should look. These six cover almost everything:', 'بعد النقطتين تستطيع تحديد **شكل** القيمة. هذه الستة تغطي كل شيء تقريبًا:'),
      table(
        [['You write', 'تكتب'], ['Result', 'الناتج'], ['Meaning', 'المعنى']],
        ['{3.14159:.2f}', '3.14', ['two places after the point', 'منزلتان بعد الفاصلة']],
        ['{1234567:,}', '1,234,567', ['commas between the thousands', 'فواصل بين الآلاف']],
        ['{0.256:.1%}', '25.6%', ['as a percentage', 'كنسبة مئوية']],
        ['{7:03}', '007', ['fill up to 3 characters with zeros', 'أكمل حتى 3 خانات بالأصفار']],
        ['{"tea":<8}|', 'tea     |', ['left-aligned, 8 characters wide', 'محاذاة إلى اليسار بعرض 8 خانات']],
        ['{42:>8}|', '      42|', ['right-aligned, 8 characters wide', 'محاذاة إلى اليمين بعرض 8 خانات']],
      ),
      p('Together they make neat columns, without counting spaces by hand:', 'وبها معًا تحصل على أعمدة مرتبة دون عدّ المسافات بنفسك:'),
      py(`
print(f"{'Item':<10}{'Price':>8}")
print(f"{'Tea':<10}{2.5:>8.2f}")
print(f"{'Sandwich':<10}{6.75:>8.2f}")
print(f"{'Total':<10}{2.5 + 6.75:>8.2f}")
`, 'Item         Price\nTea           2.50\nSandwich      6.75\nTotal         9.25', {
        notes: {
          1: ['Inside an f-string with double quotation marks, use single ones for texts.', 'داخل نص f بعلامات اقتباس مزدوجة استخدم المفردة للنصوص.'],
          2: ['First the width, then the number of decimals: 8 characters wide, 2 decimals.', 'العرض أولًا ثم عدد المنازل: بعرض 8 خانات ومنزلتين عشريتين.'],
        },
      }),
      tip('When you hunt a bug, write `print(f"{total = }")`. It prints the name together with the value: `total = 18`.', 'عند البحث عن خطأ اكتب `print(f"{total = }")`. تطبع الاسم مع قيمته: `total = 18`.'),
      ex(write('python', ['Print exactly `Total: 1,250.50 EUR`. Use an f-string and the variable.', 'اطبع بالضبط `Total: 1,250.50 EUR` باستخدام نص f والمتغير.'], `
total = 1250.5
print(f"Total: {total} EUR")
`, `
total = 1250.5
print(f"Total: {total:,.2f} EUR")
`, 'Total: 1,250.50 EUR', ['The comma for thousands comes first, then `.2f`.', 'فاصلة الآلاف أولًا ثم `.2f`.'], ['`:,.2f` combines two wishes: commas between the thousands, and always two decimals. The value in `total` stays 1250.5. Only its appearance changes.', '`:,.2f` تجمع طلبين: فواصل بين الآلاف ومنزلتين عشريتين دائمًا. تبقى قيمة `total` هي 1250.5 ولا يتغير إلا شكلها.'])),
      adv('Since Python 3.12 you may use the same quotation marks inside the curly brackets as outside. In code that must run on older versions, use the other kind.', 'منذ بايثون 3.12 يمكنك استخدام علامات الاقتباس نفسها داخل الأقواس المعقوفة وخارجها. وفي الشيفرة التي يجب أن تعمل على نسخ أقدم استخدم النوع الآخر.'),
    ],
    check: [
      predict('python', `
part = 3
whole = 12
print(f"{part / whole:.0%} done")
`, '25% done', ['3 / 12 is 0.25. The `%` format multiplies by 100 and adds the sign, and `.0` means no decimals.', '3 / 12 تساوي 0.25. تنسيق `%` يضرب في 100 ويضيف الرمز، و`.0` تعني دون منازل عشرية.']),
      mcq(['The program prints `Hello {name}` instead of `Hello Sara`. What is missing?', 'يطبع البرنامج `Hello {name}` بدل `Hello Sara`. ما الناقص؟'], [
        yes(['The `f` before the quotation mark', 'الحرف `f` قبل علامة الاقتباس'], ['Without it, curly brackets are ordinary characters.', 'من دونه تكون الأقواس المعقوفة رموزًا عادية.']),
        no(['Quotation marks around `name`', 'علامتا اقتباس حول `name`'], ['Then the word “name” itself would be printed.', 'عندها ستُطبع الكلمة “name” نفسها.']),
        no(['A conversion with `str(name)`', 'التحويل بـ `str(name)`'], ['f-strings convert values by themselves.', 'تحوّل نصوص f القيم من تلقاء نفسها.']),
      ]),
      mcq(['`price` is 19.999. What does `f"{price:.2f}"` give, and what is `price` afterwards?', 'قيمة `price` هي 19.999. ماذا تعطي `f"{price:.2f}"`، وما قيمة `price` بعدها؟'], [
        yes(['The text 20.00, and `price` is still 19.999', 'النص 20.00، وتبقى `price` 19.999'], ['Formatting rounds what is shown. It creates a new text and leaves the number alone.', 'التنسيق يقرّب المعروض فقط: ينشئ نصًا جديدًا ولا يمس العدد.']),
        no(['The text 19.99, and `price` is still 19.999', 'النص 19.99، وتبقى `price` 19.999'], ['`.2f` rounds, it does not cut off. 19.999 is closer to 20.00.', '`.2f` تقرّب ولا تقطع، و19.999 أقرب إلى 20.00.']),
        no(['The number 20.0, and `price` is now 20.0', 'العدد 20.0، وتصبح `price` 20.0'], ['The result is a text. To change the number itself you would write `price = round(price, 2)`.', 'الناتج نص. ولتغيير العدد نفسه تكتب `price = round(price, 2)`.']),
      ]),
    ],
    src: ['py-io', 'py-types-ref'],
  },
} satisfies LessonFile;
