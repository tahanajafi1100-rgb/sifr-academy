import { type LessonFile, bug, ex, fact, fill, h, like, mcq, no, ol, order, p, predict, py, reveal, shell, sort, table, text, tip, ul, vis, warn, write, yes } from '../dsl.ts';

export default {
  'py-what': {
    goal: ['After this lesson you can say what Python is, where it comes from and what people build with it. You will also have read your first real program.', 'بعد هذا الدرس ستعرف ما هي بايثون ومن أين جاءت وماذا يبني الناس بها، وستكون قد قرأت أول برنامج حقيقي لك.'],
    blocks: [
      h('What is Python?', 'ما هي بايثون؟'),
      p('Python is a [[language|programming language]] that was designed to be easy to read. Here is a complete program. Read it aloud before you tap anything.', 'بايثون [[language|لغة برمجة]] صُمّمت لتكون سهلة القراءة. هذا برنامج كامل. اقرأه بصوت عالٍ قبل أن تضغط على أي شيء.'),
      py(`
cities = ["Cairo", "Lagos", "Lima"]
for city in cities:
    print("Hello,", city)
`, 'Hello, Cairo\nHello, Lagos\nHello, Lima', {
        notes: {
          1: ['Remember three city names, in this order, as `cities`.', 'تذكّر ثلاثة أسماء مدن بهذا الترتيب تحت الاسم `cities`.'],
          2: ['For each city in that list, do what is written below.', 'لكل مدينة في هذه القائمة، نفّذ المكتوب بالأسفل.'],
          3: ['Show “Hello,” and the name. The four spaces at the start tell Python that this line belongs to the one above.', 'اعرض “Hello,” ثم الاسم. المسافات الأربع في البداية تخبر بايثون أن هذا السطر تابع للسطر الذي فوقه.'],
        },
      }),
      p('The word “Python” is used for two things. It is the **language**: the words and rules you write with. And it is a **program**, called `python`, which reads your files and carries them out. That program is an [[interpreter|interpreter]].', 'تُستخدم كلمة «بايثون» لشيئين. فهي **اللغة**: الكلمات والقواعد التي تكتب بها. وهي أيضًا **برنامج** اسمه `python` يقرأ ملفاتك وينفّذها. هذا البرنامج [[interpreter|مفسّر]].'),
      vis('python-pipeline'),
      p('People describe Python with three longer words. You will meet them everywhere, so here is what they mean:', 'يصف الناس بايثون بثلاث عبارات أطول. ستقابلها في كل مكان، وهذا معناها:'),
      ul(
        ['**General-purpose:** it was not made for one kind of task. The same language is used for websites, science and small helper scripts.', '**متعددة الأغراض (general-purpose):** لم تُصنع لمهمة واحدة. تُستخدم اللغة نفسها للمواقع والعلوم والبرامج المساعدة الصغيرة.'],
        ['**High-level:** it hides the details of the machine. You never say where in memory something should be kept.', '**عالية المستوى (high-level):** تخفي تفاصيل الآلة، فلا تحدد أبدًا أين يُحفظ شيء في الذاكرة.'],
        ['**Dynamically typed:** you do not announce what kind of value a name will hold. Python finds out while the program is running.', '**ديناميكية الأنواع (dynamically typed):** لا تعلن مسبقًا نوع القيمة التي سيحملها الاسم، بل تعرفه بايثون أثناء عمل البرنامج.'],
      ),

      h('Why was it created?', 'لماذا أُنشئت؟'),
      p('In the late 1980s Guido van Rossum worked at CWI, a research centre in Amsterdam. For managing computers his group had two tools. C programs were powerful but took long to write. Shell scripts were quick to write but limited. He wanted something in between: short and readable, yet able to grow.', 'في أواخر الثمانينيات كان Guido van Rossum يعمل في CWI، وهو مركز أبحاث في أمستردام. كانت لدى مجموعته أداتان لإدارة الحواسيب: برامج بلغة C قوية لكن كتابتها طويلة، وبرامج أوامر (shell scripts) سريعة الكتابة لكنها محدودة. فأراد شيئًا بينهما: قصيرًا ومقروءًا، ومع ذلك قادرًا على النمو.'),
      p('He started during the Christmas holidays of 1989. Many ideas, such as grouping lines by indenting them, came from ABC, a teaching language he had worked on before.', 'بدأ العمل في عطلة عيد الميلاد عام 1989. وجاءت أفكار كثيرة، مثل تجميع الأسطر بإزاحتها إلى الداخل، من لغة تعليمية اسمها ABC كان قد عمل عليها من قبل.'),
      table(
        [['Year', 'السنة'], ['What happened', 'ماذا حدث']],
        ['1989', ['Work on Python begins as a holiday project.', 'يبدأ العمل على بايثون كمشروع في العطلة.']],
        ['1991', ['The first version is shared with the public.', 'تُنشر أول نسخة للجميع.']],
        ['2000', ['Python 2 appears.', 'تظهر بايثون 2.']],
        ['2008', ['Python 3 appears. It repairs old design mistakes, so some older programs have to be changed.', 'تظهر بايثون 3. تصلح أخطاء تصميم قديمة، لذلك وجب تعديل بعض البرامج القديمة.']],
        ['2020', ['Support for Python 2 ends. When people say Python today, they mean Python 3.', 'ينتهي دعم بايثون 2. عندما يقول الناس بايثون اليوم فهم يقصدون بايثون 3.']],
      ),
      fact('The name has nothing to do with the snake. Van Rossum was reading scripts of the British comedy series “Monty Python’s Flying Circus” at the time and wanted a name that was short, unique and slightly mysterious.', 'لا علاقة للاسم بالأفعى. كان van Rossum يقرأ وقتها نصوص المسلسل الكوميدي البريطاني “Monty Python’s Flying Circus” وأراد اسمًا قصيرًا وفريدًا وغامضًا قليلًا.'),

      h('Where is Python used?', 'أين تُستخدم بايثون؟'),
      table(
        [['Field', 'المجال'], ['What people do there', 'ماذا يفعل الناس'], ['Tools you will hear about', 'أدوات ستسمع عنها']],
        [['Data and science', 'البيانات والعلوم'], ['Clean large tables, calculate, draw charts', 'تنظيف جداول كبيرة والحساب ورسم المخططات'], 'pandas, NumPy, Matplotlib'],
        [['Artificial intelligence', 'الذكاء الاصطناعي'], ['Train programs that recognise pictures or text', 'تدريب برامج تتعرف على الصور أو النصوص'], 'PyTorch, scikit-learn'],
        [['Websites, on the server', 'المواقع، من جهة الخادم'], ['Answer requests, talk to databases', 'الرد على الطلبات والتخاطب مع قواعد البيانات'], 'Django, Flask'],
        [['Automation', 'الأتمتة'], ['Rename 1,000 files, fill in reports, test other software', 'إعادة تسمية 1000 ملف وملء التقارير واختبار برامج أخرى'], ['the standard library that comes with Python', 'المكتبة القياسية المرفقة مع بايثون']],
        [['Teaching', 'التعليم'], ['First programming language in many schools and universities', 'أول لغة برمجة في مدارس وجامعات كثيرة'], 'IDLE, Thonny'],
      ),
      p('Python is not the first choice for everything. Browsers run JavaScript, phone apps are usually written in Kotlin or Swift, and programs for tiny chips are mostly written in C. Choosing a tool that fits is part of the craft.', 'ليست بايثون الخيار الأول لكل شيء. المتصفحات تشغّل JavaScript، وتطبيقات الهواتف تُكتب عادة بـ Kotlin أو Swift، وبرامج الشرائح الصغيرة جدًا تُكتب غالبًا بلغة C. اختيار الأداة المناسبة جزء من المهنة.'),
      ex(sort(
        ['Would people normally choose Python for this?', 'هل يختار الناس بايثون لهذا العمل عادة؟'],
        [['Yes, a natural choice', 'نعم، خيار طبيعي'], ['Usually another language', 'لغة أخرى عادة']],
        [
          [['Sorting 2,000 photos into folders by date', 'توزيع 2000 صورة على مجلدات حسب التاريخ'], 0, ['Automation with files is one of its classic jobs. Often it takes less than 20 lines.', 'أتمتة العمل مع الملفات من مهامها التقليدية، وكثيرًا ما تكفيها أقل من 20 سطرًا.']],
          [['An Android app for a restaurant', 'تطبيق أندرويد لمطعم'], 1, ['Android officially supports Kotlin and Java. Python can be made to work there, but it is an unusual route.', 'يدعم أندرويد رسميًا Kotlin وجافا. يمكن تشغيل بايثون عليه، لكنه طريق غير معتاد.']],
          [['Finding out which products sell best', 'معرفة المنتجات الأكثر مبيعًا'], 0, ['Reading a table and summing it up is where Python with pandas is at its best.', 'قراءة جدول وتلخيصه هو المجال الذي تتألق فيه بايثون مع pandas.']],
          [['A button that glows inside a web page', 'زر يتوهج داخل صفحة ويب'], 1, ['What happens inside the browser is the territory of CSS and JavaScript.', 'ما يحدث داخل المتصفح هو مجال CSS وJavaScript.']],
          [['Training a program to recognise plant diseases', 'تدريب برنامج على التعرف على أمراض النباتات'], 0, ['Most libraries for machine learning are made to be used from Python.', 'معظم مكتبات تعلم الآلة مصنوعة لتُستخدم من بايثون.']],
        ],
      )),
    ],
    check: [
      mcq(['What does the program called `python` do with your file `main.py`?', 'ماذا يفعل البرنامج `python` بملفك `main.py`؟'], [
        yes(['It reads it, translates it to bytecode in memory, and carries it out', 'يقرؤه ويترجمه إلى بايت كود في الذاكرة ثم ينفّذه'], ['All of this happens in one go, without a separate file that you would have to start.', 'يحدث كل ذلك دفعة واحدة، دون ملف منفصل عليك تشغيله.']),
        no(['It turns it into a program that needs no Python any more', 'يحوّله إلى برنامج لا يحتاج إلى بايثون بعد ذلك'], ['The interpreter has to be there every time the file is run.', 'يجب أن يكون المفسّر موجودًا في كل مرة يُشغَّل فيها الملف.']),
        no(['It sends it to the internet to be run', 'يرسله إلى الإنترنت ليُشغَّل هناك'], ['Everything happens on your own computer.', 'كل شيء يحدث على حاسوبك.']),
      ]),
      mcq(['Where does the name “Python” come from?', 'من أين جاء اسم «بايثون»؟'], [
        no(['From the snake', 'من الأفعى'], ['The logo shows two snakes, so many people think so. The snakes came later.', 'يظهر في الشعار ثعبانان، لذلك يظن كثيرون هذا. لكن الثعبانين جاءا لاحقًا.']),
        yes(['From a British comedy series', 'من مسلسل كوميدي بريطاني'], ['“Monty Python’s Flying Circus”. The official tutorial still contains little jokes about it.', 'وهو “Monty Python’s Flying Circus”. وما زالت في الدليل الرسمي نكات صغيرة عنه.']),
        no(['It is an abbreviation', 'هو اختصار'], ['The letters do not stand for anything.', 'لا ترمز الحروف إلى أي شيء.']),
      ]),
      mcq(['“Python is slow, so nobody uses it for heavy calculations.” What is missing in this sentence?', '«بايثون بطيئة، لذلك لا يستخدمها أحد في الحسابات الثقيلة.» ما الذي ينقص هذه الجملة؟'], [
        yes(['Libraries do the heavy part in fast, compiled code; Python only gives the orders', 'المكتبات تنجز الجزء الثقيل بشيفرة سريعة مترجَمة، وبايثون تعطي الأوامر فقط'], ['A loop written in plain Python really is slower than the same loop in Java or C. That is why NumPy and PyTorch do the calculating outside Python.', 'الحلقة المكتوبة ببايثون وحدها أبطأ فعلًا من الحلقة نفسها في جافا أو C. لهذا تحسب NumPy وPyTorch خارج بايثون.']),
        no(['Nothing, the sentence is right', 'لا شيء، الجملة صحيحة'], ['Weather research, physics and most of modern AI use Python every day.', 'أبحاث الطقس والفيزياء ومعظم الذكاء الاصطناعي الحديث تستخدم بايثون كل يوم.']),
        no(['Python is always the fastest language', 'بايثون أسرع لغة دائمًا'], ['It is not. Its strength is that people write and read it quickly.', 'ليست كذلك. قوتها أن البشر يكتبونها ويقرؤونها بسرعة.']),
      ]),
    ],
    src: ['py-faq', 'py-glossary', 'py-tutorial'],
  },

  'py-install': {
    goal: ['You will know how to get Python onto your own computer, how to start a program there, and which editor to choose.', 'ستعرف كيف تثبّت بايثون على حاسوبك، وكيف تشغّل برنامجًا عليه، وأي محرر تختار.'],
    blocks: [
      tip('You can skip this lesson for now. The [[ide|editor]] on this site brings its own Python 3.14, so nothing has to be installed to learn. Come back when you want to keep files on your own computer.', 'يمكنك تجاوز هذا الدرس الآن. [[ide|المحرر]] في هذا الموقع يأتي مع بايثون 3.14 خاصة به، فلا يلزم تثبيت أي شيء للتعلم. عد إليه عندما تريد حفظ ملفاتك على حاسوبك.'),
      h('Installing Python', 'تثبيت بايثون'),
      p('Python is free. Always take it from **python.org** or from your system’s own app store, never from an advertisement or an unknown website.', 'بايثون مجانية. احصل عليها دائمًا من **python.org** أو من متجر نظامك الرسمي، ولا تأخذها أبدًا من إعلان أو موقع مجهول.'),
      p('**Windows**', '**ويندوز**'),
      ol(
        ['Open `python.org/downloads` and download the **Python install manager**. The same program is also in the Microsoft Store.', 'افتح `python.org/downloads` ونزّل **Python install manager** (مدير تثبيت بايثون). البرنامج نفسه موجود أيضًا في متجر مايكروسوفت.'],
        ['Install it. Then press the Windows key, type `terminal` and press Enter.', 'ثبّته، ثم اضغط مفتاح ويندوز واكتب `terminal` واضغط Enter.'],
        ['Type `python` and press Enter. The first time, it fetches the latest version of Python by itself.', 'اكتب `python` واضغط Enter. في المرة الأولى يحضر أحدث نسخة من بايثون بنفسه.'],
      ),
      p('**macOS**', '**ماك**'),
      ol(
        ['Open `python.org/downloads`, download the installer for macOS and open it.', 'افتح `python.org/downloads` ونزّل ملف التثبيت الخاص بنظام ماك وافتحه.'],
        ['Open the app **Terminal** and type `python3`. On a Mac the 3 is part of the command.', 'افتح التطبيق **Terminal** واكتب `python3`. الرقم 3 جزء من الأمر على أجهزة ماك.'],
      ),
      p('**Linux:** Python is almost always there already. Try `python3` in a terminal. If it is missing, install the package `python3` with your system’s package manager.', '**لينكس:** بايثون موجودة في الغالب مسبقًا. جرّب `python3` في الطرفية. وإن لم تكن موجودة فثبّت الحزمة `python3` بمدير الحزم في نظامك.'),
      p('Check that it worked. This command asks Python for its version:', 'تأكد من نجاح التثبيت. يسأل هذا الأمر بايثون عن رقم نسختها:'),
      shell('python --version'),
      text('Python 3.15.3'),
      p('Your number may be different. For this course any version from 3.12 upwards is fine; the programs here were run with 3.14.', 'قد يكون الرقم عندك مختلفًا. تكفي لهذه الدورة أي نسخة ابتداء من 3.12، وقد شُغّلت البرامج هنا بالنسخة 3.14.'),

      p('**Two ways to use it.** If you type only `python`, it waits for single lines. The sign `>>>` is Python saying “I am listening”. Type `2 + 3`, press Enter, and it answers `5`. Leave with `exit()`.', '**طريقتان لاستخدامها.** إذا كتبت `python` فقط فإنها تنتظر أسطرًا مفردة. العلامة `>>>` تعني «أنا أستمع». اكتب `2 + 3` واضغط Enter فتجيبك `5`. وللخروج اكتب `exit()`.'),
      p('For a real program you save the lines in a file, for example `hello.py`, and hand the file to Python. The terminal must be in the folder where the file is; `cd` changes the folder.', 'أما البرنامج الحقيقي فتحفظ أسطره في ملف مثل `hello.py` ثم تسلّم الملف إلى بايثون. يجب أن تكون الطرفية داخل المجلد الذي فيه الملف، والأمر `cd` ينقلك إلى مجلد آخر.'),
      shell('cd Documents\npython hello.py'),
      warn('“python is not recognized” or “command not found” means that the terminal does not know where Python is. Close the terminal and open a new one, because it learns about new programs only when it starts. On a Mac or Linux try `python3`. On Windows try `py`.', 'رسالة “python is not recognized” أو “command not found” تعني أن الطرفية لا تعرف مكان بايثون. أغلق الطرفية وافتح واحدة جديدة، فهي لا تتعرف على البرامج الجديدة إلا عند بدئها. جرّب `python3` على ماك أو لينكس، و`py` على ويندوز.'),
      ex(order(
        ['Your first program on your own computer. What comes first?', 'أول برنامج على حاسوبك. ما الترتيب الصحيح؟'],
        [
          ['Install Python', 'ثبّت بايثون'],
          ['Write `print("Hello")` in an editor', 'اكتب `print("Hello")` في محرر'],
          ['Save it as `hello.py`', 'احفظه باسم `hello.py`'],
          ['Open a terminal in the same folder', 'افتح الطرفية في المجلد نفسه'],
          ['Type `python hello.py`', 'اكتب `python hello.py`'],
        ],
        ['Python reads the file from the drive. So it has to be saved, and the terminal has to be looking in the right folder.', 'تقرأ بايثون الملف من القرص، لذلك يجب أن يكون محفوظًا، وأن تكون الطرفية في المجلد الصحيح.'],
      )),

      h('IDEs and editors', 'بيئات التطوير والمحررات'),
      p('Any text editor can write Python. An editor that knows the language is much more pleasant. (A word processor such as Word does not work: it saves fonts and page layout together with the text.)', 'يمكن لأي محرر نصوص كتابة بايثون، لكن المحرر الذي يعرف اللغة أريح بكثير. (برامج مثل Word لا تصلح لأنها تحفظ الخطوط وتنسيق الصفحة مع النص.)'),
      table(
        [['Program', 'البرنامج'], ['Good to know', 'ما يهمك معرفته'], ['Suits you if', 'يناسبك إذا']],
        [['IDLE', 'IDLE'], ['Comes with Python. Small and simple.', 'يأتي مع بايثون، صغير وبسيط.'], ['you want to start this minute', 'أردت البدء في هذه اللحظة']],
        [['Thonny', 'Thonny'], ['Free and made for beginners. Shows variables and single steps.', 'مجاني ومصنوع للمبتدئين، يعرض المتغيرات والخطوات المفردة.'], ['you like the step view on this site', 'أعجبك عرض الخطوات في هذا الموقع']],
        [['Visual Studio Code', 'Visual Studio Code'], ['Free, works with many languages. Install the extension called “Python”.', 'مجاني ويعمل مع لغات كثيرة. ثبّت الإضافة المسماة “Python”.'], ['you want to learn Java as well', 'أردت تعلم جافا أيضًا']],
        [['PyCharm', 'PyCharm'], ['A complete IDE. The core features are free, extra ones cost money.', 'بيئة تطوير كاملة، ميزاتها الأساسية مجانية والإضافية مدفوعة.'], ['you plan larger projects', 'كنت تخطط لمشاريع أكبر']],
      ),
      p('Do not spend a week on this choice. Your files are ordinary text, and you can open them in another editor tomorrow.', 'لا تقضِ أسبوعًا في هذا الاختيار. ملفاتك نصوص عادية يمكنك فتحها غدًا بمحرر آخر.'),
    ],
    check: [
      mcq(['Someone copies this line from a website into a file: `>>> print("Hi")`. Python reports a syntax error. Why?', 'نسخ أحدهم هذا السطر من موقع إلى ملف: `>>> print("Hi")`. أبلغت بايثون عن خطأ نحوي. لماذا؟'], [
        yes(['`>>>` is Python’s prompt, not part of the code', 'لأن `>>>` علامة انتظار من بايثون وليست جزءًا من الشيفرة'], ['It only says “type here”. Leave it out when you copy.', 'معناها «اكتب هنا» فقط. احذفها عند النسخ.']),
        no(['`print` only works on websites', 'لأن `print` لا تعمل إلا في المواقع'], ['`print` works everywhere Python runs.', 'تعمل `print` في كل مكان تعمل فيه بايثون.']),
        no(['The file has the wrong colour scheme', 'لأن ألوان الملف خاطئة'], ['Colours come from the editor and mean nothing to Python.', 'الألوان من المحرر ولا تعني شيئًا لبايثون.']),
      ]),
      mcq(['You changed `hello.py`, but running it still shows the old text. What is the most likely reason?', 'غيّرت الملف `hello.py`، لكن تشغيله ما زال يعرض النص القديم. ما السبب الأرجح؟'], [
        yes(['The change has not been saved', 'لم يُحفظ التغيير'], ['Python reads the file from the drive. What you see in the editor may still be only in memory.', 'تقرأ بايثون الملف من القرص، وما تراه في المحرر قد يكون ما زال في الذاكرة فقط.']),
        no(['Python must be installed again', 'يجب تثبيت بايثون من جديد'], ['The interpreter does not remember old versions of your file.', 'لا يتذكر المفسّر النسخ القديمة من ملفك.']),
        no(['A program can only be changed once', 'لا يمكن تغيير البرنامج إلا مرة واحدة'], ['You can change it as often as you like.', 'يمكنك تغييره كما تشاء.']),
      ]),
    ],
    src: ['py-using', 'py-download', 'py-interp'],
  },

  'py-first': {
    goal: ['You will write programs that show text and numbers, read the most common error messages, and leave notes for yourself in the code.', 'ستكتب برامج تعرض نصوصًا وأعدادًا، وتقرأ أشهر رسائل الخطأ، وتترك لنفسك ملاحظات داخل الشيفرة.'],
    blocks: [
      h('First Python program', 'أول برنامج بايثون'),
      p('By tradition, the first program in a new language says hello to the world. In Python that takes one line:', 'جرت العادة أن يقول أول برنامج في أي لغة جديدة مرحبًا للعالم. في بايثون يكفي سطر واحد:'),
      py('print("Hello, world!")', 'Hello, world!'),
      p('Three parts, and each has a job:', 'ثلاثة أجزاء، ولكل منها وظيفة:'),
      ul(
        ['`print` is the **name of an action** that Python already knows. Such a named action is called a [[function|function]].', '`print` هو **اسم فعل** تعرفه بايثون مسبقًا. يسمى الفعل الذي له اسم [[function|دالة (function)]].'],
        ['The round brackets `( )` say **do it now**. Between them stands what the function should work with.', 'القوسان `( )` يعنيان **نفّذه الآن**، وبينهما ما ستعمل عليه الدالة.'],
        ['The quotation marks `" "` say **this is text**. They are not printed.', 'علامتا الاقتباس `" "` تعنيان **هذا نص**، وهما لا تُطبعان.'],
      ),
      p('A program with several lines runs from top to bottom, one line after another. Press Run. Then choose “Edit it in the playground” and change the texts to your own.', 'البرنامج المكوّن من عدة أسطر يُنفَّذ من الأعلى إلى الأسفل سطرًا بعد سطر. اضغط «شغّل»، ثم اختر «عدّله في المختبر» وغيّر النصوص كما تحب.'),
      py(`
print("Good morning")
print("Today I learn Python")
print("Goodbye")
`, 'Good morning\nToday I learn Python\nGoodbye'),

      h('Understanding print()', 'فهم print()'),
      p('`print` can show more than text. Numbers need no quotation marks, and Python works out a calculation before it prints the result.', 'تستطيع `print` عرض أكثر من النصوص. الأعداد لا تحتاج إلى علامات اقتباس، وتحسب بايثون العملية الحسابية قبل أن تطبع الناتج.'),
      py(`
print("Cups:", 3)
print(2 + 3)
print("2 + 3")
print()
print("Done")
`, 'Cups: 3\n5\n2 + 3\n\nDone', {
        notes: {
          1: ['Two things, separated by a comma. `print` puts a space between them.', 'شيئان بينهما فاصلة. تضع `print` مسافة بينهما.'],
          2: ['No quotation marks: Python calculates.', 'بلا علامتي اقتباس، فتحسب بايثون.'],
          3: ['With quotation marks it is text. Python shows it letter by letter and does not calculate.', 'مع علامتي الاقتباس يصبح نصًا، فتعرضه بايثون كما هو دون حساب.'],
          4: ['Empty brackets give an empty line.', 'القوسان الفارغان يعطيان سطرًا فارغًا.'],
        },
      }),
      ex(predict('python', `
print("10 + 5")
print(10 + 5)
`, '10 + 5\n15', ['The first line contains text, and text is shown exactly as it is. The second has no quotation marks, so Python adds the numbers first.', 'السطر الأول نص، والنص يُعرض كما هو تمامًا. والثاني بلا علامتي اقتباس، فتجمع بايثون العددين أولًا.'])),
      p('**Reading error messages.** Everybody mistypes. Python then says what bothers it, in the last line of the message. These three you will see most often in your first week:', '**قراءة رسائل الخطأ.** الجميع يخطئ في الكتابة، فتقول بايثون ما الذي يزعجها في آخر سطر من الرسالة. هذه الثلاثة هي الأكثر ظهورًا في أسبوعك الأول:'),
      table(
        [['You typed', 'كتبتَ'], ['Python says', 'تقول بايثون'], ['What is wrong', 'ما الخطأ']],
        ['Print("Hi")', "NameError: name 'Print' is not defined", ['Capital letters matter. The function is called `print`.', 'حالة الأحرف مهمة. اسم الدالة `print` بحرف صغير.']],
        ['print("Hi)', 'SyntaxError: unterminated string literal', ['The closing quotation mark is missing.', 'علامة الاقتباس الأخيرة ناقصة.']],
        ['print("Hi"', "SyntaxError: '(' was never closed", ['The closing bracket is missing.', 'القوس الأخير ناقص.']],
      ),
      ex(bug('python', ['This program should print three lines, but it stops after two. Find the line and repair it.', 'يجب أن يطبع هذا البرنامج ثلاثة أسطر لكنه يتوقف بعد اثنين. جد السطر وأصلحه.'], `
print("Shopping list")
print("Bread")
Print("Milk")
`, 3, 'print("Milk")', 'Shopping list\nBread\nMilk', ['`Print` and `print` are two different names for Python, and only the one with a small p exists.', '`Print` و`print` اسمان مختلفان عند بايثون، ولا يوجد منهما إلا المكتوب بحرف p صغير.'])),
      reveal(['Can I use single quotation marks?', 'هل يمكنني استخدام علامات الاقتباس المفردة؟'], ['Yes. `\'Hi\'` and `"Hi"` mean the same. Use the kind that does not appear in the text: `"It\'s late"` works, while `\'It\'s late\'` would end after `It`.', 'نعم. `\'Hi\'` و`"Hi"` لهما المعنى نفسه. استخدم النوع الذي لا يظهر داخل النص: `"It\'s late"` تعمل، أما `\'It\'s late\'` فينتهي النص فيها بعد `It`.']),

      h('Comments', 'التعليقات'),
      p('Everything after a `#` on a line is a [[comment|comment]]. Python ignores it completely. (Only inside quotation marks is a `#` an ordinary character.) A comment is a note for people: for others, or for you in three weeks.', 'كل ما يأتي بعد `#` في السطر [[comment|تعليق]] تتجاهله بايثون تمامًا. (أما داخل علامتي الاقتباس فالرمز `#` حرف عادي.) والتعليق ملاحظة للبشر: لغيرك، أو لك أنت بعد ثلاثة أسابيع.'),
      py(`
# Prices are in euros and include tax
coffee = 3
print(coffee * 2)  # two cups
`, '6'),
      like('A comment is like a sticky note on a machine. It changes nothing about how the machine works, but the next person who opens it is grateful.', 'التعليق مثل ورقة لاصقة على آلة. لا يغيّر شيئًا في عملها، لكن من يفتحها بعدك سيشكرك.'),
      p('Good comments say **why**, or give facts that cannot be seen in the code, like the euros above. A comment such as `# prints the text` over a `print` only repeats what everyone can see.', 'التعليق الجيد يقول **لماذا**، أو يذكر معلومة لا تظهر في الشيفرة مثل اليورو في المثال. أما تعليق مثل `# prints the text` فوق `print` فلا يفعل إلا تكرار ما يراه الجميع.'),
      tip('A `#` also switches a line off for a moment. Put it in front of a line you are not sure about, run the program again, and see what changes.', 'يمكن للعلامة `#` أيضًا تعطيل سطر مؤقتًا. ضعها قبل سطر تشك فيه، وشغّل البرنامج من جديد، وانظر ماذا يتغير.'),
      ex(write('python', ['Print these three drinks, each on its own line: Tea, Coffee, Juice. The first one is done.', 'اطبع هذه المشروبات الثلاثة، كل واحد في سطر: Tea ثم Coffee ثم Juice. الأول جاهز.'], `
# My drinks
print("Tea")
`, `
# My drinks
print("Tea")
print("Coffee")
print("Juice")
`, 'Tea\nCoffee\nJuice', ['Each `print` makes one line. You need two more.', 'كل `print` تصنع سطرًا واحدًا. تحتاج إلى اثنتين أخريين.'], ['Three calls of `print`, three lines. The comment on the first line has no effect on the output.', 'ثلاثة استدعاءات لـ `print` تعطي ثلاثة أسطر. والتعليق في السطر الأول لا يؤثر في الإخراج.'])),
    ],
    check: [
      fill('python', ['Complete the program so that it prints the greeting and then the number 12.', 'أكمل البرنامج ليطبع التحية ثم العدد 12.'], `
⟦0⟧("Welcome")
print(3 ⟦1⟧ 4)
`, [
        ['print', ['The action that shows something is called `print`, with a small p.', 'الفعل الذي يعرض شيئًا اسمه `print` بحرف صغير.']],
        ['*', ['The star means “times”: 3 times 4 is 12. With `+` the result would be 7.', 'النجمة تعني «ضرب»: 3 ضرب 4 يساوي 12. ومع `+` يكون الناتج 7.']],
      ], 'Welcome\n12'),
      mcq(['What does this program print?', 'ماذا يطبع هذا البرنامج؟'], [
        yes('B', ['The first line is a comment because of the `#`, so its `print` never happens.', 'السطر الأول تعليق بسبب `#`، لذلك لا تُنفَّذ `print` التي فيه أبدًا.']),
        no('A B', ['Only the second line is code. The `#` turned the first into a note.', 'السطر الثاني فقط شيفرة. حوّلت `#` الأول إلى ملاحظة.']),
        no(['An error message', 'رسالة خطأ'], ['Comments never cause errors. Python skips them.', 'لا تسبب التعليقات أخطاء أبدًا، فبايثون تتجاوزها.']),
      ], 'python', `
# print("A")
print("B")
`),
    ],
    src: ['py-intro', 'py-functions-ref', 'py-tutorial'],
  },
} satisfies LessonFile;
