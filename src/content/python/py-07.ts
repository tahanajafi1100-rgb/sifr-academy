import { type LessonFile, adv, bug, ex, fill, h, like, mcq, no, p, predict, py, reveal, sort, table, tip, trace, vis, warn, write, yes } from '../dsl.ts';

export default {
  'py-lists': {
    goal: ['You will keep many values in one list, reach each of them by its position, cut out parts, and change the list while the program runs.', 'ستحفظ قيمًا كثيرة في قائمة واحدة، وتصل إلى كل منها بموضعها، وتقتطع أجزاء منها، وتغيّرها أثناء عمل البرنامج.'],
    blocks: [
      h('Lists', 'القوائم'),
      p('So far one variable held one value. For the temperatures of a year you would need 365 variables. A [[list|list]] keeps any number of values in order under a single name. Write them in square brackets, separated by commas.', 'حتى الآن حمل كل متغيّر قيمة واحدة. لحفظ درجات حرارة سنة كاملة ستحتاج إلى 365 متغيرًا. [[list|القائمة]] تحفظ أي عدد من القيم بالترتيب تحت اسم واحد. اكتبها بين قوسين مربعين وافصل بينها بفواصل.'),
      py(`
temperatures = [18, 21, 25, 19]
print(temperatures)
print(len(temperatures))
print(max(temperatures))
print(sum(temperatures) / len(temperatures))
`, '[18, 21, 25, 19]\n4\n25\n20.75', {
        notes: {
          3: ['`len` tells how many there are.', '`len` تخبرك بعددها.'],
          4: ['`max`, `min` and `sum` work on whole lists.', '`max` و`min` و`sum` تعمل على القائمة كلها.'],
          5: ['The average: the sum divided by the number.', 'المتوسط: المجموع مقسومًا على العدد.'],
        },
      }),

      h('Indexing', 'الفهرسة'),
      p('Each value has a position, its [[index|index]]. **Counting starts at 0.** The first element is number 0, the second number 1. Negative numbers count from the end: −1 is the last one.', 'لكل قيمة موضع هو [[index|الفهرس (index)]]. **يبدأ العدّ من 0.** العنصر الأول رقمه 0 والثاني رقمه 1. والأعداد السالبة تعدّ من النهاية: ‎−1 هو الأخير.'),
      py(`
colors = ["red", "green", "blue"]
print(colors[0])
print(colors[2])
print(colors[-1])
colors[1] = "yellow"
print(colors)
`, "red\nblue\nblue\n['red', 'yellow', 'blue']", {
        notes: {
          2: ['Position 0 is the first element.', 'الموضع 0 هو العنصر الأول.'],
          4: ['The last one, however long the list is.', 'العنصر الأخير مهما كان طول القائمة.'],
          5: ['You can also replace an element.', 'يمكنك أيضًا استبدال عنصر.'],
        },
      }),
      p('In a list with 3 elements the last position is 2. Whoever asks for position 3 gets an error:', 'في قائمة من 3 عناصر يكون آخر موضع هو 2. ومن يطلب الموضع 3 يحصل على خطأ:'),
      py(`
colors = ["red", "green", "blue"]
print(colors[3])
`, '', { err: 'IndexError: list index out of range' }),
      ex(predict('python', `
letters = ["a", "b", "c", "d"]
print(letters[1], letters[-2])
`, 'b c', ['Position 1 is the second element. Counting from the end, −1 is d and −2 is c.', 'الموضع 1 هو العنصر الثاني. وعند العد من النهاية: ‎−1 هو d و‎−2 هو c.'])),

      h('Slicing', 'التقطيع'),
      p('A [[slice|slice]] takes a part of a list: `list[start:stop]`. As with `range`, the start is included and the stop is not. If you leave one of them out, the slice goes to that end of the list.', '[[slice|الشريحة]] تأخذ جزءًا من القائمة: `list[start:stop]`. وكما في `range` فإن البداية داخلة والنهاية غير داخلة. وإذا حذفت إحداهما امتدت الشريحة إلى ذلك الطرف من القائمة.'),
      vis('slice'),
      py(`
days = ["Mon", "Tue", "Wed", "Thu", "Fri"]
print(days[1:3])
print(days[:2])
print(days[3:])
print(days[::-1])
`, "['Tue', 'Wed']\n['Mon', 'Tue']\n['Thu', 'Fri']\n['Fri', 'Thu', 'Wed', 'Tue', 'Mon']", {
        notes: {
          2: ['Positions 1 and 2.', 'الموضعان 1 و2.'],
          3: ['From the beginning.', 'من البداية.'],
          4: ['To the end.', 'حتى النهاية.'],
          5: ['The third number is the step. With −1 the list comes out backwards.', 'العدد الثالث هو الخطوة، ومع ‎−1 تخرج القائمة معكوسة.'],
        },
      }),
      p('A slice is a **new** list, and the old one stays as it is. All of this works with texts as well: `"Python"[0:3]` is `"Pyt"`.', 'الشريحة قائمة **جديدة**، وتبقى القديمة كما هي. وكل هذا يعمل مع النصوص أيضًا: `"Python"[0:3]` تعطي `"Pyt"`.'),

      h('Common methods', 'الدوال الشائعة'),
      p('A [[method|method]] is a function that belongs to a value. You call it with a dot: `tasks.append("…")`. These are the ones you will use every day:', '[[method|الدالة التابعة (method)]] دالة تنتمي إلى قيمة، وتستدعيها بنقطة: `tasks.append("…")`. هذه هي التي ستستخدمها كل يوم:'),
      table(
        [['Call', 'الاستدعاء'], ['What it does', 'ماذا تفعل']],
        ['tasks.append(x)', ['adds x at the end', 'تضيف x في النهاية']],
        ['tasks.insert(0, x)', ['puts x at position 0 and moves the others back', 'تضع x في الموضع 0 وتؤخّر البقية']],
        ['tasks.pop()', ['takes the last element out and gives it to you', 'تُخرج العنصر الأخير وتعطيك إياه']],
        ['tasks.remove(x)', ['deletes the first x; an error if there is none', 'تحذف أول x، وتعطي خطأ إن لم يوجد']],
        ['tasks.sort()', ['sorts the list itself', 'ترتّب القائمة نفسها']],
        ['tasks.count(x)', ['how often does x occur?', 'كم مرة يظهر x؟']],
        ['x in tasks', ['is x in the list?', 'هل x موجود في القائمة؟']],
      ),
      trace('py-list-methods', 'python', `
tasks = ["write", "test"]
tasks.append("sleep")
tasks.insert(0, "plan")
last = tasks.pop()
tasks.sort()
print(tasks, last)
`, {
        notes: {
          2: ['The list grows at the end.', 'تنمو القائمة من نهايتها.'],
          3: ['Everybody else moves one place back.', 'يتأخر الجميع موضعًا واحدًا.'],
          4: ['The last element leaves the list and gets a name.', 'يغادر العنصر الأخير القائمة ويأخذ اسمًا.'],
          5: ['Alphabetical order.', 'ترتيب أبجدي.'],
        },
      }),
      warn('`append`, `insert`, `remove` and `sort` change the list and give back **nothing**. After `tasks = tasks.sort()` your list is gone, and `tasks` holds `None`. If you want a sorted copy, use `sorted(tasks)`.', 'الدوال `append` و`insert` و`remove` و`sort` تغيّر القائمة ولا تعيد **شيئًا**. بعد `tasks = tasks.sort()` تضيع قائمتك وتصبح `tasks` هي `None`. إذا أردت نسخة مرتبة فاستخدم `sorted(tasks)`.'),
      p('One more thing surprises everybody once. A second name does not make a second list:', 'وهناك أمر يفاجئ الجميع مرة واحدة على الأقل: الاسم الثاني لا يصنع قائمة ثانية:'),
      trace('py-alias', 'python', `
a = [1, 2]
b = a
b.append(3)
print(a)
c = a.copy()
c.append(4)
print(a, c)
`, {
        notes: {
          2: ['Both names now point to the **same** list. Look at the arrows.', 'الاسمان يشيران الآن إلى القائمة **نفسها**. انظر إلى الأسهم.'],
          3: ['The change is made through `b`…', 'يحدث التغيير عن طريق `b`…'],
          4: ['…and can be seen through `a`, because there is only one list.', '…ويظهر عن طريق `a` لأن هناك قائمة واحدة فقط.'],
          5: ['`copy` really makes a second list.', '`copy` تصنع قائمة ثانية فعلًا.'],
          7: ['Now they are independent.', 'أصبحتا الآن مستقلتين.'],
        },
      }),
      ex(write('python', ['Build a new list with only the numbers above 10 and print it: `[14, 30, 12]`.', 'ابنِ قائمة جديدة فيها الأعداد الأكبر من 10 فقط واطبعها: `[14, 30, 12]`.'], `
numbers = [3, 14, 30, 8, 12]
big = []
print(big)
`, `
numbers = [3, 14, 30, 8, 12]
big = []
for n in numbers:
    if n > 10:
        big.append(n)
print(big)
`, '[14, 30, 12]', ['Go through the numbers with `for`. Inside, ask with `if`, then `append`.', 'مُر على الأعداد بـ `for`، واسأل في الداخل بـ `if`، ثم استخدم `append`.'], ['The collecting pattern again: start empty, look at each item, keep what fits. The order is preserved because `append` always adds at the end.', 'نمط التجميع من جديد: ابدأ بقائمة فارغة، وانظر إلى كل عنصر، واحتفظ بالمناسب. ويبقى الترتيب محفوظًا لأن `append` تضيف في النهاية دائمًا.'])),
    ],
    check: [
      mcq(['A list has 10 elements. What is the position of the last one?', 'قائمة فيها 10 عناصر. ما موضع العنصر الأخير؟'], [
        yes(['9, or −1', '9 أو ‎−1'], ['Counting starts at 0, so ten elements have the positions 0 to 9.', 'يبدأ العد من 0، فالعناصر العشرة مواضعها من 0 إلى 9.']),
        no('10', ['That gives an `IndexError`. Position 10 would be the eleventh element.', 'هذا يعطي `IndexError`، فالموضع 10 هو العنصر الحادي عشر.']),
        no('1', ['That is the second element.', 'هذا هو العنصر الثاني.']),
      ]),
      predict('python', `
n = [5, 1, 4]
m = n
m.sort()
print(n)
`, '[1, 4, 5]', ['`m` is only a second name for the same list. Sorting it through `m` sorts what you see through `n`.', '`m` مجرد اسم ثانٍ للقائمة نفسها، وترتيبها عن طريق `m` يرتّب ما تراه عن طريق `n`.']),
      bug('python', ['The program should print the sorted list, but prints `None`. Repair the line.', 'يجب أن يطبع البرنامج القائمة مرتبة لكنه يطبع `None`. أصلح السطر.'], `
marks = [70, 95, 82]
marks = marks.sort()
print(marks)
`, 2, 'marks.sort()', '[70, 82, 95]', ['`sort` works on the list itself and returns nothing. The assignment replaced the list with this “nothing”.', '`sort` تعمل على القائمة نفسها ولا تعيد شيئًا، فاستبدل الإسناد القائمة بهذا «اللاشيء».']),
    ],
    src: ['py-ds', 'py-intro', 'py-types-ref'],
  },

  'py-tuples-sets': {
    goal: ['You will meet two relatives of the list: the tuple, which cannot change, and the set, which holds nothing twice.', 'ستتعرف على قريبين للقائمة: الصف (tuple) الذي لا يتغير، والمجموعة (set) التي لا تحمل شيئًا مرتين.'],
    blocks: [
      h('Tuples', 'الصفوف (Tuples)'),
      p('A [[tuple|tuple]] is an ordered group of values that belong together: a point has an x and a y, a date has a year, a month and a day. You write it with round brackets.', '[[tuple|الصف (tuple)]] مجموعة مرتبة من القيم التي تنتمي إلى بعضها: للنقطة x وy، وللتاريخ سنة وشهر ويوم. تكتبه بين قوسين عاديين.'),
      py(`
point = (3, 5)
print(point[0])

x, y = point
print("x is", x, "and y is", y)
`, '3\nx is 3 and y is 5', {
        notes: {
          2: ['Reading works as with a list.', 'القراءة كما في القائمة.'],
          4: ['**Unpacking:** the two values are given to two names in one go.', '**التفكيك (unpacking):** تُعطى القيمتان لاسمين دفعة واحدة.'],
        },
      }),
      p('The difference from a list: a tuple is [[mutable|immutable]]. Once made, it can no longer be changed.', 'الفرق عن القائمة أن الصف [[mutable|غير قابل للتغيير]]. متى أُنشئ لم يعد يمكن تعديله.'),
      py(`
point = (3, 5)
point[0] = 10
`, '', { err: "TypeError: 'tuple' object does not support item assignment" }),
      p('That sounds like a drawback, but it is a promise. Whoever gets a tuple from you can rely on it staying the same. Python also uses tuples when a function gives back two results, and in this well-known trick for swapping:', 'يبدو هذا عيبًا لكنه في الحقيقة وعد: من يستلم منك صفًا يطمئن إلى أنه سيبقى كما هو. وتستخدم بايثون الصفوف أيضًا عندما تعيد دالة نتيجتين، وفي هذه الحيلة الشهيرة للتبديل:'),
      py(`
a = 1
b = 2
a, b = b, a
print(a, b)
`, '2 1', { notes: { 3: ['The right side is put together first, as the tuple `(2, 1)`. Then it is unpacked. No third variable is needed.', 'يُجمع الطرف الأيمن أولًا في الصف `(2, 1)` ثم يُفكك، دون الحاجة إلى متغيّر ثالث.'] } }),
      reveal(['How do I write a tuple with a single element?', 'كيف أكتب صفًا فيه عنصر واحد؟'], ['With a comma: `(5,)`. Without it, `(5)` is just the number 5 in brackets. It is the comma that makes the tuple, not the bracket.', 'بفاصلة: `(5,)`. من دونها تكون `(5)` مجرد العدد 5 بين قوسين. الفاصلة هي التي تصنع الصف وليس القوس.']),

      h('Sets', 'المجموعات (Sets)'),
      p('A [[set|set]] is a collection in which nothing occurs twice. Two things make it valuable: it removes duplicates by itself, and it answers “is it in there?” very quickly, even with millions of elements.', '[[set|المجموعة (set)]] تجميعة لا يتكرر فيها شيء. تفيد في أمرين: تزيل التكرار من تلقاء نفسها، وتجيب عن سؤال «هل هو موجود؟» بسرعة كبيرة حتى مع ملايين العناصر.'),
      py(`
visitors = ["Lina", "Omar", "Lina", "Sara", "Omar"]
unique = set(visitors)
print(len(visitors), "visits by", len(unique), "people")
print("Sara" in unique)
print(sorted(unique))
`, "5 visits by 3 people\nTrue\n['Lina', 'Omar', 'Sara']", {
        notes: {
          2: ['`set(...)` makes a set out of a list. The duplicates disappear.', '`set(...)` تصنع مجموعة من قائمة، فتختفي التكرارات.'],
          5: ['A set has no fixed order. `sorted` turns it into an ordered list.', 'ليس للمجموعة ترتيب ثابت. تحوّلها `sorted` إلى قائمة مرتبة.'],
        },
      }),
      p('Because a set has no order, it has no positions: `unique[0]` is an error. Write sets with curly brackets, `{"a", "b"}`. An empty set is `set()`, since `{}` is already taken by the next lesson’s dictionary.', 'ولأن المجموعة بلا ترتيب فليست لها مواضع: `unique[0]` خطأ. تُكتب المجموعات بأقواس معقوفة `{"a", "b"}`. والمجموعة الفارغة هي `set()` لأن `{}` محجوزة للقاموس في الدرس التالي.'),
      p('Sets can be combined, as in mathematics:', 'ويمكن الجمع بين المجموعات كما في الرياضيات:'),
      py(`
java = {"Omar", "Sara", "Ali"}
python = {"Lina", "Sara", "Ali"}
print(sorted(java & python))
print(sorted(java | python))
print(sorted(java - python))
`, "['Ali', 'Sara']\n['Ali', 'Lina', 'Omar', 'Sara']\n['Omar']", {
        notes: {
          3: ['`&`: who is in both?', '`&`: من الموجود في الاثنتين؟'],
          4: ['`|`: who is in at least one?', '`|`: من الموجود في واحدة على الأقل؟'],
          5: ['`-`: who learns Java but not Python?', '`-`: من يتعلم جافا ولا يتعلم بايثون؟'],
        },
      }),
      ex(sort(
        ['Which structure fits best?', 'أي هيكل هو الأنسب؟'],
        [['List', 'قائمة'], ['Tuple', 'صف (Tuple)'], ['Set', 'مجموعة (Set)']],
        [
          [['A shopping list you keep adding to', 'قائمة مشتريات تضيف إليها باستمرار'], 0, ['It has an order and it changes.', 'لها ترتيب وتتغير.']],
          [['The latitude and longitude of a city', 'خط العرض وخط الطول لمدينة'], 1, ['Two values that belong together and do not change.', 'قيمتان مترابطتان لا تتغيران.']],
          [['All different words used in a book', 'كل الكلمات المختلفة في كتاب'], 2, ['No duplicates, and the order is unimportant.', 'بلا تكرار، والترتيب غير مهم.']],
          [['The results of a race, first to last', 'نتائج سباق من الأول إلى الأخير'], 0, ['Order is everything here, and there can be any number of runners.', 'الترتيب هو كل شيء هنا، وقد يكون العدد كبيرًا أو صغيرًا.']],
          [['Phone numbers that are blocked', 'أرقام الهواتف المحظورة'], 2, ['The only question is “is it in there?”, and a set is fastest at that.', 'السؤال الوحيد هو «هل هو موجود؟»، والمجموعة هي الأسرع في ذلك.']],
        ],
      )),
    ],
    check: [
      predict('python', `
numbers = [4, 4, 7, 4, 9]
print(len(set(numbers)))
`, '3', ['4, 7 and 9: a set keeps each value once.', '4 و7 و9: تحتفظ المجموعة بكل قيمة مرة واحدة.']),
      mcq(['Which line causes an error if `t = (1, 2, 3)`?', 'أي سطر يسبب خطأ إذا كانت `t = (1, 2, 3)`؟'], [
        no('print(t[1])', ['Reading is allowed. It prints 2.', 'القراءة مسموحة، ويطبع 2.']),
        yes('t.append(4)', ['A tuple cannot grow. It has no `append` at all.', 'لا يمكن للصف أن ينمو، وليست لديه `append` أصلًا.']),
        no('a, b, c = t', ['Three values, three names: this is unpacking.', 'ثلاث قيم وثلاثة أسماء: هذا تفكيك.']),
      ]),
      predict('python', `
first, second = "ab"
print(second + first)
`, 'ba', ['Unpacking works with everything that has an order, texts included. The number of names has to match.', 'يعمل التفكيك مع كل ما له ترتيب، حتى النصوص، بشرط أن يتطابق عدد الأسماء.']),
    ],
    src: ['py-ds', 'py-types-ref'],
  },

  'py-dicts': {
    goal: ['You will store values under keys instead of positions, look them up at once, and count things with a dictionary.', 'ستخزّن القيم تحت مفاتيح بدل المواضع، وتصل إليها فورًا، وتعدّ الأشياء باستخدام قاموس.'],
    blocks: [
      h('Dictionaries', 'القواميس'),
      p('In a phone book you do not look for “number 214”. You look for a name. A [[dictionary|dictionary]] works like that: every value is stored under a **key**, and you find it by this key.', 'في دليل الهاتف لا تبحث عن «الرقم 214» بل عن اسم. [[dictionary|القاموس (dictionary)]] يعمل بهذه الطريقة: كل قيمة مخزّنة تحت **مفتاح (key)** وتصل إليها عن طريقه.'),
      trace('py-dict', 'python', `
ages = {"Lina": 20, "Omar": 31}
print(ages["Omar"])
ages["Sara"] = 25
ages["Lina"] = 21
del ages["Omar"]
print(ages)
`, {
        notes: {
          1: ['Curly brackets, and in each pair a colon between key and value.', 'أقواس معقوفة، وفي كل زوج نقطتان بين المفتاح والقيمة.'],
          2: ['Give the key, get the value.', 'أعطِ المفتاح تحصل على القيمة.'],
          3: ['A key that does not exist yet: a new pair is added.', 'مفتاح غير موجود بعد: يُضاف زوج جديد.'],
          4: ['A key that exists: its value is replaced. A key is never there twice.', 'مفتاح موجود: تُستبدل قيمته. لا يتكرر المفتاح أبدًا.'],
          5: ['Removes the pair.', 'يحذف الزوج.'],
        },
      }),
      p('Asking for a key that does not exist is an error:', 'وطلب مفتاح غير موجود خطأ:'),
      py(`
ages = {"Lina": 20}
print(ages["Ali"])
`, '', { err: "KeyError: 'Ali'" }),
      p('There are two safe ways. Ask first with `in`, or use `get` and say what you want instead:', 'هناك طريقتان آمنتان: اسأل أولًا بـ `in`، أو استخدم `get` وحدد القيمة البديلة:'),
      py(`
ages = {"Lina": 20}
print("Ali" in ages)
print(ages.get("Ali", "unknown"))
print(ages.get("Lina", "unknown"))
`, 'False\nunknown\n20', { notes: { 2: ['`in` looks at the keys, not at the values.', '`in` تنظر إلى المفاتيح لا إلى القيم.'] } }),
      p('To go through all pairs, use `items()`. It hands you key and value together, ready to be unpacked:', 'وللمرور على كل الأزواج استخدم `items()`. تسلّمك المفتاح والقيمة معًا جاهزين للتفكيك:'),
      py(`
prices = {"tea": 2, "coffee": 3, "juice": 4}
for name, price in prices.items():
    print(f"{name}: {price} euros")
`, 'tea: 2 euros\ncoffee: 3 euros\njuice: 4 euros'),
      ex(fill('python', ['Complete the program so that it prints the capital of Japan and then adds Egypt.', 'أكمل البرنامج ليطبع عاصمة اليابان ثم يضيف مصر.'], `
capitals = {"Japan": "Tokyo", "Peru": "Lima"}
print(capitals[⟦0⟧])
capitals["Egypt"] ⟦1⟧ "Cairo"
print(len(capitals))
`, [
        [['"Japan"', "'Japan'"], ['The key is a text, so it needs quotation marks.', 'المفتاح نص، لذلك يحتاج إلى علامتي اقتباس.']],
        ['=', ['Assigning to a new key adds a pair. Now there are three.', 'الإسناد إلى مفتاح جديد يضيف زوجًا، فأصبحت ثلاثة.']],
      ], 'Tokyo\n3')),
      p('**Counting** is where dictionaries show what they can do. For each word: take the count so far, or 0 if the word is new, and add 1.', '**العدّ** هو المجال الذي يُظهر قوة القواميس. لكل كلمة: خذ عددها حتى الآن، أو 0 إن كانت جديدة، وأضف 1.'),
      trace('py-dict-count', 'python', `
text = "tea milk tea sugar tea"
counts = {}
for word in text.split():
    counts[word] = counts.get(word, 0) + 1
print(counts)
`, {
        notes: {
          2: ['An empty dictionary.', 'قاموس فارغ.'],
          3: ['`split` cuts the text at the spaces into a list of words.', '`split` تقطع النص عند المسافات إلى قائمة كلمات.'],
          4: ['The heart of it. The first time, `get` gives 0; from then on the previous count.', 'جوهر الفكرة. تعطي `get` في المرة الأولى 0، وبعدها العدد السابق.'],
        },
      }),
      p('How can Python find a key among a million without searching? It calculates the place from the key. The idea is called [[hash|hashing]]:', 'كيف تجد بايثون مفتاحًا بين مليون مفتاح دون بحث؟ تحسب مكانه من المفتاح نفسه. تسمى هذه الفكرة [[hash|التجزئة (hashing)]]:'),
      vis('hash'),
      warn('Because of this, a key must never change. Texts, numbers and tuples can be keys. A list cannot: Python answers with `TypeError: unhashable type: \'list\'`.', 'لهذا السبب يجب ألا يتغير المفتاح أبدًا. تصلح النصوص والأعداد والصفوف مفاتيح، أما القائمة فلا: تجيب بايثون بـ `TypeError: unhashable type: \'list\'`.'),
      ex(write('python', ['Print the total stock: 12 + 5 + 8 = 25.', 'اطبع مجموع المخزون: 12 + 5 + 8 = 25.'], `
stock = {"pens": 12, "books": 5, "bags": 8}
total = 0
print(total)
`, `
stock = {"pens": 12, "books": 5, "bags": 8}
total = 0
for amount in stock.values():
    total += amount
print(total)
`, '25', ['`stock.values()` gives only the values, `stock.keys()` only the keys.', '`stock.values()` تعطي القيم فقط و`stock.keys()` المفاتيح فقط.'], ['The keys do not matter here, so `values()` is enough. `sum(stock.values())` does the same in one step.', 'لا تهمنا المفاتيح هنا فتكفي `values()`. و`sum(stock.values())` تفعل الشيء نفسه في خطوة واحدة.'])),
      tip('When you find yourself with two lists that belong together, one with names and one with ages, a dictionary is almost always the better choice.', 'إذا وجدت نفسك مع قائمتين مترابطتين، واحدة للأسماء وأخرى للأعمار، فالقاموس هو الخيار الأفضل دائمًا تقريبًا.'),
    ],
    check: [
      predict('python', `
d = {"a": 1, "b": 2}
d["a"] = 5
d["c"] = 9
print(len(d), d["a"])
`, '3 5', ['`"a"` exists, so its value is replaced and the number of pairs stays the same. `"c"` is new.', '`"a"` موجود فتُستبدل قيمته ولا يتغير عدد الأزواج، أما `"c"` فجديد.']),
      mcq(['Which call gives 0 instead of an error when the key `"x"` is missing?', 'أي استدعاء يعطي 0 بدل خطأ عند غياب المفتاح `"x"`؟'], [
        no('d["x"]', ['That is a `KeyError`.', 'هذا يعطي `KeyError`.']),
        yes('d.get("x", 0)', ['The second value is the replacement for a missing key.', 'القيمة الثانية هي البديل عند غياب المفتاح.']),
        no('d["x", 0]', ['Here Python looks for the tuple `("x", 0)` as a key.', 'هنا تبحث بايثون عن الصف `("x", 0)` كمفتاح.']),
      ]),
      mcq(['`5 in {"five": 5}` gives `False`. Why?', 'التعبير `5 in {"five": 5}` يعطي `False`. لماذا؟'], [
        yes(['`in` searches the keys, and 5 is a value', '`in` تبحث في المفاتيح، و5 قيمة'], ['For the values you would write `5 in d.values()`.', 'للبحث في القيم تكتب `5 in d.values()`.']),
        no(['Numbers cannot be stored in dictionaries', 'لا يمكن تخزين الأعداد في القواميس'], ['They can, as keys and as values.', 'يمكن ذلك، مفاتيح وقيمًا.']),
        no(['The dictionary is too small', 'لأن القاموس صغير جدًا'], ['The size makes no difference.', 'لا علاقة للحجم بالأمر.']),
      ]),
    ],
    src: ['py-ds', 'py-types-ref'],
  },

  'py-nested-data': {
    goal: ['You will combine lists and dictionaries to describe real things, such as a class with students and their marks, and find your way inside such data.', 'ستجمع بين القوائم والقواميس لوصف أشياء حقيقية، مثل صف فيه طلاب ودرجاتهم، وتتنقل داخل هذه البيانات.'],
    blocks: [
      h('Nested data structures', 'هياكل البيانات المتداخلة'),
      p('Real data has layers. A school has classes, a class has students, a student has marks. In Python you build this by putting lists and dictionaries inside each other.', 'للبيانات الحقيقية طبقات: في المدرسة صفوف، وفي الصف طلاب، وللطالب درجات. في بايثون تبني ذلك بوضع القوائم والقواميس بعضها داخل بعض.'),
      py(`
students = [
    {"name": "Lina", "marks": [90, 85]},
    {"name": "Omar", "marks": [70, 95, 80]},
]
print(students[1]["name"])
print(students[1]["marks"][0])
`, 'Omar\n70', {
        notes: {
          2: ['One student is a dictionary. Under `"marks"` there is a list.', 'كل طالب قاموس، وتحت `"marks"` توجد قائمة.'],
          5: ['Read from left to right: the list, its element 1, in there the name.', 'اقرأ من اليسار إلى اليمين: القائمة، ثم عنصرها رقم 1، ثم الاسم بداخله.'],
          6: ['One layer deeper: the marks, and of those the first.', 'طبقة أعمق: الدرجات، ومنها الأولى.'],
        },
      }),
      like('It is like an address: country, city, street, house. Each pair of square brackets takes you one step further in. If you are lost, print the beginning of the path first: `print(students[1])`.', 'الأمر مثل العنوان: بلد ثم مدينة ثم شارع ثم بيت. كل قوسين مربعين يدخلانك خطوة إضافية. إذا ضعت فاطبع بداية الطريق أولًا: `print(students[1])`.'),
      ex(mcq(['How do you get the 95 from the data above?', 'كيف تصل إلى 95 في البيانات أعلاه؟'], [
        no('students["Omar"][95]', ['The outer layer is a list, so it needs a position, not a name.', 'الطبقة الخارجية قائمة، فتحتاج إلى موضع لا إلى اسم.']),
        yes('students[1]["marks"][1]', ['Second student, under `"marks"`, second mark.', 'الطالب الثاني، ثم تحت `"marks"`، ثم الدرجة الثانية.']),
        no('students[2]["marks"][2]', ['Counting starts at 0. There is no student 2.', 'يبدأ العد من 0، ولا يوجد طالب رقم 2.']),
      ])),
      p('For every layer you usually need one loop. The outer one goes through the students, and inside it you work with a single student:', 'وتحتاج عادة إلى حلقة لكل طبقة. الخارجية تمر على الطلاب، وفي داخلها تعمل مع طالب واحد:'),
      trace('py-nested-data', 'python', `
students = [
    {"name": "Lina", "marks": [90, 86]},
    {"name": "Omar", "marks": [70, 95, 81]},
]
for s in students:
    average = sum(s["marks"]) / len(s["marks"])
    print(s["name"], average)
`, {
        notes: {
          5: ['`s` is one student at a time, that is, one dictionary.', '`s` طالب واحد في كل مرة، أي قاموس واحد.'],
          6: ['The marks of this student only.', 'درجات هذا الطالب فقط.'],
        },
      }),
      p('A table can be a list of rows, and each row a list. The first number chooses the row, the second the column:', 'ويمكن أن يكون الجدول قائمة صفوف، وكل صف قائمة. العدد الأول يختار الصف والثاني يختار العمود:'),
      vis('grid-py'),
      p('And dictionaries can contain dictionaries. That is convenient when you want to find things by name:', 'ويمكن للقواميس أن تحتوي على قواميس، وهذا مريح عندما تريد الوصول إلى الأشياء بأسمائها:'),
      py(`
menu = {
    "drinks": {"tea": 2, "juice": 4},
    "food": {"soup": 6},
}
menu["food"]["salad"] = 5
for group, items in menu.items():
    print(group, "has", len(items), "items")
print(menu["drinks"]["juice"])
`, 'drinks has 2 items\nfood has 2 items\n4', {
        notes: { 5: ['First go into “food”, then add a pair there.', 'ادخل أولًا إلى “food” ثم أضف زوجًا هناك.'] },
      }),
      tip('This form, lists and dictionaries inside each other, is also how most programs on the internet exchange data. It is then called JSON, and you will meet it in module 13.', 'بهذه الصورة، أي قوائم وقواميس متداخلة، تتبادل معظم البرامج على الإنترنت البيانات. تسمى عندها JSON وستقابلها في الوحدة 13.'),
      ex(write('python', ['Print the names of all products that cost less than 10, each on its own line: `pen`, then `cup`.', 'اطبع أسماء كل المنتجات التي يقل سعرها عن 10، كل اسم في سطر: `pen` ثم `cup`.'], `
products = [
    {"name": "pen", "price": 2},
    {"name": "lamp", "price": 35},
    {"name": "cup", "price": 8},
]
for p in products:
    print(p)
`, `
products = [
    {"name": "pen", "price": 2},
    {"name": "lamp", "price": 35},
    {"name": "cup", "price": 8},
]
for p in products:
    if p["price"] < 10:
        print(p["name"])
`, 'pen\ncup', ['`p` is one dictionary. Ask for `p["price"]` and print `p["name"]`.', '`p` قاموس واحد. اسأل عن `p["price"]` واطبع `p["name"]`.'], ['A loop for the list, a key for the field, an `if` for the choice: most programs that work with data consist of these three.', 'حلقة للقائمة، ومفتاح للحقل، و`if` للاختيار: من هذه الثلاثة تتكون معظم البرامج التي تعمل مع البيانات.'])),
      adv('`copy()` copies only the outer layer. The inner lists are still shared. For a complete copy there is `copy.deepcopy` in the module `copy`.', '`copy()` تنسخ الطبقة الخارجية فقط، وتبقى القوائم الداخلية مشتركة. للنسخ الكامل توجد `copy.deepcopy` في الوحدة `copy`.'),
    ],
    check: [
      predict('python', `
grid = [[1, 2, 3], [4, 5, 6]]
print(grid[1][2])
print(len(grid), len(grid[0]))
`, '6\n2 3', ['Row 1 is `[4, 5, 6]`, and column 2 of it is 6. The outer list has 2 rows, and each row has 3 elements.', 'الصف 1 هو `[4, 5, 6]` والعمود 2 فيه هو 6. في القائمة الخارجية صفان، وفي كل صف 3 عناصر.']),
      bug('python', ['The program should print `Cairo`, but it stops with a TypeError. Repair the line.', 'يجب أن يطبع البرنامج `Cairo` لكنه يتوقف بخطأ TypeError. أصلح السطر.'], `
people = [{"name": "Sara", "city": "Cairo"}]
print(people["city"])
`, 2, 'print(people[0]["city"])', 'Cairo', ['The outer brackets are square: `people` is a list. First choose the person with a position, then the field with a key.', 'الأقواس الخارجية مربعة، إذن `people` قائمة. اختر الشخص أولًا بموضعه، ثم الحقل بمفتاحه.']),
      mcq(['You want to store the opening hours of a shop for each day of the week. What fits best?', 'تريد حفظ ساعات عمل متجر لكل يوم من أيام الأسبوع. ما الأنسب؟'], [
        yes(['A dictionary: day → tuple with opening and closing time', 'قاموس: اليوم ← صف فيه وقت الفتح ووقت الإغلاق'], ['You look things up by the name of the day, and each day has exactly two values that belong together: `hours["Monday"]` gives `(9, 18)`.', 'تبحث باسم اليوم، ولكل يوم قيمتان مترابطتان بالضبط: `hours["Monday"]` تعطي `(9, 18)`.']),
        no(['A set of numbers', 'مجموعة (set) من الأعداد'], ['A set would drop equal times and could not say which day they belong to.', 'ستحذف المجموعة الأوقات المتساوية ولن تعرف إلى أي يوم تنتمي.']),
        no(['14 separate variables', '14 متغيرًا منفصلًا'], ['It works, but you can neither loop over them nor ask for “today”.', 'يعمل ذلك، لكن لا يمكنك المرور عليها بحلقة ولا السؤال عن «اليوم».']),
      ]),
    ],
    src: ['py-ds'],
  },
} satisfies LessonFile;
