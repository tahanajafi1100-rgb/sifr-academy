import { type ConceptFile, cmp, mcq, no, ol, order, p, predict, py, sort, table, tip, yes } from '../dsl.ts';

export default {
  'f-language': {
    def: ['A programming language is a small set of words and strict rules for writing instructions that have exactly one meaning.', 'لغة البرمجة مجموعة صغيرة من الكلمات والقواعد الصارمة لكتابة تعليمات لها معنى واحد فقط.'],
    analogy: [
      'Musicians write notes, not sentences like “a sad sound, quite long”. The notation has few symbols and firm rules, so a violinist in Cairo and one in Tokyo play the same melody from the same page.',
      'يكتب الموسيقيون نوتات لا جملًا مثل «صوت حزين طويل قليلًا». لهذه الكتابة رموز قليلة وقواعد ثابتة، فيعزف عازف كمان في القاهرة وآخر في طوكيو اللحن نفسه من الورقة نفسها.',
    ],
    limit: [
      'A musician forgives a badly drawn note and adds feeling. A programming language forgives nothing: one missing bracket, and the program does not start.',
      'الموسيقي يتسامح مع نوتة مرسومة بشكل سيئ ويضيف إحساسه. أما لغة البرمجة فلا تتسامح: قوس واحد ناقص يكفي حتى لا يبدأ البرنامج.',
    ],
    tech: [
      ['Human languages are full of double meanings. “I saw the man with the telescope”: who has the telescope? A programming language is designed so that this cannot happen. Every valid line means one thing.', 'اللغات البشرية مليئة بالمعاني المزدوجة. «رأيت الرجل بالمنظار»: من الذي معه المنظار؟ صُممت لغات البرمجة لمنع ذلك، فكل سطر صحيح يعني شيئًا واحدًا.'],
      ['The spelling and grammar rules of a language are called its [[syntax|syntax]]. The set of words is tiny: Python has 35 reserved words, Java about 50. You will know most of them after a few weeks.', 'تسمى قواعد الكتابة والتركيب في اللغة [[syntax|القواعد النحوية (syntax)]]. وعدد الكلمات صغير جدًا: في بايثون 35 كلمة محجوزة، وفي جافا نحو 50. ستعرف معظمها بعد أسابيع قليلة.'],
      ['There are hundreds of languages because people wanted different things from them. Languages close to the machine, such as C, give a lot of control. **High-level** languages, such as Python and Java, take care of many details for you. The ideas behind them are largely the same, and so the second language is much easier than the first.', 'توجد مئات اللغات لأن الناس أرادوا منها أشياء مختلفة. اللغات القريبة من الآلة مثل C تعطي تحكمًا كبيرًا، أما اللغات **عالية المستوى** مثل بايثون وجافا فتتولى عنك تفاصيل كثيرة. الأفكار وراءها متشابهة إلى حد كبير، ولذلك تكون اللغة الثانية أسهل بكثير من الأولى.'],
    ],
    visual: 'languages',
    look: ['Move the slider from human language towards the machine. The idea stays the same, but fewer and fewer people can read it.', 'حرّك المؤشر من لغة البشر نحو لغة الآلة. الفكرة لا تتغير، لكن عدد من يستطيع قراءتها يقل شيئًا فشيئًا.'],
    example: [
      p('Here is one instruction in the two languages of this academy: show a greeting on the screen. You do not have to understand every symbol yet.', 'هذه تعليمة واحدة بلغتَي هذه الأكاديمية: اعرض تحية على الشاشة. لا يلزمك فهم كل رمز الآن.'),
      cmp(
        'System.out.println("Hello");',
        'print("Hello")',
        ['The words differ and so do the rules: Java ends the line with a semicolon, Python does not. The idea behind both lines is the same: show this text.', 'الكلمات مختلفة وكذلك القواعد: تنهي جافا السطر بفاصلة منقوطة ولا تفعل بايثون ذلك. لكن الفكرة وراء السطرين واحدة: اعرض هذا النص.'],
        'Hello',
      ),
    ],
    exercise: sort(
      ['Is there only one way to understand it?', 'هل يمكن فهمها بطريقة واحدة فقط؟'],
      [['Exactly one meaning', 'معنى واحد فقط'], ['More than one meaning', 'أكثر من معنى']],
      [
        ['age = 20', 0, ['The name `age` now stands for 20. Nothing else is possible.', 'الاسم `age` يدل الآن على 20، ولا يوجد أي احتمال آخر.']],
        [['See you at eight', 'نلتقي في الثامنة'], 1, ['Morning or evening? People find out from the situation.', 'صباحًا أم مساءً؟ يعرف الناس ذلك من السياق.']],
        [['Add some salt', 'أضف قليلًا من الملح'], 1, ['How much is “some”?', 'كم يعني «قليلًا»؟']],
        ['print(3 + 4)', 0, ['Work out 3 + 4 and show the result. Always.', 'احسب 3 + 4 واعرض النتيجة. دائمًا.']],
      ],
    ),
    check: [
      mcq(['Why do we not simply program computers in English or Arabic?', 'لماذا لا نبرمج الحواسيب بالعربية أو الإنجليزية ببساطة؟'], [
        no(['Because computers only accept English words', 'لأن الحواسيب لا تقبل إلا الكلمات الإنجليزية'], ['The processor knows no human language at all. English words such as `print` are only there for people.', 'المعالج لا يعرف أي لغة بشرية. كلمات مثل `print` موجودة من أجل البشر فقط.']),
        yes(['Because everyday sentences can mean several things', 'لأن الجمل اليومية قد تحمل عدة معانٍ'], ['A program must do the same thing every time, so every line needs exactly one meaning. AI assistants can turn a sentence into code, but they have to guess what you meant, and someone must check the result.', 'يجب أن يفعل البرنامج الشيء نفسه في كل مرة، لذلك يحتاج كل سطر إلى معنى واحد. تستطيع مساعدات الذكاء الاصطناعي تحويل جملة إلى شيفرة، لكنها تخمّن ما تقصده، ولا بد أن يراجع أحد النتيجة.']),
        no(['Because sentences are too long for the memory', 'لأن الجمل أطول من أن تتسع لها الذاكرة'], ['Memory is not the problem. A phone can store whole libraries of text.', 'الذاكرة ليست المشكلة، فالهاتف يتسع لمكتبات كاملة من النصوص.']),
      ]),
      mcq(['What is syntax?', 'ما هي القواعد النحوية (syntax)؟'], [
        yes(['The rules for writing a language correctly', 'قواعد كتابة اللغة بشكل صحيح'], ['Brackets, spelling, order. If the syntax is wrong, the computer cannot even begin to work out what the line means.', 'الأقواس والإملاء والترتيب. إذا كانت القواعد النحوية خاطئة فلن يستطيع الحاسوب حتى البدء في معرفة معنى السطر.']),
        no(['The speed of a program', 'سرعة البرنامج'], ['Speed depends on what the program does and how it is run.', 'تعتمد السرعة على ما يفعله البرنامج وكيف يُشغَّل.']),
        no(['The result of a program', 'نتيجة البرنامج'], ['That is the output.', 'هذا هو الإخراج.']),
      ]),
    ],
    src: ['py-tutorial', 'ja-learn', 'ja-jls'],
  },

  'f-source-code': {
    def: ['Source code is the text a programmer writes: the instructions in a form people can read and change.', 'الشيفرة المصدرية هي النص الذي يكتبه المبرمج: التعليمات في صورة يستطيع البشر قراءتها وتغييرها.'],
    analogy: [
      'Source code is to a program what the architect’s drawing is to a house. If you want another window, you change the drawing and build again. You do not begin with a hammer.',
      'الشيفرة المصدرية للبرنامج مثل مخطط المهندس للبيت. إذا أردت نافذة إضافية عدّلت المخطط ثم بنيت من جديد، ولا تبدأ بالمطرقة.',
    ],
    limit: [
      'Building a house from a drawing takes months and costs money. Turning source code into a running program takes a moment and costs nothing, so you can try as often as you like.',
      'بناء بيت من مخطط يستغرق شهورًا ويكلّف مالًا. أما تحويل الشيفرة إلى برنامج يعمل فيستغرق لحظة ولا يكلّف شيئًا، لذلك جرّب قدر ما تشاء.',
    ],
    tech: [
      ['A source file is an ordinary text file. You could open it in the simplest editor on your computer. Only the end of its name is special: Python files end in `.py`, Java files in `.java`.', 'ملف الشيفرة ملف نصي عادي، ويمكنك فتحه بأبسط محرر في حاسوبك. المميز فيه نهاية اسمه فقط: تنتهي ملفات بايثون بـ `.py` وملفات جافا بـ `.java`.'],
      ['The colours you see on this page and in every code editor are not part of the file. The editor adds them to show which words are names, numbers, text or reserved words.', 'الألوان التي تراها في هذه الصفحة وفي كل محرر شيفرة ليست جزءًا من الملف. يضيفها المحرر ليُظهر أي الكلمات أسماء، وأيها أعداد أو نصوص أو كلمات محجوزة.'],
      ['The processor cannot carry out this text. Something has to translate it first: a [[compiler|compiler]] or an [[interpreter|interpreter]]. The next module is about them.', 'لا يستطيع المعالج تنفيذ هذا النص، بل يجب أن يترجمه شيء أولًا: [[compiler|مترجم (compiler)]] أو [[interpreter|مفسّر (interpreter)]]. الوحدة التالية عنهما.'],
    ],
    visual: 'source',
    look: ['Tap any word in the program and find out what kind of word it is. Learning to see these kinds is the first step in reading code.', 'اضغط على أي كلمة في البرنامج لتعرف نوعها. القدرة على تمييز هذه الأنواع هي الخطوة الأولى في قراءة الشيفرة.'],
    example: [
      p('Three lines of Python. Tap a line that has a dot to read what it says to the computer.', 'ثلاثة أسطر بلغة بايثون. اضغط على سطر بجانبه نقطة لتقرأ ما يقوله للحاسوب.'),
      py(`
price = 4
total = price * 3
print(total)
`, '12', {
        file: 'bill.py',
        notes: {
          1: ['Remember the number 4 under the name `price`.', 'تذكّر العدد 4 تحت الاسم `price`.'],
          2: ['Take the price, multiply it by 3, and remember the answer as `total`. The star `*` means “times”.', 'خذ السعر واضربه في 3، وتذكّر الناتج باسم `total`. النجمة `*` تعني «ضرب».'],
          3: ['Show what `total` stands for. That is 12.', 'اعرض ما يدل عليه `total`، وهو 12.'],
        },
      }),
      tip('People read source code far more often than they write it. A name like `total` helps the next reader. A name like `x7` does not.', 'يقرأ الناس الشيفرة أكثر بكثير مما يكتبونها. اسم مثل `total` يساعد القارئ التالي، أما اسم مثل `x7` فلا يساعده.'),
    ],
    exercise: predict('python', `
price = 5
total = price * 2
print(total)
`, '10', ['`price` is 5, times 2 is 10, and `print` shows it. You have just read a program.', 'قيمة `price` هي 5، وضربها في 2 يعطي 10، ثم تعرضها `print`. لقد قرأت برنامجًا للتو.']),
    check: [
      mcq(['What kind of file is a file like `game.py`?', 'ما نوع ملف مثل `game.py`؟'], [
        yes(['A text file you can open and read', 'ملف نصي يمكنك فتحه وقراءته'], ['Any text editor shows its contents.', 'أي محرر نصوص يعرض محتواه.']),
        no(['A file only the processor can read', 'ملف لا يقرؤه إلا المعالج'], ['It is the other way round. People can read it, the processor cannot.', 'العكس هو الصحيح: يقرؤه البشر ولا يفهمه المعالج.']),
        no(['A picture of a program', 'صورة لبرنامج'], ['The colours come from the editor. The file holds only characters.', 'الألوان من المحرر، أما الملف فلا يحتوي إلا على رموز.']),
      ]),
      mcq(['A company sells you a program but will not give you its source code. What can you not do?', 'باعتك شركة برنامجًا لكنها رفضت إعطاءك شيفرته المصدرية. ما الذي لا تستطيع فعله؟'], [
        no(['Run it', 'تشغيله'], ['Running needs only the translated version.', 'يكفي للتشغيل وجود النسخة المترجمة.']),
        yes(['Easily see how it works and change it', 'معرفة طريقة عمله وتغييره بسهولة'], ['The version for people is missing. When everyone may read and change the source, a program is called “open source”. Python is one, and so is OpenJDK, the reference version of Java.', 'النسخة المكتوبة للبشر غير موجودة. عندما يُسمح للجميع بقراءة الشيفرة وتعديلها يسمى البرنامج «مفتوح المصدر». بايثون من هذا النوع، وكذلك OpenJDK وهي النسخة المرجعية من جافا.']),
        no(['Copy it to another folder', 'نسخه إلى مجلد آخر'], ['Files can always be copied. Whether you are allowed to is a question for the licence.', 'يمكن نسخ الملفات دائمًا، أما السماح بذلك فتحدده الرخصة.']),
      ]),
    ],
    src: ['py-interp', 'ja-start'],
  },

  'f-algorithm': {
    def: ['An algorithm is a clear list of steps that solves a problem and is certain to come to an end.', 'الخوارزمية قائمة واضحة من الخطوات تحل مشكلة وتنتهي حتمًا.'],
    analogy: [
      'You look for a word in a printed dictionary. Open the middle. Is your word before or after this page? Throw away the wrong half, open the middle of what is left, and repeat. You have just used a famous algorithm called binary search.',
      'تبحث عن كلمة في قاموس ورقي. افتح المنتصف. هل كلمتك قبل هذه الصفحة أم بعدها؟ استبعد النصف الخاطئ، وافتح منتصف ما تبقى، ثم كرّر. لقد استخدمت للتو خوارزمية شهيرة اسمها البحث الثنائي.',
    ],
    limit: [
      'You would skip steps and open the book near the right letter at once. An algorithm in a program has to spell out every step, including what to do when the word is not there at all.',
      'أنت ستتجاوز بعض الخطوات وتفتح الكتاب قرب الحرف الصحيح مباشرة. أما الخوارزمية في البرنامج فيجب أن تذكر كل خطوة، بما في ذلك ما يحدث إذا لم تكن الكلمة موجودة أصلًا.',
    ],
    tech: [
      ['An algorithm is the **idea**; a program is that idea written in a particular language. The same algorithm can be written in Python, in Java, or on paper.', 'الخوارزمية هي **الفكرة**، والبرنامج هو هذه الفكرة مكتوبة بلغة معينة. يمكن كتابة الخوارزمية نفسها ببايثون أو جافا أو على ورقة.'],
      ['A good algorithm is **correct** (it gives the right answer for every allowed input), **exact** (no step leaves a question open) and **finite** (it stops).', 'الخوارزمية الجيدة **صحيحة** (تعطي الجواب الصحيح لكل مدخل مسموح)، و**دقيقة** (لا تترك أي خطوة سؤالًا مفتوحًا)، و**منتهية** (تتوقف).'],
      ['Two correct algorithms can need very different amounts of work. To find one name among a million sorted names, reading from the start takes up to a million looks. Halving the pile each time takes at most 20.', 'قد تحتاج خوارزميتان صحيحتان إلى كميتين مختلفتين جدًا من العمل. لإيجاد اسم بين مليون اسم مرتب، تحتاج القراءة من البداية إلى مليون نظرة كحد أقصى، أما التقسيم إلى نصفين في كل مرة فيحتاج إلى 20 نظرة على الأكثر.'],
      ['The word comes from the name of the scholar al-Khwarizmi, who worked in Baghdad around the year 820.', 'الكلمة مشتقة من اسم العالم الخوارزمي الذي عمل في بغداد نحو عام 820.'],
    ],
    visual: 'algorithm',
    look: ['The cards are turned over one at a time. The method remembers only one thing, the largest card so far, and that is enough.', 'تُقلب البطاقات واحدة بعد الأخرى. لا تتذكر هذه الطريقة إلا شيئًا واحدًا، وهو أكبر بطاقة حتى الآن، وهذا يكفي.'],
    example: [
      p('The method from the diagram, first in words and then in Python:', 'الطريقة التي في المخطط، بالكلمات أولًا ثم ببايثون:'),
      ol(
        ['Take the first number and call it the largest.', 'خذ العدد الأول واعتبره الأكبر.'],
        ['Look at the next number. If it is larger, it becomes the largest.', 'انظر إلى العدد التالي. إذا كان أكبر، أصبح هو الأكبر.'],
        ['Repeat step 2 until there are no numbers left.', 'كرّر الخطوة 2 حتى لا يبقى أي عدد.'],
        ['The one you remember is the answer.', 'العدد الذي تتذكره هو الجواب.'],
      ),
      py(`
numbers = [31, 8, 57, 12]
largest = numbers[0]
for n in numbers:
    if n > largest:
        largest = n
print(largest)
`, '57', {
        notes: {
          2: ['Step 1: take the first number. Python counts positions from 0, so `numbers[0]` is the first one.', 'الخطوة 1: خذ العدد الأول. تعدّ بايثون المواضع من 0، لذلك `numbers[0]` هو الأول.'],
          3: ['Step 3: go through all the numbers, one at a time.', 'الخطوة 3: مُرّ على كل الأعداد واحدًا بعد الآخر.'],
          4: ['Step 2: is this one larger?', 'الخطوة 2: هل هذا العدد أكبر؟'],
          5: ['If so, remember it instead.', 'إذا كان كذلك فتذكّره بدلًا من السابق.'],
          6: ['Step 4: the answer.', 'الخطوة 4: الجواب.'],
        },
      }),
      p('How much difference does a better algorithm make? This table counts the looks needed in the worst case:', 'ما الفرق الذي تصنعه خوارزمية أفضل؟ يعدّ هذا الجدول النظرات اللازمة في أسوأ حالة:'),
      table(
        [['Names in the sorted list', 'عدد الأسماء في القائمة المرتبة'], ['One by one', 'واحدًا واحدًا'], ['Halving each time', 'بالتقسيم إلى نصفين']],
        ['10', '10', '4'],
        ['1,000', '1,000', '10'],
        ['1,000,000', '1,000,000', '20'],
      ),
    ],
    exercise: order(
      ['Build an algorithm that checks whether a name is on a guest list.', 'ابنِ خوارزمية تتحقق من وجود اسم في قائمة الضيوف.'],
      [
        ['Start at the first name on the list', 'ابدأ من أول اسم في القائمة'],
        ['Is it the name we are looking for? Then answer “yes” and stop', 'هل هو الاسم المطلوب؟ إذًا أجب «نعم» وتوقف'],
        ['Is there another name? Then move on to it and go back one step', 'هل يوجد اسم آخر؟ إذًا انتقل إليه وارجع خطوة إلى الوراء'],
        ['No names left: answer “no” and stop', 'لم يبقَ أي اسم: أجب «لا» وتوقف'],
      ],
      ['The last step matters as much as the others. Without it, the method would not know what to do when the name is missing.', 'الخطوة الأخيرة لا تقل أهمية عن غيرها، فبدونها لا تعرف الطريقة ما تفعله عندما لا يكون الاسم موجودًا.'],
    ),
    check: [
      mcq(['Which of these is **not** an algorithm?', 'أي من هذه **ليس** خوارزمية؟'], [
        no(['Go through the list and count every name that starts with A', 'مُرّ على القائمة وعُدّ كل اسم يبدأ بالحرف A'], ['Exact steps, and it ends when the list ends. This is an algorithm.', 'خطوات دقيقة تنتهي بانتهاء القائمة. هذه خوارزمية.']),
        yes(['Look through the names until you have a good feeling', 'تصفّح الأسماء حتى تشعر شعورًا جيدًا'], ['“A good feeling” is not something a machine can check. The step is not exact, and it might never end.', '«الشعور الجيد» ليس شيئًا تستطيع الآلة فحصه. الخطوة غير دقيقة وقد لا تنتهي أبدًا.']),
        no(['Compare the first two numbers and keep the smaller one', 'قارن أول عددين واحتفظ بالأصغر'], ['Short, exact, finished after one step. Small algorithms count too.', 'قصيرة ودقيقة وتنتهي بعد خطوة واحدة. الخوارزميات الصغيرة خوارزميات أيضًا.']),
      ]),
      mcq(['Halving the pile only works if the names are in alphabetical order. Why?', 'لا ينجح التقسيم إلى نصفين إلا إذا كانت الأسماء مرتبة أبجديًا. لماذا؟'], [
        yes(['Otherwise the middle name says nothing about where to continue', 'لأن الاسم الأوسط لن يدلّنا على الجهة التي نكمل فيها'], ['You may throw one half away only if you are sure the name cannot be in it. The order gives you that certainty.', 'لا يحق لك استبعاد نصف إلا إذا كنت متأكدًا أن الاسم ليس فيه، والترتيب هو ما يعطيك هذا اليقين.']),
        no(['Otherwise there are too many names', 'لأن الأسماء ستكون كثيرة جدًا'], ['The number of names is the same, sorted or not.', 'عدد الأسماء هو نفسه، مرتبة كانت أو لا.']),
        no(['Computers cannot read unsorted lists', 'لأن الحواسيب لا تستطيع قراءة قوائم غير مرتبة'], ['They can. They just have to look at every name, one by one.', 'تستطيع، لكن عليها أن تنظر إلى كل اسم على حدة.']),
      ]),
    ],
    src: ['m-algorithm', 'm-cs50', 'w-algorithm'],
  },
} satisfies ConceptFile;
