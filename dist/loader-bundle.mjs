/*
 * ATTENTION: The "eval" devtool has been used (maybe by default in mode: "development").
 * This devtool is neither made for production nor for readable output files.
 * It uses "eval()" calls to create a separate source file in the browser devtools.
 * If you are trying to read the output file, select a different devtool (https://webpack.js.org/configuration/devtool/)
 * or disable the default devtool with "devtool: false".
 * If you are looking for production-ready output files, see mode: "production" (https://webpack.js.org/configuration/mode/).
 */
/******/ (() => { // webpackBootstrap
/******/ 	"use strict";
/******/ 	var __webpack_modules__ = ({

/***/ "./src/main/node/json2sai.js":
/*!***********************************!*\
  !*** ./src/main/node/json2sai.js ***!
  \***********************************/
/***/ ((__unused_webpack___webpack_module__, __webpack_exports__, __webpack_require__) => {

eval("{__webpack_require__.r(__webpack_exports__);\n/* harmony export */ __webpack_require__.d(__webpack_exports__, {\n/* harmony export */   \"default\": () => (__WEBPACK_DEFAULT_EXPORT__)\n/* harmony export */ });\n/* harmony default export */ const __WEBPACK_DEFAULT_EXPORT__ = (\"\\\"use strict\\\";\\n\\n// Convert X3D JSON to various formats\\n\\nprocess.argv.shift();\\nprocess.argv.shift();\\n\\nimport convertJSON from \\\"./convertJSON.js\\\";\\n\\nconvertJSON([\\n\\t{ \\n\\tserializer : \\\"JRubySerializer\\\",\\n\\tfolder : \\\"./\\\",\\n\\textension : \\\".rb\\\",\\n\\tcodeOutput : \\\"../\\\"\\n\\t},\\n\\t{ \\n\\tserializer : \\\"GuraSerializer\\\",\\n\\tfolder : \\\"./\\\",\\n\\textension : \\\".ura\\\",\\n\\tcodeOutput : \\\"../\\\"\\n\\t},\\n\\t{ \\n\\tserializer : \\\"JavaSerializer\\\",\\n\\tfolder : \\\"./\\\",\\n\\textension : \\\".java\\\",\\n\\tcodeOutput : \\\"../\\\"\\n\\t},\\n\\t{ \\n\\tserializer : 'DOMSerializer',\\n\\tfolder : \\\"./\\\",\\n\\textension : \\\".x3d.new\\\"\\n\\t},\\n\\t{ \\n\\tserializer : 'CSerializer',\\n\\tfolder : \\\"./\\\",\\n\\textension : \\\".c\\\",\\n\\tcodeOutput : \\\"../\\\"\\n\\t},\\n\\t{ \\n\\tserializer : 'CppSerializer',\\n\\tfolder : \\\"./\\\",\\n\\textension : \\\".cpp\\\",\\n\\tcodeOutput : \\\"../\\\"\\n\\t},\\n\\t{ \\n\\tserializer : 'CppFunctionBodySerializer',\\n\\tfolder : \\\"./\\\",\\n\\textension : \\\".h\\\",\\n\\tcodeOutput : \\\"../\\\"\\n\\t},\\n\\t{ \\n\\tserializer : 'JavaScriptSerializer',\\n\\tfolder : \\\"./\\\",\\n\\textension : \\\".js\\\",\\n\\tcodeOutput : \\\"../\\\"\\n\\t},\\n\\t{ \\n\\tserializer : 'ClojureSerializer',\\n\\tfolder : \\\"./\\\",\\n\\textension : \\\".clj\\\",\\n\\tcodeOutput : \\\"../\\\"\\n\\t},\\n\\t{ \\n\\tserializer : 'GraalPySerializer',\\n\\tfolder : \\\"../graalpy/net/coderextreme/\\\",\\n\\textension : \\\".py\\\",\\n\\tcodeOutput : \\\"../\\\"\\n\\t}\\n\\t]);\\nprocess.exit(0);\\n\");\n\n//# sourceURL=webpack://X3DJSONLD/./src/main/node/json2sai.js?\n}");

/***/ })

/******/ 	});
/************************************************************************/
/******/ 	// The require scope
/******/ 	var __webpack_require__ = {};
/******/ 	
/************************************************************************/
/******/ 	/* webpack/runtime/define property getters */
/******/ 	(() => {
/******/ 		// define getter functions for harmony exports
/******/ 		__webpack_require__.d = (exports, definition) => {
/******/ 			for(var key in definition) {
/******/ 				if(__webpack_require__.o(definition, key) && !__webpack_require__.o(exports, key)) {
/******/ 					Object.defineProperty(exports, key, { enumerable: true, get: definition[key] });
/******/ 				}
/******/ 			}
/******/ 		};
/******/ 	})();
/******/ 	
/******/ 	/* webpack/runtime/hasOwnProperty shorthand */
/******/ 	(() => {
/******/ 		__webpack_require__.o = (obj, prop) => (Object.prototype.hasOwnProperty.call(obj, prop))
/******/ 	})();
/******/ 	
/******/ 	/* webpack/runtime/make namespace object */
/******/ 	(() => {
/******/ 		// define __esModule on exports
/******/ 		__webpack_require__.r = (exports) => {
/******/ 			if(typeof Symbol !== 'undefined' && Symbol.toStringTag) {
/******/ 				Object.defineProperty(exports, Symbol.toStringTag, { value: 'Module' });
/******/ 			}
/******/ 			Object.defineProperty(exports, '__esModule', { value: true });
/******/ 		};
/******/ 	})();
/******/ 	
/************************************************************************/
/******/ 	
/******/ 	// startup
/******/ 	// Load entry module and return exports
/******/ 	// This entry module can't be inlined because the eval devtool is used.
/******/ 	var __webpack_exports__ = {};
/******/ 	__webpack_modules__["./src/main/node/json2sai.js"](0, __webpack_exports__, __webpack_require__);
/******/ 	
/******/ })()
;