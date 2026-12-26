import { type LessonFile, adv, bug, ex, fill, h, like, mcq, no, ol, order, p, predict, py, reveal, shell, table, text, tip, warn, write, yes } from '../dsl.ts';

export default {
  'py-files': {
    goal: ['Your programs will remember things after they have ended: you will read files, write them, and build paths that work on every computer.', 'ستتذكر برامجك الأشياء بعد انتهائها: ستقرأ الملفات وتكتبها وتبني مسارات تعمل على كل حاسوب.'],
    blocks: [
      p('Variables live in memory. When the program ends, they are gone. What should last has to go into a file on the drive.', 'المتغيرات تعيش في الذاكرة وتختفي عند انتهاء البرنامج. وما يجب أن يبقى يوضع في ملف على القرص.'),
      tip('The programs on this page work with real files, but in a small folder inside your browser that is emptied before every run. Nothing on your computer is read or changed. On your own Python the same code uses your real folders.', 'تعمل البرامج في هذه الصفحة مع ملفات حقيقية، لكن داخل مجلد صغير في متصفحك يُفرَّغ قبل كل تشغيل. لا يُقرأ ولا يُغيَّر شيء على حاسوبك. وعندما تشغّل الشيفرة نفسها ببايثون على حاسوبك فإنها تستخدم مجلداتك الحقيقية.'),
      h('Reading files', 'قراءة الملفات'),
      p('`open` opens a file and gives you a file object. Next to this program lies a file called `shopping.txt`; tap its tab to look at it.', '`open` تفتح ملفًا وتعطيك كائن ملف. بجانب هذا البرنامج ملف اسمه `shopping.txt`، اضغط على تبويبه لتراه.'),
      py(`
with open("shopping.txt", encoding="utf-8") as file:
    text = file.read()

print(text)
print(len(text.splitlines()), "things to buy")
`, 'milk\nbread\neggs\n\n3 things to buy', {
        files: { 'shopping.txt': 'milk\nbread\neggs\n' },
        notes: {
          1: ['Open the file and call it `file`. `encoding="utf-8"` makes sure that Arabic, é and ü are read properly everywhere.', 'افتح الملف وسمّه `file`. تضمن `encoding="utf-8"` قراءة العربية وé وü بشكل صحيح في كل مكان.'],
          2: ['The whole content as one long text.', 'المحتوى كله كنص واحد طويل.'],
          4: ['Out of the `with` block: the file has been closed automatically.', 'خارج كتلة `with`: أُغلق الملف تلقائيًا.'],
        },
      }),
      p('`with` is the important word. It guarantees that the file is closed again, even if an error happens inside the block. Without it you would have to remember `file.close()` yourself.', '`with` هي الكلمة المهمة. تضمن إغلاق الملف حتى لو حدث خطأ داخل الكتلة. ومن دونها عليك أن تتذكر `file.close()` بنفسك.'),
      p('Often you want to go **line by line**. A file can be used directly in a `for` loop. This also works for files that would be too large for the memory.', 'وكثيرًا ما تريد المرور **سطرًا سطرًا**. يمكن استخدام الملف مباشرة في حلقة `for`، وهذا يعمل حتى مع ملفات أكبر من أن تتسع لها الذاكرة.'),
      py(`
total = 0
with open("prices.txt", encoding="utf-8") as file:
    for line in file:
        name, price = line.strip().split(";")
        total += float(price)
        print(name)
print("Total:", total)
`, 'tea\ncoffee\ncake\nTotal: 9.5', {
        files: { 'prices.txt': 'tea;2\ncoffee;3.5\ncake;4\n' },
        notes: {
          4: ['Every line ends with an invisible line break. `strip` removes it, `split` takes the line apart.', 'ينتهي كل سطر بفاصل سطر غير مرئي. تزيله `strip` ثم تفكك `split` السطر.'],
        },
      }),

      h('Writing files', 'كتابة الملفات'),
      p('The second argument of `open` is the **mode**: what do you intend to do?', 'الوسيط الثاني في `open` هو **الوضع (mode)**: ماذا تنوي أن تفعل؟'),
      table(
        [['Mode', 'الوضع'], ['Meaning', 'المعنى'], ['If the file exists', 'إذا كان الملف موجودًا']],
        ['"r"', ['read (the default)', 'قراءة (الوضع الافتراضي)'], ['it is read', 'يُقرأ']],
        ['"w"', ['write', 'كتابة'], ['**everything in it is deleted**', '**يُحذف كل ما فيه**']],
        ['"a"', ['append', 'إضافة'], ['new text goes to the end', 'يوضع النص الجديد في النهاية']],
        ['"x"', ['create', 'إنشاء'], ['an error, nothing is lost', 'يحدث خطأ ولا يضيع شيء']],
      ),
      py(`
with open("diary.txt", "w", encoding="utf-8") as file:
    file.write("Monday: rain\\n")
    file.write("Tuesday: sun\\n")

with open("diary.txt", "a", encoding="utf-8") as file:
    file.write("Wednesday: wind\\n")

with open("diary.txt", encoding="utf-8") as file:
    print(file.read())
`, 'Monday: rain\nTuesday: sun\nWednesday: wind', {
        notes: {
          2: ['`write` adds no line break by itself. You write `\\n` where you want one.', 'لا تضيف `write` فاصل سطر من نفسها. اكتب `\\n` حيث تريده.'],
          5: ['`"a"` keeps what is there.', '`"a"` تحافظ على الموجود.'],
        },
      }),
      ex(bug('python', ['Both names should end up in the file, but only Omar does. Repair one line.', 'يجب أن يوجد الاسمان في الملف لكن لا يبقى إلا Omar. أصلح سطرًا واحدًا.'], `
with open("guests.txt", "w") as f:
    f.write("Lina\\n")
with open("guests.txt", "w") as f:
    f.write("Omar\\n")
print(open("guests.txt").read())
`, 3, 'with open("guests.txt", "a") as f:', 'Lina\nOmar', ['Opening with `"w"` empties the file at once, even before anything is written. `"a"` continues at the end.', 'الفتح بـ `"w"` يفرّغ الملف فورًا حتى قبل كتابة أي شيء، أما `"a"` فتكمل من النهاية.'])),

      h('Working with paths', 'التعامل مع المسارات'),
      p('A **path** says where a file is. `"notes.txt"` without a folder means: in the folder the program was started from. That is the most common reason for a `FileNotFoundError`: the file exists, but the terminal is in another folder.', '**المسار (path)** يحدد مكان الملف. `"notes.txt"` دون مجلد تعني: في المجلد الذي شُغّل منه البرنامج. وهذا أشهر سبب للخطأ `FileNotFoundError`: الملف موجود لكن الطرفية في مجلد آخر.'),
      p('Windows separates folders with `\\`, macOS and Linux with `/`. The module `pathlib` takes care of that. You join parts with the slash, and it does the right thing on every system.', 'يفصل ويندوز بين المجلدات بـ `\\`، وماك ولينكس بـ `/`. تتولى الوحدة `pathlib` هذا الفرق: تربط الأجزاء بالشرطة المائلة فتفعل الصواب على كل نظام.'),
      py(`
from pathlib import Path

folder = Path("reports")
folder.mkdir(exist_ok=True)

file = folder / "january.txt"
file.write_text("Sales: 120", encoding="utf-8")

print(file.exists())
print(file.name, file.stem, file.suffix)
print(file.read_text(encoding="utf-8"))
for found in folder.glob("*.txt"):
    print("Found:", found.name)
`, 'True\njanuary.txt january .txt\nSales: 120\nFound: january.txt', {
        notes: {
          4: ['Makes the folder. `exist_ok=True` means: no complaint if it is already there.', 'ينشئ المجلد. `exist_ok=True` تعني: لا تعترض إن كان موجودًا.'],
          6: ['Here `/` does not divide. It joins two parts of a path.', 'العلامة `/` هنا لا تقسم، بل تربط جزأين من المسار.'],
          7: ['Shortcut for small files: open, write, close in one step.', 'اختصار للملفات الصغيرة: فتح وكتابة وإغلاق في خطوة واحدة.'],
          12: ['`*` stands for “anything”: all files ending in `.txt`.', '`*` تعني «أي شيء»: كل الملفات المنتهية بـ `.txt`.'],
        },
      }),
      ex(write('python', ['Count how many lines of `log.txt` contain the word `error`. The answer is 2.', 'اعدد كم سطرًا في `log.txt` يحتوي على الكلمة `error`. الجواب 2.'], `
from pathlib import Path
Path("log.txt").write_text("start\\nerror: disk\\nok\\nerror: net\\n")

count = 0
print(count)
`, `
from pathlib import Path
Path("log.txt").write_text("start\\nerror: disk\\nok\\nerror: net\\n")

count = 0
with open("log.txt") as file:
    for line in file:
        if "error" in line:
            count += 1
print(count)
`, '2', ['Open the file, loop over the lines, and ask `"error" in line`.', 'افتح الملف، ومُر على الأسطر، واسأل `"error" in line`.'], ['The same counting pattern as always. The only new thing is that the items come from a file.', 'نمط العدّ نفسه دائمًا. الجديد الوحيد أن العناصر تأتي من ملف.'])),
    ],
    check: [
      mcq(['You open an important file with `open("data.txt", "w")` and then the program crashes before it writes anything. What is in the file?', 'فتحت ملفًا مهمًا بـ `open("data.txt", "w")` ثم انهار البرنامج قبل أن يكتب شيئًا. ماذا بقي في الملف؟'], [
        no(['The old content', 'المحتوى القديم'], ['Unfortunately not. Opening alone has already emptied it.', 'للأسف لا. الفتح وحده أفرغه.']),
        yes(['Nothing', 'لا شيء'], ['`"w"` empties the file at the moment of opening. That is why people make a copy first.', '`"w"` تفرّغ الملف لحظة الفتح، لذلك ينسخ الناس الملف أولًا.']),
        no(['An error message', 'رسالة خطأ'], ['Messages go to the screen, not into your file.', 'تذهب الرسائل إلى الشاشة لا إلى ملفك.']),
      ]),
      fill('python', ['Complete the program so that it writes the file and reads it back.', 'أكمل البرنامج ليكتب الملف ثم يقرأه.'], `
with open("n.txt", ⟦0⟧) as f:
    f.write("42")
⟦1⟧ open("n.txt") as f:
    print(int(f.read()) + 1)
`, [
        [['"w"', "'w'", '"x"', "'x'"], ['To write you need a writing mode. (`"x"` works too, because the file does not exist yet.)', 'للكتابة تحتاج إلى وضع كتابة. (تعمل `"x"` أيضًا لأن الملف غير موجود بعد.)']],
        ['with', ['`with` closes the file at the end of the block.', '`with` تغلق الملف في نهاية الكتلة.']],
      ], '43'),
      mcq(['`open("notes.txt")` reports `FileNotFoundError`, although you can see the file in its folder. What do you check first?', 'يبلغ `open("notes.txt")` عن `FileNotFoundError` مع أنك ترى الملف في مجلده. ماذا تفحص أولًا؟'], [
        yes(['In which folder the program is being run', 'المجلد الذي يُشغَّل منه البرنامج'], ['`print(Path.cwd())` shows it. A bare file name is looked for exactly there.', 'يعرضه `print(Path.cwd())`، واسم الملف وحده يُبحث عنه هناك بالضبط.']),
        no(['Whether Python is installed properly', 'هل بايثون مثبتة بشكل سليم'], ['It is: Python was able to report the error.', 'نعم هي كذلك: فقد استطاعت الإبلاغ عن الخطأ.']),
        no(['Whether the file is large enough', 'هل الملف كبير بما يكفي'], ['Even an empty file can be opened.', 'حتى الملف الفارغ يمكن فتحه.']),
      ]),
    ],
    src: ['py-io', 'py-pathlib', 'py-functions-ref'],
  },

  'py-modules': {
    goal: ['You will use the tools that come with Python, split your own programs into several files, and understand how packages are built.', 'ستستخدم الأدوات المرفقة مع بايثون، وتقسم برامجك إلى عدة ملفات، وتفهم كيف تُبنى الحزم.'],
    blocks: [
      h('Importing modules', 'استيراد الوحدات'),
      p('A [[module|module]] is a file with Python code that others can use. Python brings along almost 200 of them, the **standard library**. `import` makes a module available.', '[[module|الوحدة (module)]] ملف فيه شيفرة بايثون يمكن للآخرين استخدامها. تأتي مع بايثون نحو 200 وحدة تسمى **المكتبة القياسية**. و`import` تجعل الوحدة متاحة.'),
      py(`
import math
from statistics import mean
import datetime as dt

print(math.sqrt(81))
print(round(math.pi, 4))
print(mean([4, 8, 9]))
print((dt.date(2027, 1, 1) - dt.date(2026, 12, 25)).days, "days")
`, '9.0\n3.1416\n7\n7 days', {
        notes: {
          1: ['The whole module. Its contents are reached with a dot: `math.sqrt`.', 'الوحدة كلها. تصل إلى محتواها بنقطة: `math.sqrt`.'],
          2: ['Only one name out of it. It can then be used without a dot.', 'اسم واحد فقط منها، ويُستخدم بعدها دون نقطة.'],
          3: ['The whole module under a shorter name.', 'الوحدة كلها باسم أقصر.'],
          8: ['Two dates can be subtracted.', 'يمكن طرح تاريخين.'],
        },
      }),
      table(
        [['Module', 'الوحدة'], ['For what', 'لماذا تُستخدم']],
        ['math', ['roots, sine, pi, rounding up and down', 'الجذور والجيب وباي والتقريب إلى أعلى وأسفل']],
        ['random', ['dice, drawing lots, shuffling', 'النرد والسحب والخلط العشوائي']],
        ['datetime', ['dates, times, differences', 'التواريخ والأوقات والفروق بينها']],
        ['pathlib', ['files and folders', 'الملفات والمجلدات']],
        ['json, csv', ['two common formats for data', 'صيغتان شائعتان للبيانات']],
        ['collections', ['`Counter` counts things for you', '`Counter` تعدّ الأشياء بدلًا منك']],
      ),
      p('This program gives a different result each time. Press Run more than once:', 'يعطي هذا البرنامج نتيجة مختلفة في كل مرة. اضغط «شغّل» أكثر من مرة:'),
      py(`
import random

print("Dice:", random.randint(1, 6))
print("Winner:", random.choice(["Lina", "Omar", "Sara"]))
`, undefined, { notes: { 3: ['A whole number from 1 to 6. Here **both** ends are included, unlike with `range`.', 'عدد صحيح من 1 إلى 6. هنا الطرفان **داخلان** بخلاف `range`.'] } }),
      warn('Never call your own file `random.py`, `json.py` or like any other module you want to use. Python looks in your folder before it looks in its library, so it would import your file instead of the real module.', 'لا تسمِّ ملفك أبدًا `random.py` أو `json.py` أو باسم أي وحدة تريد استخدامها. تبحث بايثون في مجلدك قبل مكتبتها، فتستورد ملفك بدل الوحدة الحقيقية.'),

      h('Creating modules', 'إنشاء الوحدات'),
      p('A module of your own is nothing special: every `.py` file is one. Put functions that belong together in a file of their own and import them by the file name, without `.py`. Look at both tabs.', 'الوحدة الخاصة بك ليست شيئًا مميزًا: كل ملف `.py` وحدة. ضع الدوال المترابطة في ملف خاص واستوردها باسم الملف دون `.py`. انظر إلى التبويبين.'),
      py(`
import prices

print(prices.with_tax(100))
print(prices.TAX)
`, '119.0\n0.19', {
        files: { 'prices.py': 'TAX = 0.19\n\n\ndef with_tax(net):\n    return round(net * (1 + TAX), 2)\n\n\nif __name__ == "__main__":\n    print("Quick test:", with_tax(10))\n' },
        notes: { 1: ['Runs the file `prices.py` once and remembers what it defines.', 'تنفّذ الملف `prices.py` مرة واحدة وتتذكر ما عرّفه.'] },
      }),
      p('At the end of `prices.py` there is a line you will often see: `if __name__ == "__main__":`. It means “only when this file is started directly”. When it is imported, as here, the test below it does not run.', 'في نهاية `prices.py` سطر ستراه كثيرًا: `if __name__ == "__main__":`. معناه «فقط عندما يُشغَّل هذا الملف مباشرة». أما عند استيراده كما هنا فلا يُنفَّذ الاختبار الذي تحته.'),
      reveal(['How does Python know the difference?', 'كيف تعرف بايثون الفرق؟'], ['Every module has a variable called `__name__`. In the file you start, Python sets it to `"__main__"`. In an imported file it holds the name of the module, here `"prices"`.', 'لكل وحدة متغير اسمه `__name__`. في الملف الذي تشغّله تجعله بايثون `"__main__"`، وفي الملف المستورد يحمل اسم الوحدة، وهو هنا `"prices"`.']),

      h('Packages', 'الحزم'),
      p('When there are many modules, you sort them into folders. A folder with modules is a [[package|package]]. The file `__init__.py` marks it as such. It runs on the first import and is often empty.', 'عندما تكثر الوحدات ترتّبها في مجلدات. المجلد الذي يحتوي على وحدات هو [[package|حزمة (package)]]. الملف `__init__.py` يميّزه بهذه الصفة، ويُنفَّذ عند أول استيراد وغالبًا ما يكون فارغًا.'),
      text(`project/
    main.py
    shop/
        __init__.py
        prices.py
        stock.py`),
      p('The dots in the import follow the folders:', 'والنقاط في الاستيراد تتبع المجلدات:'),
      py(`
from shop.prices import with_tax
from shop import stock

print(with_tax(50))
print(stock.available("lamp"))
`, '59.5\nTrue', {
        files: {
          'shop/__init__.py': '',
          'shop/prices.py': 'def with_tax(net):\n    return round(net * 1.19, 2)\n',
          'shop/stock.py': 'items = {"lamp": 4, "chair": 0}\n\n\ndef available(name):\n    return items.get(name, 0) > 0\n',
        },
      }),
      like('A module is a drawer with tools. A package is the cabinet with labelled drawers. The standard library is a workshop that comes free with the house.', 'الوحدة دُرج فيه أدوات. والحزمة خزانة أدراجها معنونة. والمكتبة القياسية ورشة تأتي مجانًا مع البيت.'),
    ],
    check: [
      mcq(['After `import math`, how do you calculate the square root of 2?', 'بعد `import math` كيف تحسب الجذر التربيعي للعدد 2؟'], [
        no('sqrt(2)', ['That needs `from math import sqrt`.', 'هذا يحتاج إلى `from math import sqrt`.']),
        yes('math.sqrt(2)', ['The name of the module, a dot, the name of the function.', 'اسم الوحدة ثم نقطة ثم اسم الدالة.']),
        no('import sqrt(2)', ['`import` loads modules, it does not call functions.', '`import` تحمّل الوحدات ولا تستدعي الدوال.']),
      ]),
      mcq(['In `helper.py`, below `if __name__ == "__main__":`, stands `print("test")`. When does “test” appear?', 'في الملف `helper.py` تحت `if __name__ == "__main__":` يوجد `print("test")`. متى تظهر “test”؟'], [
        yes(['With `python helper.py`', 'عند `python helper.py`'], ['Started directly, the file is the main program.', 'عند تشغيله مباشرة يكون الملف هو البرنامج الرئيسي.']),
        no(['With `import helper` in another file', 'عند `import helper` في ملف آخر'], ['Then `__name__` is `"helper"` and the condition is false.', 'عندها يكون `__name__` هو `"helper"` والشرط خاطئ.']),
        no(['In both cases', 'في الحالتين'], ['Keeping the two cases apart is exactly what this line is for.', 'الفصل بين الحالتين هو بالضبط سبب وجود هذا السطر.']),
      ]),
      predict('python', `
from math import floor, ceil
print(floor(3.7), ceil(3.2))
`, '3 4', ['`floor` goes down to the floor, `ceil` up to the ceiling.', '`floor` تنزل إلى الأرضية و`ceil` تصعد إلى السقف.']),
    ],
    src: ['py-modules-doc', 'py-glossary'],
  },

  'py-pip': {
    goal: ['You will install packages written by other people and keep the packages of each project apart.', 'ستثبّت حزمًا كتبها آخرون، وتفصل بين حزم كل مشروع وآخر.'],
    blocks: [
      p('This lesson takes place in the terminal of your own computer. The commands cannot be run on this page.', 'هذا الدرس يجري في طرفية حاسوبك أنت، ولا يمكن تنفيذ الأوامر في هذه الصفحة.'),
      h('pip', 'pip'),
      p('Beyond the standard library there is a public collection with several hundred thousand packages: **PyPI**, the Python Package Index. The program [[pip|pip]] fetches a package from there and installs it, along with everything that package needs itself.', 'إلى جانب المكتبة القياسية توجد مجموعة عامة فيها مئات الآلاف من الحزم: **PyPI** أي فهرس حزم بايثون. يحضر البرنامج [[pip|pip]] الحزمة من هناك ويثبّتها مع كل ما تحتاجه هي نفسها.'),
      shell('python -m pip install requests'),
      p('`python -m pip` means: start the module `pip` with exactly this Python. If several versions are installed, the package then lands with the right one. A few more commands:', '`python -m pip` تعني: شغّل الوحدة `pip` بهذه النسخة من بايثون بالذات. إذا كانت عدة نسخ مثبتة فستذهب الحزمة إلى النسخة الصحيحة. وهذه أوامر أخرى:'),
      table(
        [['Command', 'الأمر'], ['What it does', 'ماذا يفعل']],
        ['python -m pip list', ['shows what is installed', 'يعرض المثبَّت']],
        ['python -m pip install "pandas>=3"', ['installs version 3 or newer', 'يثبّت النسخة 3 أو أحدث']],
        ['python -m pip install --upgrade pandas', ['updates to the latest version', 'يحدّث إلى أحدث نسخة']],
        ['python -m pip uninstall requests', ['removes the package', 'يزيل الحزمة']],
      ),
      warn('Anybody may publish on PyPI. Copy the name of a package from its official website and do not guess: some people upload harmful packages under names that differ from a famous one by a single letter.', 'يمكن لأي شخص النشر على PyPI. انسخ اسم الحزمة من موقعها الرسمي ولا تخمّن: يرفع بعض الناس حزمًا ضارة بأسماء تختلف عن الحزمة الشهيرة بحرف واحد.'),

      h('Virtual environments', 'البيئات الافتراضية'),
      p('Project A needs version 1 of a package, project B needs version 2. Both cannot be installed in the same place. A [[venv|virtual environment]] solves this: a folder with its own Python and its own packages, one for each project.', 'يحتاج المشروع A إلى النسخة 1 من حزمة، ويحتاج المشروع B إلى النسخة 2، ولا يمكن تثبيت الاثنتين في المكان نفسه. [[venv|البيئة الافتراضية]] تحل ذلك: مجلد فيه بايثون خاصة وحزم خاصة، لكل مشروع واحد.'),
      like('It is like a separate kitchen cupboard for each flatmate. Nobody uses up the other’s salt, and whoever moves out simply takes the cupboard along.', 'الأمر مثل خزانة مطبخ منفصلة لكل ساكن. لا أحد يستهلك ملح الآخر، ومن ينتقل يأخذ خزانته معه.'),
      ol(
        ['Go to the folder of the project and create the environment. The last word is the name of the folder; `.venv` is usual.', 'انتقل إلى مجلد المشروع وأنشئ البيئة. الكلمة الأخيرة هي اسم المجلد، والمعتاد `.venv`.'],
        ['Activate it. From now on `python` and `pip` in this terminal mean the ones in the folder.', 'فعّلها. من الآن تعني `python` و`pip` في هذه الطرفية الموجودتين في المجلد.'],
        ['Install what you need, and work.', 'ثبّت ما تحتاجه واعمل.'],
      ),
      shell('python -m venv .venv'),
      p('Activating looks different on each system:', 'التفعيل يختلف حسب النظام:'),
      table(
        [['System', 'النظام'], ['Command', 'الأمر']],
        [['Windows, PowerShell', 'ويندوز، PowerShell'], '.venv\\Scripts\\Activate.ps1'],
        [['Windows, Command Prompt', 'ويندوز، موجه الأوامر'], '.venv\\Scripts\\activate.bat'],
        [['macOS and Linux', 'ماك ولينكس'], 'source .venv/bin/activate'],
      ),
      p('You can tell it worked by `(.venv)` at the beginning of the line. `deactivate` leads back out.', 'تعرف أن التفعيل نجح من ظهور `(.venv)` في بداية السطر. و`deactivate` تعيدك إلى الخارج.'),
      p('So that others can rebuild your environment, write the packages into a file called `requirements.txt`. The first command creates it, the second is what the others type:', 'ولكي يستطيع الآخرون بناء بيئتك من جديد اكتب الحزم في ملف اسمه `requirements.txt`. الأمر الأول ينشئه، والثاني هو ما يكتبه الآخرون:'),
      shell('python -m pip freeze > requirements.txt'),
      shell('python -m pip install -r requirements.txt'),
      tip('Share `requirements.txt`, but never the folder `.venv`. It is large, belongs to your computer only, and can be rebuilt at any time. If something is broken, delete the folder and create it again.', 'شارك `requirements.txt` ولا تشارك مجلد `.venv` أبدًا. فهو كبير وخاص بحاسوبك ويمكن إعادة بنائه في أي وقت. إذا تعطل شيء فاحذف المجلد وأنشئه من جديد.'),
      ex(order(
        ['You start a new project that needs pandas. In which order do you proceed?', 'تبدأ مشروعًا جديدًا يحتاج إلى pandas. بأي ترتيب تعمل؟'],
        [
          ['Create and enter the project folder', 'أنشئ مجلد المشروع وادخله'],
          ['`python -m venv .venv`', '`python -m venv .venv`'],
          ['Activate the environment', 'فعّل البيئة'],
          ['`python -m pip install pandas`', '`python -m pip install pandas`'],
          ['`python -m pip freeze > requirements.txt`', '`python -m pip freeze > requirements.txt`'],
        ],
        ['If you install before activating, pandas ends up in the general Python, and the environment stays empty. The list can only be written when everything is there.', 'إذا ثبّتت قبل التفعيل ذهبت pandas إلى بايثون العامة وبقيت البيئة فارغة. ولا يمكن كتابة القائمة إلا عندما يكون كل شيء موجودًا.'],
      )),
      reveal(['Linux says “externally-managed-environment”. What now?', 'يقول لينكس “externally-managed-environment”. ماذا أفعل؟'], ['The system itself uses this Python and protects it from changes. It is not a fault: create a virtual environment and install there.', 'يستخدم النظام نفسه هذه النسخة من بايثون ويحميها من التغيير. هذا ليس عطلًا: أنشئ بيئة افتراضية وثبّت فيها.']),
      adv('Many teams now use `uv` or `poetry`, which combine installing and environments in one tool. Under the surface they do what you have just learned.', 'تستخدم فرق كثيرة الآن `uv` أو `poetry` اللتين تجمعان التثبيت والبيئات في أداة واحدة، وتفعلان في الداخل ما تعلمته للتو.'),
    ],
    check: [
      mcq(['You ran `python -m pip install requests`, but the program says `ModuleNotFoundError: No module named \'requests\'`. What is the most likely cause?', 'نفّذت `python -m pip install requests` لكن البرنامج يقول `ModuleNotFoundError: No module named \'requests\'`. ما السبب الأرجح؟'], [
        yes(['The program is run by a different Python than the one you installed into', 'تشغّل البرنامج نسخة بايثون غير التي ثبّتت فيها'], ['For example, the environment is active in the terminal, but the editor uses the general Python. Choose the right one in the editor.', 'مثلًا تكون البيئة مفعّلة في الطرفية بينما يستخدم المحرر بايثون العامة. اختر النسخة الصحيحة في المحرر.']),
        no(['The internet is down', 'الإنترنت مقطوع'], ['`import` needs no internet. It only looks on your drive.', 'لا تحتاج `import` إلى الإنترنت، فهي تبحث في قرصك فقط.']),
        no(['Packages only work after a restart', 'لا تعمل الحزم إلا بعد إعادة التشغيل'], ['They are available immediately.', 'تكون متاحة فورًا.']),
      ]),
      mcq(['Why does each project get its own virtual environment?', 'لماذا يحصل كل مشروع على بيئة افتراضية خاصة؟'], [
        yes(['So that projects can use different versions of the same package', 'لكي تستخدم المشاريع نسخًا مختلفة من الحزمة نفسها'], ['And so that you know exactly what a project really needs.', 'ولكي تعرف بالضبط ما يحتاجه المشروع فعلًا.']),
        no(['So that the program runs faster', 'لكي يعمل البرنامج أسرع'], ['The speed stays the same.', 'تبقى السرعة نفسها.']),
        no(['So that viruses cannot get in', 'لكي لا تدخل الفيروسات'], ['An environment separates packages. It is not a security wall.', 'البيئة تفصل بين الحزم وليست جدار حماية.']),
      ]),
    ],
    src: ['py-venv', 'py-modules-doc', 'py-using'],
  },
} satisfies LessonFile;
