import { type LessonFile, adv, bug, ex, fill, h, java, like, mcq, no, p, predict, sort, table, tip, trace, vis, warn, write, yes } from '../dsl.ts';

export default {
  'ja-classes': {
    goal: ['You will describe your own kinds of things with a class, create objects from it, and give them their values at birth.', 'ستصف أنواعك الخاصة من الأشياء بصنف، وتنشئ منه كائنات، وتعطيها قيمها عند ولادتها.'],
    blocks: [
      p('You have been writing `class` since your first program, but only as a wrapping. Now you learn what it is really for: it describes a kind of thing, with everything it **knows** and everything it **can do**.', 'تكتب `class` منذ أول برنامج لكن كغلاف فقط. الآن تتعلم الغرض الحقيقي منها: تصف نوعًا من الأشياء بكل ما **يعرفه** وكل ما **يستطيع فعله**.'),
      h('Classes', 'الأصناف'),
      p('A [[class|class]] is a construction plan. The variables in it are called **fields** (in Python: attributes), the functions are its **methods**.', '[[class|الصنف]] مخطط بناء. تسمى المتغيرات فيه **حقولًا (fields)** (وفي بايثون: خصائص)، والدوال هي **دواله (methods)**.'),
      java(`
class Dog {
    String name;
    int age;

    void bark() {
        System.out.println(name + " says woof");
    }
}

public class Main {
    public static void main(String[] args) {
        Dog rex = new Dog();
        rex.name = "Rex";
        rex.age = 3;
        rex.bark();
    }
}
`, 'Rex says woof', {
        notes: {
          1: ['The plan. Nothing exists yet because of it.', 'المخطط. لم يوجد شيء بعد بسببه.'],
          5: ['No `static`: this method needs a certain dog.', 'دون `static`: هذه الدالة تحتاج إلى كلب بعينه.'],
          12: ['`new` builds an object from the plan. The type of the variable is the class.', '`new` تبني كائنًا من المخطط، ونوع المتغيّر هو الصنف.'],
          15: ['“rex, bark!” Inside the method, `name` is now the name of rex.', '«يا rex، انبح!» داخل الدالة تصبح `name` اسم rex.'],
        },
      }),
      vis('blueprint-java'),
      h('Objects', 'الكائنات'),
      p('From one plan you can build any number of [[object|objects]]. Each has its own fields. Watch how the two counters change independently, and what happens with the third name:', 'من مخطط واحد يمكنك بناء أي عدد من [[object|الكائنات]]، ولكل منها حقوله الخاصة. راقب كيف يتغير العدّادان مستقلين وماذا يحدث مع الاسم الثالث:'),
      trace('ja-class', 'java', `
class Counter {
    int value;

    void press() {
        value++;
    }
}

public class Main {
    public static void main(String[] args) {
        Counter a = new Counter();
        Counter b = new Counter();
        a.press();
        a.press();
        b.press();
        Counter c = a;
        c.press();
        System.out.println(a.value + " " + b.value);
    }
}
`, {
        notes: {
          2: ['Fields get a start value by themselves: 0 for numbers, `false`, or `null`.', 'تحصل الحقول على قيمة ابتدائية تلقائيًا: 0 للأعداد أو `false` أو `null`.'],
          16: ['No new object! `c` is a second name for the same counter.', 'لا كائن جديدًا! `c` اسم ثانٍ للعدّاد نفسه.'],
          17: ['So `a` counts 3.', 'لذلك تعدّ `a` ثلاثة.'],
        },
      }),

      h('Constructors', 'المُنشئات'),
      p('Setting every field by hand is tedious, and one is easily forgotten. A [[constructor|constructor]] takes care of it at birth. It is called like the class and has no return type, not even `void`.', 'ضبط كل حقل يدويًا متعب ويسهل نسيان أحدها. يتولى [[constructor|المُنشئ]] ذلك عند الولادة. اسمه اسم الصنف وليس له نوع إعادة، ولا حتى `void`.'),
      java(`
class Book {
    String title;
    int pages;

    Book(String t, int p) {
        title = t;
        pages = p;
    }

    boolean isLong() {
        return pages > 500;
    }
}

public class Main {
    public static void main(String[] args) {
        Book b = new Book("Java", 620);
        System.out.println(b.title + ": " + b.isLong());
    }
}
`, 'Java: true', { notes: { 5: ['Runs automatically with `new`.', 'يُنفَّذ تلقائيًا مع `new`.'], 17: ['The arguments go to the constructor.', 'تذهب الوسائط إلى المُنشئ.'] } }),
      p('Until now Java supplied an empty constructor that you did not see. As soon as you write one yourself, that gift is gone: `new Book()` without arguments works only if you write that version too. So a book without a title cannot come about by accident:', 'حتى الآن كانت جافا توفر مُنشئًا فارغًا لا تراه. وحالما تكتب مُنشئًا بنفسك تختفي هذه الهدية: لا يعمل `new Book()` دون وسائط إلا إذا كتبت هذه الصيغة أيضًا، فلا يمكن أن ينشأ كتاب بلا عنوان بالخطأ:'),
      java(`
class Book {
    String title;

    Book(String t) {
        title = t;
    }
}

public class Main {
    public static void main(String[] args) {
        Book b = new Book();
    }
}
`, '', { err: 'constructor Book in class Book cannot be applied to given types' }),

      h('this', 'this'),
      p('`this` means “the object that is being worked on right now”, like `self` in Python. In Java you may usually leave it out. You need it when a parameter has the same name as a field:', '`this` تعني «الكائن الذي نعمل عليه الآن»، مثل `self` في بايثون. ويمكن حذفها في جافا غالبًا. وتحتاجها عندما يحمل مُعامل اسم حقل نفسه:'),
      java(`
class User {
    String name;
    int logins;

    User(String name) {
        this.name = name;
    }

    @Override
    public String toString() {
        return name + " (" + logins + ")";
    }
}

public class Main {
    public static void main(String[] args) {
        User u = new User("Lina");
        u.logins++;
        System.out.println(u);
    }
}
`, 'Lina (1)', {
        notes: {
          6: ['Left the field, right the parameter.', 'على اليسار الحقل وعلى اليمين المُعامل.'],
          9: ['“I am replacing a method that already exists.” More about this in the lesson on inheritance.', '«أنا أستبدل دالة موجودة أصلًا.» والمزيد في درس الوراثة.'],
          10: ['Decides what `println` shows. Without it you would see something like `User@5e91993f`.', 'تحدد ما تعرضه `println`. ومن دونها سترى شيئًا مثل `User@5e91993f`.'],
        },
      }),
      ex(bug('java', ['The program prints `null` instead of `Omar`. Repair the line.', 'يطبع البرنامج `null` بدل `Omar`. أصلح السطر.'], `
class Player {
    String name;

    Player(String name) {
        name = name;
    }
}

public class Main {
    public static void main(String[] args) {
        System.out.println(new Player("Omar").name);
    }
}
`, 5, '        this.name = name;', 'Omar', ['Without `this`, both names mean the parameter. It is assigned to itself, and the field stays empty.', 'من دون `this` يعني الاسمان المُعامل، فيُسند إلى نفسه ويبقى الحقل فارغًا.'])),
      ex(write('java', ['Write the class `Circle` with a field `radius`, a constructor and the method `diameter`, which returns twice the radius.', 'اكتب الصنف `Circle` بحقل `radius` ومُنشئ ودالة `diameter` تعيد ضعف نصف القطر.'], `
class Circle {
    double radius;

}

public class Main {
    public static void main(String[] args) {
        Circle c = new Circle(2.5);
        System.out.println(c.diameter());
    }
}
`, `
class Circle {
    double radius;

    Circle(double radius) {
        this.radius = radius;
    }

    double diameter() {
        return radius * 2;
    }
}

public class Main {
    public static void main(String[] args) {
        Circle c = new Circle(2.5);
        System.out.println(c.diameter());
    }
}
`, '5.0', ['The constructor is called `Circle` and takes a `double`. The method has the type `double` and needs no parameters.', 'اسم المُنشئ `Circle` ويأخذ `double`. ونوع الدالة `double` ولا تحتاج إلى مُعاملات.'], ['`diameter` takes the radius from its own object. That is the point of classes: data and the methods that work with it live together.', 'تأخذ `diameter` نصف القطر من كائنها. هذه هي فكرة الأصناف: تعيش البيانات والدوال التي تعمل عليها معًا.'])),
    ],
    check: [
      mcq(['What is the relationship between class and object?', 'ما العلاقة بين الصنف والكائن؟'], [
        yes(['The class is the plan, the object is what is built from it', 'الصنف هو المخطط والكائن هو ما يُبنى منه'], ['One plan, any number of houses.', 'مخطط واحد وأي عدد من البيوت.']),
        no(['They are two words for the same thing', 'كلمتان للشيء نفسه'], ['`Dog` is the class, `rex` refers to an object.', '`Dog` هو الصنف و`rex` يشير إلى كائن.']),
        no(['An object contains several classes', 'يحتوي الكائن على عدة أصناف'], ['Every object is created from exactly one class.', 'كل كائن يُنشأ من صنف واحد بالضبط.']),
      ]),
      predict('java', `
class Box {
    int n;

    Box(int n) {
        this.n = n;
    }
}

public class Main {
    public static void main(String[] args) {
        Box a = new Box(1);
        Box b = new Box(1);
        Box c = a;
        c.n = 7;
        System.out.println(a.n + " " + b.n + " " + (a == b) + " " + (a == c));
    }
}
`, '7 1 false true', ['`c` is the same object as `a`, so its 7 is visible through `a`. `b` is a separate object, even though it began with the same value.', '`c` هو الكائن نفسه الذي في `a` فتظهر السبعة من خلال `a`. أما `b` فكائن منفصل مع أنه بدأ بالقيمة نفسها.']),
      mcq(['How do you recognise a constructor?', 'كيف تتعرف على المُنشئ؟'], [
        no(['By the word `constructor`', 'بالكلمة `constructor`'], ['This word does not exist in Java.', 'لا توجد هذه الكلمة في جافا.']),
        yes(['It is called like the class and has no return type', 'اسمه اسم الصنف وليس له نوع إعادة'], ['If you write `void` in front of it, it becomes an ordinary method that nobody calls. A nasty trap!', 'إذا كتبت `void` قبله صار دالة عادية لا يستدعيها أحد. فخ خبيث!']),
        no(['It is always the first method', 'هو دائمًا أول دالة'], ['The position does not matter.', 'الموضع لا يهم.']),
      ]),
    ],
    src: ['ja-objects', 'ja-jls'],
  },

  'ja-encapsulation': {
    goal: ['You will protect the data of an object from nonsense and decide who may see what.', 'ستحمي بيانات الكائن من القيم العبثية وتقرر من يحق له رؤية ماذا.'],
    blocks: [
      h('Encapsulation', 'التغليف'),
      p('If anybody can write into a field, sooner or later something impossible will be there: an account with a balance nobody paid in, a person with the age −5. [[encapsulation|Encapsulation]] means that the object guards its data itself. From outside, you can only use its methods, and they check what you want.', 'إذا استطاع أي أحد الكتابة في حقل فسيظهر فيه عاجلًا أم آجلًا شيء مستحيل: حساب برصيد لم يدفعه أحد، أو شخص عمره ‎−5. يعني [[encapsulation|التغليف]] أن الكائن يحرس بياناته بنفسه، فلا تستخدم من الخارج إلا دواله وهي تفحص ما تريده.'),
      java(`
class Account {
    private double balance;

    void deposit(double amount) {
        if (amount <= 0) {
            System.out.println("Refused: " + amount);
            return;
        }
        balance += amount;
    }

    double getBalance() {
        return balance;
    }
}

public class Main {
    public static void main(String[] args) {
        Account a = new Account();
        a.deposit(100);
        a.deposit(-500);
        System.out.println(a.getBalance());
    }
}
`, 'Refused: -500.0\n100.0', {
        notes: {
          2: ['`private`: only the methods of this class can get at it.', '`private`: لا تصل إليه إلا دوال هذا الصنف.'],
          5: ['There is a single door, and a guard stands there.', 'يوجد باب واحد يقف عنده حارس.'],
          12: ['A **getter**: may be read, but not written.', 'دالة **getter**: تسمح بالقراءة لا بالكتابة.'],
        },
      }),
      vis('capsule-java'),
      p('Whoever goes past the door is stopped by the compiler:', 'ومن يتجاوز الباب يوقفه المترجم:'),
      java(`
class Account {
    private double balance;
}

public class Main {
    public static void main(String[] args) {
        Account a = new Account();
        a.balance = 1000000;
    }
}
`, '', { err: 'balance has private access in Account' }),
      p('In Python, an underscore (`_balance`) is only a request to keep out. In Java the rule is enforced.', 'الشرطة السفلية في بايثون (`_balance`) مجرد رجاء بعدم الاقتراب، أما في جافا فالقاعدة مفروضة.'),
      tip('Rule of thumb: make all fields `private`. Write a getter only if somebody outside needs the value, and a setter (`setName`) only if it may really be changed from outside.', 'قاعدة عملية: اجعل كل الحقول `private`. اكتب getter فقط إذا احتاج أحد في الخارج إلى القيمة، وsetter (`setName`) فقط إذا جاز تغييرها من الخارج فعلًا.'),

      h('Access modifiers', 'مُحدِّدات الوصول'),
      p('There are four levels of access. The word stands in front of the class, the field or the method.', 'توجد أربع درجات للوصول، وتوضع الكلمة قبل الصنف أو الحقل أو الدالة.'),
      table(
        [['Word', 'الكلمة'], ['Same class', 'الصنف نفسه'], ['Same package', 'الحزمة نفسها'], ['Child class elsewhere', 'صنف ابن في حزمة أخرى'], ['Everyone', 'الجميع']],
        ['private', ['yes', 'نعم'], ['no', 'لا'], ['no', 'لا'], ['no', 'لا']],
        [['(no word)', '(دون كلمة)'], ['yes', 'نعم'], ['yes', 'نعم'], ['no', 'لا'], ['no', 'لا']],
        ['protected', ['yes', 'نعم'], ['yes', 'نعم'], ['yes', 'نعم'], ['no', 'لا']],
        ['public', ['yes', 'نعم'], ['yes', 'نعم'], ['yes', 'نعم'], ['yes', 'نعم']],
      ),
      p('A [[package|package]] is a folder for classes that belong together. Small programs like those in this course live in a single one.', '[[package|الحزمة]] مجلد لأصناف ينتمي بعضها إلى بعض. والبرامج الصغيرة كبرامج هذه الدورة تعيش كلها في حزمة واحدة.'),
      ex(sort(
        ['Public or private?', 'عام أم خاص؟'],
        ['public', 'private'].map((x) => [x, x] as const),
        [
          [['The method `withdraw` of a cash machine', 'الدالة `withdraw` في صراف آلي'], 0, ['Everybody should be able to use it. The checks are inside.', 'يجب أن يستطيع الجميع استخدامها، والفحوص بداخلها.']],
          [['The stored PIN', 'رقم PIN المخزَّن'], 1, ['Nobody outside should read it.', 'لا ينبغي لأحد في الخارج قراءته.']],
          [['A helper method `checkPin`, used only by `withdraw`', 'دالة مساعدة `checkPin` تستخدمها `withdraw` فقط'], 1, ['Inner workings. What is not visible can be changed later without breaking other code.', 'تفاصيل داخلية. وما لا يُرى يمكن تغييره لاحقًا دون إفساد شيفرة أخرى.']],
          [['`main`', '`main`'], 0, ['It is called from outside, by the JVM.', 'تُستدعى من الخارج، من JVM.']],
        ],
      )),

      h('Static members', 'الأعضاء الساكنة'),
      p('An ordinary field exists once **per object**. With `static` it exists once **for the whole class**, shared by all objects.', 'الحقل العادي موجود مرة **لكل كائن**. ومع `static` يوجد مرة **للصنف كله** وتشترك فيه كل الكائنات.'),
      java(`
class Ticket {
    private static int sold = 0;
    static final double PRICE = 7.5;
    private int number;

    Ticket() {
        sold++;
        number = sold;
    }

    static int getSold() {
        return sold;
    }

    int getNumber() {
        return number;
    }
}

public class Main {
    public static void main(String[] args) {
        Ticket a = new Ticket();
        Ticket b = new Ticket();
        System.out.println(a.getNumber() + " " + b.getNumber());
        System.out.println(Ticket.getSold() * Ticket.PRICE);
    }
}
`, '1 2\n15.0', {
        notes: {
          2: ['One counter for all tickets.', 'عدّاد واحد لكل التذاكر.'],
          3: ['`static final`: a constant that belongs to the class.', '`static final`: ثابت يتبع الصنف.'],
          8: ['Every ticket remembers its own number.', 'تتذكر كل تذكرة رقمها الخاص.'],
          25: ['Called with the class name. No object is needed.', 'تُستدعى باسم الصنف دون حاجة إلى كائن.'],
        },
      }),
      p('This also explains a frequent message. A static method belongs to no object, so it cannot simply use an ordinary field. Which object’s field would be meant?', 'وهذا يفسر رسالة شائعة. الدالة الساكنة لا تتبع أي كائن، فلا تستطيع استخدام حقل عادي ببساطة. حقل أي كائن سيكون المقصود؟'),
      java(`
public class Main {
    int points = 5;

    public static void main(String[] args) {
        System.out.println(points);
    }
}
`, '', { err: 'non-static variable points cannot be referenced from a static context' }),
    ],
    check: [
      mcq(['Why is `private int age` with a checking method better than `public int age`?', 'لماذا `private int age` مع دالة تفحص أفضل من `public int age`؟'], [
        yes(['The class can prevent impossible values', 'يستطيع الصنف منع القيم المستحيلة'], ['All changes go through one place where they are checked.', 'تمر كل التغييرات من مكان واحد تُفحص فيه.']),
        no(['Private fields are faster', 'الحقول الخاصة أسرع'], ['Speed is not the point.', 'السرعة ليست هي المسألة.']),
        no(['The data is encrypted', 'تكون البيانات مشفّرة'], ['`private` regulates which code may use the name. It does not protect against somebody who controls the computer.', 'تنظم `private` أي شيفرة يحق لها استخدام الاسم، ولا تحمي ممن يتحكم بالحاسوب.']),
      ]),
      predict('java', `
class Lamp {
    static int total = 0;
    int id;

    Lamp() {
        total++;
        id = total;
    }
}

public class Main {
    public static void main(String[] args) {
        Lamp a = new Lamp();
        Lamp b = new Lamp();
        new Lamp();
        System.out.println(a.id + " " + b.id + " " + Lamp.total);
    }
}
`, '1 2 3', ['`total` is shared and has counted three lamps. Each `id` kept the value it had at the birth of its lamp.', '`total` مشترك وقد عدّ ثلاثة مصابيح. واحتفظ كل `id` بالقيمة التي كانت عند ولادة مصباحه.']),
      fill('java', ['The temperature may be read from outside but not written.', 'يمكن قراءة الحرارة من الخارج لا كتابتها.'], `
class Sensor {
    ⟦0⟧ double value = 21.5;

    double getValue() {
        ⟦1⟧ value;
    }
}

public class Main {
    public static void main(String[] args) {
        System.out.println(new Sensor().getValue());
    }
}
`, [
        ['private', ['Without this word every class in the same package could overwrite the value.', 'من دون هذه الكلمة يستطيع كل صنف في الحزمة نفسها تغيير القيمة.']],
        ['return', ['Hands out a copy of the number.', 'تسلّم نسخة من العدد.']],
      ], '21.5'),
    ],
    src: ['ja-objects', 'ja-packages-doc', 'ja-jls'],
  },

  'ja-inheritance': {
    goal: ['You will build new classes on existing ones and let one and the same call do the right thing for different objects.', 'ستبني أصنافًا جديدة على أصناف موجودة، وتجعل الاستدعاء نفسه يفعل الصواب مع كائنات مختلفة.'],
    blocks: [
      h('Inheritance', 'الوراثة'),
      p('Cats and dogs have a lot in common. Instead of writing everything twice, put the common part into a parent class. With `extends` a class takes over its fields and methods, and adds or changes only what is special. (What is `private` in the parent stays out of reach.)', 'بين القطط والكلاب صفات مشتركة كثيرة. بدل كتابة كل شيء مرتين ضع المشترك في صنف أب. ومع `extends` يأخذ الصنف حقوله ودواله ويضيف أو يغيّر ما يخصه فقط. (أما ما هو `private` في الأب فيبقى بعيدًا عن المتناول.)'),
      java(`
class Animal {
    String name;

    Animal(String name) {
        this.name = name;
    }

    void eat() {
        System.out.println(name + " eats.");
    }

    String sound() {
        return "...";
    }
}

class Cat extends Animal {
    Cat(String name) {
        super(name);
    }

    @Override
    String sound() {
        return "Meow";
    }
}

public class Main {
    public static void main(String[] args) {
        Cat tom = new Cat("Tom");
        tom.eat();
        System.out.println(tom.sound());
    }
}
`, 'Tom eats.\nMeow', {
        notes: {
          17: ['A cat **is an** animal.', 'القطة **هي** حيوان.'],
          19: ['Calls the constructor of the parent. It has to be there, because `Animal` insists on a name.', 'يستدعي مُنشئ الأب. وهو ضروري لأن `Animal` يصر على وجود اسم.'],
          22: ['Asks the compiler to check that a method of this name really exists in the parent.', 'يطلب من المترجم التأكد من وجود دالة بهذا الاسم في الأب فعلًا.'],
          31: ['Inherited: `Cat` contains no line about eating.', 'موروثة: لا يوجد في `Cat` أي سطر عن الأكل.'],
        },
      }),
      vis('family-java'),
      p('`@Override` protects you from slips. If you write `sund()` by mistake, you get a message instead of a second method that nobody ever calls:', 'تحميك `@Override` من الزلات. إذا كتبت `sund()` بالخطأ حصلت على رسالة بدل دالة ثانية لا يستدعيها أحد أبدًا:'),
      java(`
class Animal {
    String sound() {
        return "...";
    }
}

class Cow extends Animal {
    @Override
    String sund() {
        return "Moo";
    }
}

public class Main {
    public static void main(String[] args) {
        System.out.println(new Cow().sound());
    }
}
`, '', { err: 'method does not override or implement a method from a supertype' }),
      p('A few facts: every class has exactly **one** parent (Python allows several). If you name none, the parent is `Object`, from which `toString` and `equals` come. And with `super.sound()` you can still call the version of the parent.', 'بعض الحقائق: لكل صنف أب **واحد** بالضبط (تسمح بايثون بعدة آباء). وإذا لم تذكر أبًا فالأب هو `Object` ومنه تأتي `toString` و`equals`. ومع `super.sound()` تستطيع استدعاء نسخة الأب.'),

      h('Polymorphism', 'تعدد الأشكال'),
      p('[[polymorphism|Polymorphism]] sounds complicated, but means something simple: a variable of the type `Animal` may hold any kind of animal, and at the call **the object decides** which version runs.', 'تبدو كلمة [[polymorphism|تعدد الأشكال]] معقدة لكن معناها بسيط: متغيّر من النوع `Animal` يستطيع حمل أي نوع من الحيوانات، وعند الاستدعاء **يقرر الكائن** أي نسخة تُنفَّذ.'),
      trace('ja-inheritance', 'java', `
class Animal {
    String sound() {
        return "...";
    }
}

class Dog extends Animal {
    @Override
    String sound() {
        return "Woof";
    }
}

class Fish extends Animal {
}

public class Main {
    public static void main(String[] args) {
        Animal[] zoo = {new Dog(), new Fish()};
        for (Animal a : zoo) {
            System.out.println(a.sound());
        }
    }
}
`, {
        notes: {
          14: ['Changes nothing, so the version of the parent applies.', 'لا يغيّر شيئًا فتسري نسخة الأب.'],
          19: ['Different objects in one array.', 'كائنات مختلفة في مصفوفة واحدة.'],
          21: ['The same line, but a different method each time.', 'السطر نفسه لكن الدالة مختلفة كل مرة.'],
        },
      }),
      p('The advantage: when a `Lion` is added tomorrow, the loop does not have to be changed. Without polymorphism you would need an `if` for every animal there.', 'والفائدة: إذا أضيف `Lion` غدًا فلا حاجة إلى تغيير الحلقة. ومن دون تعدد الأشكال ستحتاج فيها إلى `if` لكل حيوان.'),
      like('You press “play” on any device. The record player lowers its arm, the phone starts a stream. The same button, but each device knows itself what it means.', 'تضغط زر «تشغيل» على أي جهاز. مشغّل الأسطوانات ينزل ذراعه والهاتف يبدأ البث. الزر نفسه وكل جهاز يعرف بنفسه معناه.'),
      warn('Inherit only if the sentence “An X is a Y” is right. A car **has** an engine; it is not one. In that case a field is correct: `Engine engine;`.', 'لا تستخدم الوراثة إلا إذا صحت الجملة «س هو ص». السيارة **لديها** محرك وليست محركًا. في هذه الحالة الصحيح هو حقل: `Engine engine;`.'),
      ex(predict('java', `
class A {
    String who() {
        return "A";
    }

    void show() {
        System.out.println("I am " + who());
    }
}

class B extends A {
    @Override
    String who() {
        return "B";
    }
}

public class Main {
    public static void main(String[] args) {
        A x = new B();
        x.show();
    }
}
`, 'I am B', ['`show` comes from `A`, but the object is a `B`. Inside `show`, too, the object decides which `who` is meant.', 'تأتي `show` من `A` لكن الكائن من `B`. وحتى داخل `show` يقرر الكائن أي `who` هي المقصودة.'])),
      adv('With `final class Cat` a class cannot be extended any further, and with `final` in front of a method it cannot be overridden. `String` for example is `final`, so that nobody can smuggle in a “text” that changes.', 'مع `final class Cat` لا يمكن الوراثة من الصنف، ومع `final` قبل دالة لا يمكن استبدالها. الصنف `String` مثلًا `final` لكي لا يدسّ أحد «نصًا» قابلًا للتغيير.'),
    ],
    check: [
      mcq(['Which inheritance makes sense?', 'أي وراثة منطقية؟'], [
        yes('class Truck extends Vehicle', ['A truck is a vehicle.', 'الشاحنة مركبة.']),
        no('class Kitchen extends House', ['A kitchen is part of a house, but not a house.', 'المطبخ جزء من البيت وليس بيتًا.']),
        no('class Person extends Heart', ['A person has a heart.', 'الإنسان لديه قلب.']),
      ]),
      fill('java', ['Complete the child class.', 'أكمل الصنف الابن.'], `
class Employee {
    String name;

    Employee(String name) {
        this.name = name;
    }

    int bonus() {
        return 100;
    }
}

class Manager ⟦0⟧ Employee {
    Manager(String name) {
        ⟦1⟧(name);
    }

    @Override
    int bonus() {
        return ⟦2⟧.bonus() * 3;
    }
}

public class Main {
    public static void main(String[] args) {
        Employee e = new Manager("Mona");
        System.out.println(e.name + " " + e.bonus());
    }
}
`, [
        ['extends', ['Takes over fields and methods.', 'يأخذ الحقول والدوال.']],
        ['super', ['The constructor of the parent stores the name.', 'مُنشئ الأب يخزّن الاسم.']],
        ['super', ['The version of the parent (100) is the basis for its own.', 'نسخة الأب (100) هي الأساس لنسخته.']],
      ], 'Mona 300'),
      mcq(['`Animal a = new Dog();` Which method runs at `a.sound()`?', '`Animal a = new Dog();` أي دالة تُنفَّذ عند `a.sound()`؟'], [
        no(['The one of `Animal`, because of the type of the variable', 'دالة `Animal` بسبب نوع المتغيّر'], ['The type of the variable decides **which** methods may be called, not which version runs.', 'نوع المتغيّر يحدد **ما** يجوز استدعاؤه وليس أي نسخة تُنفَّذ.']),
        yes(['The one of `Dog`, because the object is a dog', 'دالة `Dog` لأن الكائن كلب'], ['That is polymorphism.', 'هذا هو تعدد الأشكال.']),
        no(['Both, one after the other', 'كلتاهما بالتتابع'], ['Only if `Dog` calls `super.sound()` itself.', 'فقط إذا استدعت `Dog` بنفسها `super.sound()`.']),
      ]),
    ],
    src: ['ja-inherit', 'ja-jls'],
  },

  'ja-abstraction': {
    goal: ['You will describe what something must be able to do without saying how, and build programs whose parts can be exchanged.', 'ستصف ما يجب أن يستطيعه شيء دون أن تقول كيف، وتبني برامج يمكن استبدال أجزائها.'],
    blocks: [
      h('Abstraction', 'التجريد'),
      p('How large is the area of “a shape”? There is no answer, because it depends on the shape. But we know that every shape **has** an area. With `abstract` you say exactly that: the method must exist, and every child class has to write its own version.', 'ما مساحة «شكل»؟ لا جواب، فالأمر يعتمد على الشكل. لكننا نعرف أن لكل شكل مساحة. وهذا بالضبط ما تقوله `abstract`: يجب أن توجد الدالة وعلى كل صنف ابن أن يكتب نسخته.'),
      java(`
abstract class Shape {
    abstract double area();

    void describe() {
        System.out.printf("Area: %.1f%n", area());
    }
}

class Square extends Shape {
    double side;

    Square(double side) {
        this.side = side;
    }

    @Override
    double area() {
        return side * side;
    }
}

class Circle extends Shape {
    double r;

    Circle(double r) {
        this.r = r;
    }

    @Override
    double area() {
        return Math.PI * r * r;
    }
}

public class Main {
    public static void main(String[] args) {
        Shape[] shapes = {new Square(3), new Circle(1)};
        for (Shape s : shapes) {
            s.describe();
        }
    }
}
`, 'Area: 9.0\nArea: 3.1', {
        notes: {
          1: ['An abstract class: a plan with a gap.', 'صنف مجرّد: مخطط فيه فراغ.'],
          2: ['Only the head, no block. A promise.', 'الرأس فقط دون جزء تنفيذي. وعد.'],
          5: ['Uses the promised method, although it is not written yet.', 'يستخدم الدالة الموعودة مع أنها لم تُكتب بعد.'],
        },
      }),
      p('The compiler watches over both sides of the promise. Nobody can create an unfinished object, and no child class can forget its duty:', 'ويراقب المترجم طرفي الوعد: لا يستطيع أحد إنشاء كائن غير مكتمل، ولا ينسى أي صنف ابن واجبه:'),
      java(`
abstract class Shape {
    abstract double area();
}

public class Main {
    public static void main(String[] args) {
        Shape s = new Shape();
    }
}
`, '', { err: 'Shape is abstract; cannot be instantiated' }),
      java(`
abstract class Shape {
    abstract double area();
}

class Triangle extends Shape {
}

public class Main {
    public static void main(String[] args) {
        Shape s = new Triangle();
    }
}
`, '', { err: 'Triangle is not abstract and does not override abstract method area() in Shape' }),
      p('In daily life you use abstraction all the time. You drive a car with steering wheel and pedals and need not know how the engine works. If the engine is replaced by an electric motor, you still drive the same way.', 'تستخدم التجريد كل يوم. تقود سيارة بمقود ودواسات دون أن تعرف كيف يعمل المحرك. وإذا استُبدل بمحرك كهربائي فستقود بالطريقة نفسها.'),

      h('Interfaces', 'الواجهات'),
      p('An [[interface|interface]] goes one step further: at its core it is a list of promises. A class can have just one parent, but it can fulfil **any number** of interfaces. The word is `implements`.', 'وتذهب [[interface|الواجهة]] خطوة أبعد: هي في جوهرها قائمة وعود. للصنف أب واحد فقط لكنه يستطيع تنفيذ **أي عدد** من الواجهات. والكلمة هي `implements`.'),
      java(`
interface Payable {
    double cost();
}

interface Printable {
    String label();
}

class Ticket implements Payable, Printable {
    public double cost() {
        return 12.5;
    }

    public String label() {
        return "Cinema ticket";
    }
}

class Snack implements Payable {
    public double cost() {
        return 4;
    }
}

public class Main {
    static double total(Payable[] items) {
        double sum = 0;
        for (Payable p : items) {
            sum += p.cost();
        }
        return sum;
    }

    public static void main(String[] args) {
        Payable[] cart = {new Ticket(), new Snack()};
        System.out.println(total(cart));
    }
}
`, '16.5', {
        notes: {
          1: ['A list of abilities.', 'قائمة قدرات.'],
          10: ['The methods an interface promises are `public`, so the word has to be written here.', 'الدوال التي تعد بها الواجهة عامة (`public`)، لذلك يجب كتابة الكلمة هنا.'],
          26: ['Does not care what it is, only whether it costs something.', 'لا يهمها ما هو الشيء بل أن له تكلفة.'],
          35: ['Ticket and snack are not related, and yet they fit into one array.', 'لا قرابة بين التذكرة والوجبة ومع ذلك تتسع لهما مصفوفة واحدة.'],
        },
      }),
      like('A socket in the wall is an interface. It does not ask whether a lamp or a laptop comes. Whatever has the right plug gets power.', 'المقبس في الجدار واجهة. لا يسأل هل القادم مصباح أم حاسوب، فكل ما له القابس المناسب يحصل على الكهرباء.'),
      table(
        [['', ''], ['Abstract class', 'صنف مجرّد'], ['Interface', 'واجهة']],
        [['Says', 'يقول'], ['what something **is**', 'ما **هو** الشيء'], ['what something **can do**', 'ما **يستطيعه** الشيء']],
        [['How many', 'كم'], ['one parent', 'أب واحد'], ['any number', 'أي عدد']],
        [['Fields', 'الحقول'], ['yes', 'نعم'], ['only constants', 'الثوابت فقط']],
        [['Finished methods', 'دوال جاهزة'], ['yes', 'نعم'], ['yes, with `default`', 'نعم، مع `default`']],
        [['Example', 'مثال'], 'Shape', 'Comparable, List'],
      ),
      p('You have already seen an interface of the class library: a `List` promises `add`, `get` and `size`, while `ArrayList` and `LinkedList` fulfil the promise in quite different ways. Python often does without such a declaration. There it is enough that an object has the right method (“duck typing”).', 'وفي مكتبة الأصناف واجهات كثيرة: تعد `List` بوجود `add` و`get` و`size`، وينفّذ `ArrayList` و`LinkedList` الوعد بطريقتين مختلفتين تمامًا. وكثيرًا ما تستغني بايثون عن هذا التصريح، فيكفي هناك أن تكون للكائن الدالة المناسبة (duck typing).'),
      ex(bug('java', ['The compiler reports that `Robot` does not fulfil its promise. Which line has to be changed?', 'يبلغ المترجم أن `Robot` لا يفي بوعده. أي سطر يجب تغييره؟'], `
interface Greeter {
    String greet(String name);
}

class Robot implements Greeter {
    public String greet() {
        return "BEEP Lina";
    }
}

public class Main {
    public static void main(String[] args) {
        Greeter g = new Robot();
        System.out.println(g.greet("Lina"));
    }
}
`, 6, '    public String greet(String name) {', 'BEEP Lina', ['Name **and** parameters have to match. `greet()` without a parameter is a different method (overloading).', 'يجب أن يتطابق الاسم **و**المُعاملات. `greet()` دون مُعامل دالة أخرى (تحميل زائد).'])),
    ],
    check: [
      mcq(['Birds, planes and drones can fly, but are not related. What do you use for `fly()`?', 'الطيور والطائرات والمسيّرات تطير لكن لا قرابة بينها. ماذا تستخدم لـ `fly()`؟'], [
        no(['A common parent class', 'صنف أب مشترك'], ['Bird and plane have hardly anything else in common, and each class has only one parent to give away.', 'لا يكاد يجمع الطائر والطائرة شيء آخر، ولكل صنف أب واحد فقط.']),
        yes(['An interface `Flyable`', 'واجهة `Flyable`'], ['An ability that quite different things can have.', 'قدرة يمكن أن تملكها أشياء مختلفة تمامًا.']),
        no(['Three separate methods with different names', 'ثلاث دوال بأسماء مختلفة'], ['Then you could not treat them alike.', 'عندها لا يمكنك معاملتها بالطريقة نفسها.']),
      ]),
      mcq(['What may you do with an abstract class?', 'ماذا يمكنك أن تفعل بصنف مجرّد؟'], [
        yes(['Use it as the type of a variable', 'استخدامه نوعًا لمتغيّر'], ['`Shape s = new Square(3);` is perfectly fine.', '`Shape s = new Square(3);` صحيح تمامًا.']),
        no(['Create an object with `new`', 'إنشاء كائن بـ `new`'], ['Something is still missing in the plan.', 'ما زال في المخطط نقص.']),
        no(['Nothing, it is only documentation', 'لا شيء، فهو توثيق فقط'], ['The finished methods in it are really inherited.', 'الدوال الجاهزة فيه تورَّث فعلًا.']),
      ]),
      predict('java', `
interface Animal {
    String sound();

    default String twice() {
        return sound() + sound();
    }
}

class Duck implements Animal {
    public String sound() {
        return "Quack";
    }
}

public class Main {
    public static void main(String[] args) {
        System.out.println(new Duck().twice());
    }
}
`, 'QuackQuack', ['`twice` is a finished method of the interface. It uses the promised `sound`, which `Duck` supplies.', '`twice` دالة جاهزة في الواجهة تستخدم `sound` الموعودة التي توفرها `Duck`.']),
    ],
    src: ['ja-interfaces', 'ja-inherit', 'ja-jls'],
  },
} satisfies LessonFile;
