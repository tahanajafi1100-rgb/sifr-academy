import { adv, like, p, py, ul, warn } from '../dsl.ts';
import type { ProjectBody } from './index.ts';
import { step, whole } from './kit.ts';

// Petal length and width in cm of the 150 flowers, read out of scikit-learn's load_iris().
const RAW: [species: string, petals: string][] = [
  ['setosa', '1.4 0.2;1.4 0.2;1.3 0.2;1.5 0.2;1.4 0.2;1.7 0.4;1.4 0.3;1.5 0.2;1.4 0.2;1.5 0.1;1.5 0.2;1.6 0.2;1.4 0.1;1.1 0.1;1.2 0.2;1.5 0.4;1.3 0.4;1.4 0.3;1.7 0.3;1.5 0.3;1.7 0.2;1.5 0.4;1 0.2;1.7 0.5;1.9 0.2;1.6 0.2;1.6 0.4;1.5 0.2;1.4 0.2;1.6 0.2;1.6 0.2;1.5 0.4;1.5 0.1;1.4 0.2;1.5 0.2;1.2 0.2;1.3 0.2;1.4 0.1;1.3 0.2;1.5 0.2;1.3 0.3;1.3 0.3;1.3 0.2;1.6 0.6;1.9 0.4;1.4 0.3;1.6 0.2;1.4 0.2;1.5 0.2;1.4 0.2'],
  ['versicolor', '4.7 1.4;4.5 1.5;4.9 1.5;4 1.3;4.6 1.5;4.5 1.3;4.7 1.6;3.3 1;4.6 1.3;3.9 1.4;3.5 1;4.2 1.5;4 1;4.7 1.4;3.6 1.3;4.4 1.4;4.5 1.5;4.1 1;4.5 1.5;3.9 1.1;4.8 1.8;4 1.3;4.9 1.5;4.7 1.2;4.3 1.3;4.4 1.4;4.8 1.4;5 1.7;4.5 1.5;3.5 1;3.8 1.1;3.7 1;3.9 1.2;5.1 1.6;4.5 1.5;4.5 1.6;4.7 1.5;4.4 1.3;4.1 1.3;4 1.3;4.4 1.2;4.6 1.4;4 1.2;3.3 1;4.2 1.3;4.2 1.2;4.2 1.3;4.3 1.3;3 1.1;4.1 1.3'],
  ['virginica', '6 2.5;5.1 1.9;5.9 2.1;5.6 1.8;5.8 2.2;6.6 2.1;4.5 1.7;6.3 1.8;5.8 1.8;6.1 2.5;5.1 2;5.3 1.9;5.5 2.1;5 2;5.1 2.4;5.3 2.3;5.5 1.8;6.7 2.2;6.9 2.3;5 1.5;5.7 2.3;4.9 2;6.7 2;4.9 1.8;5.7 2.1;6 1.8;4.8 1.8;4.9 1.8;5.6 2.1;5.8 1.6;6.1 1.9;6.4 2;5.6 2.2;5.1 1.5;5.6 1.4;6.1 2.3;5.6 2.4;5.5 1.8;4.8 1.8;5.4 2.1;5.6 2.4;5.1 2.3;5.1 1.9;5.9 2.3;5.7 2.5;5.2 2.3;5 1.9;5.2 2;5.4 2.3;5.1 1.8'],
];
const files = { 'flowers.csv': 'length,width,species\n' + RAW.flatMap(([species, petals]) => petals.split(';').map((x) => `${x.replace(' ', ',')},${species}\n`)).join('') };

const body: ProjectBody = {
  what: ['Three species of iris look much alike. Your program will learn to tell them apart from two measurements of the petals, and it does so with **real data**: 150 flowers that became famous through a paper by the statistician R. A. Fisher in 1936. First you write the learning method yourself, in a few lines. Then you use scikit-learn and recognise everything again.', 'ثلاثة أنواع من السوسن تتشابه كثيرًا. سيتعلم برنامجك التمييز بينها من قياسين للبتلات، وبـ**بيانات حقيقية**: 150 زهرة اشتهرت عبر ورقة علمية للإحصائي R. A. Fisher عام 1936. تكتب أولًا طريقة التعلم بنفسك في بضعة أسطر، ثم تستخدم scikit-learn وتتعرف على كل شيء من جديد.'],
  needs: [
    ['The program reads the measured flowers from a file.', 'يقرأ البرنامج الزهور المقيسة من ملف.'],
    ['It answers for a new flower which species it probably is.', 'يجيب عن زهرة جديدة: من أي نوع هي على الأرجح.'],
    ['It is tested only with flowers it has not learned from.', 'لا يُختبر إلا بزهور لم يتعلم منها.'],
    ['Its result is compared with the simplest possible answer.', 'تُقارن نتيجته بأبسط جواب ممكن.'],
    ['The mistakes are looked at one by one.', 'تُفحص الأخطاء واحدًا واحدًا.'],
  ],
  before: { python: ['py-files', 'py-functions', 'py-data', 'py-ml'] },
  steps: [
    step(['Look at the flowers', 'انظر إلى الزهور'],
      p('Every flower has a petal length, a petal width and the right answer, its species. In the language of machine learning: two **features** and a **label**. With two features you can draw each flower as a point. Press Run. (The first time, Matplotlib has to be downloaded.)', 'لكل زهرة طول بتلة وعرض بتلة والجواب الصحيح وهو نوعها. وبلغة تعلم الآلة: **سمتان (features)** و**عنوان (label)**. ومع سمتين يمكنك رسم كل زهرة كنقطة. اضغط «شغّل». (يجب تنزيل Matplotlib في المرة الأولى.)'),
      py(`
import csv
import matplotlib.pyplot as plt

petals = {}
with open("flowers.csv", encoding="utf-8", newline="") as file:
    for row in csv.DictReader(file):
        petals.setdefault(row["species"], []).append((float(row["length"]), float(row["width"])))

plt.figure(figsize=(6.5, 4))
for species, points in petals.items():
    lengths, widths = zip(*points)
    plt.scatter(lengths, widths, alpha=0.6, label=species)
    print(species, len(points))
plt.xlabel("Petal length in cm")
plt.ylabel("Petal width in cm")
plt.legend()
plt.show()
`, 'setosa 50\nversicolor 50\nvirginica 50', { files, notes: { 7: ['`setdefault` creates an empty list for a new species and returns the existing one otherwise.', 'تنشئ `setdefault` قائمة فارغة للنوع الجديد وتعيد القائمة الموجودة في غير ذلك.'], 11: ['Turns a list of pairs into two lists: all lengths, all widths.', 'تحوّل قائمة أزواج إلى قائمتين: كل الأطوال وكل العروض.'] } }),
      p('One group stands far away, the other two touch. So you already know, before the first line of the model: setosa will be easy, and the border between the other two will be difficult.', 'تقف مجموعة بعيدًا وتتلامس الأخريان. فأنت تعرف قبل أول سطر من النموذج أن setosa ستكون سهلة وأن الحد بين النوعين الآخرين سيكون صعبًا.'),
    ),
    step(['Measure how similar two flowers are', 'قِس مدى تشابه زهرتين'],
      p('Similar flowers lie close together in the picture. So “similar” can be calculated: as the distance between two points. `math.dist` does it, for two measurements just as for twenty.', 'الزهور المتشابهة متقاربة في الصورة. فيمكن حساب «التشابه» كمسافة بين نقطتين. وتنجز `math.dist` ذلك لقياسين كما لعشرين.'),
      py(`
from math import dist

new = (1.5, 0.2)
print(round(dist(new, (1.4, 0.2)), 2), "to a setosa")
print(round(dist(new, (4.7, 1.4)), 2), "to a versicolor")
`, '0.1 to a setosa\n3.42 to a versicolor'),
    ),
    step(['Let the neighbours vote', 'دع الجيران يصوّتون'],
      p('That is the whole method: find the `k` known flowers that are nearest, and take the species that occurs most often among them. It is called **k-nearest neighbours**. “Learning” here means nothing more than remembering the examples.', 'هذه هي الطريقة كلها: ابحث عن أقرب `k` زهور معروفة وخذ النوع الأكثر تكرارًا بينها. تسمى **الجيران الأقرب (k-nearest neighbours)**. و«التعلم» هنا لا يعني أكثر من تذكر الأمثلة.'),
      like('You move to a town you do not know and want to guess what language is spoken at the neighbour’s table. You listen at the five nearest doors.', 'تنتقل إلى مدينة لا تعرفها وتريد أن تخمن اللغة التي يتحدث بها جارك، فتستمع عند أقرب خمسة أبواب.'),
      py(`
from collections import Counter
from math import dist

KNOWN = [
    ((1.4, 0.2), "setosa"), ((1.3, 0.3), "setosa"),
    ((4.7, 1.4), "versicolor"), ((4.5, 1.5), "versicolor"),
    ((6.0, 2.5), "virginica"),
]

def predict(flower, k=3):
    nearest = sorted(KNOWN, key=lambda example: dist(example[0], flower))[:k]
    votes = Counter(species for _, species in nearest)
    return votes.most_common(1)[0][0]

print(predict((1.5, 0.2)))
print(predict((4.8, 1.6)))
`, 'setosa\nversicolor', { notes: { 11: ['Sort all known flowers by their distance from the new one and keep the first k.', 'رتّب كل الزهور المعروفة حسب بعدها عن الجديدة واحتفظ بأول k منها.'], 12: ['`Counter` counts how often each species occurs.', 'تعدّ `Counter` كم مرة يظهر كل نوع.'], 13: ['A list with one pair, for example `[("setosa", 2)]`. The first `[0]` takes the pair, the second one the name.', 'قائمة فيها زوج واحد مثل `[("setosa", 2)]`. يأخذ `[0]` الأول الزوج، ويأخذ الثاني الاسم.'] } }),
    ),
    step(['Set flowers aside for the test', 'ضع زهورًا جانبًا للاختبار'],
      p('Whoever learns the exam questions by heart gets full marks and still knows nothing. That is why a third of the flowers is put away **before** learning. The model gets to see them only in the test.', 'من يحفظ أسئلة الامتحان ينال العلامة الكاملة دون أن يعرف شيئًا. لذلك يوضع ثلث الزهور جانبًا **قبل** التعلم، ولا يراه النموذج إلا في الاختبار.'),
      p('The mixing beforehand is not decoration. The file is sorted by species. Without mixing, the last third would consist only of virginica, and the model would never have seen a single one.', 'والخلط قبل ذلك ليس زينة. فالملف مرتب حسب النوع، ومن دون الخلط يكون الثلث الأخير كله virginica ولا يكون النموذج قد رأى أيًا منها.'),
      py(`
import random

flowers = ["s1", "s2", "s3", "e1", "e2", "e3", "g1", "g2", "g3"]
random.seed(1)
random.shuffle(flowers)

training, test = flowers[:6], flowers[6:]
print("to learn from:", training)
print("for the test: ", test)
print("in both:", set(training) & set(test))
`, "to learn from: ['e3', 'g1', 'g2', 'e2', 'e1', 's1']\nfor the test:  ['g3', 's2', 's3']\nin both: set()", { notes: { 4: ['A fixed starting point for chance: everybody gets the same mixture, so that results can be compared.', 'نقطة بداية ثابتة للعشوائية: يحصل الجميع على الخلط نفسه فيمكن مقارنة النتائج.'], 10: ['`&` gives what occurs in both sets. It has to be empty.', 'تعطي `&` ما يوجد في المجموعتين معًا، ويجب أن يكون فارغًا.'] } }),
    ),
    step(['Find a yardstick', 'ابحث عن مقياس'],
      p('Is 90% right a good result? That depends. If 90 of 100 e-mails are harmless, a “filter” that always says “harmless” is right 90% of the time and useless. So first calculate how good the simplest answer is: always the most frequent species. Only what is clearly better has learned something.', 'هل 90% صحيح نتيجة جيدة؟ يعتمد ذلك. إذا كانت 90 من كل 100 رسالة سليمة فإن «مرشحًا» يقول دائمًا «سليمة» يصيب في 90% من الحالات وهو بلا فائدة. لذلك احسب أولًا جودة أبسط جواب: النوع الأكثر تكرارًا دائمًا. وما هو أفضل منه بوضوح هو وحده الذي تعلم شيئًا.'),
      p('Now read the complete program below and its output. Three results are worth a closer look:', 'اقرأ الآن البرنامج الكامل في الأسفل وناتجه. ثلاث نتائج تستحق نظرة أدق:'),
      ul(
        ['**With k = 1 all known flowers are right: 100%.** This means nothing. Each one finds itself as its nearest neighbour.', '**مع k = 1 كل الزهور المعروفة صحيحة: 100%.** ولا يعني ذلك شيئًا، فكل زهرة تجد نفسها أقرب جار لها.'],
        ['**With k = 100 the model is as bad as the yardstick.** If everybody votes, the largest group always wins.', '**مع k = 100 يكون النموذج بسوء المقياس نفسه.** فإذا صوّت الجميع فازت أكبر مجموعة دائمًا.'],
        ['**One of the mistakes cannot be avoided.** There is a versicolor and a virginica with exactly the same petals, 4.8 by 1.8 cm. With these two measurements, no program can tell them apart. Only another measurement would help.', '**أحد الأخطاء لا يمكن تجنبه.** توجد زهرة versicolor وأخرى virginica ببتلات متطابقة تمامًا، 4.8 في 1.8 سم. ولا يستطيع أي برنامج التمييز بينهما بهذين القياسين. وحده قياس آخر يساعد.'],
      ),
    ),
    step(['The same with scikit-learn', 'الأمر نفسه مع scikit-learn'],
      p('The library knows the method and the flowers, this time with four measurements each. You will recognise every step. New is the **confusion matrix**: each row is a real species, each column an answer. What stands on the diagonal is right. (The first run downloads scikit-learn.)', 'تعرف المكتبة الطريقة والزهور، وهذه المرة بأربعة قياسات لكل زهرة. ستتعرف على كل خطوة. والجديد هو **مصفوفة الالتباس (confusion matrix)**: كل صف نوع حقيقي وكل عمود جواب، وما يقع على القطر صحيح. (ينزّل أول تشغيل scikit-learn.)'),
      py(`
from sklearn.datasets import load_iris
from sklearn.metrics import confusion_matrix
from sklearn.model_selection import train_test_split
from sklearn.neighbors import KNeighborsClassifier

iris = load_iris()
X_train, X_test, y_train, y_test = train_test_split(
    iris.data, iris.target, test_size=50, random_state=1)

model = KNeighborsClassifier(n_neighbors=5)
model.fit(X_train, y_train)

print(f"{model.score(X_test, y_test):.0%} right")
print(iris.target_names)
print(confusion_matrix(y_test, model.predict(X_test)))
`, `
98% right
['setosa' 'versicolor' 'virginica']
[[17  0  0]
 [ 0 19  0]
 [ 0  1 13]]`, { notes: { 7: ['Mixing and dividing in one step. `random_state` corresponds to our `random.seed`.', 'خلط وتقسيم في خطوة واحدة. و`random_state` تقابل `random.seed` عندنا.'], 11: ['Remembers the examples, as our list did.', 'يتذكر الأمثلة كما فعلت قائمتنا.'], 13: ['`score` is our function `accuracy`.', '‏`score` هي دالتنا `accuracy`.'] } }),
      p('49 of 50 flowers stand on the diagonal. The 1 in the last row is a virginica that was taken for a versicolor. Setosa is never confused with anything, just as the picture promised.', '49 زهرة من 50 تقع على القطر. والعدد 1 في الصف الأخير زهرة virginica حُسبت versicolor. أما setosa فلا تلتبس بشيء أبدًا كما وعدت الصورة.'),
    ),
    step(['Know the limits', 'اعرف الحدود'],
      p('The last line of the complete program asks about a petal that is 50 cm long. There is no such iris. Still the answer comes without hesitation. The model can only choose among the three names it has learned. “I do not know” is not among them.', 'يسأل آخر سطر في البرنامج الكامل عن بتلة طولها 50 سم، ولا يوجد سوسن كهذا. ومع ذلك يأتي الجواب دون تردد. لا يستطيع النموذج إلا الاختيار بين الأسماء الثلاثة التي تعلمها، وليس بينها «لا أعرف».'),
      warn('This is true of large models as well: the certainty of an answer says little about whether the question was suitable. Before you rely on a model, ask with which examples it was tested.', 'وينطبق ذلك على النماذج الكبيرة أيضًا: ثقة الجواب لا تقول الكثير عن مدى ملاءمة السؤال. وقبل أن تعتمد على نموذج اسأل بأي أمثلة اختُبر.'),
      adv('If you try many values for `k` and take the one with the best test result, you have used the test for learning, and the result is too optimistic. Professionals divide into **three** parts: one to learn from, one to choose settings with, and one that is only used once at the very end.', 'إذا جربت قيمًا كثيرة لـ `k` واخترت التي أعطت أفضل نتيجة في الاختبار فقد استخدمت الاختبار للتعلم، والنتيجة متفائلة أكثر من الواقع. يقسم المحترفون البيانات إلى **ثلاثة** أجزاء: جزء للتعلم، وجزء لاختيار الإعدادات، وجزء يُستخدم مرة واحدة فقط في النهاية.'),
    ),
  ],
  code: {
    python: whole(`
import csv
import random
from collections import Counter
from math import dist


def read_flowers(name):
    with open(name, encoding="utf-8", newline="") as file:
        return [((float(row["length"]), float(row["width"])), row["species"])
                for row in csv.DictReader(file)]


def predict(known, flower, k):
    nearest = sorted(known, key=lambda example: dist(example[0], flower))[:k]
    votes = Counter(species for _, species in nearest)
    return votes.most_common(1)[0][0]


def accuracy(known, examples, k):
    right = sum(predict(known, flower, k) == species for flower, species in examples)
    return right / len(examples)


flowers = read_flowers("flowers.csv")
random.seed(1)
random.shuffle(flowers)
training, test = flowers[:100], flowers[100:]
print(len(training), "flowers to learn from,", len(test), "for the test")

favourite = Counter(species for _, species in training).most_common(1)[0][0]
share = sum(species == favourite for _, species in test) / len(test)
print(f"Yardstick, always {favourite}: {share:.0%} right")

print("\\n  k  new flowers  known flowers")
for k in [1, 5, 100]:
    print(f"{k:>3}{accuracy(training, test, k):>13.0%}{accuracy(training, training, k):>15.0%}")

print("\\nMistakes with k = 5:")
for flower, species in test:
    answer = predict(training, flower, 5)
    if answer != species:
        print(f"  {flower} is {species}, the answer was {answer}")

print("\\nA petal 50 cm long:", predict(training, (50, 30), 5))
`, `
100 flowers to learn from, 50 for the test
Yardstick, always virginica: 32% right

  k  new flowers  known flowers
  1          96%           100%
  5          96%            96%
100          32%            34%

Mistakes with k = 5:
  (4.8, 1.8) is versicolor, the answer was virginica
  (5.1, 1.6) is versicolor, the answer was virginica

A petal 50 cm long: virginica`, {
      9: ['Every flower becomes a pair: its measurements, and the right answer.', 'تصبح كل زهرة زوجًا: قياساتها والجواب الصحيح.'],
      14: ['The k most similar known flowers.', 'أكثر k زهور معروفة تشابهًا.'],
      16: ['The species with the most votes.', 'النوع الذي نال أكثر الأصوات.'],
      20: ['A comparison gives `True` or `False`, and `sum` counts `True` as 1. So this counts the right answers.', 'تعطي المقارنة `True` أو `False`، وتعدّ `sum` كل `True` بواحد. فيُعد هذا الأجوبة الصحيحة.'],
      25: ['The same mixture at every start. Try other numbers: the results change a little, and this fluctuation is part of the truth.', 'الخلط نفسه عند كل تشغيل. جرّب أعدادًا أخرى: تتغير النتائج قليلًا، وهذا التذبذب جزء من الحقيقة.'],
      27: ['From here on, the two parts are kept strictly apart.', 'من هنا يبقى الجزآن منفصلين تمامًا.'],
      31: ['The yardstick is measured on the test flowers, exactly like the model.', 'يُقاس المقياس على زهور الاختبار تمامًا كالنموذج.'],
      35: ['A very small and a very large k on purpose, to see both extremes.', 'قيمة صغيرة جدًا وأخرى كبيرة جدًا لـ k عمدًا لرؤية الطرفين.'],
      39: ['Looking at single mistakes teaches you more than any percentage.', 'النظر إلى الأخطاء المفردة يعلمك أكثر من أي نسبة.'],
    }, { files }),
  },
  mistakes: [
    [['Testing with the flowers that were used for learning. The result looks brilliant and says nothing.', 'الاختبار بالزهور التي استُخدمت للتعلم. فتبدو النتيجة رائعة ولا تقول شيئًا.'], ['Set the test part aside before you do anything else.', 'ضع جزء الاختبار جانبًا قبل أي شيء آخر.']],
    [['Dividing without mixing. Here the model would never see a virginica and would get 0% right in the test.', 'التقسيم دون خلط. هنا لن يرى النموذج أي virginica وسيصيب 0% في الاختبار.'], ['Mix first, then divide.', 'اخلط أولًا ثم قسّم.']],
    [['Measurements in different units, for example the length in millimetres and the width in centimetres. The larger numbers then decide almost alone.', 'قياسات بوحدات مختلفة، مثل الطول بالمليمتر والعرض بالسنتيمتر. فتحسم الأعداد الأكبر وحدها تقريبًا.'], ['Bring all features to a similar scale, for example with `StandardScaler` from scikit-learn.', 'اجعل كل السمات بمقياس متقارب، مثلًا بـ `StandardScaler` من scikit-learn.']],
  ],
  more: [
    ['Run the program with ten different seeds and calculate the average result.', 'شغّل البرنامج بعشر بذور عشوائية مختلفة واحسب متوسط النتيجة.'],
    ['Let the model say “I do not know” if the nearest neighbour is more than 1 cm away.', 'دع النموذج يقول «لا أعرف» إذا كان أقرب جار أبعد من 1 سم.'],
    ['Replace `KNeighborsClassifier` with `DecisionTreeClassifier` from `sklearn.tree`. Nothing else has to change.', 'استبدل `KNeighborsClassifier` بـ `DecisionTreeClassifier` من `sklearn.tree`. ولا يلزم تغيير أي شيء آخر.'],
    ['Collect your own data: measure twenty leaves of two kinds of trees, and let the program guess.', 'اجمع بياناتك الخاصة: قِس عشرين ورقة من نوعين من الأشجار ودع البرنامج يخمّن.'],
  ],
  src: ['l-iris', 'l-sk', 'py-csv', 'py-random'],
};
export default body;
