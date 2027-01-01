"use strict";

/**
 * Default thresholds chosen with wide safety margins beneath JVM class-file
 * (JVMS §4.11) and javac limits:
 *   - Method bytecode size limit:      65,535 bytes (JVMS §4.7.3)
 *   - Constant pool entries limit:     65,535 slots (JVMS §4.1)
 *   - Modified UTF-8 string limit:     65,535 bytes (JVMS §4.4.7)
 *   - Max operands / stack / AST depth (javac StackOverflowError prevention)
 */
const DEFAULT_OPTIONS = {
	maxArrayChunkFloats: 600,
	maxArrayChunkDoubles: 400, // doubles consume 2 constant pool slots each
	maxArrayChunkInts: 600,
	maxArrayChunkBooleans: 800,
	maxArrayChunkStrings: 200,
	maxArrayChunkCost: 8000,   // max estimated bytecode bytes per array chunk
	maxArrayChunkCpSlots: 1000,// max estimated CP slots per array chunk
	maxUtf8Bytes: 16000,       // safe margin below 65,535 Modified UTF-8 bytes
	maxStringChunksPerMethod: 40,
	maxOpsPerMethod: 32,       // max attribute/child/comment ops per method
	maxMethodCost: 12000,      // max estimated bytecode bytes per method
	maxInlineNodeCost: 14,     // extract subtrees above this complexity score
	maxDepthPerMethod: 6,      // max inline node nesting depth per method
	maxRefsPerClass: 40,       // balanced combiner fan-out per helper class
	outputClassicVRML: true,   // emit model.toFileClassicVRML(...)
	safeHexUnsignedInt: true,  // convert int > 2147483647 to 0xHEX literal
	safeSourceCodeEscape: true // split/escape oversized CDATA setSourceCode safely
};

export default function JavaDividedSerializer (options) {
	this.DOUBLE_SUFFIX = 'd';
	this.FLOAT_SUFFIX = 'f';
	this.options = Object.assign({}, DEFAULT_OPTIONS, options || {});
	this._resetState("");
}

JavaDividedSerializer.DEFAULT_OPTIONS = DEFAULT_OPTIONS;

const getAttribute = function (node, attributeName) {
	if (!node || !node.attributes) {
		return null;
	}
	for (const attr of Array.from(node.attributes)) {
		if (attr.nodeName === attributeName || attr.name === attributeName) {
			return attr.nodeValue !== undefined ? attr.nodeValue : attr.value;
		}
	}
	return null;
};

/**
 * Computes exact Modified UTF-8 byte length as stored in CONSTANT_Utf8_info
 * (JVMS §4.4.7).
 */
function modifiedUtf8ByteLength (str) {
	let bytes = 0;
	for (let i = 0; i < str.length; i++) {
		const c = str.charCodeAt(i);
		if (c >= 0x0001 && c <= 0x007F) {
			bytes += 1;
		} else if (c === 0x0000 || (c >= 0x0080 && c <= 0x07FF)) {
			bytes += 2;
		} else {
			// Surrogate pairs are stored as two 3-byte CESU-8 surrogates (6 bytes total)
			bytes += 3;
		}
	}
	return bytes;
}

/**
 * Computes Modified UTF-8 byte length of a string that is already escaped
 * using Java string literal escapes (\\, \", \n, \r, \t, \b, \f, \uXXXX).
 */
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
					if (code >= 0x0001 && code <= 0x007F) {
						bytes += 1;
					} else if (code === 0x0000 || (code >= 0x0080 && code <= 0x07FF)) {
						bytes += 2;
					} else {
						bytes += 3;
					}
					i += 5;
					continue;
				}
			}
			// \n, \r, \t, \b, \f, \", \', \\ are all 1-byte ASCII chars
			bytes += 1;
			i += 1;
			continue;
		}
		const c = escaped.charCodeAt(i);
		if (c >= 0x0001 && c <= 0x007F) {
			bytes += 1;
		} else if (c === 0x0000 || (c >= 0x0080 && c <= 0x07FF)) {
			bytes += 2;
		} else {
			bytes += 3;
		}
	}
	return bytes;
}

/**
 * Deterministic 32-bit FNV-1a hash as 8 hex chars, used only if the public
 * class name is extraordinarily long and needs truncating for OS filename limits.
 */
function shortHash (str) {
	let h = 0x811c9dc5;
	for (let i = 0; i < str.length; i++) {
		h ^= str.charCodeAt(i);
		h = Math.imul(h, 0x01000193);
	}
	return (h >>> 0).toString(16).padStart(8, '0');
}

function makeHelperPrefix (clz) {
	if (clz.length <= 200) {
		return clz + "__";
	}
	return clz.substr(0, 180) + "_" + shortHash(clz) + "__";
}

function escapeJavaFilePath (str) {
	return String(str)
		.replace(/\\/g, '\\\\')
		.replace(/"/g, '\\"')
		.replace(/\r/g, '\\r')
		.replace(/\n/g, '\\n');
}

/**
 * Escapes raw JavaScript string into the interior of a Java "..." string literal.
 */
function escapeRawForJavaString (str) {
	let out = "";
	for (let i = 0; i < str.length; i++) {
		const ch = str.charAt(i);
		if (ch === '\\') {
			out += '\\\\';
		} else if (ch === '"') {
			out += '\\"';
		} else if (ch === '\n') {
			out += '\\n';
		} else if (ch === '\r') {
			out += '\\r';
		} else {
			out += ch;
		}
	}
	return out;
}

/**
 * Splits an already-escaped Java string literal body into chunks each <= maxUtf8Bytes
 * in Modified UTF-8, never breaking an escape sequence or UTF-16 surrogate pair.
 */
function splitEscapedJavaString (escaped, maxUtf8Bytes) {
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

		// Keep high + low surrogate pair together in the same chunk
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

/**
 * Splits a raw string into chunks <= maxUtf8Bytes in Modified UTF-8,
 * never splitting surrogate pairs.
 */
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

JavaDividedSerializer.prototype = {
	_resetState : function (clz) {
		this.helperPrefix = makeHelperPrefix(clz || "X3DModel");
		this.helperClasses = [];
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

	_nextClassName : function (kind, tag) {
		const id = this.counters[kind]++;
		return this.helperPrefix + tag + id;
	},

	_pushHelperClass : function (code) {
		this.helperClasses.push(code);
	},

	/**
	 * Returns a Java String expression guaranteed never to hit CONSTANT_Utf8_info
	 * (65,535 bytes) or javac constant-folding limits.
	 * When `alreadyEscaped` is true, `value` is already escaped for inside "...".
	 */
	emitJavaStringExpr : function (value, alreadyEscaped) {
		const maxUtf8 = Math.max(16, this.options.maxUtf8Bytes || 16000);
		const byteLen = alreadyEscaped
			? modifiedUtf8ByteLengthEscaped(value)
			: modifiedUtf8ByteLength(value);

		if (byteLen <= maxUtf8) {
			const body = alreadyEscaped ? value : escapeRawForJavaString(value);
			return '"' + body + '"';
		}

		const escapedChunks = alreadyEscaped
			? splitEscapedJavaString(value, maxUtf8)
			: splitRawString(value, maxUtf8).map(escapeRawForJavaString);

		// For each chunk, emit a tiny helper class returning that chunk via StringBuilder append
		// Grouping avoids code-too-large and constant-pool overflow for multi-megabyte strings.
		const maxPerMethod = Math.max(2, this.options.maxStringChunksPerMethod || 40);
		const maxRefs = Math.max(2, this.options.maxRefsPerClass || 40);

		const chunkClassNames = [];
		for (let i = 0; i < escapedChunks.length; i++) {
			const cls = this._nextClassName("string", "S");
			const code =
				"class " + cls + " {\n" +
				"  static void appendTo(StringBuilder sb) {\n" +
				'    sb.append("' + escapedChunks[i] + '");\n' +
				"  }\n" +
				"}\n";
			this._pushHelperClass(code);
			chunkClassNames.push(cls);
		}

		// Build balanced hierarchy of appender classes if there are many chunks
		let currentLevel = chunkClassNames;
		const fanOut = Math.min(maxPerMethod, maxRefs);
		while (currentLevel.length > fanOut) {
			const nextLevel = [];
			for (let g = 0; g < currentLevel.length; g += fanOut) {
				const slice = currentLevel.slice(g, g + fanOut);
				const gCls = this._nextClassName("stringGroup", "SG");
				let body = "";
				for (let k = 0; k < slice.length; k++) {
					body += "    " + slice[k] + ".appendTo(sb);\n";
				}
				const gCode =
					"class " + gCls + " {\n" +
					"  static void appendTo(StringBuilder sb) {\n" +
					body +
					"  }\n" +
					"}\n";
				this._pushHelperClass(gCode);
				nextLevel.push(gCls);
			}
			currentLevel = nextLevel;
		}

		const rCls = this._nextClassName("stringRoot", "SR");
		let rBody = "    StringBuilder sb = new StringBuilder(" + byteLen + ");\n";
		for (let k = 0; k < currentLevel.length; k++) {
			rBody += "    " + currentLevel[k] + ".appendTo(sb);\n";
		}
		rBody += "    return sb.toString();\n";
		this._pushHelperClass(
			"class " + rCls + " {\n" +
			"  static java.lang.String get() {\n" +
			rBody +
			"  }\n" +
			"}\n"
		);

		return rCls + ".get()";
	},

	/**
	 * Formats an integer token safely for Java `int`.
	 * Values in (2147483647, 4294967295] fail javac as decimal `int` literals
	 * ("integer number too large") unless written as hexadecimal `0x...`.
	 */
	_formatIntToken : function (rawToken) {
		const trimmed = String(rawToken).trim();
		if (trimmed === "") return trimmed;
		if (/^0[xX][0-9a-fA-F]+$/.test(trimmed)) return trimmed;
		if (/^\d+$/.test(trimmed)) {
			const num = Number(trimmed);
			const threshold = this.options.safeHexUnsignedInt ? 2147483647 : 4200000000;
			if (num > threshold && num <= 4294967295) {
				return "0x" + Math.floor(num).toString(16).toUpperCase();
			}
		}
		return trimmed;
	},

	_getChunkSizeForType : function (type) {
		if (type === "double") return Math.max(10, this.options.maxArrayChunkDoubles || 400);
		if (type === "float") return Math.max(10, this.options.maxArrayChunkFloats || 600);
		if (type === "int") return Math.max(10, this.options.maxArrayChunkInts || 600);
		if (type === "boolean") return Math.max(10, this.options.maxArrayChunkBooleans || 800);
		if (type === "java.lang.String") return Math.max(5, this.options.maxArrayChunkStrings || 200);
		return 500;
	},

	_estimateTokenCost : function (type, formattedExpr) {
		if (type === "double") return { bytes: 9, cp: 2 };
		if (type === "float") return { bytes: 7, cp: 1 };
		if (type === "int") return { bytes: 7, cp: 1 };
		if (type === "boolean") return { bytes: 5, cp: 0 };
		if (type === "java.lang.String") {
			// Helper call `Cls.get()` vs literal `"..."`
			if (!formattedExpr.startsWith('"')) {
				return { bytes: 8, cp: 3 };
			}
			return { bytes: 7, cp: 2 };
		}
		return { bytes: 8, cp: 1 };
	},

	_formatArrayElements : function (type, values, j, lead, trail) {
		const out = [];
		const suffix = type === "float"
			? this.FLOAT_SUFFIX
			: (type === "double" ? this.DOUBLE_SUFFIX : "");

		for (let i = 0; i < values.length; i++) {
			const v = values[i];
			if (type === "int") {
				const t = this._formatIntToken(v);
				if (t !== "") out.push(t);
			} else if (type === "java.lang.String") {
				out.push(this.emitJavaStringExpr(v, true));
			} else if (type === "float" || type === "double") {
				const trimmed = String(v).trim();
				if (trimmed !== "") {
					out.push(trimmed + suffix);
				}
			} else if (type === "boolean") {
				const trimmed = String(v).trim();
				if (trimmed !== "") {
					out.push(trimmed);
				}
			} else {
				const trimmed = String(v).trim();
				if (trimmed !== "") {
					out.push(lead + trimmed + trail);
				}
			}
		}
		return out;
	},

	/**
	 * Splits any large array (including ALL MF* types AND SFImage) into
	 * static helper filler classes using System.arraycopy + a balanced combiner tree.
	 * Returns a Java expression evaluating to `<type>[]` — 100% API-compatible with
	 * every X3DJSAIL setter overload called by the original JavaSerializer.js.
	 */
	printSubArray : function (attrType, type, values, j, lead, trail) {
		const formatted = this._formatArrayElements(type, values, j, lead, trail);
		const totalLen = formatted.length;

		if (totalLen === 0) {
			return "new " + type + "[] {}";
		}

		// Estimate if the array fits comfortably inline inside a single expression
		const maxChunkLen = this._getChunkSizeForType(type);
		const maxBytes = Math.max(500, this.options.maxArrayChunkCost || 8000);
		const maxCp = Math.max(50, this.options.maxArrayChunkCpSlots || 1000);

		let estBytes = 6;
		let estCp = 2;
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
			return "new " + type + "[] {" + formatted.join(",") + "}";
		}

		// Partition into bytecode-safe and constant-pool-safe chunks
		const chunks = [];
		let offset = 0;
		while (offset < totalLen) {
			let count = 0;
			let cBytes = 16; // System.arraycopy call overhead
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
			chunks.push({
				offset: offset,
				items: formatted.slice(offset, offset + count)
			});
			offset += count;
		}

		// Emit leaf filler classes
		const chunkClassNames = [];
		for (let i = 0; i < chunks.length; i++) {
			const ch = chunks[i];
			const cls = this._nextClassName("array", "A");
			const code =
				"class " + cls + " {\n" +
				"  static void fill(" + type + "[] target) {\n" +
				"    " + type + "[] src = new " + type + "[] {" + ch.items.join(",") + "};\n" +
				"    System.arraycopy(src, 0, target, " + ch.offset + ", src.length);\n" +
				"  }\n" +
				"}\n";
			this._pushHelperClass(code);
			chunkClassNames.push(cls);
		}

		// Combine filler classes in a balanced tree so no combiner class overflows
		const maxRefs = Math.max(2, this.options.maxRefsPerClass || 40);
		let currentLevel = chunkClassNames;
		while (currentLevel.length > maxRefs) {
			const nextLevel = [];
			for (let g = 0; g < currentLevel.length; g += maxRefs) {
				const slice = currentLevel.slice(g, g + maxRefs);
				const gCls = this._nextClassName("arrayGroup", "G");
				let body = "";
				for (let k = 0; k < slice.length; k++) {
					body += "    " + slice[k] + ".fill(target);\n";
				}
				this._pushHelperClass(
					"class " + gCls + " {\n" +
					"  static void fill(" + type + "[] target) {\n" +
					body +
					"  }\n" +
					"}\n"
				);
				nextLevel.push(gCls);
			}
			currentLevel = nextLevel;
		}

		// Emit root factory class returning the exact `<type>[]`
		const rCls = this._nextClassName("arrayRoot", "R");
		let rBody = "    " + type + "[] target = new " + type + "[" + totalLen + "];\n";
		for (let k = 0; k < currentLevel.length; k++) {
			rBody += "    " + currentLevel[k] + ".fill(target);\n";
		}
		rBody += "    return target;\n";
		this._pushHelperClass(
			"class " + rCls + " {\n" +
			"  static " + type + "[] get() {\n" +
			rBody +
			"  }\n" +
			"}\n"
		);

		return rCls + ".get()";
	},

	_formatSetSourceCode : function (rawValue) {
		const maxUtf8 = Math.max(16, this.options.maxUtf8Bytes || 16000);
		const transformed = rawValue
			.replace(/\\/g, '\\\\')
			.replace(/"/g, '&quot;');

		if (!this.options.safeSourceCodeEscape) {
			return '"""\n' + transformed + '"""';
		}

		const byteLen = modifiedUtf8ByteLength(transformed);
		if (byteLen <= maxUtf8 && transformed.indexOf('\r') === -1 && transformed.indexOf('"""') === -1) {
			// Text block leading newline after """ is stripped per JLS §3.10.6
			return '"""\n' + transformed + '"""';
		}

		// Oversized or CR-containing source code: build at runtime via StringBuilder
		// preserving the exact same transformed string content as the original text block.
		return this.emitJavaStringExpr(transformed, false);
	},

	_formatCommentArg : function (rawComment) {
		const escaped = rawComment
			.replace(/\\/g, '\\\\')
			.replace(/"/g, '\\"')
			.replace(/\r/g, '\\r');
		const maxUtf8 = Math.max(16, this.options.maxUtf8Bytes || 16000);
		const byteLen = modifiedUtf8ByteLength(rawComment);

		if (byteLen <= maxUtf8) {
			return '"' + escaped.split("\n").join('\\n"+\n"') + '"';
		}
		// Avoid javac constant-folding concatenation exceeding 65,535 UTF-8 bytes
		return this.emitJavaStringExpr(rawComment, false);
	},

	serializeToString : function (json, element, clazz, mapToMethod, fieldTypes) {
		var pc = clazz.replace(/-|\.| /g, "$");
		var c = pc.lastIndexOf("/");
		if (pc.lastIndexOf("\\") > c) {
			c = pc.lastIndexOf("\\");
		}
		var clz = pc.substr(c + 1);
		clz = clz.replace(/^([0-9].*|default$)/, "_$1");

		this._resetState(clz);

		// Build root node first so any generated helper classes are accumulated
		var rootInit = this._buildNodeRepresentation(element, mapToMethod, fieldTypes, 0, true);
		var escapedClazz = escapeJavaFilePath(clazz);

		var str = "";
		str += "import org.web3d.x3d.jsail.*;\n";
		str += "import org.web3d.x3d.jsail.CADGeometry.*;\n";
		str += "import org.web3d.x3d.jsail.Core.*;\n";
		str += "import org.web3d.x3d.jsail.CubeMapTexturing.*;\n";
		str += "import org.web3d.x3d.jsail.DIS.*;\n";
		str += "import org.web3d.x3d.jsail.EnvironmentalEffects.*;\n";
		str += "import org.web3d.x3d.jsail.EnvironmentalSensor.*;\n";
		str += "import org.web3d.x3d.jsail.EventUtilities.*;\n";
		str += "import org.web3d.x3d.jsail.Followers.*;\n";
		str += "import org.web3d.x3d.jsail.Geometry2D.*;\n";
		str += "import org.web3d.x3d.jsail.Geometry3D.*;\n";
		str += "import org.web3d.x3d.jsail.Geospatial.*;\n";
		str += "import org.web3d.x3d.jsail.Grouping.*;\n";
		str += "import org.web3d.x3d.jsail.HAnim.*;\n";
		str += "import org.web3d.x3d.jsail.Interpolation.OrientationInterpolator;\n";
		str += "import org.web3d.x3d.jsail.Interpolation.*;\n";
		str += "import org.web3d.x3d.jsail.KeyDeviceSensor.*;\n";
		str += "import org.web3d.x3d.jsail.Layering.*;\n";
		str += "import org.web3d.x3d.jsail.Layout.*;\n";
		str += "import org.web3d.x3d.jsail.Lighting.*;\n";
		str += "import org.web3d.x3d.jsail.NURBS.*;\n";
		str += "import org.web3d.x3d.jsail.Navigation.*;\n";
		str += "import org.web3d.x3d.jsail.Networking.*;\n";
		str += "import org.web3d.x3d.jsail.ParticleSystems.*;\n";
		str += "import org.web3d.x3d.jsail.Picking.*;\n";
		str += "import org.web3d.x3d.jsail.PointingDeviceSensor.*;\n";
		str += "import org.web3d.x3d.jsail.Rendering.*;\n";
		str += "import org.web3d.x3d.jsail.RigidBodyPhysics.*;\n";
		str += "import org.web3d.x3d.jsail.Scripting.*;\n";
		str += "import org.web3d.x3d.jsail.Shaders.*;\n";
		str += "import org.web3d.x3d.jsail.Shape.*;\n";
		str += "import org.web3d.x3d.jsail.Sound.*;\n";
		str += "import org.web3d.x3d.jsail.Text.*;\n";
		str += "import org.web3d.x3d.jsail.Texturing3D.*;\n";
		str += "import org.web3d.x3d.jsail.Texturing.*;\n";
		str += "import org.web3d.x3d.jsail.Time.*;\n";
		str += "import org.web3d.x3d.jsail.VolumeRendering.*;\n";
		str += "import org.web3d.x3d.jsail.fields.*;\n";
		str += "import java.util.ArrayList;\n";
		str += "import java.util.List;\n";
		str += "import net.coderextreme.X3DRoots;\n";
		str += "public class " + clz + " implements X3DRoots {\n";
		str += "  public static void main(String[] args) {\n";
		str += "    ConfigurationProperties.setXsltEngine(ConfigurationProperties.XSLT_ENGINE_NATIVE_JAVA);\n";
		str += "    ConfigurationProperties.setDeleteIntermediateFiles(true);\n";
		str += "    ConfigurationProperties.setStripTrailingZeroes(true);\n";
		str += "    ConfigurationProperties.setStripDefaultAttributes(true);\n";
		str += "    " + element.nodeName + " model = new " + clz + "().getRootNodeList().get(0); // only get one root node\n";
		str += "    System.out.print(model.validationReport().trim());\n";
		str += '    model.toFileX3D("' + escapedClazz + '.new.java.divided.x3d");\n';
		if (this.options.outputClassicVRML) {
			str += '    model.toFileClassicVRML("' + escapedClazz + '.new.java.divided.x3dv");\n';
		} else {
			str += '    // model.toFileClassicVRML("' + escapedClazz + '.new.java.x3dv");\n';
		}
		str += '    model.toFileJSON("' + escapedClazz + '.new.java.divided.json");\n';
		str += "  }\n";
		str += "  public List<X3D> getRootNodeList() {\n";
		str += "    List<X3D> list = new ArrayList<X3D>(1);\n";
		str += "    list.add(initialize());\n";
		str += "    return list;\n";
		str += "  }\n";
		str += "  public " + element.nodeName + " initialize() {\n";
		if (rootInit.isExtracted) {
			str += "    return " + rootInit.expr + ";\n";
		} else {
			str += "    " + element.nodeName + " " + element.nodeName + "0 = " + rootInit.expr + ";\n";
			str += "    return " + element.nodeName + "0;\n";
		}
		str += "  }\n";
		str += "}\n";

		// Append package-private top-level helper classes (separate .class files,
		// zero InnerClasses attribute bloat in the main class, zero this$0 overhead).
		if (this.helperClasses.length > 0) {
			str += "\n" + this.helperClasses.join("\n");
		}
		return str;
	},

	printParentChild : function (element, node, cn, mapToMethod, n) {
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
		if (method === "setProxy") {
			method = "addChild";
			addpre = "";
		}
		for (var a in node.attributes) {
			var attrs = node.attributes;
			try {
				parseInt(a);
				if (attrs.hasOwnProperty(a) && attrs[a].nodeType === 2) {
					var attr = attrs[a].nodeName;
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
		if (method === "addChildren") {
			method = "addChild";
			addpre = "";
		}
		if (node.nodeName === "IS") {
			method = "setIS";
			addpre = "";
		}
		if (addpre + method === "setPoses") {
			method = "Child";
			addpre = "add";
		}
		if (addpre + method === "setJoints") {
			method = "Joints";
			addpre = "add";
		}
		if (addpre + method === "setSkeleton") {
			method = "Skeleton";
			addpre = "add";
		}
		if (addpre + method === "setSkin") {
			method = "Skin";
			addpre = "add";
		}
		if (addpre + method === "setValue") {
			method = "Value";
			addpre = "add";
		}
		if (addpre + method === "setBack") {
			method = "BackTexture";
			addpre = "set";
		}
		if (addpre + method === "setFront") {
			method = "FrontTexture";
			addpre = "set";
		}
		if (addpre + method === "setLeft") {
			method = "LeftTexture";
			addpre = "set";
		}
		if (addpre + method === "setRight") {
			method = "RightTexture";
			addpre = "set";
		}
		if (addpre + method === "setTop") {
			method = "TopTexture";
			addpre = "set";
		}
		if (addpre + method === "setBottom") {
			method = "BottomTexture";
			addpre = "set";
		}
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
		if (node.nodeName === 'LayerSet' && addpre + method === "addChild") {
			method = "LayerSet";
			addpre = "add";
		}
		if (method === "setShaders") {
			method = "addShaders";
			addpre = "";
		}
		if (element.nodeName === "field" && addpre + method === "addJoints") {
			method = "Child";
			addpre = "add";
		}
		var prepre = "\n" + ("  ".repeat(n)) + ".";
		return prepre + addpre + method;
	},

	_collectAttributeOps : function (element, fieldTypes) {
		var ops = [];
		var fieldAttrType = "";
		var attrType = "";

		// First pass: `type` attribute (matches original serializer order)
		for (var a in element.attributes) {
			var attrs = element.attributes;
			try {
				parseInt(a);
				if (attrs.hasOwnProperty(a) && attrs[a].nodeType === 2) {
					var attr = attrs[a].nodeName;
					if (attr === "type") {
						fieldAttrType = attrs[a].nodeValue;
						var method = "set" + attr.charAt(0).toUpperCase() + attr.slice(1);
						var strval;
						if (element.nodeName === 'NavigationInfo') {
							var navInner = attrs[a].nodeValue.length >= 2
								? attrs[a].nodeValue.substr(1, attrs[a].nodeValue.length - 2)
								: attrs[a].nodeValue;
							strval = this.printSubArray(
								attrType,
								"java.lang.String",
								navInner.split(/"[ ,]+"/).map(function (x) {
									return x
										.replace(/(\\+)([^&\\"])/g, '$1$1$2')
										.replace(/\\\\"/g, '\\"')
										.replace(/(\\)+([&"])/g, '\\\\\\$2')
										.replace(/""/g, '\\"\\"')
										.replace(/&quot;&quot;/g, '\\"\\"')
										.replace(/&/g, "&amp;")
										.replace(/\\n/g, '\\n');
								}),
								'","',
								'"',
								'"'
							);
						} else if (attrs[a].nodeValue !== "VERTEX" && attrs[a].nodeValue !== "FRAGMENT") {
							if (attrs[a].nodeValue === "ALLPASS") {
								strval = "BiquadFilter.TYPE_" + attrs[a].nodeValue.toUpperCase();
							} else {
								strval = "field.TYPE_" + attrs[a].nodeValue.toUpperCase();
							}
						} else {
							strval = this.emitJavaStringExpr(
								attrs[a].nodeValue
									.replace(/\\n/g, '\\\\n')
									.replace(/\\?"/g, '\\"')
									.replace(/\r/g, '\\r'),
								true
							);
						}
						ops.push({
							methodCall: "." + method + "(" + strval + ")",
							cost: this._estimateExprCost(strval) + 6,
							inline: true
						});
					}
				}
			} catch (e) {
				console.error(e);
			}
			attrType = "";
		}

		// Second pass: remaining attributes
		for (var a2 in element.attributes) {
			var attrs2 = element.attributes;
			try {
				parseInt(a2);
				if (attrs2.hasOwnProperty(a2) && attrs2[a2].nodeType === 2) {
					var attr2 = attrs2[a2].nodeName;
					if (
						attr2 === "xmlns:xsd" ||
						attr2 === "xsi:noNamespaceSchemaLocation" ||
						attr2 === "xsd:noNamespaceSchemaLocation" ||
						attr2 === "containerField" ||
						attr2 === "type"
					) {
						continue;
					}
					var method2 = attr2;
					attrType = "SFString";
					if (typeof fieldTypes[element.nodeName] !== 'undefined') {
						attrType = fieldTypes[element.nodeName][attr2];
					}
					if (
						attrs2[a2].nodeValue === 'NULL' &&
						(fieldAttrType === "SFNode" || fieldAttrType === "MFNode")
					) {
						method2 = "clearChildren";
					} else {
						method2 = "set" + method2.charAt(0).toUpperCase() + method2.slice(1);
					}
					var strval2;
					var rawVal = attrs2[a2].nodeValue;
					if (rawVal === 'NULL') {
						strval2 = "";
					} else if (attrType === "SFString") {
						if (attr2 === "accessType") {
							strval2 = "field.ACCESSTYPE_" + rawVal.toUpperCase();
						} else {
							var escSf = rawVal
								.replace(/(\\+)([^&\\"]|$)/g, '$1$1$2')
								.replace(/\n/g, '\\n')
								.replace(/\r/g, '\\r')
								.replace(/\\?"/g, '\\"');
							strval2 = this.emitJavaStringExpr(escSf, true);
						}
					} else if (attrType === "SFInt32") {
						strval2 = this._formatIntToken(rawVal);
					} else if (attrType === "SFFloat") {
						strval2 = rawVal.trim() + this.FLOAT_SUFFIX;
					} else if (attrType === "SFDouble") {
						strval2 = rawVal.trim() + this.DOUBLE_SUFFIX;
					} else if (attrType === "SFBool") {
						strval2 = rawVal.trim();
					} else if (attrType === "SFTime") {
						strval2 = rawVal.trim() + this.DOUBLE_SUFFIX;
					} else if (attrType === "MFTime") {
						var timeTokens = rawVal.trim() === "" ? [] : rawVal.trim().split(/[ ,]+/);
						strval2 = this.printSubArray(attrType, "double", timeTokens, this.DOUBLE_SUFFIX + ',', '', this.DOUBLE_SUFFIX);
					} else if (attrType === "MFString") {
						var trimmedMf = rawVal.trim();
						var mfItems = [];
						if (trimmedMf.length >= 2) {
							mfItems = trimmedMf.substr(1, trimmedMf.length - 2).split(/"[ ,]+"/).map(function (x) {
								return x
									.replace(/(\\+)([^&\\"]|$)/g, '$1$1$2')
									.replace(/\\\\"/g, '\\"')
									.replace(/""/g, '\\"\\"')
									.replace(/&quot;&quot;/g, '\\"\\"')
									.replace(/\\n/g, '\\n')
									.replace(/\r/g, '\\r');
							});
						}
						strval2 = this.printSubArray(attrType, "java.lang.String", mfItems, '","', '"', '"');
					} else if (
						attrType === "MFInt32" ||
						attrType === "MFImage" ||
						attrType === "SFImage"
					) {
						var intTokens = rawVal.trim() === "" ? [] : rawVal.trim().split(/[ ,]+/);
						strval2 = this.printSubArray(attrType, "int", intTokens, ',', '', '');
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
						var fltTokens = rawVal.trim() === "" ? [] : rawVal.trim().split(/[ ,]+/);
						strval2 = this.printSubArray(attrType, "float", fltTokens, this.FLOAT_SUFFIX + ',', '', this.FLOAT_SUFFIX);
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
						var dblTokens = rawVal.trim() === "" ? [] : rawVal.trim().split(/[ ,]+/);
						strval2 = this.printSubArray(attrType, "double", dblTokens, this.DOUBLE_SUFFIX + ',', '', this.DOUBLE_SUFFIX);
					} else if (attrType === "MFBool") {
						var boolTokens = rawVal.trim() === "" ? [] : rawVal.trim().split(/[ ,]+/);
						strval2 = this.printSubArray(attrType, "boolean", boolTokens, ',', '', '');
					} else {
						if (attr2 === "id") {
							continue;
						} else if (element.nodeName === "Sphere" && attr2 === "subdivision") {
							continue;
						} else if (element.nodeName === "X3D" && attr2 === "showStat") {
							continue;
						} else if (element.nodeName === "X3D" && attr2 === "showLog") {
							continue;
						} else if (element.nodeName === "X3D" && attr2 === "width") {
							continue;
						} else if (element.nodeName === "X3D" && attr2 === "height") {
							continue;
						} else if (element.nodeName === "X3D" && attr2 === "backend") {
							continue;
						}
						var escFallback = rawVal
							.replace(/\n/g, '\\\\n')
							.replace(/\r/g, '\\r')
							.replace(/\\?"/g, '\\"');
						strval2 = this.emitJavaStringExpr(escFallback, true);
					}
					if (attr2 === "class") {
						method2 = "setCssClass";
					}
					if (attr2 === "id") {
						method2 = "setHtmlId";
					}
					if (attr2 === "style" && element.nodeName != "FontStyle") {
						method2 = "setCssStyle";
					}
					ops.push({
						methodCall: "." + method2 + "(" + strval2 + ")",
						cost: this._estimateExprCost(strval2) + 6,
						inline: true
					});
				}
			} catch (e) {
				console.error(e);
			}
			attrType = "";
		}
		return ops;
	},

	_estimateExprCost : function (expr) {
		if (!expr) return 2;
		// Inline array literal cost scales linearly with comma count
		if (expr.startsWith("new ") && expr.indexOf("{") !== -1) {
			let commas = 0;
			for (let i = 0; i < expr.length; i++) {
				if (expr.charCodeAt(i) === 44) commas++;
			}
			return 10 + (commas + 1) * 8;
		}
		// Helper method call cost is tiny & constant
		if (expr.indexOf(".get()") !== -1 || expr.indexOf(".build()") !== -1) {
			return 8;
		}
		return 6;
	},

	_emitBatchApplierTree : function (nodeType, ops) {
		const maxOps = Math.max(4, this.options.maxOpsPerMethod || 32);
		const maxCost = Math.max(200, this.options.maxMethodCost || 12000);
		const maxRefs = Math.max(2, this.options.maxRefsPerClass || 40);

		const batches = [];
		let idx = 0;
		while (idx < ops.length) {
			let count = 0;
			let cost = 0;
			while (idx + count < ops.length && count < maxOps) {
				const opCost = ops[idx + count].cost || 8;
				if (count > 0 && cost + opCost > maxCost) {
					break;
				}
				cost += opCost;
				count++;
			}
			batches.push(ops.slice(idx, idx + count));
			idx += count;
		}

		// Emit leaf batch classes using standalone statements on `target`
		// (safer than chaining in case any X3DJSAIL method returns a supertype).
		const batchClasses = [];
		for (let b = 0; b < batches.length; b++) {
			const bCls = this._nextClassName("batch", "B");
			const slice = batches[b];
			let body = "";
			for (let k = 0; k < slice.length; k++) {
				const call = slice[k].methodCall.replace(/^\s+/, "");
				body += "    target" + call + ";\n";
			}
			this._pushHelperClass(
				"class " + bCls + " {\n" +
				"  static void apply(" + nodeType + " target) {\n" +
				body +
				"  }\n" +
				"}\n"
			);
			batchClasses.push(bCls);
		}

		// Balanced combiner tree if there are many batch classes
		let currentLevel = batchClasses;
		while (currentLevel.length > maxRefs) {
			const nextLevel = [];
			for (let g = 0; g < currentLevel.length; g += maxRefs) {
				const slice = currentLevel.slice(g, g + maxRefs);
				const gCls = this._nextClassName("batchGroup", "BG");
				let body = "";
				for (let k = 0; k < slice.length; k++) {
					body += "    " + slice[k] + ".apply(target);\n";
				}
				this._pushHelperClass(
					"class " + gCls + " {\n" +
					"  static void apply(" + nodeType + " target) {\n" +
					body +
					"  }\n" +
					"}\n"
				);
				nextLevel.push(gCls);
			}
			currentLevel = nextLevel;
		}

		return currentLevel;
	},

	_buildNodeRepresentation : function (element, mapToMethod, fieldTypes, depth, isRoot) {
		var nodeType = element.nodeName;
		var DEFpar = "";
		if (!isRoot && ((nodeType.startsWith("HAnim") &&
			getAttribute(node, "DEF") != null)
			|| nodeType === "ProtoDeclare")) {
			DEFpar = '"' + getAttribute(element, "DEF") + '"';
		}

		var attrOps = this._collectAttributeOps(element, fieldTypes);
		var childOps = [];
		var totalChildCost = 0;
		var maxInlineDepth = Math.max(1, this.options.maxDepthPerMethod || 4);
		var maxInlineCost = Math.max(10, this.options.maxInlineNodeCost || 14);
		var maxOps = Math.max(4, this.options.maxOpsPerMethod || 32);
		var maxMethodCost = Math.max(200, this.options.maxMethodCost || 12000);

		for (var cn in element.childNodes) {
			var node = element.childNodes[cn];
			if (!element.childNodes.hasOwnProperty(cn)) continue;

			if (node.nodeType === 1) {
				var methodPrefix = this.printParentChild(element, node, cn, mapToMethod, depth + 2);
				var childDepth = depth + 1;
				var childRep = this._buildNodeRepresentation(node, mapToMethod, fieldTypes, childDepth, false);

				var childExpr = childRep.expr;
				if (element.nodeName === "Appearance" && node.NodeName === "ComposedShader") {
					childExpr = "new X3DNode [] {" + childExpr + "}";
				}

				var opCost = childRep.isExtracted ? 10 : childRep.cost + 8;
				totalChildCost += opCost;
				childOps.push({
					methodCall: methodPrefix + "(" + childExpr + ")",
					cost: opCost,
					inline: !childRep.isExtracted
				});
			} else if (node.nodeType === 8) {
				var commentArg = this._formatCommentArg(node.nodeValue);
				var cCost = this._estimateExprCost(commentArg) + 10;
				totalChildCost += cCost;
				childOps.push({
					methodCall: "\n" + ("  ".repeat(depth + 2)) + ".addComments(new CommentsBlock(" + commentArg + "))",
					cost: cCost,
					inline: true
				});
			} else if (node.nodeType === 4) {
				var srcArg = this._formatSetSourceCode(node.nodeValue);
				var sCost = this._estimateExprCost(srcArg) + 8;
				totalChildCost += sCost;
				childOps.push({
					methodCall: "\n" + ("  ".repeat(depth + 2)) + ".setSourceCode(" + srcArg + ")",
					cost: sCost,
					inline: true
				});
			}
		}

		var allOps = attrOps.concat(childOps);
		var totalCost = 10 + attrOps.reduce(function (acc, o) { return acc + o.cost; }, 0) + totalChildCost;

		// Decide whether this node must be batched into helper classes (wide/heavy node)
		var needsBatch = allOps.length > maxOps || totalCost > maxMethodCost;

		// Decide whether this node should be extracted into its own static build() class
		var shouldExtract = !isRoot && (
			needsBatch ||
			allOps.length > maxInlineCost ||
			totalCost > maxMethodCost / 4 ||
			depth >= maxInlineDepth
		);

		if (needsBatch) {
			var appliers = this._emitBatchApplierTree(nodeType, allOps);
			var cls = this._nextClassName("node", "N");
			var body =
				"    " + nodeType + " node = new " + nodeType + "(" + DEFpar + ");\n";
			for (var i = 0; i < appliers.length; i++) {
				body += "    " + appliers[i] + ".apply(node);\n";
			}
			body += "    return node;\n";
			this._pushHelperClass(
				"class " + cls + " {\n" +
				"  static " + nodeType + " build() {\n" +
				body +
				"  }\n" +
				"}\n"
			);
			return {
				expr: cls + ".build()",
				cost: 10,
				isExtracted: true
			};
		}

		// Build inline fluent chain (clean & identical style to original for small nodes)
		var inlineExpr = "new " + nodeType + "(" + DEFpar + ")";
		for (var j = 0; j < attrOps.length; j++) {
			inlineExpr += attrOps[j].methodCall;
		}
		for (var k = 0; k < childOps.length; k++) {
			inlineExpr += childOps[k].methodCall;
		}

		if (shouldExtract) {
			var nCls = this._nextClassName("node", "N");
			this._pushHelperClass(
				"class " + nCls + " {\n" +
				"  static " + nodeType + " build() {\n" +
				"    return " + inlineExpr + ";\n" +
				"  }\n" +
				"}\n"
			);
			return {
				expr: nCls + ".build()",
				cost: 10,
				isExtracted: true
			};
		}

		return {
			expr: inlineExpr,
			cost: totalCost,
			isExtracted: false
		};
	},

	// Kept for backwards compatibility if any caller invokes subSerializeToString directly
	subSerializeToString : function (element, mapToMethod, fieldTypes, n) {
		var attrOps = this._collectAttributeOps(element, fieldTypes);
		var str = "";
		for (var i = 0; i < attrOps.length; i++) {
			str += attrOps[i].methodCall;
		}
		for (var cn in element.childNodes) {
			var node = element.childNodes[cn];
			if (!element.childNodes.hasOwnProperty(cn)) continue;
			if (node.nodeType === 1) {
				var ch = this.printParentChild(element, node, cn, mapToMethod, n);
				var rep = this._buildNodeRepresentation(node, mapToMethod, fieldTypes, n, false);
				ch += "(";
				if (element.nodeName === "Appearance" && node.NodeName === "ComposedShader") {
					ch += "new X3DNode [] {";
				}
				ch += rep.expr;
				if (element.nodeName === "Appearance" && node.NodeName === "ComposedShader") {
					ch += "}";
				}
				ch += ")";
				str += ch;
			} else if (node.nodeType === 8) {
				str += "\n" + ("  ".repeat(n)) + ".addComments(new CommentsBlock(" + this._formatCommentArg(node.nodeValue) + "))";
			} else if (node.nodeType === 4) {
				str += "\n" + ("  ".repeat(n)) + ".setSourceCode(" + this._formatSetSourceCode(node.nodeValue) + ")";
			}
		}
		return str;
	}
};
