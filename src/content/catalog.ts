/**
 * The table of contents. Light enough to ship in the first bundle: navigation, progress and search
 * read it. Lesson bodies live next to it and load on demand. `topics` mirrors the course brief one to
 * one; tests/content.test.ts fails if a listed topic has no section in the lesson body.
 */
import type { Loc, Track } from './dsl.ts';

export interface LessonMeta {
  id: string;
  track: Track;
  mod: string;
  title: Loc;
  topics: Loc[];
  min: number;
}
export interface ModuleMeta {
  id: string;
  n: number;
  track: Track;
  title: Loc;
  blurb: Loc;
  level: 'core' | 'optional';
  lessons: LessonMeta[];
}

type RawLesson = [id: string, min: number, title: Loc, topics: Loc[]];
type RawModule = [id: string, title: Loc, blurb: Loc, level: 'core' | 'optional', lessons: RawLesson[]];

const build = (track: Track, raw: RawModule[]): ModuleMeta[] =>
  raw.map(([id, title, blurb, level, lessons], i) => ({
    id,
    n: i + 1,
    track,
    title,
    blurb,
    level,
    lessons: lessons.map(([lid, min, t, topics]) => ({ id: lid, track, mod: id, title: t, topics, min })),
  }));

const fundamentals = build('fundamentals', [
  ['f-1', ['The machine', 'الآلة'], ['What you are giving orders to, and what an order is.', 'ما الذي تُصدر إليه الأوامر، وما هو الأمر أصلًا.'], 'core', [
    ['f-computer', 8, ['What is a computer?', 'ما هو الحاسوب؟'], []],
    ['f-hardware-software', 7, ['What is hardware and software?', 'ما هو العتاد وما هي البرمجيات؟'], []],
    ['f-programming', 8, ['What is programming?', 'ما هي البرمجة؟'], []],
  ]],
  ['f-2', ['Languages and ideas', 'اللغات والأفكار'], ['How people write instructions that a machine can follow.', 'كيف يكتب البشر تعليمات تستطيع الآلة اتباعها.'], 'core', [
    ['f-language', 7, ['What is a programming language?', 'ما هي لغة البرمجة؟'], []],
    ['f-source-code', 7, ['What is source code?', 'ما هي الشيفرة المصدرية؟'], []],
    ['f-algorithm', 9, ['What is an algorithm?', 'ما هي الخوارزمية؟'], []],
  ]],
  ['f-3', ['From text to action', 'من النص إلى التنفيذ'], ['The translators between your words and the processor.', 'المترجمون بين كلماتك والمعالج.'], 'core', [
    ['f-compiler', 8, ['What is a compiler?', 'ما هو المترجم (Compiler)؟'], []],
    ['f-interpreter', 8, ['What is an interpreter?', 'ما هو المفسّر (Interpreter)؟'], []],
    ['f-machine-code', 9, ['What is machine code?', 'ما هي لغة الآلة؟'], []],
    ['f-binary', 9, ['What is binary?', 'ما هو النظام الثنائي؟'], []],
  ]],
  ['f-4', ['Holding information', 'حفظ المعلومات'], ['Where values live while a program works on them.', 'أين تعيش القيم بينما يعمل البرنامج عليها.'], 'core', [
    ['f-memory', 8, ['What is memory?', 'ما هي الذاكرة؟'], []],
    ['f-variable', 8, ['What is a variable?', 'ما هو المتغيّر؟'], []],
    ['f-data', 8, ['What is data?', 'ما هي البيانات؟'], []],
    ['f-io', 7, ['What is input and output?', 'ما هو الإدخال والإخراج؟'], []],
  ]],
  ['f-5', ['Working like a programmer', 'العمل كمبرمج'], ['Mistakes, how to hunt them, and the tools you do it with.', 'الأخطاء، وكيف تطاردها، والأدوات التي تستعملها.'], 'core', [
    ['f-bug', 7, ['What is a bug?', 'ما هو الخطأ البرمجي (Bug)؟'], []],
    ['f-debugging', 8, ['What is debugging?', 'ما هو تنقيح الأخطاء (Debugging)؟'], []],
    ['f-ide', 7, ['What is a development environment (IDE)?', 'ما هي بيئة التطوير (IDE)؟'], []],
    ['f-runtime', 8, ['What is a runtime?', 'ما هي بيئة التشغيل (Runtime)؟'], []],
  ]],
]);

const python = build('python', [
  ['py-01', ['Introduction', 'مقدمة'], ['What Python is, getting it running, and your first lines.', 'ما هي بايثون، وكيف تشغّلها، وأول أسطرك.'], 'core', [
    ['py-what', 9, ['Meet Python', 'تعرّف على بايثون'], [['What is Python?', 'ما هي بايثون؟'], ['Why was it created?', 'لماذا أُنشئت؟'], ['Where is Python used?', 'أين تُستخدم بايثون؟']]],
    ['py-install', 8, ['Set up your tools', 'جهّز أدواتك'], [['Installing Python', 'تثبيت بايثون'], ['IDEs and editors', 'بيئات التطوير والمحررات']]],
    ['py-first', 10, ['Your first program', 'برنامجك الأول'], [['First Python program', 'أول برنامج بايثون'], ['Understanding print()', 'فهم print()'], ['Comments', 'التعليقات']]],
  ]],
  ['py-02', ['Variables and data types', 'المتغيرات وأنواع البيانات'], ['Naming values, and the kinds of value there are.', 'تسمية القيم، وأنواعها المختلفة.'], 'core', [
    ['py-variables', 11, ['Names for values', 'أسماء للقيم'], [['Variables', 'المتغيرات'], ['Naming conventions', 'قواعد التسمية'], ['Constants and naming conventions', 'الثوابت وطريقة تسميتها']]],
    ['py-types', 12, ['Four basic types', 'أربعة أنواع أساسية'], [['Integers', 'الأعداد الصحيحة'], ['Floats', 'الأعداد العشرية'], ['Strings', 'النصوص'], ['Booleans', 'القيم المنطقية']]],
    ['py-conversion', 9, ['Checking and converting types', 'فحص الأنواع وتحويلها'], [['Type checking', 'فحص النوع'], ['Type conversion', 'تحويل النوع']]],
  ]],
  ['py-03', ['Operators', 'المعاملات'], ['Calculating, comparing and combining.', 'الحساب والمقارنة والجمع بين الشروط.'], 'core', [
    ['py-arithmetic', 11, ['Doing the maths', 'إجراء الحسابات'], [['Arithmetic operators', 'المعاملات الحسابية'], ['Assignment operators', 'معاملات الإسناد'], ['Operator precedence', 'أولوية المعاملات']]],
    ['py-logic', 11, ['Asking yes-or-no questions', 'أسئلة جوابها نعم أو لا'], [['Comparison operators', 'معاملات المقارنة'], ['Logical operators', 'المعاملات المنطقية'], ['Membership operators', 'معاملات العضوية']]],
  ]],
  ['py-04', ['Input and output', 'الإدخال والإخراج'], ['Programs that ask, listen and answer neatly.', 'برامج تسأل وتستمع وتجيب بتنسيق جميل.'], 'core', [
    ['py-input', 10, ['Talking to the user', 'التحدث مع المستخدم'], [['input()', 'input()'], ['print()', 'print()'], ['User interaction', 'التفاعل مع المستخدم']]],
    ['py-fstrings', 9, ['Neat output', 'إخراج مرتّب'], [['Formatting strings', 'تنسيق النصوص'], ['f-strings', 'نصوص f']]],
  ]],
  ['py-05', ['Conditional statements', 'الجمل الشرطية'], ['Making a program choose.', 'كيف يختار البرنامج.'], 'core', [
    ['py-if', 12, ['Choosing a path', 'اختيار طريق'], [['Boolean expressions', 'التعبيرات المنطقية'], ['if', 'if'], ['elif', 'elif'], ['else', 'else']]],
    ['py-nested-if', 8, ['Decisions inside decisions', 'قرارات داخل قرارات'], [['Nested conditions', 'الشروط المتداخلة']]],
  ]],
  ['py-06', ['Loops', 'الحلقات'], ['Repeating work without repeating code.', 'تكرار العمل دون تكرار الشيفرة.'], 'core', [
    ['py-for', 12, ['Repeat for each item', 'كرّر لكل عنصر'], [['for loops', 'حلقات for'], ['range()', 'range()']]],
    ['py-while', 12, ['Repeat until it is done', 'كرّر حتى ينتهي الأمر'], [['while loops', 'حلقات while'], ['break', 'break'], ['continue', 'continue']]],
    ['py-nested-loops', 9, ['Loops inside loops', 'حلقات داخل حلقات'], [['Nested loops', 'الحلقات المتداخلة']]],
  ]],
  ['py-07', ['Data structures', 'هياكل البيانات'], ['Keeping many values together.', 'حفظ قيم كثيرة معًا.'], 'core', [
    ['py-lists', 14, ['Lists', 'القوائم'], [['Lists', 'القوائم'], ['Indexing', 'الفهرسة'], ['Slicing', 'التقطيع'], ['Common methods', 'الدوال الشائعة']]],
    ['py-tuples-sets', 10, ['Tuples and sets', 'الصفوف والمجموعات'], [['Tuples', 'الصفوف (Tuples)'], ['Sets', 'المجموعات (Sets)']]],
    ['py-dicts', 11, ['Dictionaries', 'القواميس'], [['Dictionaries', 'القواميس']]],
    ['py-nested-data', 10, ['Structures inside structures', 'هياكل داخل هياكل'], [['Nested data structures', 'هياكل البيانات المتداخلة']]],
  ]],
  ['py-08', ['Functions', 'الدوال'], ['Naming a piece of work so you can reuse it.', 'تسمية قطعة من العمل لإعادة استخدامها.'], 'core', [
    ['py-functions', 14, ['Writing functions', 'كتابة الدوال'], [['Defining functions', 'تعريف الدوال'], ['Parameters', 'المُعاملات (Parameters)'], ['Arguments', 'الوسائط (Arguments)'], ['Return values', 'القيم المُعادة']]],
    ['py-scope', 11, ['Where names live', 'أين تعيش الأسماء'], [['Scope', 'النطاق'], ['Default arguments', 'الوسائط الافتراضية']]],
    ['py-recursion', 12, ['Small functions and self-calls', 'دوال صغيرة ودوال تستدعي نفسها'], [['Lambda functions', 'دوال Lambda'], ['Recursion', 'الاستدعاء الذاتي']]],
  ]],
  ['py-09', ['Strings and data handling', 'النصوص ومعالجة البيانات'], ['Cleaning, searching and reshaping text.', 'تنظيف النصوص والبحث فيها وإعادة تشكيلها.'], 'core', [
    ['py-strings', 11, ['Working with text', 'العمل مع النصوص'], [['String methods', 'دوال النصوص'], ['Searching', 'البحث'], ['Replacing', 'الاستبدال']]],
    ['py-split-join', 10, ['Take text apart, put it together', 'فكّك النص ثم اجمعه'], [['Splitting', 'التقسيم'], ['Joining', 'الدمج'], ['String formatting', 'تنسيق النصوص']]],
  ]],
  ['py-10', ['Error handling', 'معالجة الأخطاء'], ['Reading errors, and surviving them.', 'قراءة الأخطاء، والنجاة منها.'], 'core', [
    ['py-errors', 11, ['Three kinds of error', 'ثلاثة أنواع من الأخطاء'], [['Syntax errors', 'الأخطاء النحوية'], ['Runtime errors', 'أخطاء وقت التشغيل'], ['Logical errors', 'الأخطاء المنطقية']]],
    ['py-try', 12, ['Catching errors', 'التقاط الأخطاء'], [['try', 'try'], ['except', 'except'], ['finally', 'finally'], ['raise', 'raise']]],
  ]],
  ['py-11', ['Files and modules', 'الملفات والوحدات'], ['Saving data, and using code other people wrote.', 'حفظ البيانات، واستخدام شيفرة كتبها غيرك.'], 'core', [
    ['py-files', 12, ['Files', 'الملفات'], [['Reading files', 'قراءة الملفات'], ['Writing files', 'كتابة الملفات'], ['Working with paths', 'التعامل مع المسارات']]],
    ['py-modules', 11, ['Modules and packages', 'الوحدات والحزم'], [['Importing modules', 'استيراد الوحدات'], ['Creating modules', 'إنشاء الوحدات'], ['Packages', 'الحزم']]],
    ['py-pip', 9, ['Other people’s code', 'شيفرة الآخرين'], [['pip', 'pip'], ['Virtual environments', 'البيئات الافتراضية']]],
  ]],
  ['py-12', ['Object-oriented programming', 'البرمجة كائنية التوجه'], ['Bundling data with the actions that belong to it.', 'جمع البيانات مع الأفعال التي تخصها.'], 'core', [
    ['py-classes', 15, ['Classes and objects', 'الأصناف والكائنات'], [['Classes', 'الأصناف'], ['Objects', 'الكائنات'], ['Attributes', 'الخصائص'], ['Methods', 'الدوال (Methods)'], ['Constructors', 'المُنشئات'], ['self', 'self']]],
    ['py-encapsulation', 12, ['Hiding the details', 'إخفاء التفاصيل'], [['Encapsulation', 'التغليف'], ['Abstraction', 'التجريد']]],
    ['py-inheritance', 13, ['Families of classes', 'عائلات من الأصناف'], [['Inheritance', 'الوراثة'], ['Polymorphism', 'تعدد الأشكال']]],
  ]],
  ['py-13', ['Further Python', 'بايثون المتقدمة'], ['Shorter and more expressive ways to write what you already know.', 'طرق أقصر وأوضح لكتابة ما تعرفه أصلًا.'], 'optional', [
    ['py-iterators', 13, ['Making sequences', 'إنشاء المتتاليات'], [['Iterators', 'المكرّرات'], ['Generators', 'المولّدات'], ['List comprehensions', 'القوائم المختصرة']]],
    ['py-decorators', 12, ['Decorators and type hints', 'المزخرفات وتلميحات الأنواع'], [['Decorators', 'المزخرفات'], ['Type hints', 'تلميحات الأنواع']]],
    ['py-json-testing', 11, ['Data formats and tests', 'صيغ البيانات والاختبارات'], [['Working with JSON', 'التعامل مع JSON'], ['Basic testing', 'أساسيات الاختبار']]],
  ]],
  ['py-14', ['Python in artificial intelligence', 'بايثون في الذكاء الاصطناعي'], ['The libraries behind modern AI, and the idea they share.', 'المكتبات وراء الذكاء الاصطناعي الحديث، والفكرة المشتركة بينها.'], 'optional', [
    ['py-ai-why', 9, ['Why AI speaks Python', 'لماذا يتحدث الذكاء الاصطناعي بايثون'], [['Why Python is widely used in AI', 'لماذا تُستخدم بايثون كثيرًا في الذكاء الاصطناعي']]],
    ['py-data', 13, ['Numbers, tables and charts', 'أرقام وجداول ورسوم'], [['NumPy', 'NumPy'], ['Pandas', 'Pandas'], ['Matplotlib', 'Matplotlib'], ['Data processing', 'معالجة البيانات']]],
    ['py-ml', 14, ['A machine that learns', 'آلة تتعلم'], [['Machine learning fundamentals', 'أساسيات تعلم الآلة'], ['Scikit-learn', 'Scikit-learn']]],
    ['py-deep', 12, ['Neural networks', 'الشبكات العصبية'], [['PyTorch', 'PyTorch'], ['TensorFlow', 'TensorFlow']]],
  ]],
]);

const java = build('java', [
  ['ja-01', ['Introduction', 'مقدمة'], ['What Java is, the machine inside it, and your first program.', 'ما هي جافا، والآلة التي بداخلها، وبرنامجك الأول.'], 'core', [
    ['ja-what', 9, ['Meet Java', 'تعرّف على جافا'], [['What is Java?', 'ما هي جافا؟'], ['Java history and purpose', 'تاريخ جافا والغرض منها'], ['Where Java is used', 'أين تُستخدم جافا']]],
    ['ja-jvm', 10, ['JDK, JRE and JVM', 'JDK و JRE و JVM'], [['JDK', 'JDK'], ['JRE', 'JRE'], ['JVM', 'JVM']]],
    ['ja-install', 8, ['Set up your tools', 'جهّز أدواتك'], [['Installing Java', 'تثبيت جافا'], ['IDEs', 'بيئات التطوير']]],
    ['ja-first', 13, ['Your first program', 'برنامجك الأول'], [['First Java program', 'أول برنامج جافا'], ['Understanding the main method', 'فهم دالة main'], ['System.out.println()', 'System.out.println()'], ['Comments', 'التعليقات']]],
  ]],
  ['ja-02', ['Variables and data types', 'المتغيرات وأنواع البيانات'], ['Declaring what kind of value each name may hold.', 'التصريح بنوع القيمة التي يحملها كل اسم.'], 'core', [
    ['ja-variables', 11, ['Declaring variables', 'التصريح بالمتغيرات'], [['Variables', 'المتغيرات'], ['Naming conventions', 'قواعد التسمية'], ['Constants', 'الثوابت']]],
    ['ja-primitives', 13, ['Primitive types', 'الأنواع الأولية'], [['Primitive types', 'الأنواع الأولية'], ['int', 'int'], ['double', 'double'], ['float', 'float'], ['char', 'char'], ['boolean', 'boolean']]],
    ['ja-references', 11, ['Reference types', 'الأنواع المرجعية'], [['Reference types', 'الأنواع المرجعية'], ['String', 'String']]],
    ['ja-conversion', 9, ['Changing types', 'تغيير الأنواع'], [['Type conversion', 'تحويل النوع']]],
  ]],
  ['ja-03', ['Operators', 'المعاملات'], ['Calculating, comparing and combining.', 'الحساب والمقارنة والجمع بين الشروط.'], 'core', [
    ['ja-arithmetic', 12, ['Doing the maths', 'إجراء الحسابات'], [['Arithmetic', 'العمليات الحسابية'], ['Assignment', 'الإسناد'], ['Increment and decrement', 'الزيادة والنقصان']]],
    ['ja-logic', 11, ['Asking yes-or-no questions', 'أسئلة جوابها نعم أو لا'], [['Comparison', 'المقارنة'], ['Logical', 'المعاملات المنطقية'], ['Operator precedence', 'أولوية المعاملات']]],
  ]],
  ['ja-04', ['Input and output', 'الإدخال والإخراج'], ['Reading what the user types and printing neat answers.', 'قراءة ما يكتبه المستخدم وطباعة إجابات مرتبة.'], 'core', [
    ['ja-scanner', 11, ['Reading input', 'قراءة الإدخال'], [['Scanner', 'Scanner'], ['Reading user input', 'قراءة إدخال المستخدم']]],
    ['ja-printing', 9, ['Printing output', 'طباعة الإخراج'], [['Printing output', 'طباعة الإخراج'], ['Formatting', 'التنسيق']]],
  ]],
  ['ja-05', ['Conditional statements', 'الجمل الشرطية'], ['Making a program choose.', 'كيف يختار البرنامج.'], 'core', [
    ['ja-if', 12, ['Choosing a path', 'اختيار طريق'], [['if', 'if'], ['else', 'else'], ['else if', 'else if'], ['Nested conditions', 'الشروط المتداخلة']]],
    ['ja-switch', 10, ['One value, many cases', 'قيمة واحدة وحالات كثيرة'], [['switch', 'switch']]],
  ]],
  ['ja-06', ['Loops', 'الحلقات'], ['Repeating work without repeating code.', 'تكرار العمل دون تكرار الشيفرة.'], 'core', [
    ['ja-for', 13, ['Counting loops', 'حلقات العد'], [['for', 'for'], ['Nested loops', 'الحلقات المتداخلة']]],
    ['ja-while', 13, ['Condition loops', 'حلقات الشرط'], [['while', 'while'], ['do-while', 'do-while'], ['break', 'break'], ['continue', 'continue']]],
  ]],
  ['ja-07', ['Arrays and strings', 'المصفوفات والنصوص'], ['Rows of values, and text you can build.', 'صفوف من القيم، ونصوص يمكنك بناؤها.'], 'core', [
    ['ja-arrays', 14, ['Arrays', 'المصفوفات'], [['Arrays', 'المصفوفات'], ['Array indexing', 'فهرسة المصفوفات'], ['Multidimensional arrays', 'المصفوفات متعددة الأبعاد']]],
    ['ja-strings', 13, ['Working with text', 'العمل مع النصوص'], [['String', 'String'], ['String methods', 'دوال النصوص'], ['StringBuilder', 'StringBuilder']]],
  ]],
  ['ja-08', ['Methods', 'الدوال (Methods)'], ['Naming a piece of work so you can reuse it.', 'تسمية قطعة من العمل لإعادة استخدامها.'], 'core', [
    ['ja-methods', 14, ['Writing methods', 'كتابة الدوال'], [['Defining methods', 'تعريف الدوال'], ['Parameters', 'المُعاملات (Parameters)'], ['Return values', 'القيم المُعادة'], ['Static methods', 'الدوال الساكنة']]],
    ['ja-overloading', 10, ['Same name, different inputs', 'اسم واحد ومدخلات مختلفة'], [['Method overloading', 'التحميل الزائد للدوال'], ['Scope', 'النطاق']]],
    ['ja-recursion', 11, ['Methods that call themselves', 'دوال تستدعي نفسها'], [['Recursion', 'الاستدعاء الذاتي']]],
  ]],
  ['ja-09', ['Object-oriented programming', 'البرمجة كائنية التوجه'], ['The way Java programs are organised.', 'الطريقة التي تُنظَّم بها برامج جافا.'], 'core', [
    ['ja-classes', 15, ['Classes and objects', 'الأصناف والكائنات'], [['Classes', 'الأصناف'], ['Objects', 'الكائنات'], ['Constructors', 'المُنشئات'], ['this', 'this']]],
    ['ja-encapsulation', 13, ['Controlling access', 'التحكم في الوصول'], [['Encapsulation', 'التغليف'], ['Access modifiers', 'مُحدِّدات الوصول'], ['Static members', 'الأعضاء الساكنة']]],
    ['ja-inheritance', 14, ['Families of classes', 'عائلات من الأصناف'], [['Inheritance', 'الوراثة'], ['Polymorphism', 'تعدد الأشكال']]],
    ['ja-abstraction', 12, ['Promises and contracts', 'وعود وعقود'], [['Abstraction', 'التجريد'], ['Interfaces', 'الواجهات']]],
  ]],
  ['ja-10', ['Exception handling', 'معالجة الاستثناءات'], ['When something goes wrong at run time.', 'عندما يحدث خطأ أثناء التشغيل.'], 'core', [
    ['ja-exceptions', 12, ['Catching exceptions', 'التقاط الاستثناءات'], [['Exceptions', 'الاستثناءات'], ['try', 'try'], ['catch', 'catch'], ['finally', 'finally']]],
    ['ja-throw', 12, ['Raising your own', 'إطلاق استثناءاتك'], [['throw', 'throw'], ['throws', 'throws'], ['Custom exceptions', 'الاستثناءات المخصصة']]],
  ]],
  ['ja-11', ['Collections and generics', 'المجموعات والأنواع العامة'], ['Containers that grow, search and stay type-safe.', 'حاويات تنمو وتبحث وتحافظ على سلامة الأنواع.'], 'core', [
    ['ja-lists', 13, ['Lists', 'القوائم'], [['Collections framework', 'إطار عمل المجموعات'], ['ArrayList', 'ArrayList'], ['LinkedList', 'LinkedList'], ['Iterators', 'المكرّرات']]],
    ['ja-hash', 12, ['Sets and maps', 'المجموعات والخرائط'], [['HashSet', 'HashSet'], ['HashMap', 'HashMap']]],
    ['ja-generics', 11, ['Generics', 'الأنواع العامة'], [['Generics', 'الأنواع العامة (Generics)']]],
  ]],
  ['ja-12', ['Further Java', 'جافا المتقدمة'], ['Tools you will meet in real Java code.', 'أدوات ستقابلها في شيفرة جافا الحقيقية.'], 'optional', [
    ['ja-packages', 12, ['Packages, enums and records', 'الحزم والتعدادات والسجلات'], [['Packages', 'الحزم'], ['Enums', 'التعدادات (Enums)'], ['Records', 'السجلات (Records)']]],
    ['ja-lambdas', 13, ['Lambdas and streams', 'Lambda والتدفقات'], [['Lambda expressions', 'تعبيرات Lambda'], ['Streams', 'التدفقات (Streams)']]],
    ['ja-files-threads', 13, ['Files and threads', 'الملفات والخيوط'], [['File handling', 'التعامل مع الملفات'], ['Basic multithreading', 'أساسيات تعدد الخيوط']]],
    ['ja-testing', 9, ['Testing', 'الاختبار'], [['Basic testing', 'أساسيات الاختبار']]],
  ]],
  ['ja-13', ['Java applications', 'تطبيقات جافا'], ['Where the language goes to work.', 'أين تعمل هذه اللغة في الواقع.'], 'optional', [
    ['ja-backend', 13, ['Servers and databases', 'الخوادم وقواعد البيانات'], [['Backend development', 'تطوير الواجهات الخلفية'], ['Spring Boot introduction', 'مقدمة إلى Spring Boot'], ['Database connectivity', 'الاتصال بقواعد البيانات']]],
    ['ja-android', 8, ['Phones and large companies', 'الهواتف والشركات الكبيرة'], [['Android development context', 'جافا في تطوير أندرويد'], ['Enterprise software', 'برمجيات المؤسسات']]],
  ]],
]);

export const MODULES: Record<Track, ModuleMeta[]> = { fundamentals, python, java };
export const TRACKS: Track[] = ['fundamentals', 'python', 'java'];
export const TRACK_NAME: Record<Track, Loc> = {
  fundamentals: ['Fundamentals', 'الأساسيات'],
  python: ['Python', 'بايثون'],
  java: ['Java', 'جافا'],
};

export const lessonsOf = (track: Track): LessonMeta[] => MODULES[track].flatMap((m) => m.lessons);
export const ALL_LESSONS: LessonMeta[] = TRACKS.flatMap(lessonsOf);
const BY_ID = new Map(ALL_LESSONS.map((l) => [l.id, l]));
const MOD_BY_ID = new Map(TRACKS.flatMap((t) => MODULES[t]).map((m) => [m.id, m]));

export const lessonById = (id: string): LessonMeta | undefined => BY_ID.get(id);
export const moduleById = (id: string): ModuleMeta | undefined => MOD_BY_ID.get(id);
export const lessonPath = (l: Pick<LessonMeta, 'id' | 'track'>): string => `/${l.track}/${l.id}`;

/** Previous and next lesson inside the same track. */
export function neighbours(id: string): { prev?: LessonMeta; next?: LessonMeta } {
  const l = BY_ID.get(id);
  if (!l) return {};
  const list = lessonsOf(l.track);
  const i = list.findIndex((x) => x.id === id);
  return { prev: list[i - 1], next: list[i + 1] };
}
