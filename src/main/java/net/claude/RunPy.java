package net.claude;

import org.graalvm.polyglot.*;
import java.nio.file.*;

public class RunPy {
    public static void main(String[] args) throws Exception {
	System.out.println(javax.xml.parsers.SAXParserFactory.newInstance().getClass());
	System.out.println(javax.xml.parsers.DocumentBuilderFactory.newInstance().getClass());
	System.out.println(javax.xml.transform.TransformerFactory.newInstance().getClass());
        // One Engine shared by all contexts: code is JIT-warmed once.
        try (Engine engine = Engine.newBuilder().option("engine.WarnInterpreterOnly", "false").build()) {
            int failures = 0;
            for (String arg : args) {
                Path script = Paths.get(arg).toAbsolutePath();
                // A fresh Context per script keeps their globals isolated.
                try (Context ctx = Context.newBuilder("python")
                        .engine(engine)
                        .allowAllAccess(true)   // lets Python reach Java classes
                        .option("python.PythonPath", script.getParent().toString())
                        .arguments("python", new String[] { script.toString() })
                        .build()) {
                    ctx.eval(Source.newBuilder("python", script.toFile()).build());
                } catch (PolyglotException e) {
                    failures++;
                    System.err.println(script + ": " + e.getMessage());
                }
            }
            System.exit(failures == 0 ? 0 : 1);
        }
    }
}
