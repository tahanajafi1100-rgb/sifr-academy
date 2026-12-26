import { type LessonFile, adv, bug, ex, fill, h, like, mcq, no, p, predict, py, reveal, shell, table, text, tip, trace, vis, warn, write, yes } from '../dsl.ts';

export default {
  'py-iterators': {
    goal: ['You will look behind the for loop, write functions that deliver values one by one, and build lists in a single readable line.', 'ستنظر إلى ما وراء حلقة for، وتكتب دوال تسلّم القيم واحدة تلو الأخرى، وتبني القوائم في سطر واحد مقروء.'],
    blocks: [
      p('This module is **optional**. You can write good programs without it. But you will meet these forms when you read other people’s code.', 'هذه الوحدة **اختيارية**. يمكنك كتابة برامج جيدة من دونها، لكنك ستقابل هذه الصيغ عند قراءة شيفرة الآخرين.'),
      h('Iterators', 'المكرّرات', 'optional'),
      p('How does a `for` loop know what comes next? It asks an [[iterator|iterator]]: a small helper that remembers how far it has got. `iter` fetches one, `next` asks for the next value.', 'كيف تعرف حلقة `for` ما التالي؟ تسأل [[iterator|مكرّرًا (iterator)]]: مساعدًا صغيرًا يتذكر أين وصل. `iter` تحضره و`next` تطلب القيمة التالية.'),
      py(`
colors = ["red", "blue"]
it = iter(colors)
print(next(it))
print(next(it))
print(next(it))
`, 'red\nblue', {
        err: 'StopIteration',
        notes: {
          2: ['A bookmark at the beginning of the list.', 'علامة قراءة في بداية القائمة.'],
          5: ['Nothing is left. This signal is how the `for` loop knows that it is over. You never see it, because the loop catches it.', 'لم يبقَ شيء. بهذه الإشارة تعرف حلقة `for` أنها انتهت. لا تراها أنت لأن الحلقة تلتقطها.'],
        },
      }),
      p('Everything you can write after `in` works this way: lists, texts, dictionaries, files, `range`. They are all called **iterable**.', 'كل ما يمكنك كتابته بعد `in` يعمل بهذه الطريقة: القوائم والنصوص والقواميس والملفات و`range`. وتسمى كلها **iterable** أي قابلة للمرور عليها.'),

      h('Generators', 'المولّدات', 'optional'),
      p('A function with `return` delivers everything at once and is finished. A [[generator|generator]] uses `yield` instead: it hands over **one** value, pauses, and continues at exactly the same spot when the next one is wanted.', 'الدالة التي فيها `return` تسلّم كل شيء دفعة واحدة وتنتهي. أما [[generator|المولّد (generator)]] فيستخدم `yield`: يسلّم قيمة **واحدة** ثم يتوقف مؤقتًا، ويكمل من المكان نفسه تمامًا عند طلب القيمة التالية.'),
      trace('py-generator', 'python', `
def countdown(n):
    while n > 0:
        yield n
        n -= 1

for x in countdown(3):
    print(x)
print("Go!")
`, {
        notes: {
          3: ['Hand out the value and fall asleep. All variables are kept.', 'سلّم القيمة ونم، مع الاحتفاظ بكل المتغيرات.'],
          4: ['Woken up again, it continues here.', 'عند الاستيقاظ يكمل من هنا.'],
          6: ['Each lap wakes the generator once.', 'كل دورة توقظ المولّد مرة واحدة.'],
        },
      }),
      vis('flow-py'),
      p('The advantage: the values do not all have to be in memory at the same time. You can go through a file with ten million lines, or even through a sequence without an end.', 'الميزة: لا يلزم أن تكون كل القيم في الذاكرة في وقت واحد. يمكنك المرور على ملف فيه عشرة ملايين سطر، أو حتى على سلسلة بلا نهاية.'),
      py(`
def even_numbers():
    n = 0
    while True:
        yield n
        n += 2

for e in even_numbers():
    if e > 8:
        break
    print(e, end=" ")
`, '0 2 4 6 8 ', { notes: { 3: ['Endless, and yet harmless: nothing is calculated before someone asks for it.', 'بلا نهاية ومع ذلك غير ضارة: لا يُحسب شيء قبل أن يطلبه أحد.'] } }),
      like('`return` is a shopping trip: you come home with all bags at once. `yield` is a waiter who brings one plate, waits, and only fetches the next when you ask.', '`return` مثل رحلة تسوق تعود منها بكل الأكياس دفعة واحدة. و`yield` مثل نادل يحضر طبقًا واحدًا ثم ينتظر، ولا يحضر التالي إلا عندما تطلبه.'),

      h('List comprehensions', 'القوائم المختصرة', 'optional'),
      p('You know this pattern: start with an empty list, loop, `append`. Because it is needed all the time, Python has a short form, the [[comprehension|list comprehension]].', 'تعرف هذا النمط: ابدأ بقائمة فارغة، ثم حلقة، ثم `append`. ولأنه مطلوب دائمًا وضعت له بايثون صيغة قصيرة تسمى [[comprehension|list comprehension]].'),
      py(`
numbers = [3, 14, 30, 8, 12]

long_way = []
for n in numbers:
    if n > 10:
        long_way.append(n * 2)

short_way = [n * 2 for n in numbers if n > 10]

print(long_way == short_way, short_way)
`, 'True [28, 60, 24]', {
        notes: {
          8: ['Read it as: `n * 2`, for every `n` in `numbers`, if `n > 10`. First **what** goes in, then **where from**, then **which**.', 'اقرأها: `n * 2` لكل `n` في `numbers` إذا كان `n > 10`. أولًا **ماذا** يوضع، ثم **من أين**، ثم **أيها**.'],
        },
      }),
      p('With curly brackets the same works for sets and dictionaries: `{word: len(word) for word in words}`.', 'ومع الأقواس المعقوفة يعمل الأمر نفسه للمجموعات والقواميس: `{word: len(word) for word in words}`.'),
      warn('A comprehension is good as long as it fits on one line and can be read aloud. With two loops and three conditions, the ordinary `for` loop is the better choice.', 'هذه الصيغة جيدة ما دامت في سطر واحد ويمكن قراءتها بصوت عالٍ. أما مع حلقتين وثلاثة شروط فحلقة `for` العادية أفضل.'),
      ex(write('python', ['With a list comprehension, make a list of the first letters: `[\'t\', \'c\', \'m\']`.', 'استخدم list comprehension لصنع قائمة بالحروف الأولى: `[\'t\', \'c\', \'m\']`.'], `
drinks = ["tea", "coffee", "milk"]
print([d for d in drinks])
`, `
drinks = ["tea", "coffee", "milk"]
print([d[0] for d in drinks])
`, "['t', 'c', 'm']", ['The part before `for` decides what goes into the new list.', 'الجزء الذي قبل `for` يحدد ما يوضع في القائمة الجديدة.'], ['`d[0]` is the first letter of each word. The rest of the line stays as it was.', '`d[0]` هو الحرف الأول من كل كلمة، وتبقى بقية السطر كما كانت.'])),
    ],
    check: [
      predict('python', `
print([x * x for x in range(5) if x % 2 == 1])
`, '[1, 9]', ['From 0 to 4 only 1 and 3 are odd. Their squares are 1 and 9.', 'من 0 إلى 4 لا يوجد فردي إلا 1 و3، ومربعاهما 1 و9.']),
      mcq(['What is the difference between `return` and `yield`?', 'ما الفرق بين `return` و`yield`؟'], [
        yes(['`return` ends the function, `yield` only pauses it', '`return` تنهي الدالة، و`yield` توقفها مؤقتًا فقط'], ['After a `yield`, the function continues where it stopped, with all its variables.', 'بعد `yield` تكمل الدالة من حيث توقفت ومعها كل متغيراتها.']),
        no(['`yield` prints the value', '`yield` تطبع القيمة'], ['Nothing is printed. The value goes to whoever asked for it.', 'لا يُطبع شيء، بل تذهب القيمة إلى من طلبها.']),
        no(['They mean the same', 'لهما المعنى نفسه'], ['A function with `yield` can deliver any number of values.', 'الدالة التي فيها `yield` تستطيع تسليم أي عدد من القيم.']),
      ]),
      mcq(['A log file has 20 GB, your computer has 8 GB of memory. What works?', 'ملف سجل حجمه 20 غيغابايت وذاكرة حاسوبك 8 غيغابايت. ما الذي يعمل؟'], [
        no('lines = file.readlines()', ['This wants to put everything into memory at once.', 'هذا يحاول وضع كل شيء في الذاكرة دفعة واحدة.']),
        yes('for line in file:', ['A file is an iterator. Only one line at a time is in memory.', 'الملف مكرّر، فلا يوجد في الذاكرة إلا سطر واحد كل مرة.']),
        no('text = file.read()', ['The same problem, as one gigantic text.', 'المشكلة نفسها في نص واحد ضخم.']),
      ]),
    ],
    src: ['py-classes-doc', 'py-ds', 'py-glossary'],
  },

  'py-decorators': {
    goal: ['You will wrap a function in extra behaviour with one line, and tell readers and tools which types you expect.', 'ستضيف سلوكًا إلى دالة بسطر واحد، وتخبر القراء والأدوات بالأنواع التي تتوقعها.'],
    blocks: [
      h('Decorators', 'المزخرفات', 'optional'),
      p('In Python, functions are values. You can store them, hand them over, and return them from other functions. A [[decorator|decorator]] makes use of this: it takes a function and returns a new one that does something **in addition**.', 'الدوال في بايثون قيم: يمكنك تخزينها وتمريرها وإعادتها من دوال أخرى. يستفيد [[decorator|المزخرف (decorator)]] من ذلك: يأخذ دالة ويعيد دالة جديدة تفعل شيئًا **إضافيًا**.'),
      trace('py-decorator', 'python', `
def loud(func):
    def wrapper(name):
        text = func(name)
        return text.upper() + "!"
    return wrapper

@loud
def greet(name):
    return "hello " + name

print(greet("Lina"))
`, {
        notes: {
          1: ['Receives a function…', 'تستلم دالة…'],
          2: ['…builds a second one around it…', '…وتبني حولها دالة ثانية…'],
          3: ['…that calls the original…', '…تستدعي الأصلية…'],
          4: ['…and does something with the result.', '…ثم تفعل شيئًا بالناتج.'],
          7: ['`@loud` is short for `greet = loud(greet)`. From now on the name `greet` means the wrapper.', '`@loud` اختصار لـ `greet = loud(greet)`. من الآن يدل الاسم `greet` على الدالة المغلِّفة.'],
          11: ['Looks like an ordinary call.', 'يبدو كاستدعاء عادي.'],
        },
      }),
      like('A decorator is gift wrapping. The present stays the same, and everybody who receives it gets the paper and the bow as well.', 'المزخرف مثل تغليف الهدايا: تبقى الهدية نفسها، ويحصل من يستلمها على الورق والشريط أيضًا.'),
      p('You will use decorators far more often than write them. Some you will meet:', 'ستستخدم المزخرفات أكثر بكثير مما ستكتبها. ومما ستقابله:'),
      table(
        [['Decorator', 'المزخرف'], ['Effect', 'التأثير']],
        ['@property', ['a method that is read like an attribute', 'دالة تُقرأ كأنها خاصية']],
        ['@dataclass', ['writes `__init__` and more for a class', 'تكتب `__init__` وغيرها للصنف']],
        ['@functools.cache', ['remembers results that have already been calculated', 'تتذكر النتائج المحسوبة سابقًا']],
        ['@app.get("/")', ['in web frameworks: this function answers this address', 'في أطر الويب: هذه الدالة تجيب عن هذا العنوان']],
      ),
      p('`cache` shows the effect nicely. This function calls itself more than two million times without it. With it, every value is calculated only once.', 'يُظهر `cache` الأثر بوضوح. من دونه تستدعي هذه الدالة نفسها أكثر من مليوني مرة، ومعه تُحسب كل قيمة مرة واحدة فقط.'),
      py(`
from functools import cache

@cache
def fib(n):
    if n < 2:
        return n
    return fib(n - 1) + fib(n - 2)

print(fib(30))
print(fib.cache_info().misses, "calculations")
`, '832040\n31 calculations', { notes: { 3: ['Delete this line in the playground (and the last one) and compare the speed.', 'احذف هذا السطر في المختبر (والسطر الأخير) وقارن السرعة.'] } }),

      h('Type hints', 'تلميحات الأنواع', 'optional'),
      p('A reader of `def price(net, rate)` has to guess what is expected. With type hints you write it down: a colon and the type after each parameter, an arrow `->` before the type of the result.', 'من يقرأ `def price(net, rate)` عليه أن يخمّن المطلوب. ومع تلميحات الأنواع تكتبه صراحة: نقطتان ثم النوع بعد كل مُعامل، وسهم `->` قبل نوع الناتج.'),
      py(`
def price(net: float, rate: float = 0.19) -> float:
    return round(net * (1 + rate), 2)

def longest(words: list[str]) -> str | None:
    return max(words, key=len) if words else None

print(price(10))
print(longest(["tea", "coffee"]))
print(longest([]))
`, '11.9\ncoffee\nNone', {
        notes: {
          4: ['`list[str]`: a list of texts. `str | None`: a text or nothing.', '`list[str]`: قائمة نصوص. و`str | None`: نص أو لا شيء.'],
        },
      }),
      warn('Python itself **does not check** these hints. `price("ten")` starts running and then fails at the calculation, just as it would without them. The checking is done by editors and by tools such as mypy or Pyright, before the program runs.', 'بايثون نفسها **لا تتحقق** من هذه التلميحات. `price("ten")` تبدأ العمل ثم تفشل عند الحساب كما لو لم توجد. من يتحقق هو المحررات وأدوات مثل mypy وPyright قبل تشغيل البرنامج.'),
      ex(mcq(['What happens when you run this program?', 'ماذا يحدث عند تشغيل هذا البرنامج؟'], [
        no(['Python refuses, because a text was passed', 'ترفض بايثون لأن نصًا مُرِّر إليها'], ['A hint is not a guard. The function runs anyway.', 'التلميح ليس حارسًا، والدالة تعمل على كل حال.']),
        yes('haha', ['`"ha" * 2` is allowed, so there is not even an error. An editor would have underlined the call.', '`"ha" * 2` مسموح فلا يوجد خطأ أصلًا. وكان المحرر سيضع خطًا تحت الاستدعاء.']),
        no('0', ['The text is not converted.', 'لا يُحوَّل النص.']),
      ], 'python', `
def double(n: int) -> int:
    return n * 2

print(double("ha"))
`)),
      reveal(['Is it worth the effort?', 'هل يستحق الأمر العناء؟'], ['For a script of twenty lines, hardly. For a project with several people, very much: the editor completes better, mistakes are noticed while typing, and the hints are documentation that never goes out of date, because a tool checks them. In Java all of this is compulsory. In Python you decide.', 'لبرنامج من عشرين سطرًا نادرًا ما يستحق. أما لمشروع يعمل عليه عدة أشخاص فنعم: يكمل المحرر بشكل أفضل، وتُلاحظ الأخطاء أثناء الكتابة، والتلميحات توثيق لا يتقادم لأن أداة تتحقق منه. كل هذا إلزامي في جافا، أما في بايثون فالقرار لك.']),
    ],
    check: [
      mcq(['`@twice` above `def hello():` means the same as…', '`@twice` فوق `def hello():` تعني…'], [
        yes('hello = twice(hello)', ['The function is handed over, and the result takes over its name.', 'تُمرَّر الدالة، ويأخذ الناتج اسمها.']),
        no('hello = twice', ['Then `hello` would simply be another name for `twice`.', 'عندها يصبح `hello` مجرد اسم آخر لـ `twice`.']),
        no('hello(); hello()', ['Nothing is called when the decorator is applied.', 'لا يُستدعى شيء عند تطبيق المزخرف.']),
      ]),
      fill('python', ['Add the type hints: the function takes a text and returns a whole number.', 'أضف تلميحات الأنواع: تأخذ الدالة نصًا وتعيد عددًا صحيحًا.'], `
def count_a(word: ⟦0⟧) ⟦1⟧ int:
    return word.count("a")

print(count_a("banana"))
`, [
        ['str', ['The type of texts.', 'نوع النصوص.']],
        ['->', ['The arrow announces the type of the result.', 'السهم يعلن نوع الناتج.']],
      ], '3'),
    ],
    src: ['py-glossary', 'py-typing', 'py-control'],
  },

  'py-json-testing': {
    goal: ['You will save data in a format that almost every program understands, and write tests that watch over your code.', 'ستحفظ البيانات بصيغة يفهمها كل برنامج تقريبًا، وتكتب اختبارات تراقب شيفرتك.'],
    blocks: [
      h('Working with JSON', 'التعامل مع JSON', 'optional'),
      p('Lists and dictionaries live in memory. To send them over the internet or write them into a file, they have to become text. The most widespread format for this is [[json|JSON]]. It looks almost like Python, and programs in every language can read it.', 'القوائم والقواميس تعيش في الذاكرة. ولإرسالها عبر الإنترنت أو كتابتها في ملف يجب أن تصبح نصًا. أكثر الصيغ انتشارًا لذلك هي [[json|JSON]]. تشبه بايثون كثيرًا وتستطيع البرامج بكل اللغات قراءتها.'),
      py(`
import json

user = {"name": "Lina", "age": 20, "langs": ["Java", "Python"], "admin": False}

text = json.dumps(user, indent=2)
print(text)

back = json.loads(text)
print(back["langs"][0], back == user)
`, '{\n  "name": "Lina",\n  "age": 20,\n  "langs": [\n    "Java",\n    "Python"\n  ],\n  "admin": false\n}\nJava True', {
        notes: {
          5: ['`dumps`: from Python to text. The s stands for “string”. `indent=2` makes it readable.', '`dumps`: من بايثون إلى نص، والحرف s يعني string. و`indent=2` تجعله مقروءًا.'],
          6: ['Notice `false` with a small f: this is JSON, no longer Python.', 'لاحظ `false` بحرف صغير: هذه JSON وليست بايثون.'],
          8: ['`loads`: from text back to Python.', '`loads`: من النص إلى بايثون من جديد.'],
        },
      }),
      table(
        ['Python', 'JSON'],
        ['dict', ['object `{ }`, keys are always texts', 'كائن `{ }`، والمفاتيح نصوص دائمًا']],
        ['list, tuple', ['array `[ ]`', 'مصفوفة `[ ]`']],
        ['True / False', 'true / false'],
        ['None', 'null'],
      ),
      p('With files, use `json.dump` and `json.load`, without the s:', 'ومع الملفات استخدم `json.dump` و`json.load` دون s:'),
      py(`
import json
from pathlib import Path

scores = {"Lina": 7, "Omar": 4}
with open("scores.json", "w", encoding="utf-8") as f:
    json.dump(scores, f)

with open("scores.json", encoding="utf-8") as f:
    loaded = json.load(f)
loaded["Omar"] += 1
print(loaded)
print(Path("scores.json").read_text())
`, "{'Lina': 7, 'Omar': 5}\n{\"Lina\": 7, \"Omar\": 4}", { notes: { 12: ['The file still has the old value. Only another `dump` would change it.', 'ما زالت القيمة القديمة في الملف، ولن يغيرها إلا `dump` جديدة.'] } }),
      tip('Arabic letters appear in JSON as `\\u0645…` unless you add `ensure_ascii=False`. Both forms are correct and are read back in the same way; the second is easier on the eyes.', 'تظهر الحروف العربية في JSON على شكل `\\u0645…` إلا إذا أضفت `ensure_ascii=False`. الشكلان صحيحان ويُقرآن بالطريقة نفسها، لكن الثاني أريح للعين.'),
      ex(predict('python', `
import json
data = json.loads('{"items": [5, 6, 7], "ok": true}')
print(sum(data["items"]), data["ok"])
`, '18 True', ['The text becomes a dictionary with a list. The JSON word `true` becomes the Python value `True`.', 'يصبح النص قاموسًا فيه قائمة، وتصبح الكلمة `true` في JSON القيمة `True` في بايثون.'])),

      h('Basic testing', 'أساسيات الاختبار', 'optional'),
      p('After every change you ask yourself: does everything still work? Checking by hand gets boring and is soon skipped. A [[test|test]] is a small program that checks another one. You write it once and run it hundreds of times.', 'بعد كل تعديل تسأل نفسك: هل ما زال كل شيء يعمل؟ الفحص اليدوي ممل وسرعان ما يُهمل. [[test|الاختبار (test)]] برنامج صغير يفحص برنامجًا آخر. تكتبه مرة واحدة وتشغّله مئات المرات.'),
      p('The simplest tool is `assert`: “I claim that this is true.” If it is, nothing happens. If not, the program stops.', 'أبسط أداة هي `assert`: «أدّعي أن هذا صحيح». إن كان كذلك فلا يحدث شيء، وإلا توقف البرنامج.'),
      py(`
def discount(price, percent):
    return price - price * percent / 100

assert discount(200, 10) == 180
assert discount(50, 0) == 50
assert discount(80, 100) == 0
print("All tests passed")
`, 'All tests passed', {
        notes: {
          4: ['A normal case, worked out by hand.', 'حالة عادية محسوبة باليد.'],
          5: ['The edges are where mistakes like to hide: nothing…', 'عند الحواف تختبئ الأخطاء: لا شيء…'],
          6: ['…and everything.', '…وكل شيء.'],
        },
      }),
      p('For larger projects Python has the module `unittest`. The tests are methods whose names begin with `test`. Here is a file with tests that belongs to the module `prices` from the lesson on modules:', 'للمشاريع الأكبر توفر بايثون الوحدة `unittest`. الاختبارات فيها دوال تبدأ أسماؤها بـ `test`. وهذا ملف اختبارات للوحدة `prices` من درس الوحدات:'),
      py(`
import unittest
from prices import with_tax

class TestPrices(unittest.TestCase):
    def test_normal(self):
        self.assertEqual(with_tax(100), 119.0)

    def test_zero(self):
        self.assertEqual(with_tax(0), 0)

    def test_text_is_refused(self):
        with self.assertRaises(TypeError):
            with_tax("ten")

tests = unittest.defaultTestLoader.loadTestsFromTestCase(TestPrices)
result = unittest.TestResult()
tests.run(result)
print("Run:", result.testsRun, " Failed:", len(result.failures))
`, 'Run: 3  Failed: 0', {
        file: 'test_prices.py',
        files: { 'prices.py': 'def with_tax(net):\n    return round(net * 1.19, 2)\n' },
        notes: {
          6: ['Compares the real result with the expected one.', 'يقارن النتيجة الحقيقية بالمتوقعة.'],
          12: ['A test may also demand that an error occurs.', 'يمكن أن يشترط الاختبار حدوث خطأ.'],
          15: ['The last four lines only exist so that the tests can run on this page. On your computer you leave them out and use the command below.', 'الأسطر الأربعة الأخيرة موجودة فقط لتشغيل الاختبارات في هذه الصفحة. على حاسوبك احذفها واستخدم الأمر التالي.'],
        },
      }),
      shell('python -m unittest'),
      text(`...
----------------------------------------------------------------------
Ran 3 tests in 0.001s

OK`),
      p('Each dot is a test that passed. An `F` in its place means that one failed, and below it stands what was expected and what came out.', 'كل نقطة اختبار ناجح. وإذا ظهر `F` مكانها فقد فشل اختبار، وتجد تحته ما كان متوقعًا وما خرج فعلًا.'),
      ex(bug('python', ['One test fails: a leap year is divisible by 4. The error is in the function, not in the tests. Repair the line.', 'أحد الاختبارات يفشل: السنة الكبيسة تقبل القسمة على 4. الخطأ في الدالة لا في الاختبارات. أصلح السطر.'], `
def is_leap(year):
    return year % 4 == 1

assert is_leap(2024)
assert not is_leap(2026)
print("OK")
`, 2, '    return year % 4 == 0', 'OK', ['2024 % 4 is 0. A failing test shows you the exact place, long before a customer does. (The complete rule has exceptions for years such as 1900. That would be the next test.)', '2024 % 4 يساوي 0. يدلك الاختبار الفاشل على المكان بالضبط قبل أن يكتشفه زبون. (للقاعدة الكاملة استثناءات لسنوات مثل 1900، وهذا هو الاختبار التالي.)'])),
      adv('Many projects use `pytest`, a package from PyPI. There a test is an ordinary function with `assert`, and the messages are more detailed. The way of thinking stays the same.', 'تستخدم مشاريع كثيرة `pytest` وهي حزمة من PyPI. الاختبار فيها دالة عادية فيها `assert` ورسائلها أكثر تفصيلًا، وتبقى طريقة التفكير نفسها.'),
    ],
    check: [
      mcq(['Which function turns a Python dictionary into JSON **text**?', 'أي دالة تحوّل قاموس بايثون إلى **نص** JSON؟'], [
        no('json.loads', ['The opposite direction: from text to Python.', 'الاتجاه المعاكس: من النص إلى بايثون.']),
        yes('json.dumps', ['“dump string”: write out as text.', 'أي dump string: اكتبه كنص.']),
        no('json.load', ['Reads from an open file.', 'تقرأ من ملف مفتوح.']),
      ]),
      mcq(['All tests are green. What does that prove?', 'كل الاختبارات ناجحة. ماذا يثبت ذلك؟'], [
        no(['The program contains no errors', 'البرنامج خالٍ من الأخطاء'], ['Tests can only find errors they look for.', 'لا تجد الاختبارات إلا الأخطاء التي تبحث عنها.']),
        yes(['The tested cases work', 'الحالات المختبرة تعمل'], ['That is why the choice of cases matters: normal, edges, nonsense input.', 'لذلك يهم اختيار الحالات: العادية والحواف والإدخال غير المعقول.']),
        no(['The tests were unnecessary', 'لم تكن الاختبارات ضرورية'], ['They show their worth with the next change.', 'تظهر قيمتها عند التعديل القادم.']),
      ]),
    ],
    src: ['py-json', 'py-unittest'],
  },
} satisfies LessonFile;
