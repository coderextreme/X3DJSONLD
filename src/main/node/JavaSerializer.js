"use strict";

export default function JavaSerializer () {
	this.DOUBLE_SUFFIX = 'd';
	this.FLOAT_SUFFIX = 'f';
}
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



JavaSerializer.prototype = {
	serializeToString : function(json, element, clazz, mapToMethod, fieldTypes) {
		var str = "";
		var pc = clazz.replace(/-|\.| /g, "$");
		var c = pc.lastIndexOf("/");
		if (pc.lastIndexOf("\\") > c) {
			c = pc.lastIndexOf("\\");
		}
		var clz = pc.substr(c+1);
		clz = clz.replace(/^([0-9].*|default$)/, "_$1")
		var pkg = pc.substr(0, c).replace(/[\/\\]/g, ".").trim();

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
		str += "public class "+clz+" implements X3DRoots {\n";
		str += "  public static void main(String[] args) {\n";
		str += "    ConfigurationProperties.setXsltEngine(ConfigurationProperties.XSLT_ENGINE_NATIVE_JAVA);\n";
		str += "    ConfigurationProperties.setDeleteIntermediateFiles(true);\n";
		str += "    ConfigurationProperties.setStripTrailingZeroes(true);\n";
		str += "    ConfigurationProperties.setStripDefaultAttributes(true);\n";
		str += "    "+element.nodeName+" model = new "+clz+"().getRootNodeList().get(0); // only get one root node\n";
		str += "    System.out.print(model.validationReport().trim());\n";
		str += "    model.toFileX3D(\""+clazz+".new.java.x3d\");\n";
		// str += "    model.toFileClassicVRML(\""+clazz+".new.java.x3dv\");\n";
		str += "    model.toFileJSON(\""+clazz+".new.java.json\");\n";
		str += "    }\n";
		str += "    public List<X3D> getRootNodeList() {\n";
		str += "    	List<X3D> list = new ArrayList<X3D>(1);\n";
		str += "    	list.add(initialize());\n";
		str += "    	return list;\n";
		str += "    }\n";
		// we figure out body first and print it out later
		str += "    public "+element.nodeName+" initialize() {\n";
		str += "      "+element.nodeName+" "+element.nodeName+0+" =  new "+element.nodeName+"()";
		str += this.subSerializeToString(element, mapToMethod, fieldTypes, 3, []);
		str += "      ;\n";
		str += "    return "+element.nodeName+0+";\n";
		str += "    }\n";
		str += "}\n";
		return str;
	},

	printSubArray : function (attrType, type, values, j, lead, trail) {
		if (type === "int") {
			for (var v in values) {
				if (values[v] > 4200000000) {
					values[v] = "0x"+parseInt(values[v]).toString(16).toUpperCase();
				}
			}
		}
		return "new "+type+"[] {"+lead+values.join(j)+trail+"}";
	},
	/*
	printSubArray : function (attrType, type, values, co, j, lead, trail) {
		if (attrType.startsWith("MF")) {
			var chunkRefs = [];
			for (var i = 0; i < values.length; i += 840) {
				var max = values.length;
				if (i + 840 < max) {
					max = i + 840;
				}
				var curId = this.codeno++;
				var chunkClassName = attrType + curId;
				var chunkCode = "private class " + chunkClassName + " {\n";
				chunkCode +=  "  private org.web3d.x3d.jsail.fields." + attrType + " getArray() {\n";
				chunkCode += "    return new org.web3d.x3d.jsail.fields." + attrType + "(new " + type + "[] {" + lead + values.slice(i, max).join(j) + trail + "});\n";
				chunkCode += "  }\n";
				chunkCode += "}\n";
				this.code.push(chunkCode);
				chunkRefs.push("new " + chunkClassName + "().getArray()");
			}
			var maxChunks = (this.options && this.options.maxArrayChunksPerMethod) || 50;
			if (chunkRefs.length <= maxChunks || !this.options || !this.options.breakUpMethods) {
				var str = "";
				for (var k = 0; k < chunkRefs.length; k++) {
					if (k === 0) {
						str += chunkRefs[k];
					} else {
						str += ".append("+chunkRefs[k]+")";
					}
				}
				return str;
			} else {
				// Group large arrays into intermediate combiner classes so no single method exceeds limits
				var groupRefs = [];
				for (var g = 0; g < chunkRefs.length; g += maxChunks) {
					var gEnd = Math.min(g + maxChunks, chunkRefs.length);
					var groupId = this.codeno++;
					var groupName = attrType + "Group" + groupId;
					var groupCode = "private class " + groupName + " {\n";
					groupCode += "  private org.web3d.x3d.jsail.fields." + attrType + " getArray() {\n";
					groupCode += "    return " + chunkRefs[g];
					for (var k = g + 1; k < gEnd; k++) {
						groupCode += "\n      .append(" + chunkRefs[k] + ")";
					}
					groupCode += ";\n";
					groupCode += "  }\n";
					groupCode += "}\n";
					this.code.push(groupCode);
					groupRefs.push("new " + groupName + "().getArray()");
				}
				var str = "";
				for (var k = 0; k < groupRefs.length; k++) {
					if (k === 0) {
						str += groupRefs[k];
					} else {
						str += ".append("+groupRefs[k]+")";
					}
				}
				return str;
			}
		} else {
			if (type === "int") {
				for (var v in values) {
					if (values[v] > 4200000000) {
						values[v] = "0x"+parseInt(values[v]).toString(16).toUpperCase();
					}
				}
			}
			return "new "+type+"[] {"+lead+values.join(j)+trail+"}";
		}
	},
	*/

	printParentChild : function (element, node, cn, mapToMethod, n) {
		var prepre = "\n"+("  ".repeat(n))+".";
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
								method = "add"+attrs[a].nodeValue.charAt(0).toUpperCase() + attrs[a].nodeValue.slice(1);
							} else if (method === "addValue") {
							} else {
								method = "set"+attrs[a].nodeValue.charAt(0).toUpperCase() + attrs[a].nodeValue.slice(1);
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
		if (addpre+method === "setPoses") {
			method = "Child";
			addpre = "add";
		}
		if (addpre+method === "setJoints") {
			method = "Joints";
			addpre = "add";
		}
		if (addpre+method === "setSkeleton") {
			method = "Skeleton";
			addpre = "add";
		}
		if (addpre+method === "setSkin") {
			method = "Skin";
			addpre = "add";
		}
		if (addpre+method === "setValue") {                                                                                                      
			method = "Value";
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
		if (element.nodeName === 'Shape' && addpre+method === "addMetadata") {
			method = "Metadata";
			addpre = "set";
		}
		if (node.nodeName.startsWith("Metadata") && !element.nodeName.startsWith("Metadata") && addpre+method === "addChild") {
			method = "Metadata";
			addpre = "add";
		}
		if (node.nodeName === 'LayerSet' && addpre+method === "addChild") {
			method = "LayerSet";
			addpre = "add";
		}
		if (method === "setShaders") {
			method = "addShaders";
			addpre = "";
		}
		if (element.nodeName === "field" && addpre+method === "addJoints") {
			method = "Child";
			addpre = "add";
		}
		return prepre+addpre+method;
	},
	subSerializeToString : function(element, mapToMethod, fieldTypes, n) {
		var str = "";
		var fieldAttrType = "";
		var attrType = "";
		for (var a in element.attributes) {
			var attrs = element.attributes;
			try {
				parseInt(a);
				if (attrs.hasOwnProperty(a) && attrs[a].nodeType === 2) {
					var attr = attrs[a].nodeName;
					if (attr === "type") {
						fieldAttrType = attrs[a].nodeValue;
						var method = attr;
						if (element.nodeName === 'NavigationInfo' ) {
							strval = this.printSubArray(attrType, "java.lang.String",
								attrs[a].nodeValue.substr(1, attrs[a].nodeValue.length-2).split(/"[ ,]+"/).
								map(function(x) {
									var y = x.
										replace(/(\\+)([^&\\"])/g, '$1$1$2').
									       replace(/\\\\"/g, '\\\"').
									       replace(/(\\)+([&"])/g, '\\\\\\\$2').
									       replace(/""/g, '\\"\\"').
									       replace(/&quot;&quot;/g, '\\"\\"').
									       replace(/&/g, "&amp;").
									       replace(/\\n/g, '\\n');
									if (y !== x) {
										// console.error("Python Replacing "+x+" with "+y);
									}
									return y;
								}), '","', '"', '"');
						} else if (attrs[a].nodeValue !== "VERTEX" && attrs[a].nodeValue !== "FRAGMENT") {
							if (attrs[a].nodeValue === "ALLPASS") {
								strval = "BiquadFilter.TYPE_"+attrs[a].nodeValue.toUpperCase();
							} else {
								strval = "field.TYPE_"+attrs[a].nodeValue.toUpperCase();
							}
						} else {
							strval = '"'+attrs[a].nodeValue.
								replace(/\\n/g, '\\\\n').
								replace(/\\?"/g, "\\\"")
								+'"';
						}
						method = "set"+method.charAt(0).toUpperCase() + method.slice(1);
						str += '.'+method+"("+strval+")";
					}
				}
			} catch (e) {
				console.error(e);
			}
			attrType = "";
		}
		attrType = "";
		for (var a in element.attributes) {
			var attrs = element.attributes;
			try {
				parseInt(a);
				if (attrs.hasOwnProperty(a) && attrs[a].nodeType === 2) {
					var attr = attrs[a].nodeName;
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

					} else
					*/
					if (attr === "xmlns:xsd" || attr === "xsi:noNamespaceSchemaLocation" || attr === "xsd:noNamespaceSchemaLocation" || attr === 'containerField' || attr === 'type') {
						continue;
					}
					var method = attr;
					// look at object model
					var attrType = "SFString";
					if (typeof fieldTypes[element.nodeName] !== 'undefined') {
						attrType = fieldTypes[element.nodeName][attr];
					}
					// str += "attrType "+attrType+" FAT "+fieldAttrType+" "+attrs[a].nodeValue+"\n";
					// but if it's NULL, look at the field type
					if (attrs[a].nodeValue === 'NULL' &&
					   (fieldAttrType === "SFNode"  ||
					    fieldAttrType === "MFNode")) {
						method = "clearChildren";
					} else {
						method = "set"+method.charAt(0).toUpperCase() + method.slice(1);
					}
					var strval;
					if (attrs[a].nodeValue === 'NULL') {
						strval = "";
					} else if (attrType === "SFString") {
						if (attr === "accessType") {
							strval = "field.ACCESSTYPE_"+attrs[a].nodeValue.toUpperCase();
						} else {
							strval = '"'+attrs[a].nodeValue.
								replace(/(\\+)([^&\\"]|$)/g, '$1$1$2').
								/*
								replace(/\\/g, '\\\\').
								*/
								replace(/\n/g, '\\n').
								replace(/\\?"/g, "\\\"")
								+'"';
						}
					} else if (attrType === "SFInt32") {
						strval = attrs[a].nodeValue;
					} else if (attrType === "SFFloat") {
						strval = attrs[a].nodeValue+this.FLOAT_SUFFIX;
					} else if (attrType === "SFDouble") {
						strval = attrs[a].nodeValue+this.DOUBLE_SUFFIX;
					} else if (attrType === "SFBool") {
						strval = attrs[a].nodeValue;
					} else if (attrType === "SFTime") {
						strval = attrs[a].nodeValue+this.DOUBLE_SUFFIX;
					} else if (attrType === "MFTime") {
						strval = this.printSubArray(attrType, "double", attrs[a].nodeValue.split(/[ ,]+/), this.DOUBLE_SUFFIX+',', '', this.DOUBLE_SUFFIX);
					} else if (attrType === "MFString") {
						strval = this.printSubArray(attrType, "java.lang.String",
							attrs[a].nodeValue.substr(1, attrs[a].nodeValue.length-2).split(/"[ ,]+"/).
							map(function(x) {
								var y = x.
								       replace(/(\\+)([^&\\"]|$)/g, '$1$1$2').
								       replace(/\\\\"/g, '\\\"').
								       replace(/""/g, '\\"\\"').
								       replace(/&quot;&quot;/g, '\\"\\"').
								       // replace(/&/g, "&amp;").
								       replace(/\\n/g, '\\n');
								if (y !== x) {
									// console.error("Java Replacing "+x+" with "+y);
								}
								return y;
							}), '","', '"', '"');
					} else if (
						attrType === "MFInt32"||
						attrType === "MFImage"||
						attrType === "SFImage") {
						strval = this.printSubArray(attrType, "int", attrs[a].nodeValue.split(/[ ,]+/), ',', '', '');
					} else if (
						attrType === "SFColor"||
						attrType === "MFColor"||
						attrType === "SFColorRGBA"||
						attrType === "MFColorRGBA"||
						attrType === "SFVec2f"||
						attrType === "SFVec3f"||
						attrType === "SFVec4f"||
						attrType === "MFVec2f"||
						attrType === "MFVec3f"||
						attrType === "MFVec4f"||
						attrType === "SFMatrix3f"||
						attrType === "SFMatrix4f"||
						attrType === "MFMatrix3f"||
						attrType === "MFMatrix4f"||
						attrType === "SFRotation"||
						attrType === "MFRotation"||
						attrType === "MFFloat") {
						strval = this.printSubArray(attrType, "float", attrs[a].nodeValue.split(/[ ,]+/), this.FLOAT_SUFFIX+',', '', this.FLOAT_SUFFIX);
					} else if (
						attrType === "SFVec2d"||
						attrType === "SFVec3d"||
						attrType === "SFVec4d"||
						attrType === "MFVec2d"||
						attrType === "MFVec3d"||
						attrType === "MFVec4d"||
						attrType === "SFMatrix3d"||
						attrType === "SFMatrix4d"||
						attrType === "MFMatrix3d"||
						attrType === "MFMatrix4d"||
						attrType === "MFDouble") {
						strval = this.printSubArray(attrType, "double", attrs[a].nodeValue.split(/[ ,]+/), this.DOUBLE_SUFFIX+',', '', this.DOUBLE_SUFFIX);
					} else if (attrType === "MFBool") {
						strval = this.printSubArray(attrType, "boolean", attrs[a].nodeValue.split(/[ ,]+/), ',', '', '');
					} else {
						// strval = attrs[a].nodeValue;
						// not found in field types
						// Fixes for X3DOM
						if (attr === "id") {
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
						}
						strval = '"'+attrs[a].nodeValue.replace(/\n/g, '\\\\n').replace(/\\?"/g, "\\\"")+'"';
					}
					if (attr === "class") {
						method = "setCssClass";
					}
					if (attr === "id") {
						method = "setHtmlId";
					}
					if (attr === "style" && element.nodeName != "FontStyle" ) {
						method = "setCssStyle";
					}
					
					str += '.'+method+"("+strval+")";
					/*
					if (attr === 'containerFieldOverride' && (attrs[a].nodeValue === "joints" || attrs[a].nodeValue === "segments" || attrs[a].nodeValue === "viewpoints" || attrs[a].nodeValue === "skinCoord" || attrs[a].nodeValue === "skin" || attrs[a].nodeValue === "sites")) {
						// str += ")"; // for cast
					}
					*/
				}
			} catch (e) {
				console.error(e);
			}
			attrType = "";
		}
		for (var cn in element.childNodes) {
			var node = element.childNodes[cn];
			if (element.childNodes.hasOwnProperty(cn) && node.nodeType === 1) {
				var ch = this.printParentChild(element, node, cn, mapToMethod, n);
				ch += "(";
				if (element.nodeName === "Appearance" && node.NodeName === "ComposedShader") {
					ch += "new X3DNode [] {";
				}

				var DEFpar = "";
				if ((node.nodeName.startsWith("HAnim") &&
					getAttribute(node, "DEF") != null)
					|| node.nodeName === "ProtoDeclare") {
					DEFpar = '"'+getAttribute(node, "DEF")+'"';
				}
				let construct = "new "+node.nodeName+"("+DEFpar+")";
				construct += this.subSerializeToString(node, mapToMethod, fieldTypes, n+1);
				ch += construct;
				if (element.nodeName === "Appearance" && node.NodeName === "ComposedShader") {
					ch += "}";
				}
				ch += ")";
				// ch is attached to body
				str += ch;
			} else if (element.childNodes.hasOwnProperty(cn) && node.nodeType === 8) {
				var y = node.nodeValue.
					replace(/\\/g, '\\\\').
					replace(/"/g, '\\"');
				if (typeof USE !== 'undefined') {
					str += ")";
				}
				str += "\n"+("  ".repeat(n))+'.addComments(new CommentsBlock("'+y.split("\n").join('\\n\"+\n\"')+'"))';
				if (y !== node.nodeValue) {
					// console.error("Java Comment Replacing "+node.nodeValue+" with "+y);
				}
			} else if (element.childNodes.hasOwnProperty(cn) && node.nodeType === 4) {
				str += "\n"+("  ".repeat(n))+'.setSourceCode("""\n'+node.nodeValue.split("[\r\n]?[\r\n]").map(function(x) {
					return x.
						replace(/\\/g, '\\\\').
						replace(/"/g, '&quot;');
					}).join('\\n\"+\n\"')+'""")';
			}
		}
		return str;
	}
};
