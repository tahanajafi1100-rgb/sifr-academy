import { type LessonFile, ex, fact, h, java, mcq, no, ol, order, p, sort, table, text, ul, warn, yes } from '../dsl.ts';

const NO_NETWORK = ['A page in the browser may not open a server, so the tracer cannot execute this program. The output shown comes from a run with JDK 25.', 'لا يُسمح لصفحة في المتصفح بفتح خادم فلا يستطيع المتتبّع تنفيذ هذا البرنامج. الإخراج المعروض من تشغيل فعلي بـ JDK 25.'] as const;
const NO_SPRING = ['Spring Boot is a large separate library and needs a project of its own on your computer.', 'Spring Boot مكتبة كبيرة مستقلة وتحتاج إلى مشروع خاص على حاسوبك.'] as const;
const NO_DATABASE = ['This needs a running database and its driver, which a web page cannot offer.', 'يحتاج هذا إلى قاعدة بيانات تعمل وإلى برنامج تشغيلها (driver)، ولا تستطيع صفحة ويب توفيرهما.'] as const;
const NO_ANDROID = ['This only runs inside an Android app, on a phone or in the emulator of Android Studio.', 'لا يعمل هذا إلا داخل تطبيق أندرويد، على هاتف أو في محاكي Android Studio.'] as const;

export default {
  'ja-backend': {
    goal: ['You will understand what happens behind websites and apps, read a first Spring Boot program, and ask a database safely.', 'ستفهم ما يحدث خلف المواقع والتطبيقات، وتقرأ أول برنامج Spring Boot، وتسأل قاعدة بيانات بأمان.'],
    blocks: [
      h('Backend development', 'تطوير الواجهات الخلفية', 'optional'),
      p('You open a shopping app and tap on “My orders”. The app on your phone shows buttons and pictures; that is the **frontend**. But the orders are not on your phone. The app asks a computer of the company, and a program there checks who you are, looks your orders up and answers. That is the [[backend|backend]], and this is where Java is used most.', 'تفتح تطبيق تسوّق وتضغط «طلباتي». يعرض التطبيق على هاتفك الأزرار والصور، وهذه هي **الواجهة الأمامية**. لكن الطلبات ليست على هاتفك. يسأل التطبيق حاسوبًا لدى الشركة، وهناك برنامج يتحقق من هويتك ويبحث عن طلباتك ويجيب. هذه هي [[backend|الواجهة الخلفية]]، وهي أكثر مكان تُستخدم فيه جافا.'),
      p('Question and answer follow fixed rules (HTTP). The question names an address, the answer consists of a number and a content:', 'يتبع السؤال والجواب قواعد ثابتة (HTTP). يذكر السؤال عنوانًا، ويتكون الجواب من رقم ومحتوى:'),
      table(
        [['Number', 'الرقم'], ['Meaning', 'المعنى']],
        ['200', ['Everything is fine, here is the answer.', 'كل شيء على ما يرام وهذا هو الجواب.']],
        ['401', ['Please sign in first.', 'سجّل الدخول أولًا.']],
        ['404', ['There is nothing at this address.', 'لا يوجد شيء على هذا العنوان.']],
        ['500', ['An error has occurred in the program on the server.', 'حدث خطأ في البرنامج على الخادم.']],
      ),
      p('A small server is already part of the JDK. This program is both sides at once: it opens a server and then asks itself a question.', 'في JDK خادم صغير جاهز. هذا البرنامج يمثل الطرفين معًا: يفتح خادمًا ثم يسأل نفسه.'),
      java(`
import com.sun.net.httpserver.HttpServer;
import java.net.InetSocketAddress;
import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;

public class Main {
    public static void main(String[] args) throws Exception {
        HttpServer server = HttpServer.create(new InetSocketAddress("localhost", 8080), 0);
        server.createContext("/hello", exchange -> {
            byte[] answer = "Hello from Java".getBytes();
            exchange.sendResponseHeaders(200, answer.length);
            exchange.getResponseBody().write(answer);
            exchange.close();
        });
        server.start();

        HttpRequest question = HttpRequest.newBuilder(URI.create("http://localhost:8080/hello")).build();
        HttpResponse<String> reply = HttpClient.newHttpClient().send(question, HttpResponse.BodyHandlers.ofString());
        System.out.println(reply.statusCode() + ": " + reply.body());

        server.stop(0);
    }
}
`, '200: Hello from Java', {
        norun: NO_NETWORK,
        notes: {
          10: ['`localhost` is your own computer, 8080 the “door number” (port).', '`localhost` هو حاسوبك نفسه، و8080 هو «رقم الباب» (المنفذ).'],
          11: ['Whoever asks for `/hello` gets this lambda as the answering machine.', 'من يسأل عن `/hello` يجيبه هذا الـ Lambda.'],
          20: ['The question of a browser or an app looks the same.', 'وهكذا يبدو سؤال متصفح أو تطبيق أيضًا.'],
          23: ['Without this line the server would keep waiting for questions.', 'من دون هذا السطر يبقى الخادم في انتظار الأسئلة.'],
        },
      }),
      ex(sort(['Which number does the server answer with?', 'بأي رقم يجيب الخادم؟'], [['200: here you are', '200: تفضّل'], ['401: sign in first', '401: سجّل الدخول أولًا'], ['404: nothing here', '404: لا شيء هنا'], ['500: something broke', '500: حدث عطل']], [
        [['Your list of orders appears', 'تظهر قائمة طلباتك'], 0, ['The question was understood and answered.', 'فُهم السؤال وأُجيب عنه.']],
        [['You have mistyped the address', 'أخطأت في كتابة العنوان'], 2, ['The server is working, but it knows no such address.', 'الخادم يعمل لكنه لا يعرف عنوانًا كهذا.']],
        [['The program on the server divides by zero', 'يقسم البرنامج على الخادم على صفر'], 3, ['The mistake is not yours. Somebody has to repair the program.', 'الخطأ ليس خطأك، ويجب أن يصلح أحد البرنامج.']],
        [['You ask for your orders without having signed in', 'تطلب قائمة طلباتك دون أن تسجّل الدخول'], 1, ['The address exists, but the server does not know who is asking.', 'العنوان موجود لكن الخادم لا يعرف من يسأل.']],
      ])),

      h('Spring Boot introduction', 'مقدمة إلى Spring Boot', 'optional'),
      p('A real service also needs sign-in, databases, logging, error pages and much more. Nobody writes all of that again. A [[framework|framework]] brings it along, and in the Java world the best known is **Spring**. **Spring Boot** starts a complete Spring application without long preparation. This is the first program from its documentation:', 'تحتاج الخدمة الحقيقية أيضًا إلى تسجيل دخول وقواعد بيانات وسجلات وصفحات أخطاء وغير ذلك الكثير، ولا أحد يكتب كل ذلك من جديد. يجلبه [[framework|إطار العمل]] معه، وأشهرها في عالم جافا **Spring**. ويشغّل **Spring Boot** تطبيق Spring كاملًا دون تحضير طويل. وهذا أول برنامج في توثيقه:'),
      java(`
package com.example;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@SpringBootApplication
public class MyApplication {

    @RequestMapping("/")
    String home() {
        return "Hello World!";
    }

    public static void main(String[] args) {
        SpringApplication.run(MyApplication.class, args);
    }

}
`, undefined, {
        norun: NO_SPRING,
        file: 'src/main/java/com/example/MyApplication.java',
        notes: {
          8: ['Annotations are labels for Spring. This one says: “the methods of this class answer web requests”.', 'العلامات (annotations) ملصقات يقرؤها Spring. وهذه تقول: «دوال هذا الصنف تجيب عن طلبات الويب».'],
          9: ['“This is a Spring Boot application. Set up what is needed.”', '«هذا تطبيق Spring Boot فجهّز ما يلزم.»'],
          12: ['Whoever opens the address `/` gets what this method returns.', 'من يفتح العنوان `/` يحصل على ما تعيده هذه الدالة.'],
          18: ['Starts everything, including a web server.', 'يشغّل كل شيء بما فيه خادم ويب.'],
        },
      }),
      p('Notice how your own code never calls `home()`. The framework does that. This is the difference between a library and a framework: you call a library, but a framework calls **you**.', 'لاحظ أن شيفرتك لا تستدعي `home()` أبدًا، بل يفعل ذلك إطار العمل. هذا هو الفرق بين المكتبة وإطار العمل: أنت تستدعي المكتبة، أما إطار العمل فيستدعيك **هو**.'),
      p('An app does not want sentences but data. If a method returns an object, Spring turns it into [[json|JSON]] by itself. From the official guide for beginners, slightly shortened:', 'لا يريد التطبيق جملًا بل بيانات. فإذا أعادت الدالة كائنًا حوّله Spring بنفسه إلى [[json|JSON]]. من الدليل الرسمي للمبتدئين، باختصار بسيط:'),
      java(`
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

record Greeting(long id, String content) { }

@RestController
class GreetingController {
    @GetMapping("/greeting")
    Greeting greeting(@RequestParam(defaultValue = "World") String name) {
        return new Greeting(1, "Hello, " + name + "!");
    }
}
`, undefined, { norun: NO_SPRING, notes: { 10: ['Takes `name` from the address: `/greeting?name=Lina`.', 'تأخذ `name` من العنوان: `/greeting?name=Lina`.'] } }),
      text('{"id":1,"content":"Hello, Lina!"}', 'http://localhost:8080/greeting?name=Lina'),
      ol(
        ['Go to [start.spring.io](https://start.spring.io), choose Maven and Java, and add the dependency “Spring Web”.', 'اذهب إلى [start.spring.io](https://start.spring.io) واختر Maven وJava وأضف الاعتماد “Spring Web”.'],
        ['Open the downloaded project in your development environment. Spring Boot 4 needs Java 17 or newer.', 'افتح المشروع الذي نزّلته في بيئة التطوير. يحتاج Spring Boot 4 إلى جافا 17 أو أحدث.'],
        ['Write the class above, start the program and open `http://localhost:8080` in your browser.', 'اكتب الصنف أعلاه وشغّل البرنامج وافتح `http://localhost:8080` في المتصفح.'],
      ),

      h('Database connectivity', 'الاتصال بقواعد البيانات', 'optional'),
      p('A [[database|database]] stores data in tables, survives restarts, and lets thousands of people work at the same time. You ask it in a language of its own, SQL:', '[[database|قاعدة البيانات]] تخزّن البيانات في جداول وتصمد بعد إعادة التشغيل وتتيح لآلاف الناس العمل في الوقت نفسه. وتسألها بلغة خاصة هي SQL:'),
      table(
        ['id', 'title', 'pages'],
        ['1', 'Java Basics', '320'],
        ['2', 'Clean Loops', '180'],
        ['3', 'Deep Java', '540'],
      ),
      text('SELECT title, pages FROM book WHERE pages > 300 ORDER BY pages', 'SQL'),
      p('Read aloud: “Give me title and pages from the table book, where there are more than 300 pages, sorted by pages.” Java talks to databases through **JDBC**. The steps are always the same: connect, prepare the question, execute, go through the rows, close.', 'اقرأها: «أعطني العنوان والصفحات من جدول book حيث الصفحات أكثر من 300 مرتبة حسب الصفحات.» تتخاطب جافا مع قواعد البيانات عبر **JDBC**، والخطوات دائمًا نفسها: اتصل، جهّز السؤال، نفّذه، مرّ على الصفوف، أغلق.'),
      java(`
import java.sql.Connection;
import java.sql.DriverManager;
import java.sql.PreparedStatement;
import java.sql.ResultSet;
import java.sql.SQLException;

public class Books {
    static void printLongBooks(String url, int minPages) throws SQLException {
        String sql = "SELECT title, pages FROM book WHERE pages > ? ORDER BY pages";
        try (Connection con = DriverManager.getConnection(url);
             PreparedStatement question = con.prepareStatement(sql)) {
            question.setInt(1, minPages);
            ResultSet rows = question.executeQuery();
            while (rows.next()) {
                System.out.println(rows.getString("title") + ": " + rows.getInt("pages"));
            }
        }
    }
}
`, undefined, {
        norun: NO_DATABASE,
        notes: {
          9: ['The `?` is a gap for a value.', 'الرمز `?` فراغ لقيمة.'],
          10: ['try-with-resources: the connection is closed in every case.', 'try-with-resources: يُغلق الاتصال في كل الأحوال.'],
          12: ['Fills gap number 1. Counting starts at 1 here, not at 0!', 'تملأ الفراغ رقم 1. يبدأ العد هنا من 1 لا من 0!'],
          14: ['Goes to the next row, `false` at the end.', 'تنتقل إلى الصف التالي، وتعطي `false` في النهاية.'],
        },
      }),
      ex(mcq(['Be the database. What do you answer from the table above?', 'كن أنت قاعدة البيانات. بماذا تجيب من الجدول أعلاه؟'], [
        no('Java Basics, Clean Loops', ['These are the right two books, but `ORDER BY pages` puts the one with fewer pages first.', 'هذان هما الكتابان الصحيحان، لكن `ORDER BY pages` تضع صاحب الصفحات الأقل أولًا.']),
        yes('Clean Loops, Java Basics', ['180 and 320 are below 400, and the smaller number comes first.', '180 و320 أقل من 400، والعدد الأصغر يأتي أولًا.']),
        no('Clean Loops 180, Java Basics 320', ['Only `title` was asked for. The pages are used for choosing and sorting, but they are not part of the answer.', 'طُلب `title` فقط. تُستخدم الصفحات للاختيار والترتيب لكنها ليست جزءًا من الجواب.']),
        no('Deep Java', ['It has 540 pages, and the question asks for fewer than 400.', 'فيه 540 صفحة والسؤال يطلب أقل من 400.']),
      ], 'text', 'SELECT title FROM book WHERE pages < 400 ORDER BY pages')),
      warn('Never glue text from users into an SQL sentence with `+`. If the program builds `"… WHERE name = \'" + input + "\'"` and somebody types `\' OR \'1\'=\'1`, the condition is always true and the database hands out **all** rows. This attack is called **SQL injection**. With `?` and `setString` the input always remains a mere value.', 'لا تلصق نص المستخدم في جملة SQL بـ `+` أبدًا. إذا بنى البرنامج `"… WHERE name = \'" + input + "\'"` وكتب أحدهم `\' OR \'1\'=\'1` صار الشرط صحيحًا دائمًا وسلّمت قاعدة البيانات **كل** الصفوف. يسمى هذا الهجوم **SQL injection**. ومع `?` و`setString` يبقى الإدخال مجرد قيمة دائمًا.'),
      p('You can watch the attack without a database, because it is only about text:', 'ويمكنك مشاهدة الهجوم دون قاعدة بيانات لأن الأمر يتعلق بالنص فقط:'),
      java(`
public class Main {
    static String unsafe(String input) {
        return "SELECT * FROM user WHERE name = '" + input + "'";
    }

    public static void main(String[] args) {
        System.out.println(unsafe("Lina"));
        System.out.println(unsafe("' OR '1'='1"));
    }
}
`, `SELECT * FROM user WHERE name = 'Lina'\nSELECT * FROM user WHERE name = '' OR '1'='1'`),
      p('In larger projects one often works with Spring Data, which writes such statements for you. Python has a small database on board: `import sqlite3`. The questions in SQL remain the same.', 'في المشاريع الأكبر يُستخدم غالبًا Spring Data الذي يكتب هذه الجمل بدلًا منك. وفي بايثون قاعدة بيانات صغيرة مدمجة: `import sqlite3`، وتبقى أسئلة SQL نفسها.'),
    ],
    check: [
      order(['Put the way of a request in order.', 'رتّب رحلة الطلب.'], [
        ['The app asks: `GET /orders`', 'يسأل التطبيق: `GET /orders`'],
        ['The backend checks who is asking', 'تتحقق الواجهة الخلفية من السائل'],
        ['It asks the database for the rows', 'تطلب الصفوف من قاعدة البيانات'],
        ['It turns them into JSON', 'تحوّلها إلى JSON'],
        ['The app receives 200 and shows the list', 'يستلم التطبيق 200 ويعرض القائمة'],
      ], ['Checking comes before looking up. Otherwise strangers would already have triggered work, or seen data.', 'التحقق يسبق البحث، وإلا تسبب الغرباء في عمل أو رأوا بيانات.']),
      mcq(['Why `WHERE name = ?` instead of building the text with `+`?', 'لماذا `WHERE name = ?` بدل بناء النص بـ `+`؟'], [
        yes(['So that the input can never become part of the command', 'لكي لا يصبح الإدخال جزءًا من الأمر أبدًا'], ['The database receives sentence and value separately.', 'تستلم قاعدة البيانات الجملة والقيمة منفصلتين.']),
        no(['Because it is shorter', 'لأنه أقصر'], ['It is even one line longer. Safety is the reason.', 'بل هو أطول بسطر. السبب هو الأمان.']),
        no(['Because SQL has no texts', 'لأن SQL لا تعرف النصوص'], ['It does, in single quotes.', 'تعرفها، بين علامتي اقتباس مفردتين.']),
      ]),
      mcq(['What does `@RestController` do?', 'ماذا تفعل `@RestController`؟'], [
        no(['It calls the method at the start of the program', 'تستدعي الدالة عند بدء البرنامج'], ['The method is only called when a request arrives.', 'لا تُستدعى الدالة إلا عند وصول طلب.']),
        yes(['It tells Spring that the methods of this class answer web requests', 'تخبر Spring بأن دوال هذا الصنف تجيب عن طلبات الويب'], ['An annotation is a label. Spring reads it when starting and sets everything up accordingly.', 'العلامة ملصق يقرؤه Spring عند البدء ويجهّز كل شيء وفقه.']),
        no(['It is a comment without any effect', 'تعليق بلا أي أثر'], ['Comments begin with `//`. An annotation stays in the compiled program.', 'تبدأ التعليقات بـ `//`. أما العلامة فتبقى في البرنامج المترجَم.']),
      ]),
    ],
    src: ['l-spring', 'l-spring-first', 'l-jdbc', 'l-httpserver'],
  },

  'ja-android': {
    goal: ['You will know what role Java plays on phones and in large companies, and where you can go from here.', 'ستعرف دور جافا على الهواتف وفي الشركات الكبيرة، وإلى أين يمكنك المضي من هنا.'],
    blocks: [
      h('Android development context', 'جافا في تطوير أندرويد', 'optional'),
      p('For many years Android apps were written in Java, and countless of them still are. In 2019 Google declared Android **Kotlin-first**: new tools, examples and guides are designed for the language Kotlin first. Java continues to be supported.', 'لسنوات طويلة كُتبت تطبيقات أندرويد بجافا، وما زال عدد لا يحصى منها كذلك. وفي عام 2019 أعلنت Google أن أندرويد **Kotlin أولًا**: الأدوات والأمثلة والأدلة الجديدة تُصمم للغة Kotlin أولًا. وما زالت جافا مدعومة.'),
      table(
        [['On Android', 'على أندرويد'], 'Java', 'Kotlin'],
        [['Android Studio and the Android SDK', 'Android Studio وAndroid SDK'], ['yes', 'نعم'], ['yes', 'نعم']],
        [['Official examples', 'الأمثلة الرسمية'], ['as far as possible', 'بقدر الإمكان'], ['yes', 'نعم']],
        [['Jetpack Compose (the modern way to build screens)', 'Jetpack Compose (الطريقة الحديثة لبناء الشاشات)'], ['no', 'لا'], ['yes', 'نعم']],
      ),
      p('**Is Java then a detour?** No. Kotlin was designed to work together with Java: Kotlin code can use Java classes and the other way round. Classes, objects, interfaces, collections, exceptions: you already know all of this. And in existing apps you will have to read Java.', '**هل جافا إذن طريق أطول؟** لا. صُممت Kotlin لتعمل مع جافا: تستطيع شيفرة Kotlin استخدام أصناف جافا والعكس. الأصناف والكائنات والواجهات والمجموعات والاستثناءات: كلها تعرفها الآن. وفي التطبيقات الموجودة ستحتاج إلى قراءة جافا.'),
      p('This is what a small screen looks like in Java. Look at how much of it is familiar:', 'هكذا تبدو شاشة صغيرة بجافا. انظر كم منها مألوف لك:'),
      java(`
import android.app.Activity;
import android.os.Bundle;
import android.widget.Button;

public class MainActivity extends Activity {
    private int taps = 0;

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        Button button = new Button(this);
        button.setText("Tap me");
        button.setOnClickListener(view -> {
            taps++;
            button.setText("Taps: " + taps);
        });
        setContentView(button);
    }
}
`, undefined, {
        norun: NO_ANDROID,
        notes: {
          5: ['Inheritance: an `Activity` is one screen of an app.', 'وراثة: `Activity` شاشة من شاشات التطبيق.'],
          6: ['Encapsulation: a private field.', 'تغليف: حقل خاص.'],
          8: ['Polymorphism: Android calls your version of the method.', 'تعدد الأشكال: يستدعي أندرويد نسختك من الدالة.'],
          13: ['A lambda: “when somebody taps, do this”.', 'تعبير Lambda: «عندما يضغط أحد افعل هذا».'],
        },
      }),
      ex(mcq(['The app has just been opened, and nobody has touched the screen. What has already run?', 'فُتح التطبيق للتو ولم يلمس أحد الشاشة. ما الذي نُفّذ حتى الآن؟'], [
        no(['Everything from top to bottom, so `taps` is 1', 'كل شيء من الأعلى إلى الأسفل، فأصبح `taps` يساوي 1'], ['`taps++` stands inside the lambda, and that waits until somebody taps.', 'توجد `taps++` داخل تعبير Lambda، وهو ينتظر حتى يضغط أحد.']),
        yes(['`onCreate`, but not the code inside the lambda', '`onCreate` دون الشيفرة التي داخل تعبير Lambda'], ['Android calls `onCreate` when it creates the screen. There, the lambda is only handed over; it runs at every tap.', 'يستدعي أندرويد `onCreate` عند إنشاء الشاشة. وهناك يُسلَّم تعبير Lambda فقط، ثم يُنفَّذ عند كل ضغطة.']),
        no(['Nothing, because there is no `main`', 'لا شيء لأنه لا توجد `main`'], ['An app does not need a `main` of its own. Android creates the activity and calls its methods.', 'لا يحتاج التطبيق إلى `main` خاصة به. أندرويد ينشئ الـ Activity ويستدعي دوالها.']),
      ])),
      fact('There is no JVM on an Android phone. The bytecode is converted into another format (DEX) and executed by the **Android Runtime (ART)**. That is why not every class of the JDK is available there.', 'لا يوجد JVM على هاتف أندرويد. يُحوَّل البايت كود إلى صيغة أخرى (DEX) وينفّذه **Android Runtime (ART)**. لذلك لا يتوفر هناك كل صنف في JDK.'),

      h('Enterprise software', 'برمجيات المؤسسات', 'optional'),
      p('Banks, insurance companies, airlines, public offices: their programs often live for twenty years, and hundreds of people work on them. There, other things count than in a small script:', 'البنوك وشركات التأمين والطيران والدوائر الحكومية: تعيش برامجها عشرين عامًا غالبًا ويعمل عليها مئات الأشخاص. وهناك تهم أمور غير التي تهم في برنامج صغير:'),
      ul(
        ['**Old code keeps running.** New Java versions take great care to stay compatible. Classes compiled years ago usually still work.', '**الشيفرة القديمة تستمر في العمل.** تحرص الإصدارات الجديدة كثيرًا على التوافق، والأصناف المترجَمة قبل سنوات ما زالت تعمل عادة.'],
        ['**Predictable versions.** A new version appears every six months. At present every fourth one is supported for many years (LTS): 17, 21 and 25.', '**إصدارات متوقعة.** يصدر إصدار جديد كل ستة أشهر، وحاليًا يُدعم كل رابع إصدار لسنوات طويلة (LTS): 17 و21 و25.'],
        ['**Types as documentation.** Whoever changes a method is told by the compiler about every place that no longer fits, even in a million lines.', '**الأنواع توثيق.** من يغيّر دالة يخبره المترجم بكل موضع لم يعد يتوافق، حتى في مليون سطر.'],
        ['**Standards.** Jakarta EE (which grew out of Java EE) defines common interfaces, so that a company does not depend on a single manufacturer.', '**معايير.** يحدد Jakarta EE (الذي نشأ من Java EE) واجهات مشتركة فلا تعتمد الشركة على مورّد واحد.'],
      ),
      p('None of this means that Java is the only choice. Companies also use C#, Go, Python, JavaScript and others for the same tasks. Often the deciding factor is what the team knows and what is already there.', 'ولا يعني هذا أن جافا هي الخيار الوحيد. تستخدم الشركات أيضًا C# وGo وPython وJavaScript وغيرها للمهام نفسها، وكثيرًا ما يحسم الأمر ما يعرفه الفريق وما هو موجود أصلًا.'),
      p('Large programs are usually divided into **layers**. Each has one task and knows only the next one through an interface. Here is the pattern in miniature, and it runs in the tracer:', 'تُقسم البرامج الكبيرة عادة إلى **طبقات**، لكل منها مهمة واحدة ولا تعرف الطبقة التالية إلا من خلال واجهة. وهذا هو النمط مصغرًا، ويعمل في المتتبّع:'),
      java(`
import java.util.HashMap;
import java.util.Map;

record Order(int id, String item) { }

interface OrderStore {
    void save(Order o);
    Order find(int id);
}

class MemoryStore implements OrderStore {
    private final Map<Integer, Order> data = new HashMap<>();

    public void save(Order o) {
        data.put(o.id(), o);
    }

    public Order find(int id) {
        return data.get(id);
    }
}

class OrderService {
    private final OrderStore store;

    OrderService(OrderStore store) {
        this.store = store;
    }

    void place(int id, String item) {
        if (item.isBlank()) {
            throw new IllegalArgumentException("empty order");
        }
        store.save(new Order(id, item));
    }

    String status(int id) {
        Order o = store.find(id);
        return o == null ? "unknown" : "on its way: " + o.item();
    }
}

public class Main {
    public static void main(String[] args) {
        OrderService service = new OrderService(new MemoryStore());
        service.place(7, "lamp");
        System.out.println(service.status(7));
        System.out.println(service.status(8));
    }
}
`, 'on its way: lamp\nunknown', {
        notes: {
          6: ['The boundary between the layers.', 'الحد الفاصل بين الطبقتين.'],
          11: ['For tests: keeps everything in memory. The real version would talk to a database.', 'للاختبار: تحفظ كل شيء في الذاكرة. والنسخة الحقيقية تتخاطب مع قاعدة بيانات.'],
          23: ['The rules of the business. This class does not know where the data ends up.', 'قواعد العمل. لا يعرف هذا الصنف أين تُحفظ البيانات.'],
          26: ['The store is passed in from outside. This is called **dependency injection**; Spring does it for you.', 'يُمرَّر المخزن من الخارج. يسمى هذا **حقن الاعتماديات (dependency injection)** ويقوم به Spring بدلًا منك.'],
          45: ['Exchanging the database changes only this one line.', 'استبدال قاعدة البيانات يغيّر هذا السطر وحده.'],
        },
      }),
      p('**Where to go from here?** Pick a direction and build something small in it:', '**إلى أين من هنا؟** اختر اتجاهًا وابنِ فيه شيئًا صغيرًا:'),
      table(
        [['Goal', 'الهدف'], ['Next steps', 'الخطوات التالية']],
        [['Web services', 'خدمات الويب'], ['Maven or Gradle, SQL, Spring Boot, tests', 'Maven أو Gradle ثم SQL ثم Spring Boot ثم الاختبارات']],
        [['Apps for Android', 'تطبيقات أندرويد'], ['Kotlin, Android Studio, Jetpack Compose', 'Kotlin ثم Android Studio ثم Jetpack Compose']],
        [['Understanding data and AI', 'فهم البيانات والذكاء الاصطناعي'], ['the Python path of this course', 'مسار بايثون في هذه الدورة']],
        [['Becoming more confident', 'اكتساب الثقة'], ['the projects of this course, with the extension challenges', 'مشاريع هذه الدورة مع تحديات التوسعة']],
      ),
    ],
    check: [
      mcq(['Which statement about Java on Android is correct?', 'أي عبارة عن جافا على أندرويد صحيحة؟'], [
        no(['Java can no longer be used there', 'لم يعد استخدام جافا هناك ممكنًا'], ['It is still supported, but new things are designed for Kotlin first.', 'ما زالت مدعومة لكن الجديد يُصمم لـ Kotlin أولًا.']),
        yes(['Both languages are supported, and Kotlin comes first', 'اللغتان مدعومتان وKotlin أولًا'], ['This has been Google’s official line since 2019.', 'هذا موقف Google الرسمي منذ 2019.']),
        no(['The phone runs a normal JVM', 'يشغّل الهاتف JVM عاديًا'], ['Android has its own runtime, ART.', 'لأندرويد بيئة تشغيل خاصة هي ART.']),
      ]),
      mcq(['In the example with the layers, a real database is to be used. What has to change?', 'في مثال الطبقات نريد استخدام قاعدة بيانات حقيقية. ما الذي يجب تغييره؟'], [
        yes(['A second class that implements `OrderStore`, and the line that creates the service', 'صنف ثانٍ ينفّذ `OrderStore` والسطر الذي ينشئ الخدمة'], ['`OrderService` only knows the interface and stays untouched.', 'لا يعرف `OrderService` إلا الواجهة فيبقى كما هو.']),
        no(['All methods of `OrderService`', 'كل دوال `OrderService`'], ['It is precisely the interface that prevents this.', 'الواجهة تمنع ذلك بالضبط.']),
        no(['The record `Order`', 'السجل `Order`'], ['An order remains an order, wherever it is stored.', 'يبقى الطلب طلبًا أينما خُزّن.']),
      ]),
      sort(['Which statement holds?', 'أي حكم ينطبق؟'], [['True', 'صحيح'], ['Too simple', 'تبسيط مخلّ']], [
        [['Large companies often value that old Java code keeps running', 'تقدّر الشركات الكبيرة غالبًا استمرار عمل شيفرة جافا القديمة'], 0, ['Compatibility is one of the main aims of the language.', 'التوافق من أهم أهداف اللغة.']],
        [['Java is always the best choice for large projects', 'جافا هي دائمًا أفضل خيار للمشاريع الكبيرة'], 1, ['Team, existing systems and task decide. There are large projects in many languages.', 'يحسم ذلك الفريق والأنظمة القائمة والمهمة، وتوجد مشاريع كبيرة بلغات كثيرة.']],
        [['Python cannot be used for backends', 'لا يمكن استخدام بايثون في الواجهات الخلفية'], 1, ['With Django, Flask or FastAPI this happens every day.', 'يحدث ذلك يوميًا مع Django وFlask وFastAPI.']],
        [['Types help when many people change the same code', 'تساعد الأنواع عندما يغيّر كثيرون الشيفرة نفسها'], 0, ['The compiler finds the places that no longer fit together.', 'يجد المترجم المواضع التي لم تعد متوافقة.']],
      ]),
    ],
    src: ['l-android', 'l-art', 'l-jakarta', 'l-kotlin', 'ja-learn'],
  },
} satisfies LessonFile;
