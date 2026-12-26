import { type LessonFile, adv, bug, ex, fill, h, like, mcq, no, ol, order, p, predict, py, reveal, sort, table, text, tip, trace, vis, warn, write, yes } from '../dsl.ts';

export default {
  'py-errors': {
    goal: ['You will tell the three kinds of errors apart, read a traceback from bottom to top, and know where to start looking.', 'ستميّز بين أنواع الأخطاء الثلاثة، وتقرأ رسالة التتبع من الأسفل إلى الأعلى، وتعرف من أين تبدأ البحث.'],
    blocks: [
      p('Errors are a normal part of programming. Professionals see dozens every day. What sets them apart is that they read the message calmly. Three kinds are worth telling apart, because each is found in a different way.', 'الأخطاء جزء طبيعي من البرمجة. يرى المحترفون العشرات منها كل يوم، وما يميزهم أنهم يقرؤون الرسالة بهدوء. هناك ثلاثة أنواع يستحق التمييز بينها لأن كلًّا منها يُكتشف بطريقة مختلفة.'),
      h('Syntax errors', 'الأخطاء النحوية'),
      p('Python cannot read the text because it breaks the grammar of the language: a missing colon, an open bracket. It notices this **before** the first line runs. So nothing at all is printed, not even by correct lines above.', 'لا تستطيع بايثون قراءة النص لأنه يخالف قواعد اللغة: نقطتان ناقصتان أو قوس مفتوح. تلاحظ ذلك **قبل** تنفيذ السطر الأول، فلا يُطبع شيء إطلاقًا حتى من الأسطر الصحيحة التي قبله.'),
      py(`
print("Start")
if 5 > 3
    print("yes")
`, '', {
        err: "SyntaxError: expected ':'",
        notes: {
          1: ['A correct line, and still “Start” never appears.', 'سطر صحيح، ومع ذلك لا تظهر “Start” أبدًا.'],
          2: ['The colon is missing at the end.', 'النقطتان ناقصتان في نهاية السطر.'],
        },
      }),
      tip('If the line in the message looks perfect, look at the lines **above** it: sometimes Python notices a mistake only when it reads on. Older versions did this with forgotten brackets. Since 3.10 Python names the line in which the bracket was opened.', 'إذا بدا السطر المذكور في الرسالة سليمًا فانظر إلى الأسطر التي **قبله**، فأحيانًا لا تلاحظ بايثون الخطأ إلا عندما تتابع القراءة. كانت النسخ القديمة تفعل ذلك مع الأقواس المنسية، أما منذ 3.10 فتذكر بايثون السطر الذي فُتح فيه القوس.'),

      h('Runtime errors', 'أخطاء وقت التشغيل'),
      p('The grammar is right, but while the program runs something turns out to be impossible: dividing by zero, a position that does not exist. Everything before it has already been carried out. Such an error is called an [[exception|exception]].', 'القواعد سليمة، لكن أثناء التشغيل يتبين أن شيئًا ما مستحيل: قسمة على صفر أو موضع غير موجود. وكل ما قبله قد نُفِّذ بالفعل. يسمى هذا الخطأ [[exception|استثناءً (exception)]].'),
      py(`
def share(total, people):
    return total / people

print("Calculating")
print(share(100, 0))
`, 'Calculating', { err: 'ZeroDivisionError: division by zero' }),
      p('Together with the error, Python prints a [[traceback|traceback]]: the path that led there. For the program above it looks like this:', 'ومع الخطأ تطبع بايثون [[traceback|رسالة التتبع (traceback)]]: الطريق الذي أدى إليه. وللبرنامج السابق تبدو هكذا:'),
      text(`Traceback (most recent call last):
  File "main.py", line 5, in <module>
    print(share(100, 0))
          ~~~~~^^^^^^^^
  File "main.py", line 2, in share
    return total / people
           ~~~~~~^~~~~~~~
ZeroDivisionError: division by zero`),
      p('Read it **from the bottom up**:', 'اقرأها **من الأسفل إلى الأعلى**:'),
      ol(
        ['The last line says **what** happened: a kind of error and an explanation.', 'السطر الأخير يقول **ماذا** حدث: نوع الخطأ وشرحه.'],
        ['The block above says **where**: line 2, in the function `share`. The signs `~~~^~~~` mark the exact spot.', 'الجزء الذي فوقه يقول **أين**: السطر 2 في الدالة `share`. وتحدد العلامات `~~~^~~~` المكان بالضبط.'],
        ['Further up is **how we got there**: line 5 called `share`, and the 0 came from there. That is where the real cause lies.', 'وفوقه **كيف وصلنا إلى هناك**: السطر 5 استدعى `share`، ومنه جاء الصفر. هناك يكمن السبب الحقيقي.'],
      ),
      table(
        [['Exception', 'الاستثناء'], ['Usual cause', 'السبب المعتاد']],
        ['NameError', ['typing mistake in a name, or used too early', 'خطأ في كتابة اسم أو استخدامه قبل تعريفه']],
        ['TypeError', ['wrong type: text + number, wrong number of arguments', 'نوع خاطئ: نص + عدد، أو عدد وسائط غير صحيح']],
        ['ValueError', ['right type, impossible content: `int("abc")`', 'النوع صحيح والمحتوى مستحيل: `int("abc")`']],
        ['IndexError', ['position outside the list', 'موضع خارج القائمة']],
        ['KeyError', ['key not in the dictionary', 'مفتاح غير موجود في القاموس']],
        ['AttributeError', ['the value has no such method: `(5).upper()`', 'القيمة ليست لديها هذه الدالة: `(5).upper()`']],
        ['FileNotFoundError', ['file missing, or the wrong folder', 'الملف غير موجود أو المجلد خاطئ']],
      ),

      h('Logical errors', 'الأخطاء المنطقية'),
      p('The hardest kind: the program runs, there is no message, and the result is wrong. Python did exactly what you wrote, only not what you meant.', 'أصعب الأنواع: يعمل البرنامج دون أي رسالة لكن النتيجة خاطئة. فعلت بايثون ما كتبته بالضبط، لكن ليس ما قصدته.'),
      ex(bug('python', ['The average of 4, 6 and 8 is 6.0. This program says 18.0 / 2 = 9.0. No error message will help you. Where is the mistake?', 'متوسط 4 و6 و8 هو 6.0، لكن هذا البرنامج يقول 9.0 أي 18 / 2. لن تساعدك أي رسالة خطأ. أين الخطأ؟'], `
numbers = [4, 6, 8]
total = sum(numbers)
average = total / 2
print(average)
`, 3, 'average = total / len(numbers)', '6.0', ['Somebody had tested the program with two numbers and written a fixed 2. `len(numbers)` is right for every length.', 'جُرّب البرنامج بعددين وكُتب فيه العدد 2 ثابتًا. أما `len(numbers)` فصحيحة لأي طول.'])),
      p('The only remedy is checking: work out a small case by hand, compare, and print intermediate values until you find the first wrong one.', 'العلاج الوحيد هو التحقق: احسب حالة صغيرة بيدك، وقارن، واطبع القيم الوسيطة حتى تجد أول قيمة خاطئة.'),
      ex(sort(
        ['What kind of error is it?', 'ما نوع هذا الخطأ؟'],
        [['Syntax', 'نحوي'], ['Runtime', 'وقت التشغيل'], ['Logical', 'منطقي']],
        [
          ['print("Hi"', 0, ['The bracket is never closed. Python cannot even start.', 'القوس لم يُغلق، فلا تستطيع بايثون البدء أصلًا.']],
          ['int("ten")', 1, ['Perfectly written, but the text cannot be turned into a number.', 'مكتوب بشكل سليم، لكن لا يمكن تحويل النص إلى عدد.']],
          [['A discount is added instead of subtracted', 'خصم يُضاف بدل أن يُطرح'], 2, ['The program runs and produces wrong prices.', 'يعمل البرنامج وينتج أسعارًا خاطئة.']],
          ['[1, 2, 3][7]', 1, ['An IndexError, as soon as this line is reached.', 'خطأ IndexError عند الوصول إلى هذا السطر.']],
          ['for i in range(5) print(i)', 0, ['A colon is missing.', 'النقطتان ناقصتان.']],
          [['A loop leaves out the last customer', 'حلقة تتجاهل آخر زبون'], 2, ['Off by one, and nobody reports it.', 'خطأ بمقدار واحد ولا أحد يبلغ عنه.']],
        ],
      )),
    ],
    check: [
      mcq(['A program prints “Step 1” and “Step 2” and then stops with an error in line 9. What can you conclude?', 'طبع برنامج “Step 1” و“Step 2” ثم توقف بخطأ في السطر 9. ماذا تستنتج؟'], [
        no(['It is a syntax error', 'هذا خطأ نحوي'], ['Then nothing at all would have been printed.', 'لو كان كذلك لما طُبع شيء إطلاقًا.']),
        yes(['It is a runtime error, and everything before it worked', 'هذا خطأ وقت التشغيل، وكل ما قبله نُفِّذ'], ['The output is a trail that shows how far the program got.', 'الإخراج أثر يبيّن إلى أين وصل البرنامج.']),
        no(['The first two steps are certainly right', 'الخطوتان الأوليان صحيحتان بالتأكيد'], ['They ran. Whether their results are right is another question; perhaps the cause lies there.', 'لقد نُفِّذتا. أما صحة نتائجهما فسؤال آخر، وربما يكون السبب فيهما.']),
      ]),
      mcq(['Which line of a traceback do you read first?', 'أي سطر من رسالة التتبع تقرأ أولًا؟'], [
        no(['The first', 'الأول'], ['It is always the same sentence.', 'هو دائمًا الجملة نفسها.']),
        yes(['The last', 'الأخير'], ['It names the kind of error and explains it. After that you go upwards.', 'يذكر نوع الخطأ ويشرحه، ثم تصعد إلى الأعلى.']),
        no(['None, it is only for experts', 'لا شيء، فهي للخبراء فقط'], ['It is the most honest help you will get.', 'هي أصدق مساعدة ستحصل عليها.']),
      ]),
      mcq(['`"5" + 5` leads to which exception?', 'إلى أي استثناء يؤدي `"5" + 5`؟'], [
        yes('TypeError', ['The types do not go together, whatever the content is.', 'النوعان لا يتوافقان مهما كان المحتوى.']),
        no('ValueError', ['That would be right type, wrong content, as in `int("five")`.', 'هذا عندما يكون النوع صحيحًا والمحتوى خاطئًا مثل `int("five")`.']),
        no('SyntaxError', ['The grammar is fine: something plus something.', 'القواعد سليمة: شيء زائد شيء.']),
      ]),
    ],
    src: ['py-errors-doc', 'm-debug'],
  },

  'py-try': {
    goal: ['You will write programs that expect trouble: they catch an error, react sensibly, and carry on.', 'ستكتب برامج تتوقع المشاكل: تلتقط الخطأ وتتصرف بعقلانية ثم تكمل.'],
    blocks: [
      h('try', 'try'),
      p('Some errors are not your fault. A user types “abc” instead of a number, a file has been deleted, the internet is down. You cannot prevent this, but you can be ready for it. Put the risky lines in a `try` block. If they work, everything goes on normally.', 'بعض الأخطاء ليست ذنبك. يكتب المستخدم “abc” بدل عدد، أو يُحذف ملف، أو ينقطع الإنترنت. لا يمكنك منع ذلك، لكن يمكنك الاستعداد له. ضع الأسطر الخطرة في كتلة `try`، فإن نجحت استمر كل شيء كالمعتاد.'),

      h('except', 'except'),
      p('If a line in the `try` block fails, Python skips the rest of the block and looks for an `except` that fits the kind of error. The program does not crash.', 'إذا فشل سطر داخل كتلة `try` تتجاوز بايثون بقية الكتلة وتبحث عن `except` تناسب نوع الخطأ، فلا ينهار البرنامج.'),
      trace('py-try', 'python', `
def read_age(text):
    try:
        age = int(text)
        print("Age:", age)
    except ValueError:
        print("Not a number:", text)

read_age("20")
read_age("abc")
print("Still running")
`, {
        notes: {
          3: ['The risky line. With "20" it works, with "abc" it does not.', 'السطر الخطر. ينجح مع "20" ويفشل مع "abc".'],
          4: ['Reached only if the line above succeeded.', 'لا يُصل إليه إلا إذا نجح السطر السابق.'],
          5: ['Only responsible for this one kind of error.', 'مسؤولة عن هذا النوع من الأخطاء فقط.'],
          10: ['The program has survived the mistake.', 'نجا البرنامج من الخطأ.'],
        },
      }),
      vis('error-py'),
      p('One `try` can have several `except` blocks, each for its own kind. With `as` you get hold of the error object and can show its message:', 'يمكن أن تكون لـ `try` واحدة عدة كتل `except`، لكل نوع كتلة. وباستخدام `as` تحصل على كائن الخطأ وتستطيع عرض رسالته:'),
      py(`
def divide(a, b):
    try:
        print(int(a) / int(b))
    except ValueError as error:
        print("Please type numbers.", error)
    except ZeroDivisionError:
        print("Dividing by zero is impossible.")

divide("10", "4")
divide("10", "x")
divide("10", "0")
`, "2.5\nPlease type numbers. invalid literal for int() with base 10: 'x'\nDividing by zero is impossible."),
      warn('Do not write a bare `except:`, and do not leave the block empty. Then every error disappears without a trace, including your own typing mistakes, and you will search for hours. Catch only what you can really deal with.', 'لا تكتب `except:` وحدها ولا تترك الكتلة فارغة، فعندها يختفي كل خطأ دون أثر، حتى أخطاؤك الإملائية، وستبحث لساعات. التقط فقط ما تستطيع التعامل معه فعلًا.'),
      ex(write('python', ['Keep asking until the user types a whole number. The user types `ten`, then `10`.', 'استمر في السؤال حتى يكتب المستخدم عددًا صحيحًا. سيكتب `ten` ثم `10`.'], `
while True:
    text = input("Number: ")
    number = int(text)
    break
print("Double:", number * 2)
`, `
while True:
    text = input("Number: ")
    try:
        number = int(text)
        break
    except ValueError:
        print("Please use digits.")
print("Double:", number * 2)
`, 'Number: ‹ten›\nPlease use digits.\nNumber: ‹10›\nDouble: 20', ['Put `int(text)` and `break` in the `try` block. In the `except` block print `Please use digits.`', 'ضع `int(text)` و`break` داخل كتلة `try`، واطبع `Please use digits.` في كتلة `except`.'], ['If the conversion fails, `break` is skipped and the loop asks again. If it works, `break` leaves the loop. This little pattern is in almost every program that talks to people.', 'إذا فشل التحويل يُتجاوز `break` فتسأل الحلقة من جديد، وإذا نجح تخرج `break` من الحلقة. هذا النمط الصغير موجود في كل برنامج تقريبًا يخاطب الناس.'], ['ten', '10'])),

      h('finally', 'finally'),
      p('A `finally` block runs **in every case**: with an error, without one, even after a `return`. It is the place for tidying up, such as closing a connection.', 'كتلة `finally` تُنفَّذ **في كل الأحوال**: مع الخطأ ودونه، وحتى بعد `return`. هي مكان الترتيب والتنظيف، مثل إغلاق اتصال.'),
      py(`
def work(x):
    try:
        print("open")
        print(10 / x)
    except ZeroDivisionError:
        print("cannot divide")
    finally:
        print("close")

work(5)
work(0)
`, 'open\n2.0\nclose\nopen\ncannot divide\nclose', { notes: { 8: ['Appears both times.', 'تظهر في المرتين.'] } }),
      like('A cook who burns the soup still has to switch off the stove. `try` is the cooking, `except` is what you do about the burnt soup, `finally` is switching off the stove.', 'الطباخ الذي احترق حساؤه عليه أن يطفئ الموقد في كل الأحوال. `try` هي الطبخ، و`except` هي ما تفعله بالحساء المحترق، و`finally` هي إطفاء الموقد.'),
      adv('There is also `else`: it runs only if the `try` block had no error. Order: `try`, `except`, `else`, `finally`.', 'توجد أيضًا `else`: تُنفَّذ فقط إذا لم يحدث خطأ في كتلة `try`. الترتيب: `try` ثم `except` ثم `else` ثم `finally`.'),

      h('raise', 'raise'),
      p('You can also report an error yourself. If somebody hands your function a nonsensical value, it is better to say so loudly than to go on calculating with it.', 'يمكنك أيضًا الإبلاغ عن خطأ بنفسك. إذا مرّر أحدهم إلى دالتك قيمة بلا معنى فالأفضل أن تعلن ذلك بوضوح بدل متابعة الحساب بها.'),
      py(`
def set_age(age):
    if age < 0:
        raise ValueError(f"Age cannot be negative: {age}")
    return age

print(set_age(20))
print(set_age(-3))
`, '20', {
        err: 'ValueError: Age cannot be negative: -3',
        notes: { 3: ['Creates the exception and ends the function at once. The caller can catch it or not.', 'تنشئ الاستثناء وتنهي الدالة فورًا، وللمستدعي أن يلتقطه أو لا.'] },
      }),
      p('The benefit: the error appears where it was caused, and not three functions later in a place that has nothing to do with it.', 'الفائدة: يظهر الخطأ حيث حدث سببه، لا بعد ثلاث دوال في مكان لا علاقة له به.'),
      reveal(['Can I invent my own kinds of errors?', 'هل يمكنني ابتكار أنواع أخطاء خاصة بي؟'], ['Yes: `class NotEnoughMoney(Exception): pass`. After that you can write `raise NotEnoughMoney("5 euros short")` and catch exactly this kind. You will understand the line after module 12 on classes.', 'نعم: `class NotEnoughMoney(Exception): pass`. بعدها يمكنك كتابة `raise NotEnoughMoney("5 euros short")` والتقاط هذا النوع بالذات. ستفهم هذا السطر بعد الوحدة 12 عن الأصناف.']),
    ],
    check: [
      predict('python', `
try:
    print("A")
    x = int("two")
    print("B")
except ValueError:
    print("C")
finally:
    print("D")
`, 'A\nC\nD', ['After the failure in line 3, B is skipped. The matching `except` runs, and `finally` comes in any case.', 'بعد الفشل في السطر 3 تُتجاوز B، ثم تُنفَّذ `except` المناسبة، و`finally` تأتي في كل الأحوال.']),
      order(['Rebuild the program. It tries to turn a text into a number, takes 0 if that fails, and prints “checked” in any case.', 'أعد بناء البرنامج: يحاول تحويل نص إلى عدد، ويأخذ 0 إن فشل ذلك، ويطبع «checked» في كل الأحوال.'], ['try:', '    number = int("7")', 'except ValueError:', '    number = 0', 'finally:', '    print("checked")'], ['The attempt comes first, then the plan for trouble, and tidying up at the very end.', 'المحاولة أولًا، ثم خطة التعامل مع المشكلة، والترتيب في النهاية.'], 'python', 'checked'),
      fill('python', ['A bank must refuse to pay out more than there is. Report it as an error and catch it below.', 'يجب أن يرفض البنك صرف أكثر من الموجود. أبلغ عنه كخطأ والتقطه في الأسفل.'], `
def withdraw(balance, amount):
    if amount > balance:
        ⟦0⟧ ValueError("Not enough money")
    return balance - amount

try:
    print(withdraw(50, 80))
⟦1⟧ ValueError as error:
    print("Refused:", error)
`, [
        ['raise', ['`raise` triggers the error. `return` would hand it back like an ordinary value.', '`raise` تطلق الخطأ. أما `return` فستعيده كقيمة عادية.']],
        ['except', ['Catches exactly this kind of error.', 'تلتقط هذا النوع من الأخطاء بالذات.']],
      ], 'Refused: Not enough money'),
    ],
    src: ['py-errors-doc'],
  },
} satisfies LessonFile;
