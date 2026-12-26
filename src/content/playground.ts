/** Example programs and exercises for the playground. */
import { type Loc, type ProgLang, type Write, write } from './dsl.ts';

export interface Example {
  id: string;
  title: Loc;
  code: string;
  /** used only to check the example automatically; in the playground the learner types */
  stdin?: string[];
}
export interface Drill {
  id: string;
  title: Loc;
  ex: Write;
}
const e = (id: string, title: Loc, code: string, stdin?: string[]): Example => ({ id, title, code: code.trim(), ...(stdin ? { stdin } : {}) });

export const EXAMPLES: Record<ProgLang, Example[]> = {
  python: [
    e('hello', ['First steps', 'الخطوات الأولى'], `
# Change the values and press Run.
name = "Taha"
age = 20

print("Hello,", name)
print("Next year you will be", age + 1)
`),
    e('ask', ['Ask a question', 'اسأل سؤالًا'], `
name = input("What is your name? ")
year = int(input("Which year were you born? "))

print(f"Hello, {name}!")
print(f"In 2030 you will turn {2030 - year}.")
`, ['Lina', '2006']),
    e('table', ['Multiplication table', 'جدول الضرب'], `
number = 7

for i in range(1, 11):
    print(f"{number} x {i:2} = {number * i:2}")
`),
    e('fizzbuzz', ['FizzBuzz', 'لعبة FizzBuzz'], `
# Multiples of 3 say Fizz, multiples of 5 say Buzz, multiples of both say FizzBuzz.
for n in range(1, 21):
    if n % 15 == 0:
        print("FizzBuzz")
    elif n % 3 == 0:
        print("Fizz")
    elif n % 5 == 0:
        print("Buzz")
    else:
        print(n)
`),
    e('words', ['Count the words', 'عدّ الكلمات'], `
text = "the cat saw the dog and the dog ran"
counts = {}

for word in text.split():
    counts[word] = counts.get(word, 0) + 1

for word, times in sorted(counts.items(), key=lambda pair: -pair[1]):
    print(f"{word:5} {'#' * times} {times}")
`),
    e('primes', ['Prime numbers', 'الأعداد الأولية'], `
def is_prime(n):
    if n < 2:
        return False
    for d in range(2, int(n ** 0.5) + 1):
        if n % d == 0:
            return False
    return True


print([n for n in range(50) if is_prime(n)])
`),
    e('account', ['A class: bank account', 'صنف: حساب مصرفي'], `
class Account:
    def __init__(self, owner):
        self.owner = owner
        self.balance = 0

    def deposit(self, amount):
        self.balance += amount

    def withdraw(self, amount):
        if amount > self.balance:
            print("Not enough money.")
            return
        self.balance -= amount


lina = Account("Lina")
lina.deposit(100)
lina.withdraw(30)
lina.withdraw(500)
print(lina.owner, "has", lina.balance)
`),
    e('hanoi', ['Recursion: Towers of Hanoi', 'الاستدعاء الذاتي: أبراج هانوي'], `
def move(disks, start, end, spare):
    if disks == 0:
        return
    move(disks - 1, start, spare, end)
    print(f"disk {disks}: {start} -> {end}")
    move(disks - 1, spare, end, start)


move(3, "A", "C", "B")
`),
    e('broken', ['Broken on purpose', 'مُعطّل عمدًا'], `
# Three mistakes are hidden here. Run it, read the message, fix one, run it again.
prices = [4, 7, 5]
total = 0

for price in prices
    total = total + price

average = total / len(price)
print("Average: " + average)
`),
    e('numpy', ['NumPy (downloads the library)', 'NumPy (ينزّل المكتبة)'], `
# The first run downloads NumPy from the Pyodide servers.
import numpy as np

temperatures = np.array([[21, 24, 19], [18, 22, 25]])

print(temperatures * 1.8 + 32)
print("Mean of each row:", temperatures.mean(axis=1))
`),
  ],
  java: [
    e('hello', ['First steps', 'الخطوات الأولى'], `
public class Main {
    public static void main(String[] args) {
        // Change the values and run it.
        String name = "Taha";
        int age = 20;

        System.out.println("Hello, " + name);
        System.out.println("Next year you will be " + (age + 1));
    }
}
`),
    e('ask', ['Ask a question', 'اسأل سؤالًا'], `
import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        Scanner in = new Scanner(System.in);

        System.out.print("What is your name? ");
        String name = in.nextLine();
        System.out.print("Which year were you born? ");
        int year = in.nextInt();

        System.out.println("Hello, " + name + "!");
        System.out.println("In 2030 you will turn " + (2030 - year) + ".");
    }
}
`, ['Lina', '2006']),
    e('table', ['Multiplication table', 'جدول الضرب'], `
public class Main {
    public static void main(String[] args) {
        int number = 7;

        for (int i = 1; i <= 10; i++) {
            System.out.printf("%d x %2d = %2d%n", number, i, number * i);
        }
    }
}
`),
    e('fizzbuzz', ['FizzBuzz', 'لعبة FizzBuzz'], `
public class Main {
    // Multiples of 3 say Fizz, multiples of 5 say Buzz, multiples of both say FizzBuzz.
    public static void main(String[] args) {
        for (int n = 1; n <= 20; n++) {
            if (n % 15 == 0) {
                System.out.println("FizzBuzz");
            } else if (n % 3 == 0) {
                System.out.println("Fizz");
            } else if (n % 5 == 0) {
                System.out.println("Buzz");
            } else {
                System.out.println(n);
            }
        }
    }
}
`),
    e('words', ['Count the words', 'عدّ الكلمات'], `
import java.util.Map;
import java.util.TreeMap;

public class Main {
    public static void main(String[] args) {
        String text = "the cat saw the dog and the dog ran";
        Map<String, Integer> counts = new TreeMap<>();

        for (String word : text.split(" ")) {
            counts.merge(word, 1, Integer::sum);
        }

        for (Map.Entry<String, Integer> entry : counts.entrySet()) {
            System.out.printf("%-5s %s%n", entry.getKey(), "#".repeat(entry.getValue()));
        }
    }
}
`),
    e('primes', ['Prime numbers', 'الأعداد الأولية'], `
public class Main {
    static boolean isPrime(int n) {
        if (n < 2) {
            return false;
        }
        for (int d = 2; d * d <= n; d++) {
            if (n % d == 0) {
                return false;
            }
        }
        return true;
    }

    public static void main(String[] args) {
        for (int n = 0; n < 50; n++) {
            if (isPrime(n)) {
                System.out.print(n + " ");
            }
        }
        System.out.println();
    }
}
`),
    e('account', ['A class: bank account', 'صنف: حساب مصرفي'], `
class Account {
    private final String owner;
    private int balance;

    Account(String owner) {
        this.owner = owner;
    }

    void deposit(int amount) {
        balance += amount;
    }

    void withdraw(int amount) {
        if (amount > balance) {
            System.out.println("Not enough money.");
            return;
        }
        balance -= amount;
    }

    @Override
    public String toString() {
        return owner + " has " + balance;
    }
}

public class Main {
    public static void main(String[] args) {
        Account lina = new Account("Lina");
        lina.deposit(100);
        lina.withdraw(30);
        lina.withdraw(500);
        System.out.println(lina);
    }
}
`),
    e('hanoi', ['Recursion: Towers of Hanoi', 'الاستدعاء الذاتي: أبراج هانوي'], `
public class Main {
    static void move(int disks, String start, String end, String spare) {
        if (disks == 0) {
            return;
        }
        move(disks - 1, start, spare, end);
        System.out.println("disk " + disks + ": " + start + " -> " + end);
        move(disks - 1, spare, end, start);
    }

    public static void main(String[] args) {
        move(3, "A", "C", "B");
    }
}
`),
    e('streams', ['Lists and streams', 'القوائم والتدفقات'], `
import java.util.List;

public class Main {
    record Student(String name, int score) {}

    public static void main(String[] args) {
        List<Student> students = List.of(
            new Student("Omar", 72),
            new Student("Lina", 95),
            new Student("Sami", 58));

        List<String> passed = students.stream()
            .filter(s -> s.score() >= 60)
            .map(Student::name)
            .sorted()
            .toList();

        System.out.println("Passed: " + passed);
    }
}
`),
    e('broken', ['Broken on purpose', 'مُعطّل عمدًا'], `
public class Main {
    // Three mistakes are hidden here. Run it, read the message, fix one, run it again.
    public static void main(String[] args) {
        int[] prices = {4, 7, 5};
        int total = 0

        for (int price : prices) {
            total = total + price;
        }

        String average = total / prices.length;
        System.out.println("Average: " + averag);
    }
}
`),
  ],
};

const d = (id: string, title: Loc, ex: Write): Drill => ({ id, title, ex });
const main = (body: string, imports = '') => `${imports}public class Main {
    public static void main(String[] args) {
${body.replace(/^\n|\s+$/g, '').replace(/^(?=.)/gm, '        ')}
    }
}`;

export const DRILLS: Record<ProgLang, Drill[]> = {
  python: [
    d('p-lines', ['Two lines', 'سطران'], write('python', ['Print the two lines exactly as shown.', 'اطبع السطرين تمامًا كما هما.'], '# your code here', 'print("I am learning Python.")\nprint("One step at a time.")', 'I am learning Python.\nOne step at a time.', ['Use `print()` twice, once for each line, with the text in quotes.', 'استخدم `print()` مرتين، مرة لكل سطر، وضع النص بين علامتي اقتباس.'], ['Every `print()` ends its line, so the next one starts on a new line.', 'كل `print()` تنهي سطرها، فتبدأ التالية في سطر جديد.'])),
    d('p-area', ['Area of a rectangle', 'مساحة مستطيل'], write('python', ['Compute the area from the two variables and print it.', 'احسب المساحة من المتغيرين واطبعها.'], 'width = 7\nheight = 3\n', 'width = 7\nheight = 3\narea = width * height\nprint(area)', '21', ['Multiplication is written with `*`.', 'يُكتب الضرب بعلامة `*`.'], ['The result is computed from the names, so changing `width` changes the answer.', 'تُحسب النتيجة من الأسماء، فإذا تغيّر `width` تغيّر الجواب.'])),
    d('p-greet', ['Greet by name', 'تحية بالاسم'], write('python', ['Ask for a name with the text `Name: ` and answer with a greeting.', 'اطلب الاسم بالنص `Name: ` ثم أجب بتحية.'], 'name = input("Name: ")\n', 'name = input("Name: ")\nprint(f"Hello, {name}!")', 'Name: ‹Sara›\nHello, Sara!', ['An f-string puts a variable into text: `f"Hello, {name}!"`.', 'نص f يضع المتغير داخل النص: `f"Hello, {name}!"`.'], ['`input()` always gives back text, which is exactly what a greeting needs.', 'تعيد `input()` نصًا دائمًا، وهذا بالضبط ما تحتاجه التحية.'], ['Sara'])),
    d('p-even', ['Even or odd', 'زوجي أم فردي'], write('python', ['Read a whole number and print `even` or `odd`.', 'اقرأ عددًا صحيحًا واطبع `even` إن كان زوجيًا أو `odd` إن كان فرديًا.'], 'n = int(input("Number: "))\n', 'n = int(input("Number: "))\nif n % 2 == 0:\n    print("even")\nelse:\n    print("odd")', 'Number: ‹17›\nodd', ['`n % 2` is the remainder after dividing by 2. What is it for even numbers?', '‏`n % 2` هو باقي القسمة على 2. كم يساوي مع الأعداد الزوجية؟'], ['A number is even exactly when dividing it by 2 leaves nothing over.', 'يكون العدد زوجيًا عندما لا يبقى شيء بعد قسمته على 2.'], ['17'])),
    d('p-sum', ['Add 1 to 100', 'اجمع من 1 إلى 100'], write('python', ['Add all whole numbers from 1 to 100 and print the total.', 'اجمع كل الأعداد الصحيحة من 1 إلى 100 واطبع المجموع.'], 'total = 0\n', 'total = 0\nfor n in range(1, 101):\n    total += n\nprint(total)', '5050', ['`range(1, 101)` stops before 101.', '‏`range(1, 101)` تتوقف قبل 101.'], ['The variable `total` collects the numbers one after another. `sum(range(1, 101))` does the same in one line.', 'يجمع المتغير `total` الأعداد واحدًا بعد الآخر. ويفعل `sum(range(1, 101))` الشيء نفسه في سطر واحد.'])),
    d('p-count', ['Countdown', 'عد تنازلي'], write('python', ['Count down from 5 to 1, one number per line, then print `Go!`.', 'عدّ تنازليًا من 5 إلى 1، رقم في كل سطر، ثم اطبع `Go!`.'], 'n = 5\n', 'n = 5\nwhile n > 0:\n    print(n)\n    n -= 1\nprint("Go!")', '5\n4\n3\n2\n1\nGo!', ['A `while` loop needs something inside it that changes `n`.', 'تحتاج حلقة `while` إلى شيء بداخلها يغيّر `n`.'], ['`n -= 1` moves the condition towards false. Without it the loop would never end.', '‏`n -= 1` يقرّب الشرط من أن يصبح خاطئًا، وبدونه لن تنتهي الحلقة.'])),
    d('p-max', ['Largest without max()', 'الأكبر دون max()‎'], write('python', ['Find the largest number in the list with a loop, without `max()`.', 'أوجد أكبر عدد في القائمة بحلقة ودون `max()`.'], 'numbers = [14, 3, 27, 9, 21]\n', 'numbers = [14, 3, 27, 9, 21]\nlargest = numbers[0]\nfor n in numbers:\n    if n > largest:\n        largest = n\nprint(largest)', '27', ['Start with the first element, and replace it whenever you meet a larger one.', 'ابدأ بالعنصر الأول واستبدله كلما قابلت عددًا أكبر.'], ['Starting from the first element, not from 0, keeps the program right even if all numbers are negative.', 'البدء من العنصر الأول لا من الصفر يُبقي البرنامج صحيحًا حتى لو كانت كل الأعداد سالبة.'])),
    d('p-avg', ['Average, neatly', 'المتوسط بتنسيق مرتب'], write('python', ['Print the average of the scores with two decimals.', 'اطبع متوسط الدرجات بخانتين عشريتين.'], 'scores = [88, 92, 79, 95]\n', 'scores = [88, 92, 79, 95]\naverage = sum(scores) / len(scores)\nprint(f"Average: {average:.2f}")', 'Average: 88.50', ['`{average:.2f}` inside an f-string rounds to two decimals.', '‏`{average:.2f}` داخل نص f يقرّب إلى خانتين عشريتين.'], ['The format after the colon changes only how the number is shown, not the number itself.', 'التنسيق بعد النقطتين يغيّر طريقة عرض العدد فقط لا العدد نفسه.'])),
    d('p-vowels', ['Count the vowels', 'عدّ حروف العلة'], write('python', ['Count how many letters of the text are one of a, e, i, o, u.', 'عدّ كم حرفًا في النص هو أحد الحروف a وe وi وo وu.'], 'text = "programming in python"\n', 'text = "programming in python"\ncount = 0\nfor letter in text:\n    if letter in "aeiou":\n        count += 1\nprint(count)', '5', ['`letter in "aeiou"` is true when the letter is one of those five.', '‏`letter in "aeiou"` صحيح عندما يكون الحرف أحد هذه الخمسة.'], ['A text can be walked through letter by letter, just like a list.', 'يمكن المرور على النص حرفًا حرفًا مثل القائمة تمامًا.'])),
    d('p-func', ['A function for primes', 'دالة للأعداد الأولية'], write('python', ['Finish `is_prime` so that the last line prints the primes below 30.', 'أكمل `is_prime` ليطبع السطر الأخير الأعداد الأولية الأصغر من 30.'], 'def is_prime(n):\n    # return True or False\n    return True\n\n\nprint([n for n in range(2, 30) if is_prime(n)])', 'def is_prime(n):\n    for d in range(2, n):\n        if n % d == 0:\n            return False\n    return True\n\n\nprint([n for n in range(2, 30) if is_prime(n)])', '[2, 3, 5, 7, 11, 13, 17, 19, 23, 29]', ['Try every divisor from 2 up to `n - 1`. One that fits is enough to say no.', 'جرّب كل قاسم من 2 إلى `n - 1`. يكفي قاسم واحد مناسب لتقول لا.'], ['`return False` leaves the function at once. Only a number that survives the whole loop reaches `return True`.', '‏`return False` تخرج من الدالة فورًا، ولا يصل إلى `return True` إلا العدد الذي اجتاز الحلقة كلها.'])),
    d('p-dict', ['Phone book', 'دليل الهاتف'], write('python', ['Look each name up. Print the number, or `unknown` if the name is missing.', 'ابحث عن كل اسم واطبع رقمه، أو `unknown` إن لم يكن موجودًا.'], 'phones = {"Lina": "0501", "Omar": "0502"}\n\nfor name in ["Omar", "Sami", "Lina"]:\n    # your code here\n    pass', 'phones = {"Lina": "0501", "Omar": "0502"}\n\nfor name in ["Omar", "Sami", "Lina"]:\n    print(name, phones.get(name, "unknown"))', 'Omar 0502\nSami unknown\nLina 0501', ['`phones.get(name, "unknown")` gives the second value when the key is missing.', '‏`phones.get(name, "unknown")` تعطي القيمة الثانية عندما لا يوجد المفتاح.'], ['`phones["Sami"]` would raise a `KeyError`. `get` lets you say what to use instead.', 'كان `phones["Sami"]` سيطلق `KeyError`، أما `get` فتتيح لك تحديد البديل.'])),
    d('p-class', ['Your own class', 'صنفك الخاص'], write('python', ['Write the class `Rectangle` so that the last lines work.', 'اكتب الصنف `Rectangle` لتعمل الأسطر الأخيرة.'], '# write the class here\n\n\nroom = Rectangle(4, 5)\nprint(room.area())\nroom.width = 10\nprint(room.area())', 'class Rectangle:\n    def __init__(self, width, height):\n        self.width = width\n        self.height = height\n\n    def area(self):\n        return self.width * self.height\n\n\nroom = Rectangle(4, 5)\nprint(room.area())\nroom.width = 10\nprint(room.area())', '20\n50', ['`__init__(self, width, height)` stores both numbers on `self`.', '‏`__init__(self, width, height)` تحفظ العددين في `self`.'], ['The area is computed when it is asked for, so it is right even after the width changed.', 'تُحسب المساحة عند طلبها، لذلك تبقى صحيحة حتى بعد تغيّر العرض.'])),
  ],
  java: [
    d('j-lines', ['Two lines', 'سطران'], write('java', ['Print the two lines exactly as shown.', 'اطبع السطرين تمامًا كما هما.'], main('// your code here'), main('System.out.println("I am learning Java.");\nSystem.out.println("One step at a time.");'), 'I am learning Java.\nOne step at a time.', ['Use `System.out.println(…);` twice. Do not forget the semicolons.', 'استخدم `System.out.println(…);` مرتين، ولا تنسَ الفواصل المنقوطة.'], ['`println` ends the line; `print` would leave the next text on the same line.', 'تنهي `println` السطر، أما `print` فتُبقي النص التالي في السطر نفسه.'])),
    d('j-area', ['Area of a rectangle', 'مساحة مستطيل'], write('java', ['Compute the area from the two variables and print it.', 'احسب المساحة من المتغيرين واطبعها.'], main('int width = 7;\nint height = 3;'), main('int width = 7;\nint height = 3;\nint area = width * height;\nSystem.out.println(area);'), '21', ['The new variable needs a type too: `int area = …;`.', 'يحتاج المتغير الجديد إلى نوع أيضًا: `int area = …;`.'], ['`int` times `int` gives an `int`, so the result fits the declared type.', 'ضرب `int` في `int` يعطي `int`، فيناسب النوع المصرّح به.'])),
    d('j-greet', ['Greet by name', 'تحية بالاسم'], write('java', ['Ask for a name with the text `Name: ` and answer with a greeting.', 'اطلب الاسم بالنص `Name: ` ثم أجب بتحية.'], main('Scanner in = new Scanner(System.in);\nSystem.out.print("Name: ");', 'import java.util.Scanner;\n\n'), main('Scanner in = new Scanner(System.in);\nSystem.out.print("Name: ");\nString name = in.nextLine();\nSystem.out.println("Hello, " + name + "!");', 'import java.util.Scanner;\n\n'), 'Name: ‹Sara›\nHello, Sara!', ['`in.nextLine()` gives back the whole line as a `String`.', 'تعيد `in.nextLine()` السطر كاملًا كنص من النوع `String`.'], ['`+` joins pieces of text into one `String`.', 'تضم `+` قطع النص في `String` واحد.'], ['Sara'])),
    d('j-even', ['Even or odd', 'زوجي أم فردي'], write('java', ['Read a whole number and print `even` or `odd`.', 'اقرأ عددًا صحيحًا واطبع `even` إن كان زوجيًا أو `odd` إن كان فرديًا.'], main('Scanner in = new Scanner(System.in);\nSystem.out.print("Number: ");\nint n = in.nextInt();', 'import java.util.Scanner;\n\n'), main('Scanner in = new Scanner(System.in);\nSystem.out.print("Number: ");\nint n = in.nextInt();\nif (n % 2 == 0) {\n    System.out.println("even");\n} else {\n    System.out.println("odd");\n}', 'import java.util.Scanner;\n\n'), 'Number: ‹17›\nodd', ['`n % 2` is the remainder after dividing by 2.', '‏`n % 2` هو باقي القسمة على 2.'], ['Compare with `== 0` and not with `== 1`: in Java `-3 % 2` is `-1`, so a test for 1 would miss negative odd numbers.', 'قارن مع `== 0` لا مع `== 1`، لأن `-3 % 2` في جافا يساوي `-1` فيفوّت الفحص بـ 1 الأعداد الفردية السالبة.'], ['17'])),
    d('j-sum', ['Add 1 to 100', 'اجمع من 1 إلى 100'], write('java', ['Add all whole numbers from 1 to 100 and print the total.', 'اجمع كل الأعداد الصحيحة من 1 إلى 100 واطبع المجموع.'], main('int total = 0;'), main('int total = 0;\nfor (int n = 1; n <= 100; n++) {\n    total += n;\n}\nSystem.out.println(total);'), '5050', ['The loop has three parts: start, condition, step.', 'للحلقة ثلاثة أجزاء: البداية والشرط والخطوة.'], ['With `n < 100` the last number would be missing and the total would be 4950.', 'مع `n < 100` ينقص العدد الأخير ويصبح المجموع 4950.'])),
    d('j-count', ['Countdown', 'عد تنازلي'], write('java', ['Count down from 5 to 1, one number per line, then print `Go!`.', 'عدّ تنازليًا من 5 إلى 1، رقم في كل سطر، ثم اطبع `Go!`.'], main('int n = 5;'), main('int n = 5;\nwhile (n > 0) {\n    System.out.println(n);\n    n--;\n}\nSystem.out.println("Go!");'), '5\n4\n3\n2\n1\nGo!', ['A `while` loop needs something inside it that changes `n`.', 'تحتاج حلقة `while` إلى شيء بداخلها يغيّر `n`.'], ['`n--` lowers `n` by one, so the condition becomes false in the end.', 'تُنقص `n--` المتغير بمقدار واحد فيصبح الشرط خاطئًا في النهاية.'])),
    d('j-max', ['Largest in an array', 'الأكبر في مصفوفة'], write('java', ['Find the largest number in the array with a loop.', 'أوجد أكبر عدد في المصفوفة باستخدام حلقة.'], main('int[] numbers = {14, 3, 27, 9, 21};'), main('int[] numbers = {14, 3, 27, 9, 21};\nint largest = numbers[0];\nfor (int n : numbers) {\n    if (n > largest) {\n        largest = n;\n    }\n}\nSystem.out.println(largest);'), '27', ['Start with the first element, and replace it whenever you meet a larger one.', 'ابدأ بالعنصر الأول واستبدله كلما قابلت عددًا أكبر.'], ['Starting from the first element, not from 0, keeps the program right even if all numbers are negative.', 'البدء من العنصر الأول لا من الصفر يُبقي البرنامج صحيحًا حتى لو كانت كل الأعداد سالبة.'])),
    d('j-avg', ['Average, not cut off', 'المتوسط دون قص'], write('java', ['Print the average of the scores with two decimals.', 'اطبع متوسط الدرجات بخانتين عشريتين.'], main('int[] scores = {88, 92, 79, 95};\nint sum = 0;\nfor (int s : scores) {\n    sum += s;\n}'), main('int[] scores = {88, 92, 79, 95};\nint sum = 0;\nfor (int s : scores) {\n    sum += s;\n}\ndouble average = (double) sum / scores.length;\nSystem.out.printf("Average: %.2f%n", average);'), 'Average: 88.50', ['`sum / scores.length` divides two whole numbers and cuts off the decimals. Turn one of them into a `double` first.', '‏`sum / scores.length` يقسم عددين صحيحين ويقص الكسور. حوّل أحدهما إلى `double` أولًا.'], ['The cast `(double) sum` happens before the division, so the division keeps its decimals.', 'يحدث التحويل `(double) sum` قبل القسمة، فتحتفظ القسمة بكسورها.'])),
    d('j-vowels', ['Count the vowels', 'عدّ حروف العلة'], write('java', ['Count how many letters of the text are one of a, e, i, o, u.', 'عدّ كم حرفًا في النص هو أحد الحروف a وe وi وo وu.'], main('String text = "programming in java";'), main('String text = "programming in java";\nint count = 0;\nfor (int i = 0; i < text.length(); i++) {\n    if ("aeiou".indexOf(text.charAt(i)) >= 0) {\n        count++;\n    }\n}\nSystem.out.println(count);'), '6', ['`text.charAt(i)` is the letter at position `i`. `indexOf` gives `-1` when it finds nothing.', '‏`text.charAt(i)` هو الحرف في الموضع `i`، وتعيد `indexOf` القيمة `-1` عندما لا تجد شيئًا.'], ['Positions run from `0` to `text.length() - 1`, so the condition is `i < text.length()`.', 'تبدأ المواضع من `0` وتنتهي عند `text.length() - 1`، لذلك الشرط هو `i < text.length()`.'])),
    d('j-func', ['A method for primes', 'دالة للأعداد الأولية'], write('java', ['Finish `isPrime` so that the program prints the primes below 30.', 'أكمل `isPrime` ليطبع البرنامج الأعداد الأولية الأصغر من 30.'], `public class Main {
    static boolean isPrime(int n) {
        // return true or false
        return true;
    }

    public static void main(String[] args) {
        for (int n = 2; n < 30; n++) {
            if (isPrime(n)) {
                System.out.print(n + " ");
            }
        }
    }
}`, `public class Main {
    static boolean isPrime(int n) {
        for (int d = 2; d < n; d++) {
            if (n % d == 0) {
                return false;
            }
        }
        return true;
    }

    public static void main(String[] args) {
        for (int n = 2; n < 30; n++) {
            if (isPrime(n)) {
                System.out.print(n + " ");
            }
        }
    }
}`, '2 3 5 7 11 13 17 19 23 29', ['Try every divisor from 2 up to `n - 1`. One that fits is enough to say no.', 'جرّب كل قاسم من 2 إلى `n - 1`. يكفي قاسم واحد مناسب لتقول لا.'], ['`return false` leaves the method at once. Only a number that survives the whole loop reaches `return true`.', '‏`return false` تخرج من الدالة فورًا، ولا يصل إلى `return true` إلا العدد الذي اجتاز الحلقة كلها.'])),
    d('j-map', ['Phone book', 'دليل الهاتف'], write('java', ['Look each name up. Print the number, or `unknown` if the name is missing.', 'ابحث عن كل اسم واطبع رقمه، أو `unknown` إن لم يكن موجودًا.'], main('Map<String, String> phones = new HashMap<>();\nphones.put("Lina", "0501");\nphones.put("Omar", "0502");\n\nfor (String name : List.of("Omar", "Sami", "Lina")) {\n    // your code here\n}', 'import java.util.HashMap;\nimport java.util.List;\nimport java.util.Map;\n\n'), main('Map<String, String> phones = new HashMap<>();\nphones.put("Lina", "0501");\nphones.put("Omar", "0502");\n\nfor (String name : List.of("Omar", "Sami", "Lina")) {\n    System.out.println(name + " " + phones.getOrDefault(name, "unknown"));\n}', 'import java.util.HashMap;\nimport java.util.List;\nimport java.util.Map;\n\n'), 'Omar 0502\nSami unknown\nLina 0501', ['`getOrDefault(key, other)` gives the second value when the key is missing.', 'تعطي `getOrDefault(key, other)` القيمة الثانية عندما لا يوجد المفتاح.'], ['`phones.get("Sami")` would give `null`. `getOrDefault` lets you say what to use instead.', 'كان `phones.get("Sami")` سيعطي `null`، أما `getOrDefault` فتتيح لك تحديد البديل.'])),
    d('j-class', ['Your own class', 'صنفك الخاص'], write('java', ['Write the class `Rectangle` so that `main` works.', 'اكتب الصنف `Rectangle` لتعمل الدالة `main`.'], `// write the class here

public class Main {
    public static void main(String[] args) {
        Rectangle room = new Rectangle(4, 5);
        System.out.println(room.area());
        room.width = 10;
        System.out.println(room.area());
    }
}`, `class Rectangle {
    int width;
    int height;

    Rectangle(int width, int height) {
        this.width = width;
        this.height = height;
    }

    int area() {
        return width * height;
    }
}

public class Main {
    public static void main(String[] args) {
        Rectangle room = new Rectangle(4, 5);
        System.out.println(room.area());
        room.width = 10;
        System.out.println(room.area());
    }
}`, '20\n50', ['Two fields, a constructor that fills them, and a method `area()`.', 'حقلان، ومُنشئ يملؤهما، ودالة `area()`.'], ['`this.width` is the field of the object, `width` is the value handed to the constructor.', '‏`this.width` هو حقل الكائن، و`width` هي القيمة المُسلّمة إلى المُنشئ.'])),
  ],
};
