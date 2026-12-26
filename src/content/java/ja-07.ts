import { type LessonFile, adv, bug, ex, fill, h, java, like, mcq, no, p, predict, table, tip, trace, write, yes } from '../dsl.ts';

export default {
  'ja-arrays': {
    goal: ['You will keep many values of one kind under a single name, reach each one by its number, and build tables from rows and columns.', 'ستحفظ قيمًا كثيرة من نوع واحد تحت اسم واحد، وتصل إلى كل منها برقمها، وتبني جداول من صفوف وأعمدة.'],
    blocks: [
      h('Arrays', 'المصفوفات'),
      p('An [[array|array]] is a row of boxes with a **fixed length**, all for the **same type**. The square brackets after the type say: not one `int`, but a whole row.', '[[array|المصفوفة]] صف من الصناديق **طوله ثابت** وكلها من **النوع نفسه**. والقوسان المربعان بعد النوع يقولان: ليس `int` واحدًا بل صفًا كاملًا.'),
      java(`
import java.util.Arrays;

public class Main {
    public static void main(String[] args) {
        int[] temperatures = {21, 24, 19};
        double[] prices = new double[3];
        prices[0] = 2.5;

        System.out.println(temperatures.length);
        System.out.println(Arrays.toString(temperatures));
        System.out.println(Arrays.toString(prices));
    }
}
`, '3\n[21, 24, 19]\n[2.5, 0.0, 0.0]', {
        notes: {
          5: ['If you know the values already: curly brackets.', 'إذا كنت تعرف القيم مسبقًا: أقواس معقوفة.'],
          6: ['If you only know how many: `new` and the length. Every box starts with 0.0.', 'إذا كنت تعرف العدد فقط: `new` والطول، ويبدأ كل صندوق بـ 0.0.'],
          9: ['`length` without round brackets. It is a property, not a method.', '`length` دون قوسين دائريين، فهي خاصية وليست دالة.'],
          10: ['`Arrays.toString` makes readable text. Printing the array directly gives something like `[I@1b6d3586`: its type and a number.', '`Arrays.toString` تصنع نصًا مقروءًا. أما طباعة المصفوفة مباشرة فتعطي شيئًا مثل `[I@1b6d3586`: نوعها ورقم.'],
        },
      }),
      table(
        [['Type of the array', 'نوع المصفوفة'], ['Start value after `new`', 'القيمة الابتدائية بعد `new`']],
        ['int[]', '0'],
        ['double[]', '0.0'],
        ['boolean[]', 'false'],
        ['String[]', 'null'],
      ),
      p('An array cannot grow. If you do not know how many elements there will be, use an `ArrayList`, which you will meet in module 11. It corresponds to the Python list.', 'لا يمكن للمصفوفة أن تكبر. إذا كنت لا تعرف عدد العناصر فاستخدم `ArrayList` الذي ستقابله في الوحدة 11، وهو يقابل القائمة في بايثون.'),

      h('Array indexing', 'فهرسة المصفوفات'),
      p('Each box has a number, the [[index|index]]. It starts at **0**. So the last box has the number `length - 1`.', 'لكل صندوق رقم هو [[index|الفهرس]] ويبدأ من **0**. لذلك رقم الصندوق الأخير هو `length - 1`.'),
      java(`
public class Main {
    public static void main(String[] args) {
        String[] team = {"Ali", "Mona", "Zoe"};
        System.out.println(team[0]);
        System.out.println(team[team.length - 1]);
        team[1] = "Nour";
        System.out.println(team[1]);
        System.out.println(team[3]);
    }
}
`, 'Ali\nZoe\nNour', {
        err: 'java.lang.ArrayIndexOutOfBoundsException: Index 3 out of bounds for length 3',
        notes: {
          5: ['There is no `team[-1]` as in Python.', 'لا يوجد `team[-1]` كما في بايثون.'],
          8: ['The boxes are called 0, 1 and 2. The compiler does not notice this; the program stops while running.', 'أرقام الصناديق 0 و1 و2. لا ينتبه المترجم لذلك بل يتوقف البرنامج أثناء التشغيل.'],
        },
      }),
      p('Arrays and loops belong together. Here a program looks for the largest value. Watch how `max` changes only when something better comes along:', 'المصفوفات والحلقات متلازمتان. هنا يبحث برنامج عن أكبر قيمة. راقب كيف تتغير `max` فقط عندما تأتي قيمة أفضل:'),
      trace('ja-array-max', 'java', `
public class Main {
    public static void main(String[] args) {
        int[] scores = {12, 30, 7, 41};
        int max = scores[0];
        for (int i = 1; i < scores.length; i++) {
            if (scores[i] > max) {
                max = scores[i];
            }
        }
        System.out.println("Best: " + max);
    }
}
`, {
        notes: {
          4: ['The first value is the best so far. (Starting with 0 would go wrong if all values were negative.)', 'القيمة الأولى هي الأفضل حتى الآن. (البدء بـ 0 خطأ إذا كانت كل القيم سالبة.)'],
          5: ['`<`, not `<=`: the last index is `length - 1`.', '`<` وليس `<=`: آخر فهرس هو `length - 1`.'],
        },
      }),
      ex(write('java', ['Calculate the average of the array and print it. Expected: `20.0`.', 'احسب متوسط المصفوفة واطبعه. المتوقع: `20.0`.'], `
public class Main {
    public static void main(String[] args) {
        int[] values = {10, 20, 30};
        int sum = 0;

        System.out.println(sum);
    }
}
`, `
public class Main {
    public static void main(String[] args) {
        int[] values = {10, 20, 30};
        int sum = 0;
        for (int v : values) {
            sum += v;
        }
        System.out.println((double) sum / values.length);
    }
}
`, '20.0', ['First add all values up in a loop, then divide by `values.length`. Think of the cast.', 'اجمع أولًا كل القيم في حلقة ثم اقسم على `values.length`. وتذكّر cast.'], ['Without `(double)` you would get the whole number 20. With other values the decimals would even be lost.', 'من دون `(double)` ستحصل على العدد الصحيح 20، ومع قيم أخرى ستضيع الكسور.'])),
      tip('`Arrays.sort(values)` sorts an array in ascending order, directly in place.', '`Arrays.sort(values)` ترتب المصفوفة تصاعديًا في مكانها مباشرة.'),

      h('Multidimensional arrays', 'المصفوفات متعددة الأبعاد'),
      p('A table is an array whose elements are arrays themselves: `int[][]`. The first number chooses the row, the second the column.', 'الجدول مصفوفة عناصرها مصفوفات أيضًا: `int[][]`. الرقم الأول يختار الصف والثاني العمود.'),
      java(`
public class Main {
    public static void main(String[] args) {
        int[][] seats = {
            {1, 1, 0},
            {0, 1, 0},
        };
        System.out.println(seats[1][2]);

        int free = 0;
        for (int[] row : seats) {
            for (int seat : row) {
                if (seat == 0) {
                    free++;
                }
            }
        }
        System.out.println(free + " free seats");
    }
}
`, '0\n3 free seats', {
        notes: {
          7: ['Second row, third seat.', 'الصف الثاني، المقعد الثالث.'],
          10: ['Each element of the table is a row, so an `int[]`.', 'كل عنصر في الجدول صف، أي `int[]`.'],
          11: ['Each element of the row is a number.', 'وكل عنصر في الصف عدد.'],
        },
      }),
      adv('The rows may have different lengths, because each is an independent array. `seats.length` is the number of rows, `seats[0].length` the length of the first row.', 'قد تختلف أطوال الصفوف لأن كلًا منها مصفوفة مستقلة. `seats.length` عدد الصفوف، و`seats[0].length` طول الصف الأول.'),
    ],
    check: [
      mcq(['`int[] a = new int[5];` Which is the last valid index?', '`int[] a = new int[5];` ما آخر فهرس صالح؟'], [
        yes('4', ['Five boxes: 0, 1, 2, 3, 4.', 'خمسة صناديق: 0 و1 و2 و3 و4.']),
        no('5', ['That is the length. `a[5]` throws an exception.', 'هذا هو الطول، و`a[5]` ترمي استثناءً.']),
        no('-1', ['Negative positions exist in Python, not in Java.', 'المواضع السالبة في بايثون وليست في جافا.']),
      ]),
      bug('java', ['The program stops with `Index 3 out of bounds for length 3`. Repair the line.', 'يتوقف البرنامج بالخطأ `Index 3 out of bounds for length 3`. أصلح السطر.'], `
public class Main {
    public static void main(String[] args) {
        String[] days = {"Fri", "Sat", "Sun"};
        for (int i = 0; i <= days.length; i++) {
            System.out.println(days[i]);
        }
    }
}
`, 4, '        for (int i = 0; i < days.length; i++) {', 'Fri\nSat\nSun', ['With `<=` the loop also tries index 3. With the short form `for (String day : days)` this mistake cannot happen.', 'مع `<=` تحاول الحلقة الفهرس 3 أيضًا. ومع الصيغة القصيرة `for (String day : days)` لا يمكن أن يحدث هذا الخطأ.']),
      predict('java', `
public class Main {
    public static void main(String[] args) {
        int[] a = {3, 1, 2};
        a[0] = a[1] + a[2];
        a[2]++;
        System.out.println(a[0] + " " + a[1] + " " + a[2]);
    }
}
`, '3 1 3', ['`a[0]` becomes 1 + 2 = 3, and the last box is increased from 2 to 3.', 'تصبح قيمة `a[0]` هي 1 + 2 = 3، ويزداد الصندوق الأخير من 2 إلى 3.']),
    ],
    src: ['ja-basics', 'ja-jls'],
  },

  'ja-strings': {
    goal: ['You will search, cut and change texts, understand why a text never changes itself, and build long texts efficiently.', 'ستبحث في النصوص وتقطعها وتغيّرها، وتفهم لماذا لا يتغير النص نفسه أبدًا، وتبني نصوصًا طويلة بكفاءة.'],
    blocks: [
      h('String', 'String'),
      p('A `String` is a chain of characters. As with arrays, the positions begin with 0. But instead of square brackets you use the method `charAt`, and `length()` has round brackets here.', '`String` سلسلة من الحروف. وكما في المصفوفات تبدأ المواضع من 0، لكنك تستخدم الدالة `charAt` بدل القوسين المربعين، و`length()` هنا لها قوسان دائريان.'),
      java(`
public class Main {
    public static void main(String[] args) {
        String word = "Java";
        System.out.println(word.length());
        System.out.println(word.charAt(0));
        System.out.println(word.charAt(word.length() - 1));
        for (char c : word.toCharArray()) {
            System.out.print(c + ".");
        }
        System.out.println();
    }
}
`, '4\nJ\na\nJ.a.v.a.', { notes: { 7: ['`toCharArray` turns the text into an array of characters, which a loop can go through.', '`toCharArray` تحوّل النص إلى مصفوفة حروف تستطيع الحلقة المرور عليها.'] } }),
      p('The most important property: a `String` is **immutable**. No method changes it. Each one returns a **new** text, and the old one stays as it was.', 'أهم خاصية: `String` **غير قابل للتغيير (immutable)**. لا تغيّره أي دالة، بل تعيد كل دالة نصًا **جديدًا** ويبقى القديم كما كان.'),
      ex(predict('java', `
public class Main {
    public static void main(String[] args) {
        String name = "sara";
        name.toUpperCase();
        System.out.println(name);
        name = name.toUpperCase();
        System.out.println(name);
    }
}
`, 'sara\nSARA', ['In line 4 the new text is created and thrown away, because nobody stores it. Only line 6 puts it into the variable.', 'في السطر 4 يُنشأ النص الجديد ثم يضيع لأن أحدًا لم يخزّنه. السطر 6 وحده يضعه في المتغيّر.'])),

      h('String methods', 'دوال النصوص'),
      table(
        [['Method', 'الدالة'], ['What it does', 'ماذا تفعل'], ['Example', 'مثال'], ['Result', 'الناتج']],
        ['substring(a, b)', ['from a up to **before** b', 'من a حتى **ما قبل** b'], '"Academy".substring(0, 4)', 'Acad'],
        ['indexOf(x)', ['first position, or `-1`', 'أول موضع أو `-1`'], '"tea".indexOf("a")', '2'],
        ['contains(x)', ['is it inside?', 'هل هو بداخله؟'], '"tea".contains("ea")', 'true'],
        ['startsWith(x)', ['does it begin with it?', 'هل يبدأ به؟'], '"tea".startsWith("t")', 'true'],
        ['replace(a, b)', ['replace all', 'استبدال الكل'], '"a-b-c".replace("-", "")', 'abc'],
        ['strip()', ['remove spaces at both ends', 'حذف المسافات من الطرفين'], '"  hi ".strip()', 'hi'],
        ['split(x)', ['cut into an array', 'تقطيع إلى مصفوفة'], '"a,b".split(",")', '{"a", "b"}'],
        ['repeat(n)', ['repeat n times', 'تكرار n مرات'], '"=".repeat(5)', '====='],
        ['equalsIgnoreCase(x)', ['compare without regard to case', 'مقارنة دون اعتبار لحالة الأحرف'], '"Tea".equalsIgnoreCase("TEA")', 'true'],
      ),
      java(`
public class Main {
    public static void main(String[] args) {
        String email = "  Lina@Example.com ";
        String clean = email.strip().toLowerCase();
        int at = clean.indexOf("@");
        String user = clean.substring(0, at);
        String domain = clean.substring(at + 1);
        System.out.println(user + " / " + domain);
        System.out.println(String.join("-", "2025", "10", "07"));
    }
}
`, 'lina / example.com\n2025-10-07', {
        notes: {
          4: ['Methods can be chained: the second works on the result of the first.', 'يمكن ربط الدوال: تعمل الثانية على ناتج الأولى.'],
          7: ['With only one number, `substring` goes to the end.', 'مع رقم واحد فقط تستمر `substring` حتى النهاية.'],
          9: ['Joins several texts and puts the first one in between.', 'تربط عدة نصوص وتضع النص الأول بينها.'],
        },
      }),
      ex(fill('java', ['Take the file ending from the name.', 'استخرج امتداد الملف من الاسم.'], `
public class Main {
    public static void main(String[] args) {
        String file = "photo.png";
        int dot = file.⟦0⟧(".");
        String ending = file.⟦1⟧(dot + 1);
        System.out.println(ending);
    }
}
`, [
        [['indexOf', 'lastIndexOf'], ['Looks for the position of the point: 5. For names such as `my.photo.png`, `lastIndexOf` is safer.', 'تبحث عن موضع النقطة: 5. وللأسماء مثل `my.photo.png` تكون `lastIndexOf` أسلم.']],
        ['substring', ['From the position after the point to the end.', 'من الموضع الذي بعد النقطة حتى النهاية.']],
      ], 'png')),

      h('StringBuilder', 'StringBuilder'),
      p('Because a `String` cannot change, every `+` in a loop creates a new text and copies everything written so far. With a few words nobody notices. With tens of thousands it becomes slow. A `StringBuilder` is a text that **can** change.', 'لأن `String` لا يتغير فإن كل `+` في حلقة تنشئ نصًا جديدًا وتنسخ كل ما كُتب حتى الآن. مع كلمات قليلة لا يلاحظ أحد ذلك، ومع عشرات الآلاف يصبح بطيئًا. أما `StringBuilder` فنص **يمكن** تغييره.'),
      like('`String` is a printed page: for every correction you print it again. `StringBuilder` is a whiteboard: write, wipe, add, and only at the end take a photo with `toString()`.', '`String` صفحة مطبوعة: تعيد طباعتها مع كل تصحيح. و`StringBuilder` سبورة بيضاء: اكتب وامسح وأضف، ثم التقط صورة في النهاية بـ `toString()`.'),
      java(`
public class Main {
    public static void main(String[] args) {
        StringBuilder sb = new StringBuilder();
        for (int i = 1; i <= 5; i++) {
            sb.append(i);
            if (i < 5) {
                sb.append(", ");
            }
        }
        System.out.println(sb);

        sb.insert(0, "Numbers: ");
        sb.append(".");
        String result = sb.toString();
        System.out.println(result);
        System.out.println(new StringBuilder("level").reverse());
    }
}
`, '1, 2, 3, 4, 5\nNumbers: 1, 2, 3, 4, 5.\nlevel', {
        notes: {
          5: ['Changes the builder itself. No assignment is needed.', 'تغيّر المنشئ نفسه، فلا حاجة إلى إسناد.'],
          14: ['Turn it into an ordinary `String` when you are done.', 'حوّله إلى `String` عادي عندما تنتهي.'],
          16: ['Turned round. “level” reads the same both ways: a palindrome.', 'معكوس. كلمة “level” تُقرأ نفسها في الاتجاهين.'],
        },
      }),
      ex(write('java', ['Print the word backwards. Expected: `avaj`.', 'اطبع الكلمة معكوسة. المتوقع: `avaj`.'], `
public class Main {
    public static void main(String[] args) {
        String word = "java";
        System.out.println(word);
    }
}
`, `
public class Main {
    public static void main(String[] args) {
        String word = "java";
        StringBuilder sb = new StringBuilder();
        for (int i = word.length() - 1; i >= 0; i--) {
            sb.append(word.charAt(i));
        }
        System.out.println(sb);
    }
}
`, 'avaj', ['Either a loop from the last position down to 0, or the method `reverse` of a `StringBuilder`.', 'إما حلقة من آخر موضع نزولًا إلى 0، أو الدالة `reverse` في `StringBuilder`.'], ['The loop takes the characters from back to front. Shorter: `new StringBuilder(word).reverse()`.', 'تأخذ الحلقة الحروف من الأخير إلى الأول. والأقصر: `new StringBuilder(word).reverse()`.'])),
    ],
    check: [
      mcq(['What is `"Academy".substring(2, 5)`?', 'ما ناتج `"Academy".substring(2, 5)`؟'], [
        yes('"ade"', ['Positions 2, 3 and 4. The end is not included.', 'المواضع 2 و3 و4، والنهاية غير مشمولة.']),
        no('"adem"', ['Position 5 is no longer included.', 'الموضع 5 غير مشمول.']),
        no('"cad"', ['Counting begins with 0: A is 0, c is 1, a is 2.', 'العد يبدأ من 0: الحرف A هو 0 وc هو 1 وa هو 2.']),
      ]),
      bug('java', ['The output should be `42 km`, but the program prints `4 2 km`. Repair the line.', 'يجب أن يكون الإخراج `42 km` لكن البرنامج يطبع `4 2 km`. أصلح السطر.'], `
public class Main {
    public static void main(String[] args) {
        String raw = "4 2";
        raw.replace(" ", "");
        System.out.println(raw + " km");
    }
}
`, 4, '        raw = raw.replace(" ", "");', '42 km', ['`replace` returns a new text. It has to be stored, otherwise it is lost.', 'تعيد `replace` نصًا جديدًا يجب تخزينه وإلا ضاع.']),
      mcq(['When is a `StringBuilder` worth it?', 'متى يستحق `StringBuilder` الاستخدام؟'], [
        no(['For every text', 'لكل نص'], ['For `first + " " + last`, plain `+` is clearer and just as fast.', 'في `first + " " + last` تكون `+` أوضح وبالسرعة نفسها.']),
        yes(['When a text grows step by step in a loop', 'عندما ينمو النص خطوة خطوة في حلقة'], ['Then the constant copying is saved.', 'فعندها توفر النسخ المتكرر.']),
        no(['When a text must not be changed', 'عندما يجب ألا يتغير النص'], ['Then `String` is exactly right.', 'فعندها `String` هو المناسب تمامًا.']),
      ]),
    ],
    src: ['ja-string', 'ja-sb', 'ja-numbers'],
  },
} satisfies LessonFile;
