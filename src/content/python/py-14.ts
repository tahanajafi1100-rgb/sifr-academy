import { type LessonFile, adv, ex, fill, h, like, mcq, no, ol, order, p, predict, py, reveal, shell, sort, table, tip, ul, vis, warn, yes } from '../dsl.ts';

export default {
  'py-ai-why': {
    goal: ['You will be able to explain why so much AI work happens in Python, and where its limits are.', 'ستستطيع أن تشرح لماذا يجري كثير من عمل الذكاء الاصطناعي ببايثون، وأين حدودها.'],
    blocks: [
      p('This module is **optional** and gives you an overview. To follow it you need lists, functions and loops.', 'هذه الوحدة **اختيارية** وتعطيك نظرة عامة. تحتاج لمتابعتها إلى القوائم والدوال والحلقات.'),
      h('Why Python is widely used in AI', 'لماذا تُستخدم بايثون كثيرًا في الذكاء الاصطناعي'),
      p('Most [[ai|AI]] systems you hear about today are [[ml|machine learning]]: a program finds patterns in many examples and uses them for new cases. Behind this are enormous amounts of simple arithmetic. So why use Python, a language in which a loop is comparatively slow? There are four reasons, and only together do they explain it.', 'معظم أنظمة [[ai|الذكاء الاصطناعي]] التي تسمع عنها اليوم هي [[ml|تعلم آلة]]: برنامج يجد أنماطًا في أمثلة كثيرة ويستخدمها في حالات جديدة. وخلف ذلك كميات هائلة من الحساب البسيط. فلماذا تُستخدم بايثون التي تُعدّ الحلقة فيها بطيئة نسبيًا؟ هناك أربعة أسباب لا تفسر الأمر إلا مجتمعة.'),
      p('**1. Python steers, other code does the heavy work.** The large libraries are written in C, C++ or Fortran, or they use the graphics card. Python only says what should be calculated. This program lets you measure the difference on your own device. It first downloads NumPy, about 3 MB.', '**1. بايثون تقود، وشيفرة أخرى تنجز العمل الثقيل.** المكتبات الكبيرة مكتوبة بـ C أو C++ أو Fortran أو تستخدم بطاقة الرسوميات، وبايثون تحدد فقط ما يجب حسابه. يتيح لك هذا البرنامج قياس الفرق على جهازك. وهو ينزّل NumPy أولًا، نحو 3 ميغابايت.'),
      py(`
import time
import numpy as np

numbers = list(range(1_000_000))
array = np.arange(1_000_000)

start = time.perf_counter()
total = 0
for n in numbers:
    total += n * 2
loop = time.perf_counter() - start

start = time.perf_counter()
total = (array * 2).sum()
fast = time.perf_counter() - start

print(f"Python loop: {loop * 1000:.0f} ms")
print(f"NumPy:       {fast * 1000:.1f} ms")
`, undefined, {
        notes: {
          10: ['One million small steps, each interpreted by Python.', 'مليون خطوة صغيرة تفسرها بايثون واحدة واحدة.'],
          14: ['One single instruction from Python. The million steps happen in compiled code.', 'تعليمة واحدة من بايثون، والمليون خطوة تجري في شيفرة مترجَمة.'],
        },
      }),
      p('**2. The libraries are there.** NumPy, pandas, scikit-learn, PyTorch and TensorFlow are all made to be used from Python, and they fit together. Nobody has to start from nothing.', '**2. المكتبات موجودة.** NumPy وpandas وscikit-learn وPyTorch وTensorFlow مصنوعة كلها لتُستخدم من بايثون وتعمل معًا، فلا يبدأ أحد من الصفر.'),
      p('**3. Trying things out is quick.** AI work consists of many experiments. Short code and interactive notebooks (Jupyter), in which you run one piece at a time and see charts at once, suit this well.', '**3. التجريب سريع.** يتكون عمل الذكاء الاصطناعي من تجارب كثيرة. الشيفرة القصيرة والدفاتر التفاعلية (Jupyter)، حيث تشغّل جزءًا واحدًا كل مرة وترى المخططات فورًا، تناسب ذلك جيدًا.'),
      p('**4. The people are there.** Scientists were using Python long before the current wave. New research is usually published with Python code, and that attracts the next people.', '**4. الناس موجودون.** استخدم العلماء بايثون قبل الموجة الحالية بوقت طويل. وتُنشر الأبحاث الجديدة عادة مع شيفرة بايثون، وهذا يجذب المزيد.'),
      warn('None of this means that AI only works with Python. A finished model often runs in other places: in C++ on a server, in Swift or Kotlin on a phone, in JavaScript in the browser, in Java in a company’s system. The small digit recogniser in the lesson on deep learning runs in JavaScript, on this very page.', 'لا يعني ذلك أن الذكاء الاصطناعي لا يعمل إلا ببايثون. كثيرًا ما يعمل النموذج الجاهز في أماكن أخرى: بـ C++‎ على خادم، أو Swift أو Kotlin على الهاتف، أو JavaScript في المتصفح، أو جافا في نظام شركة. والمتعرّف الصغير على الأرقام في درس التعلم العميق يعمل بـ JavaScript في هذه الصفحة نفسها.'),
      ex(sort(
        ['Who does what in a typical AI project?', 'من يفعل ماذا في مشروع ذكاء اصطناعي معتاد؟'],
        [['Your Python code', 'شيفرة بايثون التي تكتبها'], ['Compiled code in the library', 'الشيفرة المترجَمة داخل المكتبة']],
        [
          [['Load the photos and choose which to use', 'تحميل الصور واختيار المناسب منها'], 0, ['Organising is what Python is good at.', 'التنظيم هو ما تجيده بايثون.']],
          [['Multiply two tables with a million numbers', 'ضرب جدولين فيهما مليون عدد'], 1, ['Calculated in one go, outside Python.', 'يُحسب دفعة واحدة خارج بايثون.']],
          [['Decide how many layers the network has', 'تحديد عدد طبقات الشبكة'], 0, ['The design is described in Python.', 'يوصف التصميم بلغة بايثون.']],
          [['Adjust millions of weights after each step', 'تعديل ملايين الأوزان بعد كل خطوة'], 1, ['Arithmetic on the processor or the graphics card.', 'حساب على المعالج أو بطاقة الرسوميات.']],
          [['Draw a chart of the progress', 'رسم مخطط للتقدم'], 0, ['You order it with a few lines of Python.', 'تطلبه ببضعة أسطر من بايثون.']],
        ],
      )),
    ],
    check: [
      mcq(['Python loops are slow. How can AI in Python be fast all the same?', 'حلقات بايثون بطيئة. كيف يكون الذكاء الاصطناعي ببايثون سريعًا مع ذلك؟'], [
        yes(['The calculation runs in compiled libraries or on the graphics card', 'يجري الحساب في مكتبات مترجَمة أو على بطاقة الرسوميات'], ['Python starts it and receives the result.', 'تبدؤه بايثون وتستلم الناتج.']),
        no(['AI needs little calculation', 'لا يحتاج الذكاء الاصطناعي إلا إلى حساب قليل'], ['On the contrary, it needs a great deal.', 'بالعكس، يحتاج إلى حساب كثير جدًا.']),
        no(['Python is translated to Java first', 'تُترجم بايثون إلى جافا أولًا'], ['The two are independent of each other.', 'اللغتان مستقلتان إحداهما عن الأخرى.']),
      ]),
      mcq(['A company’s whole system is written in Java, and it wants to use a trained model. Must it switch to Python?', 'نظام شركة مكتوب كله بجافا وتريد استخدام نموذج مدرّب. هل يجب أن تنتقل إلى بايثون؟'], [
        no(['Yes, models only run in Python', 'نعم، لا تعمل النماذج إلا في بايثون'], ['Models are mostly numbers plus a list of calculations. Many languages can carry these out.', 'النموذج في معظمه أعداد وقائمة حسابات، وتستطيع لغات كثيرة تنفيذها.']),
        yes(['No, a model can be trained in Python and used from Java', 'لا، يمكن تدريب النموذج ببايثون واستخدامه من جافا'], ['For example through an exchange format such as ONNX, or through a small service that Java asks over the network.', 'مثلًا عبر صيغة تبادل مثل ONNX، أو عبر خدمة صغيرة تسألها جافا من خلال الشبكة.']),
        no(['No, but the model must be trained anew in Java', 'لا، لكن يجب تدريب النموذج من جديد بجافا'], ['What was learned can be carried over.', 'يمكن نقل ما تعلّمه النموذج.']),
      ]),
    ],
    src: ['py-faq', 'l-numpy', 'l-torch'],
  },

  'py-data': {
    goal: ['You will calculate with whole columns of numbers, ask questions of a table, draw a chart, and know the steps from raw data to an answer.', 'ستحسب بأعمدة كاملة من الأعداد، وتطرح أسئلة على جدول، وترسم مخططًا، وتعرف الخطوات من البيانات الخام إلى الجواب.'],
    blocks: [
      tip('All programs in this lesson run here in the browser. The first run downloads the library it needs from the Pyodide package server: NumPy about 3 MB, pandas and Matplotlib some more. On your own computer install them with the command below.', 'تعمل كل برامج هذا الدرس هنا في المتصفح. ينزّل أول تشغيل المكتبة المطلوبة من خادم حزم Pyodide: نحو 3 ميغابايت لـ NumPy وأكثر من ذلك لـ pandas وMatplotlib. وعلى حاسوبك ثبّتها بالأمر التالي.'),
      shell('python -m pip install numpy pandas matplotlib'),
      h('NumPy', 'NumPy', 'optional'),
      p('A NumPy **array** looks like a list, but it follows other rules: all elements have the same type, and calculations apply to **all elements at once**. No loop is needed.', '**المصفوفة (array)** في NumPy تشبه القائمة لكن قواعدها مختلفة: كل العناصر من نوع واحد، والحساب يطبَّق على **كل العناصر دفعة واحدة** دون حلقة.'),
      py(`
import numpy as np

celsius = np.array([18, 21, 25, 19])
print(celsius * 9 / 5 + 32)
print(celsius.mean(), celsius.max())
print(celsius[celsius > 20])

table = np.array([[1, 2, 3], [4, 5, 6]])
print(table.shape)
print(table.sum(axis=0))
`, '[64.4 69.8 77.  66.2]\n20.75 25\n[21 25]\n(2, 3)\n[5 7 9]', {
        notes: {
          1: ['Everybody shortens the name to `np`.', 'الجميع يختصر الاسم إلى `np`.'],
          4: ['The formula is applied to each of the four values.', 'تُطبَّق المعادلة على القيم الأربع كلها.'],
          6: ['A question as an index: only the values for which it is true remain.', 'سؤال في مكان الفهرس: لا تبقى إلا القيم التي يصح فيها.'],
          9: ['2 rows, 3 columns.', 'صفان و3 أعمدة.'],
          10: ['Sums down the columns.', 'يجمع الأعمدة من الأعلى إلى الأسفل.'],
        },
      }),
      ex(predict('python', `
a = [1, 2, 3]
print(a * 2)
`, '[1, 2, 3, 1, 2, 3]', ['Careful: this is an ordinary **list**, so `* 2` repeats it. A NumPy array would give `[2 4 6]`. The same sign, but another type.', 'انتبه: هذه **قائمة** عادية فتكررها `* 2`. أما مصفوفة NumPy فتعطي `[2 4 6]`. الرمز نفسه والنوع مختلف.'])),

      h('Pandas', 'Pandas', 'optional'),
      p('pandas adds what is missing for real tables: names for the columns, texts next to numbers, and gaps. A table is called a **DataFrame**.', 'تضيف pandas ما ينقص الجداول الحقيقية: أسماء للأعمدة، ونصوصًا بجانب الأعداد، وخانات فارغة. يسمى الجدول **DataFrame**.'),
      py(`
import pandas as pd

df = pd.DataFrame({
    "city": ["Cairo", "Amman", "Cairo", "Tunis"],
    "product": ["tea", "tea", "cake", "cake"],
    "price": [2.5, 2.5, 4.0, 4.0],
    "amount": [4, 2, 1, 3],
})

df["total"] = df["price"] * df["amount"]
print(df[df["total"] > 5][["city", "total"]])
print(df.groupby("product")["amount"].sum())
`, `    city  total
0  Cairo   10.0
3  Tunis   12.0
product
cake    4
tea     6
Name: amount, dtype: int64`, {
        notes: {
          3: ['From a dictionary: every key becomes a column.', 'من قاموس: يصبح كل مفتاح عمودًا.'],
          10: ['A new column, calculated from two others.', 'عمود جديد محسوب من عمودين.'],
          11: ['Choose rows with a question, then two columns.', 'اختر الصفوف بسؤال ثم اختر عمودين.'],
          12: ['Group by product and add up within each group. That is the question behind most reports.', 'اجمع الصفوف حسب المنتج ثم احسب المجموع داخل كل مجموعة. هذا هو السؤال وراء معظم التقارير.'],
        },
      }),

      h('Matplotlib', 'Matplotlib', 'optional'),
      p('People see a pattern in a picture much faster than in a table. Matplotlib draws charts. Press Run: the picture below the program is drawn by this code, not prepared in advance. Then change the numbers in the playground.', 'يرى الناس النمط في الصورة أسرع بكثير من الجدول. ترسم Matplotlib المخططات. اضغط «شغّل»: الصورة تحت البرنامج ترسمها هذه الشيفرة وليست مُعدّة مسبقًا. ثم غيّر الأعداد في المختبر.'),
      py(`
import matplotlib.pyplot as plt

months = ["Jan", "Feb", "Mar", "Apr"]
sales = [120, 135, 128, 160]

plt.figure(figsize=(6, 3.5))
plt.bar(months, sales, color="#7c6cf0")
plt.title("Sales per month")
plt.ylabel("Pieces sold")
plt.show()
`, undefined, {
        notes: {
          7: ['A bar chart. For a line use `plt.plot(months, sales)`, for single points `plt.scatter`.', 'مخطط أعمدة. لخط استخدم `plt.plot(months, sales)`، وللنقاط `plt.scatter`.'],
          8: ['A chart without a title and labels is a riddle.', 'المخطط دون عنوان وتسميات لغز.'],
          10: ['Only now does the picture appear.', 'الآن فقط تظهر الصورة.'],
        },
      }),
      tip('Bars should start at zero. If the axis begins at 110, the 160 in April looks five times as large as the 120 in January.', 'يجب أن تبدأ الأعمدة من الصفر. لو بدأ المحور من 110 لبدت 160 في أبريل أكبر بخمس مرات من 120 في يناير.'),

      h('Data processing', 'معالجة البيانات', 'optional'),
      p('Real data is untidy. Before anything can be calculated, it has to be cleaned. Professionals often spend more time on this than on the analysis. The way is almost always the same:', 'البيانات الحقيقية غير مرتبة، وقبل أي حساب يجب تنظيفها. وكثيرًا ما يقضي المحترفون في ذلك وقتًا أطول من التحليل نفسه. والطريق واحد دائمًا تقريبًا:'),
      ol(
        ['**Load** the data and look at it.', '**حمّل** البيانات وانظر إليها.'],
        ['**Clean:** gaps, spelling variants, impossible values.', '**نظّف:** الخانات الفارغة واختلاف الكتابة والقيم المستحيلة.'],
        ['**Transform:** calculate new columns.', '**حوّل:** احسب أعمدة جديدة.'],
        ['**Summarise:** group, add up, compare.', '**لخّص:** جمّع واحسب وقارن.'],
        ['**Show** the result and say what it does not show.', '**اعرض** النتيجة واذكر ما لا تقوله.'],
      ),
      p('Look at the file in the second tab first. How many problems can you find?', 'انظر أولًا إلى الملف في التبويب الثاني. كم مشكلة تجد فيه؟'),
      py(`
import pandas as pd

df = pd.read_csv("orders.csv")
print(len(df), "rows,", df["amount"].isna().sum(), "without an amount")

df = df.dropna(subset=["amount"])
df["city"] = df["city"].str.strip().str.title()
df = df[df["amount"] > 0]

df["total"] = df["price"] * df["amount"]
print(df.groupby("city")["total"].sum().sort_values(ascending=False))
`, `6 rows, 1 without an amount
city
Amman    12.0
Cairo    10.0
Tunis     5.0
Name: total, dtype: float64`, {
        files: { 'orders.csv': 'city,product,price,amount\nCairo,tea,2.5,4\namman,cake,4,3\nAmman,tea,2.5,\nTunis,tea,2.5,2\nCairo,cake,4,-1\n Tunis,cake,4,0\n' },
        notes: {
          3: ['One line reads the whole table, including the names of the columns.', 'سطر واحد يقرأ الجدول كله مع أسماء الأعمدة.'],
          6: ['Rows without an amount cannot be used.', 'لا يمكن استخدام الصفوف التي ليس فيها كمية.'],
          7: ['“amman”, “Amman” and “ Tunis” become uniform.', 'توحيد “amman” و“Amman” و“ Tunis”.'],
          8: ['A negative order is a typing mistake or a return. Here we leave it out, and we should say so in the report.', 'الطلب السالب خطأ كتابة أو إرجاع. نستبعده هنا وينبغي أن نذكر ذلك في التقرير.'],
        },
      }),
    ],
    check: [
      mcq(['What does `prices * 1.1` give if `prices` is a NumPy array?', 'ماذا يعطي `prices * 1.1` إذا كانت `prices` مصفوفة NumPy؟'], [
        yes(['Every price raised by 10%', 'كل سعر مرفوعًا بنسبة 10%'], ['The calculation applies to each element.', 'يطبَّق الحساب على كل عنصر.']),
        no(['An error', 'خطأ'], ['With a list it would be an error. The array can do it.', 'مع القائمة يكون خطأ، أما المصفوفة فتستطيع.']),
        no(['The list repeated', 'القائمة مكررة'], ['Only lists are repeated, and only with whole numbers.', 'القوائم وحدها تتكرر، وبأعداد صحيحة فقط.']),
      ]),
      order(['Put the steps of a data analysis in order.', 'رتّب خطوات تحليل البيانات.'], [
        ['Load the file', 'تحميل الملف'], ['Repair or remove faulty rows', 'إصلاح الصفوف الخاطئة أو حذفها'], ['Calculate a new column', 'حساب عمود جديد'], ['Group and add up', 'التجميع والجمع'], ['Draw the chart', 'رسم المخطط'],
      ], ['If you calculate before cleaning, the faulty rows flow into every result, and nobody sees it in the finished chart.', 'إذا حسبت قبل التنظيف دخلت الصفوف الخاطئة في كل نتيجة ولن يلاحظها أحد في المخطط النهائي.']),
      mcq(['You want the average rating per film. Which pandas expression fits?', 'تريد متوسط التقييم لكل فيلم. أي تعبير في pandas مناسب؟'], [
        no('df["rating"].mean()', ['One number for all films together.', 'عدد واحد لكل الأفلام معًا.']),
        yes('df.groupby("film")["rating"].mean()', ['First group by film, then take the average in each group.', 'التجميع حسب الفيلم أولًا ثم المتوسط داخل كل مجموعة.']),
        no('df["film"] > "rating"', ['A comparison of texts that says nothing about averages.', 'مقارنة نصوص لا علاقة لها بالمتوسط.']),
      ]),
    ],
    src: ['l-numpy', 'l-pandas', 'l-mpl'],
  },

  'py-ml': {
    goal: ['You will understand how a program learns from examples, train a small model yourself, and judge whether it is any good.', 'ستفهم كيف يتعلم البرنامج من الأمثلة، وتدرّب نموذجًا صغيرًا بنفسك، وتحكم على جودته.'],
    blocks: [
      h('Machine learning fundamentals', 'أساسيات تعلم الآلة', 'optional'),
      p('Up to now **you** wrote the rules, and the computer applied them. For some tasks nobody can write the rules down. What exactly distinguishes a photo of a cat from one of a dog? In [[ml|machine learning]] it is the other way round: you give examples with the right answers, and the program works out the rules itself.', 'حتى الآن كتبتَ **أنت** القواعد وطبّقها الحاسوب. لكن بعض المهام لا يستطيع أحد كتابة قواعدها: ما الذي يميز بالضبط صورة قطة عن صورة كلب؟ في [[ml|تعلم الآلة]] ينعكس الأمر: تعطي أمثلة مع الأجوبة الصحيحة، فيستنتج البرنامج القواعد بنفسه.'),
      table(
        [['Word', 'الكلمة'], ['Meaning', 'المعنى'], ['Example: price of a flat', 'مثال: سعر شقة']],
        [['Feature', 'السمة (feature)'], ['what is known', 'ما هو معروف'], ['size, floor, district', 'المساحة والطابق والحي']],
        [['Label', 'العنوان (label)'], ['the right answer', 'الجواب الصحيح'], ['the price it was sold for', 'السعر الذي بيعت به']],
        [['Model', 'النموذج (model)'], ['a formula with adjustable numbers', 'معادلة فيها أعداد قابلة للتعديل'], ['price = a × size + b', 'السعر = a × المساحة + b']],
        [['Training', 'التدريب (training)'], ['adjusting these numbers until the error is small', 'تعديل هذه الأعداد حتى يصغر الخطأ'], ['find a and b', 'إيجاد a وb']],
      ),
      p('The principle fits into a few lines of ordinary Python. This model knows nothing at first (`a` and `b` are 0). It looks at an example, measures how wrong it was, and moves both numbers a tiny bit in the better direction, thousands of times.', 'والمبدأ يتسع في بضعة أسطر من بايثون العادية. لا يعرف هذا النموذج شيئًا في البداية (`a` و`b` صفر). ينظر إلى مثال ويقيس مقدار خطئه ويحرك العددين قليلًا نحو الاتجاه الأفضل، آلاف المرات.'),
      py(`
hours = [1, 2, 3, 4]
points = [12, 22, 32, 42]

a, b = 0.0, 0.0
for step in range(2000):
    for x, y in zip(hours, points):
        error = (a * x + b) - y
        a -= 0.01 * error * x
        b -= 0.01 * error

print(f"points = {a:.1f} * hours + {b:.1f}")
print(f"5 hours: {a * 5 + b:.0f} points")
`, 'points = 10.0 * hours + 2.0\n5 hours: 52 points', {
        notes: {
          1: ['Features and labels: how long four students learned, and how many points they got.', 'السمات والأجوبة: كم ساعة درس أربعة طلاب وكم نقطة حصلوا عليها.'],
          7: ['The prediction minus the truth.', 'التوقع ناقص الحقيقة.'],
          8: ['A small correction against the error. 0.01 is the “learning rate”.', 'تصحيح صغير عكس الخطأ. و0.01 هو «معدل التعلم».'],
          11: ['Nobody told the program this formula. It found it.', 'لم يخبر أحد البرنامج بهذه المعادلة، بل وجدها بنفسه.'],
          12: ['And it works for a value that was not among the examples.', 'وتعمل مع قيمة لم تكن بين الأمثلة.'],
        },
      }),
      p('Here you can watch exactly this process. Try a different learning rate too; the slider calls it “step size”.', 'هنا تستطيع مشاهدة هذه العملية نفسها. جرّب أيضًا معدل تعلم آخر، ويسميه المنزلق «حجم الخطوة».'),
      vis('gradient'),
      p('**The most important rule:** test a model with examples it has **not** seen. A pupil who has memorised the old exam papers may still know nothing. If a model is excellent on the training data but poor on new data, it has only memorised. This is called **overfitting**.', '**أهم قاعدة:** اختبر النموذج بأمثلة **لم** يرها. الطالب الذي حفظ أوراق الامتحانات القديمة قد لا يعرف شيئًا. إذا كان النموذج ممتازًا مع بيانات التدريب وضعيفًا مع البيانات الجديدة فقد حفظ فقط. يسمى هذا **overfitting** (الإفراط في الملاءمة).'),

      h('Scikit-learn', 'Scikit-learn', 'optional'),
      p('scikit-learn contains dozens of tested learning methods, and all are used in the same way: `fit` to learn, `predict` to answer, `score` to judge. This program learns to tell three kinds of iris flowers apart from four measurements. (The first run downloads about 21 MB.)', 'تحتوي scikit-learn على عشرات طرق التعلم المجرّبة، وكلها تُستخدم بالطريقة نفسها: `fit` للتعلم و`predict` للإجابة و`score` للتقييم. يتعلم هذا البرنامج التمييز بين ثلاثة أنواع من زهور السوسن من أربعة قياسات. (ينزّل أول تشغيل نحو 21 ميغابايت.)'),
      py(`
from sklearn.datasets import load_iris
from sklearn.model_selection import train_test_split
from sklearn.neighbors import KNeighborsClassifier

flowers = load_iris()
X_train, X_test, y_train, y_test = train_test_split(
    flowers.data, flowers.target, test_size=0.3, random_state=1)

model = KNeighborsClassifier(n_neighbors=3)
model.fit(X_train, y_train)

print(len(X_train), "to learn from,", len(X_test), "to test with")
print(f"Right: {model.score(X_test, y_test):.0%}")

guess = model.predict([[5.1, 3.5, 1.4, 0.2]])
print("New flower:", flowers.target_names[guess[0]])
`, '105 to learn from, 45 to test with\nRight: 98%\nNew flower: setosa', {
        notes: {
          6: ['Put 30% of the flowers aside. The model does not get to see them.', 'ضع 30% من الزهور جانبًا، ولن يراها النموذج.'],
          9: ['A very simple method: look for the 3 most similar known flowers and let them vote.', 'طريقة بسيطة جدًا: ابحث عن أكثر 3 زهور معروفة تشابهًا ودعها تصوّت.'],
          13: ['The honest grade: only flowers it has never seen.', 'التقييم الصادق: زهور لم يرها أبدًا فقط.'],
          15: ['Four measurements in centimetres of a new flower.', 'أربعة قياسات بالسنتيمتر لزهرة جديدة.'],
        },
      }),
      ex(fill('python', ['Which two methods are missing? The model learns first and is then asked. (The class below is a tiny model of our own, so this runs without a download.)', 'ما الدالتان الناقصتان؟ يتعلم النموذج أولًا ثم يُسأل. (الصنف بالأسفل نموذج صغير من صنعنا، فيعمل هذا دون تنزيل.)'], `
class AverageModel:
    def fit(self, labels):
        self.answer = sum(labels) / len(labels)

    def predict(self):
        return self.answer

model = AverageModel()
model.⟦0⟧([10, 20, 30])
print(model.⟦1⟧())
`, [
        ['fit', ['`fit` looks at the examples and stores what was learned.', '`fit` تنظر إلى الأمثلة وتخزّن ما تعلمته.']],
        ['predict', ['`predict` uses what was learned. Always guessing the average is a poor model, but a good yardstick: a real one has to beat it.', '`predict` تستخدم ما جرى تعلمه. تخمين المتوسط دائمًا نموذج ضعيف لكنه مقياس جيد: يجب أن يتفوق عليه النموذج الحقيقي.']],
      ], '20.0')),
      p('Three kinds of questions cover most applications:', 'ثلاثة أنواع من الأسئلة تغطي معظم التطبيقات:'),
      ul(
        ['**Regression:** how much? (a price, a temperature)', '**الانحدار (regression):** كم؟ (سعر أو درجة حرارة)'],
        ['**Classification:** which kind? (spam or not, which flower)', '**التصنيف (classification):** أي نوع؟ (بريد مزعج أم لا، أي زهرة)'],
        ['**Clustering:** what belongs together? (groups of customers, without given answers)', '**التجميع (clustering):** ما الذي ينتمي إلى بعضه؟ (مجموعات زبائن دون أجوبة معطاة)'],
      ),
      warn('A model repeats what is in its data, mistakes and injustices included. If a company hardly ever hired women, a model trained on its old decisions will learn exactly that. Always ask where the examples come from and who is missing.', 'يكرر النموذج ما في بياناته بما فيها من أخطاء وظلم. إذا كانت شركة نادرًا ما توظف النساء فسيتعلم النموذج المدرّب على قراراتها القديمة ذلك بالضبط. اسأل دائمًا من أين جاءت الأمثلة ومن الغائب عنها.'),
      like('A model is like a cook who has never read a recipe but has tasted ten thousand dishes. Often the result is astonishingly good, but the cook cannot explain it, and is lost with an ingredient that never occurred.', 'النموذج مثل طباخ لم يقرأ وصفة قط لكنه تذوق عشرة آلاف طبق. كثيرًا ما تكون النتيجة رائعة، لكنه لا يستطيع شرحها، ويضيع أمام مكوّن لم يصادفه من قبل.'),
    ],
    check: [
      mcq(['A model gets 100% right on the training data and 60% on new data. What has happened?', 'نموذج يصيب 100% في بيانات التدريب و60% في البيانات الجديدة. ماذا حدث؟'], [
        yes(['Overfitting: it memorised instead of learning', 'إفراط في الملاءمة: حفظ بدل أن يتعلم'], ['Remedies are more data, a simpler model, or stopping the training earlier.', 'العلاج: بيانات أكثر، أو نموذج أبسط، أو إيقاف التدريب مبكرًا.']),
        no(['It is a perfect model', 'النموذج مثالي'], ['Only the result with new data counts.', 'لا يهم إلا الناتج مع البيانات الجديدة.']),
        no(['The new data is wrong', 'البيانات الجديدة خاطئة'], ['That is possible but unlikely. The gap itself is the typical sign.', 'هذا ممكن لكنه مستبعد. الفجوة نفسها هي العلامة المعتادة.']),
      ]),
      mcq(['“How many litres of milk will we sell tomorrow?” What kind of question is that?', '«كم لترًا من الحليب سنبيع غدًا؟» ما نوع هذا السؤال؟'], [
        yes(['Regression', 'انحدار'], ['A number is wanted.', 'المطلوب عدد.']),
        no(['Classification', 'تصنيف'], ['That would be: “Will it be a good or a bad day?”', 'سيكون السؤال عندها: «هل سيكون يومًا جيدًا أم سيئًا؟»']),
        no(['Clustering', 'تجميع'], ['There are no groups to be found here.', 'لا توجد هنا مجموعات للبحث عنها.']),
      ]),
      mcq(['Why are 30% of the flowers put aside?', 'لماذا وُضعت 30% من الزهور جانبًا؟'], [
        no(['So that the training is faster', 'لكي يكون التدريب أسرع'], ['A side effect, not the reason.', 'هذا أثر جانبي وليس السبب.']),
        yes(['To check the model honestly with examples it does not know', 'لفحص النموذج بصدق بأمثلة لا يعرفها'], ['Otherwise you would only test its memory.', 'وإلا فلن تختبر إلا ذاكرته.']),
        no(['Because they are faulty', 'لأنها معيبة'], ['They are chosen at random and just as good as the others.', 'اختيرت عشوائيًا وهي بجودة البقية.']),
      ]),
    ],
    src: ['l-sk'],
  },

  'py-deep': {
    goal: ['You will see what is inside a neural network and read a first program in PyTorch and in TensorFlow.', 'سترى ما بداخل الشبكة العصبية، وتقرأ أول برنامج في PyTorch وفي TensorFlow.'],
    blocks: [
      p('**Deep learning** is machine learning with [[neural|neural networks]]. The name is borrowed from the brain, but what is inside is arithmetic: each “neuron” multiplies its inputs by numbers called **weights**, adds everything up, and passes the result on. Several layers in a row can recognise complicated patterns.', '**التعلم العميق** هو تعلم آلة باستخدام [[neural|الشبكات العصبية]]. الاسم مستعار من الدماغ لكن ما بداخلها حساب: كل «عصبون» يضرب مدخلاته في أعداد تسمى **الأوزان (weights)**، ويجمع كل شيء، ويمرر الناتج. وعدة طبقات متتالية تستطيع التعرف على أنماط معقدة.'),
      p('Draw a digit. The network below really calculates, with weights that were trained beforehand. You can follow the numbers from the pixels to the answer.', 'ارسم رقمًا. الشبكة بالأسفل تحسب فعلًا بأوزان دُرّبت مسبقًا، ويمكنك تتبع الأعداد من البكسلات حتى الجواب.'),
      vis('neural'),
      p('This one has only 232 weights. Large language models have billions, but they too consist of multiplications and additions. To train such networks people use frameworks that do two things for you: calculate on the graphics card, and work out by themselves in which direction every single weight has to be moved.', 'في هذه الشبكة 232 وزنًا فقط. أما نماذج اللغة الكبيرة ففيها مليارات، لكنها تتكون أيضًا من ضرب وجمع. ولتدريب هذه الشبكات يستخدم الناس أطر عمل تنجز عنك أمرين: الحساب على بطاقة الرسوميات، ومعرفة الاتجاه الذي يجب أن يتحرك إليه كل وزن.'),
      warn('PyTorch and TensorFlow are hundreds of megabytes in size, and the Python on this page does not have them. So the two programs below are there for reading. You can try them for free on Google Colab, or on your own computer after installing.', 'حجم PyTorch وTensorFlow مئات الميغابايتات ولا تتوفران في بايثون هذه الصفحة، لذلك فالبرنامجان التاليان للقراءة. يمكنك تجربتهما مجانًا على Google Colab أو على حاسوبك بعد التثبيت.'),
      p('Both solve the same small task as in the last lesson: find the rule behind four examples. The hidden rule is y = 2x + 1. For x = 10 the answer should therefore be close to 21.', 'كلاهما يحل المهمة الصغيرة نفسها: إيجاد القاعدة وراء أربعة أمثلة. القاعدة المخفية هي y = 2x + 1، فيجب أن يكون الجواب عند x = 10 قريبًا من 21.'),

      h('PyTorch', 'PyTorch', 'optional'),
      py(`
import torch
from torch import nn

x = torch.tensor([[1.0], [2.0], [3.0], [4.0]])
y = torch.tensor([[3.0], [5.0], [7.0], [9.0]])

model = nn.Linear(1, 1)
loss_fn = nn.MSELoss()
optimizer = torch.optim.SGD(model.parameters(), lr=0.05)

for step in range(1000):
    loss = loss_fn(model(x), y)
    optimizer.zero_grad()
    loss.backward()
    optimizer.step()

with torch.no_grad():
    print(model(torch.tensor([[10.0]])))
`, undefined, {
        norun: ['The Python on this page has no PyTorch. Try the program on Google Colab or on your own computer.', 'لا تتوفر PyTorch في بايثون هذه الصفحة. جرّب البرنامج على Google Colab أو على حاسوبك.'],
        notes: {
          4: ['A **tensor** is an array like the ones in NumPy, but it can live on the graphics card.', '**التنسور (tensor)** مصفوفة مثل مصفوفات NumPy لكن يمكن أن تكون على بطاقة الرسوميات.'],
          7: ['One neuron with one input: a weight and a bias, in other words a and b.', 'عصبون واحد بمدخل واحد: وزن وانحياز، أي a وb.'],
          8: ['How is the error measured? The mean of the squared differences.', 'كيف يُقاس الخطأ؟ متوسط مربعات الفروق.'],
          12: ['Predict and measure the error.', 'توقّع وقِس الخطأ.'],
          14: ['Works out the right direction for every weight.', 'يحسب الاتجاه الصحيح لكل وزن.'],
          15: ['Moves every weight a small step.', 'يحرك كل وزن خطوة صغيرة.'],
        },
      }),
      p('You recognise the loop from the last lesson: predict, measure, correct. In PyTorch you write it yourself, and that makes it easy to follow and to change.', 'تعرف هذه الحلقة من الدرس السابق: توقّع ثم قِس ثم صحّح. في PyTorch تكتبها بنفسك، وهذا يجعل تتبعها وتعديلها سهلًا.'),

      h('TensorFlow', 'TensorFlow', 'optional'),
      py(`
import tensorflow as tf

x = tf.constant([[1.0], [2.0], [3.0], [4.0]])
y = tf.constant([[3.0], [5.0], [7.0], [9.0]])

model = tf.keras.Sequential([
    tf.keras.Input(shape=(1,)),
    tf.keras.layers.Dense(1),
])
model.compile(
    optimizer=tf.keras.optimizers.SGD(learning_rate=0.05),
    loss="mse",
)
model.fit(x, y, epochs=1000, verbose=0)

print(model.predict(tf.constant([[10.0]]), verbose=0))
`, undefined, {
        norun: ['The Python on this page has no TensorFlow. Try the program on Google Colab or on your own computer.', 'لا تتوفر TensorFlow في بايثون هذه الصفحة. جرّب البرنامج على Google Colab أو على حاسوبك.'],
        notes: {
          6: ['The layers, one below the other. Keras is the part of TensorFlow meant for people.', 'الطبقات واحدة تحت الأخرى. وKeras هي الجزء المخصص للبشر في TensorFlow.'],
          10: ['Choose the method of correction and the measure of error.', 'اختر طريقة التصحيح ومقياس الخطأ.'],
          14: ['The whole training loop is inside `fit`, as in scikit-learn.', 'حلقة التدريب كلها داخل `fit` كما في scikit-learn.'],
        },
      }),
      table(
        [['', ''], 'PyTorch', 'TensorFlow'],
        [['Comes from', 'المصدر'], ['Meta; today under the Linux Foundation', 'Meta، وهي اليوم تحت مؤسسة لينكس'], ['Google', 'Google']],
        [['Training loop', 'حلقة التدريب'], ['usually written by yourself', 'تكتبها بنفسك عادة'], ['usually `fit` from Keras', '`fit` من Keras عادة']],
        [['Often chosen for', 'تُختار غالبًا لأجل'], ['research, trying out new ideas', 'الأبحاث وتجربة الأفكار الجديدة'], ['existing systems, small devices', 'الأنظمة القائمة والأجهزة الصغيرة']],
        [['Install', 'التثبيت'], 'pip install torch', 'pip install tensorflow'],
      ),
      p('Both can do almost everything the other can. If you do not have to fit into an existing project, pick one and stay with it for a while. The ideas carry over.', 'تستطيع كل منهما تقريبًا كل ما تستطيعه الأخرى. إذا لم تكن مضطرًا إلى التوافق مع مشروع قائم فاختر واحدة وابقَ معها فترة، فالأفكار تنتقل بينهما.'),
      reveal(['`pip` finds no matching version. Why?', 'لا يجد `pip` نسخة مناسبة. لماذا؟'], ['Large libraries need some time after each new Python release until they support it. Look on the library’s website which Python versions are supported, and create a virtual environment with one of them.', 'تحتاج المكتبات الكبيرة إلى بعض الوقت بعد كل إصدار جديد من بايثون حتى تدعمه. انظر في موقع المكتبة إلى نسخ بايثون المدعومة وأنشئ بيئة افتراضية بإحداها.']),
      ex(order(
        ['What happens in one training step?', 'ماذا يحدث في خطوة تدريب واحدة؟'],
        [
          ['The network makes a prediction', 'تتوقع الشبكة جوابًا'],
          ['The error is measured', 'يُقاس الخطأ'],
          ['For each weight, the direction that reduces the error is worked out', 'يُحسب لكل وزن الاتجاه الذي يقلل الخطأ'],
          ['All weights are moved a small step', 'تُحرَّك كل الأوزان خطوة صغيرة'],
        ],
        ['Without a prediction there is no error, and without an error there is no direction. In PyTorch these are the calls `model(x)`, `loss_fn(…)`, `loss.backward()` and `optimizer.step()`.', 'من دون توقع لا يوجد خطأ، ومن دون خطأ لا يوجد اتجاه. وهذه في PyTorch هي الاستدعاءات `model(x)` و`loss_fn(…)` و`loss.backward()` و`optimizer.step()`.'],
      )),
      adv('For most products nobody trains a network from scratch. People take a finished model and adapt it, or ask one over the internet through an [[api|API]].', 'في معظم المنتجات لا يدرّب أحد شبكة من الصفر، بل يأخذ الناس نموذجًا جاهزًا ويكيّفونه، أو يسألون نموذجًا عبر الإنترنت من خلال [[api|API]].'),
    ],
    check: [
      mcq(['What does a neural network actually store after training?', 'ماذا تخزّن الشبكة العصبية فعلًا بعد التدريب؟'], [
        yes(['Numbers: the weights', 'أعدادًا: الأوزان'], ['The knowledge lies in these numbers, spread over the whole network.', 'المعرفة في هذه الأعداد موزعة على الشبكة كلها.']),
        no(['A copy of all training pictures', 'نسخة من كل صور التدريب'], ['The pictures themselves are not stored. (Large models can nevertheless reproduce parts of what they saw.)', 'لا تُخزَّن الصور نفسها. (ومع ذلك قد تعيد النماذج الكبيرة إنتاج أجزاء مما رأته.)']),
        no(['A list of rules in words', 'قائمة قواعد بالكلمات'], ['That is exactly why it is difficult to explain its decisions.', 'ولهذا بالذات يصعب شرح قراراتها.']),
      ]),
      mcq(['What does `loss.backward()` do in PyTorch?', 'ماذا تفعل `loss.backward()` في PyTorch؟'], [
        no(['Undoes the last step', 'تتراجع عن الخطوة الأخيرة'], ['The name refers to the direction of the calculation, from the error back through the layers.', 'يشير الاسم إلى اتجاه الحساب: من الخطأ رجوعًا عبر الطبقات.']),
        yes(['Works out how each weight influences the error', 'تحسب كيف يؤثر كل وزن في الخطأ'], ['`optimizer.step()` then uses this to move the weights.', 'ثم تستخدم `optimizer.step()` ذلك لتحريك الأوزان.']),
        no(['Plays the training data backwards', 'تعيد بيانات التدريب بالعكس'], ['The data stays as it is.', 'تبقى البيانات كما هي.']),
      ]),
    ],
    src: ['l-torch', 'l-tf'],
  },
} satisfies LessonFile;
