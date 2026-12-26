/** Light list of the projects. Each project's text and code is its own file, loaded when opened. */
import type { Block, Loc, ProgLang } from '../dsl.ts';

export type Level = 'beginner' | 'intermediate' | 'advanced';
export interface ProjectMeta {
  id: string;
  level: Level;
  langs: ProgLang[];
  title: Loc;
  sub: Loc;
  hours: number;
}
export interface ProjectCode {
  code: string;
  out: string;
  stdin?: string[];
  files?: Record<string, string>;
  /** explanations by line number */
  notes: Record<number, Loc>;
  norun?: Loc;
}
export interface ProjectBody {
  what: Loc;
  needs: Loc[];
  /** lessons to read first */
  before: Partial<Record<ProgLang, string[]>>;
  steps: { t: Loc; blocks: Block[]; only?: ProgLang }[];
  code: Partial<Record<ProgLang, ProjectCode>>;
  mistakes: [wrong: Loc, right: Loc][];
  more: Loc[];
  src: string[];
}

export const LEVELS: { id: Level; t: Loc; sub: Loc }[] = [
  { id: 'beginner', t: ['Beginner', 'مبتدئ'], sub: ['Variables, conditions, loops and your first functions.', 'المتغيرات والشروط والحلقات وأولى دوالك.'] },
  { id: 'intermediate', t: ['Intermediate', 'متوسط'], sub: ['Functions, lists, dictionaries and classes.', 'الدوال والقوائم والقواميس والأصناف.'] },
  { id: 'advanced', t: ['Advanced foundations', 'أساسيات متقدمة'], sub: ['Files, object design, data and a model that learns.', 'الملفات وتصميم الكائنات والبيانات ونموذج يتعلم.'] },
];
const p = (id: string, level: Level, langs: ProgLang[], hours: number, title: Loc, sub: Loc): ProjectMeta => ({ id, level, langs, hours, title, sub });

export const PROJECT_INDEX: ProjectMeta[] = [
  p('calculator', 'beginner', ['python', 'java'], 1, ['Calculator', 'آلة حاسبة'], ['Two numbers, one operation, and no crash when someone divides by zero.', 'عددان وعملية واحدة، ولا انهيار عندما يقسم أحد على صفر.']),
  p('guessing', 'beginner', ['python', 'java'], 1, ['Number guessing game', 'لعبة تخمين العدد'], ['The computer thinks of a number and answers “higher” or “lower”.', 'يفكر الحاسوب في عدد ويجيبك «أكبر» أو «أصغر».']),
  p('grades', 'beginner', ['python', 'java'], 1, ['Simple grade calculator', 'حاسبة الدرجات'], ['Average, best, worst and a final grade from any number of scores.', 'المتوسط والأعلى والأدنى والتقدير النهائي من أي عدد من الدرجات.']),
  p('converter', 'beginner', ['python', 'java'], 1, ['Unit converter', 'محوّل الوحدات'], ['Kilometres to miles, Celsius to Fahrenheit, and a clean way to add more.', 'كيلومترات إلى أميال ومئوية إلى فهرنهايت، وطريقة نظيفة لإضافة المزيد.']),
  p('students', 'intermediate', ['python', 'java'], 3, ['Student management system', 'نظام إدارة الطلاب'], ['Add, search, update and remove students from a menu.', 'إضافة الطلاب والبحث عنهم وتعديلهم وحذفهم من قائمة أوامر.']),
  p('library', 'intermediate', ['java', 'python'], 3, ['Library management system', 'نظام إدارة المكتبة'], ['Books, members and loans that follow rules.', 'كتب وأعضاء وإعارات تخضع لقواعد.']),
  p('expenses', 'intermediate', ['python'], 3, ['Expense tracker', 'متتبّع المصروفات'], ['Record what you spend and see where it goes, by category.', 'سجّل ما تنفقه وشاهد أين يذهب حسب الفئة.']),
  p('quiz', 'intermediate', ['python', 'java'], 2, ['Quiz application', 'تطبيق اختبارات'], ['Questions as data, so new ones need no new code.', 'الأسئلة بيانات، فلا تحتاج الأسئلة الجديدة إلى شيفرة جديدة.']),
  p('file-manager', 'advanced', ['python'], 4, ['File-based data manager', 'مدير بيانات يعتمد على الملفات'], ['A contact book that is still there after you close it.', 'دفتر عناوين يبقى محفوظًا بعد إغلاقه.']),
  p('bank', 'advanced', ['java', 'python'], 4, ['Object-oriented banking simulation', 'محاكاة مصرف كائنية التوجه'], ['Accounts that protect their own balance, with two kinds that behave differently.', 'حسابات تحمي رصيدها بنفسها، ونوعان منها يتصرفان بشكل مختلف.']),
  p('analysis', 'advanced', ['python'], 4, ['Basic data analysis', 'تحليل بيانات أساسي'], ['Read a table, clean it, and answer real questions about it.', 'اقرأ جدولًا ونظّفه وأجب عن أسئلة حقيقية حوله.']),
  p('ml', 'advanced', ['python'], 5, ['Simple machine learning', 'تعلم آلة بسيط'], ['Train a classifier from scratch, test it honestly, then do it again with scikit-learn.', 'درّب مصنّفًا من الصفر واختبره بنزاهة، ثم أعد ذلك باستخدام scikit-learn.']),
];

export const projectById = (id: string): ProjectMeta | undefined => PROJECT_INDEX.find((x) => x.id === id);
