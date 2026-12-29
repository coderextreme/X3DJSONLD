"use strict";

import { convertECMAScriptToPascal } from "./JS2Pas.js";

const DOUBLE_SUFFIX = "";
const FLOAT_SUFFIX = "";

const BUILTIN_X3D_FIELD_TYPES = {
	X3D: { profile: "SFString", version: "SFString" },
	meta: { name: "SFString", content: "SFString" },
	component: { name: "SFString", level: "SFInt32" },
	WorldInfo: { title: "SFString", info: "MFString" },
	Group: { bboxCenter: "SFVec3f", bboxSize: "SFVec3f" },
	Transform: {
		translation: "SFVec3f",
		rotation: "SFRotation",
		scale: "SFVec3f",
		scaleOrientation: "SFRotation",
		center: "SFVec3f",
		bboxCenter: "SFVec3f",
		bboxSize: "SFVec3f"
	},
	Switch: { whichChoice: "SFInt32", bboxCenter: "SFVec3f", bboxSize: "SFVec3f" },
	Viewpoint: {
		description: "SFString",
		position: "SFVec3f",
		orientation: "SFRotation",
		centerOfRotation: "SFVec3f",
		fieldOfView: "SFFloat",
		jump: "SFBool"
	},
	NavigationInfo: {
		avatarSize: "MFFloat",
		headlight: "SFBool",
		speed: "SFFloat",
		type: "MFString",
		visibilityLimit: "SFFloat"
	},
	Background: {
		skyColor: "MFColor",
		skyAngle: "MFFloat",
		groundColor: "MFColor",
		groundAngle: "MFFloat",
		frontUrl: "MFString",
		backUrl: "MFString",
		leftUrl: "MFString",
		rightUrl: "MFString",
		topUrl: "MFString",
		bottomUrl: "MFString"
	},
	Material: {
		ambientIntensity: "SFFloat",
		diffuseColor: "SFColor",
		emissiveColor: "SFColor",
		specularColor: "SFColor",
		shininess: "SFFloat",
		transparency: "SFFloat"
	},
	PhysicalMaterial: {
		baseColor: "SFColor",
		baseColorFactor: "SFColor",
		baseTextureCoordinatesId: "SFInt32",
		emissiveColor: "SFColor",
		emissiveFactor: "SFColor",
		emissiveTextureCoordinatesId: "SFInt32",
		metallic: "SFFloat",
		metallicRoughnessTextureCoordinatesId: "SFInt32",
		roughness: "SFFloat",
		normalScale: "SFFloat",
		normalTextureCoordinatesId: "SFInt32",
		occlusionStrength: "SFFloat",
		occlusionTextureCoordinatesId: "SFInt32",
		transparency: "SFFloat",
		alphaCutoff: "SFFloat",
		alphaMode: "SFString",
		transmissionFactor: "SFFloat",
		indexOfRefraction: "SFFloat"
	},
	UnlitMaterial: {
		emissiveColor: "SFColor",
		emissiveTextureCoordinatesId: "SFInt32",
		normalScale: "SFFloat",
		normalTextureCoordinatesId: "SFInt32",
		transparency: "SFFloat",
		alphaCutoff: "SFFloat",
		alphaMode: "SFString"
	},
	TwoSidedMaterial: {
		ambientIntensity: "SFFloat",
		backAmbientIntensity: "SFFloat",
		backDiffuseColor: "SFColor",
		backEmissiveColor: "SFColor",
		backShininess: "SFFloat",
		backSpecularColor: "SFColor",
		backTransparency: "SFFloat",
		diffuseColor: "SFColor",
		emissiveColor: "SFColor",
		separateBackColor: "SFBool",
		shininess: "SFFloat",
		specularColor: "SFColor",
		transparency: "SFFloat"
	},
	IORMaterialExtension: {
		indexOfRefraction: "SFFloat"
	},
	IridescenceMaterialExtension: {
		iridescence: "SFFloat",
		iridescenceIndexOfRefraction: "SFFloat",
		iridescenceThicknessMinimum: "SFFloat",
		iridescenceThicknessMaximum: "SFFloat"
	},
	ClearcoatMaterialExtension: {
		clearcoat: "SFFloat",
		clearcoatRoughness: "SFFloat",
		clearcoatTextureCoordinatesId: "SFInt32",
		clearcoatRoughnessTextureCoordinatesId: "SFInt32",
		clearcoatNormalTextureCoordinatesId: "SFInt32"
	},
	SheenMaterialExtension: {
		sheenColor: "SFColor",
		sheenRoughness: "SFFloat",
		sheenColorTextureCoordinatesId: "SFInt32",
		sheenRoughnessTextureCoordinatesId: "SFInt32"
	},
	SpecularMaterialExtension: {
		specularFactor: "SFFloat",
		specularColorFactor: "SFColor",
		specularTextureCoordinatesId: "SFInt32",
		specularColorTextureCoordinatesId: "SFInt32"
	},
	TransmissionMaterialExtension: {
		transmissionFactor: "SFFloat",
		transmissionTextureCoordinatesId: "SFInt32"
	},
	VolumeMaterialExtension: {
		thicknessFactor: "SFFloat",
		attenuationDistance: "SFFloat",
		attenuationColor: "SFColor",
		thicknessTextureCoordinatesId: "SFInt32"
	},
	AnisotropyMaterialExtension: {
		anisotropyStrength: "SFFloat",
		anisotropyRotation: "SFFloat",
		anisotropyTextureCoordinatesId: "SFInt32"
	},
	EmissiveStrengthMaterialExtension: {
		emissiveStrength: "SFFloat"
	},
	DispersionMaterialExtension: {
		dispersion: "SFFloat"
	},
	DiffuseTransmissionMaterialExtension: {
		diffuseTransmissionFactor: "SFFloat",
		diffuseTransmissionColorFactor: "SFColor"
	},
	Box: { size: "SFVec3f", solid: "SFBool" },
	Sphere: { radius: "SFFloat", solid: "SFBool" },
	Cone: { bottomRadius: "SFFloat", height: "SFFloat", side: "SFBool", bottom: "SFBool", solid: "SFBool" },
	Cylinder: { radius: "SFFloat", height: "SFFloat", side: "SFBool", top: "SFBool", bottom: "SFBool", solid: "SFBool" },
	TimeSensor: {
		cycleInterval: "SFTime",
		enabled: "SFBool",
		loop: "SFBool",
		startTime: "SFTime",
		stopTime: "SFTime",
		pauseTime: "SFTime",
		resumeTime: "SFTime"
	},
	PositionInterpolator: { key: "MFFloat", keyValue: "MFVec3f" },
	OrientationInterpolator: { key: "MFFloat", keyValue: "MFRotation" },
	ScalarInterpolator: { key: "MFFloat", keyValue: "MFFloat" },
	ColorInterpolator: { key: "MFFloat", keyValue: "MFColor" },
	DirectionalLight: { ambientIntensity: "SFFloat", color: "SFColor", direction: "SFVec3f", intensity: "SFFloat", on: "SFBool", global: "SFBool" },
	PointLight: { ambientIntensity: "SFFloat", attenuation: "SFVec3f", color: "SFColor", intensity: "SFFloat", location: "SFVec3f", on: "SFBool", radius: "SFFloat", global: "SFBool" },
	SpotLight: { ambientIntensity: "SFFloat", attenuation: "SFVec3f", beamWidth: "SFFloat", color: "SFColor", cutOffAngle: "SFFloat", direction: "SFVec3f", intensity: "SFFloat", location: "SFVec3f", on: "SFBool", radius: "SFFloat", global: "SFBool" },
	Script: { url: "MFString", directOutput: "SFBool", mustEvaluate: "SFBool" },
	ComposedShader: { url: "MFString", language: "SFString", mustEvaluate: "SFBool" },
	ShaderPart: { url: "MFString", type: "SFString" }
};

export default function PascalSerializer() {
	this.usesShaderParts = false;
	this.code = [];
	this.preno = 0;
	this.DEFs = {};
	this.DEFnumbers = {};
	this.DEFvars = {};
	this.protos = {};
	this.protoDecls = {};
	this.nodeMeta = new WeakMap();
	this.statements = [];
	this.compiledScripts = [];
	this.usesExtrusionSpineRoute = false;
	this.usesGeoViewpoint = false;
	this.usesRGBAImage = false;
	this.usesMatrix4 = false;
	this.usesMatrix4Double = false;
	this.rootVarName = "X3D0";
	this.usesPrototypes = false;
	this.usesExternalPrototypes = false;
	this.usesProtoInstances = false;
	this.usesSafeAddRoute = false;
	this.enableCompiledECMAScript = true;
	this.hanimHumanoids = [];
	this.usesLinePickGeometry = false;
	// Names of generated units whose PROTOs may stand in for EXTERNPROTOs (see findExternProtoLink).
	// Example: ["ArtDecoPrototypes"]. Env X3D_EXTERN_PROTO_UNITS (comma separated) is also honoured.
	this.externProtoUnits = [];
	this.linkedExternUnits = new Map();
	this.debug = false;
	// Limits for each generated Init procedure. Lower them if FPC still runs out of
	// registers / memory; raise them for fewer, larger procedures.
	this.maxStatementsPerProc = 40;
	this.maxCharsPerProc = 12000;
	this.layeringInfo = null;
	this.deferredLayerAttachments = [];
	this.emittedRoutes = new Set();
}

const logel = function (node) {
	if (node && node.hasAttributes && node.hasAttributes()) {
		console.log(
			"Attributes",
			Object.fromEntries(
				Array.from(node.attributes).map((attr) => [attr.name, attr.value])
			)
		);
	} else if (node) {
		console.log(node.nodeName, "has no attributes");
	}
};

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

const upperCaseFirst = function (str) {
	if (!str) return "";
	return str.charAt(0).toUpperCase() + str.slice(1);
};

const sanitizeIdentifier = function (name) {
	let id = String(name || "GeneratedX3D")
		.replace(/^.*[\\/]/, "")
		.replace(/\.[^.]+$/, "")
		.replace(/[^A-Za-z0-9_]/g, "_");
	if (!/^[A-Za-z_]/.test(id)) {
		id = "Unit_" + id;
	}
	return id;
};

const escapeCastleScript = function (str) {
	return str
		.split(/\n/)
		.map(escapePascalString)
		.join(" + LineEnding +\n  ");
};

const escapePascalString = function (str) {
	return "'" + String(str).replace(/'/g, "''") + "'";
};

const toPascalStringLiteral = function (str) {
	const s = String(str);
	if (!/[\r\n]/.test(s)) {
		return escapePascalString(s);
	}
	return s
		.split(/\r?\n/)
		.map(escapePascalString)
		.join(" + LineEnding +\n  ");
};

const stripQuotes = function (str) {
	return String(str).replace(/^'|'$/g, "");
};

const parseMFString = function (nodeValue) {
	const trimmed = String(nodeValue || "").trim();
	if (!trimmed) return [];
	const items = [];
	const re = /"((?:[^"\\]|\\.)*)"/g;
	let match;
	while ((match = re.exec(trimmed)) !== null) {
		items.push(match[1].replace(/\\"/g, '"').replace(/\\\\/g, "\\"));
	}
	if (items.length === 0) {
		return trimmed.split(/[ ,\t\r\n]+/).filter(Boolean);
	}
	return items;
};

const getDeclarations = function (node) {
	let cur = node;
	while (cur) {
		const ns = [];
		const nameAttr = getAttribute(cur, "name");
		const defAttr = getAttribute(cur, "DEF");
		const useAttr = getAttribute(cur, "USE");
		if (nameAttr) ns.push(nameAttr);
		if (defAttr) ns.push(defAttr);
		if (useAttr) ns.push(useAttr);
		if (ns.length > 0) {
			return ns;
		}
		cur = cur.parentNode;
	}
	return [];
};

const getDeclaration = function (node) {
	return getDeclarations(node)[0] || null;
};

const getFieldName = function (field) {
	return field ? field.nodeName || field.name : null;
};

const getNames = function (node) {
	const ns = [];
	if (getAttribute(node, "name")) ns.push(getAttribute(node, "name"));
	if (getAttribute(node, "USE")) ns.push(getAttribute(node, "USE"));
	if (getAttribute(node, "DEF")) ns.push(getAttribute(node, "DEF"));
	return ns;
};

const getAName = function (node) {
	return (
		getAttribute(node, "name") ||
		getAttribute(node, "USE") ||
		getAttribute(node, "DEF")
	);
};

PascalSerializer.prototype = {
	log: function (...args) {
		if (this.debug) {
			console.log(...args);
		}
	},

	getMeta: function (element) {
		if (!element || typeof element !== "object") {
			return null;
		}
		let meta = this.nodeMeta.get(element);
		if (!meta) {
			meta = {
				stacknumber: undefined,
				nodeNameOverride: null,
				varNameOverride: null,
				fieldVarName: null,
				isUse: false
			};
			this.nodeMeta.set(element, meta);
		}
		return meta;
	},

	effectiveNodeName: function (element) {
		if (!element) return "";
		const meta = this.nodeMeta.get(element);
		return (meta && meta.nodeNameOverride) || element.nodeName;
	},

	castleType: function (element, isNodeSuffix = "") {
		const name = this.effectiveNodeName(element);
		switch (name) {
			case "ProtoDeclare":
			case "ProtoBody":
				return "TX3DPrototype";
			case "ProtoInterface":
				return "TX3DInterfaceDeclaration";
			case "ProtoInstance":
				return "TX3DPrototypeNode";
			case "ExternProtoDeclare":
				return "TX3DExternalPrototype";
			case "IMPORT":
				return "TX3DImport";
			case "EXPORT":
				return "TX3DExport";
			case "ROUTE":
			case "X3DROUTE":
				return "TX3DRoute";
			default:
				return "T" + name + isNodeSuffix;
		}
	},

	stackname: function (element, override) {
		if (!element) return "nil";
		const meta = this.getMeta(element);
		if (typeof override !== "undefined") {
			meta.stacknumber = override;
		}
		if (meta.varNameOverride) {
			return meta.varNameOverride;
		}
		const name = this.effectiveNodeName(element);
		return name + meta.stacknumber;
	},

	chunkStatements: function (statements, maxStatements, maxChars) {
		const chunks = [];
		let current = [];
		let charCount = 0;

		for (const stmt of statements) {
			if (!stmt) continue;
			const trimmed = stmt.trim();
			if (!trimmed) continue;

			const line = stmt.endsWith("\n") ? stmt : stmt + "\n";
			if (
				current.length > 0 &&
				(current.length >= maxStatements || charCount + line.length >= maxChars)
			) {
				chunks.push(current.join(""));
				current = [];
				charCount = 0;
			}
			current.push(line);
			charCount += line.length;
		}
		if (current.length > 0) {
			chunks.push(current.join(""));
		}
		return chunks;
	},

	// Kept for external callers. Handles Pascal doubled quotes (''), comments, and brackets.
	splitStatements: function (body, maxStatements, maxChars) {
		const chunks = [];
		const n = body.length;
		let start = 0,
			count = 0,
			depth = 0,
			i = 0;
		while (i < n) {
			const c = body[i];
			const c2 = body[i + 1];
			if (c === "'") {
				i++;
				while (i < n) {
					if (body[i] === "'") {
						if (body[i + 1] === "'") {
							i += 2;
							continue;
						}
						i++;
						break;
					}
					i++;
				}
			} else if (c === "{") {
				const end = body.indexOf("}", i);
				if (end < 0) break;
				i = end + 1;
			} else if (c === "(" && c2 === "*") {
				const end = body.indexOf("*)", i + 2);
				if (end < 0) break;
				i = end + 2;
			} else if (c === "/" && c2 === "/") {
				const end = body.indexOf("\n", i);
				if (end < 0) break;
				i = end + 1;
			} else if (c === "(" || c === "[") {
				depth++;
				i++;
			} else if (c === ")" || c === "]") {
				if (depth > 0) depth--;
				i++;
			} else if (c === ";" && depth === 0) {
				i++;
				count++;
				if (count >= maxStatements || i - start >= maxChars) {
					chunks.push(body.slice(start, i));
					start = i;
					count = 0;
				}
			} else {
				i++;
			}
		}
		if (body.slice(start).trim().length > 0) {
			chunks.push(body.slice(start));
		}
		return chunks;
	},

	serializeToString: function (json, element, clazz, mapToMethod, fieldTypes) {
		this.code = [];
		this.preno = 0;
		this.DEFs = {};
		this.DEFnumbers = {};
		this.DEFvars = {};
		this.protos = {};
		this.protoDecls = {};
		this.nodeMeta = new WeakMap();
		this.statements = [];
		this.compiledScripts = [];
		this.linkedExternUnits = new Map();
		this.usesExtrusionSpineRoute = false;
		this.usesGeoViewpoint = false;
		this.usesRGBAImage = false;
		this.usesMatrix4 = false;
		this.usesMatrix4Double = false;
		this.usesPrototypes = false;
		this.usesExternalPrototypes = false;
		this.usesProtoInstances = false;
		this.usesSafeAddRoute = false;
		this.hanimHumanoids = [];
		this.usesLinePickGeometry = false;
		this.layeringInfo = null;
		this.deferredLayerAttachments = [];
		this.emittedRoutes = new Set();

		const collectAllProtoFieldTypes = (node, out = {}) => {
			if (!node || node.nodeType !== 1) return out;
			if (node.nodeName === "ProtoDeclare" || node.nodeName === "ExternProtoDeclare") {
				const children = Array.from(node.childNodes || []);
				const containers =
					node.nodeName === "ProtoDeclare"
						? children.filter((c) => c.nodeType === 1 && c.nodeName === "ProtoInterface")
						: [node];
				for (const cont of containers) {
					for (const f of Array.from(cont.childNodes || [])) {
						if (f.nodeType === 1 && f.nodeName === "field") {
							const fname = getAttribute(f, "name");
							const ftype = getAttribute(f, "type");
							if (fname && ftype) {
								out[fname] = ftype;
							}
						}
					}
				}
			}
			for (const ch of Array.from(node.childNodes || [])) {
				if (ch.nodeType === 1) collectAllProtoFieldTypes(ch, out);
			}
			return out;
		};
		this.allProtoFieldTypes = collectAllProtoFieldTypes(element);

		const unitName = sanitizeIdentifier(clazz);
		const rootId = this.preno++;
		this.rootVarName = this.stackname(element, rootId);
		const rootType = "TX3DRootNode";

		this.code.push(this.rootVarName + ": " + rootType + ";");
		this.statements.push(this.rootVarName + " := " + rootType + ".Create;\n");

		this.layeringInfo = this.analyzeLayering(element);

		this.subSerializeToString(
			element,
			mapToMethod || {},
			fieldTypes || {},
			3,
			[rootId],
			""
		);
		this.flushDeferredLayerAttachments();

		const chunks = this.chunkStatements(
			this.statements,
			this.maxStatementsPerProc,
			this.maxCharsPerProc
		);
		const procName = (k) => "Init" + unitName + "Part" + k;
		const hasCompiledScripts = this.compiledScripts.length > 0;
		const hasExtrusionHelper = this.usesExtrusionSpineRoute;
		const binderClassName = "T" + unitName + "ScriptBinder";
		const extrusionHelperClass = "T" + unitName + "ExtrusionHelper";
		const extrusionHelperVar = "Compiled" + unitName + "ExtrusionHelper";

		if (hasExtrusionHelper) {
			this.code.push(extrusionHelperVar + ": " + extrusionHelperClass + ";");
		}

		const usesDomScripts = this.compiledScripts.some((cs) => cs.usesDom);
		const usesX3DLoadScripts = this.compiledScripts.some((cs) => cs.usesX3DLoad);
		const usesFileDialogScripts = this.compiledScripts.some((cs) => cs.usesFileDialogs);
		const usesInputScripts = this.compiledScripts.some((cs) => cs.usesInputEvents);
		let str = "";
		str += "unit " + unitName + ";\n\n";
		str += "{$ifdef FPC}{$mode objfpc}{$H+}{$endif}\n\n";
		str += "interface\n\n";
		if (hasCompiledScripts) {
			str += "uses opensslsockets, X3DNodes, X3DFields, CastleColors, CastleInternalNodesUnsupported, CastleSceneCore{$ifdef MSWINDOWS}, Variants{$endif}" + (usesDomScripts ? ", DOM" : "") + (usesInputScripts ? ", CastleKeysMouse" : "") + ";\n\n";
			str += "function Create" + unitName + ": " + rootType + ";\n";
			str += "procedure Register" + unitName + "Scripts(const Scene: TCastleSceneCore);\n";
			str += "procedure Detach" + unitName + "Scripts;\n";
			str += "procedure Update" + unitName + "Scripts(const SecondsPassed: Single);\n";
			str += "function HandleKey" + unitName + "Scripts(const AKey: String; const AShift: Boolean = False; const AAlt: Boolean = False; const ACtrl: Boolean = False): Boolean;\n";
			if (usesInputScripts) {
				str += "function HandlePress" + unitName + "Scripts(const Event: TInputPressRelease; const ContainerHeight: Single): Boolean;\n";
				str += "function HandleRelease" + unitName + "Scripts(const Event: TInputPressRelease; const ContainerHeight: Single): Boolean;\n";
				str += "function HandleMotion" + unitName + "Scripts(const Event: TInputMotion; const ContainerHeight: Single): Boolean;\n";
			}
			str += "\n";
		} else {
			str += "uses opensslsockets, X3DNodes, X3DFields, CastleColors, CastleInternalNodesUnsupported;\n\n";
			str += "function Create" + unitName + ": " + rootType + ";\n\n";
		}
		str += "implementation\n\n";

		const implUses = [];
		if (this.usesPrototypes) {
			implUses.push("Classes", "SysUtils", "X3DLoad", "CastleVectors");
			for (const linkedUnit of this.linkedExternUnits.keys()) implUses.push(linkedUnit);
		} else {
			if (hasCompiledScripts || hasExtrusionHelper) implUses.push("SysUtils");
			implUses.push("CastleVectors");
		}
		if (hasCompiledScripts) {
			if (!implUses.includes("Classes")) implUses.push("Classes");
			if (!implUses.includes("SysUtils")) implUses.push("SysUtils");
			implUses.push("Math", "X3DTime", "CastleSoundEngine{$ifdef FPC}, Process{$endif}{$ifdef MSWINDOWS}, ComObj{$endif}{$if defined(ANDROID) or defined(IOS) or defined(CASTLE_IOS)}, CastleMessaging{$endif}");
			if (usesX3DLoadScripts && !implUses.includes("X3DLoad")) implUses.push("X3DLoad");
			if (usesFileDialogScripts) {
				for (const u of ["CastleWindow", "CastleUriUtils", "CastleFilesUtils"]) {
					if (!implUses.includes(u)) implUses.push(u);
				}
			}
			if (usesDomScripts) implUses.push("XMLRead", "XMLWrite", "CastleXmlUtils", "CastleStringUtils");
		} else if (hasExtrusionHelper) {
			implUses.push("X3DTime");
		}
		if (this.usesLinePickGeometry && !implUses.includes("Math")) {
			implUses.push("Math");
		}
		if (this.usesShaderParts) {
			implUses.push("CastleRenderOptions");
		}
		if (this.usesGeoViewpoint) {
			implUses.push("CastleProjection");
		}
		if (this.usesRGBAImage) {
			implUses.push("CastleImages");
		}
		if (this.usesExternalPrototypes) {
			implUses.push("CastleDownload");
		}
		if ((this.usesExternalPrototypes || this.usesProtoInstances) && !implUses.includes("SysUtils")) {
			implUses.push("SysUtils");
		}
		if ((this.usesExternalPrototypes || this.usesProtoInstances || this.usesSafeAddRoute) && !implUses.includes("CastleLog")) {
			implUses.push("CastleLog");
		}
		str += "uses " + implUses.join(", ") + ";\n\n";

		if (this.usesSafeAddRoute) {
			str += [
				"procedure SafeAddRoute(const Parent: TX3DNode; const Source, Destination: TX3DFieldOrEvent);",
				"begin",
				"  if (Parent = nil) or (Source = nil) or (Destination = nil) then",
				"  begin",
				"    WriteLnWarning('ROUTE', 'Skipping route with nil endpoint or parent');",
				"    Exit;",
				"  end;",
				"  if (Source.ParentNode = nil) or (Destination.ParentNode = nil) then",
				"  begin",
				"    WriteLnWarning('ROUTE', 'Skipping route with detached endpoint');",
				"    Exit;",
				"  end;",
				"  Parent.AddRoute(Source, Destination);",
				"end;",
				""
			].join("\n") + "\n";
		}

		if (this.usesPrototypes) {
			str += [
				"function CreateEmptyPrototype(const AName: String): TX3DPrototype;",
				"var",
				"  Stream: TStringStream;",
				"  TempRoot: TX3DRootNode;",
				"  CopyState: TX3DNodeDeepCopyState;",
				"begin",
				"  Stream := TStringStream.Create('#X3D V4.0 utf8' + LineEnding + 'PROFILE Full' + LineEnding + 'PROTO ' + AName + ' [] {}');",
				"  try",
				"    TempRoot := LoadNode(Stream, '', 'model/x3d+vrml');",
				"    try",
				"      CopyState := TX3DNodeDeepCopyState.Create;",
				"      try",
				"        Result := TempRoot.Prototypes[0].DeepCopy(CopyState) as TX3DPrototype;",
				"      finally",
				"        FreeAndNil(CopyState);",
				"      end;",
				"    finally",
				"      FreeAndNil(TempRoot);",
				"    end;",
				"  finally",
				"    FreeAndNil(Stream);",
				"  end;",
				"end;",
				""
			].join("\n") + "\n";
		}
		if (this.linkedExternUnits.size > 0) {
			str += [
				"function CopyLinkedPrototype(const SourceRoot: TX3DRootNode; const AName: String): TX3DPrototype;",
				"var",
				"  I: Integer;",
				"  CopyState: TX3DNodeDeepCopyState;",
				"begin",
				"  Result := nil;",
				"  for I := 0 to SourceRoot.PrototypesCount - 1 do",
				"    if (SourceRoot.Prototypes[I] is TX3DPrototype) and (SourceRoot.Prototypes[I].X3DName = AName) then",
				"    begin",
				"      CopyState := TX3DNodeDeepCopyState.Create;",
				"      try",
				"        Result := SourceRoot.Prototypes[I].DeepCopy(CopyState) as TX3DPrototype;",
				"      finally",
				"        FreeAndNil(CopyState);",
				"      end;",
				"      Break;",
				"    end;",
				"  if Result = nil then",
				"    raise Exception.CreateFmt('Linked prototype \"%s\" not found', [AName]);",
				"end;",
				""
			].join("\n") + "\n";
		}
		if (this.usesRGBAImage) {
			str += [
				"function MakeRGBAImage(const W, H: Cardinal; const Pixels: array of LongInt): TRGBAlphaImage;",
				"var",
				"  I, Limit: Integer;",
				"  P: PByte;",
				"  V: LongWord;",
				"begin",
				"  Result := TRGBAlphaImage.Create(W, H);",
				"  if (W = 0) or (H = 0) then Exit;",
				"  P := PByte(Result.RawPixels);",
				"  Limit := Integer(W * H) - 1;",
				"  if High(Pixels) < Limit then Limit := High(Pixels);",
				"  for I := 0 to Limit do",
				"  begin",
				"    V := LongWord(Pixels[I]);          { X3D packs pixels as 0xRRGGBBAA }",
				"    P[0] := (V shr 24) and $FF;        { R }",
				"    P[1] := (V shr 16) and $FF;        { G }",
				"    P[2] := (V shr 8)  and $FF;        { B }",
				"    P[3] := V and $FF;                 { A }",
				"    Inc(P, 4);",
				"  end;",
				"end;",
				""
			].join("\n") + "\n";
		}
		if (this.usesMatrix4) {
			str += [
				"function MakeMatrix4(const A: array of Single): TMatrix4;",
				"var",
				"  I: Integer;",
				"begin",
				"  Result := TMatrix4.Identity;",
				"  for I := 0 to 15 do",
				"    if I <= High(A) then",
				"      Result.Data[I div 4, I mod 4] := A[I];",
				"end;",
				""
			].join("\n") + "\n";
		}
		if (this.usesMatrix4Double) {
			str += [
				"function MakeMatrix4Double(const A: array of Double): TMatrix4Double;",
				"var",
				"  I: Integer;",
				"begin",
				"  Result := TMatrix4Double.Identity;",
				"  for I := 0 to 15 do",
				"    if I <= High(A) then",
				"      Result.Data[I div 4, I mod 4] := A[I];",
				"end;",
				""
			].join("\n") + "\n";
		}
		if (hasCompiledScripts || hasExtrusionHelper || this.usesGeoViewpoint) {
			str += "type\n";
			for (const cs of this.compiledScripts) {
				str +=
					cs.classInterface
						.split("\n")
						.map((l) => "  " + l)
						.join("\n") + "\n\n";
			}
			if (hasCompiledScripts) {
				str += "  " + binderClassName + " = class\n";
				str += "  private\n";
				str += "    FBound: array of TScriptNode;\n";
				str += "  public\n";
				str += "    procedure BindNode(Node: TX3DNode);\n";
				str += "  end;\n\n";
			}
			if (hasExtrusionHelper) {
				str += "  " + extrusionHelperClass + " = class\n";
				str += "  public\n";
				str += "    procedure BindNode(Node: TX3DNode);\n";
				str += "    procedure SpineReceive(const Event: TX3DEvent; const Value: TX3DField; const Time: TX3DTime);\n";
				str += "  end;\n\n";
			}
			if (this.usesGeoViewpoint) {
				str += "  TSafeGeoViewpointNode = class(TGeoViewpointNode)\n";
				str += "  public\n";
				str += "    class function ProjectionType: TProjectionType; override;\n";
				str += "  end;\n\n";
			}
		}

		if (this.code.length > 0) {
			str += "var\n";
			str += "  " + this.code.join("\n  ") + "\n\n";
		}

		if (this.usesGeoViewpoint) {
			str += "class function TSafeGeoViewpointNode.ProjectionType: TProjectionType;\n";
			str += "begin\n";
			str += "  Result := ptPerspective;\n";
			str += "end;\n\n";
		}

		if (hasCompiledScripts) {
			for (const cs of this.compiledScripts) {
				str += cs.classImplementation + "\n";
			}

			str += "procedure " + binderClassName + ".BindNode(Node: TX3DNode);\n";
			str += "var\n";
			str += "  S: TScriptNode;\n";
			str += "  UrlText, Prefix: String;\n";
			str += "  Idx: Integer;\n";
			str += "begin\n";
			str += "  S := Node as TScriptNode;\n";
			str += "  for Idx := 0 to High(FBound) do\n";
			str += "    if FBound[Idx] = S then Exit;\n";
			str += "  SetLength(FBound, Length(FBound) + 1);\n";
			str += "  FBound[High(FBound)] := S;\n";
			str += "  if S.FdUrl.Items.Count = 0 then Exit;\n";
			str += "  UrlText := S.FdUrl.Items.Text;\n";
			for (const cs of this.compiledScripts) {
				if (cs.handlerFnNames.length === 0) continue;
				const marker = "=" + cs.scriptName + "_";
				str += "  if Pos(" + escapePascalString(marker) + ", UrlText) > 0 then\n";
				str += "  begin\n";
				str += "    Idx := Length(" + cs.listVar + ");\n";
				str += "    Prefix := " + escapePascalString(cs.scriptName + "_") + " + IntToStr(Idx) + '_';\n";
				const urlAssignments = cs.handlerFnNames.map(
					(fn) => escapePascalString(fn + "=") + " + Prefix + " + escapePascalString(fn)
				);
				str += "    S.SetUrl(['compiled:' + LineEnding +\n";
				str += "      " + urlAssignments.join(" + LineEnding +\n      ") + "]);\n";
				str += "    SetLength(" + cs.listVar + ", Idx + 1);\n";
				str += "    " + cs.listVar + "[Idx] := " + cs.className + ".CreateForNode(S, Prefix);\n";
				str += "    Exit;\n";
				str += "  end;\n";
			}
			str += "end;\n\n";
		}

		if (hasExtrusionHelper) {
			str += "procedure " + extrusionHelperClass + ".BindNode(Node: TX3DNode);\n";
			str += "begin\n";
			str += "  (Node as TExtrusionNode).EventSet_spine.AddNotification({$ifdef FPC}@{$endif}SpineReceive);\n";
			str += "end;\n\n";
			str += "procedure " + extrusionHelperClass + ".SpineReceive(const Event: TX3DEvent; const Value: TX3DField; const Time: TX3DTime);\n";
			str += "var\n";
			str += "  Ext: TExtrusionNode;\n";
			str += "  NewSpine: TMFVec3f;\n";
			str += "begin\n";
			str += "  Ext := Event.ParentNode as TExtrusionNode;\n";
			str += "  NewSpine := Value as TMFVec3f;\n";
			str += "  if not Ext.FdSpine.Equals(NewSpine) then\n";
			str += "  begin\n";
			str += "    Ext.FdSpine.AssignValue(NewSpine);\n";
			str += "    Ext.FdSpine.Changed;\n";
			str += "  end;\n";
			str += "end;\n\n";
		}

		if (this.usesLinePickGeometry) {
			str += [
				"procedure AddLinePickGeometry(const AParent: TX3DNode; const AGeometry: TX3DNode);",
				"var",
				"  CoordNode: TCoordinateNode;",
				"  Pts: TMFVec3f;",
				"  VC, CoordIdx: TMFInt32;",
				"  PtIdx, Seg, Cnt, S, Idx1, Idx2, I: Integer;",
				"  ParentGroup: TAbstractGroupingNode;",
				"",
				"  procedure AddProxyCylinder(const Pt1, Pt2: TVector3);",
				"  var",
				"    D, M, RAxis: TVector3;",
				"    L, ALen, CA, RAng: Single;",
				"    R: TVector4;",
				"    TN: TTransformNode;",
				"    SN: TShapeNode;",
				"    CN: TCylinderNode;",
				"    AN: TAppearanceNode;",
				"    MN: TMaterialNode;",
				"  begin",
				"    D := Pt2 - Pt1;",
				"    L := Sqrt(Sqr(D.X) + Sqr(D.Y) + Sqr(D.Z));",
				"    if L < 0.0001 then Exit;",
				"    D := Vector3(D.X / L, D.Y / L, D.Z / L);",
				"    M := Vector3((Pt1.X + Pt2.X) * 0.5, (Pt1.Y + Pt2.Y) * 0.5, (Pt1.Z + Pt2.Z) * 0.5);",
				"",
				"    if D.Y > 0.9999 then",
				"      R := Vector4(0, 1, 0, 0)",
				"    else if D.Y < -0.9999 then",
				"      R := Vector4(1, 0, 0, Pi)",
				"    else",
				"    begin",
				"      RAxis := Vector3(D.Z, 0, -D.X);",
				"      ALen := Sqrt(Sqr(RAxis.X) + Sqr(RAxis.Y) + Sqr(RAxis.Z));",
				"      if ALen > 0.0001 then",
				"        RAxis := Vector3(RAxis.X / ALen, RAxis.Y / ALen, RAxis.Z / ALen)",
				"      else",
				"        RAxis := Vector3(1, 0, 0);",
				"      CA := D.Y;",
				"      if CA > 1.0 then CA := 1.0 else if CA < -1.0 then CA := -1.0;",
				"      RAng := ArcCos(CA);",
				"      R := Vector4(RAxis.X, RAxis.Y, RAxis.Z, RAng);",
				"    end;",
				"",
				"    TN := TTransformNode.Create;",
				"    TN.FdTranslation.Value := M;",
				"    TN.FdRotation.Value := R;",
				"",
				"    SN := TShapeNode.Create;",
				"    CN := TCylinderNode.Create;",
				"    CN.FdRadius.Value := 0.025;",
				"    CN.FdHeight.Value := L;",
				"    SN.FdGeometry.Value := CN;",
				"",
				"    AN := TAppearanceNode.Create;",
				"    MN := TMaterialNode.Create;",
				"    MN.FdTransparency.Value := 0.99;",
				"    AN.FdMaterial.Value := MN;",
				"    SN.FdAppearance.Value := AN;",
				"",
				"    TN.FdChildren.Add(SN);",
				"    ParentGroup.FdChildren.Add(TN);",
				"  end;",
				"",
				"begin",
				"  if (AParent = nil) or (AGeometry = nil) then Exit;",
				"  if not (AParent is TAbstractGroupingNode) then Exit;",
				"  ParentGroup := AParent as TAbstractGroupingNode;",
				"",
				"  if AGeometry is TLineSetNode then",
				"  begin",
				"    if TLineSetNode(AGeometry).FdCoord.Value = nil then Exit;",
				"    if not (TLineSetNode(AGeometry).FdCoord.Value is TCoordinateNode) then Exit;",
				"    CoordNode := TCoordinateNode(TLineSetNode(AGeometry).FdCoord.Value);",
				"    Pts := CoordNode.FdPoint;",
				"    if Pts.Count < 2 then Exit;",
				"",
				"    VC := TLineSetNode(AGeometry).FdVertexCount;",
				"    PtIdx := 0;",
				"    if VC.Count > 0 then",
				"    begin",
				"      for Seg := 0 to VC.Count - 1 do",
				"      begin",
				"        Cnt := VC.Items[Seg];",
				"        if Cnt >= 2 then",
				"        begin",
				"          for S := 0 to Cnt - 2 do",
				"            if PtIdx + S + 1 < Pts.Count then",
				"              AddProxyCylinder(Pts.Items[PtIdx + S], Pts.Items[PtIdx + S + 1]);",
				"        end;",
				"        Inc(PtIdx, Cnt);",
				"      end;",
				"    end",
				"    else",
				"    begin",
				"      for S := 0 to Pts.Count - 2 do",
				"        AddProxyCylinder(Pts.Items[S], Pts.Items[S + 1]);",
				"    end;",
				"  end",
				"  else if AGeometry is TIndexedLineSetNode then",
				"  begin",
				"    if TIndexedLineSetNode(AGeometry).FdCoord.Value = nil then Exit;",
				"    if not (TIndexedLineSetNode(AGeometry).FdCoord.Value is TCoordinateNode) then Exit;",
				"    CoordNode := TCoordinateNode(TIndexedLineSetNode(AGeometry).FdCoord.Value);",
				"    Pts := CoordNode.FdPoint;",
				"    if Pts.Count < 2 then Exit;",
				"",
				"    CoordIdx := TIndexedLineSetNode(AGeometry).FdCoordIndex;",
				"    I := 0;",
				"    while I < CoordIdx.Count - 1 do",
				"    begin",
				"      Idx1 := CoordIdx.Items[I];",
				"      if Idx1 = -1 then",
				"      begin",
				"        Inc(I);",
				"        Continue;",
				"      end;",
				"      Idx2 := CoordIdx.Items[I + 1];",
				"      if Idx2 = -1 then",
				"      begin",
				"        Inc(I, 2);",
				"        Continue;",
				"      end;",
				"      if (Idx1 >= 0) and (Idx1 < Pts.Count) and (Idx2 >= 0) and (Idx2 < Pts.Count) then",
				"        AddProxyCylinder(Pts.Items[Idx1], Pts.Items[Idx2]);",
				"      Inc(I);",
				"    end;",
				"  end;",
				"end;",
				""
			].join("\n") + "\n";
		}

		for (let k = 0; k < chunks.length; k++) {
			str += "procedure " + procName(k) + ";\n";
			str += "begin\n";
			str += chunks[k];
			if (!chunks[k].endsWith("\n")) {
				str += "\n";
			}
			str += "end;\n\n";
		}

		// Call the Part procedures through nested group procedures, so that no generated procedure
		// (in particular the top-level dispatcher) has more than maxStatementsPerProc calls.
		let dispatchLevel = chunks.map((_, k) => procName(k));
		let groupIndex = 0;
		while (dispatchLevel.length > this.maxStatementsPerProc) {
			const nextLevel = [];
			for (let i = 0; i < dispatchLevel.length; i += this.maxStatementsPerProc) {
				const groupName = "Init" + unitName + "Group" + groupIndex++;
				str += "procedure " + groupName + ";\n";
				str += "begin\n";
				for (const callee of dispatchLevel.slice(i, i + this.maxStatementsPerProc)) {
					str += "  " + callee + ";\n";
				}
				str += "end;\n\n";
				nextLevel.push(groupName);
			}
			dispatchLevel = nextLevel;
		}

		str += "function Create" + unitName + ": " + rootType + ";\n";
		if (hasCompiledScripts) {
			str += "var\n";
			str += "  Binder: " + binderClassName + ";\n";
			str += "  _i: Integer;\n";
		}
		str += "begin\n";
		if (this.usesExternalPrototypes) {
			str += "  EnableBlockingDownloads := True;\n";
		}
		if (hasCompiledScripts) {
			for (const cs of this.compiledScripts) {
				str += "  for _i := 0 to High(" + cs.listVar + ") do\n";
				str += "    FreeAndNil(" + cs.listVar + "[_i]);\n";
				str += "  SetLength(" + cs.listVar + ", 0);\n";
			}
		}
		for (const callee of dispatchLevel) {
			str += "  " + callee + ";\n";
		}
		if (hasCompiledScripts) {
			str += "  Binder := " + binderClassName + ".Create;\n";
			str += "  try\n";
			str += "    " + this.rootVarName + ".EnumerateNodes(TScriptNode, {$ifdef FPC}@{$endif}Binder.BindNode, False);\n";
			str += "  finally\n";
			str += "    FreeAndNil(Binder);\n";
			str += "  end;\n";
		}
		if (hasExtrusionHelper) {
			str += "  FreeAndNil(" + extrusionHelperVar + ");\n";
			str += "  " + extrusionHelperVar + " := " + extrusionHelperClass + ".Create;\n";
			str += "  " + this.rootVarName + ".EnumerateNodes(TExtrusionNode, {$ifdef FPC}@{$endif}" + extrusionHelperVar + ".BindNode, False);\n";
		}
		if (this.hanimHumanoids.length > 0) {
			for (const hVar of this.hanimHumanoids) {
				str += "  " + hVar + ".FixJoints;\n";
				str += "  " + hVar + ".ApplyRestPose;\n";
			}
		}
		for (const linkedVar of this.linkedExternUnits.values()) {
			str += "  FreeAndNil(" + linkedVar + ");\n";
		}
		str += "  Result := " + this.rootVarName + ";\n";
		str += "end;\n\n";

		if (hasCompiledScripts) {
			str += "procedure Register" + unitName + "Scripts(const Scene: TCastleSceneCore);\n";
			str += "var\n";
			str += "  _i: Integer;\n";
			str += "begin\n";
			str += "  if Scene = nil then Exit;\n";
			str += "  Randomize;\n";
			str += "  Scene.ListenPressRelease := True;\n";
			for (const cs of this.compiledScripts) {
				str += "  for _i := 0 to High(" + cs.listVar + ") do\n";
				str += "  begin\n";
				str += "    " + cs.listVar + "[_i].RegisterHandlers(Scene);\n";
				if (cs.hasInitialize) {
					str += "    if (Scene.RootNode <> nil) and Scene.ProcessEvents and (not " + cs.listVar + "[_i].Initialized) then\n";
					str += "      " + cs.listVar + "[_i].Initialize(nil, Scene.NextEventTime);\n";
				}
				str += "  end;\n";
			}
			str += "end;\n\n";

			// Call BEFORE the scene that owns the Script nodes is freed or replaced.
			str += "procedure Detach" + unitName + "Scripts;\n";
			str += "var\n";
			str += "  _i: Integer;\n";
			str += "begin\n";
			for (const cs of this.compiledScripts) {
				str += "  for _i := 0 to High(" + cs.listVar + ") do\n";
				str += "  begin\n";
				str += "    " + cs.listVar + "[_i].Detach;\n";
				str += "    FreeAndNil(" + cs.listVar + "[_i]);\n";
				str += "  end;\n";
				str += "  SetLength(" + cs.listVar + ", 0);\n";
			}
			str += "end;\n\n";

			str += "procedure Update" + unitName + "Scripts(const SecondsPassed: Single);\n";
			str += "var\n";
			str += "  _i: Integer;\n";
			str += "begin\n";
			for (const cs of this.compiledScripts) {
				str += "  for _i := 0 to High(" + cs.listVar + ") do\n";
				str += "    " + cs.listVar + "[_i].Update(SecondsPassed);\n";
			}
			str += "end;\n\n";

			const hasAnyKeyScripts = this.compiledScripts.some(cs => cs.hasOnKey);
			str += "function HandleKey" + unitName + "Scripts(const AKey: String; const AShift: Boolean; const AAlt: Boolean; const ACtrl: Boolean): Boolean;\n";
			if (hasAnyKeyScripts) {
				str += "var\n";
				str += "  _i: Integer;\n";
			}
			str += "begin\n";
			str += "  Result := False;\n";
			if (hasAnyKeyScripts) {
				for (const cs of this.compiledScripts) {
					if (cs.hasOnKey) {
						str += "  for _i := 0 to High(" + cs.listVar + ") do\n";
						str += "    if " + cs.listVar + "[_i].HandleKeyDown(AKey, AShift, AAlt, ACtrl, 0) then\n";
						str += "    begin\n";
						str += "      Result := True;\n";
						str += "      Exit;\n";
						str += "    end;\n";
					}
				}
			}
			str += "end;\n\n";
		}

		if (usesInputScripts) {
			const hasAnyInputScripts = this.compiledScripts.some(cs => cs.usesInputEvents);
			const inputFns = [
				["HandlePress", "Press", "const Event: TInputPressRelease"],
				["HandleRelease", "Release", "const Event: TInputPressRelease"],
				["HandleMotion", "Motion", "const Event: TInputMotion"]
			];
			for (const [fname, mname, evParam] of inputFns) {
				str += "function " + fname + unitName + "Scripts(" + evParam + "; const ContainerHeight: Single): Boolean;\n";
				if (hasAnyInputScripts) {
					str += "var\n";
					str += "  _i: Integer;\n";
				}
				str += "begin\n";
				str += "  Result := False;\n";
				if (hasAnyInputScripts) {
					for (const cs of this.compiledScripts) {
						if (!cs.usesInputEvents) continue;
						str += "  for _i := 0 to High(" + cs.listVar + ") do\n";
						str += "    if " + cs.listVar + "[_i].HandleInput" + mname + "(Event, ContainerHeight) then\n";
						str += "      Result := True;\n";
					}
				}
				str += "end;\n\n";
			}
		}

		if (hasCompiledScripts || hasExtrusionHelper) {
			str += "finalization\n";
			for (const cs of this.compiledScripts) {
				str += "  while Length(" + cs.listVar + ") > 0 do\n";
				str += "  begin\n";
				str += "    FreeAndNil(" + cs.listVar + "[High(" + cs.listVar + ")]);\n";
				str += "    SetLength(" + cs.listVar + ", Length(" + cs.listVar + ") - 1);\n";
				str += "  end;\n";
			}
			if (hasExtrusionHelper) {
				str += "  FreeAndNil(" + extrusionHelperVar + ");\n";
			}
			str += "end.\n";
		} else {
			str += "begin\n";
			str += "end.\n";
		}

		return str;
	},

	printSubObject: function (attrType, type, values) {
		if (attrType.startsWith("MF")) {
			const newArray = [];
			for (let j = 0; j < values.length; ) {
				const newObject = {};
				for (const letter in type) {
					newObject[type[letter]] = parseFloat(values[j++]);
				}
				newArray.push(newObject);
			}
			return newArray;
		} else {
			const newObject = {};
			let j = 0;
			for (const letter in type) {
				newObject[type[letter]] = parseFloat(values[j++]);
			}
			return newObject;
		}
	},

	printSubArray: function (attrType, type, rawValues, j, lead, trail, numpersub, attr) {
		let values = rawValues.filter((v) => v !== "" && v !== null && v !== undefined);
		let MFLead = "(";
		let MFTrail = ")";

		if (numpersub > 1 && attrType.startsWith("MF")) {
			const newArrays = [];
			const doubleSuffix = attrType.endsWith("d") ? "Double" : "";
			for (let k = 0; k + numpersub <= values.length; k += numpersub) {
				const newArray = values.slice(k, k + numpersub);
				let params = "";
				if (
					numpersub === 4 &&
					(attrType === "MFRotation" ||
						attrType.endsWith("RGBA") ||
						attrType.indexOf("4") > 0)
				) {
					params = "Vector4" + doubleSuffix + "(" + newArray.join(j) + ")";
				} else if (
					numpersub === 3 &&
					(attrType.endsWith("Color") || attrType.indexOf("3") > 0)
				) {
					params = "Vector3" + doubleSuffix + "(" + newArray.join(j) + ")";
				} else if (numpersub === 2 && attrType.indexOf("2") > 0) {
					params = "Vector2" + doubleSuffix + "(" + newArray.join(j) + ")";
				} else {
					params = "(" + newArray.join(j) + ")";
				}
				newArrays.push(params);
			}
			MFLead = "([";
			MFTrail = "])";
			values = newArrays;
		} else if (
			attrType === "MFInt32" ||
			attrType === "MFFloat" ||
			attrType === "MFDouble" ||
			attrType === "MFTime" ||
			attrType === "MFBool"
		) {
			MFLead = "([";
			MFTrail = "])";
		} else if (attrType === "MFString") {
			if (attr === "family") {
				const firstFamily = values[0] || "SERIF";
				return "ff" + upperCaseFirst(firstFamily.toLowerCase());
			} else if (attr === "justify") {
				values = values.map((v) => upperCaseFirst(v.toLowerCase()));
				lead = "fj";
				j = ", fj";
				trail = "";
				MFLead = "";
				MFTrail = "";
			} else if (attr === "url" && values[0].startsWith("castlescript:")) {
				let cs  = MFLead + values.map(escapeCastleScript) + MFTrail;
				return cs;
			} else {
				MFLead = "([";
				MFTrail = "])";
				return MFLead + values.map(escapePascalString).join(", ") + MFTrail;
			}
		} else if (attrType === "SFImage") {
			this.usesRGBAImage = true;
			values = values.map((val) => {
				const n = Number(val);
				return Number.isInteger(n) && n > 0x7fffffff ? n - 4294967296 : val;
			});
			const w = values[0] !== undefined ? values[0] : 0;
			const h = values[1] !== undefined ? values[1] : 0;
			const pixels = values.slice(2).join(j);
			return "MakeRGBAImage(" + w + ", " + h + ", [" + pixels + "])";
			} else if (attrType === "SFMatrix4f") {
			this.usesMatrix4 = true;
			MFLead = "MakeMatrix4([";
			MFTrail = "])";
		} else if (attrType === "SFMatrix4d") {
			this.usesMatrix4Double = true;
			MFLead = "MakeMatrix4Double([";
			MFTrail = "])";
		} else if (attrType.startsWith("SFVec3") || attrType.startsWith("SFVec2")) {
			MFLead = "(";
			MFTrail = ")";
		}

		if (type === "int") {
			values = values.map((val) => {
				const n = Number(val);
				return Number.isInteger(n) && n > 0x7fffffff ? String(n - 4294967296) : val;
			});
		} else if (type === "boolean") {
			values = values.map((val) => {
				if (val === "true") return "True";
				if (val === "false") return "False";
				return val;
			});
		}

		if (values.length === 0) {
			return MFLead + MFTrail;
		}
		return MFLead + lead + values.join(j) + trail + MFTrail;
	},

	DEFassign: function (name, node) {
		const key = stripQuotes(name);
		this.log("assigning DEF", key);
		this.DEFs[key] = node;
	},

	DEFretrieve: function (name) {
		const key = typeof name === "string" ? stripQuotes(name) : getAName(name);
		this.log("retrieving DEF", key);
		return this.DEFs[key];
	},

	printParentChild: function (element, node, mapToMethod, n, oldNodeName) {
		const parentName = this.effectiveNodeName(element);
		const childName = this.effectiveNodeName(node);
		let prepre = ".";
		let addpre = childName !== "IS" ? "Add" : "Set";

		let method = childName || oldNodeName;
		let matchedFromMap = false;
		if (mapToMethod && typeof mapToMethod[parentName] === "object") {
			if (typeof mapToMethod[parentName][childName] === "string") {
				method = mapToMethod[parentName][childName].slice(3);
				addpre = "";
				matchedFromMap = true;
			}
		} else if (mapToMethod && typeof mapToMethod[parentName] === "string") {
			method = mapToMethod[parentName].slice(3);
			addpre = "";
			matchedFromMap = true;
		}

		const containerField = getAttribute(node, "containerField");
		if (containerField !== null) {
			method = containerField;
			addpre = "Set";
		}
		method = upperCaseFirst(method);

		if (
			parentName !== "MetadataSet" &&
			parentName !== "field" &&
			parentName !== "fieldValue" &&
			childName.startsWith("Metadata") &&
			(method === "Value" || method === "Metadata")
		) {
			method = "Metadata.Value";
			addpre = "Fd";
		}
		if (parentName === "LoadSensor" && childName !== "IS" && !childName.startsWith("Metadata")) {
			method = "WatchList.Add";
			addpre = "Fd";
		}
		if (parentName === "DISEntityManager" && childName !== "IS" && !childName.startsWith("Metadata")) {
			// CGE names this MFNode field 'children' (FdChildren), not the X3D 4.0 spec's 'mapping'
			method = "Children.Add";
			addpre = "Fd";
		}
		if (parentName === "ProgramShader" && method === "Programs") {
			method = "Programs.Add";
			addpre = "Fd";
		}
		if (
			(parentName === "Layer" || parentName === "LayoutLayer") &&
			method === "Viewport"
		) {
			method = "Viewport.Value";
			addpre = "Fd";
		}
		if (parentName === "LayerSet" && (method === "Layers" || childName === "Layer")) {
			method = "Layers.Add";
			addpre = "Fd";
		}
		if (parentName === "Appearance" && (method === "LineProperties" || childName === "LineProperties")) {
			method = "LineProperties.Value";
			addpre = "Fd";
		}
		if (parentName === "ChannelSplitter" && method === "Outputs") {
			method = "Outputs.Add";
			addpre = "Fd";
		}
		if (parentName === "GeoLOD" && method === "RootNode") {
			method = "RootNode.Add";
			addpre = "Fd";
		}
		if (
			parentName === "RigidBody" &&
			!childName.startsWith("Metadata") &&
			childName !== "IS" &&
			(method === "Geometry" || childName === "CollidableShape" || childName === "CollidableOffset")
		) {
			method = "Geometry.Add";
			addpre = "Fd";
		}
		if (
			parentName === "RigidBodyCollection" &&
			!childName.startsWith("Metadata") &&
			childName !== "IS"
		) {
			if (method === "Bodies" || childName === "RigidBody") {
				method = "Bodies.Add";
				addpre = "Fd";
			} else if (method === "Joints" || childName.endsWith("Joint")) {
				method = "Joints.Add";
				addpre = "Fd";
			}
		}
		if (
			(parentName === "CollisionCollection" || parentName === "CollisionSpace") &&
			!childName.startsWith("Metadata") &&
			childName !== "IS" &&
			(method === "Collidables" || childName.startsWith("Collidable") || childName === "CollisionSpace")
		) {
			method = "Collidables.Add";
			addpre = "Fd";
		}
		if (method === "Child") {
			method = "Children";
		}
		if (method === "Children") {
			method = method + ".Add";
			addpre = "Fd";
		}
		if (parentName === "Appearance" && method === "Shaders") {
			method = "Shaders.Add";
			addpre = "Fd";
		}
		if ((parentName === "ComposedShader" || parentName === "Effect") && method === "Parts") {
			method = "Parts.Add";
			addpre = "Fd";
		}
		if (parentName === "ProtoBody") {
			method = "Children";
			addpre = "Add";
		}
		if (
			parentName === "HAnimJoint" &&
			(childName === "HAnimSegment" || childName === "HAnimJoint" || childName === "HAnimSite" || childName === "Transform" || childName === "Shape" || childName === "Group")
		) {
			method = "Children.Add";
			addpre = "Fd";
		}
		if (parentName === "HAnimHumanoid" && (childName === "HAnimJoint" && (method === "Joint" || method === "Joints"))) {
			method = "Joints.Add";
			addpre = "Fd";
		}
		if (addpre + method === "SetJoints") {
			method = "Joints";
			addpre = "Add";
		}
		if (addpre + method === "SetViewpoints") {
			method = "Viewpoints";
			addpre = "Add";
		}
		if (addpre + method === "SetSegments") {
			method = "Segments";
			addpre = "Add";
		}
		if (
			parentName === "MultiTextureTransform" &&
			(method === "TextureTransform" || childName.endsWith("TextureTransform"))
		) {
			method = "TextureTransform.Add";
			addpre = "Fd";
		}
		if (
			parentName === "MultiTexture" &&
			(method === "Texture" || (childName.includes("Texture") && method !== "Metadata"))
		) {
			method = "Texture.Add";
			addpre = "Fd";
		}
		if (
			parentName === "MultiTextureCoordinate" &&
			(method === "TexCoord" || (childName.includes("TextureCoordinate") && method !== "Metadata"))
		) {
			method = "TexCoord.Add";
			addpre = "Fd";
		}
		if (
			parentName === "ParticleSystem" &&
			(method === "Physics" || childName.endsWith("PhysicsModel"))
		) {
			method = "Physics.Add";
			addpre = "Fd";
		}
		if (parentName === "MetadataSet") {
			method = method + ".Add";
			addpre = "Fd";
		}
		if (parentName && parentName.endsWith("Script")) {
			method = ".AddCustomField";
			addpre = "Fd";
		}
		if (parentName === "ProtoDeclare" && childName === "ProtoInterface") {
			method = ".Add";
			addpre = "InterfaceDeclarations";
		}
		if (parentName === "field" || parentName === "MFNode") {
			method = ".Add";
			addpre = "Fd";
		}
		if (
			(parentName === "field" || parentName === "SFNode") &&
			(method === "Material" ||
				method === "Text" ||
				method === "StringSensor" ||
				method === "PlaneSensor" ||
				method === "HAnimHumanoid" ||
				method === "Switch" ||
				method === "Coordinate" ||
				method === "Transform" ||
				method === "CylinderSensor")
		) {
			method = ".Value";
			addpre = "Fd";
		}
		if (
			parentName === "HAnimHumanoid" &&
			(method === "Joints" ||
				method === "Skeleton" ||
				method === "Viewpoints" ||
				method === "Segments" ||
				method === "Skin" ||
				method === "Motions" ||
				method === "Sites")
		) {
			method = method + ".Add";
			addpre = "Fd";
		}
		if (
			parentName === "HAnimHumanoid" &&
			(method === "SkinCoord" || method === "SkinNormal")
		) {
			method = method + ".Value";
			addpre = "Fd";
		}
		if (
			(parentName === "HAnimHumanoid" ||
				parentName === "HAnimJoint" ||
				parentName === "HAnimSegment" ||
				parentName === "HAnimSite") &&
			(method === "Displacers" || childName === "HAnimDisplacer")
		) {
			method = "Displacers.Add";
			addpre = "Fd";
		}
		if (parentName === "ComposedCubeMapTexture" && method.endsWith("Texture")) {
			method = method.slice(0, -"Texture".length);
		}
		if (
			(parentName === "PhysicalMaterial" ||
				parentName === "Material" ||
				parentName === "UnlitMaterial" ||
				parentName === "TwoSidedMaterial") &&
			(method === "Extensions" || childName.endsWith("MaterialExtension"))
		) {
			method = "Extensions.Add";
			addpre = "Fd";
		}

		if (!matchedFromMap && containerField === null) {
			if (parentName === "Appearance") {
				if (
					childName === "Material" ||
					childName === "PhysicalMaterial" ||
					childName === "UnlitMaterial" ||
					childName === "TwoSidedMaterial"
				) {
					method = "Material";
					addpre = "Set";
				} else if (
					childName === "ImageTexture" ||
					childName === "PixelTexture" ||
					childName === "MovieTexture" ||
					childName === "MultiTexture" ||
					childName === "ComposedCubeMapTexture" ||
					childName === "GeneratedCubeMapTexture" ||
					childName === "ImageCubeMapTexture"
				) {
					method = "Texture";
					addpre = "Set";
				} else if (
					childName === "TextureTransform" ||
					childName === "MultiTextureTransform" ||
					childName === "TextureTransform3D" ||
					childName === "TextureTransformMatrix3D"
				) {
					method = "TextureTransform";
					addpre = "Set";
				} else if (
					childName === "ComposedShader" ||
					childName === "PackagedShader" ||
					childName === "ProgramShader"
				) {
					method = "Shaders.Add";
					addpre = "Fd";
				} else if (childName === "FillProperties") {
					method = "FillProperties.Value";
					addpre = "Fd";
				} else if (childName === "PointProperties") {
					method = "PointProperties.Value";
					addpre = "Fd";
				}
			} else if (parentName === "Shape") {
				if (childName === "Appearance") {
					method = "Appearance";
					addpre = "Set";
				} else if (
					[
						"Box", "Cone", "Cylinder", "Sphere", "Text",
						"IndexedFaceSet", "IndexedLineSet", "LineSet", "PointSet",
						"ElevationGrid", "Extrusion",
						"IndexedTriangleSet", "IndexedTriangleStripSet", "IndexedTriangleFanSet",
						"TriangleSet", "TriangleStripSet", "TriangleFanSet",
						"IndexedQuadSet", "QuadSet",
						"Arc2D", "ArcClose2D", "Circle2D", "Disk2D",
						"Polyline2D", "Polypoint2D", "Rectangle2D", "TriangleSet2D",
						"GeoElevationGrid", "NurbsPatchSurface", "NurbsCurve", "Teapot"
					].includes(childName)
				) {
					method = "Geometry";
					addpre = "Set";
				}
			} else if (parentName === "Text" && (childName === "FontStyle" || childName === "ScreenFontStyle")) {
				method = "FontStyle";
				addpre = "Set";
			} else if (
				[
					"IndexedFaceSet", "IndexedLineSet", "LineSet", "PointSet",
					"IndexedTriangleSet", "IndexedTriangleStripSet", "IndexedTriangleFanSet",
					"TriangleSet", "TriangleStripSet", "TriangleFanSet",
					"IndexedQuadSet", "QuadSet", "ElevationGrid", "GeoElevationGrid"
				].includes(parentName)
			) {
				if (childName === "Coordinate" || childName === "CoordinateDouble") {
					method = "Coord";
					addpre = "Set";
				} else if (childName === "Color" || childName === "ColorRGBA") {
					method = "Color";
					addpre = "Set";
				} else if (childName === "Normal") {
					method = "Normal";
					addpre = "Set";
				} else if (
					childName === "TextureCoordinate" ||
					childName === "MultiTextureCoordinate" ||
					childName === "TextureCoordinateGenerator"
				) {
					method = "TexCoord";
					addpre = "Set";
				}
			} else if (
				[
					"Group", "Transform", "Anchor", "Billboard", "Collision", "LOD", "Switch",
					"Viewport", "Layer", "LayoutLayer", "StaticGroup", "ScreenGroup",
					"GeoLOD", "GeoLocation", "HAnimSegment", "HAnimSite",
					"CADAssembly", "CADLayer", "CADPart"
				].includes(parentName) &&
				!childName.startsWith("Metadata") &&
				childName !== "IS" &&
				method !== "Children.Add" &&
				method !== "RootNode.Add" &&
				method !== "Displacers.Add" &&
				method !== "Viewport.Value"
			) {
				method = "Children.Add";
				addpre = "Fd";
			}
		}

		addpre = upperCaseFirst(addpre);
		method = upperCaseFirst(method);
		return prepre + addpre + method;
	},

	stringValue: function (fieldValue, attr, attrType) {
		if (fieldValue === null || typeof fieldValue === "undefined") {
			return "nil";
		}
		let nodeValue = String(fieldValue);
		// Pascal float literals need a digit before the point (".2" is not valid)
		if (/^(SF|MF)(Float|Double|Time|Vec|Color|Rotation|Matrix)/.test(attrType)) {
			nodeValue = nodeValue.replace(/(^|[\s,+-])\.(?=\d)/g, "$10.");
		}
		if (nodeValue === "NULL") {
			return "nil";
		}

		const splitTokens = () => nodeValue.trim().split(/[ ,\t\r\n]+/).filter(Boolean);

		if (attrType === "SFString") {
			return toPascalStringLiteral(nodeValue);
		} else if (attrType === "SFInt32") {
			return nodeValue.trim();
		} else if (attrType === "SFFloat") {
			return nodeValue.trim() + FLOAT_SUFFIX;
		} else if (attrType === "SFDouble" || attrType === "SFTime") {
			return nodeValue.trim() + DOUBLE_SUFFIX;
		} else if (attrType === "SFBool") {
			if (nodeValue === "true") return "True";
			if (nodeValue === "false") return "False";
			return nodeValue;
		} else if (attrType === "MFTime") {
			return this.printSubArray(attrType, "double", splitTokens(), DOUBLE_SUFFIX + ", ", "", DOUBLE_SUFFIX, 1, attr);
		} else if (attrType === "MFString") {
			return this.printSubArray(attrType, "string", parseMFString(nodeValue), ", ", "", "", 1, attr);
		} else if (attrType === "MFInt32" || attrType === "MFImage" || attrType === "SFImage") {
			return this.printSubArray(attrType, "int", splitTokens(), ", ", "", "", 1, attr);
		} else if (attrType === "MFColor") {
			return this.printSubArray(attrType, "float", splitTokens(), FLOAT_SUFFIX + ", ", "", FLOAT_SUFFIX, 3, attr);
		} else if (attrType === "MFColorRGBA") {
			return this.printSubArray(attrType, "float", splitTokens(), FLOAT_SUFFIX + ", ", "", FLOAT_SUFFIX, 4, attr);
		} else if (attrType === "SFVec3f" || attrType === "SFColor") {
			return "Vector3" + this.printSubArray(attrType, "float", splitTokens(), FLOAT_SUFFIX + ", ", "", FLOAT_SUFFIX, 1, attr);
		} else if (attrType === "SFVec4f" || attrType === "SFRotation" || attrType === "SFColorRGBA") {
			return "Vector4" + this.printSubArray(attrType, "float", splitTokens(), FLOAT_SUFFIX + ", ", "", FLOAT_SUFFIX, 1, attr);
		} else if (attrType === "SFVec2f") {
			return "Vector2" + this.printSubArray(attrType, "float", splitTokens(), FLOAT_SUFFIX + ", ", "", FLOAT_SUFFIX, 1, attr);
		} else if (attrType === "MFVec2f") {
			return this.printSubArray(attrType, "float", splitTokens(), FLOAT_SUFFIX + ", ", "", FLOAT_SUFFIX, 2, attr);
		} else if (attrType === "MFVec3f") {
			return this.printSubArray(attrType, "float", splitTokens(), FLOAT_SUFFIX + ", ", "", FLOAT_SUFFIX, 3, attr);
		} else if (attrType === "MFRotation" || attrType === "MFVec4f") {
			return this.printSubArray(attrType, "float", splitTokens(), FLOAT_SUFFIX + ", ", "", FLOAT_SUFFIX, 4, attr);
		} else if (attrType === "MFFloat") {
			return this.printSubArray(attrType, "float", splitTokens(), FLOAT_SUFFIX + ", ", "", FLOAT_SUFFIX, 1, attr);
		} else if (attrType === "SFMatrix3f" || attrType === "MFMatrix3f") {
			return this.printSubArray(attrType, "float", splitTokens(), FLOAT_SUFFIX + ", ", "", FLOAT_SUFFIX, 9, attr);
		} else if (attrType === "MFMatrix4f" || attrType === "SFMatrix4f") {
			return this.printSubArray(attrType, "float", splitTokens(), FLOAT_SUFFIX + ", ", "", FLOAT_SUFFIX, 16, attr);
		} else if (attrType === "MFVec2d") {
			return this.printSubArray(attrType, "double", splitTokens(), DOUBLE_SUFFIX + ", ", "", DOUBLE_SUFFIX, 2, attr);
		} else if (attrType === "MFVec3d") {
			return this.printSubArray(attrType, "double", splitTokens(), DOUBLE_SUFFIX + ", ", "", DOUBLE_SUFFIX, 3, attr);
		} else if (attrType === "MFVec4d") {
			return this.printSubArray(attrType, "double", splitTokens(), DOUBLE_SUFFIX + ", ", "", DOUBLE_SUFFIX, 4, attr);
		} else if (
			attrType === "SFVec2d" ||
			attrType === "SFVec3d" ||
			attrType === "SFVec4d" ||
			attrType === "MFDouble"
		) {
			const sub = this.printSubArray(attrType, "double", splitTokens(), DOUBLE_SUFFIX + ", ", "", DOUBLE_SUFFIX, 1, attr);
			switch (attrType) {
				case "SFVec2d":
					return "Vector2Double" + sub;
				case "SFVec3d":
					return "Vector3Double" + sub;
				case "SFVec4d":
					return "Vector4Double" + sub;
				default:
					return sub;
			}
		} else if (attrType === "SFMatrix3d" || attrType === "MFMatrix3d") {
			return this.printSubArray(attrType, "double", splitTokens(), DOUBLE_SUFFIX + ", ", "", DOUBLE_SUFFIX, 9, attr);
		} else if (attrType === "SFMatrix4d" || attrType === "MFMatrix4d") {
			return this.printSubArray(attrType, "double", splitTokens(), DOUBLE_SUFFIX + ", ", "", DOUBLE_SUFFIX, 16, attr);
		} else if (attrType === "MFBool") {
			return this.printSubArray(attrType, "boolean", splitTokens(), ", ", "", "", 1, attr);
		}

		return toPascalStringLiteral(nodeValue);
	},

	analyzeLayering: function (rootEl) {
		if (!rootEl || rootEl.nodeType !== 1) return null;
		const isProtoDef = (n) =>
			n && (n.nodeName === "ProtoDeclare" || n.nodeName === "ExternProtoDeclare" || n.nodeName === "ProtoBody");
		const findDirectChildByName = (parent, name) => {
			for (const ch of Array.from(parent.childNodes || [])) {
				if (ch.nodeType === 1 && ch.nodeName === name) return ch;
			}
			return null;
		};
		const sceneEl = rootEl.nodeName === "Scene" ? rootEl : findDirectChildByName(rootEl, "Scene");
		if (!sceneEl) return null;
		const layerSetEl = findDirectChildByName(sceneEl, "LayerSet");
		if (!layerSetEl) return null;

		const layers = Array.from(layerSetEl.childNodes || []).filter(
			(ch) => ch.nodeType === 1 && (ch.nodeName === "Layer" || ch.nodeName === "LayoutLayer")
		);
		if (layers.length === 0) return null;

		const orderAttr = getAttribute(layerSetEl, "order") || "";
		const orderNums = orderAttr
			.trim()
			.split(/[ ,\t\r\n]+/)
			.filter(Boolean)
			.map((s) => parseInt(s, 10))
			.filter((num) => !Number.isNaN(num) && num >= 1 && num <= layers.length);
		const activeLayerNum = parseInt(getAttribute(layerSetEl, "activeLayer") || "0", 10);

		const baseLayerEl = orderNums.length > 0 ? layers[orderNums[0] - 1] : layers[0];
		const activeLayerEl =
			!Number.isNaN(activeLayerNum) && activeLayerNum >= 1 && activeLayerNum <= layers.length
				? layers[activeLayerNum - 1]
				: baseLayerEl;

		// Map every DEF inside a Layer (outside prototypes) to its owning Layer element.
		const defToLayer = new Map();
		const collectDefs = (node, layerEl) => {
			if (!node || node.nodeType !== 1 || isProtoDef(node)) return;
			const defVal = getAttribute(node, "DEF");
			if (defVal && !defToLayer.has(defVal)) {
				defToLayer.set(defVal, layerEl);
			}
			for (const ch of Array.from(node.childNodes || [])) {
				if (ch.nodeType === 1) collectDefs(ch, layerEl);
			}
		};
		for (const layerEl of layers) {
			collectDefs(layerEl, layerEl);
		}

		// Detect Scripts inside a Layer whose SFNode/MFNode fields USE nodes from a different Layer.
		// Moving those Scripts to Layer 0 ensures Layer 1 and Layer 2 each keep ownership of their Node.Scene.
		const crossLayerScripts = new Set();
		const hasCrossLayerUse = (node, scriptLayer) => {
			if (!node || node.nodeType !== 1 || isProtoDef(node)) return false;
			const useVal = getAttribute(node, "USE");
			if (useVal) {
				const ownerLayer = defToLayer.get(useVal);
				if (ownerLayer && ownerLayer !== scriptLayer) return true;
			}
			for (const ch of Array.from(node.childNodes || [])) {
				if (ch.nodeType === 1 && hasCrossLayerUse(ch, scriptLayer)) return true;
			}
			return false;
		};
		const findScripts = (node, layerEl) => {
			if (!node || node.nodeType !== 1 || isProtoDef(node)) return;
			if (node.nodeName === "Script") {
				for (const ch of Array.from(node.childNodes || [])) {
					if (ch.nodeType === 1 && ch.nodeName === "field" && hasCrossLayerUse(ch, layerEl)) {
						crossLayerScripts.add(node);
						break;
					}
				}
				return;
			}
			for (const ch of Array.from(node.childNodes || [])) {
				if (ch.nodeType === 1) findScripts(ch, layerEl);
			}
		};
		for (const layerEl of layers) {
			findScripts(layerEl, layerEl);
		}

		// Hoist NavigationInfo and Background out of hidden Layer 0 (<Scene>), transparent overlay Layers
		// (Background only), and nested grouping/HAnim nodes inside the base Layer.
		const hoistedTargets = new Map();
		const hasDirectChild = (parent, nodeName) =>
			Array.from(parent.childNodes || []).some((ch) => ch.nodeType === 1 && ch.nodeName === nodeName);
		let baseHasBackground = hasDirectChild(baseLayerEl, "Background");

		// First hoist Background/NavigationInfo nested inside non-conditional containers in baseLayerEl / activeLayerEl.
		const skipHoistSubtree = new Set(["Switch", "LOD", "ProtoDeclare", "ExternProtoDeclare", "ProtoBody", "Script"]);
		const scanNestedBindables = (node, layerEl, isDirectLayerChild) => {
			if (!node || node.nodeType !== 1 || skipHoistSubtree.has(node.nodeName)) return;
			if (!isDirectLayerChild) {
				if (node.nodeName === "Background" && layerEl === baseLayerEl) {
					hoistedTargets.set(node, baseLayerEl);
					baseHasBackground = true;
					return;
				}
				if (node.nodeName === "NavigationInfo" && layerEl === activeLayerEl) {
					hoistedTargets.set(node, activeLayerEl);
					return;
				}
			}
			for (const ch of Array.from(node.childNodes || [])) {
				if (ch.nodeType === 1) scanNestedBindables(ch, layerEl, false);
			}
		};
		for (const ch of Array.from(baseLayerEl.childNodes || [])) {
			if (ch.nodeType === 1) scanNestedBindables(ch, baseLayerEl, true);
		}
		if (activeLayerEl !== baseLayerEl) {
			for (const ch of Array.from(activeLayerEl.childNodes || [])) {
				if (ch.nodeType === 1) scanNestedBindables(ch, activeLayerEl, true);
			}
		}

		for (const ch of Array.from(sceneEl.childNodes || [])) {
			if (ch.nodeType !== 1) continue;
			if (ch.nodeName === "NavigationInfo") {
				hoistedTargets.set(ch, activeLayerEl);
			} else if (ch.nodeName === "Background" && !baseHasBackground) {
				hoistedTargets.set(ch, baseLayerEl);
				baseHasBackground = true;
			}
		}

		// Check overlay Layers for Background nodes (CGE renders overlay layers transparent and ignores their Background).
		for (const layerEl of layers) {
			if (layerEl === baseLayerEl) continue;
			for (const ch of Array.from(layerEl.childNodes || [])) {
				if (ch.nodeType === 1 && ch.nodeName === "Background" && !baseHasBackground) {
					hoistedTargets.set(ch, baseLayerEl);
					baseHasBackground = true;
				}
			}
		}

		const sceneNeedsWrapperGroup = (() => {
			if (getAttribute(sceneEl, "DEF")) return true;
			if (crossLayerScripts.size > 0) return true;
			const nonGroupNodes = new Set(["LayerSet", "meta", "component", "unit", "head", "IMPORT", "EXPORT"]);
			for (const ch of Array.from(sceneEl.childNodes || [])) {
				if (ch.nodeType !== 1) continue;
				if (nonGroupNodes.has(ch.nodeName)) continue;
				if (hoistedTargets.has(ch)) continue;
				return true;
			}
			return false;
		})();

		const orderWarnsActiveOnTop =
			orderNums.length >= 2 &&
			!Number.isNaN(activeLayerNum) &&
			orderNums[orderNums.length - 1] === activeLayerNum;

		return {
			sceneEl,
			layerSetEl,
			layers,
			baseLayerEl,
			activeLayerEl,
			defToLayer,
			crossLayerScripts,
			hoistedTargets,
			sceneNeedsWrapperGroup,
			sceneGroupVar: null,
			orderWarnsActiveOnTop
		};
	},

	flushDeferredLayerAttachments: function () {
		if (!this.deferredLayerAttachments || this.deferredLayerAttachments.length === 0) return;
		const pending = this.deferredLayerAttachments;
		this.deferredLayerAttachments = [];
		for (const item of pending) {
			const targetVar = this.stackname(item.targetEl);
			if (item.comment) {
				this.statements.push(item.comment);
			}
			const prefix = item.guardNil ? "if " + item.nodeVar + " <> nil then " : "";
			this.statements.push(prefix + targetVar + ".FdChildren.Add(" + item.nodeVar + ");\n");
		}
	},

	getInterfaceEntry: function (instanceName, fieldName) {
		const instance = this.protos[instanceName];
		if (!instance || !instance["$copies$"] || !instance["$copies$"][0]) {
			return null;
		}
		return instance["$copies$"][0][fieldName] || null;
	},

	getInterfaceChildren: function (instanceName, fieldName) {
		const entry = this.getInterfaceEntry(instanceName, fieldName);
		return entry ? entry["$children$"] : [];
	},

	getInterfaceType: function (instanceName, fieldName) {
		const entry = this.getInterfaceEntry(instanceName, fieldName);
		return entry ? entry["$type$"] : null;
	},

	getInterfaceAccessType: function (instanceName, fieldName) {
		const entry = this.getInterfaceEntry(instanceName, fieldName);
		return entry ? entry["$accessType$"] : null;
	},

	getInterfaceValue: function (instanceName, fieldName) {
		const entry = this.getInterfaceEntry(instanceName, fieldName);
		return entry ? entry["$value$"] : null;
	},

	getInterfaceName: function (instanceName, fieldName) {
		const entry = this.getInterfaceEntry(instanceName, fieldName);
		return entry ? entry["$name$"] : fieldName;
	},

	getInterfaceField: function (instanceName, fieldName) {
		const entry = this.getInterfaceEntry(instanceName, fieldName);
		return entry ? entry["$field$"] : null;
	},

	createCopy: function (instanceName) {
		const declaration = this.protoDecls[instanceName] || this.DEFretrieve(instanceName);
		const interfaceStatement = declaration ? declaration["$interface$"] : null;

		if (!this.protos[instanceName] || typeof this.protos[instanceName] !== "object") {
			this.protos[instanceName] = {};
		}
		const instance = this.protos[instanceName];
		if (!Array.isArray(instance["$copies$"])) {
			instance["$copies$"] = [];
		}

		const newItem = instance["$copies$"].length;
		instance["$copies$"][newItem] = {};
		instance["$copy$"] = instance["$copies$"][newItem];
		const inst = instance["$copy$"];

		if (newItem > 0 && interfaceStatement) {
			const intf = instance["$copies$"][0];
			for (const field of Array.from(interfaceStatement.childNodes || [])) {
				if (field.nodeType !== 1 || field.nodeName !== "field") continue;
				const fieldName = getAttribute(field, "name");
				if (fieldName && intf[fieldName]) {
					inst[fieldName] = {
						$type$: intf[fieldName]["$type$"],
						$accessType$: intf[fieldName]["$accessType$"],
						$name$: intf[fieldName]["$name$"],
						$field$: intf[fieldName]["$field$"],
						$value$: intf[fieldName]["$value$"],
						$children$: intf[fieldName]["$children$"]
					};
				}
			}
		}
		return inst;
	},

	setBody: function (body) {
		return body;
	},

	setProto: function (protoStatement) {
		const protoName = getAttribute(protoStatement, "name");
		if (!protoName) return;
		this.protoDecls[protoName] = protoStatement;
		for (const node of Array.from(protoStatement.childNodes || [])) {
			if (protoStatement.nodeName === "ProtoDeclare" && node.nodeName === "ProtoInterface") {
				protoStatement["$interface$"] = this.setInterface(node, protoName);
			}
			if (protoStatement.nodeName === "ProtoDeclare" && node.nodeName === "ProtoBody") {
				protoStatement["$body$"] = this.setBody(node, protoName);
			}
		}
		if (protoStatement.nodeName === "ExternProtoDeclare") {
			protoStatement["$interface$"] = this.setInterface(protoStatement, protoName);
		}
	},
	setInterface: function (interfaceStatement, protoName) {
		if (!protoName) {
			console.error("setInterface: protoName is null");
			return null;
		}
		const intf = this.createCopy(protoName);
		for (const field of Array.from(interfaceStatement.childNodes || [])) {
			if (field.nodeName === "field" && field.nodeType === 1) {
				const fieldName = getAttribute(field, "name");
				const fieldType = getAttribute(field, "type");
				const fieldValue = getAttribute(field, "value");
				const fieldAccess = getAttribute(field, "accessType");

				if (fieldName) {
					intf[fieldName] = {
						$name$: fieldName,
						$field$: field,
						$children$: field.childNodes,
						$type$: fieldType,
						$accessType$: fieldAccess,
						$value$: fieldValue
					};
				} else {
					console.error("setInterface: missing field name in", protoName);
				}
			}
		}
		return interfaceStatement;
	},

	emitFieldDeclaration: function (ownerElement, fieldNode) {
		const fieldName = getAttribute(fieldNode, "name");
		if (!fieldName) {
			throw new Error("fieldName is null in " + ownerElement.nodeName);
		}
		const ownerName = this.effectiveNodeName(ownerElement);
		const ownerVar = this.stackname(ownerElement);
		const isPrototype =
			ownerName === "ProtoDeclare" ||
			ownerName === "ExternProtoDeclare" ||
			ownerName === "X3DExternalPrototype";
		// TX3DPrototypeBase is not a TX3DNode, so prototype interface fields use nil as ParentNode
		const fieldParentArg = isPrototype ? "nil" : ownerVar;

		// const parentName = getDeclaration(ownerElement);
		const parentName = isPrototype ? getAttribute(ownerElement, "name") : null;
		const fieldType =
			getAttribute(fieldNode, "type") ||
			(parentName ? this.getInterfaceType(parentName, fieldName) : null) ||
			"SFString";
		const accessType =
			getAttribute(fieldNode, "accessType") ||
			(parentName ? this.getInterfaceAccessType(parentName, fieldName) : null) ||
			"inputOutput";
		const rawValue = getAttribute(fieldNode, "value");

		const hasNodeChildren = Array.from(fieldNode.childNodes || []).some(
			(c) => c.nodeType === 1
		);
		const isEvent =
			(accessType === "inputOnly" || accessType === "outputOnly") &&
			!(hasNodeChildren && (fieldType === "SFNode" || fieldType === "MFNode"));

		const stackId = this.getMeta(fieldNode).stacknumber;
		const declVar = "FieldDecl" + stackId;
		const valVar = "FieldVal" + stackId;
		const pascalFieldType = "T" + fieldType;
		const varType = isEvent ? "TX3DEvent" : pascalFieldType;

		if (isPrototype) {
			this.code.push(declVar + ": TX3DInterfaceDeclaration;");
			this.getMeta(fieldNode).varNameOverride = declVar;
		}
		this.code.push(valVar + ": " + varType + ";");
		this.getMeta(fieldNode).fieldVarName = valVar;

		if (isEvent && accessType === "inputOnly") {
			this.statements.push(
				valVar + " := " + pascalFieldType + ".CreateEvent(" + fieldParentArg + ", " + escapePascalString(fieldName) + ", True);\n"
			);
		} else if (isEvent && accessType === "outputOnly") {
			this.statements.push(
				valVar + " := " + pascalFieldType + ".CreateEvent(" + fieldParentArg + ", " + escapePascalString(fieldName) + ", False);\n"
			);
		} else {
			const exposed = accessType === "inputOutput" || accessType === "inputOnly" ? "True" : "False";
			if (fieldType === "SFNode" || fieldType === "MFNode" || rawValue === null) {
				this.statements.push(
					valVar + " := " + pascalFieldType + ".CreateUndefined(" + fieldParentArg + ", " + exposed + ", " + escapePascalString(fieldName) + ");\n"
				);
			} else {
				let sv = this.stringValue(rawValue, fieldName, fieldType);
				if (fieldType.startsWith("MF") && sv.startsWith("(") && sv.endsWith(")")) {
					sv = sv.slice(1, -1);
				}
				this.statements.push(
					valVar + " := " + pascalFieldType + ".Create(" + fieldParentArg + ", " + exposed + ", " + escapePascalString(fieldName) + ", " + sv + ");\n"
				);
			}
		}

		if (isPrototype) {
			this.statements.push(
				declVar + " := TX3DInterfaceDeclaration.Create(" + fieldParentArg + ");\n"
			);
			this.statements.push(declVar + ".FieldOrEvent := " + valVar + ";\n");
			this.statements.push(valVar + ".ParentInterfaceDeclaration := " + declVar + ";\n");
			this.statements.push(ownerVar + ".InterfaceDeclarations.Add(" + declVar + ");\n");
		} else {
			// Script / ComposedShader nodes register custom fields via AddCustomFieldOrEvent
			this.statements.push(ownerVar + ".AddCustomFieldOrEvent(" + valVar + ");\n");
		}
	},

	// EXTERNPROTO whose url names a unit we generated (e.g. "../data/ArtDecoPrototypes.x3dj#ArtDeco00"
	// with externProtoUnits containing "ArtDecoPrototypes") is replaced by a copy of that unit's PROTO,
	// so nothing has to be loaded from disk or the network at runtime.
	findExternProtoLink: function (node) {
		let units = Array.isArray(this.externProtoUnits) ? this.externProtoUnits.slice() : [];
		if (typeof process !== "undefined" && process.env && process.env.X3D_EXTERN_PROTO_UNITS) {
			units = units.concat(process.env.X3D_EXTERN_PROTO_UNITS.split(",").map((u) => u.trim()).filter(Boolean));
		}
		if (units.length === 0) return null;
		const raw = getAttribute(node, "url");
		if (!raw) return null;
		for (const u of parseMFString(raw)) {
			const hash = u.indexOf("#");
			const path = hash >= 0 ? u.slice(0, hash) : u;
			const frag = hash >= 0 ? u.slice(hash + 1) : "";
			const base = path.split(/[\\/]/).pop().replace(/\.[^.]*$/, "");
			const match = units.find(
				(uName) => uName.replace(/\.pas$/i, "").toLowerCase() === base.toLowerCase()
			);
			if (match) {
				return { unit: match.replace(/\.pas$/i, ""), proto: frag || getAttribute(node, "name") };
			}
		}
		return null;
	},

	linkedRootVar: function (unit) {
		if (!this.linkedExternUnits.has(unit)) {
			const v = "LinkedRoot" + unit;
			this.code.push(v + ": TX3DRootNode;");
			this.statements.push(v + " := Create" + unit + ";\n");
			this.linkedExternUnits.set(unit, v);
		}
		return this.linkedExternUnits.get(unit);
	},

	// A ProtoInstance must be instantiated exactly once. The instance (not the raw
	// TX3DPrototypeNode, which the instance owns as PrototypeInstanceSourceNode and frees in its
	// destructor) is what scene graph and SFNode/MFNode fields must reference; a USE refers to the
	// same instance. Returns the Pascal expression to use for `node`.
	protoInstanceRef: function (node) {
		const isUse = this.getMeta(node).isUse;
		let target = node;
		if (isUse) {
			const useAttr = getAttribute(node, "USE");
			target = useAttr !== null ? this.DEFretrieve(useAttr) : null;
			if (!target || target.nodeName !== "ProtoInstance") {
				return this.stackname(node);
			}
		}
		const targetMeta = this.getMeta(target);
		const rawVar = this.stackname(target);
		if (!targetMeta.instanceVarName) {
			if (isUse) {
				// Not instantiated yet (unusual ordering): keep the old behaviour.
				return rawVar;
			}
			const instVar = rawVar + "Inst";
			this.usesProtoInstances = true;
			this.code.push(instVar + ": TX3DNode;");
			if (targetMeta.missingProtoDecl) {
				this.statements.push(instVar + " := nil;\n");
			} else {
				this.statements.push(
					instVar + " := nil;\n" +
					"if " + rawVar + " <> nil then\n" +
					"  try\n" +
					"    " + instVar + " := " + rawVar + ".Instantiate;\n" +
					"  except\n" +
					"    on E: EX3DPrototypeInstantiateError do\n" +
					"    begin\n" +
					"      WriteLnWarning('ProtoInstance', E.Message);\n" +
					"      FreeAndNil(" + rawVar + ");\n" +
					"      " + instVar + " := nil;\n" +
					"    end;\n" +
					"  end;\n"
				);
			}
			targetMeta.instanceVarName = instVar;
		}
		return targetMeta.instanceVarName;
	},

	emitProtoFieldValue: function (protoInstanceEl, fieldValueNode) {
		const fieldName = getAttribute(fieldValueNode, "name");
		if (!fieldName) {
			throw new Error("fieldValue missing name in ProtoInstance");
		}
		const protoName = getAttribute(protoInstanceEl, "name") || getDeclaration(protoInstanceEl);
		const fieldType = protoName ? this.getInterfaceType(protoName, fieldName) : null;
		const rawValue = getAttribute(fieldValueNode, "value");
		const instVar = this.stackname(protoInstanceEl);

		if (rawValue !== null && fieldType) {
			let sv = this.stringValue(rawValue, fieldName, fieldType);
			const pascalType = "T" + fieldType;
			const fieldExpr = instVar + ".Field(" + escapePascalString(fieldName) + ")";
			if (fieldType.startsWith("MF")) {
				if (sv.startsWith("(") && sv.endsWith(")")) {
					sv = sv.slice(1, -1);
				}
				this.statements.push(
					"if (" + instVar + " <> nil) and (" + fieldExpr + " <> nil) then (" + fieldExpr + " as " + pascalType + ").Send(" + sv + ");\n"
				);
			} else {
				this.statements.push(
					"if (" + instVar + " <> nil) and (" + fieldExpr + " <> nil) then (" + fieldExpr + " as " + pascalType + ").Value := " + sv + ";\n"
				);
			}
		}
	},

	getParams: function (element, node) {
		let isNode = "";
		let params = "";
		const nodeName = node.nodeName;
		const meta = this.getMeta(node);

		switch (nodeName) {
			case "ROUTE":
				meta.nodeNameOverride = "X3DROUTE";
				params = ".Create;";
				break;
			case "Scene":
				isNode = "Node";
				meta.nodeNameOverride = "Group";
				params = ".Create;";
				break;
			case "Light":
				params = ".Create(nil);";
				break;
			case "GeoViewpoint":
				this.usesGeoViewpoint = true;
				isNode = "Node";
				params = ".Create;";
				break;
			case "ProtoDeclare":
				this.usesPrototypes = true;
				this.setProto(node);
				params =
					"CreateEmptyPrototype(" +
					escapePascalString(getAttribute(node, "name") || "Proto") +
					");";
				break;
			case "ProtoBody":
				this.setBody(node, getDeclaration(node.parentNode));
				params = ".Create;";
				break;
			case "ProtoInterface":
				params = ".Create(nil);";
				break;
			case "ExternProtoDeclare": {
				this.setProto(node);
				const link = this.findExternProtoLink(node);
				if (link) {
					this.usesPrototypes = true;
					meta.linkedExtern = true;
					meta.nodeNameOverride = "ProtoDeclare";
					params =
						"CopyLinkedPrototype(" + this.linkedRootVar(link.unit) + ", " + escapePascalString(link.proto) + ");";
				} else {
					meta.nodeNameOverride = "X3DExternalPrototype";
					params = ".Create;";
				}
				break;
			}
			case "ProtoInstance":
				isNode = "";
				{
					const protoName = getAttribute(node, "name");
					const candidates = protoName ? [protoName, ...getDeclarations(node)] : getDeclarations(node);
					for (const declName of candidates) {
						const protoDecl = (this.protoDecls && this.protoDecls[declName]) || this.DEFretrieve(declName);
						if (
							protoDecl &&
							(protoDecl.nodeName === "ProtoDeclare" || protoDecl.nodeName === "ExternProtoDeclare")
						) {
							params =
								"TX3DPrototypeNode.CreatePrototypeNode('', '', " +
								this.stackname(protoDecl) +
								");";
							break;
						}
					}
					if (!params) {
						meta.missingProtoDecl = true;
						params = "nil;";
					}
				}
				break;
			case "Script":
			case "ComposedShader":
			case "Effect":
			case "PackagedShader":
			case "ShaderProgram":
				isNode = "Node";
				params = ".Create;";
				break;
			default:
				isNode = "Node";
				params = ".Create;";
				break;
		}
		return [isNode, params];
	},

	instantiateChildElement: function (parentEl, childEl, mapToMethod, fieldTypes, n, stack) {
		const childId = this.preno++;
		stack.unshift(childId);
		this.getMeta(childEl).stacknumber = childId;

		const useAttr = getAttribute(childEl, "USE");
		if (useAttr !== null) {
			const defTarget = this.DEFretrieve(useAttr);
			if (defTarget) {
				this.getMeta(childEl).varNameOverride = this.stackname(defTarget);
				this.getMeta(childEl).isUse = true;
				this.getMeta(childEl).isCycle = stack.includes(this.getMeta(defTarget).stacknumber);
			} else {
				console.error("USE without matching DEF:", useAttr);
			}
			stack.shift();
			return childEl;
		}

		const [fcIsNode, fcParams] = this.getParams(parentEl, childEl);
		const fcType = this.castleType(childEl, fcIsNode);
		const fcVar = this.stackname(childEl);
		this.code.push(fcVar + ": " + fcType + ";");

		const createExpr =
			childEl.nodeName === "ProtoInstance" ||
			childEl.nodeName === "ProtoDeclare" ||
			this.getMeta(childEl).linkedExtern
				? fcParams
				: (childEl.nodeName === "GeoViewpoint" ? "TSafeGeoViewpointNode" : fcType) + fcParams;
		this.statements.push(fcVar + " := " + createExpr + "\n");

		this.subSerializeToString(
			childEl,
			mapToMethod,
			fieldTypes,
			n + 1,
			stack,
			this.stackname(parentEl)
		);
		stack.shift();
		return childEl;
	},

	subSerializeToString: function (element, mapToMethod, fieldTypes, n, stack, parentName) {
		const elName = this.effectiveNodeName(element);
		const elVar = this.stackname(element);

		if (elName === "HAnimHumanoid") {
			if (!this.hanimHumanoids.includes(elVar)) {
				this.hanimHumanoids.push(elVar);
			}
		}

		if (this.getMeta(element).linkedExtern) {
			// Fields, name and url all come from the copied PROTO.
			return;
		}

		if (elName === "X3DROUTE") {
			this.emitRoute(element, parentName);
			return;
		}
		if (elName === "IMPORT" || elName === "EXPORT") {
			return;
		}

		let MetaName = "''";
		let MetaContent = "''";
		let ComponentName = "''";
		let ComponentLevel = "0";

		for (const attrsa of Array.from(element.attributes || [])) {
			if (attrsa.nodeType !== 2) continue;
			const attr = attrsa.nodeName;
			const rawVal = attrsa.nodeValue;

			if (
				attr === "xmlns:xsd" ||
				attr === "xsd:noNamespaceSchemaLocation" ||
				attr === "containerField" ||
				attr === "id" ||
				attr === "appinfo" ||
				attr === "documentation" ||
				(elName === "Sphere" && attr === "subdivision") ||
				(elName === "X3D" &&
					(attr === "showStat" ||
						attr === "showLog" ||
						attr === "width" ||
						attr === "height" ||
						attr === "backend")) ||
				(elName === "Background" &&
					(attr === "groundTransparency" || attr === "skyTransparency"))
			) {
				continue;
			}

			let attrType = "SFString";
			if (fieldTypes && fieldTypes[elName] && fieldTypes[elName][attr]) {
				attrType = fieldTypes[elName][attr];
			} else if (fieldTypes && fieldTypes[element.nodeName] && fieldTypes[element.nodeName][attr]) {
				attrType = fieldTypes[element.nodeName][attr];
			} else if (BUILTIN_X3D_FIELD_TYPES[elName] && BUILTIN_X3D_FIELD_TYPES[elName][attr]) {
				attrType = BUILTIN_X3D_FIELD_TYPES[elName][attr];
			} else if (BUILTIN_X3D_FIELD_TYPES[element.nodeName] && BUILTIN_X3D_FIELD_TYPES[element.nodeName][attr]) {
				attrType = BUILTIN_X3D_FIELD_TYPES[element.nodeName][attr];
			}
			if (elName === "GeoViewpoint" && (attr === "position" || attr === "centerOfRotation")) {
				attrType = "SFVec3f";
			}
			if (elName === "X3DExternalPrototype" && attr === "url") {
				attrType = "MFString";
			}

			const strval = this.stringValue(rawVal, attr, attrType);
			let method = upperCaseFirst(attr);
			if (attr === "version") method = "Version";
			if (attr === "string") method = "Text";
			if (attr === "name") method = "X3DName";

			if (elName === "X3D" && attr === "version") {
				const majorMinor = rawVal.trim().split(".");
				const major = parseInt(majorMinor[0], 10);
				const minor = parseInt(majorMinor[1], 10);
				if (!Number.isNaN(major)) {
					this.statements.push(this.rootVarName + ".ForceVersion.Major := " + major + ";\n");
				}
				if (!Number.isNaN(minor)) {
					this.statements.push(this.rootVarName + ".ForceVersion.Minor := " + minor + ";\n");
				}
			} else if (elName === "meta") {
				if (attr === "name") MetaName = strval;
				if (attr === "content") MetaContent = strval;
			} else if (elName === "component") {
				if (attr === "name") ComponentName = strval;
				if (attr === "level") ComponentLevel = strval;
			} else if (elName === "unit") {
				// Unit conversion declarations in <head> have no CGE node properties
			} else if (elName === "ProtoInstance" && attr === "name") {
				// 'name' on ProtoInstance selects the prototype, not the node DEF name
			} else if (elName === "X3DExternalPrototype" && attr === "url") {
				let urlArray = strval;
				if (urlArray.startsWith("(") && urlArray.endsWith(")")) {
					urlArray = urlArray.slice(1, -1);
				}
				this.statements.push(elVar + ".UrlList.Send(" + urlArray + ");\n");
			} else if (attr === "DEF") {
				const existing = this.DEFretrieve(rawVal);
				if (existing) {
					this.log("Multiple DEFs with same value:", rawVal);
				}
				this.DEFassign(rawVal, element);
				this.DEFnumbers[rawVal] = this.getMeta(element).stacknumber;
				this.DEFvars[rawVal] = elVar;
				this.statements.push(elVar + ".X3DName := " + strval + ";\n");
			} else if (attr === "USE") {
				// Handled on child traversal; nothing extra needed here.
			} else if (
				(elName.startsWith("HAnim") ||
					[
						"HAnimHumanoid",
						"HAnimJoint",
						"HAnimSegment",
						"HAnimSite",
						"HAnimDisplacer",
						"HAnimMotion",
						"HAnimPose"
					].includes(elName)) &&
				attr === "name"
			) {
				this.statements.push(elVar + ".FdName.Value := " + strval + ";\n");
				if (getAttribute(element, "DEF") === null) {
					this.statements.push(elVar + ".X3DName := " + strval + ";\n");
				}
			} else if (
				elName === "Script" &&
				attr === "url" &&
				this.enableCompiledECMAScript &&
				/(?:ecmascript|javascript|vrmlscript):/i.test(rawVal)
			) {
				continue;
			} else if (
				attrType &&
				attrType.startsWith("MF") &&
				attr !== "justify" &&
				attr !== "family"
			) {
				if (strval.length > 2000) {
					let inner = strval.trim();
					if (inner.startsWith("(") && inner.endsWith(")")) inner = inner.slice(1, -1).trim();
					if (inner.startsWith("[") && inner.endsWith("]")) inner = inner.slice(1, -1).trim();
					const items = [];
					let depth = 0;
					let inStr = false;
					let start = 0;
					for (let i = 0; i < inner.length; i++) {
						const c = inner[i];
						if (inStr) {
							if (c === "'") {
								if (inner[i + 1] === "'") i++;
								else inStr = false;
							}
						} else if (c === "'") {
							inStr = true;
						} else if (c === "(" || c === "[") {
							depth++;
						} else if (c === ")" || c === "]") {
							if (depth > 0) depth--;
						} else if (c === "," && depth === 0) {
							const item = inner.slice(start, i).trim();
							if (item) items.push(item);
							start = i + 1;
						}
					}
					const last = inner.slice(start).trim();
					if (last) items.push(last);

					const fdField = "Fd" + upperCaseFirst(attr);
					this.statements.push(elVar + "." + fdField + ".Items.Clear;\n");
					this.statements.push(elVar + "." + fdField + ".Items.Capacity := " + items.length + ";\n");
					for (const item of items) {
						this.statements.push(elVar + "." + fdField + ".Items.Add(" + item + ");\n");
					}
				} else {
					this.statements.push(elVar + ".Set" + method + strval + ";\n");
				}
			} else if (attr === "bboxSize") {
				this.statements.push(elVar + ".FdBBoxSize.Value := " + strval + ";\n");
			} else if (attr === "bboxCenter") {
				this.statements.push(elVar + ".FdBBoxCenter.Value := " + strval + ";\n");
			} else if (attr === "type" && (elName === "ShaderPart" || elName === "EffectPart")) {
				this.usesShaderParts = true;
				const shaderTypeMap = {
					VERTEX: "stVertex",
					FRAGMENT: "stFragment",
					GEOMETRY: "stGeometry"
				};
				const stEnum = shaderTypeMap[rawVal.trim().toUpperCase()] || "stVertex";
				this.statements.push(elVar + ".ShaderType := " + stEnum + ";\n");
			} else if (attr === "language" && (elName === "ComposedShader" || elName === "Effect")) {
				const langMap = {
					GLSL: "slGLSL",
					CG: "slCG",
					HLSL: "slHLSL",
					DEFAULT: "slDefault"
				};
				const langEnum = langMap[rawVal.trim().toUpperCase()] || "slDefault";
				this.statements.push(elVar + ".Language := " + langEnum + ";\n");
			} else if (attr === "channelCountMode") {
				const ccmMap = {
					MAX: "ccmMax",
					CLAMPED_MAX: "ccmClampedMax",
					"CLAMPED-MAX": "ccmClampedMax",
					EXPLICIT: "ccmExplicit"
				};
				const ccmEnum = ccmMap[rawVal.trim().toUpperCase()] || "ccmMax";
				this.statements.push(elVar + ".ChannelCountMode := " + ccmEnum + ";\n");
			} else if (attr === "channelInterpretation") {
				const ciMap = {
					SPEAKERS: "ciSpeakers",
					DISCRETE: "ciDiscrete"
				};
				const ciEnum = ciMap[rawVal.trim().toUpperCase()] || "ciSpeakers";
				this.statements.push(elVar + ".ChannelInterpretation := " + ciEnum + ";\n");
			} else if (attr === "distanceModel" && elName === "SpatialSound") {
				const dmMap = {
					LINEAR: "dmLinear",
					INVERSE: "dmInverse",
					EXPONENTIAL: "dmExponential"
				};
				const dmEnum = dmMap[rawVal.trim().toUpperCase()] || "dmInverse";
				this.statements.push(elVar + ".DistanceModel := " + dmEnum + ";\n");
			} else if (attr === "image" && attrType === "SFImage") {
				this.statements.push(elVar + ".FdImage.Value := " + strval + ";\n");
			} else if (attr === "alphaMode" && attrType === "SFString") {
				const mode = upperCaseFirst(rawVal.trim().toLowerCase());
				this.statements.push(elVar + ".AlphaMode := am" + mode + ";\n");
			} else if (attr === "style" && elName === "FontStyle") {
				const styleVal = upperCaseFirst(rawVal.trim().toLowerCase());
				this.statements.push(elVar + ".Style := fs" + styleVal + ";\n");
			} else if (attr === "style" || attr === "class") {
				// Ignored HTML/CSS attributes
			} else if (attr === "minificationFilter" && attrType === "SFString") {
				this.statements.push(elVar + ".FdMinificationFilter.Value := " + strval + ";\n");
			} else if (attr === "magnificationFilter" && attrType === "SFString") {
				this.statements.push(elVar + ".FdMagnificationFilter.Value := " + strval + ";\n");
			} else if (elName === "ParticleSystem" && attr === "geometryType") {
				this.statements.push(elVar + ".FdGeometryType.Value := " + strval + ";\n");
			} else if (attrType === "MFString" && attr === "justify") {
				const parts = strval.split(", ");
				this.statements.push(elVar + "." + method + " := " + parts[0] + ";\n");
				if (parts[1]) {
					this.statements.push(elVar + "." + method + "Minor := " + parts[1] + ";\n");
				}
			} else if (method === "AccessType" || method === "Type") {
				// Handled in field declaration
			} else if (elName === "PhysicalMaterial" && attr === "transmissionFactor") {
				if (getAttribute(element, "transparency") === null) {
					this.statements.push(elVar + ".Transparency := " + strval + "; { mapped from transmissionFactor }\n");
				} else {
					this.statements.push("{ PhysicalMaterial.transmissionFactor skipped (unsupported in CGE): " + rawVal + " }\n");
				}
			} else if (elName === "PhysicalMaterial" && attr === "indexOfRefraction") {
				this.statements.push("{ PhysicalMaterial.indexOfRefraction = " + rawVal + " skipped (use IORMaterialExtension in CGE) }\n");
			} else {
				this.statements.push(elVar + "." + method + " := " + strval + ";\n");
			}
		}

		if (
			elName === "LayerSet" &&
			this.layeringInfo &&
			element === this.layeringInfo.layerSetEl &&
			this.layeringInfo.orderWarnsActiveOnTop
		) {
			const orderStr = getAttribute(element, "order") || "";
			const activeStr = getAttribute(element, "activeLayer") || "";
			console.warn(
				`PascalSerializer: WARNING: LayerSet order="${orderStr}" renders activeLayer="${activeStr}" last (on top); in X3D/CGE order is bottom-to-top, so later layers draw over earlier ones.`
			);
			this.statements.push(
				`{ WARNING: LayerSet.order is bottom-to-top in X3D/CGE (order="${orderStr}", activeLayer="${activeStr}"); the active layer renders on top and may occlude other layers. }\n`
			);
		}

		if (elName === "meta") {
			this.statements.push(
				this.rootVarName + ".Meta[" + MetaName + "] := " + MetaContent + ";\n"
			);
		} else if (elName === "component") {
			this.statements.push(
				this.rootVarName + ".Components[" + ComponentName + "] := " + ComponentLevel + ";\n"
			);
		}

		const deferredCdata = [];

		for (const node of Array.from(element.childNodes || [])) {
			if (node.nodeType === 1) {
				const oldNodeName = node.nodeName;

				if (oldNodeName === "IS") {
					for (const conn of Array.from(node.childNodes || [])) {
						if (conn.nodeType === 1 && conn.nodeName === "connect") {
							const nodeField = getAttribute(conn, "nodeField");
							const protoField = getAttribute(conn, "protoField");
							if (nodeField && protoField) {
								this.statements.push(
									elVar +
										".FieldOrEvent(" +
										escapePascalString(nodeField) +
										", True).IsClauseNamesAdd(" +
										escapePascalString(protoField) +
										");\n"
								);
							}
						}
					}
					continue;
				}
				if (oldNodeName === "connect") {
					continue;
				}
				if (oldNodeName === "IMPORT") {
					this.getMeta(node).stacknumber = this.preno++;
					this.emitImport(node, element);
					continue;
				}
				if (oldNodeName === "EXPORT") {
					this.getMeta(node).stacknumber = this.preno++;
					this.emitExport(node);
					continue;
				}

				const parentEffName = this.effectiveNodeName(element);
				const childEffName = this.effectiveNodeName(node);
				const containerField = getAttribute(node, "containerField");
				const containerFieldLower = containerField ? containerField.toLowerCase() : "";
				const isHumanoidJointsField =
					parentEffName === "HAnimHumanoid" &&
					(containerFieldLower === "joints" ||
						(childEffName === "HAnimJoint" &&
							containerFieldLower !== "skeleton" &&
							containerFieldLower !== "children" &&
							containerField !== null));
				if (isHumanoidJointsField) {
					const defAttr = getAttribute(node, "DEF");
					if (!defAttr || defAttr.trim() === "") {
						// Ignore Humanoid.joints field unless there's a DEF in the HAnimJoint
						continue;
					}
				}

				const childId = this.preno++;
				stack.unshift(childId);
				this.getMeta(node).stacknumber = childId;

				const useAttr = getAttribute(node, "USE");
				if (useAttr !== null) {
					const defTarget = this.DEFretrieve(useAttr);
					if (defTarget) {
						this.getMeta(node).varNameOverride = this.stackname(defTarget);
						this.getMeta(node).isUse = true;
						this.getMeta(node).isCycle = stack.includes(this.getMeta(defTarget).stacknumber);
						const method = this.printParentChild(element, node, mapToMethod, n, oldNodeName);
						this.dealWithMethod(element, node, method);
					} else {
						console.error("USE without matching DEF:", useAttr);
					}
					stack.shift();
					continue;
				}

				if (oldNodeName === "ProtoInterface") {
					// Transparent wrapper: attach <field> declarations directly to parent ProtoDeclare
					for (const fieldChild of Array.from(node.childNodes || [])) {
						if (fieldChild.nodeType === 1 && fieldChild.nodeName === "field") {
							this.getMeta(fieldChild).stacknumber = this.preno++;
							this.emitFieldDeclaration(element, fieldChild);
							const fVar = this.getMeta(fieldChild).fieldVarName;
							const fType = getAttribute(fieldChild, "type") || "";
							for (const fc of Array.from(fieldChild.childNodes || [])) {
								if (fc.nodeType === 1) {
									this.instantiateChildElement(fieldChild, fc, mapToMethod, fieldTypes, n, stack);
									let fcVar = this.stackname(fc);
									const fcIsProtoInst = fc.nodeName === "ProtoInstance";
									if (fcIsProtoInst) {
										fcVar = this.protoInstanceRef(fc);
									}
									const fcGuard = fcIsProtoInst ? "if " + fcVar + " <> nil then " : "";
									if (fType === "SFNode") {
										if (this.getMeta(fc).isCycle) {
											this.statements.push(fVar + ".WeakLink := True;\n");
										}
										this.statements.push(fcGuard + fVar + ".Value := " + fcVar + ";\n");
									} else {
										this.statements.push(fcGuard + fVar + ".Add(" + fcVar + ");\n");
									}
								}
							}
						}
					}
					stack.shift();
					continue;
				}

				if (oldNodeName === "field") {
					this.emitFieldDeclaration(element, node);
					const fVar = this.getMeta(node).fieldVarName;
					const fType = getAttribute(node, "type") || "";
					for (const fChild of Array.from(node.childNodes || [])) {
						if (fChild.nodeType === 1) {
							this.instantiateChildElement(node, fChild, mapToMethod, fieldTypes, n, stack);
							let fChildVar = this.stackname(fChild);
							const fChildIsProtoInst = fChild.nodeName === "ProtoInstance";
							if (fChildIsProtoInst) {
								fChildVar = this.protoInstanceRef(fChild);
							}
							const fChildGuard = fChildIsProtoInst ? "if " + fChildVar + " <> nil then " : "";
							if (fType === "SFNode") {
								if (this.getMeta(fChild).isCycle) {
									this.statements.push(fVar + ".WeakLink := True;\n");
								}
								this.statements.push(fChildGuard + fVar + ".Value := " + fChildVar + ";\n");
							} else {
								this.statements.push(fChildGuard + fVar + ".Add(" + fChildVar + ");\n");
							}
						}
					}
					stack.shift();
					continue;
				}

				if (oldNodeName === "fieldValue") {
					this.emitProtoFieldValue(element, node);
					const fvName = getAttribute(node, "name");
					const protoName = getAttribute(element, "name") || getDeclaration(element);
					const fvType = protoName && fvName ? this.getInterfaceType(protoName, fvName) : null;
					let fvCleared = false;
					for (const fvChild of Array.from(node.childNodes || [])) {
						if (fvChild.nodeType === 1) {
							this.instantiateChildElement(node, fvChild, mapToMethod, fieldTypes, n, stack);
							if (fvName && fvType) {
								const instVar = this.stackname(element);
								const fieldExpr = instVar + ".Field(" + escapePascalString(fvName) + ")";
								const fvFieldCond = "(" + instVar + " <> nil) and (" + fieldExpr + " <> nil)";
								if (fvType !== "SFNode" && !fvCleared) {
									this.statements.push(
										"if " + fvFieldCond + " then (" + fieldExpr + " as TMFNode).Clear;\n"
									);
									fvCleared = true;
								}
								let fvChildVar = this.stackname(fvChild);
								const fvChildIsProtoInst = fvChild.nodeName === "ProtoInstance";
								if (fvChildIsProtoInst) {
									fvChildVar = this.protoInstanceRef(fvChild);
								}
								const fvCond = fvChildIsProtoInst
									? "(" + fvChildVar + " <> nil) and " + fvFieldCond
									: fvFieldCond;
								if (fvType === "SFNode") {
									if (this.getMeta(fvChild).isCycle) {
										this.statements.push(
											"if " + fvFieldCond + " then (" + fieldExpr + " as TSFNode).WeakLink := True;\n"
										);
									}
									this.statements.push(
										"if " + fvCond + " then (" + fieldExpr + " as TSFNode).Value := " + fvChildVar + ";\n"
									);
								} else {
									this.statements.push(
										"if " + fvCond + " then (" + fieldExpr + " as TMFNode).Add(" + fvChildVar + ");\n"
									);
								}
							}
						}
					}
					stack.shift();
					continue;
				}

				const [isNode, params] = this.getParams(element, node);
				const nodeEffName = this.effectiveNodeName(node);

				const isOmittedEmptySceneGroup =
					oldNodeName === "Scene" &&
					this.layeringInfo &&
					node === this.layeringInfo.sceneEl &&
					!this.layeringInfo.sceneNeedsWrapperGroup;

				if (
					oldNodeName !== "meta" &&
					oldNodeName !== "component" &&
					oldNodeName !== "unit" &&
					oldNodeName !== "head" &&
					oldNodeName !== "ProtoBody" &&
					nodeEffName !== "X3DROUTE" &&
					!isOmittedEmptySceneGroup
				) {
					const pascalType = this.castleType(node, isNode);
					const childVar = this.stackname(node);
					this.code.push(childVar + ": " + pascalType + ";");
					if (oldNodeName === "ProtoInstance" || oldNodeName === "ProtoDeclare" || this.getMeta(node).linkedExtern) {
						this.statements.push(childVar + " := " + params + "\n");
					} else {
						const createType = oldNodeName === "GeoViewpoint" ? "TSafeGeoViewpointNode" : pascalType;
						this.statements.push(childVar + " := " + createType + params + "\n");
					}
					if (oldNodeName === "Scene" && this.layeringInfo && node === this.layeringInfo.sceneEl) {
						this.layeringInfo.sceneGroupVar = childVar;
					}
				}

				this.subSerializeToString(
					node,
					mapToMethod,
					fieldTypes,
					n + 1,
					stack,
					elVar
				);
				if (nodeEffName === "LayerSet") {
					this.flushDeferredLayerAttachments();
				}
				if (!isOmittedEmptySceneGroup) {
					const method = this.printParentChild(element, node, mapToMethod, n, oldNodeName);
					this.dealWithMethod(element, node, method);
				}
				stack.shift();
			} else if (node.nodeType === 8) {
				const comment = node.nodeValue || "";
				if (!comment.includes("}")) {
					this.statements.push("{ " + comment + " }\n");
				} else if (!comment.includes("*)")) {
					this.statements.push("(* " + comment + " *)\n");
				} else {
					this.statements.push("// " + comment.replace(/[\r\n]+/g, " ") + "\n");
				}
			} else if (
				node.nodeType === 4 ||
				(node.nodeType === 3 &&
					elName === "Script" &&
					/^\s*(ecmascript|javascript|vrmlscript):/i.test(node.nodeValue || ""))
			) {
				// Defer CDATA / inline script text until all <field> children of this <Script> have been processed
				deferredCdata.push(node.nodeValue || "");
			}
		}

		if (deferredCdata.length === 0 && elName === "Script") {
			const scriptUrl = getAttribute(element, "url");
			if (scriptUrl && /(?:ecmascript|javascript|vrmlscript):/i.test(scriptUrl)) {
				let raw = scriptUrl
					.replace(/&quot;/g, '"')
					.replace(/&apos;/g, "'")
					.replace(/&amp;/g, '&')
					.replace(/&lt;/g, '<')
					.replace(/&gt;/g, '>');
				const trimmedRaw = raw.trim();
				const firstQ = trimmedRaw[0];
				if (firstQ === '"' || firstQ === "'") {
					let extracted = "";
					let k = 1;
					let closed = false;
					while (k < trimmedRaw.length) {
						const ch = trimmedRaw[k];
						if (ch === "\\" && k + 1 < trimmedRaw.length) {
							extracted += trimmedRaw[k + 1] === firstQ ? firstQ : ch + trimmedRaw[k + 1];
							k += 2;
							continue;
						}
						if (ch === firstQ) {
							closed = true;
							break;
						}
						extracted += ch;
						k++;
					}
					if (closed && /^(?:ecmascript|javascript|vrmlscript):/i.test(extracted.trimStart())) {
						deferredCdata.push(extracted);
					} else {
						deferredCdata.push(raw);
					}
				} else {
					deferredCdata.push(raw);
				}
			}
		}

		for (const rawCdata of deferredCdata) {
			if (
				this.enableCompiledECMAScript &&
				elName === "Script" &&
				/^\s*(ecmascript|javascript|vrmlscript):/i.test(rawCdata)
			) {
				const scriptFields = [];
				for (const ch of Array.from(element.childNodes || [])) {
					if (ch.nodeType === 1 && ch.nodeName === "field") {
						scriptFields.push({
							name: getAttribute(ch, "name"),
							type: getAttribute(ch, "type") || "SFFloat",
							accessType: getAttribute(ch, "accessType") || "inputOutput",
							varName: this.getMeta(ch).fieldVarName || null
						});
					}
				}
				const converted = convertECMAScriptToPascal(rawCdata, {
					scriptName: elVar,
					scriptDef: getAttribute(element, "DEF"),
					fields: scriptFields,
					fieldTypes,
					protoFieldTypes: this.allProtoFieldTypes || {}
				});
				const listVar = "Compiled" + elVar + "List";
				this.code.push(listVar + ": array of " + converted.className + ";");
				this.compiledScripts.push({
					listVar,
					scriptName: converted.scriptName,
					hasInitialize: converted.hasInitialize,
					handlerFnNames: converted.handlerFnNames,
					className: converted.className,
					classInterface: converted.classInterface,
					classImplementation: converted.classImplementation,
					usesAudio: converted.usesAudio,
					usesSpeech: converted.usesSpeech,
					usesTimers: converted.usesTimers,
					usesDom: converted.usesDom,
					usesX3DLoad: converted.usesX3DLoad,
					usesFileDialogs: converted.usesFileDialogs,
					usesInputEvents: converted.usesInputEvents,
					hasOnKey: converted.hasOnKey
				});
				const compiledLit = toPascalStringLiteral(converted.compiledUrl);
				if (getAttribute(element, "url") !== null) {
					this.statements.push(elVar + ".FdUrl.Items.Clear;\n");
					this.statements.push(elVar + ".FdUrl.Items.Add(" + compiledLit + ");\n");
				} else {
					this.statements.push(elVar + ".SetUrl([" + compiledLit + "]);\n");
				}
			} else {
				const cdataLit = toPascalStringLiteral(rawCdata);
				if (elName === "ShaderPart" || elName === "EffectPart") {
					this.statements.push(elVar + ".Contents := " + cdataLit + ";\n");
				} else if (getAttribute(element, "url") !== null) {
					this.statements.push(elVar + ".FdUrl.Items.Add(" + cdataLit + ");\n");
				} else {
					this.statements.push(elVar + ".SetUrl([" + cdataLit + "]);\n");
				}
			}
		}
		if (elName === "X3DExternalPrototype") {
			this.usesExternalPrototypes = true;
			this.statements.push(
				"if " + this.rootVarName + ".BaseUrl <> '' then " +
				elVar + ".BaseUrl := " + this.rootVarName + ".BaseUrl " +
				"else " + elVar + ".BaseUrl := 'castle-data:/';\n"
			);
			this.statements.push(
				"try\n" +
				"  " + elVar + ".LoadReferenced(" + this.rootVarName + ".ForceVersion);\n" +
				"except\n" +
				"  on E: Exception do\n" +
				"    WriteLnWarning('EXTERNPROTO', E.Message);\n" +
				"end;\n"
			);
		}

		if (elName === "LineSet" || elName === "IndexedLineSet") {
			let gp = element.parentNode;
			while (gp && gp.nodeName === "Shape") {
				gp = gp.parentNode;
			}
			if (gp && this.nodeMeta.has(gp)) {
				const gpVar = this.stackname(gp);
				this.usesLinePickGeometry = true;
				this.statements.push("AddLinePickGeometry(" + gpVar + ", " + elVar + ");\n");
			}
		}
	},

	emitImport: function (element, parentElement) {
		const inlineDEF = getAttribute(element, "inlineDEF") || "";
		const importedDEF = getAttribute(element, "importedDEF") || "";
		const asAttr = getAttribute(element, "AS");
		const impVar = "Import" + this.getMeta(element).stacknumber;

		this.code.push(impVar + ": TX3DImport;");
		this.statements.push(impVar + " := TX3DImport.Create;\n");
		this.statements.push(impVar + ".InlineNodeName := " + escapePascalString(inlineDEF) + ";\n");
		this.statements.push(impVar + ".ImportedNodeName := " + escapePascalString(importedDEF) + ";\n");
		if (asAttr !== null && asAttr !== "") {
			this.statements.push(impVar + ".ImportedNodeAlias := " + escapePascalString(asAttr) + ";\n");
		}
		const targetVar =
			parentElement && parentElement.nodeName === "Scene"
				? this.rootVarName
				: this.stackname(parentElement);
		this.statements.push(targetVar + ".AddImport(" + impVar + ");\n");
	},

	emitExport: function (element) {
		const localDEF = getAttribute(element, "localDEF") || "";
		const asAttr = getAttribute(element, "AS");
		const localTarget = this.DEFretrieve(localDEF);
		const nodeExpr = localTarget
			? this.stackname(localTarget)
			: this.rootVarName + ".FindNode(" + escapePascalString(localDEF) + ")";

		if (asAttr !== null && asAttr !== "") {
			this.statements.push(
				this.rootVarName + ".ExportNode(" + nodeExpr + ", " + escapePascalString(asAttr) + ");\n"
			);
		} else {
			this.statements.push(
				this.rootVarName + ".ExportNode(" + nodeExpr + ");\n"
			);
		}
	},

	emitRoute: function (element, parentName) {
		const FromNode = getAttribute(element, "fromNode") || "";
		const rawFromField = getAttribute(element, "fromField") || "";
		const ToNode = getAttribute(element, "toNode") || "";
		const rawToField = getAttribute(element, "toField") || "";

		let FromField = rawFromField;
		let ToField = rawToField;

		const fromTarget = this.DEFretrieve(FromNode);
		const toTarget = this.DEFretrieve(ToNode);
		const FromDEF = fromTarget ? this.stackname(fromTarget) : this.DEFvars[FromNode];
		const ToDEF = toTarget ? this.stackname(toTarget) : this.DEFvars[ToNode];

		if (!FromDEF || !ToDEF) {
			const missing = [!FromDEF ? FromNode : null, !ToDEF ? ToNode : null]
				.filter(Boolean)
				.join(", ");
			this.statements.push(
				"{ Skipped ROUTE " +
					FromNode +
					"." +
					rawFromField +
					" TO " +
					ToNode +
					"." +
					rawToField +
					" (missing DEF: " +
					missing +
					") }\n"
			);
			return;
		}

		const routeParentVar =
			element.parentNode && this.effectiveNodeName(element.parentNode) === "ProtoBody"
				? this.stackname(element.parentNode.parentNode) + ".Node"
				: parentName;

		const isCustomFieldOwner = (target) =>
			target &&
			(target.nodeName === "Script" ||
				target.nodeName === "ComposedShader" ||
				target.nodeName === "Effect" ||
				target.nodeName === "PackagedShader" ||
				target.nodeName === "ShaderProgram");

		const resolveCustomFieldExpr = (target, rawField, isSource) => {
			if (!target) return null;
			let fieldKey = rawField;
			const findField = (key) =>
				Array.from(target.childNodes || []).find(
					(c) => c.nodeType === 1 && c.nodeName === "field" && getAttribute(c, "name") === key
				) || null;
			let fNode = findField(fieldKey);
			if (!fNode && isSource && fieldKey.endsWith("_changed")) {
				fieldKey = fieldKey.slice(0, -"_changed".length);
				fNode = findField(fieldKey);
			} else if (!fNode && !isSource && fieldKey.startsWith("set_")) {
				fieldKey = fieldKey.slice("set_".length);
				fNode = findField(fieldKey);
			}
			if (!fNode || !this.nodeMeta.has(fNode)) {
				return null;
			}
			const varName = this.getMeta(fNode).fieldVarName || this.stackname(fNode);
			const accessType = getAttribute(fNode, "accessType") || "inputOutput";
			if (accessType === "inputOnly" || accessType === "outputOnly") {
				return varName;
			}
			return varName + (isSource ? ".EventOut" : ".EventIn");
		};

		let fromExpr = null;
		if (fromTarget && fromTarget.nodeName === "ProtoInstance") {
			fromExpr = FromDEF + ".FieldOrEvent(" + escapePascalString(rawFromField) + ")";
		} else if (isCustomFieldOwner(fromTarget)) {
			fromExpr = resolveCustomFieldExpr(fromTarget, rawFromField, true);
		}
		if (!fromExpr) {
			const eventOutFields = new Set([
				"isOver", "finalText", "addedEntities", "removedEntities",
				"fraction", "enteredText",
				"isLoaded", "isActive",
				"visibilitySwitchSelection", "inputNegate", "inputFalse",
				"inputTrue", "values", "choice",
				"enterTime", "exitTime", "cycleTime", "triggerTime", "touchTime"
			]);
			if (FromField.endsWith("_changed")) {
				// "x_changed" is either a real event (PlaneSensor.EventTranslation_changed, interpolators, ...)
				// or the implicit output of an exposed field (Transform translation_changed -> FdTranslation.EventOut).
				// CGE's AnyEvent resolves both, so no per-node table is needed.
				fromExpr = FromDEF + ".AnyEvent(" + escapePascalString(FromField) + ", False)";
			} else if (eventOutFields.has(FromField)) {
				fromExpr = FromDEF + ".Event" + upperCaseFirst(FromField);
			} else if (FromField.startsWith("Fd") || FromField.startsWith("Event")) {
				fromExpr = FromDEF + "." + FromField;
			} else {
				fromExpr = FromDEF + ".Fd" + upperCaseFirst(FromField) + ".EventOut";
			}
		}

		let toExpr = null;
		if (toTarget && toTarget.nodeName === "ProtoInstance") {
			toExpr = ToDEF + ".FieldOrEvent(" + escapePascalString(rawToField) + ")";
		} else if (isCustomFieldOwner(toTarget)) {
			toExpr = resolveCustomFieldExpr(toTarget, rawToField, false);
		}
		if (!toExpr) {
			const inputOnlyEvents = new Set([
				"set_fraction", "set_bind", "set_boolean",
				"set_coordIndex", "set_colorIndex",
				"set_normalIndex", "set_texCoordIndex", "next", "previous",
				"addChildren", "removeChildren"
			]);
			const isExtrusionInputOnly =
				toTarget &&
				toTarget.nodeName === "Extrusion" &&
				["set_crossSection", "set_spine", "set_orientation", "set_scale"].includes(ToField);

			if (isExtrusionInputOnly && ToField === "set_spine") {
				this.usesExtrusionSpineRoute = true;
			} else if (toTarget && toTarget.nodeName === "Extrusion" && ToField === "spine") {
				this.usesExtrusionSpineRoute = true;
			}

			if (inputOnlyEvents.has(ToField) || isExtrusionInputOnly) {
				toExpr = ToDEF + ".Event" + upperCaseFirst(ToField);
			} else if (ToField.startsWith("set_")) {
				// "set_x" can be a standalone inputOnly event (e.g. GeoViewpoint.set_position,
				// where FdPosition is initializeOnly so FdPosition.EventIn is nil) or the
				// implicit EventIn of an exposed field. AnyEvent resolves both without returning
				// a nil EventIn from a non-exposed field.
				toExpr = ToDEF + ".AnyEvent(" + escapePascalString(ToField) + ", False)";
			} else if (ToField.startsWith("Set")) {
				toExpr = ToDEF + ".Event" + ToField;
			} else if (ToField.startsWith("Fd") || ToField.startsWith("Event")) {
				toExpr = ToDEF + "." + ToField;
			} else if (ToField === "commencePose" || ToField === "resetAllJoints") {
				console.log("ToField HAnimPose", ToDEF, ToField);
				// TODO, thing using one of the abouve .Event thints, or make a generic inputOutput (???) event.  But not .EventIn
				toExpr = ToDEF + ".Event" + upperCaseFirst(ToField);
			} else {
				toExpr = ToDEF + ".Fd" + upperCaseFirst(ToField) + ".EventIn";
			}
		}

		const isProtoBodyRoute = Boolean(
			element.parentNode && this.effectiveNodeName(element.parentNode) === "ProtoBody"
		);
		const routeKey = (isProtoBodyRoute ? routeParentVar + "::" : "") + fromExpr + "->" + toExpr;
		if (this.emittedRoutes.has(routeKey)) {
			this.statements.push(
				"{ Skipped duplicate ROUTE " + FromNode + "." + rawFromField + " TO " + ToNode + "." + rawToField + " }\n"
			);
			return;
		}
		this.emittedRoutes.add(routeKey);

		const routeChecks = [];
		if (fromTarget && fromTarget.nodeName === "ProtoInstance") {
			routeChecks.push(FromDEF + " <> nil");
		}
		if (toTarget && toTarget.nodeName === "ProtoInstance") {
			routeChecks.push(ToDEF + " <> nil");
		}
		const routeGuard =
			routeChecks.length === 1
				? "if " + routeChecks[0] + " then "
				: routeChecks.length > 1
					? "if (" + routeChecks.join(") and (") + ") then "
					: "";
		this.usesSafeAddRoute = true;
		this.statements.push("{ ROUTE " + FromNode + "." + rawFromField + " TO " + ToNode + "." + rawToField + " }\n");
		this.statements.push(routeGuard + "SafeAddRoute(" + routeParentVar + ", " + fromExpr + ", " + toExpr + ");\n");
	},

	dealWithMethod: function (element, node, method) {
		const elName = this.effectiveNodeName(element);
		const nodeName = node.nodeName;
		if (
			nodeName === "meta" ||
			nodeName === "component" ||
			nodeName === "unit" ||
			nodeName === "head" ||
			this.effectiveNodeName(node) === "X3DROUTE"
		) {
			return;
		}

		if (elName === "CastleScene") {
			method = ".AddRootNode";
		}
		if (method === ".AddGroup") {
			method = ".AddChildren";
		}

		const elVar = this.stackname(element);
		let nodeVar = this.stackname(node);
		const isProtoInst = nodeName === "ProtoInstance";
		if (isProtoInst) {
			nodeVar = this.protoInstanceRef(node);
		}
		const nilGuard = isProtoInst ? "if " + nodeVar + " <> nil then " : "";
		const isCycle = Boolean(this.getMeta(node).isCycle);

		if (this.layeringInfo) {
			if (this.layeringInfo.hoistedTargets.has(node)) {
				const targetLayerEl = this.layeringInfo.hoistedTargets.get(node);
				this.deferredLayerAttachments.push({
					targetEl: targetLayerEl,
					nodeVar,
					guardNil: isProtoInst,
					comment: null
				});
				return;
			}
			if (this.layeringInfo.crossLayerScripts.has(node) && this.layeringInfo.sceneGroupVar) {
				this.statements.push(
					"{ Moved cross-layer Script to Layer 0 so each Layer retains ownership of its Node.Scene }\n"
				);
				this.statements.push(nilGuard + this.layeringInfo.sceneGroupVar + ".FdChildren.Add(" + nodeVar + ");\n");
				return;
			}
		}

		if (nodeName === "ProtoDeclare" || nodeName === "ExternProtoDeclare") {
			this.statements.push(this.rootVarName + ".AddPrototype(" + nodeVar + ");\n");
		} else if (nodeName === "LayerSet") {
			// CGE requires TLayerSetNode to be a direct child of TX3DRootNode (X3D0), not wrapped in <Scene>'s Group.
			this.statements.push(this.rootVarName + ".FdChildren.Add(" + nodeVar + ");\n");
		} else if (nodeName === "ProtoBody") {
			// ProtoBody is a structural wrapper for ProtoDeclare.Node
		} else if (elName === "ProtoBody") {
			const protoVar = this.stackname(element.parentNode);
			this.statements.push(nilGuard + protoVar + ".Node.FdChildren.Add(" + nodeVar + ");\n");
		} else if (method.startsWith(".Fd.AddCustomField") || method === ".Fd.Add") {
			this.statements.push(nilGuard + elVar + method.slice(3) + "(" + nodeVar + ");\n");
		} else if (method === ".Fd.Value") {
			if (isCycle) {
				this.statements.push(elVar + ".WeakLink := True;\n");
			}
			this.statements.push(nilGuard + elVar + method.slice(3) + " := " + nodeVar + ";\n");
		} else if (method.startsWith(".Fd") && method.endsWith(".Value")) {
			if (isCycle) {
				this.statements.push(elVar + method.slice(0, -".Value".length) + ".WeakLink := True;\n");
			}
			this.statements.push(nilGuard + elVar + method + " := " + nodeVar + ";\n");
		} else if (method.startsWith(".Fd")) {
			this.statements.push(nilGuard + elVar + method + "(" + nodeVar + ");\n");
		} else if (method === ".InterfaceDeclarations.Add") {
			this.statements.push(elVar + method + "(" + nodeVar + ");\n");
		} else if (method.endsWith(".Add") || method.startsWith(".Add")) {
			this.statements.push(nilGuard + elVar + method + "([" + nodeVar + "]);\n");
		} else if (method === ".SetSkinCoord") {
			this.statements.push(nilGuard + elVar + method + "(" + nodeVar + ");\n");
		} else if (method.startsWith(".Set")) {
			if (isProtoInst) {
				if (isCycle) {
					this.statements.push(elVar + ".Fd" + method.slice(4) + ".WeakLink := True;\n");
				}
				this.statements.push(nilGuard + elVar + ".Fd" + method.slice(4) + ".Value := " + nodeVar + ";\n");
			} else {
				this.statements.push(elVar + "." + method.slice(4) + " := " + nodeVar + ";\n");
			}
		} else {
			if (isProtoInst) {
				if (isCycle) {
					this.statements.push(elVar + ".Fd" + method.slice(1) + ".WeakLink := True;\n");
				}
				this.statements.push(nilGuard + elVar + ".Fd" + method.slice(1) + ".Value := " + nodeVar + ";\n");
			} else {
				this.statements.push(elVar + method + " := " + nodeVar + ";\n");
			}
		}
	}
};
