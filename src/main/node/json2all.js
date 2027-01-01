"use strict";

// Convert X3D JSON to various formats

process.argv.shift();
process.argv.shift();

import convertJSON from "./convertJSON.js";

convertJSON([
	{ 
	serializer : "TruffleRubySerializer",
	folder : "../truffleruby/net/whole/",
	extension : ".rb",
	codeOutput : "../"
	},
	{ 
	serializer : "JRubySerializer",
	folder : "../jruby/net/whole/",
	extension : ".rb",
	codeOutput : "../"
	},
	{ 
	serializer : "GuraSerializer",
	folder : "../gura/net/whole/",
	extension : ".ura",
	codeOutput : "../"
	},
	{ 
	serializer : "JavaSerializer",
	folder : "../java/net/whole/",
	extension : ".java",
	codeOutput : "../"
	},
	{ 
	serializer : "JavaDividedSerializer",
	folder : "../java/net/divided/",
	extension : ".java",
	codeOutput : "../"
	},
	{ 
	serializer : "DartSerializer",
	folder : "../dart/net/whole/",
	extension : ".dart",
	codeOutput : "../"
	},
	{ 
	serializer : "ECMAScriptSerializer",
	folder : "../node/net/ecma/",
	extension : ".mjs",
	codeOutput : "../"
	},
	{ 
	serializer : 'DOMSerializer',
	folder : "../",
	extension : ".x3d.new"
	},
	{ 
	serializer : 'VRMLScriptSerializer',
	folder : "../vrml/net/whole/",
	extension : ".mjs",
	codeOutput : "../"
	},
	{ 
	serializer : 'NodeSerializer',
	folder : "../node/net/whole/",
	extension : ".js",
	codeOutput : "../"
	},
	{ 
	serializer : 'CSerializer',
	folder : "../c/net/whole/",
	extension : ".c",
	codeOutput : "../"
	},
	{ 
	serializer : 'CppSerializer',
	folder : "../cplusplus/net/whole/",
	extension : ".cpp",
	codeOutput : "../"
	},
	{ 
	serializer : 'CppFunctionBodySerializer',
	folder : "../cplusplus/net/whole/",
	extension : ".h",
	codeOutput : "../"
	},
	{ 
	serializer : 'QuarterSerializer',
	folder : "../quarter/net/whole/",
	extension : ".cpp",
	codeOutput : "../"
	},
	{ 
	serializer : 'JavaScriptSerializer',
	folder : "../graaljs/net/whole/",
	extension : ".js",
	codeOutput : "../"
	},
	{ 
	serializer : 'ClojureSerializer',
	folder : "../clojure/net/whole/",
	extension : ".clj",
	codeOutput : "../"
	},
	{ 
	serializer : 'ClojureDividedSerializer',
	folder : "../clojure/net/divided/",
	extension : ".clj",
	codeOutput : "../"
	{ 
	serializer : 'JavaScriptSerializerNew',
	folder : "../graaljs/net/remove/",
	extension : ".js",
	codeOutput : "../"
	},
	{ 
	serializer : 'PythonSerializer',
	folder : "../python/net/whole/",
	extension : ".py",
	codeOutput : "../"
	},
	{ 
	serializer : 'GraalPySerializer',
	folder : "../graalpy/net/whole/",
	extension : ".py",
	codeOutput : "../"
	},
	{ 
	serializer : 'PascalSerializer',
	folder : "../pascal/net/divided/",
	extension : ".pas",
	codeOutput : "../"
	},
	{ 
	serializer : 'GoSerializer',
	folder : "../go/net/whole/",
	extension : ".go",
	codeOutput : "../"
	}
	]);
process.exit(0);
