# Sifr Academy · أكاديمية صِفر

An interactive school that teaches programming from absolute zero, in English and Arabic, with Python and Java side by side. Learners watch code run line by line, solve exercises that explain every answer, write real programs in the browser and build twelve projects.

It is a static site. There is no server, no database, no account and no tracking. What a learner does stays in their own browser.

*Sifr* (صِفر) is the Arabic word for zero: the place where every learner here starts. Each lesson is a bit that turns from 0 to 1.

[بالعربية ↓](#بالعربية)

- [Start it on your computer](#start-it-on-your-computer)
- [Put it on GitHub](#put-it-on-github)
- [Publish it with GitHub Pages](#publish-it-with-github-pages)
- [What is in it](#what-is-in-it)
- [What needs an outside service](#what-needs-an-outside-service)
  - [Running real Java](#running-real-java)
  - [Adding cloud sync](#adding-cloud-sync)
- [Checks](#checks)
- [Where things are](#where-things-are)
- [Changing the content](#changing-the-content)
- [If something goes wrong](#if-something-goes-wrong)
- [Licences](#licences)

## Start it on your computer

You need [Node.js](https://nodejs.org) 22.18 or newer. The project was built and tested with Node.js 26.

Open a terminal in the project folder. (Windows 11: right-click an empty place inside the folder and choose **Open in Terminal**.)

```sh
npm ci          # once: downloads the libraries, exactly the versions the project was tested with
npm run dev     # starts the site and shows its address, usually http://localhost:5173
```

The page updates by itself when you change a file. Press `Ctrl + C` in the terminal to stop.

| Command | What it does |
| --- | --- |
| `npm run dev` | Starts the site for working on it |
| `npm run build` | Checks the types and writes the finished site to `dist/` |
| `npm run preview` | Shows the finished site from `dist/` |
| `npm test` | Runs the automatic tests |

## Put it on GitHub

The project has more than 150 files and a folder whose name begins with a dot (`.github`). The upload page of github.com takes 100 files at a time and hidden folders are easily left behind, so use one of these two ways.

### With GitHub Desktop, without commands

1. Install [GitHub Desktop](https://desktop.github.com) and sign in.
2. Choose **File > Add local repository** and select the project folder. Git does not know the folder yet, so a message appears: “This directory does not appear to be a Git repository”. Click **create a repository** in that message and confirm.
3. Click **Publish repository**. Clear the box **Keep this code private**: with a free account, GitHub Pages needs a public repository.

### With Git in the terminal

Create an empty repository on github.com first: no README, no licence, no .gitignore. Then, in the project folder:

```sh
git init -b main
git add .
git commit -m "First version"
git remote add origin https://github.com/YOUR-NAME/sifr-academy.git
git push -u origin main
```

## Publish it with GitHub Pages

The workflow in `.github/workflows/deploy.yml` tests, builds and publishes the site. You only switch Pages on, once:

1. In the repository, open **Settings > Pages**.
2. Under **Build and deployment**, set **Source** to **GitHub Actions**.
3. Open the **Actions** tab, choose **Deploy to GitHub Pages**, and click **Run workflow**. (The run that started with your first upload may have failed, because Pages was still off.)

When the run is finished, the site is at `https://YOUR-NAME.github.io/sifr-academy/`. From then on, every push to `main` publishes the new version.

**The address needs no setting in the code.** The workflow asks GitHub for the path of the site (`/sifr-academy`, or nothing for a user site or a domain of your own) and hands it to Vite as `BASE_PATH`. `vite.config.ts` turns that into the base path. If you rename the repository, run the workflow again.

**Another host** works too. Run `npm run build` and upload the contents of `dist/`. Without `BASE_PATH`, all addresses in the build are relative, so the site runs in any folder of any web server.

## What is in it

**Three paths, 93 lessons**

- *Fundamentals*, 18 lessons, before any syntax: computer, hardware and software, program, programming language, source code, algorithm, compiler, interpreter, machine code, binary, memory, variable, data, input and output, bug, debugging, development environment, runtime. Each has a plain definition, a comparison from daily life and where that comparison ends, how it really works, a visual to operate, an example, an exercise and a knowledge check.
- *Python*, 39 lessons in 14 modules, from the first `print` to files, classes, testing, data analysis and machine learning. 7 of them are optional and marked as such.
- *Java*, 36 lessons in 13 modules, from the JVM to collections, generics, streams, JUnit, Spring Boot, Android and enterprise systems. 6 of them are optional.

**Practice**

- 128 exercises inside the lessons, 249 questions in the knowledge checks and 24 programming tasks in the playground: multiple choice, predict the output, complete the code, find the error, put in order and sort into groups by drag and drop, write the code. Every answer explains why it is right or wrong.
- A step player that shows each line, variable, object, method call and output of a program, forwards and backwards.
- 48 visuals to operate, among them the processor cycle, memory, loops, call stack, objects, Java from source to JVM, Python from source to bytecode, and a small neural network that recognises what you draw.
- 12 projects with requirements, steps, complete code, common mistakes and extension ideas. 8 of them exist in both languages.

**Java and Python compared**

- 19 tasks solved in both languages, shown side by side or one at a time, with explanations that belong to both versions.
- 26 dimensions from syntax to career paths, with filters, sources and the exceptions that short answers leave out.

**Playground**

- Python: real CPython 3.14, compiled to WebAssembly ([Pyodide](https://pyodide.org)), running inside the browser tab. It reads input, explains error messages, draws charts and can be stopped.
- Java: a step tracer written for this site. It parses the code, checks the types and carries out each statement, so its results come from the learner's code. It is not a Java compiler and not a JVM, and the page says so. It covers the language taught here, tells the learner when something is outside its reach, and links to the [dev.java playground](https://dev.java/playground/), which runs real Java.

**Around it**

- English and Arabic throughout, with a real right-to-left layout. Code stays left-to-right.
- Search across lessons, 106 terms, comparisons and projects, with filters. `Ctrl + K` opens it anywhere.
- A dashboard with progress, scores, bookmarks, notes and learning days, plus export and import as a file. The code that learners write in the playground and in the exercises is kept in the browser as well.
- Made for keyboard and touch as well as the mouse: nothing depends on dragging, every control has a name for screen readers, and “reduce motion” is respected. A double click never takes back what the first click did. “Back” and a reload lead to the place on the page where the reader was.
- 115 sources, most of them official documentation. Every lesson names its own.

## What needs an outside service

Nothing is required. Three things can use one:

| Feature | What it uses | Without it |
| --- | --- | --- |
| NumPy, pandas, Matplotlib and scikit-learn in Python programs | The public package server of Pyodide (`cdn.jsdelivr.net`). No account, no key. Fetched only when a program imports one of them. | Everything else in Python still runs. The Python runtime itself is part of the site. |
| Java on a real JVM inside the playground | A Java server that you run | The step tracer and the link to dev.java |
| The same progress on several devices | A login and a database, for example Supabase | Progress is kept in the browser. The dashboard can export it to a file and import it elsewhere. |

### Running real Java

A browser cannot start a JVM, so real Java needs a server. If you have one, give its address to the build and the playground shows an extra button, **Run on a real JVM**.

The page sends a `POST` request and expects JSON back:

```
request    { "code": "public class Main { … }", "stdin": "first line\nsecond line" }
response   { "output": "everything the program printed, or the compiler's messages" }
```

`stdin` holds the lines that the learner typed for the step tracer, or the input that belongs to the chosen exercise.

- On GitHub: **Settings > Secrets and variables > Actions > Variables**, a variable named `JAVA_RUNNER_URL`.
- On your computer: a file `.env.local` with the line `VITE_JAVA_RUNNER_URL=https://…`

The address must begin with `https://`. (`http://localhost` is accepted for trying it out.)

**The address is public**, because it becomes part of the page. Never put a password or an API key in it or in any other `VITE_` variable. If your Java service needs a key, put a small server of your own in between, and keep the key there. That server also has to

- run every program in a sandbox without network access, with limits for time, memory, processes and output,
- limit how often one visitor may use it,
- allow requests from your site's origin (CORS), including the header `content-type`.

### Adding cloud sync

All progress goes through one file, `src/lib/store.ts`. It keeps a single JSON document in `localStorage` and can keep a second copy anywhere you like. (The code in the editors is kept beside it, one entry per program, and is not part of that document.) A copy is anything with these two functions:

```ts
interface SyncTarget {
  pull(): Promise<Progress | null>;   // the saved copy, or null if there is none yet
  push(p: Progress): Promise<void>;   // save this copy
}
```

`connectSync(target)` merges both copies, so nothing done on either device is lost, and saves every later change a second or two after it happens. If the saved copy cannot be read, it fails and changes nothing, so call it again later.

An example with [Supabase](https://supabase.com). First a table in which everybody can reach only their own row:

```sql
create table progress (
  user_id uuid primary key references auth.users on delete cascade,
  data jsonb not null
);
alter table progress enable row level security;
revoke all on table progress from anon, authenticated;
grant select, insert, update on table progress to authenticated;

create policy "read own"   on progress for select to authenticated using ((select auth.uid()) = user_id);
create policy "create own" on progress for insert to authenticated with check ((select auth.uid()) = user_id);
create policy "change own" on progress for update to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
```

Then `npm install @supabase/supabase-js` and a new file `src/lib/cloud.ts`:

```ts
import { createClient } from '@supabase/supabase-js';
import { connectSync, parseProgress } from './store.ts';

// Both values are public. Never use a secret or service_role key here.
const supabase = createClient(import.meta.env.VITE_SUPABASE_URL, import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY);

/** Step 1: sends a code by e-mail. (In the Supabase e-mail templates, use {{ .Token }} instead of the link.) */
export const sendCode = (email: string) => supabase.auth.signInWithOtp({ email });

/** Step 2: the learner types the code, and from then on both copies are kept the same. */
export async function signIn(email: string, token: string) {
  const { data, error } = await supabase.auth.verifyOtp({ email, token, type: 'email' });
  if (error) throw error;
  await start(data.user!.id);
}

/** Call this once when the site starts, for learners who are signed in already. */
export async function resume() {
  const { data } = await supabase.auth.getSession();
  if (data.session) await start(data.session.user.id);
}

const start = (user_id: string) =>
  connectSync({
    async pull() {
      const { data, error } = await supabase.from('progress').select('data').eq('user_id', user_id).maybeSingle();
      if (error) throw error;
      return data ? parseProgress(data.data) : null;
    },
    async push(p) {
      const { error } = await supabase.from('progress').upsert({ user_id, data: p }, { onConflict: 'user_id' });
      if (error) throw error;
    },
  });
```

What is left is a small form that calls `sendCode` and `signIn`, a call to `resume()` in `src/main.tsx`, and a new sentence on the dashboard, which currently says that nothing leaves the browser.

## Checks

`npm test` needs nothing but Node.js and also runs before every deployment. It checks that every lesson is complete in both languages, that every internal link and exercise is valid, that search and stored progress work, that no program can block the page for good, and that the Java tracer still behaves like the JDK, whose results are recorded in `tests/java-expected.json`.

The other checks need more tools. Run them after changing programs in the lessons.

| Command | What it checks | Needs |
| --- | --- | --- |
| `npm run samples:java` | Runs all 354 Java programs of the site with the JDK and with the tracer, and compares both with the output the site shows | JDK 25 as `java` |
| `npm run samples:python` | Runs all 413 Python programs and compares their output. Programs that need NumPy and similar libraries are skipped if those are not installed | Python 3.14 as `python` |
| `npm run traces` | Records the step-by-step runs shown in the Python lessons again | Python 3.14 |
| `npm run test:python` | Tests the part that runs Python code, and the bytecode shown in the diagrams | Python 3.14, JDK 25 |
| `npm run links` | Opens every outside link and reports dead ones | Internet |
| `npm run words` | Renews the list of commands that the search uses. `npm test` tells you when it is out of date | |

## Where things are

```
src/
  content/      all texts, exercises and programs
    catalog.ts    the table of contents: modules, lessons, topics
    dsl.ts        the building blocks of a lesson
    fundamentals/ python/ java/     one file per module
    projects/ compare/              projects, comparison tasks and dimensions
    playground.ts glossary.ts references.ts
  engine/       runs code
    java/         the step tracer: lexer, parser, type checker, interpreter, library
    python/       the Python side of Pyodide, and the explanations of its error messages
  learn/        code blocks, step player, editor, all exercise types
  visuals/      the diagrams
  pages/        one file per page
  home/ three/  the parts of the home page
  lib/          stored progress, language, search, highlighting, keyboard focus, double clicks, places on a page
  ui/ app/      buttons, dialogs, navigation, routes
scripts/        the checks from the table above
tests/          the automatic tests
```

Built with React, TypeScript, Vite, Tailwind CSS, Motion, Three.js, CodeMirror, Pyodide and Lucide. Heavy parts are fetched when they are needed: a lesson loads its own module, the editor only where code is written, and Python only when it runs for the first time.

## Changing the content

Every text is a pair: first English, then Arabic. TypeScript refuses a pair with one side missing.

```ts
p('A [[variable|variable]] is a **named place** for a value.', '[[variable|المتغيّر]] مكان **له اسم** يحمل قيمة.'),
py(`
age = 20
print(age)
`, '20'),
```

- Inside a text: `` `code` ``, `**bold**`, `[[glossary-id|word]]` for an explained term, `[text](https://…)` for a link.
- Inside Arabic sentences, sums such as `25 / 2` and names such as `print()` stay readable from left to right without extra signs (`src/lib/bidi.ts`). Whatever a program prints belongs in backticks.
- To add a lesson, list it in `src/content/catalog.ts` and write its body in the file of its module. The neighbouring lessons show how.
- Then run `npm run words` and `npm test`. The test names everything that is missing.

## If something goes wrong

- **The workflow stops at “Ask GitHub for the address”.** Pages is not switched on. Set **Settings > Pages > Source** to **GitHub Actions** and run the workflow again.
- **`dist/index.html` shows an empty page after a double click.** Browsers do not load modules from the file system. Use `npm run preview`.
- **PowerShell refuses `npm` because “running scripts is disabled on this system”.** Type `npm.cmd` instead of `npm`, for example `npm.cmd ci`, or use the Command Prompt.
- **On Windows, npm reports paths that are too long.** Move the project to a short place such as `C:\code\sifr-academy`.
- **Python does not start in the playground.** The first start downloads about 14 MB. Check the connection, and whether a filter blocks files ending in `.wasm`.
- **Progress is gone.** It belongs to one browser on one device, and private windows forget it. The dashboard can save it to a file.

## Licences

The project has no licence of its own yet. Until you add one, others may read the code on GitHub but not reuse it. To allow that, add a file named `LICENSE`.

The libraries keep their own licences: React, React Router, Vite, Tailwind CSS, Motion, Three.js and CodeMirror (MIT), TypeScript (Apache 2.0), Lucide (ISC), Pyodide (MPL 2.0, source at [github.com/pyodide/pyodide](https://github.com/pyodide/pyodide)). The fonts Geist, Geist Mono and IBM Plex Sans Arabic use the SIL Open Font License 1.1.

Java is a trademark of Oracle, Python a trademark of the Python Software Foundation. Neither is affiliated with this site.

## بالعربية

أكاديمية صِفر موقع تفاعلي يعلّم البرمجة من الصفر بالعربية والإنجليزية، ويقدّم بايثون وجافا جنبًا إلى جنب. الموقع ثابت: لا خادم ولا قاعدة بيانات ولا حساب، وكل ما يفعله المتعلّم يبقى في متصفحه.

**التشغيل على حاسوبك.** ثبّت [Node.js](https://nodejs.org) (الإصدار 22.18 أو أحدث)، ثم افتح الطرفية في مجلد المشروع واكتب ما يلي. (في ويندوز 11: انقر بالزر الأيمن على مكان فارغ داخل المجلد واختر **Open in Terminal**، وإن رفضت PowerShell الأمر `npm` فاكتب `npm.cmd` بدلًا منه.)

```sh
npm ci
npm run dev
```

ثم افتح العنوان الذي يظهر، وهو عادة `http://localhost:5173`.

**الرفع إلى GitHub.** أسهل طريقة بلا أوامر هي [GitHub Desktop](https://desktop.github.com): اختر **File > Add local repository** ثم مجلد المشروع، ووافق على إنشاء مستودع فيه، ثم اضغط **Publish repository** وأزل علامة **Keep this code private**، لأن GitHub Pages يحتاج في الحساب المجاني إلى مستودع عام.

**النشر.** في المستودع افتح **Settings > Pages** واجعل **Source** على **GitHub Actions**. ثم افتح تبويب **Actions**، واختر **Deploy to GitHub Pages** واضغط **Run workflow**. بعد انتهاء العمل تجد الموقع على `https://YOUR-NAME.github.io/sifr-academy/`، وكل تغيير ترفعه بعد ذلك يُنشر تلقائيًا.

بقية التفاصيل في الأقسام الإنجليزية أعلاه: ما يحتاج إلى خدمة خارجية، والفحوص، وترتيب الملفات، وطريقة تعديل المحتوى.
