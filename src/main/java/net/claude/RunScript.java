package net.claude;

import org.graalvm.polyglot.*;
import org.graalvm.polyglot.io.ByteSequence;
import java.nio.file.*;

public class RunScript {
    static String languageFor(String name) {
        if (name.endsWith(".py"))   return "python";
        if (name.endsWith(".rb"))   return "ruby";
        if (name.endsWith(".wasm")) return "wasm";
        if (name.endsWith(".js") || name.endsWith(".mjs")) return "js";
        throw new IllegalArgumentException("Unknown script type: " + name);
    }

    public static void main(String[] args) throws Exception {
        try (Engine engine = Engine.newBuilder()
                .option("engine.WarnInterpreterOnly", "false").build()) {
            int failures = 0;
            for (String arg : args) {
                Path script = Paths.get(arg).toAbsolutePath();
                String name = script.getFileName().toString();
                String lang = languageFor(name);

                Context.Builder b = Context.newBuilder(lang)
                        .engine(engine)
                        .allowAllAccess(true);
                switch (lang) {
                    case "python" -> b.option("python.PythonPath", script.getParent().toString())
                                      .arguments("python", new String[] { script.toString() });
                    case "js"     -> b.option("js.commonjs-require", "true")
                                      .option("js.commonjs-require-cwd", script.getParent().toString());
                    case "wasm"   -> b.option("wasm.Builtins", "wasi_snapshot_preview1");
                    case "ruby"   -> { /* require_relative works via the Source's file path */ }
                }
                try (Context ctx = b.build()) {
                    if (lang.equals("wasm")) {
                        String mod = name.substring(0, name.lastIndexOf('.'));
                        byte[] bin = Files.readAllBytes(script);
                        ctx.eval(Source.newBuilder("wasm", ByteSequence.create(bin), mod).build());
                        Value m = ctx.getBindings("wasm").getMember(mod);
                        if (m.hasMember("_initialize"))  m.getMember("_initialize").executeVoid();
                        else if (m.hasMember("_start"))  m.getMember("_start").executeVoid();
                    } else {
                        ctx.eval(Source.newBuilder(lang, script.toFile()).build());
                    }
                } catch (Exception e) {
                    failures++;
                    System.err.println("RunScript.java: "+script + ": " + e.getMessage()+" "+e.toString());
		    if (e.getMessage() == null) {
		    	e.printStackTrace(System.err);
		    }
                }
            }
            System.exit(failures == 0 ? 0 : 1);
        }
    }
}
