"use strict";

// Convert X3D JSON to JAVA

process.argv.shift();
process.argv.shift();

import convertJSON from "./convertJSON.js";

convertJSON([{ 
	serializer : 'CppSerializer',
	folder : "../cplusplus/net/whole/",
	extension : ".cpp",
	codeOutput : "../",
	},
	{ 
	serializer : 'CppFunctionBodySerializer',
	folder : "../cplusplus/net/whole/",
	extension : ".h",
	codeOutput : "../"
	}
]);
