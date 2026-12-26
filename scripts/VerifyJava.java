import java.io.*;
import java.lang.reflect.*;
import java.net.URI;
import java.nio.charset.StandardCharsets;
import java.nio.file.*;
import java.util.*;
import java.util.concurrent.*;
import javax.tools.*;

/**
 * Compiles and runs every sample with the real JDK.
 *
 *   java scripts/VerifyJava.java <folder>
 *
 * The folder holds N.java and optionally N.in (one typed line per line). For each sample it writes N.out
 * (what was printed, with typed input echoed between ‹ and ›) and N.err (first compiler error or the
 * uncaught exception, empty when all went well). No dependencies, no network.
 */
public class VerifyJava {
    static class Src extends SimpleJavaFileObject {
        final String code;
        Src(String code) { super(URI.create("string:///Main.java"), Kind.SOURCE); this.code = code; }
        @Override public CharSequence getCharContent(boolean ignore) { return code; }
    }
    static class Cls extends SimpleJavaFileObject {
        final ByteArrayOutputStream bytes = new ByteArrayOutputStream();
        Cls(String name) { super(URI.create("mem:///" + name.replace('.', '/') + ".class"), Kind.CLASS); }
        @Override public OutputStream openOutputStream() { return bytes; }
    }
    record Compiled(Map<String, Cls> classes, String error) {}

    /** Uses javac's own printed output, so messages read exactly as they do on the command line. */
    static Compiled compile(JavaCompiler javac, String code) throws IOException {
        var printed = new StringWriter();
        var out = new LinkedHashMap<String, Cls>();
        try (var std = javac.getStandardFileManager(null, Locale.ENGLISH, StandardCharsets.UTF_8)) {
            var fm = new ForwardingJavaFileManager<StandardJavaFileManager>(std) {
                @Override public JavaFileObject getJavaFileForOutput(Location l, String name, JavaFileObject.Kind k, FileObject sib) {
                    var c = new Cls(name);
                    out.put(name, c);
                    return c;
                }
            };
            boolean ok = javac.getTask(printed, fm, null, List.of("-g", "-Xlint:none"), null, List.of(new Src(code))).call();
            if (ok) return new Compiled(out, "");
        }
        var m = java.util.regex.Pattern.compile("Main\\.java:(\\d+): error: ([^\\r\\n]*)").matcher(printed.toString());
        return new Compiled(out, m.find() ? "compile:" + m.group(1) + ":" + m.group(2) : "compile:0:" + printed);
    }
    /** Hands out one typed line per read and echoes it, the way a terminal would. */
    static class Typist extends InputStream {
        final Deque<String> lines;
        byte[] buf = new byte[0];
        int pos = 0;
        Typist(List<String> lines) { this.lines = new ArrayDeque<>(lines); }
        boolean more() {
            if (pos < buf.length) return true;
            String l = lines.poll();
            if (l == null) return false;
            System.out.print("\u2039" + l + "\u203a\n");
            buf = (l + "\n").getBytes(StandardCharsets.UTF_8);
            pos = 0;
            return true;
        }
        @Override public int read() { return more() ? buf[pos++] & 0xff : -1; }
        @Override public int read(byte[] b, int off, int len) {
            if (len == 0) return 0;
            if (!more()) return -1;
            int n = Math.min(len, buf.length - pos);
            System.arraycopy(buf, pos, b, off, n);
            pos += n;
            return n;
        }
        @Override public int available() { return buf.length - pos; }
    }

    static String run(Map<String, Cls> classes) throws Exception {
        var loader = new ClassLoader(VerifyJava.class.getClassLoader()) {
            @Override protected Class<?> findClass(String n) throws ClassNotFoundException {
                var c = classes.get(n);
                if (c == null) throw new ClassNotFoundException(n);
                byte[] b = c.bytes.toByteArray();
                return defineClass(n, b, 0, b.length);
            }
        };
        Method main = null;
        for (String n : classes.keySet()) {
            for (Method m : loader.loadClass(n).getDeclaredMethods()) {
                if (!m.getName().equals("main")) continue;
                boolean classic = m.getParameterCount() == 1 && m.getParameterTypes()[0] == String[].class;
                if (classic || (m.getParameterCount() == 0 && main == null)) main = m;
            }
            if (main != null) break;
        }
        if (main == null) return "runtime:no main method";
        main.setAccessible(true);
        Object self = null;
        if (!Modifier.isStatic(main.getModifiers())) {
            Constructor<?> k = main.getDeclaringClass().getDeclaredConstructor();
            k.setAccessible(true);
            self = k.newInstance();
        }
        try {
            if (main.getParameterCount() == 1) main.invoke(self, (Object) new String[0]);
            else main.invoke(self);
            return "";
        } catch (InvocationTargetException e) {
            Throwable t = e.getCause();
            int line = 0;
            for (var f : t.getStackTrace()) if ("Main.java".equals(f.getFileName())) { line = f.getLineNumber(); break; }
            return "runtime:" + line + ":" + t;
        }
    }

    public static void main(String[] args) throws Exception {
        Path dir = Path.of(args[0]);
        List<Path> files;
        try (var s = Files.list(dir)) { files = s.filter(p -> p.toString().endsWith(".java")).sorted().toList(); }
        JavaCompiler javac = ToolProvider.getSystemJavaCompiler();
        var compiled = new ConcurrentHashMap<Path, Compiled>();
        try (var pool = Executors.newFixedThreadPool(Math.max(2, Runtime.getRuntime().availableProcessors() / 2))) {
            for (Path f : files) pool.submit(() -> { compiled.put(f, compile(javac, Files.readString(f))); return null; });
        }
        PrintStream realOut = System.out;
        InputStream realIn = System.in;
        for (Path f : files) {
            String stem = f.getFileName().toString().replace(".java", "");
            Compiled c = compiled.get(f);
            var buf = new ByteArrayOutputStream();
            String err = c.error();
            if (err.isEmpty()) {
                Path in = dir.resolve(stem + ".in");
                List<String> lines = Files.exists(in) ? Files.readAllLines(in) : List.of();
                System.setOut(new PrintStream(buf, true, StandardCharsets.UTF_8));
                System.setIn(new Typist(lines));
                var box = new String[1];
                Thread t = new Thread(null, () -> {
                    try { box[0] = run(c.classes()); } catch (Throwable x) { box[0] = "runtime:0:" + x; }
                }, "main", 512 * 1024);
                t.setDaemon(true);
                t.start();
                t.join(8000);
                err = t.isAlive() ? "timeout" : box[0];
                System.out.flush();
                System.setOut(realOut);
                System.setIn(realIn);
            }
            Files.writeString(dir.resolve(stem + ".out"), buf.toString(StandardCharsets.UTF_8).replace("\r\n", "\n"));
            Files.writeString(dir.resolve(stem + ".err"), err.replace("\r\n", "\n"));
        }
        realOut.println("ran " + files.size() + " Java programs on " + System.getProperty("java.version"));
        System.exit(0);
    }
}
