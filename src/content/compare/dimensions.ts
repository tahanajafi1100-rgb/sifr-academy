/**
 * The 26 rows of the comparison. Same ids and order as index.ts.
 * `ex` programs with `out` are run in both languages by scripts/; so are those without, and their output is read by a person.
 */
import type { Dimension } from './types.ts';

export const DIMENSIONS: Dimension[] = [
  {
    id: 'history',
    java: ['Made by James Gosling and his team at Sun Microsystems, first shown in 1995. The aim: one program that runs on every kind of device. Today it is developed openly in the OpenJDK project, led by Oracle.', 'صنعها James Gosling وفريقه في Sun Microsystems وظهرت أول مرة عام 1995. والهدف: برنامج واحد يعمل على كل أنواع الأجهزة. وتُطوَّر اليوم علنًا في مشروع OpenJDK بقيادة Oracle.'],
    python: ['Begun by Guido van Rossum in the Christmas holidays of 1989 at a research institute in the Netherlands, published in 1991. The aim: a language that is pleasant to read and quick to use. Today a worldwide community carries it.', 'بدأها Guido van Rossum في عطلة نهاية عام 1989 في معهد أبحاث في هولندا ونُشرت عام 1991. والهدف: لغة تريح القارئ وتُستخدم بسرعة. ويحملها اليوم مجتمع عالمي.'],
    more: [
      ['Java was meant to feel familiar to people who knew C++, but to leave out what often went wrong there, such as freeing memory by hand. It was planned for devices of many kinds that receive parts of programs over a network. That explains the emphasis on rules that a machine can check.', 'أُريد لجافا أن تكون مألوفة لمن يعرف C++‎ مع ترك ما كان يفشل فيها كثيرًا، مثل تحرير الذاكرة يدويًا. وخُطط لها لأجهزة متنوعة تستقبل أجزاء البرامج عبر الشبكة. وهذا يفسر التركيز على قواعد تستطيع الآلة فحصها.'],
      ['Python wanted to fill the gap between C and shell scripts. Its principles are built in: type `import this`, and Python prints them, among them “Readability counts”. By the way, the name comes from the comedy group Monty Python, not from the snake.', 'أرادت بايثون سد الفجوة بين لغة C وبرامج الطرفية (shell). ومبادئها مدمجة فيها: اكتب `import this` فتطبعها لك، ومنها “Readability counts” (سهولة القراءة مهمة). وبالمناسبة جاء الاسم من فرقة Monty Python الكوميدية لا من الأفعى.'],
    ],
    claim: [['Java is the old language, Python the modern one.', 'جافا هي اللغة القديمة وبايثون هي الحديثة.'], ['Python is a few years older. Both are developed constantly: Python receives a new version every year, Java every six months.', 'بايثون أقدم ببضع سنوات. وكلتاهما تتطور باستمرار: يصدر إصدار جديد من بايثون كل عام ومن جافا كل ستة أشهر.']],
    src: ['py-license', 'py-faq', 'ja-versions', 'ja-jvms'],
  },
  {
    id: 'syntax',
    java: ['Blocks stand in braces, statements end with a semicolon, conditions stand in brackets. Where a line ends hardly matters.', 'الأجزاء بين أقواس معقوفة، والجمل تنتهي بفاصلة منقوطة، والشروط بين قوسين. وموضع نهاية السطر لا يكاد يهم.'],
    python: ['A colon opens a block, and the indentation shows how far it reaches. One statement per line, no semicolons.', 'تفتح النقطتان الجزء وتبيّن الإزاحة مداه. جملة واحدة في كل سطر ودون فواصل منقوطة.'],
    more: [
      ['Typical slips differ accordingly. In Java a `;` or a `}` is missing, in Python the indentation is not right. Both tell you the line in which they noticed the mistake. The cause can lie further up, for example with a forgotten `}`.', 'لذلك تختلف الزلات المعتادة: في جافا تنقص `;` أو `}`، وفي بايثون تكون الإزاحة غير صحيحة. وتخبرك كلتاهما بالسطر الذي لاحظت فيه الخطأ، وقد يكون السبب أعلى منه، مثلًا عند نسيان `}`.'],
      ['The habits when naming things also differ: `totalPrice` in Java, `total_price` in Python. Both languages would accept either. But whoever follows the custom is understood faster.', 'وتختلف العادات في التسمية أيضًا: `totalPrice` في جافا و`total_price` في بايثون. تقبل اللغتان الشكلين، لكن من يتبع العادة يُفهم أسرع.'],
    ],
    claim: [['Python has no strict rules, you simply write.', 'ليست في بايثون قواعد صارمة، تكتب ببساطة.'], ['Python is strict too, only about other things. A wrong indentation is an error there, while Java does not care about it.', 'بايثون صارمة أيضًا لكن في أمور أخرى. فالإزاحة الخاطئة فيها خطأ بينما لا تهتم بها جافا.']],
    ex: {
      java: `int n = 3;
while (n > 0) {
    System.out.println(n);
    n--;
}
System.out.println("Go!");`,
      python: `n = 3
while n > 0:
    print(n)
    n -= 1
print("Go!")`,
      out: '3\n2\n1\nGo!',
    },
    src: ['ja-basics', 'py-control', 'py-pep8'],
  },
  {
    id: 'readability',
    java: ['Much is written out: types, visibility, class names. There is more to read, but a single line tells you a lot.', 'كثير من الأشياء مكتوب صراحة: الأنواع ومستوى الوصول وأسماء الأصناف. النص أطول لكن السطر الواحد يخبرك بالكثير.'],
    python: ['There is little between you and the idea. Short programs read almost like a description.', 'لا يفصلك عن الفكرة إلا القليل، وتُقرأ البرامج القصيرة كأنها وصف.'],
    more: [
      ['What is easy to read depends on the size. With twenty lines, every extra word gets in the way. In an unfamiliar project with 200,000 lines, however, written types answer the question “what is in here?” without any searching. Python introduced type hints for exactly this reason.', 'ما يسهل قراءته يعتمد على الحجم. في عشرين سطرًا تعيقك كل كلمة زائدة. أما في مشروع غريب عنك فيه 200 ألف سطر فتجيب الأنواع المكتوبة عن سؤال «ماذا يوجد هنا؟» دون بحث. ولهذا السبب بالضبط أضافت بايثون تلميحات الأنواع.'],
      ['Good names, short functions and a clear order matter more than the language. You can write a puzzle in both.', 'والأسماء الجيدة والدوال القصيرة والترتيب الواضح أهم من اللغة. فيمكنك كتابة لغز بكلتيهما.'],
    ],
    claim: [['The shorter the code, the easier it is to read.', 'كلما قصرت الشيفرة سهلت قراءتها.'], ['Short code shows the idea sooner, explicit code answers more questions. Which helps you depends on how well you already know the program.', 'الشيفرة القصيرة تُظهر الفكرة أسرع، والصريحة تجيب عن أسئلة أكثر. وأيهما يفيدك يعتمد على مدى معرفتك بالبرنامج.']],
    ex: {
      java: `List<Integer> ages = List.of(31, 45, 28);
int oldest = Collections.max(ages);
System.out.println("Oldest: " + oldest);`,
      python: `ages = [31, 45, 28]
oldest = max(ages)
print("Oldest:", oldest)`,
      out: 'Oldest: 45',
    },
    src: ['py-pep8', 'py-typing', 'ja-learn'],
  },
  {
    id: 'typing',
    java: ['**Static**: the type of every variable is fixed before the program runs. The compiler refuses whatever does not fit.', '**ساكن (static)**: نوع كل متغيّر ثابت قبل تشغيل البرنامج، ويرفض المترجم كل ما لا يناسبه.'],
    python: ['**Dynamic**: values have a type, names do not. Whether an operation fits is checked at the moment it is executed.', '**ديناميكي (dynamic)**: للقيم أنواع وليس للأسماء. ويُفحص توافق العملية لحظة تنفيذها.'],
    more: [
      ['In the example, Java never even starts. Python runs happily until the third line and only stops there. If this line is executed once a year, the mistake may stay undiscovered for a year. Tests help against this.', 'في المثال لا تبدأ جافا أصلًا. أما بايثون فتعمل بسعادة حتى السطر الثالث وتتوقف عنده. وإذا كان هذا السطر يُنفَّذ مرة في السنة فقد يبقى الخطأ مخفيًا سنة. والاختبارات تفيد في ذلك.'],
      ['The two have come closer to each other. In Java, `var` lets the compiler work out the type by itself (it remains fixed). In Python you can write types down, `age: int = 20`, and have them checked with a tool such as mypy. Python itself ignores the hints when running.', 'وقد اقتربت اللغتان. في جافا تجعل `var` المترجم يستنتج النوع بنفسه (ويبقى ثابتًا). وفي بايثون تستطيع كتابة الأنواع `age: int = 20` وفحصها بأداة مثل mypy. وتتجاهل بايثون نفسها التلميحات أثناء التشغيل.'],
    ],
    claim: [['Python has no types.', 'ليست في بايثون أنواع.'], ['Every value in Python has a type, and Python watches over it strictly. It only does so later: when the line runs.', 'لكل قيمة في بايثون نوع وتراقبه بايثون بصرامة، لكنها تفعل ذلك لاحقًا: عند تنفيذ السطر.']],
    ex: {
      java: `int age = 20;
age = "twenty";   // refused before the start
System.out.println(age + 1);`,
      python: `age = 20
age = "twenty"    # allowed
print(age + 1)    # TypeError, but only here`,
      each: { java: { err: 'incompatible types: String cannot be converted to int' }, python: { err: 'TypeError: can only concatenate str (not "int") to str' } },
    },
    src: ['ja-jls-types', 'py-typing', 'py-glossary'],
  },
  {
    id: 'variables',
    java: ['Declared once, with a type: `int age = 20;`. Valid only between the braces in which it was declared. `final` prevents later changes.', 'يُصرَّح به مرة مع نوعه: `int age = 20;`. وهو صالح فقط بين القوسين المعقوفين اللذين صُرّح به داخلهما. وتمنع `final` تغييره لاحقًا.'],
    python: ['Comes into being with the first assignment: `age = 20`. Valid in the whole function. Constants are recognised only by their capital letters.', 'ينشأ مع أول إسناد: `age = 20`. وهو صالح في الدالة كلها. ولا تُعرف الثوابت إلا بحروفها الكبيرة.'],
    more: [
      ['This also decides what happens after a slip. If you write `agee = 21`, Java says at once that it does not know this name. Python creates a second variable without a word, and `age` stays 20.', 'وهذا يحدد أيضًا ما يحدث بعد زلة. إذا كتبت `agee = 21` قالت جافا فورًا إنها لا تعرف هذا الاسم. أما بايثون فتنشئ متغيّرًا ثانيًا بصمت ويبقى `age` بقيمة 20.'],
      ['With objects both behave alike: `b = a` copies only the reference. Afterwards two names lead to the same list.', 'ومع الكائنات تتشابه اللغتان: `b = a` تنسخ المرجع فقط، فيقود الاسمان بعدها إلى القائمة نفسها.'],
    ],
    claim: [['A variable is a box, in both languages.', 'المتغيّر صندوق في اللغتين.'], ['A Java `int` really is a box with a number in it. A Python name is rather a label that is stuck onto an object. With numbers you will not notice the difference, with lists you will.', 'متغيّر `int` في جافا صندوق بداخله عدد فعلًا. أما الاسم في بايثون فأقرب إلى ملصق يوضع على كائن. لن تلاحظ الفرق مع الأعداد لكنك ستلاحظه مع القوائم.']],
    ex: {
      java: `for (int i = 0; i < 3; i++) {
    System.out.println(i);
}
// here, i no longer exists`,
      python: `for i in range(3):
    print(i)
# here, i still exists: it is 2`,
      out: '0\n1\n2',
    },
    src: ['ja-basics', 'ja-jls-types', 'py-faq', 'py-expr'],
  },
  {
    id: 'data-types',
    java: ['Eight primitive types with a fixed size (`int` has 32 bits, `double` 64), everything else is an object. Compact and fast, but an `int` can overflow.', 'ثمانية أنواع أولية بحجم ثابت (`int` من 32 بت و`double` من 64) وكل ما عداها كائن. مدمجة وسريعة لكن `int` قد يطفح.'],
    python: ['Everything is an object, even a 5. Whole numbers grow as large as needed. `float` corresponds to Java’s `double`.', 'كل شيء كائن، حتى العدد 5. وتكبر الأعداد الصحيحة كما يلزم. ويقابل `float` النوع `double` في جافا.'],
    more: [
      ['The counterparts: `int` and `long` ↔ `int`, `double` ↔ `float`, `boolean` ↔ `bool`, `String` ↔ `str`. A single letter has a type of its own in Java, `char`. In Python it is simply a text of length 1.', 'المتقابلات: `int` و`long` ↔ `int`، و`double` ↔ `float`، و`boolean` ↔ `bool`، و`String` ↔ `str`. وللحرف الواحد في جافا نوع خاص هو `char`، أما في بايثون فهو ببساطة نص طوله 1.'],
      ['Both calculate decimal numbers with 64 bits, and both show 0.30000000000000004 for 0.1 + 0.2, because 0.1 cannot be written exactly in the binary system. For money there are `BigDecimal` (Java) and `Decimal` (Python).', 'تحسب كلتاهما الأعداد العشرية بـ 64 بت، وتعرض كلتاهما 0.30000000000000004 للعملية 0.1 + 0.2 لأن 0.1 لا تُكتب بدقة في النظام الثنائي. وللمال يوجد `BigDecimal` (جافا) و`Decimal` (بايثون).'],
    ],
    claim: [['Python calculates less exactly than Java.', 'حسابات بايثون أقل دقة من جافا.'], ['With decimal numbers both use the same 64-bit format and make the same tiny errors. With whole numbers Python has no upper limit, while Java’s `int` and `long` do.', 'في الأعداد العشرية تستخدم كلتاهما صيغة 64 بت نفسها وتقعان في الأخطاء الدقيقة نفسها. وفي الأعداد الصحيحة ليس لبايثون حد أعلى، بينما لـ `int` و`long` في جافا حد.']],
    ex: {
      java: `int big = 2147483647;
System.out.println(big + 1);
System.out.println(0.1 + 0.2);`,
      python: `big = 2147483647
print(big + 1)
print(0.1 + 0.2)`,
      each: { java: { out: '-2147483648\n0.30000000000000004' }, python: { out: '2147483648\n0.30000000000000004' } },
    },
    src: ['ja-numbers', 'ja-jls-types', 'py-types-ref', 'py-float'],
  },
  {
    id: 'memory',
    java: ['The garbage collector of the JVM looks for objects that can no longer be reached and frees them in batches. It does part of this work while the program keeps running.', 'يبحث جامع المهملات في JVM عن الكائنات التي لم يعد يمكن الوصول إليها ويحررها دفعات، وينجز جزءًا من هذا العمل والبرنامج مستمر.'],
    python: ['CPython counts how many references lead to each object. At zero it is freed at once. An additional collector finds objects that only refer to each other.', 'يعدّ CPython المراجع التي تقود إلى كل كائن، وعند الصفر يحرره فورًا. ويبحث جامع إضافي عن الكائنات التي لا يشير إليها إلا بعضها.'],
    more: [
      ['In neither language do you free memory by hand. In both, however, you have to close files and connections yourself, best of all automatically: with `try (…)` in Java and `with` in Python.', 'لا تحرر الذاكرة يدويًا في أي منهما. لكن عليك في كلتيهما إغلاق الملفات والاتصالات، والأفضل أن يحدث ذلك تلقائيًا: بـ `try (…)` في جافا و`with` في بايثون.'],
      ['The demand differs. In a Java array an `int` takes exactly 4 bytes. In Python even the 5 is an object of 28 bytes, plus the reference to it in the list. NumPy stores numbers as densely as Java does.', 'ويختلف الاستهلاك. يشغل `int` في مصفوفة جافا 4 بايت بالضبط. أما في بايثون فحتى العدد 5 كائن من 28 بايت، إضافة إلى المرجع إليه في القائمة. وتخزّن NumPy الأعداد متراصة كما تفعل جافا.'],
    ],
    claim: [['With garbage collection there are no memory problems.', 'مع جمع المهملات لا توجد مشكلات في الذاكرة.'], ['You cannot forget to free something. But what you still hold on to, for example in a list that only ever grows, is never cleaned up.', 'لا يمكنك نسيان تحرير شيء. لكن ما زلت تحتفظ به، مثل قائمة تكبر دائمًا، لا يُنظَّف أبدًا.']],
    src: ['ja-gctuning', 'py-gc', 'py-glossary'],
  },
  {
    id: 'compilation',
    java: ['`javac` checks the whole program and writes bytecode. The JVM executes it and translates frequently used parts into machine code while running (JIT).', 'يفحص `javac` البرنامج كله ويكتب بايت كود، ثم تنفّذه JVM وتترجم أجزاءه كثيرة الاستخدام إلى لغة الآلة أثناء العمل (JIT).'],
    python: ['`python` translates the file into its own bytecode in memory and executes it immediately. For imported modules it keeps the result in `__pycache__`.', 'يترجم `python` الملف إلى بايت كود خاص به في الذاكرة وينفّذه فورًا. ويحفظ الناتج للوحدات المستوردة في `__pycache__`.'],
    more: [
      ['The practical difference lies in the timing of the messages. Java reports unknown names and unsuitable types before the first line runs. Python reports only errors in the notation beforehand; everything else shows when the line is reached.', 'الفرق العملي هو توقيت الرسائل. تبلغ جافا عن الأسماء المجهولة والأنواع غير المناسبة قبل تنفيذ أول سطر. أما بايثون فلا تبلغ مسبقًا إلا عن أخطاء الكتابة، ويظهر كل ما عدا ذلك عند الوصول إلى السطر.'],
      ['With small programs you no longer notice the two steps in Java: `java Main.java` compiles and starts at once. And CPython has contained an experimental JIT compiler of its own for some time.', 'وفي البرامج الصغيرة لم تعد تلاحظ الخطوتين في جافا: يترجم `java Main.java` ويبدأ مباشرة. وفي CPython منذ فترة مترجم JIT تجريبي خاص به.'],
    ],
    claim: [['Java is compiled, Python is interpreted.', 'جافا مترجَمة وبايثون مفسَّرة.'], ['Both are first translated into bytecode, which another program then executes. The difference is how much is checked beforehand, and how much becomes machine code while running.', 'تُترجم كلتاهما أولًا إلى بايت كود ينفّذه برنامج آخر. والفرق هو مقدار ما يُفحص مسبقًا وما يصبح لغة آلة أثناء التشغيل.']],
    src: ['ja-start', 'ja-hotspot', 'py-interp', 'py-new314', 'py-dis'],
  },
  {
    id: 'runtime',
    java: ['The **JVM** is an exactly described machine of which there are several implementations. It knows only bytecode, not Java. That is why Kotlin and Scala run on it as well.', '**JVM** آلة موصوفة بدقة ولها عدة تطبيقات. لا تعرف إلا البايت كود ولا تعرف جافا، ولهذا تعمل عليها Kotlin وScala أيضًا.'],
    python: ['**CPython**, written in C, is the standard implementation; PyPy is another one. Libraries written in C can be connected directly.', '**CPython** المكتوب بلغة C هو التطبيق المعتاد، وPyPy تطبيق آخر. ويمكن وصل مكتبات مكتوبة بلغة C مباشرة.'],
    more: [
      ['In standard CPython, only one thread at a time executes Python code (the “GIL”). Since version 3.14 there is also an officially supported build without this limit. Threads in the JVM can run at the same time on several cores.', 'في CPython المعتاد ينفّذ خيط واحد فقط شيفرة بايثون في كل لحظة (GIL). ومنذ الإصدار 3.14 توجد أيضًا نسخة مدعومة رسميًا دون هذا القيد. أما خيوط JVM فيمكنها العمل معًا على عدة أنوية.'],
      ['Whoever wants to pass on a program can pack the runtime along with it: `jpackage` in Java, tools such as PyInstaller in Python. Then the recipient does not have to install Java or Python first.', 'ومن أراد توزيع برنامجه يستطيع تضمين بيئة التشغيل معه: `jpackage` في جافا وأدوات مثل PyInstaller في بايثون. وعندها لا يحتاج المستلم إلى تثبيت جافا أو بايثون أولًا.'],
    ],
    claim: [['Java runs everywhere, Python does not.', 'جافا تعمل في كل مكان وبايثون لا.'], ['Both run wherever their runtime is available, which means on Windows, macOS, Linux and many other systems. The same program usually works on all of them without changes.', 'تعمل كلتاهما حيثما توفرت بيئة تشغيلها، أي على Windows وmacOS وLinux وأنظمة كثيرة غيرها. ويعمل البرنامج نفسه عليها كلها دون تغيير غالبًا.']],
    src: ['ja-jvms', 'ja-hotspot', 'py-new314', 'py-gil', 'l-kotlin'],
  },
  {
    id: 'oop',
    java: ['The language is built around classes: every method belongs to one. In addition there are lambdas and streams for a functional style.', 'بُنيت اللغة حول الأصناف: كل دالة تتبع صنفًا. وإلى جانب ذلك توجد Lambda والتدفقات للأسلوب الدالّي.'],
    python: ['Classes are one option among several. Small programs get by with plain functions, although internally everything is an object.', 'الأصناف خيار من عدة خيارات. تكفي البرامج الصغيرة دوال عادية، مع أن كل شيء في الداخل كائن.'],
    more: [
      ['The four big ideas (encapsulation, inheritance, polymorphism, abstraction) exist in both. If you have understood them in one language, you already know them in the other. Only the words change.', 'الأفكار الأربع الكبرى (التغليف والوراثة وتعدد الأشكال والتجريد) موجودة في اللغتين. فإذا فهمتها في واحدة عرفتها في الأخرى، ولا تتغير إلا الكلمات.'],
      ['For ten lines a class is ballast; for a program with many cooperating parts it creates order. Java has taken this to heart: since version 25 a small program may be written without a class.', 'الصنف عبء زائد في عشرة أسطر، لكنه ينظّم برنامجًا تتعاون فيه أجزاء كثيرة. وقد أخذت جافا بذلك: منذ الإصدار 25 يمكن كتابة برنامج صغير دون صنف.'],
    ],
    claim: [['Python is not really object-oriented.', 'بايثون ليست كائنية التوجه حقًا.'], ['In Python even numbers, functions and classes are objects. The language merely leaves it to you whether you write classes of your own.', 'في بايثون حتى الأعداد والدوال والأصناف كائنات. لكنها تترك لك قرار كتابة أصناف خاصة بك.']],
    ex: {
      java: `// a compact source file, since Java 25
void main() {
    IO.println("Hello");
}`,
      python: `print("Hello")`,
      out: 'Hello',
    },
    src: ['ja-objects', 'ja-jep512', 'py-classes-doc'],
  },
  {
    id: 'functions',
    java: ['Every function is a method of a class. The types belong to the head. Several versions with the same name are allowed (overloading).', 'كل دالة تتبع صنفًا، والأنواع جزء من رأسها. ويُسمح بعدة نسخ بالاسم نفسه (تحميل زائد).'],
    python: ['Functions may stand alone, have default values and be called with named arguments. They can be passed on like any other value.', 'يمكن للدوال أن تقف وحدها ويكون لها قيم افتراضية وتُستدعى بوسائط مسماة، ويمكن تمريرها كأي قيمة أخرى.'],
    more: [
      ['Several results at once: Python simply writes `return low, high`. Java returns one object, for example a small `record` with two fields. This is more work, but the parts have names.', 'عدة نواتج معًا: تكتب بايثون ببساطة `return low, high`. أما جافا فتعيد كائنًا واحدًا، مثل `record` صغير بحقلين. الجهد أكبر لكن للأجزاء أسماء.'],
      ['Handing over functions works in both. In Java there is an interface behind every lambda, which states what goes in and what comes out.', 'وتمرير الدوال ممكن في اللغتين. وفي جافا تقف خلف كل Lambda واجهة تحدد ما يدخل وما يخرج.'],
    ],
    claim: [['Function and method are two words for the same thing.', 'الدالة (function) والدالة العضو (method) كلمتان للشيء نفسه.'], ['A method is a function that belongs to a class or an object. Java knows only methods, Python knows both.', 'الدالة العضو (method) دالة تتبع صنفًا أو كائنًا. لا تعرف جافا إلا هذا النوع، وتعرف بايثون النوعين.']],
    ex: {
      java: `Function<Integer, Integer> twice = n -> n * 2;
System.out.println(twice.apply(21));`,
      python: `def twice(n):
    return n * 2

action = twice
print(action(21))`,
      out: '42',
    },
    src: ['ja-objects', 'ja-lambda', 'py-control'],
  },
  {
    id: 'classes',
    java: ['Fields are declared with a type, the constructor is called like the class, and `this` can usually be left out.', 'يُصرَّح بالحقول مع أنواعها، واسم المُنشئ هو اسم الصنف، ويمكن حذف `this` غالبًا.'],
    python: ['Attributes come into being in `__init__`, and `self` has to be written every time.', 'تنشأ الخصائص في `__init__`، ويجب كتابة `self` في كل مرة.'],
    more: [
      ['Both have a short form for pure data: `record` in Java, `@dataclass` in Python. The constructor, the comparison and the text form are then written for you.', 'لكلتيهما صيغة مختصرة للبيانات الصرفة: `record` في جافا و`@dataclass` في بايثون. فيُكتب لك المُنشئ والمقارنة والصيغة النصية.'],
      ['`private` is enforced in Java. In Python the underscore is a polite request, and people keep to it surprisingly well.', 'تُفرض `private` في جافا. أما الشرطة السفلية في بايثون فرجاء مهذب، ويلتزم الناس به على نحو مدهش.'],
    ],
    claim: [['The `self` in Python is superfluous.', 'كلمة `self` في بايثون زائدة.'], ['`self` is the object the method works with. Java hands it over too, only invisibly and under the name `this`.', '`self` هو الكائن الذي تعمل عليه الدالة. وتمرره جافا أيضًا لكن بصورة خفية وباسم `this`.']],
    ex: {
      java: `record Point(int x, int y) { }

public class Main {
    public static void main(String[] args) {
        Point p = new Point(3, 4);
        System.out.println(p.x() + p.y());
    }
}`,
      python: `from dataclasses import dataclass

@dataclass
class Point:
    x: int
    y: int

p = Point(3, 4)
print(p.x + p.y)`,
      out: '7',
    },
    src: ['ja-objects', 'ja-records', 'py-classes-doc'],
  },
  {
    id: 'inheritance',
    java: ['Exactly one parent class (`extends`), but any number of interfaces (`implements`).', 'صنف أب واحد بالضبط (`extends`) لكن أي عدد من الواجهات (`implements`).'],
    python: ['Any number of parents: `class Duck(Bird, Swimmer)`. A fixed search order settles conflicts.', 'أي عدد من الآباء: `class Duck(Bird, Swimmer)`. ويحسم ترتيب بحث ثابت التعارضات.'],
    more: [
      ['Why does Java forbid several parents? If two of them had a field or method with the same name, it would be unclear which one counts. Interfaces contain no data, so this problem hardly arises there. They may, however, offer finished methods (`default`).', 'لماذا تمنع جافا تعدد الآباء؟ إذا كان لاثنين منهم حقل أو دالة بالاسم نفسه فلن يتضح أيهما المقصود. لا تحتوي الواجهات على بيانات فتكاد هذه المشكلة لا تظهر فيها، ويمكنها مع ذلك تقديم دوال جاهزة (`default`).'],
      ['Experienced people in both languages advise restraint. If something is not truly “a kind of”, let one object contain the other instead of inheriting from it.', 'وينصح أصحاب الخبرة في اللغتين بالاعتدال. إذا لم يكن الشيء «نوعًا من» الآخر حقًا فاجعل كائنًا يحتوي الآخر بدل الوراثة منه.'],
    ],
    claim: [['Inheriting from several parents is always bad.', 'الوراثة من عدة آباء سيئة دائمًا.'], ['It can become confusing. Small additions that are independent of each other (“mixins”) are a normal and useful pattern in Python.', 'قد تصبح مربكة. لكن الإضافات الصغيرة المستقلة (mixins) نمط عادي ومفيد في بايثون.']],
    ex: {
      java: `interface Swimmer {
    default String swim() { return "swims"; }
}
class Bird {
    String fly() { return "flies"; }
}
class Duck extends Bird implements Swimmer { }

public class Main {
    public static void main(String[] args) {
        Duck d = new Duck();
        System.out.println(d.fly() + ", " + d.swim());
    }
}`,
      python: `class Swimmer:
    def swim(self):
        return "swims"

class Bird:
    def fly(self):
        return "flies"

class Duck(Bird, Swimmer):
    pass

d = Duck()
print(d.fly() + ", " + d.swim())`,
      out: 'flies, swims',
    },
    src: ['ja-inherit', 'ja-interfaces', 'py-classes-doc'],
  },
  {
    id: 'exceptions',
    java: ['Two kinds. **Checked** ones must be caught or announced with `throws`; with the others you are free.', 'نوعان. الاستثناءات **المفحوصة** يجب التقاطها أو إعلانها بـ `throws`، وأنت حر مع البقية.'],
    python: ['One kind. You decide for yourself what you catch. There is also an `else` branch for “everything went well”.', 'نوع واحد، وأنت تقرر ما تلتقطه. ويوجد أيضًا فرع `else` لحالة «سار كل شيء جيدًا».'],
    more: [
      ['In favour of the checked ones: nobody can overlook that a file may be missing. Against them: a lot of additional code, and some people silence the compiler with an empty `catch`, which is worse than nothing. Kotlin, which also runs on the JVM, does without them.', 'مما يؤيد المفحوصة: لا يستطيع أحد تجاهل احتمال غياب الملف. ومما يعارضها: شيفرة إضافية كثيرة، وبعض الناس يسكتون المترجم بـ `catch` فارغة وهي أسوأ من لا شيء. وتستغني عنها Kotlin التي تعمل أيضًا على JVM.'],
      ['When reading a report, mind the direction: in Java the error itself is at the top, in Python at the bottom.', 'وعند قراءة التقرير انتبه إلى الاتجاه: الخطأ نفسه في الأعلى في جافا وفي الأسفل في بايثون.'],
    ],
    claim: [['Checked exceptions make programs safe.', 'الاستثناءات المفحوصة تجعل البرامج آمنة.'], ['They make sure that somebody has thought about the case. Whether the reaction makes sense, no compiler can judge.', 'تضمن أن أحدًا فكّر في الحالة. أما هل رد الفعل منطقي فلا يستطيع أي مترجم الحكم عليه.']],
    ex: {
      java: `int[] a = {1, 2};
try {
    System.out.println(a[5]);
} catch (ArrayIndexOutOfBoundsException e) {
    System.out.println("no such position");
}`,
      python: `a = [1, 2]
try:
    print(a[5])
except IndexError:
    print("no such position")`,
      out: 'no such position',
    },
    src: ['ja-exc', 'py-errors-doc', 'py-glossary'],
  },
  {
    id: 'structures',
    java: ['Arrays (`int[]`) belong to the language. Everything else comes from `java.util`: `ArrayList`, `HashMap`, `HashSet`, `ArrayDeque` and many more.', 'المصفوفات (`int[]`) جزء من اللغة، وكل ما عداها من `java.util`: ‏`ArrayList` و`HashMap` و`HashSet` و`ArrayDeque` وغيرها كثير.'],
    python: ['Lists, tuples, dictionaries and sets have a notation of their own: `[]`, `()`, `{}`. There is more in `collections`.', 'للقوائم والصفوف والقواميس والمجموعات كتابة خاصة: `[]` و`()` و`{}`. والمزيد في `collections`.'],
    more: [
      ['The counterparts: `ArrayList` ↔ `list`, `HashMap` ↔ `dict`, `HashSet` ↔ `set`, `ArrayDeque` ↔ `deque`, and instead of a tuple usually a `record`.', 'المتقابلات: `ArrayList` ↔ `list`، و`HashMap` ↔ `dict`، و`HashSet` ↔ `set`، و`ArrayDeque` ↔ `deque`، وبدل الصف (tuple) يُستخدم `record` عادة.'],
      ['Java offers a choice: `TreeMap` keeps its keys sorted, `LinkedHashMap` keeps them in the order of insertion, `HashMap` promises nothing. In Python there is one `dict`; it keeps the order of insertion, and for the rest there is `sorted`.', 'تتيح جافا الاختيار: `TreeMap` تبقي المفاتيح مرتبة، و`LinkedHashMap` تحفظ ترتيب الإدخال، و`HashMap` لا تعد بشيء. وفي بايثون `dict` واحد يحفظ ترتيب الإدخال، وللباقي توجد `sorted`.'],
    ],
    claim: [['A Python list is the same as a Java array.', 'قائمة بايثون هي نفسها مصفوفة جافا.'], ['A Python list grows and may contain mixed things; it is closest to an `ArrayList`. A Java array has a fixed length and a single type, similar to an array from NumPy.', 'تكبر قائمة بايثون وقد تحتوي أشياء مختلطة، فأقرب شيء إليها `ArrayList`. أما مصفوفة جافا فلها طول ثابت ونوع واحد، مثل مصفوفات NumPy.']],
    ex: {
      java: `Map<String, Integer> stock = new HashMap<>();
stock.put("pen", 3);
stock.put("cup", 5);
System.out.println(stock.get("cup"));`,
      python: `stock = {"pen": 3, "cup": 5}
print(stock["cup"])`,
      out: '5',
    },
    src: ['ja-coll', 'ja-hashmap', 'py-ds'],
  },
  {
    id: 'libraries',
    java: ['The JDK covers collections, time, networking, threads and access to databases. Other libraries come from Maven Central and are listed in the project file.', 'يغطي JDK المجموعات والوقت والشبكات والخيوط والوصول إلى قواعد البيانات. وتأتي بقية المكتبات من Maven Central وتُذكر في ملف المشروع.'],
    python: ['“Batteries included”: JSON, CSV, SQLite, statistics and testing are on board. Other packages come from PyPI with `pip`.', '«البطاريات مرفقة»: JSON وCSV وSQLite والإحصاء والاختبار موجودة أصلًا. وتأتي بقية الحزم من PyPI عبر `pip`.'],
    more: [
      ['The supply is enormous on both sides. PyPI alone listed about 980,000 projects in December 2026. Many of them are abandoned or trivial, so the number says little about quality.', 'العرض هائل في الجهتين. وحده PyPI كان يسرد نحو 980 ألف مشروع في ديسمبر 2026. وكثير منها مهجور أو تافه، فلا يقول العدد الكثير عن الجودة.'],
      ['Anyone may publish a package. So before installing one, look at the spelling of the name, the date of the last version and who maintains it.', 'ويستطيع أي شخص نشر حزمة. لذلك انظر قبل التثبيت إلى كتابة الاسم وتاريخ آخر إصدار ومن يتولى صيانتها.'],
    ],
    claim: [['Python has more libraries, so it is better.', 'لدى بايثون مكتبات أكثر فهي أفضل.'], ['What matters is whether **your** field is well covered. For data and AI Python is far ahead; for large server systems the choice in Java is excellent.', 'المهم أن يكون مجالك **أنت** مغطى جيدًا. في البيانات والذكاء الاصطناعي بايثون متقدمة بفارق كبير، وفي أنظمة الخوادم الكبيرة خيارات جافا ممتازة.']],
    ex: {
      java: `double average = IntStream.of(4, 8, 6).average().getAsDouble();
System.out.println(average);`,
      python: `from statistics import fmean

print(fmean([4, 8, 6]))`,
      out: '6.0',
    },
    src: ['py-stdlib', 'l-pypi', 'l-maven', 'ja-learn'],
  },
  {
    id: 'performance',
    java: ['Frequently used code becomes machine code while the program is running. Long calculations in loops are very fast that way.', 'تصبح الشيفرة كثيرة الاستخدام لغة آلة أثناء عمل البرنامج، فتكون الحسابات الطويلة في الحلقات سريعة جدًا.'],
    python: ['CPython carries out its bytecode step by step. Loops with many small calculations are therefore much slower. Libraries such as NumPy do this work in C.', 'ينفّذ CPython البايت كود خطوة خطوة، لذلك تكون الحلقات ذات الحسابات الصغيرة الكثيرة أبطأ بكثير. وتقوم مكتبات مثل NumPy بهذا العمل بلغة C.'],
    more: [
      ['We measured it. With one million instead of one hundred, this example took about **0.17 seconds** with Java 25 and **3 seconds** with Python 3.14 (median of seven runs, taken in turns on an ordinary laptop, start-up included). That is a factor of about 18 here. Another program or another computer gives another number.', 'قسنا ذلك بأنفسنا. استغرق هذا المثال مع مليون بدل مئة نحو **0.17 ثانية** مع جافا 25 و**3 ثوانٍ** مع بايثون 3.14 (وسيط سبع مرات بالتناوب على حاسوب محمول عادي، شاملًا وقت البدء). أي نحو 18 ضعفًا هنا، ومع برنامج آخر أو حاسوب آخر تحصل على رقم آخر.'],
      ['You can gain a lot without changing the language. Adding up ten million numbers took 0.23 seconds with a loop of our own in Python, and 0.07 seconds with the built-in `sum(range(…))`. And a loop inside a function needed only about half the time of the same loop written directly in the file, because Python finds the names inside a function faster.', 'ويمكنك كسب الكثير دون تغيير اللغة. استغرق جمع عشرة ملايين عدد 0.23 ثانية بحلقة كتبناها ببايثون و0.07 ثانية بالدالة المدمجة `sum(range(…))`. واحتاجت حلقة داخل دالة إلى نحو نصف وقت الحلقة نفسها المكتوبة في الملف مباشرة، لأن بايثون تجد الأسماء داخل الدالة أسرع.'],
      ['And many programs spend most of their time waiting: for the network, a database or a person. There the language hardly counts. Measure first, then decide.', 'وكثير من البرامج يقضي معظم وقته في الانتظار: الشبكة أو قاعدة البيانات أو شخصًا. وهناك تكاد اللغة لا تهم. قِس أولًا ثم قرر.'],
    ],
    claim: [['Java is faster than Python.', 'جافا أسرع من بايثون.'], ['Java code that calculates a lot itself usually runs much faster than the same code in CPython. If the program mainly waits, or if a C library does the calculating, the difference can disappear.', 'شيفرة جافا التي تحسب كثيرًا بنفسها تعمل عادة أسرع بكثير من مثيلتها في CPython. وإذا كان البرنامج ينتظر غالبًا أو تتولى مكتبة C الحساب فقد يختفي الفرق.']],
    ex: {
      java: `public class Main {
    static int primesBelow(int limit) {
        int found = 0;
        for (int n = 2; n < limit; n++) {
            boolean prime = true;
            for (int d = 2; d * d <= n; d++) {
                if (n % d == 0) {
                    prime = false;
                    break;
                }
            }
            if (prime) {
                found++;
            }
        }
        return found;
    }

    public static void main(String[] args) {
        System.out.println(primesBelow(100));
    }
}`,
      python: `def primes_below(limit):
    found = 0
    for n in range(2, limit):
        prime = True
        d = 2
        while d * d <= n:
            if n % d == 0:
                prime = False
                break
            d += 1
        if prime:
            found += 1
    return found

print(primes_below(100))`,
      out: '25',
    },
    src: ['ja-hotspot', 'py-new314', 'l-numpy'],
  },
  {
    id: 'dev-speed',
    java: ['More preparation at the start: project, types, classes. In large projects the tools pay it back: renaming, searching and checking are reliable.', 'تحضير أكثر في البداية: مشروع وأنواع وأصناف. وتعوّضه الأدوات في المشاريع الكبيرة: إعادة التسمية والبحث والفحص موثوقة.'],
    python: ['First results within minutes, and trying things out line by line in the console or a notebook. In large projects, tests and type hints become important.', 'أول النتائج خلال دقائق، والتجربة سطرًا سطرًا في الطرفية أو في دفتر تفاعلي. وفي المشاريع الكبيرة تصبح الاختبارات وتلميحات الأنواع مهمة.'],
    more: [
      ['Java can also be tried out line by line: the tool is called `jshell` and comes with the JDK. And in Python, development environments have become very good at finding mistakes while you type.', 'يمكن تجربة جافا سطرًا سطرًا أيضًا: الأداة اسمها `jshell` وتأتي مع JDK. وفي بايثون أصبحت بيئات التطوير بارعة في كشف الأخطاء أثناء الكتابة.'],
      ['Experience outweighs everything else. Whoever knows one of the two languages well is faster in it than in the “faster” one.', 'والخبرة ترجح على كل ما عداها. من يتقن إحدى اللغتين يكون أسرع بها منه باللغة «الأسرع».'],
    ],
    claim: [['Development is always faster in Python.', 'التطوير ببايثون أسرع دائمًا.'], ['For small programs and experiments this is usually true. In a system that many people maintain for years, reading and safe changes take more time than writing.', 'هذا صحيح غالبًا في البرامج الصغيرة والتجارب. أما في نظام يصونه كثيرون لسنوات فتستغرق القراءة والتغيير الآمن وقتًا أطول من الكتابة.']],
    src: ['py-faq', 'ja-learn', 'ja-ides'],
  },
  {
    id: 'ecosystem',
    java: ['Maven or Gradle build, test and fetch libraries. IntelliJ IDEA, Eclipse and VS Code are common. Kotlin and Scala use the same foundation.', 'يبني Maven أو Gradle المشروع ويختبره ويجلب المكتبات. وتشيع IntelliJ IDEA وEclipse وVS Code. وتستخدم Kotlin وScala الأساس نفسه.'],
    python: ['`pip` and `venv` are included; many teams add tools such as uv or Poetry. PyCharm, VS Code and Jupyter notebooks are common.', 'يأتي `pip` و`venv` معها، وتضيف فرق كثيرة أدوات مثل uv أو Poetry. وتشيع PyCharm وVS Code ودفاتر Jupyter.'],
    more: [
      ['Java projects look alike all over the world: the same folders, one file that describes everything (`pom.xml` or `build.gradle`). In Python, `pyproject.toml` is the common standard, but there are several tools around it, and every team chooses its own.', 'تتشابه مشاريع جافا في العالم كله: المجلدات نفسها وملف واحد يصف كل شيء (`pom.xml` أو `build.gradle`). وفي بايثون `pyproject.toml` هو المعيار المشترك لكن حوله عدة أدوات يختار كل فريق منها.'],
      ['Both languages are open and free. For Java, several providers offer ready-made JDKs, most of them built from the same source code.', 'واللغتان مفتوحتان ومجانيتان. ولجافا توفر عدة جهات نسخ JDK جاهزة، ومعظمها مبني من الشيفرة المصدرية نفسها.'],
    ],
    claim: [['Java belongs to Oracle, so it costs money.', 'جافا ملك لـ Oracle فهي مدفوعة.'], ['The source code is open (OpenJDK), and there are free builds from several providers, for example Eclipse Temurin. Paid support is an offer, not a duty.', 'الشيفرة المصدرية مفتوحة (OpenJDK)، وتوجد نسخ مجانية من عدة جهات مثل Eclipse Temurin. أما الدعم المدفوع فعرض وليس إلزامًا.']],
    src: ['ja-adoptium', 'ja-ides', 'l-maven', 'py-venv', 'l-pypi'],
  },
  {
    id: 'ai',
    java: ['Finished models can be used from Java, for example with ONNX Runtime. Training in Java is possible but rare.', 'يمكن استخدام النماذج الجاهزة من جافا، مثلًا عبر ONNX Runtime. أما التدريب بجافا فممكن لكنه نادر.'],
    python: ['Most research code, courses and libraries are offered in Python: PyTorch, TensorFlow, scikit-learn, pandas.', 'تُقدَّم معظم شيفرات الأبحاث والدورات والمكتبات ببايثون: PyTorch وTensorFlow وscikit-learn وpandas.'],
    more: [
      ['Why Python of all languages, when it is slow at calculating? Because it only gives the instructions. The calculation itself is done by libraries in C++ and by graphics cards. The person experimenting benefits from the short notation, the machine from the fast core.', 'لماذا بايثون بالذات مع أنها بطيئة في الحساب؟ لأنها تعطي التعليمات فقط. أما الحساب نفسه فتقوم به مكتبات بلغة C++‎ وبطاقات الرسوم. فيستفيد من يجرّب من الكتابة القصيرة وتستفيد الآلة من النواة السريعة.'],
      ['A frequent division of labour: the data team trains the model in Python and exports it. A service written in Java loads the finished model or asks a small Python service.', 'وتقسيم شائع للعمل: يدرّب فريق البيانات النموذج ببايثون ويصدّره، ثم تحمّله خدمة مكتوبة بجافا أو تسأل خدمة بايثون صغيرة.'],
    ],
    claim: [['AI is only possible with Python.', 'الذكاء الاصطناعي ممكن ببايثون فقط.'], ['**Training** mostly happens in Python. A finished model can be **used** from almost any language, including Java.', '**التدريب** يحدث غالبًا ببايثون. أما **استخدام** النموذج الجاهز فممكن من أي لغة تقريبًا، ومنها جافا.']],
    ex: {
      java: `// the core of an artificial neuron: weigh and add
double[] input = {2, 3};
double[] weight = {0.5, 1};
double sum = 0;
for (int i = 0; i < input.length; i++) {
    sum += input[i] * weight[i];
}
System.out.println(sum);`,
      python: `# the core of an artificial neuron: weigh and add
inputs = [2, 3]
weights = [0.5, 1]
print(sum(x * w for x, w in zip(inputs, weights)))`,
      out: '4.0',
    },
    src: ['l-torch', 'l-sk', 'l-onnx'],
  },
  {
    id: 'backend',
    java: ['Spring Boot is the usual choice. It brings along almost everything a large service needs.', 'الخيار المعتاد هو Spring Boot، ويجلب معه كل ما تحتاجه خدمة كبيرة تقريبًا.'],
    python: ['Django brings everything for classic websites. FastAPI and Flask are light and quick to start with.', 'يجلب Django كل ما يلزم للمواقع التقليدية. أما FastAPI وFlask فخفيفان وسريعا البداية.'],
    more: [
      ['Look at the example: the idea is the same down to the details. An annotation or a decorator connects an address with a function, and the framework does the rest.', 'انظر إلى المثال: الفكرة نفسها حتى في التفاصيل. تربط علامة أو مزخرف عنوانًا بدالة ويتولى إطار العمل الباقي.'],
      ['When very many requests come in at the same time, Java relies on threads (since version 21 also on very light “virtual” ones). Python relies on several processes and on `async`.', 'وعندما تصل طلبات كثيرة جدًا في الوقت نفسه تعتمد جافا على الخيوط (ومنذ الإصدار 21 أيضًا على خيوط «افتراضية» خفيفة جدًا)، وتعتمد بايثون على عدة عمليات وعلى `async`.'],
    ],
    claim: [['Python is not suitable for large websites.', 'بايثون لا تصلح للمواقع الكبيرة.'], ['Instagram and Pinterest, for example, have been using Django for many years. The load is spread over many processes and computers, as it is with Java services.', 'يستخدم Instagram وPinterest مثلًا Django منذ سنوات طويلة. ويُوزَّع الحمل على عمليات وأجهزة كثيرة كما يحدث مع خدمات جافا.']],
    ex: {
      java: `@GetMapping("/hello")
String hello(@RequestParam String name) {
    return "Hello " + name;
}`,
      python: `@app.get("/hello")
def hello(name: str):
    return "Hello " + name`,
      norun: ['Excerpts for Spring Boot and FastAPI. Without the framework around them they do not run.', 'مقتطفان من Spring Boot وFastAPI، ولا يعملان دون إطار العمل المحيط بهما.'],
    },
    src: ['l-spring', 'l-django', 'l-django-faq', 'l-fastapi'],
  },
  {
    id: 'enterprise',
    java: ['Very common in banks, insurance companies, telecoms and public offices. Long support and strict compatibility are the main reasons.', 'شائعة جدًا في البنوك وشركات التأمين والاتصالات والدوائر الحكومية. والدعم الطويل والتوافق الصارم هما السببان الرئيسان.'],
    python: ['Common there as well, but more often for data, automation, testing and internal tools than for the core system.', 'شائعة هناك أيضًا لكن غالبًا للبيانات والأتمتة والاختبار والأدوات الداخلية أكثر من النظام الأساسي.'],
    more: [
      ['Every two years one Java version is chosen for long-term support (17, 21, 25). Companies can stay on it for many years. Every Python version receives updates for about five years.', 'كل عامين يُختار إصدار من جافا للدعم طويل الأمد (17 و21 و25)، وتستطيع الشركات البقاء عليه سنوات طويلة. ويحصل كل إصدار من بايثون على تحديثات نحو خمس سنوات.'],
      ['In such a system the people change, while the code stays. Everything that makes unfamiliar code understandable is worth money there: types, tests, clear boundaries, good documentation.', 'في نظام كهذا يتغير الناس وتبقى الشيفرة. لذلك كل ما يجعل الشيفرة الغريبة مفهومة له قيمة: الأنواع والاختبارات والحدود الواضحة والتوثيق الجيد.'],
    ],
    claim: [['Java is always better for large projects.', 'جافا أفضل دائمًا للمشاريع الكبيرة.'], ['Java supports large teams well. But good structure, tests and people who master their language count for more. There are large, healthy projects in both.', 'تدعم جافا الفرق الكبيرة جيدًا. لكن البنية الجيدة والاختبارات وأشخاصًا يتقنون لغتهم أهم. وتوجد مشاريع كبيرة وسليمة باللغتين.']],
    src: ['ja-lts', 'l-jakarta', 'l-spring'],
  },
  {
    id: 'automation',
    java: ['Possible, and thanks to `java File.java` even without a project. But handling files and text takes more lines.', 'ممكنة، وبفضل `java File.java` حتى دون مشروع. لكن التعامل مع الملفات والنصوص يحتاج إلى أسطر أكثر.'],
    python: ['The classic choice for small helpers: renaming files, tidying tables, querying websites, often in ten or twenty lines.', 'الخيار الكلاسيكي للأدوات الصغيرة: إعادة تسمية الملفات وترتيب الجداول وسؤال المواقع، غالبًا في عشرة أسطر أو عشرين.'],
    more: [
      ['Python is already installed on many Linux systems, and the tools for files, paths, CSV and JSON are part of the standard library. For Excel or the web there are well-known packages.', 'بايثون مثبتة أصلًا على كثير من أنظمة Linux، وأدوات الملفات والمسارات وCSV وJSON جزء من المكتبة القياسية. ولـ Excel والويب حزم معروفة.'],
      ['Java is worthwhile when the helper is to use parts of an existing Java program.', 'وتستحق جافا الاستخدام عندما تحتاج الأداة إلى أجزاء من برنامج جافا موجود.'],
    ],
    claim: [['Small scripts need no care.', 'البرامج الصغيرة لا تحتاج إلى عناية.'], ['Small scripts tend to live for years. A sensible name, a few comments and a trial run on a copy of the data pay off in every language.', 'تميل البرامج الصغيرة إلى العيش سنوات. والاسم المعقول وبعض التعليقات وتجربة على نسخة من البيانات تفيد في كل لغة.']],
    ex: {
      java: `List<String> files = List.of("a.txt", "b.jpg", "c.txt");
for (String f : files) {
    if (f.endsWith(".txt")) {
        System.out.println(f.replace(".txt", ".md"));
    }
}`,
      python: `files = ["a.txt", "b.jpg", "c.txt"]
for f in files:
    if f.endswith(".txt"):
        print(f.replace(".txt", ".md"))`,
      out: 'a.md\nc.md',
    },
    src: ['py-stdlib', 'py-pathlib', 'ja-start'],
  },
  {
    id: 'scalability',
    java: ['Threads really run at the same time on all cores, and virtual threads manage very many simultaneous tasks with simple code.', 'تعمل الخيوط في الوقت نفسه فعلًا على كل الأنوية، وتدير الخيوط الافتراضية مهام متزامنة كثيرة جدًا بشيفرة بسيطة.'],
    python: ['Usually several processes side by side, plus `async` for tasks that wait. The build without GIL opens up further possibilities.', 'عدة عمليات جنبًا إلى جنب عادة، مع `async` للمهام التي تنتظر. وتفتح النسخة دون GIL إمكانات أخرى.'],
    more: [
      ['“Growing” can mean three things. **More users**: with both languages, a service then runs on several computers, and the bottleneck is usually the database.', 'قد يعني «النمو» ثلاثة أشياء. **مستخدمون أكثر**: تعمل الخدمة عندها باللغتين على عدة أجهزة، ويكون عنق الزجاجة غالبًا قاعدة البيانات.'],
      ['**More code** and **more people**: here fixed types help to change something without breaking something else. In Python, type hints with a checking tool and many tests take over this task.', '**شيفرة أكثر** و**أشخاص أكثر**: هنا تساعد الأنواع الثابتة على تغيير شيء دون إفساد آخر. وفي بايثون تتولى ذلك تلميحات الأنواع مع أداة فحص واختبارات كثيرة.'],
    ],
    claim: [['Python does not scale.', 'بايثون لا تتوسع.'], ['A single standard Python process uses only one core for Python code. Services grow by running many processes, and this works even for very large sites.', 'تستخدم عملية بايثون المعتادة الواحدة نواة واحدة لشيفرة بايثون. وتنمو الخدمات بتشغيل عمليات كثيرة، وينجح ذلك حتى في مواقع كبيرة جدًا.']],
    src: ['ja-thread', 'py-gil', 'py-new314', 'l-spark'],
  },
  {
    id: 'learning',
    java: ['The first program already contains `class`, `public`, `static` and `void`, much of which has to be taken on trust. In return, ideas such as types become clear early.', 'يحتوي أول برنامج على `class` و`public` و`static` و`void`، وعليك تقبّل الكثير منها مؤقتًا. وفي المقابل تتضح أفكار مثل الأنواع مبكرًا.'],
    python: ['The first program is a single line. You soon build something useful, but meet the stricter ideas later.', 'أول برنامج سطر واحد. وسريعًا ما تبني شيئًا مفيدًا لكنك تقابل الأفكار الأكثر صرامة لاحقًا.'],
    more: [
      ['Java has become friendlier for beginners: since version 25, `void main() { IO.println("Hello"); }` is a complete program.', 'أصبحت جافا ألطف مع المبتدئين: منذ الإصدار 25 يُعد `void main() { IO.println("Hello"); }` برنامجًا كاملًا.'],
      ['After a year the differences fade. Loops, functions, objects, testing and searching for errors are the same everywhere. The second language therefore takes far less time than the first.', 'وبعد سنة تتلاشى الفروق. الحلقات والدوال والكائنات والاختبار والبحث عن الأخطاء هي نفسها في كل مكان. لذلك تحتاج اللغة الثانية إلى وقت أقل بكثير من الأولى.'],
    ],
    claim: [['Whoever starts with Python never learns it properly.', 'من يبدأ ببايثون لن يتعلم البرمجة كما يجب.'], ['The basics are the same in both. What decides is that you write programs of your own, get stuck, and find the mistake.', 'الأساسيات نفسها في اللغتين. وما يحسم الأمر أن تكتب برامجك بنفسك وتعلق ثم تجد الخطأ.']],
    src: ['py-faq', 'ja-jep512', 'ja-learn'],
  },
  {
    id: 'jobs',
    java: ['Mostly server systems in companies, banks and public offices, existing Android apps, and tools for very large amounts of data.', 'أنظمة الخوادم في الشركات والبنوك والدوائر الحكومية غالبًا، وتطبيقات أندرويد الموجودة، وأدوات البيانات الكبيرة جدًا.'],
    python: ['Mostly data analysis, AI, automation, testing, science and server systems.', 'تحليل البيانات والذكاء الاصطناعي والأتمتة والاختبار والعلوم وأنظمة الخوادم غالبًا.'],
    more: [
      ['A point of reference: in the Stack Overflow survey of 2026, 58.0 % of the roughly 14,100 people who answered this question had worked extensively with Python in the past year, and 27.6 % with Java. This shows who took part. It does not say how many jobs there are.', 'نقطة مرجعية: في استبيان Stack Overflow لعام 2026 قال 58.0% من نحو 14100 شخص أجابوا عن هذا السؤال إنهم عملوا كثيرًا ببايثون خلال العام الماضي، و27.6% بجافا. يوضح هذا من شارك ولا يخبرك بعدد الوظائف.'],
      ['Better evidence: read twenty job adverts from your area. And note what else is wanted. It is almost always databases, Git, testing and working with others.', 'ودليل أفضل: اقرأ عشرين إعلان وظيفة في منطقتك وسجّل ما يُطلب غير اللغة. ستجد دائمًا تقريبًا قواعد البيانات وGit والاختبار والعمل مع الآخرين.'],
    ],
    claim: [['With language X you are certain to get a job.', 'مع اللغة الفلانية ستحصل حتمًا على وظيفة.'], ['No language guarantees a job. Projects you can show, and basics that carry over to every language, count for more.', 'لا تضمن أي لغة وظيفة. المشاريع التي تستطيع عرضها والأساسيات التي تنتقل معك إلى كل لغة أهم.']],
    src: ['l-survey', 'l-spark', 'l-android'],
  },
];
