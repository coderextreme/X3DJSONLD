"use strict";

const DOUBLE_SUFFIX = '';
const FLOAT_SUFFIX = '';

if (typeof window === 'undefined') {
  var fs = await import('fs');
}

/**
 * Default thresholds chosen with wide safety margins beneath Clojure compiler
 * and JVM class-file limits (JVMS §4.11):
 *   - Method bytecode size limit:       65,535 bytes (JVMS §4.7.3)
 *     (Clojure boxes primitives inside vector literals [...], so bytecode grows
 *      ~1.8x–2.5x faster per array element than raw Java array initializers.)
 *   - Constant pool entries limit:      65,535 slots (JVMS §4.1)
 *   - Modified UTF-8 string limit:      65,535 bytes (JVMS §4.4.7)
 *   - Clojure reader/compiler AST depth (doto macroexpansion StackOverflowError)
 */
const DEFAULT_OPTIONS = {
	maxArrayChunkFloats: 400,
	maxArrayChunkDoubles: 250, // doubles consume 2 constant-pool slots each
	maxArrayChunkInts: 400,
	maxArrayChunkBooleans: 600,
	maxArrayChunkStrings: 180,
	maxArrayChunkCost: 7000,   // max estimated bytecode bytes per array chunk fn
	maxArrayChunkCpSlots: 900, // max estimated CP slots per array chunk fn
	maxUtf8Bytes: 16000,       // safe margin below 65,535 Modified UTF-8 bytes
	maxOpsPerMethod: 28,       // max attribute/child/comment ops per fn
	maxMethodCost: 10000,      // max estimated bytecode bytes per fn
	maxInlineNodeCost: 12,     // extract subtrees above this complexity score
	maxDepthPerMethod: 7,      // max inline doto nesting depth per fn
	maxRefsPerClass: 32,       // balanced combiner fan-out per helper fn
	outputClassicVRML: true,   // emit (.toFileClassicVRML ...)
	safeHexUnsignedInt: true,  // wrap int > 2147483647 to signed 32-bit int
	safeSourceCodeEscape: true // split oversized CDATA setSourceCode via StringBuilder
};

export default function ClojureDividedSerializer (options) {
	this.code = [];
	this.codeno = 0;
	this.preno = 0;
	this.options = Object.assign({}, DEFAULT_OPTIONS, options || {});
	this._resetState();
}

ClojureDividedSerializer.DEFAULT_OPTIONS = DEFAULT_OPTIONS;

function modifiedUtf8ByteLength (str) {
	let bytes = 0;
	for (let i = 0; i < str.length; i++) {
		const c = str.charCodeAt(i);
		if (c >= 0x0001 && c <= 0x007F) bytes += 1;
		else if (c === 0x0000 || (c >= 0x0080 && c <= 0x07FF)) bytes += 2;
		else bytes += 3;
	}
	return bytes;
}

function modifiedUtf8ByteLengthEscaped (escaped) {
	let bytes = 0;
	for (let i = 0; i < escaped.length; i++) {
		const ch = escaped.charAt(i);
		if (ch === '\\' && i + 1 < escaped.length) {
			const next = escaped.charAt(i + 1);
			if (next === 'u' && i + 5 < escaped.length) {
				const hex = escaped.substr(i + 2, 4);
				if (/^[0-9a-fA-F]{4}$/.test(hex)) {
					const code = parseInt(hex, 16);
					if (code >= 0x0001 && code <= 0x007F) bytes += 1;
					else if (code === 0x0000 || (code >= 0x0080 && code <= 0x07FF)) bytes += 2;
					else bytes += 3;
					i += 5;
					continue;
				}
			}
			bytes += 1;
			i += 1;
			continue;
		}
		const c = escaped.charCodeAt(i);
		if (c >= 0x0001 && c <= 0x007F) bytes += 1;
		else if (c === 0x0000 || (c >= 0x0080 && c <= 0x07FF)) bytes += 2;
		else bytes += 3;
	}
	return bytes;
}

function escapeRawForClojureString (str) {
	let out = "";
	for (let i = 0; i < str.length; i++) {
		const ch = str.charAt(i);
		if (ch === '\\') out += '\\\\';
		else if (ch === '"') out += '\\"';
		else if (ch === '\n') out += '\\n';
		else if (ch === '\r') out += '\\r';
		else out += ch;
	}
	return out;
}

function escapeFilePath (str) {
	return String(str)
		.replace(/\\/g, '\\\\')
		.replace(/"/g, '\\"')
		.replace(/\r/g, '\\r')
		.replace(/\n/g, '\\n');
}

function splitEscapedString (escaped, maxUtf8Bytes) {
	const chunks = [];
	let start = 0;
	let bytes = 0;
	let i = 0;
	const limit = Math.max(16, maxUtf8Bytes);

	while (i < escaped.length) {
		let tokenEnd = i + 1;
		let tokenBytes = 0;
		let isHighSurrogate = false;

		const ch = escaped.charAt(i);
		if (ch === '\\' && i + 1 < escaped.length) {
			const next = escaped.charAt(i + 1);
			if (next === 'u' && i + 5 < escaped.length) {
				const hex = escaped.substr(i + 2, 4);
				if (/^[0-9a-fA-F]{4}$/.test(hex)) {
					const code = parseInt(hex, 16);
					tokenEnd = i + 6;
					if (code >= 0x0001 && code <= 0x007F) tokenBytes = 1;
					else if (code === 0x0000 || (code >= 0x0080 && code <= 0x07FF)) tokenBytes = 2;
					else tokenBytes = 3;
					if (code >= 0xD800 && code <= 0xDBFF) isHighSurrogate = true;
				} else {
					tokenEnd = i + 2;
					tokenBytes = 1;
				}
			} else {
				tokenEnd = i + 2;
				tokenBytes = 1;
			}
		} else {
			const c = escaped.charCodeAt(i);
			if (c >= 0x0001 && c <= 0x007F) tokenBytes = 1;
			else if (c === 0x0000 || (c >= 0x0080 && c <= 0x07FF)) tokenBytes = 2;
			else tokenBytes = 3;
			if (c >= 0xD800 && c <= 0xDBFF) isHighSurrogate = true;
		}

		if (isHighSurrogate && tokenEnd < escaped.length) {
			let nextEnd = tokenEnd + 1;
			let nextBytes = 0;
			let isLow = false;
			if (escaped.charAt(tokenEnd) === '\\' && escaped.charAt(tokenEnd + 1) === 'u' && tokenEnd + 5 < escaped.length) {
				const hex2 = escaped.substr(tokenEnd + 2, 4);
				if (/^[0-9a-fA-F]{4}$/.test(hex2)) {
					const code2 = parseInt(hex2, 16);
					if (code2 >= 0xDC00 && code2 <= 0xDFFF) {
						nextEnd = tokenEnd + 6;
						nextBytes = 3;
						isLow = true;
					}
				}
			} else {
				const c2 = escaped.charCodeAt(tokenEnd);
				if (c2 >= 0xDC00 && c2 <= 0xDFFF) {
					nextEnd = tokenEnd + 1;
					nextBytes = 3;
					isLow = true;
				}
			}
			if (isLow) {
				tokenEnd = nextEnd;
				tokenBytes += nextBytes;
			}
		}

		if (bytes > 0 && bytes + tokenBytes > limit) {
			chunks.push(escaped.slice(start, i));
			start = i;
			bytes = 0;
		}
		bytes += tokenBytes;
		i = tokenEnd;
	}

	if (start < escaped.length) {
		chunks.push(escaped.slice(start));
	}
	return chunks.length > 0 ? chunks : [""];
}

function splitRawString (raw, maxUtf8Bytes) {
	const chunks = [];
	let start = 0;
	let bytes = 0;
	let i = 0;
	const limit = Math.max(16, maxUtf8Bytes);

	while (i < raw.length) {
		const c = raw.charCodeAt(i);
		let step = 1;
		let tokenBytes = 0;
		if (c >= 0xD800 && c <= 0xDBFF && i + 1 < raw.length) {
			const c2 = raw.charCodeAt(i + 1);
			if (c2 >= 0xDC00 && c2 <= 0xDFFF) {
				step = 2;
				tokenBytes = 6;
			} else {
				tokenBytes = 3;
			}
		} else if (c >= 0x0001 && c <= 0x007F) {
			tokenBytes = 1;
		} else if (c === 0x0000 || (c >= 0x0080 && c <= 0x07FF)) {
			tokenBytes = 2;
		} else {
			tokenBytes = 3;
		}

		if (bytes > 0 && bytes + tokenBytes > limit) {
			chunks.push(raw.slice(start, i));
			start = i;
			bytes = 0;
		}
		bytes += tokenBytes;
		i += step;
	}

	if (start < raw.length) {
		chunks.push(raw.slice(start));
	}
	return chunks.length > 0 ? chunks : [""];
}

function getArrayTypeMeta (type) {
	if (type === "float") {
		return { hint: "^floats", ctor: "float-array", alloc: function (n) { return "(float-array " + n + ")"; } };
	}
	if (type === "double") {
		return { hint: "^doubles", ctor: "double-array", alloc: function (n) { return "(double-array " + n + ")"; } };
	}
	if (type === "int") {
		return { hint: "^ints", ctor: "int-array", alloc: function (n) { return "(int-array " + n + ")"; } };
	}
	if (type === "boolean") {
		return { hint: "^booleans", ctor: "boolean-array", alloc: function (n) { return "(boolean-array " + n + ")"; } };
	}
	return {
		hint: '^"[Ljava.lang.String;"',
		ctor: "into-array String",
		alloc: function (n) { return "(make-array String " + n + ")"; }
	};
}

function ensureDecimal (strVal) {
	const t = String(strVal).trim();
	if (t === "") return t;
	if (t.indexOf('.') < 0 && t.indexOf('e') < 0 && t.indexOf('E') < 0) {
		return t + ".0";
	}
	return t;
}

ClojureDividedSerializer.prototype = {
	_resetState : function () {
		this.helpers = [];
		this.counters = {
			array: 0,
			arrayGroup: 0,
			arrayRoot: 0,
			string: 0,
			stringGroup: 0,
			stringRoot: 0,
			node: 0,
			batch: 0,
			batchGroup: 0
		};
	},

	_nextFnName : function (kind, tag) {
		return "__x3d-" + tag + (this.counters[kind]++);
	},

	_pushHelper : function (code) {
		this.helpers.push(code);
	},

	emitClojureStringExpr : function (value, alreadyEscaped) {
		const maxUtf8 = Math.max(16, this.options.maxUtf8Bytes || 16000);
		const byteLen = alreadyEscaped
			? modifiedUtf8ByteLengthEscaped(value)
			: modifiedUtf8ByteLength(value);

		if (byteLen <= maxUtf8) {
			const body = alreadyEscaped ? value : escapeRawForClojureString(value);
			return '"' + body + '"';
		}

		const escapedChunks = alreadyEscaped
			? splitEscapedString(value, maxUtf8)
			: splitRawString(value, maxUtf8).map(escapeRawForClojureString);

		const maxRefs = Math.max(2, this.options.maxRefsPerClass || 32);
		const chunkFns = [];

		for (let i = 0; i < escapedChunks.length; i++) {
			const fnName = this._nextFnName("string", "s");
			this._pushHelper(
				"(defn- " + fnName + " [^StringBuilder sb]\n" +
				'  (.append sb "' + escapedChunks[i] + '"))\n'
			);
			chunkFns.push(fnName);
		}

		let currentLevel = chunkFns;
		while (currentLevel.length > maxRefs) {
			const nextLevel = [];
			for (let g = 0; g < currentLevel.length; g += maxRefs) {
				const slice = currentLevel.slice(g, g + maxRefs);
				const gName = this._nextFnName("stringGroup", "sg");
				let body = "";
				for (let k = 0; k < slice.length; k++) {
					body += "  (" + slice[k] + " sb)\n";
				}
				this._pushHelper(
					"(defn- " + gName + " [^StringBuilder sb]\n" +
					body + ")\n"
				);
				nextLevel.push(gName);
			}
			currentLevel = nextLevel;
		}

		const rName = this._nextFnName("stringRoot", "sr");
		let rBody = "  (let [sb (StringBuilder. " + byteLen + ")]\n";
		for (let k = 0; k < currentLevel.length; k++) {
			rBody += "    (" + currentLevel[k] + " sb)\n";
		}
		rBody += "    (.toString sb))";
		this._pushHelper(
			"(defn- " + rName + " ^String []\n" +
			rBody + ")\n"
		);

		return "(" + rName + ")";
	},

	_formatIntToken : function (rawToken) {
		const trimmed = String(rawToken).trim();
		if (trimmed === "") return trimmed;
		if (this.options.safeHexUnsignedInt && /^\d+$/.test(trimmed)) {
			const num = Number(trimmed);
			if (num > 0x7fffffff && num <= 0xffffffff) {
				return String(num - 4294967296);
			}
		}
		return trimmed;
	},

	_getChunkSizeForType : function (type) {
		if (type === "double") return Math.max(10, this.options.maxArrayChunkDoubles || 250);
		if (type === "float") return Math.max(10, this.options.maxArrayChunkFloats || 400);
		if (type === "int") return Math.max(10, this.options.maxArrayChunkInts || 400);
		if (type === "boolean") return Math.max(10, this.options.maxArrayChunkBooleans || 600);
		if (type === "into" || type === "java.lang.String") return Math.max(5, this.options.maxArrayChunkStrings || 180);
		return 350;
	},

	_estimateTokenCost : function (type, formattedExpr) {
		if (type === "double") return { bytes: 14, cp: 2 };
		if (type === "float") return { bytes: 12, cp: 1 };
		if (type === "int") return { bytes: 12, cp: 1 };
		if (type === "boolean") return { bytes: 9, cp: 0 };
		if (type === "into" || type === "java.lang.String") {
			if (!formattedExpr.startsWith('"')) return { bytes: 11, cp: 3 };
			return { bytes: 11, cp: 2 };
		}
		return { bytes: 12, cp: 1 };
	},

	_formatArrayElements : function (type, values, lead, trail) {
		const out = [];
		for (let i = 0; i < values.length; i++) {
			const v = values[i];
			if (type === "int") {
				const t = this._formatIntToken(v);
				if (t !== "") out.push(t);
			} else if (type === "into" || type === "java.lang.String") {
				out.push(this.emitClojureStringExpr(String(v), true));
			} else if (type === "float" || type === "double") {
				const t = String(v).trim();
				if (t !== "") out.push(t + (type === "float" ? FLOAT_SUFFIX : DOUBLE_SUFFIX));
			} else if (type === "boolean") {
				const t = String(v).trim();
				if (t !== "") out.push(t);
			} else {
				const t = String(v).trim();
				if (t !== "") out.push(lead + t + trail);
			}
		}
		return out;
	},

	printSubArray : function (attrType, type, values, co, j, lead, trail) {
		const formatted = this._formatArrayElements(type, values, lead, trail);
		const totalLen = formatted.length;
		const meta = getArrayTypeMeta(type);

		if (totalLen === 0) {
			return meta.alloc(0);
		}

		const maxChunkLen = this._getChunkSizeForType(type);
		const maxBytes = Math.max(500, this.options.maxArrayChunkCost || 7000);
		const maxCp = Math.max(50, this.options.maxArrayChunkCpSlots || 900);

		let estBytes = 12;
		let estCp = 3;
		let needsSplit = totalLen > maxChunkLen;
		if (!needsSplit) {
			for (let i = 0; i < totalLen; i++) {
				const c = this._estimateTokenCost(type, formatted[i]);
				estBytes += c.bytes;
				estCp += c.cp;
				if (estBytes > maxBytes || estCp > maxCp) {
					needsSplit = true;
					break;
				}
			}
		}

		if (!needsSplit) {
			return "(" + meta.ctor + " [" + formatted.join(" ") + "])";
		}

		const chunks = [];
		let offset = 0;
		while (offset < totalLen) {
			let count = 0;
			let cBytes = 24;
			let cCp = 8;
			while (offset + count < totalLen && count < maxChunkLen) {
				const cost = this._estimateTokenCost(type, formatted[offset + count]);
				if (count > 0 && (cBytes + cost.bytes > maxBytes || cCp + cost.cp > maxCp)) {
					break;
				}
				cBytes += cost.bytes;
				cCp += cost.cp;
				count++;
			}
			chunks.push({ offset: offset, items: formatted.slice(offset, offset + count) });
			offset += count;
		}

		const chunkFns = [];
		for (let i = 0; i < chunks.length; i++) {
			const ch = chunks[i];
			const fnName = this._nextFnName("array", "a");
			this._pushHelper(
				"(defn- " + fnName + " [" + meta.hint + " target]\n" +
				"  (let [" + meta.hint + " src (" + meta.ctor + " [" + ch.items.join(" ") + "])]\n" +
				"    (System/arraycopy src 0 target " + ch.offset + " (alength src))))\n"
			);
			chunkFns.push(fnName);
		}

		const maxRefs = Math.max(2, this.options.maxRefsPerClass || 32);
		let currentLevel = chunkFns;
		while (currentLevel.length > maxRefs) {
			const nextLevel = [];
			for (let g = 0; g < currentLevel.length; g += maxRefs) {
				const slice = currentLevel.slice(g, g + maxRefs);
				const gName = this._nextFnName("arrayGroup", "g");
				let body = "";
				for (let k = 0; k < slice.length; k++) {
					body += "  (" + slice[k] + " target)\n";
				}
				this._pushHelper(
					"(defn- " + gName + " [" + meta.hint + " target]\n" +
					body + ")\n"
				);
				nextLevel.push(gName);
			}
			currentLevel = nextLevel;
		}

		const rName = this._nextFnName("arrayRoot", "r");
		let rBody = "  (let [" + meta.hint + " target " + meta.alloc(totalLen) + "]\n";
		for (let k = 0; k < currentLevel.length; k++) {
			rBody += "    (" + currentLevel[k] + " target)\n";
		}
		rBody += "    target)";
		this._pushHelper(
			"(defn- " + rName + " " + meta.hint + " []\n" +
			rBody + ")\n"
		);

		return "(" + rName + ")";
	},

	_formatSetSourceCode : function (rawValue) {
		const transformed = "ecmascript:" + rawValue.split(/\r?\n/).map(function (x) {
			return x
				.replace(/\\/g, '\\\\')
				.replace(/"/g, '\\"')
				.replace("ecmascript:", "");
		}).join('\n');

		if (!this.options.safeSourceCodeEscape) {
			return '"' + transformed + '"';
		}

		const maxUtf8 = Math.max(16, this.options.maxUtf8Bytes || 16000);
		if (modifiedUtf8ByteLengthEscaped(transformed) <= maxUtf8 && transformed.indexOf('\r') === -1) {
			return '"' + transformed + '"';
		}
		const safeEscaped = transformed.replace(/\r/g, '\\r').replace(/\n/g, '\\n');
		return this.emitClojureStringExpr(safeEscaped, true);
	},

	_formatCommentArg : function (rawComment) {
		const maxUtf8 = Math.max(16, this.options.maxUtf8Bytes || 16000);
		const byteLen = modifiedUtf8ByteLength(rawComment);
		if (byteLen <= maxUtf8) {
			const y = rawComment
				.replace(/\\/g, '\\\\')
				.replace(/"/g, '\\"')
				.replace(/\r/g, '\\r');
			return '"' + y + '"';
		}
		return this.emitClojureStringExpr(rawComment, false);
	},

	loadTextArea : function (text, stack, json, element, clazz, mapToMethod, fieldTypes) {
		this.code = [];
		this.codeno = 0;
		this.preno = 0;
		this._resetState();

		const nsIdx = Math.max(clazz.lastIndexOf("/"), clazz.lastIndexOf("\\"));
		const nsName = clazz.substring(nsIdx + 1);
		const escapedClazz = escapeFilePath(clazz);

		stack.unshift(this.preno);
		this.preno++;
		const rootSym = element.nodeName + stack[0];

		const rootRep = this._buildNodeRepresentation(element, "", mapToMethod, fieldTypes, 1, stack, true);

		let str = "";
		str += "(ns " + nsName + "\n";
		str += "  (:import " + text + "))\n";
		str += "(org.web3d.x3d.jsail.ConfigurationProperties/setXsltEngine org.web3d.x3d.jsail.ConfigurationProperties/XSLT_ENGINE_NATIVE_JAVA)\n";
		str += "(org.web3d.x3d.jsail.ConfigurationProperties/setDeleteIntermediateFiles true)\n";
		str += "(org.web3d.x3d.jsail.ConfigurationProperties/setStripTrailingZeroes true)\n";
		str += "(org.web3d.x3d.jsail.ConfigurationProperties/setStripDefaultAttributes true)\n";

		if (this.helpers.length > 0) {
			str += "\n" + this.helpers.join("\n") + "\n";
		}

		str += "(def " + rootSym + " " + rootRep.expr + ")\n";
		str += '(.toFileX3D ' + rootSym + ' "../' + escapedClazz + '.new.clojure.divided.x3d")\n';
		if (this.options.outputClassicVRML) {
			str += '(.toFileClassicVRML ' + rootSym + ' "../' + escapedClazz + '.new.clojure.divided.x3dv")\n';
		} else {
			str += '; (.toFileClassicVRML ' + rootSym + ' "../' + escapedClazz + '.new.clojure.divided.x3dv")\n';
		}
		str += '(.toFileJSON ' + rootSym + ' "../' + escapedClazz + '.new.clojure.divided.json")\n';
		str += "(defn -main []\n";
		str += '  (println "Hello from your clojure.divided.main function!"))';

		stack.shift();
		return str;
	},

	serializeToString : function (json, element, clazz, mapToMethod, fieldTypes) {
		var str = "";
		var stack = [];

		if (typeof fs === 'object') {
			str += this.loadTextArea(fs.readFileSync("../clojure/net/divided/data/X3Dautoclass.clj").toString(), stack, json, element, clazz, mapToMethod, fieldTypes);
			return str;
		} else {
			return (async function (serializer) {
				try {
					const response = await fetch("../clojure/net/divided/data/X3Dautoclass.clj");
					if (!response.ok) {
						throw new Error(`HTTP error! status: ${response.status}`);
					}
					str += serializer.loadTextArea(await response.text(), stack, json, element, clazz, mapToMethod, fieldTypes);
					document.getElementById('clojure').value = str;
					return str;
				} catch (error) {
					console.error('Error loading Clojure file:', error);
					document.getElementById('clojure').value = 'Error loading Clojure file: ' + error.message;
				}
			})(this);
		}
	},

	printParentChild : function (element, node, cn, mapToMethod, n) {
		var prepre = ".";
		var addpre = "set";
		if (cn > 0 && node.nodeName !== 'IS') {
			addpre = "add";
		}
		if (node.nodeName === 'field') {
			addpre = "add";
		}

		var method = node.nodeName;
		if (typeof mapToMethod[element.nodeName] === 'object') {
			if (typeof mapToMethod[element.nodeName][node.nodeName] === 'string') {
				addpre = "";
				method = mapToMethod[element.nodeName][node.nodeName];
			} else {
				method = method.charAt(0).toUpperCase() + method.slice(1);
			}
		} else if (typeof mapToMethod[element.nodeName] === 'string') {
			addpre = "";
			method = mapToMethod[element.nodeName];
		} else {
			method = method.charAt(0).toUpperCase() + method.slice(1);
		}
		for (var a in node.attributes) {
			var attrs = node.attributes;
			try {
				parseInt(a);
				var attrsa = attrs[a];
				if (attrs.hasOwnProperty(a) && attrsa.nodeType == 2) {
					var attr = attrsa.nodeName;
					if (attr === "containerField") {
						if (method === "setShaders") {
							method = "addShaders";
							addpre = "";
						} else {
							if (attrs[a].nodeValue === "joints"
								|| attrs[a].nodeValue === "sites"
								|| attrs[a].nodeValue === "skin"
								|| attrs[a].nodeValue === "viewpoints"
								|| attrs[a].nodeValue === "skeleton"
								|| attrs[a].nodeValue === "segments"
							) {
								method = "add" + attrs[a].nodeValue.charAt(0).toUpperCase() + attrs[a].nodeValue.slice(1);
							} else if (method === "addValue") {
							} else {
								method = "set" + attrs[a].nodeValue.charAt(0).toUpperCase() + attrs[a].nodeValue.slice(1);
							}
							addpre = "";
						}
					}
				}
			} catch (e) {
				console.error(e);
			}
		}
		if (node.nodeName === "IS") {
			method = "IS";
			addpre = "set";
		}
		if (addpre + method === "setJoints") {
			method = "Joints";
			addpre = "add";
		}
		if (addpre + method === "setSegments") {
			method = "Segments";
			addpre = "add";
		}
		if (addpre+method === "setBack") {
			method = "BackTexture";
			addpre = "set";
		}
		if (addpre+method === "setFront") {
			method = "FrontTexture";
			addpre = "set";
		}
		if (addpre+method === "setLeft") {
			method = "LeftTexture";
			addpre = "set";
		}
		if (addpre+method === "setRight") {
			method = "RightTexture";
			addpre = "set";
		}
		if (addpre+method === "setTop") {
			method = "TopTexture";
			addpre = "set";
		}
		if (addpre+method === "setBottom") {
			method = "BottomTexture";
			addpre = "set";
		}
		if (element.nodeName === 'Scene' && addpre+method === "setMetadata") {
			method = "Metadata";
			addpre = "add";
		}
		if (element.nodeName === 'HAnimHumanoid' && addpre+method === "addValue") {
			method = "Metadata";
			addpre = "set";
		}
		if (element.nodeName === 'HAnimHumanoid' && addpre+method === "addMetadata") {
			method = "Metadata";
			addpre = "set";
		}
		if (element.nodeName === 'Text' && addpre+method === "addValue") {
			method = "Metadata";
			addpre = "set";
		}
		if (element.nodeName === 'Shape' && addpre+method === "addValue") {
			method = "Metadata";
			addpre = "set";
		}
		if (element.nodeName === 'Shape' && addpre+method === "setValue") {
			method = "Metadata";
			addpre = "set";
		}
		if (element.nodeName === 'Shape' && addpre+method === "addMetadata") {
			method = "Metadata";
			addpre = "set";
		}
		if (node.nodeName.startsWith("Metadata") && !element.nodeName.startsWith("Metadata") && addpre+method === "addChild") {
			method = "Metadata";
			addpre = "add";
		}
		/*
		if (element.nodeName === 'Scene' && addpre + method === "setMetadata") {
			method = "Metadata";
			addpre = "add";
		}
		if (element.nodeName === 'HAnimHumanoid' && addpre + method === "addValue") {
			method = "Metadata";
			addpre = "set";
		}
		if (element.nodeName === 'HAnimHumanoid' && addpre + method === "addMetadata") {
			method = "Metadata";
			addpre = "set";
		}
		if (element.nodeName === 'Text' && addpre + method === "addValue") {
			method = "Metadata";
			addpre = "set";
		}
		if (element.nodeName === 'Shape' && addpre + method === "addValue") {
			method = "Metadata";
			addpre = "set";
		}
		if (element.nodeName === 'Shape' && addpre + method === "addMetadata") {
			method = "Metadata";
			addpre = "set";
		}
		if (node.nodeName.startsWith("Metadata") && !element.nodeName.startsWith("Metadata") && addpre + method === "addChild") {
			method = "Metadata";
			addpre = "add";
		}
		*/
		if (node.nodeName === 'LayerSet' && addpre + method === "addChild") {
			method = "LayerSet";
			addpre = "add";
		}
		if (element.nodeName === "field" && addpre + method === "addJoints") {
			method = "Child";
			addpre = "add";
		}
		return prepre + addpre + method;
	},

	stringValue : function (attrsa, attr, attrType, element) {
		var strval;
		var nodeValue = attrsa.nodeValue;
		if (nodeValue === 'NULL') {
			strval = "";
		} else if (attrType === "SFString") {
			if (attr === "accessType") {
				strval = this.emitClojureStringExpr(nodeValue, false);
			} else {
				var escSf = nodeValue
					.replace(/\\n/g, '\\\\n')
					.replace(/\\?"/g, '\\"')
					.replace(/\r/g, '\\r');
				strval = this.emitClojureStringExpr(escSf, true);
			}
		} else if (attrType === "SFInt32") {
			strval = this._formatIntToken(nodeValue);
		} else if (attrType === "SFFloat") {
			strval = ensureDecimal(nodeValue) + FLOAT_SUFFIX;
		} else if (attrType === "SFDouble") {
			strval = ensureDecimal(nodeValue) + DOUBLE_SUFFIX;
		} else if (attrType === "SFBool") {
			strval = nodeValue.trim();
		} else if (attrType === "SFTime") {
			strval = ensureDecimal(nodeValue) + DOUBLE_SUFFIX;
		} else if (attrType === "MFTime") {
			var tVals = nodeValue.trim() === "" ? [] : nodeValue.trim().split(/[ ,\t\r\n]+/);
			strval = this.printSubArray(attrType, "double", tVals, this.codeno, DOUBLE_SUFFIX + ' ', '', DOUBLE_SUFFIX);
		} else if (attrType === "MFString") {
			var trimmedMf = nodeValue.replace(/^ *(.*) *$/, "$1");
			var mfItems = [];
			if (trimmedMf.length >= 2) {
				mfItems = trimmedMf.substr(1, trimmedMf.length - 2).split(/"[ ,\t\r\n]+"/).map(function (x) {
					return x
						.replace(/(\\\\+)/g, '$1$1')
						.replace(/\\\\"/g, '\\"')
						.replace(/""/g, '\\"\\"')
						.replace(/&quot;&quot;/g, '\\"\\"')
						.replace(/\\n/g, '\\n')
						.replace(/\r/g, '\\r');
				});
			}
			strval = this.printSubArray(attrType, "into", mfItems, this.codeno, '" "', '"', '"');
		} else if (
			attrType === "MFInt32" ||
			attrType === "MFImage" ||
			attrType === "SFImage"
		) {
			var iVals = nodeValue.trim() === "" ? [] : nodeValue.trim().split(/[ ,\t\r\n]+/);
			strval = this.printSubArray(attrType, "int", iVals, this.codeno, ' ', '', '');
		} else if (
			attrType === "SFColor" ||
			attrType === "MFColor" ||
			attrType === "SFColorRGBA" ||
			attrType === "MFColorRGBA" ||
			attrType === "SFVec2f" ||
			attrType === "SFVec3f" ||
			attrType === "SFVec4f" ||
			attrType === "MFVec2f" ||
			attrType === "MFVec3f" ||
			attrType === "MFVec4f" ||
			attrType === "SFMatrix3f" ||
			attrType === "SFMatrix4f" ||
			attrType === "MFMatrix3f" ||
			attrType === "MFMatrix4f" ||
			attrType === "SFRotation" ||
			attrType === "MFRotation" ||
			attrType === "MFFloat"
		) {
			var fVals = nodeValue.trim() === "" ? [] : nodeValue.trim().split(/[ ,\t\r\n]+/);
			strval = this.printSubArray(attrType, "float", fVals, this.codeno, FLOAT_SUFFIX + ' ', '', FLOAT_SUFFIX);
		} else if (
			attrType === "SFVec2d" ||
			attrType === "SFVec3d" ||
			attrType === "SFVec4d" ||
			attrType === "MFVec2d" ||
			attrType === "MFVec3d" ||
			attrType === "MFVec4d" ||
			attrType === "SFMatrix3d" ||
			attrType === "SFMatrix4d" ||
			attrType === "MFMatrix3d" ||
			attrType === "MFMatrix4d" ||
			attrType === "MFDouble"
		) {
			var dVals = nodeValue.trim() === "" ? [] : nodeValue.trim().split(/[ ,\t\r\n]+/);
			strval = this.printSubArray(attrType, "double", dVals, this.codeno, DOUBLE_SUFFIX + ' ', '', DOUBLE_SUFFIX);
		} else if (attrType === "MFBool") {
			var bVals = nodeValue.trim() === "" ? [] : nodeValue.trim().split(/[ ,\t\r\n]+/);
			strval = this.printSubArray(attrType, "boolean", bVals, this.codeno, ' ', '', '');
		} else {
			var escFb = nodeValue
				.replace(/\n/g, '\\\\n')
				.replace(/\r/g, '\\r')
				.replace(/\\?"/g, '\\"');
			strval = this.emitClojureStringExpr(escFb, true);
		}
		return strval;
	},

	_estimateExprCost : function (expr) {
		if (!expr) return 4;
		if (expr.indexOf("[") !== -1 && (expr.indexOf("-array") !== -1 || expr.indexOf("into-array") !== -1)) {
			const start = expr.indexOf("[");
			const end = expr.lastIndexOf("]");
			if (start !== -1 && end > start) {
				const inner = expr.slice(start + 1, end).trim();
				if (inner === "") return 12;
				const elems = inner.split(/\s+/).length;
				return 18 + elems * 12;
			}
		}
		if (expr.startsWith("(__x3d-")) {
			return 10;
		}
		return 8;
	},

	_collectAttributeOps : function (element, fieldTypes) {
		var ops = [];
		var nodename = "";
		for (var a in element.attributes) {
			var attrs = element.attributes;
			try {
				parseInt(a);
				var attrsa = attrs[a];
				if (attrs.hasOwnProperty(a) && attrsa.nodeType == 2) {
					var attr = attrsa.nodeName;
					/*
					if (attr === 'containerField' && (
						attrs[a].nodeValue === "joints" ||
						attrs[a].nodeValue === "skeleton" ||
						attrs[a].nodeValue === "segments" ||
						attrs[a].nodeValue === "viewpoints" ||
						attrs[a].nodeValue === "skin" ||
						attrs[a].nodeValue === "skinCoord" ||
						attrs[a].nodeValue === "sites")) {
						attr = "containerFieldOverride";
					} else */
					if (attr === "xmlns:xsd") {
						continue;
					} else if (attr === "xsd:noNamespaceSchemaLocation") {
						continue;
					} else if (attr === 'containerField') {
						continue;
					} else if (attr === "id") {
						continue;
					} else if (element.nodeName === "Sphere" && attr === "subdivision") {
						continue;
					} else if (element.nodeName === "X3D" && attr === "showStat") {
						continue;
					} else if (element.nodeName === "X3D" && attr === "showLog") {
						continue;
					} else if (element.nodeName === "X3D" && attr === "width") {
						continue;
					} else if (element.nodeName === "X3D" && attr === "height") {
						continue;
					} else if (element.nodeName === "X3D" && attr === "backend") {
						continue;
					} else if (element.nodeName === "Background" && attr === "groundTransparency") {
						continue;
					} else if (element.nodeName === "Background" && attr === "skyTransparency") {
						continue;
					}
					if (attr === "nodename") {
						nodename = attrs[a].nodeValue;
					}
					var attrType = "SFString";
					if (typeof fieldTypes[element.nodeName] !== 'undefined') {
						attrType = fieldTypes[element.nodeName][attr];
					}
					var strval = this.stringValue(attrsa, attr, attrType, element);
					var method = attr.charAt(0).toUpperCase() + attr.slice(1);
					if (attr === "style" && element.nodeName != "FontStyle" ) method = "CssStyle";
					if (attr === "class") method = "CssClass";
					if (attr === "id") method = "HtmlId";

					ops.push({
						method: ".set" + method,
						arg: strval,
						cost: this._estimateExprCost(strval) + 8
					});
				}
			} catch (e) {
				console.error(e);
			}
		}
		return { ops: ops, nodename: nodename };
	},

	_emitBatchApplierTree : function (nodeClass, ops) {
		const maxOps = Math.max(4, this.options.maxOpsPerMethod || 28);
		const maxCost = Math.max(200, this.options.maxMethodCost || 10000);
		const maxRefs = Math.max(2, this.options.maxRefsPerClass || 32);

		const batches = [];
		let idx = 0;
		while (idx < ops.length) {
			let count = 0;
			let cost = 0;
			while (idx + count < ops.length && count < maxOps) {
				const opCost = ops[idx + count].cost || 10;
				if (count > 0 && cost + opCost > maxCost) break;
				cost += opCost;
				count++;
			}
			batches.push(ops.slice(idx, idx + count));
			idx += count;
		}

		const batchFns = [];
		for (let b = 0; b < batches.length; b++) {
			const bName = this._nextFnName("batch", "b");
			const slice = batches[b];
			let body = "";
			for (let k = 0; k < slice.length; k++) {
				const op = slice[k];
				body += "  (" + op.method + " target" + (op.arg !== "" ? " " + op.arg : "") + ")\n";
			}
			this._pushHelper(
				"(defn- " + bName + " [^" + nodeClass + " target]\n" +
				body + ")\n"
			);
			batchFns.push(bName);
		}

		let currentLevel = batchFns;
		while (currentLevel.length > maxRefs) {
			const nextLevel = [];
			for (let g = 0; g < currentLevel.length; g += maxRefs) {
				const slice = currentLevel.slice(g, g + maxRefs);
				const gName = this._nextFnName("batchGroup", "bg");
				let body = "";
				for (let k = 0; k < slice.length; k++) {
					body += "  (" + slice[k] + " target)\n";
				}
				this._pushHelper(
					"(defn- " + gName + " [^" + nodeClass + " target]\n" +
					body + ")\n"
				);
				nextLevel.push(gName);
			}
			currentLevel = nextLevel;
		}

		return currentLevel;
	},

	_buildNodeRepresentation : function (element, ctorArg, mapToMethod, fieldTypes, depth, stack, isRoot) {
		var pkg = element.nodeName === "meta" ? "org.web3d.x3d.jsail.Core." : "";
		var nodeClass = pkg + element.nodeName;
		var ctorExpr = ctorArg ? "(" + nodeClass + ". " + ctorArg + ")" : "(" + nodeClass + ".)";

		var attrInfo = this._collectAttributeOps(element, fieldTypes);
		var allOps = attrInfo.ops.slice();
		var maxInlineDepth = Math.max(1, this.options.maxDepthPerMethod || 5);
		var maxInlineCost = Math.max(8, this.options.maxInlineNodeCost || 12);
		var maxOps = Math.max(4, this.options.maxOpsPerMethod || 28);
		var maxMethodCost = Math.max(200, this.options.maxMethodCost || 10000);

		for (var cn in element.childNodes) {
			var node = element.childNodes[cn];
			if (!element.childNodes.hasOwnProperty(cn)) continue;

			if (node.nodeType == 1) {
				stack.unshift(this.preno);
				this.preno++;
				var method = this.printParentChild(element, node, cn, mapToMethod, depth + 1);
				var childRep = this._buildNodeRepresentation(node, attrInfo.nodename, mapToMethod, fieldTypes, depth + 1, stack, false);
				allOps.push({
					method: method,
					arg: childRep.expr,
					cost: childRep.isExtracted ? 12 : childRep.cost + 10
				});
				stack.shift();
			} else if (node.nodeType == 8) {
				var commentArg = this._formatCommentArg(node.nodeValue);
				allOps.push({
					method: ".addComments",
					arg: commentArg,
					cost: this._estimateExprCost(commentArg) + 10
				});
			} else if (node.nodeType == 4) {
				var srcArg = this._formatSetSourceCode(node.nodeValue);
				allOps.push({
					method: ".setSourceCode",
					arg: srcArg,
					cost: this._estimateExprCost(srcArg) + 10
				});
			}
		}

		var totalCost = 14 + allOps.reduce(function (acc, o) { return acc + o.cost; }, 0);
		var needsBatch = allOps.length > maxOps || totalCost > maxMethodCost;
		var shouldExtract = !isRoot && (
			needsBatch ||
			allOps.length > maxInlineCost ||
			totalCost > maxMethodCost / 4 ||
			depth >= maxInlineDepth
		);

		if (needsBatch) {
			var appliers = this._emitBatchApplierTree(nodeClass, allOps);
			var fnName = this._nextFnName("node", "n");
			var body = "  (let [^" + nodeClass + " node " + ctorExpr + "]\n";
			for (var i = 0; i < appliers.length; i++) {
				body += "    (" + appliers[i] + " node)\n";
			}
			body += "    node)";
			this._pushHelper(
				"(defn- " + fnName + " ^" + nodeClass + " []\n" +
				body + ")\n"
			);
			return { expr: "(" + fnName + ")", cost: 10, isExtracted: true };
		}

		var indent = "  ".repeat(Math.min(depth, 6));
		var inlineExpr = "";
		if (allOps.length === 0) {
			inlineExpr = ctorExpr;
		} else {
			inlineExpr = "(doto " + ctorExpr + "\n";
			for (var j = 0; j < allOps.length; j++) {
				var op = allOps[j];
				inlineExpr += indent + "  (" + op.method + (op.arg !== "" ? " " + op.arg : "") + ")\n";
			}
			inlineExpr += indent + ")";
		}

		if (shouldExtract) {
			var nName = this._nextFnName("node", "n");
			this._pushHelper(
				"(defn- " + nName + " ^" + nodeClass + " []\n" +
				"  " + inlineExpr + ")\n"
			);
			return { expr: "(" + nName + ")", cost: 10, isExtracted: true };
		}

		return { expr: inlineExpr, cost: totalCost, isExtracted: false };
	},

	subSerializeToString : function (element, mapToMethod, fieldTypes, n, stack) {
		var attrInfo = this._collectAttributeOps(element, fieldTypes);
		var str = "";
		var pad = "    ".repeat(n);
		for (var i = 0; i < attrInfo.ops.length; i++) {
			var op = attrInfo.ops[i];
			str += pad + "(" + op.method + (op.arg !== "" ? " " + op.arg : "") + ")\n";
		}
		for (var cn in element.childNodes) {
			var node = element.childNodes[cn];
			if (!element.childNodes.hasOwnProperty(cn)) continue;
			if (node.nodeType == 1) {
				stack.unshift(this.preno);
				this.preno++;
				var method = this.printParentChild(element, node, cn, mapToMethod, n);
				var rep = this._buildNodeRepresentation(node, attrInfo.nodename, mapToMethod, fieldTypes, n, stack, false);
				str += pad + "(" + method + " " + rep.expr + ")\n";
				stack.shift();
			} else if (node.nodeType == 8) {
				str += "(.addComments " + this._formatCommentArg(node.nodeValue) + ")\n";
			} else if (node.nodeType == 4) {
				str += "(.setSourceCode " + this._formatSetSourceCode(node.nodeValue) + ")";
			}
		}
		return str;
	}
};
