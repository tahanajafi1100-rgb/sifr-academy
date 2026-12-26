/** Plain-language help for Python's error messages. The original message is always shown as well. */
import type { Loc } from '../../content/dsl.ts';

type Rule = [type: string | null, pattern: RegExp, help: Loc | ((m: RegExpExecArray) => Loc)];

const RULES: Rule[] = [
  ['SyntaxError', /Missing parentheses in call to '(\w+)'/, (m) => [`In Python 3, \`${m[1]}\` is a function, so its value goes in parentheses: \`${m[1]}("…")\`.`, `في بايثون 3 تُعد \`${m[1]}\` دالة، لذلك توضع قيمتها بين قوسين: \`${m[1]}("…")\`.`]],
  ['SyntaxError', /'(.)' was never closed/, (m) => [`The \`${m[1]}\` opened on this line has no partner. Add the closing bracket.`, `القوس \`${m[1]}\` المفتوح في هذا السطر ليس له قوس إغلاق. أضفه.`]],
  ['SyntaxError', /unmatched '(.)'/, (m) => [`There is a \`${m[1]}\` with no opening bracket before it.`, `يوجد \`${m[1]}\` دون قوس فتح قبله.`]],
  ['SyntaxError', /unterminated (?:f-)?(?:string|triple-quoted)/, ['The text was opened with a quote but never closed. Text must start and end with the same kind of quote.', 'فُتح النص بعلامة اقتباس ولم يُغلق. يجب أن يبدأ النص وينتهي بنوع العلامة نفسه.']],
  ['SyntaxError', /expected ':'/, ['Lines that open a block (`if`, `else`, `for`, `while`, `def`, `class`…) must end with a colon `:`.', 'الأسطر التي تفتح كتلة (`if` و`else` و`for` و`while` و`def` و`class`…) يجب أن تنتهي بنقطتين `:`.']],
  ['SyntaxError', /cannot assign to .* here\. Maybe you meant '=='/, ['One `=` stores a value. To ask "are these equal?" use two: `==`.', 'علامة `=` واحدة تخزّن قيمة. للسؤال "هل هما متساويان؟" استخدم اثنتين: `==`.']],
  ['SyntaxError', /cannot assign to/, ['The left side of `=` must be a name that can hold a value, such as `total = 5`.', 'يجب أن يكون يسار `=` اسمًا يستطيع حمل قيمة، مثل `total = 5`.']],
  ['SyntaxError', /'return' outside function/, ['`return` hands a value back from a function, so it only makes sense inside a `def` block.', '`return` تعيد قيمة من دالة، فلا معنى لها إلا داخل كتلة `def`.']],
  ['SyntaxError', /'(break|continue)' (?:outside|not properly in) loop/, (m) => [`\`${m[1]}\` controls a loop, so it must be inside a \`for\` or \`while\`.`, `\`${m[1]}\` تتحكم في حلقة، لذلك يجب أن تكون داخل \`for\` أو \`while\`.`]],
  ['SyntaxError', /Perhaps you forgot a comma/, ['Two values stand side by side with nothing between them. A comma, an operator or a quote is probably missing.', 'توجد قيمتان متجاورتان دون شيء بينهما. الأرجح أن فاصلة أو معاملًا أو علامة اقتباس ناقصة.']],
  ['SyntaxError', /leading zeros in decimal/, ['A whole number cannot start with `0`. Write `7` instead of `07`, or use text if the zero matters.', 'لا يمكن أن يبدأ العدد الصحيح بـ `0`. اكتب `7` بدل `07`، أو استخدم نصًا إن كان الصفر مهمًا.']],
  ['IndentationError', /expected an indented block/, ['The line before opened a block, so this line must be moved in by four spaces.', 'السطر السابق فتح كتلة، لذلك يجب إزاحة هذا السطر أربع مسافات إلى الداخل.']],
  ['IndentationError', /unexpected indent/, ['This line is indented although no block was opened. Remove the extra spaces at its start.', 'هذا السطر مُزاح مع أنه لم تُفتح أي كتلة. احذف المسافات الزائدة في أوله.']],
  ['IndentationError', /unindent does not match/, ['This line does not line up with any block above it. Every line of a block needs exactly the same indentation.', 'هذا السطر لا يحاذي أي كتلة فوقه. يجب أن تكون إزاحة كل أسطر الكتلة متطابقة تمامًا.']],
  ['TabError', /./, ['Tabs and spaces are mixed. Use four spaces everywhere.', 'اختلطت علامات الجدولة (Tab) بالمسافات. استخدم أربع مسافات دائمًا.']],
  ['SyntaxError', /./, ['Python could not read this line, so nothing ran at all. Look at the marked position and just before it: a missing quote, bracket, comma or colon is the usual cause.', 'لم تستطع بايثون قراءة هذا السطر، فلم يُنفَّذ أي شيء. انظر إلى الموضع المُعلَّم وما قبله مباشرة: السبب المعتاد علامة اقتباس أو قوس أو فاصلة أو نقطتان ناقصة.']],

  ['UnboundLocalError', /variable '(\w+)'/, (m) => [`The function assigns to \`${m[1]}\` somewhere, so Python treats it as a local name, but it was read before it got a value.`, `تُسند الدالة قيمة إلى \`${m[1]}\` في مكان ما، فتعدّه بايثون اسمًا محليًا، لكنه قُرئ قبل أن يأخذ قيمة.`]],
  ['NameError', /name '(\w+)' is not defined(?:\. Did you mean: '(\w+)')?/, (m) => m[2]
    ? [`Python does not know the name \`${m[1]}\`. It found a similar one: \`${m[2]}\`.`, `لا تعرف بايثون الاسم \`${m[1]}\`، لكنها وجدت اسمًا مشابهًا: \`${m[2]}\`.`]
    : [`Python does not know the name \`${m[1]}\`. Check the spelling, create it before using it, or put quotes around it if you meant text.`, `لا تعرف بايثون الاسم \`${m[1]}\`. راجع الإملاء، أو أنشئه قبل استخدامه، أو ضعه بين علامتي اقتباس إن قصدت نصًا.`]],
  ['TypeError', /can only concatenate str \(not "(\w+)"\) to str/, (m) => [`\`+\` cannot join text with a \`${m[1]}\`. Use an f-string, or convert it with \`str(…)\`.`, `لا تستطيع \`+\` ضم نص إلى قيمة من النوع \`${m[1]}\`. استخدم نص f أو حوّلها بـ \`str(…)\`.`]],
  ['TypeError', /unsupported operand type\(s\) for (.+): '(\w+)' and '(\w+)'/, (m) => [`Python has no meaning for \`${m[1]}\` between a \`${m[2]}\` and a \`${m[3]}\`. Often one of them came from \`input()\` and is still text.`, `لا معنى في بايثون للعملية \`${m[1]}\` بين \`${m[2]}\` و\`${m[3]}\`. غالبًا جاءت إحداهما من \`input()\` وما زالت نصًا.`]],
  ['TypeError', /'(.+)' not supported between instances of '(\w+)' and '(\w+)'/, (m) => [`A \`${m[2]}\` and a \`${m[3]}\` cannot be compared with \`${m[1]}\`. Convert them to the same type first.`, `لا يمكن مقارنة \`${m[2]}\` بـ \`${m[3]}\` باستخدام \`${m[1]}\`. حوّلهما إلى النوع نفسه أولًا.`]],
  ['TypeError', /missing \d+ required (?:positional|keyword-only) arguments?: (.+)/, (m) => [`The function was called without a value for ${m[1]!.replace(/'/g, '`')}.`, `استُدعيت الدالة دون قيمة لـ ${m[1]!.replace(/'/g, '`').replace(/ and /g, ' و')}.`]],
  ['TypeError', /takes .+ positional arguments? but \d+ (?:was|were) given/, ['The function received more values than it has parameters. For a method, remember that `self` counts as one.', 'استقبلت الدالة قيمًا أكثر من مُعاملاتها. وفي دوال الأصناف تذكّر أن `self` تُحسب واحدًا.']],
  ['TypeError', /got an unexpected keyword argument '(\w+)'/, (m) => [`The function has no parameter called \`${m[1]}\`. Check the spelling in its \`def\` line.`, `لا يوجد في الدالة مُعامل اسمه \`${m[1]}\`. راجع الإملاء في سطر \`def\`.`]],
  ['TypeError', /'(\w+)' object is not callable/, (m) => [`Parentheses mean "call this function", but this value is a \`${m[1]}\`. Perhaps a variable reuses the name of a function.`, `الأقواس تعني "استدعِ هذه الدالة"، لكن هذه القيمة من النوع \`${m[1]}\`. ربما أخذ متغيرٌ اسم دالة.`]],
  ['TypeError', /'(\w+)' object is not subscriptable/, (m) => [`Square brackets ask for one element, but a \`${m[1]}\` has no elements.`, `الأقواس المربعة تطلب عنصرًا، لكن \`${m[1]}\` لا يحتوي على عناصر.`]],
  ['TypeError', /'(\w+)' object is not iterable/, (m) => [`A \`for\` loop needs something with several elements, but this is a single \`${m[1]}\`. Did you mean \`range(…)\`?`, `تحتاج حلقة \`for\` إلى شيء فيه عدة عناصر، لكن هذه قيمة واحدة من النوع \`${m[1]}\`. هل قصدت \`range(…)\`؟`]],
  ['TypeError', /'(str|tuple)' object does not support item assignment/, (m) => [`A \`${m[1]}\` can never be changed after it is created. Build a new one instead.`, `لا يمكن تغيير \`${m[1]}\` بعد إنشائه. أنشئ واحدًا جديدًا بدلًا من ذلك.`]],
  ['TypeError', /unhashable type: '(\w+)'/, (m) => [`Dictionary keys and set items must never change, but a \`${m[1]}\` can. Use a tuple or a string.`, `مفاتيح القاموس وعناصر المجموعة يجب ألا تتغير، لكن \`${m[1]}\` قابل للتغيير. استخدم صفًا (tuple) أو نصًا.`]],
  ['TypeError', /Can't instantiate abstract class/, ['An abstract class is only a plan. Create an object of a subclass that writes the missing methods.', 'الصنف المجرد مخطط فقط. أنشئ كائنًا من صنف فرعي يكتب الدوال الناقصة.']],
  ['TypeError', /./, ['An operation or function received a value of the wrong type.', 'استقبلت عملية أو دالة قيمة من نوع غير مناسب.']],
  ['ValueError', /invalid literal for int\(\) with base 10: (.+)/, (m) => [`\`int()\` could not read ${m[1]!.replace(/`/g, '')} as a whole number. It accepts digits only, so \`"3.5"\` or \`"ten"\` fail.`, `لم تستطع \`int()\` قراءة ${m[1]!.replace(/`/g, '')} كعدد صحيح. تقبل الأرقام فقط، لذلك يفشل \`"3.5"\` و\`"ten"\`.`]],
  ['ValueError', /could not convert string to float/, ['`float()` could not read this text as a number.', 'لم تستطع `float()` قراءة هذا النص كرقم.']],
  ['ValueError', /(?:not enough|too many) values to unpack/, ['The number of names on the left of `=` does not match the number of values on the right.', 'عدد الأسماء على يسار `=` لا يطابق عدد القيم على يمينها.']],
  ['ValueError', /list\.remove\(x\)|is not in list/, ['The value you asked for is not in the list. Check with `in` first.', 'القيمة المطلوبة غير موجودة في القائمة. تحقق أولًا بـ `in`.']],
  ['JSONDecodeError', /./, ['This text is not valid JSON. JSON needs double quotes around names and text, and no comma after the last item.', 'هذا النص ليس JSON صحيحًا. يحتاج JSON إلى علامات اقتباس مزدوجة حول الأسماء والنصوص، ودون فاصلة بعد آخر عنصر.']],
  ['ValueError', /./, ['The type is right but the value itself is not acceptable here.', 'النوع صحيح لكن القيمة نفسها غير مقبولة هنا.']],
  ['ZeroDivisionError', /./, ['A number was divided by zero, which has no answer. Check the divisor first.', 'قُسِم رقم على صفر، وليس لذلك جواب. افحص المقسوم عليه أولًا.']],
  ['IndexError', /./, ['There is no element at that position. Positions start at `0`, so the last one is `len(…) - 1`.', 'لا يوجد عنصر في هذا الموضع. تبدأ المواضع من `0`، فآخرها `len(…) - 1`.']],
  ['KeyError', /(.+)/, (m) => [`The dictionary has no key ${m[1]!.replace(/`/g, '')}. Use \`.get(key)\` when a key may be missing.`, `لا يوجد في القاموس المفتاح ${m[1]!.replace(/`/g, '')}. استخدم \`.get(key)\` عندما يُحتمل غياب المفتاح.`]],
  ['AttributeError', /'NoneType' object has no attribute '(\w+)'/, (m) => [`The value is \`None\` ("nothing"), so \`.${m[1]}\` does not exist on it. Usually a function returned nothing.`, `القيمة هي \`None\` أي "لا شيء"، فلا يوجد لها \`.${m[1]}\`. غالبًا لأن دالة لم تُعد شيئًا.`]],
  ['AttributeError', /'(\w+)' object has no attribute '(\w+)'/, (m) => [`A \`${m[1]}\` has nothing called \`${m[2]}\`. Check the spelling, or whether the value has the type you expect.`, `لا يوجد في \`${m[1]}\` شيء اسمه \`${m[2]}\`. راجع الإملاء، أو تأكد أن نوع القيمة هو ما تتوقعه.`]],
  ['AttributeError', /./, ['The object has no attribute or method with that name.', 'لا توجد في الكائن خاصية أو دالة بهذا الاسم.']],
  ['FileNotFoundError', /./, ['No file with that name exists in the folder the program runs in.', 'لا يوجد ملف بهذا الاسم في المجلد الذي يعمل فيه البرنامج.']],
  ['ModuleNotFoundError', /No module named '([\w.]+)'/, (m) => [`Python cannot find \`${m[1]}\`. Check the spelling. If it is a package, this page does not have it: install it on your own computer with \`pip install\` and run the program there.`, `لا تجد بايثون الوحدة \`${m[1]}\`. راجع الإملاء. وإن كانت حزمة فهي غير متاحة في هذه الصفحة: ثبّتها على جهازك بالأمر \`pip install\` وشغّل البرنامج هناك.`]],
  ['ImportError', /./, ['The module exists, but it has nothing with that name.', 'الوحدة موجودة، لكن ليس فيها شيء بهذا الاسم.']],
  ['RecursionError', /./, ['The function kept calling itself without stopping. Recursion needs a base case that returns without another call.', 'ظلت الدالة تستدعي نفسها دون توقف. يحتاج الاستدعاء الذاتي إلى حالة أساس تعيد قيمة دون استدعاء جديد.']],
  ['EOFError', /./, ['`input()` asked for a line but there was no more input.', 'طلبت `input()` سطرًا لكن لم يبقَ أي إدخال.']],
  ['AssertionError', /./, ['An `assert` checked something that turned out to be false. That is how a test fails.', 'تحققت `assert` من شيء تبيّن أنه خاطئ. هكذا يفشل الاختبار.']],
  ['StopIteration', /./, ['`next()` was called after the last element had already been given out.', 'استُدعيت `next()` بعد أن أُخذ آخر عنصر.']],
  ['OverflowError', /./, ['The result is too large for a floating-point number.', 'النتيجة أكبر من أن يحملها عدد عشري.']],
];

const CUSTOM: Loc = ['The program raised this error and nothing caught it, so it stopped.', 'أطلق البرنامج هذا الخطأ ولم يلتقطه أحد فتوقف.'];

export const LIMIT_HELP: Loc = ['This is a limit of this page, not a Python error. Most often it means a loop never ends: check that something inside the loop makes its condition false.', 'هذا حد وضعته هذه الصفحة وليس خطأ من بايثون. غالبًا ما يعني أن حلقة لا تنتهي: تأكد أن شيئًا داخل الحلقة يجعل شرطها خاطئًا.'];

export function explainPython(type: string, text: string): Loc {
  for (const [t, re, help] of RULES) {
    if (t !== type) continue;
    // Some messages are empty, e.g. a bare `assert False`.
    const m = re.exec(text || ' ');
    if (m) return typeof help === 'function' ? help(m) : help;
  }
  return CUSTOM;
}
