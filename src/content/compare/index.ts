/** Light list of every comparison, for search and links. The texts are in dimensions.ts and tasks.ts. */
import type { Loc } from '../dsl.ts';

export type Group = 'idea' | 'write' | 'run' | 'object' | 'use';
export const GROUPS: { id: Group; t: Loc }[] = [
  { id: 'idea', t: ['Ideas behind them', 'الأفكار وراءهما'] },
  { id: 'write', t: ['Writing code', 'كتابة الشيفرة'] },
  { id: 'run', t: ['Running it', 'تشغيلها'] },
  { id: 'object', t: ['Objects', 'الكائنات'] },
  { id: 'use', t: ['Out in the world', 'في الواقع'] },
];
export interface CompareMeta {
  id: string;
  group: Group;
  title: Loc;
  sub: Loc;
}
const d = (id: string, group: Group, title: Loc, sub: Loc): CompareMeta => ({ id, group, title, sub });

export const COMPARE_INDEX: CompareMeta[] = [
  d('history', 'idea', ['History and design philosophy', 'التاريخ وفلسفة التصميم'], ['Who made them, when, and what for', 'من صنعهما ومتى ولماذا']),
  d('syntax', 'write', ['Syntax', 'القواعد النحوية'], ['Braces and semicolons, or indentation', 'أقواس وفواصل منقوطة أم إزاحة']),
  d('readability', 'write', ['Readability', 'سهولة القراءة'], ['Short text or explicit text', 'نص قصير أم نص صريح']),
  d('typing', 'idea', ['Typing systems', 'أنظمة الأنواع'], ['Checked before running, or while running', 'فحص قبل التشغيل أم أثناءه']),
  d('variables', 'write', ['Variables', 'المتغيرات'], ['Declared with a type, or just named', 'تصريح بالنوع أم اسم فقط']),
  d('data-types', 'write', ['Data types', 'أنواع البيانات'], ['Fixed-size primitives, or objects for everything', 'أنواع أولية بحجم ثابت أم كائنات لكل شيء']),
  d('memory', 'run', ['Memory management', 'إدارة الذاكرة'], ['Who cleans up, and when', 'من ينظّف ومتى']),
  d('compilation', 'run', ['Compilation and execution', 'الترجمة والتنفيذ'], ['Two commands or one', 'أمران أم أمر واحد']),
  d('runtime', 'run', ['JVM and Python runtime', 'JVM وبيئة تشغيل بايثون'], ['The program under your program', 'البرنامج الذي يعمل تحت برنامجك']),
  d('oop', 'object', ['Object-oriented programming', 'البرمجة كائنية التوجه'], ['Required frame, or one option of several', 'إطار إلزامي أم خيار من عدة خيارات']),
  d('functions', 'write', ['Functions and methods', 'الدوال'], ['Inside a class, or anywhere', 'داخل صنف أم في أي مكان']),
  d('classes', 'object', ['Classes and objects', 'الأصناف والكائنات'], ['Fields, constructors, self and this', 'الحقول والمنشئات وself وthis']),
  d('inheritance', 'object', ['Inheritance', 'الوراثة'], ['One parent plus interfaces, or several parents', 'أب واحد مع واجهات أم عدة آباء']),
  d('exceptions', 'object', ['Exception handling', 'معالجة الاستثناءات'], ['Errors you must declare', 'أخطاء يجب التصريح بها']),
  d('structures', 'write', ['Data structures', 'هياكل البيانات'], ['Built into the syntax, or library classes', 'مدمجة في اللغة أم أصناف من المكتبة']),
  d('libraries', 'use', ['Libraries', 'المكتبات'], ['What comes in the box, and what you add', 'ما يأتي جاهزًا وما تضيفه']),
  d('performance', 'run', ['Performance', 'الأداء'], ['Why “Java is faster” is only half a sentence', 'لماذا «جافا أسرع» نصف جملة فقط']),
  d('dev-speed', 'use', ['Development speed', 'سرعة التطوير'], ['The first week and the fifth year', 'الأسبوع الأول والسنة الخامسة']),
  d('ecosystem', 'use', ['Ecosystem', 'المنظومة'], ['Build tools, package indexes and communities', 'أدوات البناء ومستودعات الحزم والمجتمعات']),
  d('ai', 'use', ['AI and machine learning', 'الذكاء الاصطناعي وتعلم الآلة'], ['Where models are trained and where they run', 'أين تُدرَّب النماذج وأين تعمل']),
  d('backend', 'use', ['Backend development', 'تطوير الواجهات الخلفية'], ['Spring Boot, Django, FastAPI', 'Spring Boot وDjango وFastAPI']),
  d('enterprise', 'use', ['Enterprise applications', 'تطبيقات المؤسسات'], ['Large teams and long lives', 'فرق كبيرة وأعمار طويلة']),
  d('automation', 'use', ['Automation', 'الأتمتة'], ['Small scripts that save hours', 'برامج صغيرة توفّر ساعات']),
  d('scalability', 'use', ['Scalability', 'قابلية التوسع'], ['More users, more code, more people', 'مستخدمون أكثر وشيفرة أكثر وفريق أكبر']),
  d('learning', 'use', ['Learning curve', 'منحنى التعلم'], ['The first hour and the first year', 'الساعة الأولى والسنة الأولى']),
  d('jobs', 'use', ['Job opportunities and common use cases', 'فرص العمل والاستخدامات الشائعة'], ['What people are hired to build', 'ما الذي يُوظَّف الناس لبنائه']),
];
