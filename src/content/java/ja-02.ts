import { type LessonFile, adv, bug, ex, fill, h, java, like, mcq, no, p, predict, reveal, sort, table, tip, trace, vis, warn, write, yes } from '../dsl.ts';

export default {
  'ja-variables': {
    goal: ['You will declare variables with a type, change them, protect values from change, and choose names other Java programmers understand at once.', 'ستعلن المتغيرات مع أنواعها وتغيّرها وتحمي قيمًا من التغيير، وتختار أسماء يفهمها مبرمجو جافا فورًا.'],
    blocks: [
      h('Variables', 'المتغيرات'),
      p('A [[variable|variable]] is a named place for a value. In Java you must say beforehand **what kind** of value will go in. This is called declaring it: first the type, then the name.', '[[variable|المتغيّر]] مكان له اسم يحمل قيمة. في جافا يجب أن تقول مسبقًا **أي نوع** من القيم سيوضع فيه. يسمى هذا التصريح (declaration): النوع أولًا ثم الاسم.'),
      trace('ja-variables', 'java', `
public class Main {
    public static void main(String[] args) {
        String name = "Taha";
        int age = 20;
        System.out.println(name + " is " + age);
        age = 21;
        System.out.println(name + " is " + age);
    }
}
`, {
        notes: {
          3: ['Type `String` (text), name `name`, value `"Taha"`.', 'النوع `String` (نص) والاسم `name` والقيمة `"Taha"`.'],
          4: ['Type `int` (whole number).', 'النوع `int` (عدد صحيح).'],
          6: ['No type this time. The variable exists already and only gets a new value.', 'بلا نوع هذه المرة، فالمتغيّر موجود ويحصل على قيمة جديدة فقط.'],
        },
      }),
      p('The type is a promise that the compiler enforces. A box for whole numbers never holds a text:', 'النوع وعد يفرضه المترجم. الصندوق المخصص للأعداد الصحيحة لا يحمل نصًا أبدًا:'),
      java(`
public class Main {
    public static void main(String[] args) {
        int age = 20;
        age = "twenty";
    }
}
`, '', { err: 'incompatible types: String cannot be converted to int' }),
      p('Two more rules protect you. A variable has to be declared before it is used, and it must have received a value before it is read:', 'وقاعدتان أخريان تحميانك. يجب التصريح عن المتغيّر قبل استخدامه، ويجب أن يحصل على قيمة قبل قراءته:'),
      java(`
public class Main {
    public static void main(String[] args) {
        int total;
        System.out.println(total);
    }
}
`, '', {
        err: 'variable total might not have been initialized',
        notes: { 3: ['Declared, but still without a value. That is allowed.', 'مُصرَّح عنه لكنه بلا قيمة بعد. هذا مسموح.'], 4: ['Reading it now is not. Java does not guess a zero.', 'أما قراءته الآن فلا. لا تفترض جافا أنه صفر.'] },
      }),
      adv('With `var age = 20;` Java works out the type from the value by itself. The type is still fixed: `age` remains an `int` forever. For learning, writing it out is better.', 'مع `var age = 20;` تستنتج جافا النوع من القيمة بنفسها. ويبقى النوع ثابتًا: `age` يظل `int` دائمًا. وللتعلم فالأفضل كتابته صراحة.'),
      ex(fill('java', ['A ticket costs 12, and there are 3 people. Complete the program so that it prints 36.', 'سعر التذكرة 12 وعدد الأشخاص 3. أكمل البرنامج ليطبع 36.'], `
public class Main {
    public static void main(String[] args) {
        ⟦0⟧ ticket = 12;
        int people = 3;
        int total = ticket * ⟦1⟧;
        System.out.println(total);
    }
}
`, [
        [['int', 'var'], ['Every declaration begins with a type. 12 is a whole number: `int`.', 'كل تصريح يبدأ بنوع. 12 عدد صحيح: `int`.']],
        [['people', '3'], ['The name stands for the value 3.', 'الاسم يدل على القيمة 3.']],
      ], '36')),

      h('Naming conventions', 'قواعد التسمية'),
      p('Allowed are letters, digits, `_` and `$`, but no digit at the beginning, no spaces and no reserved words. `Age` and `age` are two different names. On top of this, all Java programmers follow the same customs:', 'المسموح حروف وأرقام و`_` و`$`، لكن دون رقم في البداية ودون مسافات أو كلمات محجوزة. و`Age` و`age` اسمان مختلفان. وفوق ذلك يتبع كل مبرمجي جافا الأعراف نفسها:'),
      table(
        [['For', 'لأجل'], ['Style', 'الأسلوب'], ['Example', 'مثال']],
        [['Variables and methods', 'المتغيرات والدوال'], ['camelCase: small at first, every further word large', 'camelCase: تبدأ بحرف صغير وكل كلمة تالية بحرف كبير'], 'firstName, totalPrice'],
        [['Classes', 'الأصناف'], ['PascalCase: every word large', 'PascalCase: كل كلمة بحرف كبير'], 'BankAccount'],
        [['Constants', 'الثوابت'], ['capital letters with underscores', 'حروف كبيرة مع شرطات سفلية'], 'MAX_SPEED'],
      ),
      p('In Python the same variable would be called `first_name`. Neither is better. What matters is following the custom of the language.', 'في بايثون يسمى المتغيّر نفسه `first_name`. لا أحد الأسلوبين أفضل، والمهم اتباع عرف اللغة.'),
      ex(sort(
        ['What do you think of these variable names?', 'ما رأيك في أسماء المتغيرات هذه؟'],
        [['Good Java style', 'أسلوب جافا جيد'], ['Works, but unusual', 'يعمل لكنه غير معتاد'], ['The compiler refuses it', 'يرفضه المترجم']],
        [
          ['playerScore', 0, ['camelCase, and the meaning is clear.', 'أسلوب camelCase والمعنى واضح.']],
          ['player_score', 1, ['That is how it is done in Python.', 'هكذا يُكتب في بايثون.']],
          ['2players', 2, ['It must not begin with a digit.', 'لا يجوز أن يبدأ برقم.']],
          ['class', 2, ['A reserved word.', 'كلمة محجوزة.']],
          ['isReady', 0, ['For true or false, names that begin with “is” read well.', 'للقيم المنطقية تُقرأ الأسماء التي تبدأ بـ is قراءة جيدة.']],
          ['PlayerScore', 1, ['It runs, but everyone will take it for a class.', 'يعمل لكن الجميع سيظنه صنفًا.']],
        ],
      )),

      h('Constants', 'الثوابت'),
      p('With the word `final` a variable can be given a value only once. After that the compiler refuses every change. In Python, capital letters are only a request; in Java, `final` is a lock.', 'مع الكلمة `final` لا يمكن إعطاء المتغيّر قيمة إلا مرة واحدة، وبعدها يرفض المترجم كل تغيير. الحروف الكبيرة في بايثون مجرد رجاء، أما `final` في جافا فقفل.'),
      java(`
public class Main {
    public static void main(String[] args) {
        final int DAYS_PER_WEEK = 7;
        System.out.println(4 * DAYS_PER_WEEK);
        DAYS_PER_WEEK = 8;
    }
}
`, '', {
        err: 'cannot assign a value to final variable DAYS_PER_WEEK',
        notes: { 4: ['Correct, but because of line 5 the program does not even start.', 'صحيح، لكن البرنامج لا يبدأ أصلًا بسبب السطر 5.'] },
      }),
    ],
    check: [
      predict('java', `
public class Main {
    public static void main(String[] args) {
        int x = 4;
        int y = x + 1;
        x = 10;
        System.out.println(x + " " + y);
    }
}
`, '10 5', ['`y` was calculated when `x` was 4. Later changes to `x` do not reach it.', 'حُسبت `y` عندما كانت `x` تساوي 4، ولا تصلها تغييرات `x` اللاحقة.']),
      bug('java', ['The compiler says `cannot find symbol`. Repair the line so that the program prints 90.', 'يقول المترجم `cannot find symbol`. أصلح السطر ليطبع البرنامج 90.'], `
public class Main {
    public static void main(String[] args) {
        int hourlyWage = 15;
        int hours = 6;
        System.out.println(hourlywage * hours);
    }
}
`, 5, '        System.out.println(hourlyWage * hours);', '90', ['The w has to be a capital letter. “Symbol” means a name, and `hourlywage` was never declared.', 'يجب أن يكون الحرف W كبيرًا. كلمة symbol تعني اسمًا، و`hourlywage` لم يُصرَّح عنه قط.']),
      mcq(['Why does Java want to know the type beforehand?', 'لماذا تريد جافا معرفة النوع مسبقًا؟'], [
        yes(['So that the compiler can find mistakes before the program runs', 'لكي يجد المترجم الأخطاء قبل تشغيل البرنامج'], ['It also lets the JVM work with exactly the right amount of memory.', 'كما يتيح لـ JVM العمل بمقدار الذاكرة المناسب بالضبط.']),
        no(['Because the JVM cannot tell numbers from texts', 'لأن JVM لا تميّز الأعداد من النصوص'], ['It can. The decision is about safety, not ability.', 'تستطيع ذلك. القرار يتعلق بالأمان لا بالقدرة.']),
        no(['So that programs become longer', 'لكي تصبح البرامج أطول'], ['That is a side effect, not the aim.', 'هذا أثر جانبي وليس الهدف.']),
      ]),
    ],
    src: ['ja-basics', 'ja-jls'],
  },

  'ja-primitives': {
    goal: ['You will know Java’s built-in types for numbers, characters and truth values, and where their limits are.', 'ستعرف أنواع جافا المدمجة للأعداد والحروف والقيم المنطقية وحدود كل منها.'],
    blocks: [
      h('Primitive types', 'الأنواع الأولية'),
      p('Java has exactly eight [[primitive|primitive types]]. A primitive variable holds its value directly, and each type takes up a fixed amount of memory. Most programs get by with the four in bold.', 'في جافا ثمانية [[primitive|أنواع أولية]] بالضبط. المتغيّر الأولي يحمل قيمته مباشرة، ولكل نوع مساحة ثابتة في الذاكرة. وتكفي معظم البرامج الأربعة المكتوبة بخط عريض.'),
      table(
        [['Type', 'النوع'], ['For', 'لأجل'], ['Size', 'الحجم'], ['Range or example', 'المدى أو مثال']],
        ['byte', ['very small whole numbers', 'أعداد صحيحة صغيرة جدًا'], ['1 byte', '1 بايت'], '-128 … 127'],
        ['short', ['small whole numbers', 'أعداد صحيحة صغيرة'], ['2 bytes', '2 بايت'], '-32768 … 32767'],
        [['**`int`**', '**`int`**'], ['whole numbers, the usual choice', 'الأعداد الصحيحة، الخيار المعتاد'], ['4 bytes', '4 بايت'], ['about ±2.1 billion', 'نحو ±2.1 مليار']],
        ['long', ['very large whole numbers', 'أعداد صحيحة كبيرة جدًا'], ['8 bytes', '8 بايت'], '9000000000L'],
        ['float', ['decimals, low precision', 'أعداد عشرية بدقة منخفضة'], ['4 bytes', '4 بايت'], '3.14f'],
        [['**`double`**', '**`double`**'], ['decimals, the usual choice', 'الأعداد العشرية، الخيار المعتاد'], ['8 bytes', '8 بايت'], '3.14'],
        [['**`char`**', '**`char`**'], ['a single character', 'حرف واحد'], ['2 bytes', '2 بايت'], "'A'"],
        [['**`boolean`**', '**`boolean`**'], ['true or false', 'صحيح أو خطأ'], ['not specified', 'غير محدد'], 'true'],
      ),
      h('int', 'int'),
      p('An `int` has 32 bits. This gives a largest value: 2,147,483,647. Whoever adds one more does **not** get an error. The value jumps to the other end, as on an old car’s mileage counter. This is called **overflow**.', 'في `int` ‏32 بتًا، ولذلك له أكبر قيمة: 2,147,483,647. ومن يضيف واحدًا **لا** يحصل على خطأ، بل تقفز القيمة إلى الطرف الآخر كعدّاد المسافات في سيارة قديمة. يسمى هذا **الطفح (overflow)**.'),
      java(`
public class Main {
    public static void main(String[] args) {
        int big = 2_147_483_647;
        System.out.println(big);
        System.out.println(big + 1);

        long bigger = 2_147_483_647L + 1;
        System.out.println(bigger);
        System.out.println(7 / 2);
    }
}
`, '2147483647\n-2147483648\n2147483648\n3', {
        notes: {
          3: ['Underscores make long numbers readable and are ignored.', 'الشرطات السفلية تسهّل قراءة الأعداد الطويلة وتُتجاهل.'],
          5: ['Suddenly negative. In Python this cannot happen, because `int` grows there.', 'أصبح سالبًا فجأة. لا يحدث هذا في بايثون لأن `int` ينمو فيها.'],
          7: ['The `L` makes the number a `long`, which has room for it.', 'الحرف `L` يجعل العدد `long` ففيه متسع له.'],
          9: ['Two whole numbers give a whole number. The `.5` is cut off!', 'عددان صحيحان يعطيان عددًا صحيحًا، وتُحذف `.5`!'],
        },
      }),
      h('double', 'double'),
      p('A `double` is a number with a decimal point and about 15 to 16 reliable digits. It stores in binary, so the same small rounding errors occur as in Python: `0.1 + 0.2` gives `0.30000000000000004`.', '`double` عدد بفاصلة عشرية ونحو 15 إلى 16 خانة موثوقة. يخزَّن بالنظام الثنائي فتظهر أخطاء التقريب الصغيرة نفسها كما في بايثون: `0.1 + 0.2` تعطي `0.30000000000000004`.'),
      h('float', 'float'),
      p('`float` needs only half the memory but has just 6 to 7 reliable digits. The value needs an `f` at the end, otherwise Java takes it for a `double` and complains. Use it only if a library asks for it, for example in games and graphics.', 'يحتاج `float` إلى نصف الذاكرة لكن خاناته الموثوقة 6 إلى 7 فقط. وتحتاج القيمة إلى الحرف `f` في نهايتها وإلا عدّتها جافا `double` واعترضت. استخدمه فقط إذا طلبته مكتبة، كما في الألعاب والرسوميات.'),
      java(`
public class Main {
    public static void main(String[] args) {
        double d = 10.0 / 3;
        float f = 10.0f / 3;
        System.out.println(d);
        System.out.println(f);
    }
}
`, '3.3333333333333335\n3.3333333', { notes: { 5: ['The last digit is a rounding error. That is normal.', 'الخانة الأخيرة خطأ تقريب، وهذا طبيعي.'], 6: ['Fewer digits, less memory.', 'خانات أقل وذاكرة أقل.'] } }),
      h('char', 'char'),
      p('A `char` is exactly one character, written in **single** quotation marks. Internally it is a number from a table that covers the scripts of the world (Unicode). That is why you can calculate with it. (The numbers of most emoji are too large for one `char`. Such an emoji takes up two or more.)', '`char` حرف واحد بالضبط يُكتب بين علامتي اقتباس **مفردتين**. وهو في الداخل عدد من جدول يغطي كتابات العالم (Unicode)، ولذلك يمكن الحساب به. (أرقام معظم الرموز التعبيرية emoji أكبر من أن يسعها `char` واحد، فيشغل الرمز منها اثنين أو أكثر.)'),
      java(`
public class Main {
    public static void main(String[] args) {
        char letter = 'A';
        letter++;
        System.out.println(letter);
        System.out.println((int) letter);
    }
}
`, 'B\n66', { notes: { 4: ['One further in the table: after A comes B.', 'خطوة إلى الأمام في الجدول: بعد A تأتي B.'], 6: ['Shows the number behind the character.', 'يعرض العدد الذي يقف خلف الحرف.'] } }),
      h('boolean', 'boolean'),
      p('Only `true` and `false` exist, both written small. Unlike in many other languages, a number is never treated as a truth value here: `if (1)` is refused by the compiler.', 'لا توجد إلا `true` و`false` وكلتاهما بحروف صغيرة. وبخلاف لغات كثيرة لا يُعامل العدد هنا كقيمة منطقية أبدًا: يرفض المترجم `if (1)`.'),
      ex(sort(
        ['Which type fits best?', 'أي نوع هو الأنسب؟'],
        ['int', 'double', 'char', 'boolean'].map((t) => [t, t] as const),
        [
          [['Number of pupils in a class', 'عدد الطلاب في الصف'], 0, ['There are no half pupils.', 'لا يوجد نصف طالب.']],
          [['Body temperature', 'حرارة الجسم'], 1, ['37.2 needs decimals.', '37.2 تحتاج إلى فاصلة عشرية.']],
          [['Is the door locked?', 'هل الباب مقفل؟'], 3, ['Yes or no.', 'نعم أو لا.']],
          [['A grade from A to F', 'تقدير من A إلى F'], 2, ['One single character.', 'حرف واحد فقط.']],
          [['Distance in kilometres, exact to the metre', 'مسافة بالكيلومتر بدقة المتر'], 1, ['For example 12.345.', 'مثل 12.345.']],
          [['Year of birth', 'سنة الميلاد'], 0, ['A whole number, well within the range.', 'عدد صحيح ضمن المدى بكثير.']],
        ],
      )),
    ],
    check: [
      mcq(['What does `System.out.println(9 / 4);` show?', 'ماذا تعرض `System.out.println(9 / 4);`؟'], [
        no('2.25', ['For that, one of the two has to be a decimal: `9.0 / 4`.', 'لذلك يجب أن يكون أحدهما عشريًا: `9.0 / 4`.']),
        yes('2', ['Whole number divided by whole number gives a whole number. The rest is cut off.', 'عدد صحيح على عدد صحيح يعطي عددًا صحيحًا ويُحذف الباقي.']),
        no('3', ['Java does not round, it cuts off.', 'لا تقرّب جافا بل تقطع.']),
      ]),
      mcq(['Which line does the compiler accept?', 'أي سطر يقبله المترجم؟'], [
        no("char c = \"A\";", ['Double quotation marks make a `String`.', 'علامات الاقتباس المزدوجة تصنع `String`.']),
        yes("char c = 'A';", ['One character in single quotation marks.', 'حرف واحد بين علامتي اقتباس مفردتين.']),
        no("char c = 'AB';", ['Two characters do not fit into a `char`.', 'لا يتسع `char` لحرفين.']),
      ]),
      mcq(['A video has 3 billion views. Which type do you need for the counter?', 'لمقطع فيديو 3 مليارات مشاهدة. أي نوع تحتاج للعدّاد؟'], [
        no('int', ['It ends at about 2.1 billion. YouTube really ran into this limit in 2014.', 'ينتهي عند نحو 2.1 مليار. وقد واجه يوتيوب هذا الحد فعلًا عام 2014.']),
        yes('long', ['It reaches to more than 9 quintillion.', 'يصل إلى أكثر من 9 كوينتيليون (9 وبعدها 18 خانة).']),
        no('float', ['It has room for the size, but not for every single unit: with 7 digits the counter would get stuck.', 'يتسع للمقدار لكن ليس لكل وحدة: مع 7 خانات سيتوقف العدّاد عن الزيادة.']),
      ]),
    ],
    src: ['ja-basics', 'ja-jls-types', 'ja-numbers'],
  },

  'ja-references': {
    goal: ['You will understand the difference between a value and an address, and avoid the most famous mistake when comparing texts.', 'ستفهم الفرق بين القيمة والعنوان، وتتجنب أشهر خطأ عند مقارنة النصوص.'],
    blocks: [
      h('Reference types', 'الأنواع المرجعية'),
      p('Everything that is not one of the eight primitive types is a [[reference|reference type]]: texts, arrays, and all objects. Here the variable does not hold the thing itself. It holds a **reference**, a kind of address that says where in memory the thing lies.', 'كل ما ليس من الأنواع الأولية الثمانية هو [[reference|نوع مرجعي]]: النصوص والمصفوفات وكل الكائنات. هنا لا يحمل المتغيّر الشيء نفسه بل **مرجعًا**، أي نوعًا من العناوين يحدد مكان الشيء في الذاكرة.'),
      like('A primitive variable is a purse with money in it. A reference variable is a piece of paper with the address of a house. If you copy the paper, there are two notes, but still only one house.', 'المتغيّر الأولي محفظة فيها نقود. والمتغيّر المرجعي ورقة عليها عنوان بيت. إذا نسخت الورقة صارت لديك ورقتان لكن البيت واحد.'),
      p('You see the difference when copying. Watch the arrows in this program:', 'يظهر الفرق عند النسخ. راقب الأسهم في هذا البرنامج:'),
      trace('ja-references', 'java', `
public class Main {
    public static void main(String[] args) {
        int a = 5;
        int b = a;
        b = 9;
        System.out.println(a);

        int[] first = {1, 2, 3};
        int[] second = first;
        second[0] = 100;
        System.out.println(first[0]);
    }
}
`, {
        notes: {
          4: ['The **value** 5 is copied. From now on the two have nothing to do with each other.', 'تُنسخ **القيمة** 5، ومن الآن لا علاقة لأحدهما بالآخر.'],
          6: ['Still 5.', 'ما زال 5.'],
          8: ['An array: several numbers in one object.', 'مصفوفة: عدة أعداد في كائن واحد.'],
          9: ['Only the **address** is copied. Both names lead to the same array.', 'يُنسخ **العنوان** فقط، والاسمان يقودان إلى المصفوفة نفسها.'],
          10: ['Changed through one name…', 'تغيير عن طريق أحد الاسمين…'],
          11: ['…and visible through the other.', '…يظهر عن طريق الآخر.'],
        },
      }),
      p('A reference can also lead nowhere. This is written as `null`. Whoever follows such an address gets the best-known error of all Java programs:', 'ويمكن للمرجع ألا يشير إلى أي مكان، ويُكتب ذلك `null`. ومن يتبع عنوانًا كهذا يحصل على أشهر خطأ في برامج جافا:'),
      java(`
public class Main {
    public static void main(String[] args) {
        String city = null;
        System.out.println(city);
        System.out.println(city.length());
    }
}
`, 'null', {
        err: 'java.lang.NullPointerException: Cannot invoke "String.length()" because "city" is null',
        notes: {
          3: ['There is a variable, but no text.', 'يوجد متغيّر ولا يوجد نص.'],
          4: ['Printing is fine and shows the word null.', 'الطباعة ممكنة وتعرض الكلمة null.'],
          5: ['“How long is the text?” Which text? The message even names the variable.', '«ما طول النص؟» أي نص؟ تذكر الرسالة حتى اسم المتغيّر.'],
        },
      }),
      h('String', 'String'),
      p('`String` is the type for text, and it is a reference type. You can tell by the capital S: primitive types are written small, classes large. Two special features make it convenient: you can write texts directly in quotation marks, and a text never changes.', '`String` هو نوع النصوص، وهو نوع مرجعي. تعرف ذلك من الحرف S الكبير: الأنواع الأولية تُكتب بحروف صغيرة والأصناف تبدأ بحرف كبير. وله ميزتان تجعلانه مريحًا: تكتب النصوص مباشرة بين علامتي اقتباس، والنص لا يتغير أبدًا.'),
      java(`
public class Main {
    public static void main(String[] args) {
        String first = "Lina";
        String last = "Haddad";
        String full = first + " " + last;
        System.out.println(full);
        System.out.println(full.length());
        System.out.println(full.toUpperCase());
    }
}
`, 'Lina Haddad\n11\nLINA HADDAD', { notes: { 7: ['Objects have methods. You call them with a dot.', 'للكائنات دوال تستدعيها بنقطة.'] } }),
      p('And now the famous mistake. With references, `==` compares the **addresses**, not the contents. For the contents there is the method `equals`.', 'والآن الخطأ الشهير. مع المراجع تقارن `==` **العناوين** لا المحتوى. وللمحتوى توجد الدالة `equals`.'),
      java(`
public class Main {
    public static void main(String[] args) {
        String a = new String("tea");
        String b = new String("tea");
        System.out.println(a == b);
        System.out.println(a.equals(b));
    }
}
`, 'false\ntrue', {
        notes: {
          3: ['`new` creates a separate object every time.', '`new` تنشئ كائنًا منفصلًا في كل مرة.'],
          5: ['Two different places in memory.', 'مكانان مختلفان في الذاكرة.'],
          6: ['The same letters.', 'الحروف نفسها.'],
        },
      }),
      warn('It is treacherous that `==` sometimes seems to work: Java keeps equal texts from the source code only once, so `"tea" == "tea"` is `true`. As soon as a text is typed in or put together at run time, it goes wrong. Always use `equals` for texts.', 'المخادع أن `==` تبدو صحيحة أحيانًا: تحفظ جافا النصوص المتساوية المكتوبة في الشيفرة مرة واحدة، فيكون `"tea" == "tea"` هو `true`. لكنها تخطئ حالما يُدخَل النص أو يُركَّب أثناء التشغيل. استخدم `equals` دائمًا مع النصوص.'),
      ex(bug('java', ['The password is right, and yet the program says “denied”. Repair the comparison.', 'كلمة المرور صحيحة ومع ذلك يقول البرنامج “denied”. أصلح المقارنة.'], `
public class Main {
    public static void main(String[] args) {
        String saved = "sesame";
        String typed = "SESAME".toLowerCase();
        if (typed == saved) {
            System.out.println("welcome");
        } else {
            System.out.println("denied");
        }
    }
}
`, 5, '        if (typed.equals(saved)) {', 'welcome', ['`toLowerCase` creates a new text object. Its letters are the same, its address is not. `equals` compares letter by letter.', 'تنشئ `toLowerCase` كائن نص جديدًا، حروفه نفسها وعنوانه مختلف. وتقارن `equals` حرفًا حرفًا.'])),
    ],
    check: [
      predict('java', `
public class Main {
    public static void main(String[] args) {
        int[] x = {7, 8};
        int[] y = x;
        y[1] = 0;
        System.out.println(x[1]);
    }
}
`, '0', ['`y = x` copies the address. There is only one array.', '`y = x` تنسخ العنوان، ولا توجد إلا مصفوفة واحدة.']),
      mcq(['Which of these variables holds a reference?', 'أي هذه المتغيرات يحمل مرجعًا؟'], [
        no('int age = 20;', ['`int` is primitive: the 20 is directly inside.', '`int` أولي: العدد 20 موجود بداخله مباشرة.']),
        no('boolean ok = true;', ['Also one of the eight.', 'من الثمانية أيضًا.']),
        yes('String name = "Taha";', ['The variable points to a text object.', 'يشير المتغيّر إلى كائن نص.']),
      ]),
      mcq(['`NullPointerException` in line 12: `total = order.getPrice();`. What was `null`?', 'خطأ `NullPointerException` في السطر 12: `total = order.getPrice();`. ما الذي كان `null`؟'], [
        yes('order', ['The object on which the method was called. Now look for the place where `order` should have received a value.', 'الكائن الذي استُدعيت الدالة عليه. ابحث الآن عن المكان الذي كان يجب أن تأخذ فيه `order` قيمة.']),
        no('total', ['`total` only receives something here.', '`total` تستلم شيئًا هنا فقط.']),
        no('getPrice', ['A method cannot be null.', 'لا يمكن أن تكون الدالة null.']),
      ]),
    ],
    src: ['ja-objects', 'ja-string', 'ja-jls-types'],
  },

  'ja-conversion': {
    goal: ['You will turn one type into another, know what gets lost on the way, and avoid the trap of whole-number division.', 'ستحوّل نوعًا إلى آخر وتعرف ما الذي يضيع في الطريق، وتتجنب فخ قسمة الأعداد الصحيحة.'],
    blocks: [
      h('Type conversion', 'تحويل النوع'),
      p('Pouring a small glass into a large one always works. The other way round, something may spill. Java follows the same logic with its number types.', 'صبّ كأس صغيرة في كبيرة ينجح دائمًا، أما العكس فقد ينسكب شيء. وتتبع جافا المنطق نفسه مع أنواع الأعداد.'),
      p('**From small to large** happens by itself: `int` → `long` → `double`. Every `int` arrives unchanged. Only a very large `long` is rounded on its way to `double`, because a `double` has room for about 15 digits.', '**من الصغير إلى الكبير** يحدث تلقائيًا: `int` ← `long` ← `double`. كل `int` يصل كما هو، ولا يُقرَّب إلا `long` الكبير جدًا في طريقه إلى `double`، لأن `double` يتسع لنحو 15 رقمًا.'),
      java(`
public class Main {
    public static void main(String[] args) {
        int apples = 7;
        double exact = apples;
        System.out.println(exact);

        double price = 9.99;
        int whole = (int) price;
        System.out.println(whole);
    }
}
`, '7.0\n9', {
        notes: {
          4: ['An `int` fits into a `double`. No extra sign is needed.', 'يتسع `double` لقيمة `int`، ولا حاجة إلى رمز إضافي.'],
          8: ['The other way round you have to confirm it with a **cast**: the target type in brackets.', 'وفي الاتجاه الآخر عليك التأكيد بـ **cast**: النوع المطلوب بين قوسين.'],
          9: ['Cut off, not rounded.', 'قُطعت الكسور ولم تُقرَّب.'],
        },
      }),
      p('Without the cast the compiler refuses, and its message says why:', 'ومن دون cast يرفض المترجم، وتقول رسالته السبب:'),
      java(`
public class Main {
    public static void main(String[] args) {
        double price = 9.99;
        int whole = price;
    }
}
`, '', { err: 'incompatible types: possible lossy conversion from double to int' }),
      warn('The most common trap: `int` divided by `int` stays `int`, even if the result goes into a `double`. The decimals are lost before the assignment. Turn one of the two numbers into a `double` first.', 'أشهر فخ: قسمة `int` على `int` تبقى `int` حتى لو وُضع الناتج في `double`. تضيع الكسور قبل الإسناد. حوّل أحد العددين إلى `double` أولًا.'),
      java(`
public class Main {
    public static void main(String[] args) {
        int sum = 25;
        int count = 2;
        double wrong = sum / count;
        double right = (double) sum / count;
        System.out.println(wrong + " / " + right);
    }
}
`, '12.0 / 12.5', {
        notes: {
          5: ['25 / 2 is 12. Only then does it become 12.0.', '25 / 2 تساوي 12، وبعدها فقط تصبح 12.0.'],
          6: ['25.0 / 2 is calculated with decimals.', '25.0 / 2 تُحسب بالكسور.'],
        },
      }),
      p('**Text and numbers** cannot be converted with a cast. For this there are methods:', '**النصوص والأعداد** لا تُحوَّل بـ cast، بل توجد لها دوال:'),
      vis('convert'),
      table(
        [['From → to', 'من ← إلى'], ['How', 'كيف'], ['Result', 'الناتج']],
        [['text → int', 'نص ← int'], 'Integer.parseInt("42")', '42'],
        [['text → double', 'نص ← double'], 'Double.parseDouble("2.5")', '2.5'],
        [['number → text', 'عدد ← نص'], 'String.valueOf(42)', '"42"'],
        [['number → text, short', 'عدد ← نص، مختصر'], '"" + 42', '"42"'],
      ),
      p('If the text is not a number, the program stops while running:', 'وإذا لم يكن النص عددًا توقف البرنامج أثناء التشغيل:'),
      java(`
public class Main {
    public static void main(String[] args) {
        System.out.println(Integer.parseInt("42") + 1);
        System.out.println(Integer.parseInt("4 2"));
    }
}
`, '43', { err: 'java.lang.NumberFormatException: For input string: "4 2"' }),
      ex(write('java', ['Two numbers arrive as text. Print their sum, 12. The start program prints 75.', 'وصل عددان على شكل نص. اطبع مجموعهما وهو 12. البرنامج المبدئي يطبع 75.'], `
public class Main {
    public static void main(String[] args) {
        String a = "7";
        String b = "5";
        System.out.println(a + b);
    }
}
`, `
public class Main {
    public static void main(String[] args) {
        String a = "7";
        String b = "5";
        System.out.println(Integer.parseInt(a) + Integer.parseInt(b));
    }
}
`, '12', ['`Integer.parseInt(a)` turns the text into an `int`.', '`Integer.parseInt(a)` تحوّل النص إلى `int`.'], ['Between two texts, `+` joins. Only between numbers does it add.', 'بين نصين تربط `+`، ولا تجمع إلا بين الأعداد.'])),
      reveal(['Why does `"Sum: " + 2 + 3` print `Sum: 23`?', 'لماذا تطبع `"Sum: " + 2 + 3` النص `Sum: 23`؟'], ['Java goes from left to right. `"Sum: " + 2` is already a text, and then the 3 is appended. With brackets it works: `"Sum: " + (2 + 3)`.', 'تسير جافا من اليسار إلى اليمين. `"Sum: " + 2` نص بالفعل ثم يُلحق به 3. ومع الأقواس ينجح الأمر: `"Sum: " + (2 + 3)`.']),
      tip('To round instead of cutting off: `Math.round(9.99)` gives 10.', 'للتقريب بدل القطع: `Math.round(9.99)` تعطي 10.'),
    ],
    check: [
      mcq(['Which line needs a cast?', 'أي سطر يحتاج إلى cast؟'], [
        no('double d = 5;', ['From `int` to `double` nothing can be lost.', 'من `int` إلى `double` لا يضيع شيء.']),
        yes('int i = 5.0;', ['The value would fit, but the compiler judges by the **type**: from `double` to `int` something could be lost.', 'القيمة تتسع، لكن المترجم يحكم حسب **النوع**: من `double` إلى `int` قد يضيع شيء.']),
        no('long l = 5;', ['`long` is larger than `int`.', '`long` أكبر من `int`.']),
      ]),
      predict('java', `
public class Main {
    public static void main(String[] args) {
        double a = 1 / 2;
        double b = 1.0 / 2;
        System.out.println(a + " " + b);
    }
}
`, '0.0 0.5', ['`1 / 2` with whole numbers is 0, which then becomes 0.0. As soon as one of them has a decimal point, Java calculates with decimals.', '`1 / 2` بأعداد صحيحة تساوي 0 ثم تصبح 0.0. وحالما يكون لأحدهما فاصلة عشرية تحسب جافا بالكسور.']),
      fill('java', ['The text contains a price. Double it, so that 5.0 is printed.', 'يحتوي النص على سعر. ضاعفه لتُطبع 5.0.'], `
public class Main {
    public static void main(String[] args) {
        String text = "2.5";
        double price = Double.⟦0⟧(text);
        System.out.println(price ⟦1⟧ 2);
    }
}
`, [
        ['parseDouble', ['The counterpart to `Integer.parseInt` for decimals.', 'نظيرة `Integer.parseInt` للأعداد العشرية.']],
        ['*', ['`price` is a number now, so it can be multiplied.', '`price` عدد الآن فيمكن ضربه.']],
      ], '5.0'),
    ],
    src: ['ja-jls-conv', 'ja-basics', 'ja-numbers'],
  },
} satisfies LessonFile;
