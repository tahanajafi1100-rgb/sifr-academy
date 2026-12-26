import { java, p, py, tip, vis, warn } from '../dsl.ts';
import type { ProjectBody } from './index.ts';
import { both, step, whole } from './kit.ts';

const out = `
Transferred: 650.00
Refused: Lina's balance would fall below -200.00
Refused: the amount has to be greater than 0

Lina, current account: -150.00
      500.00  salary
     -650.00  transfer to Omar
Omar, savings account: 1699.81
     1000.30  first deposit
      650.00  transfer from Lina
       49.51  interest 3%`;

const body: ProjectBody = {
  what: ['A small bank with two kinds of accounts. A current account may be overdrawn, a savings account earns interest. Both protect their own balance: no part of the program can bring it into a forbidden state. Here you will use everything you have learned about classes at once, and see what it is good for.', 'مصرف صغير بنوعين من الحسابات. الحساب الجاري يمكن السحب منه على المكشوف، وحساب التوفير تُضاف إليه فائدة. وكلاهما يحمي رصيده بنفسه: لا يستطيع أي جزء من البرنامج أن يضعه في حالة ممنوعة. ستستخدم هنا كل ما تعلمته عن الأصناف دفعة واحدة وترى ما فائدته.'],
  needs: [
    ['The balance can only be read from outside, never set.', 'يمكن قراءة الرصيد من الخارج فقط ولا يمكن ضبطه أبدًا.'],
    ['Money is counted in whole cents.', 'يُحسب المال بالسنتات الكاملة.'],
    ['A current account has a limit for the overdraft. A savings account never falls below zero, and earns interest.', 'للحساب الجاري حد للسحب على المكشوف. أما حساب التوفير فلا ينزل تحت الصفر وتُضاف إليه فائدة.'],
    ['A transfer succeeds completely or not at all.', 'ينجح التحويل كاملًا أو لا يحدث إطلاقًا.'],
    ['Every movement appears in the statement, with its reason.', 'تظهر كل حركة في كشف الحساب مع سببها.'],
  ],
  before: { java: ['ja-encapsulation', 'ja-inheritance', 'ja-abstraction', 'ja-throw'], python: ['py-classes', 'py-encapsulation', 'py-inheritance', 'py-try'] },
  steps: [
    ...both(['Count in whole cents', 'احسب بالسنتات الكاملة'], [
      p('Instead of 5.00 the program stores 500. Whole numbers are always exact, and the decimal point is only needed for displaying. Careful with negative values: `-50 // 100` is -1, because `//` rounds down. So we set the sign aside first.', 'يخزّن البرنامج 500 بدل 5.00. فالأعداد الصحيحة دقيقة دائمًا، ولا نحتاج إلى الفاصلة العشرية إلا للعرض. وانتبه إلى القيم السالبة: الناتج من `-50 // 100` هو ‎-1 لأن `//` تقرّب إلى الأسفل. لذلك نضع الإشارة جانبًا أولًا.'),
      py(`
def show(cents):
    sign = "-" if cents < 0 else ""
    return f"{sign}{abs(cents) // 100}.{abs(cents) % 100:02}"

print(show(500_00))
print(show(7))
print(show(-50))
print(-50 // 100, -50 % 100)
`, '500.00\n0.07\n-0.50\n-1 50', { notes: { 3: ['`//` gives the full units, `%` the cents left over. `:02` fills up with a zero: 7 becomes 07.', 'تعطي `//` الوحدات الكاملة و`%` السنتات المتبقية. وتكمل `:02` بصفر: يصبح 7 هكذا 07.'], 5: ['The underscore only helps the eye: `500_00` is 50000.', 'الشرطة السفلية تساعد العين فقط: `500_00` هي 50000.'], 8: ['Without setting the sign aside, minus 50 cents would be displayed as -1.50.', 'من دون وضع الإشارة جانبًا يظهر ناقص 50 سنتًا هكذا: ‎-1.50.'] } }),
    ], [
      p('Instead of 5.00 the program stores 500. Whole numbers are always exact, and the decimal point is only needed for displaying. Careful with negative values: `-50 / 100` is 0, and the minus is gone. So we set the sign aside first.', 'يخزّن البرنامج 500 بدل 5.00. فالأعداد الصحيحة دقيقة دائمًا، ولا نحتاج إلى الفاصلة العشرية إلا للعرض. وانتبه إلى القيم السالبة: الناتج من `-50 / 100` هو 0 وتختفي علامة الناقص. لذلك نضع الإشارة جانبًا أولًا.'),
      java(`
public class Main {
    static String show(long cents) {
        String sign = cents < 0 ? "-" : "";
        long c = Math.abs(cents);
        return sign + c / 100 + "." + (c % 100 < 10 ? "0" : "") + c % 100;
    }

    public static void main(String[] args) {
        System.out.println(show(500_00));
        System.out.println(show(7));
        System.out.println(show(-50));
        System.out.println(-50 / 100 + " " + -50 % 100);
    }
}
`, '500.00\n0.07\n-0.50\n0 -50', { notes: { 5: ['`/` gives the full units, `%` the cents left over. Below 10 a zero is put in front: 7 becomes 07.', 'تعطي `/` الوحدات الكاملة و`%` السنتات المتبقية. وإذا كانت أقل من 10 يوضع صفر أمامها: يصبح 7 هكذا 07.'], 9: ['The underscore only helps the eye: `500_00` is 50000.', 'الشرطة السفلية تساعد العين فقط: `500_00` هي 50000.'], 12: ['The minus is only left in the remainder. That is why the sign gets special treatment.', 'لا تبقى علامة الناقص إلا في الباقي، ولهذا تُعامَل الإشارة على حدة.'] } }),
    ]),
    ...both(['An account that protects itself', 'حساب يحمي نفسه'], [
      p('The balance is changed in exactly one place, and only after the check. From outside there are methods for asking and for moving money, but none for setting the balance.', 'يتغير الرصيد في موضع واحد فقط وبعد الفحص. ومن الخارج توجد دوال للسؤال ولتحريك المال، ولا توجد دالة لضبط الرصيد.'),
      py(`
class Account:
    def __init__(self, owner):
        self.owner = owner
        self._balance = 0

    @property
    def balance(self):
        return self._balance

    def withdraw(self, cents):
        if cents > self._balance:
            raise ValueError("not enough money")
        self._balance -= cents

account = Account("Lina")
try:
    account.withdraw(100)
except ValueError as error:
    print("Refused:", error)
try:
    account.balance = 1_000_000
except AttributeError:
    print("The balance cannot be set.")
print(account.balance)
`, 'Refused: not enough money\nThe balance cannot be set.\n0', { notes: { 6: ['`@property` makes the method readable like an attribute: `account.balance`, without brackets. Assigning to it is an error.', 'تجعل `@property` الدالة تُقرأ كخاصية: `account.balance` دون قوسين، والإسناد إليها خطأ.'], 13: ['The only line that takes money away. It comes after the check.', 'السطر الوحيد الذي يأخذ المال، ويأتي بعد الفحص.'] } }),
      vis('capsule-py'),
    ], [
      p('The balance is changed in exactly one place, and only after the check. From outside there are methods for asking and for moving money, but none for setting the balance.', 'يتغير الرصيد في موضع واحد فقط وبعد الفحص. ومن الخارج توجد دوال للسؤال ولتحريك المال، ولا توجد دالة لضبط الرصيد.'),
      java(`
class Account {
    private long balance = 0;

    long getBalance() {
        return balance;
    }

    void withdraw(long cents) {
        if (cents > balance) {
            throw new IllegalStateException("not enough money");
        }
        balance -= cents;
    }
}

public class Main {
    public static void main(String[] args) {
        Account account = new Account();
        try {
            account.withdraw(100);
        } catch (IllegalStateException e) {
            System.out.println("Refused: " + e.getMessage());
        }
        System.out.println(account.getBalance());
    }
}
`, 'Refused: not enough money\n0', { notes: { 2: ['`private`: outside this class, `account.balance` does not even compile.', '‏`private`: خارج هذا الصنف لا تُترجَم `account.balance` أصلًا.'], 12: ['The only line that takes money away. It comes after the check.', 'السطر الوحيد الذي يأخذ المال، ويأتي بعد الفحص.'] } }),
      vis('capsule-java'),
    ]),
    ...both(['Two kinds, one rule', 'نوعان وقاعدة واحدة'], [
      p('Both kinds deposit and withdraw in the same way. They differ in a single question: **how low may the balance fall?** So everything they share goes into the parent class. It leaves this one question open, and each kind answers it for itself.', 'يودع النوعان ويسحبان بالطريقة نفسها، ولا يختلفان إلا في سؤال واحد: **إلى أي حد يمكن أن ينزل الرصيد؟** لذلك يوضع كل المشترك في الصنف الأب، ويترك هذا السؤال مفتوحًا فيجيب عنه كل نوع بنفسه.'),
      py(`
from abc import ABC, abstractmethod

class Account(ABC):
    def __init__(self):
        self.balance = 0

    @abstractmethod
    def lowest(self):
        """How low may the balance fall?"""

    def may_withdraw(self, cents):
        return self.balance - cents >= self.lowest()

class SavingsAccount(Account):
    def lowest(self):
        return 0

class CurrentAccount(Account):
    def lowest(self):
        return -200_00

for account in [SavingsAccount(), CurrentAccount()]:
    print(type(account).__name__, account.may_withdraw(150_00))
`, 'SavingsAccount False\nCurrentAccount True', { notes: { 7: ['Abstract: there is no answer here. `Account()` itself can therefore not be created.', 'مجردة: لا يوجد جواب هنا، ولذلك لا يمكن إنشاء `Account()` نفسه.'], 12: ['Written once, and yet it decides differently for each kind, because `self.lowest()` always asks the object itself.', 'كُتبت مرة واحدة لكنها تقرر بشكل مختلف لكل نوع، لأن `self.lowest()` تسأل الكائن نفسه دائمًا.'] } }),
    ], [
      p('Both kinds deposit and withdraw in the same way. They differ in a single question: **how low may the balance fall?** So everything they share goes into the parent class. It leaves this one question open, and each kind answers it for itself.', 'يودع النوعان ويسحبان بالطريقة نفسها، ولا يختلفان إلا في سؤال واحد: **إلى أي حد يمكن أن ينزل الرصيد؟** لذلك يوضع كل المشترك في الصنف الأب، ويترك هذا السؤال مفتوحًا فيجيب عنه كل نوع بنفسه.'),
      java(`
import java.util.List;

abstract class Account {
    private long balance = 0;

    /** How low may the balance fall? */
    abstract long lowest();

    boolean mayWithdraw(long cents) {
        return balance - cents >= lowest();
    }
}

class SavingsAccount extends Account {
    @Override
    long lowest() {
        return 0;
    }
}

class CurrentAccount extends Account {
    @Override
    long lowest() {
        return -200_00;
    }
}

public class Main {
    public static void main(String[] args) {
        for (Account a : List.of(new SavingsAccount(), new CurrentAccount())) {
            System.out.println(a.getClass().getSimpleName() + " " + a.mayWithdraw(150_00));
        }
    }
}
`, 'SavingsAccount false\nCurrentAccount true', { notes: { 7: ['Abstract: there is no answer here. `new Account()` itself is therefore not allowed.', 'مجردة: لا يوجد جواب هنا، ولذلك لا يُسمح بـ `new Account()` نفسه.'], 10: ['Written once, and yet it decides differently for each kind, because `lowest()` always asks the object itself.', 'كُتبت مرة واحدة لكنها تقرر بشكل مختلف لكل نوع، لأن `lowest()` تسأل الكائن نفسه دائمًا.'] } }),
    ]),
    step(['Transfer: all or nothing', 'التحويل: كل شيء أو لا شيء'],
      p('A transfer consists of two steps: withdraw here, deposit there. The dangerous moment is the one in between. If the first step succeeds and the second fails, money has disappeared.', 'يتكون التحويل من خطوتين: سحب من هنا وإيداع هناك. واللحظة الخطرة هي ما بينهما: إذا نجحت الأولى وفشلت الثانية فقد اختفى المال.'),
      p('Our solution lies in the order. `withdraw` comes first, because it is the one that may refuse. If it raises an exception, `deposit` is never reached and nothing has happened. If it succeeds, the amount has already been checked, and `deposit` has no reason left to refuse.', 'يكمن حلنا في الترتيب. يأتي السحب أولًا لأنه الذي قد يرفض. فإذا رمى استثناء لم يُصل إلى الإيداع أبدًا ولم يحدث شيء. وإذا نجح فقد فُحص المبلغ ولم يبق للإيداع سبب للرفض.'),
      warn('A negative amount looks harmless, but it is a classic attack: whoever “transfers” minus 5 takes 5 from the other person. That is why both methods refuse everything that is not greater than 0.', 'يبدو المبلغ السالب غير مؤذٍ، لكنه هجوم معروف: من «يحوّل» ناقص 5 يأخذ 5 من الشخص الآخر. ولهذا ترفض الدالتان كل ما ليس أكبر من 0.'),
    ),
    step(['Every movement leaves a trace', 'كل حركة تترك أثرًا'],
      p('The private method `book` is the only one that changes the balance, and it writes the reason down in the same breath. So balance and statement cannot contradict each other. You can use that as a test: the sum of all movements has to equal the balance.', 'الدالة الخاصة `book` هي الوحيدة التي تغيّر الرصيد، وتسجل السبب في اللحظة نفسها. فلا يمكن أن يتناقض الرصيد مع كشف الحساب. ويمكنك استخدام ذلك كاختبار: يجب أن يساوي مجموع الحركات الرصيد.'),
      tip('Before you read the complete program, work out by hand what Lina’s and Omar’s balances will be: 500.00 salary, 1000.30 first deposit, a transfer of 650.00, then 3% interest for Omar.', 'قبل قراءة البرنامج الكامل احسب بيدك كم سيكون رصيد Lina ورصيد Omar: راتب 500.00، وإيداع أول 1000.30، وتحويل 650.00، ثم فائدة 3% لحساب Omar.'),
    ),
  ],
  code: {
    java: whole(`
import java.util.ArrayList;
import java.util.List;

class BankException extends RuntimeException {
    BankException(String message) {
        super(message);
    }
}

abstract class Account {
    private final String owner;
    private final List<String> statement = new ArrayList<>();
    private long balance = 0;

    Account(String owner) {
        this.owner = owner;
    }

    abstract String kind();

    abstract long lowest();

    String getOwner() {
        return owner;
    }

    long getBalance() {
        return balance;
    }

    void deposit(long cents, String reason) {
        if (cents <= 0) {
            throw new BankException("the amount has to be greater than 0");
        }
        book(cents, reason);
    }

    void withdraw(long cents, String reason) {
        if (cents <= 0) {
            throw new BankException("the amount has to be greater than 0");
        }
        if (balance - cents < lowest()) {
            throw new BankException(owner + "'s balance would fall below " + Main.show(lowest()));
        }
        book(-cents, reason);
    }

    private void book(long change, String reason) {
        balance += change;
        statement.add(String.format("%12s  %s", Main.show(change), reason));
    }

    void print() {
        System.out.println(owner + ", " + kind() + " account: " + Main.show(balance));
        for (String line : statement) {
            System.out.println(line);
        }
    }
}

class CurrentAccount extends Account {
    private final long overdraft;

    CurrentAccount(String owner, long overdraft) {
        super(owner);
        this.overdraft = overdraft;
    }

    @Override
    String kind() {
        return "current";
    }

    @Override
    long lowest() {
        return -overdraft;
    }
}

class SavingsAccount extends Account {
    private final int percent;

    SavingsAccount(String owner, int percent) {
        super(owner);
        this.percent = percent;
    }

    @Override
    String kind() {
        return "savings";
    }

    @Override
    long lowest() {
        return 0;
    }

    void addInterest() {
        deposit((getBalance() * percent + 50) / 100, "interest " + percent + "%");
    }
}

public class Main {
    static String show(long cents) {
        String sign = cents < 0 ? "-" : "";
        long c = Math.abs(cents);
        return sign + c / 100 + "." + (c % 100 < 10 ? "0" : "") + c % 100;
    }

    static void transfer(Account from, Account to, long cents) {
        try {
            from.withdraw(cents, "transfer to " + to.getOwner());
            to.deposit(cents, "transfer from " + from.getOwner());
            System.out.println("Transferred: " + show(cents));
        } catch (BankException e) {
            System.out.println("Refused: " + e.getMessage());
        }
    }

    public static void main(String[] args) {
        CurrentAccount lina = new CurrentAccount("Lina", 200_00);
        SavingsAccount omar = new SavingsAccount("Omar", 3);
        lina.deposit(500_00, "salary");
        omar.deposit(1000_30, "first deposit");

        transfer(lina, omar, 650_00);
        transfer(lina, omar, 100_00);
        transfer(omar, lina, -5_00);
        omar.addInterest();

        System.out.println();
        for (Account account : List.of(lina, omar)) {
            account.print();
        }
    }
}
`, out, {
      4: ['An exception of our own: “the bank refuses”. It cannot be confused with a slip in the program.', 'استثناء خاص بنا معناه «المصرف يرفض»، فلا يختلط بزلة في البرنامج.'],
      10: ['`abstract`: there are only current and savings accounts, never simply “an account”.', '‏`abstract`: توجد حسابات جارية وحسابات توفير فقط، ولا يوجد «حساب» مجرد.'],
      21: ['The one question in which the kinds differ. Every subclass has to answer it.', 'السؤال الوحيد الذي يختلف فيه النوعان، وعلى كل صنف فرعي أن يجيب عنه.'],
      42: ['One rule for all kinds. Which limit applies is decided by the object.', 'قاعدة واحدة لكل الأنواع، والكائن هو الذي يحدد الحد المعتمد.'],
      48: ['The only method that changes the balance. It writes the reason down at the same time.', 'الدالة الوحيدة التي تغيّر الرصيد، وتسجل السبب في الوقت نفسه.'],
      65: ['The parent class has its own constructor. `super` calls it.', 'للصنف الأب مُنشئ خاص به، وتستدعيه `super`.'],
      99: ['Multiply first, then divide. `+ 50` makes the division round instead of cutting off: 4950.9 becomes 4951.', 'الضرب أولًا ثم القسمة. وتجعل `+ 50` القسمة تقرّب بدل أن تقطع: يصبح 4950.9 هكذا 4951.'],
      112: ['First the step that may refuse. If it does, the next line is never reached.', 'أولًا الخطوة التي قد ترفض. فإذا رفضت لم يُصل إلى السطر التالي أبدًا.'],
      127: ['This would go beyond Lina’s limit of 200.00.', 'هذا سيتجاوز حد Lina البالغ 200.00.'],
      128: ['The attack with a negative amount. It fails at the first check.', 'الهجوم بمبلغ سالب، ويفشل عند أول فحص.'],
    }),
    python: whole(`
from abc import ABC, abstractmethod


class BankError(Exception):
    pass


def show(cents):
    sign = "-" if cents < 0 else ""
    return f"{sign}{abs(cents) // 100}.{abs(cents) % 100:02}"


class Account(ABC):
    kind = ""

    def __init__(self, owner):
        self.owner = owner
        self._balance = 0
        self._statement = []

    @property
    def balance(self):
        return self._balance

    @abstractmethod
    def lowest(self):
        """How low may the balance fall?"""

    def deposit(self, cents, reason):
        if cents <= 0:
            raise BankError("the amount has to be greater than 0")
        self._book(cents, reason)

    def withdraw(self, cents, reason):
        if cents <= 0:
            raise BankError("the amount has to be greater than 0")
        if self._balance - cents < self.lowest():
            raise BankError(f"{self.owner}'s balance would fall below {show(self.lowest())}")
        self._book(-cents, reason)

    def _book(self, change, reason):
        self._balance += change
        self._statement.append(f"{show(change):>12}  {reason}")

    def print(self):
        print(f"{self.owner}, {self.kind} account: {show(self._balance)}")
        for line in self._statement:
            print(line)


class CurrentAccount(Account):
    kind = "current"

    def __init__(self, owner, overdraft):
        super().__init__(owner)
        self._overdraft = overdraft

    def lowest(self):
        return -self._overdraft


class SavingsAccount(Account):
    kind = "savings"

    def __init__(self, owner, percent):
        super().__init__(owner)
        self._percent = percent

    def lowest(self):
        return 0

    def add_interest(self):
        self.deposit((self.balance * self._percent + 50) // 100, f"interest {self._percent}%")


def transfer(source, target, cents):
    try:
        source.withdraw(cents, f"transfer to {target.owner}")
        target.deposit(cents, f"transfer from {source.owner}")
        print("Transferred:", show(cents))
    except BankError as error:
        print("Refused:", error)


lina = CurrentAccount("Lina", overdraft=200_00)
omar = SavingsAccount("Omar", percent=3)
lina.deposit(500_00, "salary")
omar.deposit(1000_30, "first deposit")

transfer(lina, omar, 650_00)
transfer(lina, omar, 100_00)
transfer(omar, lina, -5_00)
omar.add_interest()

print()
for account in [lina, omar]:
    account.print()
`, out, {
      4: ['An error of our own: “the bank refuses”. It cannot be confused with a slip in the program.', 'خطأ خاص بنا معناه «المصرف يرفض»، فلا يختلط بزلة في البرنامج.'],
      13: ['`ABC` stands for “abstract base class”. There are only current and savings accounts, never simply “an account”.', 'تعني `ABC` «صنفًا أساسيًا مجردًا». توجد حسابات جارية وحسابات توفير فقط، ولا يوجد «حساب» مجرد.'],
      25: ['The one question in which the kinds differ. Every subclass has to answer it.', 'السؤال الوحيد الذي يختلف فيه النوعان، وعلى كل صنف فرعي أن يجيب عنه.'],
      37: ['One rule for all kinds. Which limit applies is decided by the object.', 'قاعدة واحدة لكل الأنواع، والكائن هو الذي يحدد الحد المعتمد.'],
      41: ['The only method that changes the balance. It writes the reason down at the same time.', 'الدالة الوحيدة التي تغيّر الرصيد، وتسجل السبب في الوقت نفسه.'],
      55: ['First let the parent class do its part, then add what is special.', 'دع الصنف الأب ينجز جزءه أولًا ثم أضف ما هو خاص.'],
      73: ['Multiply first, then divide. `+ 50` makes the division round instead of cutting off: 4950.9 becomes 4951.', 'الضرب أولًا ثم القسمة. وتجعل `+ 50` القسمة تقرّب بدل أن تقطع: يصبح 4950.9 هكذا 4951.'],
      78: ['First the step that may refuse. If it does, the next line is never reached.', 'أولًا الخطوة التي قد ترفض. فإذا رفضت لم يُصل إلى السطر التالي أبدًا.'],
      91: ['This would go beyond Lina’s limit of 200.00.', 'هذا سيتجاوز حد Lina البالغ 200.00.'],
      92: ['The attack with a negative amount. It fails at the first check.', 'الهجوم بمبلغ سالب، ويفشل عند أول فحص.'],
    }),
  },
  mistakes: [
    [['Making the balance public. Then a single careless line somewhere can create money.', 'جعل الرصيد عامًا. فيستطيع سطر واحد مهمل في أي مكان أن يخلق مالًا.'], ['Keep it private and offer methods that check.', 'أبقِه خاصًا وقدّم دوال تفحص.']],
    [['Asking for the kind with `instanceof` or `isinstance` inside `withdraw`. Every new kind then means changing old code.', 'السؤال عن النوع بـ `instanceof` أو `isinstance` داخل `withdraw`. فيعني كل نوع جديد تغيير شيفرة قديمة.'], ['Let each class answer the question itself, here with `lowest`.', 'دع كل صنف يجيب عن السؤال بنفسه، وهو هنا `lowest`.']],
    [['Depositing before withdrawing. If the withdrawal is refused, the money has been doubled.', 'الإيداع قبل السحب. فإذا رُفض السحب فقد تضاعف المال.'], ['First the step that can fail.', 'أولًا الخطوة التي يمكن أن تفشل.']],
  ],
  more: [
    ['A third kind: a youth account that allows at most 50.00 per withdrawal. How much of the old code do you have to change?', 'نوع ثالث: حساب للشباب لا يسمح بسحب أكثر من 50.00 في المرة. كم من الشيفرة القديمة عليك تغييره؟'],
    ['A class `Bank` that assigns account numbers and finds accounts by them.', 'صنف `Bank` يعطي أرقام حسابات ويجد الحسابات بها.'],
    ['Write a test: after any number of transfers, the total of all balances is unchanged.', 'اكتب اختبارًا: بعد أي عدد من التحويلات يبقى مجموع كل الأرصدة كما هو.'],
    ['Think: what happens if two transfers run at exactly the same moment? What a real bank needs beyond this simulation starts here: databases with transactions, logins, and records that nobody can change.', 'فكّر: ماذا يحدث إذا جرى تحويلان في اللحظة نفسها تمامًا؟ من هنا يبدأ ما يحتاجه المصرف الحقيقي فوق هذه المحاكاة: قواعد بيانات بمعاملات (transactions)، وتسجيل دخول، وسجلات لا يستطيع أحد تغييرها.'],
  ],
  src: ['ja-objects', 'ja-inherit', 'ja-exc', 'py-classes-doc', 'py-abc'],
};
export default body;
