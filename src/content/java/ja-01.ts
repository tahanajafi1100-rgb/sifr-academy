import { type LessonFile, adv, bug, ex, fact, fill, h, java, like, mcq, no, ol, order, p, predict, shell, sort, table, text, tip, ul, vis, warn, write, yes } from '../dsl.ts';

export default {
  'ja-what': {
    goal: ['After this lesson you can say what Java is, why it was made, and where it works quietly in the background of your daily life.', 'بعد هذا الدرس ستعرف ما هي جافا ولماذا صُنعت وأين تعمل بصمت في خلفية حياتك اليومية.'],
    blocks: [
      h('What is Java?', 'ما هي جافا؟'),
      p('Java is a [[language|programming language]] and, at the same time, the environment in which its programs run. Here is a complete program. It is longer than the same program in Python. Do not worry about the first two lines; every word in them will be explained in this module.', 'جافا [[language|لغة برمجة]]، وهي في الوقت نفسه البيئة التي تعمل فيها برامجها. هذا برنامج كامل، وهو أطول من البرنامج نفسه في بايثون. لا تقلق من السطرين الأولين، فستُشرح كل كلمة فيهما في هذه الوحدة.'),
      java(`
public class Main {
    public static void main(String[] args) {
        String[] cities = {"Cairo", "Lagos", "Lima"};
        for (String city : cities) {
            System.out.println("Hello, " + city);
        }
    }
}
`, 'Hello, Cairo\nHello, Lagos\nHello, Lima', {
        notes: {
          1: ['In Java, code is written inside a class. For now, think of it as the wrapping.', 'تُكتب الشيفرة في جافا داخل صنف (class). اعتبره الآن مجرد غلاف.'],
          2: ['The program starts here.', 'من هنا يبدأ البرنامج.'],
          3: ['Three texts, in this order, under the name `cities`. `String[]` says what kind of data it is.', 'ثلاثة نصوص بهذا الترتيب تحت الاسم `cities`. و`String[]` تحدد نوع البيانات.'],
          4: ['For each city in it, do what stands between the curly brackets.', 'لكل مدينة فيها، نفّذ ما بين القوسين المعقوفين.'],
          5: ['Show “Hello, ” and the name.', 'اعرض “Hello, ” ثم الاسم.'],
          6: ['The end of the repeated part.', 'نهاية الجزء المتكرر.'],
        },
      }),
      p('Three properties describe Java, and each has a reason:', 'ثلاث صفات تصف جافا، ولكل منها سبب:'),
      ul(
        ['**Statically typed:** you state the kind of every piece of data beforehand (`String`, `int`). In return, many mistakes are found before the program ever runs.', '**ساكنة الأنواع (statically typed):** تعلن نوع كل بيانات مسبقًا (`String` أو `int`)، وفي المقابل تُكتشف أخطاء كثيرة قبل تشغيل البرنامج أصلًا.'],
        ['**Object-oriented:** programs are built from classes and objects. Even the smallest one lives in a class.', '**كائنية التوجه (object-oriented):** تُبنى البرامج من أصناف وكائنات، وحتى أصغر برنامج يعيش داخل صنف.'],
        ['**Independent of the device:** Java is translated into [[bytecode|bytecode]], and this runs wherever a Java Virtual Machine is available.', '**مستقلة عن الجهاز:** تُترجم جافا إلى [[bytecode|بايت كود]] يعمل حيثما وُجدت آلة جافا الافتراضية.'],
      ),
      warn('Java and JavaScript are two different languages. JavaScript was given its name in 1995 when Java was in fashion. They share a few signs and little else.', 'جافا وJavaScript لغتان مختلفتان. حصلت JavaScript على اسمها عام 1995 عندما كانت جافا رائجة، ولا يجمعهما إلا بعض الرموز.'),

      h('Java history and purpose', 'تاريخ جافا والغرض منها'),
      p('In 1991 a small team around James Gosling at the company Sun Microsystems was working on software for household devices such as television boxes. These contained all sorts of processors. A program that had to be rebuilt for every one of them was no use. So the team designed a language whose programs run on an imaginary machine, and only this machine has to be adapted to each device.', 'في عام 1991 كان فريق صغير حول James Gosling في شركة Sun Microsystems يعمل على برامج لأجهزة منزلية مثل أجهزة استقبال التلفاز. كانت تحتوي على معالجات من كل نوع، والبرنامج الذي يجب بناؤه من جديد لكل منها لا فائدة منه. فصمم الفريق لغة تعمل برامجها على آلة تخيلية، ولا يلزم إلا تكييف هذه الآلة مع كل جهاز.'),
      p('The devices were not a success, but in 1995 the web had exactly the same problem: one page, many different computers. The language, called Oak until then, was renamed Java and became famous within months. Its promise was: **write once, run anywhere**.', 'لم تنجح تلك الأجهزة، لكن الويب كانت لديه عام 1995 المشكلة نفسها: صفحة واحدة وحواسيب مختلفة كثيرة. أُعيدت تسمية اللغة من Oak إلى Java واشتهرت خلال أشهر. وكان وعدها: **write once, run anywhere** أي اكتبه مرة وشغّله في كل مكان.'),
      table(
        [['Year', 'السنة'], ['What happened', 'ماذا حدث']],
        ['1991', ['Work begins at Sun Microsystems. The language is called Oak.', 'يبدأ العمل في Sun Microsystems باسم Oak.']],
        ['1995', ['Java is presented to the public.', 'تُقدَّم جافا للجمهور.']],
        ['1996', ['The first official version, JDK 1.0.', 'أول إصدار رسمي، JDK 1.0.']],
        ['2006', ['Sun begins to publish the source code as open source (OpenJDK).', 'تبدأ Sun بنشر الشيفرة المصدرية كمصدر مفتوح (OpenJDK).']],
        ['2010', ['Oracle takes over Sun and with it Java.', 'تستحوذ Oracle على Sun ومعها جافا.']],
        ['2014', ['Java 8 brings lambda expressions and streams.', 'تأتي Java 8 بتعبيرات Lambda والتدفقات.']],
        ['2018', ['From now on there is a new version every six months.', 'من الآن يصدر إصدار جديد كل ستة أشهر.']],
        ['2025', ['Java 25, a version with long-term support. The course uses it.', 'Java 25، إصدار بدعم طويل الأمد، وهو المستخدم في هذه الدورة.']],
      ),
      fact('The name comes from coffee: Java is an Indonesian island known for it. That explains the steaming cup in the logo.', 'جاء الاسم من القهوة: جافا جزيرة إندونيسية مشهورة بها، وهذا يفسر الفنجان الذي يتصاعد منه البخار في الشعار.'),

      h('Where Java is used', 'أين تُستخدم جافا'),
      table(
        [['Field', 'المجال'], ['Example', 'مثال'], ['Why Java fits', 'لماذا تناسبها جافا']],
        [['Large company systems', 'أنظمة الشركات الكبيرة'], ['banks, insurers, airline bookings', 'البنوك والتأمين وحجوزات الطيران'], ['strict types, long support, many people on one project', 'أنواع صارمة ودعم طويل وفرق كبيرة على مشروع واحد']],
        [['Websites, on the server', 'المواقع، من جهة الخادم'], ['online shops, booking portals', 'المتاجر الإلكترونية وبوابات الحجز'], ['mature frameworks such as Spring Boot', 'أطر ناضجة مثل Spring Boot']],
        [['Android', 'أندرويد'], ['existing apps and libraries', 'التطبيقات والمكتبات القائمة'], ['supported since the beginning; new apps are mostly written in Kotlin', 'مدعومة منذ البداية، والتطبيقات الجديدة تُكتب غالبًا بـ Kotlin']],
        [['Data systems', 'أنظمة البيانات'], ['Apache Kafka, Hadoop, Elasticsearch', 'Apache Kafka وHadoop وElasticsearch'], ['fast in long-running programs', 'سريعة في البرامج التي تعمل طويلًا']],
        [['Games', 'الألعاب'], ['the original Minecraft', 'Minecraft الأصلية'], ['runs on Windows, macOS and Linux', 'تعمل على ويندوز وماك ولينكس']],
      ),
      ex(sort(
        ['Fact or misunderstanding?', 'حقيقة أم سوء فهم؟'],
        [['True', 'صحيح'], ['False', 'خطأ']],
        [
          [['A Java program needs a JVM to run', 'يحتاج برنامج جافا إلى JVM ليعمل'], 0, ['The bytecode is written for this virtual machine and not for a real processor.', 'البايت كود مكتوب لهذه الآلة الافتراضية وليس لمعالج حقيقي.']],
          [['Java is the short form of JavaScript', 'جافا اختصار لـ JavaScript'], 1, ['Two separate languages by different companies.', 'لغتان منفصلتان من شركتين مختلفتين.']],
          [['Mistakes with types are found before the start', 'تُكتشف أخطاء الأنواع قبل التشغيل'], 0, ['The compiler checks them. That is the point of static types.', 'يفحصها المترجم، وهذا هو الغرض من الأنواع الساكنة.']],
          [['Nobody uses Java any more', 'لم يعد أحد يستخدم جافا'], 1, ['A new version appears every six months, and a great many company systems run on it.', 'يصدر منها إصدار جديد كل ستة أشهر ويعمل عليها عدد كبير جدًا من أنظمة الشركات.']],
        ],
      )),
    ],
    check: [
      mcq(['What problem was Java meant to solve?', 'ما المشكلة التي أرادت جافا حلها؟'], [
        yes(['The same program should run on many different devices', 'أن يعمل البرنامج نفسه على أجهزة مختلفة كثيرة'], ['Therefore it is translated for a virtual machine, which then exists for every system.', 'لذلك يُترجم لآلة افتراضية متوفرة لكل نظام.']),
        no(['Programs should be as short as possible', 'أن تكون البرامج أقصر ما يمكن'], ['Short code was not the goal. Java prefers to be explicit.', 'لم يكن القِصر هدفًا، فجافا تفضّل التصريح الواضح.']),
        no(['Web pages should look more colourful', 'أن تصبح صفحات الويب ملونة أكثر'], ['The web made Java famous, but it was not the reason it was created.', 'الويب جعل جافا مشهورة لكنه لم يكن سبب إنشائها.']),
      ]),
      mcq(['What does “statically typed” mean?', 'ماذا تعني «ساكنة الأنواع»؟'], [
        no(['The program cannot be changed', 'لا يمكن تغيير البرنامج'], ['It refers to the kinds of data.', 'المقصود أنواع البيانات.']),
        yes(['The kind of each piece of data is fixed before the program runs', 'نوع كل بيانات محدد قبل تشغيل البرنامج'], ['You write it down, and the compiler checks that everything fits.', 'تكتبه أنت ويتحقق المترجم من توافق كل شيء.']),
        no(['You type without moving your hands', 'الكتابة دون تحريك اليدين'], ['“Type” here means “kind”, not “typing on a keyboard”.', 'كلمة type هنا تعني «نوع» لا «الكتابة على لوحة المفاتيح».']),
      ]),
    ],
    src: ['ja-learn', 'ja-jls', 'ja-start'],
  },

  'ja-jvm': {
    goal: ['You will be able to keep the three abbreviations JDK, JRE and JVM apart and follow the way from your text to the running program.', 'ستستطيع التمييز بين الاختصارات الثلاثة JDK وJRE وJVM، وتتبع الطريق من نصك إلى البرنامج وهو يعمل.'],
    blocks: [
      p('Three abbreviations confuse almost everybody at the beginning. They are like three boxes, one inside the other: the JDK contains everything the JRE has, and the JRE contains the JVM.', 'ثلاثة اختصارات تربك الجميع تقريبًا في البداية. هي مثل ثلاثة صناديق بعضها داخل بعض: JDK يحتوي على كل ما في JRE، وJRE يحتوي على JVM.'),
      vis('java-pipeline'),
      h('JDK', 'JDK'),
      p('The [[jdk|JDK]] (Java Development Kit) is the complete toolbox for people who **write** Java. This is what you install. The most important tools in it are:', '[[jdk|JDK]] ‏(Java Development Kit) هو صندوق الأدوات الكامل لمن **يكتب** جافا، وهو ما تثبّته. وأهم الأدوات فيه:'),
      table(
        [['Tool', 'الأداة'], ['Job', 'وظيفتها']],
        ['javac', ['the [[compiler|compiler]]: turns `Main.java` into `Main.class`', '[[compiler|المترجم]]: يحوّل `Main.java` إلى `Main.class`']],
        ['java', ['starts the virtual machine and runs the program', 'تبدأ الآلة الافتراضية وتشغّل البرنامج']],
        ['jshell', ['for trying out single lines', 'لتجربة أسطر مفردة']],
        ['javap', ['shows the bytecode inside a class file', 'تعرض البايت كود داخل ملف class']],
      ),
      h('JRE', 'JRE'),
      p('The [[jre|JRE]] (Java Runtime Environment) is what is needed to **run** finished programs: the virtual machine plus the class library, a huge collection of ready-made parts. In the past users downloaded the JRE separately. Oracle and OpenJDK no longer offer it as a separate download. Programs today usually bring the parts of Java they need with them, or a JDK is installed.', '[[jre|JRE]] ‏(Java Runtime Environment) هو ما يلزم **لتشغيل** البرامج الجاهزة: الآلة الافتراضية مع مكتبة الأصناف، وهي مجموعة ضخمة من الأجزاء الجاهزة. كان المستخدمون في الماضي ينزّلون JRE منفصلًا. أما اليوم فلم تعد Oracle وOpenJDK تقدمانه منفصلًا، بل تجلب البرامج معها عادة أجزاء جافا التي تحتاجها، أو يُثبَّت JDK.'),
      h('JVM', 'JVM'),
      p('The [[jvm|JVM]] (Java Virtual Machine) is the heart: a program that behaves like a computer. Its “machine language” is bytecode. It loads the class files, checks them, and carries out their instructions. It also cleans up memory that nobody needs any more (the [[garbage|garbage collector]]).', '[[jvm|JVM]] ‏(Java Virtual Machine) هي القلب: برنامج يتصرف كأنه حاسوب، و«لغة الآلة» فيه هي البايت كود. تحمّل ملفات class وتفحصها وتنفّذ تعليماتها. كما تنظّف الذاكرة التي لم يعد يحتاجها أحد ([[garbage|جامع المهملات]]).'),
      p('At first the JVM interprets the bytecode step by step. Parts that run very often are translated into real machine code while the program is running. This [[jit|just-in-time compiler]] is the reason why Java programs become faster after a short warm-up.', 'في البداية تفسّر JVM البايت كود خطوة خطوة. أما الأجزاء التي تتكرر كثيرًا فتُترجم أثناء عمل البرنامج إلى لغة آلة حقيقية. هذا [[jit|المترجم الفوري (JIT)]] هو سبب ازدياد سرعة برامج جافا بعد فترة إحماء قصيرة.'),
      like('Think of a theatre play. `javac` writes the script in a language every theatre understands (bytecode). The JVM is the theatre in each city: the building and the technology differ, but the same play is performed everywhere.', 'تخيّل مسرحية. يكتب `javac` النص بلغة يفهمها كل مسرح (البايت كود). وJVM هي المسرح في كل مدينة: يختلف المبنى والتقنيات، لكن المسرحية نفسها تُعرض في كل مكان.'),
      ex(order(
        ['From the text to the result: what happens in which order?', 'من النص إلى النتيجة: ما ترتيب ما يحدث؟'],
        [
          ['You write `Main.java`', 'تكتب `Main.java`'],
          ['`javac` checks the text for mistakes', 'يفحص `javac` النص بحثًا عن أخطاء'],
          ['`Main.class` with bytecode is created', 'يُنشأ `Main.class` وفيه البايت كود'],
          ['`java` starts the JVM, which loads the class', 'يشغّل `java` الـ JVM فتحمّل الصنف'],
          ['The method `main` is carried out', 'تُنفَّذ الدالة `main`'],
        ],
        ['If the check finds a mistake, no class file is created and nothing can start. This is why you see mistakes with types before the first line runs.', 'إذا وجد الفحص خطأ فلا يُنشأ ملف class ولا يمكن تشغيل شيء. لهذا ترى أخطاء الأنواع قبل تنفيذ السطر الأول.'],
      )),
      adv('A class file remembers for which Java version it was made. If you start it with an older Java, you see `UnsupportedClassVersionError`. The remedy is a newer Java for running, or `javac --release 17` when compiling.', 'يتذكر ملف class الإصدار الذي صُنع له. إذا شغّلته بإصدار أقدم من جافا سترى `UnsupportedClassVersionError`. والحل جافا أحدث للتشغيل، أو `javac --release 17` عند الترجمة.'),
    ],
    check: [
      mcq(['You want to learn to write Java programs. What do you need?', 'تريد تعلم كتابة برامج جافا. ماذا تحتاج؟'], [
        yes(['The JDK', 'الـ JDK'], ['It contains the compiler and everything needed for running.', 'فيه المترجم وكل ما يلزم للتشغيل.']),
        no(['Only a JVM', 'JVM فقط'], ['It can run class files but cannot make them.', 'تستطيع تشغيل ملفات class لكنها لا تصنعها.']),
        no(['The JDK, the JRE and the JVM, one after the other', 'JDK ثم JRE ثم JVM كل على حدة'], ['The JDK already contains the other two.', 'الـ JDK يحتوي على الاثنين مسبقًا.']),
      ]),
      mcq(['Which part differs between Windows, macOS and Linux?', 'أي جزء يختلف بين ويندوز وماك ولينكس؟'], [
        no(['Your `Main.java`', 'ملفك `Main.java`'], ['The text is the same everywhere.', 'النص واحد في كل مكان.']),
        no(['The `Main.class`', 'الملف `Main.class`'], ['The bytecode is the same too. You can copy the file from one system to another.', 'البايت كود واحد أيضًا، ويمكنك نسخ الملف من نظام إلى آخر.']),
        yes(['The JVM', 'الـ JVM'], ['There is a separate one for each system. It hides the differences from your program.', 'لكل نظام نسخة خاصة منها، وهي تخفي الفروق عن برنامجك.']),
      ]),
    ],
    src: ['ja-jvmtools', 'ja-jvms', 'ja-start', 'ja-jlink'],
  },

  'ja-install': {
    goal: ['You will know how to get a JDK onto your own computer, how to compile and start a program there, and which IDE to choose.', 'ستعرف كيف تثبّت JDK على حاسوبك، وكيف تترجم برنامجًا وتشغّله، وأي بيئة تطوير تختار.'],
    blocks: [
      tip('You can skip this lesson for now. In the lessons you follow programs in the step tracer of this site, and at `dev.java/playground` you can run real Java in the browser, without installing anything.', 'يمكنك تجاوز هذا الدرس الآن. في الدروس تتابع البرامج في متتبّع الخطوات بهذا الموقع، وفي `dev.java/playground` تستطيع تشغيل جافا حقيقية في المتصفح دون تثبيت أي شيء.'),
      h('Installing Java', 'تثبيت جافا'),
      p('Java is open source, and several organisations offer a ready-made JDK free of charge. They are all built from the same source code. For beginners the one from **Eclipse Adoptium**, called **Temurin**, is a good choice, because it has an installer for every system.', 'جافا مفتوحة المصدر، وتقدم عدة جهات JDK جاهزًا مجانًا، وكلها مبنية من الشيفرة نفسها. والمناسب للمبتدئين نسخة **Eclipse Adoptium** المسماة **Temurin** لأن لها برنامج تثبيت لكل نظام.'),
      ol(
        ['Open `adoptium.net` and download the latest **LTS** version, that is Java 25.', 'افتح `adoptium.net` ونزّل أحدث إصدار **LTS**، وهو Java 25.'],
        ['Run the installer. On Windows, make sure that “Add to PATH” is switched on, so that the terminal finds Java. Also switch on the entry for JAVA_HOME; other programs look there.', 'شغّل برنامج التثبيت. على ويندوز تأكد من تفعيل “Add to PATH” لكي تجد الطرفية جافا، وفعّل أيضًا الخيار الخاص بـ JAVA_HOME لأن برامج أخرى تبحث هناك.'],
        ['Open a **new** terminal and check both tools.', 'افتح طرفية **جديدة** وتحقق من الأداتين.'],
      ),
      shell('java --version\njavac --version'),
      text(`openjdk 25.0.5.1 2026-11-17 LTS
OpenJDK Runtime Environment Temurin-25.0.5.1+2 (build 25.0.5.1+2-LTS)
OpenJDK 64-Bit Server VM Temurin-25.0.5.1+2 (build 25.0.5.1+2-LTS, mixed mode, sharing)
javac 25.0.5.1`),
      p('**LTS** means “long-term support”: this version receives corrections for years. A new Java appears every six months, but companies usually go from one LTS version to the next: 17, 21, 25. For learning, 25 is right.', '**LTS** تعني «دعم طويل الأمد»: يحصل هذا الإصدار على التصحيحات لسنوات. تصدر جافا جديدة كل ستة أشهر، لكن الشركات تنتقل عادة من إصدار LTS إلى التالي: 17 ثم 21 ثم 25. والمناسب للتعلم هو 25.'),
      p('**Your first program by hand.** Save the text in a file. If it contains `public class Main`, the file **must** be called `Main.java`, with a capital M. Then compile and start it:', '**أول برنامج يدويًا.** احفظ النص في ملف. إذا كان فيه `public class Main` فيجب أن **يسمى** الملف `Main.java` بحرف M كبير. ثم ترجمه وشغّله:'),
      shell('javac Main.java\njava Main'),
      p('Notice the difference: `javac` wants the name of the **file**, `java` wants the name of the **class**, without an ending. For small programs there is a shortcut. It compiles in memory and starts at once:', 'لاحظ الفرق: يريد `javac` اسم **الملف**، ويريد `java` اسم **الصنف** دون امتداد. وللبرامج الصغيرة يوجد اختصار يترجم في الذاكرة ويشغّل فورًا:'),
      shell('java Main.java'),
      table(
        [['Message', 'الرسالة'], ['What helps', 'الحل']],
        ["'javac' is not recognized", ['Java is not in the PATH. Open a new terminal, or run the installer again with “Add to PATH”.', 'جافا ليست في PATH. افتح طرفية جديدة أو أعد التثبيت مع تفعيل “Add to PATH”.']],
        ['class Main is public, should be declared in a file named Main.java', ['The file has a different name from the class. Rename it.', 'اسم الملف يختلف عن اسم الصنف. أعد تسميته.']],
        ['Could not find or load main class', ['You are in the wrong folder, or you typed `java Main.class`.', 'أنت في مجلد آخر، أو كتبت `java Main.class`.']],
      ),
      h('IDEs', 'بيئات التطوير'),
      p('Java demands more writing than Python, and an [[ide|IDE]] takes much of it off your hands. It completes names, marks mistakes while you type and compiles on its own.', 'تتطلب جافا كتابة أكثر من بايثون، وتحمل [[ide|بيئة التطوير]] عنك كثيرًا منها: تكمل الأسماء وتشير إلى الأخطاء أثناء الكتابة وتترجم من تلقاء نفسها.'),
      table(
        [['Program', 'البرنامج'], ['Good to know', 'ما يهمك معرفته']],
        [['IntelliJ IDEA', 'IntelliJ IDEA'], ['Very widespread. The core features for Java are free. It can also download a JDK for you.', 'واسعة الانتشار، وميزات جافا الأساسية فيها مجانية، وتستطيع تنزيل JDK لك أيضًا.']],
        [['Eclipse', 'Eclipse'], ['Free and open source, long established in companies.', 'مجانية ومفتوحة المصدر ومستخدمة في الشركات منذ زمن.']],
        [['Visual Studio Code', 'Visual Studio Code'], ['Free. Install the “Extension Pack for Java”. Convenient if you also write Python.', 'مجاني. ثبّت “Extension Pack for Java”، وهو مريح إذا كنت تكتب بايثون أيضًا.']],
        [['BlueJ', 'BlueJ'], ['Free, made for teaching. Shows classes and objects as pictures.', 'مجانية ومصنوعة للتعليم، وتعرض الأصناف والكائنات كصور.']],
      ),
      ex(mcq(['A class is called `Calculator` and is `public`. What must the file be called?', 'صنف اسمه `Calculator` وهو `public`. ماذا يجب أن يسمى الملف؟'], [
        no('calculator.java', ['Capital and small letters count, in Java and in file names on many systems.', 'حالة الأحرف مهمة في جافا وفي أسماء الملفات في أنظمة كثيرة.']),
        yes('Calculator.java', ['Exactly like the class, with the ending `.java`.', 'مثل الصنف تمامًا مع الامتداد `.java`.']),
        no('Calculator.class', ['This is the file that `javac` creates.', 'هذا الملف يصنعه `javac`.']),
      ])),
    ],
    check: [
      mcq(['`java --version` works, but `javac` is “not recognized”. What does that suggest?', 'يعمل `java --version` لكن `javac` «غير معروف». على ماذا يدل ذلك؟'], [
        yes(['Only a runtime is installed, not a full JDK', 'المثبَّت بيئة تشغيل فقط وليس JDK كاملًا'], ['A program may have brought along its own Java for running. Install a JDK.', 'ربما جلب برنامج ما جافا خاصة به للتشغيل. ثبّت JDK.']),
        no(['Your program has a mistake', 'في برنامجك خطأ'], ['`javac` was not even found, so it has not looked at any program.', 'لم يُعثر على `javac` أصلًا فلم يفحص أي برنامج.']),
        no(['`javac` costs money', '`javac` مدفوع'], ['It is part of every free JDK.', 'هو جزء من كل JDK مجاني.']),
      ]),
      mcq(['You changed `Main.java` and typed `java Main`, but the old text still appears. Why?', 'غيّرت `Main.java` وكتبت `java Main` لكن النص القديم ما زال يظهر. لماذا؟'], [
        yes(['The old `Main.class` is still there; you have to compile again', 'ما زال ملف `Main.class` القديم موجودًا ويجب الترجمة من جديد'], ['`java Main` runs the class file and does not look at the text.', '`java Main` تشغّل ملف class ولا تنظر إلى النص.']),
        no(['Java needs a restart of the computer', 'تحتاج جافا إلى إعادة تشغيل الحاسوب'], ['`javac Main.java` is enough.', 'تكفي `javac Main.java`.']),
        no(['The JVM remembers old outputs', 'تتذكر JVM الإخراج القديم'], ['It starts afresh each time.', 'تبدأ من جديد في كل مرة.']),
      ]),
    ],
    src: ['ja-adoptium', 'ja-start', 'ja-ides'],
  },

  'ja-first': {
    goal: ['You will understand every single word of a first Java program, write your own, and read the most common messages of the compiler.', 'ستفهم كل كلمة في أول برنامج جافا، وتكتب برنامجك الخاص، وتقرأ أشهر رسائل المترجم.'],
    blocks: [
      h('First Java program', 'أول برنامج جافا'),
      java(`
public class Main {
    public static void main(String[] args) {
        System.out.println("Hello, world!");
    }
}
`, 'Hello, world!'),
      p('Only the third line does the work you can see. The rest is structure, like the envelope and the address around a letter. Two signs hold it together:', 'السطر الثالث فقط هو الذي ينجز العمل المرئي. والباقي بنية، مثل الظرف والعنوان حول الرسالة. ورمزان يجمعان كل ذلك:'),
      ul(
        ['**Curly brackets `{ }`** enclose what belongs together. Every opening one needs a closing one.', '**الأقواس المعقوفة `{ }`** تحيط بما ينتمي إلى بعضه. ولكل قوس مفتوح قوس مغلق.'],
        ['**The semicolon `;`** ends an instruction, like the full stop at the end of a sentence.', '**الفاصلة المنقوطة `;`** تنهي التعليمة، مثل النقطة في نهاية الجملة.'],
      ),
      p('The indentation has no meaning for Java. You could write everything on one line. Do it anyway, for the sake of the people who read it.', 'لا معنى للإزاحة عند جافا، ويمكنك كتابة كل شيء في سطر واحد. لكن حافظ عليها من أجل البشر الذين يقرؤون.'),

      h('Understanding the main method', 'فهم دالة main'),
      p('When you start a program, the JVM looks for a [[method|method]] called `main`. What is inside runs from top to bottom, and then the program is over. The words in front of it say, one after the other:', 'عند تشغيل البرنامج تبحث JVM عن [[method|دالة]] اسمها `main`. يُنفَّذ ما بداخلها من الأعلى إلى الأسفل ثم ينتهي البرنامج. والكلمات التي قبلها تقول بالترتيب:'),
      table(
        [['Word', 'الكلمة'], ['Meaning', 'المعنى'], ['Learn more in', 'التفاصيل في']],
        ['public', ['everyone may call it, including the JVM', 'يحق للجميع استدعاؤها، ومنهم JVM'], ['module 9', 'الوحدة 9']],
        ['class Main', ['the class around it, named `Main`', 'الصنف المحيط بها واسمه `Main`'], ['module 9', 'الوحدة 9']],
        ['static', ['it works without an object having to be created first', 'تعمل دون الحاجة إلى إنشاء كائن أولًا'], ['modules 8 and 9', 'الوحدتان 8 و9']],
        ['void', ['it gives nothing back', 'لا تعيد شيئًا'], ['module 8', 'الوحدة 8']],
        ['String[] args', ['texts that can be passed at the start', 'نصوص يمكن تمريرها عند التشغيل'], ['module 7', 'الوحدة 7']],
      ),
      p('You do not have to be able to explain this today. Copy the two lines until you meet each word in its own lesson.', 'لا يلزمك اليوم أن تستطيع شرح كل هذا. انسخ السطرين حتى تقابل كل كلمة في درسها.'),
      p('Since Java 25 there is a shorter form for small programs. The class, `public static` and `args` may be left out. The tracer on this site understands both.', 'ومنذ Java 25 توجد صيغة أقصر للبرامج الصغيرة، حيث يمكن حذف الصنف و`public static` و`args`. ومتتبّع هذا الموقع يفهم الصيغتين.'),
      java(`
void main() {
    IO.println("Hello, world!");
}
`, 'Hello, world!'),
      p('This course uses the long form. You will find it in every book, in every company and in all older code.', 'تستخدم هذه الدورة الصيغة الطويلة لأنها الموجودة في كل كتاب وكل شركة وكل الشيفرة الأقدم.'),

      h('System.out.println()', 'System.out.println()'),
      p('Read it from left to right: `System` is a class that comes with Java. `out` is its output channel, the console. `println` is short for “print line”: write this and then start a new line. The version without `ln` stays on the same line.', 'اقرأها من اليسار إلى اليمين: `System` صنف يأتي مع جافا، و`out` قناة الإخراج فيه أي الطرفية، و`println` اختصار لـ print line: اكتب هذا ثم ابدأ سطرًا جديدًا. والنسخة التي دون `ln` تبقى في السطر نفسه.'),
      java(`
public class Main {
    public static void main(String[] args) {
        System.out.print("Tea");
        System.out.print(" and ");
        System.out.println("cake");
        System.out.println(2 + 3);
        System.out.println("2 + 3");
        System.out.println("Sum: " + 5);
    }
}
`, 'Tea and cake\n5\n2 + 3\nSum: 5', {
        notes: {
          3: ['No new line afterwards.', 'لا سطر جديد بعدها.'],
          6: ['Without quotation marks Java calculates.', 'من دون علامتي اقتباس تحسب جافا.'],
          7: ['In quotation marks it is text and is printed as it is.', 'بين علامتي اقتباس هو نص ويُطبع كما هو.'],
          8: ['`+` between a text and a number joins the two to one text.', '`+` بين نص وعدد تربطهما في نص واحد.'],
        },
      }),
      ex(predict('java', `
public class Main {
    public static void main(String[] args) {
        System.out.print("A");
        System.out.println("B");
        System.out.print("C");
    }
}
`, 'AB\nC', ['`print` keeps the line open, so B follows directly. `println` closes it, so C stands on a new line.', '`print` تبقي السطر مفتوحًا فتأتي B بعدها مباشرة، و`println` تغلقه فتأتي C في سطر جديد.'])),
      p('**Messages of the compiler.** Java checks the whole text before it starts. If something is wrong, nothing is run at all. These three meet everybody in the first week:', '**رسائل المترجم.** تفحص جافا النص كله قبل أن تبدأ، وإذا كان فيه خطأ فلا يُنفَّذ شيء أبدًا. هذه الرسائل الثلاث تقابل الجميع في الأسبوع الأول:'),
      table(
        [['You typed', 'كتبتَ'], ['Java says', 'تقول جافا'], ['What is wrong', 'ما الخطأ']],
        ['System.out.println("Hi")', "';' expected", ['The semicolon is missing.', 'الفاصلة المنقوطة ناقصة.']],
        ['system.out.println("Hi");', 'package system does not exist', ['`System` is written with a capital S.', 'تُكتب `System` بحرف S كبير.']],
        ["System.out.println('Hi');", 'unclosed character literal', ['Texts need double quotation marks.', 'النصوص تحتاج إلى علامات اقتباس مزدوجة.']],
      ),
      ex(bug('java', ['The compiler reports `\';\' expected`. Which line has to be repaired?', 'يبلغ المترجم عن `\';\' expected`. أي سطر يجب إصلاحه؟'], `
public class Main {
    public static void main(String[] args) {
        System.out.println("Ready")
        System.out.println("Go");
    }
}
`, 3, '        System.out.println("Ready");', 'Ready\nGo', ['Every instruction ends with a semicolon. Line endings mean nothing to Java, so without the sign it reads on into the next line.', 'تنتهي كل تعليمة بفاصلة منقوطة. لا تعني نهايات الأسطر شيئًا لجافا، فتواصل القراءة في السطر التالي إذا غاب الرمز.'])),

      h('Comments', 'التعليقات'),
      p('Java has two kinds of [[comment|comments]]. The compiler skips both.', 'في جافا نوعان من [[comment|التعليقات]]، ويتجاوزهما المترجم.'),
      java(`
/*
 * Calculates the price of a coffee order.
 * All prices in euros, tax included.
 */
public class Main {
    public static void main(String[] args) {
        int coffee = 3;
        System.out.println(coffee * 2);  // two cups
    }
}
`, '6', {
        notes: {
          1: ['Everything between `/*` and `*/`, over as many lines as you like.', 'كل ما بين `/*` و`*/` على أي عدد من الأسطر.'],
          8: ['Everything after `//` to the end of the line. (Inside quotation marks, as in `"https://…"`, it is ordinary text.)', 'كل ما بعد `//` حتى نهاية السطر. (أما داخل علامتي الاقتباس، كما في `"https://…"`، فهو نص عادي.)'],
        },
      }),
      adv('Comments that begin with `/**` are called Javadoc. The JDK tool `javadoc` turns them into web pages. The official documentation of the class library was made in this way.', 'التعليقات التي تبدأ بـ `/**` تسمى Javadoc، وتحوّلها أداة `javadoc` في JDK إلى صفحات ويب. هكذا صُنع التوثيق الرسمي لمكتبة الأصناف.'),
      ex(write('java', ['Print these three lines: Java, is, strict. The first is done.', 'اطبع هذه الأسطر الثلاثة: Java ثم is ثم strict. الأول جاهز.'], `
public class Main {
    public static void main(String[] args) {
        System.out.println("Java");
    }
}
`, `
public class Main {
    public static void main(String[] args) {
        System.out.println("Java");
        System.out.println("is");
        System.out.println("strict");
    }
}
`, 'Java\nis\nstrict', ['Add two more lines inside the curly brackets of `main`. Do not forget the semicolons.', 'أضف سطرين آخرين داخل قوسي `main` المعقوفين، ولا تنسَ الفواصل المنقوطة.'], ['Each `println` ends its line. All instructions have to stand between the brackets of `main`; outside, the compiler would not accept them.', 'كل `println` تنهي سطرها. ويجب أن تكون كل التعليمات بين قوسي `main`، فالمترجم لا يقبلها خارجهما.'])),
    ],
    check: [
      fill('java', ['Complete the program so that it prints `Start` and then `7`.', 'أكمل البرنامج ليطبع `Start` ثم `7`.'], `
public class Main {
    public static void ⟦0⟧(String[] args) {
        System.out.⟦1⟧("Start");
        System.out.println(3 + 4)⟦2⟧
    }
}
`, [
        ['main', ['The JVM looks for exactly this name.', 'تبحث JVM عن هذا الاسم بالضبط.']],
        ['println', ['With `print` the 7 would stand on the same line.', 'مع `print` سيكون العدد 7 في السطر نفسه.']],
        [';', ['No instruction without a semicolon.', 'لا تعليمة دون فاصلة منقوطة.']],
      ], 'Start\n7'),
      mcq(['Line 1 of `main` is correct, line 2 has a missing quotation mark. What do you see?', 'السطر الأول في `main` صحيح، وفي الثاني علامة اقتباس ناقصة. ماذا ترى؟'], [
        no(['The output of line 1, then an error', 'إخراج السطر 1 ثم خطأ'], ['That would be the case only with errors at run time. This one is found by the compiler.', 'يحدث ذلك مع أخطاء وقت التشغيل فقط، أما هذا فيكتشفه المترجم.']),
        yes(['Only the error message', 'رسالة الخطأ فقط'], ['Without a successful translation nothing starts.', 'من دون ترجمة ناجحة لا يبدأ شيء.']),
        no(['The output of both lines', 'إخراج السطرين'], ['Java does not guess what you meant.', 'لا تخمّن جافا ما قصدته.']),
      ]),
    ],
    src: ['ja-start', 'ja-basics', 'ja-jep512'],
  },
} satisfies LessonFile;
