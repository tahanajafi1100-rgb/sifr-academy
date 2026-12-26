import { type LessonFile, adv, bug, ex, fill, h, like, mcq, no, order, p, predict, py, reveal, tip, trace, ul, vis, warn, write, yes } from '../dsl.ts';

export default {
  'py-functions': {
    goal: ['You will give a name to a piece of work, hand it values, and get a result back. From here on your programs are built from parts.', 'ستعطي اسمًا لجزء من العمل، وتسلّمه قيمًا، وتستلم منه نتيجة. من هنا تصبح برامجك مبنية من أجزاء.'],
    blocks: [
      h('Defining functions', 'تعريف الدوال'),
      p('You have used functions that others wrote: `print`, `len`, `int`. Now you write your own. A [[function|function]] is a piece of code with a name. You define it once and use it as often as you like.', 'استخدمت حتى الآن دوال كتبها غيرك مثل `print` و`len` و`int`. والآن ستكتب دوالك بنفسك. [[function|الدالة]] جزء من الشيفرة له اسم، تعرّفه مرة واحدة وتستخدمه كما تشاء.'),
      trace('py-function', 'python', `
def greet():
    print("Good morning!")
    print("Coffee is ready.")

greet()
print("---")
greet()
`, {
        notes: {
          1: ['`def` means “define”. Python remembers the name and the block below it, but does not run the block yet.', '`def` تعني «عرّف». تتذكر بايثون الاسم والكتلة التي تحته، لكنها لا تنفّذ الكتلة بعد.'],
          5: ['The round brackets **call** the function. Only now does its block run.', 'القوسان **يستدعيان** الدالة، والآن فقط تُنفَّذ كتلتها.'],
          7: ['The same work a second time, for the price of one line.', 'العمل نفسه مرة ثانية بسطر واحد.'],
        },
      }),
      p('Why go to this trouble? Three reasons that become more important the longer your programs get:', 'لماذا كل هذا؟ لثلاثة أسباب تزداد أهمية كلما طالت برامجك:'),
      ul(
        ['**No copies.** If something has to change, you change it in one place.', '**بلا نسخ مكررة.** إذا وجب تغيير شيء فإنك تغيّره في مكان واحد.'],
        ['**Names instead of details.** `send_reminder()` can be understood without reading how it works.', '**أسماء بدل التفاصيل.** يُفهم `send_reminder()` دون قراءة كيف يعمل.'],
        ['**Easy to test.** A small part can be tried out alone.', '**سهولة الاختبار.** يمكن تجربة جزء صغير وحده.'],
      ),

      h('Parameters', 'المُعاملات (Parameters)'),
      p('A function becomes useful when it can work with different values. In the brackets of the definition you list names for the values it needs. These names are the [[parameter|parameters]].', 'تصبح الدالة مفيدة عندما تستطيع العمل مع قيم مختلفة. تكتب بين قوسي التعريف أسماء القيم التي تحتاجها، وهذه الأسماء هي [[parameter|المُعاملات (parameters)]].'),
      py(`
def greet(name, drink):
    print("Good morning,", name)
    print("Your", drink, "is ready.")

greet("Lina", "tea")
greet("Omar", "coffee")
`, 'Good morning, Lina\nYour tea is ready.\nGood morning, Omar\nYour coffee is ready.', {
        notes: {
          1: ['Two parameters. Inside the function they are ordinary variables.', 'مُعاملان. وهما داخل الدالة متغيران عاديان.'],
          5: ['For this call, `name` is "Lina" and `drink` is "tea".', 'في هذا الاستدعاء `name` هو "Lina" و`drink` هو "tea".'],
        },
      }),

      h('Arguments', 'الوسائط (Arguments)'),
      p('The values you hand over in the call are the [[argument|arguments]]. The parameter is the empty box in the plan; the argument is what you put into it. Normally the **order** decides which value goes where. You can also name them, and then the order does not matter:', 'القيم التي تسلّمها عند الاستدعاء هي [[argument|الوسائط (arguments)]]. المُعامل هو الصندوق الفارغ في المخطط، والوسيط هو ما تضعه فيه. عادة يحدد **الترتيب** أي قيمة تذهب إلى أين. ويمكنك أيضًا تسميتها فلا يعود الترتيب مهمًا:'),
      py(`
def trip(start, goal):
    print("From", start, "to", goal)

trip("Cairo", "Aswan")
trip("Aswan", "Cairo")
trip(goal="Aswan", start="Cairo")
`, 'From Cairo to Aswan\nFrom Aswan to Cairo\nFrom Cairo to Aswan', {
        notes: {
          4: ['By position: first to first, second to second.', 'حسب الموضع: الأول للأول والثاني للثاني.'],
          5: ['Other order, other meaning.', 'ترتيب مختلف ومعنى مختلف.'],
          6: ['By name. Longer, but nobody has to guess.', 'حسب الاسم. أطول، لكن لا أحد يحتاج إلى التخمين.'],
        },
      }),
      p('The number has to fit. Too few arguments is an error, and the message even tells you what is missing:', 'يجب أن يتطابق العدد. نقص الوسائط خطأ، وتخبرك الرسالة أيضًا بما ينقص:'),
      py(`
def trip(start, goal):
    print("From", start, "to", goal)

trip("Cairo")
`, '', { err: "TypeError: trip() missing 1 required positional argument: 'goal'" }),

      h('Return values', 'القيم المُعادة'),
      p('A function can not only do something, it can also **answer**. `return` hands a value back to the place of the call and ends the function at once.', 'الدالة لا تنفّذ عملًا فقط، بل تستطيع أن **تجيب** أيضًا. `return` تعيد قيمة إلى مكان الاستدعاء وتنهي الدالة فورًا.'),
      vis('function-py'),
      py(`
def area(width, height):
    return width * height

room = area(4, 5)
print(room)
print(area(2, 3) + area(1, 1))
`, '20\n7', {
        notes: {
          4: ['Think of the call as being replaced by its answer: `room = 20`.', 'تخيّل أن الاستدعاء يُستبدل بجوابه: `room = 20`.'],
          6: ['Therefore a call may stand anywhere a value may stand.', 'لذلك يمكن وضع الاستدعاء في أي مكان تصلح فيه قيمة.'],
        },
      }),
      warn('`print` shows something to **people**. `return` gives something to the **program**. A function that only prints its result cannot be used for further calculation: its answer is `None`, Python’s word for “nothing”.', '`print` تعرض شيئًا **للناس**، أما `return` فتعطي شيئًا **للبرنامج**. الدالة التي تطبع نتيجتها فقط لا يمكن استخدامها في حساب آخر، فجوابها `None` وهي كلمة بايثون التي تعني «لا شيء».'),
      ex(bug('python', ['The program should print 30, but it stops with a TypeError after printing 10. Which line is to blame?', 'يجب أن يطبع البرنامج 30 لكنه يطبع 10 ثم يتوقف بخطأ TypeError. أي سطر هو السبب؟'], `
def double(n):
    print(n * 2)

result = double(5) + 20
print(result)
`, 2, '    return n * 2', '30', ['`double` showed the 10 but gave nothing back, so line 4 tried to work out `None + 20`. With `return`, the call is worth 10.', 'عرضت `double` العدد 10 ولم تُعِد شيئًا، فحاول السطر 4 حساب `None + 20`. مع `return` تصبح قيمة الاستدعاء 10.'])),
      ex(order(
        ['Build a program that defines a function for the average and uses it.', 'ابنِ برنامجًا يعرّف دالة لحساب المتوسط ويستخدمها.'],
        ['def average(numbers):', '    total = sum(numbers)', '    return total / len(numbers)', 'marks = [80, 90, 100]', 'print(average(marks))'],
        ['Inside the function the sum has to be known before it can be divided. The call at the end needs both, the function and the marks, so both must exist by then. Which of the two is written first does not matter.', 'داخل الدالة يجب أن يُعرف المجموع قبل قسمته. والاستدعاء في النهاية يحتاج إلى الدالة وإلى الدرجات معًا، فيجب أن يكون كلاهما موجودًا قبله. أما أيهما يُكتب أولًا فلا يهم.'],
        'python', '90.0', [[3, 0, 1, 2, 4]],
      )),
      ex(write('python', ['Write a function `is_even(n)` that returns `True` for even numbers and `False` for odd ones.', 'اكتب دالة `is_even(n)` تعيد `True` للأعداد الزوجية و`False` للفردية.'], `
def is_even(n):
    return n

print(is_even(4))
print(is_even(7))
`, `
def is_even(n):
    return n % 2 == 0

print(is_even(4))
print(is_even(7))
`, 'True\nFalse', ['A comparison is already `True` or `False`. You can return it directly.', 'المقارنة نفسها `True` أو `False`، ويمكنك إعادتها مباشرة.'], ['`n % 2 == 0` is the answer itself. There is no need for `if … return True else return False`.', '`n % 2 == 0` هي الجواب نفسه، ولا حاجة إلى `if … return True else return False`.'])),
      tip('A text right below the `def` line, in three quotation marks, describes the function. Editors show it as help: `"""Return the area in square metres."""`. It is called a docstring.', 'النص المكتوب مباشرة تحت سطر `def` بين ثلاث علامات اقتباس يصف الدالة، وتعرضه المحررات كمساعدة: `"""Return the area in square metres."""`. يسمى docstring.'),
    ],
    check: [
      predict('python', `
def add_one(x):
    return x + 1

print(add_one(add_one(5)))
`, '7', ['From the inside out: `add_one(5)` is 6, then `add_one(6)` is 7.', 'من الداخل إلى الخارج: `add_one(5)` تساوي 6، ثم `add_one(6)` تساوي 7.']),
      mcq(['In `def pay(amount):` and `pay(50)`, what is `amount` and what is 50?', 'في `def pay(amount):` و`pay(50)`، ما هو `amount` وما هو 50؟'], [
        yes(['`amount` is the parameter, 50 the argument', '`amount` هو المُعامل و50 هو الوسيط'], ['The parameter is the name in the plan. The argument is the actual value of one call.', 'المُعامل هو الاسم في المخطط، والوسيط هو القيمة الفعلية في استدعاء معيّن.']),
        no(['`amount` is the argument, 50 the parameter', '`amount` هو الوسيط و50 هو المُعامل'], ['The other way round. A little help: **p**arameter as in **p**lan, **a**rgument as in **a**ctual value.', 'العكس هو الصحيح. تذكّر: المُعامل parameter في المخطط (plan)، والوسيط argument هو القيمة الفعلية (actual).']),
        no(['Both are return values', 'كلاهما قيمة مُعادة'], ['Return values travel out of the function, these travel in.', 'القيم المُعادة تخرج من الدالة، وهذه تدخل إليها.']),
      ]),
      predict('python', `
def check(n):
    if n > 10:
        return "big"
    return "small"

print(check(3))
print(check(30))
`, 'small\nbig', ['`return` ends the function immediately. With 30, the last line is never reached, so no `else` is needed.', '`return` تنهي الدالة فورًا. مع 30 لا يُصل إلى السطر الأخير، فلا حاجة إلى `else`.']),
    ],
    src: ['py-control', 'py-glossary'],
  },

  'py-scope': {
    goal: ['You will know where a name is valid, and give parameters a value of their own for when nothing is passed.', 'ستعرف أين يكون الاسم صالحًا، وتعطي المُعاملات قيمة خاصة بها عندما لا يُمرَّر شيء.'],
    blocks: [
      h('Scope', 'النطاق'),
      p('Every call of a function gets a workspace of its own. Variables created in it are **local**: they exist only there and vanish when the function ends. The area in which a name is valid is called its [[scope|scope]].', 'كل استدعاء لدالة يحصل على مساحة عمل خاصة به. المتغيرات التي تُنشأ فيها **محلية**: توجد هناك فقط وتختفي عند انتهاء الدالة. المنطقة التي يكون فيها الاسم صالحًا تسمى [[scope|النطاق (scope)]].'),
      py(`
def bake():
    flavor = "chocolate"
    print("Baking:", flavor)

bake()
print(flavor)
`, 'Baking: chocolate', {
        err: "NameError: name 'flavor' is not defined",
        notes: { 6: ['Outside, nobody knows `flavor`. It went away with the workspace.', 'في الخارج لا أحد يعرف `flavor`، فقد اختفت مع مساحة العمل.'] },
      }),
      p('In the other direction it works: a function can **read** names from outside. Python looks first in the function itself and then further out.', 'وفي الاتجاه الآخر يعمل الأمر: تستطيع الدالة **قراءة** الأسماء من الخارج. تبحث بايثون أولًا داخل الدالة نفسها ثم إلى الخارج.'),
      vis('scope'),
      p('What happens if the same name exists inside and outside? They are two separate variables. An assignment within a function always creates a local one:', 'ماذا يحدث إذا وُجد الاسم نفسه في الداخل والخارج؟ يكونان متغيرين منفصلين. الإسناد داخل الدالة ينشئ دائمًا متغيرًا محليًا:'),
      trace('py-scope', 'python', `
level = 1

def play():
    level = 5
    print("inside:", level)

play()
print("outside:", level)
`, {
        notes: {
          4: ['A new, local `level`. The outer one is not touched.', '`level` جديد محلي. لا يُمس الخارجي.'],
          7: ['Watch: a second workspace opens.', 'لاحظ: تُفتح مساحة عمل ثانية.'],
          8: ['The local variable is gone, the outer one is unchanged.', 'اختفى المتغير المحلي وبقي الخارجي كما هو.'],
        },
      }),
      like('A hotel room has its own minibar. What you take out of it does not change the minibar next door, even though both are called “minibar”.', 'لكل غرفة في الفندق ثلاجة صغيرة خاصة بها. ما تأخذه منها لا يغيّر ثلاجة الغرفة المجاورة، مع أن كلتيهما تسمى «ثلاجة».'),
      p('This separation is a gift. You may use simple names such as `total` in every function without fear of breaking something elsewhere. The clean way in and out is: **in through parameters, out through `return`**.', 'هذا الفصل ميزة كبيرة. يمكنك استخدام أسماء بسيطة مثل `total` في كل دالة دون خوف من إفساد شيء في مكان آخر. والطريق السليم للدخول والخروج هو: **الدخول عبر المُعاملات والخروج عبر `return`**.'),
      ex(write('python', ['`add_points` should raise the score to 15, but the program prints 10. Use a parameter and `return` to repair it.', 'يجب أن ترفع `add_points` النتيجة إلى 15 لكن البرنامج يطبع 10. أصلحه باستخدام مُعامل و`return`.'], `
score = 10

def add_points():
    score = 15

add_points()
print(score)
`, `
score = 10

def add_points(score):
    return score + 5

score = add_points(score)
print(score)
`, '15', ['Hand the old score in, return the new one, and store it: `score = add_points(score)`.', 'مرّر النتيجة القديمة، وأعد الجديدة، ثم خزّنها: `score = add_points(score)`.'], ['The start program changed only a local variable. Now the value goes in, the result comes out, and the assignment outside is visible to everybody who reads the program.', 'غيّر البرنامج المبدئي متغيرًا محليًا فقط. الآن تدخل القيمة وتخرج النتيجة، والإسناد في الخارج ظاهر لكل من يقرأ البرنامج.'])),
      adv('With `global score` a function can change an outer variable after all. Use it rarely: soon nobody knows any more who changed the value and when.', 'بكتابة `global score` تستطيع الدالة تغيير متغير خارجي فعلًا. استخدمها نادرًا، فسرعان ما لا يعود أحد يعرف من غيّر القيمة ومتى.'),

      h('Default arguments', 'الوسائط الافتراضية'),
      p('Some parameters are almost always the same. Give them a default value with `=`. Whoever wants something else says so, everybody else leaves it out.', 'بعض المُعاملات قيمتها واحدة دائمًا تقريبًا. أعطها قيمة افتراضية بـ `=`. من يريد شيئًا آخر يذكره، والبقية يتركونه.'),
      py(`
def order(drink, size="medium", sugar=1):
    print(size, drink, "with", sugar, "sugar")

order("tea")
order("coffee", "large")
order("coffee", sugar=0)
`, 'medium tea with 1 sugar\nlarge coffee with 1 sugar\nmedium coffee with 0 sugar', {
        notes: {
          1: ['`drink` must be given. The other two have a default.', 'يجب إعطاء `drink`. أما الآخران فلهما قيمة افتراضية.'],
          6: ['Named, so that `size` can be skipped.', 'مذكور بالاسم لكي يمكن تجاوز `size`.'],
        },
      }),
      p('Parameters without a default come first, those with a default after them. That is why you can write `print("x")` as well as `print("x", end="")`: `end` is a parameter with the default “new line”.', 'تأتي المُعاملات التي ليس لها قيمة افتراضية أولًا، ثم التي لها قيمة. لهذا يمكنك كتابة `print("x")` وكذلك `print("x", end="")`: فـ `end` مُعامل قيمته الافتراضية «سطر جديد».'),
      warn('Never use a list or a dictionary as a default. The default is created only **once**, when Python reads the `def` line, and then shared by all calls:', 'لا تستخدم أبدًا قائمة أو قاموسًا كقيمة افتراضية. تُنشأ القيمة الافتراضية **مرة واحدة** فقط عندما تقرأ بايثون سطر `def`، ثم تتشاركها كل الاستدعاءات:'),
      py(`
def add(item, basket=[]):
    basket.append(item)
    return basket

print(add("bread"))
print(add("milk"))
`, "['bread']\n['bread', 'milk']", {
        notes: { 6: ['A new basket was expected, but the old one is still there.', 'كنا نتوقع سلة جديدة، لكن القديمة ما زالت موجودة.'] },
      }),
      reveal(['How do I do it properly?', 'كيف أفعل ذلك بشكل صحيح؟'], ['Use `None` as the default and make the list inside: `def add(item, basket=None):` and then `if basket is None: basket = []`. This way every call that needs one gets a fresh list.', 'استخدم `None` قيمة افتراضية وأنشئ القائمة في الداخل: `def add(item, basket=None):` ثم `if basket is None: basket = []`. هكذا يحصل كل استدعاء يحتاج إلى قائمة على قائمة جديدة.']),
    ],
    check: [
      predict('python', `
x = 1

def f():
    x = 2
    return x

print(f(), x)
`, '2 1', ['The `x` in the function is a separate, local variable. The outer `x` keeps its 1.', '`x` داخل الدالة متغير محلي منفصل، ويحتفظ `x` الخارجي بقيمته 1.']),
      fill('python', ['`power(3)` should calculate 3 squared, `power(2, 5)` should calculate 2 to the power of 5.', 'يجب أن تحسب `power(3)` مربع 3، وأن تحسب `power(2, 5)` العدد 2 أس 5.'], `
def power(base, exponent⟦0⟧):
    ⟦1⟧ base ** exponent

print(power(3))
print(power(2, 5))
`, [
        [['=2', ' = 2'], ['The default 2 is used when no second value is passed.', 'تُستخدم القيمة الافتراضية 2 عندما لا تُمرَّر قيمة ثانية.']],
        ['return', ['The result has to travel back to `print`.', 'يجب أن يعود الناتج إلى `print`.']],
      ], '9\n32'),
      mcq(['Why does `print(total)` after a function call give a `NameError`, although `total` is assigned within the function?', 'لماذا يعطي `print(total)` بعد استدعاء دالة الخطأ `NameError` مع أن `total` تأخذ قيمة داخل الدالة؟'], [
        no(['The function was not called', 'لأن الدالة لم تُستدعَ'], ['Even after a call, `total` is unknown outside.', 'حتى بعد الاستدعاء تبقى `total` مجهولة في الخارج.']),
        yes(['`total` is local and vanished with the end of the function', '`total` محلية واختفت بانتهاء الدالة'], ['Return the value and store it: `total = calculate()`.', 'أعد القيمة وخزّنها: `total = calculate()`.']),
        no(['`total` is a reserved word', '`total` كلمة محجوزة'], ['It is a perfectly normal name.', 'هو اسم عادي تمامًا.']),
      ]),
    ],
    src: ['py-control', 'py-classes-doc'],
  },

  'py-recursion': {
    goal: ['You will write tiny functions without a name, and functions that solve a problem by calling themselves.', 'ستكتب دوال صغيرة بلا اسم، ودوال تحل المشكلة باستدعاء نفسها.'],
    blocks: [
      h('Lambda functions', 'دوال Lambda'),
      p('Sometimes you need a function only once, as an instruction for another function. Suppose you want to sort people by age. `sorted` cannot know what matters to you, so you tell it with `key`: a function that says which value to sort by.', 'أحيانًا تحتاج إلى دالة مرة واحدة فقط، كتعليمة لدالة أخرى. لنفترض أنك تريد ترتيب أشخاص حسب العمر. لا تعرف `sorted` ما يهمك، فتخبرها عن طريق `key`: دالة تحدد القيمة التي يُرتَّب بها.'),
      py(`
people = [("Lina", 20), ("Omar", 31), ("Sara", 17)]

def age_of(person):
    return person[1]

print(sorted(people, key=age_of))
print(sorted(people, key=lambda person: person[1]))
`, "[('Sara', 17), ('Lina', 20), ('Omar', 31)]\n[('Sara', 17), ('Lina', 20), ('Omar', 31)]", {
        notes: {
          6: ['`age_of` without round brackets: we hand over the function itself, not its result. `sorted` calls it for every person.', '`age_of` بلا قوسين: نسلّم الدالة نفسها لا نتيجتها، وتستدعيها `sorted` لكل شخص.'],
          7: ['The same as a [[lambda|lambda]]: parameter, colon, result. No name, no `return`.', 'الشيء نفسه بصيغة [[lambda|lambda]]: مُعامل ثم نقطتان ثم الناتج، بلا اسم وبلا `return`.'],
        },
      }),
      p('A lambda may contain only a single expression. As soon as it needs a name, a loop or a second line, write a normal function. Its place is where it is used on the spot: with `sorted`, `max`, `min`, or for a button in a window.', 'لا يمكن أن تحتوي lambda إلا على تعبير واحد. وعندما تحتاج إلى اسم أو حلقة أو سطر ثانٍ فاكتب دالة عادية. مكانها حيث تُستخدم مباشرة: مع `sorted` و`max` و`min` أو لزر في نافذة.'),
      ex(fill('python', ['Find the longest word with `max`.', 'جد أطول كلمة باستخدام `max`.'], `
words = ["tea", "banana", "fig"]
print(max(words, key=⟦0⟧ w: ⟦1⟧))
`, [
        ['lambda', ['The keyword that starts a function without a name.', 'الكلمة المحجوزة التي تبدأ دالة بلا اسم.']],
        ['len(w)', ['`max` compares these numbers and gives back the word that belongs to the largest. Shorter still: `key=len`.', 'تقارن `max` هذه الأعداد وتعيد الكلمة صاحبة أكبرها. والأقصر من ذلك: `key=len`.']],
      ], 'banana')),

      h('Recursion', 'الاستدعاء الذاتي'),
      p('A function may call other functions, and also **itself**. This is called [[recursion|recursion]]. It sounds like an endless circle, but it ends if every call has a smaller task than the one before.', 'يمكن للدالة أن تستدعي دوال أخرى، وأن تستدعي **نفسها** أيضًا. يسمى هذا [[recursion|الاستدعاء الذاتي (recursion)]]. يبدو كحلقة بلا نهاية، لكنه ينتهي إذا كانت مهمة كل استدعاء أصغر من التي قبلها.'),
      like('You are standing in a queue and want to know your position. You ask the person in front: “What number are you?” They ask the person in front of them. The very first says “1”. Then the answer comes back, and everybody adds one.', 'تقف في طابور وتريد معرفة رقمك. تسأل من أمامك: «ما رقمك؟» فيسأل هو من أمامه. الأول يقول «1»، ثم يعود الجواب ويضيف كل شخص واحدًا.'),
      p('Every recursive function therefore needs two things: a **base case**, which can be answered at once, and a **step** that makes the task smaller. The factorial is the classic example: 4! = 4 × 3 × 2 × 1, and this is 4 × 3!.', 'لذلك تحتاج كل دالة من هذا النوع إلى شيئين: **حالة أساسية** جوابها معروف فورًا، و**خطوة** تصغّر المهمة. المثال التقليدي هو المضروب: 4! = 4 × 3 × 2 × 1، أي 4 × 3!.'),
      vis('recursion-py'),
      trace('py-recursion', 'python', `
def factorial(n):
    if n == 1:
        return 1
    return n * factorial(n - 1)

print(factorial(4))
`, {
        notes: {
          2: ['The base case. Without it the calls would never stop.', 'الحالة الأساسية. من دونها لن تتوقف الاستدعاءات.'],
          3: ['The deepest point. From here on, the answers travel back.', 'أعمق نقطة. من هنا تبدأ الأجوبة بالعودة.'],
          4: ['This call has to wait until the smaller one has answered. Look at how the workspaces pile up.', 'يجب أن ينتظر هذا الاستدعاء جواب الأصغر منه. لاحظ كيف تتراكم مساحات العمل.'],
        },
      }),
      p('The pile of waiting calls is the [[call-stack|call stack]]. It has limited space. If the base case is missing, Python pulls the emergency brake after about 1,000 calls:', 'كومة الاستدعاءات المنتظرة هي [[call-stack|مكدس الاستدعاءات (call stack)]]، ومساحتها محدودة. إذا غابت الحالة الأساسية تضغط بايثون فرامل الطوارئ بعد نحو 1000 استدعاء:'),
      py(`
def down(n):
    return down(n - 1)

down(3)
`, '', { err: 'RecursionError: maximum recursion depth exceeded' }),
      p('Do you need this? For counting and adding up, a loop is simpler, and in Python also faster. Recursion shines where the data itself has this shape: folders that contain folders, or comments with replies to replies.', 'هل تحتاج إلى هذا؟ للعدّ والجمع تكون الحلقة أبسط، وفي بايثون أسرع أيضًا. ويتألق الاستدعاء الذاتي عندما يكون للبيانات نفسها هذا الشكل: مجلدات داخلها مجلدات، أو تعليقات عليها ردود لها ردود.'),
      py(`
def count_files(folder):
    total = 0
    for item in folder:
        if isinstance(item, list):
            total += count_files(item)
        else:
            total += 1
    return total

drive = ["a.txt", ["b.txt", "c.txt", ["d.txt"]], "e.txt"]
print(count_files(drive))
`, '5', {
        notes: {
          4: ['Is this element itself a folder?', 'هل هذا العنصر نفسه مجلد؟'],
          5: ['Then solve the same task for the smaller folder and add its answer.', 'إذًا حُلّ المهمة نفسها للمجلد الأصغر وأضف جوابه.'],
          7: ['A file: that is the base case.', 'ملف: هذه هي الحالة الأساسية.'],
        },
      }),
    ],
    check: [
      predict('python', `
def f(n):
    if n == 0:
        return 0
    return n + f(n - 1)

print(f(4))
`, '10', ['4 + 3 + 2 + 1 + 0. Every call adds its own number to the answer of the smaller one.', '4 + 3 + 2 + 1 + 0. يضيف كل استدعاء عدده إلى جواب الأصغر منه.']),
      mcq(['What does every recursive function need so that it comes to an end?', 'ماذا تحتاج كل دالة ذاتية الاستدعاء لكي تنتهي؟'], [
        yes(['A base case, and a step that gets closer to it', 'حالة أساسية، وخطوة تقترب منها'], ['Both are needed. A base case that is never reached helps nobody.', 'كلاهما ضروري. الحالة الأساسية التي لا يُصل إليها لا تنفع.']),
        no(['A `while` loop', 'حلقة `while`'], ['Recursion replaces the loop.', 'الاستدعاء الذاتي يحل محل الحلقة.']),
        no(['At least two parameters', 'مُعاملان على الأقل'], ['One is enough, as `factorial(n)` shows.', 'يكفي واحد كما في `factorial(n)`.']),
      ]),
      mcq(['What is the same as `lambda a, b: a + b`?', 'ما الذي يعادل `lambda a, b: a + b`؟'], [
        yes(['A function with two parameters that returns their sum', 'دالة بمُعاملين تعيد مجموعهما'], ['The part after the colon is returned automatically.', 'ما بعد النقطتين يُعاد تلقائيًا.']),
        no(['A function that prints the sum', 'دالة تطبع المجموع'], ['Nothing is printed. A lambda gives its value back.', 'لا يُطبع شيء، فـ lambda تعيد قيمتها.']),
        no(['The sum of two variables called `a` and `b`', 'مجموع متغيرين اسمهما `a` و`b`'], ['Nothing is calculated yet. That happens only when somebody calls the function.', 'لم يُحسب شيء بعد، ولا يحدث ذلك إلا عند استدعاء الدالة.']),
      ]),
    ],
    src: ['py-control', 'py-expr', 'py-functions-ref'],
  },
} satisfies LessonFile;
