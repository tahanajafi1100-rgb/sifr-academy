import { type LessonFile, adv, bug, ex, fill, h, like, mcq, no, p, predict, py, reveal, sort, table, tip, trace, vis, warn, write, yes } from '../dsl.ts';

export default {
  'py-classes': {
    goal: ['You will design your own kind of value: a class that bundles data with the functions that belong to it.', 'ستصمم نوعك الخاص من القيم: صنفًا يجمع البيانات مع الدوال التابعة لها.'],
    blocks: [
      p('Imagine a game with two players. Each has a name, a score and some lives. With separate variables you soon have `name1`, `name2`, `score1`, `score2`… and you must never mix them up. **Object-oriented programming** offers another way: bundle everything that belongs to one player into one thing.', 'تخيّل لعبة فيها لاعبان، لكل منهما اسم ونقاط وعدد من الأرواح. مع المتغيرات المنفصلة سيكون لديك سريعًا `name1` و`name2` و`score1` و`score2`… ويجب ألا تخلط بينها أبدًا. تقدم **البرمجة كائنية التوجه** طريقة أخرى: اجمع كل ما يخص لاعبًا واحدًا في شيء واحد.'),
      h('Classes', 'الأصناف'),
      p('A [[class|class]] is a plan. It describes which data a player has and what a player can do. The plan itself is not a player, just as the drawing of a house is not a house.', '[[class|الصنف (class)]] مخطط يصف البيانات التي يملكها اللاعب وما يستطيع فعله. المخطط نفسه ليس لاعبًا، كما أن رسم البيت ليس بيتًا.'),
      trace('py-class', 'python', `
class Player:
    def __init__(self, name):
        self.name = name
        self.score = 0

    def win(self, points):
        self.score += points

lina = Player("Lina")
omar = Player("Omar")
lina.win(10)
print(lina.name, lina.score)
print(omar.name, omar.score)
`, {
        notes: {
          1: ['`class` begins the plan. Class names start with a capital letter.', '`class` تبدأ المخطط. تبدأ أسماء الأصناف بحرف كبير.'],
          2: ['`__init__` runs by itself each time a new player is made.', '`__init__` تُنفَّذ من تلقاء نفسها كلما صُنع لاعب جديد.'],
          3: ['Writes the name onto the new object.', 'تكتب الاسم على الكائن الجديد.'],
          7: ['Changes the score of the player for whom `win` was called.', 'تغيّر نقاط اللاعب الذي استُدعيت `win` من أجله.'],
          9: ['Build a player from the plan. Watch the object appear.', 'ابنِ لاعبًا من المخطط، ولاحظ ظهور الكائن.'],
          11: ['Only Lina’s score changes.', 'تتغير نقاط Lina فقط.'],
        },
      }),

      h('Objects', 'الكائنات'),
      p('An [[object|object]] is one thing built from the plan. `lina` and `omar` are two objects of the class `Player`. They have the same structure, but each has its own values. You have been using objects all along: every list and every text is an object of the classes `list` and `str`.', '[[object|الكائن (object)]] شيء واحد مبني من المخطط. `lina` و`omar` كائنان من الصنف `Player`. لهما البنية نفسها لكن لكل منهما قيمه الخاصة. وأنت تستخدم الكائنات منذ البداية: كل قائمة وكل نص كائن من الصنفين `list` و`str`.'),
      vis('blueprint-py'),

      h('Attributes', 'الخصائص'),
      p('The data of an object are its [[attribute|attributes]]. You read and change them with a dot: `lina.score`. Each object keeps its own.', 'بيانات الكائن هي [[attribute|خصائصه (attributes)]]. تقرؤها وتغيّرها بنقطة: `lina.score`. ويحتفظ كل كائن بقيمه الخاصة.'),

      h('Methods', 'الدوال (Methods)'),
      p('A function inside a class is a [[method|method]]. It is called on an object, `lina.win(10)`, and works with the data of exactly that object. That is why `omar` keeps his 0.', 'الدالة داخل الصنف تسمى [[method|method]]. تُستدعى على كائن مثل `lina.win(10)` وتعمل على بيانات ذلك الكائن بالذات، ولهذا يبقى رصيد `omar` صفرًا.'),

      h('Constructors', 'المُنشئات'),
      p('When you write `Player("Lina")`, two things happen: Python creates an empty object, and then calls `__init__` to fill it. This method is what people call the [[constructor|constructor]]. The two underscores on each side mark names that Python calls by itself at certain moments.', 'عندما تكتب `Player("Lina")` يحدث أمران: تنشئ بايثون كائنًا فارغًا، ثم تستدعي `__init__` لتملأه. هذه الدالة هي ما يسميه الناس [[constructor|المُنشئ (constructor)]]. والشرطتان السفليتان من كل جهة تميّزان الأسماء التي تستدعيها بايثون بنفسها في لحظات معينة.'),
      p('Another one of these is `__str__`. It decides what `print` shows for an object:', 'ومن هذه الأسماء `__str__` التي تحدد ما تعرضه `print` للكائن:'),
      py(`
class Book:
    def __init__(self, title, pages=100):
        self.title = title
        self.pages = pages

    def __str__(self):
        return f"{self.title} ({self.pages} pages)"

print(Book("Cooking"))
print(Book("History", 480))
`, 'Cooking (100 pages)\nHistory (480 pages)', {
        notes: {
          2: ['Default values work here as in any function.', 'القيم الافتراضية تعمل هنا كما في أي دالة.'],
          6: ['Without this method you would see something like `<__main__.Book object at 0x7f…>`.', 'من دون هذه الدالة سترى شيئًا مثل `<__main__.Book object at 0x7f…>`.'],
        },
      }),

      h('self', 'self'),
      p('[[self|self]] is “the object we are talking about right now”. In `lina.win(10)`, Python passes `lina` as the first argument without you writing it. So `self.score` inside the method means `lina.score`. With `omar.win(5)` the same line means `omar.score`.', '[[self|self]] تعني «الكائن الذي نتحدث عنه الآن». في `lina.win(10)` تمرر بايثون `lina` وسيطًا أول دون أن تكتبه. إذن `self.score` داخل الدالة تعني `lina.score`، ومع `omar.win(5)` يعني السطر نفسه `omar.score`.'),
      like('On a form it says: “Write **your** name here.” The sentence is the same for everybody, but “your” means someone else each time. `self` is this “your”.', 'مكتوب على استمارة: «اكتب **اسمك** هنا». الجملة واحدة للجميع، لكن المقصود شخص مختلف في كل مرة. `self` هي هذه الكاف في «اسمك».'),
      warn('Two typical mistakes. Forgetting `self` in the list of parameters gives: `TypeError: win() takes 1 positional argument but 2 were given`. And `score += points` without `self.` means a local variable, not the attribute.', 'خطآن شائعان. نسيان `self` في قائمة المُعاملات يعطي: `TypeError: win() takes 1 positional argument but 2 were given`. وكتابة `score += points` دون `self.` تعني متغيرًا محليًا وليس الخاصية.'),
      ex(fill('python', ['Complete the class so that the program prints 15.', 'أكمل الصنف ليطبع البرنامج 15.'], `
class Counter:
    def ⟦0⟧(self, start):
        self.value = start

    def add(⟦1⟧, n):
        self.value += n

c = Counter(10)
c.add(5)
print(⟦2⟧.value)
`, [
        ['__init__', ['Runs when `Counter(10)` is called.', 'تُنفَّذ عند استدعاء `Counter(10)`.']],
        ['self', ['The first parameter of every method: the object itself.', 'المُعامل الأول في كل method: الكائن نفسه.']],
        ['c', ['Outside the class you use the name of the object.', 'خارج الصنف تستخدم اسم الكائن.']],
      ], '15')),
      ex(write('python', ['Give `Dog` a method `bark` that prints `Rex says woof` with the right name.', 'أضف إلى `Dog` دالة `bark` تطبع `Rex says woof` بالاسم الصحيح.'], `
class Dog:
    def __init__(self, name):
        self.name = name

rex = Dog("Rex")
print(rex.name)
`, `
class Dog:
    def __init__(self, name):
        self.name = name

    def bark(self):
        print(self.name, "says woof")

rex = Dog("Rex")
rex.bark()
`, 'Rex says woof', ['A method is a `def` inside the class, indented by four spaces, with `self` as its first parameter. Then call it: `rex.bark()`.', 'الدالة هنا `def` داخل الصنف مزاحة أربع مسافات، ومُعاملها الأول `self`. ثم استدعها: `rex.bark()`.'], ['The method knows the name from `self.name`. You do not have to pass it again.', 'تعرف الدالة الاسم من `self.name` فلا حاجة إلى تمريره من جديد.'])),
      adv('For classes that mainly hold data there is a shortcut: `@dataclass` from the module `dataclasses` writes `__init__` and a readable output for you. You only list the attributes.', 'للأصناف التي تحمل بيانات في الأساس يوجد اختصار: `@dataclass` من الوحدة `dataclasses` تكتب لك `__init__` وعرضًا مقروءًا، وما عليك إلا سرد الخصائص.'),
    ],
    check: [
      mcq(['What is the relation between a class and an object?', 'ما العلاقة بين الصنف والكائن؟'], [
        yes(['The class is the plan, an object is one thing built from it', 'الصنف هو المخطط، والكائن شيء واحد مبني منه'], ['From one class you can build as many objects as you like.', 'من صنف واحد يمكنك بناء ما تشاء من الكائنات.']),
        no(['They are two words for the same thing', 'كلمتان لشيء واحد'], ['`Player` is the class, `lina` is an object. `Player.win` without a player makes no sense.', '`Player` هو الصنف و`lina` كائن. ولا معنى لـ `Player.win` دون لاعب.']),
        no(['An object contains several classes', 'الكائن يحتوي على عدة أصناف'], ['It is the other way round: one class, many objects.', 'العكس: صنف واحد وكائنات كثيرة.']),
      ]),
      predict('python', `
class Lamp:
    def __init__(self):
        self.on = False

    def press(self):
        self.on = not self.on

a = Lamp()
b = Lamp()
a.press()
a.press()
b.press()
print(a.on, b.on)
`, 'False True', ['`a` was pressed twice and is off again. `b` was pressed once. Each object keeps its own `on`.', 'ضُغطت `a` مرتين فعادت مطفأة، وضُغطت `b` مرة واحدة. ولكل كائن خاصية `on` خاصة به.']),
      bug('python', ['The account should show 150 but it shows 100. Repair the line.', 'يجب أن يعرض الحساب 150 لكنه يعرض 100. أصلح السطر.'], `
class Account:
    def __init__(self):
        self.balance = 100

    def pay_in(self, amount):
        balance = self.balance + amount

a = Account()
a.pay_in(50)
print(a.balance)
`, 6, '        self.balance = self.balance + amount', '150', ['Without `self.` on the left, the result goes into a local variable that disappears when the method ends.', 'من دون `self.` في الطرف الأيسر يذهب الناتج إلى متغير محلي يختفي عند انتهاء الدالة.']),
    ],
    src: ['py-classes-doc', 'py-glossary'],
  },

  'py-encapsulation': {
    goal: ['You will protect the data of an object from careless changes, and hide complicated things behind a simple surface.', 'ستحمي بيانات الكائن من التغييرات غير المدروسة، وتخفي الأشياء المعقدة خلف واجهة بسيطة.'],
    blocks: [
      h('Encapsulation', 'التغليف'),
      p('A bank account has a rule: the balance must not fall below zero. If every part of the program may write `account.balance = -500`, the rule is worth nothing. [[encapsulation|Encapsulation]] means: the data stay inside the object, and the way to change them leads through methods that check the rules.', 'للحساب المصرفي قاعدة: لا يجوز أن ينزل الرصيد تحت الصفر. إذا كان أي جزء من البرنامج يستطيع كتابة `account.balance = -500` فلا قيمة للقاعدة. [[encapsulation|التغليف (encapsulation)]] يعني: تبقى البيانات داخل الكائن، ويمر تغييرها عبر دوال تتحقق من القواعد.'),
      py(`
class Account:
    def __init__(self):
        self._balance = 0

    def pay_in(self, amount):
        if amount <= 0:
            raise ValueError("Amount must be positive")
        self._balance += amount

    def withdraw(self, amount):
        if amount > self._balance:
            print("Not enough money")
        else:
            self._balance -= amount

    def balance(self):
        return self._balance

a = Account()
a.pay_in(100)
a.withdraw(130)
a.withdraw(30)
print(a.balance())
`, 'Not enough money\n70', {
        notes: {
          3: ['The underscore in front says: internal, please do not touch from outside.', 'الشرطة السفلية في البداية تعني: هذا داخلي، من فضلك لا تلمسه من الخارج.'],
          6: ['The rule stands in one place and holds for everybody.', 'القاعدة في مكان واحد وتسري على الجميع.'],
          21: ['Refused by the object itself.', 'رفضها الكائن نفسه.'],
        },
      }),
      vis('capsule-py'),
      p('The underscore is an **agreement**, like the capital letters of constants. Python does not prevent `a._balance = -500`. Whoever writes that knows they are breaking the rules. Java is stricter: there, the compiler refuses access to anything marked `private`.', 'الشرطة السفلية **اتفاق** مثل الحروف الكبيرة في الثوابت. لا تمنع بايثون كتابة `a._balance = -500`، لكن من يكتبها يعرف أنه يخالف القواعد. وجافا أشد صرامة: يرفض المترجم فيها الوصول إلى كل ما كُتب عليه `private`.'),
      ex(mcq(['Why is `withdraw` better than changing the balance directly?', 'لماذا `withdraw` أفضل من تغيير الرصيد مباشرة؟'], [
        yes(['The check is in one place and cannot be forgotten', 'الفحص في مكان واحد ولا يمكن نسيانه'], ['If the rule changes tomorrow, for example with an overdraft, you change a single method.', 'وإذا تغيرت القاعدة غدًا، كالسماح بالسحب على المكشوف، فإنك تعدّل دالة واحدة.']),
        no(['Methods are faster than attributes', 'الدوال أسرع من الخصائص'], ['They are even slightly slower. It is about correctness, not speed.', 'بل هي أبطأ قليلًا. الأمر يتعلق بالصحة لا بالسرعة.']),
        no(['Python forbids changing attributes', 'تمنع بايثون تغيير الخصائص'], ['It does not. That is exactly why the agreement matters.', 'لا تمنعه، ولهذا بالذات يهم الاتفاق.']),
      ])),
      adv('With `@property` a method can be read like an attribute: `a.balance` instead of `a.balance()`. This lets you add a check later without changing the code that uses the class.', 'باستخدام `@property` يمكن قراءة دالة كأنها خاصية: `a.balance` بدل `a.balance()`. هكذا تستطيع إضافة فحص لاحقًا دون تغيير الشيفرة التي تستخدم الصنف.'),

      h('Abstraction', 'التجريد'),
      p('You drive a car with a steering wheel and pedals. How the engine burns the fuel does not concern you. [[abstraction|Abstraction]] means exactly this: show **what** something can do, and hide **how** it does it. A good class has few, clearly named methods and keeps the rest to itself.', 'تقود السيارة بمقود ودواسات، ولا يعنيك كيف يحرق المحرك الوقود. [[abstraction|التجريد (abstraction)]] يعني هذا بالضبط: أظهر **ماذا** يستطيع الشيء أن يفعل وأخفِ **كيف** يفعله. الصنف الجيد له دوال قليلة واضحة الأسماء ويحتفظ بالباقي لنفسه.'),
      p('Sometimes you want to state only the “what” and leave the “how” to others. An **abstract class** does that. It says which methods every shape must have, without knowing how to calculate them.', 'أحيانًا تريد تحديد «ماذا» فقط وترك «كيف» لغيرك. هذا ما يفعله **الصنف المجرّد (abstract class)**. يقول ما الدوال التي يجب أن يملكها كل شكل دون أن يعرف كيف تُحسب.'),
      py(`
from abc import ABC, abstractmethod

class Shape(ABC):
    @abstractmethod
    def area(self):
        ...

class Square(Shape):
    def __init__(self, side):
        self.side = side

    def area(self):
        return self.side ** 2

print(Square(5).area())
print(Shape().area())
`, '25', {
        err: "TypeError: Can't instantiate abstract class Shape without an implementation for abstract method 'area'",
        notes: {
          3: ['`ABC` stands for “abstract base class”.', '`ABC` اختصار لـ abstract base class.'],
          4: ['A duty: whoever is a `Shape` has to supply `area`.', 'واجب: على كل من هو `Shape` أن يوفر `area`.'],
          8: ['`Square` is a kind of `Shape` and fulfils the duty. The next lesson explains the brackets.', '`Square` نوع من `Shape` ويفي بالواجب. يشرح الدرس التالي معنى القوسين.'],
          16: ['A “shape as such” cannot be built. What would its area be?', 'لا يمكن بناء «شكل» عام. كم ستكون مساحته؟'],
        },
      }),
      p('The two ideas are related, but not the same:', 'الفكرتان مرتبطتان لكنهما ليستا شيئًا واحدًا:'),
      table(
        [['', ''], ['Encapsulation', 'التغليف'], ['Abstraction', 'التجريد']],
        [['Question', 'السؤال'], ['Who may change the data, and how?', 'من يحق له تغيير البيانات وكيف؟'], ['What does the user need to know?', 'ماذا يحتاج المستخدم أن يعرف؟']],
        [['Tool in Python', 'الأداة في بايثون'], ['`_name`, methods that check', '`_name` ودوال تتحقق'], ['clear methods, abstract classes', 'دوال واضحة وأصناف مجرّدة']],
        [['Example', 'مثال'], ['the balance only changes through `withdraw`', 'لا يتغير الرصيد إلا عبر `withdraw`'], ['`withdraw` says nothing about how it is stored', '`withdraw` لا تذكر شيئًا عن طريقة التخزين']],
      ),
    ],
    check: [
      mcq(['What does the underscore in `self._speed` mean?', 'ماذا تعني الشرطة السفلية في `self._speed`؟'], [
        no(['Python blocks access from outside', 'تمنع بايثون الوصول من الخارج'], ['Technically access remains possible.', 'يبقى الوصول ممكنًا من الناحية التقنية.']),
        yes(['“Internal: use the methods instead”', '«داخلي: استخدم الدوال بدلًا منه»'], ['An agreement that every Python programmer knows.', 'اتفاق يعرفه كل مبرمج بايثون.']),
        no(['The value cannot change', 'القيمة لا تتغير'], ['It can. For constants people use capital letters.', 'يمكن أن تتغير. أما الثوابت فتُكتب بحروف كبيرة.']),
      ]),
      fill('python', ['Protect the age: negative values must be ignored. The program prints 30.', 'احمِ العمر: يجب تجاهل القيم السالبة. يطبع البرنامج 30.'], `
class Person:
    def __init__(self, age):
        self._age = age

    def set_age(self, age):
        if age ⟦0⟧ 0:
            ⟦1⟧._age = age

    def age(self):
        return self._age

p = Person(30)
p.set_age(-5)
print(p.age())
`, [
        [['>=', '>'], ['Only sensible values pass this gate.', 'لا تمر من هذه البوابة إلا القيم المعقولة.']],
        ['self', ['The attribute of the object, not a local variable.', 'خاصية الكائن وليس متغيرًا محليًا.']],
      ], '30'),
      mcq(['A class `Printer` offers `print_page(text)`. Inside, it warms up, moves paper and mixes colours. Which idea is that?', 'يوفر الصنف `Printer` الدالة `print_page(text)`، وفي الداخل يسخّن ويحرك الورق ويمزج الألوان. ما هذه الفكرة؟'], [
        yes(['Abstraction', 'التجريد'], ['One simple method, and everything complicated stays hidden behind it.', 'دالة بسيطة واحدة، وكل ما هو معقد يبقى مخفيًا خلفها.']),
        no(['Recursion', 'الاستدعاء الذاتي'], ['No function calls itself here.', 'لا توجد هنا دالة تستدعي نفسها.']),
        no(['A default argument', 'وسيط افتراضي'], ['That would be a preset value for a parameter.', 'هذا يعني قيمة محددة مسبقًا لمُعامل.']),
      ]),
    ],
    src: ['py-classes-doc', 'py-naming'],
  },

  'py-inheritance': {
    goal: ['You will build new classes on top of existing ones, and write code that works with many kinds of objects without asking what they are.', 'ستبني أصنافًا جديدة فوق أصناف موجودة، وتكتب شيفرة تعمل مع أنواع كثيرة من الكائنات دون أن تسأل عن نوعها.'],
    blocks: [
      h('Inheritance', 'الوراثة'),
      p('A car and a lorry have a lot in common: both have a number plate and can be driven. Instead of writing this twice, you write a general class `Vehicle`. The special classes **inherit** from it: they get everything it has and add what makes them different. This is [[inheritance|inheritance]].', 'بين السيارة والشاحنة أشياء كثيرة مشتركة: لكل منهما لوحة رقم ويمكن قيادتها. بدل كتابة ذلك مرتين تكتب صنفًا عامًا `Vehicle`، والأصناف الخاصة **ترث** منه: تحصل على كل ما فيه وتضيف ما يميزها. هذه هي [[inheritance|الوراثة (inheritance)]].'),
      trace('py-inheritance', 'python', `
class Vehicle:
    def __init__(self, plate):
        self.plate = plate

    def info(self):
        return "Vehicle " + self.plate

class Lorry(Vehicle):
    def __init__(self, plate, tons):
        super().__init__(plate)
        self.tons = tons

    def load(self):
        return f"{self.plate} carries {self.tons} t"

big = Lorry("AB 12", 8)
print(big.info())
print(big.load())
`, {
        notes: {
          8: ['The brackets name the parent: a `Lorry` **is a** `Vehicle`.', 'القوسان يذكران الأب: `Lorry` **هي** `Vehicle`.'],
          10: ['`super()` means the parent class. It does its part of the work first.', '`super()` تعني الصنف الأب، فينجز نصيبه من العمل أولًا.'],
          11: ['Then comes what is special about a lorry.', 'ثم يأتي ما يميز الشاحنة.'],
          17: ['`Lorry` has no `info` of its own. Python finds it in the parent.', 'ليست لدى `Lorry` دالة `info` خاصة، فتجدها بايثون عند الأب.'],
        },
      }),
      p('If the child defines a method with the same name as the parent, the child’s version wins. This is called **overriding**. Python always searches from the bottom up: first in the class of the object, then in its parent, and so on.', 'إذا عرّف الابن دالة بالاسم نفسه الموجود عند الأب فإن نسخة الابن هي التي تُستخدم. يسمى هذا **إعادة التعريف (overriding)**. تبحث بايثون دائمًا من الأسفل إلى الأعلى: أولًا في صنف الكائن، ثم في أبيه، وهكذا.'),
      vis('family-py'),
      tip('Ask the “is a” question before you use inheritance. A lorry **is a** vehicle: fine. A car **has an** engine: then the engine is an attribute, `self.engine = Engine()`, and not the parent.', 'اطرح سؤال «هل هو…؟» قبل استخدام الوراثة. الشاحنة **هي** مركبة: مناسب. السيارة **لها** محرك: إذًا المحرك خاصية `self.engine = Engine()` وليس الأب.'),
      ex(sort(
        ['“Is a” or “has a”?', '«هو» أم «له»؟'],
        [['is a → inheritance', 'هو ← وراثة'], ['has a → attribute', 'له ← خاصية']],
        [
          [['Cat and animal', 'قطة وحيوان'], 0, ['A cat is an animal.', 'القطة حيوان.']],
          [['House and door', 'بيت وباب'], 1, ['A house has a door. A house is not a door.', 'للبيت باب، لكن البيت ليس بابًا.']],
          [['Savings account and account', 'حساب توفير وحساب'], 0, ['It is an account with an additional interest rate.', 'هو حساب له نسبة فائدة إضافية.']],
          [['Order and customer', 'طلب وزبون'], 1, ['An order has a customer.', 'للطلب زبون.']],
        ],
      )),

      h('Polymorphism', 'تعدد الأشكال'),
      p('The word is Greek for “many forms”. The idea is simple: the same call does the right thing for each kind of object. The loop below does not know what it is dealing with, and it need not know.', 'الكلمة يونانية الأصل وتعني «أشكال كثيرة». والفكرة بسيطة: الاستدعاء نفسه يفعل الشيء المناسب لكل نوع من الكائنات. الحلقة التالية لا تعرف مع أي نوع تتعامل، ولا تحتاج إلى ذلك.'),
      py(`
class Animal:
    def speak(self):
        return "..."

class Dog(Animal):
    def speak(self):
        return "Woof"

class Cat(Animal):
    def speak(self):
        return "Meow"

class Fish(Animal):
    pass

for pet in [Dog(), Cat(), Fish()]:
    print(type(pet).__name__, "says", pet.speak())
`, 'Dog says Woof\nCat says Meow\nFish says ...', {
        notes: {
          14: ['`pass` means “nothing to add”. `Fish` takes everything from `Animal`.', '`pass` تعني «لا شيء أضيفه». تأخذ `Fish` كل شيء من `Animal`.'],
          17: ['One call, three different answers. There is no `if` that asks about the type.', 'استدعاء واحد وثلاثة أجوبة مختلفة، دون `if` تسأل عن النوع.'],
        },
      }),
      p('This is the great benefit of [[polymorphism|polymorphism]]: if a class `Cow` is added tomorrow, the loop stays exactly as it is.', 'هذه هي الفائدة الكبرى من [[polymorphism|تعدد الأشكال]]: إذا أُضيف غدًا الصنف `Cow` فستبقى الحلقة كما هي تمامًا.'),
      reveal(['Do the classes need a common parent for this?', 'هل تحتاج الأصناف إلى أب مشترك لذلك؟'], ['Not in Python. It only matters that the object has a method `speak`. People call this duck typing: “If it walks like a duck and quacks like a duck, it is a duck.” In Java, a common parent class or interface is needed, because the compiler wants to know beforehand that the method exists.', 'ليس في بايثون. المهم فقط أن تكون للكائن دالة `speak`. يسمى هذا duck typing: «إذا كان يمشي كالبطة ويصيح كالبطة فهو بطة». أما في جافا فيلزم أب مشترك أو واجهة لأن المترجم يريد أن يعرف مسبقًا أن الدالة موجودة.']),
      ex(write('python', ['Add a class `Circle` with a radius, so that the program prints 16 and then 12.56. Use 3.14 for pi.', 'أضف صنفًا `Circle` له نصف قطر، ليطبع البرنامج 16 ثم 12.56. استخدم 3.14 لقيمة باي.'], `
class Square:
    def __init__(self, side):
        self.side = side

    def area(self):
        return self.side ** 2

for shape in [Square(4)]:
    print(shape.area())
`, `
class Square:
    def __init__(self, side):
        self.side = side

    def area(self):
        return self.side ** 2

class Circle:
    def __init__(self, radius):
        self.radius = radius

    def area(self):
        return 3.14 * self.radius ** 2

for shape in [Square(4), Circle(2)]:
    print(shape.area())
`, '16\n12.56', ['`Circle` needs its own `__init__` and its own `area`. Then add `Circle(2)` to the list.', 'يحتاج `Circle` إلى `__init__` خاصة به و`area` خاصة به. ثم أضف `Circle(2)` إلى القائمة.'], ['The loop did not have to change. It only relies on every shape having `area()`.', 'لم تحتج الحلقة إلى تغيير، فهي تعتمد فقط على أن لكل شكل دالة `area()`.'])),
      adv('A class may have several parents in Python: `class Duck(Swimmer, Flyer):`. The order in which they are searched is called the method resolution order. In Java a class has only one parent class, but any number of interfaces.', 'يمكن أن يكون للصنف في بايثون عدة آباء: `class Duck(Swimmer, Flyer):`، ويسمى ترتيب البحث فيهم method resolution order. أما في جافا فللصنف أب واحد فقط، وأي عدد من الواجهات.'),
    ],
    check: [
      predict('python', `
class A:
    def hi(self):
        return "A"

    def run(self):
        return self.hi() + "!"

class B(A):
    def hi(self):
        return "B"

print(A().run(), B().run())
`, 'A! B!', ['`run` exists only in A. But inside it, `self` is a B object in the second case, so `self.hi()` finds the version of B.', '`run` موجودة في A فقط. لكن `self` بداخلها كائن من B في الحالة الثانية، فتجد `self.hi()` نسخة B.']),
      bug('python', ['The program should print `Sara MIT`, but it prints `MIT MIT`. Repair the line.', 'يجب أن يطبع البرنامج `Sara MIT` لكنه يطبع `MIT MIT`. أصلح السطر.'], `
class Person:
    def __init__(self, name):
        self.name = name

class Student(Person):
    def __init__(self, name, school):
        super().__init__(school)
        self.school = school

s = Student("Sara", "MIT")
print(s.name, s.school)
`, 7, '        super().__init__(name)', 'Sara MIT', ['The parent expects the name and stores whatever it is given. `Student` has its own `__init__`, so it has to pass the right value on. Without the call to `super()` there would be no `name` at all.', 'يتوقع الأب الاسم ويخزّن كل ما يُعطى له. لـ `Student` دالة `__init__` خاصة، فعليها تمرير القيمة الصحيحة. ومن دون استدعاء `super()` لن توجد `name` أصلًا.']),
      mcq(['A list holds invoices, letters and photos. You call `item.print_out()` on each. What is this an example of?', 'قائمة فيها فواتير ورسائل وصور، وتستدعي `item.print_out()` على كل منها. ما هذا المثال؟'], [
        no(['Encapsulation', 'التغليف'], ['That is about protecting data.', 'التغليف يتعلق بحماية البيانات.']),
        yes(['Polymorphism', 'تعدد الأشكال'], ['One call, and each kind of object answers in its own way.', 'استدعاء واحد يجيب عنه كل نوع بطريقته.']),
        no(['Type conversion', 'تحويل النوع'], ['No object changes its type here.', 'لا يغيّر أي كائن نوعه هنا.']),
      ]),
    ],
    src: ['py-classes-doc', 'py-functions-ref'],
  },
} satisfies LessonFile;
