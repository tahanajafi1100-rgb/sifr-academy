import { like, p, py, text, tip } from '../dsl.ts';
import type { ProjectBody } from './index.ts';
import { step, whole } from './kit.ts';

const body: ProjectBody = {
  what: ['A contact book that keeps everything in a file. You close the program, start it again tomorrow, and everything is still there. That sounds simple, but three things can go wrong: the file does not exist yet, it is damaged, or the program is interrupted in the middle of saving. Yours will survive all three.', 'دفتر عناوين يحفظ كل شيء في ملف. تغلق البرنامج وتشغّله غدًا فتجد كل شيء في مكانه. يبدو ذلك بسيطًا، لكن ثلاثة أمور قد تسوء: ألا يكون الملف موجودًا بعد، أو أن يكون تالفًا، أو أن ينقطع البرنامج في منتصف الحفظ. وسينجو برنامجك من الثلاثة كلها.'],
  needs: [
    ['Contacts with a name and a number can be added, found and removed.', 'يمكن إضافة جهات اتصال باسم ورقم والبحث عنها وحذفها.'],
    ['Everything is in one text file that people can read, too.', 'كل شيء في ملف نصي واحد يستطيع الناس قراءته أيضًا.'],
    ['Every change is saved at once, not only when the program ends.', 'يُحفظ كل تغيير فورًا لا عند انتهاء البرنامج فقط.'],
    ['A missing file means an empty contact book, not an error.', 'الملف غير الموجود يعني دفترًا فارغًا لا خطأ.'],
    ['A damaged file is reported and kept. It is never silently overwritten.', 'يُبلَّغ عن الملف التالف ويُحتفظ به، ولا يُستبدل أبدًا بصمت.'],
  ],
  before: { python: ['py-files', 'py-json-testing', 'py-errors', 'py-try', 'py-classes'] },
  steps: [
    step(['Choose a form for the file', 'اختر شكل الملف'],
      p('A file contains text, but your program has a dictionary. Something has to translate between the two. JSON is made for this: it looks almost like Python, every language can read it, and you can open it in a text editor.', 'يحتوي الملف على نص بينما لدى برنامجك قاموس، ولا بد من مترجم بينهما. وقد صُنعت JSON لذلك: شكلها قريب من بايثون، وتستطيع كل لغة قراءتها، ويمكنك فتحها في محرر نصوص.'),
      py(`
import json

contacts = {"Lina": "555 0101", "Omar": "555 0102"}

text = json.dumps(contacts, indent=2)
print(text)
print(json.loads(text) == contacts)

print(json.dumps("عمر"))
print(json.dumps("عمر", ensure_ascii=False))
`, '{\n  "Lina": "555 0101",\n  "Omar": "555 0102"\n}\nTrue\n"\\u0639\\u0645\\u0631"\n"عمر"', { notes: { 5: ['`dumps`: from the dictionary to text. `indent=2` spreads it over several lines.', '‏`dumps`: من القاموس إلى نص. وتوزعه `indent=2` على عدة أسطر.'], 7: ['`loads`: back again. Going there and back must change nothing.', '‏`loads`: طريق العودة. ويجب ألا يغيّر الذهاب والإياب شيئًا.'], 10: ['Without this setting, Arabic letters are stored as codes. That is correct, but no longer readable for people.', 'من دون هذا الإعداد تُحفظ الحروف العربية كرموز. وهذا صحيح لكنه لا يعود مقروءًا للناس.'] } }),
    ),
    step(['Write and read it back', 'اكتب ثم اقرأ'],
      p('`pathlib` does both in one line each. What matters is `encoding="utf-8"`, in both directions. Up to Python 3.14, Windows otherwise uses an older encoding that does not know all letters.', 'تنجز `pathlib` كلا الأمرين بسطر لكل منهما. والمهم هو `encoding="utf-8"` في الاتجاهين. فمن دونها يستخدم ويندوز حتى Python 3.14 ترميزًا أقدم لا يعرف كل الحروف.'),
      py(`
import json
from pathlib import Path

path = Path("contacts.json")
print(path.exists())

path.write_text(json.dumps({"Lina": "555 0101"}), encoding="utf-8")
print(path.exists())
print(json.loads(path.read_text(encoding="utf-8")))
`, "False\nTrue\n{'Lina': '555 0101'}"),
      tip('On this page every run starts in a folder of its own, which afterwards is emptied. On your own computer the file stays next to your program. Try it there: run it twice, and the first line prints `True` the second time.', 'في هذه الصفحة يبدأ كل تشغيل في مجلد خاص به يُفرَّغ بعد ذلك. أما على حاسوبك فيبقى الملف بجانب برنامجك. جرّب ذلك هناك: شغّله مرتين فيطبع السطر الأول `True` في المرة الثانية.'),
    ),
    step(['Expect a missing or a damaged file', 'توقّع ملفًا مفقودًا أو تالفًا'],
      p('On the very first start there is no file. That is normal and not an error. A damaged file is something else: somebody typed into it, or the disk was full. The worst reaction would be to begin with an empty book, because the next save would destroy what could still have been rescued. So the program moves the file aside and says so.', 'عند أول تشغيل لا يوجد ملف، وهذا طبيعي وليس خطأ. أما الملف التالف فأمر آخر: كتب أحدهم فيه أو امتلأ القرص. وأسوأ تصرف هو البدء بدفتر فارغ، لأن الحفظ التالي سيمحو ما كان يمكن إنقاذه. لذلك ينقل البرنامج الملف جانبًا ويخبرك بذلك.'),
      py(`
import json
from pathlib import Path

def load(path):
    if not path.exists():
        return {}
    try:
        return json.loads(path.read_text(encoding="utf-8"))
    except ValueError:
        aside = path.with_suffix(".damaged")
        path.replace(aside)
        print(f"{path} cannot be read. It was kept as {aside}.")
        return {}

print(load(Path("missing.json")))
print(load(Path("good.json")))
print(load(Path("cut.json")))
print(sorted(file.name for file in Path().iterdir()))
`, "{}\n{'Lina': '555 0101'}\ncut.json cannot be read. It was kept as cut.damaged.\n{}\n['cut.damaged', 'good.json']", {
        files: { 'good.json': '{\n  "Lina": "555 0101"\n}\n', 'cut.json': '{\n  "Lina": "555 01' },
        notes: { 9: ['Covers both cases: bytes that are not proper text, and text that is not proper JSON. Both errors are kinds of `ValueError`.', 'يغطي الحالتين: بايتات ليست نصًا سليمًا، ونصًا ليس JSON سليمًا. وكلا الخطأين نوع من `ValueError`.'], 10: ['The same name with another ending: cut.json becomes cut.damaged.', 'الاسم نفسه بنهاية مختلفة: يصبح cut.json هكذا cut.damaged.'], 11: ['Renames the file. The content is not touched.', 'يعيد تسمية الملف دون لمس محتواه.'] },
      }),
    ),
    step(['Save without risk', 'احفظ دون مخاطرة'],
      p('`write_text` first empties the file and then writes. If the power fails in between, the old data is gone and the new data is not there yet. The way out: write the new version **next to** the old one, and swap the two only when it is complete.', 'تفرّغ `write_text` الملف أولًا ثم تكتب. وإذا انقطعت الكهرباء بينهما فقد ضاعت البيانات القديمة ولم تصل الجديدة بعد. والمخرج: اكتب النسخة الجديدة **بجانب** القديمة ولا تبدّل بينهما إلا بعد اكتمالها.'),
      like('You do not tear up your old contract before the new one is signed.', 'لا تمزق عقدك القديم قبل توقيع الجديد.'),
      py(`
import json
from pathlib import Path

def save(path, contacts):
    text = json.dumps(contacts, ensure_ascii=False, indent=2)
    new = path.with_suffix(".new")
    new.write_text(text, encoding="utf-8")
    new.replace(path)

path = Path("contacts.json")
save(path, {"Lina": "555 0101"})
save(path, {"Lina": "555 0101", "Omar": "555 0102"})

print(path.read_text(encoding="utf-8"))
print([file.name for file in Path().iterdir()])
`, '{\n  "Lina": "555 0101",\n  "Omar": "555 0102"\n}\n[\'contacts.json\']', { notes: { 5: ['First to text. If this goes wrong, no file has been touched yet.', 'التحويل إلى نص أولًا. فإذا فشل لم يُلمس أي ملف بعد.'], 8: ['The new file takes the place of the old one. Until this line, the old one was complete and valid.', 'يأخذ الملف الجديد مكان القديم. وحتى هذا السطر كان القديم كاملًا وصالحًا.'] } }),
    ),
    step(['Let the class do the saving', 'دع الصنف يتولى الحفظ'],
      p('Who guarantees that no change is forgotten? The class. The dictionary belongs to it alone, and every method that changes something also saves. The part with the commands does not know that a file exists at all.', 'من يضمن ألا يُنسى أي تغيير؟ الصنف. فالقاموس له وحده، وكل دالة تغيّر شيئًا تحفظه أيضًا. أما جزء الأوامر فلا يعرف أصلًا أن هناك ملفًا.'),
      p('Before the program below was started, this file from an earlier run already lay next to it:', 'قبل تشغيل البرنامج في الأسفل كان هذا الملف من تشغيل سابق موجودًا بجانبه:'),
      text('{\n  "Omar": "555 0102",\n  "Sara": "555 0103"\n}', 'contacts.json'),
      p('Go through the dialogue below the program with it. The names appear, although nobody has typed them in this run.', 'تتبع الحوار أسفل البرنامج مع هذا الملف. ستظهر الأسماء مع أن أحدًا لم يكتبها في هذا التشغيل.'),
    ),
  ],
  code: {
    python: whole(`
import json
from pathlib import Path

HELP = "Commands: add NAME NUMBER, find WORD, remove NAME, file, quit"


class ContactBook:
    def __init__(self, path):
        self._path = path
        self._contacts = self._load()

    def __len__(self):
        return len(self._contacts)

    def put(self, name, number):
        self._contacts[name] = number
        self._save()

    def remove(self, name):
        if name not in self._contacts:
            return False
        del self._contacts[name]
        self._save()
        return True

    def find(self, word=""):
        return [(name, self._contacts[name]) for name in sorted(self._contacts)
                if word.lower() in name.lower()]

    def _load(self):
        if not self._path.exists():
            return {}
        try:
            return json.loads(self._path.read_text(encoding="utf-8"))
        except ValueError:
            aside = self._path.with_suffix(".damaged")
            self._path.replace(aside)
            print(f"{self._path} cannot be read. It was kept as {aside}.")
            return {}

    def _save(self):
        text = json.dumps(self._contacts, ensure_ascii=False, indent=2)
        new = self._path.with_suffix(".new")
        new.write_text(text, encoding="utf-8")
        new.replace(self._path)


path = Path("contacts.json")
book = ContactBook(path)
print(f"{len(book)} contacts found in {path}.")
print(HELP)

while True:
    command, _, rest = input("> ").strip().partition(" ")
    if command == "add":
        name, _, number = rest.partition(" ")
        if name and number:
            book.put(name, number)
            print("Saved.")
        else:
            print("Please type: add NAME NUMBER")
    elif command == "find":
        for name, number in book.find(rest):
            print(f"{name:<8} {number}")
    elif command == "remove":
        print("Removed and saved." if book.remove(rest) else "There is no such contact.")
    elif command == "file":
        print(path.read_text(encoding="utf-8") if path.exists() else "No file yet.")
    elif command == "quit":
        break
    else:
        print(HELP)
`, `
2 contacts found in contacts.json.
Commands: add NAME NUMBER, find WORD, remove NAME, file, quit
> ‹find›
Omar     555 0102
Sara     555 0103
> ‹add Lina 555 0101›
Saved.
> ‹add Nour›
Please type: add NAME NUMBER
> ‹remove Omar›
Removed and saved.
> ‹remove Omar›
There is no such contact.
> ‹file›
{
  "Sara": "555 0103",
  "Lina": "555 0101"
}
> ‹quit›`, {
      10: ['Creating the book loads the file. After this line it is ready to use.', 'إنشاء الدفتر يحمّل الملف، وبعد هذا السطر يكون جاهزًا للاستخدام.'],
      12: ['Makes `len(book)` possible, as with a list.', 'يجعل `len(book)` ممكنة كما مع القائمة.'],
      17: ['Every method that changes something ends with saving. Nobody can forget it.', 'كل دالة تغيّر شيئًا تنتهي بالحفظ، فلا يمكن لأحد أن ينساه.'],
      26: ['Without a word, the empty text applies, and it is contained in every name. So `find` alone shows everybody.', 'من دون كلمة يُستخدم النص الفارغ، وهو موجود في كل اسم. لذلك يعرض `find` وحده الجميع.'],
      35: ['Text that is not JSON as well as bytes that are not text.', 'نص ليس JSON وكذلك بايتات ليست نصًا.'],
      41: ['In this order: to text, write next to the old file, and only then swap.', 'بالترتيب: إلى نص، ثم كتابة بجانب القديم، ثم التبديل فقط بعد ذلك.'],
      54: ['`partition` cuts at the first space and always returns three parts. If there is no space, the last two are empty. So this line cannot fail.', 'تقطع `partition` عند أول مسافة وتعيد دائمًا ثلاثة أجزاء. وإذا لم توجد مسافة كان الجزآن الأخيران فارغين، فلا يمكن أن يفشل هذا السطر.'],
      57: ['An empty text counts as false. So this asks: are both there?', 'يُعد النص الفارغ خطأ، فالسؤال هنا: هل كلاهما موجود؟'],
      68: ['Shows what is really on the disk, not what the program believes.', 'يعرض ما هو موجود فعلًا على القرص لا ما يظنه البرنامج.'],
    }, { stdin: ['find', 'add Lina 555 0101', 'add Nour', 'remove Omar', 'remove Omar', 'file', 'quit'], files: { 'contacts.json': '{\n  "Omar": "555 0102",\n  "Sara": "555 0103"\n}\n' } }),
  },
  mistakes: [
    [['Saving only at `quit`. After a crash, everything since the start is lost.', 'الحفظ عند `quit` فقط. فبعد أي انهيار يضيع كل ما كُتب منذ البداية.'], ['Save after every change. For a small file this takes no noticeable time.', 'احفظ بعد كل تغيير. ولا يستغرق ذلك وقتًا ملحوظًا مع ملف صغير.']],
    [['Catching every error while loading and simply continuing with an empty book. The next save then wipes out all contacts.', 'التقاط كل خطأ عند التحميل ثم المتابعة بدفتر فارغ. فيمحو الحفظ التالي كل جهات الاتصال.'], ['Move the damaged file aside before you go on.', 'انقل الملف التالف جانبًا قبل المتابعة.']],
    [['Storing phone numbers as `int`. A leading zero disappears, and `+` is not possible at all.', 'تخزين أرقام الهاتف كـ `int`. فيختفي الصفر في البداية ولا يمكن كتابة `+` أصلًا.'], ['Whatever you do not calculate with is text.', 'كل ما لا تحسب به فهو نص.']],
  ],
  more: [
    ['Several details for each contact, for example an e-mail address. What does your program do with files from the old version?', 'عدة بيانات لكل جهة اتصال كعنوان بريد. وماذا يفعل برنامجك بملفات النسخة القديمة؟'],
    ['A file can be proper JSON and still not be a contact book, for example `[1, 2]`. Check that while loading.', 'قد يكون الملف JSON سليمًا دون أن يكون دفتر عناوين، مثل `[1, 2]`. افحص ذلك عند التحميل.'],
    ['Keep the last three versions as backups.', 'احتفظ بآخر ثلاث نسخ كنسخ احتياطية.'],
    ['Move the class into its own file and write tests for a missing, a damaged and a healthy file.', 'انقل الصنف إلى ملف خاص به واكتب اختبارات لملف مفقود وآخر تالف وثالث سليم.'],
  ],
  src: ['py-json', 'py-pathlib', 'py-io', 'py-errors-doc'],
};
export default body;
