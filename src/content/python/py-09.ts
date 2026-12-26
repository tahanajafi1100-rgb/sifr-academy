import { type LessonFile, adv, bug, ex, fill, h, mcq, no, p, predict, py, reveal, table, tip, trace, warn, write, yes } from '../dsl.ts';

export default {
  'py-strings': {
    goal: ['You will clean up, search and change text with the methods every string brings along.', 'ستنظّف النصوص وتبحث فيها وتغيّرها بالدوال التي يحملها كل نص معه.'],
    blocks: [
      h('String methods', 'دوال النصوص'),
      p('Every [[string|string]] comes with a toolbox. You reach the tools with a dot after the text. The most important thing first: a text itself **never changes**. Each method gives you a new text, and you have to store it if you want to keep it.', 'كل [[string|نص]] يأتي معه صندوق أدوات تصل إليه بنقطة بعد النص. والأهم أولًا: النص نفسه **لا يتغير أبدًا**. كل دالة تعطيك نصًا جديدًا، وعليك تخزينه إذا أردت الاحتفاظ به.'),
      py(`
city = "  cairo "
city.upper()
print(city)

city = city.strip().title()
print(city)
print(city.upper(), city.lower())
`, '  cairo \nCairo\nCAIRO cairo', {
        notes: {
          2: ['Works out a new text and throws it away, because nobody stores it.', 'تنتج نصًا جديدًا ثم يضيع لأن أحدًا لم يخزّنه.'],
          3: ['Unchanged.', 'لم يتغير.'],
          5: ['`strip` removes spaces at both ends, `title` makes the first letter of every word large. Calls can be chained: each works with the result of the one before.', '`strip` تزيل المسافات من الطرفين، و`title` تكبّر الحرف الأول من كل كلمة. ويمكن سلسلة الاستدعاءات: كل واحد يعمل على نتيجة ما قبله.'],
        },
      }),
      table(
        [['Method', 'الدالة'], ['Example', 'مثال'], ['Result', 'الناتج']],
        ['upper / lower', '"Tea".upper()', "'TEA'"],
        ['strip', '"  hi ".strip()', "'hi'"],
        ['startswith', '"photo.jpg".startswith("photo")', 'True'],
        ['endswith', '"photo.jpg".endswith(".png")', 'False'],
        ['isdigit', '"2026".isdigit()', 'True'],
        ['count', '"banana".count("a")', '3'],
      ),
      tip('Users type “Yes”, “YES” and “ yes ”. Before you compare, bring the answer into one form: `answer.strip().lower() == "yes"`.', 'يكتب المستخدمون “Yes” و“YES” و“ yes ”. قبل المقارنة وحّد الشكل: `answer.strip().lower() == "yes"`.'),

      h('Searching', 'البحث'),
      p('Two questions come up again and again. **Is it in there?** For that, `in` is enough. **Where is it?** `find` answers with the position of the first match, or −1 if there is none.', 'سؤالان يتكرران دائمًا. **هل هو موجود؟** لهذا تكفي `in`. **أين هو؟** تجيب `find` بموضع أول تطابق، أو ‎−1 إن لم يوجد.'),
      py(`
email = "lina@example.com"
print("@" in email)
at = email.find("@")
print(at)
print(email[:at])
print(email[at + 1:])
print(email.find("#"))
`, 'True\n4\nlina\nexample.com\n-1', {
        notes: {
          3: ['Counting starts at 0, so 4 is the fifth character.', 'يبدأ العد من 0، فالموضع 4 هو الحرف الخامس.'],
          5: ['A [[slice|slice]]: everything before the @.', '[[slice|شريحة]]: كل ما قبل @.'],
          6: ['Everything after it.', 'كل ما بعده.'],
          7: ['Not found. −1 is not a real position here but a signal.', 'غير موجود. ‎−1 هنا ليست موضعًا حقيقيًا بل إشارة.'],
        },
      }),
      warn('Check for −1 before you use the result as a position. `email[-1]` would not be an error; it would silently give you the last letter.', 'تحقق من ‎−1 قبل استخدام النتيجة كموضع. فالتعبير `email[-1]` ليس خطأ، بل يعطيك الحرف الأخير بصمت.'),
      ex(write('python', ['Print the file extension of `holiday.photo.jpg` without the dot: `jpg`. `rfind` works like `find` but searches from the end.', 'اطبع امتداد الملف `holiday.photo.jpg` دون النقطة: `jpg`. الدالة `rfind` تعمل مثل `find` لكنها تبحث من النهاية.'], `
name = "holiday.photo.jpg"
dot = name.find(".")
print(name[dot + 1:])
`, `
name = "holiday.photo.jpg"
dot = name.rfind(".")
print(name[dot + 1:])
`, 'jpg', ['The start program stops at the first dot. Which dot do you need?', 'يتوقف البرنامج المبدئي عند أول نقطة. أي نقطة تحتاج؟'], ['The extension begins after the **last** dot. `find` delivers the first, `rfind` the last.', 'يبدأ الامتداد بعد **آخر** نقطة. `find` تعطي الأولى و`rfind` تعطي الأخيرة.'])),

      h('Replacing', 'الاستبدال'),
      p('`replace(old, new)` gives you a text in which every occurrence of the old piece has been exchanged. With an empty new text you delete.', '`replace(old, new)` تعطيك نصًا استُبدلت فيه كل مرات ظهور الجزء القديم. وإذا كان الجديد نصًا فارغًا فأنت تحذف.'),
      py(`
phone = "+20 100-555-0199"
clean = phone.replace(" ", "").replace("-", "")
print(clean)

text = "I like tea. Tea is good."
print(text.replace("tea", "coffee"))
`, '+201005550199\nI like coffee. Tea is good.', {
        notes: {
          2: ['First without spaces, then without hyphens.', 'أولًا دون مسافات، ثم دون شرطات.'],
          6: ['Capital and small letters are different characters, so “Tea” stays.', 'الأحرف الكبيرة والصغيرة مختلفة، لذلك تبقى “Tea”.'],
        },
      }),
      p('Single characters cannot be exchanged in place, because texts are immutable:', 'ولا يمكن استبدال حرف واحد في مكانه لأن النصوص غير قابلة للتغيير:'),
      py(`
word = "cat"
word[0] = "b"
`, '', { err: "TypeError: 'str' object does not support item assignment" }),
      p('Instead you build a new text: `word = "b" + word[1:]`.', 'بدلًا من ذلك تبني نصًا جديدًا: `word = "b" + word[1:]`.'),
    ],
    check: [
      bug('python', ['The program should print `HELLO` but prints `hello`. Repair one line.', 'يجب أن يطبع البرنامج `HELLO` لكنه يطبع `hello`. أصلح سطرًا واحدًا.'], `
word = "hello"
word.upper()
print(word)
`, 2, 'word = word.upper()', 'HELLO', ['`upper` returns a new text and leaves the old one as it was. Only the assignment makes `word` stand for the new one.', '`upper` تعيد نصًا جديدًا وتترك القديم كما كان. الإسناد وحده يجعل `word` تدل على الجديد.']),
      predict('python', `
s = "programming"
print(s.count("m"), s.find("g"))
`, '2 3', ['Two times m. The first g is at position 3: p 0, r 1, o 2, g 3.', 'الحرف m مرتان. وأول g في الموضع 3: p 0، r 1، o 2، g 3.']),
      mcq(['How do you check whether a user agreed, no matter how they typed “yes”?', 'كيف تتحقق من موافقة المستخدم مهما كانت طريقة كتابته لكلمة “yes”؟'], [
        no('answer == "yes"', ['“Yes” and “YES ” would be rejected.', 'سيُرفض “Yes” و“YES ”.']),
        yes('answer.strip().lower() == "yes"', ['First tidy up, then compare.', 'نظّف أولًا ثم قارن.']),
        no('"yes" in answer.upper()', ['After `upper` there are only capital letters, so a small “yes” is never found.', 'بعد `upper` لا توجد إلا أحرف كبيرة، فلن يُعثر على “yes” الصغيرة أبدًا.']),
      ]),
    ],
    src: ['py-types-ref', 'py-intro'],
  },

  'py-split-join': {
    goal: ['You will cut a text into pieces, put pieces together again, and lay out results as a readable table.', 'ستقسّم النص إلى قطع، وتجمع القطع من جديد، وترتب النتائج في جدول مقروء.'],
    blocks: [
      h('Splitting', 'التقسيم'),
      p('Data often arrives as one long line: `Lina;20;Cairo`. `split` cuts it at a separator and gives you a [[list|list]] of the pieces. Without a separator it cuts at spaces.', 'كثيرًا ما تصل البيانات في سطر طويل واحد: `Lina;20;Cairo`. تقسّمه `split` عند فاصل معيّن وتعطيك [[list|قائمة]] بالقطع. ومن دون تحديد فاصل تقسّم عند المسافات.'),
      py(`
line = "Lina;20;Cairo"
parts = line.split(";")
print(parts)

name, age, city = parts
print(name, "lives in", city)
print(int(age) + 1)
print("one  two   three".split())
`, "['Lina', '20', 'Cairo']\nLina lives in Cairo\n21\n['one', 'two', 'three']", {
        notes: {
          5: ['Three pieces, three names.', 'ثلاث قطع وثلاثة أسماء.'],
          7: ['The pieces are texts, even the 20. Convert before you calculate.', 'القطع نصوص، حتى 20. حوّل قبل الحساب.'],
          8: ['Without a separator, several spaces in a row count as one.', 'من دون فاصل تُعدّ المسافات المتتالية مسافة واحدة.'],
        },
      }),

      h('Joining', 'الدمج'),
      p('`join` is the way back. It looks unusual: the **separator** comes first, then the list.', '`join` هي طريق العودة. تبدو غير مألوفة: **الفاصل** أولًا ثم القائمة.'),
      py(`
words = ["bread", "milk", "eggs"]
print(", ".join(words))
print("-".join(["2026", "12", "25"]))
print("".join(["J", "V", "M"]))
`, 'bread, milk, eggs\n2026-12-25\nJVM', { notes: { 2: ['Read it as: glue with “, ” between the words. Only between them, never at the end.', 'اقرأها: الصق الكلمات وبينها “, ”. بينها فقط، ولا شيء في النهاية.'] } }),
      p('All elements have to be texts. With numbers, `join` stops:', 'يجب أن تكون كل العناصر نصوصًا. مع الأعداد تتوقف `join`:'),
      py(`
print("+".join([1, 2, 3]))
`, '', { err: 'TypeError: sequence item 0: expected str instance, int found' }),
      p('Splitting, changing and joining together make a very common pattern. This program writes every word with a capital letter:', 'التقسيم ثم التغيير ثم الدمج نمط شائع جدًا. هذا البرنامج يجعل أول حرف من كل كلمة كبيرًا:'),
      trace('py-split-join', 'python', `
title = "the old man"
result = []
for word in title.split():
    result.append(word.capitalize())
print(" ".join(result))
`, {
        notes: {
          3: ['Cut into words.', 'قسّم إلى كلمات.'],
          4: ['Change each one and collect it.', 'غيّر كل كلمة واجمعها.'],
          5: ['Glue them together with spaces.', 'الصقها وبينها مسافات.'],
        },
      }),
      ex(fill('python', ['Turn `10,20,30` into the sum 60.', 'حوّل `10,20,30` إلى المجموع 60.'], `
text = "10,20,30"
total = 0
for piece in text.⟦0⟧(","):
    total += ⟦1⟧(piece)
print(total)
`, [
        ['split', ['Cuts the text at each comma.', 'تقسّم النص عند كل فاصلة.']],
        ['int', ['The pieces are still texts. `int` turns them into numbers. (With `float` the output would be 60.0.)', 'القطع ما زالت نصوصًا، و`int` تحوّلها إلى أعداد. (مع `float` يكون الإخراج 60.0.)']],
      ], '60')),

      h('String formatting', 'تنسيق النصوص'),
      p('You know f-strings from module 4. Together with lists they lay out whole reports. The width can come from the data itself:', 'تعرف نصوص f من الوحدة 4. ومع القوائم تستطيع ترتيب تقارير كاملة، ويمكن أن يأتي العرض من البيانات نفسها:'),
      py(`
rows = [("Tea", 2.5), ("Sandwich", 6.75), ("Cake", 4)]
width = max(len(name) for name, price in rows)

for name, price in rows:
    print(f"{name:<{width}}  {price:>6.2f}")
print("-" * (width + 8))
`, 'Tea         2.50\nSandwich    6.75\nCake        4.00\n----------------', {
        notes: {
          2: ['The length of the longest name. The part in the brackets is a short loop; module 13 explains it.', 'طول أطول اسم. ما بين القوسين حلقة مختصرة تشرحها الوحدة 13.'],
          5: ['`<` to the left with this width, `>` to the right with 6 characters and 2 decimals.', '`<` إلى اليسار بهذا العرض، و`>` إلى اليمين بعرض 6 خانات ومنزلتين عشريتين.'],
          6: ['A line of the right length.', 'خط بالطول المناسب.'],
        },
      }),
      p('If a text has several lines, write it in three quotation marks. The line breaks are kept:', 'إذا كان النص من عدة أسطر فاكتبه بين ثلاث علامات اقتباس، فتبقى فواصل الأسطر:'),
      py(`
name = "Omar"
message = f"""Dear {name},
your order is ready.
See you soon!"""
print(message)
print(len(message.splitlines()), "lines")
`, 'Dear Omar,\nyour order is ready.\nSee you soon!\n3 lines'),
      reveal(['Why should I not glue a long text together with `+=` in a loop?', 'لماذا لا أركّب نصًا طويلًا بـ `+=` داخل حلقة؟'], ['Texts cannot change, so every `+=` may create a completely new text and copy everything collected so far. For ten pieces nobody notices. For 100,000 it can become slow. Collecting in a list and joining once at the end is always safe.', 'لا يمكن تغيير النصوص، لذلك قد ينشئ كل `+=` نصًا جديدًا بالكامل وينسخ كل ما جُمع. مع عشر قطع لا يلاحظ أحد، أما مع 100,000 فقد يصبح بطيئًا. التجميع في قائمة ثم الدمج مرة واحدة في النهاية آمن دائمًا.']),
      adv('For comma-separated files use the module `csv` instead of `split(",")`. It copes with values that contain commas themselves, such as `"Cairo, Egypt"`.', 'لملفات القيم المفصولة بفواصل استخدم الوحدة `csv` بدل `split(",")`، فهي تتعامل مع القيم التي تحتوي على فواصل مثل `"Cairo, Egypt"`.'),
    ],
    check: [
      predict('python', `
date = "25/12/2026"
day, month, year = date.split("/")
print("-".join([year, month, day]))
`, '2026-12-25', ['Cut at the slashes, then glued in a new order with hyphens.', 'قُسّم عند الشرطات المائلة ثم أُلصق بترتيب جديد وبينها شرطات عادية.']),
      mcq(['What does `"a,b,,c".split(",")` give?', 'ماذا تعطي `"a,b,,c".split(",")`؟'], [
        no("['a', 'b', 'c']", ['With an explicit separator, nothing is skipped.', 'مع فاصل محدد لا يُتجاوز شيء.']),
        yes("['a', 'b', '', 'c']", ['Between the two commas there is an empty text. Only `split()` without a separator merges gaps.', 'بين الفاصلتين نص فارغ. وحدها `split()` دون فاصل تدمج الفراغات.']),
        no("['a,b', 'c']", ['Every comma is a place to cut.', 'كل فاصلة موضع للقطع.']),
      ]),
      write('python', ['Turn the names around: from `Haddad, Lina` make `Lina Haddad`.', 'اعكس الاسم: من `Haddad, Lina` اصنع `Lina Haddad`.'], `
full = "Haddad, Lina"
print(full)
`, `
full = "Haddad, Lina"
last, first = full.split(", ")
print(first, last)
`, 'Lina Haddad', ['Split at `", "`, comma and space together, and unpack into two names.', 'قسّم عند `", "` أي الفاصلة والمسافة معًا، ثم فكّك إلى اسمين.'], ['The separator may be several characters long. After unpacking, you print the two in the order you like.', 'يمكن أن يتكون الفاصل من عدة حروف. وبعد التفكيك تطبعهما بالترتيب الذي تريده.']),
    ],
    src: ['py-types-ref', 'py-io'],
  },
} satisfies LessonFile;
