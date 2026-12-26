import { bug, type ConceptFile, fact, java, mcq, no, order, p, py, sort, table, tip, yes } from '../dsl.ts';

export default {
  'f-bug': {
    def: ['A bug is a mistake in a program that makes it do something other than what was intended.', 'الخطأ البرمجي (bug) هو خطأ في البرنامج يجعله يفعل شيئًا غير المقصود.'],
    analogy: [
      'A recipe contains a typing mistake: “200 g of salt” instead of “200 g of sugar”. The sentence is correct English, the baker follows it carefully, and the cake is terrible.',
      'في وصفة خطأ مطبعي: «200 غرام من الملح» بدل «200 غرام من السكر». الجملة سليمة لغويًا، والخبّاز يتبعها بعناية، والكعكة سيئة جدًا.',
    ],
    limit: [
      'A baker would stop and wonder about that much salt. A computer never wonders. It bakes the cake, and the next one, and a million more.',
      'كان الخبّاز سيتوقف ويتساءل عن هذه الكمية من الملح. أما الحاسوب فلا يتساءل أبدًا: يخبز الكعكة، ثم التالية، ثم مليون كعكة أخرى.',
    ],
    tech: [
      ['Bugs come in three kinds. A **syntax error** breaks the grammar of the language, and the program does not start. A **runtime error** happens on the way: the program meets something impossible, such as dividing by zero, and stops with a message. A **logical error** gives a wrong result and says nothing.', 'الأخطاء ثلاثة أنواع. **الخطأ النحوي** يخالف قواعد اللغة فلا يبدأ البرنامج أصلًا. و**خطأ وقت التشغيل** يحدث في الطريق: يصادف البرنامج شيئًا مستحيلًا مثل القسمة على صفر فيتوقف برسالة. أما **الخطأ المنطقي** فيعطي نتيجة خاطئة ولا يقول شيئًا.'],
      ['The third kind is the most dangerous, because everything looks fine. Only somebody who knows what the result should be can find it.', 'النوع الثالث هو الأخطر، لأن كل شيء يبدو سليمًا. ولا يكتشفه إلا من يعرف ما يجب أن تكون عليه النتيجة.'],
      ['Every programmer makes bugs, and every large program contains some. What separates beginners from professionals is not the number of mistakes. It is how calmly and systematically they look for them.', 'كل مبرمج يقع في أخطاء، وكل برنامج كبير فيه بعضها. ما يميّز المحترف عن المبتدئ ليس عدد الأخطاء، بل الهدوء والنظام في البحث عنها.'],
    ],
    visual: 'bug',
    look: ['The first test passes although the program is wrong. Try more cases, then fix the one sign that causes all of it.', 'ينجح الاختبار الأول مع أن البرنامج خاطئ. جرّب حالات أخرى، ثم أصلح الرمز الوحيد المسؤول عن كل ذلك.'],
    example: [
      p('One of each kind. Run all three and compare what Python tells you.', 'مثال من كل نوع. شغّل الثلاثة وقارن ما تقوله لك بايثون.'),
      py('print("Hello"', '', {
        file: 'syntax_error.py',
        err: "SyntaxError: '(' was never closed",
        notes: { 1: ['The closing bracket is missing. Python cannot make sense of the line and does not even start.', 'القوس الأخير ناقص. لا تستطيع بايثون فهم السطر فلا تبدأ أصلًا.'] },
      }),
      py(`
print("Sharing 10 sweets")
print(10 / 0)
`, 'Sharing 10 sweets', {
        file: 'runtime_error.py',
        err: 'ZeroDivisionError: division by zero',
        notes: {
          1: ['This part still works.', 'هذا الجزء ما زال يعمل.'],
          2: ['Dividing by zero has no answer. The program stops here.', 'القسمة على صفر ليس لها جواب، فيتوقف البرنامج هنا.'],
        },
      }),
      py(`
a = 10
b = 20
print("Average:", a + b / 2)
`, 'Average: 20.0', {
        file: 'logical_error.py',
        notes: { 3: ['No complaint at all, but the average of 10 and 20 is 15. Division happens before addition, so this calculates 10 + 10. Correct would be `(a + b) / 2`.', 'لا توجد أي شكوى، لكن متوسط 10 و20 هو 15. تُحسب القسمة قبل الجمع، فالنتيجة هنا 10 + 10. الصحيح هو `(a + b) / 2`.'] },
      }),
      fact('The word is older than computers: engineers already spoke of “bugs” in the 19th century. In 1947, operators of the Harvard Mark II computer found a real moth in the machine and taped it into the log book, with the note “First actual case of bug being found”.', 'الكلمة أقدم من الحواسيب، فقد استخدمها المهندسون في القرن التاسع عشر. وفي عام 1947 وجد مشغّلو حاسوب Harvard Mark II عثّة حقيقية داخل الآلة فألصقوها في السجل مع ملاحظة تقول: «أول حالة فعلية يُعثر فيها على حشرة».'),
    ],
    exercise: bug('python', ['Three coffees at 8 each should cost 24, but the program says 11. Tap the line with the bug and repair it.', 'ثلاثة أكواب قهوة سعر كل منها 8 يجب أن تكلّف 24، لكن البرنامج يقول 11. اضغط على السطر الخاطئ وأصلحه.'], `
price = 8
quantity = 3
total = price + quantity
print(total)
`, 3, 'total = price * quantity', '24', ['Eight, three times: that is a multiplication. With 2 coffees at 2 each the mistake would have stayed hidden, because 2 + 2 and 2 × 2 are both 4.', 'ثمانية ثلاث مرات تعني الضرب. لو جرّبت كوبين سعر كل منهما 2 لبقي الخطأ مختبئًا، لأن 2 + 2 و2 × 2 كلاهما 4.']),
    check: [
      sort(['Which kind of bug is it?', 'أي نوع من الأخطاء هذا؟'], [['Syntax error', 'خطأ نحوي'], ['Runtime error', 'خطأ وقت التشغيل'], ['Logical error', 'خطأ منطقي']], [
        [['A closing quotation mark is missing', 'علامة الاقتباس الأخيرة ناقصة'], 0, ['Broken grammar. The program does not start.', 'مخالفة للقواعد، فلا يبدأ البرنامج.']],
        [['The program stops because a file has been deleted', 'يتوقف البرنامج لأن ملفًا قد حُذف'], 1, ['The code is fine. The problem appears only while it is running.', 'الشيفرة سليمة، والمشكلة لا تظهر إلا أثناء التشغيل.']],
        [['The oldest customer is reported as the youngest', 'يُعرض أكبر الزبائن سنًا على أنه الأصغر'], 2, ['It runs to the end without a message, and the answer is wrong. Perhaps `<` and `>` were mixed up.', 'يعمل حتى النهاية دون أي رسالة والجواب خاطئ. ربما خُلط بين `<` و`>`.']],
        [['A calculation divides by a number that happens to be 0', 'عملية حسابية تقسم على عدد صادف أنه 0'], 1, ['With any other number it works. It depends on the data.', 'تعمل مع أي عدد آخر. الأمر يعتمد على البيانات.']],
      ]),
      mcq(['Your program runs without any error message. What do you know?', 'عمل برنامجك دون أي رسالة خطأ. ماذا تعرف الآن؟'], [
        no(['It is correct', 'أنه صحيح'], ['Logical errors give no message. Compare the results with examples you worked out yourself.', 'الأخطاء المنطقية لا تعطي رسائل. قارن النتائج بأمثلة حسبتها بنفسك.']),
        yes(['Its grammar is right, and nothing impossible happened this time', 'أن قواعده سليمة، ولم يحدث شيء مستحيل هذه المرة'], ['Exactly that, and no more. Whether the answer is right is another question.', 'هذا بالضبط ولا شيء أكثر. أما صحة الجواب فسؤال آخر.']),
      ]),
    ],
    src: ['py-errors-doc', 'm-bug'],
  },

  'f-debugging': {
    def: ['Debugging means finding the cause of wrong behaviour in a program, and removing it.', 'تنقيح الأخطاء (debugging) هو البحث عن سبب السلوك الخاطئ في البرنامج ثم إزالته.'],
    analogy: [
      'A good doctor does not hand out tablets at once. First come the questions: Where does it hurt? Since when? Then a test, and then another, until the cause is found. Only after that comes the treatment.',
      'الطبيب الجيد لا يعطي الدواء فورًا. يبدأ بالأسئلة: أين الألم؟ منذ متى؟ ثم فحص، ثم فحص آخر حتى يجد السبب. وبعد ذلك فقط يأتي العلاج.',
    ],
    limit: [
      'A doctor cannot stop the patient’s time and look around. You can. A program can be paused between two lines, and every value in it can be read.',
      'لا يستطيع الطبيب إيقاف الزمن عند المريض لينظر حوله. أنت تستطيع: يمكن إيقاف البرنامج بين سطرين وقراءة كل قيمة فيه.',
    ],
    tech: [
      ['**1. Repeat it.** Find an input that shows the problem every time. **2. Read the message.** If there is one, it names the kind of error and the line. **3. Narrow it down.** At which line are the values still right, and where are they wrong for the first time? The bug is between those two. **4. Change one thing**, run again, compare.', '**1. كرّر المشكلة.** جد إدخالًا يُظهرها في كل مرة. **2. اقرأ الرسالة.** إن وُجدت فهي تذكر نوع الخطأ والسطر. **3. ضيّق البحث.** عند أي سطر كانت القيم صحيحة، وأين صارت خاطئة لأول مرة؟ الخطأ بين الاثنين. **4. غيّر شيئًا واحدًا**، ثم شغّل من جديد وقارن.'],
      ['The simplest tool is an extra line that prints a value, so that you can see what the program is really doing. Every professional uses this now and then.', 'أبسط أداة هي سطر إضافي يطبع قيمة لترى ما يفعله البرنامج حقًا. يستخدمها كل محترف من حين إلى آخر.'],
      ['The more powerful tool is a **debugger**. You set a [[breakpoint|breakpoint]] on a line, the program pauses there, and you walk on line by line while all variables are on display. The step-by-step view on this site works like that.', 'والأداة الأقوى هي **المنقّح (debugger)**. تضع [[breakpoint|نقطة توقف]] عند سطر، فيتوقف البرنامج عندها، ثم تتقدم سطرًا بعد سطر بينما تظهر أمامك كل المتغيرات. والعرض خطوة بخطوة في هذا الموقع يعمل بهذه الطريقة.'],
    ],
    visual: 'debugger',
    look: ['Start debugging and compare `total` with what you expect. It is right. So where must the mistake be?', 'ابدأ التنقيح وقارن `total` بما تتوقعه. القيمة صحيحة. إذن أين يجب أن يكون الخطأ؟'],
    example: [
      p('The same bug, hunted without a debugger. Line 5 was added only to look inside:', 'الخطأ نفسه، لكن نطارده دون منقّح. أُضيف السطر 5 فقط للنظر إلى الداخل:'),
      py(`
scores = [4, 8, 6]
total = 0
for score in scores:
    total = total + score
    print("total is now", total)
average = total / 2
print("average:", average)
`, 'total is now 4\ntotal is now 12\ntotal is now 18\naverage: 9.0', {
        notes: {
          5: ['The spy line. It changes nothing, it only shows the value after every step.', 'سطر التجسس: لا يغيّر شيئًا، بل يعرض القيمة بعد كل خطوة.'],
          6: ['Here it is. There are 3 scores, but the total is divided by 2.', 'ها هو الخطأ: توجد 3 درجات لكن المجموع يُقسم على 2.'],
        },
      }),
      p('4 + 8 + 6 is 18, so everything up to line 5 is right. The average is wrong. Only line 6 is left as a suspect. When the bug is fixed, delete the spy line.', '4 + 8 + 6 = 18، إذن كل شيء حتى السطر 5 صحيح. لكن المتوسط خاطئ، فلم يبقَ إلا السطر 6 موضع شك. بعد إصلاح الخطأ احذف سطر التجسس.'),
      tip('Explain your program aloud, line by line, to a friend or to a rubber duck on your desk. Surprisingly often you hear the mistake yourself. Programmers really call this “rubber duck debugging”.', 'اشرح برنامجك بصوت عالٍ سطرًا سطرًا لصديق، أو حتى لبطة مطاطية على مكتبك. كثيرًا ما ستنتبه إلى الخطأ بنفسك. يسمي المبرمجون هذا فعلًا «التنقيح مع البطة المطاطية».'),
    ],
    exercise: order(
      ['A shop program sometimes shows a wrong total. Put the hunt in a sensible order.', 'يعرض برنامج متجر أحيانًا مجموعًا خاطئًا. رتّب خطوات البحث ترتيبًا منطقيًا.'],
      [
        ['Find a shopping basket that always gives the wrong total', 'جد سلة مشتريات تعطي المجموع الخاطئ دائمًا'],
        ['Work out by hand what the total should be', 'احسب بيدك ما يجب أن يكون عليه المجموع'],
        ['Show the values after each step and find the first wrong one', 'اعرض القيم بعد كل خطوة وجد أول قيمة خاطئة'],
        ['Correct the line that produced it', 'صحّح السطر الذي أنتجها'],
        ['Test the same basket again, and a few others', 'اختبر السلة نفسها من جديد مع بضع سلال أخرى'],
      ],
      ['Without a repeatable case you cannot check anything. Without knowing the right answer you cannot tell which value is wrong. And without the last step you do not know whether the repair broke something else.', 'من دون حالة قابلة للتكرار لا يمكنك التحقق من شيء. ومن دون معرفة الجواب الصحيح لا تعرف أي قيمة خاطئة. ومن دون الخطوة الأخيرة لا تعرف هل أفسد الإصلاح شيئًا آخر.'],
    ),
    check: [
      mcq(['Python prints this message. What do you do first?', 'طبعت بايثون هذه الرسالة. ماذا تفعل أولًا؟'], [
        yes(['Look at line 7 and ask where `price` should have been created', 'أنظر إلى السطر 7 وأسأل أين كان يجب إنشاء `price`'], ['The last line says **what** is wrong, the lines above say **where**. Two facts in three seconds.', 'السطر الأخير يقول **ما** الخطأ، والأسطر التي فوقه تقول **أين**. معلومتان في ثلاث ثوانٍ.']),
        no(['Rewrite the program from the beginning', 'أعيد كتابة البرنامج من البداية'], ['One name is missing. The rest may be perfectly fine.', 'ينقص اسم واحد فقط، وقد يكون الباقي سليمًا تمامًا.']),
        no(['Run it again and hope', 'أشغّله من جديد وأتمنى الأفضل'], ['The same program with the same input does the same thing.', 'البرنامج نفسه مع الإدخال نفسه يفعل الشيء نفسه.']),
      ], 'text', `
Traceback (most recent call last):
  File "shop.py", line 7, in <module>
    total = price * quantity
            ^^^^^
NameError: name 'price' is not defined
`),
      mcq(['You changed five things at once, and now the program works. Why is that not ideal?', 'غيّرت خمسة أشياء دفعة واحدة وصار البرنامج يعمل. لماذا ليس هذا مثاليًا؟'], [
        yes(['You do not know which change helped, or whether another one did harm', 'لا تعرف أي تغيير أفاد، ولا هل أضرّ غيره'], ['Change one thing, test, then the next. It feels slower and is usually faster.', 'غيّر شيئًا واحدًا واختبر ثم انتقل إلى التالي. يبدو أبطأ لكنه أسرع غالبًا.']),
        no(['A program may only be changed once a day', 'لا يجوز تغيير البرنامج إلا مرة في اليوم'], ['There is no such rule. Change it as often as you like.', 'لا توجد قاعدة كهذه. غيّره كما تشاء.']),
      ]),
    ],
    src: ['m-debug', 'py-errors-doc'],
  },

  'f-ide': {
    def: ['An IDE (integrated development environment) is a program for writing programs: editor, run button, error hints and debugger in one window.', 'بيئة التطوير المتكاملة (IDE) برنامج لكتابة البرامج يجمع في نافذة واحدة: محررًا، وزر تشغيل، وتنبيهات للأخطاء، ومنقّحًا.'],
    analogy: [
      'You can build a chair on the kitchen floor with a hand saw. In a workshop it is easier: a steady bench, good light, every tool on the wall. The wood is the same, and so is the plan.',
      'يمكنك صنع كرسي على أرض المطبخ بمنشار يدوي. لكن الأمر أسهل في ورشة: طاولة ثابتة، وإضاءة جيدة، وكل أداة معلّقة على الجدار. الخشب نفسه والمخطط نفسه.',
    ],
    limit: [
      'A workbench does not warn you that you are about to saw in the wrong place. An IDE does: it underlines many mistakes while you are still typing.',
      'طاولة الورشة لا تحذّرك من أنك ستنشر في المكان الخطأ. أما بيئة التطوير فتفعل: تضع خطًا تحت أخطاء كثيرة بينما ما زلت تكتب.',
    ],
    tech: [
      ['The core is a text editor that knows the language. It colours the words, completes names, and shows mistakes as wavy lines. Around it you find the list of files, a button to run the program, a window for the output, and a debugger.', 'جوهرها محرر نصوص يعرف لغة البرمجة. يلوّن الكلمات، ويكمل الأسماء، ويُظهر الأخطاء بخطوط متموجة. وحوله قائمة الملفات، وزر لتشغيل البرنامج، ونافذة للإخراج، ومنقّح.'],
      ['Popular choices are **PyCharm** for Python, **IntelliJ IDEA** and **Eclipse** for Java, and **Visual Studio Code** for both. Strictly speaking, VS Code is an editor that becomes an IDE through extensions. Each of them can be used without paying.', 'من الخيارات الشائعة **PyCharm** لبايثون، و**IntelliJ IDEA** و**Eclipse** لجافا، و**Visual Studio Code** للغتين. وبدقة أكبر، VS Code محرر يتحول إلى بيئة تطوير بالإضافات. ويمكن استخدام كل منها دون دفع مال.'],
      ['The IDE does not run your code itself. When you press Run, it calls the same compiler or interpreter that you could start by hand. That is why a program works just as well without the IDE it was written in.', 'لا تشغّل بيئة التطوير شيفرتك بنفسها. عندما تضغط «تشغيل» تستدعي المترجم أو المفسّر نفسه الذي يمكنك تشغيله بيدك. لهذا يعمل البرنامج جيدًا حتى دون البيئة التي كُتب فيها.'],
    ],
    visual: 'ide',
    look: ['Press Run while the mistake is still there. Then repair it with the suggestion list and run again.', 'اضغط Run والخطأ ما زال موجودًا. ثم أصلحه من قائمة الاقتراحات وشغّل من جديد.'],
    example: [
      p('The playground on this site is a very small development environment. You can use it before you install anything.', 'المختبر في هذا الموقع بيئة تطوير صغيرة جدًا. يمكنك استخدامه قبل تثبيت أي شيء.'),
      table(
        [['Part', 'الجزء'], ['What it does for you', 'ماذا يفعل لك'], ['In the playground here', 'في المختبر هنا']],
        [['Editor with colours', 'محرر ملوّن'], ['Shows what kind of word each one is', 'يبيّن نوع كل كلمة'], ['yes', 'نعم']],
        [['Run button', 'زر التشغيل'], ['Starts the interpreter or compiler', 'يبدأ المفسّر أو المترجم'], ['yes', 'نعم']],
        [['Console', 'الطرفية'], ['Shows the output and error messages', 'تعرض الإخراج ورسائل الأخطاء'], ['yes', 'نعم']],
        [['Stepping line by line', 'التنفيذ سطرًا بعد سطر'], ['Shows every variable at every moment', 'يعرض كل متغيّر في كل لحظة'], ['yes', 'نعم']],
        [['Many files, completion, project tools', 'ملفات كثيرة وإكمال تلقائي وأدوات مشاريع'], ['Needed for larger programs', 'تلزم للبرامج الأكبر'], ['no, for that install an IDE', 'لا، ثبّت بيئة تطوير لذلك']],
      ),
    ],
    exercise: sort(
      ['Whose job is it?', 'مهمة مَن هذه؟'],
      [['The IDE', 'بيئة التطوير'], ['Compiler or interpreter', 'المترجم أو المفسّر'], ['You', 'أنت']],
      [
        [['Colouring the words', 'تلوين الكلمات'], 0, ['A service of the editor. It is not stored in the file.', 'خدمة من المحرر، ولا تُحفظ في الملف.']],
        [['Offering `print` when you type `pri`', 'اقتراح `print` عندما تكتب `pri`'], 0, ['Completion saves typing and prevents spelling mistakes.', 'الإكمال التلقائي يوفر الكتابة ويمنع الأخطاء الإملائية.']],
        [['Translating the code or carrying it out', 'ترجمة الشيفرة أو تنفيذها'], 1, ['The IDE only passes your file on to it.', 'بيئة التطوير تسلّمه ملفك فقط.']],
        [['Deciding what the program should do', 'تحديد ما يجب أن يفعله البرنامج'], 2, ['No tool can know what you want before you know it yourself.', 'لا تستطيع أي أداة معرفة ما تريده قبل أن تعرفه أنت.']],
        [['Checking whether the result is right', 'التأكد من صحة النتيجة'], 2, ['Tools can run tests, but somebody has to say what “right” means.', 'تستطيع الأدوات تشغيل الاختبارات، لكن على أحد أن يحدد معنى «صحيح».']],
      ],
    ),
    check: [
      mcq(['Can you write a Python program without an IDE?', 'هل يمكنك كتابة برنامج بايثون دون بيئة تطوير؟'], [
        yes(['Yes, any text editor and an installed Python are enough', 'نعم، يكفي أي محرر نصوص مع تثبيت بايثون'], ['A source file is only text. The IDE makes the work more comfortable, not possible.', 'ملف الشيفرة مجرد نص. بيئة التطوير تجعل العمل أريح، لكنها ليست ما يجعله ممكنًا.']),
        no(['No, the IDE translates the program', 'لا، لأن بيئة التطوير هي التي تترجم البرنامج'], ['That is done by the interpreter or compiler, which the IDE merely calls.', 'يقوم بذلك المفسّر أو المترجم، وما على البيئة إلا استدعاؤه.']),
      ]),
      mcq(['The IDE draws a red wavy line under a word. What does that tell you?', 'رسمت بيئة التطوير خطًا أحمر متموجًا تحت كلمة. ماذا يعني ذلك؟'], [
        no(['The program is broken for good', 'تعطّل البرنامج نهائيًا'], ['Nothing has run yet. It is a hint while you write.', 'لم يُنفَّذ شيء بعد. هذه إشارة أثناء الكتابة.']),
        yes(['Something looks wrong there, so read the hint', 'يبدو أن هناك خطأ، فاقرأ التنبيه'], ['Move the pointer onto it and the IDE explains. Sometimes the cause lies further up, for example when a bracket was never closed.', 'ضع المؤشر فوقه وستشرح لك البيئة. وأحيانًا يكون السبب في سطر أعلى، مثلًا عند قوس لم يُغلق.']),
        no(['You must install something', 'عليك تثبيت شيء ما'], ['Sometimes that is the reason, for example with a missing library. The hint would say so.', 'قد يكون هذا هو السبب أحيانًا، كما في حالة مكتبة ناقصة، وسيذكر التنبيه ذلك.']),
      ]),
    ],
    src: ['m-ide', 'm-debug'],
  },

  'f-runtime': {
    def: ['Runtime has two meanings: the time while a program is running, and the software that supports it during that time.', 'لكلمة runtime معنيان: الوقت الذي يعمل فيه البرنامج، والبرمجيات التي تدعمه خلال ذلك الوقت.'],
    analogy: [
      'In a theatre the audience sees the actors. Behind the stage a crew moves the scenery, switches the lights and hands over the props. Your program is the actor, and the runtime is the crew.',
      'في المسرح يرى الجمهور الممثلين. ووراء الستار فريق يحرّك الديكور ويشغّل الأضواء ويسلّم الأدوات. برنامجك هو الممثل، وبيئة التشغيل هي ذلك الفريق.',
    ],
    limit: [
      'An actor could still perform if the crew stayed at home. A Java or Python program could not even begin without its runtime.',
      'يستطيع الممثل أن يؤدي دوره ولو غاب الفريق. أما برنامج جافا أو بايثون فلا يستطيع حتى أن يبدأ دون بيئة تشغيله.',
    ],
    tech: [
      ['**The time.** “An error at run time” means that it happened while the program was working. The opposite is “compile time”: the mistake was found during translation, before anything ran.', '**الوقت.** «خطأ في وقت التشغيل (run time)» يعني أنه حدث أثناء عمل البرنامج. ويقابله «وقت الترجمة (compile time)»: أي اكتُشف الخطأ أثناء الترجمة قبل تنفيذ أي شيء.'],
      ['**The software.** For Java it is the [[jvm|JVM]] with its standard library. For Python it is the interpreter, usually CPython. It finds memory for your values, frees it when nobody needs them any more, talks to the operating system, and reports errors with their line numbers.', '**البرمجيات.** في جافا هي [[jvm|JVM]] مع مكتبتها القياسية، وفي بايثون هي المفسّر، وغالبًا CPython. تجد مكانًا في الذاكرة لقيمك، وتحرره عندما لا يعود أحد يحتاجها، وتخاطب نظام التشغيل، وتبلّغ عن الأخطاء مع أرقام أسطرها.'],
      ['The runtime also explains why the same program can work on Windows, macOS and Linux. Each system has its own version of the runtime, and they all understand the same program.', 'وتفسّر بيئة التشغيل أيضًا كيف يعمل البرنامج نفسه على ويندوز وماك ولينكس: لكل نظام نسخته من بيئة التشغيل، وكلها تفهم البرنامج نفسه.'],
    ],
    visual: 'runtime',
    look: ['Tap the four jobs. Then switch between Java, Python and a web page: the jobs stay, the crew changes.', 'اضغط على المهام الأربع. ثم انتقل بين جافا وبايثون وصفحة الويب: المهام نفسها والفريق يتغير.'],
    example: [
      p('The compiler has no objection to this Java program. The problem shows itself only at run time:', 'ليس للمترجم أي اعتراض على برنامج جافا هذا. لا تظهر المشكلة إلا في وقت التشغيل:'),
      java(`
public class Main {
    public static void main(String[] args) {
        int people = 0;
        System.out.println("Sharing the bill");
        System.out.println(90 / people);
    }
}
`, 'Sharing the bill', {
        err: 'java.lang.ArithmeticException: / by zero',
        notes: {
          3: ['A whole number, as promised. The compiler is satisfied; it does not think about what 0 means here.', 'عدد صحيح كما وُعد. المترجم راضٍ، ولا يفكر في معنى 0 هنا.'],
          5: ['Only now, while running, does the division by zero happen. The JVM stops the program and reports it.', 'الآن فقط، أثناء التشغيل، تحدث القسمة على صفر، فتوقف JVM البرنامج وتبلّغ عن ذلك.'],
        },
      }),
      p('Compare this with the compiler lesson. There, not a single line was carried out. Here the first message appears, and then the runtime steps in.', 'قارن هذا بدرس المترجم. هناك لم يُنفَّذ أي سطر، أما هنا فتظهر الرسالة الأولى ثم تتدخل بيئة التشغيل.'),
    ],
    exercise: sort(
      ['When is the mistake noticed?', 'متى يُكتشف الخطأ؟'],
      [['At compile time', 'وقت الترجمة'], ['At run time', 'وقت التشغيل']],
      [
        [['Java: a semicolon is missing', 'جافا: فاصلة منقوطة ناقصة'], 0, ['Broken grammar is found while translating.', 'تُكتشف مخالفة القواعد أثناء الترجمة.']],
        [['Java: text is stored in an `int`', 'جافا: تخزين نص في `int`'], 0, ['The compiler checks the types before anything runs.', 'يفحص المترجم الأنواع قبل تنفيذ أي شيء.']],
        [['A user types 0 and the program divides by it', 'يكتب المستخدم 0 فيقسم البرنامج عليه'], 1, ['Nobody could know beforehand what the user would type.', 'لا يمكن لأحد أن يعرف مسبقًا ما سيكتبه المستخدم.']],
        [['The file to be opened no longer exists', 'الملف المطلوب فتحه لم يعد موجودًا'], 1, ['It depends on the computer and the moment, not on the code.', 'يعتمد ذلك على الحاسوب واللحظة لا على الشيفرة.']],
      ],
    ),
    check: [
      mcq(['You send your friend the file `game.py`. There is no Python on their computer. What happens?', 'أرسلت إلى صديق الملف `game.py` ولا توجد بايثون على حاسوبه. ماذا يحدث؟'], [
        no(['It runs, only more slowly', 'يعمل لكن أبطأ'], ['Nothing on that computer knows what to do with the text in the file.', 'لا يوجد على ذلك الحاسوب ما يعرف التعامل مع النص الذي في الملف.']),
        yes(['It cannot run: the runtime is missing', 'لا يمكن أن يعمل، فبيئة التشغيل ناقصة'], ['Your friend installs Python, or you use a tool that packs your program together with a Python.', 'إما أن يثبّت صديقك بايثون، أو تستخدم أداة تحزم برنامجك مع نسخة من بايثون.']),
        no(['The IDE runs it', 'تشغّله بيئة التطوير'], ['An IDE also needs an installed Python to do that.', 'تحتاج بيئة التطوير أيضًا إلى بايثون مثبّتة لتفعل ذلك.']),
      ]),
      mcq(['Java’s old slogan is “Write once, run anywhere”. What makes it possible?', 'شعار جافا القديم هو «اكتب مرة واحدة وشغّل في أي مكان». ما الذي يجعل ذلك ممكنًا؟'], [
        no(['All processors understand Java', 'لأن كل المعالجات تفهم جافا'], ['No processor understands Java. Each one knows only its own machine code.', 'لا يفهم أي معالج جافا، فكل معالج يعرف لغة الآلة الخاصة به فقط.']),
        yes(['Every system has its own JVM, and all of them understand the same bytecode', 'لأن لكل نظام JVM خاصة به، وكلها تفهم البايت كود نفسه'], ['The differences between the systems are the JVM’s problem, not yours. At least most of the time.', 'الاختلافات بين الأنظمة مشكلة JVM لا مشكلتك، على الأقل في معظم الأحيان.']),
      ]),
    ],
    src: ['ja-jvmtools', 'ja-jvms', 'py-glossary'],
  },
} satisfies ConceptFile;
