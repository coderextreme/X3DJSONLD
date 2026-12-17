/*
 * AntForm.java - a form front-end for an Ant build.xml, in a single Java file.
 *
 *   - reads build.xml (and <import>ed files) and lists its targets
 *   - lets you pick targets (in order) and -D defines, then runs Ant
 *   - starts with these -D defaults:
 *         -Ddir=../data  -Dincludes=*.x3d  -Dexcludes=*new*,*intermediate*
 *   - can download Apache Ant and Oracle GraalVM into ./tools
 *   - runs as a Swing form on a JVM, or as a local web form (always the case
 *     for the GraalVM native binary, because native-image does not support AWT/Swing)
 *
 * Run directly   : java AntForm.java [build.xml]
 * Run as jar     : java -jar antform.jar [build.xml]       (see make.sh)
 * Native binary  : ./antform [build.xml]                   (see make.sh native)
 */
import com.sun.net.httpserver.HttpExchange;
import com.sun.net.httpserver.HttpServer;
import org.w3c.dom.Element;
import org.w3c.dom.NamedNodeMap;
import org.w3c.dom.Node;
import org.w3c.dom.NodeList;
import org.xml.sax.InputSource;

import javax.swing.*;
import javax.swing.event.DocumentEvent;
import javax.swing.event.DocumentListener;
import javax.swing.table.DefaultTableModel;
import javax.xml.parsers.DocumentBuilder;
import javax.xml.parsers.DocumentBuilderFactory;
import java.awt.BorderLayout;
import java.awt.Component;
import java.awt.Dimension;
import java.awt.FlowLayout;
import java.awt.Font;
import java.awt.GridLayout;
import java.awt.event.MouseAdapter;
import java.awt.event.MouseEvent;
import java.awt.event.WindowAdapter;
import java.awt.event.WindowEvent;
import java.io.*;
import java.lang.reflect.InvocationTargetException;
import java.net.HttpURLConnection;
import java.net.InetAddress;
import java.net.InetSocketAddress;
import java.net.URI;
import java.net.URLDecoder;
import java.nio.charset.StandardCharsets;
import java.nio.file.Files;
import java.nio.file.LinkOption;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.nio.file.StandardCopyOption;
import java.security.MessageDigest;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.HashSet;
import java.util.LinkedHashMap;
import java.util.LinkedHashSet;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.Set;
import java.util.UUID;
import java.util.concurrent.CopyOnWriteArrayList;
import java.util.concurrent.CountDownLatch;
import java.util.concurrent.Executors;
import java.util.function.Consumer;
import java.util.regex.Matcher;
import java.util.regex.Pattern;
import java.util.zip.GZIPInputStream;
import java.util.zip.ZipEntry;
import java.util.zip.ZipInputStream;

public class AntForm {

    static final String VERSION = "1.0";
    static final Pattern PROP = Pattern.compile("\\$\\{([^}$]+)\\}");

    // ======================================================================
    //  Configuration and tool discovery
    // ======================================================================

    public static final class Cfg {
        Path buildFile = Paths.get("build.xml");
        Path toolsDir = Paths.get(System.getenv().getOrDefault("ANTFORM_TOOLS", "tools"));
        Path antHome, javaHome;
        int port = 0;                 // 0 = pick a free port
        boolean browser = true;
        String mode = "auto";         // auto | swing | web
        String antVersion = "1.10.15";
        String graalMajor = "25";
        /** The -D defines the form starts with. */
        final LinkedHashMap<String, String> defines = new LinkedHashMap<>();

        Cfg() {
            defines.put("dir", "../data");
            defines.put("includes", "*.x3d");
            defines.put("excludes", "*new*,*intermediate*");
        }

        /** Ant installation: --ant-home, $ANT_HOME, then tools/ant. */
        Path antHome() {
            List<Path> c = new ArrayList<>();
            if (antHome != null) c.add(antHome);
            String e = System.getenv("ANT_HOME");
            if (e != null && !e.isBlank()) c.add(Paths.get(e));
            c.add(toolsDir.resolve("ant"));
            for (Path p : c)
                if (Files.isRegularFile(p.resolve("lib").resolve("ant-launcher.jar")))
                    return p.toAbsolutePath().normalize();
            return null;
        }

        /** GraalVM downloaded into tools/graalvm (handles the macOS Contents/Home layout). */
        Path graalHome() {
            for (Path p : List.of(toolsDir.resolve("graalvm"), toolsDir.resolve("graalvm").resolve("Contents").resolve("Home")))
                if (Files.isRegularFile(p.resolve("bin").resolve(isWindows() ? "java.exe" : "java")))
                    return p.toAbsolutePath().normalize();
            return null;
        }

        /** java executable used to launch Ant. */
        String java() {
            List<Path> c = new ArrayList<>();
            if (javaHome != null) c.add(javaHome);
            String e = System.getenv("JAVA_HOME");
            if (e != null && !e.isBlank()) c.add(Paths.get(e));
            String jh = System.getProperty("java.home");
            if (jh != null && !isNative()) c.add(Paths.get(jh));
            Path g = graalHome();
            if (g != null) c.add(g);
            for (Path p : c) {
                Path j = p.resolve("bin").resolve(isWindows() ? "java.exe" : "java");
                if (Files.isRegularFile(j)) return j.toString();
            }
            return "java";
        }

        /** Full command line (working directory = the build file's directory). */
        List<String> antCommand(Path build, List<String> defs, List<String> extra, List<String> targets) {
            List<String> c = new ArrayList<>();
            Path home = antHome();
            boolean quote = false;
            if (home != null) {
                // Same thing the 'ant' script does; avoids .bat quoting problems with commas and '*'.
                c.add(java());
                c.add("-classpath");
                c.add(home.resolve("lib").resolve("ant-launcher.jar").toString());
                c.add("-Dant.home=" + home);
                c.add("-Dant.library.dir=" + home.resolve("lib"));
                c.add("org.apache.tools.ant.launch.Launcher");
            } else {
                if (isWindows()) { c.add("cmd"); c.add("/c"); quote = true; }
                c.add("ant");
            }
            c.add("-f");
            c.add(build.getFileName().toString());
            for (String d : defs) c.add(winQuote("-D" + d, quote));
            for (String x : extra) c.add(winQuote(x, quote));
            c.addAll(targets);
            return c;
        }
    }

    static String winQuote(String s, boolean on) {
        return on && (s.contains(",") || s.contains(";") || s.contains("*")) ? "\"" + s + "\"" : s;
    }

    static boolean isNative() { return System.getProperty("org.graalvm.nativeimage.imagecode") != null; }

    static String osName() {
        String o = System.getProperty("os.name", "").toLowerCase(Locale.ROOT);
        if (o.contains("mac") || o.contains("darwin")) return "macos";
        return o.contains("win") ? "windows" : "linux";
    }

    static boolean isWindows() { return osName().equals("windows"); }

    static String archName() {
        String a = System.getProperty("os.arch", "").toLowerCase(Locale.ROOT);
        return a.equals("aarch64") || a.equals("arm64") ? "aarch64" : "x64";
    }

    // ======================================================================
    //  build.xml model
    // ======================================================================

    public record Target(String name, String description, String depends, String file) {}

    public record Model(Path file, String project, String defaultTarget, List<Target> targets,
                        Map<String, String> defined, Set<String> referenced) {}

    public record Row(boolean on, String name, String value) {}

    static Element load(Path f) throws Exception {
        DocumentBuilderFactory dbf = DocumentBuilderFactory.newInstance();
        try { dbf.setFeature("http://apache.org/xml/features/nonvalidating/load-external-dtd", false); }
        catch (Exception ignore) { }
        DocumentBuilder db = dbf.newDocumentBuilder();
        db.setEntityResolver((pub, sys) -> new InputSource(new StringReader("")));  // never fetch entities
        return db.parse(f.toFile()).getDocumentElement();
    }

    static Model parse(Path file) throws Exception {
        file = file.toAbsolutePath().normalize();
        Element root = load(file);
        if (!root.getTagName().equals("project")) throw new IOException(file + " is not an Ant build file (root is <" + root.getTagName() + ">)");
        List<Target> targets = new ArrayList<>();
        Map<String, String> defined = new LinkedHashMap<>();
        Set<String> refs = new LinkedHashSet<>();
        scan(file, root, targets, defined, refs, new HashSet<>());
        refs.removeAll(defined.keySet());
        refs.removeIf(AntForm::builtin);
        return new Model(file, root.getAttribute("name"), root.getAttribute("default"), targets, defined, refs);
    }

    static void scan(Path file, Element root, List<Target> targets, Map<String, String> defined,
                     Set<String> refs, Set<Path> seen) throws Exception {
        if (!seen.add(file)) return;
        for (Node n = root.getFirstChild(); n != null; n = n.getNextSibling())
            if (n instanceof Element e && e.getTagName().equals("target") && !e.getAttribute("name").startsWith("-"))
                targets.add(new Target(e.getAttribute("name"), e.getAttribute("description"),
                        e.getAttribute("depends"), file.getFileName().toString()));
        List<Path> imports = new ArrayList<>();
        Matcher tm = PROP.matcher(root.getTextContent());      // e.g. <echo>${x}</echo>
        while (tm.find()) refs.add(tm.group(1));
        NodeList all = root.getElementsByTagName("*");
        for (int i = 0; i < all.getLength(); i++) {
            Element e = (Element) all.item(i);
            NamedNodeMap at = e.getAttributes();
            for (int j = 0; j < at.getLength(); j++) {
                Matcher m = PROP.matcher(at.item(j).getNodeValue());
                while (m.find()) refs.add(m.group(1));
            }
            String tag = e.getTagName();
            if (tag.equals("property") && !e.getAttribute("name").isEmpty()) {
                String v = e.hasAttribute("value") ? e.getAttribute("value") : e.getAttribute("location");
                defined.putIfAbsent(e.getAttribute("name"), v);
            } else if (tag.equals("import") && e.hasAttribute("file") && !e.getAttribute("file").contains("${")) {
                Path p = file.resolveSibling(e.getAttribute("file")).normalize();
                if (Files.isRegularFile(p)) imports.add(p);
            }
        }
        for (Path p : imports) scan(p, load(p), targets, defined, refs, seen);
    }

    static boolean builtin(String n) {
        for (String p : new String[]{"ant.", "java.", "user.", "os.", "env.", "file.", "path.", "line.", "sun."})
            if (n.startsWith(p)) return true;
        return n.equals("basedir") || n.equals("ant") || !n.matches("[A-Za-z0-9_.\\-]+");
    }

    /** Rows for the defines table: defaults first (checked), then properties found in the build file (unchecked). */
    static List<Row> rows(Cfg cfg, Model m) {
        List<Row> r = new ArrayList<>();
        cfg.defines.forEach((k, v) -> r.add(new Row(true, k, v)));
        if (m != null) {
            m.defined().forEach((k, v) -> { if (!cfg.defines.containsKey(k)) r.add(new Row(false, k, v)); });
            for (String k : m.referenced()) if (!cfg.defines.containsKey(k)) r.add(new Row(false, k, ""));
        }
        return r;
    }

    // ======================================================================
    //  Argument helpers
    // ======================================================================

    static List<String> split(String s) {
        List<String> r = new ArrayList<>();
        for (String t : s.trim().split("[\\s,]+")) if (!t.isEmpty()) r.add(t);
        return r;
    }

    /** Whitespace split that honours '...' and "..." quoting. */
    static List<String> splitArgs(String s) {
        List<String> r = new ArrayList<>();
        StringBuilder b = new StringBuilder();
        char q = 0;
        boolean has = false;
        for (char ch : s.toCharArray()) {
            if (q != 0) { if (ch == q) q = 0; else b.append(ch); }
            else if (ch == '"' || ch == '\'') { q = ch; has = true; }
            else if (Character.isWhitespace(ch)) { if (b.length() > 0 || has) { r.add(b.toString()); b.setLength(0); has = false; } }
            else b.append(ch);
        }
        if (b.length() > 0 || has) r.add(b.toString());
        return r;
    }

    static String sh(String s) {
        return s.matches("[A-Za-z0-9_./=:+@%,-]+") ? s : "'" + s.replace("'", "'\"'\"'") + "'";
    }

    /** The equivalent command line, for display. */
    static String preview(String buildName, List<String> defs, List<String> extra, List<String> targets) {
        StringBuilder sb = new StringBuilder("ant -f ").append(sh(buildName));
        for (String d : defs) sb.append(' ').append(sh("-D" + d));
        for (String x : extra) sb.append(' ').append(sh(x));
        for (String t : targets) sb.append(' ').append(t);
        return sb.toString();
    }

    // ======================================================================
    //  Session: runs one task (a build or a download) and keeps its log
    // ======================================================================

    public interface Task { void run() throws Exception; }

    public static final class Session {
        private final StringBuilder buf = new StringBuilder();
        final List<Consumer<String>> textListeners = new CopyOnWriteArrayList<>();
        final List<Runnable> stateListeners = new CopyOnWriteArrayList<>();
        volatile boolean running;
        volatile int exit = -1;
        volatile int gen;
        private volatile Process proc;

        void log(String s) {
            synchronized (this) { buf.append(s); }
            for (Consumer<String> l : textListeners) l.accept(s);
        }

        synchronized String json(int clientGen, int from) {
            if (clientGen != gen || from < 0 || from > buf.length()) from = 0;
            return "{\"gen\":" + gen + ",\"next\":" + buf.length() + ",\"text\":" + jstr(buf.substring(from))
                    + ",\"running\":" + running + ",\"exit\":" + exit + "}";
        }

        /** Run a task on a background thread. Returns false if one is already running. */
        boolean start(Task t) {
            synchronized (this) {
                if (running) return false;
                running = true; exit = -1; gen++; buf.setLength(0);
            }
            fireState();
            Thread th = new Thread(() -> {
                try { t.run(); if (exit < 0) exit = 0; }
                catch (Exception e) { log("ERROR: " + e.getMessage() + "\n"); exit = 1; }
                finally { running = false; proc = null; fireState(); }
            }, "antform-task");
            th.setDaemon(true);
            th.start();
            return true;
        }

        /** Run a task on the calling thread (command-line downloads). */
        boolean runNow(Task t) {
            try { t.run(); return true; }
            catch (Exception e) { log("ERROR: " + e.getMessage() + "\n"); return false; }
        }

        int exec(List<String> cmd, Path dir) throws Exception {
            log("$ " + String.join(" ", cmd) + "\n");
            Process p = new ProcessBuilder(cmd).directory(dir.toFile()).redirectErrorStream(true).start();
            proc = p;
            try (Reader r = new InputStreamReader(p.getInputStream())) {
                char[] b = new char[4096];
                int n;
                while ((n = r.read(b)) > 0) log(new String(b, 0, n));
            }
            exit = p.waitFor();
            log("\n[exit code " + exit + "]\n");
            return exit;
        }

        void stop() {
            Process p = proc;
            if (p != null) { p.descendants().forEach(ProcessHandle::destroy); p.destroy(); }
        }

        private void fireState() { for (Runnable r : stateListeners) r.run(); }
    }

    static boolean runBuild(Cfg cfg, Session s, Path build, List<String> defs, String extra, String targets) {
        Path b = build.toAbsolutePath().normalize();
        List<String> cmd = cfg.antCommand(b, defs, splitArgs(extra), split(targets));
        return s.start(() -> {
            if (cfg.antHome() == null)
                s.log("Note: no Ant found in " + cfg.toolsDir.resolve("ant").toAbsolutePath()
                        + " or $ANT_HOME; trying 'ant' from PATH (the Download Ant button installs one).\n");
            s.exec(cmd, b.getParent());
        });
    }

    // ======================================================================
    //  main
    // ======================================================================

    static void usage() {
        System.out.println("""
                AntForm %s - form front-end for an Ant build file

                Usage: java -jar antform.jar [options] [-Dname=value ...] [build.xml]

                  build.xml                 build file to read (default: ./build.xml)
                  -Dname=value              add/override a default define in the form
                                            (built-in defaults: dir=../data, includes=*.x3d,
                                             excludes=*new*,*intermediate*)
                  --swing | --web           force the Swing form or the browser form
                                            (default: Swing on a JVM, web form in the native binary
                                             or when there is no display)
                  --port N                  port for the web form (default: any free port)
                  --no-browser              do not open a browser automatically
                  --tools-dir DIR           where downloads go and tools are found (default: ./tools,
                                            or $ANTFORM_TOOLS)
                  --ant-home DIR            use this Ant (default: $ANT_HOME, then tools/ant)
                  --java-home DIR           JDK used to run Ant (default: $JAVA_HOME, running JVM, tools/graalvm)
                  --download-ant            download Apache Ant into tools/ant and exit
                  --download-graalvm        download Oracle GraalVM into tools/graalvm and exit
                  --download-all            both
                  --ant-version V           Ant version to download (default 1.10.15)
                  --graalvm-version N       GraalVM for JDK major version (default 25)
                  -h, --help                this text
                """.formatted(VERSION));
    }

    public static void main(String[] a) throws Exception {
        Cfg cfg = new Cfg();
        List<String> downloads = new ArrayList<>();
        try {
            for (int i = 0; i < a.length; i++) {
                String x = a[i];
                switch (x) {
                    case "-h", "--help" -> { usage(); return; }
                    case "--swing" -> cfg.mode = "swing";
                    case "--web" -> cfg.mode = "web";
                    case "--port" -> cfg.port = Integer.parseInt(a[++i]);
                    case "--no-browser" -> cfg.browser = false;
                    case "--tools-dir" -> cfg.toolsDir = Paths.get(a[++i]);
                    case "--ant-home" -> cfg.antHome = Paths.get(a[++i]);
                    case "--java-home" -> cfg.javaHome = Paths.get(a[++i]);
                    case "--ant-version" -> cfg.antVersion = a[++i];
                    case "--graalvm-version" -> cfg.graalMajor = a[++i];
                    case "--download-ant" -> downloads.add("ant");
                    case "--download-graalvm" -> downloads.add("graalvm");
                    case "--download-all" -> { downloads.add("ant"); downloads.add("graalvm"); }
                    default -> {
                        if (x.startsWith("-D")) {
                            int eq = x.indexOf('=');
                            if (eq < 0) cfg.defines.put(x.substring(2), "");
                            else cfg.defines.put(x.substring(2, eq), x.substring(eq + 1));
                        } else if (x.startsWith("-")) {
                            System.err.println("Unknown option " + x);
                            usage();
                            System.exit(2);
                        } else cfg.buildFile = Paths.get(x);
                    }
                }
            }
        } catch (RuntimeException e) {          // missing option value, bad port...
            System.err.println("Bad arguments: " + e);
            usage();
            System.exit(2);
        }

        Session s = new Session();
        s.textListeners.add(t -> { System.out.print(t); System.out.flush(); });

        if (!downloads.isEmpty()) {
            boolean ok = true;
            for (String what : downloads) ok &= s.runNow(() -> download(what, cfg, s));
            System.exit(ok ? 0 : 1);
        }

        if (!cfg.mode.equals("web")) {
            if (isNative()) {
                if (cfg.mode.equals("swing")) System.err.println("Swing is not available in the native binary; using the web form.");
            } else {
                try {   // loaded by name so the native-image analysis never sees Swing
                    Class<?> c = Class.forName(AntForm.class.getName() + "$SwingUi");
                    c.getMethod("show", Cfg.class, Session.class).invoke(null, cfg, s);
                    return;
                } catch (Throwable t) {
                    Throwable r = t instanceof InvocationTargetException && t.getCause() != null ? t.getCause() : t;
                    System.err.println("Swing form unavailable (" + r + "); using the web form.");
                }
            }
        }
        serveWeb(cfg, s);
    }

    // ======================================================================
    //  Downloads: Apache Ant and Oracle GraalVM
    // ======================================================================

    static void download(String what, Cfg cfg, Session s) throws Exception {
        boolean ant = what.equals("ant");
        String url, alg;
        int hexLen;
        Path dest;
        if (ant) {
            url = "https://archive.apache.org/dist/ant/binaries/apache-ant-" + cfg.antVersion + "-bin.zip";
            dest = cfg.toolsDir.resolve("ant");
            alg = "SHA-512"; hexLen = 128;
        } else {
            String os = osName(), ext = os.equals("windows") ? "zip" : "tar.gz";
            url = "https://download.oracle.com/graalvm/" + cfg.graalMajor + "/latest/graalvm-jdk-" + cfg.graalMajor
                    + "_" + os + "-" + archName() + "_bin." + ext;
            dest = cfg.toolsDir.resolve("graalvm");
            alg = "SHA-256"; hexLen = 64;
        }
        dest = dest.toAbsolutePath().normalize();
        Files.createDirectories(cfg.toolsDir.toAbsolutePath());
        Path tmp = Files.createTempFile("antform-", url.endsWith(".zip") ? ".zip" : ".tar.gz");
        try {
            fetch(url, tmp, s);
            verify(url + (ant ? ".sha512" : ".sha256"), tmp, alg, hexLen, s);
            s.log("Extracting to " + dest + "\n");
            deleteTree(dest);
            Files.createDirectories(dest);
            if (url.endsWith(".zip")) unzip(tmp, dest, 1); else untar(tmp, dest, 1, s);
        } finally {
            Files.deleteIfExists(tmp);
        }
        s.log("Installed " + (ant ? "Ant " + cfg.antVersion : "GraalVM " + cfg.graalMajor) + " in " + dest + "\n");
    }

    static HttpURLConnection open(String url) throws IOException {
        HttpURLConnection c = (HttpURLConnection) URI.create(url).toURL().openConnection();
        c.setInstanceFollowRedirects(true);
        c.setConnectTimeout(20_000);
        c.setReadTimeout(60_000);
        c.setRequestProperty("User-Agent", "AntForm/" + VERSION);
        int code = c.getResponseCode();
        if (code != 200) throw new IOException("HTTP " + code + " for " + url);
        return c;
    }

    static void fetch(String url, Path out, Session s) throws IOException {
        s.log("Downloading " + url + "\n");
        HttpURLConnection c = open(url);
        long total = c.getContentLengthLong(), got = 0, next = 10L << 20;
        try (InputStream in = c.getInputStream(); OutputStream o = Files.newOutputStream(out)) {
            byte[] b = new byte[1 << 16];
            int n;
            while ((n = in.read(b)) > 0) {
                o.write(b, 0, n);
                got += n;
                if (got >= next) {
                    s.log("  " + (got >> 20) + (total > 0 ? " of " + (total >> 20) : "") + " MB\n");
                    next += 10L << 20;
                }
            }
        }
        s.log("  downloaded " + (got >> 20) + " MB\n");
    }

    static void verify(String hashUrl, Path file, String alg, int hexLen, Session s) throws Exception {
        String text;
        try (InputStream in = open(hashUrl).getInputStream()) { text = new String(in.readAllBytes(), StandardCharsets.UTF_8); }
        catch (IOException e) { s.log("  (no checksum available: " + e.getMessage() + ")\n"); return; }
        String want = null;
        Matcher m = Pattern.compile("\\b[0-9a-fA-F]{" + hexLen + "}\\b").matcher(text);
        if (m.find()) want = m.group();
        else {   // older Apache style: "file: AAAA BBBB ..." in groups
            String t = (text.contains(":") ? text.substring(text.lastIndexOf(':') + 1) : text).replaceAll("\\s+", "");
            if (t.matches("[0-9a-fA-F]{" + hexLen + "}")) want = t;
        }
        if (want == null) { s.log("  (could not read checksum file; skipping verification)\n"); return; }
        MessageDigest md = MessageDigest.getInstance(alg);
        try (InputStream in = Files.newInputStream(file)) {
            byte[] b = new byte[1 << 16];
            int n;
            while ((n = in.read(b)) > 0) md.update(b, 0, n);
        }
        StringBuilder got = new StringBuilder();
        for (byte x : md.digest()) got.append(String.format("%02x", x));
        if (!got.toString().equalsIgnoreCase(want)) throw new IOException(alg + " mismatch: expected " + want + " but got " + got);
        s.log("  " + alg + " checksum OK\n");
    }

    static void deleteTree(Path p) throws IOException {
        if (!Files.exists(p, LinkOption.NOFOLLOW_LINKS)) return;
        try (var w = Files.walk(p)) {
            for (Path x : (Iterable<Path>) w.sorted(Comparator.reverseOrder())::iterator) Files.delete(x);
        }
    }

    /** Destination for an archive entry, dropping the first 'strip' path components; null if nothing is left. */
    static Path target(Path dest, String name, int strip) throws IOException {
        List<String> parts = new ArrayList<>();
        for (String p : name.replace('\\', '/').split("/")) if (!p.isEmpty() && !p.equals(".")) parts.add(p);
        if (parts.size() <= strip) return null;
        Path t = dest;
        for (int i = strip; i < parts.size(); i++) t = t.resolve(parts.get(i));
        t = t.normalize();
        if (!t.startsWith(dest.normalize())) throw new IOException("Unsafe path in archive: " + name);
        return t;
    }

    static void unzip(Path zip, Path dest, int strip) throws IOException {
        try (ZipInputStream z = new ZipInputStream(new BufferedInputStream(Files.newInputStream(zip)))) {
            ZipEntry e;
            while ((e = z.getNextEntry()) != null) {
                Path t = target(dest, e.getName(), strip);
                if (t == null) continue;
                if (e.isDirectory()) { Files.createDirectories(t); continue; }
                Files.createDirectories(t.getParent());
                Files.copy(z, t, StandardCopyOption.REPLACE_EXISTING);
                Path dir = t.getParent().getFileName();
                if (dir != null && dir.toString().equals("bin")) t.toFile().setExecutable(true, false);
            }
        }
    }

    /** Minimal tar.gz reader: ustar, GNU long names and pax headers, symlinks, exec bits. */
    static void untar(Path archive, Path dest, int strip, Session s) throws IOException {
        try (InputStream in = new GZIPInputStream(new BufferedInputStream(Files.newInputStream(archive), 1 << 16))) {
            byte[] h = new byte[512];
            String longName = null, longLink = null;
            while (readHeader(in, h)) {
                boolean zero = true;
                for (byte x : h) if (x != 0) { zero = false; break; }
                if (zero) break;
                String name = cstr(h, 0, 100), link = cstr(h, 157, 100);
                long size = octal(h, 124, 12);
                int mode = (int) octal(h, 100, 8);
                char type = (char) h[156];
                if (type == 0) type = '0';
                if (cstr(h, 257, 5).equals("ustar")) {
                    String p = cstr(h, 345, 155);
                    if (!p.isEmpty()) name = p + "/" + name;
                }
                if (type == 'L') { byte[] d = readN(in, size); longName = cstr(d, 0, d.length); continue; }
                if (type == 'K') { byte[] d = readN(in, size); longLink = cstr(d, 0, d.length); continue; }
                if (type == 'x') {
                    byte[] d = readN(in, size);
                    int p = 0;
                    while (p < d.length) {
                        int sp = p;
                        while (sp < d.length && d[sp] != ' ') sp++;
                        int len = Integer.parseInt(new String(d, p, sp - p, StandardCharsets.UTF_8));
                        String rec = new String(d, sp + 1, p + len - sp - 2, StandardCharsets.UTF_8);
                        int eq = rec.indexOf('=');
                        if (eq > 0) {
                            String k = rec.substring(0, eq), v = rec.substring(eq + 1);
                            if (k.equals("path")) longName = v; else if (k.equals("linkpath")) longLink = v;
                        }
                        p += len;
                    }
                    continue;
                }
                if (type == 'g') { readN(in, size); continue; }
                if (longName != null) { name = longName; longName = null; }
                if (longLink != null) { link = longLink; longLink = null; }
                Path t = target(dest, name, strip);
                switch (type) {
                    case '5' -> { if (t != null) Files.createDirectories(t); skipN(in, size + pad(size)); }
                    case '0', '7' -> {
                        if (t == null) { skipN(in, size + pad(size)); break; }
                        Files.createDirectories(t.getParent());
                        Files.deleteIfExists(t);
                        try (OutputStream o = Files.newOutputStream(t)) { copyN(in, o, size); }
                        skipN(in, pad(size));
                        if ((mode & 0111) != 0) t.toFile().setExecutable(true, false);
                    }
                    case '2' -> {
                        if (t != null) {
                            try {
                                Files.createDirectories(t.getParent());
                                Files.deleteIfExists(t);
                                Files.createSymbolicLink(t, Paths.get(link));
                            } catch (IOException | UnsupportedOperationException e) {
                                s.log("  (skipped symlink " + t.getFileName() + ")\n");
                            }
                        }
                        skipN(in, size + pad(size));
                    }
                    case '1' -> {
                        Path src = target(dest, link, strip);
                        if (t != null && src != null && Files.exists(src)) {
                            Files.createDirectories(t.getParent());
                            Files.copy(src, t, StandardCopyOption.REPLACE_EXISTING);
                        }
                        skipN(in, size + pad(size));
                    }
                    default -> skipN(in, size + pad(size));
                }
            }
        }
    }

    static boolean readHeader(InputStream in, byte[] b) throws IOException {
        int o = 0;
        while (o < b.length) {
            int n = in.read(b, o, b.length - o);
            if (n < 0) { if (o == 0) return false; throw new EOFException("truncated tar header"); }
            o += n;
        }
        return true;
    }

    static String cstr(byte[] b, int off, int len) {
        int e = off;
        while (e < off + len && b[e] != 0) e++;
        return new String(b, off, e - off, StandardCharsets.UTF_8);
    }

    static long octal(byte[] b, int off, int len) {
        String s = cstr(b, off, len).trim();
        return s.isEmpty() ? 0 : Long.parseLong(s, 8);
    }

    static long pad(long n) { return (512 - n % 512) % 512; }

    static byte[] readN(InputStream in, long n) throws IOException {
        byte[] d = new byte[(int) n];
        int o = 0;
        while (o < d.length) {
            int r = in.read(d, o, d.length - o);
            if (r < 0) throw new EOFException();
            o += r;
        }
        skipN(in, pad(n));
        return d;
    }

    static void copyN(InputStream in, OutputStream o, long n) throws IOException {
        byte[] b = new byte[1 << 16];
        while (n > 0) {
            int r = in.read(b, 0, (int) Math.min(b.length, n));
            if (r < 0) throw new EOFException();
            o.write(b, 0, r);
            n -= r;
        }
    }

    static void skipN(InputStream in, long n) throws IOException {
        while (n > 0) {
            long k = in.skip(n);
            if (k <= 0) { if (in.read() < 0) throw new EOFException(); k = 1; }
            n -= k;
        }
    }

    // ======================================================================
    //  Web form (also used by the GraalVM native binary)
    // ======================================================================

    static void serveWeb(Cfg cfg, Session s) throws Exception {
        if (!Files.isRegularFile(cfg.buildFile)) {
            System.err.println("Build file not found: " + cfg.buildFile.toAbsolutePath());
            System.exit(2);
        }
        String token = UUID.randomUUID().toString();
        HttpServer srv = HttpServer.create(new InetSocketAddress(InetAddress.getByName("127.0.0.1"), cfg.port), 0);
        srv.setExecutor(Executors.newCachedThreadPool());
        srv.createContext("/", ex -> {
            try { route(ex, cfg, s, token); }
            catch (Exception e) { send(ex, 500, "text/plain", String.valueOf(e)); }
            finally { ex.close(); }
        });
        srv.start();
        String url = "http://127.0.0.1:" + srv.getAddress().getPort() + "/";
        System.out.println("AntForm web form: " + url + "   (Ctrl+C or the Quit button to stop)");
        if (cfg.browser) openBrowser(url);
        new CountDownLatch(1).await();
    }

    static void openBrowser(String url) {
        try {
            String os = osName();
            ProcessBuilder pb = os.equals("windows") ? new ProcessBuilder("cmd", "/c", "start", "", url)
                    : os.equals("macos") ? new ProcessBuilder("open", url) : new ProcessBuilder("xdg-open", url);
            pb.redirectErrorStream(true).start();
        } catch (Exception e) {
            System.out.println("Could not open a browser; open the URL above manually.");
        }
    }

    static void route(HttpExchange ex, Cfg cfg, Session s, String token) throws Exception {
        String host = ex.getRequestHeaders().getFirst("Host");   // blocks DNS-rebinding
        if (host == null || !(host.startsWith("127.0.0.1:") || host.startsWith("localhost:"))) {
            send(ex, 403, "text/plain", "forbidden");
            return;
        }
        String path = ex.getRequestURI().getPath();
        if (ex.getRequestMethod().equals("GET")) {
            if (path.equals("/")) {
                String html;
                try { html = page(cfg, parse(cfg.buildFile), token); }
                catch (Exception e) { html = "<!doctype html><meta charset=utf-8><h2>Cannot read " + esc(cfg.buildFile.toString())
                        + "</h2><pre>" + esc(String.valueOf(e)) + "</pre>"; }
                send(ex, 200, "text/html", html);
            } else if (path.equals("/output")) {
                Map<String, List<String>> q = form(ex.getRequestURI().getRawQuery());
                int g, f;
                try { g = Integer.parseInt(one(q, "gen")); f = Integer.parseInt(one(q, "from")); }
                catch (NumberFormatException e) { g = -1; f = 0; }
                send(ex, 200, "application/json", s.json(g, f));
            } else send(ex, 404, "text/plain", "not found");
            return;
        }
        if (!token.equals(ex.getRequestHeaders().getFirst("X-Token"))) {   // blocks cross-site POSTs
            send(ex, 403, "text/plain", "bad token");
            return;
        }
        Map<String, List<String>> f = form(new String(ex.getRequestBody().readAllBytes(), StandardCharsets.UTF_8));
        switch (path) {
            case "/run" -> {
                List<String> defs = new ArrayList<>();
                for (String d : f.getOrDefault("d", List.of())) if (d.indexOf('=') > 0) defs.add(d);
                boolean ok = runBuild(cfg, s, cfg.buildFile, defs, one(f, "extra"), one(f, "targets"));
                send(ex, ok ? 200 : 409, "text/plain", ok ? "started" : "something is already running");
            }
            case "/stop" -> { s.stop(); send(ex, 200, "text/plain", "ok"); }
            case "/download" -> {
                String what = one(f, "what").equals("ant") ? "ant" : "graalvm";
                boolean ok = s.start(() -> download(what, cfg, s));
                send(ex, ok ? 200 : 409, "text/plain", ok ? "started" : "something is already running");
            }
            case "/quit" -> {
                s.stop();
                send(ex, 200, "text/plain", "bye");
                new Thread(() -> { try { Thread.sleep(200); } catch (InterruptedException ignore) { } System.exit(0); }).start();
            }
            default -> send(ex, 404, "text/plain", "not found");
        }
    }

    static void send(HttpExchange ex, int code, String type, String body) throws IOException {
        byte[] b = body.getBytes(StandardCharsets.UTF_8);
        ex.getResponseHeaders().set("Content-Type", type + "; charset=utf-8");
        ex.getResponseHeaders().set("Cache-Control", "no-store");
        ex.sendResponseHeaders(code, b.length == 0 ? -1 : b.length);
        if (b.length > 0) try (OutputStream o = ex.getResponseBody()) { o.write(b); }
    }

    static Map<String, List<String>> form(String body) {
        Map<String, List<String>> m = new LinkedHashMap<>();
        if (body == null || body.isEmpty()) return m;
        for (String p : body.split("&")) {
            int i = p.indexOf('=');
            String k = URLDecoder.decode(i < 0 ? p : p.substring(0, i), StandardCharsets.UTF_8);
            String v = i < 0 ? "" : URLDecoder.decode(p.substring(i + 1), StandardCharsets.UTF_8);
            m.computeIfAbsent(k, x -> new ArrayList<>()).add(v);
        }
        return m;
    }

    static String one(Map<String, List<String>> m, String k) {
        List<String> l = m.get(k);
        return l == null || l.isEmpty() ? "" : l.get(0);
    }

    static String esc(String s) {
        return s.replace("&", "&amp;").replace("<", "&lt;").replace(">", "&gt;").replace("\"", "&quot;");
    }

    static String jstr(String s) {
        StringBuilder b = new StringBuilder("\"");
        for (char c : s.toCharArray()) {
            switch (c) {
                case '"' -> b.append("\\\"");
                case '\\' -> b.append("\\\\");
                case '\n' -> b.append("\\n");
                case '\r' -> b.append("\\r");
                case '\t' -> b.append("\\t");
                case '<' -> b.append("\\u003c");
                default -> { if (c < 0x20) b.append(String.format("\\u%04x", (int) c)); else b.append(c); }
            }
        }
        return b.append('"').toString();
    }

    static String row(boolean on, String name, String value) {
        return "<tr><td><input type=checkbox class=on" + (on ? " checked" : "") + "><td><input class=dn value=\"" + esc(name)
                + "\"><td><input class=dv value=\"" + esc(value) + "\"><td><button type=button class=x title=remove>x</button></tr>";
    }

    static String page(Cfg cfg, Model m, String token) {
        StringBuilder h = new StringBuilder();
        h.append("<!doctype html><html><head><meta charset=utf-8><meta name=viewport content=\"width=device-width,initial-scale=1\">")
         .append("<title>AntForm - ").append(esc(m.project())).append("</title><style>").append(CSS).append("</style></head><body><main>");
        h.append("<h1>").append(esc(m.project().isEmpty() ? "Ant build" : m.project())).append("</h1>");
        h.append("<p class=sub>").append(esc(m.file().toString())).append(" &middot; default target: <b>")
         .append(esc(m.defaultTarget().isEmpty() ? "(none)" : m.defaultTarget())).append("</b></p>");

        h.append("<section><h2>Targets <small>(click to add or remove, in order)</small></h2>");
        for (Target t : m.targets()) {
            String tip = t.depends().isEmpty() ? "" : "depends: " + t.depends();
            h.append("<div class=trow><button type=button class=chip data-t=\"").append(esc(t.name())).append("\" title=\"")
             .append(esc(tip)).append("\">").append(esc(t.name())).append("</button><span>").append(esc(t.description())).append("</span></div>");
        }
        h.append("<p><label>Targets to run, in order (empty = default target)</label><input id=targets autocomplete=off></p></section>");

        h.append("<section><h2>-D defines <small>(checked ones are passed to Ant)</small></h2><table><tbody id=defs>");
        for (Row r : rows(cfg, m)) h.append(row(r.on(), r.name(), r.value()));
        h.append("</tbody></table><p><button type=button id=add>+ add define</button></p>")
         .append("<p><label>Other Ant arguments</label><input id=extra autocomplete=off placeholder=\"-v -k -logfile out.log\"></p></section>");

        h.append("<section><pre id=cmd></pre><button id=run type=button>Run</button> <button id=stop type=button disabled>Stop</button> ")
         .append("<span id=status></span><pre id=out></pre>")
         .append("<p><button id=dlant type=button>Download Ant</button> <button id=dlgraal type=button>Download GraalVM</button> ")
         .append("<button id=quit type=button>Quit</button></p></section></main><script>")
         .append(JS.replace("@TOKEN@", token).replace("@FILE@", jstr(m.file().getFileName().toString())))
         .append("</script></body></html>");
        return h.toString();
    }

    static final String CSS = """
            body{font:14px/1.4 system-ui,sans-serif;margin:0;background:#f5f6f8;color:#1c1e21}
            main{max-width:980px;margin:0 auto;padding:20px}
            h1{margin:0 0 2px}.sub{color:#666;margin:0 0 16px;word-break:break-all}
            section{background:#fff;border:1px solid #dde;border-radius:8px;padding:12px 16px;margin-bottom:14px}
            h2{font-size:15px;margin:0 0 8px}h2 small{font-weight:normal;color:#777}
            label{display:block;color:#555;margin-bottom:3px}
            .trow{display:flex;gap:10px;align-items:center;margin:3px 0}.trow span{color:#666}
            .chip{border:1px solid #99a;background:#fff;border-radius:14px;padding:2px 12px;cursor:pointer;font:inherit}
            .chip.on{background:#2a6df4;color:#fff;border-color:#2a6df4}
            input{font:13px ui-monospace,Consolas,monospace;padding:4px 6px;border:1px solid #bbc;border-radius:4px}
            #targets,#extra,.dn,.dv{width:100%;box-sizing:border-box}
            table{width:100%;border-collapse:collapse}td{padding:2px 4px}td:nth-child(2){width:28%}td:nth-child(1),td:nth-child(4){width:1%}
            pre{background:#101418;color:#d8dee9;padding:10px;border-radius:6px;overflow:auto;margin:8px 0;white-space:pre-wrap}
            #out{height:340px;overflow:auto}
            button{font:inherit;padding:5px 14px;border-radius:5px;cursor:pointer}
            """;

    // No backslashes in here on purpose (this is a Java text block).
    static final String JS = """
            const TOKEN="@TOKEN@", FILE=@FILE@;
            const $=s=>document.querySelector(s), $$=s=>Array.from(document.querySelectorAll(s));
            const sh=s=>/^[A-Za-z0-9_./=:+@%,-]+$/.test(s)?s:`'`+s.split(`'`).join(`'"'"'`)+`'`;
            const targets=()=>$('#targets').value.replace(/,/g,' ').split(' ').filter(Boolean);
            const defs=()=>$$('#defs tr').filter(r=>r.querySelector('.on').checked&&r.querySelector('.dn').value.trim())
              .map(r=>r.querySelector('.dn').value.trim()+'='+r.querySelector('.dv').value);
            function preview(){
              const x=$('#extra').value.trim();
              $('#cmd').textContent=['ant','-f',sh(FILE)].concat(defs().map(d=>sh('-D'+d)),x?[x]:[],targets()).join(' ');
            }
            function mark(){const t=targets();$$('.chip').forEach(b=>b.classList.toggle('on',t.includes(b.dataset.t)));}
            $$('.chip').forEach(b=>b.onclick=()=>{
              const t=targets(),n=b.dataset.t,i=t.indexOf(n);
              if(i<0)t.push(n);else t.splice(i,1);
              $('#targets').value=t.join(' ');mark();preview();
            });
            document.addEventListener('input',()=>{mark();preview();});
            $('#defs').onclick=e=>{if(e.target.classList.contains('x')){e.target.closest('tr').remove();preview();}};
            $('#add').onclick=()=>{
              const tr=document.createElement('tr');
              tr.innerHTML='<td><input type=checkbox class=on checked><td><input class=dn placeholder=name><td><input class=dv placeholder=value><td><button type=button class=x>x</button>';
              $('#defs').appendChild(tr);tr.querySelector('.dn').focus();preview();
            };
            const post=(path,params)=>fetch(path,{method:'POST',headers:{'X-Token':TOKEN},body:new URLSearchParams(params)})
              .then(async r=>{if(!r.ok)alert(await r.text());return r;});
            $('#run').onclick=()=>{
              const p=new URLSearchParams();
              p.set('targets',$('#targets').value);defs().forEach(d=>p.append('d',d));p.set('extra',$('#extra').value);
              post('/run',p);
            };
            $('#stop').onclick=()=>post('/stop',{});
            $('#dlant').onclick=()=>post('/download',{what:'ant'});
            $('#dlgraal').onclick=()=>post('/download',{what:'graalvm'});
            $('#quit').onclick=()=>{post('/quit',{});document.body.innerHTML='<p style="padding:20px">AntForm stopped. You can close this tab.</p>';};
            let gen=-1,from=0;
            async function poll(){
              try{
                const r=await(await fetch('/output?gen='+gen+'&from='+from)).json();
                const o=$('#out');
                if(r.gen!==gen){o.textContent='';gen=r.gen;}
                if(r.text){const bottom=o.scrollTop+o.clientHeight>=o.scrollHeight-20;o.textContent+=r.text;if(bottom)o.scrollTop=o.scrollHeight;}
                from=r.next;
                $('#run').disabled=r.running;$('#stop').disabled=!r.running;
                $('#status').textContent=r.running?'running...':(r.exit>=0?'finished, exit code '+r.exit:'');
              }catch(e){}
              setTimeout(poll,400);
            }
            mark();preview();poll();
            """;

    // ======================================================================
    //  Swing form (JVM only; loaded by name from main)
    // ======================================================================

    public static final class SwingUi {
        final Cfg cfg;
        final Session s;
        final JFrame f = new JFrame("AntForm " + VERSION);
        final JTextField file = new JTextField(), targets = new JTextField(), extra = new JTextField(), cmd = new JTextField();
        final DefaultListModel<Target> tm = new DefaultListModel<>();
        final JList<Target> tl = new JList<>(tm);
        final DefaultTableModel dm = new DefaultTableModel(new Object[]{"Use", "Name", "Value"}, 0) {
            @Override public Class<?> getColumnClass(int c) { return c == 0 ? Boolean.class : String.class; }
        };
        final JTable table = new JTable(dm);
        final JTextArea out = new JTextArea();
        final JButton run = new JButton("Run"), stop = new JButton("Stop");
        Model model;

        public static void show(Cfg cfg, Session s) throws Exception {
            if (java.awt.GraphicsEnvironment.isHeadless()) throw new java.awt.HeadlessException();
            SwingUtilities.invokeAndWait(() -> new SwingUi(cfg, s).f.setVisible(true));
        }

        SwingUi(Cfg cfg, Session s) {
            this.cfg = cfg;
            this.s = s;
            f.setDefaultCloseOperation(WindowConstants.DO_NOTHING_ON_CLOSE);
            f.addWindowListener(new WindowAdapter() {
                @Override public void windowClosing(WindowEvent e) { s.stop(); System.exit(0); }
            });

            Font mono = new Font(Font.MONOSPACED, Font.PLAIN, 12);
            out.setEditable(false);
            out.setFont(mono);
            cmd.setEditable(false);
            cmd.setFont(mono);
            stop.setEnabled(false);
            table.setFillsViewportHeight(true);
            table.getColumnModel().getColumn(0).setMaxWidth(50);
            table.getColumnModel().getColumn(1).setPreferredWidth(160);
            table.getColumnModel().getColumn(2).setPreferredWidth(420);

            tl.setCellRenderer(new DefaultListCellRenderer() {
                @Override public Component getListCellRendererComponent(JList<?> l, Object v, int i, boolean sel, boolean foc) {
                    super.getListCellRendererComponent(l, v, i, sel, foc);
                    Target t = (Target) v;
                    setText(t.description().isEmpty() ? t.name() : t.name() + "  -  " + t.description());
                    setToolTipText(t.depends().isEmpty() ? null : "depends: " + t.depends());
                    return this;
                }
            });
            tl.addMouseListener(new MouseAdapter() {
                @Override public void mouseClicked(MouseEvent e) {
                    if (e.getClickCount() == 2 && tl.getSelectedValue() != null) toggle(tl.getSelectedValue().name());
                }
            });

            // top: build file
            JButton browse = new JButton("Browse..."), reload = new JButton("Reload");
            JPanel fb = new JPanel(new FlowLayout(FlowLayout.RIGHT, 4, 0));
            fb.add(browse);
            fb.add(reload);
            JPanel top = new JPanel(new BorderLayout(6, 0));
            top.add(new JLabel("Build file:"), BorderLayout.WEST);
            top.add(file, BorderLayout.CENTER);
            top.add(fb, BorderLayout.EAST);

            // left: targets
            JScrollPane tsp = new JScrollPane(tl);
            tsp.setBorder(BorderFactory.createTitledBorder("Targets (double-click to add/remove)"));
            tsp.setPreferredSize(new Dimension(320, 100));

            // center: fields + defines
            JPanel r1 = labeled("Targets (in order):", targets), r2 = labeled("Other Ant args:", extra);
            JPanel fields = new JPanel(new GridLayout(2, 1, 0, 6));
            fields.add(r1);
            fields.add(r2);
            JScrollPane dsp = new JScrollPane(table);
            dsp.setBorder(BorderFactory.createTitledBorder("-D defines (checked ones are passed)"));
            JButton add = new JButton("+ Define"), del = new JButton("- Remove");
            JPanel db = new JPanel(new FlowLayout(FlowLayout.LEFT, 4, 0));
            db.add(add);
            db.add(del);
            JPanel center = new JPanel(new BorderLayout(6, 6));
            center.add(fields, BorderLayout.NORTH);
            center.add(dsp, BorderLayout.CENTER);
            center.add(db, BorderLayout.SOUTH);

            // bottom of form: command preview + run/stop
            JPanel rs = new JPanel(new FlowLayout(FlowLayout.RIGHT, 4, 0));
            rs.add(run);
            rs.add(stop);
            JPanel south = new JPanel(new BorderLayout(6, 0));
            south.add(cmd, BorderLayout.CENTER);
            south.add(rs, BorderLayout.EAST);

            JPanel form = new JPanel(new BorderLayout(8, 8));
            form.setBorder(BorderFactory.createEmptyBorder(8, 8, 8, 8));
            form.add(top, BorderLayout.NORTH);
            form.add(tsp, BorderLayout.WEST);
            form.add(center, BorderLayout.CENTER);
            form.add(south, BorderLayout.SOUTH);

            JSplitPane sp = new JSplitPane(JSplitPane.VERTICAL_SPLIT, form, new JScrollPane(out));
            sp.setResizeWeight(0.55);
            f.add(sp);

            JMenuBar mb = new JMenuBar();
            JMenu tools = new JMenu("Tools");
            JMenuItem dla = new JMenuItem("Download Ant"), dlg = new JMenuItem("Download GraalVM"), quit = new JMenuItem("Quit");
            tools.add(dla);
            tools.add(dlg);
            tools.addSeparator();
            tools.add(quit);
            mb.add(tools);
            f.setJMenuBar(mb);
            f.setSize(1100, 780);
            f.setLocationByPlatform(true);

            // behaviour
            file.setText(cfg.buildFile.toString());
            onChange(targets, this::refresh);
            onChange(extra, this::refresh);
            onChange(file, this::refresh);
            dm.addTableModelListener(e -> refresh());
            browse.addActionListener(e -> {
                JFileChooser c = new JFileChooser(cfg.buildFile.toAbsolutePath().getParent() == null ? null
                        : cfg.buildFile.toAbsolutePath().getParent().toFile());
                if (c.showOpenDialog(f) == JFileChooser.APPROVE_OPTION) { file.setText(c.getSelectedFile().getPath()); loadModel(); }
            });
            reload.addActionListener(e -> loadModel());
            file.addActionListener(e -> loadModel());
            add.addActionListener(e -> dm.addRow(new Object[]{true, "", ""}));
            del.addActionListener(e -> {
                if (table.isEditing()) table.getCellEditor().cancelCellEditing();
                int[] sel = table.getSelectedRows();
                for (int i = sel.length - 1; i >= 0; i--) dm.removeRow(sel[i]);
            });
            run.addActionListener(e -> {
                Path b = Paths.get(file.getText().trim());
                out.setText("");
                runBuild(cfg, s, b, defs(true), extra.getText(), targets.getText());
            });
            stop.addActionListener(e -> s.stop());
            dla.addActionListener(e -> startDownload("ant"));
            dlg.addActionListener(e -> startDownload("graalvm"));
            quit.addActionListener(e -> { s.stop(); System.exit(0); });
            s.textListeners.add(t -> SwingUtilities.invokeLater(() -> {
                out.append(t);
                out.setCaretPosition(out.getDocument().getLength());
            }));
            s.stateListeners.add(() -> SwingUtilities.invokeLater(() -> {
                run.setEnabled(!s.running);
                stop.setEnabled(s.running);
            }));
            loadModel();
        }

        static JPanel labeled(String text, JTextField fld) {
            JLabel l = new JLabel(text);
            l.setPreferredSize(new Dimension(130, 24));
            JPanel p = new JPanel(new BorderLayout(6, 0));
            p.add(l, BorderLayout.WEST);
            p.add(fld, BorderLayout.CENTER);
            return p;
        }

        static void onChange(JTextField t, Runnable r) {
            t.getDocument().addDocumentListener(new DocumentListener() {
                public void insertUpdate(DocumentEvent e) { r.run(); }
                public void removeUpdate(DocumentEvent e) { r.run(); }
                public void changedUpdate(DocumentEvent e) { r.run(); }
            });
        }

        void startDownload(String what) {
            out.setText("");
            s.start(() -> download(what, cfg, s));
        }

        void toggle(String name) {
            List<String> t = new ArrayList<>(split(targets.getText()));
            if (!t.remove(name)) t.add(name);
            targets.setText(String.join(" ", t));
        }

        void loadModel() {
            tm.clear();
            model = null;
            try {
                model = parse(Paths.get(file.getText().trim()));
                cfg.buildFile = model.file();
                f.setTitle("AntForm " + VERSION + " - " + (model.project().isEmpty() ? model.file().getFileName() : model.project())
                        + (model.defaultTarget().isEmpty() ? "" : "  (default target: " + model.defaultTarget() + ")"));
                for (Target t : model.targets()) tm.addElement(t);
            } catch (Exception e) {
                JOptionPane.showMessageDialog(f, "Cannot read " + file.getText() + "\n" + e, "AntForm", JOptionPane.WARNING_MESSAGE);
            }
            dm.setRowCount(0);
            for (Row r : rows(cfg, model)) dm.addRow(new Object[]{r.on(), r.name(), r.value()});
            refresh();
        }

        List<String> defs(boolean commitEdit) {
            if (commitEdit && table.isEditing()) table.getCellEditor().stopCellEditing();
            List<String> r = new ArrayList<>();
            for (int i = 0; i < dm.getRowCount(); i++) {
                if (!Boolean.TRUE.equals(dm.getValueAt(i, 0))) continue;
                String n = String.valueOf(dm.getValueAt(i, 1)).trim();
                if (!n.isEmpty()) r.add(n + "=" + dm.getValueAt(i, 2));
            }
            return r;
        }

        void refresh() {
            String name = Paths.get(file.getText().trim().isEmpty() ? "build.xml" : file.getText().trim()).getFileName().toString();
            cmd.setText(preview(name, defs(false), splitArgs(extra.getText()), split(targets.getText())));
        }
    }
}
