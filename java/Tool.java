import java.io.*;
import java.lang.reflect.*;
import java.net.*;
import java.nio.charset.StandardCharsets;
import java.nio.file.*;
import java.util.*;

/**
 * JavaQuest runner. Compiles one user source file and runs it once per test input.
 * Args: strPrefix outDir className testCount timeoutMs
 *   strPrefix_src.txt       the user's code (flat file: CheerpJ's /str has no subfolders)
 *   strPrefix_in<i>.txt     stdin for test i
 *   outDir/src/<cls>.java   copy of the source that javac compiles
 *   outDir/result.json      written by this tool (compile output + per-test results)
 * Never calls System.exit, so the browser JVM stays alive between runs.
 */
public class Tool {
    static final int OUT_LIMIT = 64 * 1024;

    /** Stops a runaway print loop once output passes OUT_LIMIT bytes. */
    static class LimitedOut extends OutputStream {
        final ByteArrayOutputStream buf = new ByteArrayOutputStream();
        boolean overflow = false;
        @Override public synchronized void write(int b) {
            if (buf.size() >= OUT_LIMIT) { overflow = true; throw new OutputLimit(); }
            buf.write(b);
        }
        @Override public synchronized void write(byte[] b, int off, int len) {
            for (int i = 0; i < len; i++) write(b[off + i]);
        }
        String text() { return new String(buf.toByteArray(), StandardCharsets.UTF_8); }
    }
    static class OutputLimit extends RuntimeException {
        OutputLimit() { super("Output limit exceeded (64 KB). Check for an infinite loop."); }
    }

    public static void main(String[] args) throws Exception {
        String prefix = args[0], outDir = args[1], cls = args[2];
        int n = Integer.parseInt(args[3]);
        long timeout = Long.parseLong(args[4]);
        File classes = new File(outDir, "classes");
        File srcDir = new File(outDir, "src");
        classes.mkdirs();
        srcDir.mkdirs();

        PrintStream realOut = System.out, realErr = System.err;
        InputStream realIn = System.in;
        StringBuilder json = new StringBuilder("{");
        try {
            // ---------- compile ----------
            ByteArrayOutputStream diag = new ByteArrayOutputStream();
            File srcFile = new File(srcDir, cls + ".java");
            Files.write(srcFile.toPath(), readAll(prefix + "_src.txt"));
            String src = srcFile.getPath();
            String[] jargs = {"-d", classes.getPath(), "-encoding", "UTF-8", "-nowarn", "-Xmaxerrs", "20", src};
            int rc = compile(jargs, diag);
            String diagText = new String(diag.toByteArray(), StandardCharsets.UTF_8)
                    .replace(srcDir.getPath() + File.separator, "").replace(srcDir.getPath() + "/", "");
            json.append("\"compiled\":").append(rc == 0)
                .append(",\"compileOutput\":").append(q(diagText))
                .append(",\"tests\":[");

            // ---------- run each test ----------
            if (rc == 0) {
                URL url = classes.toURI().toURL();
                for (int i = 0; i < n; i++) {
                    if (i > 0) json.append(',');
                    json.append(runOne(url, cls, prefix + "_in" + i + ".txt", timeout, realOut, realErr, realIn));
                }
            }
            json.append("]");
        } catch (Throwable t) {
            json.setLength(0);
            json.append("{\"compiled\":false,\"compileOutput\":").append(q("Runner error: " + t)).append(",\"tests\":[]");
        } finally {
            System.setOut(realOut); System.setErr(realErr); System.setIn(realIn);
        }
        json.append("}");
        deleteTree(classes);
        deleteTree(srcDir);   // keep the browser's persistent storage small
        Files.write(Paths.get(outDir, "result.json"), json.toString().getBytes(StandardCharsets.UTF_8));
    }

    static void deleteTree(File f) {
        File[] kids = f.listFiles();
        if (kids != null) for (File k : kids) deleteTree(k);
        f.delete();
    }

    static int compile(String[] jargs, OutputStream diag) throws Exception {
        javax.tools.JavaCompiler jc = javax.tools.ToolProvider.getSystemJavaCompiler();
        if (jc != null) return jc.run(null, diag, diag, jargs);
        // Fallback: legacy javac entry point
        Class<?> m = Class.forName("com.sun.tools.javac.Main");
        PrintWriter pw = new PrintWriter(new OutputStreamWriter(diag, StandardCharsets.UTF_8), true);
        Object r = m.getMethod("compile", String[].class, PrintWriter.class).invoke(null, jargs, pw);
        pw.flush();
        return (Integer) r;
    }

    @SuppressWarnings("deprecation")
    /** Open by exact path (no directory listing), so it works on CheerpJ's /str mount. */
    static byte[] readAll(String path) throws IOException {
        try (InputStream in = new FileInputStream(path)) { return in.readAllBytes(); }
    }

    static String runOne(URL url, String cls, String inputPath, long timeout,
                         PrintStream realOut, PrintStream realErr, InputStream realIn) throws Exception {
        LimitedOut out = new LimitedOut(), err = new LimitedOut();
        PrintStream ps = new PrintStream(out, true, "UTF-8");
        PrintStream pe = new PrintStream(err, true, "UTF-8");
        InputStream in;
        try { in = new ByteArrayInputStream(readAll(inputPath)); }
        catch (IOException e) { in = new ByteArrayInputStream(new byte[0]); }
        // Fresh class loader per test: static fields start clean every run.
        URLClassLoader loader = new URLClassLoader(new URL[]{url}, ClassLoader.getPlatformClassLoader());
        final Throwable[] failure = new Throwable[1];
        System.setOut(ps); System.setErr(pe); System.setIn(in);
        long t0 = System.nanoTime();
        Thread th = new Thread(() -> {
            try {
                Method main = loader.loadClass(cls).getMethod("main", String[].class);
                main.invoke(null, (Object) new String[0]);
            } catch (InvocationTargetException e) {
                failure[0] = e.getCause();
            } catch (Throwable e) {
                failure[0] = e;
            }
        }, "main");
        th.setDaemon(true);
        th.start();
        th.join(timeout);
        boolean timedOut = th.isAlive();
        if (timedOut) { try { th.stop(); } catch (Throwable ignored) {} }
        long ms = (System.nanoTime() - t0) / 1_000_000;
        ps.flush(); pe.flush();
        System.setOut(realOut); System.setErr(realErr); System.setIn(realIn);
        try { in.close(); loader.close(); } catch (IOException ignored) {}

        String status, error = "";
        Throwable f = failure[0];
        if (timedOut) { status = "timeout"; error = "Time limit exceeded (" + timeout + " ms). Check for an infinite loop."; }
        else if (out.overflow || f instanceof OutputLimit) { status = "output_limit"; error = new OutputLimit().getMessage(); }
        else if (f instanceof NoSuchMethodException) { status = "error"; error = "No 'public static void main(String[] args)' method found in class " + cls + "."; }
        else if (f != null) { status = "exception"; error = trace(f); }
        else status = "ok";

        return "{\"status\":" + q(status) + ",\"stdout\":" + q(out.text()) + ",\"stderr\":" + q(err.text())
                + ",\"error\":" + q(error) + ",\"ms\":" + ms + "}";
    }

    /** Stack trace showing only the user's frames, formatted like the real JVM. */
    static String trace(Throwable t) {
        StringBuilder sb = new StringBuilder("Exception in thread \"main\" ");
        Throwable cur = t;
        boolean first = true;
        while (cur != null) {
            if (!first) sb.append("Caused by: ");
            sb.append(cur).append('\n');
            for (StackTraceElement e : cur.getStackTrace()) {
                String c = e.getClassName();
                if (c.startsWith("java.") || c.startsWith("jdk.") || c.startsWith("sun.") || c.startsWith("Tool")) continue;
                sb.append("\tat ").append(e).append('\n');
            }
            cur = cur.getCause() == cur ? null : cur.getCause();
            first = false;
        }
        return sb.toString().trim();
    }

    static String q(String s) {
        StringBuilder b = new StringBuilder("\"");
        for (char c : s.toCharArray()) {
            switch (c) {
                case '"': b.append("\\\""); break;
                case '\\': b.append("\\\\"); break;
                case '\n': b.append("\\n"); break;
                case '\r': b.append("\\r"); break;
                case '\t': b.append("\\t"); break;
                default:
                    if (c < 0x20) b.append(String.format("\\u%04x", (int) c)); else b.append(c);
            }
        }
        return b.append('"').toString();
    }
}
