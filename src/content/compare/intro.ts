/** The first comparison. Separate from the others because the home page shows it too. */
import type { Task } from './types.ts';

export const INTRO: Task = {
  id: 'hello',
  group: 'basics',
  title: ['A name and an age', 'اسم وعمر'],
  java: `public class Main {
    public static void main(String[] args) {
        String name = "Taha";
        int age = 20;

        System.out.println("Name: " + name);
        System.out.println("Age: " + age);
    }
}`,
  python: `name = "Taha"
age = 20

print("Name:", name)
print("Age:", age)`,
  out: `Name: Taha
Age: 20`,
  pairs: [
    { j: [1, 2, 8, 9], p: [], t: ['Java code lives inside a class, and the program starts at `main`. Python has nothing here: it simply begins at the first line of the file.', 'تعيش شيفرة جافا داخل صنف، ويبدأ البرنامج من `main`. لا مقابل لذلك في بايثون، فهي تبدأ ببساطة من أول سطر في الملف.'] },
    { j: [3], p: [1], t: ['Both store the text `Taha` under the name `name`. Java also writes the type, `String`, and ends the line with `;`.', 'كلتاهما تحفظ النص `Taha` تحت الاسم `name`. تكتب جافا النوع أيضًا `String` وتنهي السطر بـ `;`.'] },
    { j: [4], p: [2], t: ['`int` promises that `age` will always hold a whole number, and the compiler enforces it. Python works out that `20` is a whole number while the program runs.', '‏`int` تعهّد بأن `age` سيحمل دائمًا عددًا صحيحًا، والمترجم يفرض ذلك. أما بايثون فتعرف أن `20` عدد صحيح أثناء تشغيل البرنامج.'] },
    { j: [6], p: [4], t: ['Both print a line. In Java, `+` glues the text and the name together. In Python, `print` takes two values and puts a space between them.', 'كلتاهما تطبع سطرًا. في جافا تلصق `+` النص والاسم معًا، وفي بايثون تستقبل `print` قيمتين وتضع بينهما مسافة.'] },
    { j: [7], p: [5], t: ['The same with the number. Java turns `20` into text because it is being added to text; `print` turns every value into text by itself.', 'الأمر نفسه مع العدد. تحوّل جافا `20` إلى نص لأنه يُجمع مع نص، أما `print` فتحوّل كل قيمة إلى نص بنفسها.'] },
  ],
  whyJava: ['Java is checked as a whole before it runs. The types, the class and `main` are the information that check needs. The price is more text; what you get for it is that `age = "twenty"` is refused before the program ever starts.', 'تُفحص شيفرة جافا كاملة قبل تشغيلها، والأنواع والصنف و`main` هي المعلومات التي يحتاجها هذا الفحص. الثمن نص أطول، والمقابل أن `age = "twenty"` يُرفض قبل أن يبدأ البرنامج أصلًا.'],
  whyPython: ['Python runs a file from top to bottom, so it needs no frame around the code. A name can refer to any kind of value, so there is no type to write. You can still add one as a hint, `age: int = 20`, and separate tools will check it.', 'تنفّذ بايثون الملف من أعلى إلى أسفل فلا تحتاج إلى إطار حول الشيفرة. ويمكن للاسم أن يشير إلى أي نوع من القيم فلا نوع يُكتب. يمكنك مع ذلك إضافته كتلميح `age: int = 20`، وتفحصه أدوات منفصلة.'],
  run: ['Java: `javac` checks the file and writes bytecode, then the JVM starts `main`. Python: the interpreter reads the file, turns it into its own bytecode in memory, and starts at line 1. Both print the same two lines.', 'جافا: يفحص `javac` الملف ويكتب بايت كود، ثم تبدأ JVM الدالة `main`. بايثون: يقرأ المفسّر الملف ويحوّله إلى بايت كود خاص به في الذاكرة ثم يبدأ من السطر 1. كلتاهما تطبع السطرين نفسيهما.'],
};
