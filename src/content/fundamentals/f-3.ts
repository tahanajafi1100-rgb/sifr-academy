import { type ConceptFile, java, mcq, no, order, p, predict, py, sort, table, tip, warn, yes } from '../dsl.ts';

export default {
  'f-compiler': {
    def: ['A compiler is a program that translates the whole source code into another form before your program starts.', 'المترجم (compiler) برنامج يحوّل الشيفرة المصدرية كاملة إلى صيغة أخرى قبل أن يبدأ برنامجك بالعمل.'],
    analogy: [
      'A novel is translated from Arabic into English. The translator works through the entire book first, and only then is the English edition printed. Readers never need the translator beside them.',
      'رواية تُترجم من العربية إلى الإنجليزية. يعمل المترجم على الكتاب كله أولًا، وبعد ذلك فقط تُطبع النسخة الإنجليزية. ولا يحتاج القراء إلى وجود المترجم بجانبهم.',
    ],
    limit: [
      'A human translator can repair an unclear sentence. A compiler never guesses: a single mistake, and it refuses to produce anything at all.',
      'المترجم البشري يستطيع إصلاح جملة غامضة. أما المترجم البرمجي فلا يخمّن أبدًا: خطأ واحد يكفي ليرفض إنتاج أي شيء.',
    ],
    tech: [
      ['The compiler reads your file from top to bottom, checks that it follows the rules of the language, and writes the translation into a new file. From then on you start the new file, as often as you like, without translating again.', 'يقرأ المترجم ملفك من أوله إلى آخره، ويتحقق من التزامه بقواعد اللغة، ثم يكتب الترجمة في ملف جديد. بعد ذلك تشغّل الملف الجديد كلما أردت دون ترجمة أخرى.'],
      ['Because it sees everything before the start, it can point out many mistakes early: a missing bracket, a misspelled name, text where a number belongs. It cannot know what you had in mind, though. If you add where you should have multiplied, it translates your mistake without a word.', 'ولأنه يرى كل شيء قبل البداية، يستطيع التنبيه إلى أخطاء كثيرة مبكرًا: قوس ناقص، أو اسم مكتوب خطأ، أو نص في مكان عدد. لكنه لا يعرف ما يدور في ذهنك. إذا جمعت حيث كان يجب أن تضرب فسيترجم خطأك دون أن ينطق بكلمة.'],
      ['What comes out depends on the language. A C compiler usually produces [[machine-code|machine code]] for one kind of processor. The Java compiler, called `javac`, produces [[bytecode|bytecode]], which is meant for the Java Virtual Machine. You will see why in the Java path.', 'يعتمد الناتج على اللغة. مترجم لغة C ينتج عادة [[machine-code|لغة الآلة]] لنوع واحد من المعالجات. أما مترجم جافا واسمه `javac` فينتج [[bytecode|بايت كود]] موجّهًا إلى آلة جافا الافتراضية. ستعرف السبب في مسار جافا.'],
    ],
    visual: 'compiler',
    look: ['Press Play and wait for the output. Then put the mistake on line 3 and play again. How many lines reach the screen this time?', 'اضغط «شغّل» وانتظر الإخراج. ثم ضع الخطأ في السطر 3 وشغّل من جديد. كم سطرًا يصل إلى الشاشة هذه المرة؟'],
    example: [
      p('This Java program tries to put a word where a whole number belongs. Press Run and see what the learner’s screen shows. (Do not worry about the first two lines; the Java path explains them.)', 'يحاول هذا البرنامج بلغة جافا وضع كلمة في مكان عدد صحيح. اضغط «شغّل» وانظر ماذا يظهر. (لا تقلق بشأن السطرين الأولين، فمسار جافا يشرحهما.)'),
      java(`
public class Main {
    public static void main(String[] args) {
        System.out.println("Start");
        int age = "twenty";
        System.out.println(age);
    }
}
`, '', {
        err: 'incompatible types: String cannot be converted to int',
        notes: {
          3: ['This line is fine. Still, “Start” is never printed, because the program never starts.', 'هذا السطر سليم، ومع ذلك لن تُطبع “Start” أبدًا لأن البرنامج لن يبدأ أصلًا.'],
          4: ['`int` promises a whole number, but `"twenty"` is text. The compiler stops here.', '`int` تعني أننا نَعِد بعدد صحيح، لكن `"twenty"` نص. يتوقف المترجم هنا.'],
        },
      }),
      p('Not even the word “Start” appears. The compiler found the mistake while translating, so there is no program to run.', 'لم تظهر حتى كلمة “Start”. وجد المترجم الخطأ أثناء الترجمة، فلا يوجد برنامج لتشغيله.'),
    ],
    exercise: order(
      ['From your keyboard to the screen: put the journey of a Java program in order.', 'من لوحة المفاتيح إلى الشاشة: رتّب رحلة برنامج جافا.'],
      [
        ['You write `Main.java`', 'تكتب الملف `Main.java`'],
        ['The compiler checks the file for mistakes', 'يفحص المترجم الملف بحثًا عن الأخطاء'],
        ['The compiler writes the translation into `Main.class`', 'يكتب المترجم الترجمة في `Main.class`'],
        ['You start the program', 'تشغّل البرنامج'],
        ['The output appears on the screen', 'يظهر الإخراج على الشاشة'],
      ],
      ['Checking and translating are finished before anything runs. That is the heart of compiling.', 'ينتهي الفحص والترجمة قبل تنفيذ أي شيء. هذا هو جوهر الترجمة (compiling).'],
    ),
    check: [
      mcq(['You compile a program on Monday. On Tuesday you start it three times and change nothing. How often is it translated on Tuesday?', 'ترجمت برنامجًا يوم الاثنين. ويوم الثلاثاء شغّلته ثلاث مرات دون أي تعديل. كم مرة تُرجم يوم الثلاثاء؟'], [
        yes(['Not at all', 'ولا مرة'], ['The translation is already saved in a file. Only a change in the source code makes a new one necessary.', 'الترجمة محفوظة في ملف. لا تلزم ترجمة جديدة إلا إذا تغيّرت الشيفرة المصدرية.']),
        no(['Once', 'مرة واحدة'], ['Monday’s file is still there and still correct.', 'ما زال ملف يوم الاثنين موجودًا وصحيحًا.']),
        no(['Three times', 'ثلاث مرات'], ['That would be the interpreter’s way of working, which is the next lesson.', 'هذه طريقة عمل المفسّر، وهو موضوع الدرس التالي.']),
      ]),
      mcq(['Which mistake will the compiler **not** find?', 'أي خطأ **لن** يكتشفه المترجم؟'], [
        no(['A missing bracket', 'قوس ناقص'], ['That breaks a rule of the language, and rules are what the compiler checks.', 'هذا يخالف قاعدة من قواعد اللغة، وفحص القواعد هو عمل المترجم.']),
        no(['Text in a place meant for a number', 'نص في مكان مخصص لعدد'], ['A Java compiler finds this, as you saw in the example.', 'يكتشفه مترجم جافا كما رأيت في المثال.']),
        yes(['A discount of 20 % where the shop wanted 10 %', 'خصم 20% بينما أراد المتجر 10%'], ['The code is perfectly correct as code. Only a person who knows the shop can see that the number is wrong.', 'الشيفرة صحيحة تمامًا كشيفرة. لا يعرف أن الرقم خاطئ إلا شخص يعرف المتجر.']),
      ]),
    ],
    src: ['ja-start', 'ja-jvmtools', 'm-mdn-how'],
  },

  'f-interpreter': {
    def: ['An interpreter is a program that reads instructions and carries them out straight away, one after another.', 'المفسّر (interpreter) برنامج يقرأ التعليمات وينفّذها فورًا، واحدة بعد الأخرى.'],
    analogy: [
      'At a conference, a live interpreter listens to the speaker and says each sentence in another language a moment later. Nothing is printed. If the same talk is given again tomorrow, the interpreter has to be there again.',
      'في مؤتمر، يستمع المترجم الفوري إلى المتحدث وينقل كل جملة إلى لغة أخرى بعد لحظة. لا يُطبع أي كتاب. وإذا أُلقيت الكلمة نفسها غدًا فلا بد من حضوره من جديد.',
    ],
    limit: [
      'A person needs the sense of a sentence and may shorten it. An interpreter program carries out every instruction completely, in exactly the order it finds them.',
      'الإنسان يحتاج إلى فهم معنى الجملة وقد يختصرها. أما المفسّر البرمجي فينفّذ كل تعليمة كاملة وبالترتيب الذي يجدها به تمامًا.',
    ],
    tech: [
      ['With an interpreter there is no separate step in between: you change a line, press Run, and see the effect. That is pleasant when you are learning or trying things out. It also means that the interpreter must be installed on every computer where the program is to run.', 'مع المفسّر لا توجد خطوة منفصلة في الوسط: تغيّر سطرًا وتضغط «شغّل» فترى الأثر. هذا مريح عند التعلم والتجربة. لكنه يعني أيضًا أن المفسّر يجب أن يكون مثبّتًا على كل حاسوب سيعمل عليه البرنامج.'],
      ['The price: a mistake in a line that is seldom reached can stay hidden for months. The interpreter only notices it when it gets there.', 'والثمن: خطأ في سطر نادر التنفيذ قد يبقى مختبئًا لشهور، لأن المفسّر لا ينتبه إليه إلا حين يصل إليه.'],
      ['“Compiled” and “interpreted” describe **how a program is run**, and real tools mix the two. The usual Python (its full name is CPython) first translates the whole file into [[bytecode|bytecode]], quietly and in memory, and then interprets that. The Java Virtual Machine interprets bytecode too, and translates busy parts into machine code while the program is running. So “Java is compiled, Python is interpreted” is a useful first picture, but not the whole truth.', 'كلمتا «مُترجَمة» و«مُفسَّرة» تصفان **طريقة تشغيل البرنامج**، والأدوات الحقيقية تمزج بينهما. بايثون المعتادة (واسمها الكامل CPython) تترجم الملف كله أولًا إلى [[bytecode|بايت كود]] بصمت داخل الذاكرة ثم تفسّره. وآلة جافا الافتراضية تفسّر البايت كود أيضًا، وتترجم الأجزاء كثيرة الاستخدام إلى لغة الآلة أثناء عمل البرنامج. إذن عبارة «جافا مُترجَمة وبايثون مُفسَّرة» صورة أولى مفيدة، لكنها ليست الحقيقة كاملة.'],
    ],
    visual: 'interpreter',
    look: ['Put the mistake on line 3 and press Play. Lines 1 and 2 have already run when the interpreter stops. Then switch to the compiler and compare.', 'ضع الخطأ في السطر 3 واضغط «شغّل». عندما يتوقف المفسّر يكون السطران 1 و2 قد نُفِّذا. ثم انتقل إلى المترجم وقارن.'],
    example: [
      p('This Python program uses a name that nobody has defined. Run it and compare with the Java example in the last lesson.', 'يستخدم هذا البرنامج بلغة بايثون اسمًا لم يعرّفه أحد. شغّله وقارنه بمثال جافا في الدرس السابق.'),
      py(`
print("Step 1")
print("Step 2")
print(total)
print("Step 4")
`, 'Step 1\nStep 2', {
        err: "NameError: name 'total' is not defined",
        notes: {
          1: ['Carried out at once: the text appears.', 'نُفِّذ فورًا وظهر النص.'],
          3: ['Python looks for something called `total`, finds nothing, and stops with an error message.', 'تبحث بايثون عن شيء اسمه `total` فلا تجده، فتتوقف برسالة خطأ.'],
          4: ['Never reached.', 'لم يصل التنفيذ إلى هنا أبدًا.'],
        },
      }),
      warn('One kind of mistake is reported before anything runs, in Python too: broken grammar, such as a missing bracket. Python checks the grammar of the whole file first.', 'هناك نوع من الأخطاء يُبلَّغ عنه قبل تنفيذ أي شيء حتى في بايثون: مخالفة القواعد النحوية، مثل قوس ناقص. تفحص بايثون قواعد الملف كله أولًا.'),
    ],
    exercise: sort(
      ['Whose way of working is described?', 'طريقة عمل مَن هذه؟'],
      [['Compiler', 'المترجم (Compiler)'], ['Interpreter', 'المفسّر (Interpreter)']],
      [
        [['Leaves a new file behind that can be started later', 'يترك ملفًا جديدًا يمكن تشغيله لاحقًا'], 0, ['Like the printed translation of a novel.', 'مثل النسخة المطبوعة من رواية مترجمة.']],
        [['Carries out each instruction as soon as it has read it', 'ينفّذ كل تعليمة فور قراءتها'], 1, ['Like the live interpreter at a conference.', 'مثل المترجم الفوري في مؤتمر.']],
        [['Must be present every time the program runs', 'يجب أن يكون موجودًا في كل مرة يعمل فيها البرنامج'], 1, ['Without the interpreter nobody carries out the instructions.', 'من دون المفسّر لا يوجد من ينفّذ التعليمات.']],
        [['Checks the entire program before the first line runs', 'يفحص البرنامج كله قبل تنفيذ أول سطر'], 0, ['That is why the Java example printed nothing at all.', 'لهذا لم يطبع مثال جافا أي شيء.']],
        [['The program called `javac`', 'البرنامج المسمى `javac`'], 0, ['The c stands for compiler.', 'حرف c اختصار لكلمة compiler.']],
        [['The program called `python`', 'البرنامج المسمى `python`'], 1, ['It reads your `.py` file and carries it out. The quiet translation to bytecode happens inside.', 'يقرأ ملف `.py` وينفّذه، وتحدث الترجمة الصامتة إلى بايت كود بداخله.']],
      ],
    ),
    check: [
      mcq(['The third line contains a name that does not exist. What does the user see?', 'يحتوي السطر الثالث على اسم غير موجود. ماذا يرى المستخدم؟'], [
        no(['Only an error message', 'رسالة خطأ فقط'], ['That happens when a compiler checks everything first, or when the grammar is broken. This grammar is fine.', 'يحدث هذا عندما يفحص مترجمٌ كل شيء أولًا أو عندما تكون القواعد النحوية مكسورة، وهي هنا سليمة.']),
        yes(['A, then B, then an error message', 'A ثم B ثم رسالة خطأ'], ['The first two lines have been carried out before Python reaches the third.', 'نُفِّذ السطران الأولان قبل أن تصل بايثون إلى الثالث.']),
        no('A B c', ['`c` has no quotation marks, so it is a name, not a text. There is nothing stored under that name.', '`c` بلا علامتي اقتباس، فهي اسم وليست نصًا، ولا شيء مخزَّن تحت هذا الاسم.']),
      ], 'python', `
print("A")
print("B")
print(c)
`),
      mcq(['Someone says: “Python is not compiled at all.” What is the more accurate answer?', 'يقول أحدهم: «بايثون لا تُترجم إطلاقًا». ما الجواب الأدق؟'], [
        yes(['The usual Python translates to bytecode first, then interprets the bytecode', 'بايثون المعتادة تترجم إلى بايت كود أولًا، ثم تفسّره'], ['The translation happens automatically and in memory, so you hardly notice it.', 'تحدث الترجمة تلقائيًا وفي الذاكرة، فلا تكاد تلاحظها.']),
        no(['Correct, the processor reads the Python text directly', 'صحيح، فالمعالج يقرأ نص بايثون مباشرة'], ['No processor can read Python text. It only understands machine code.', 'لا يستطيع أي معالج قراءة نص بايثون، فهو لا يفهم إلا لغة الآلة.']),
        no(['Wrong, Python is turned into a file for one kind of processor', 'خطأ، فبايثون تتحول إلى ملف لنوع واحد من المعالجات'], ['There are special tools that do this, but the standard Python does not.', 'توجد أدوات خاصة تفعل ذلك، لكن بايثون القياسية لا تفعله.']),
      ]),
    ],
    src: ['py-glossary', 'py-interp', 'ja-jvmtools'],
  },

  'f-machine-code': {
    def: ['Machine code is the only language a processor understands directly: instructions written as patterns of 0 and 1.', 'لغة الآلة هي اللغة الوحيدة التي يفهمها المعالج مباشرة: تعليمات مكتوبة على شكل أنماط من 0 و1.'],
    analogy: [
      'An old self-playing piano reads a long roll of paper with holes in it. Each row of holes makes certain keys go down. The paper does not describe the music to anyone. It drives the machine.',
      'البيانو الآلي القديم يقرأ لفافة ورق طويلة فيها ثقوب. كل صف من الثقوب يجعل مفاتيح معينة تنزل. الورقة لا تصف الموسيقى لأحد، بل تحرّك الآلة مباشرة.',
    ],
    limit: [
      'The paper roll runs from beginning to end. Machine code can jump back to repeat a part, or skip a part depending on a result. That one ability turns a music box into a computer.',
      'تسير لفافة الورق من البداية إلى النهاية فقط. أما لغة الآلة فتستطيع الرجوع لتكرار جزء، أو تجاوز جزء بحسب نتيجة ما. هذه القدرة وحدها هي ما يحوّل صندوق الموسيقى إلى حاسوب.',
    ],
    tech: [
      ['One part of each pattern says **what** to do (copy, add, compare, jump). The rest says **with what**. The processor reads one instruction from memory, works out what it means, carries it out, and takes the next one. This rhythm is called **fetch, decode, execute**, and it never changes, whatever the program does.', 'جزء من كل نمط يقول **ماذا** نفعل (انسخ، اجمع، قارن، اقفز)، والباقي يقول **بأي شيء**. يقرأ المعالج تعليمة واحدة من الذاكرة، ثم يعرف معناها، ثم ينفّذها، ثم ينتقل إلى التالية. يسمى هذا الإيقاع **الجلب وفك الترميز والتنفيذ (fetch, decode, execute)**، وهو لا يتغير مهما كان البرنامج.'],
      ['Every family of processors has its own patterns. Machine code for a PC with an Intel or AMD processor is nonsense to the ARM processor in a phone. This is why many programs are offered in several versions.', 'لكل عائلة من المعالجات أنماطها الخاصة. لغة الآلة المخصصة لحاسوب بمعالج Intel أو AMD لا معنى لها عند معالج ARM في الهاتف. لهذا تُنشر برامج كثيرة بعدة نسخ.'],
      ['Almost nobody writes machine code by hand. There is a readable form in which every pattern has a short name such as `ADD`; it is called assembly language. Compilers and interpreters do the rest, and so will you, with their help.', 'لا أحد تقريبًا يكتب لغة الآلة بيده. توجد لها صورة مقروءة لكل نمط فيها اسم قصير مثل `ADD` وتسمى لغة التجميع (assembly). والباقي تتولاه المترجمات والمفسّرات، وستعمل أنت بمساعدتها.'],
    ],
    visual: 'cpu',
    look: ['Press Play and follow one instruction through the three phases. Notice that instructions and numbers live in the same memory.', 'اضغط «شغّل» وتابع تعليمة واحدة عبر المراحل الثلاث. لاحظ أن التعليمات والأعداد تعيش في الذاكرة نفسها.'],
    example: [
      p('“Add 2 to this number” is one short step. Here it is for two real processors, next to the line a person would write:', '«أضف 2 إلى هذا العدد» خطوة واحدة قصيرة. ها هي لمعالجين حقيقيين، بجانب السطر الذي يكتبه الإنسان:'),
      table(
        [['Who reads it', 'من يقرؤها'], ['The instruction', 'التعليمة']],
        [['A person, in Python', 'إنسان، بلغة بايثون'], 'x = x + 2'],
        [['The processor in a typical PC (x86-64)', 'المعالج في حاسوب مكتبي شائع (x86-64)'], '10000011 11000000 00000010'],
        [['The processor in a typical phone (ARM64)', 'المعالج في هاتف شائع (ARM64)'], '00010001 00000000 00001000 00000000'],
      ),
      tip('Look closely and you find the number 2, which is `10` in binary, hidden in both patterns. The next lesson shows how to read such numbers.', 'دقّق النظر وستجد العدد 2، وهو `10` في النظام الثنائي، مختبئًا في النمطين. يوضح الدرس التالي كيف تُقرأ هذه الأعداد.'),
    ],
    exercise: order(
      ['What does a processor do, over and over? Put one round in order.', 'ما الذي يفعله المعالج مرة بعد مرة؟ رتّب خطوات دورة واحدة.'],
      [
        ['Read the next instruction from memory', 'اقرأ التعليمة التالية من الذاكرة'],
        ['Work out what its bits mean', 'اعرف معنى بتاتها'],
        ['Carry it out', 'نفّذها'],
        ['Move on to the instruction after it', 'انتقل إلى التعليمة التي بعدها'],
      ],
      ['Fetch, decode, execute, and on to the next. A processor running at 3 GHz has three billion clock ticks per second to do this.', 'جلب ثم فك ترميز ثم تنفيذ، ثم إلى التالية. المعالج الذي يعمل بتردد 3 GHz لديه ثلاثة مليارات نبضة في الثانية للقيام بذلك.'],
    ),
    check: [
      mcq(['In the small processor above, `0001` means LOAD, `0010` means ADD and `0100` means PRINT. The second half is the number of a memory cell. What does `0010 0110` do?', 'في المعالج الصغير أعلاه `0001` تعني LOAD و`0010` تعني ADD و`0100` تعني PRINT، والنصف الثاني هو رقم خلية في الذاكرة. ماذا تفعل `0010 0110`؟'], [
        yes(['Adds the number stored in cell 6', 'تضيف العدد المخزّن في الخلية 6'], ['`0010` says add, and `0110` is 6 in binary: the place to look.', '`0010` تعني اجمع، و`0110` هي 6 بالنظام الثنائي، أي المكان الذي نقرأ منه.']),
        no(['Adds the number 6', 'تضيف العدد 6'], ['Close, but the second half is a place, not a value. In cell 6 there may be any number.', 'اقتربت، لكن النصف الثاني مكان وليس قيمة. قد يوجد في الخلية 6 أي عدد.']),
        no(['Prints cell 6', 'تطبع الخلية 6'], ['Printing starts with `0100`.', 'الطباعة تبدأ بـ `0100`.']),
      ]),
      mcq(['Why can a phone not simply run a program that was compiled for a PC?', 'لماذا لا يستطيع الهاتف تشغيل برنامج تُرجم من أجل حاسوب مكتبي؟'], [
        no(['The phone is too slow', 'لأن الهاتف بطيء جدًا'], ['Modern phones are fast enough. Speed is not the reason.', 'الهواتف الحديثة سريعة بما يكفي. السرعة ليست السبب.']),
        yes(['Its processor uses different instruction patterns', 'لأن معالجه يستخدم أنماط تعليمات مختلفة'], ['The same bits mean something else, or nothing. The operating system is different as well.', 'البتات نفسها تعني عنده شيئًا آخر أو لا تعني شيئًا، كما أن نظام التشغيل مختلف أيضًا.']),
        no(['The screen is too small', 'لأن الشاشة صغيرة جدًا'], ['A program can adapt to a small screen. The processor cannot adapt to foreign machine code.', 'يستطيع البرنامج التكيّف مع شاشة صغيرة، لكن المعالج لا يستطيع التكيّف مع لغة آلة غريبة عنه.']),
      ]),
    ],
    src: ['m-x86', 'm-arm', 'm-cs50'],
  },

  'f-binary': {
    def: ['Binary is a way of writing numbers with only two digits: 0 and 1.', 'النظام الثنائي طريقة لكتابة الأعداد برقمين فقط: 0 و1.'],
    analogy: [
      'Think of a row of light switches. One switch has two states, off and on. Two switches together have four combinations, three have eight. With eight switches there are 256 different patterns, enough to give every number from 0 to 255 its own.',
      'تخيّل صفًا من مفاتيح الإضاءة. للمفتاح الواحد حالتان: مطفأ ومضاء. ولمفتاحين معًا أربع تركيبات، ولثلاثة ثماني. أما ثمانية مفاتيح فلها 256 نمطًا مختلفًا، وهذا يكفي ليأخذ كل عدد من 0 إلى 255 نمطًا خاصًا به.',
    ],
    limit: [
      'You flip a light switch by hand. The switches in a chip are flipped by other switches, billions of times per second. A single chip contains billions of them.',
      'أنت تضغط مفتاح الإضاءة بيدك. أما مفاتيح الشريحة فتشغّلها مفاتيح أخرى، مليارات المرات في الثانية. وتحتوي الشريحة الواحدة على مليارات منها.',
    ],
    tech: [
      ['In everyday numbers, each place is worth **ten** times as much as the place to its right: 1, 10, 100. In binary each place is worth **twice** as much: 1, 2, 4, 8, 16. So `1101` means 8 + 4 + 0 + 1, which is 13.', 'في الأعداد اليومية تساوي كل خانة **عشرة** أضعاف الخانة التي على يمينها: 1 ثم 10 ثم 100. وفي النظام الثنائي تساوي كل خانة **ضعفين**: 1 ثم 2 ثم 4 ثم 8 ثم 16. إذن `1101` تعني 8 + 4 + 0 + 1 أي 13.'],
      ['Why only two digits? Because it is easy to build a part that can tell “voltage” from “no voltage” and hardly ever gets it wrong. Telling ten levels apart, billions of times a second, would cause mistakes.', 'لماذا رقمان فقط؟ لأن من السهل صنع قطعة تميّز بين «يوجد جهد كهربائي» و«لا يوجد» ولا تكاد تخطئ. أما التمييز بين عشرة مستويات مليارات المرات في الثانية فسيسبب أخطاء.'],
      ['One such digit is a [[bit|bit]]. Eight bits are a [[byte|byte]]. A kilobyte is 1,000 bytes, a megabyte a million, a gigabyte a billion. (Windows counts in steps of 1,024 and writes KB, MB and GB all the same. That is why a new drive looks smaller there than on the box.)', 'الرقم الواحد من هذه يسمى [[bit|بت]]، وكل ثمانية بتات [[byte|بايت]]. الكيلوبايت 1,000 بايت، والميغابايت مليون، والغيغابايت مليار. (يعدّ ويندوز بخطوات من 1,024 ومع ذلك يكتب KB وMB وGB، ولهذا يبدو القرص الجديد فيه أصغر مما كُتب على علبته.)'],
    ],
    visual: 'binary',
    look: ['Start with 1 and press “Add 1” a few times. Watch how a 1 moves to the left whenever the places to its right are full. Then try the challenge.', 'ابدأ من 1 واضغط «أضف 1» عدة مرات. لاحظ كيف ينتقل الرقم 1 إلى اليسار كلما امتلأت الخانات التي على يمينه. ثم جرّب التحدي.'],
    example: [
      p('How to read `1101`: write the value of each place above it and add up the places that hold a 1.', 'طريقة قراءة `1101`: اكتب قيمة كل خانة فوقها، ثم اجمع قيم الخانات التي فيها 1.'),
      table(
        [['Value of the place', 'قيمة الخانة'], '8', '4', '2', '1'],
        [['Digit', 'الرقم'], '1', '1', '0', '1'],
        [['Counts?', 'هل تُحسب؟'], ['yes, 8', 'نعم، 8'], ['yes, 4', 'نعم، 4'], ['no', 'لا'], ['yes, 1', 'نعم، 1']],
      ),
      p('8 + 4 + 1 = 13. Python can do the conversion in both directions:', '8 + 4 + 1 = 13. وتستطيع بايثون التحويل في الاتجاهين:'),
      py(`
print(bin(13))
print(int("1101", 2))
`, '0b1101\n13', {
        notes: {
          1: ['`bin` writes a number in binary. The `0b` in front only says “binary digits follow”.', '`bin` تكتب العدد بالنظام الثنائي. أما `0b` في البداية فتعني فقط «ما يلي أرقام ثنائية».'],
          2: ['The other way round: read the text `1101` as a number with two digits, base 2.', 'والعكس: اقرأ النص `1101` على أنه عدد في النظام الثنائي، أي الأساس 2.'],
        },
      }),
    ],
    exercise: predict('python', 'print(int("110", 2))', '6', ['`110` is 4 + 2 + 0. The last place is worth 1, but it holds a 0, so it does not count.', '`110` تساوي 4 + 2 + 0. الخانة الأخيرة قيمتها 1 لكن فيها 0 فلا تُحسب.']),
    check: [
      mcq(['What comes after `111` when you count in binary?', 'ما الذي يأتي بعد `111` عند العد بالنظام الثنائي؟'], [
        no('112', ['There is no digit 2 in binary.', 'لا يوجد الرقم 2 في النظام الثنائي.']),
        yes('1000', ['`111` is 7. All places are full, so a new place opens, just as 999 is followed by 1000.', '`111` هي 7. امتلأت كل الخانات فتُفتح خانة جديدة، تمامًا كما يأتي 1000 بعد 999.']),
        no('110', ['That is 6, the number before `111`.', 'هذا هو العدد 6، أي ما قبل `111`.']),
      ]),
      mcq(['How many different patterns can you make with 3 bits?', 'كم نمطًا مختلفًا يمكن تكوينه من 3 بتات؟'], [
        no('3', ['Each bit can be 0 or 1 independently of the others, so there are more combinations.', 'كل بت يمكن أن يكون 0 أو 1 مستقلًا عن غيره، لذلك يوجد عدد أكبر من التركيبات.']),
        no('6', ['It does not grow by adding 2 each time. It **doubles** with each new bit.', 'العدد لا يزيد بإضافة 2 في كل مرة، بل **يتضاعف** مع كل بت جديد.']),
        yes('8', ['2 × 2 × 2 = 8: from `000` to `111`, the numbers 0 to 7.', '2 × 2 × 2 = 8: من `000` إلى `111`، أي الأعداد من 0 إلى 7.']),
      ]),
    ],
    src: ['m-cs50', 'py-functions-ref'],
  },
} satisfies ConceptFile;
