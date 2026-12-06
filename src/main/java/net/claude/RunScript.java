package net.claude;

import org.graalvm.polyglot.*;
import java.nio.file.*;

public class RunScript {
    public static void main(String[] args) throws Exception {
        try (Engine engine = Engine.newBuilder()
                .option("engine.WarnInterpreterOnly", "false").build()) {
            int failures = 0;
            for (String arg : args) {
                Path script = Paths.get(arg).toAbsolutePath();
                String name = script.getFileName().toString();
                boolean py = name.endsWith(".py");
                String lang = py ? "python" : "js";

                Context.Builder b = Context.newBuilder(lang)
                        .engine(engine)
                        .allowAllAccess(true);
                if (py) {
                    b.option("python.PythonPath", script.getParent().toString())
                     .arguments("python", new String[] { script.toString() });
                } else {
                    b.option("js.commonjs-require", "true")
                     .option("js.commonjs-require-cwd", script.getParent().toString());
                }
                try (Context ctx = b.build()) {
                    // .mjs is detected as an ES module by file extension
                    ctx.eval(Source.newBuilder(lang, script.toFile()).build());
                } catch (PolyglotException e) {
                    failures++;
                    System.err.println(script + ": " + e.getMessage());
                }
            }
            System.exit(failures == 0 ? 0 : 1);
        }
    }
}
