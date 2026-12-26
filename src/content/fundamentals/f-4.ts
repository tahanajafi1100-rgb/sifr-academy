import { type ConceptFile, cmp, mcq, no, order, p, predict, py, sort, table, tip, yes } from '../dsl.ts';

export default {
  'f-memory': {
    def: ['Memory is where a running program keeps the values it is working with right now.', 'الذاكرة هي المكان الذي يحفظ فيه البرنامج أثناء عمله القيم التي يستخدمها الآن.'],
    analogy: [
      'Memory (RAM) is your desk: everything on it is within reach, but there is not much room and it is cleared when you go home. The storage drive is the bookshelf: plenty of space, nothing disappears, but you have to get up and fetch things.',
      'الذاكرة (RAM) مثل مكتبك: كل ما عليه في متناول يدك، لكن مساحته محدودة ويُنظَّف عندما تعود إلى البيت. أما وحدة التخزين فمثل رف الكتب: مساحة كبيرة ولا يضيع منها شيء، لكن عليك أن تقوم وتحضر ما تريد.',
    ],
    limit: [
      'On a messy desk you have to search. Memory never searches. Every place has a number, and the computer goes straight to it.',
      'في مكتب فوضوي عليك أن تبحث. أما الذاكرة فلا تبحث أبدًا: لكل مكان رقم، والحاسوب يذهب إليه مباشرة.',
    ],
    tech: [
      ['Memory is one very long row of cells. Each cell holds one [[byte|byte]] and has a number, its [[address|address]]. A phone with 8 GB of memory has about eight billion of these cells.', 'الذاكرة صف طويل جدًا من الخلايا. تحمل كل خلية [[byte|بايتًا]] واحدًا ولها رقم هو [[address|عنوانها]]. الهاتف الذي ذاكرته 8 GB فيه نحو ثمانية مليارات خلية.'],
      ['A value that does not fit into one byte takes several cells side by side. A whole number of Java’s type `int`, for example, has 32 bits, which is four bytes.', 'القيمة التي لا يتسع لها بايت واحد تأخذ عدة خلايا متجاورة. العدد الصحيح من النوع `int` في جافا مثلًا فيه 32 بتًا، أي أربعة بايتات.'],
      ['RAM needs electricity to remember. Switch off, and it is empty. Whatever is meant to survive has to be written to a file on the storage drive. Programs do that only when somebody tells them to.', 'تحتاج الذاكرة RAM إلى الكهرباء لتتذكر، فإذا انقطعت صارت فارغة. وكل ما يجب أن يبقى لا بد من كتابته في ملف على وحدة التخزين، ولا تفعل البرامج ذلك إلا إذا طُلب منها.'],
      ['In Python and Java you hardly ever deal with addresses. You give a value a name, and the language finds a place for it.', 'في بايثون وجافا نادرًا ما تتعامل مع العناوين. تعطي القيمة اسمًا، وتجد لها اللغة مكانًا.'],
    ],
    visual: 'memory',
    look: ['Store a few values and tap the cells. Count how many cells the number 1000 needs. Then cut the power.', 'خزّن بعض القيم واضغط على الخلايا. عُدّ الخلايا التي يحتاجها العدد 1000. ثم اقطع الكهرباء.'],
    example: [
      p('A computer has two places to keep things, and beginners often mix them up:', 'في الحاسوب مكانان لحفظ الأشياء، وكثيرًا ما يخلط المبتدئون بينهما:'),
      table(
        [['', ''], ['Memory (RAM)', 'الذاكرة (RAM)'], ['Storage (SSD or hard disk)', 'التخزين (SSD أو قرص صلب)']],
        [['Finding one value', 'الوصول إلى قيمة واحدة'], ['very fast', 'سريع جدًا'], ['very roughly a thousand times slower', 'أبطأ بنحو ألف مرة تقريبًا']],
        [['Typical size in a laptop', 'الحجم الشائع في حاسوب محمول'], ['8 to 32 GB', 'من 8 إلى 32 GB'], ['256 GB to 2 TB', 'من 256 GB إلى 2 TB']],
        [['Without electricity', 'دون كهرباء'], ['empty', 'فارغة'], ['keeps everything', 'يحتفظ بكل شيء']],
        [['What is in it', 'ماذا يوجد فيها'], ['programs that are running and their values', 'البرامج التي تعمل الآن وقيمها'], ['files, photos, installed programs', 'الملفات والصور والبرامج المثبّتة']],
      ),
      p('When you open a document, it is copied from storage into memory. When you press Save, it is copied back.', 'عندما تفتح مستندًا يُنسخ من التخزين إلى الذاكرة، وعندما تضغط «حفظ» يُنسخ في الاتجاه المعاكس.'),
    ],
    exercise: sort(
      ['Where is it right now?', 'أين يوجد الآن؟'],
      [['Memory (RAM)', 'الذاكرة (RAM)'], ['Storage drive', 'وحدة التخزين']],
      [
        [['A photo from last summer that is not open', 'صورة من الصيف الماضي غير مفتوحة'], 1, ['It is a file. It has survived many times of switching off.', 'هي ملف، وقد بقيت رغم إطفاء الجهاز مرات كثيرة.']],
        [['The sentence you typed a second ago and have not saved', 'جملة كتبتها قبل ثانية ولم تحفظها'], 0, ['Until it is saved, it exists only in the running program.', 'ما لم تُحفظ فهي موجودة فقط داخل البرنامج الذي يعمل.']],
        [['The score of the game you are playing', 'نقاط اللعبة التي تلعبها الآن'], 0, ['It changes every moment while the program runs. That is what memory is for.', 'تتغير في كل لحظة أثناء عمل البرنامج، وهذه مهمة الذاكرة.']],
        [['An installed app that is closed', 'تطبيق مثبّت لكنه مغلق'], 1, ['When you open it, it is copied into memory.', 'عندما تفتحه يُنسخ إلى الذاكرة.']],
      ],
    ),
    check: [
      mcq(['You write for an hour and save once, after 50 minutes. Then the power fails. What is left?', 'كتبت لمدة ساعة وحفظت مرة واحدة بعد 50 دقيقة، ثم انقطعت الكهرباء. ماذا بقي؟'], [
        no(['Everything', 'كل شيء'], ['The last ten minutes were only in memory.', 'آخر عشر دقائق كانت في الذاكرة فقط.']),
        yes(['The text as it was after 50 minutes', 'النص كما كان بعد 50 دقيقة'], ['Saving copied it into a file. Many modern apps save by themselves every few seconds, for exactly this reason.', 'الحفظ نسخه إلى ملف. ولهذا السبب بالذات تحفظ تطبيقات حديثة كثيرة تلقائيًا كل بضع ثوانٍ.']),
        no(['Nothing', 'لا شيء'], ['The saved version is on the storage drive, and that needs no electricity to remember.', 'النسخة المحفوظة موجودة على وحدة التخزين، وهي لا تحتاج إلى كهرباء لتتذكر.']),
      ]),
      mcq(['How does the computer find a value in memory?', 'كيف يجد الحاسوب قيمة في الذاكرة؟'], [
        yes(['By the number of its cell, the address', 'عن طريق رقم خليتها، أي عنوانها'], ['It goes directly to that cell, whether it is the third or the three billionth.', 'يذهب مباشرة إلى تلك الخلية، سواء كانت الثالثة أو رقم ثلاثة مليارات.']),
        no(['It looks through all cells until it finds the value', 'يمر على كل الخلايا حتى يجدها'], ['With billions of cells that would be far too slow.', 'مع وجود مليارات الخلايا سيكون ذلك بطيئًا جدًا.']),
      ]),
    ],
    src: ['m-cs50', 'ja-jls-types'],
  },

  'f-variable': {
    def: ['A variable is a name that stands for a value, so that a program can store it, read it and change it.', 'المتغيّر اسم يدل على قيمة، ليستطيع البرنامج حفظها وقراءتها وتغييرها.'],
    analogy: [
      'Picture a box with a label. The label is the name, and one value lies inside. You can look into the box, or take the old value out and put a new one in. The label stays the same.',
      'تخيّل صندوقًا عليه ملصق. الملصق هو الاسم، وفي الداخل قيمة واحدة. يمكنك النظر داخل الصندوق، أو إخراج القيمة القديمة ووضع قيمة جديدة، ويبقى الملصق كما هو.',
    ],
    limit: [
      'A real box can hold several things, a variable holds one value at a time. And in Python the name is closer to a tag tied to a value than to a box: two tags can hang on the same value. The Python path returns to this.',
      'الصندوق الحقيقي يتسع لعدة أشياء، أما المتغيّر فيحمل قيمة واحدة في كل لحظة. وفي بايثون يشبه الاسم بطاقة مربوطة بقيمة أكثر مما يشبه الصندوق، إذ يمكن ربط بطاقتين بالقيمة نفسها. سنعود إلى هذا في مسار بايثون.',
    ],
    tech: [
      ['Without variables you would have to write “the value in cell 140,732”. With a variable you write `age`, and the language takes care of where in memory it is kept.', 'من دون المتغيرات كان عليك أن تكتب «القيمة في الخلية 140,732». أما مع المتغيّر فتكتب `age`، وتتولى اللغة أمر مكانه في الذاكرة.'],
      ['The sign `=` is not a question and not a statement of fact as in mathematics. It is an order: **work out the right side, then store the result under the name on the left**. That is why `age = age + 1` makes perfect sense in a program, although it would be nonsense in a maths book.', 'العلامة `=` ليست سؤالًا ولا حقيقة كما في الرياضيات، بل هي أمر: **احسب الطرف الأيمن، ثم خزّن الناتج تحت الاسم الذي في الطرف الأيسر**. لهذا يكون `age = age + 1` منطقيًا تمامًا في برنامج، مع أنه بلا معنى في كتاب رياضيات.'],
      ['Storing a value this way is called [[assignment|assignment]]. The variable then keeps that value until the next assignment.', 'يسمى تخزين القيمة بهذه الطريقة [[assignment|الإسناد (assignment)]]. ويحتفظ المتغيّر بتلك القيمة حتى الإسناد التالي.'],
    ],
    visual: 'variable',
    look: ['Press `age = age + 1` first, before anything else. Then store a value and press it again. Read what happens on the right side of the `=`.', 'اضغط `age = age + 1` أولًا قبل أي شيء آخر. ثم خزّن قيمة واضغطه من جديد. اقرأ ما يحدث في الطرف الأيمن من `=`.'],
    example: [
      p('The same three steps in both languages: store, change, show.', 'الخطوات الثلاث نفسها في اللغتين: خزّن، غيّر، اعرض.'),
      cmp(`
int age = 20;
age = age + 1;
System.out.println(age);
`, `
age = 20
age = age + 1
print(age)
`, ['Java wants to know the kind of value first: `int` means a whole number. Python works that out by itself from the 20. After that, both lines do the same thing.', 'تريد جافا معرفة نوع القيمة أولًا: `int` تعني عددًا صحيحًا. أما بايثون فتستنتج ذلك بنفسها من 20. وبعدها يفعل السطران الشيء نفسه.'], '21'),
    ],
    exercise: predict('python', `
points = 10
points = points + 5
points = points * 2
print(points)
`, '30', ['Line 1 stores 10. Line 2 reads 10, adds 5 and stores 15. Line 3 reads 15, doubles it and stores 30. Each line works with the value the line before it left behind.', 'السطر 1 يخزّن 10. السطر 2 يقرأ 10 ويضيف 5 ويخزّن 15. السطر 3 يقرأ 15 ويضاعفها ويخزّن 30. كل سطر يعمل بالقيمة التي تركها السطر السابق.']),
    check: [
      predict('python', `
a = 3
b = a
a = 10
print(b)
`, '3', ['`b = a` means: take the value `a` has at this moment, 3, and store it under `b`. Changing `a` afterwards does not reach back into `b`.', '`b = a` تعني: خذ قيمة `a` في هذه اللحظة، وهي 3، وخزّنها تحت `b`. تغيير `a` بعد ذلك لا يعود ليغيّر `b`.']),
      mcq(['Which name is the best choice for the number of students in a class?', 'أي اسم هو الأفضل لعدد الطلاب في الصف؟'], [
        no('x', ['It works, but in three weeks nobody will know what it means, including you.', 'يعمل، لكن بعد ثلاثة أسابيع لن يعرف أحد معناه، حتى أنت.']),
        yes('student_count', ['It says exactly what is stored, and it follows the rules: no spaces, no special characters.', 'يقول بالضبط ما هو مخزَّن، ويلتزم بالقواعد: بلا مسافات ولا رموز خاصة.']),
        no('number of students', ['Clear for people, but names must not contain spaces. The computer would see three separate words.', 'واضح للناس، لكن لا يجوز أن تحتوي الأسماء على مسافات، فسيرى الحاسوب ثلاث كلمات منفصلة.']),
      ]),
    ],
    src: ['py-intro', 'ja-basics'],
  },

  'f-data': {
    def: ['Data is information written down in a form that can be stored and processed. In a computer, that form is always numbers.', 'البيانات معلومات مكتوبة في صورة يمكن تخزينها ومعالجتها، وهذه الصورة في الحاسوب هي الأعداد دائمًا.'],
    analogy: [
      'In Morse code, a message is nothing but short and long signals. “Dot dash” means the letter A only because both sides use the same table. Data works like this: the signals are simple, and the meaning lies in the agreement.',
      'في شيفرة مورس ليست الرسالة إلا إشارات قصيرة وطويلة. «نقطة ثم شرطة» تعني الحرف A فقط لأن الطرفين يستخدمان الجدول نفسه. البيانات تعمل هكذا: الإشارات بسيطة، والمعنى في الاتفاق.',
    ],
    limit: [
      'A person who decodes Morse with the wrong table soon notices the nonsense. A program that reads a photo as if it were text simply shows a screen full of strange characters.',
      'من يفك شيفرة مورس بالجدول الخاطئ سرعان ما ينتبه إلى أن الكلام بلا معنى. أما البرنامج الذي يقرأ صورة على أنها نص فيعرض ببساطة شاشة مليئة برموز غريبة.',
    ],
    tech: [
      ['**Text:** every character has a number in a worldwide table called Unicode. `A` is 65, `B` is 66 and the Arabic letter ب is 1576.', '**النص:** لكل حرف عدد في جدول عالمي اسمه Unicode. الحرف `A` هو 65 و`B` هو 66 والحرف ب هو 1576.'],
      ['**Pictures:** a grid of tiny dots. Each dot is usually stored as three numbers from 0 to 255: how much red, green and blue. **Sound:** a long list of measurements. A music CD holds 44,100 of them for each second and each of its two channels.', '**الصور:** شبكة من النقاط الصغيرة. تُخزَّن كل نقطة عادة بثلاثة أعداد من 0 إلى 255: كمية الأحمر والأخضر والأزرق. **الصوت:** قائمة طويلة من القياسات. يحمل قرص الموسيقى CD في كل ثانية 44,100 قياس لكل قناة من قناتيه.'],
      ['The numbers themselves do not say what they mean. The byte 65 can be the letter A, a dark grey or an age. That is why programming languages have [[type|data types]]: they record what kind of value it is and what may be done with it.', 'الأعداد نفسها لا تقول ما معناها. البايت 65 قد يكون الحرف A أو لونًا رماديًا داكنًا أو عمر شخص. لهذا توجد في لغات البرمجة [[type|أنواع البيانات]]: تسجّل صنف القيمة وما يمكن فعله بها.'],
    ],
    visual: 'data',
    look: ['Move the value and watch all four cards. The bits are the same for every card. Only the way of reading them differs.', 'حرّك القيمة وراقب البطاقات الأربع. البتات واحدة في كل البطاقات، والمختلف هو طريقة قراءتها فقط.'],
    example: [
      p('Python can show you the number behind any character, and the character behind any number:', 'تستطيع بايثون أن تريك العدد الذي وراء أي حرف، والحرف الذي وراء أي عدد:'),
      py(`
print(ord("A"))
print(chr(66))
print(ord("ب"))
`, '65\nB\n1576', {
        notes: {
          1: ['`ord` answers: which number does this character have?', '`ord` تجيب عن السؤال: ما عدد هذا الحرف؟'],
          2: ['`chr` goes the other way: which character has the number 66?', '`chr` في الاتجاه المعاكس: ما الحرف الذي عدده 66؟'],
          3: ['The table covers the scripts of the whole world, and emoji too.', 'يغطي الجدول كتابات العالم كله، والرموز التعبيرية أيضًا.'],
        },
      }),
    ],
    exercise: sort(
      ['Which kind of value fits best?', 'أي نوع من القيم هو الأنسب؟'],
      [['Number', 'عدد'], ['Text', 'نص'], ['Yes or no', 'نعم أو لا']],
      [
        [['The temperature outside', 'درجة الحرارة في الخارج'], 0, ['You want to compare and calculate with it.', 'تريد أن تقارنها وتحسب بها.']],
        [['A person’s name', 'اسم شخص'], 1, ['A sequence of characters.', 'سلسلة من الحروف.']],
        [['Is the door locked?', 'هل الباب مقفل؟'], 2, ['Only two answers are possible, so a single bit would be enough.', 'لا يوجد إلا جوابان ممكنان، ويكفي لذلك بت واحد.']],
        [['A phone number', 'رقم هاتف'], 1, ['A trap! Nobody adds phone numbers together, and as a number `0791234567` would lose the zero at the front. So it is stored as text.', 'فخ! لا أحد يجمع أرقام الهواتف، ولو خُزِّن `0791234567` كعدد لضاع الصفر الأول. لذلك يُخزَّن كنص.']],
        [['The price of a coffee', 'سعر فنجان قهوة'], 0, ['Prices are added up and multiplied.', 'الأسعار تُجمع وتُضرب.']],
      ],
    ),
    check: [
      mcq(['The byte 65 is stored somewhere in memory. What does it mean?', 'البايت 65 مخزَّن في مكان ما من الذاكرة. ماذا يعني؟'], [
        no(['The letter A', 'الحرف A'], ['Possibly, if a program reads it as text. It could just as well be a temperature.', 'ربما، إذا قرأه البرنامج على أنه نص. لكنه قد يكون درجة حرارة أيضًا.']),
        no(['The number 65', 'العدد 65'], ['Possibly, if a program reads it as a number. The bits themselves do not say so.', 'ربما، إذا قرأه البرنامج على أنه عدد. البتات نفسها لا تقول ذلك.']),
        yes(['It depends on how the program reads it', 'يعتمد ذلك على طريقة قراءة البرنامج له'], ['Bits have no meaning of their own. The program, and the data type, give them one.', 'ليس للبتات معنى في ذاتها، بل يعطيها البرنامج ونوع البيانات معناها.']),
      ]),
      mcq(['A small colour picture is 100 dots wide and 100 dots high. Each dot needs 3 bytes. How large is it without compression?', 'صورة ملونة صغيرة عرضها 100 نقطة وارتفاعها 100 نقطة، وتحتاج كل نقطة إلى 3 بايتات. ما حجمها دون ضغط؟'], [
        no(['300 bytes', '300 بايت'], ['That would be a single row: 100 dots of 3 bytes each.', 'هذا حجم صف واحد فقط: 100 نقطة لكل منها 3 بايتات.']),
        no(['10,000 bytes', '10,000 بايت'], ['That is the number of dots, 100 × 100. Each one needs three bytes.', 'هذا عدد النقاط، أي 100 × 100، وكل نقطة تحتاج إلى ثلاثة بايتات.']),
        yes(['30,000 bytes', '30,000 بايت'], ['100 × 100 × 3. A photo from a phone has millions of dots, and that is why formats such as JPEG compress it.', '100 × 100 × 3. في صورة الهاتف ملايين النقاط، ولهذا تضغطها صيغ مثل JPEG.']),
      ]),
    ],
    src: ['m-ascii', 'py-functions-ref', 'm-cs50'],
  },

  'f-io': {
    def: ['Input is everything a program receives. Output is everything it sends out.', 'الإدخال هو كل ما يستقبله البرنامج، والإخراج هو كل ما يرسله إلى الخارج.'],
    analogy: [
      'A drinks machine takes coins and the press of a button: input. It checks the amount and finds the right can: processing. The drink and your change come out: output.',
      'آلة بيع المشروبات تستقبل النقود وضغطة زر: هذا إدخال. تتحقق من المبلغ وتجد العلبة المناسبة: هذه معالجة. ثم يخرج المشروب وباقي نقودك: هذا إخراج.',
    ],
    limit: [
      'The machine has a coin slot into which nothing else fits. A program gets whatever people send it, including letters where it expected a number. It has to be prepared for that.',
      'للآلة فتحة لا يدخل فيها إلا النقود. أما البرنامج فيصله أي شيء يرسله الناس، حتى الحروف في مكان كان ينتظر فيه عددًا، ويجب أن يكون مستعدًا لذلك.',
    ],
    tech: [
      ['Input does not only come from the keyboard. It can be a touch, a photo, a file, the reading of a sensor or a message from another program. Output can be a picture, a sound, a file, a message, or a motor that starts to turn.', 'لا يأتي الإدخال من لوحة المفاتيح فقط. قد يكون لمسة أو صورة أو ملفًا أو قراءة حسّاس أو رسالة من برنامج آخر. وقد يكون الإخراج صورة أو صوتًا أو ملفًا أو رسالة، أو محركًا يبدأ بالدوران.'],
      ['Most programs follow the pattern **input, processing, output**. When you plan one, write these three down first: What do I get? What do I do with it? What should come out?', 'تتبع معظم البرامج النمط **إدخال ثم معالجة ثم إخراج**. عندما تخطط لبرنامج اكتب هذه الثلاثة أولًا: ما الذي أستقبله؟ ماذا أفعل به؟ ما الذي يجب أن يخرج؟'],
      ['Your first programs will use the simplest form: text typed in and text printed out, in a window called the console or terminal. Programs with windows and buttons use the same ideas, with more decoration.', 'ستستخدم برامجك الأولى أبسط صورة: نص يُكتب ونص يُطبع في نافذة تسمى الطرفية (console أو terminal). والبرامج ذات النوافذ والأزرار تستخدم الأفكار نفسها مع مزيد من الزينة.'],
    ],
    visual: 'io',
    look: ['Send a word through and change the job in the middle. The input stays the same, the output is different. Then look at the devices below: some of them do both.', 'أرسل كلمة ثم غيّر العمل الذي في الوسط. الإدخال نفسه لكن الإخراج مختلف. ثم انظر إلى الأجهزة في الأسفل: بعضها يفعل الأمرين معًا.'],
    example: [
      p('A complete program with all three parts. Press Run and type your own answer; the program waits for you.', 'برنامج كامل فيه الأجزاء الثلاثة. اضغط «شغّل» واكتب جوابك أنت، فالبرنامج ينتظرك.'),
      py(`
name = input("Your name? ")
greeting = "Hello, " + name
print(greeting)
`, 'Your name? ‹Lina›\nHello, Lina', {
        stdin: ['Lina'],
        notes: {
          1: ['**Input.** Shows the question, waits until you press Enter, and stores what you typed as `name`.', '**إدخال.** يعرض السؤال وينتظر حتى تضغط Enter، ثم يخزّن ما كتبته تحت الاسم `name`.'],
          2: ['**Processing.** Between two texts, `+` means “join them”.', '**معالجة.** تعني `+` بين نصين «اربطهما معًا».'],
          3: ['**Output.** Shows the finished greeting.', '**إخراج.** يعرض التحية الجاهزة.'],
        },
      }),
      tip('In the outputs on this site, ‹Lina› in these small marks is what the user typed. Everything else was written by the program.', 'في المخرجات على هذا الموقع، ما يظهر بين العلامتين ‹ › هو ما كتبه المستخدم، وكل ما عداه كتبه البرنامج.'),
    ],
    exercise: order(
      ['Plan a program that converts kilometres into miles.', 'خطّط لبرنامج يحوّل الكيلومترات إلى أميال.'],
      [
        ['Ask for the distance in kilometres', 'اسأل عن المسافة بالكيلومترات'],
        ['Store the answer', 'خزّن الجواب'],
        ['Multiply it by 0.6214', 'اضربه في 0.6214'],
        ['Show the result in miles', 'اعرض النتيجة بالأميال'],
      ],
      ['Input, processing, output. The program cannot calculate with an answer it has not received yet.', 'إدخال ثم معالجة ثم إخراج. لا يستطيع البرنامج أن يحسب بجواب لم يستلمه بعد.'],
    ),
    check: [
      mcq(['A smart thermostat measures the room and switches the heating on. What is its **output**?', 'منظّم حرارة ذكي يقيس حرارة الغرفة ويشغّل التدفئة. ما هو **الإخراج**؟'], [
        no(['The measured temperature', 'درجة الحرارة المقيسة'], ['That is its input. It comes from the sensor.', 'هذا هو الإدخال، ويأتي من الحسّاس.']),
        yes(['The signal that switches the heating on', 'الإشارة التي تشغّل التدفئة'], ['Output does not have to be text on a screen. Anything the program causes outside itself counts.', 'لا يلزم أن يكون الإخراج نصًا على شاشة. كل أثر يُحدثه البرنامج خارجه يُعدّ إخراجًا.']),
        no(['The rule “below 19 degrees, heat”', 'القاعدة «إذا قلّت عن 19 درجة فدفّئ»'], ['That is the processing in the middle.', 'هذه هي المعالجة في الوسط.']),
      ]),
      mcq(['A program asks “How old are you?” and someone types `twenty`. Whose job is it to deal with that?', 'سأل برنامج «كم عمرك؟» فكتب أحدهم `twenty`. من المسؤول عن التعامل مع ذلك؟'], [
        no(['The user should have known better', 'كان على المستخدم أن ينتبه'], ['People type all sorts of things. Good programs expect it.', 'يكتب الناس كل شيء، والبرامج الجيدة تتوقع ذلك.']),
        no(['The computer will understand it anyway', 'سيفهمها الحاسوب على أي حال'], ['For the computer it is just six letters. Nothing turns them into 20 by itself.', 'هي عند الحاسوب مجرد ستة حروف، ولا شيء يحوّلها إلى 20 من تلقاء نفسه.']),
        yes(['The program’s: it should check and ask again', 'البرنامج: عليه أن يتحقق ثم يسأل من جديد'], ['Never trust input blindly. You will learn how to do this in the lessons about conditions and errors.', 'لا تثق بالإدخال ثقة عمياء. ستتعلم كيف تفعل ذلك في دروس الشروط والأخطاء.']),
      ]),
    ],
    src: ['py-functions-ref', 'm-cs50'],
  },
} satisfies ConceptFile;
