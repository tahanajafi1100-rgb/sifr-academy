import { java, p, py, tip, warn } from '../dsl.ts';
import type { ProjectBody } from './index.ts';
import { both, whole } from './kit.ts';

const session = ['add', 'Lina Haddad', '91', 'add', 'Omar Said', 'ninety', '74.5', 'change', '2', '80', 'find', 'LIN', 'remove', '7', 'list', 'quit'];
const out = `
Commands: add, list, find, change, remove, quit
> ‹add›
Name: ‹Lina Haddad›
Score: ‹91›
Added:   1  Lina Haddad   91.0
> ‹add›
Name: ‹Omar Said›
Score: ‹ninety›
A score is a number from 0 to 100.
Score: ‹74.5›
Added:   2  Omar Said     74.5
> ‹change›
Number: ‹2›
Score: ‹80›
Changed.
> ‹find›
Part of the name: ‹LIN›
  1  Lina Haddad   91.0
> ‹remove›
Number: ‹7›
There is no such student.
> ‹list›
  1  Lina Haddad   91.0
  2  Omar Said     80.0
> ‹quit›
Bye!`;

const body: ProjectBody = {
  what: ['A small administration program that you control with commands: add students, list them, search for them, change scores, remove them. The same pattern is behind a great many real programs, from the shop to the hospital: create, read, update, delete.', 'برنامج إدارة صغير تتحكم به بالأوامر: إضافة الطلاب وعرضهم والبحث عنهم وتغيير درجاتهم وحذفهم. والنمط نفسه وراء برامج حقيقية كثيرة جدًا، من المتجر إلى المستشفى: الإنشاء والقراءة والتعديل والحذف (CRUD).'],
  needs: [
    ['Every student has a number, a name and a score from 0 to 100.', 'لكل طالب رقم واسم ودرجة من 0 إلى 100.'],
    ['The program assigns the number and never uses it twice, not even after someone was removed.', 'يعطي البرنامج الرقم ولا يستخدمه مرتين أبدًا، حتى بعد حذف أحدهم.'],
    ['The search also finds parts of a name and ignores upper and lower case.', 'يجد البحث أجزاء من الاسم أيضًا ويتجاهل حالة الأحرف.'],
    ['Unknown commands, unknown numbers and impossible scores lead to a message, not to a crash.', 'الأوامر المجهولة والأرقام المجهولة والدرجات المستحيلة تؤدي إلى رسالة لا إلى انهيار.'],
    ['The rules about students are separate from the questions and the printing.', 'القواعد الخاصة بالطلاب منفصلة عن الأسئلة والطباعة.'],
  ],
  before: { python: ['py-dicts', 'py-functions', 'py-classes', 'py-try'], java: ['ja-methods', 'ja-classes', 'ja-encapsulation', 'ja-hash'] },
  steps: [
    ...both(['Describe one student', 'صِف طالبًا واحدًا'], [
      p('Three values belong together: number, name, score. A class keeps them together, and `__str__` decides once and for all how a student looks when printed.', 'ثلاث قيم تنتمي معًا: الرقم والاسم والدرجة. يجمعها صنف واحد، وتقرر `__str__` مرة واحدة كيف يبدو الطالب عند الطباعة.'),
      py(`
class Student:
    def __init__(self, number, name, score):
        self.number = number
        self.name = name
        self.score = score

    def __str__(self):
        return f"{self.number:>3}  {self.name:<12} {self.score:>5.1f}"

print(Student(1, "Lina Haddad", 91))
print(Student(12, "Omar Said", 74.5))
`, '  1  Lina Haddad   91.0\n 12  Omar Said     74.5', { notes: { 8: ['`>3` right-aligned in 3 places, `<12` left-aligned in 12, `.1f` one decimal. That makes neat columns.', 'تعني `>3` محاذاة إلى اليمين في 3 خانات، و`<12` إلى اليسار في 12، و`.1f` منزلة عشرية واحدة. فتنتج أعمدة مرتبة.'] } }),
    ], [
      p('Three values belong together: number, name, score. A class keeps them together, and `toString` decides once and for all how a student looks when printed. Number and name never change again, hence `final`.', 'ثلاث قيم تنتمي معًا: الرقم والاسم والدرجة. يجمعها صنف واحد، وتقرر `toString` مرة واحدة كيف يبدو الطالب عند الطباعة. ولا يتغير الرقم والاسم بعد ذلك، ولهذا `final`.'),
      java(`
class Student {
    private final int number;
    private final String name;
    private double score;

    Student(int number, String name, double score) {
        this.number = number;
        this.name = name;
        this.score = score;
    }

    @Override
    public String toString() {
        return String.format("%3d  %-12s %5.1f", number, name, score);
    }
}

public class Main {
    public static void main(String[] args) {
        System.out.println(new Student(1, "Lina Haddad", 91));
        System.out.println(new Student(12, "Omar Said", 74.5));
    }
}
`, '  1  Lina Haddad   91.0\n 12  Omar Said     74.5', { notes: { 14: ['`%3d` right-aligned in 3 places, `%-12s` left-aligned in 12, `%5.1f` one decimal. That makes neat columns.', 'تعني `%3d` محاذاة إلى اليمين في 3 خانات، و`%-12s` إلى اليسار في 12، و`%5.1f` منزلة عشرية واحدة. فتنتج أعمدة مرتبة.'] } }),
    ]),
    ...both(['Give everyone a number', 'أعطِ كل واحد رقمًا'], [
      p('How do you find a student again? Not by the name: two people can have the same one. So each gets a number of their own, and a dictionary leads from the number straight to the student.', 'كيف تجد الطالب ثانية؟ ليس بالاسم، فقد يحمله شخصان. لذلك يحصل كل طالب على رقم خاص، ويقود القاموس من الرقم إلى الطالب مباشرة.'),
      py(`
class School:
    def __init__(self):
        self.students = {}
        self.next_number = 1

    def add(self, name):
        number = self.next_number
        self.students[number] = name
        self.next_number += 1
        return number

school = School()
school.add("Omar")
school.add("Omar")
del school.students[2]
print("New number:", school.add("Lina"))
print(school.students)
`, "New number: 3\n{1: 'Omar', 3: 'Lina'}", { notes: { 9: ['The counter only ever goes up. That is why number 2 is not assigned again after the removal.', 'لا يتحرك العدّاد إلا صعودًا، ولهذا لا يُمنح الرقم 2 ثانية بعد الحذف.'] } }),
      warn('Tempting but wrong: `len(students) + 1` as the next number. After a removal, a number would be used twice.', 'مغرٍ لكنه خطأ: `len(students) + 1` كرقم تالٍ. فبعد الحذف يُستخدم رقم مرتين.'),
    ], [
      p('How do you find a student again? Not by the name: two people can have the same one. So each gets a number of their own, and a `Map` leads from the number straight to the student. `LinkedHashMap` also keeps the order in which they were added.', 'كيف تجد الطالب ثانية؟ ليس بالاسم، فقد يحمله شخصان. لذلك يحصل كل طالب على رقم خاص، وتقود `Map` من الرقم إلى الطالب مباشرة. وتحفظ `LinkedHashMap` ترتيب الإضافة أيضًا.'),
      java(`
import java.util.LinkedHashMap;
import java.util.Map;

class School {
    private final Map<Integer, String> students = new LinkedHashMap<>();
    private int nextNumber = 1;

    int add(String name) {
        int number = nextNumber;
        students.put(number, name);
        nextNumber++;
        return number;
    }

    void remove(int number) {
        students.remove(number);
    }

    @Override
    public String toString() {
        return students.toString();
    }
}

public class Main {
    public static void main(String[] args) {
        School school = new School();
        school.add("Omar");
        school.add("Omar");
        school.remove(2);
        System.out.println("New number: " + school.add("Lina"));
        System.out.println(school);
    }
}
`, 'New number: 3\n{1=Omar, 3=Lina}', { notes: { 11: ['The counter only ever goes up. That is why number 2 is not assigned again after the removal.', 'لا يتحرك العدّاد إلا صعودًا، ولهذا لا يُمنح الرقم 2 ثانية بعد الحذف.'] } }),
      warn('Tempting but wrong: `students.size() + 1` as the next number. After a removal, a number would be used twice.', 'مغرٍ لكنه خطأ: `students.size() + 1` كرقم تالٍ. فبعد الحذف يُستخدم رقم مرتين.'),
    ]),
    ...both(['Find, change, remove', 'البحث والتغيير والحذف'], [
      p('Each of these methods answers its caller: with the students found, or with yes or no. None of them prints anything. So you can try them out with a few lines, before a menu exists.', 'تجيب كل دالة من هذه من استدعاها: بالطلاب الذين وجدتهم أو بنعم أو لا. ولا تطبع أي منها شيئًا. لذلك تستطيع تجربتها ببضعة أسطر قبل وجود أي قائمة أوامر.'),
      py(`
students = {1: "Lina Haddad", 2: "Omar Said", 3: "Celine Aziz"}

def find(word):
    return [name for name in students.values() if word.lower() in name.lower()]

def remove(number):
    return students.pop(number, None) is not None

print(find("LIN"))
print(find("xyz"))
print(remove(2), remove(2))
`, "['Lina Haddad', 'Celine Aziz']\n[]\nTrue False", { notes: { 4: ['Both sides in lower case, so that `LIN` finds `Lina` as well as `Celine`.', 'الطرفان بحروف صغيرة، فيجد `LIN` كلًا من `Lina` و`Celine`.'], 7: ['`pop` removes the entry and returns it. The `None` is the answer if there is none, instead of an error.', 'تزيل `pop` المدخل وتعيده. و`None` هو الجواب إذا لم يوجد، بدلًا من خطأ.'] } }),
    ], [
      p('Each of these methods answers its caller: with the students found, or with yes or no. None of them prints anything. So you can try them out with a few lines, before a menu exists.', 'تجيب كل دالة من هذه من استدعاها: بالطلاب الذين وجدتهم أو بنعم أو لا. ولا تطبع أي منها شيئًا. لذلك تستطيع تجربتها ببضعة أسطر قبل وجود أي قائمة أوامر.'),
      java(`
import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

public class Main {
    static final Map<Integer, String> STUDENTS = new LinkedHashMap<>();

    static List<String> find(String word) {
        List<String> found = new ArrayList<>();
        for (String name : STUDENTS.values()) {
            if (name.toLowerCase().contains(word.toLowerCase())) {
                found.add(name);
            }
        }
        return found;
    }

    static boolean remove(int number) {
        return STUDENTS.remove(number) != null;
    }

    public static void main(String[] args) {
        STUDENTS.put(1, "Lina Haddad");
        STUDENTS.put(2, "Omar Said");
        STUDENTS.put(3, "Celine Aziz");
        System.out.println(find("LIN"));
        System.out.println(find("xyz"));
        System.out.println(remove(2) + " " + remove(2));
    }
}
`, '[Lina Haddad, Celine Aziz]\n[]\ntrue false', { notes: { 12: ['Both sides in lower case, so that `LIN` finds `Lina` as well as `Celine`.', 'الطرفان بحروف صغيرة، فيجد `LIN` كلًا من `Lina` و`Celine`.'], 20: ['`remove` returns the removed value, or `null` if there was none.', 'تعيد `remove` القيمة المحذوفة، أو `null` إن لم توجد.'] } }),
    ]),
    ...both(['Connect the commands', 'اربط الأوامر'], [
      p('Only now comes the part the user sees: a loop that reads a command and calls the matching method. As all rules are already in `School`, there is little left to do here: ask, pass on, report.', 'والآن فقط يأتي الجزء الذي يراه المستخدم: حلقة تقرأ أمرًا وتستدعي الدالة المناسبة. ولأن كل القواعد موجودة في `School` لا يبقى الكثير هنا: اسأل ومرّر وأبلغ.'),
      tip('Build the loop with one command first (`list`), then add the others one by one.', 'ابنِ الحلقة بأمر واحد أولًا (`list`) ثم أضف البقية واحدًا واحدًا.'),
    ], [
      p('Only now comes the part the user sees: a loop that reads a command and calls the matching method. As all rules are already in `School`, there is little left to do here: ask, pass on, report.', 'والآن فقط يأتي الجزء الذي يراه المستخدم: حلقة تقرأ أمرًا وتستدعي الدالة المناسبة. ولأن كل القواعد موجودة في `School` لا يبقى الكثير هنا: اسأل ومرّر وأبلغ.'),
      tip('Build the loop with one command first (`list`), then add the others one by one.', 'ابنِ الحلقة بأمر واحد أولًا (`list`) ثم أضف البقية واحدًا واحدًا.'),
    ]),
  ],
  code: {
    python: whole(`
class Student:
    def __init__(self, number, name, score):
        self.number = number
        self.name = name
        self.score = score

    def __str__(self):
        return f"{self.number:>3}  {self.name:<12} {self.score:>5.1f}"


class School:
    def __init__(self):
        self.students = {}
        self.next_number = 1

    def add(self, name, score):
        student = Student(self.next_number, name, score)
        self.students[student.number] = student
        self.next_number += 1
        return student

    def find(self, word=""):
        return [s for s in self.students.values() if word.lower() in s.name.lower()]

    def change(self, number, score):
        if number not in self.students:
            return False
        self.students[number].score = score
        return True

    def remove(self, number):
        return self.students.pop(number, None) is not None


def ask_number():
    text = input("Number: ").strip()
    return int(text) if text.isdecimal() else 0


def ask_score():
    while True:
        try:
            score = float(input("Score: "))
        except ValueError:
            score = -1
        if 0 <= score <= 100:
            return score
        print("A score is a number from 0 to 100.")


def show(students):
    for student in students:
        print(student)
    if not students:
        print("Nobody found.")


school = School()
print("Commands: add, list, find, change, remove, quit")

while True:
    command = input("> ").strip().lower()
    if command == "add":
        name = input("Name: ").strip()
        print("Added:", school.add(name, ask_score()))
    elif command == "list":
        show(school.find())
    elif command == "find":
        show(school.find(input("Part of the name: ").strip()))
    elif command == "change":
        done = school.change(ask_number(), ask_score())
        print("Changed." if done else "There is no such student.")
    elif command == "remove":
        done = school.remove(ask_number())
        print("Removed." if done else "There is no such student.")
    elif command == "quit":
        print("Bye!")
        break
    else:
        print("Unknown command.")
`, out, {
      1: ['One student. Knows its three values and how it looks as text.', 'طالب واحد. يعرف قيمه الثلاث وكيف يبدو كنص.'],
      11: ['The administration. All rules about students are in here and nowhere else.', 'الإدارة. كل القواعد الخاصة بالطلاب هنا وليس في أي مكان آخر.'],
      13: ['number → student. Finding by number needs no search.', 'رقم ← طالب. ولا يحتاج الوصول بالرقم إلى بحث.'],
      19: ['Only ever upwards, so no number is used twice.', 'صعودًا فقط، فلا يُستخدم رقم مرتين.'],
      22: ['Without a word, the empty text applies. It is contained in every name, so everybody is found. That is how `list` works.', 'من دون كلمة يُستخدم النص الفارغ، وهو موجود في كل اسم فيُعثر على الجميع. وهكذا يعمل `list`.'],
      26: ['The method does not print an error. It says no, and the caller decides what to do.', 'لا تطبع الدالة خطأ، بل تقول لا ويقرر المستدعي ما يفعله.'],
      37: ['0 is never assigned as a number. So “no number typed” automatically becomes “no such student”.', 'لا يُمنح الرقم 0 أبدًا، فيصبح «لم يُكتب رقم» تلقائيًا «لا يوجد طالب كهذا».'],
      45: ['An impossible value, so that the check below also catches words.', 'قيمة مستحيلة، فيلتقط الفحص في الأسفل الكلمات أيضًا.'],
      62: ['`strip` and `lower`: ` ADD ` works as well.', '‏`strip` و`lower`: يعمل ` ADD ` أيضًا.'],
      71: ['Python works out the arguments from left to right: first it asks for the number, then for the score.', 'تحسب بايثون الوسائط من اليسار إلى اليمين: تسأل عن الرقم أولًا ثم عن الدرجة.'],
      72: ['A decision within one line: the text before `if` if `done` is true, otherwise the one after `else`.', 'قرار في سطر واحد: النص قبل `if` إذا كان `done` صحيحًا، وإلا فالذي بعد `else`.'],
    }, { stdin: session }),
    java: whole(`
import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.Scanner;

class Student {
    private final int number;
    private final String name;
    private double score;

    Student(int number, String name, double score) {
        this.number = number;
        this.name = name;
        this.score = score;
    }

    String getName() {
        return name;
    }

    void setScore(double score) {
        this.score = score;
    }

    @Override
    public String toString() {
        return String.format("%3d  %-12s %5.1f", number, name, score);
    }
}

class School {
    private final Map<Integer, Student> students = new LinkedHashMap<>();
    private int nextNumber = 1;

    Student add(String name, double score) {
        Student student = new Student(nextNumber, name, score);
        students.put(nextNumber, student);
        nextNumber++;
        return student;
    }

    List<Student> find(String word) {
        List<Student> found = new ArrayList<>();
        for (Student s : students.values()) {
            if (s.getName().toLowerCase().contains(word.toLowerCase())) {
                found.add(s);
            }
        }
        return found;
    }

    boolean change(int number, double score) {
        Student student = students.get(number);
        if (student == null) {
            return false;
        }
        student.setScore(score);
        return true;
    }

    boolean remove(int number) {
        return students.remove(number) != null;
    }
}

public class Main {
    static final Scanner IN = new Scanner(System.in);

    static String ask(String question) {
        System.out.print(question);
        return IN.nextLine().strip();
    }

    static int askNumber() {
        try {
            return Integer.parseInt(ask("Number: "));
        } catch (NumberFormatException e) {
            return 0;
        }
    }

    static double askScore() {
        while (true) {
            double score = -1;
            try {
                score = Double.parseDouble(ask("Score: "));
            } catch (NumberFormatException e) {
                // not a number: score stays -1 and is refused below
            }
            if (score >= 0 && score <= 100) {
                return score;
            }
            System.out.println("A score is a number from 0 to 100.");
        }
    }

    static void show(List<Student> students) {
        for (Student s : students) {
            System.out.println(s);
        }
        if (students.isEmpty()) {
            System.out.println("Nobody found.");
        }
    }

    public static void main(String[] args) {
        School school = new School();
        System.out.println("Commands: add, list, find, change, remove, quit");

        String command;
        do {
            command = ask("> ").toLowerCase();
            switch (command) {
                case "add" -> {
                    String name = ask("Name: ");
                    System.out.println("Added: " + school.add(name, askScore()));
                }
                case "list" -> show(school.find(""));
                case "find" -> show(school.find(ask("Part of the name: ")));
                case "change" -> {
                    boolean done = school.change(askNumber(), askScore());
                    System.out.println(done ? "Changed." : "There is no such student.");
                }
                case "remove" -> {
                    boolean done = school.remove(askNumber());
                    System.out.println(done ? "Removed." : "There is no such student.");
                }
                case "quit" -> System.out.println("Bye!");
                default -> System.out.println("Unknown command.");
            }
        } while (!command.equals("quit"));
    }
}
`, out, {
      7: ['One student. Knows its three values and how it looks as text.', 'طالب واحد. يعرف قيمه الثلاث وكيف يبدو كنص.'],
      10: ['Not `final`: the score may change, but only through `setScore`.', 'ليس `final`: يمكن أن تتغير الدرجة، لكن عبر `setScore` فقط.'],
      32: ['The administration. All rules about students are in here and nowhere else.', 'الإدارة. كل القواعد الخاصة بالطلاب هنا وليس في أي مكان آخر.'],
      33: ['number → student. Finding by number needs no search.', 'رقم ← طالب. ولا يحتاج الوصول بالرقم إلى بحث.'],
      39: ['Only ever upwards, so no number is used twice.', 'صعودًا فقط، فلا يُستخدم رقم مرتين.'],
      55: ['The method does not print an error. It says no, and the caller decides what to do.', 'لا تطبع الدالة خطأ، بل تقول لا ويقرر المستدعي ما يفعله.'],
      79: ['0 is never assigned as a number. So “no number typed” automatically becomes “no such student”.', 'لا يُمنح الرقم 0 أبدًا، فيصبح «لم يُكتب رقم» تلقائيًا «لا يوجد طالب كهذا».'],
      88: ['An empty `catch` is only acceptable if a comment says why. Here the check below takes care of the case.', 'لا يُقبل `catch` فارغ إلا مع تعليق يذكر السبب. وهنا يتولى الفحص في الأسفل هذه الحالة.'],
      119: ['The empty text is contained in every name, so everybody is found.', 'النص الفارغ موجود في كل اسم، فيُعثر على الجميع.'],
      122: ['Java works out the arguments from left to right: first it asks for the number, then for the score.', 'تحسب جافا الوسائط من اليسار إلى اليمين: تسأل عن الرقم أولًا ثم عن الدرجة.'],
      123: ['A decision within one line: condition `?` if true `:` if false.', 'قرار في سطر واحد: شرط `?` إن صح `:` وإن لم يصح.'],
    }, { stdin: session }),
  },
  mistakes: [
    [['Using the name as the key. The second Omar silently overwrites the first.', 'استخدام الاسم كمفتاح. فيمحو عمر الثاني الأول بصمت.'], ['Use a number that the program assigns itself.', 'استخدم رقمًا يعطيه البرنامج بنفسه.']],
    [['Removing entries from a list while a loop is going through it. In Python elements get skipped, in Java a `ConcurrentModificationException` appears.', 'حذف مدخلات من قائمة بينما تمر عليها حلقة. في بايثون تُتجاوز عناصر وفي جافا يظهر `ConcurrentModificationException`.'], ['First find out what has to go, then remove it.', 'حدد أولًا ما يجب حذفه ثم احذفه.']],
    [['Mixing `print` and `input` into the rules. Then they can only be tested by typing.', 'خلط `print` و`input` بالقواعد. فلا يمكن اختبارها عندها إلا بالكتابة.'], ['Rules in one class, conversation in another place.', 'القواعد في صنف والحوار في مكان آخر.']],
  ],
  more: [
    ['Sort the list by score, the best first.', 'رتّب القائمة حسب الدرجة، الأعلى أولًا.'],
    ['Add a command `stats` with the number of students, the average and the best score.', 'أضف أمرًا `stats` يعرض عدد الطلاب والمتوسط وأعلى درجة.'],
    ['Give every student several courses, each with its own score.', 'أعطِ كل طالب عدة مواد لكل منها درجتها.'],
    ['Make it remember everything after closing. The project “File-based data manager” shows how.', 'اجعله يتذكر كل شيء بعد الإغلاق. يوضح مشروع «مدير بيانات يعتمد على الملفات» كيف ذلك.'],
  ],
  src: ['py-classes-doc', 'py-ds', 'ja-objects', 'ja-coll'],
};
export default body;
