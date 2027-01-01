"use strict";

const DOUBLE_SUFFIX = '';
const FLOAT_SUFFIX = '';

if (typeof window === 'undefined') {
  var fs = await import('fs');
}

export default function ClojureSerializer () {
this.code = [];
this.codeno = 0;
this.preno = 0;
}


ClojureSerializer.prototype = {
	loadTextArea : function(text, stack, json, element, clazz, mapToMethod, fieldTypes) {
		var str = "";
		this.code = [];
		this.codeno = 0;
		this.preno = 0;

		str += "(ns "+clazz.substring(clazz.lastIndexOf("/")+1)+"\n";
		str += "  (:import ";
		str += text;
		str += "))\n";

		stack.unshift(this.preno);
		this.preno++;

		str += "(org.web3d.x3d.jsail.ConfigurationProperties/setXsltEngine org.web3d.x3d.jsail.ConfigurationProperties/XSLT_ENGINE_NATIVE_JAVA)\n";
		str += "(org.web3d.x3d.jsail.ConfigurationProperties/setDeleteIntermediateFiles true)\n";
		str += "(org.web3d.x3d.jsail.ConfigurationProperties/setStripTrailingZeroes true)\n";
		str += "(org.web3d.x3d.jsail.ConfigurationProperties/setStripDefaultAttributes true)\n";
		// str += "(def EXPORT org.web3d.x3d.jsail.Networking.EXPORT)\n"
		// str += "(def IMPORT org.web3d.x3d.jsail.Networking.IMPORT)\n"

		var bodystr = "";
        
		bodystr += "(def "+element.nodeName+stack[0]+" (doto ("+element.nodeName+".)\n";
		bodystr += this.subSerializeToString(element, mapToMethod, fieldTypes, 1, stack);
		bodystr += "))\n";

		str += bodystr;
		str += "(.toFileX3D "+element.nodeName+stack[0]+" \"../"+clazz+".new.clojure.x3d\")\n";
		// str += "(.toFileClassicVRML "+element.nodeName+stack[0]+" \"../"+clazz+".new.clojure.x3dv\")\n";
		str += "(.toFileJSON "+element.nodeName+stack[0]+" \"../"+clazz+".new.clojure.json\")\n";
		str += "(defn -main []\n";
  		str += '(println "Hello from your clojure.main function!"))';
		stack.shift();
		return str;
	},
	serializeToString : function(json, element, clazz, mapToMethod, fieldTypes) {
		var str = "";
		var stack = [];

		if (typeof fs === 'object') {
			str += this.loadTextArea(fs.readFileSync("../clojure/net/coderextreme/data/X3Dautoclass.clj").toString(), stack, json, element, clazz, mapToMethod, fieldTypes);
			return str;
		} else {
		    return (async function (serializer) {
		      try {
			const response = await fetch("../clojure/net/coderextreme/data/X3Dautoclass.clj");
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

	printSubArray : function (attrType, type, values, co, j, lead, trail) {
                if (type === "int") {
                        for (var v in values) {
				if (values[v] > 0x7fffffff) {
				    values[v] = values[v] - 4294967296
				}

				/*
                                if (values[v] > 4200000000) {
                                        values[v] = "0x"+parseInt(values[v]).toString(16).toUpperCase();
                                }
				*/
                        }
                }
		/*
                if (type === "boolean") {
                        for (var v in values) {
				if (values[v] === 'true') {
					values[v] = "True";
				} else if (values[v] === 'false') {
					values[v] = "False";
				}
			}
		}
		*/
		if (values[0] === "" || values[v] === null) {
			values.shift();
		}
		if (values.length >= 0 && (values[values.length-1] === "" || values[values.length-1] === null)) {
			values.pop();
		}

		return '('+type.substring(type.lastIndexOf(".")+1).toLowerCase()+'-array ['+lead+values.join(j)+trail+'])';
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
				var attr = attrsa.nodeName;
				if (attrs.hasOwnProperty(a) && attrsa.nodeType == 2) {
					if (attr === "containerField") {
						if (method === "setShaders") {
							method = "addShaders"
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
		if (node.nodeName === "IS") {
			method = "IS";
			addpre = "set";
		}
		if (addpre+method === "setJoints") {
			method = "Joints"
			addpre = "add";
		}
		if (addpre+method === "setSegments") {
			method = "Segments"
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
		if (element.nodeName === 'Shape' && addpre+method === "setValue") {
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
		if (node.nodeName === 'LayerSet' && addpre+method === "addChild") {
			method = "LayerSet"
			addpre = "add";
		}
		if (element.nodeName === "field" && addpre + method === "addJoints") {
			method = "Child";
			addpre = "add";
		}
		return prepre+addpre+method;
	},
	stringValue : function(attrsa, attr, attrType, element) {
		var strval;
		var nodeValue = attrsa.nodeValue;
		if (nodeValue === 'NULL') {
			strval = "";
		} else if (attrType === "SFString") {
			if (attr === "accessType") {
				strval = '"'+nodeValue+'"';
			} else {
				strval = '"'+nodeValue.
					replace(/\\n/g, '\\\\n').
					replace(/\\?"/g, "\\\"")
					+'"';
			}
		} else if (attrType === "SFInt32") {
			strval = nodeValue;
		} else if (attrType === "SFFloat") {
			if (nodeValue.indexOf('.') < 0) {
				nodeValue = nodeValue+".0";
			}
			strval = nodeValue+FLOAT_SUFFIX;
			if (strval.indexOf('.') < 0) {
				strval = strval+".0";
			}
		} else if (attrType === "SFDouble") {
			if (nodeValue.indexOf('.') < 0) {
				nodeValue = nodeValue+".0";
			}
			strval = nodeValue+DOUBLE_SUFFIX;
			if (strval.indexOf('.') < 0) {
				strval = strval+".0";
			}
		} else if (attrType === "SFBool") {
			/*
			if (nodeValue === 'true') {
				strval = "True";
			} else if (nodeValue === 'false') {
				strval = "False";
			} else {
			*/
				strval = nodeValue;
			/*
			}
			*/
		} else if (attrType === "SFTime") {
			if (nodeValue.indexOf('.') < 0) {
				nodeValue = nodeValue+".0";
			}
			strval = nodeValue+DOUBLE_SUFFIX;
		} else if (attrType === "MFTime") {
			strval = this.printSubArray(attrType, "double", nodeValue.split(/[ ,\t\r\n]+/), this.codeno, DOUBLE_SUFFIX+' ', '', DOUBLE_SUFFIX);
		} else if (attrType === "MFString") {
			nodeValue = nodeValue.replace(/^ *(.*) *$/, "$1");
			strval = this.printSubArray(attrType, "into",
				nodeValue.substr(1, nodeValue.length-2).split(/"[ ,\t\r\n]+"/).
				map(function(x) {
					var y = x.
					       replace(/(\\\\+)/g, '$1$1').
					       replace(/\\\\"/g, '\\\"').
					       replace(/""/g, '\\"\\"').
					       replace(/&quot;&quot;/g, '\\"\\"').
					       // replace(/&/g, "&amp;").
					       replace(/\\n/g, '\\n');
					if (y !== x) {
						// console.error("Clojure Replacing "+x+" with "+y);
					}
					return y;
				}), this.codeno, '" "', '"', '"');
		} else if (
			attrType === "MFInt32"||
			attrType === "MFImage"||
			attrType === "SFImage") {
			strval = this.printSubArray(attrType, "int", nodeValue.split(/[ ,\t\r\n]+/), this.codeno, ' ', '', '');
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
			strval = this.printSubArray(attrType, "float", nodeValue.split(/[ ,\t\r\n]+/), this.codeno, FLOAT_SUFFIX+' ', '', FLOAT_SUFFIX);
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
			strval = this.printSubArray(attrType, "double", nodeValue.split(/[ ,\t\r\n]+/), this.codeno, DOUBLE_SUFFIX+' ', '', DOUBLE_SUFFIX);
		} else if (attrType === "MFBool") {
			strval = this.printSubArray(attrType, "boolean", nodeValue.split(/[ ,\t\r\n]+/), this.codeno, ' ', '', '');
		} else {
			strval = '"'+nodeValue.replace(/\n/g, '\\\\n').replace(/\\?"/g, "\\\"")+'"';
		}
		return strval;
	},
	subSerializeToString : function(element, mapToMethod, fieldTypes, n, stack) {
		var str = "";
		var attrType = "";
		var nodename = "";
		for (var a in element.attributes) {
			var attrs = element.attributes;
			try {
				parseInt(a);
				var attrsa = attrs[a];
				if (attrs.hasOwnProperty(a) && attrsa.nodeType == 2) {
					var attr = attrsa.nodeName;
					if (attr === 'containerField' && (
						attrs[a].nodeValue === "joints" ||
						attrs[a].nodeValue === "skeleton" ||
						attrs[a].nodeValue === "segments" ||
						attrs[a].nodeValue === "viewpoints" ||
						attrs[a].nodeValue === "skin" ||
						attrs[a].nodeValue === "skinCoord" ||
						attrs[a].nodeValue === "sites")) {
						// console.log("################## FOUND", attr, attrs[a].nodeValue);
						attr = "containerFieldOverride";
					} else if (attr === "xmlns:xsd") {
						continue;
					} else if (attr === "xsd:noNamespaceSchemaLocation" ) {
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
					attrType = "SFString";
					if (typeof fieldTypes[element.nodeName] !== 'undefined') {
						attrType = fieldTypes[element.nodeName][attr];
					}
					var strval = this.stringValue(attrsa, attr, attrType, element);
					var method = attr;
					method = method.charAt(0).toUpperCase() + method.slice(1);
					if (attr === "style" && element.nodeName != "FontStyle" ) {
						method = "CssStyle";
					}
					if (attr === "class") {
						method = "CssClass";
					}
					if (attr === "id") {
						method = "HtmlId";
					}
					str += "    ".repeat(n)+'(.set'+method+" "+strval+")\n";
					if (attr === 'containerFieldOverride' && (attrs[a].nodeValue === "joints" || attrs[a].nodeValue === "segments" || attrs[a].nodeValue === "viewpoints" || attrs[a].nodeValue === "skinCoord" || attrs[a].nodeValue === "skin" || attrs[a].nodeValue === "sites")) {
						// str += ")"; // for cast
					}
				}
			} catch (e) {
				console.error(e);
			}
			attrType = "";
		}
		for (var cn in element.childNodes) {
			var node = element.childNodes[cn];
			if (element.childNodes.hasOwnProperty(cn) && node.nodeType == 1) {
				stack.unshift(this.preno);
				this.preno++;
				var ch = "";
				var pkg = "";
				if (node.nodeName === "meta") {
					pkg = "org.web3d.x3d.jsail.Core.";
				}
				method = this.printParentChild(element, node, cn, mapToMethod, n);
				ch += "    ".repeat(n)+"("+method+" (doto ("+pkg+node.nodeName+". "+nodename+")\n";

				ch += this.subSerializeToString(node, mapToMethod, fieldTypes, n+1, stack);
				ch += "    ".repeat(n)+"))\n"
				str += ch;
				stack.shift();
			} else if (element.childNodes.hasOwnProperty(cn) && node.nodeType == 8) {
				var y = node.nodeValue.
					replace(/\\/g, '\\\\').
					replace(/"/g, '\\"');
				str += "(.addComments \""+y+"\")\n";
			} else if (element.childNodes.hasOwnProperty(cn) && node.nodeType == 4) {
				str += '(.setSourceCode "ecmascript:'+node.nodeValue.split(/\r?\n/).map(function(x) {
					return x.
					        replace(/\\/g, '\\\\').
						replace(/"/g, '\\"').
						replace("ecmascript:", "");
					}).join('\n')+'")';
			}
	        		
		}
		return str;
	}
};
