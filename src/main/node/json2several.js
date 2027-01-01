"use strict";

import convertJSON from "./convertJSON.js";

// Convert X3D JSON to various formats

process.argv.shift();
process.argv.shift();

let serializers = "TruffleRuby,JRuby,Gura,Java,JavaDivided,Dart,ECMAScript,DOM,VRMLScript,Node,C,Cpp,CppFunctionBody,Quarter,GraalJS,Clojure,ClojureDivided,GraalJSNew,Python,GraalPy,Pascal,Go";
if (process.argv.length > 0 && process.argv[0] === "-serializers") {
	if (process.argv.length > 1) {
		serializers = process.argv[1];
		process.argv.shift();
		process.argv.shift();
	} else if (process.argv.length === 1) {
		console.error("Usage: node json2several.js [ -serializers Go,Java,Pascal,.. ] file1.json, file2.json, file3.json ...");
		process.exit(0);
	}
}

serializers = serializers.split(",");

const serializer_choices = {
"TruffleRuby":
	{ 
	serializer : "TruffleRubySerializer",
	folder : "../truffleruby/net/whole/",
	extension : ".rb",
	codeOutput : "../"
	},
"JRuby":
	{ 
	serializer : "JRubySerializer",
	folder : "../jruby/net/whole/",
	extension : ".rb",
	codeOutput : "../"
	},
"Gura":
	{ 
	serializer : "GuraSerializer",
	folder : "../gura/net/whole/",
	extension : ".ura",
	codeOutput : "../"
	},
"Java":
	{ 
	serializer : "JavaSerializer",
	folder : "../java/net/whole/",
	extension : ".java",
	codeOutput : "../"
	},
"JavaDivided":
	{
	serializer : "JavaDividedSerializer",
	folder : "../java/net/divided/",
	extension : ".java",
	codeOutput : "../"
	},
"Dart":
	{ 
	serializer : "DartSerializer",
	folder : "../dart/net/whole/",
	extension : ".dart",
	codeOutput : "../"
	},
"ECMAScript":
	{ 
	serializer : "ECMAScriptSerializer",
	folder : "../node/net/ecma/",
	extension : ".mjs",
	codeOutput : "../"
	},
"DOM":
	{ 
	serializer : 'DOMSerializer',
	folder : "../",
	extension : ".x3d.new"
	},
"VRMLScript":
	{ 
	serializer : 'VRMLScriptSerializer',
	folder : "../vrml/net/whole/",
	extension : ".mjs",
	codeOutput : "../"
	},
"Node":
	{ 
	serializer : 'NodeSerializer',
	folder : "../node/net/whole/",
	extension : ".js",
	codeOutput : "../"
	},
"C":
	{ 
	serializer : 'CSerializer',
	folder : "../c/net/whole/",
	extension : ".c",
	codeOutput : "../"
	},
"Cpp":
	{ 
	serializer : 'CppSerializer',
	folder : "../cplusplus/net/whole/",
	extension : ".cpp",
	codeOutput : "../"
	},
"CppFunctionBody":
	{ 
	serializer : 'CppFunctionBodySerializer',
	folder : "../cplusplus/net/whole/",
	extension : ".h",
	codeOutput : "../"
	},
"Quarter":
	{ 
	serializer : 'QuarterSerializer',
	folder : "../quarter/net/whole/",
	extension : ".cpp",
	codeOutput : "../"
	},
"GraalJS":
	{ 
	serializer : 'JavaScriptSerializer',
	folder : "../graaljs/net/whole/",
	extension : ".js",
	codeOutput : "../"
	},
"Clojure":
	{ 
	serializer : 'ClojureSerializer',
	folder : "../clojure/net/whole/",
	extension : ".clj",
	codeOutput : "../../../../"
	},
"ClojureDivided":
	{ 
	serializer : 'ClojureDividedSerializer',
	folder : "../clojure/net/divided/",
	extension : ".clj",
	codeOutput : "../../../../"
	},
"GraalJSNew":
	{ 
	serializer : 'JavaScriptSerializerNew',
	folder : "../graaljs/net/remove/",
	extension : ".js",
	codeOutput : "../"
	},
"Python":
	{ 
	serializer : 'PythonSerializer',
	folder : "../python/net/whole/",
	extension : ".py",
	codeOutput : "../"
	},
"GraalPy":
	{ 
	serializer : 'GraalPySerializer',
	folder : "../graalpy/net/whole/",
	extension : ".py",
	codeOutput : "../"
	},
"Pascal":
	{ 
	serializer : 'PascalSerializer',
	folder : "../pascal/net/divided/",
	extension : ".pas",
	codeOutput : "../"
	},
"Go":
	{ 
	serializer : 'GoSerializer',
	folder : "../go/net/whole/",
	extension : ".go",
	codeOutput : "../"
	}
};

let picked = [];
for (const choice of serializers) {
  if (typeof serializer_choices[choice] !== 'undefined') {
  	picked.push(serializer_choices[choice]);
  } else {
  	console.error("Undefined serializer:", choice);
  }
}

console.debug(picked);
convertJSON(picked);

process.exit(0);
