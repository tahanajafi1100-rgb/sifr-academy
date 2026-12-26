import { p, py, tip } from '../dsl.ts';
import type { ProjectBody } from './index.ts';
import { step, whole } from './kit.ts';

const body: ProjectBody = {
  what: ['You type `4.50 food lunch`, and the program remembers it. On request it shows where the money went: by category, the largest first, with a small bar for the share. You will practise dictionaries as records, exact calculation with money, and reports that group data.', 'تكتب `4.50 food lunch` فيتذكرها البرنامج. وعند الطلب يعرض أين ذهب المال: حسب الفئة، من الأكبر إلى الأصغر، مع شريط صغير يمثل الحصة. ستتدرب على القواميس كسجلات، وعلى الحساب الدقيق للمال، وعلى تقارير تجمّع البيانات.'],
  needs: [
    ['One line records one expense: amount, category and an optional note.', 'سطر واحد يسجل مصروفًا واحدًا: المبلغ والفئة وملاحظة اختيارية.'],
    ['Amounts are calculated exactly, to the cent.', 'تُحسب المبالغ بدقة حتى آخر سنت.'],
    ['`report` shows the total and the share of every category.', 'يعرض الأمر `report` مجموع كل فئة وحصتها.'],
    ['`Food` and `food` count as the same category.', 'تُعد `Food` و`food` فئة واحدة.'],
    ['A mistyped line is explained and does not end up in the list. The last entry can be taken back.', 'يُشرح الخطأ في السطر المكتوب خطأ ولا يدخل القائمة. ويمكن التراجع عن آخر إدخال.'],
  ],
  before: { python: ['py-dicts', 'py-nested-data', 'py-functions', 'py-split-join', 'py-try'] },
  steps: [
    step(['Calculate with money properly', 'احسب المال بالطريقة الصحيحة'],
      p('A `float` is stored in binary, and most prices have no exact binary form. In a weather report nobody would notice. With money the tiny errors add up, and one day the report is a cent off. The module `decimal` calculates the way you do on paper.', 'يُخزَّن `float` بالنظام الثنائي، ومعظم الأسعار ليس لها صورة ثنائية دقيقة. في نشرة جوية لن يلاحظ أحد ذلك. أما مع المال فتتراكم الأخطاء الصغيرة حتى يختلف التقرير يومًا بمقدار سنت. وتحسب الوحدة `decimal` كما تحسب أنت على الورق.'),
      py(`
from decimal import Decimal

print(0.1 + 0.2)
print(Decimal("0.10") + Decimal("0.20"))
print(Decimal(0.1))
`, '0.30000000000000004\n0.30\n0.1000000000000000055511151231257827021181583404541015625', { notes: { 4: ['Created from text: exactly what is written there, including the zero at the end.', 'أُنشئ من نص: القيمة المكتوبة بالضبط، بما فيها الصفر الأخير.'], 5: ['Created from a `float`: the error was already inside and only becomes visible here.', 'أُنشئ من `float`: كان الخطأ موجودًا بداخله من قبل ولم يظهر إلا هنا.'] } }),
    ),
    step(['Take a line apart', 'فكّك السطر'],
      p('`split` cuts at every space. But a note may contain spaces itself. So tell it to cut only twice: once after the amount, once after the category.', 'تقطع `split` عند كل مسافة. لكن الملاحظة قد تحتوي هي نفسها على مسافات. لذلك اطلب منها أن تقطع مرتين فقط: بعد المبلغ وبعد الفئة.'),
      py(`
line = "4.50 food bread and cheese"

amount, category, note = line.split(maxsplit=2)
print(amount)
print(category)
print(note)
`, '4.50\nfood\nbread and cheese', { notes: { 3: ['`maxsplit=2`: at most two cuts. Everything after them stays together.', 'تعني `maxsplit=2` قطعتين على الأكثر، ويبقى كل ما بعدهما معًا.'] } }),
    ),
    step(['Refuse what cannot be right', 'ارفض ما لا يمكن أن يكون صحيحًا'],
      p('One function turns the line into a record, here a dictionary, or explains what is wrong with it. It prints nothing. It raises a `ValueError` and leaves it to the caller what to do about it.', 'تحوّل دالة واحدة السطر إلى سجل، وهو هنا قاموس، أو تشرح ما الخطأ فيه. وهي لا تطبع شيئًا، بل ترمي `ValueError` وتترك للمستدعي أن يقرر ما يفعله.'),
      py(`
from decimal import Decimal, InvalidOperation

def read_expense(line):
    parts = line.split(maxsplit=2)
    if len(parts) < 2:
        raise ValueError("please type: amount category note")
    try:
        amount = Decimal(parts[0])
    except InvalidOperation:
        raise ValueError(f"{parts[0]} is not an amount")
    return {"amount": amount, "category": parts[1].lower(), "note": " ".join(parts[2:])}

for line in ["4.50 Food lunch", "lunch 4.50", "4.50"]:
    try:
        print(read_expense(line))
    except ValueError as error:
        print("Not recorded:", error)
`, "{'amount': Decimal('4.50'), 'category': 'food', 'note': 'lunch'}\nNot recorded: lunch is not an amount\nNot recorded: please type: amount category note", { notes: { 9: ['This is what `Decimal` calls a text that is not a number.', 'هكذا تسمي `Decimal` النص الذي ليس عددًا.'], 11: ['`parts[2:]` is empty if there is no note. Joining nothing gives an empty text, so no `if` is needed.', 'تكون `parts[2:]` فارغة إذا لم توجد ملاحظة. وربط لا شيء يعطي نصًا فارغًا، فلا حاجة إلى `if`.'] } }),
    ),
    step(['Add up by category', 'اجمع حسب الفئة'],
      p('This pattern is worth remembering, because you will need it again and again: one dictionary, one key per group, and with every record the sum of its group grows.', 'هذا النمط يستحق أن تتذكره لأنك ستحتاجه مرارًا: قاموس واحد، ومفتاح لكل مجموعة، ومع كل سجل يكبر مجموع مجموعته.'),
      py(`
expenses = [
    {"amount": 4, "category": "food"},
    {"amount": 32, "category": "transport"},
    {"amount": 13, "category": "food"},
]

totals = {}
for e in expenses:
    totals[e["category"]] = totals.get(e["category"], 0) + e["amount"]
print(totals)

for category, amount in sorted(totals.items(), key=lambda pair: pair[1], reverse=True):
    print(category, amount)
`, "{'food': 17, 'transport': 32}\ntransport 32\nfood 17", { notes: { 9: ['`get(…, 0)`: the sum so far, or 0 when the category appears for the first time.', 'تعطي `get(…, 0)` المجموع حتى الآن، أو 0 عندما تظهر الفئة أول مرة.'], 12: ['`pair[1]` is the amount, so the list is sorted by it. `reverse=True` puts the largest first.', '‏`pair[1]` هو المبلغ فتُرتَّب القائمة حسبه، وتضع `reverse=True` الأكبر أولًا.'] } }),
    ),
    step(['Turn the shares into bars', 'حوّل الحصص إلى أشرطة'],
      p('A share is the part divided by the whole. Multiplied by 20 and rounded, it becomes a number of `#` characters. The 20 is simply the length of a full bar.', 'الحصة هي الجزء مقسومًا على الكل. وإذا ضُربت في 20 وقُرِّبت أصبحت عددًا من رموز `#`. والعدد 20 هو ببساطة طول الشريط الكامل.'),
      py(`
totals = {"transport": 32, "food": 17}
total = sum(totals.values())

for category, amount in totals.items():
    share = amount / total
    print(f"{category:<10}{share:>5.0%}  {'#' * round(share * 20)}")
`, 'transport   65%  #############\nfood        35%  #######', { notes: { 6: ['`.0%` multiplies by 100 and adds the percent sign.', 'تضرب `.0%` في 100 وتضيف علامة النسبة المئوية.'] } }),
      tip('Check the report against a sum you have worked out by hand. A report that looks good is quickly believed, even if it is wrong.', 'تحقق من التقرير بمجموع حسبته بيدك. فالتقرير الجميل يُصدَّق سريعًا حتى لو كان خاطئًا.'),
    ),
  ],
  code: {
    python: whole(`
from decimal import Decimal, InvalidOperation


def read_expense(line):
    parts = line.split(maxsplit=2)
    if len(parts) < 2:
        raise ValueError("please type: amount category note")
    try:
        amount = Decimal(parts[0])
    except InvalidOperation:
        raise ValueError(f"{parts[0]} is not an amount")
    if not amount.is_finite() or amount <= 0:
        raise ValueError("an amount has to be greater than 0")
    return {"amount": amount, "category": parts[1].lower(), "note": " ".join(parts[2:])}


def totals_by_category(expenses):
    totals = {}
    for e in expenses:
        totals[e["category"]] = totals.get(e["category"], 0) + e["amount"]
    return sorted(totals.items(), key=lambda pair: pair[1], reverse=True)


def show_list(expenses):
    for e in expenses:
        print(f"{e['amount']:>9.2f}  {e['category']:<10} {e['note']}")


def show_report(expenses):
    total = sum(e["amount"] for e in expenses)
    for category, amount in totals_by_category(expenses):
        share = amount / total
        print(f"{category:<10}{amount:>9.2f}  {share:>4.0%}  {'#' * round(share * 20)}")
    print(f"{'total':<10}{total:>9.2f}")


expenses = []
print("Type an expense such as: 4.50 food lunch")
print("Other commands: report, list, undo, quit")

while True:
    line = input("> ").strip()
    if line == "quit":
        break
    elif line == "report":
        show_report(expenses)
    elif line == "list":
        show_list(expenses)
    elif line == "undo":
        print("Removed:", expenses.pop()["amount"] if expenses else "nothing")
    elif line:
        try:
            expenses.append(read_expense(line))
        except ValueError as error:
            print("Not recorded:", error)
`, `
Type an expense such as: 4.50 food lunch
Other commands: report, list, undo, quit
> ‹4.50 food lunch›
> ‹32 transport bus card›
> ‹12.80 Food vegetables›
> ‹abc food›
Not recorded: abc is not an amount
> ‹-5 fun›
Not recorded: an amount has to be greater than 0
> ‹9.99 fun cinema›
> ‹report›
transport     32.00   54%  ###########
food          17.30   29%  ######
fun            9.99   17%  ###
total         59.29
> ‹undo›
Removed: 9.99
> ‹list›
     4.50  food       lunch
    32.00  transport  bus card
    12.80  food       vegetables
> ‹quit›`, {
      4: ['Turns a line into a record or refuses it. All rules about valid input are in here.', 'تحوّل السطر إلى سجل أو ترفضه. وكل قواعد الإدخال الصحيح موجودة هنا.'],
      12: ['`Decimal` also accepts the words `NaN` and `Infinity`. `is_finite` sorts them out.', 'تقبل `Decimal` أيضًا الكلمتين `NaN` و`Infinity`، وتستبعدهما `is_finite`.'],
      14: ['`lower` makes `Food` and `food` the same category.', 'تجعل `lower` كلًا من `Food` و`food` فئة واحدة.'],
      20: ['The sum of the group so far, or 0 the first time, plus this amount.', 'مجموع المجموعة حتى الآن، أو 0 في المرة الأولى، زائد هذا المبلغ.'],
      32: ['Can never divide by zero: if there are no expenses, the loop does not run at all.', 'لا يمكن أن تقسم على صفر: إذا لم توجد مصروفات لا تعمل الحلقة أصلًا.'],
      33: ['Category on the left, amount and share on the right, then the bar.', 'الفئة إلى اليسار، ثم المبلغ والحصة محاذيان إلى اليمين، ثم الشريط.'],
      50: ['`pop` takes the last entry out of the list and hands it over.', 'تُخرج `pop` آخر عنصر من القائمة وتسلّمه.'],
      51: ['Everything that is not a command and not empty is taken as an expense.', 'كل ما ليس أمرًا وليس فارغًا يُعامَل كمصروف.'],
      53: ['If `read_expense` raises an error, `append` is never reached. So nothing wrong gets into the list.', 'إذا رمت `read_expense` خطأ فلا يُصل إلى `append` أبدًا، ولا يدخل القائمة شيء خاطئ.'],
    }, { stdin: ['4.50 food lunch', '32 transport bus card', '12.80 Food vegetables', 'abc food', '-5 fun', '9.99 fun cinema', 'report', 'undo', 'list', 'quit'] }),
  },
  mistakes: [
    [['Storing money as a `float`.', 'تخزين المال كـ `float`.'], ['Use `Decimal`, or count whole cents as the banking project does.', 'استخدم `Decimal`، أو احسب بالسنتات الكاملة كما في مشروع المصرف.']],
    [['Writing `Decimal(4.35)`. The number becomes a `float` first, and the error moves in with it.', 'كتابة `Decimal(4.35)`. يصبح العدد `float` أولًا فينتقل الخطأ معه.'], ['Hand over text: `Decimal("4.35")`.', 'مرّر نصًا: `Decimal("4.35")`.']],
    [['Being surprised that the percentages add up to 99 or 101.', 'الاستغراب من أن مجموع النسب 99 أو 101.'], ['This happens because each one is rounded by itself. The amounts are still right. Good reports mention it.', 'يحدث ذلك لأن كل نسبة تُقرَّب وحدها، والمبالغ تبقى صحيحة. والتقارير الجيدة تذكر ذلك.']],
  ],
  more: [
    ['A budget for each category, and a warning as soon as it is exceeded.', 'ميزانية لكل فئة وتحذير فور تجاوزها.'],
    ['Save the date with every expense (`datetime.date.today()`) and make a report for each month.', 'احفظ التاريخ مع كل مصروف (`datetime.date.today()`) واصنع تقريرًا لكل شهر.'],
    ['Keep the expenses in a file. The project “File-based data manager” shows how to do it safely.', 'احفظ المصروفات في ملف. يوضح مشروع «مدير بيانات يعتمد على الملفات» كيف تفعل ذلك بأمان.'],
    ['Draw the report with Matplotlib instead of `#` characters.', 'ارسم التقرير بـ Matplotlib بدل رموز `#`.'],
  ],
  src: ['py-decimal', 'py-float', 'py-ds', 'py-errors-doc'],
};
export default body;
