import { p, py, tip, warn } from '../dsl.ts';
import type { ProjectBody } from './index.ts';
import { step, whole } from './kit.ts';

// Invented for this project, and the page says so.
const SALES = `date,product,price,sold
2026-03-01,tea,1.50,40
2026-03-01,coffee,2.50,52
2026-03-02,tea,1.50,38
2026-03-02,coffee,2.50,47
2026-03-03,Tea ,1.50,41
2026-03-03,coffee,2.50,
2026-03-04,tea,1.50,36
2026-03-04,coffee,2.50,50
2026-03-05,tea,1.50,thirty
2026-03-05,coffee,2.50,49
2026-03-06,tea,1.50,95
2026-03-06,coffee,2.50,120
2026-03-07,tea,1.50,39
2026-03-07,coffee,2.50,55
`;
const files = { 'sales.csv': SALES };

const body: ProjectBody = {
  what: ['A kiosk writes down every evening how much tea and coffee it has sold. From this table you will answer three questions: What brings in more? Which were the best days? What does a typical day look like? The figures are **invented for this project**, but the problems in them are the ones you meet in every real table.', 'كشك يسجل كل مساء كم باع من الشاي والقهوة. ستجيب من هذا الجدول عن ثلاثة أسئلة: ما الذي يدرّ أكثر؟ وما أفضل الأيام؟ وكيف يبدو اليوم المعتاد؟ الأرقام **مخترعة لهذا المشروع**، لكن المشكلات التي فيها هي نفسها التي تقابلها في كل جدول حقيقي.'],
  needs: [
    ['The program reads the table from a CSV file.', 'يقرأ البرنامج الجدول من ملف CSV.'],
    ['Different spellings of the same product are brought together.', 'تُوحَّد الكتابات المختلفة للمنتج نفسه.'],
    ['Rows that cannot be used are counted and shown, not silently dropped.', 'الصفوف غير الصالحة تُعد وتُعرض ولا تُحذف بصمت.'],
    ['It answers the three questions with numbers.', 'يجيب عن الأسئلة الثلاثة بالأرقام.'],
    ['It says what the numbers do not show.', 'يذكر ما لا تُظهره الأرقام.'],
  ],
  before: { python: ['py-files', 'py-dicts', 'py-try', 'py-data'] },
  steps: [
    step(['Look before you calculate', 'انظر قبل أن تحسب'],
      p('Open the tab `sales.csv` and read the table with your own eyes. CSV stands for “comma-separated values”: one row per line, the cells separated by commas, the names of the columns at the top. Three cells are not as they should be. Can you find them?', 'افتح التبويب `sales.csv` واقرأ الجدول بعينيك. تعني CSV «قيمًا مفصولة بفواصل»: صف في كل سطر، والخانات مفصولة بفواصل، وأسماء الأعمدة في الأعلى. ثلاث خانات ليست كما يجب. هل تجدها؟'),
      py(`
with open("sales.csv", encoding="utf-8") as file:
    lines = file.read().splitlines()

print(lines[0])
print(lines[1])
print(len(lines) - 1, "rows")
`, 'date,product,price,sold\n2026-03-01,tea,1.50,40\n14 rows', { files, notes: { 6: ['The first line contains the names of the columns, not data.', 'السطر الأول يحتوي على أسماء الأعمدة لا على بيانات.'] } }),
    ),
    step(['Every cell is text', 'كل خانة نص'],
      p('The module `csv` splits the lines for you and turns every row into a dictionary. But it does not guess types. Whatever comes out of the file is text, even if it looks like a number.', 'تقسم الوحدة `csv` الأسطر نيابة عنك وتحوّل كل صف إلى قاموس. لكنها لا تخمّن الأنواع: كل ما يخرج من الملف نص حتى لو بدا عددًا.'),
      py(`
import csv

with open("sales.csv", encoding="utf-8", newline="") as file:
    rows = list(csv.DictReader(file))

print(rows[0])
print(rows[0]["sold"] + rows[1]["sold"])
`, "{'date': '2026-03-01', 'product': 'tea', 'price': '1.50', 'sold': '40'}\n4052", { files, notes: { 3: ['`newline=""` is what the documentation of `csv` asks for: the module takes care of line ends itself.', 'هذا ما تطلبه وثائق `csv`: ‏`newline=""`، فالوحدة تتولى نهايات الأسطر بنفسها.'], 7: ['40 and 52 become 4052: two texts were joined, not added.', 'يصبح 40 و52 هكذا 4052: رُبط نصان ولم يُجمع عددان.'] } }),
    ),
    step(['Clean, and keep count of what you leave out', 'نظّف، وعُدّ ما تتركه'],
      p('Try to convert every cell. Whatever fails goes onto a second list. Never let it disappear without a word: a result that rests on 12 of 14 rows is a different statement from one that rests on all 14.', 'حاول تحويل كل خانة. وما يفشل يذهب إلى قائمة ثانية. ولا تدعه يختفي دون كلمة: نتيجة مبنية على 12 من 14 صفًا ليست كنتيجة مبنية عليها كلها.'),
      py(`
good, bad = [], []
for cell in ["40", "", "thirty", " 41 "]:
    try:
        good.append(int(cell))
    except ValueError:
        bad.append(cell)

print("usable:", good)
print("not usable:", bad)
print("Tea ".strip().lower() == "tea")
`, "usable: [40, 41]\nnot usable: ['', 'thirty']\nTrue", { notes: { 4: ['`int` ignores spaces around the number by itself.', 'تتجاهل `int` المسافات حول العدد من نفسها.'], 10: ['Otherwise `Tea ` with a space would be a product of its own.', 'وإلا كانت `Tea ` مع مسافة منتجًا مستقلًا.'] } }),
      warn('You could write 30 instead of “thirty”, because the meaning is clear. But you must not replace the empty cell with 0. Empty means “we do not know”, 0 means “nothing was sold”.', 'يمكنك كتابة 30 بدل “thirty” لأن المعنى واضح. لكن لا يجوز أن تستبدل الخانة الفارغة بـ 0. فالفراغ يعني «لا نعرف» والصفر يعني «لم يُبَع شيء».'),
    ),
    step(['One function for many questions', 'دالة واحدة لأسئلة كثيرة'],
      p('“What brings in more?” and “Which were the best days?” sound different. For the program they are the same question: add up the money, once grouped by product, once by date. So the column becomes a parameter.', '«ما الذي يدرّ أكثر؟» و«ما أفضل الأيام؟» يبدوان مختلفين. لكنهما سؤال واحد للبرنامج: اجمع المال، مرة حسب المنتج ومرة حسب التاريخ. لذلك يصبح العمود مُعاملًا.'),
      py(`
rows = [
    {"date": "Mon", "product": "tea", "money": 60},
    {"date": "Mon", "product": "coffee", "money": 130},
    {"date": "Tue", "product": "tea", "money": 57},
]

def total_by(rows, column):
    totals = {}
    for row in rows:
        totals[row[column]] = totals.get(row[column], 0) + row["money"]
    return totals

print(total_by(rows, "product"))
print(total_by(rows, "date"))
`, "{'tea': 117, 'coffee': 130}\n{'Mon': 190, 'Tue': 57}", { notes: { 10: ['`row[column]` is the group: “tea” in one call, “Mon” in the other.', '‏`row[column]` هي المجموعة: “tea” في استدعاء و“Mon” في الآخر.'] } }),
    ),
    step(['What is typical?', 'ما المعتاد؟'],
      p('On one day the kiosk sold 120 coffees, more than twice as many as usual. Such a value is called an **outlier**. The **mean** (add up and divide) is pulled up by it. The **median** (the value in the middle of the sorted list) hardly notices.', 'في أحد الأيام باع الكشك 120 فنجان قهوة، أي أكثر من ضعف المعتاد. تسمى هذه القيمة **قيمة شاذة (outlier)**. وهي ترفع **المتوسط** (اجمع ثم اقسم). أما **الوسيط** (القيمة التي في منتصف القائمة المرتبة) فلا يكاد يتأثر.'),
      py(`
from statistics import mean, median

coffees = [52, 47, 50, 49, 120, 55]
print(f"mean {mean(coffees):.1f}, median {median(coffees):.1f}")

below = [c for c in coffees if c < mean(coffees)]
print(len(below), "of", len(coffees), "days were below the mean")
`, 'mean 62.2, median 51.0\n5 of 6 days were below the mean', { notes: { 6: ['A “typical” value that is not reached on five of six days is not typical.', 'القيمة «المعتادة» التي لا تُبلَغ في خمسة أيام من ستة ليست معتادة.'] } }),
      tip('An outlier can be a typing mistake or the most interesting day of the month. Do not delete it. Find out what happened.', 'قد تكون القيمة الشاذة خطأ كتابة أو أهم يوم في الشهر. لا تحذفها، بل ابحث عما حدث.'),
    ),
    step(['The same with pandas, and a picture', 'الأمر نفسه مع pandas، ومعه صورة'],
      p('Now that you know what has to happen, you may let a library do it. pandas needs a line for each step, and Matplotlib draws the result. The program runs here on the page; the first time, both libraries have to be downloaded.', 'والآن بعد أن عرفت ما يجب أن يحدث، يمكنك أن تترك مكتبة تنجزه. تحتاج pandas إلى سطر لكل خطوة، وترسم Matplotlib النتيجة. يعمل البرنامج هنا في الصفحة، ويجب تنزيل المكتبتين في المرة الأولى.'),
      py(`
import matplotlib.pyplot as plt
import pandas as pd

sales = pd.read_csv("sales.csv")
sales["product"] = sales["product"].str.strip().str.lower()
sales["sold"] = pd.to_numeric(sales["sold"], errors="coerce")
print(sales["sold"].isna().sum(), "rows are not usable")

sales = sales.dropna()
sales["money"] = sales["price"] * sales["sold"]
print(sales.groupby("product")["money"].sum())

table = sales.pivot(index="date", columns="product", values="money")
table.plot.bar(figsize=(7, 4), rot=30, title="Money taken per day")
plt.tight_layout()
plt.show()
`, `
2 rows are not usable
product
coffee    932.5
tea       433.5
Name: money, dtype: float64`, { files, notes: { 6: ['`coerce`: whatever is not a number becomes “missing” instead of an error.', '‏`coerce`: كل ما ليس عددًا يصبح «مفقودًا» بدل أن يسبب خطأ.'], 11: ['The function `total_by` in a single line.', 'الدالة `total_by` في سطر واحد.'], 13: ['Turns the table round: one row per day, one column per product. The two gaps remain visible as missing bars.', 'تدير الجدول: صف لكل يوم وعمود لكل منتج. وتبقى الفجوتان ظاهرتين كأعمدة ناقصة.'] } }),
    ),
  ],
  code: {
    python: whole(`
import csv
from statistics import mean, median


def read_sales(name):
    good, bad = [], []
    with open(name, encoding="utf-8", newline="") as file:
        for row in csv.DictReader(file):
            try:
                sold = int(row["sold"])
                good.append({
                    "date": row["date"],
                    "product": row["product"].strip().lower(),
                    "sold": sold,
                    "money": float(row["price"]) * sold,
                })
            except ValueError:
                bad.append(row)
    return good, bad


def total_by(rows, column):
    totals = {}
    for row in rows:
        totals[row[column]] = totals.get(row[column], 0) + row["money"]
    return sorted(totals.items(), key=lambda pair: pair[1], reverse=True)


sales, bad = read_sales("sales.csv")
print(f"{len(sales)} rows are usable, {len(bad)} are not:")
for row in bad:
    print(f"  {row['date']} {row['product']}, sold: {row['sold']!r}")

print("\\nWhat brings in more?")
for product, money in total_by(sales, "product"):
    print(f"  {product:<11}{money:>7.2f}")

print("\\nWhich were the best days?")
for date, money in total_by(sales, "date")[:3]:
    print(f"  {date} {money:>7.2f}  {'#' * round(money / 20)}")

print("\\nHow many coffees on a typical day?")
coffees = [row["sold"] for row in sales if row["product"] == "coffee"]
print(f"  median {median(coffees):.0f}, mean {mean(coffees):.0f}")
`, `
12 rows are usable, 2 are not:
  2026-03-03 coffee, sold: ''
  2026-03-05 tea, sold: 'thirty'

What brings in more?
  coffee      932.50
  tea         433.50

Which were the best days?
  2026-03-06  442.50  ######################
  2026-03-07  196.00  ##########
  2026-03-01  190.00  ##########

How many coffees on a typical day?
  median 51, mean 62`, {
      9: ['Everything that can fail stands in this block. If one conversion fails, the whole row counts as unusable.', 'كل ما يمكن أن يفشل موجود في هذه الكتلة. وإذا فشل تحويل واحد عُدّ الصف كله غير صالح.'],
      15: ['For an evaluation like this, `float` is fine: nobody is paid according to it. Bookkeeping would need `Decimal`.', 'يكفي `float` لتحليل كهذا فلا أحد يُدفع له بناءً عليه. أما المحاسبة فتحتاج إلى `Decimal`.'],
      18: ['Not thrown away, but kept as a separate list.', 'لا يُرمى بل يُحفظ في قائمة منفصلة.'],
      25: ['The column decides what is grouped by.', 'العمود يحدد أساس التجميع.'],
      31: ['The report begins with what is missing. That is honest, and it protects you from wrong conclusions.', 'يبدأ التقرير بما هو ناقص. وهذا صادق ويحميك من الاستنتاجات الخاطئة.'],
      39: ['Careful when reading: on the 3rd and the 5th one product is missing. Their totals are too low, so they cannot be compared fairly.', 'انتبه عند القراءة: في اليومين 3 و5 ينقص منتج واحد. ومجموعهما أقل من الحقيقي فلا تصح المقارنة بهما.'],
      44: ['Give both values if they differ this much. The difference itself is information.', 'اذكر القيمتين إذا اختلفتا إلى هذا الحد، فالفرق نفسه معلومة.'],
    }, { files }),
  },
  mistakes: [
    [['Filling empty cells with 0, so that no error appears. Totals and means are then wrong without anyone noticing.', 'ملء الخانات الفارغة بـ 0 كي لا يظهر خطأ. فتصبح المجاميع والمتوسطات خاطئة دون أن يلاحظ أحد.'], ['Leave the row out of the calculation and say so.', 'استبعد الصف من الحساب واذكر ذلك.']],
    [['Calling the 3rd of March the worst day because its total is the smallest. The coffee is simply missing.', 'وصف 3 مارس بأنه أسوأ يوم لأن مجموعه الأصغر. بينما القهوة ناقصة فيه فقط.'], ['Compare only what is complete.', 'قارن فقط ما هو مكتمل.']],
    [['Turning seven days into a law: “coffee always brings in twice as much”.', 'تحويل سبعة أيام إلى قانون: «القهوة تدرّ الضعف دائمًا».'], ['Say what the data covers: one week, one kiosk.', 'اذكر ما تغطيه البيانات: أسبوع واحد وكشك واحد.']],
  ],
  more: [
    ['Turn number words such as “thirty” into numbers, and note in the report which cells you have repaired.', 'حوّل كلمات الأعداد مثل “thirty” إلى أعداد واذكر في التقرير الخانات التي أصلحتها.'],
    ['Group by weekday: `datetime.date.fromisoformat(text).strftime("%A")` gives its name.', 'جمّع حسب يوم الأسبوع: تعطي `datetime.date.fromisoformat(text).strftime("%A")` اسمه.'],
    ['Look for a real table about your own city or country on an open data portal, and ask it three questions.', 'ابحث عن جدول حقيقي عن مدينتك أو بلدك في بوابة بيانات مفتوحة واطرح عليه ثلاثة أسئلة.'],
    ['Write the cleaned table into a new file. Never overwrite the original.', 'اكتب الجدول المنظّف في ملف جديد، ولا تكتب فوق الأصل أبدًا.'],
  ],
  src: ['py-csv', 'py-statistics', 'l-pandas', 'l-mpl'],
};
export default body;
