import { type LessonFile, adv, bug, ex, fill, h, like, mcq, no, order, p, predict, py, reveal, table, tip, trace, ul, vis, warn, write, yes } from '../dsl.ts';

export default {
  'py-for': {
    goal: ['You will repeat work with a single instruction: once for every item in a list, or a fixed number of times.', 'ستكرر العمل بتعليمة واحدة: مرة لكل عنصر في قائمة، أو عددًا محددًا من المرات.'],
    blocks: [
      h('for loops', 'حلقات for'),
      p('Imagine you have to greet 300 guests. Nobody wants to write 300 `print` lines. A [[loop|loop]] lets you write the work once and have it done for each guest.', 'تخيّل أن عليك تحية 300 ضيف. لا أحد يريد كتابة 300 سطر `print`. [[loop|الحلقة]] تتيح لك كتابة العمل مرة واحدة ليُنفَّذ لكل ضيف.'),
      py(`
guests = ["Lina", "Omar", "Sara"]
for guest in guests:
    print("Welcome,", guest)
print("The party can begin.")
`, 'Welcome, Lina\nWelcome, Omar\nWelcome, Sara\nThe party can begin.', {
        notes: {
          1: ['A [[list|list]]: several values in square brackets. You will learn more about lists in the next module.', '[[list|قائمة]]: عدة قيم بين قوسين مربعين. ستتعلم المزيد عن القوائم في الوحدة التالية.'],
          2: ['Take the values one after another. Each time, `guest` stands for the current one.', 'خذ القيم واحدة تلو الأخرى، وفي كل مرة يدل `guest` على القيمة الحالية.'],
          3: ['The indented lines are repeated.', 'الأسطر المزاحة هي التي تتكرر.'],
          4: ['Not indented: runs once, after the loop has finished.', 'سطر غير مزاح: يُنفَّذ مرة واحدة بعد انتهاء الحلقة.'],
        },
      }),
      p('You choose the name after `for`. It is an ordinary variable that gets a new value on every lap. A good habit is the plural for the list and the singular for the item: `for city in cities`.', 'أنت تختار الاسم الذي بعد `for`. هو متغيّر عادي يأخذ قيمة جديدة في كل دورة. ومن العادات الجيدة استخدام صيغة الجمع للقائمة والمفرد للعنصر: `for city in cities`.'),
      p('The most useful pattern of all is **collecting**: prepare a variable before the loop, change it in every lap, and use it afterwards. This is how a sum is built:', 'أكثر الأنماط فائدة هو **التجميع**: جهّز متغيّرًا قبل الحلقة، وغيّره في كل دورة، ثم استخدمه بعدها. هكذا يُبنى المجموع:'),
      trace('py-for-sum', 'python', `
prices = [4, 10, 6]
total = 0
for price in prices:
    total = total + price
print("Total:", total)
`, {
        notes: {
          2: ['Start with an empty purse.', 'ابدأ بمحفظة فارغة.'],
          3: ['The next price is fetched. When there is none left, the loop is over.', 'يُؤخذ السعر التالي، وعندما لا يبقى شيء تنتهي الحلقة.'],
          4: ['The old total plus the current price.', 'المجموع القديم زائد السعر الحالي.'],
          5: ['Only now, after the last lap.', 'الآن فقط، بعد آخر دورة.'],
        },
      }),
      ex(bug('python', ['The program should print 20, but it prints 6. Which line is wrong?', 'يجب أن يطبع البرنامج 20 لكنه يطبع 6. أي سطر خاطئ؟'], `
total = 0
for price in [4, 10, 6]:
    total = price
print(total)
`, 3, '    total = total + price', '20', ['`total = price` forgets everything collected so far and keeps only the last price. To collect, the old value has to appear on the right side too. (`total += price` is the short form.)', '`total = price` تنسى كل ما جُمع وتحتفظ بآخر سعر فقط. للتجميع يجب أن تظهر القيمة القديمة في الطرف الأيمن أيضًا. (الصيغة القصيرة هي `total += price`.)'])),

      h('range()', 'range()'),
      p('If you want to count instead of going through a list, `range` supplies the numbers. `range(5)` gives 0, 1, 2, 3, 4. That is **five** numbers, and the 5 itself is not among them.', 'إذا أردت العدّ بدل المرور على قائمة فإن `range` توفر الأعداد. `range(5)` تعطي 0 و1 و2 و3 و4. هذه **خمسة** أعداد، والعدد 5 نفسه ليس منها.'),
      vis('loop-py'),
      table(
        [['You write', 'تكتب'], ['You get', 'تحصل على'], ['In words', 'بالكلمات']],
        ['range(4)', '0 1 2 3', ['four numbers, starting at 0', 'أربعة أعداد تبدأ من 0']],
        ['range(2, 6)', '2 3 4 5', ['from 2 up to, not including, 6', 'من 2 حتى ما قبل 6']],
        ['range(0, 10, 3)', '0 3 6 9', ['in steps of 3', 'بخطوات من 3']],
        ['range(5, 0, -1)', '5 4 3 2 1', ['backwards', 'إلى الوراء']],
      ),
      reveal(['Why is the last number left out?', 'لماذا يُستبعد العدد الأخير؟'], ['It keeps the arithmetic simple. `range(5)` has exactly 5 numbers. `range(2, 6)` has 6 − 2 = 4 numbers. And `range(0, 5)` followed by `range(5, 10)` covers everything without a gap or an overlap.', 'هذا يبسّط الحساب. `range(5)` فيها 5 أعداد بالضبط، و`range(2, 6)` فيها 6 − 2 = 4 أعداد. كما أن `range(0, 5)` ثم `range(5, 10)` تغطيان كل شيء دون فجوة أو تداخل.']),
      ex(order(
        ['Build a program that prints the 4 times table from 4 to 12.', 'ابنِ برنامجًا يطبع جدول ضرب 4 من 4 إلى 12.'],
        ['number = 4', 'for i in range(1, 4):', '    print(number * i)', 'print("Done")'],
        ['The variable has to exist before the loop uses it. The indented line belongs to the `for`. “Done” without indentation comes once, at the end.', 'يجب أن يوجد المتغير قبل أن تستخدمه الحلقة، والسطر المزاح تابع لـ `for`، أما «Done» غير المزاح فيظهر مرة واحدة في النهاية.'],
        'python', '4\n8\n12\nDone',
      )),
      ex(write('python', ['Add up all whole numbers from 1 to 10 with a loop and print the sum: 55.', 'اجمع كل الأعداد الصحيحة من 1 إلى 10 بحلقة واطبع المجموع: 55.'], `
total = 0
for n in range(10):
    total += n
print(total)
`, `
total = 0
for n in range(1, 11):
    total += n
print(total)
`, '55', ['At the moment the loop runs through 0 to 9. Which start and which stop do you need?', 'تمر الحلقة الآن على الأعداد من 0 إلى 9. ما البداية والنهاية اللتان تحتاجهما؟'], ['To include the 10, the stop has to be 11. Being off by one is so common that it has a name of its own: the off-by-one error.', 'لكي يدخل العدد 10 يجب أن تكون النهاية 11. الخطأ بمقدار واحد شائع إلى درجة أن له اسمًا خاصًا: off-by-one error.'])),
      adv('If you need the position as well as the item, use `enumerate`: `for i, guest in enumerate(guests, start=1):`. And a text can be looped over too: `for letter in "Java":`.', 'إذا احتجت إلى الموضع مع العنصر فاستخدم `enumerate` هكذا: `for i, guest in enumerate(guests, start=1):`. ويمكن المرور على حروف نص أيضًا: `for letter in "Java":`.'),
    ],
    check: [
      predict('python', `
for i in range(1, 8, 3):
    print(i)
`, '1\n4\n7', ['Start at 1, add 3 each time: 1, 4, 7. The next would be 10, which is beyond the stop value 8.', 'ابدأ من 1 وأضف 3 في كل مرة: 1 ثم 4 ثم 7. التالي 10 وهو يتجاوز قيمة النهاية 8.']),
      mcq(['How many times is `print("hi")` carried out in `for i in range(3, 9):`?', 'كم مرة تُنفَّذ `print("hi")` في `for i in range(3, 9):`؟'], [
        yes('6', ['9 − 3 = 6: the numbers 3, 4, 5, 6, 7, 8.', '9 − 3 = 6: الأعداد 3 و4 و5 و6 و7 و8.']),
        no('7', ['The 9 is not included.', 'العدد 9 غير داخل.']),
        no('9', ['That would be `range(9)`, which starts at 0.', 'هذا عدد مرات `range(9)` التي تبدأ من 0.']),
      ]),
      predict('python', `
count = 0
for letter in "banana":
    if letter == "a":
        count += 1
print(count)
`, '3', ['The loop looks at every letter. The counter only goes up when the letter is an a. Collecting and deciding in one: this pattern counts almost anything.', 'تنظر الحلقة إلى كل حرف، ولا يزيد العدّاد إلا عندما يكون الحرف a. التجميع والقرار معًا: بهذا النمط تعدّ أي شيء تقريبًا.']),
    ],
    src: ['py-control', 'py-functions-ref'],
  },

  'py-while': {
    goal: ['You will repeat something as long as a condition is true, leave a loop early, and skip a single lap.', 'ستكرر شيئًا ما دام شرط ما صحيحًا، وتخرج من الحلقة مبكرًا، وتتجاوز دورة واحدة.'],
    blocks: [
      h('while loops', 'حلقات while'),
      p('A `for` loop knows in advance how often it will run. Sometimes nobody knows: until the password is right, until the money is used up. For that there is `while`. It checks its condition before **every** lap.', 'حلقة `for` تعرف مسبقًا كم مرة ستعمل. لكن أحيانًا لا أحد يعرف: حتى تصبح كلمة المرور صحيحة، أو حتى ينفد المال. لهذا توجد `while`، وهي تفحص شرطها قبل **كل** دورة.'),
      trace('py-while', 'python', `
savings = 0
weeks = 0
while savings < 100:
    savings += 30
    weeks += 1
print("Bicycle after", weeks, "weeks")
`, {
        notes: {
          3: ['The question before every lap: still less than 100? As soon as the answer is no, the loop ends.', 'السؤال قبل كل دورة: هل ما زالت أقل من 100؟ عندما يصبح الجواب لا تنتهي الحلقة.'],
          4: ['This line changes the value the condition looks at. Without it, the loop would never end.', 'هذا السطر يغيّر القيمة التي ينظر إليها الشرط. من دونه لن تنتهي الحلقة أبدًا.'],
          6: ['After 4 weeks there are 120. The loop does not stop in the middle of a lap; it only checks at the top.', 'بعد 4 أسابيع أصبحت 120. لا تتوقف الحلقة في منتصف الدورة، بل تفحص في الأعلى فقط.'],
        },
      }),
      warn('If nothing inside the loop ever makes the condition false, the program runs forever. This is an [[infinite-loop|infinite loop]]. In a terminal you stop it with Ctrl + C, on this site with the Stop button.', 'إذا لم يوجد داخل الحلقة ما يجعل الشرط خاطئًا فسيعمل البرنامج إلى الأبد. هذه [[infinite-loop|حلقة لا نهائية]]. توقفها في الطرفية بـ Ctrl + C، وفي هذا الموقع بزر الإيقاف.'),
      ex(bug('python', ['This countdown should print 3, 2, 1, Go! but it counts up without ever ending. (The site stops it after a while.) Repair the line.', 'يجب أن يطبع هذا العد التنازلي 3 ثم 2 ثم 1 ثم Go! لكنه يعدّ إلى الأعلى دون نهاية. (سيوقفه الموقع بعد قليل.) أصلح السطر.'], `
n = 3
while n > 0:
    print(n)
    n += 1
print("Go!")
`, 4, '    n -= 1', '3\n2\n1\nGo!', ['The condition waits for `n` to reach 0, but `n += 1` moves away from it. In every `while` loop ask yourself: which line brings the end closer?', 'ينتظر الشرط أن تصل `n` إلى 0، لكن `n += 1` تبتعد عنه. اسأل نفسك في كل حلقة `while`: أي سطر يقرّب النهاية؟'])),
      p('A typical use is asking again until the answer is acceptable:', 'ومن استخداماتها المعتادة إعادة السؤال حتى يصبح الجواب مقبولًا:'),
      py(`
age = int(input("Age: "))
while age < 0 or age > 120:
    print("That cannot be right.")
    age = int(input("Age: "))
print("Thank you.")
`, 'Age: ‹-5›\nThat cannot be right.\nAge: ‹34›\nThank you.', { stdin: ['-5', '34'] }),

      h('break', 'break'),
      p('`break` leaves the loop at once, even if there would be more laps. It is handy when you are searching: once the thing is found, the rest does not matter.', '`break` تخرج من الحلقة فورًا حتى لو بقيت دورات. وهي مفيدة عند البحث: متى وُجد الشيء فلا يهم الباقي.'),
      py(`
numbers = [7, 3, 12, 5, 20]
for n in numbers:
    print("Looking at", n)
    if n > 10:
        print("Found:", n)
        break
print("After the loop")
`, 'Looking at 7\nLooking at 3\nLooking at 12\nFound: 12\nAfter the loop', {
        notes: { 6: ['Out of the loop. 5 and 20 are never looked at.', 'اخرج من الحلقة. لن يُنظر إلى 5 و20 أبدًا.'] },
      }),
      p('Together with `while True`, which by itself would never end, `break` makes a loop with its exit in the middle. Menus and games often look like this:', 'ومع `while True` التي لا تنتهي وحدها، تصنع `break` حلقة مخرجها في الوسط. كثيرًا ما تبدو القوائم والألعاب هكذا:'),
      py(`
while True:
    word = input("Word (or stop): ")
    if word == "stop":
        break
    print(word.upper())
print("Bye")
`, 'Word (or stop): ‹tea›\nTEA\nWord (or stop): ‹stop›\nBye', { stdin: ['tea', 'stop'] }),

      h('continue', 'continue'),
      p('`continue` ends only the **current lap** and goes on with the next one. Use it to skip items you are not interested in.', '`continue` تنهي **الدورة الحالية** فقط وتنتقل إلى التالية. استخدمها لتجاوز العناصر التي لا تهمك.'),
      py(`
for n in [4, -1, 7, -3, 2]:
    if n < 0:
        continue
    print(n * 10)
`, '40\n70\n20', {
        notes: { 3: ['For negative numbers the `print` below is skipped, but the loop goes on.', 'مع الأعداد السالبة تُتجاوز `print` التي بالأسفل، لكن الحلقة تستمر.'] },
      }),
      like('You are leafing through a pile of letters. `continue` means: advertising, put it aside, next letter. `break` means: this is the one I was looking for, close the pile.', 'أنت تقلّب كومة رسائل. `continue` تعني: هذا إعلان، ضعه جانبًا وانتقل إلى الرسالة التالية. و`break` تعني: هذه هي الرسالة التي أبحث عنها، اترك الكومة.'),
      ex(predict('python', `
for i in range(1, 6):
    if i == 2:
        continue
    if i == 4:
        break
    print(i)
`, '1\n3', ['At 2 the lap is skipped. At 4 the whole loop ends, so 5 never gets its turn.', 'عند 2 تُتجاوز الدورة، وعند 4 تنتهي الحلقة كلها فلا يأتي دور 5 أبدًا.'])),
      p('**Which loop when?**', '**أي حلقة ومتى؟**'),
      ul(
        ['You go through a collection, or know the number of laps: `for`.', 'إذا كنت تمر على مجموعة أو تعرف عدد الدورات: `for`.'],
        ['You repeat until something happens: `while`.', 'إذا كنت تكرر حتى يحدث شيء: `while`.'],
      ),
    ],
    check: [
      mcq(['How often is the condition of a `while` loop checked if the loop runs exactly 4 laps and has no `break`?', 'كم مرة يُفحص شرط حلقة `while` إذا دارت 4 دورات بالضبط ولم تحتوِ على `break`؟'], [
        no('4', ['There is one more check: the one that answers “no” and ends the loop.', 'هناك فحص إضافي: الذي يكون جوابه «لا» فينهي الحلقة.']),
        yes('5', ['Four times yes, then once no.', 'أربع مرات نعم ثم مرة لا.']),
        no('1', ['The condition is checked before every single lap.', 'يُفحص الشرط قبل كل دورة.']),
      ]),
      fill('python', ['The loop should stop as soon as the right password is entered. The user types `cat` and then `sesame`.', 'يجب أن تتوقف الحلقة عند إدخال كلمة المرور الصحيحة. يكتب المستخدم `cat` ثم `sesame`.'], `
while ⟦0⟧:
    guess = input("Password: ")
    if guess == "sesame":
        ⟦1⟧
print("Welcome")
`, [
        ['True', ['The loop has no end of its own, because the decision is made in the middle.', 'لا نهاية ذاتية للحلقة لأن القرار يُتخذ في الوسط.']],
        ['break', ['Leaves the loop. `continue` would ask for the password again.', 'تخرج من الحلقة. أما `continue` فستطلب كلمة المرور من جديد.']],
      ], 'Password: ‹cat›\nPassword: ‹sesame›\nWelcome', ['cat', 'sesame']),
      predict('python', `
x = 1
while x < 20:
    x = x * 3
print(x)
`, '27', ['1, 3, 9: still less than 20, so once more, 27. Only then does the check at the top say no.', '1 ثم 3 ثم 9: ما زالت أقل من 20، فدورة أخرى تعطي 27. عندها فقط يقول الفحص في الأعلى لا.']),
    ],
    src: ['py-control', 'py-intro'],
  },

  'py-nested-loops': {
    goal: ['You will put a loop inside a loop and use this to work with rows and columns, tables and pairs.', 'ستضع حلقة داخل حلقة وتستخدم ذلك للعمل مع الصفوف والأعمدة والجداول والأزواج.'],
    blocks: [
      h('Nested loops', 'الحلقات المتداخلة'),
      p('The hour hand of a clock moves one step. In that time the minute hand goes all the way round. A loop inside a loop works the same way: for **each** lap of the outer loop, the inner loop runs **completely**.', 'يتحرك عقرب الساعات خطوة واحدة، وفي هذا الوقت يدور عقرب الدقائق دورة كاملة. الحلقة داخل الحلقة تعمل بالطريقة نفسها: مع **كل** دورة للحلقة الخارجية تعمل الداخلية **بالكامل**.'),
      trace('py-nested-loops', 'python', `
for hour in range(1, 3):
    for minute in [0, 20, 40]:
        print(hour, minute)
print("end")
`, {
        notes: {
          1: ['The slow hand: 1, then 2.', 'العقرب البطيء: 1 ثم 2.'],
          2: ['The fast hand starts again from the beginning every time.', 'العقرب السريع يبدأ من جديد في كل مرة.'],
          3: ['Indented twice, so it belongs to the inner loop: 2 × 3 = 6 lines.', 'مزاح مرتين فهو تابع للحلقة الداخلية: 2 × 3 = 6 أسطر.'],
        },
      }),
      p('Whenever you have rows and columns, the outer loop takes the rows and the inner loop walks through the columns of that row:', 'كلما كان لديك صفوف وأعمدة، تتولى الحلقة الخارجية الصفوف وتمر الداخلية على أعمدة ذلك الصف:'),
      vis('grid-py'),
      p('The classic example is the multiplication table. The `end=" "` keeps one row on one line, and the empty `print()` finishes the row.', 'المثال التقليدي هو جدول الضرب. `end=" "` تُبقي الصف على سطر واحد، و`print()` الفارغة تنهي الصف.'),
      py(`
for row in range(1, 4):
    for column in range(1, 6):
        print(f"{row * column:3}", end=" ")
    print()
`, '  1   2   3   4   5 \n  2   4   6   8  10 \n  3   6   9  12  15 ', {
        notes: {
          3: ['`:3` makes every number three characters wide, so the columns line up.', '`:3` تجعل عرض كل عدد ثلاث خانات فتصطف الأعمدة.'],
          4: ['Indented once: after the inner loop, but still in every lap of the outer one.', 'مزاحة مرة واحدة: بعد الحلقة الداخلية، لكن داخل كل دورة من الخارجية.'],
        },
      }),
      ex(write('python', ['Print this triangle. The start program prints a square.', 'اطبع هذا المثلث. البرنامج المبدئي يطبع مربعًا.'], `
for row in range(1, 5):
    for star in range(4):
        print("*", end="")
    print()
`, `
for row in range(1, 5):
    for star in range(row):
        print("*", end="")
    print()
`, '*\n**\n***\n****', ['How many stars does row 1 have? Row 2? Row 3?', 'كم نجمة في الصف 1؟ وفي الصف 2؟ والصف 3؟'], ['The inner loop may use the variable of the outer one. In row 3, `range(row)` gives three laps and so three stars.', 'يمكن للحلقة الداخلية استخدام متغير الخارجية. في الصف 3 تعطي `range(row)` ثلاث دورات أي ثلاث نجوم.'])),
      warn('Nested loops multiply. Two loops of 1,000 laps each mean a million laps, and a third level makes it a billion. If a program is suddenly slow, look here first.', 'الحلقات المتداخلة تتضاعف. حلقتان لكل منهما 1000 دورة تعنيان مليون دورة، ومع مستوى ثالث تصبح مليارًا. إذا صار البرنامج بطيئًا فجأة فانظر هنا أولًا.'),
      tip('`break` leaves only the loop it stands in. If it is in the inner loop, the outer one simply goes on.', '`break` تخرج من الحلقة التي هي فيها فقط. إذا كانت في الداخلية فإن الخارجية تستمر.'),
      ex(predict('python', `
for a in ["x", "y"]:
    for b in range(3):
        if b == 1:
            break
        print(a, b)
`, 'x 0\ny 0', ['`break` ends the inner loop at `b == 1`. The outer loop then goes on with `"y"`, and the inner one starts again at 0.', 'تنهي `break` الحلقة الداخلية عند `b == 1`، ثم تكمل الخارجية مع `"y"` وتبدأ الداخلية من 0 من جديد.'])),
    ],
    check: [
      mcq(['How many lines does this program print?', 'كم سطرًا يطبع هذا البرنامج؟'], [
        no('7', ['3 + 4 = 7 would be right if the loops stood one after the other.', '3 + 4 = 7 صحيح لو كانت الحلقتان متتاليتين.']),
        yes('12', ['For each of the 3 outer laps there are 4 inner ones: 3 × 4.', 'مع كل دورة من الدورات الخارجية الثلاث توجد 4 داخلية: 3 × 4.']),
        no('4', ['That is just one lap of the outer loop.', 'هذا عدد أسطر دورة خارجية واحدة فقط.']),
      ], 'text', `
for i in range(3):
    for j in range(4):
        print(i, j)
`),
      predict('python', `
for i in range(1, 4):
    print(str(i) * i)
`, '1\n22\n333', ['Not every pattern needs two loops. A text times a number repeats the text, so one loop is enough here.', 'ليس كل نمط بحاجة إلى حلقتين. ضرب نص في عدد يكرره، فتكفي هنا حلقة واحدة.']),
      mcq(['In a table with 5 rows and 3 columns, what does the inner loop go through?', 'في جدول من 5 صفوف و3 أعمدة، على ماذا تمر الحلقة الداخلية؟'], [
        yes(['The 3 columns of the current row', 'الأعمدة الثلاثة في الصف الحالي'], ['The outer loop picks the row, the inner one walks along it.', 'الخارجية تختار الصف والداخلية تمشي عليه.']),
        no(['All 15 cells at once', 'الخلايا الـ 15 كلها دفعة واحدة'], ['Only both loops together reach all 15.', 'الحلقتان معًا فقط تصلان إلى الـ 15 كلها.']),
        no(['The 5 rows', 'الصفوف الخمسة'], ['That is the job of the outer loop.', 'هذه مهمة الحلقة الخارجية.']),
      ]),
    ],
    src: ['py-control', 'py-ds'],
  },
} satisfies LessonFile;
