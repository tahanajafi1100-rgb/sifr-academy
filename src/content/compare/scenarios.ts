import type { Scenario } from './types.ts';

export const SCENARIOS: Scenario[] = [
  {
    id: 'first',
    q: ['I have never programmed before', 'لم أبرمج من قبل'],
    lean: 'both',
    a: ['Python lets you see a result with one line, so the first days feel lighter. Java asks for more words at the start, and in return its compiler tells you about many mistakes before the program runs. People learn to program well with either.', 'تتيح لك بايثون رؤية نتيجة بسطر واحد، فتبدو الأيام الأولى أخف. تطلب جافا كلمات أكثر في البداية، وفي المقابل يخبرك مترجمها بأخطاء كثيرة قبل تشغيل البرنامج. يتعلم الناس البرمجة جيدًا بأي منهما.'],
    but: ['Follow your surroundings: if your school, a friend who helps you, or the project you want to build uses one of them, that matters more than any difference between the languages.', 'اتبع ما حولك: إذا كانت مدرستك أو صديق يساعدك أو المشروع الذي تريد بناءه يستخدم إحداهما، فذلك أهم من أي فرق بين اللغتين.'],
  },
  {
    id: 'ai',
    q: ['I want to train AI models', 'أريد تدريب نماذج ذكاء اصطناعي'],
    lean: 'python',
    a: ['Most research code, tutorials and the main libraries (PyTorch, TensorFlow, scikit-learn) are used from Python. The heavy arithmetic inside them is written in C++ and similar languages, so Python’s own speed matters little here.', 'معظم شيفرات الأبحاث والدروس والمكتبات الرئيسية (PyTorch وTensorFlow وscikit-learn) تُستخدم من بايثون. أما الحسابات الثقيلة داخلها فمكتوبة بلغة C++‎ وما يشبهها، فلا تؤثر سرعة بايثون نفسها كثيرًا.'],
    but: ['Training and using a model are different jobs. If the application that uses the finished model is already written in Java, it can load the model there or ask a separate service for predictions.', 'تدريب النموذج واستخدامه مهمتان مختلفتان. إذا كان التطبيق الذي يستخدم النموذج الجاهز مكتوبًا بجافا أصلًا، فيمكنه تحميل النموذج فيه أو طلب التوقعات من خدمة منفصلة.'],
  },
  {
    id: 'rename',
    q: ['I want to rename 500 photos', 'أريد إعادة تسمية 500 صورة'],
    lean: 'python',
    a: ['A script of ten lines, run once, on your own computer. Python comes with everything needed for files and paths, and there is no project to set up.', 'برنامج من عشرة أسطر يُشغَّل مرة واحدة على حاسوبك. تأتي بايثون بكل ما يلزم للملفات والمسارات، ولا يوجد مشروع تجهّزه.'],
    but: ['If you write Java every day and hardly any Python, the tool you know is faster. Java can run a single source file directly too: `java Rename.java`.', 'إذا كنت تكتب جافا يوميًا ولا تكاد تكتب بايثون، فالأداة التي تعرفها أسرع. تستطيع جافا أيضًا تشغيل ملف واحد مباشرة: `java Rename.java`.'],
  },
  {
    id: 'bank',
    q: ['A payment system that must run for 15 years', 'نظام مدفوعات يجب أن يعمل 15 سنة'],
    lean: 'java',
    a: ['Many people will change this code over many years. Written types, a compiler that checks every change, long-term support releases and mature server frameworks are the reasons Java is common in banks.', 'سيغيّر هذه الشيفرة أشخاص كثيرون على مدى سنوات. الأنواع المكتوبة ومترجم يفحص كل تغيير وإصدارات بدعم طويل الأمد وأطر خوادم ناضجة هي أسباب انتشار جافا في المصارف.'],
    but: ['The language is one part of it. Tests, clear design and careful operation matter as much, and Python with type hints and good tests runs serious financial systems too.', 'اللغة جزء واحد من الأمر. الاختبارات والتصميم الواضح والتشغيل الدقيق لا تقل أهمية، وتعمل بايثون مع تلميحات الأنواع والاختبارات الجيدة في أنظمة مالية جادة أيضًا.'],
  },
  {
    id: 'startup',
    q: ['A website backend for a new idea', 'خادم موقع لفكرة جديدة'],
    lean: 'both',
    a: ['Django and FastAPI (Python) and Spring Boot (Java) can all carry a real product. In the beginning the slowest part is usually finding out what users want, not the language.', 'تستطيع Django وFastAPI (بايثون) وSpring Boot (جافا) حمل منتج حقيقي. في البداية يكون الجزء الأبطأ عادة هو معرفة ما يريده المستخدمون، لا اللغة.'],
    but: ['Take the one your team already knows. If much of the product is data analysis or AI, Python keeps everything in one language. If it must fit into an existing Java company, Java does.', 'اختر ما يعرفه فريقك. إذا كان جزء كبير من المنتج تحليل بيانات أو ذكاءً اصطناعيًا فبايثون تجمع كل شيء في لغة واحدة، وإذا كان يجب أن يندمج في شركة تعمل بجافا فالعكس.'],
  },
  {
    id: 'android',
    q: ['An Android app', 'تطبيق أندرويد'],
    lean: 'java',
    a: ['Of these two, Java is the one Android supports directly, and a great deal of existing Android code is Java. You should know that Google recommends Kotlin for new apps; it runs on the same foundation and works together with Java code.', 'من بين اللغتين، جافا هي التي يدعمها أندرويد مباشرة، وكثير من شيفرات أندرويد الموجودة مكتوبة بها. وعليك أن تعرف أن جوجل توصي بلغة Kotlin للتطبيقات الجديدة، وهي تعمل على الأساس نفسه وتتعاون مع شيفرة جافا.'],
    but: ['For a new app, learn Kotlin; knowing Java makes that easy. Tools for writing Android apps in Python exist, but they are far less common.', 'لتطبيق جديد تعلّم Kotlin، ومعرفتك بجافا تجعل ذلك سهلًا. توجد أدوات لكتابة تطبيقات أندرويد ببايثون لكنها أقل انتشارًا بكثير.'],
  },
  {
    id: 'data',
    q: ['Understand a spreadsheet with a million rows', 'فهم جدول فيه مليون صف'],
    lean: 'python',
    a: ['pandas loads such a table with one line, and a notebook shows tables and charts while you think. That back-and-forth is what Python is best known for in data work.', 'تحمّل pandas جدولًا كهذا بسطر واحد، ويعرض الدفتر التفاعلي الجداول والرسوم بينما تفكر. هذا الأخذ والرد هو أكثر ما تُعرف به بايثون في العمل مع البيانات.'],
    but: ['When the same calculation has to run every hour on data spread over many machines, big-data systems such as Apache Spark come in. Spark itself runs on the JVM, and you can control it from Java, Scala or Python.', 'عندما يجب أن تعمل العملية نفسها كل ساعة على بيانات موزعة على أجهزة كثيرة تأتي أنظمة البيانات الضخمة مثل Apache Spark. تعمل Spark نفسها على JVM، ويمكنك التحكم فيها من جافا أو Scala أو بايثون.'],
  },
  {
    id: 'traffic',
    q: ['A service with thousands of requests per second', 'خدمة تستقبل آلاف الطلبات في الثانية'],
    lean: 'java',
    a: ['The JVM compiles busy code to machine code while it runs and uses all processor cores from one program. For services that compute a lot per request, that means fewer machines.', 'تترجم JVM الشيفرة كثيرة الاستخدام إلى لغة الآلة أثناء عملها، وتستخدم كل أنوية المعالج من برنامج واحد. في الخدمات التي تحسب كثيرًا لكل طلب يعني ذلك أجهزة أقل.'],
    but: ['Many services mostly wait: for a database, for another service. Then the language is rarely the limit, and Python services handle large traffic by running many processes side by side. Measure before you decide.', 'كثير من الخدمات تنتظر معظم الوقت قاعدة بيانات أو خدمة أخرى، فنادرًا ما تكون اللغة هي الحد، وتخدم خدمات بايثون حركة كبيرة بتشغيل عمليات كثيرة جنبًا إلى جنب. قِس قبل أن تقرر.'],
  },
  {
    id: 'job',
    q: ['I want a job as a programmer', 'أريد وظيفة مبرمج'],
    lean: 'both',
    a: ['Both appear in a very large number of job adverts. Java is asked for mostly in backend and enterprise work and existing Android code; Python mostly in data, AI, automation, testing and backend.', 'تظهر كلتاهما في عدد كبير جدًا من إعلانات الوظائف. تُطلب جافا غالبًا في الواجهات الخلفية وبرمجيات المؤسسات وشيفرات أندرويد الموجودة، وبايثون غالبًا في البيانات والذكاء الاصطناعي والأتمتة والاختبار والواجهات الخلفية.'],
    but: ['Read twenty adverts from the place where you want to work and count. That beats every general ranking. Then learn one language well before you add the second.', 'اقرأ عشرين إعلانًا في المكان الذي تريد العمل فيه وعُدّ. هذا أفضل من أي ترتيب عام. ثم تعلّم لغة واحدة جيدًا قبل أن تضيف الثانية.'],
  },
];
