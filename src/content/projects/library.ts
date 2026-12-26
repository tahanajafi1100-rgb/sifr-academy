import { java, like, p, py, tip } from '../dsl.ts';
import type { ProjectBody } from './index.ts';
import { both, step, whole } from './kit.ts';

const session = ['lend Algebra Lina', 'lend Algebra Omar', 'lend Optics Lina', 'lend Canon Lina', 'list', 'return Algebra', 'lend Algebra Omar', 'lend Poetry Omar', 'help', 'quit'];
const out = `
Commands: lend BOOK MEMBER, return BOOK, list, quit
> ‹lend Algebra Lina›
Lina now has Algebra
> ‹lend Algebra Omar›
Not possible: Algebra is with Lina
> ‹lend Optics Lina›
Lina now has Optics
> ‹lend Canon Lina›
Not possible: Lina already has 2 books
> ‹list›
Algebra: with Lina
Canon: on the shelf
Optics: with Lina
> ‹return Algebra›
Algebra is back
> ‹lend Algebra Omar›
Omar now has Algebra
> ‹lend Poetry Omar›
Not possible: there is no Poetry here
> ‹help›
Commands: lend BOOK MEMBER, return BOOK, list, quit
> ‹quit›`;

const body: ProjectBody = {
  what: ['A library with books, members and loans. The special thing about it is the rules: a book can be with only one person at a time, and nobody may have more than two at once. You will build these rules into the program in such a way that nobody can get around them, not even by mistake.', 'مكتبة فيها كتب وأعضاء وإعارات. والمميز فيها هو القواعد: لا يكون الكتاب إلا عند شخص واحد في الوقت نفسه، ولا يحمل أحد أكثر من كتابين. ستبني هذه القواعد داخل البرنامج بحيث لا يستطيع أحد تجاوزها ولو بالخطأ.'],
  needs: [
    ['The library knows its books and its members. Unknown names are reported.', 'تعرف المكتبة كتبها وأعضاءها، ويُبلَّغ عن الأسماء المجهولة.'],
    ['A book that has been lent cannot be lent again until it is back.', 'الكتاب المُعار لا يُعار ثانية حتى يعود.'],
    ['Nobody has more than two books at the same time.', 'لا يحمل أحد أكثر من كتابين في الوقت نفسه.'],
    ['Every refused request comes with the reason.', 'كل طلب مرفوض يأتي مع سببه.'],
    ['The user types complete commands such as `lend Algebra Lina`.', 'يكتب المستخدم أوامر كاملة مثل `lend Algebra Lina`.'],
  ],
  before: { java: ['ja-classes', 'ja-encapsulation', 'ja-throw', 'ja-hash'], python: ['py-classes', 'py-encapsulation', 'py-try', 'py-dicts'] },
  steps: [
    step(['Think about what has to be remembered', 'فكّر فيما يجب تذكّره'],
      p('Before writing any code: which facts does the program need? The titles, the members, and for each book **who has it**. One could also note for every member which books they have. But then the same fact would stand in two places, and one day the two would contradict each other.', 'قبل كتابة أي شيفرة: ما الحقائق التي يحتاجها البرنامج؟ العناوين والأعضاء، ولكل كتاب **عند من هو**. ويمكن أيضًا تسجيل كتب كل عضو عنده. لكن الحقيقة نفسها ستوجد عندها في مكانين، وسيتناقضان يومًا ما.'),
      p('So we store it only once, with the book. How many books someone has can be **counted** at any time.', 'لذلك نخزّنها مرة واحدة فقط مع الكتاب. أما عدد كتب الشخص فيمكن **عدّه** في أي وقت.'),
      like('Two clocks in one room: as soon as they show different times, you no longer know which one is right. One clock is enough.', 'ساعتان في غرفة واحدة: ما إن تختلفا حتى لا تعرف أيهما الصحيحة. ساعة واحدة تكفي.'),
    ),
    ...both(['Lend with rules', 'أعِر وفق القواعد'], [
      p('`lend` checks first and changes something only at the very end. If one of the checks fails, `raise` leaves the method, and everything stays as it was. The error has a class of its own. That way it cannot be confused with slips in the program.', 'تفحص `lend` أولًا ولا تغيّر شيئًا إلا في النهاية. وإذا فشل أحد الفحوص غادرت `raise` الدالة وبقي كل شيء كما كان. وللخطأ صنف خاص به فلا يختلط بزلات البرنامج نفسه.'),
      py(`
class LibraryError(Exception):
    pass

class Library:
    LIMIT = 2

    def __init__(self, titles):
        self.holder = {title: None for title in titles}

    def lend(self, title, name):
        if self.holder[title] is not None:
            raise LibraryError(f"{title} is with {self.holder[title]}")
        if list(self.holder.values()).count(name) >= self.LIMIT:
            raise LibraryError(f"{name} already has {self.LIMIT} books")
        self.holder[title] = name

library = Library(["Algebra", "Optics", "Canon"])
library.lend("Algebra", "Lina")
library.lend("Optics", "Lina")
for title, name in [("Algebra", "Omar"), ("Canon", "Lina")]:
    try:
        library.lend(title, name)
    except LibraryError as error:
        print("Not possible:", error)
`, 'Not possible: Algebra is with Lina\nNot possible: Lina already has 2 books', { notes: { 1: ['An error class of our own. It needs nothing but a name.', 'صنف خطأ خاص بنا، لا يحتاج إلا إلى اسم.'], 8: ['title → name of the borrower, or `None` if the book is on the shelf.', 'عنوان ← اسم المستعير، أو `None` إذا كان الكتاب على الرف.'], 13: ['Nothing is stored about members. We count how often the name appears.', 'لا يُخزَّن شيء عن الأعضاء، بل نعدّ كم مرة يظهر الاسم.'], 15: ['The only line that changes something. Whoever arrives here has passed all checks.', 'السطر الوحيد الذي يغيّر شيئًا. ومن يصل إلى هنا اجتاز كل الفحوص.'] } }),
    ], [
      p('`lend` checks first and changes something only at the very end. If one of the checks fails, `throw` leaves the method, and everything stays as it was. The exception has a class of its own. That way it cannot be confused with slips in the program.', 'تفحص `lend` أولًا ولا تغيّر شيئًا إلا في النهاية. وإذا فشل أحد الفحوص غادرت `throw` الدالة وبقي كل شيء كما كان. وللاستثناء صنف خاص به فلا يختلط بزلات البرنامج نفسه.'),
      java(`
class LibraryException extends RuntimeException {
    LibraryException(String message) {
        super(message);
    }
}

class Book {
    final String title;
    String holder;

    Book(String title) {
        this.title = title;
    }

    void lendTo(String name) {
        if (holder != null) {
            throw new LibraryException(title + " is with " + holder);
        }
        holder = name;
    }
}

public class Main {
    public static void main(String[] args) {
        Book book = new Book("Algebra");
        book.lendTo("Lina");
        try {
            book.lendTo("Omar");
        } catch (LibraryException e) {
            System.out.println("Not possible: " + e.getMessage());
        }
        System.out.println("Still with " + book.holder);
    }
}
`, 'Not possible: Algebra is with Lina\nStill with Lina', { notes: { 1: ['`RuntimeException` as the parent: whoever calls `lendTo` is not forced to write a `try`.', 'الأب `RuntimeException`: لا يُجبر من يستدعي `lendTo` على كتابة `try`.'], 9: ['The name of the borrower, or `null` if the book is on the shelf.', 'اسم المستعير، أو `null` إذا كان الكتاب على الرف.'], 19: ['The only line that changes something. Whoever arrives here has passed the check.', 'السطر الوحيد الذي يغيّر شيئًا. ومن يصل إلى هنا اجتاز الفحص.'] } }),
    ]),
    ...both(['Look up, or refuse', 'ابحث أو ارفض'], [
      p('What if someone wants a book that does not exist? A dictionary would answer with a `KeyError`, which means little to the user. Several methods need this check, so it gets a method of its own. The underscore in front of the name says: only for use inside the class.', 'ماذا لو أراد أحد كتابًا غير موجود؟ سيجيب القاموس بـ `KeyError` وهو لا يعني الكثير للمستخدم. وتحتاج عدة دوال إلى هذا الفحص فيحصل على دالة خاصة به. وتقول الشرطة السفلية قبل الاسم: للاستخدام داخل الصنف فقط.'),
      py(`
class LibraryError(Exception):
    pass

def check(name, known):
    if name not in known:
        raise LibraryError(f"there is no {name} here")

for title in ["Algebra", "Poetry"]:
    try:
        check(title, ["Algebra", "Optics"])
        print(title, "found")
    except LibraryError as error:
        print(error)
`, 'Algebra found\nthere is no Poetry here'),
    ], [
      p('What if someone wants a book that does not exist? A `Map` answers with `null`, and the program would crash a few lines later with a `NullPointerException`. So check at the source: this method either returns a real book or stops with a clear message.', 'ماذا لو أراد أحد كتابًا غير موجود؟ تجيب `Map` بـ `null` وينهار البرنامج بعد بضعة أسطر بـ `NullPointerException`. إذن افحص عند المصدر: إما أن تعيد هذه الدالة كتابًا حقيقيًا أو تتوقف برسالة واضحة.'),
      java(`
import java.util.Map;
import java.util.TreeMap;

public class Main {
    static final Map<String, String> BOOKS = new TreeMap<>();

    static String book(String title) {
        String book = BOOKS.get(title);
        if (book == null) {
            throw new IllegalArgumentException("there is no " + title + " here");
        }
        return book;
    }

    public static void main(String[] args) {
        BOOKS.put("Algebra", "Algebra, by al-Khwarizmi");
        System.out.println(book("Algebra"));
        try {
            System.out.println(book("Poetry"));
        } catch (IllegalArgumentException e) {
            System.out.println(e.getMessage());
        }
    }
}
`, 'Algebra, by al-Khwarizmi\nthere is no Poetry here'),
    ]),
    ...both(['Understand a whole command', 'افهم أمرًا كاملًا'], [
      p('The user types everything in one line. `split` breaks it into words, and `match` compares the list of words with patterns. In doing so it even gives the parts names: for `lend Algebra Lina`, `title` becomes `Algebra` and `name` becomes `Lina`.', 'يكتب المستخدم كل شيء في سطر واحد. تقسمه `split` إلى كلمات وتقارن `match` قائمة الكلمات بأنماط. وتعطي الأجزاء أسماء في الوقت نفسه: مع `lend Algebra Lina` يصبح `title` هو `Algebra` ويصبح `name` هو `Lina`.'),
      py(`
def understand(line):
    match line.split():
        case ["lend", title, name]:
            return f"lend {title} to {name}"
        case ["return", title]:
            return f"take {title} back"
        case _:
            return "I do not understand that"

print(understand("lend Algebra Lina"))
print(understand("return Algebra"))
print(understand("lend Algebra"))
`, 'lend Algebra to Lina\ntake Algebra back\nI do not understand that', { notes: { 3: ['Fits only lists with exactly three words, the first of which is `lend`.', 'لا يناسب إلا قوائم من ثلاث كلمات بالضبط أولها `lend`.'], 7: ['Everything else, including a `lend` with a word missing.', 'كل ما عدا ذلك، ومنه `lend` تنقصه كلمة.'] } }),
      tip('`match` with patterns exists since Python 3.10. With `if` you would write: `words[0] == "lend" and len(words) == 3`.', 'توجد `match` مع الأنماط منذ Python 3.10. ومع `if` كنت ستكتب: `words[0] == "lend" and len(words) == 3`.'),
    ], [
      p('The user types everything in one line. `split` breaks it into words. Before you use a word, check that there are enough of them. Otherwise `lend Algebra` would lead to an `ArrayIndexOutOfBoundsException`.', 'يكتب المستخدم كل شيء في سطر واحد، وتقسمه `split` إلى كلمات. وقبل أن تستخدم كلمة تأكد من وجود عدد كافٍ منها، وإلا أدى `lend Algebra` إلى `ArrayIndexOutOfBoundsException`.'),
      java(`
public class Main {
    static String understand(String line) {
        String[] words = line.split(" ");
        if (words[0].equals("lend") && words.length == 3) {
            return "lend " + words[1] + " to " + words[2];
        }
        if (words[0].equals("return") && words.length == 2) {
            return "take " + words[1] + " back";
        }
        return "I do not understand that";
    }

    public static void main(String[] args) {
        System.out.println(understand("lend Algebra Lina"));
        System.out.println(understand("return Algebra"));
        System.out.println(understand("lend Algebra"));
    }
}
`, 'lend Algebra to Lina\ntake Algebra back\nI do not understand that'),
    ]),
    step(['One place for all refusals', 'مكان واحد لكل حالات الرفض'],
      p('In the complete program there is only a single `try`, around the execution of a command. No matter which rule was broken, and in which method: the message arrives there, is printed, and the loop goes on. That is the real strength of exceptions.', 'في البرنامج الكامل يوجد `try` واحد فقط حول تنفيذ الأمر. وأيًا كانت القاعدة المكسورة وفي أي دالة: تصل الرسالة إلى هناك وتُطبع وتستمر الحلقة. وهذه هي القوة الحقيقية للاستثناءات.'),
    ),
  ],
  code: {
    java: whole(`
import java.util.List;
import java.util.Map;
import java.util.Scanner;
import java.util.TreeMap;

class LibraryException extends RuntimeException {
    LibraryException(String message) {
        super(message);
    }
}

class Book {
    private final String title;
    private String holder;

    Book(String title) {
        this.title = title;
    }

    String getHolder() {
        return holder;
    }

    void lendTo(String name) {
        if (holder != null) {
            throw new LibraryException(title + " is with " + holder);
        }
        holder = name;
    }

    void giveBack() {
        if (holder == null) {
            throw new LibraryException(title + " was not lent");
        }
        holder = null;
    }

    @Override
    public String toString() {
        return title + ": " + (holder == null ? "on the shelf" : "with " + holder);
    }
}

class Library {
    private static final int LIMIT = 2;
    private final Map<String, Book> books = new TreeMap<>();
    private final List<String> members;

    Library(List<String> titles, List<String> members) {
        for (String title : titles) {
            books.put(title, new Book(title));
        }
        this.members = members;
    }

    void lend(String title, String name) {
        if (!members.contains(name)) {
            throw new LibraryException("there is no " + name + " here");
        }
        if (booksOf(name) >= LIMIT) {
            throw new LibraryException(name + " already has " + LIMIT + " books");
        }
        book(title).lendTo(name);
    }

    void giveBack(String title) {
        book(title).giveBack();
    }

    String report() {
        StringBuilder text = new StringBuilder();
        for (Book b : books.values()) {
            text.append(b).append("\\n");
        }
        return text.toString().strip();
    }

    private Book book(String title) {
        Book book = books.get(title);
        if (book == null) {
            throw new LibraryException("there is no " + title + " here");
        }
        return book;
    }

    private int booksOf(String name) {
        int count = 0;
        for (Book b : books.values()) {
            if (name.equals(b.getHolder())) {
                count++;
            }
        }
        return count;
    }
}

public class Main {
    static final String HELP = "Commands: lend BOOK MEMBER, return BOOK, list, quit";

    static String carryOut(Library library, String[] words) {
        if (words[0].equals("lend") && words.length == 3) {
            library.lend(words[1], words[2]);
            return words[2] + " now has " + words[1];
        }
        if (words[0].equals("return") && words.length == 2) {
            library.giveBack(words[1]);
            return words[1] + " is back";
        }
        return words[0].equals("list") ? library.report() : HELP;
    }

    public static void main(String[] args) {
        Library library = new Library(List.of("Algebra", "Optics", "Canon"), List.of("Lina", "Omar"));
        Scanner in = new Scanner(System.in);
        System.out.println(HELP);

        while (true) {
            System.out.print("> ");
            String line = in.nextLine().strip();
            if (line.equals("quit")) {
                break;
            }
            try {
                System.out.println(carryOut(library, line.split(" ")));
            } catch (LibraryException e) {
                System.out.println("Not possible: " + e.getMessage());
            }
        }
    }
}
`, out, {
      6: ['An exception of our own. It stands for “a rule of the library was broken”.', 'استثناء خاص بنا يعني «كُسرت قاعدة من قواعد المكتبة».'],
      14: ['The only place where a loan is recorded.', 'المكان الوحيد الذي تُسجَّل فيه الإعارة.'],
      24: ['The book itself watches over the rule “only one person at a time”.', 'يحرس الكتاب نفسه قاعدة «شخص واحد فقط في الوقت نفسه».'],
      40: ['`?` and `:` choose between two texts.', 'تختار `?` و`:` بين نصين.'],
      46: ['`TreeMap` keeps the titles in alphabetical order.', 'تبقي `TreeMap` العناوين مرتبة أبجديًا.'],
      60: ['Counted each time instead of stored. So it can never be wrong.', 'يُعدّ كل مرة بدل أن يُخزَّن، فلا يمكن أن يكون خاطئًا أبدًا.'],
      63: ['Two things happen in this line: `book` finds the book or refuses, then the book checks its own rule.', 'يحدث في هذا السطر أمران: تجد `book` الكتاب أو ترفض، ثم يفحص الكتاب قاعدته.'],
      78: ['`private`: these two methods are tools for the class itself.', '‏`private`: هاتان الدالتان أداتان للصنف نفسه.'],
      89: ['`name` first: `holder` may be `null`, and calling a method on `null` would fail.', '‏`name` أولًا: قد يكون `holder` بقيمة `null` واستدعاء دالة على `null` يفشل.'],
      101: ['First the number of words is checked, then they are used.', 'يُفحص عدد الكلمات أولًا ثم تُستخدم.'],
      125: ['All broken rules arrive here, no matter how deep inside they were noticed.', 'تصل كل القواعد المكسورة إلى هنا، مهما كان عمق اكتشافها.'],
    }, { stdin: session }),
    python: whole(`
class LibraryError(Exception):
    pass


class Book:
    def __init__(self, title):
        self.title = title
        self.holder = None

    def lend_to(self, name):
        if self.holder is not None:
            raise LibraryError(f"{self.title} is with {self.holder}")
        self.holder = name

    def give_back(self):
        if self.holder is None:
            raise LibraryError(f"{self.title} was not lent")
        self.holder = None

    def __str__(self):
        place = "on the shelf" if self.holder is None else f"with {self.holder}"
        return f"{self.title}: {place}"


class Library:
    LIMIT = 2

    def __init__(self, titles, members):
        self._books = {title: Book(title) for title in titles}
        self._members = members

    def lend(self, title, name):
        if name not in self._members:
            raise LibraryError(f"there is no {name} here")
        if self._books_of(name) >= self.LIMIT:
            raise LibraryError(f"{name} already has {self.LIMIT} books")
        self._book(title).lend_to(name)

    def give_back(self, title):
        self._book(title).give_back()

    def report(self):
        return "\\n".join(str(self._books[title]) for title in sorted(self._books))

    def _book(self, title):
        if title not in self._books:
            raise LibraryError(f"there is no {title} here")
        return self._books[title]

    def _books_of(self, name):
        return sum(1 for book in self._books.values() if book.holder == name)


HELP = "Commands: lend BOOK MEMBER, return BOOK, list, quit"


def carry_out(library, line):
    match line.split():
        case ["lend", title, name]:
            library.lend(title, name)
            return f"{name} now has {title}"
        case ["return", title]:
            library.give_back(title)
            return f"{title} is back"
        case ["list"]:
            return library.report()
        case _:
            return HELP


library = Library(["Algebra", "Optics", "Canon"], ["Lina", "Omar"])
print(HELP)

while True:
    line = input("> ").strip()
    if line == "quit":
        break
    try:
        print(carry_out(library, line))
    except LibraryError as error:
        print("Not possible:", error)
`, out, {
      1: ['An error of our own. It stands for “a rule of the library was broken”.', 'خطأ خاص بنا يعني «كُسرت قاعدة من قواعد المكتبة».'],
      8: ['The only place where a loan is recorded.', 'المكان الوحيد الذي تُسجَّل فيه الإعارة.'],
      11: ['The book itself watches over the rule “only one person at a time”.', 'يحرس الكتاب نفسه قاعدة «شخص واحد فقط في الوقت نفسه».'],
      29: ['The underscore says: please use only inside this class.', 'تقول الشرطة السفلية: رجاءً للاستخدام داخل هذا الصنف فقط.'],
      35: ['Counted each time instead of stored. So it can never be wrong.', 'يُعدّ كل مرة بدل أن يُخزَّن، فلا يمكن أن يكون خاطئًا أبدًا.'],
      37: ['Two things happen in this line: `_book` finds the book or refuses, then the book checks its own rule.', 'يحدث في هذا السطر أمران: تجد `_book` الكتاب أو ترفض، ثم يفحص الكتاب قاعدته.'],
      43: ['`sorted` gives the titles in alphabetical order, `join` puts a line break between them.', 'تعطي `sorted` العناوين مرتبة أبجديًا، وتضع `join` سطرًا جديدًا بينها.'],
      51: ['Adds a 1 for every book this person has.', 'تضيف 1 لكل كتاب عند هذا الشخص.'],
      59: ['Fits exactly three words and gives the last two a name.', 'يناسب ثلاث كلمات بالضبط ويعطي الأخيرتين اسمين.'],
      80: ['All broken rules arrive here, no matter how deep inside they were noticed.', 'تصل كل القواعد المكسورة إلى هنا، مهما كان عمق اكتشافها.'],
    }, { stdin: session }),
  },
  mistakes: [
    [['Storing the loan twice, with the book and with the member. After a return, one of the two is forgotten.', 'تخزين الإعارة مرتين، مع الكتاب ومع العضو. فيُنسى أحدهما بعد الإرجاع.'], ['Store every fact once and calculate the rest from it.', 'خزّن كل حقيقة مرة واحدة واحسب الباقي منها.']],
    [['Changing first and checking afterwards. If the check fails, half of the change is already done.', 'التغيير أولًا ثم الفحص. فإذا فشل الفحص يكون نصف التغيير قد حدث.'], ['All checks at the beginning, the change as the last line.', 'كل الفحوص في البداية والتغيير في السطر الأخير.']],
    [['Catching every error (`except:` or `catch (Exception e)`). Then real slips in the program are also reported as “Not possible”.', 'التقاط كل خطأ (`except:` أو `catch (Exception e)`). فتُعرض الزلات الحقيقية في البرنامج أيضًا بعبارة «غير ممكن».'], ['Catch only your own class. Everything else should be loud.', 'التقط صنفك الخاص فقط، ودع كل ما عداه يظهر بوضوح.']],
  ],
  more: [
    ['A waiting list: if a book is out, the next person can reserve it.', 'قائمة انتظار: إذا كان الكتاب معارًا يستطيع الشخص التالي حجزه.'],
    ['Titles with several words. How would you have to change the commands?', 'عناوين من عدة كلمات. كيف عليك تغيير الأوامر؟'],
    ['Commands for new books and new members.', 'أوامر لإضافة كتب جديدة وأعضاء جدد.'],
    ['Due dates: count days with a command `next day`, and list the books that are late.', 'مواعيد الإرجاع: عُدّ الأيام بأمر `next day` واعرض الكتب المتأخرة.'],
  ],
  src: ['ja-exc', 'ja-coll', 'py-classes-doc', 'py-control'],
};
export default body;
