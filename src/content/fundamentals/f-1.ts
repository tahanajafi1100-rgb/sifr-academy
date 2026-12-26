import { type ConceptFile, mcq, no, ol, order, p, sort, table, tip, yes } from '../dsl.ts';

export default {
  'f-computer': {
    def: ['A computer is a machine that stores information and follows instructions to change it.', 'الحاسوب آلة تخزّن المعلومات وتتبع تعليمات لتغييرها.'],
    analogy: [
      'Picture a cook in a small kitchen. Orders arrive through a window: **input**. The recipe and the ingredients lie on the worktop: **memory**. The cook does one step after another: the **processor**. The finished plate goes out: **output**.',
      'تخيّل طاهيًا في مطبخ صغير. تصل الطلبات من نافذة: هذا هو **الإدخال**. الوصفة والمكونات على الطاولة: هذه هي **الذاكرة**. ينفّذ الطاهي خطوة بعد خطوة: هذا هو **المعالج**. ثم يخرج الطبق الجاهز: هذا هو **الإخراج**.',
    ],
    limit: [
      'A cook tastes, notices problems and improvises. A computer does none of that. It does exactly what the recipe says, even when the recipe is wrong.',
      'الطاهي يتذوق وينتبه إلى المشاكل ويرتجل. الحاسوب لا يفعل شيئًا من ذلك، بل ينفّذ ما في الوصفة حرفيًا حتى لو كانت خاطئة.',
    ],
    tech: [
      ['Every computer, from the small chip in a washing machine to a building full of servers, does the same four jobs: it takes information in, keeps it, works on it and gives it out.', 'كل حاسوب، من الشريحة الصغيرة داخل الغسالة إلى مبنى كامل مليء بالخوادم، يؤدي أربع مهام: يستقبل المعلومات، ويحفظها، ويعالجها، ثم يُخرجها.'],
      ['The part that works on information is the [[cpu|processor (CPU)]]. It only knows tiny steps: copy a number, add two numbers, compare them, continue at another step. It does billions of these every second, and that is enough to build a game or a video call.', 'الجزء الذي يعالج المعلومات هو [[cpu|المعالج (CPU)]]. لا يعرف إلا خطوات صغيرة جدًا: انسخ عددًا، اجمع عددين، قارن بينهما، تابع من خطوة أخرى. لكنه ينفّذ المليارات منها في كل ثانية، وهذا يكفي لبناء لعبة أو مكالمة فيديو.'],
      ['The instructions are kept in [[memory|memory]] too, as numbers, right next to the information they work on. That is why the same machine can be a calculator now and a music player a minute later. The machine stays the same; the [[program|program]] changes.', 'التعليمات نفسها محفوظة في [[memory|الذاكرة]] على شكل أعداد، إلى جانب المعلومات التي تعمل عليها. لهذا يكون الجهاز نفسه آلة حاسبة الآن ومشغّل موسيقى بعد دقيقة: الآلة لم تتغير، بل تغيّر [[program|البرنامج]].'],
    ],
    visual: 'computer',
    look: ['Choose two numbers and press Play. Follow them from the keyboard into memory, into the processor and out to the screen.', 'اختر عددين واضغط «شغّل». تابعهما من لوحة المفاتيح إلى الذاكرة، ثم إلى المعالج، ثم إلى الشاشة.'],
    example: [
      p('You press the letter **A** while writing a message. Four things happen, usually in less time than it takes to blink:', 'تضغط الحرف **A** وأنت تكتب رسالة. تحدث أربعة أشياء، وغالبًا في أقل من طرفة عين:'),
      ol(
        ['**Input:** the keyboard sends a number that stands for the key.', '**الإدخال:** ترسل لوحة المفاتيح عددًا يدل على المفتاح.'],
        ['**Memory:** the messaging app adds that letter to your text, which it keeps in memory.', '**الذاكرة:** يضيف تطبيق المراسلة هذا الحرف إلى نصك المحفوظ في الذاكرة.'],
        ['**Processing:** the processor works out which dots on the screen must change.', '**المعالجة:** يحسب المعالج أي نقاط على الشاشة يجب أن تتغير.'],
        ['**Output:** the screen shows the new picture, and you see the letter.', '**الإخراج:** تعرض الشاشة الصورة الجديدة فترى الحرف.'],
      ),
    ],
    exercise: sort(
      ['Which of the four jobs is each one doing?', 'أي مهمة من المهام الأربع يؤديها كل واحد من هذه؟'],
      [['Input', 'إدخال'], ['Memory', 'ذاكرة'], ['Processing', 'معالجة'], ['Output', 'إخراج']],
      [
        [['A microphone picks up your voice', 'ميكروفون يلتقط صوتك'], 0, ['Sound from the world goes into the computer.', 'ينتقل الصوت من العالم الخارجي إلى الحاسوب.']],
        [['Keeping the text you are typing', 'الاحتفاظ بالنص الذي تكتبه'], 1, ['The text has to stay somewhere while you work on it. That place is memory.', 'يجب أن يبقى النص في مكان ما بينما تعمل عليه، وهذا المكان هو الذاكرة.']],
        [['Working out 1250 + 399', 'حساب 1250 + 399'], 2, ['Adding numbers is the work of the processor.', 'جمع الأعداد هو عمل المعالج.']],
        [['A speaker plays a song', 'سماعة تشغّل أغنية'], 3, ['Information leaves the computer as sound.', 'تخرج المعلومات من الحاسوب على شكل صوت.']],
        [['A fingerprint reader', 'قارئ بصمات'], 0, ['It turns your finger into information for the computer.', 'يحوّل بصمتك إلى معلومات تدخل إلى الحاسوب.']],
        [['Showing the total on the screen', 'عرض المجموع على الشاشة'], 3, ['The result comes out to a person.', 'تخرج النتيجة إلى الإنسان.']],
      ],
    ),
    check: [
      mcq(['Why can one computer do so many different jobs?', 'لماذا يستطيع حاسوب واحد القيام بأعمال كثيرة مختلفة؟'], [
        no(['It contains a special part for every job', 'لأن فيه قطعة خاصة لكل عمل'], ['There is no chess part and no music part inside. The same processor does the work of every app.', 'لا توجد داخله قطعة للشطرنج وأخرى للموسيقى. المعالج نفسه يقوم بعمل كل التطبيقات.']),
        yes(['Its instructions are stored, so they can be exchanged', 'لأن تعليماته مخزّنة، فيمكن استبدالها'], ['Load other instructions and the same machine does another job. This idea is called a stored program.', 'حمّل تعليمات أخرى فتؤدي الآلة نفسها عملًا آخر. تسمى هذه الفكرة «البرنامج المخزّن».']),
        no(['It understands what you want', 'لأنه يفهم ما تريد'], ['It understands nothing. It carries out instructions one by one, very quickly.', 'إنه لا يفهم شيئًا، بل ينفّذ التعليمات واحدة بعد الأخرى بسرعة كبيرة.']),
      ]),
      mcq(['The instructions say: take 5, add 2, show the result. The person who wrote them meant “multiply by 2”. What appears?', 'تقول التعليمات: خذ 5، أضف 2، اعرض النتيجة. لكن من كتبها كان يقصد «اضرب في 2». ماذا سيظهر؟'], [
        yes('7', ['5 + 2 is 7. The computer follows what is written, not what was meant.', '5 + 2 = 7. ينفّذ الحاسوب المكتوب لا المقصود.']),
        no('10', ['That is what the person meant. The computer has no way to know it.', 'هذا ما كان يقصده الشخص، ولا توجد أي طريقة ليعرفه الحاسوب.']),
        no(['An error message', 'رسالة خطأ'], ['Every instruction is valid, so nothing looks wrong to the computer.', 'كل تعليمة صحيحة في ذاتها، فلا يبدو للحاسوب أن هناك خطأ.']),
      ]),
    ],
    src: ['m-cs50'],
  },

  'f-hardware-software': {
    def: ['Hardware is the part of a computer you can touch. Software is the instructions that tell it what to do.', 'العتاد هو ما يمكنك لمسه من الحاسوب، والبرمجيات هي التعليمات التي تخبره بما يفعله.'],
    analogy: [
      'A piano is hardware: wood, strings and keys. The sheet music is software. The same piano plays a lullaby or a march, depending on the notes you put in front of it.',
      'البيانو عتاد: خشب وأوتار ومفاتيح. والنوتة الموسيقية برمجيات. البيانو نفسه يعزف تهويدة أو لحنًا حماسيًا بحسب النوتة الموضوعة أمامه.',
    ],
    limit: [
      'Sheet music needs a pianist to read it. Software needs nobody: the processor reads the instructions and carries them out by itself.',
      'تحتاج النوتة إلى عازف يقرؤها. أما البرمجيات فلا تحتاج إلى أحد: المعالج يقرأ التعليمات وينفّذها بنفسه.',
    ],
    tech: [
      ['**Hardware** includes the processor, the memory, the storage drive, the screen, the keyboard and the cables. Changing it means opening the machine or buying a new part.', '**العتاد** يشمل المعالج والذاكرة ووحدة التخزين والشاشة ولوحة المفاتيح والأسلاك. ولتغييره عليك فتح الجهاز أو شراء قطعة جديدة.'],
      ['**Software** is information. It is stored on the hardware, but it has no weight and no colour, and it can be copied, sent and replaced in seconds. Everything you will learn to make here is software.', '**البرمجيات** معلومات. هي مخزّنة على العتاد، لكن ليس لها وزن ولا لون، ويمكن نسخها وإرسالها واستبدالها في ثوانٍ. كل ما ستتعلم صنعه هنا هو برمجيات.'],
      ['Between the two sits a special piece of software, the [[os|operating system]]: Windows, macOS, Linux, Android or iOS. It decides which app may use the processor, the memory and the screen at any moment. Your programs will ask the operating system for things; they rarely touch the hardware directly.', 'بين الاثنين توجد برمجية خاصة هي [[os|نظام التشغيل]]: ويندوز أو ماك أو لينكس أو أندرويد أو iOS. هو الذي يقرر أي تطبيق يستخدم المعالج والذاكرة والشاشة في كل لحظة. ستطلب برامجك ما تحتاجه من نظام التشغيل، ونادرًا ما تتعامل مع العتاد مباشرة.'],
    ],
    visual: 'layers',
    look: ['Tap each layer. Then press “Save a photo” and watch the request travel down from the app to the hardware.', 'اضغط على كل طبقة، ثم اضغط «احفظ صورة» وشاهد الطلب ينزل من التطبيق إلى العتاد.'],
    example: [
      p('Your phone is a good example. Try to say which half each item belongs to before you read the answer.', 'هاتفك مثال جيد. حاول تحديد نصف كل عنصر قبل قراءة الإجابة.'),
      table(
        [['On your phone', 'في هاتفك'], ['Hardware or software?', 'عتاد أم برمجيات؟'], ['How you can tell', 'كيف تعرف']],
        [['The camera lens', 'عدسة الكاميرا'], ['Hardware', 'عتاد'], ['You can touch it, and it can break.', 'يمكنك لمسها، ويمكن أن تنكسر.']],
        [['The camera app', 'تطبيق الكاميرا'], ['Software', 'برمجيات'], ['An update changes it overnight, without a new phone.', 'يتغير بتحديث في ليلة واحدة دون شراء هاتف جديد.']],
        [['The battery', 'البطارية'], ['Hardware', 'عتاد'], ['It has weight, and it wears out.', 'لها وزن، وتضعف مع الاستعمال.']],
        [['Android or iOS', 'أندرويد أو iOS'], ['Software', 'برمجيات'], ['It is the operating system: a program, even if you never installed it yourself.', 'هو نظام التشغيل: برنامج، حتى لو لم تثبّته بنفسك.']],
      ),
    ],
    exercise: sort(
      ['Hardware or software?', 'عتاد أم برمجيات؟'],
      [['Hardware', 'عتاد'], ['Software', 'برمجيات']],
      [
        [['A web browser', 'متصفح الويب'], 1, ['It is a program. You download it; you cannot hold it.', 'هو برنامج. تنزّله ولا تستطيع أن تمسكه بيدك.']],
        [['A memory chip', 'شريحة ذاكرة'], 0, ['A physical part, soldered or plugged into the machine.', 'قطعة مادية ملحومة أو مركّبة داخل الجهاز.']],
        [['A game', 'لعبة'], 1, ['Instructions and pictures stored as information.', 'تعليمات وصور مخزّنة على شكل معلومات.']],
        [['Windows', 'ويندوز'], 1, ['An operating system is software, the first program that takes over when you switch on.', 'نظام التشغيل برمجيات، وهو الذي يتولى إدارة الجهاز بعد تشغيله.']],
        [['A keyboard', 'لوحة مفاتيح'], 0, ['Plastic, springs and wires.', 'بلاستيك ونوابض وأسلاك.']],
        [['The Python program you will write', 'برنامج بايثون الذي ستكتبه'], 1, ['Every program is software, from three lines to three million.', 'كل برنامج هو برمجيات، سواء كان ثلاثة أسطر أو ثلاثة ملايين.']],
      ],
    ),
    check: [
      mcq(['An app on your phone crashes after an update. The day before, it was fine. What most likely changed?', 'بدأ تطبيق في هاتفك يتوقف فجأة بعد تحديث، وكان يعمل جيدًا بالأمس. ما الذي تغيّر على الأرجح؟'], [
        yes(['The software', 'البرمجيات'], ['An update replaces instructions. The phone in your hand is the same one as yesterday.', 'التحديث يستبدل التعليمات، أما الهاتف في يدك فهو نفسه الذي كان بالأمس.']),
        no(['The hardware', 'العتاد'], ['Hardware does not change through an update. It could fail by chance on the same day, but that is much less likely.', 'لا يتغير العتاد بالتحديث. قد يتعطل صدفة في اليوم نفسه، لكن هذا أقل احتمالًا بكثير.']),
      ]),
      mcq(['What does the operating system do?', 'ماذا يفعل نظام التشغيل؟'], [
        no(['It makes the processor faster', 'يجعل المعالج أسرع'], ['The speed is set by the hardware. The operating system shares that speed out among the programs.', 'تحدد السرعةَ قطعُ العتاد، ونظام التشغيل يوزّع هذه السرعة بين البرامج.']),
        no(['It writes your programs for you', 'يكتب برامجك بدلًا منك'], ['It runs programs. Writing them is your job.', 'هو يشغّل البرامج، أما كتابتها فمهمتك أنت.']),
        yes(['It manages the hardware and shares it among the programs', 'يدير العتاد ويوزّعه بين البرامج'], ['Many apps want the processor, memory and screen at once. Somebody has to decide, and that is the operating system.', 'تريد تطبيقات كثيرة المعالج والذاكرة والشاشة في الوقت نفسه، ولا بد من جهة تقرر، وهي نظام التشغيل.']),
      ]),
    ],
    src: ['m-cs50'],
  },

  'f-programming': {
    def: ['Programming means breaking a task into small, exact steps and writing them down so that a computer can follow them.', 'البرمجة هي تقسيم مهمة إلى خطوات صغيرة دقيقة، وكتابتها بحيث يستطيع الحاسوب اتباعها.'],
    analogy: [
      'You explain the way to your house on the phone to someone who has never been in your city. “Turn at the big tree” fails if there are three big trees. So you learn to say: “Walk 200 metres, turn left at the pharmacy, stop at number 14.”',
      'تشرح الطريق إلى بيتك عبر الهاتف لشخص لم يزر مدينتك قط. «انعطف عند الشجرة الكبيرة» لا تنفع إذا كانت هناك ثلاث أشجار كبيرة. لذلك تتعلم أن تقول: «امشِ 200 متر، انعطف يسارًا عند الصيدلية، وقف عند الرقم 14».',
    ],
    limit: [
      'Your guest can call again, ask someone or use common sense. A computer never asks what you meant. It follows the words, or it stops.',
      'يستطيع ضيفك أن يعاود الاتصال أو يسأل أحد المارة أو يستخدم المنطق. الحاسوب لا يسألك أبدًا عمّا تقصده، بل ينفّذ الكلمات أو يتوقف.',
    ],
    tech: [
      ['A [[program|program]] is a list of instructions. Four building blocks are enough for almost everything: do steps **in order**, **choose** between steps, **repeat** steps, and **remember** values for later. You will meet each of them again in Python and in Java.', '[[program|البرنامج]] قائمة من التعليمات. وتكفي أربع لبنات لبناء كل شيء تقريبًا: تنفيذ الخطوات **بالترتيب**، و**الاختيار** بينها، و**تكرارها**، و**تذكّر** القيم لاستخدامها لاحقًا. ستقابل كل واحدة منها من جديد في بايثون وجافا.'],
      ['Most of the work is thinking, not typing. A programmer asks: what exactly should happen? What comes in, what must come out? What if the user types nothing? The writing comes after that.', 'معظم العمل تفكير وليس كتابة. يسأل المبرمج: ما الذي يجب أن يحدث بالضبط؟ ما الذي يدخل وما الذي يجب أن يخرج؟ ماذا لو لم يكتب المستخدم شيئًا؟ ثم تأتي الكتابة بعد ذلك.'],
      ['Nobody writes a program correctly at the first attempt. You write a little, run it, look at what it does, and correct it. That loop is the normal way of working, not a sign that you are doing it badly.', 'لا أحد يكتب البرنامج صحيحًا من المرة الأولى. تكتب قليلًا، ثم تشغّله، وتنظر إلى ما يفعله، ثم تصححه. هذه الدورة هي طريقة العمل الطبيعية، وليست دليلًا على أنك لا تجيد البرمجة.'],
    ],
    visual: 'robot',
    look: ['Give the robot a list of commands, then run it. You cannot help it on the way, so the whole list must be right before it starts.', 'أعطِ الروبوت قائمة أوامر ثم شغّلها. لا يمكنك مساعدته في الطريق، لذلك يجب أن تكون القائمة كلها صحيحة قبل أن يبدأ.'],
    example: [
      p('“Tell me whether I need an umbrella” sounds like one step to a person. For a computer it has to be taken apart:', '«أخبرني هل أحتاج إلى مظلة» تبدو خطوة واحدة للإنسان، لكن يجب تفكيكها للحاسوب:'),
      ol(
        ['Get today’s chance of rain as a number from 0 to 100.', 'احصل على احتمال المطر اليوم على شكل عدد من 0 إلى 100.'],
        ['Compare that number with 50.', 'قارن هذا العدد بالعدد 50.'],
        ['If it is higher, show “Take an umbrella”.', 'إذا كان أكبر، فاعرض «خذ مظلة».'],
        ['Otherwise show “No umbrella needed”.', 'وإلا فاعرض «لا حاجة إلى مظلة».'],
      ),
      tip('Look at step 2. Someone had to decide that 50 is the limit. Programs are full of small decisions like this one, and people make them, not computers.', 'انظر إلى الخطوة 2: كان على أحدهم أن يقرر أن الحد هو 50. البرامج مليئة بقرارات صغيرة كهذه، ويتخذها البشر لا الحواسيب.'),
    ],
    exercise: order(
      ['Put the steps for making tea in an order that works. A computer would follow them exactly as they stand.', 'رتّب خطوات إعداد الشاي ترتيبًا ينجح. الحاسوب سينفّذها كما هي تمامًا.'],
      [
        ['Fill the kettle with water', 'املأ الغلاية بالماء'],
        ['Switch the kettle on', 'شغّل الغلاية'],
        ['Wait until the water boils', 'انتظر حتى يغلي الماء'],
        ['Pour the water over the tea bag', 'اسكب الماء على كيس الشاي'],
        ['Wait three minutes', 'انتظر ثلاث دقائق'],
        ['Take the tea bag out', 'أخرج كيس الشاي'],
      ],
      ['Each step needs the result of the one before it. Switch the kettle on before you fill it, and a person laughs; a machine simply heats an empty kettle.', 'كل خطوة تحتاج إلى نتيجة ما قبلها. لو شغّلت الغلاية قبل ملئها لضحك الإنسان، أما الآلة فستسخّن غلاية فارغة ببساطة.'],
    ),
    check: [
      mcq(['Which instruction is precise enough for a computer?', 'أي تعليمة دقيقة بما يكفي للحاسوب؟'], [
        no(['Show the names of the good students', 'اعرض أسماء الطلاب الجيدين'], ['What is “good”? A person guesses, a computer cannot.', 'ما معنى «جيد»؟ الإنسان يخمّن، أما الحاسوب فلا يستطيع.']),
        yes(['Show the names of all students with a score of 80 or more', 'اعرض أسماء كل الطلاب الذين درجتهم 80 أو أكثر'], ['For every student there is a clear yes or no.', 'لكل طالب جواب واضح: نعم أو لا.']),
        no(['Show some students near the top', 'اعرض بعض الطلاب القريبين من القمة'], ['How many is “some”, and how near is “near”?', 'كم يعني «بعض»؟ وما مدى «القريبين»؟']),
      ]),
      mcq(['Your program does something you did not want. What is the most useful first thought?', 'فعل برنامجك شيئًا لم تكن تريده. ما الفكرة الأولى الأكثر فائدة؟'], [
        yes(['It did what I wrote. So what did I actually write?', 'لقد نفّذ ما كتبتُه، فما الذي كتبتُه فعلًا؟'], ['This question leads you to the wrong line. Every programmer asks it many times a day.', 'هذا السؤال يقودك إلى السطر الخاطئ، ويطرحه كل مبرمج مرات كثيرة في اليوم.']),
        no(['The computer made a mistake', 'أخطأ الحاسوب'], ['Hardware faults exist but are very rare. In a beginner’s program the reason is almost always in the instructions.', 'أعطال العتاد موجودة لكنها نادرة جدًا. في برامج المبتدئين يكون السبب في التعليمات دائمًا تقريبًا.']),
        no(['I am not made for programming', 'لستُ مناسبًا للبرمجة'], ['Then nobody is. Experienced programmers see unwanted results every day too.', 'إذًا لا أحد مناسب لها. المبرمجون الخبراء يرون نتائج غير مرغوبة كل يوم أيضًا.']),
      ]),
    ],
    src: ['m-cs50', 'm-algorithm'],
  },
} satisfies ConceptFile;
