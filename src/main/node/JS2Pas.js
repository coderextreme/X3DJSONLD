// src/lib/js2pasTypes.ts
var PASCAL_KEYWORDS = /* @__PURE__ */ new Set([
  "and",
  "array",
  "as",
  "asm",
  "begin",
  "case",
  "class",
  "const",
  "constructor",
  "destructor",
  "dispinterface",
  "div",
  "do",
  "downto",
  "else",
  "end",
  "except",
  "exports",
  "file",
  "finalization",
  "finally",
  "for",
  "function",
  "goto",
  "if",
  "implementation",
  "in",
  "inherited",
  "initialization",
  "inline",
  "interface",
  "is",
  "label",
  "library",
  "mod",
  "nil",
  "not",
  "object",
  "of",
  "or",
  "out",
  "packed",
  "procedure",
  "program",
  "property",
  "raise",
  "record",
  "repeat",
  "resourcestring",
  "result",
  "set",
  "shl",
  "shr",
  "string",
  "then",
  "threadvar",
  "to",
  "try",
  "type",
  "unit",
  "until",
  "uses",
  "var",
  "while",
  "with",
  "xor",
  "true",
  "false"
]);
var upperCaseFirst = (str) => str ? str.charAt(0).toUpperCase() + str.slice(1) : "";
var sanitizeId = (name, fallback = "GeneratedScript") => {
  let id = String(name || fallback).replace(/[^A-Za-z0-9_]/g, "_");
  if (!/^[A-Za-z_]/.test(id)) {
    id = "S_" + id;
  }
  return PASCAL_KEYWORDS.has(id.toLowerCase()) ? "L_" + id : id;
};
var escapePascalString = (str) => {
  const s = String(str);
  let out = "";
  let inQuotes = false;
  for (let i = 0; i < s.length; i++) {
    const code = s.charCodeAt(i);
    if (code < 32 || code === 127) {
      if (inQuotes) {
        out += "'";
        inQuotes = false;
      }
      out += "#" + code;
    } else {
      if (!inQuotes) {
        out += "'";
        inQuotes = true;
      }
      out += s[i] === "'" ? "''" : s[i];
    }
  }
  if (inQuotes) {
    out += "'";
  }
  return out || "''";
};
var X3D_TYPE_TO_PASCAL = {
  SFBool: "Boolean",
  SFInt32: "Int32",
  SFFloat: "Single",
  SFDouble: "Double",
  SFTime: "Double",
  SFString: "String",
  SFVec2f: "TVector2",
  SFVec3f: "TVector3",
  SFVec4f: "TVector4",
  SFRotation: "TVector4",
  SFColor: "TVector3",
  SFColorRGBA: "TVector4",
  SFVec2d: "TVector2Double",
  SFVec3d: "TVector3Double",
  SFVec4d: "TVector4Double",
  SFNode: "TX3DNode",
  MFBool: "array of Boolean",
  MFInt32: "array of Int32",
  MFFloat: "array of Single",
  MFDouble: "array of Double",
  MFTime: "array of Double",
  MFString: "array of String",
  MFVec2f: "array of TVector2",
  MFVec3f: "array of TVector3",
  MFVec4f: "array of TVector4",
  MFVec2d: "array of TVector2Double",
  MFVec3d: "array of TVector3Double",
  MFVec4d: "array of TVector4Double",
  MFRotation: "array of TVector4",
  MFColor: "array of TVector3",
  MFColorRGBA: "array of TVector4",
  MFNode: "array of TX3DNode"
};
var X3D_DEFAULT_VALUE = {
  SFBool: "False",
  SFInt32: "0",
  SFFloat: "0.0",
  SFDouble: "0.0",
  SFTime: "0.0",
  SFString: "''",
  SFVec2f: "Vector2(0, 0)",
  SFVec3f: "Vector3(0, 0, 0)",
  SFVec4f: "Vector4(0, 0, 0, 0)",
  SFRotation: "Vector4(0, 0, 1, 0)",
  SFColor: "Vector3(0, 0, 0)",
  SFColorRGBA: "Vector4(0, 0, 0, 1)",
  SFVec2d: "Vector2Double(0, 0)",
  SFVec3d: "Vector3Double(0, 0, 0)",
  SFVec4d: "Vector4Double(0, 0, 0, 0)",
  SFNode: "nil",
  MFBool: "nil",
  MFInt32: "nil",
  MFFloat: "nil",
  MFDouble: "nil",
  MFTime: "nil",
  MFString: "nil",
  MFVec2f: "nil",
  MFVec3f: "nil",
  MFVec4f: "nil",
  MFVec2d: "nil",
  MFVec3d: "nil",
  MFVec4d: "nil",
  MFRotation: "nil",
  MFColor: "nil",
  MFColorRGBA: "nil",
  MFNode: "nil"
};
function decodePascalStringExpr(expr) {
  const n = expr.length;
  let i = 0;
  let out = "";
  let parsedAny = false;
  const skipWs = () => {
    while (i < n && /\s/.test(expr[i])) i++;
  };
  while (i < n) {
    skipWs();
    if (i >= n) break;
    const ch = expr[i];
    if (ch === "'") {
      parsedAny = true;
      i++;
      while (i < n) {
        if (expr[i] === "'") {
          if (expr[i + 1] === "'") {
            out += "'";
            i += 2;
            continue;
          }
          i++;
          break;
        }
        out += expr[i++];
      }
    } else if (ch === "#") {
      parsedAny = true;
      i++;
      if (expr[i] === "$") {
        i++;
        const start = i;
        while (i < n && /[0-9a-fA-F]/.test(expr[i])) i++;
        if (i > start) {
          out += String.fromCharCode(parseInt(expr.slice(start, i), 16));
        }
      } else {
        const start = i;
        while (i < n && /[0-9]/.test(expr[i])) i++;
        if (i > start) {
          out += String.fromCharCode(parseInt(expr.slice(start, i), 10));
        }
      }
    } else if (/^(LineEnding|sLineBreak)\b/i.test(expr.slice(i))) {
      parsedAny = true;
      const m = expr.slice(i).match(/^(LineEnding|sLineBreak)\b/i);
      out += "\n";
      i += m[0].length;
    } else {
      break;
    }
    skipWs();
    if (i < n && expr[i] === "+") {
      i++;
      continue;
    }
    if (i < n && (expr[i] === "'" || expr[i] === "#")) {
      continue;
    }
    break;
  }
  return parsedAny ? { value: out, restIndex: i } : null;
}
function unwrapScriptInput(rawInput) {
  const trimmed = String(rawInput || "").trim();
  const pascalCallRe = /^([A-Za-z_][A-Za-z0-9_]*)\s*\.\s*(?:FdUrl\s*\.\s*Items\s*\.\s*Add\s*\(|SetUrl\s*\(\s*\[\s*)/i;
  const firstMatch = trimmed.match(pascalCallRe);
  if (firstMatch) {
    const detectedScriptName = firstMatch[1];
    const parts = [];
    let cursor = 0;
    const stmtRe = /([A-Za-z_][A-Za-z0-9_]*)\s*\.\s*(?:FdUrl\s*\.\s*Items\s*\.\s*Add\s*\(|SetUrl\s*\(\s*\[\s*)/gi;
    while (cursor < trimmed.length) {
      stmtRe.lastIndex = cursor;
      const m = stmtRe.exec(trimmed);
      if (!m) break;
      const exprStart = m.index + m[0].length;
      const decoded = decodePascalStringExpr(trimmed.slice(exprStart));
      if (!decoded) break;
      parts.push(decoded.value);
      cursor = exprStart + decoded.restIndex;
      const tail = trimmed.slice(cursor).match(/^\s*(?:\]\s*)?\)\s*;?/);
      if (tail) {
        cursor += tail[0].length;
      }
    }
    if (parts.length > 0 && trimmed.slice(cursor).trim() === "") {
      return {
        detectedScriptName,
        code: parts.join("\n")
      };
    }
  }
  const cdataMatch = trimmed.match(/<!\[CDATA\[([\s\S]*?)\]\]>/i);
  if (cdataMatch) {
    const defMatch = trimmed.match(/DEF\s*=\s*["']([^"']+)["']/i);
    return {
      detectedScriptName: defMatch ? defMatch[1] : void 0,
      code: cdataMatch[1]
    };
  }
  const scriptUrlMatch = trimmed.match(/<Script\b([^>]*)\burl=(["'])([\s\S]*?)\2[^>]*>/i);
  if (scriptUrlMatch) {
    const attrs = scriptUrlMatch[1];
    const defMatch = attrs.match(/DEF\s*=\s*["']([^"']+)["']/i);
    let rawUrl = scriptUrlMatch[3];
    rawUrl = rawUrl.replace(/&quot;/g, '"').replace(/&apos;/g, "'").replace(/&amp;/g, "&").replace(/&lt;/g, "<").replace(/&gt;/g, ">");
    const quotedMatch = rawUrl.match(/^\s*"(?:ecmascript|javascript|vrmlscript):([\s\S]*)"\s*$/i);
    let code = rawUrl;
    if (quotedMatch) code = quotedMatch[1];
    else {
      const proto = rawUrl.match(/^\s*(?:ecmascript|javascript|vrmlscript):([\s\S]*)$/i);
      if (proto) code = proto[1];
    }
    return {
      detectedScriptName: defMatch ? defMatch[1] : void 0,
      code
    };
  }
  return { code: rawInput };
}
function stripScriptProtocol(source) {
  const raw = String(source || "");
  const match = raw.match(/^\s*(ecmascript|javascript|vrmlscript):[ \t]*\r?\n?/i);
  if (!match) {
    return { code: raw, lineOffset: 0 };
  }
  const prefix = match[0];
  const lineOffset = (prefix.match(/\n/g) || []).length;
  return { code: raw.slice(prefix.length), lineOffset };
}

// src/lib/js2pasHelpers.ts
function buildPortableHelpers(ctx) {
  const { className, createNodeNames, mfDeclTypeMap } = ctx;
  const mfFloatArrType = mfDeclTypeMap["array of Single"];
  const mfDoubleArrType = mfDeclTypeMap["array of Double"];
  const mfInt32ArrType = mfDeclTypeMap["array of Int32"];
  const mfBoolArrType = mfDeclTypeMap["array of Boolean"];
  const mfStringArrType = mfDeclTypeMap["array of String"];
  const mfVec2ArrType = mfDeclTypeMap["array of TVector2"];
  const mfVec3ArrType = mfDeclTypeMap["array of TVector3"];
  const mfVec4ArrType = mfDeclTypeMap["array of TVector4"];
  const mfNodeArrType = mfDeclTypeMap["array of TX3DNode"];
  const makeSimpleSend = (name, valType, checks) => ({
    decl: `procedure ${name}(const Node: TX3DNode; const EventName: String; const Val: ${valType}; const Time: TX3DTime);`,
    impl: [
      `procedure ${className}.${name}(const Node: TX3DNode; const EventName: String; const Val: ${valType}; const Time: TX3DTime);`,
      "var",
      "  FOE: TX3DFieldOrEvent;",
      "  E: TX3DEvent;",
      "begin",
      "  if Node = nil then Exit;",
      "  FOE := Node.FieldOrEvent(EventName);",
      "  if (FOE is TX3DField) and TX3DField(FOE).Exposed then",
      "    E := TX3DField(FOE).EventIn",
      "  else if FOE is TX3DEvent then",
      "    E := TX3DEvent(FOE)",
      "  else",
      "    Exit;",
      ...checks,
      "end;",
      ""
    ]
  });
  const makeMFSend = (name, elemType, mfClass) => ({
    decl: `procedure ${name}(const Node: TX3DNode; const EventName: String; const Val: array of ${elemType}; const Time: TX3DTime);`,
    impl: [
      `procedure ${className}.${name}(const Node: TX3DNode; const EventName: String; const Val: array of ${elemType}; const Time: TX3DTime);`,
      "var",
      "  FOE: TX3DFieldOrEvent;",
      "  E: TX3DEvent;",
      `  Tmp: ${mfClass};`,
      "  _i: Integer;",
      "begin",
      "  if Node = nil then Exit;",
      "  FOE := Node.FieldOrEvent(EventName);",
      "  if (FOE is TX3DField) and TX3DField(FOE).Exposed then",
      "    E := TX3DField(FOE).EventIn",
      "  else if FOE is TX3DEvent then",
      "    E := TX3DEvent(FOE)",
      "  else",
      "  begin",
      `    if FOE is ${mfClass} then`,
      "    begin",
      `      ${mfClass}(FOE).Items.Clear;`,
      `      for _i := 0 to High(Val) do ${mfClass}(FOE).Items.Add(Val[_i]);`,
      `      ${mfClass}(FOE).Changed;`,
      "    end;",
      "    Exit;",
      "  end;",
      `  Tmp := ${mfClass}.CreateUndefined(nil, False, EventName);`,
      "  try",
      "    for _i := 0 to High(Val) do Tmp.Items.Add(Val[_i]);",
      "    E.Send(Tmp, Time);",
      "  finally",
      "    FreeAndNil(Tmp);",
      "  end;",
      "end;",
      ""
    ]
  });
  const makeMFItemSetter = (name, valType, mfClass, zeroVal) => ({
    decl: `procedure ${name}(const Node: TX3DNode; const FieldName: String; const Idx: Integer; const Val: ${valType}; const Time: TX3DTime);`,
    impl: [
      `procedure ${className}.${name}(const Node: TX3DNode; const FieldName: String; const Idx: Integer; const Val: ${valType}; const Time: TX3DTime);`,
      "var",
      "  FOE: TX3DFieldOrEvent;",
      `  F, Tmp: ${mfClass};`,
      "  _i: Integer;",
      "begin",
      "  if (Node = nil) or (Idx < 0) then Exit;",
      "  FOE := Node.FieldOrEvent(FieldName);",
      `  if not (FOE is ${mfClass}) then Exit;`,
      `  F := ${mfClass}(FOE);`,
      `  while F.Items.Count <= Idx do F.Items.Add(${zeroVal});`,
      "  F.Items[Idx] := Val;",
      "  if F.Exposed and (Node.Scene <> nil) then",
      "  begin",
      `    Tmp := ${mfClass}.CreateUndefined(nil, False, FieldName);`,
      "    try",
      "      for _i := 0 to F.Items.Count - 1 do Tmp.Items.Add(F.Items[_i]);",
      "      F.EventIn.Send(Tmp, Time);",
      "    finally",
      "      FreeAndNil(Tmp);",
      "    end;",
      "  end",
      "  else",
      "    F.Changed;",
      "end;",
      ""
    ]
  });
  const makeMFGetter = (name, arrKey, arrType, mfClass) => ({
    usesArrayType: arrKey,
    decl: `function ${name}(const Node: TX3DNode; const FieldName: String): ${arrType};`,
    impl: [
      `function ${className}.${name}(const Node: TX3DNode; const FieldName: String): ${arrType};`,
      "var",
      "  FOE: TX3DFieldOrEvent;",
      "  _i: Integer;",
      "begin",
      "  Result := nil;",
      "  if Node = nil then Exit;",
      "  FOE := Node.FieldOrEvent(FieldName);",
      `  if FOE is ${mfClass} then`,
      "  begin",
      `    SetLength(Result, ${mfClass}(FOE).Items.Count);`,
      `    for _i := 0 to ${mfClass}(FOE).Items.Count - 1 do`,
      `      Result[_i] := ${mfClass}(FOE).Items[_i];`,
      "  end;",
      "end;",
      ""
    ]
  });
  const makeFieldToMF = (name, arrKey, arrType, mfClass) => ({
    usesArrayType: arrKey,
    decl: `function ${name}(const Field: TX3DField): ${arrType};`,
    impl: [
      `function ${className}.${name}(const Field: TX3DField): ${arrType};`,
      "var",
      "  _i: Integer;",
      "begin",
      "  Result := nil;",
      `  if Field is ${mfClass} then`,
      "  begin",
      `    SetLength(Result, ${mfClass}(Field).Items.Count);`,
      `    for _i := 0 to ${mfClass}(Field).Items.Count - 1 do`,
      `      Result[_i] := ${mfClass}(Field).Items[_i];`,
      "  end;",
      "end;",
      ""
    ]
  });
  const makeMFItemGetter = (name, retType, defVal, mfClass) => ({
    decl: `function ${name}(const Node: TX3DNode; const FieldName: String; const Idx: Integer): ${retType};`,
    impl: [
      `function ${className}.${name}(const Node: TX3DNode; const FieldName: String; const Idx: Integer): ${retType};`,
      "var",
      "  FOE: TX3DFieldOrEvent;",
      "begin",
      `  Result := ${defVal};`,
      "  if Node = nil then Exit;",
      "  FOE := Node.FieldOrEvent(FieldName);",
      `  if (FOE is ${mfClass}) and (Idx >= 0) and (Idx < ${mfClass}(FOE).Items.Count) then`,
      `    Result := ${mfClass}(FOE).Items[Idx];`,
      "end;",
      ""
    ]
  });
  const sendHelperDefs = {
    X3DCreateNode: {
      decl: "function X3DCreateNode(const AName: String): TX3DNode;",
      get impl() {
        const names = [...createNodeNames];
        const lines = [
          `function ${className}.X3DCreateNode(const AName: String): TX3DNode;`,
          "begin"
        ];
        names.forEach((n, i) => {
          lines.push(
            `  ${i === 0 ? "" : "else "}if AName = ${escapePascalString(n)} then Result := T${n}Node.Create`
          );
        });
        lines.push(
          `${names.length ? "  else " : "  "}raise Exception.Create('createNode: unsupported node type ' + AName);`,
          "end;",
          ""
        );
        return lines;
      }
    },
    X3DAddNamedNode: {
      decl: "procedure X3DAddNamedNode(const AName: String; const ANode: TX3DNode);",
      impl: [
        `procedure ${className}.X3DAddNamedNode(const AName: String; const ANode: TX3DNode);`,
        "var",
        "  _i: Integer;",
        "begin",
        "  if ANode = nil then Exit;",
        "  ANode.X3DName := AName;",
        "  for _i := 0 to High(FNamedKeys) do",
        "    if FNamedKeys[_i] = AName then",
        "    begin",
        "      FNamedNodes[_i] := ANode;",
        "      Exit;",
        "    end;",
        "  SetLength(FNamedKeys, Length(FNamedKeys) + 1);",
        "  SetLength(FNamedNodes, Length(FNamedNodes) + 1);",
        "  FNamedKeys[High(FNamedKeys)] := AName;",
        "  FNamedNodes[High(FNamedNodes)] := ANode;",
        "end;",
        ""
      ]
    },
    X3DGetNamedNode: {
      decl: "function X3DGetNamedNode(const AName: String): TX3DNode;",
      impl: [
        `function ${className}.X3DGetNamedNode(const AName: String): TX3DNode;`,
        "var",
        "  _i: Integer;",
        "begin",
        "  Result := nil;",
        "  for _i := 0 to High(FNamedKeys) do",
        "    if FNamedKeys[_i] = AName then",
        "    begin",
        "      Result := FNamedNodes[_i];",
        "      Exit;",
        "    end;",
        "  if (FScene <> nil) and (FScene.RootNode <> nil) then",
        "    Result := FScene.RootNode.FindNode(TX3DNode, AName);",
        "  if Result = nil then",
        "    raise Exception.Create('getNamedNode: no node named ' + AName);",
        "end;",
        ""
      ]
    },
    X3DPushNode: {
      decl: "procedure X3DPushNode(const Parent: TX3DNode; const FieldName: String; const Child: TX3DNode);",
      impl: [
        `procedure ${className}.X3DPushNode(const Parent: TX3DNode; const FieldName: String; const Child: TX3DNode);`,
        "var",
        "  FOE: TX3DFieldOrEvent;",
        "begin",
        "  if (Parent = nil) or (Child = nil) then Exit;",
        "  FOE := Parent.FieldOrEvent(FieldName);",
        "  if FOE is TMFNode then",
        "    TMFNode(FOE).Add(Child)",
        "  else if FOE is TSFNode then",
        "    TSFNode(FOE).Value := Child;",
        "end;",
        ""
      ]
    },
    FloatArrayToInt32Array: {
      usesArrayType: "array of Int32",
      decl: `function FloatArrayToInt32Array(const A: array of Single): ${mfInt32ArrType};`,
      impl: [
        `function ${className}.FloatArrayToInt32Array(const A: array of Single): ${mfInt32ArrType};`,
        "var",
        "  _i: Integer;",
        "begin",
        "  SetLength(Result, Length(A));",
        "  for _i := 0 to High(A) do",
        "    Result[_i] := System.Trunc(A[_i]);",
        "end;",
        ""
      ]
    },
    Int32ArrayToFloatArray: {
      usesArrayType: "array of Single",
      decl: `function Int32ArrayToFloatArray(const A: array of Int32): ${mfFloatArrType};`,
      impl: [
        `function ${className}.Int32ArrayToFloatArray(const A: array of Int32): ${mfFloatArrType};`,
        "var",
        "  _i: Integer;",
        "begin",
        "  SetLength(Result, Length(A));",
        "  for _i := 0 to High(A) do",
        "    Result[_i] := A[_i];",
        "end;",
        ""
      ]
    },
    SendNodeFloat: makeSimpleSend("SendNodeFloat", "Double", [
      "  if E is TSFFloatEvent then TSFFloatEvent(E).Send(Val, Time)",
      "  else if E is TSFDoubleEvent then TSFDoubleEvent(E).Send(Val, Time)",
      "  else if E is TSFTimeEvent then TSFTimeEvent(E).Send(Val, Time)",
      "  else if E is TSFInt32Event then TSFInt32Event(E).Send(System.Round(Val), Time)",
      "  else if E is TSFBoolEvent then TSFBoolEvent(E).Send(Val <> 0, Time);"
    ]),
    SendNodeBool: makeSimpleSend("SendNodeBool", "Boolean", [
      "  if E is TSFBoolEvent then TSFBoolEvent(E).Send(Val, Time);"
    ]),
    SendNodeString: makeSimpleSend("SendNodeString", "String", [
      "  if E is TSFStringEvent then TSFStringEvent(E).Send(Val, Time);"
    ]),
    SendNodeVec2: makeSimpleSend("SendNodeVec2", "TVector2", [
      "  if E is TSFVec2fEvent then TSFVec2fEvent(E).Send(Val, Time);"
    ]),
    SendNodeVec3: makeSimpleSend("SendNodeVec3", "TVector3", [
      "  if E is TSFVec3fEvent then TSFVec3fEvent(E).Send(Val, Time)",
      "  else if E is TSFColorEvent then TSFColorEvent(E).Send(Val, Time);"
    ]),
    SendNodeVec4: makeSimpleSend("SendNodeVec4", "TVector4", [
      "  if E is TSFVec4fEvent then TSFVec4fEvent(E).Send(Val, Time)",
      "  else if E is TSFRotationEvent then TSFRotationEvent(E).Send(Val, Time)",
      "  else if E is TSFColorRGBAEvent then TSFColorRGBAEvent(E).Send(Val, Time);"
    ]),
    SendNodeSFNode: makeSimpleSend("SendNodeSFNode", "TX3DNode", [
      "  if E is TSFNodeEvent then TSFNodeEvent(E).Send(Val, Time);"
    ]),
    SendNodeMFFloat: makeMFSend("SendNodeMFFloat", "Single", "TMFFloat"),
    SendNodeMFInt32: makeMFSend("SendNodeMFInt32", "Int32", "TMFInt32"),
    SendNodeMFBool: makeMFSend("SendNodeMFBool", "Boolean", "TMFBool"),
    SendNodeMFString: makeMFSend("SendNodeMFString", "String", "TMFString"),
    SendNodeMFVec2: makeMFSend("SendNodeMFVec2", "TVector2", "TMFVec2f"),
    SendNodeMFVec3: makeMFSend("SendNodeMFVec3", "TVector3", "TMFVec3f"),
    SendNodeMFVec4: makeMFSend("SendNodeMFVec4", "TVector4", "TMFVec4f"),
    SetNodeMFFloatItem: makeMFItemSetter("SetNodeMFFloatItem", "Single", "TMFFloat", "0"),
    SetNodeMFInt32Item: makeMFItemSetter("SetNodeMFInt32Item", "Int32", "TMFInt32", "0"),
    SetNodeMFBoolItem: makeMFItemSetter("SetNodeMFBoolItem", "Boolean", "TMFBool", "False"),
    SetNodeMFStringItem: makeMFItemSetter("SetNodeMFStringItem", "String", "TMFString", "''"),
    SetNodeMFVec2Item: makeMFItemSetter("SetNodeMFVec2Item", "TVector2", "TMFVec2f", "Vector2(0, 0)"),
    SetNodeMFVec3Item: makeMFItemSetter("SetNodeMFVec3Item", "TVector3", "TMFVec3f", "Vector3(0, 0, 0)"),
    SetNodeMFVec4Item: makeMFItemSetter("SetNodeMFVec4Item", "TVector4", "TMFVec4f", "Vector4(0, 0, 1, 0)"),
    SetNodeMFNodeItem: {
      decl: "procedure SetNodeMFNodeItem(const Node: TX3DNode; const FieldName: String; const Idx: Integer; const Val: TX3DNode; const Time: TX3DTime);",
      impl: [
        `procedure ${className}.SetNodeMFNodeItem(const Node: TX3DNode; const FieldName: String; const Idx: Integer; const Val: TX3DNode; const Time: TX3DTime);`,
        "var",
        "  FOE: TX3DFieldOrEvent;",
        "  F, Tmp: TMFNode;",
        "  OldSnap, Snap: array of TX3DNode;",
        "  _i, OldLen, NewLen: Integer;",
        "begin",
        "  if (Node = nil) or (Idx < 0) then Exit;",
        "  FOE := Node.FieldOrEvent(FieldName);",
        "  if not (FOE is TMFNode) then Exit;",
        "  F := TMFNode(FOE);",
        "  if (Idx = F.Count) and (Val <> nil) then",
        "  begin",
        "    if F.Exposed and (Node.Scene <> nil) then",
        "    begin",
        "      Tmp := TMFNode.CreateUndefined(nil, False, FieldName);",
        "      try",
        "        for _i := 0 to F.Count - 1 do",
        "          if F[_i] <> nil then Tmp.Add(F[_i]);",
        "        Tmp.Add(Val);",
        "        F.EventIn.Send(Tmp, Time);",
        "      finally",
        "        FreeAndNil(Tmp);",
        "      end;",
        "    end",
        "    else",
        "    begin",
        "      F.Add(Val);",
        "      F.Changed;",
        "    end;",
        "    Exit;",
        "  end;",
        "  OldLen := F.Count;",
        "  SetLength(OldSnap, OldLen);",
        "  for _i := 0 to OldLen - 1 do",
        "  begin",
        "    OldSnap[_i] := F[_i];",
        "    if OldSnap[_i] <> nil then OldSnap[_i].KeepExistingBegin;",
        "  end;",
        "  if Val <> nil then Val.KeepExistingBegin;",
        "  try",
        "    NewLen := OldLen;",
        "    if Idx >= NewLen then NewLen := Idx + 1;",
        "    SetLength(Snap, NewLen);",
        "    for _i := 0 to OldLen - 1 do Snap[_i] := OldSnap[_i];",
        "    for _i := OldLen to NewLen - 1 do Snap[_i] := nil;",
        "    Snap[Idx] := Val;",
        "    if F.Exposed and (Node.Scene <> nil) then",
        "    begin",
        "      Tmp := TMFNode.CreateUndefined(nil, False, FieldName);",
        "      try",
        "        for _i := 0 to High(Snap) do",
        "          if Snap[_i] <> nil then Tmp.Add(Snap[_i]);",
        "        F.EventIn.Send(Tmp, Time);",
        "      finally",
        "        FreeAndNil(Tmp);",
        "      end;",
        "    end",
        "    else",
        "    begin",
        "      F.Clear;",
        "      for _i := 0 to High(Snap) do",
        "        if Snap[_i] <> nil then F.Add(Snap[_i]);",
        "      F.Changed;",
        "    end;",
        "  finally",
        "    for _i := 0 to High(OldSnap) do",
        "      if OldSnap[_i] <> nil then OldSnap[_i].KeepExistingEnd;",
        "    if Val <> nil then Val.KeepExistingEnd;",
        "  end;",
        "end;",
        ""
      ]
    },
    GetNodeFieldCount: {
      decl: "function GetNodeFieldCount(const Node: TX3DNode; const FieldName: String): Integer;",
      impl: [
        `function ${className}.GetNodeFieldCount(const Node: TX3DNode; const FieldName: String): Integer;`,
        "var",
        "  FOE: TX3DFieldOrEvent;",
        "begin",
        "  Result := 0;",
        "  if Node = nil then Exit;",
        "  FOE := Node.FieldOrEvent(FieldName);",
        "  if FOE is TMFNode then Result := TMFNode(FOE).Count",
        "  else if FOE is TMFFloat then Result := TMFFloat(FOE).Items.Count",
        "  else if FOE is TMFDouble then Result := TMFDouble(FOE).Items.Count",
        "  else if FOE is TMFInt32 then Result := TMFInt32(FOE).Items.Count",
        "  else if FOE is TMFBool then Result := TMFBool(FOE).Items.Count",
        "  else if FOE is TMFString then Result := TMFString(FOE).Items.Count",
        "  else if FOE is TMFVec2f then Result := TMFVec2f(FOE).Items.Count",
        "  else if FOE is TMFVec3f then Result := TMFVec3f(FOE).Items.Count",
        "  else if FOE is TMFVec4f then Result := TMFVec4f(FOE).Items.Count;",
        "end;",
        ""
      ]
    },
    GetNodeFloat: {
      decl: "function GetNodeFloat(const Node: TX3DNode; const FieldName: String): Single;",
      impl: [
        `function ${className}.GetNodeFloat(const Node: TX3DNode; const FieldName: String): Single;`,
        "var",
        "  FOE: TX3DFieldOrEvent;",
        "begin",
        "  Result := 0.0;",
        "  if Node = nil then Exit;",
        "  FOE := Node.FieldOrEvent(FieldName);",
        "  if FOE is TSFFloat then Result := TSFFloat(FOE).Value",
        "  else if FOE is TSFDouble then Result := TSFDouble(FOE).Value",
        "  else if FOE is TSFTime then Result := TSFTime(FOE).Value;",
        "end;",
        ""
      ]
    },
    GetNodeBool: {
      decl: "function GetNodeBool(const Node: TX3DNode; const FieldName: String): Boolean;",
      impl: [
        `function ${className}.GetNodeBool(const Node: TX3DNode; const FieldName: String): Boolean;`,
        "var",
        "  FOE: TX3DFieldOrEvent;",
        "begin",
        "  Result := False;",
        "  if Node = nil then Exit;",
        "  FOE := Node.FieldOrEvent(FieldName);",
        "  if FOE is TSFBool then Result := TSFBool(FOE).Value;",
        "end;",
        ""
      ]
    },
    GetNodeInt: {
      decl: "function GetNodeInt(const Node: TX3DNode; const FieldName: String): Int32;",
      impl: [
        `function ${className}.GetNodeInt(const Node: TX3DNode; const FieldName: String): Int32;`,
        "var",
        "  FOE: TX3DFieldOrEvent;",
        "begin",
        "  Result := 0;",
        "  if Node = nil then Exit;",
        "  FOE := Node.FieldOrEvent(FieldName);",
        "  if FOE is TSFInt32 then Result := TSFInt32(FOE).Value;",
        "end;",
        ""
      ]
    },
    GetNodeString: {
      decl: "function GetNodeString(const Node: TX3DNode; const FieldName: String): String;",
      impl: [
        `function ${className}.GetNodeString(const Node: TX3DNode; const FieldName: String): String;`,
        "var",
        "  FOE: TX3DFieldOrEvent;",
        "begin",
        "  Result := '';",
        "  if Node = nil then Exit;",
        "  FOE := Node.FieldOrEvent(FieldName);",
        "  if FOE is TSFString then Result := TSFString(FOE).Value;",
        "end;",
        ""
      ]
    },
    GetNodeVec2: {
      decl: "function GetNodeVec2(const Node: TX3DNode; const FieldName: String): TVector2;",
      impl: [
        `function ${className}.GetNodeVec2(const Node: TX3DNode; const FieldName: String): TVector2;`,
        "var",
        "  FOE: TX3DFieldOrEvent;",
        "begin",
        "  Result := Vector2(0, 0);",
        "  if Node = nil then Exit;",
        "  FOE := Node.FieldOrEvent(FieldName);",
        "  if FOE is TSFVec2f then Result := TSFVec2f(FOE).Value;",
        "end;",
        ""
      ]
    },
    GetNodeVec3: {
      decl: "function GetNodeVec3(const Node: TX3DNode; const FieldName: String): TVector3;",
      impl: [
        `function ${className}.GetNodeVec3(const Node: TX3DNode; const FieldName: String): TVector3;`,
        "var",
        "  FOE: TX3DFieldOrEvent;",
        "begin",
        "  Result := Vector3(0, 0, 0);",
        "  if Node = nil then Exit;",
        "  FOE := Node.FieldOrEvent(FieldName);",
        "  if FOE is TSFVec3f then Result := TSFVec3f(FOE).Value",
        "  else if FOE is TSFColor then Result := TSFColor(FOE).Value;",
        "end;",
        ""
      ]
    },
    GetNodeVec4: {
      decl: "function GetNodeVec4(const Node: TX3DNode; const FieldName: String): TVector4;",
      impl: [
        `function ${className}.GetNodeVec4(const Node: TX3DNode; const FieldName: String): TVector4;`,
        "var",
        "  FOE: TX3DFieldOrEvent;",
        "begin",
        "  Result := Vector4(0, 0, 1, 0);",
        "  if Node = nil then Exit;",
        "  FOE := Node.FieldOrEvent(FieldName);",
        "  if FOE is TSFVec4f then Result := TSFVec4f(FOE).Value",
        "  else if FOE is TSFRotation then Result := TSFRotation(FOE).Value",
        "  else if FOE is TSFColorRGBA then Result := TSFColorRGBA(FOE).Value;",
        "end;",
        ""
      ]
    },
    GetNodeSFNode: {
      decl: "function GetNodeSFNode(const Node: TX3DNode; const FieldName: String): TX3DNode;",
      impl: [
        `function ${className}.GetNodeSFNode(const Node: TX3DNode; const FieldName: String): TX3DNode;`,
        "var",
        "  FOE: TX3DFieldOrEvent;",
        "begin",
        "  Result := nil;",
        "  if Node = nil then Exit;",
        "  FOE := Node.FieldOrEvent(FieldName);",
        "  if FOE is TSFNode then Result := TSFNode(FOE).Value;",
        "end;",
        ""
      ]
    },
    GetNodeMFFloat: makeMFGetter("GetNodeMFFloat", "array of Single", mfFloatArrType, "TMFFloat"),
    GetNodeMFDouble: makeMFGetter("GetNodeMFDouble", "array of Double", mfDoubleArrType, "TMFDouble"),
    GetNodeMFInt32: makeMFGetter("GetNodeMFInt32", "array of Int32", mfInt32ArrType, "TMFInt32"),
    GetNodeMFBool: makeMFGetter("GetNodeMFBool", "array of Boolean", mfBoolArrType, "TMFBool"),
    GetNodeMFString: makeMFGetter("GetNodeMFString", "array of String", mfStringArrType, "TMFString"),
    GetNodeMFVec2: makeMFGetter("GetNodeMFVec2", "array of TVector2", mfVec2ArrType, "TMFVec2f"),
    GetNodeMFVec3: makeMFGetter("GetNodeMFVec3", "array of TVector3", mfVec3ArrType, "TMFVec3f"),
    GetNodeMFVec4: makeMFGetter("GetNodeMFVec4", "array of TVector4", mfVec4ArrType, "TMFVec4f"),
    GetNodeMFNode: {
      usesArrayType: "array of TX3DNode",
      decl: `function GetNodeMFNode(const Node: TX3DNode; const FieldName: String): ${mfNodeArrType};`,
      impl: [
        `function ${className}.GetNodeMFNode(const Node: TX3DNode; const FieldName: String): ${mfNodeArrType};`,
        "var",
        "  FOE: TX3DFieldOrEvent;",
        "  _i: Integer;",
        "begin",
        "  Result := nil;",
        "  if Node = nil then Exit;",
        "  FOE := Node.FieldOrEvent(FieldName);",
        "  if FOE is TMFNode then",
        "  begin",
        "    SetLength(Result, TMFNode(FOE).Count);",
        "    for _i := 0 to TMFNode(FOE).Count - 1 do",
        "      Result[_i] := TMFNode(FOE)[_i];",
        "  end;",
        "end;",
        ""
      ]
    },
    FieldToMFFloat: makeFieldToMF("FieldToMFFloat", "array of Single", mfFloatArrType, "TMFFloat"),
    FieldToMFDouble: makeFieldToMF("FieldToMFDouble", "array of Double", mfDoubleArrType, "TMFDouble"),
    FieldToMFInt32: makeFieldToMF("FieldToMFInt32", "array of Int32", mfInt32ArrType, "TMFInt32"),
    FieldToMFBool: makeFieldToMF("FieldToMFBool", "array of Boolean", mfBoolArrType, "TMFBool"),
    FieldToMFString: makeFieldToMF("FieldToMFString", "array of String", mfStringArrType, "TMFString"),
    FieldToMFVec2: makeFieldToMF("FieldToMFVec2", "array of TVector2", mfVec2ArrType, "TMFVec2f"),
    FieldToMFVec3: makeFieldToMF("FieldToMFVec3", "array of TVector3", mfVec3ArrType, "TMFVec3f"),
    FieldToMFVec4: makeFieldToMF("FieldToMFVec4", "array of TVector4", mfVec4ArrType, "TMFVec4f"),
    FieldToMFNode: {
      usesArrayType: "array of TX3DNode",
      decl: `function FieldToMFNode(const Field: TX3DField): ${mfNodeArrType};`,
      impl: [
        `function ${className}.FieldToMFNode(const Field: TX3DField): ${mfNodeArrType};`,
        "var",
        "  _i: Integer;",
        "begin",
        "  Result := nil;",
        "  if Field is TMFNode then",
        "  begin",
        "    SetLength(Result, TMFNode(Field).Count);",
        "    for _i := 0 to TMFNode(Field).Count - 1 do",
        "      Result[_i] := TMFNode(Field)[_i];",
        "  end;",
        "end;",
        ""
      ]
    },
    GetNodeMFNodeItem: {
      decl: "function GetNodeMFNodeItem(const Node: TX3DNode; const FieldName: String; const Idx: Integer): TX3DNode;",
      impl: [
        `function ${className}.GetNodeMFNodeItem(const Node: TX3DNode; const FieldName: String; const Idx: Integer): TX3DNode;`,
        "var",
        "  FOE: TX3DFieldOrEvent;",
        "begin",
        "  Result := nil;",
        "  if Node = nil then Exit;",
        "  FOE := Node.FieldOrEvent(FieldName);",
        "  if (FOE is TMFNode) and (Idx >= 0) and (Idx < TMFNode(FOE).Count) then",
        "    Result := TMFNode(FOE)[Idx];",
        "end;",
        ""
      ]
    },
    GetNodeMFFloatItem: makeMFItemGetter("GetNodeMFFloatItem", "Single", "0.0", "TMFFloat"),
    GetNodeMFInt32Item: makeMFItemGetter("GetNodeMFInt32Item", "Int32", "0", "TMFInt32"),
    GetNodeMFBoolItem: makeMFItemGetter("GetNodeMFBoolItem", "Boolean", "False", "TMFBool"),
    GetNodeMFStringItem: makeMFItemGetter("GetNodeMFStringItem", "String", "''", "TMFString"),
    GetNodeMFVec2Item: makeMFItemGetter("GetNodeMFVec2Item", "TVector2", "Vector2(0, 0)", "TMFVec2f"),
    GetNodeMFVec3Item: makeMFItemGetter("GetNodeMFVec3Item", "TVector3", "Vector3(0, 0, 0)", "TMFVec3f"),
    GetNodeMFVec4Item: makeMFItemGetter("GetNodeMFVec4Item", "TVector4", "Vector4(0, 0, 1, 0)", "TMFVec4f"),
    RotationBetweenVectors: {
      decl: "function RotationBetweenVectors(const V1, V2: TVector3): TVector4;",
      impl: [
        `function ${className}.RotationBetweenVectors(const V1, V2: TVector3): TVector4;`,
        "var",
        "  N1, N2, Axis: TVector3;",
        "  D, Angle: Single;",
        "begin",
        "  if V1.IsZero or V2.IsZero then",
        "  begin",
        "    Result := Vector4(0, 0, 1, 0);",
        "    Exit;",
        "  end;",
        "  N1 := V1.Normalize;",
        "  N2 := V2.Normalize;",
        "  D := Min(1.0, Max(-1.0, TVector3.DotProduct(N1, N2)));",
        "  Angle := ArcCos(D);",
        "  Axis := TVector3.CrossProduct(N1, N2);",
        "  if Axis.IsZero then",
        "  begin",
        "    if Abs(N1.X) < 0.9 then Axis := TVector3.CrossProduct(N1, Vector3(1, 0, 0))",
        "    else Axis := TVector3.CrossProduct(N1, Vector3(0, 1, 0));",
        "  end;",
        "  Axis := Axis.Normalize;",
        "  Result := Vector4(Axis, Angle);",
        "end;",
        ""
      ]
    },
    InvertRotation: {
      decl: "function InvertRotation(const R: TVector4): TVector4;",
      impl: [
        `function ${className}.InvertRotation(const R: TVector4): TVector4;`,
        "begin",
        "  Result := Vector4(R.X, R.Y, R.Z, -R.W);",
        "end;",
        ""
      ]
    },
    MultiplyRotation: {
      decl: "function MultiplyRotation(const R1, R2: TVector4): TVector4;",
      impl: [
        `function ${className}.MultiplyRotation(const R1, R2: TVector4): TVector4;`,
        "var",
        "  A1, A2: TVector3;",
        "  S1, C1, S2, C2: Single;",
        "  Q1X, Q1Y, Q1Z, Q1W, Q2X, Q2Y, Q2Z, Q2W: Single;",
        "  RX, RY, RZ, RW, Len, Den: Single;",
        "begin",
        "  A1 := Vector3(R1.X, R1.Y, R1.Z);",
        "  if A1.IsZero then A1 := Vector3(0, 0, 1) else A1 := A1.Normalize;",
        "  S1 := Sin(R1.W * 0.5); C1 := Cos(R1.W * 0.5);",
        "  Q1X := A1.X * S1; Q1Y := A1.Y * S1; Q1Z := A1.Z * S1; Q1W := C1;",
        "  A2 := Vector3(R2.X, R2.Y, R2.Z);",
        "  if A2.IsZero then A2 := Vector3(0, 0, 1) else A2 := A2.Normalize;",
        "  S2 := Sin(R2.W * 0.5); C2 := Cos(R2.W * 0.5);",
        "  Q2X := A2.X * S2; Q2Y := A2.Y * S2; Q2Z := A2.Z * S2; Q2W := C2;",
        "  RX := Q1W * Q2X + Q1X * Q2W + Q1Y * Q2Z - Q1Z * Q2Y;",
        "  RY := Q1W * Q2Y - Q1X * Q2Z + Q1Y * Q2W + Q1Z * Q2X;",
        "  RZ := Q1W * Q2Z + Q1X * Q2Y - Q1Y * Q2X + Q1Z * Q2W;",
        "  RW := Q1W * Q2W - Q1X * Q2X - Q1Y * Q2Y - Q1Z * Q2Z;",
        "  Len := Sqrt(RX * RX + RY * RY + RZ * RZ + RW * RW);",
        "  if Len > 0 then begin RX := RX / Len; RY := RY / Len; RZ := RZ / Len; RW := RW / Len; end;",
        "  Den := Sqrt(Max(0.0, 1.0 - RW * RW));",
        "  if Den < 0.0001 then",
        "    Result := Vector4(0, 0, 1, 0)",
        "  else",
        "    Result := Vector4(RX / Den, RY / Den, RZ / Den, 2.0 * ArcCos(Min(1.0, Max(-1.0, RW))));",
        "end;",
        ""
      ]
    },
    RotateVec3: {
      decl: "function RotateVec3(const R: TVector4; const V: TVector3): TVector3;",
      impl: [
        `function ${className}.RotateVec3(const R: TVector4; const V: TVector3): TVector3;`,
        "var",
        "  Axis: TVector3;",
        "  C, S: Single;",
        "begin",
        "  Axis := Vector3(R.X, R.Y, R.Z);",
        "  if Axis.IsZero or (R.W = 0) then",
        "  begin",
        "    Result := V;",
        "    Exit;",
        "  end;",
        "  Axis := Axis.Normalize;",
        "  C := Cos(R.W);",
        "  S := Sin(R.W);",
        "  Result := V * C + TVector3.CrossProduct(Axis, V) * S + Axis * (TVector3.DotProduct(Axis, V) * (1.0 - C));",
        "end;",
        ""
      ]
    },
    SlerpRotation: {
      decl: "function SlerpRotation(const R1, R2: TVector4; const T: Single): TVector4;",
      impl: [
        `function ${className}.SlerpRotation(const R1, R2: TVector4; const T: Single): TVector4;`,
        "var",
        "  A1, A2: TVector3;",
        "  S1, C1, S2, C2: Single;",
        "  Q1X, Q1Y, Q1Z, Q1W, Q2X, Q2Y, Q2Z, Q2W: Single;",
        "  Dot, HalfTheta, SinHalf, RA, RB: Single;",
        "  RX, RY, RZ, RW, Len, Den: Single;",
        "begin",
        "  A1 := Vector3(R1.X, R1.Y, R1.Z);",
        "  if A1.IsZero then A1 := Vector3(0, 0, 1) else A1 := A1.Normalize;",
        "  S1 := Sin(R1.W * 0.5); C1 := Cos(R1.W * 0.5);",
        "  Q1X := A1.X * S1; Q1Y := A1.Y * S1; Q1Z := A1.Z * S1; Q1W := C1;",
        "  A2 := Vector3(R2.X, R2.Y, R2.Z);",
        "  if A2.IsZero then A2 := Vector3(0, 0, 1) else A2 := A2.Normalize;",
        "  S2 := Sin(R2.W * 0.5); C2 := Cos(R2.W * 0.5);",
        "  Q2X := A2.X * S2; Q2Y := A2.Y * S2; Q2Z := A2.Z * S2; Q2W := C2;",
        "  Dot := Q1X * Q2X + Q1Y * Q2Y + Q1Z * Q2Z + Q1W * Q2W;",
        "  if Dot < 0 then",
        "  begin",
        "    Q2X := -Q2X; Q2Y := -Q2Y; Q2Z := -Q2Z; Q2W := -Q2W;",
        "    Dot := -Dot;",
        "  end;",
        "  if Dot > 0.9995 then",
        "  begin",
        "    RX := Q1X + T * (Q2X - Q1X);",
        "    RY := Q1Y + T * (Q2Y - Q1Y);",
        "    RZ := Q1Z + T * (Q2Z - Q1Z);",
        "    RW := Q1W + T * (Q2W - Q1W);",
        "  end",
        "  else",
        "  begin",
        "    HalfTheta := ArcCos(Min(1.0, Max(-1.0, Dot)));",
        "    SinHalf := Sqrt(Max(0.0, 1.0 - Dot * Dot));",
        "    if SinHalf < 0.0001 then",
        "    begin",
        "      RA := 0.5; RB := 0.5;",
        "    end",
        "    else",
        "    begin",
        "      RA := Sin((1.0 - T) * HalfTheta) / SinHalf;",
        "      RB := Sin(T * HalfTheta) / SinHalf;",
        "    end;",
        "    RX := Q1X * RA + Q2X * RB;",
        "    RY := Q1Y * RA + Q2Y * RB;",
        "    RZ := Q1Z * RA + Q2Z * RB;",
        "    RW := Q1W * RA + Q2W * RB;",
        "  end;",
        "  Len := Sqrt(RX * RX + RY * RY + RZ * RZ + RW * RW);",
        "  if Len > 0 then begin RX := RX / Len; RY := RY / Len; RZ := RZ / Len; RW := RW / Len; end;",
        "  Den := Sqrt(Max(0.0, 1.0 - RW * RW));",
        "  if Den < 0.0001 then",
        "    Result := Vector4(0, 0, 1, 0)",
        "  else",
        "    Result := Vector4(RX / Den, RY / Den, RZ / Den, 2.0 * ArcCos(Min(1.0, Max(-1.0, RW))));",
        "end;",
        ""
      ]
    },
    CoalesceNode: {
      decl: "function CoalesceNode(const A, B: TX3DNode): TX3DNode;",
      impl: [
        `function ${className}.CoalesceNode(const A, B: TX3DNode): TX3DNode;`,
        "begin",
        "  if A <> nil then Result := A else Result := B;",
        "end;",
        ""
      ]
    },
    CoalesceString: {
      decl: "function CoalesceString(const A, B: String): String;",
      impl: [
        `function ${className}.CoalesceString(const A, B: String): String;`,
        "begin",
        "  if A <> '' then Result := A else Result := B;",
        "end;",
        ""
      ]
    },
    CoalesceInt: {
      decl: "function CoalesceInt(const A, B: Integer): Integer;",
      impl: [
        `function ${className}.CoalesceInt(const A, B: Integer): Integer;`,
        "begin",
        "  if A <> 0 then Result := A else Result := B;",
        "end;",
        ""
      ]
    },
    CoalesceFloat: {
      decl: "function CoalesceFloat(const A, B: Double): Double;",
      impl: [
        `function ${className}.CoalesceFloat(const A, B: Double): Double;`,
        "begin",
        "  if A <> 0 then Result := A else Result := B;",
        "end;",
        ""
      ]
    },
    NodeToStr: {
      decl: "function NodeToStr(const Node: TX3DNode): String;",
      impl: [
        `function ${className}.NodeToStr(const Node: TX3DNode): String;`,
        "begin",
        "  if Node = nil then Result := 'nil' else Result := Node.X3DName;",
        "end;",
        ""
      ]
    },
    NodeToXmlString: {
      decl: "function NodeToXmlString(const Node: TX3DNode): String;",
      impl: [
        `function ${className}.NodeToXmlString(const Node: TX3DNode): String;`,
        "var",
        "  TempRoot: TX3DRootNode;",
        "  Cloned: TX3DNode;",
        "  Mem: TStringStream;",
        "  FullXml, AfterScene: String;",
        "  PScene, PClose, PEnd: Integer;",
        "begin",
        "  Result := '';",
        "  if Node = nil then Exit;",
        "  Mem := TStringStream.Create('');",
        "  try",
        "    if Node is TX3DRootNode then",
        "    begin",
        "      SaveNode(TX3DRootNode(Node), Mem, 'model/x3d+xml');",
        "      Result := Mem.DataString;",
        "      Exit;",
        "    end;",
        "    TempRoot := TX3DRootNode.Create;",
        "    try",
        "      Cloned := Node.DeepCopy;",
        "      if Cloned is TAbstractChildNode then",
        "        TempRoot.AddChildren(TAbstractChildNode(Cloned))",
        "      else",
        "      begin",
        "        FreeAndNil(Cloned);",
        "        Result := Node.X3DName;",
        "        Exit;",
        "      end;",
        "      SaveNode(TempRoot, Mem, 'model/x3d+xml');",
        "    finally",
        "      FreeAndNil(TempRoot);",
        "    end;",
        "    FullXml := Mem.DataString;",
        "    PScene := Pos('<Scene', FullXml);",
        "    if PScene > 0 then",
        "    begin",
        "      AfterScene := Copy(FullXml, PScene, Length(FullXml) - PScene + 1);",
        "      PClose := Pos('>', AfterScene);",
        "      if (PClose > 1) and (AfterScene[PClose - 1] = '/') then",
        "      begin",
        "        Result := '';",
        "        Exit;",
        "      end;",
        "      if PClose > 0 then",
        "      begin",
        "        AfterScene := Copy(AfterScene, PClose + 1, Length(AfterScene) - PClose);",
        "        PEnd := Pos('</Scene>', AfterScene);",
        "        if PEnd > 0 then",
        "          Result := SysUtils.Trim(Copy(AfterScene, 1, PEnd - 1))",
        "        else",
        "          Result := FullXml;",
        "      end",
        "      else",
        "        Result := FullXml;",
        "    end",
        "    else",
        "      Result := FullXml;",
        "  finally",
        "    FreeAndNil(Mem);",
        "  end;",
        "end;",
        ""
      ]
    },
    JsParseFloat: {
      decl: "function JsParseFloat(const S: String): Single;",
      impl: [
        `function ${className}.JsParseFloat(const S: String): Single;`,
        "var",
        "  T, NumPart: String;",
        "  _i, _n: Integer;",
        "  HasDot, HasExp, HasDigit: Boolean;",
        "  FS: TFormatSettings;",
        "  V: Double;",
        "begin",
        "  T := SysUtils.Trim(S);",
        "  _n := Length(T);",
        "  _i := 1;",
        "  HasDot := False; HasExp := False; HasDigit := False;",
        "  if (_i <= _n) and ((T[_i] = '+') or (T[_i] = '-')) then Inc(_i);",
        "  while _i <= _n do",
        "  begin",
        "    if (T[_i] >= '0') and (T[_i] <= '9') then",
        "    begin",
        "      HasDigit := True;",
        "      Inc(_i);",
        "    end",
        "    else if (T[_i] = '.') and not HasDot and not HasExp then",
        "    begin",
        "      HasDot := True;",
        "      Inc(_i);",
        "    end",
        "    else if ((T[_i] = 'e') or (T[_i] = 'E')) and HasDigit and not HasExp then",
        "    begin",
        "      HasExp := True;",
        "      Inc(_i);",
        "      if (_i <= _n) and ((T[_i] = '+') or (T[_i] = '-')) then Inc(_i);",
        "    end",
        "    else",
        "      Break;",
        "  end;",
        "  if not HasDigit then",
        "  begin",
        "    Result := NaN;",
        "    Exit;",
        "  end;",
        "  NumPart := System.Copy(T, 1, _i - 1);",
        "  FillChar(FS, SizeOf(FS), 0);",
        "  FS.DecimalSeparator := '.';",
        "  if TryStrToFloat(NumPart, V, FS) then",
        "    Result := V",
        "  else",
        "    Result := NaN;",
        "end;",
        ""
      ]
    },
    JsToFixed: {
      decl: "function JsToFixed(const V: Double; const Digits: Integer): String;",
      impl: [
        `function ${className}.JsToFixed(const V: Double; const Digits: Integer): String;`,
        "var",
        "  FS: TFormatSettings;",
        "  D: Integer;",
        "begin",
        "  D := Max(0, Min(20, Digits));",
        "  FillChar(FS, SizeOf(FS), 0);",
        "  FS.DecimalSeparator := '.';",
        "  Result := FloatToStrF(V, ffFixed, 18, D, FS);",
        "end;",
        ""
      ]
    },
    JsSplit: {
      usesArrayType: "array of String",
      decl: `function JsSplit(const S, Sep: String): ${mfStringArrType};`,
      impl: [
        `function ${className}.JsSplit(const S, Sep: String): ${mfStringArrType};`,
        "var",
        "  CurPos, MatchPos, SepLen: Integer;",
        "begin",
        "  Result := nil;",
        "  SepLen := Length(Sep);",
        "  if SepLen = 0 then",
        "  begin",
        "    SetLength(Result, Length(S));",
        "    for CurPos := 1 to Length(S) do",
        "      Result[CurPos - 1] := S[CurPos];",
        "    Exit;",
        "  end;",
        "  CurPos := 1;",
        "  while True do",
        "  begin",
        "    MatchPos := Pos(Sep, Copy(S, CurPos, Length(S) - CurPos + 1));",
        "    SetLength(Result, Length(Result) + 1);",
        "    if MatchPos = 0 then",
        "    begin",
        "      Result[High(Result)] := Copy(S, CurPos, Length(S) - CurPos + 1);",
        "      Break;",
        "    end;",
        "    Result[High(Result)] := Copy(S, CurPos, MatchPos - 1);",
        "    CurPos := CurPos + MatchPos - 1 + SepLen;",
        "  end;",
        "end;",
        ""
      ]
    },
    JsJoin: {
      decl: "function JsJoin(const Arr: array of String; const Sep: String): String;",
      impl: [
        `function ${className}.JsJoin(const Arr: array of String; const Sep: String): String;`,
        "var",
        "  _i: Integer;",
        "begin",
        "  Result := '';",
        "  for _i := 0 to High(Arr) do",
        "  begin",
        "    if _i > 0 then Result := Result + Sep;",
        "    Result := Result + Arr[_i];",
        "  end;",
        "end;",
        ""
      ]
    },
    JsCharAt: {
      decl: "function JsCharAt(const S: String; const Idx: Integer): String;",
      impl: [
        `function ${className}.JsCharAt(const S: String; const Idx: Integer): String;`,
        "begin",
        "  if (Idx >= 0) and (Idx < Length(S)) then",
        "    Result := S[Idx + 1]",
        "  else",
        "    Result := '';",
        "end;",
        ""
      ]
    },
    JsArrayIndexOfStr: {
      decl: "function JsArrayIndexOf(const Arr: array of String; const Val: String): Integer; overload;",
      impl: [
        `function ${className}.JsArrayIndexOf(const Arr: array of String; const Val: String): Integer;`,
        "var",
        "  _i: Integer;",
        "begin",
        "  for _i := 0 to High(Arr) do",
        "    if Arr[_i] = Val then",
        "    begin",
        "      Result := _i;",
        "      Exit;",
        "    end;",
        "  Result := -1;",
        "end;",
        ""
      ]
    },
    JsArrayIndexOfInt: {
      decl: "function JsArrayIndexOf(const Arr: array of Int32; const Val: Int32): Integer; overload;",
      impl: [
        `function ${className}.JsArrayIndexOf(const Arr: array of Int32; const Val: Int32): Integer;`,
        "var",
        "  _i: Integer;",
        "begin",
        "  for _i := 0 to High(Arr) do",
        "    if Arr[_i] = Val then",
        "    begin",
        "      Result := _i;",
        "      Exit;",
        "    end;",
        "  Result := -1;",
        "end;",
        ""
      ]
    },
    JsArrayIndexOfFloat: {
      decl: "function JsArrayIndexOf(const Arr: array of Single; const Val: Single): Integer; overload;",
      impl: [
        `function ${className}.JsArrayIndexOf(const Arr: array of Single; const Val: Single): Integer;`,
        "var",
        "  _i: Integer;",
        "begin",
        "  for _i := 0 to High(Arr) do",
        "    if Arr[_i] = Val then",
        "    begin",
        "      Result := _i;",
        "      Exit;",
        "    end;",
        "  Result := -1;",
        "end;",
        ""
      ]
    },
    JsArrayIndexOfNode: {
      decl: "function JsArrayIndexOf(const Arr: array of TX3DNode; const Val: TX3DNode): Integer; overload;",
      impl: [
        `function ${className}.JsArrayIndexOf(const Arr: array of TX3DNode; const Val: TX3DNode): Integer;`,
        "var",
        "  _i: Integer;",
        "begin",
        "  for _i := 0 to High(Arr) do",
        "    if Arr[_i] = Val then",
        "    begin",
        "      Result := _i;",
        "      Exit;",
        "    end;",
        "  Result := -1;",
        "end;",
        ""
      ]
    },
    JsRegexExec: {
      usesArrayType: "array of String",
      decl: `function JsRegexExec(const Pattern, Text: String): ${mfStringArrType};`,
      impl: [
        `function ${className}.JsRegexExec(const Pattern, Text: String): ${mfStringArrType};`,
        "var",
        "  GroupStarts, GroupLens: array of Integer;",
        "  PatLen, TxtLen, StartIdx, CapEnd: Integer;",
        "  AnchoredStart: Boolean;",
        "  function MatchHere(var PPos: Integer; const TPos: Integer; out NextTPos: Integer): Boolean;",
        "  var",
        "    SavedP, SavedT, GIdx, SubEnd, RepMin, RepMax, RepCount, CurT, StepT: Integer;",
        "    Ch: Char;",
        "    Negated, MatchedChar: Boolean;",
        "    CStart, CEnd, ScanP: Integer;",
        "    Quant: Char;",
        "    function AtomMatches(const APos, AtT: Integer): Boolean;",
        "    var",
        "      K: Integer;",
        "      A, B: Char;",
        "    begin",
        "      if AtT > TxtLen then begin Result := False; Exit; end;",
        "      Ch := Text[AtT];",
        "      if Pattern[APos] = '.' then begin Result := (Ch <> #10) and (Ch <> #13); Exit; end;",
        "      if Pattern[APos] = '[' then",
        "      begin",
        "        K := APos + 1;",
        "        Negated := (K <= PatLen) and (Pattern[K] = '^');",
        "        if Negated then Inc(K);",
        "        MatchedChar := False;",
        "        while (K <= PatLen) and (Pattern[K] <> ']') do",
        "        begin",
        "          A := Pattern[K];",
        "          if (K + 2 <= PatLen) and (Pattern[K + 1] = '-') and (Pattern[K + 2] <> ']') then",
        "          begin",
        "            B := Pattern[K + 2];",
        "            if (Ch >= A) and (Ch <= B) then MatchedChar := True;",
        "            Inc(K, 3);",
        "          end",
        "          else",
        "          begin",
        "            if Ch = A then MatchedChar := True;",
        "            Inc(K);",
        "          end;",
        "        end;",
        "        Result := MatchedChar xor Negated;",
        "        Exit;",
        "      end;",
        "      if Pattern[APos] = '\\' then",
        "      begin",
        "        if APos + 1 > PatLen then begin Result := False; Exit; end;",
        "        case Pattern[APos + 1] of",
        "          'd': Result := (Ch >= '0') and (Ch <= '9');",
        "          'w': Result := ((Ch >= '0') and (Ch <= '9')) or ((Ch >= 'A') and (Ch <= 'Z')) or ((Ch >= 'a') and (Ch <= 'z')) or (Ch = '_');",
        "          's': Result := (Ch = ' ') or (Ch = #9) or (Ch = #10) or (Ch = #13);",
        "        else",
        "          Result := Ch = Pattern[APos + 1];",
        "        end;",
        "        Exit;",
        "      end;",
        "      Result := Ch = Pattern[APos];",
        "    end;",
        "    function SkipAtom(const APos: Integer): Integer;",
        "    var K: Integer;",
        "    begin",
        "      if Pattern[APos] = '[' then",
        "      begin",
        "        K := APos + 1;",
        "        while (K <= PatLen) and (Pattern[K] <> ']') do Inc(K);",
        "        if K <= PatLen then Inc(K);",
        "        Result := K;",
        "      end",
        "      else if Pattern[APos] = '\\' then",
        "        Result := Min(PatLen + 1, APos + 2)",
        "      else",
        "        Result := APos + 1;",
        "    end;",
        "  begin",
        "    CurT := TPos;",
        "    while PPos <= PatLen do",
        "    begin",
        "      if Pattern[PPos] = ')' then begin Inc(PPos); Break; end;",
        "      if Pattern[PPos] = '$' then",
        "      begin",
        "        if CurT <> TxtLen + 1 then begin Result := False; Exit; end;",
        "        Inc(PPos);",
        "        Continue;",
        "      end;",
        "      if Pattern[PPos] = '(' then",
        "      begin",
        "        GIdx := Length(GroupStarts);",
        "        SetLength(GroupStarts, GIdx + 1);",
        "        SetLength(GroupLens, GIdx + 1);",
        "        GroupStarts[GIdx] := CurT;",
        "        GroupLens[GIdx] := 0;",
        "        Inc(PPos);",
        "        if not MatchHere(PPos, CurT, SubEnd) then begin Result := False; Exit; end;",
        "        GroupLens[GIdx] := SubEnd - CurT;",
        "        CurT := SubEnd;",
        "        Continue;",
        "      end;",
        "      CStart := PPos;",
        "      CEnd := SkipAtom(PPos);",
        "      Quant := #0;",
        "      if (CEnd <= PatLen) and ((Pattern[CEnd] = '*') or (Pattern[CEnd] = '+') or (Pattern[CEnd] = '?')) then",
        "      begin",
        "        Quant := Pattern[CEnd];",
        "        PPos := CEnd + 1;",
        "      end",
        "      else",
        "        PPos := CEnd;",
        "      if Quant = #0 then",
        "      begin",
        "        if not AtomMatches(CStart, CurT) then begin Result := False; Exit; end;",
        "        Inc(CurT);",
        "      end",
        "      else",
        "      begin",
        "        if Quant = '+' then RepMin := 1 else RepMin := 0;",
        "        if Quant = '?' then RepMax := 1 else RepMax := TxtLen - CurT + 1;",
        "        RepCount := 0;",
        "        while (RepCount < RepMax) and AtomMatches(CStart, CurT + RepCount) do Inc(RepCount);",
        "        if RepCount < RepMin then begin Result := False; Exit; end;",
        "        SavedP := PPos;",
        "        while RepCount >= RepMin do",
        "        begin",
        "          ScanP := SavedP;",
        "          SavedT := Length(GroupStarts);",
        "          if MatchHere(ScanP, CurT + RepCount, StepT) then",
        "          begin",
        "            PPos := ScanP;",
        "            NextTPos := StepT;",
        "            Result := True;",
        "            Exit;",
        "          end;",
        "          SetLength(GroupStarts, SavedT);",
        "          SetLength(GroupLens, SavedT);",
        "          Dec(RepCount);",
        "        end;",
        "        Result := False;",
        "        Exit;",
        "      end;",
        "    end;",
        "    NextTPos := CurT;",
        "    Result := True;",
        "  end;",
        "var",
        "  PStart, PWalk, _g: Integer;",
        "begin",
        "  Result := nil;",
        "  PatLen := Length(Pattern);",
        "  TxtLen := Length(Text);",
        "  AnchoredStart := (PatLen > 0) and (Pattern[1] = '^');",
        "  if AnchoredStart then PStart := 2 else PStart := 1;",
        "  for StartIdx := 1 to TxtLen + 1 do",
        "  begin",
        "    if AnchoredStart and (StartIdx > 1) then Break;",
        "    GroupStarts := nil;",
        "    GroupLens := nil;",
        "    PWalk := PStart;",
        "    if MatchHere(PWalk, StartIdx, CapEnd) then",
        "    begin",
        "      SetLength(Result, 1 + Length(GroupStarts));",
        "      Result[0] := Copy(Text, StartIdx, CapEnd - StartIdx);",
        "      for _g := 0 to High(GroupStarts) do",
        "        Result[_g + 1] := Copy(Text, GroupStarts[_g], GroupLens[_g]);",
        "      Exit;",
        "    end;",
        "  end;",
        "end;",
        ""
      ]
    },
    JsNowMs: {
      decl: "function JsNowMs: Double;",
      impl: [
        `function ${className}.JsNowMs: Double;`,
        "begin",
        "  Result := (Now - 25569.0) * 86400000.0;",
        "end;",
        ""
      ]
    }
  };
  const globalHelperTypes = {
    TJsStrNodeMap: {
      typeDecl: [
        `${className}_StrNodePair = record`,
        "  Key: String;",
        "  Val: TX3DNode;",
        "end;",
        `${className}_StrNodeMap = array of ${className}_StrNodePair;`
      ],
      impl: [
        `function JsStrNodeMapGet(const M: ${className}_StrNodeMap; const K: String): TX3DNode; overload;`,
        "var",
        "  _i: Integer;",
        "begin",
        "  for _i := 0 to High(M) do",
        "    if M[_i].Key = K then",
        "    begin",
        "      Result := M[_i].Val;",
        "      Exit;",
        "    end;",
        "  Result := nil;",
        "end;",
        "",
        `procedure JsStrNodeMapSet(var M: ${className}_StrNodeMap; const K: String; const V: TX3DNode); overload;`,
        "var",
        "  _i: Integer;",
        "begin",
        "  for _i := 0 to High(M) do",
        "    if M[_i].Key = K then",
        "    begin",
        "      M[_i].Val := V;",
        "      Exit;",
        "    end;",
        "  SetLength(M, Length(M) + 1);",
        "  M[High(M)].Key := K;",
        "  M[High(M)].Val := V;",
        "end;",
        ""
      ]
    },
    TJsStrDomNodeMap: {
      typeDecl: [
        `${className}_StrDomNodePair = record`,
        "  Key: String;",
        "  Val: TDOMNode;",
        "end;",
        `${className}_StrDomNodeMap = array of ${className}_StrDomNodePair;`
      ],
      impl: [
        `function JsStrDomNodeMapHas(const M: ${className}_StrDomNodeMap; const K: String): Boolean; overload;`,
        "var",
        "  _i: Integer;",
        "begin",
        "  for _i := 0 to High(M) do",
        "    if M[_i].Key = K then",
        "    begin",
        "      Result := True;",
        "      Exit;",
        "    end;",
        "  Result := False;",
        "end;",
        "",
        `function JsStrDomNodeMapGet(const M: ${className}_StrDomNodeMap; const K: String): TDOMNode; overload;`,
        "var",
        "  _i: Integer;",
        "begin",
        "  for _i := 0 to High(M) do",
        "    if M[_i].Key = K then",
        "    begin",
        "      Result := M[_i].Val;",
        "      Exit;",
        "    end;",
        "  Result := nil;",
        "end;",
        "",
        `procedure JsStrDomNodeMapSet(var M: ${className}_StrDomNodeMap; const K: String; const V: TDOMNode); overload;`,
        "var",
        "  _i: Integer;",
        "begin",
        "  for _i := 0 to High(M) do",
        "    if M[_i].Key = K then",
        "    begin",
        "      M[_i].Val := V;",
        "      Exit;",
        "    end;",
        "  SetLength(M, Length(M) + 1);",
        "  M[High(M)].Key := K;",
        "  M[High(M)].Val := V;",
        "end;",
        ""
      ]
    },
    TJsStrIntMap: {
      typeDecl: [
        `${className}_StrIntPair = record`,
        "  Key: String;",
        "  Val: Integer;",
        "end;",
        `${className}_StrIntMap = array of ${className}_StrIntPair;`
      ],
      impl: [
        `function JsStrIntMapHas(const M: ${className}_StrIntMap; const K: String): Boolean; overload;`,
        "var",
        "  _i: Integer;",
        "begin",
        "  for _i := 0 to High(M) do",
        "    if M[_i].Key = K then",
        "    begin",
        "      Result := True;",
        "      Exit;",
        "    end;",
        "  Result := False;",
        "end;",
        "",
        `function JsStrIntMapGet(const M: ${className}_StrIntMap; const K: String): Integer; overload;`,
        "var",
        "  _i: Integer;",
        "begin",
        "  for _i := 0 to High(M) do",
        "    if M[_i].Key = K then",
        "    begin",
        "      Result := M[_i].Val;",
        "      Exit;",
        "    end;",
        "  Result := 0;",
        "end;",
        "",
        `procedure JsStrIntMapSet(var M: ${className}_StrIntMap; const K: String; const V: Integer); overload;`,
        "var",
        "  _i: Integer;",
        "begin",
        "  for _i := 0 to High(M) do",
        "    if M[_i].Key = K then",
        "    begin",
        "      M[_i].Val := V;",
        "      Exit;",
        "    end;",
        "  SetLength(M, Length(M) + 1);",
        "  M[High(M)].Key := K;",
        "  M[High(M)].Val := V;",
        "end;",
        ""
      ]
    },
    TJsIntBoolMap: {
      typeDecl: [
        `${className}_IntBoolPair = record`,
        "  Key: Integer;",
        "  Val: Boolean;",
        "end;",
        `${className}_IntBoolMap = array of ${className}_IntBoolPair;`
      ],
      impl: [
        `function JsIntBoolMapGet(const M: ${className}_IntBoolMap; const K: Integer): Boolean; overload;`,
        "var",
        "  _i: Integer;",
        "begin",
        "  for _i := 0 to High(M) do",
        "    if M[_i].Key = K then",
        "    begin",
        "      Result := M[_i].Val;",
        "      Exit;",
        "    end;",
        "  Result := False;",
        "end;",
        "",
        `procedure JsIntBoolMapSet(var M: ${className}_IntBoolMap; const K: Integer; const V: Boolean); overload;`,
        "var",
        "  _i: Integer;",
        "begin",
        "  for _i := 0 to High(M) do",
        "    if M[_i].Key = K then",
        "    begin",
        "      M[_i].Val := V;",
        "      Exit;",
        "    end;",
        "  SetLength(M, Length(M) + 1);",
        "  M[High(M)].Key := K;",
        "  M[High(M)].Val := V;",
        "end;",
        ""
      ]
    }
  };
  const vectorComponentDecls = [
    "function GetVectorComponent(const V: TVector2; const I: Integer): Single; overload;",
    "function GetVectorComponent(const V: TVector3; const I: Integer): Single; overload;",
    "function GetVectorComponent(const V: TVector4; const I: Integer): Single; overload;",
    "function GetVectorComponent(const V: TVector2Double; const I: Integer): Double; overload;",
    "function GetVectorComponent(const V: TVector3Double; const I: Integer): Double; overload;",
    "function GetVectorComponent(const V: TVector4Double; const I: Integer): Double; overload;",
    "procedure SetVectorComponent(var V: TVector2; const I: Integer; const Value: Single); overload;",
    "procedure SetVectorComponent(var V: TVector3; const I: Integer; const Value: Single); overload;",
    "procedure SetVectorComponent(var V: TVector4; const I: Integer; const Value: Single); overload;",
    "procedure SetVectorComponent(var V: TVector2Double; const I: Integer; const Value: Double); overload;",
    "procedure SetVectorComponent(var V: TVector3Double; const I: Integer; const Value: Double); overload;",
    "procedure SetVectorComponent(var V: TVector4Double; const I: Integer; const Value: Double); overload;"
  ];
  const vectorComponentImpls = [
    `function ${className}.GetVectorComponent(const V: TVector2; const I: Integer): Single;`,
    "begin case I of 0: Result := V.X; 1: Result := V.Y; else raise ERangeError.Create('TVector2 component index'); end; end;",
    `function ${className}.GetVectorComponent(const V: TVector3; const I: Integer): Single;`,
    "begin case I of 0: Result := V.X; 1: Result := V.Y; 2: Result := V.Z; else raise ERangeError.Create('TVector3 component index'); end; end;",
    `function ${className}.GetVectorComponent(const V: TVector4; const I: Integer): Single;`,
    "begin case I of 0: Result := V.X; 1: Result := V.Y; 2: Result := V.Z; 3: Result := V.W; else raise ERangeError.Create('TVector4 component index'); end; end;",
    `function ${className}.GetVectorComponent(const V: TVector2Double; const I: Integer): Double;`,
    "begin case I of 0: Result := V.X; 1: Result := V.Y; else raise ERangeError.Create('TVector2Double component index'); end; end;",
    `function ${className}.GetVectorComponent(const V: TVector3Double; const I: Integer): Double;`,
    "begin case I of 0: Result := V.X; 1: Result := V.Y; 2: Result := V.Z; else raise ERangeError.Create('TVector3Double component index'); end; end;",
    `function ${className}.GetVectorComponent(const V: TVector4Double; const I: Integer): Double;`,
    "begin case I of 0: Result := V.X; 1: Result := V.Y; 2: Result := V.Z; 3: Result := V.W; else raise ERangeError.Create('TVector4Double component index'); end; end;",
    `procedure ${className}.SetVectorComponent(var V: TVector2; const I: Integer; const Value: Single);`,
    "begin case I of 0: V.X := Value; 1: V.Y := Value; else raise ERangeError.Create('TVector2 component index'); end; end;",
    `procedure ${className}.SetVectorComponent(var V: TVector3; const I: Integer; const Value: Single);`,
    "begin case I of 0: V.X := Value; 1: V.Y := Value; 2: V.Z := Value; else raise ERangeError.Create('TVector3 component index'); end; end;",
    `procedure ${className}.SetVectorComponent(var V: TVector4; const I: Integer; const Value: Single);`,
    "begin case I of 0: V.X := Value; 1: V.Y := Value; 2: V.Z := Value; 3: V.W := Value; else raise ERangeError.Create('TVector4 component index'); end; end;",
    `procedure ${className}.SetVectorComponent(var V: TVector2Double; const I: Integer; const Value: Double);`,
    "begin case I of 0: V.X := Value; 1: V.Y := Value; else raise ERangeError.Create('TVector2Double component index'); end; end;",
    `procedure ${className}.SetVectorComponent(var V: TVector3Double; const I: Integer; const Value: Double);`,
    "begin case I of 0: V.X := Value; 1: V.Y := Value; 2: V.Z := Value; else raise ERangeError.Create('TVector3Double component index'); end; end;",
    `procedure ${className}.SetVectorComponent(var V: TVector4Double; const I: Integer; const Value: Double);`,
    "begin case I of 0: V.X := Value; 1: V.Y := Value; 2: V.Z := Value; 3: V.W := Value; else raise ERangeError.Create('TVector4Double component index'); end; end;",
    ""
  ];
  Object.assign(sendHelperDefs, buildDomHelperDefs(className, mfDeclTypeMap));
  return { sendHelperDefs, globalHelperTypes, vectorComponentDecls, vectorComponentImpls };
}
function buildDomHelperDefs(className, mfDeclTypeMap) {
  const arrT = mfDeclTypeMap["array of TDOMNode"];
  const defs = {};
  const add = (name, decl, body, extra = {}) => {
    const header = decl.replace(/^(function|procedure) /, `$1 ${className}.`);
    defs[name] = { decl, impl: [header, ...body, ""], ...extra };
  };
  const isEl = "N is TDOMElement";
  add("JsDomParse", "function JsDomParse(const Text: String): TDOMNode;", [
    "var",
    "  Doc: TXMLDocument;",
    "  Stream: TStringStream;",
    "  Root: TDOMElement;",
    "begin",
    "  Doc := nil;",
    "  Stream := TStringStream.Create(Text);",
    "  try",
    "    try",
    "      ReadXMLFile(Doc, Stream);",
    "    except",
    "      on E: Exception do",
    "      begin",
    "        FreeAndNil(Doc);",
    "        Doc := TXMLDocument.Create;",
    "        Root := Doc.CreateElement('parsererror');",
    "        Doc.AppendChild(Root);",
    "        Root.AppendChild(Doc.CreateTextNode(StringToUtf16(E.Message)));",
    "      end;",
    "    end;",
    "  finally",
    "    FreeAndNil(Stream);",
    "  end;",
    "  SetLength(FJsDomDocs, Length(FJsDomDocs) + 1);",
    "  FJsDomDocs[High(FJsDomDocs)] := Doc;",
    "  Result := Doc;",
    "end;"
  ]);
  add("JsDomFreeAll", "procedure JsDomFreeAll;", [
    "var",
    "  I: Integer;",
    "begin",
    "  for I := 0 to High(FJsDomDocs) do",
    "    FreeAndNil(FJsDomDocs[I]);",
    "  FJsDomDocs := nil;",
    "end;"
  ]);
  add("JsDomSerialize", "function JsDomSerialize(const N: TDOMNode): String;", [
    "var",
    "  Stream: TStringStream;",
    "  Target: TDOMNode;",
    "  PDeclEnd: Integer;",
    "begin",
    "  Result := '';",
    "  if N = nil then Exit;",
    "  Target := N;",
    "  if N is TDOMDocument then Target := TDOMDocument(N).DocumentElement;",
    "  if Target = nil then Exit;",
    "  Stream := TStringStream.Create('');",
    "  try",
    "    WriteXML(Target, Stream);",
    "    Result := SysUtils.Trim(Stream.DataString);",
    "    if Pos('<?xml', Result) = 1 then",
    "    begin",
    "      PDeclEnd := Pos('?>', Result);",
    "      if PDeclEnd > 0 then",
    "        Result := SysUtils.Trim(Copy(Result, PDeclEnd + 2, Length(Result) - PDeclEnd - 1));",
    "    end;",
    "  finally",
    "    FreeAndNil(Stream);",
    "  end;",
    "end;"
  ]);
  add("JsDomNodeName", "function JsDomNodeName(const N: TDOMNode): String;", [
    "begin",
    "  if N = nil then Result := '' else Result := N.NodeName8;",
    "end;"
  ]);
  add("JsDomNodeValue", "function JsDomNodeValue(const N: TDOMNode): String;", [
    "begin",
    "  if N = nil then Result := '' else Result := N.GetNodeValue8;",
    "end;"
  ]);
  add("JsDomSetNodeValue", "procedure JsDomSetNodeValue(const N: TDOMNode; const V: String);", [
    "begin",
    "  if N <> nil then N.SetNodeValue8(V);",
    "end;"
  ]);
  add("JsDomTextContent", "function JsDomTextContent(const N: TDOMNode): String;", [
    "begin",
    "  if N = nil then Result := '' else Result := Utf16ToString(N.TextContent);",
    "end;"
  ]);
  add("JsDomSetTextContent", "procedure JsDomSetTextContent(const N: TDOMNode; const V: String);", [
    "begin",
    "  if N <> nil then N.TextContent := StringToUtf16(V);",
    "end;"
  ]);
  add("JsDomNodeType", "function JsDomNodeType(const N: TDOMNode): Integer;", [
    "begin",
    "  if N = nil then Result := 0 else Result := N.NodeType;",
    "end;"
  ]);
  add("JsDomDocumentElement", "function JsDomDocumentElement(const N: TDOMNode): TDOMNode;", [
    "begin",
    "  Result := nil;",
    "  if N is TDOMDocument then Result := TDOMDocument(N).DocumentElement",
    "  else if N <> nil then Result := N.OwnerDocument.DocumentElement;",
    "end;"
  ]);
  add("JsDomOwnerDocument", "function JsDomOwnerDocument(const N: TDOMNode): TDOMNode;", [
    "begin",
    "  if N = nil then Result := nil",
    "  else if N is TDOMDocument then Result := nil",
    "  else Result := N.OwnerDocument;",
    "end;"
  ]);
  for (const [nm, prop] of [
    ["JsDomFirstChild", "FirstChild"],
    ["JsDomLastChild", "LastChild"],
    ["JsDomParentNode", "ParentNode"],
    ["JsDomNextSibling", "NextSibling"],
    ["JsDomPreviousSibling", "PreviousSibling"]
  ]) {
    add(nm, `function ${nm}(const N: TDOMNode): TDOMNode;`, [
      "begin",
      `  if N = nil then Result := nil else Result := N.${prop};`,
      "end;"
    ]);
  }
  add("JsDomChildNodes", `function JsDomChildNodes(const N: TDOMNode): ${arrT};`, [
    "var",
    "  L: TDOMNodeList;",
    "  I: Integer;",
    "begin",
    "  Result := nil;",
    "  if N = nil then Exit;",
    "  L := N.ChildNodes;",
    "  SetLength(Result, L.Count);",
    "  for I := 0 to Integer(L.Count) - 1 do Result[I] := L[I];",
    "end;"
  ], { usesArrayType: "array of TDOMNode" });
  add("JsDomChildElements", `function JsDomChildElements(const N: TDOMNode): ${arrT};`, [
    "var",
    "  L: TDOMNodeList;",
    "  I, Cnt: Integer;",
    "begin",
    "  Result := nil;",
    "  if N = nil then Exit;",
    "  L := N.ChildNodes;",
    "  SetLength(Result, L.Count);",
    "  Cnt := 0;",
    "  for I := 0 to Integer(L.Count) - 1 do",
    "    if L[I].NodeType = ELEMENT_NODE then",
    "    begin",
    "      Result[Cnt] := L[I];",
    "      Inc(Cnt);",
    "    end;",
    "  SetLength(Result, Cnt);",
    "end;"
  ], { usesArrayType: "array of TDOMNode" });
  add("JsDomGetAttribute", "function JsDomGetAttribute(const N: TDOMNode; const AttrName: String): String;", [
    "begin",
    `  if ${isEl} then Result := TDOMElement(N).AttributeStringDef(AttrName, '') else Result := '';`,
    "end;"
  ]);
  add("JsDomHasAttribute", "function JsDomHasAttribute(const N: TDOMNode; const AttrName: String): Boolean;", [
    "var",
    "  Dummy: String;",
    "begin",
    `  if ${isEl} then Result := TDOMElement(N).AttributeString(AttrName, Dummy) else Result := False;`,
    "end;"
  ]);
  add("JsDomSetAttribute", "procedure JsDomSetAttribute(const N: TDOMNode; const AttrName, AttrValue: String);", [
    "begin",
    `  if ${isEl} then TDOMElement(N).AttributeSet(AttrName, AttrValue);`,
    "end;"
  ]);
  add("JsDomRemoveAttribute", "procedure JsDomRemoveAttribute(const N: TDOMNode; const AttrName: String);", [
    "begin",
    `  if ${isEl} then TDOMElement(N).RemoveAttribute(StringToUtf16(AttrName));`,
    "end;"
  ]);
  add("JsDomGetElementsByTagName", `function JsDomGetElementsByTagName(const N: TDOMNode; const Tag: String): ${arrT};`, [
    "var",
    "  L: TDOMNodeList;",
    "  I: Integer;",
    "begin",
    "  Result := nil;",
    "  if N is TDOMElement then L := TDOMElement(N).GetElementsByTagName(StringToUtf16(Tag))",
    "  else if N is TDOMDocument then L := TDOMDocument(N).GetElementsByTagName(StringToUtf16(Tag))",
    "  else Exit;",
    "  SetLength(Result, L.Count);",
    "  for I := 0 to Integer(L.Count) - 1 do Result[I] := L[I];",
    "end;"
  ], { usesArrayType: "array of TDOMNode" });
  add("JsDomGetElementById", "function JsDomGetElementById(const N: TDOMNode; const Id: String): TDOMNode;", [
    "begin",
    "  Result := nil;",
    "  if N is TDOMDocument then Result := TDOMDocument(N).GetElementById(StringToUtf16(Id))",
    "  else if N <> nil then Result := N.OwnerDocument.GetElementById(StringToUtf16(Id));",
    "end;"
  ]);
  add("JsDomCreateElement", "function JsDomCreateElement(const N: TDOMNode; const Tag: String): TDOMNode;", [
    "begin",
    "  Result := nil;",
    "  if N is TDOMDocument then Result := TDOMDocument(N).CreateElement(StringToUtf16(Tag))",
    "  else if N <> nil then Result := N.OwnerDocument.CreateElement(StringToUtf16(Tag));",
    "end;"
  ]);
  add("JsDomCreateTextNode", "function JsDomCreateTextNode(const N: TDOMNode; const Text: String): TDOMNode;", [
    "begin",
    "  Result := nil;",
    "  if N is TDOMDocument then Result := TDOMDocument(N).CreateTextNode(StringToUtf16(Text))",
    "  else if N <> nil then Result := N.OwnerDocument.CreateTextNode(StringToUtf16(Text));",
    "end;"
  ]);
  add("JsDomAppendChild", "function JsDomAppendChild(const N, Child: TDOMNode): TDOMNode;", [
    "begin",
    "  Result := nil;",
    "  if (N <> nil) and (Child <> nil) then Result := N.AppendChild(Child);",
    "end;"
  ]);
  add("JsDomRemoveChild", "function JsDomRemoveChild(const N, Child: TDOMNode): TDOMNode;", [
    "begin",
    "  Result := nil;",
    "  if (N <> nil) and (Child <> nil) then Result := N.RemoveChild(Child);",
    "end;"
  ]);
  add("JsDomInsertBefore", "function JsDomInsertBefore(const N, NewChild, RefChild: TDOMNode): TDOMNode;", [
    "begin",
    "  Result := nil;",
    "  if (N <> nil) and (NewChild <> nil) then Result := N.InsertBefore(NewChild, RefChild);",
    "end;"
  ]);
  add("JsDomCloneNode", "function JsDomCloneNode(const N: TDOMNode; const Deep: Boolean): TDOMNode;", [
    "begin",
    "  if N = nil then Result := nil else Result := N.CloneNode(Deep);",
    "end;"
  ]);
  add("JsDomHasChildNodes", "function JsDomHasChildNodes(const N: TDOMNode): Boolean;", [
    "begin",
    "  Result := (N <> nil) and N.HasChildNodes;",
    "end;"
  ]);
  return defs;
}
function buildAudioSpeechTimerHelpers(className, options) {
  const includeConsumeStub = options?.includeConsumeStub !== false;
  const hasSay = options?.hasSay !== false;
  const typeDecls = [
    `${className}_JsTimerKind = (${className}_tkSayLater, ${className}_tkDelayedBeep, ${className}_tkGeneric);`,
    `${className}_JsTimer = record`,
    `  Id: Integer;`,
    `  Kind: ${className}_JsTimerKind;`,
    `  RemainingSec: Single;`,
    `  Msg: String;`,
    `  Freq: Single;`,
    `  Dur: Single;`,
    `  Vol: Single;`,
    `  Pan: Single;`,
    `  WaveType: String;`,
    `end;`,
    `${className}_JsTimerArray = array of ${className}_JsTimer;`,
    `${className}_JsKeyEvent = record`,
    `  Key: String;`,
    `  ShiftKey: Boolean;`,
    `  AltKey: Boolean;`,
    `  CtrlKey: Boolean;`,
    `  MetaKey: Boolean;`,
    `end;`,
    `${className}_JsBeepEvent = procedure(Sender: TObject; const AFreq, ADur: Single; const AType: String; const AVol, APan, ADelay: Single) of object;`,
    `${className}_JsSpeechEvent = procedure(Sender: TObject; const AMsg: String; const ARate: Single) of object;`,
    `${className}_JsStopSpeechEvent = procedure(Sender: TObject) of object;`,
    `${className}_JsSaveTextEvent = procedure(Sender: TObject; const AFName, AText: String) of object;`,
    `${className}_JsApplyImportEvent = procedure(Sender: TObject; const AText, AFName: String) of object;`
  ];
  const fieldDecls = [
    `FMasterGain: Single;`,
    `FTimers: ${className}_JsTimerArray;`,
    `FNextTimerId: Integer;`,
    `FSayTimer: Integer;`,
    `{$ifdef MSWINDOWS}`,
    `FSapiVoice: Variant;`,
    `{$endif}`,
    `FOnBeep: ${className}_JsBeepEvent;`,
    `FOnSpeak: ${className}_JsSpeechEvent;`,
    `FOnStopSpeech: ${className}_JsStopSpeechEvent;`,
    `FOnSaveText: ${className}_JsSaveTextEvent;`,
    `FOnApplyImport: ${className}_JsApplyImportEvent;`
  ];
  const methodDecls = [
    `function JsAudioInit: Boolean;`,
    `procedure JsAudioSetMasterGain(const AGain: Single);`,
    `procedure JsAudioBeep(const AFreq, ADur: Single; const AType: String; const AVol, APan, ADelay: Single);`,
    `procedure JsScheduleBeep(const AFreq, ADur: Single; const AType: String; const AVol, APan, ADelay: Single);`,
    `procedure JsSpeechSpeak(const AMsg: String; const ARate: Single);`,
    `procedure JsSpeechCancel;`,
    `function JsSetTimeout(const AKind: ${className}_JsTimerKind; const AMilliseconds: Single; const AMsg: String = ''): Integer;`,
    `procedure JsClearTimeout(const AId: Integer);`,
    `function JsScheduleSay(const AMsg: String; const AMilliseconds: Single): Integer;`,
    ...includeConsumeStub ? [
      `procedure Consume(const E: TX3DNode); overload;`,
      `procedure Consume(const E: String); overload;`
    ] : [],
    `procedure Update(const SecondsPassed: Single);`,
    `property MasterGain: Single read FMasterGain write JsAudioSetMasterGain;`,
    `property OnBeep: ${className}_JsBeepEvent read FOnBeep write FOnBeep;`,
    `property OnSpeak: ${className}_JsSpeechEvent read FOnSpeak write FOnSpeak;`,
    `property OnStopSpeech: ${className}_JsStopSpeechEvent read FOnStopSpeech write FOnStopSpeech;`,
    `property OnSaveText: ${className}_JsSaveTextEvent read FOnSaveText write FOnSaveText;`,
    `property OnApplyImport: ${className}_JsApplyImportEvent read FOnApplyImport write FOnApplyImport;`
  ];
  const methodImpls = [
    `function ${className}.JsAudioInit: Boolean;`,
    `begin`,
    `  try`,
    `    SoundEngine.Enabled := True;`,
    `    Result := SoundEngine.Enabled;`,
    `  except`,
    `    Result := False;`,
    `  end;`,
    `end;`,
    ``,
    `procedure ${className}.JsAudioSetMasterGain(const AGain: Single);`,
    `begin`,
    `  FMasterGain := AGain;`,
    `end;`,
    ``,
    `procedure ${className}.JsAudioBeep(const AFreq, ADur: Single; const AType: String; const AVol, APan, ADelay: Single);`,
    `const`,
    `  RIFF_HDR: array[0..3] of Byte = ($52, $49, $46, $46);`,
    `  WAVE_HDR: array[0..3] of Byte = ($57, $41, $56, $45);`,
    `  FMT_HDR:  array[0..3] of Byte = ($66, $6D, $74, $20);`,
    `  DATA_HDR: array[0..3] of Byte = ($64, $61, $74, $61);`,
    `var`,
    `  SampleRate, TotalSamples, DataBytes, i: Integer;`,
    `  LeftSample, RightSample: Integer;`,
    `  PeakVol, LeftGain, RightGain, T, Env, Phase, SVal, SampleVal: Single;`,
    `  Attack: Single;`,
    `  Mem: TMemoryStream;`,
    `  Sound: TCastleSound;`,
    `  Playing: TCastlePlayingSound;`,
    `  U16: Word;`,
    `  U32: Cardinal;`,
    `  I16: SmallInt;`,
    `begin`,
    `  if Assigned(FOnBeep) then`,
    `    FOnBeep(Self, AFreq, ADur, AType, AVol, APan, ADelay);`,
    ``,
    `  if FMasterGain <= 0.001 then`,
    `    FMasterGain := 0.6;`,
    `  PeakVol := AVol * FMasterGain;`,
    `  if PeakVol < 0.0 then PeakVol := 0.0 else if PeakVol > 1.0 then PeakVol := 1.0;`,
    `  if (PeakVol <= 0.0001) or (ADur <= 0.001) or (AFreq <= 1.0) then Exit;`,
    ``,
    `  SoundEngine.Enabled := True;`,
    `  SampleRate := 22050;`,
    `  TotalSamples := Round(ADur * Single(SampleRate));`,
    `  if TotalSamples < 1 then TotalSamples := 1;`,
    `  DataBytes := TotalSamples * 4;`,
    ``,
    `  LeftGain := Sqrt(Max(0.0, 0.5 * (1.0 - APan)));`,
    `  RightGain := Sqrt(Max(0.0, 0.5 * (1.0 + APan)));`,
    ``,
    `  Attack := Min(0.008, ADur * 0.2);`,
    ``,
    `  Mem := TMemoryStream.Create;`,
    `  try`,
    `    Mem.WriteBuffer(RIFF_HDR, 4);`,
    `    U32 := 36 + Cardinal(DataBytes);`,
    `    Mem.WriteBuffer(U32, 4);`,
    `    Mem.WriteBuffer(WAVE_HDR, 4);`,
    `    Mem.WriteBuffer(FMT_HDR, 4);`,
    `    U32 := 16;`,
    `    Mem.WriteBuffer(U32, 4);`,
    `    U16 := 1;`,
    `    Mem.WriteBuffer(U16, 2);`,
    `    U16 := 2;`,
    `    Mem.WriteBuffer(U16, 2);`,
    `    U32 := Cardinal(SampleRate);`,
    `    Mem.WriteBuffer(U32, 4);`,
    `    U32 := Cardinal(SampleRate * 4);`,
    `    Mem.WriteBuffer(U32, 4);`,
    `    U16 := 4;`,
    `    Mem.WriteBuffer(U16, 2);`,
    `    U16 := 16;`,
    `    Mem.WriteBuffer(U16, 2);`,
    `    Mem.WriteBuffer(DATA_HDR, 4);`,
    `    U32 := Cardinal(DataBytes);`,
    `    Mem.WriteBuffer(U32, 4);`,
    ``,
    `    for i := 0 to TotalSamples - 1 do`,
    `    begin`,
    `      T := i / Single(SampleRate);`,
    `      if (Attack > 0.0001) and (T < Attack) then`,
    `        Env := T / Attack`,
    `      else if ADur > Attack then`,
    `        Env := Power(0.01, (T - Attack) / (ADur - Attack))`,
    `      else`,
    `        Env := 1.0;`,
    `      if (ADur - T) < 0.002 then`,
    `        Env := Env * Max(0.0, (ADur - T) / 0.002);`,
    ``,
    `      Phase := 2.0 * Pi * AFreq * T;`,
    `      if (AType = 'square') or (AType = 'sq') then`,
    `      begin`,
    `        if Sin(Phase) >= 0.0 then SVal := 1.0 else SVal := -1.0;`,
    `      end`,
    `      else if (AType = 'sawtooth') or (AType = 'saw') then`,
    `      begin`,
    `        SVal := 2.0 * Frac(AFreq * T + 0.5) - 1.0;`,
    `      end`,
    `      else if (AType = 'triangle') or (AType = 'tri') then`,
    `      begin`,
    `        SVal := 2.0 * Abs(2.0 * Frac(AFreq * T + 0.75) - 1.0) - 1.0;`,
    `      end`,
    `      else`,
    `      begin`,
    `        SVal := Sin(Phase);`,
    `      end;`,
    ``,
    `      SampleVal := SVal * PeakVol * Env;`,
    `      LeftSample := Round(SampleVal * LeftGain * 32760.0);`,
    `      RightSample := Round(SampleVal * RightGain * 32760.0);`,
    `      if LeftSample < -32767 then LeftSample := -32767 else if LeftSample > 32767 then LeftSample := 32767;`,
    `      if RightSample < -32767 then RightSample := -32767 else if RightSample > 32767 then RightSample := 32767;`,
    ``,
    `      I16 := SmallInt(LeftSample);`,
    `      Mem.WriteBuffer(I16, 2);`,
    `      I16 := SmallInt(RightSample);`,
    `      Mem.WriteBuffer(I16, 2);`,
    `    end;`,
    ``,
    `    Mem.Position := 0;`,
    `    Playing := nil;`,
    `    try`,
    `      Playing := TCastlePlayingSound.Create(nil);`,
    `      Playing.Volume := 1.0;`,
    `      Sound := TCastleSound.Create(Playing);`,
    `      Sound.LoadFromStream(Mem, 'audio/wav');`,
    `      Playing.Sound := Sound;`,
    `      Playing.FreeOnStop := True;`,
    `      SoundEngine.Play(Playing);`,
    `    except`,
    `      FreeAndNil(Playing);`,
    `    end;`,
    `  finally`,
    `    Mem.Free;`,
    `  end;`,
    `end;`,
    ``,
    `procedure ${className}.JsScheduleBeep(const AFreq, ADur: Single; const AType: String; const AVol, APan, ADelay: Single);`,
    `var`,
    `  Idx: Integer;`,
    `begin`,
    `  Inc(FNextTimerId);`,
    `  Idx := Length(FTimers);`,
    `  SetLength(FTimers, Idx + 1);`,
    `  FTimers[Idx].Id := FNextTimerId;`,
    `  FTimers[Idx].Kind := ${className}_tkDelayedBeep;`,
    `  FTimers[Idx].RemainingSec := Max(0.0, ADelay);`,
    `  FTimers[Idx].Msg := '';`,
    `  FTimers[Idx].Freq := AFreq;`,
    `  FTimers[Idx].Dur := ADur;`,
    `  FTimers[Idx].WaveType := AType;`,
    `  FTimers[Idx].Vol := AVol;`,
    `  FTimers[Idx].Pan := APan;`,
    `end;`,
    ``,
    `procedure ${className}.JsSpeechSpeak(const AMsg: String; const ARate: Single);`,
    `{$ifdef MSWINDOWS}`,
    `var`,
    `  SavedMask: {$ifdef FPC}TFPUExceptionMask{$else}TArithmeticExceptionMask{$endif};`,
    `  SapiRate: Integer;`,
    `{$endif}`,
    `{$if defined(FPC) and defined(UNIX) and not defined(ANDROID) and not defined(IOS) and not defined(CASTLE_IOS)}`,
    `var`,
    `  P: TProcess;`,
    `  {$if not defined(DARWIN)}`,
    `  Spoken: Boolean;`,
    `  {$endif}`,
    `{$endif}`,
    `begin`,
    `  if Assigned(FOnSpeak) then`,
    `    FOnSpeak(Self, AMsg, ARate);`,
    `  try`,
    `    {$ifdef MSWINDOWS}`,
    `    SavedMask := GetExceptionMask;`,
    `    try`,
    `      SetExceptionMask([exInvalidOp, exDenormalized, exZeroDivide, exOverflow, exUnderflow, exPrecision]);`,
    `      if VarIsEmpty(FSapiVoice) or VarIsNull(FSapiVoice) then`,
    `        FSapiVoice := CreateOleObject('SAPI.SpVoice');`,
    `      if not (VarIsEmpty(FSapiVoice) or VarIsNull(FSapiVoice)) then`,
    `      begin`,
    `        SapiRate := Round((ARate - 1.0) * 5.0);`,
    `        if SapiRate < -10 then SapiRate := -10 else if SapiRate > 10 then SapiRate := 10;`,
    `        FSapiVoice.Rate := SapiRate;`,
    `        FSapiVoice.Speak(WideString(AMsg), 3);`,
    `      end;`,
    `    finally`,
    `      SetExceptionMask(SavedMask);`,
    `    end;`,
    `    {$endif}`,
    `    {$if defined(DARWIN) and not defined(IOS) and not defined(CASTLE_IOS)}`,
    `    {$ifdef FPC}`,
    `    P := TProcess.Create(nil);`,
    `    try`,
    `      P.Executable := '/usr/bin/say';`,
    `      P.Parameters.Add('-r');`,
    `      P.Parameters.Add(IntToStr(Round(ARate * 175)));`,
    `      P.Parameters.Add(AMsg);`,
    `      P.Options := [];`,
    `      P.Execute;`,
    `    finally`,
    `      P.Free;`,
    `    end;`,
    `    {$endif}`,
    `    {$endif}`,
    `    {$if defined(UNIX) and not defined(DARWIN) and not defined(ANDROID) and not defined(IOS) and not defined(CASTLE_IOS)}`,
    `    {$ifdef FPC}`,
    `    Spoken := False;`,
    `    try`,
    `      P := TProcess.Create(nil);`,
    `      try`,
    `        P.Executable := 'spd-say';`,
    `        P.Parameters.Add('-r');`,
    `        P.Parameters.Add(IntToStr(Round((ARate - 1.0) * 50)));`,
    `        P.Parameters.Add(AMsg);`,
    `        P.Options := [];`,
    `        P.Execute;`,
    `        Spoken := True;`,
    `      finally`,
    `        P.Free;`,
    `      end;`,
    `    except`,
    `    end;`,
    `    if not Spoken then`,
    `    begin`,
    `      try`,
    `        P := TProcess.Create(nil);`,
    `        try`,
    `          P.Executable := 'espeak-ng';`,
    `          P.Parameters.Add('-s');`,
    `          P.Parameters.Add(IntToStr(Round(ARate * 175)));`,
    `          P.Parameters.Add(AMsg);`,
    `          P.Options := [];`,
    `          P.Execute;`,
    `          Spoken := True;`,
    `        finally`,
    `          P.Free;`,
    `        end;`,
    `      except`,
    `      end;`,
    `    end;`,
    `    if not Spoken then`,
    `    begin`,
    `      P := TProcess.Create(nil);`,
    `      try`,
    `        P.Executable := 'espeak';`,
    `        P.Parameters.Add('-s');`,
    `        P.Parameters.Add(IntToStr(Round(ARate * 175)));`,
    `        P.Parameters.Add(AMsg);`,
    `        P.Options := [];`,
    `        P.Execute;`,
    `      finally`,
    `        P.Free;`,
    `      end;`,
    `    end;`,
    `    {$endif}`,
    `    {$endif}`,
    `    {$if defined(ANDROID) or defined(IOS) or defined(CASTLE_IOS)}`,
    `    Messaging.Send(['speech-speak', AMsg, FloatToStr(ARate)]);`,
    `    {$endif}`,
    `  except`,
    `  end;`,
    `end;`,
    ``,
    `procedure ${className}.JsSpeechCancel;`,
    `{$ifdef MSWINDOWS}`,
    `var`,
    `  SavedMask: {$ifdef FPC}TFPUExceptionMask{$else}TArithmeticExceptionMask{$endif};`,
    `{$endif}`,
    `{$if defined(FPC) and defined(UNIX) and not defined(ANDROID) and not defined(IOS) and not defined(CASTLE_IOS)}`,
    `var`,
    `  P: TProcess;`,
    `{$endif}`,
    `begin`,
    `  if Assigned(FOnStopSpeech) then`,
    `    FOnStopSpeech(Self);`,
    `  {$ifdef MSWINDOWS}`,
    `  try`,
    `    if not (VarIsEmpty(FSapiVoice) or VarIsNull(FSapiVoice)) then`,
    `    begin`,
    `      SavedMask := GetExceptionMask;`,
    `      try`,
    `        SetExceptionMask([exInvalidOp, exDenormalized, exZeroDivide, exOverflow, exUnderflow, exPrecision]);`,
    `        FSapiVoice.Speak(WideString(''), 2);`,
    `      finally`,
    `        SetExceptionMask(SavedMask);`,
    `      end;`,
    `    end;`,
    `  except`,
    `  end;`,
    `  {$endif}`,
    `  {$if defined(DARWIN) and not defined(IOS) and not defined(CASTLE_IOS) and defined(FPC)}`,
    `  try`,
    `    P := TProcess.Create(nil);`,
    `    try`,
    `      P.Executable := '/usr/bin/killall';`,
    `      P.Parameters.Add('say');`,
    `      P.Options := [];`,
    `      P.Execute;`,
    `    finally`,
    `      P.Free;`,
    `    end;`,
    `  except`,
    `  end;`,
    `  {$endif}`,
    `  {$if defined(UNIX) and not defined(DARWIN) and not defined(ANDROID) and not defined(IOS) and not defined(CASTLE_IOS) and defined(FPC)}`,
    `  try`,
    `    P := TProcess.Create(nil);`,
    `    try`,
    `      P.Executable := 'spd-say';`,
    `      P.Parameters.Add('-C');`,
    `      P.Options := [];`,
    `      P.Execute;`,
    `    finally`,
    `      P.Free;`,
    `    end;`,
    `  except`,
    `  end;`,
    `  {$endif}`,
    `  {$if defined(ANDROID) or defined(IOS) or defined(CASTLE_IOS)}`,
    `  Messaging.Send(['speech-cancel']);`,
    `  {$endif}`,
    `end;`,
    ``,
    `function ${className}.JsSetTimeout(const AKind: ${className}_JsTimerKind; const AMilliseconds: Single; const AMsg: String): Integer;`,
    `var`,
    `  Idx: Integer;`,
    `begin`,
    `  Inc(FNextTimerId);`,
    `  Result := FNextTimerId;`,
    `  Idx := Length(FTimers);`,
    `  SetLength(FTimers, Idx + 1);`,
    `  FTimers[Idx].Id := Result;`,
    `  FTimers[Idx].Kind := AKind;`,
    `  FTimers[Idx].RemainingSec := Max(0.0, AMilliseconds) / 1000.0;`,
    `  FTimers[Idx].Msg := AMsg;`,
    `  FTimers[Idx].Freq := 0;`,
    `  FTimers[Idx].Dur := 0;`,
    `  FTimers[Idx].Vol := 0;`,
    `  FTimers[Idx].Pan := 0;`,
    `  FTimers[Idx].WaveType := '';`,
    `end;`,
    ``,
    `procedure ${className}.JsClearTimeout(const AId: Integer);`,
    `var`,
    `  _i, _j: Integer;`,
    `begin`,
    `  if AId = 0 then Exit;`,
    `  for _i := 0 to High(FTimers) do`,
    `  begin`,
    `    if FTimers[_i].Id = AId then`,
    `    begin`,
    `      for _j := _i to High(FTimers) - 1 do`,
    `        FTimers[_j] := FTimers[_j + 1];`,
    `      SetLength(FTimers, Length(FTimers) - 1);`,
    `      Break;`,
    `    end;`,
    `  end;`,
    `end;`,
    ``,
    `function ${className}.JsScheduleSay(const AMsg: String; const AMilliseconds: Single): Integer;`,
    `begin`,
    `  Result := JsSetTimeout(${className}_tkSayLater, AMilliseconds, AMsg);`,
    `end;`,
    ``,
    ...includeConsumeStub ? [
      `procedure ${className}.Consume(const E: TX3DNode);`,
      `begin`,
      `end;`,
      ``,
      `procedure ${className}.Consume(const E: String);`,
      `begin`,
      `end;`,
      ``
    ] : [],
    `procedure ${className}.Update(const SecondsPassed: Single);`,
    `var`,
    `  _i, _newLen: Integer;`,
    `  _fired: array of ${className}_JsTimer;`,
    `begin`,
    `  if Length(FTimers) = 0 then Exit;`,
    `  SetLength(_fired, 0);`,
    `  _newLen := 0;`,
    `  for _i := 0 to High(FTimers) do`,
    `  begin`,
    `    FTimers[_i].RemainingSec := FTimers[_i].RemainingSec - SecondsPassed;`,
    `    if FTimers[_i].RemainingSec <= 0.0001 then`,
    `    begin`,
    `      SetLength(_fired, Length(_fired) + 1);`,
    `      _fired[High(_fired)] := FTimers[_i];`,
    `    end`,
    `    else`,
    `    begin`,
    `      FTimers[_newLen] := FTimers[_i];`,
    `      Inc(_newLen);`,
    `    end;`,
    `  end;`,
    `  SetLength(FTimers, _newLen);`,
    ``,
    `  for _i := 0 to High(_fired) do`,
    `  begin`,
    `    case _fired[_i].Kind of`,
    `      ${className}_tkSayLater:`,
    `        begin`,
    `          if FSayTimer = _fired[_i].Id then`,
    `            FSayTimer := 0;`,
    hasSay ? `          Say(_fired[_i].Msg, TX3DTime.Oldest);` : `          JsSpeechSpeak(_fired[_i].Msg, 1.15);`,
    `        end;`,
    `      ${className}_tkDelayedBeep:`,
    `        begin`,
    `          JsAudioBeep(_fired[_i].Freq, _fired[_i].Dur, _fired[_i].WaveType, _fired[_i].Vol, _fired[_i].Pan, 0);`,
    `        end;`,
    `    end;`,
    `  end;`,
    `end;`
  ];
  return { typeDecls, fieldDecls, methodDecls, methodImpls };
}

// src/lib/js2pasParser.ts
var MULTI_OPS = [
  "...",
  "===",
  "!==",
  ">>>=",
  ">>>",
  "<<=",
  ">>=",
  "==",
  "!=",
  "<=",
  ">=",
  "&&",
  "||",
  "++",
  "--",
  "+=",
  "-=",
  "*=",
  "/=",
  "%=",
  "&=",
  "|=",
  "^=",
  "<<",
  ">>",
  "=>"
];
var REGEX_PREFIX_KEYWORDS = /* @__PURE__ */ new Set([
  "return",
  "throw",
  "case",
  "typeof",
  "void",
  "delete",
  "in",
  "instanceof",
  "else",
  "do",
  "new"
]);
var REGEX_PREFIX_PUNCTS = /* @__PURE__ */ new Set([
  "=",
  "(",
  "[",
  "{",
  ",",
  ":",
  ";",
  "!",
  "~",
  "?",
  "+",
  "-",
  "*",
  "/",
  "%",
  "&",
  "|",
  "^",
  "<",
  ">",
  "==",
  "!=",
  "===",
  "!==",
  "<=",
  ">=",
  "&&",
  "||",
  "+=",
  "-=",
  "*=",
  "/=",
  "%=",
  "&=",
  "|=",
  "^=",
  "<<",
  ">>",
  ">>>",
  "<<=",
  ">>=",
  ">>>=",
  "=>"
]);
function canPrecedeRegex(prev) {
  if (!prev) return true;
  if (prev.type === "punct") {
    return REGEX_PREFIX_PUNCTS.has(prev.value);
  }
  if (prev.type === "ident") {
    return REGEX_PREFIX_KEYWORDS.has(prev.value);
  }
  return false;
}
function tokenize(source, lineOffset = 0) {
  const tokens = [];
  let i = 0;
  let line = 1 + lineOffset;
  let col = 1;
  const n = source.length;
  const advance = (count = 1) => {
    for (let k = 0; k < count; k++) {
      if (source[i] === "\n") {
        line++;
        col = 1;
      } else {
        col++;
      }
      i++;
    }
  };
  while (i < n) {
    const ch = source[i];
    if (/\s/.test(ch)) {
      advance(1);
      continue;
    }
    if (ch === "/" && source[i + 1] === "/") {
      advance(2);
      while (i < n && source[i] !== "\n") advance(1);
      continue;
    }
    if (ch === "/" && source[i + 1] === "*") {
      const startLine = line;
      const startCol = col;
      advance(2);
      while (i < n && !(source[i] === "*" && source[i + 1] === "/")) {
        advance(1);
      }
      if (i >= n) {
        throw new Error(`JS2Pas lex error at line ${startLine}, col ${startCol}: unterminated block comment`);
      }
      advance(2);
      continue;
    }
    if (ch === "/" && canPrecedeRegex(tokens[tokens.length - 1])) {
      const startLine = line;
      const startCol = col;
      advance(1);
      let pattern = "";
      let inClass = false;
      while (i < n && (source[i] !== "/" || inClass)) {
        if (source[i] === "\n" || source[i] === "\r") {
          throw new Error(`JS2Pas lex error at line ${startLine}, col ${startCol}: unterminated regex literal`);
        }
        if (source[i] === "\\" && i + 1 < n) {
          pattern += source[i] + source[i + 1];
          advance(2);
          continue;
        }
        if (source[i] === "[") inClass = true;
        else if (source[i] === "]" && inClass) inClass = false;
        pattern += source[i];
        advance(1);
      }
      if (i >= n) {
        throw new Error(`JS2Pas lex error at line ${startLine}, col ${startCol}: unterminated regex literal`);
      }
      advance(1);
      let flags = "";
      while (i < n && /[a-zA-Z]/.test(source[i])) {
        flags += source[i];
        advance(1);
      }
      tokens.push({ type: "regex", value: pattern, pattern, flags, line: startLine, col: startCol });
      continue;
    }
    if (ch === "`") {
      const startLine = line;
      const startCol = col;
      const parts = [];
      let cur = "";
      advance(1);
      while (i < n && source[i] !== "`") {
        if (source[i] === "\\" && i + 1 < n) {
          const esc = source[i + 1];
          if (esc === "n") cur += "\n";
          else if (esc === "r") cur += "\r";
          else if (esc === "t") cur += "	";
          else cur += esc;
          advance(2);
        } else if (source[i] === "$" && source[i + 1] === "{") {
          if (cur !== "") {
            parts.push({ str: cur });
            cur = "";
          }
          advance(2);
          const eLine = line;
          const eCol = col;
          let depth = 1;
          let expr = "";
          while (i < n && depth > 0) {
            const c = source[i];
            if (c === "'" || c === '"' || c === "`") {
              const q = c;
              expr += c;
              advance(1);
              while (i < n && source[i] !== q) {
                if (source[i] === "\\" && i + 1 < n) {
                  expr += source[i];
                  advance(1);
                }
                expr += source[i];
                advance(1);
              }
              if (i < n) {
                expr += source[i];
                advance(1);
              }
              continue;
            }
            if (c === "{") depth++;
            else if (c === "}") {
              depth--;
              if (depth === 0) break;
            }
            expr += c;
            advance(1);
          }
          if (i >= n) {
            throw new Error(`JS2Pas lex error at line ${startLine}, col ${startCol}: unterminated \${...} in template literal`);
          }
          advance(1);
          parts.push({ expr, line: eLine, col: eCol });
        } else {
          cur += source[i];
          advance(1);
        }
      }
      if (i >= n) {
        throw new Error(`JS2Pas lex error at line ${startLine}, col ${startCol}: unterminated template literal`);
      }
      advance(1);
      if (cur !== "" || parts.length === 0) parts.push({ str: cur });
      tokens.push({ type: "template", value: "", parts, line: startLine, col: startCol });
      continue;
    }
    if (ch === "'" || ch === '"') {
      const quote = ch;
      const startLine = line;
      const startCol = col;
      let val = "";
      advance(1);
      while (i < n && source[i] !== quote) {
        if (source[i] === "\\" && i + 1 < n) {
          const esc = source[i + 1];
          if (esc === "n") val += "\n";
          else if (esc === "r") val += "\r";
          else if (esc === "t") val += "	";
          else if (esc === "\n") {
          } else if (esc === "\r" && source[i + 2] === "\n") {
            advance(1);
          } else {
            val += esc;
          }
          advance(2);
        } else {
          val += source[i];
          advance(1);
        }
      }
      if (i >= n) {
        throw new Error(`JS2Pas lex error at line ${startLine}, col ${startCol}: unterminated string literal`);
      }
      advance(1);
      tokens.push({ type: "string", value: val, line: startLine, col: startCol });
      continue;
    }
    if (/[0-9]/.test(ch) || ch === "." && /[0-9]/.test(source[i + 1] || "")) {
      const start = i;
      const startLine = line;
      const startCol = col;
      if (ch === "0" && (source[i + 1] === "x" || source[i + 1] === "X")) {
        advance(2);
        while (i < n && /[0-9a-fA-F]/.test(source[i])) advance(1);
      } else {
        while (i < n && /[0-9]/.test(source[i])) advance(1);
        if (source[i] === ".") {
          advance(1);
          while (i < n && /[0-9]/.test(source[i])) advance(1);
        }
        if (source[i] === "e" || source[i] === "E") {
          advance(1);
          if (source[i] === "+" || source[i] === "-") advance(1);
          while (i < n && /[0-9]/.test(source[i])) advance(1);
        }
      }
      let numText = source.slice(start, i);
      if (!/^0[xX]/.test(numText)) {
        numText = numText.replace(/^\./, "0.").replace(/\.(?=$|[eE])/, ".0");
      }
      tokens.push({ type: "number", value: numText, line: startLine, col: startCol });
      continue;
    }
    if (/[A-Za-z_$]/.test(ch)) {
      const start = i;
      const startLine = line;
      const startCol = col;
      while (i < n && /[A-Za-z0-9_$]/.test(source[i])) advance(1);
      tokens.push({ type: "ident", value: source.slice(start, i), line: startLine, col: startCol });
      continue;
    }
    let matched = null;
    for (const op of MULTI_OPS) {
      if (source.startsWith(op, i)) {
        matched = op;
        break;
      }
    }
    if (matched) {
      tokens.push({ type: "punct", value: matched, line, col });
      advance(matched.length);
      continue;
    }
    tokens.push({ type: "punct", value: ch, line, col });
    advance(1);
  }
  tokens.push({ type: "eof", value: "", line, col });
  return tokens;
}
var Parser = class _Parser {
  constructor(tokens, rawLines = [], scriptLabel = "Script") {
    this.pos = 0;
    this.tokens = tokens;
    this.rawLines = rawLines;
    this.scriptLabel = scriptLabel;
  }
  formatError(msg, token) {
    const t = token || this.peek();
    const lineNum = t.line || 1;
    const colNum = t.col || 1;
    const srcLine = this.rawLines[lineNum - 1];
    let out = `JS2Pas parse error in ${this.scriptLabel} at line ${lineNum}, col ${colNum}: ${msg}`;
    if (srcLine !== void 0) {
      const snippetStart = Math.max(0, colNum - 41);
      const snippet = srcLine.slice(snippetStart, snippetStart + 100);
      const caret = " ".repeat(Math.max(0, colNum - 1 - snippetStart)) + "^";
      out += `
  ${lineNum} | ${snippet}
${" ".repeat(String(lineNum).length + 5)}${caret}`;
    }
    return new Error(out);
  }
  peek(offset = 0) {
    return this.tokens[Math.min(this.pos + offset, this.tokens.length - 1)];
  }
  consume() {
    return this.tokens[this.pos++];
  }
  match(type, value) {
    const t = this.peek();
    if (t.type === type && (value === void 0 || t.value === value)) {
      this.pos++;
      return t;
    }
    return null;
  }
  expect(type, value) {
    const t = this.peek();
    if (t.type !== type || value !== void 0 && t.value !== value) {
      throw this.formatError(`expected ${value || type} but got ${t.type} '${t.value}'`, t);
    }
    return this.consume();
  }
  parseProgram() {
    const body = [];
    while (this.peek().type !== "eof") {
      body.push(this.parseStatement());
    }
    return { type: "Program", body };
  }
  parseStatement() {
    const t = this.peek();
    if (t.type === "punct" && t.value === ";") {
      this.consume();
      return { type: "Empty" };
    }
    if (t.type === "punct" && t.value === "{") {
      return this.parseBlock();
    }
    if (t.type === "ident") {
      switch (t.value) {
        case "function":
          return this.parseFunctionDecl();
        case "var":
        case "let":
        case "const":
          return this.parseVarDecl(true);
        case "if":
          return this.parseIf();
        case "while":
          return this.parseWhile();
        case "do":
          return this.parseDoWhile();
        case "for":
          return this.parseFor();
        case "switch":
          return this.parseSwitch();
        case "try":
          return this.parseTry();
        case "throw": {
          this.consume();
          const arg = this.parseExpression();
          this.match("punct", ";");
          return { type: "Throw", arg };
        }
        case "break":
          this.consume();
          this.match("punct", ";");
          return { type: "Break" };
        case "continue":
          this.consume();
          this.match("punct", ";");
          return { type: "Continue" };
        case "return":
          return this.parseReturn();
      }
    }
    const expr = this.parseExpression();
    this.match("punct", ";");
    return { type: "ExprStmt", expr };
  }
  parseBlock() {
    this.expect("punct", "{");
    const body = [];
    while (!(this.peek().type === "punct" && this.peek().value === "}") && this.peek().type !== "eof") {
      body.push(this.parseStatement());
    }
    this.expect("punct", "}");
    return { type: "Block", body };
  }
  parseFunctionDecl() {
    this.expect("ident", "function");
    const name = this.expect("ident").value;
    const { params, rest } = this.parseParamList();
    const body = this.parseBlock();
    return { type: "FunctionDecl", name, params, rest, body };
  }
  parseVarDecl(consumeSemi) {
    const kind = this.consume().value;
    const decls = [];
    while (true) {
      const name = this.expect("ident").value;
      let init = null;
      if (this.match("punct", "=")) {
        init = this.parseAssignment();
      }
      decls.push({ name, init });
      if (!this.match("punct", ",")) break;
    }
    if (consumeSemi) {
      this.match("punct", ";");
    }
    return { type: "VarDecl", kind, decls };
  }
  parseIf() {
    this.expect("ident", "if");
    this.expect("punct", "(");
    const test = this.parseExpression();
    this.expect("punct", ")");
    const consequent = this.parseStatement();
    let alternate = null;
    if (this.match("ident", "else")) {
      alternate = this.parseStatement();
    }
    return { type: "If", test, consequent, alternate };
  }
  parseWhile() {
    this.expect("ident", "while");
    this.expect("punct", "(");
    const test = this.parseExpression();
    this.expect("punct", ")");
    const body = this.parseStatement();
    return { type: "While", test, body };
  }
  parseDoWhile() {
    this.expect("ident", "do");
    const body = this.parseStatement();
    this.expect("ident", "while");
    this.expect("punct", "(");
    const test = this.parseExpression();
    this.expect("punct", ")");
    this.match("punct", ";");
    return { type: "DoWhile", test, body };
  }
  parseFor() {
    this.expect("ident", "for");
    this.expect("punct", "(");
    let init = null;
    const pk = this.peek();
    const pk1 = this.peek(1);
    if (pk.type === "ident" && (pk.value === "var" || pk.value === "let" || pk.value === "const")) {
      const kind = this.consume().value;
      const firstName = this.expect("ident").value;
      if (this.peek().type === "ident" && (this.peek().value === "in" || this.peek().value === "of")) {
        const op = this.consume().value;
        const right = this.parseExpression();
        this.expect("punct", ")");
        const body2 = this.parseStatement();
        return { type: "ForInOf", op, declKind: kind, leftVar: firstName, right, body: body2 };
      }
      const decls = [];
      let firstInit = null;
      if (this.match("punct", "=")) {
        firstInit = this.parseAssignment();
      }
      decls.push({ name: firstName, init: firstInit });
      while (this.match("punct", ",")) {
        const name = this.expect("ident").value;
        let varInit = null;
        if (this.match("punct", "=")) {
          varInit = this.parseAssignment();
        }
        decls.push({ name, init: varInit });
      }
      init = { type: "VarDecl", kind, decls };
    } else if (pk.type === "ident" && pk1.type === "ident" && (pk1.value === "in" || pk1.value === "of")) {
      const leftVar = this.consume().value;
      const op = this.consume().value;
      const right = this.parseExpression();
      this.expect("punct", ")");
      const body2 = this.parseStatement();
      return { type: "ForInOf", op, declKind: null, leftVar, right, body: body2 };
    } else if (!(pk.type === "punct" && pk.value === ";")) {
      init = { type: "ExprStmt", expr: this.parseExpression() };
    }
    this.expect("punct", ";");
    let test = null;
    if (!(this.peek().type === "punct" && this.peek().value === ";")) {
      test = this.parseExpression();
    }
    this.expect("punct", ";");
    let update = null;
    if (!(this.peek().type === "punct" && this.peek().value === ")")) {
      update = this.parseExpression();
    }
    this.expect("punct", ")");
    const body = this.parseStatement();
    return { type: "For", init, test, update, body };
  }
  parseSwitch() {
    this.expect("ident", "switch");
    this.expect("punct", "(");
    const discriminant = this.parseExpression();
    this.expect("punct", ")");
    this.expect("punct", "{");
    const cases = [];
    while (!(this.peek().type === "punct" && this.peek().value === "}") && this.peek().type !== "eof") {
      let test = null;
      if (this.match("ident", "case")) {
        test = this.parseExpression();
        this.expect("punct", ":");
      } else if (this.match("ident", "default")) {
        this.expect("punct", ":");
      } else {
        break;
      }
      const consequent = [];
      while (!(this.peek().type === "punct" && this.peek().value === "}") && !(this.peek().type === "ident" && (this.peek().value === "case" || this.peek().value === "default")) && this.peek().type !== "eof") {
        consequent.push(this.parseStatement());
      }
      cases.push({ test, consequent });
    }
    this.expect("punct", "}");
    return { type: "Switch", discriminant, cases };
  }
  parseTry() {
    this.expect("ident", "try");
    const block = this.parseBlock();
    let handler = null;
    if (this.match("ident", "catch")) {
      let param = null;
      if (this.match("punct", "(")) {
        param = this.expect("ident").value;
        this.expect("punct", ")");
      }
      const body = this.parseBlock();
      handler = { param, body };
    }
    let finalizer = null;
    if (this.match("ident", "finally")) {
      finalizer = this.parseBlock();
    }
    return { type: "Try", block, handler, finalizer };
  }
  parseReturn() {
    this.expect("ident", "return");
    let arg = null;
    if (!(this.peek().type === "punct" && (this.peek().value === ";" || this.peek().value === "}"))) {
      arg = this.parseExpression();
    }
    this.match("punct", ";");
    return { type: "Return", arg };
  }
  parseExpression() {
    let expr = this.parseAssignment();
    while (this.match("punct", ",")) {
      expr = { type: "Sequence", left: expr, right: this.parseAssignment() };
    }
    return expr;
  }
  isArrowAhead() {
    const t0 = this.peek();
    const isArrow = (t) => t.type === "punct" && t.value === "=>";
    if (t0.type === "ident" && isArrow(this.peek(1))) return true;
    if (t0.type === "punct" && t0.value === "(") {
      let depth = 0;
      for (let i = 0; ; i++) {
        const t = this.peek(i);
        if (t.type === "eof") return false;
        if (t.type === "punct" && t.value === "(") depth++;
        else if (t.type === "punct" && t.value === ")") {
          depth--;
          if (depth === 0) return isArrow(this.peek(i + 1));
        }
      }
    }
    return false;
  }
  parseArrow() {
    let params = [];
    let rest = null;
    if (this.peek().type === "ident") {
      params = [this.consume().value];
    } else {
      ({ params, rest } = this.parseParamList());
    }
    this.expect("punct", "=>");
    let body;
    if (this.peek().type === "punct" && this.peek().value === "{") {
      body = this.parseBlock();
    } else {
      body = { type: "Block", body: [{ type: "Return", arg: this.parseAssignment() }] };
    }
    return { type: "FunctionExpr", name: null, params, rest, body, arrow: true };
  }
  parseAssignment() {
    if (this.isArrowAhead()) return this.parseArrow();
    const left = this.parseConditional();
    const t = this.peek();
    if (t.type === "punct" && ["=", "+=", "-=", "*=", "/=", "%=", "&=", "|=", "^=", "<<=", ">>=", ">>>="].includes(t.value)) {
      const op = this.consume().value;
      const right = this.parseAssignment();
      return { type: "Assign", op, left, right };
    }
    return left;
  }
  parseConditional() {
    const test = this.parseLogicalOr();
    if (this.match("punct", "?")) {
      const consequent = this.parseAssignment();
      this.expect("punct", ":");
      const alternate = this.parseAssignment();
      return { type: "Conditional", test, consequent, alternate };
    }
    return test;
  }
  parseLogicalOr() {
    let left = this.parseLogicalAnd();
    while (this.match("punct", "||")) {
      left = { type: "Binary", op: "||", left, right: this.parseLogicalAnd() };
    }
    return left;
  }
  parseLogicalAnd() {
    let left = this.parseBitwiseOr();
    while (this.match("punct", "&&")) {
      left = { type: "Binary", op: "&&", left, right: this.parseBitwiseOr() };
    }
    return left;
  }
  parseBitwiseOr() {
    let left = this.parseBitwiseXor();
    while (this.match("punct", "|")) {
      left = { type: "Binary", op: "|", left, right: this.parseBitwiseXor() };
    }
    return left;
  }
  parseBitwiseXor() {
    let left = this.parseBitwiseAnd();
    while (this.match("punct", "^")) {
      left = { type: "Binary", op: "^", left, right: this.parseBitwiseAnd() };
    }
    return left;
  }
  parseBitwiseAnd() {
    let left = this.parseEquality();
    while (this.match("punct", "&")) {
      left = { type: "Binary", op: "&", left, right: this.parseEquality() };
    }
    return left;
  }
  parseEquality() {
    let left = this.parseRelational();
    while (this.peek().type === "punct" && ["==", "!=", "===", "!=="].includes(this.peek().value)) {
      const op = this.consume().value;
      left = { type: "Binary", op, left, right: this.parseRelational() };
    }
    return left;
  }
  parseRelational() {
    let left = this.parseShift();
    while (this.peek().type === "punct" && ["<", ">", "<=", ">="].includes(this.peek().value) || this.peek().type === "ident" && (this.peek().value === "in" || this.peek().value === "instanceof")) {
      const op = this.consume().value;
      left = { type: "Binary", op, left, right: this.parseShift() };
    }
    return left;
  }
  parseShift() {
    let left = this.parseAdditive();
    while (this.peek().type === "punct" && ["<<", ">>", ">>>"].includes(this.peek().value)) {
      const op = this.consume().value;
      left = { type: "Binary", op, left, right: this.parseAdditive() };
    }
    return left;
  }
  parseAdditive() {
    let left = this.parseMultiplicative();
    while (this.peek().type === "punct" && (this.peek().value === "+" || this.peek().value === "-")) {
      const op = this.consume().value;
      left = { type: "Binary", op, left, right: this.parseMultiplicative() };
    }
    return left;
  }
  parseMultiplicative() {
    let left = this.parseUnary();
    while (this.peek().type === "punct" && (this.peek().value === "*" || this.peek().value === "/" || this.peek().value === "%")) {
      const op = this.consume().value;
      left = { type: "Binary", op, left, right: this.parseUnary() };
    }
    return left;
  }
  parseUnary() {
    const t = this.peek();
    if (t.type === "punct" && ["!", "-", "+", "~"].includes(t.value)) {
      const op = this.consume().value;
      return { type: "Unary", op, arg: this.parseUnary() };
    }
    if (t.type === "ident" && ["typeof", "void", "delete"].includes(t.value)) {
      const op = this.consume().value;
      return { type: "Unary", op, arg: this.parseUnary() };
    }
    if (t.type === "punct" && (t.value === "++" || t.value === "--")) {
      const op = this.consume().value;
      return { type: "Update", op, prefix: true, arg: this.parseUnary() };
    }
    if (t.type === "ident" && t.value === "new") {
      this.consume();
      const callee = this.parseMemberChain(false);
      let args = [];
      if (this.match("punct", "(")) {
        args = this.parseArgList();
      }
      const newExpr = { type: "New", callee, args };
      return this.continueMemberChain(newExpr, true);
    }
    return this.parsePostfix();
  }
  parsePostfix() {
    const expr = this.parseMemberChain(true);
    const t = this.peek();
    if (t.type === "punct" && (t.value === "++" || t.value === "--")) {
      const op = this.consume().value;
      return { type: "Update", op, prefix: false, arg: expr };
    }
    return expr;
  }
  parseParamList() {
    this.expect("punct", "(");
    const params = [];
    let rest = null;
    while (!(this.peek().type === "punct" && this.peek().value === ")")) {
      if (this.match("punct", "...")) {
        rest = this.expect("ident").value;
        break;
      }
      params.push(this.expect("ident").value);
      if (!this.match("punct", ",")) break;
    }
    this.expect("punct", ")");
    return { params, rest };
  }
  parseArgList() {
    const args = [];
    while (!(this.peek().type === "punct" && this.peek().value === ")")) {
      if (this.match("punct", "...")) {
        args.push({ type: "Spread", argument: this.parseAssignment() });
        if (!this.match("punct", ",")) break;
        continue;
      }
      args.push(this.parseAssignment());
      if (!this.match("punct", ",")) break;
    }
    this.expect("punct", ")");
    return args;
  }
  continueMemberChain(initial, allowCalls) {
    let expr = initial;
    while (true) {
      if (this.match("punct", ".")) {
        const prop = this.expect("ident").value;
        expr = { type: "Member", object: expr, property: prop };
      } else if (this.match("punct", "[")) {
        const index = this.parseExpression();
        this.expect("punct", "]");
        expr = { type: "Index", object: expr, index };
      } else if (allowCalls && this.match("punct", "(")) {
        const args = this.parseArgList();
        expr = { type: "Call", callee: expr, args };
      } else {
        break;
      }
    }
    return expr;
  }
  parseMemberChain(allowCalls) {
    return this.continueMemberChain(this.parsePrimary(), allowCalls);
  }
  parsePrimary() {
    const t = this.peek();
    if (t.type === "number") {
      this.consume();
      return { type: "Literal", kind: "number", value: t.value };
    }
    if (t.type === "string") {
      this.consume();
      return { type: "Literal", kind: "string", value: t.value };
    }
    if (t.type === "regex") {
      this.consume();
      return { type: "Literal", kind: "regex", pattern: t.pattern || t.value, flags: t.flags || "" };
    }
    if (t.type === "template") {
      this.consume();
      const strLit = (v) => ({ type: "Literal", kind: "string", value: v });
      let result = null;
      for (const part of t.parts || []) {
        let node;
        if (part.expr !== void 0) {
          const sub = new _Parser(tokenize(part.expr, (part.line || 1) - 1), this.rawLines, this.scriptLabel);
          node = sub.parseExpression();
          if (sub.peek().type !== "eof") sub.expect("eof");
        } else {
          node = strLit(part.str || "");
        }
        if (result === null) {
          result = part.expr !== void 0 ? { type: "Binary", op: "+", left: strLit(""), right: node } : node;
        } else {
          result = { type: "Binary", op: "+", left: result, right: node };
        }
      }
      return result || strLit("");
    }
    if (t.type === "ident") {
      if (t.value === "function") {
        this.consume();
        let name = null;
        if (this.peek().type === "ident") name = this.consume().value;
        const { params, rest } = this.parseParamList();
        const body = this.parseBlock();
        return { type: "FunctionExpr", name, params, rest, body };
      }
      this.consume();
      if (t.value === "true") return { type: "Literal", kind: "boolean", value: true };
      if (t.value === "false") return { type: "Literal", kind: "boolean", value: false };
      if (t.value === "null") return { type: "Literal", kind: "null", value: null };
      if (t.value === "undefined") return { type: "Literal", kind: "undefined", value: null };
      if (t.value === "NaN") return { type: "Literal", kind: "nan", value: null };
      return { type: "Identifier", name: t.value };
    }
    if (this.match("punct", "(")) {
      const expr = this.parseExpression();
      this.expect("punct", ")");
      return expr;
    }
    if (this.match("punct", "[")) {
      const elements = [];
      while (!(this.peek().type === "punct" && this.peek().value === "]")) {
        elements.push(this.parseAssignment());
        if (!this.match("punct", ",")) break;
      }
      this.expect("punct", "]");
      return { type: "ArrayLiteral", elements };
    }
    if (this.match("punct", "{")) {
      const props = [];
      while (!(this.peek().type === "punct" && this.peek().value === "}")) {
        const kTok = this.peek();
        let key;
        if (kTok.type === "ident" || kTok.type === "string" || kTok.type === "number") {
          key = this.consume().value;
        } else {
          throw this.formatError("expected object property key", kTok);
        }
        this.expect("punct", ":");
        const value = this.parseAssignment();
        props.push({ key, value });
        if (!this.match("punct", ",")) break;
      }
      this.expect("punct", "}");
      return { type: "ObjectLiteral", props };
    }
    throw this.formatError(`unexpected token ${t.type} '${t.value}'`, t);
  }
};
var astMentionsIdent = (node, name) => {
  if (!node || typeof node !== "object") return false;
  if (Array.isArray(node)) return node.some((c) => astMentionsIdent(c, name));
  const n = node;
  if (n.type === "Identifier" && n.name === name) return true;
  return Object.values(n).some((c) => astMentionsIdent(c, name));
};
function hoistFunctionExpressions(ast) {
  const out = [];
  for (const stmt of ast.body) {
    if (stmt.type === "VarDecl" && stmt.decls.length > 0 && stmt.decls.every((d) => d.init && d.init.type === "FunctionExpr")) {
      for (const d of stmt.decls) {
        out.push({
          type: "FunctionDecl",
          name: d.name,
          params: d.init.params,
          rest: d.init.rest,
          body: d.init.body
        });
      }
    } else {
      out.push(stmt);
    }
  }
  ast.body = out;
  return ast;
}
function desugarVariadics(ast, scriptLabel) {
  const forwarders = /* @__PURE__ */ new Map();
  const keep = [];
  for (const stmt of ast.body) {
    if (stmt.type !== "FunctionDecl") {
      keep.push(stmt);
      continue;
    }
    const restName = stmt.rest || (astMentionsIdent(stmt.body, "arguments") ? "arguments" : null);
    if (!restName) {
      keep.push(stmt);
      continue;
    }
    const fail = (why) => {
      throw new Error(
        `JS2Pas: ${scriptLabel}: function ${stmt.name} uses ${stmt.rest ? "a rest parameter" : "`arguments`"} but ${why}`
      );
    };
    if (stmt.params.length > 0) fail("also has fixed parameters");
    const stmts = stmt.body.body.filter((x) => x.type !== "Empty");
    if (stmts.length !== 1 || stmts[0].type !== "ExprStmt" || stmts[0].expr.type !== "Call") {
      fail("its body is not a single forwarding call");
    }
    const call = stmts[0].expr;
    const spreads = call.args.filter((a) => a.type === "Spread");
    if (spreads.length !== 1 || spreads[0].argument.type !== "Identifier" || spreads[0].argument.name !== restName || call.args.some((a) => a.type !== "Spread" && astMentionsIdent(a, restName))) {
      fail(`the forwarding call does not spread exactly ${restName}`);
    }
    forwarders.set(stmt.name, call);
  }
  ast.body = keep;
  const clone = (n) => JSON.parse(JSON.stringify(n));
  const rewrite = (node) => {
    if (!node || typeof node !== "object") return node;
    if (Array.isArray(node)) {
      for (let i = 0; i < node.length; i++) node[i] = rewrite(node[i]);
      return node;
    }
    const rec = node;
    for (const k of Object.keys(rec)) rec[k] = rewrite(rec[k]);
    if (rec.type === "Call" && rec.callee && rec.callee.type === "Identifier" && forwarders.has(rec.callee.name)) {
      const tmpl = forwarders.get(rec.callee.name);
      const args = [];
      for (const a of tmpl.args) {
        if (a.type === "Spread") args.push(...rec.args.map(clone));
        else args.push(clone(a));
      }
      return { type: "Call", callee: clone(tmpl.callee), args };
    }
    return node;
  };
  rewrite(ast);
  const stray = (node) => {
    if (!node || typeof node !== "object") return;
    if (Array.isArray(node)) {
      node.forEach(stray);
      return;
    }
    const n = node;
    if (n.type === "Spread") {
      throw new Error(`JS2Pas: ${scriptLabel}: spread (...) is only supported when forwarding a rest parameter / \`arguments\``);
    }
    Object.values(n).forEach(stray);
  };
  stray(ast);
  return ast;
}
function desugarForEach(ast) {
  let counter = 0;
  const clone = (n) => JSON.parse(JSON.stringify(n));
  const rewriteCallbackReturns = (node, isOutermostBlock) => {
    if (!node || typeof node !== "object") return;
    if (node.type === "FunctionExpr" || node.type === "FunctionDecl" || node.type === "For" || node.type === "ForInOf" || node.type === "While" || node.type === "DoWhile") {
      return;
    }
    if (node.type === "Block" && Array.isArray(node.body)) {
      const stmts = node.body;
      const out = [];
      for (let i = 0; i < stmts.length; i++) {
        const st = stmts[i];
        if (!st || typeof st !== "object") continue;
        if (st.type === "Return") {
          const isLast = isOutermostBlock && i === stmts.length - 1;
          if (st.arg) {
            out.push({ type: "ExprStmt", expr: st.arg });
          }
          if (!isLast) {
            out.push({ type: "Continue" });
          }
        } else {
          rewriteCallbackReturns(st, false);
          out.push(st);
        }
      }
      node.body = out;
      return;
    }
    if (node.type === "If") {
      const mapSingle = (slot) => {
        if (!slot) return null;
        if (slot.type === "Return") {
          if (slot.arg) {
            return { type: "Block", body: [{ type: "ExprStmt", expr: slot.arg }, { type: "Continue" }] };
          }
          return { type: "Continue" };
        }
        rewriteCallbackReturns(slot, false);
        return slot;
      };
      node.consequent = mapSingle(node.consequent);
      node.alternate = mapSingle(node.alternate);
      return;
    }
    if (node.type === "Try") {
      if (node.block) rewriteCallbackReturns(node.block, false);
      if (node.handler && node.handler.body) rewriteCallbackReturns(node.handler.body, false);
      if (node.finalizer) rewriteCallbackReturns(node.finalizer, false);
    }
  };
  const desugarStmtList = (stmts) => {
    const out = [];
    for (const st of stmts) {
      out.push(...desugarStmt(st));
    }
    return out;
  };
  const desugarSingleSlot = (st) => {
    if (!st) return null;
    const res = desugarStmt(st);
    if (res.length === 1) return res[0];
    return { type: "Block", body: res };
  };
  const desugarStmt = (stmt) => {
    if (!stmt || typeof stmt !== "object") return [stmt];
    switch (stmt.type) {
      case "Block":
        stmt.body = desugarStmtList(stmt.body);
        return [stmt];
      case "If":
        stmt.consequent = desugarSingleSlot(stmt.consequent);
        stmt.alternate = desugarSingleSlot(stmt.alternate);
        return [stmt];
      case "While":
      case "DoWhile":
      case "For":
      case "ForInOf":
        stmt.body = desugarSingleSlot(stmt.body);
        return [stmt];
      case "Switch":
        for (const c of stmt.cases) {
          c.consequent = desugarStmtList(c.consequent);
        }
        return [stmt];
      case "Try":
        if (stmt.block) stmt.block.body = desugarStmtList(stmt.block.body);
        if (stmt.handler && stmt.handler.body) stmt.handler.body.body = desugarStmtList(stmt.handler.body.body);
        if (stmt.finalizer) stmt.finalizer.body = desugarStmtList(stmt.finalizer.body);
        return [stmt];
      case "FunctionDecl":
        if (stmt.body && stmt.body.body) stmt.body.body = desugarStmtList(stmt.body.body);
        return [stmt];
      case "ExprStmt": {
        const expr = stmt.expr;
        if (expr && expr.type === "Call" && expr.callee && expr.callee.type === "Member" && expr.callee.property === "forEach" && Array.isArray(expr.args) && expr.args.length >= 1 && expr.args[0] && expr.args[0].type === "FunctionExpr") {
          const cb = expr.args[0];
          const arrExpr = expr.callee.object;
          const idxNum = counter++;
          const idxVar = `_fe_i_${idxNum}`;
          const preDecls = [];
          let arrTarget = arrExpr;
          if (arrExpr.type !== "Identifier") {
            const arrVar = `_fe_arr_${idxNum}`;
            preDecls.push({
              type: "VarDecl",
              kind: "var",
              decls: [{ name: arrVar, init: arrExpr }]
            });
            arrTarget = { type: "Identifier", name: arrVar };
          }
          if (cb.body && Array.isArray(cb.body.body)) {
            cb.body.body = desugarStmtList(cb.body.body);
          }
          rewriteCallbackReturns(cb.body, true);
          const bindings = [];
          const cbParams = cb.params || [];
          if (cbParams[0]) {
            bindings.push({
              type: "VarDecl",
              kind: "var",
              decls: [
                {
                  name: cbParams[0],
                  init: { type: "Index", object: clone(arrTarget), index: { type: "Identifier", name: idxVar } }
                }
              ]
            });
          }
          if (cbParams[1]) {
            bindings.push({
              type: "VarDecl",
              kind: "var",
              decls: [{ name: cbParams[1], init: { type: "Identifier", name: idxVar } }]
            });
          }
          if (cbParams[2]) {
            bindings.push({
              type: "VarDecl",
              kind: "var",
              decls: [{ name: cbParams[2], init: clone(arrTarget) }]
            });
          }
          const loopBodyStmts = [...bindings, ...cb.body && cb.body.body || []];
          const forNode = {
            type: "For",
            init: {
              type: "VarDecl",
              kind: "var",
              decls: [{ name: idxVar, init: { type: "Literal", kind: "number", value: "0" } }]
            },
            test: {
              type: "Binary",
              op: "<",
              left: { type: "Identifier", name: idxVar },
              right: { type: "Member", object: clone(arrTarget), property: "length" }
            },
            update: { type: "Update", op: "++", prefix: false, arg: { type: "Identifier", name: idxVar } },
            body: { type: "Block", body: loopBodyStmts }
          };
          return [...preDecls, forNode];
        }
        return [stmt];
      }
      default:
        return [stmt];
    }
  };
  if (ast && Array.isArray(ast.body)) {
    ast.body = desugarStmtList(ast.body);
  }
  return ast;
}

// src/lib/js2pasCodegen.ts
var SCENE_API_CALLS = /* @__PURE__ */ new Set(["createNode", "getNamedNode", "addNamedNode"]);
var DOM_XML_IDENTS = /* @__PURE__ */ new Set(["DOMParser", "XMLSerializer"]);
var BROWSER_DOM_IDENTS = /* @__PURE__ */ new Set([
  "Browser",
  "window",
  "document",
  "Blob",
  "FileReader",
  "URL",
  "navigator"
]);
var WEBAUDIO_OR_DOM_FNS = /* @__PURE__ */ new Set();
var DOM_ONLY_MEMBERS = /* @__PURE__ */ new Set([
  "preventDefault",
  "stopPropagation",
  "getElementsByTagName",
  "getAttribute",
  "hasAttribute",
  "setAttribute",
  "createElement",
  "appendChild",
  "removeChild",
  "addEventListener",
  "removeEventListener",
  "createGain",
  "createOscillator",
  "createStereoPanner",
  "readAsText",
  "serializeToString",
  "parseFromString",
  "tagName",
  "isContentEditable",
  "ctrlKey",
  "metaKey",
  "shiftKey",
  "altKey",
  "documentElement",
  "onchange",
  "onload",
  "accept"
]);
var DOM_XML_MEMBERS = /* @__PURE__ */ new Set([
  "getElementsByTagName",
  "getElementById",
  "getAttribute",
  "hasAttribute",
  "setAttribute",
  "removeAttribute",
  "createElement",
  "createTextNode",
  "appendChild",
  "removeChild",
  "insertBefore",
  "cloneNode",
  "hasChildNodes",
  "parseFromString",
  "serializeToString",
  "tagName",
  "nodeName",
  "nodeType",
  "nodeValue",
  "textContent",
  "documentElement",
  "childNodes",
  "children",
  "firstChild",
  "lastChild",
  "parentNode",
  "nextSibling",
  "previousSibling",
  "ownerDocument",
  "item"
]);
var INPUT_EVENT_FIELDS = {
  type: ["EventType", "String"],
  key: ["Key", "String"],
  code: ["Code", "String"],
  keyCode: ["KeyCode", "Integer"],
  which: ["KeyCode", "Integer"],
  shiftKey: ["Shift", "Boolean"],
  altKey: ["Alt", "Boolean"],
  ctrlKey: ["Ctrl", "Boolean"],
  metaKey: ["Meta", "Boolean"],
  repeat: ["Repeated", "Boolean"],
  clientX: ["ClientX", "Single"],
  clientY: ["ClientY", "Single"],
  x: ["ClientX", "Single"],
  y: ["ClientY", "Single"],
  pageX: ["ClientX", "Single"],
  pageY: ["ClientY", "Single"],
  offsetX: ["ClientX", "Single"],
  offsetY: ["ClientY", "Single"],
  screenX: ["ClientX", "Single"],
  screenY: ["ClientY", "Single"],
  movementX: ["MovementX", "Single"],
  movementY: ["MovementY", "Single"],
  button: ["Button", "Integer"],
  buttons: ["Buttons", "Integer"],
  deltaX: ["DeltaX", "Single"],
  deltaY: ["DeltaY", "Single"],
  deltaMode: ["DeltaMode", "Integer"],
  pointerId: ["PointerId", "Integer"],
  pointerType: ["PointerType", "String"]
};
var UNAMBIGUOUS_INPUT_EVENT_FIELDS = new Set(
  Object.keys(INPUT_EVENT_FIELDS).filter((k) => k !== "x" && k !== "y" && k !== "type")
);
var INPUT_EVENT_METHODS = /* @__PURE__ */ new Set(["preventDefault", "stopPropagation", "stopImmediatePropagation"]);
var INPUT_EVENT_TYPES = {
  keydown: "press",
  keypress: "press",
  keyup: "release",
  mousedown: "press",
  pointerdown: "press",
  touchstart: "press",
  mouseup: "release",
  pointerup: "release",
  touchend: "release",
  touchcancel: "release",
  click: "release",
  mousemove: "motion",
  pointermove: "motion",
  touchmove: "motion",
  wheel: "press",
  mousewheel: "press"
};
var INPUT_ON_PROPS = {
  onkeydown: "keydown",
  onkeyup: "keyup",
  onkeypress: "keypress",
  onmousedown: "mousedown",
  onmouseup: "mouseup",
  onmousemove: "mousemove",
  onclick: "click",
  onwheel: "wheel",
  onpointerdown: "pointerdown",
  onpointerup: "pointerup",
  onpointermove: "pointermove",
  ontouchstart: "touchstart",
  ontouchend: "touchend",
  ontouchmove: "touchmove"
};
var activeEventParams = /* @__PURE__ */ new Set();
function hoistListenerFunctions(ast) {
  let counter = 0;
  const added = [];
  const hoist = (fe) => {
    const name = "__js_listener_" + counter++;
    added.push({ type: "FunctionDecl", name, params: fe.params, rest: fe.rest, body: fe.body });
    return { type: "Identifier", name };
  };
  const visit = (n) => {
    if (!n || typeof n !== "object") return;
    if (Array.isArray(n)) {
      n.forEach(visit);
      return;
    }
    const nd = n;
    if (nd.type === "Call" && nd.callee && nd.callee.type === "Member" && nd.callee.property === "addEventListener" && Array.isArray(nd.args) && nd.args[1] && nd.args[1].type === "FunctionExpr") {
      nd.args[1] = hoist(nd.args[1]);
    } else if (nd.type === "Assign" && nd.op === "=" && nd.left && nd.left.type === "Member" && INPUT_ON_PROPS[nd.left.property] && nd.right && nd.right.type === "FunctionExpr") {
      nd.right = hoist(nd.right);
    }
    for (const k of Object.keys(nd)) visit(nd[k]);
  };
  visit(ast.body);
  ast.body.push(...added);
  return ast;
}
var DOM_EVENT_CHAIN_PROPS = /* @__PURE__ */ new Set(["target", "srcElement", "currentTarget", "relatedTarget"]);
var DOM_EVENT_ROOTS = /* @__PURE__ */ new Set(["event", "evt", "ev"]);
function isBrowserEventChain(node) {
  let cur = node;
  while (cur && (cur.type === "Member" || cur.type === "Index" || cur.type === "Call")) {
    if (cur.type === "Member" && DOM_EVENT_CHAIN_PROPS.has(cur.property)) return true;
    cur = cur.type === "Call" ? cur.callee : cur.object;
  }
  return !!(cur && cur.type === "Identifier" && DOM_EVENT_ROOTS.has(cur.name));
}
function isBrowserOnlyMember(prop, objectNode) {
  if (objectNode && objectNode.type === "Identifier" && activeEventParams.has(objectNode.name)) {
    return !INPUT_EVENT_FIELDS[prop] && !INPUT_EVENT_METHODS.has(prop);
  }
  if (!DOM_ONLY_MEMBERS.has(prop)) return false;
  if (!DOM_XML_MEMBERS.has(prop)) return true;
  return isBrowserEventChain(objectNode);
}
function isSceneCall(node) {
  return !!(node && node.type === "Call" && node.callee && node.callee.type === "Member" && SCENE_API_CALLS.has(node.callee.property) && node.callee.object && node.callee.object.type === "Member" && node.callee.object.property === "currentScene" && node.callee.object.object && node.callee.object.object.type === "Identifier" && node.callee.object.object.name === "Browser");
}
function isBrowserPrintCall(node) {
  if (!node || node.type !== "Call" || !node.callee || node.callee.type !== "Member") return false;
  const obj = node.callee.object;
  const prop = node.callee.property;
  return !!(obj && obj.type === "Identifier" && (obj.name === "Browser" && (prop === "print" || prop === "println") || obj.name === "console" && ["log", "info", "warn", "error"].includes(prop)));
}
function walkAst(n, fn) {
  if (!n || typeof n !== "object") return;
  if (Array.isArray(n)) { n.forEach((c) => walkAst(c, fn)); return; }
  fn(n);
  for (const k of Object.keys(n)) walkAst(n[k], fn);
}
function isCurrentScene(n) {
  return !!(n && n.type === "Member" && n.property === "currentScene" && n.object.type === "Identifier" && n.object.name === "Browser");
}
// "scene = Browser.currentScene" is only a short name: use the real expression everywhere.
function inlineSceneAliases(ast) {
  const aliases = new Set();
  walkAst(ast, (n) => {
    if (n.type === "VarDecl") for (const d of n.decls) if (isCurrentScene(d.init)) aliases.add(d.name);
    if (n.type === "Assign" && n.op === "=" && n.left.type === "Identifier" && isCurrentScene(n.right)) aliases.add(n.left.name);
  });
  if (!aliases.size) return;
  const isAlias = (s) => (s.type === "ExprStmt" && s.expr.type === "Assign" && aliases.has(s.expr.left.name) && isCurrentScene(s.expr.right));
  walkAst(ast, (n) => {
    if (Array.isArray(n.body)) n.body = n.body.filter((s) => !isAlias(s));
    if (n.type === "VarDecl") n.decls = n.decls.filter((d) => !aliases.has(d.name));
    for (const k of Object.keys(n)) {
      const list = Array.isArray(n[k]) ? n[k] : [n[k]];
      list.forEach((c) => {
        if (c && c.type === "Identifier" && aliases.has(c.name)) {
          Object.assign(c, { type: "Member", object: { type: "Identifier", name: "Browser" }, property: "currentScene" });
          delete c.name;
        }
      });
    }
  });
}
function isRouteCall(n) {
  return !!(n && n.type === "Call" && n.callee && n.callee.type === "Member" && (n.callee.property === "addRoute" || n.callee.property === "deleteRoute") && n.callee.object.type === "Identifier" && n.callee.object.name === "Browser" && n.args.length === 4);
}
function isFindById(n) {
  if (!(n && n.type === "Call" && n.callee && n.callee.type === "Member" && n.callee.property === "find" && n.callee.object.type === "Identifier" && n.args.length === 1)) return null;
  const cb = n.args[0];
  if (!cb.params || cb.params.length !== 1) return null;
  const elem = typeof cb.params[0] === "string" ? cb.params[0] : cb.params[0].name;
  let body = cb.body;
  if (body && body.type === "Block") body = body.body.length === 1 ? body.body[0].argument || body.body[0].arg || body.body[0].expr : null;
  else if (body && body.type === "Return") body = body.argument || body.arg || body.expr;
  if (!body || body.type !== "Binary" || (body.op !== "===" && body.op !== "==")) return null;
  const { left, right } = body;
  if (!(left.type === "Member" && left.object.type === "Identifier" && left.object.name === elem)) return null;
  return { array: n.callee.object.name, prop: left.property, value: right };
}
// Plain JavaScript objects ({} records kept in an array) become a Pascal class.
function analyzePlainObjects(ast) {
  const fields = new Map();
  const arrays = new Set();
  const fnVars = new Map();
  const params = new Map();
  const fns = ast.body.filter((s) => s.type === "FunctionDecl");
  walkAst(ast, (n) => { const f = isFindById(n); if (f) arrays.add(f.array); });
  if (!arrays.size) return { fields, arrays, params };
  for (const fn of fns) {
    const vars = new Set();
    walkAst(fn.body, (n) => {
      if (n.type === "VarDecl") for (const d of n.decls) if (d.init && isFindById(d.init)) vars.add(d.name);
    });
    fnVars.set(fn.name, vars);
  }
  for (let pass = 0; pass < 4; pass++) {
    for (const fn of fns) {
      walkAst(fn.body, (n) => {
        if (n.type !== "Call" || n.callee.type !== "Identifier") return;
        const target = fns.find((f) => f.name === n.callee.name);
        if (!target) return;
        n.args.forEach((a, i) => {
          if (a.type === "Identifier" && fnVars.get(fn.name).has(a.name)) {
            const p = target.params[i];
            fnVars.get(target.name).add(p);
            if (!params.has(target.name)) params.set(target.name, new Set());
            params.get(target.name).add(p);
          }
        });
      });
    }
  }
  for (const fn of fns) {
    walkAst(fn.body, (n) => {
      if (n.type === "Assign" && n.left.type === "Member" && n.left.object.type === "Identifier" && fnVars.get(fn.name).has(n.left.object.name)) {
        let numeric = false;
        walkAst(n.right, (r) => {
          if (r.type === "Call" && r.callee.type === "Identifier" && /^(parseFloat|parseInt|Number)$/.test(r.callee.name)) numeric = true;
          if (r.type === "Literal" && r.kind === "number" && r === n.right) numeric = true;
        });
        fields.set(n.left.property, numeric ? "Single" : "String");
      }
    });
  }
  return { fields, arrays, params };
}
function isUnsupportedBrowserDomExpr(node, skippedVars) {
  if (!node || typeof node !== "object") return false;
  const n = node;
  if (isRouteCall(n)) return n.args.some((a) => isUnsupportedBrowserDomExpr(a, skippedVars));
  const found = isFindById(n);
  if (found) return isUnsupportedBrowserDomExpr(found.value, skippedVars);
  if (n.type === "FunctionExpr" || n.type === "FunctionDecl") return n.type === "FunctionExpr";
  if (isSceneCall(n)) {
    return n.args.some((a) => isUnsupportedBrowserDomExpr(a, skippedVars));
  }
  if (n.type === "Call" && n.callee && n.callee.type === "Identifier" && WEBAUDIO_OR_DOM_FNS.has(n.callee.name)) {
    return true;
  }
  if (n.type === "Member" && n.object && n.object.type === "Identifier" && activeEventParams.has(n.object.name) && !INPUT_EVENT_FIELDS[n.property] && !INPUT_EVENT_METHODS.has(n.property)) {
    return true;
  }
  if (n.type === "Member" && isBrowserOnlyMember(n.property, n.object)) {
    return true;
  }
  if (n.type === "Call" && n.callee && n.callee.type === "Member" && isBrowserOnlyMember(n.callee.property, n.callee.object)) {
    return true;
  }
  if (n.type === "Identifier" && (BROWSER_DOM_IDENTS.has(n.name) || skippedVars.has(n.name))) {
    return true;
  }
  if (isBrowserPrintCall(n)) {
    return n.args.some((a) => isUnsupportedBrowserDomExpr(a, skippedVars));
  }
  if (n.type === "Call" && n.callee && n.callee.type === "Member" && n.callee.property === "toXMLString") {
    return false;
  }
  for (const k of Object.keys(n)) {
    if (k === "property" && n.type === "Member") continue;
    const child = n[k];
    if (Array.isArray(child)) {
      if (child.some((c) => isUnsupportedBrowserDomExpr(c, skippedVars))) return true;
    } else if (child && typeof child === "object") {
      if (isUnsupportedBrowserDomExpr(child, skippedVars)) return true;
    }
  }
  return false;
}
function getRootIdent(expr) {
  if (!expr) return null;
  if (expr.type === "Identifier") return expr.name;
  if (expr.type === "Member" || expr.type === "Index") return getRootIdent(expr.object);
  return null;
}
function isSimpleForLoop(stmt) {
  if (!stmt || stmt.type !== "For" || !stmt.init || !stmt.test || !stmt.update) {
    return null;
  }
  let loopVar = null;
  let startExpr = null;
  if (stmt.init.type === "VarDecl" && stmt.init.decls.length === 1 && stmt.init.decls[0].init) {
    loopVar = stmt.init.decls[0].name;
    startExpr = stmt.init.decls[0].init;
  } else if (stmt.init.type === "ExprStmt" && stmt.init.expr.type === "Assign" && stmt.init.expr.op === "=" && stmt.init.expr.left.type === "Identifier") {
    loopVar = stmt.init.expr.left.name;
    startExpr = stmt.init.expr.right;
  }
  if (!loopVar || !startExpr) return null;
  const u = stmt.update;
  let stepDir = null;
  if (u.type === "Update" && u.arg.type === "Identifier" && u.arg.name === loopVar) {
    stepDir = u.op === "++" ? "to" : "downto";
  } else if (u.type === "Assign" && u.left.type === "Identifier" && u.left.name === loopVar && u.right.type === "Literal" && u.right.value === "1") {
    if (u.op === "+=") stepDir = "to";
    else if (u.op === "-=") stepDir = "downto";
  }
  if (!stepDir) return null;
  const t = stmt.test;
  if (t.type !== "Binary" || t.left.type !== "Identifier" || t.left.name !== loopVar) {
    return null;
  }
  const endNode = t.right;
  if (stepDir === "to") {
    if (t.op === "<=") return { loopVar, startExpr, dir: "to", endNode, adjust: 0 };
    if (t.op === "<") return { loopVar, startExpr, dir: "to", endNode, adjust: -1 };
  } else {
    if (t.op === ">=") return { loopVar, startExpr, dir: "downto", endNode, adjust: 0 };
    if (t.op === ">") return { loopVar, startExpr, dir: "downto", endNode, adjust: 1 };
  }
  return null;
}
var JS_BIN_PREC = {
  "||": 1,
  "&&": 2,
  "|": 3,
  "^": 4,
  "&": 5,
  "==": 6,
  "!=": 6,
  "===": 6,
  "!==": 6,
  "<": 7,
  ">": 7,
  "<=": 7,
  ">=": 7,
  in: 7,
  instanceof: 7,
  "<<": 8,
  ">>": 8,
  ">>>": 8,
  "+": 9,
  "-": 9,
  "*": 10,
  "/": 10,
  "%": 10
};
var JS_BUILTIN_OBJECTS = /* @__PURE__ */ new Set(["Math", "Browser", "console", "JSON", "window", "document", "navigator", "URL", "speechSynthesis"]);
var FALLBACK_NODE_FIELD_TYPES = {
  metadata: "SFNode",
  avatarSize: "MFFloat",
  key: "MFFloat",
  position: "SFVec3f",
  center: "SFVec3f",
  centerOfRotation: "SFVec3f",
  scale: "SFVec3f",
  translation: "SFVec3f",
  bboxCenter: "SFVec3f",
  bboxSize: "SFVec3f",
  size: "SFVec3f",
  location: "SFVec3f",
  direction: "SFVec3f",
  attenuation: "SFVec3f",
  axisOfRotation: "SFVec3f",
  minPosition: "SFVec2f",
  maxPosition: "SFVec2f",
  diffuseColor: "SFVec3f",
  emissiveColor: "SFVec3f",
  specularColor: "SFVec3f",
  baseColor: "SFColor",
  emissiveFactor: "SFColor",
  roughness: "SFFloat",
  metallic: "SFFloat",
  normalScale: "SFFloat",
  occlusionStrength: "SFFloat",
  transmissionFactor: "SFFloat",
  indexOfRefraction: "SFFloat",
  iridescence: "SFFloat",
  iridescenceIndexOfRefraction: "SFFloat",
  iridescenceThicknessMinimum: "SFFloat",
  iridescenceThicknessMaximum: "SFFloat",
  alphaMode: "SFString",
  alphaCutoff: "SFFloat",
  skyColor: "MFColor",
  groundColor: "MFColor",
  skyAngle: "MFFloat",
  groundAngle: "MFFloat",
  orientation: "SFRotation",
  rotation: "SFRotation",
  scaleOrientation: "SFRotation",
  fieldOfView: "SFFloat",
  speed: "SFFloat",
  visibilityLimit: "SFFloat",
  shininess: "SFFloat",
  ambientIntensity: "SFFloat",
  minAngle: "SFFloat",
  maxAngle: "SFFloat",
  diskAngle: "SFFloat",
  cycleInterval: "SFTime",
  startTime: "SFTime",
  stopTime: "SFTime",
  pauseTime: "SFTime",
  resumeTime: "SFTime",
  fraction: "SFFloat",
  transparency: "SFFloat",
  radius: "SFFloat",
  height: "SFFloat",
  range: "MFFloat",
  llimit: "MFFloat",
  ulimit: "MFFloat",
  enabled: "SFBool",
  loop: "SFBool",
  isActive: "SFBool",
  set_bind: "SFBool",
  headlight: "SFBool",
  description: "SFString",
  whichChoice: "SFInt32",
  children: "MFNode",
  skeleton: "MFNode",
  segments: "MFNode",
  joints: "MFNode",
  sites: "MFNode",
  viewpoints: "MFNode",
  skin: "MFNode",
  skinCoord: "SFNode",
  skinNormal: "SFNode",
  motions: "MFNode",
  parts: "MFNode",
  coord: "SFNode",
  geometry: "SFNode",
  appearance: "SFNode",
  material: "SFNode",
  texture: "SFNode",
  textureTransform: "SFNode",
  texCoord: "SFNode",
  normal: "SFNode",
  color: "SFNode",
  fontStyle: "SFNode",
  point: "MFVec3f",
  spine: "MFVec3f",
  crossSection: "MFVec2f",
  coordIndex: "MFInt32",
  vertexCount: "MFInt32",
  name: "SFString",
  version: "SFString",
  loa: "SFInt32",
  string: "MFString",
  url: "MFString",
  type: "MFString"
};
function auditPascalPortability(pascalUnit) {
  const noStringsOrComments = pascalUnit.replace(/'(?:''|[^'])*'/g, "''").replace(/\{[^$][\s\S]*?\}/g, "");
  const hasExitWithVal = /\bExit\s*\(/i.test(noStringsOrComments);
  const hasStringCase = /\bcase\s+[^:]+\s+of[\s\S]{0,240}(?:''|'[^']{2,}')\s*:/i.test(pascalUnit);
  const hasCombinedTry = /\bexcept\b[\s\S]{0,1200}\bfinally\b(?![\s\S]*\btry\b)/i.test(noStringsOrComments);
  const usesFpcDirective = /\{\$ifdef FPC\}\{\$mode objfpc\}\{\$H\+\}\{\$endif\}/.test(pascalUnit);
  const hasGuardedMethodPtrs = !/@[A-Za-z_]/.test(noStringsOrComments.replace(/\{\$ifdef FPC\}@\{\$endif\}/g, ""));
  const hasDefaultGenericCall = /\bDefault\s*\(/i.test(noStringsOrComments);
  const hasInvariantFloat = !/JsParseFloat|JsToFixed/.test(pascalUnit) || pascalUnit.includes("FS.DecimalSeparator := '.'") && !pascalUnit.includes("TFormatSettings.Invariant");
  return [
    {
      id: "fpc-mode",
      label: "Guarded FPC compiler directives",
      passed: usesFpcDirective,
      detail: usesFpcDirective ? "Wraps {$mode objfpc}{$H+} inside {$ifdef FPC} so Delphi ignores it." : "Missing {$ifdef FPC}{$mode objfpc}{$H+}{$endif} header."
    },
    {
      id: "method-ptrs",
      label: "Guarded @ method pointers",
      passed: hasGuardedMethodPtrs,
      detail: hasGuardedMethodPtrs ? "All procedure-of-object pointers use {$ifdef FPC}@{$endif}." : "Found unguarded @ method pointer incompatible with Delphi."
    },
    {
      id: "no-exit-val",
      label: "Standard Result := ...; Exit; returns",
      passed: !hasExitWithVal,
      detail: !hasExitWithVal ? "Zero Exit(value) calls; compatible with all Free Pascal and Delphi versions." : "Found Exit(value) syntax disallowed in older Delphi dialects."
    },
    {
      id: "no-string-case",
      label: "Ordinal-only case statements",
      passed: !hasStringCase,
      detail: !hasStringCase ? "String switches lowered to if/else if chains for Delphi compatibility." : "Found string literal in Pascal case branch (invalid in Delphi)."
    },
    {
      id: "nested-try",
      label: "Separated except / finally blocks",
      passed: !hasCombinedTry,
      detail: !hasCombinedTry ? "Combined try/catch/finally nested as try try..except end; finally end;." : "Found combined try..except..finally without nesting."
    },
    {
      id: "invariant-locale",
      label: "Locale-independent float formatting",
      passed: hasInvariantFloat && !hasDefaultGenericCall,
      detail: "Uses FillChar(FS, SizeOf(FS), 0) with DecimalSeparator := '.' across all RTL versions."
    }
  ];
}
function transpileECMAScriptToPascal(source, options = {}) {
  const scriptName = sanitizeId(options.scriptName || "X3DScript", "X3DScript");
  const scriptLabel = options.scriptDef ? `Script "${options.scriptDef}"` : scriptName;
  const className = "T" + upperCaseFirst(scriptName) + "Script";
  const unitName = sanitizeId(options.unitName || scriptName + "ScriptUnit");
  const explicitFields = Array.isArray(options.fields) ? options.fields : [];
  const schemaFieldTypes = options.fieldTypes || {};
  const protoFieldTypes = options.protoFieldTypes || {};
  const autoInferFields = options.autoInferFields !== false;
  const mfDeclTypeMap = {
    "array of Boolean": className + "_MFBoolArray",
    "array of Int32": className + "_MFInt32Array",
    "array of Single": className + "_MFFloatArray",
    "array of Double": className + "_MFDoubleArray",
    "array of String": className + "_MFStringArray",
    "array of TVector2": className + "_MFVec2Array",
    "array of TVector3": className + "_MFVec3Array",
    "array of TVector4": className + "_MFVec4Array",
    "array of TVector2Double": className + "_MFVec2DoubleArray",
    "array of TVector3Double": className + "_MFVec3DoubleArray",
    "array of TVector4Double": className + "_MFVec4DoubleArray",
    "array of TX3DNode": className + "_MFNodeArray",
    "array of TDOMNode": className + "_DomNodeArray",
    "array of array of Single": className + "_MF2DFloatArray",
    "array of array of Int32": className + "_MF2DInt32Array",
    "array of array of String": className + "_MF2DStringArray"
  };
  const usedArrayTypes = /* @__PURE__ */ new Set();
  const usedGlobalMapTypes = /* @__PURE__ */ new Set();
  let usesVectorComponentHelpers = false;
  let usesDom = false;
  const recordDefsBySig = /* @__PURE__ */ new Map();
  const recordDefsByName = /* @__PURE__ */ new Map();
  const usedRecordTypes = /* @__PURE__ */ new Set();
  const usedRecordCtors = /* @__PURE__ */ new Set();
  const exprRecordOverride = /* @__PURE__ */ new WeakMap();
  let recordTypeCounter = 0;
  const registerRecordType = (propPairs) => {
    const flds = propPairs.map((p) => ({
      key: p.key,
      fieldName: sanitizeId(p.key),
      rawType: p.type || "Single"
    }));
    const sig = flds.map((f) => f.fieldName + ":" + f.rawType).sort().join(";");
    if (recordDefsBySig.has(sig)) {
      return recordDefsBySig.get(sig).name;
    }
    const idx = recordTypeCounter++;
    const name = className + "_Rec" + idx;
    const ctorName = "MakeRec" + idx;
    const def = { name, ctorName, fields: flds };
    recordDefsBySig.set(sig, def);
    recordDefsByName.set(name, def);
    return name;
  };
  const toPascalDeclType = (t) => {
    if (t === "TJsStrNodeMap") {
      usedGlobalMapTypes.add("TJsStrNodeMap");
      return className + "_StrNodeMap";
    }
    if (t === "TJsStrDomNodeMap") {
      usedGlobalMapTypes.add("TJsStrDomNodeMap");
      usesDom = true;
      return className + "_StrDomNodeMap";
    }
    if (t === "TJsStrIntMap") {
      usedGlobalMapTypes.add("TJsStrIntMap");
      return className + "_StrIntMap";
    }
    if (t === "TJsIntBoolMap") {
      usedGlobalMapTypes.add("TJsIntBoolMap");
      return className + "_IntBoolMap";
    }
    if (t === "array of array of Single") usedArrayTypes.add("array of Single");
    if (t === "array of array of Int32") usedArrayTypes.add("array of Int32");
    if (t === "array of array of String") usedArrayTypes.add("array of String");
    if (t === "array of TDOMNode") usesDom = true;
    if (t === "TDOMNode") usesDom = true;
    if (t === "JsInputEvent") return className + "_InputEvent";
    if (t === JSOBJ) return className + "_JsObject";
    if (t === "array of " + JSOBJ) return "array of " + className + "_JsObject";
    if (mfDeclTypeMap[t]) {
      usedArrayTypes.add(t);
      return mfDeclTypeMap[t];
    }
    if (recordDefsByName.has(t)) {
      usedRecordTypes.add(t);
    }
    return t;
  };
  const pascalDefaultForType = (t) => {
    if (recordDefsByName.has(t)) {
      const def = recordDefsByName.get(t);
      usedRecordTypes.add(t);
      usedRecordCtors.add(t);
      const args = def.fields.map((rf) => pascalDefaultForType(rf.rawType));
      return `${def.ctorName}(${args.join(", ")})`;
    }
    switch (t) {
      case "Boolean":
        return "False";
      case "Integer":
      case "Int32":
        return "0";
      case "Single":
      case "Double":
        return "0.0";
      case "String":
        return "''";
      case "TVector2":
        return "Vector2(0, 0)";
      case "TVector3":
        return "Vector3(0, 0, 0)";
      case "TVector4":
        return "Vector4(0, 0, 0, 0)";
      case "TVector2Double":
        return "Vector2Double(0, 0)";
      case "TVector3Double":
        return "Vector3Double(0, 0, 0)";
      case "TVector4Double":
        return "Vector4Double(0, 0, 0, 0)";
      default:
        return "nil";
    }
  };
  const isNullablePascalType = (t) => t === "TX3DNode" || t === "TDOMNode" || t === "TObject" || t.startsWith("array of ") || t.startsWith("TJs");
  const rawLines = String(source || "").split(/\r?\n/);
  const { code: cleanSource, lineOffset } = stripScriptProtocol(source);
  const tokens = tokenize(cleanSource, lineOffset);
  const ast = desugarForEach(
    desugarVariadics(
      hoistListenerFunctions(hoistFunctionExpressions(new Parser(tokens, rawLines, scriptLabel).parseProgram())),
      scriptLabel
    )
  );
  inlineSceneAliases(ast);
  const jsObj = analyzePlainObjects(ast);
  let usesRoutes = false;
  const JSOBJ = "TJsObject";
  const usedFindProps = /* @__PURE__ */ new Set();
  const fieldMap = /* @__PURE__ */ new Map();
  for (const f of explicitFields) {
    if (f && f.name) {
      const x3dType = f.type || "SFFloat";
      fieldMap.set(f.name, {
        name: f.name,
        type: x3dType,
        isMF: x3dType.startsWith("MF"),
        accessType: f.accessType || "inputOutput",
        varName: f.varName || null,
        pascalType: X3D_TYPE_TO_PASCAL[x3dType] || "Single",
        defaultVal: X3D_DEFAULT_VALUE[x3dType] || (x3dType.startsWith("MF") ? "nil" : "0")
      });
    }
  }
  const functions = /* @__PURE__ */ new Map();
  const topLevelStmts = [];
  for (const stmt of ast.body) {
    if (stmt.type === "FunctionDecl") {
      functions.set(stmt.name, stmt);
    } else if (stmt.type !== "Empty") {
      topLevelStmts.push(stmt);
    }
  }
  const BUILTIN_GLOBAL_IDENTS = /* @__PURE__ */ new Set([
    "Math",
    "Browser",
    "console",
    "print",
    "undefined",
    "null",
    "true",
    "false",
    "NaN",
    "parseInt",
    "parseFloat",
    "isNaN",
    "isFinite",
    "String",
    "Number",
    "Boolean",
    "Array",
    "Object",
    "Date",
    "RegExp",
    ...Object.keys(X3D_TYPE_TO_PASCAL),
    "SFMatrix3f",
    "SFMatrix4f",
    "SFMatrix3d",
    "SFMatrix4d",
    "SFImage",
    "MFMatrix3f",
    "MFMatrix4f",
    "MFMatrix3d",
    "MFMatrix4d",
    "MFImage",
    ...BROWSER_DOM_IDENTS,
    ...DOM_XML_IDENTS
  ]);
  const JS_BUILTIN_FUNCTIONS = /* @__PURE__ */ new Set([
    ...Object.keys(X3D_TYPE_TO_PASCAL),
    "SFMatrix3f",
    "SFMatrix4f",
    "SFMatrix3d",
    "SFMatrix4d",
    "SFImage",
    "MFMatrix3f",
    "MFMatrix4f",
    "MFMatrix3d",
    "MFMatrix4d",
    "MFImage",
    "Array",
    "String",
    "Number",
    "Boolean",
    "Object",
    "Function",
    "Date",
    "RegExp",
    "parseInt",
    "parseFloat",
    "isNaN",
    "isFinite",
    "print",
    "DOMParser",
    "XMLSerializer",
    "Blob",
    "FileReader",
    "setTimeout",
    "clearTimeout"
  ]);
  const topDeclaredNames = /* @__PURE__ */ new Set();
  const scanTopVarNames = (node) => {
    if (!node || typeof node !== "object") return;
    const n = node;
    if (n.type === "VarDecl") {
      for (const d of n.decls) topDeclaredNames.add(d.name);
    }
    for (const k of Object.keys(n)) {
      const ch = n[k];
      if (Array.isArray(ch)) ch.forEach((c) => {
        if (c && c.type !== "FunctionDecl") scanTopVarNames(c);
      });
      else if (ch && typeof ch === "object" && ch.type !== "FunctionDecl") scanTopVarNames(ch);
    }
  };
  topLevelStmts.forEach(scanTopVarNames);
  const isDirectIdent = (node, name) => !!(node && node.type === "Identifier" && node.name === name);
  const inferredFieldList = [];
  if (autoInferFields && explicitFields.length === 0) {
    const extKinds = /* @__PURE__ */ new Map();
    const collectLocalDeclared = (node, out) => {
      if (!node || typeof node !== "object") return;
      const n = node;
      if (n.type === "VarDecl") {
        for (const d of n.decls) out.add(d.name);
      } else if (n.type === "ForInOf") {
        out.add(n.leftVar);
      } else if (n.type === "FunctionDecl") {
        out.add(n.name);
        for (const p of n.params) out.add(p);
      } else if (n.type === "Try" && n.handler && n.handler.param) {
        out.add(n.handler.param);
      }
      for (const k of Object.keys(n)) {
        const ch = n[k];
        if (Array.isArray(ch)) ch.forEach((c) => collectLocalDeclared(c, out));
        else if (ch && typeof ch === "object") collectLocalDeclared(ch, out);
      }
    };
    const inspectExternalUse = (node, bound) => {
      if (!node || typeof node !== "object") return;
      const n = node;
      if (n.type === "Index" && n.object && n.object.type === "Identifier") {
        const nm = n.object.name;
        if (!bound.has(nm) && !topDeclaredNames.has(nm) && !functions.has(nm) && !BUILTIN_GLOBAL_IDENTS.has(nm)) {
          extKinds.set(nm, "MFNode");
        }
      } else if (n.type === "Member" && n.object && n.object.type === "Identifier") {
        const nm = n.object.name;
        if (!bound.has(nm) && !topDeclaredNames.has(nm) && !functions.has(nm) && !BUILTIN_GLOBAL_IDENTS.has(nm)) {
          if (!extKinds.has(nm)) extKinds.set(nm, n.property === "length" ? "MFNode" : "SFNode");
        }
      }
      for (const k of Object.keys(n)) {
        const ch = n[k];
        if (Array.isArray(ch)) ch.forEach((c) => inspectExternalUse(c, bound));
        else if (ch && typeof ch === "object") inspectExternalUse(ch, bound);
      }
    };
    const emptySet = /* @__PURE__ */ new Set();
    topLevelStmts.forEach((st) => inspectExternalUse(st, emptySet));
    for (const fn of functions.values()) {
      const bound = new Set(fn.params);
      collectLocalDeclared(fn.body, bound);
      inspectExternalUse(fn.body, bound);
    }
    for (const [name, x3dType] of extKinds.entries()) {
      const fm = {
        name,
        type: x3dType,
        isMF: x3dType === "MFNode",
        accessType: "initializeOnly",
        varName: name,
        pascalType: X3D_TYPE_TO_PASCAL[x3dType],
        defaultVal: "nil",
        inferred: true
      };
      fieldMap.set(name, fm);
      inferredFieldList.push({ name, type: x3dType, accessType: "initializeOnly", varName: name });
    }
  }
  const domListenerFns = /* @__PURE__ */ new Set();
  const inputListeners = [];
  let usesInputEvents = false;
  {
    const scanDomListeners = (node) => {
      if (!node || typeof node !== "object") return;
      const n = node;
      if (n.type === "Call" && n.callee && n.callee.type === "Member" && (n.callee.property === "addEventListener" || n.callee.property === "removeEventListener") && Array.isArray(n.args)) {
        for (const a of n.args) {
          if (a && a.type === "Identifier" && functions.has(a.name)) domListenerFns.add(a.name);
        }
        const t0 = n.args[0];
        const f1 = n.args[1];
        if (n.callee.property === "addEventListener" && t0 && t0.type === "Literal" && t0.kind === "string" && INPUT_EVENT_TYPES[t0.value] && f1 && f1.type === "Identifier" && functions.has(f1.name)) {
          inputListeners.push({ evType: t0.value, fnName: f1.name });
        }
      } else if (n.type === "Assign" && n.op === "=" && n.left && n.left.type === "Member" && INPUT_ON_PROPS[n.left.property] && n.right && n.right.type === "Identifier" && functions.has(n.right.name)) {
        domListenerFns.add(n.right.name);
        inputListeners.push({ evType: INPUT_ON_PROPS[n.left.property], fnName: n.right.name });
      } else if (n.type === "Assign" && n.left && n.left.type === "Member" && n.left.object && n.left.object.type === "Identifier" && (n.left.object.name === "window" || n.left.object.name === "document") && n.right && n.right.type === "Identifier" && functions.has(n.right.name)) {
        domListenerFns.add(n.right.name);
      }
      for (const k of Object.keys(n)) {
        const ch = n[k];
        if (Array.isArray(ch)) ch.forEach(scanDomListeners);
        else if (ch && typeof ch === "object") scanDomListeners(ch);
      }
    };
    topLevelStmts.forEach(scanDomListeners);
    for (const fn of functions.values()) scanDomListeners(fn.body);
    const seenReg = /* @__PURE__ */ new Set();
    for (let i = inputListeners.length - 1; i >= 0; i--) {
      const key = inputListeners[i].evType + "|" + inputListeners[i].fnName;
      if (seenReg.has(key)) inputListeners.splice(i, 1);
      else seenReg.add(key);
    }
    usesInputEvents = inputListeners.length > 0;
  }
  const inputListenerFns = new Set(inputListeners.map((l) => l.fnName));
  const autoDetectedHandlers = /* @__PURE__ */ new Set();
  const autoHandlerParamTypes = /* @__PURE__ */ new Map();
  {
    const callCounts = /* @__PURE__ */ new Map();
    const scanAllCalls = (node) => {
      if (!node || typeof node !== "object") return;
      const n = node;
      if (n.type === "Call" && n.callee && n.callee.type === "Identifier") {
        const list = callCounts.get(n.callee.name) || [];
        list.push(n.args);
        callCounts.set(n.callee.name, list);
      }
      for (const k of Object.keys(n)) {
        const ch = n[k];
        if (Array.isArray(ch)) ch.forEach(scanAllCalls);
        else if (ch && typeof ch === "object") scanAllCalls(ch);
      }
    };
    topLevelStmts.forEach(scanAllCalls);
    for (const fn of functions.values()) scanAllCalls(fn.body);
    const isTryWrapperHandler = (fn) => {
      const stmts = fn.body.body.filter((s) => s.type !== "Empty");
      return stmts.length === 1 && stmts[0].type === "Try" && !!stmts[0].handler;
    };
    for (const [fnName, fn] of functions.entries()) {
      if (domListenerFns.has(fnName)) continue;
      if (fnName === "initialize" || fnName === "shutdown" || fnName.startsWith("set_")) {
        autoDetectedHandlers.add(fnName);
        continue;
      }
      if (explicitFields.length === 0 && fn.params.length === 1) {
        const calls = callCounts.get(fnName) || [];
        if (calls.length === 0) {
          autoDetectedHandlers.add(fnName);
        } else if (isTryWrapperHandler(fn) && calls.every((args) => args.length === 1 && args[0].type === "Literal" && args[0].value === "0")) {
          autoDetectedHandlers.add(fnName);
        }
      }
    }
    for (const fnName of autoDetectedHandlers) {
      if (fnName === "initialize" || fnName === "shutdown" || fieldMap.has(fnName)) continue;
      const fn = functions.get(fnName);
      if (!fn || fn.params.length === 0) continue;
      const pName = fn.params[0];
      const bodyStr = JSON.stringify(fn.body);
      let inferredX3D = "SFTime";
      if (/rot[XYZ]|drag\(/.test(fnName) || bodyStr.includes(`"name":"drag"`)) inferredX3D = "SFRotation";
      else if (/slide/.test(fnName) || bodyStr.includes(`"name":"slide"`)) inferredX3D = "SFVec3f";
      else if (/^ov|^ac|overJoint|overBtn|overSlider|overBox|actCtl/.test(fnName) || pName === "b") inferredX3D = "SFBool";
      else if (/typed/.test(fnName) || pName === "str") inferredX3D = "SFString";
      autoHandlerParamTypes.set(fnName, inferredX3D);
    }
  }
  const isHandlerName = (fnName) => {
    if (fnName === "initialize" || fnName === "shutdown") return true;
    const f = fieldMap.get(fnName);
    if (f && (f.accessType === "inputOnly" || f.accessType === "inputOutput")) return true;
    if (fnName.startsWith("set_")) {
      const base = fieldMap.get(fnName.slice(4));
      if (base && base.accessType === "inputOutput") return true;
    }
    return autoDetectedHandlers.has(fnName);
  };
  const exprMentionsIdent = (node, name) => {
    if (!node || typeof node !== "object") return false;
    const n = node;
    if (n.type === "Identifier" && n.name === name) return true;
    for (const k of Object.keys(n)) {
      const child = n[k];
      if (Array.isArray(child)) {
        if (child.some((c) => exprMentionsIdent(c, name))) return true;
      } else if (child && typeof child === "object") {
        if (exprMentionsIdent(child, name)) return true;
      }
    }
    return false;
  };
  const usesAsInteger = (node, paramName) => {
    if (!node || typeof node !== "object") return false;
    const n = node;
    if (n.type === "For") {
      const simple = isSimpleForLoop(n);
      if (simple && (isDirectIdent(simple.endNode, paramName) || isDirectIdent(simple.startExpr, paramName))) {
        return true;
      }
    }
    if (n.type === "Index" && isDirectIdent(n.index, paramName)) return true;
    if (n.type === "Binary" && ["%", "<<", ">>", ">>>", "&", "|", "^"].includes(n.op) && (isDirectIdent(n.left, paramName) || isDirectIdent(n.right, paramName))) {
      return true;
    }
    if (n.type === "Call" && n.callee && n.callee.type === "Member" && n.callee.property === "charAt" && isDirectIdent(n.args[0], paramName)) {
      return true;
    }
    for (const k of Object.keys(n)) {
      const child = n[k];
      if (Array.isArray(child)) {
        if (child.some((c) => c && c.type !== "FunctionDecl" && usesAsInteger(c, paramName))) return true;
      } else if (child && typeof child === "object" && child.type !== "FunctionDecl") {
        if (usesAsInteger(child, paramName)) return true;
      }
    }
    return false;
  };
  const usesAsBoolean = (node, paramName) => {
    if (!node || typeof node !== "object") return false;
    const n = node;
    if (n.type === "If" && isDirectIdent(n.test, paramName)) return true;
    if (n.type === "Unary" && n.op === "!" && isDirectIdent(n.arg, paramName)) return true;
    for (const k of Object.keys(n)) {
      const child = n[k];
      if (Array.isArray(child)) {
        if (child.some((c) => c && c.type !== "FunctionDecl" && usesAsBoolean(c, paramName))) return true;
      } else if (child && typeof child === "object" && child.type !== "FunctionDecl") {
        if (usesAsBoolean(child, paramName)) return true;
      }
    }
    return false;
  };
  const containsStringLiteral = (node) => {
    if (!node || typeof node !== "object") return false;
    const n = node;
    if (n.type === "Literal" && n.kind === "string") return true;
    for (const k of Object.keys(n)) {
      const child = n[k];
      if (Array.isArray(child)) {
        if (child.some((c) => containsStringLiteral(c))) return true;
      } else if (child && typeof child === "object") {
        if (containsStringLiteral(child)) return true;
      }
    }
    return false;
  };
  const usesAsString = (node, paramName) => {
    if (!node || typeof node !== "object") return false;
    const n = node;
    if (n.type === "Binary" && n.op === "+" && (isDirectIdent(n.left, paramName) && n.left.name === paramName && containsStringLiteral(n.right) || isDirectIdent(n.right, paramName) && n.right.name === paramName && containsStringLiteral(n.left))) {
      if (isDirectIdent(n.left, paramName) && n.right.type === "Literal" && n.right.value === "" || isDirectIdent(n.right, paramName) && n.left.type === "Literal" && n.left.value === "") {
        return true;
      }
    }
    if (n.type === "Assign" && n.op === "=" && isDirectIdent(n.left, paramName) && n.right.type === "Literal" && n.right.kind === "string") {
      return true;
    }
    if (n.type === "Binary" && ["==", "===", "!=", "!=="].includes(n.op) && (isDirectIdent(n.left, paramName) && n.right.type === "Literal" && n.right.kind === "string" || isDirectIdent(n.right, paramName) && n.left.type === "Literal" && n.left.kind === "string")) {
      return true;
    }
    if (n.type === "Call" && n.callee && n.callee.type === "Member") {
      const c = n.callee;
      if (c.object && c.object.type === "Identifier" && c.object.name === paramName && ["indexOf", "lastIndexOf", "substring", "substr", "slice", "charAt", "split", "toLowerCase", "toUpperCase", "trim"].includes(
        c.property
      )) {
        return true;
      }
    }
    for (const k of Object.keys(n)) {
      const child = n[k];
      if (Array.isArray(child)) {
        if (child.some((c) => c && c.type !== "FunctionDecl" && usesAsString(c, paramName))) return true;
      } else if (child && typeof child === "object" && child.type !== "FunctionDecl") {
        if (usesAsString(child, paramName)) return true;
      }
    }
    return false;
  };
  const usesOnlyAsConcatString = (node, paramName) => {
    let sawStrConcat = false;
    let sawNumericOrIndex = false;
    const scan = (nd) => {
      if (!nd || typeof nd !== "object") return;
      const n = nd;
      if (n.type === "Index" && isDirectIdent(n.index, paramName)) sawNumericOrIndex = true;
      if (n.type === "New" && n.args.some((a) => isDirectIdent(a, paramName))) {
        sawNumericOrIndex = true;
      }
      if (n.type === "Binary") {
        if (n.op === "+" && (isDirectIdent(n.left, paramName) && containsStringLiteral(n.right) || isDirectIdent(n.right, paramName) && containsStringLiteral(n.left))) {
          sawStrConcat = true;
        } else if (["-", "*", "/", "%", "<", ">", "<=", ">="].includes(n.op) && (isDirectIdent(n.left, paramName) || isDirectIdent(n.right, paramName))) {
          sawNumericOrIndex = true;
        }
      }
      for (const k of Object.keys(n)) {
        const ch = n[k];
        if (Array.isArray(ch)) ch.forEach((c) => {
          if (c && c.type !== "FunctionDecl") scan(c);
        });
        else if (ch && typeof ch === "object" && ch.type !== "FunctionDecl") scan(ch);
      }
    };
    scan(node);
    return sawStrConcat && !sawNumericOrIndex;
  };
  const usesAsVector = (node, paramName) => {
    const vec4Props = /* @__PURE__ */ new Set(["w", "angle"]);
    const vec4Methods = /* @__PURE__ */ new Set(["slerp", "inverse", "multVec"]);
    const vec3Props = /* @__PURE__ */ new Set(["x", "y", "z", "r", "g", "b"]);
    const vecMethods = /* @__PURE__ */ new Set(["normalize", "cross", "dot", "add", "subtract", "divide", "negate", "length", "equals"]);
    const vecPairMethods = /* @__PURE__ */ new Set(["add", "subtract", "dot", "cross", "equals"]);
    const scan = (n) => {
      if (!n || typeof n !== "object") return null;
      const nd = n;
      if (nd.type === "Member" && isDirectIdent(nd.object, paramName)) {
        if (vec4Props.has(nd.property)) return "TVector4";
        if (vec3Props.has(nd.property)) return "TVector3";
      }
      if (nd.type === "Call" && nd.callee && nd.callee.type === "Member") {
        const c = nd.callee;
        if (isDirectIdent(c.object, paramName)) {
          if (vec4Methods.has(c.property)) return "TVector4";
          if (vecMethods.has(c.property)) return "TVector3";
        }
        if (vecPairMethods.has(c.property) && nd.args.some((a) => isDirectIdent(a, paramName))) {
          return "TVector3";
        }
      }
      let found = null;
      for (const k of Object.keys(nd)) {
        const child = nd[k];
        if (Array.isArray(child)) {
          for (const ch of child) {
            if (ch && typeof ch === "object" && ch.type !== "FunctionDecl") {
              const res = scan(ch);
              if (res === "TVector4") return "TVector4";
              if (res) found = res;
            }
          }
        } else if (child && typeof child === "object" && child.type !== "FunctionDecl") {
          const res = scan(child);
          if (res === "TVector4") return "TVector4";
          if (res) found = res;
        }
      }
      return found;
    };
    return scan(node);
  };
  const usesAsInputEvent = (node, paramName) => {
    const scanInput = (n) => {
      if (!n || typeof n !== "object") return false;
      const nd = n;
      if (nd.type === "Member" && isDirectIdent(nd.object, paramName) && (UNAMBIGUOUS_INPUT_EVENT_FIELDS.has(nd.property) || INPUT_EVENT_METHODS.has(nd.property))) {
        return true;
      }
      for (const k of Object.keys(nd)) {
        const ch = nd[k];
        if (Array.isArray(ch)) {
          if (ch.some((c) => c && typeof c === "object" && c.type !== "FunctionDecl" && scanInput(c))) {
            return true;
          }
        } else if (ch && typeof ch === "object" && ch.type !== "FunctionDecl" && scanInput(ch)) {
          return true;
        }
      }
      return false;
    };
    return scanInput(node);
  };
  const usesAsDomNode = (node, paramName) => {
    const scanDom = (n) => {
      if (!n || typeof n !== "object") return false;
      const nd = n;
      if (nd.type === "Member" && isDirectIdent(nd.object, paramName) && DOM_XML_MEMBERS.has(nd.property) && nd.property !== "item" && nd.property !== "children" && !isBrowserOnlyMember(nd.property, nd.object)) {
        return true;
      }
      for (const k of Object.keys(nd)) {
        const ch = nd[k];
        if (Array.isArray(ch)) {
          if (ch.some((c) => c && typeof c === "object" && c.type !== "FunctionDecl" && scanDom(c))) {
            return true;
          }
        } else if (ch && typeof ch === "object" && ch.type !== "FunctionDecl" && scanDom(ch)) {
          return true;
        }
      }
      return false;
    };
    return scanDom(node);
  };
  const usesAsNode = (node, paramName) => {
    const nonNodeProps = /* @__PURE__ */ new Set([
      "x",
      "y",
      "z",
      "w",
      "r",
      "g",
      "b",
      "a",
      "angle",
      "length",
      "normalize",
      "cross",
      "dot",
      "add",
      "subtract",
      "multiply",
      "divide",
      "negate",
      "slerp",
      "inverse",
      "multVec",
      "equals",
      "toString",
      "toFixed",
      "indexOf",
      "lastIndexOf",
      "substring",
      "substr",
      "slice",
      "charAt",
      "split",
      "toLowerCase",
      "toUpperCase",
      "trim",
      "push",
      "join",
      "forEach",
      "map",
      "filter",
      "find",
      "some",
      "every",
      ...DOM_ONLY_MEMBERS
    ]);
    const scan = (n) => {
      if (!n || typeof n !== "object") return false;
      const nd = n;
      if (nd.type === "Member" && isDirectIdent(nd.object, paramName) && !nonNodeProps.has(nd.property)) {
        return true;
      }
      for (const k of Object.keys(nd)) {
        const child = nd[k];
        if (Array.isArray(child)) {
          if (child.some((c) => c && typeof c === "object" && c.type !== "FunctionDecl" && scan(c))) return true;
        } else if (child && typeof child === "object" && child.type !== "FunctionDecl") {
          if (scan(child)) return true;
        }
      }
      return false;
    };
    return scan(node);
  };
  const usesAsArray = (node, paramName) => {
    if (!node || typeof node !== "object") return false;
    const n = node;
    if (n.type === "Index" && isDirectIdent(n.object, paramName)) return true;
    if (n.type === "Call" && n.callee && n.callee.type === "Member" && isDirectIdent(n.callee.object, paramName) && (n.callee.property === "push" || n.callee.property === "join" || n.callee.property === "forEach")) {
      return true;
    }
    for (const k of Object.keys(n)) {
      const child = n[k];
      if (Array.isArray(child)) {
        if (child.some((c) => c && typeof c === "object" && c.type !== "FunctionDecl" && usesAsArray(c, paramName))) return true;
      } else if (child && typeof child === "object" && child.type !== "FunctionDecl") {
        if (usesAsArray(child, paramName)) return true;
      }
    }
    return false;
  };
  const usesElementsAsString = (node, paramName) => {
    if (!node || typeof node !== "object") return false;
    if (node.type === "Call" && node.callee && node.callee.type === "Member" && isDirectIdent(node.callee.object, paramName) && ["forEach", "map", "filter", "some", "every", "find"].includes(node.callee.property)) {
      const cb = node.args && node.args[0];
      if (cb && cb.params && cb.params[0]) {
        const elem = typeof cb.params[0] === "string" ? cb.params[0] : cb.params[0].name;
        if (usesAsString(cb.body, elem)) return true;
      }
    }
    return Object.values(node).some((child) => child && typeof child === "object" && usesElementsAsString(child, paramName));
  };
  const resolveNodeFieldX3DType = (objExpr, propName) => {
    if (propName === "keyValue" || propName === "value_changed") {
      const ident = (objExpr && objExpr.type === "Identifier" ? objExpr.name : getRootIdent(objExpr)) || "";
      if (/orientation|oi\d*$/i.test(ident)) return propName === "keyValue" ? "MFRotation" : "SFRotation";
      if (/color|ci\d*$/i.test(ident)) return propName === "keyValue" ? "MFColor" : "SFColor";
      if (/scalar|si\d*$/i.test(ident)) return propName === "keyValue" ? "MFFloat" : "SFFloat";
      if (/position|pi\d*$/i.test(ident)) return propName === "keyValue" ? "MFVec3f" : "SFVec3f";
    }
    const lookupProp = (name) => {
      if (protoFieldTypes[name]) return protoFieldTypes[name];
      if (objExpr && objExpr.type === "Identifier") {
        const stripped = upperCaseFirst(objExpr.name.replace(/Node$/i, ""));
        if (schemaFieldTypes[stripped] && schemaFieldTypes[stripped][name]) {
          return schemaFieldTypes[stripped][name];
        }
      }
      const preferredNodes = [
        "HAnimJoint",
        "Viewpoint",
        "NavigationInfo",
        "Transform",
        "PositionInterpolator",
        "OrientationInterpolator",
        "ScalarInterpolator",
        "ColorInterpolator",
        "TimeSensor",
        "CylinderSensor",
        "PlaneSensor",
        "Switch",
        "PhysicalMaterial",
        "IORMaterialExtension",
        "IridescenceMaterialExtension",
        "UnlitMaterial",
        "Material",
        "Group",
        "Text"
      ];
      for (const nType of preferredNodes) {
        if (schemaFieldTypes[nType] && schemaFieldTypes[nType][name]) {
          return schemaFieldTypes[nType][name];
        }
      }
      if (FALLBACK_NODE_FIELD_TYPES[name]) return FALLBACK_NODE_FIELD_TYPES[name];
      for (const nType of Object.keys(schemaFieldTypes)) {
        if (schemaFieldTypes[nType] && schemaFieldTypes[nType][name]) return schemaFieldTypes[nType][name];
      }
      return null;
    };
    let found = lookupProp(propName);
    if (!found && propName.startsWith("set_")) found = lookupProp(propName.slice(4));
    if (!found && propName.endsWith("_changed")) found = lookupProp(propName.slice(0, -"_changed".length));
    return found;
  };
  const isUnwrappedSFNodeValueExpr = (objExpr, propName) => {
    if (propName !== "value" || !objExpr || objExpr.type !== "Identifier") return false;
    const fm = fieldMap.get(objExpr.name);
    if (!fm || fm.type !== "SFNode") return false;
    return !/meta/i.test(objExpr.name);
  };
  const scriptGlobals = /* @__PURE__ */ new Map();
  const emptyGlobalArrays = /* @__PURE__ */ new Set();
  const allEmptyInitArrays = /* @__PURE__ */ new Set();
  const emptyGlobalMaps = /* @__PURE__ */ new Set();
  const nullInitGlobals = /* @__PURE__ */ new Set();
  const allNullInitGlobals = /* @__PURE__ */ new Set();
  const nullableVectorGlobals = /* @__PURE__ */ new Set();
  let activeNullableVectorVars = nullableVectorGlobals;
  const helperReturnTypes = /* @__PURE__ */ new Map();
  const activeNestedReturnTypes = /* @__PURE__ */ new Map();
  const activeNestedFnParams = /* @__PURE__ */ new Map();
  const skippedBrowserVars = /* @__PURE__ */ new Set();
  let activeSkippedBrowserVars = skippedBrowserVars;
  const pascalTypeToRoughKind = (pt) => {
    if (!pt) return "unknown";
    if (pt === "String") return "string";
    if (pt === "Boolean") return "bool";
    if (pt === "Integer" || pt === "Int32" || pt === "Single" || pt === "Double") return "number";
    if (pt.startsWith("array of ")) return "array";
    return "object";
  };
  const classifyRoughExprKind = (expr, curKinds) => {
    if (!expr) return "unknown";
    if (expr.type === "Literal") {
      if (expr.kind === "string") return "string";
      if (expr.kind === "boolean") return "bool";
      if (expr.kind === "number" || expr.kind === "nan") return "number";
      if (expr.kind === "null" || expr.kind === "undefined") return "null";
    }
    if (expr.type === "ArrayLiteral") return "array";
    if (expr.type === "ObjectLiteral") return "object";
    if (expr.type === "New") return "object";
    if (expr.type === "Identifier") {
      if (curKinds.has(expr.name)) return curKinds.get(expr.name);
      if (fieldMap.has(expr.name)) return pascalTypeToRoughKind(fieldMap.get(expr.name).pascalType);
      if (scriptGlobals.has(expr.name) && !emptyGlobalArrays.has(expr.name) && !nullInitGlobals.has(expr.name)) {
        return pascalTypeToRoughKind(scriptGlobals.get(expr.name));
      }
    }
    if (expr.type === "Index" && expr.object && expr.object.type === "Identifier") {
      const nm = expr.object.name;
      if (fieldMap.has(nm)) {
        const fm = fieldMap.get(nm);
        if (fm.type === "MFString") return "string";
        if (fm.type === "MFInt32" || fm.type === "MFFloat" || fm.type === "MFDouble") return "number";
        if (fm.type === "MFBool") return "bool";
        if (fm.type === "MFNode") return "object";
      }
      if (scriptGlobals.has(nm) && !emptyGlobalArrays.has(nm) && !nullInitGlobals.has(nm)) {
        const gt = scriptGlobals.get(nm);
        if (gt.startsWith("array of ")) return pascalTypeToRoughKind(gt.slice("array of ".length));
        if (gt === "TJsStrIntMap") return "number";
        if (gt === "TJsIntBoolMap") return "bool";
        if (gt === "TJsStrNodeMap" || gt === "TJsStrDomNodeMap") return "object";
      }
      if (curKinds.has(nm + "[]")) return curKinds.get(nm + "[]");
    }
    if (expr.type === "Binary") {
      if (["==", "===", "!=", "!==", "<", ">", "<=", ">=", "&&", "||"].includes(expr.op)) return "bool";
      if (["-", "*", "/", "%", "<<", ">>", ">>>", "&", "|", "^"].includes(expr.op)) return "number";
      if (expr.op === "+") {
        const lk = classifyRoughExprKind(expr.left, curKinds);
        const rk = classifyRoughExprKind(expr.right, curKinds);
        if (lk === "string" || rk === "string") return "string";
        return "number";
      }
    }
    return "unknown";
  };
  const disambiguateFunctionVarDecls = (fnBody, paramList, isHandler) => {
    const firstDecls = /* @__PURE__ */ new Map();
    for (const p of paramList) firstDecls.set(p, "param");
    const renameMap = /* @__PURE__ */ new Map();
    const allUsedNames = /* @__PURE__ */ new Set([...paramList, ...fieldMap.keys()]);
    const allUsedLowerNames = /* @__PURE__ */ new Set(["time"]);
    if (isHandler) allUsedLowerNames.add("value");
    for (const p of paramList) allUsedLowerNames.add(sanitizeId(p).toLowerCase());
    for (const k of fieldMap.keys()) allUsedLowerNames.add(sanitizeId(k).toLowerCase());
    for (const k of scriptGlobals.keys()) allUsedLowerNames.add(sanitizeId(k).toLowerCase());
    const collectNames = (nd) => {
      if (!nd || typeof nd !== "object") return;
      const n = nd;
      if (n.type === "Identifier") {
        allUsedNames.add(n.name);
        allUsedLowerNames.add(sanitizeId(n.name).toLowerCase());
      }
      if (n.type === "VarDecl") {
        for (const d of n.decls) {
          allUsedNames.add(d.name);
          allUsedLowerNames.add(sanitizeId(d.name).toLowerCase());
        }
      }
      if (n.type === "ForInOf") {
        allUsedNames.add(n.leftVar);
        allUsedLowerNames.add(sanitizeId(n.leftVar).toLowerCase());
      }
      if (n.type === "Try" && n.handler && n.handler.param) {
        allUsedNames.add(n.handler.param);
        allUsedLowerNames.add(sanitizeId(n.handler.param).toLowerCase());
      }
      if (n.type === "FunctionDecl") {
        allUsedNames.add(n.name);
        allUsedLowerNames.add(sanitizeId(n.name).toLowerCase());
      }
      for (const k of Object.keys(n)) {
        const ch = n[k];
        if (Array.isArray(ch)) ch.forEach(collectNames);
        else if (ch && typeof ch === "object") collectNames(ch);
      }
    };
    collectNames(fnBody);
    const usedLowerToJsName = /* @__PURE__ */ new Map();
    usedLowerToJsName.set("time", "__pascal_Time__");
    if (isHandler) {
      usedLowerToJsName.set(
        "value",
        paramList[0] && sanitizeId(paramList[0]).toLowerCase() === "value" ? paramList[0] : "__pascal_Value__"
      );
    }
    for (const p of paramList) {
      const lp = sanitizeId(p).toLowerCase();
      if (!usedLowerToJsName.has(lp)) usedLowerToJsName.set(lp, p);
    }
    const caseRenameMap = /* @__PURE__ */ new Map();
    const registerLocalDecl = (nm) => {
      if (!nm || fieldMap.has(nm) || scriptGlobals.has(nm) || paramList.includes(nm) || JS_BUILTIN_OBJECTS.has(nm)) {
        return;
      }
      const lower = sanitizeId(nm).toLowerCase();
      const existing = usedLowerToJsName.get(lower);
      if (!existing) {
        usedLowerToJsName.set(lower, nm);
        return;
      }
      if (existing === nm || caseRenameMap.has(nm)) return;
      let idx = 2;
      let candidate = `${nm}_${idx}`;
      while (allUsedNames.has(candidate) || allUsedLowerNames.has(sanitizeId(candidate).toLowerCase())) {
        idx++;
        candidate = `${nm}_${idx}`;
      }
      allUsedNames.add(candidate);
      allUsedLowerNames.add(sanitizeId(candidate).toLowerCase());
      caseRenameMap.set(nm, candidate);
    };
    const collectNestedFnNames = (nd) => {
      if (!nd || typeof nd !== "object") return;
      const n = nd;
      if (n.type === "FunctionDecl") {
        const lp = sanitizeId(n.name).toLowerCase();
        if (!usedLowerToJsName.has(lp)) usedLowerToJsName.set(lp, n.name);
        return;
      }
      for (const k of Object.keys(n)) {
        const ch = n[k];
        if (Array.isArray(ch)) ch.forEach(collectNestedFnNames);
        else if (ch && typeof ch === "object") collectNestedFnNames(ch);
      }
    };
    collectNestedFnNames(fnBody);
    const scanCaseDecls = (nd) => {
      if (!nd || typeof nd !== "object") return;
      const n = nd;
      if (n.type === "FunctionDecl") return;
      if (n.type === "VarDecl") {
        for (const d of n.decls) {
          if (d.init) scanCaseDecls(d.init);
          registerLocalDecl(d.name);
        }
        return;
      }
      if (n.type === "ForInOf") {
        registerLocalDecl(n.leftVar);
      } else if (n.type === "Try" && n.handler && n.handler.param) {
        registerLocalDecl(n.handler.param);
      } else if (n.type === "Assign" && n.left && n.left.type === "Identifier") {
        registerLocalDecl(n.left.name);
      }
      for (const k of Object.keys(n)) {
        const ch = n[k];
        if (Array.isArray(ch)) ch.forEach(scanCaseDecls);
        else if (ch && typeof ch === "object") scanCaseDecls(ch);
      }
    };
    for (const st of fnBody.body) scanCaseDecls(st);
    if (caseRenameMap.size > 0) {
      const rewriteCaseCollisions = (nd) => {
        if (!nd || typeof nd !== "object") return;
        const n = nd;
        if (n.type === "FunctionDecl") return;
        if (n.type === "Identifier" && caseRenameMap.has(n.name)) {
          n.name = caseRenameMap.get(n.name);
          return;
        }
        if (n.type === "VarDecl") {
          for (const d of n.decls) {
            if (d.init) rewriteCaseCollisions(d.init);
            if (caseRenameMap.has(d.name)) d.name = caseRenameMap.get(d.name);
          }
          return;
        }
        if (n.type === "ForInOf" && caseRenameMap.has(n.leftVar)) {
          n.leftVar = caseRenameMap.get(n.leftVar);
        } else if (n.type === "Try" && n.handler && n.handler.param && caseRenameMap.has(n.handler.param)) {
          n.handler.param = caseRenameMap.get(n.handler.param);
        }
        for (const k of Object.keys(n)) {
          if (k === "property" && n.type === "Member") continue;
          if (k === "callee" && n.type === "Call" && n.callee && n.callee.type === "Identifier") {
            for (const a of n.args) rewriteCaseCollisions(a);
            continue;
          }
          const ch = n[k];
          if (Array.isArray(ch)) ch.forEach(rewriteCaseCollisions);
          else if (ch && typeof ch === "object") rewriteCaseCollisions(ch);
        }
      };
      for (const st of fnBody.body) rewriteCaseCollisions(st);
    }
    const rewriteIdents = (nd) => {
      if (!nd || typeof nd !== "object") return;
      const n = nd;
      if (n.type === "FunctionDecl") return;
      if (n.type === "Identifier" && renameMap.has(n.name)) {
        n.name = renameMap.get(n.name);
        return;
      }
      if (n.type === "VarDecl") {
        for (const d of n.decls) {
          if (d.init) rewriteIdents(d.init);
          const initKind = classifyRoughExprKind(d.init, firstDecls);
          if (firstDecls.has(d.name)) {
            const prevKind = firstDecls.get(d.name);
            const compatible = prevKind === initKind || prevKind === "unknown" || initKind === "unknown" || prevKind === "null" || initKind === "null";
            if (!compatible && prevKind !== "param") {
              let idx = 2;
              let candidate = `${d.name}${idx}`;
              while (allUsedNames.has(candidate) || allUsedLowerNames.has(sanitizeId(candidate).toLowerCase())) {
                idx++;
                candidate = `${d.name}${idx}`;
              }
              allUsedNames.add(candidate);
              allUsedLowerNames.add(sanitizeId(candidate).toLowerCase());
              renameMap.set(d.name, candidate);
              d.name = candidate;
              firstDecls.set(candidate, initKind);
              continue;
            }
          } else {
            firstDecls.set(d.name, initKind);
          }
          if (renameMap.has(d.name)) renameMap.delete(d.name);
        }
        return;
      }
      for (const k of Object.keys(n)) {
        if (k === "property" && n.type === "Member") continue;
        if (k === "callee" && n.type === "Call" && n.callee && n.callee.type === "Identifier") {
          for (const a of n.args) rewriteIdents(a);
          continue;
        }
        const ch = n[k];
        if (Array.isArray(ch)) ch.forEach(rewriteIdents);
        else if (ch && typeof ch === "object") rewriteIdents(ch);
      }
    };
    for (const st of fnBody.body) rewriteIdents(st);
  };
  const inferExprTypeBasic = (expr) => {
    if (!expr) return "Single";
    if (expr.type === "Literal") {
      if (expr.kind === "boolean") return "Boolean";
      if (expr.kind === "string") return "String";
      if (expr.kind === "nan") return "Single";
      if (expr.kind === "number") return /[eE.]/.test(expr.value) ? "Single" : "Integer";
    }
    if (expr.type === "New" && expr.callee && expr.callee.type === "Identifier") {
      const t = X3D_TYPE_TO_PASCAL[expr.callee.name];
      if (t) return t;
    }
    if (expr.type === "Member" && expr.property === "length") return "Integer";
    if (expr.type === "Binary" && ["==", "!=", "===", "!==", "<", ">", "<=", ">=", "&&", "||"].includes(expr.op)) {
      return "Boolean";
    }
    return "Single";
  };
  const domMemberType = (prop) => {
    switch (prop) {
      case "tagName":
      case "nodeName":
      case "nodeValue":
      case "textContent":
        return "String";
      case "nodeType":
        return "Integer";
      case "documentElement":
      case "firstChild":
      case "lastChild":
      case "parentNode":
      case "nextSibling":
      case "previousSibling":
      case "ownerDocument":
        return "TDOMNode";
      case "childNodes":
      case "children":
        return "array of TDOMNode";
      default:
        return null;
    }
  };
  const domCallType = (objNode, prop, localScope, curParamTypeMap, catchParamMap) => {
    if (!DOM_XML_MEMBERS.has(prop)) return null;
    const ot = inferPascalType(objNode, localScope, curParamTypeMap, catchParamMap);
    if (ot === "TObject") {
      if (prop === "parseFromString") return "TDOMNode";
      if (prop === "serializeToString") return "String";
      return null;
    }
    if (ot === "array of TDOMNode" && prop === "item") return "TDOMNode";
    if (ot !== "TDOMNode") return null;
    switch (prop) {
      case "getAttribute":
        return "String";
      case "hasAttribute":
      case "hasChildNodes":
        return "Boolean";
      case "getElementsByTagName":
        return "array of TDOMNode";
      case "createElement":
      case "createTextNode":
      case "appendChild":
      case "removeChild":
      case "insertBefore":
      case "cloneNode":
      case "getElementById":
        return "TDOMNode";
      default:
        return null;
    }
  };
  const inferPascalType = (expr, localScope, curParamTypeMap, catchParamMap) => {
    if (jsObj.arrays.size && expr) {
      if (isFindById(expr)) return JSOBJ;
      if (expr.type === "Identifier" && jsObj.arrays.has(expr.name)) return "array of " + JSOBJ;
      if (expr.type === "Member" && expr.object.type === "Identifier" && jsObj.fields.has(expr.property) && inferPascalType(expr.object, localScope, curParamTypeMap, catchParamMap) === JSOBJ) return jsObj.fields.get(expr.property);
    }
    if (expr && expr.type === "Call" && expr.callee && expr.callee.type === "Member" && expr.callee.property === "from" && expr.callee.object && expr.callee.object.name === "Array" && expr.args.length === 1) {
      return inferPascalType(expr.args[0], localScope, curParamTypeMap, catchParamMap);
    }
    if (!expr || !expr.type) return "Single";
    if (isSceneCall(expr)) return "TX3DNode";
    if (expr.type === "Literal") {
      if (expr.kind === "boolean") return "Boolean";
      if (expr.kind === "string") return "String";
      if (expr.kind === "nan") return "Single";
      if (expr.kind === "null" || expr.kind === "undefined") return "TX3DNode";
      if (expr.kind === "regex") return "String";
      if (expr.kind === "number") return /[eE.]/.test(expr.value) ? "Single" : "Integer";
    }
    if (expr.type === "Identifier") {
      if (catchParamMap && catchParamMap.has(expr.name)) return "String";
      if (curParamTypeMap && curParamTypeMap.has(expr.name)) return curParamTypeMap.get(expr.name);
      if (localScope && localScope.has(expr.name)) return localScope.get(expr.name);
      if (fieldMap.has(expr.name)) return fieldMap.get(expr.name).pascalType;
      if (scriptGlobals.has(expr.name)) return scriptGlobals.get(expr.name);
    }
    if (expr.type === "ObjectLiteral") {
      if (expr.props.length === 0) {
        return "TJsStrNodeMap";
      }
      if (exprRecordOverride.has(expr)) return exprRecordOverride.get(expr);
      const pairs = expr.props.map((p) => ({
        key: p.key,
        type: inferPascalType(p.value, localScope, curParamTypeMap, catchParamMap)
      }));
      return registerRecordType(pairs);
    }
    if (expr.type === "ArrayLiteral") {
      const elems = expr.elements;
      if (elems.length === 0) return "array of Single";
      const elemTypes = elems.map((e) => inferPascalType(e, localScope, curParamTypeMap, catchParamMap));
      if (elemTypes.some((t) => t === "array of Single" || t === "array of Int32" || t === "array of String")) {
        if (elemTypes.includes("array of String")) return "array of array of String";
        if (elemTypes.every((t) => t === "array of Int32")) return "array of array of Int32";
        return "array of array of Single";
      }
      if (elemTypes.includes("String")) return "array of String";
      if (elemTypes.includes("TVector4Double")) return "array of TVector4Double";
      if (elemTypes.includes("TVector4")) return "array of TVector4";
      if (elemTypes.includes("TVector3Double")) return "array of TVector3Double";
      if (elemTypes.includes("TVector3")) return "array of TVector3";
      if (elemTypes.includes("TVector2Double")) return "array of TVector2Double";
      if (elemTypes.includes("TVector2")) return "array of TVector2";
      if (elemTypes.includes("TX3DNode")) return "array of TX3DNode";
      if (elemTypes.every((t) => t === "Boolean")) return "array of Boolean";
      if (elemTypes.every((t) => t === "Integer" || t === "Int32")) return "array of Int32";
      return "array of Single";
    }
    if (expr.type === "Index") {
      if (expr.object && expr.object.type === "Member" && inferPascalType(expr.object.object, localScope, curParamTypeMap, catchParamMap) === "TX3DNode") {
        const x3dT = resolveNodeFieldX3DType(expr.object.object, expr.object.property);
        if (x3dT && x3dT.startsWith("MF")) {
          const sfT = "SF" + x3dT.slice(2);
          if (X3D_TYPE_TO_PASCAL[sfT]) return X3D_TYPE_TO_PASCAL[sfT];
        }
      }
      const objType = inferPascalType(expr.object, localScope, curParamTypeMap, catchParamMap);
      if (objType === "TJsStrNodeMap") return "TX3DNode";
      if (objType === "TJsStrDomNodeMap") return "TDOMNode";
      if (objType === "TJsStrIntMap") return "Integer";
      if (objType === "TJsIntBoolMap") return "Boolean";
      if (objType === "TX3DNode") return "Single";
      if (objType === "String") return "String";
      if (["TVector2", "TVector3", "TVector4"].includes(objType)) return "Single";
      if (["TVector2Double", "TVector3Double", "TVector4Double"].includes(objType)) return "Double";
      if (objType.startsWith("array of ")) return objType.slice("array of ".length);
    }
    if (expr.type === "Member") {
      if (expr.property === "length") return "Integer";
      const ot = inferPascalType(expr.object, localScope, curParamTypeMap, catchParamMap);
      if (recordDefsByName.has(ot)) {
        const def = recordDefsByName.get(ot);
        const sanProp = sanitizeId(expr.property);
        const rf = def.fields.find((f) => f.fieldName === sanProp);
        if (rf) return rf.rawType;
      }
      if (ot === "TDOMNode") {
        const dt = domMemberType(expr.property);
        if (dt) return dt;
      }
      if (ot === "JsInputEvent" && INPUT_EVENT_FIELDS[expr.property]) return INPUT_EVENT_FIELDS[expr.property][1];
      if (ot === "TX3DNode") {
        if (isUnwrappedSFNodeValueExpr(expr.object, expr.property)) return "TX3DNode";
        const x3dT = resolveNodeFieldX3DType(expr.object, expr.property);
        if (x3dT && X3D_TYPE_TO_PASCAL[x3dT]) return X3D_TYPE_TO_PASCAL[x3dT];
      }
      if (["x", "y", "z", "w", "r", "g", "b", "a", "angle"].includes(expr.property)) {
        return ot.endsWith("Double") ? "Double" : "Single";
      }
      if (ot === "Single" && expr.property === "name") return "String";
    }
    if (expr.type === "Call" && expr.callee) {
      if (expr.callee.type === "Member") {
        const prop = expr.callee.property;
        {
          const domT = domCallType(expr.callee.object, prop, localScope, curParamTypeMap, catchParamMap);
          if (domT) return domT;
        }
        if (expr.callee.object && expr.callee.object.type === "Identifier" && expr.callee.object.name === "Math") {
          if (prop === "floor" || prop === "ceil" || prop === "round") return "Integer";
          if ((prop === "max" || prop === "min" || prop === "abs") && expr.args.length > 0 && expr.args.every((a) => {
            const at = inferPascalType(a, localScope, curParamTypeMap, catchParamMap);
            return at === "Integer" || at === "Int32";
          })) {
            return "Integer";
          }
          return "Single";
        }
        if (expr.callee.object && expr.callee.object.type === "Identifier" && expr.callee.object.name === "String" && prop === "fromCharCode") {
          return "String";
        }
        if (prop === "exec") return "array of String";
        if (prop === "split") return "array of String";
        if (prop === "join") return "String";
        if (["toString", "toFixed", "toLowerCase", "toUpperCase", "trim", "substring", "substr", "slice", "charAt", "toXMLString"].includes(prop)) {
          return "String";
        }
        if (prop === "indexOf" || prop === "lastIndexOf") return "Integer";
        if (prop === "getTime") return "Double";
        if (["normalize", "add", "subtract", "multiply", "divide", "negate", "slerp", "inverse"].includes(prop)) {
          return inferPascalType(expr.callee.object, localScope, curParamTypeMap, catchParamMap);
        }
        if (["length", "dot"].includes(prop)) return "Single";
        if (prop === "cross" || prop === "multVec" || prop === "getAxis") return "TVector3";
        if (prop === "equals") return "Boolean";
      } else if (expr.callee.type === "Identifier") {
        const fnNm = expr.callee.name;
        if (fnNm === "parseFloat") return "Single";
        if (fnNm === "parseInt") return "Integer";
        if (fnNm === "isNaN" || fnNm === "isFinite") return "Boolean";
        if (activeNestedReturnTypes.has(fnNm)) return activeNestedReturnTypes.get(fnNm) || "Single";
        if (helperReturnTypes.has(fnNm)) return helperReturnTypes.get(fnNm) || "Single";
      }
    }
    if (expr.type === "Unary") {
      if (expr.op === "!") return "Boolean";
      if (expr.op === "typeof") return "String";
      return inferPascalType(expr.arg, localScope, curParamTypeMap, catchParamMap);
    }
    if (expr.type === "Binary") {
      if (expr.op === "||") {
        const lt = inferPascalType(expr.left, localScope, curParamTypeMap, catchParamMap);
        const rt = inferPascalType(expr.right, localScope, curParamTypeMap, catchParamMap);
        if (lt === "Boolean" && rt === "Boolean") return "Boolean";
        if (expr.left && expr.left.type === "Literal" && (expr.left.kind === "null" || expr.left.kind === "undefined")) {
          return rt;
        }
        if (lt === rt) return lt;
        if (lt.startsWith("TVector")) return lt;
        if (rt.startsWith("TVector")) return rt;
        if (recordDefsByName.has(lt)) return lt;
        if (recordDefsByName.has(rt)) return rt;
        if (lt === "TX3DNode" || rt === "TX3DNode") return "TX3DNode";
        if (lt === "String" || rt === "String") return "String";
        if (lt.startsWith("array of ")) return lt;
        if (rt.startsWith("array of ")) return rt;
        if (lt === "Double" || rt === "Double") return "Double";
        if (lt === "Single" || rt === "Single") return "Single";
        return lt !== "Boolean" ? lt : rt;
      }
      if (expr.op === "&&") {
        const lt = inferPascalType(expr.left, localScope, curParamTypeMap, catchParamMap);
        const rt = inferPascalType(expr.right, localScope, curParamTypeMap, catchParamMap);
        if (lt === "Boolean" && rt === "Boolean") return "Boolean";
        if (rt !== "Boolean") return rt;
        return "Boolean";
      }
      if (["==", "!=", "===", "!==", "<", ">", "<=", ">=", "in", "instanceof"].includes(expr.op)) {
        return "Boolean";
      }
      if (["%", "<<", ">>", ">>>", "&", "|", "^"].includes(expr.op)) return "Integer";
      if (expr.op === "+") {
        const lt = inferPascalType(expr.left, localScope, curParamTypeMap, catchParamMap);
        const rt = inferPascalType(expr.right, localScope, curParamTypeMap, catchParamMap);
        if (lt === "String" || rt === "String") return "String";
        if (lt.startsWith("TVector") || rt.startsWith("TVector")) return lt.startsWith("TVector") ? lt : rt;
        if ((lt === "Integer" || lt === "Int32") && (rt === "Integer" || rt === "Int32")) return "Integer";
      }
      if (["-", "*"].includes(expr.op)) {
        const lt = inferPascalType(expr.left, localScope, curParamTypeMap, catchParamMap);
        const rt = inferPascalType(expr.right, localScope, curParamTypeMap, catchParamMap);
        if (lt.startsWith("TVector")) return lt;
        if (rt.startsWith("TVector")) return rt;
        if ((lt === "Integer" || lt === "Int32") && (rt === "Integer" || rt === "Int32")) return "Integer";
      }
      if (expr.op === "/") {
        const lt = inferPascalType(expr.left, localScope, curParamTypeMap, catchParamMap);
        if (lt.startsWith("TVector")) return lt;
        return "Single";
      }
    }
    if (expr.type === "Conditional") {
      const isNullLit = (nd) => !!(nd && nd.type === "Literal" && (nd.kind === "null" || nd.kind === "undefined"));
      const ct = inferPascalType(expr.consequent, localScope, curParamTypeMap, catchParamMap);
      const at = inferPascalType(expr.alternate, localScope, curParamTypeMap, catchParamMap);
      if (isNullLit(expr.consequent) && !isNullLit(expr.alternate)) return at;
      if (isNullLit(expr.alternate) && !isNullLit(expr.consequent)) return ct;
      if (ct === at) return ct;
      if (ct === "Integer" && at === "Single" || ct === "Single" && at === "Integer") return "Single";
      if (ct === "array of Single" && at === "array of Int32" || ct === "array of Int32" && at === "array of Single") {
        return "array of Single";
      }
      if (ct === "String" || at === "String") return "String";
      if (recordDefsByName.has(ct)) return ct;
      if (recordDefsByName.has(at)) return at;
      if (ct.startsWith("TVector")) return ct;
      if (at.startsWith("TVector")) return at;
      if (ct.startsWith("array of ")) return ct;
      if (at.startsWith("array of ")) return at;
      if (ct === "TX3DNode" || at === "TX3DNode") return "TX3DNode";
      if (ct === "Double" || at === "Double") return "Double";
      if (ct === "Single" || at === "Single") return "Single";
      return ct;
    }
    if (expr.type === "Assign" || expr.type === "Sequence") {
      return inferPascalType(expr.right, localScope, curParamTypeMap, catchParamMap);
    }
    if (expr.type === "New" && expr.callee && expr.callee.type === "Identifier") {
      const cname = expr.callee.name;
      const t = X3D_TYPE_TO_PASCAL[cname];
      if (t) return t;
      if (DOM_XML_IDENTS.has(cname)) return "TObject";
      if (cname === "Date") return "Double";
      if (cname === "Array") {
        if (expr.args.length === 1 && expr.args[0].type === "ArrayLiteral") {
          return inferPascalType(expr.args[0], localScope, curParamTypeMap, catchParamMap);
        }
        if (expr.args.length > 1) {
          return inferPascalType({ type: "ArrayLiteral", elements: expr.args }, localScope, curParamTypeMap, catchParamMap);
        }
        return "array of Single";
      }
    }
    return inferExprTypeBasic(expr);
  };
  const getTypeofString = (arg, localScope, curParamTypeMap) => {
    if (!arg) return "'undefined'";
    if (arg.type === "Literal") {
      if (arg.kind === "boolean") return "'boolean'";
      if (arg.kind === "number" || arg.kind === "nan") return "'number'";
      if (arg.kind === "string") return "'string'";
      if (arg.kind === "undefined") return "'undefined'";
      if (arg.kind === "null") return "'object'";
    }
    if (arg.type === "Identifier") {
      const inLocalOrParam = curParamTypeMap && curParamTypeMap.has(arg.name) || localScope && localScope.has(arg.name);
      if (!inLocalOrParam) {
        if (JS_BUILTIN_OBJECTS.has(arg.name)) return "'object'";
        if (JS_BUILTIN_FUNCTIONS.has(arg.name) || functions.has(arg.name)) return "'function'";
      }
      const isDeclared = inLocalOrParam || fieldMap.has(arg.name) || scriptGlobals.has(arg.name);
      if (!isDeclared || activeSkippedBrowserVars.has(arg.name)) return "'undefined'";
    }
    const pt = inferPascalType(arg, localScope, curParamTypeMap);
    if (pt === "Boolean") return "'boolean'";
    if (pt === "Integer" || pt === "Int32" || pt === "Single" || pt === "Double") return "'number'";
    if (pt === "String") return "'string'";
    return "'object'";
  };
  const evalStaticBoolExpr = (expr, localScope, curParamTypeMap) => {
    if (!expr || expr.type !== "Binary") return null;
    if (!["==", "!=", "===", "!=="].includes(expr.op)) return null;
    const isEq = expr.op === "==" || expr.op === "===";
    const getStaticStr = (n) => {
      if (!n) return null;
      if (n.type === "Literal" && n.kind === "string") return n.value;
      if (n.type === "Unary" && n.op === "typeof") {
        return getTypeofString(n.arg, localScope, curParamTypeMap).slice(1, -1);
      }
      return null;
    };
    const ls = getStaticStr(expr.left);
    const rs = getStaticStr(expr.right);
    if (ls !== null && rs !== null) return isEq ? ls === rs : ls !== rs;
    return null;
  };
  const getReturnExprs = (node, localScope, curParamTypeMap, out = []) => {
    if (!node || typeof node !== "object") return out;
    const n = node;
    if (n.type === "Return" && n.arg) {
      out.push(n.arg);
      return out;
    }
    if (n.type === "If") {
      const staticCond = evalStaticBoolExpr(n.test, localScope, curParamTypeMap);
      if (staticCond === true) return getReturnExprs(n.consequent, localScope, curParamTypeMap, out);
      if (staticCond === false) return n.alternate ? getReturnExprs(n.alternate, localScope, curParamTypeMap, out) : out;
    }
    for (const k of Object.keys(n)) {
      const child = n[k];
      if (Array.isArray(child)) {
        child.forEach((c) => {
          if (c && typeof c === "object" && c.type !== "FunctionDecl") {
            getReturnExprs(c, localScope, curParamTypeMap, out);
          }
        });
      } else if (child && typeof child === "object" && child.type !== "FunctionDecl") {
        getReturnExprs(child, localScope, curParamTypeMap, out);
      }
    }
    return out;
  };
  const isEmptyArrayInit = (expr) => !!(expr && (expr.type === "ArrayLiteral" && expr.elements.length === 0 || expr.type === "New" && expr.callee && expr.callee.type === "Identifier" && (expr.callee.name === "Array" || expr.callee.name.startsWith("MF")) && (expr.args.length === 0 || expr.args.length === 1 && expr.args[0].type === "Literal" && expr.args[0].kind === "number")));
  const isEmptyObjectInit = (expr) => !!(expr && expr.type === "ObjectLiteral" && expr.props.length === 0);
  const collectBoundDecls = (node, out) => {
    if (!node || typeof node !== "object") return;
    const n = node;
    if (n.type === "VarDecl") {
      for (const d of n.decls) out.add(d.name);
    } else if (n.type === "ForInOf") {
      out.add(n.leftVar);
    } else if (n.type === "Try" && n.handler && n.handler.param) {
      out.add(n.handler.param);
    }
    for (const k of Object.keys(n)) {
      const ch = n[k];
      if (Array.isArray(ch)) ch.forEach((c) => {
        if (c && c.type !== "FunctionDecl") collectBoundDecls(c, out);
      });
      else if (ch && typeof ch === "object" && ch.type !== "FunctionDecl") collectBoundDecls(ch, out);
    }
  };
  const propagateSkippedDomVars = () => {
    for (let pass = 0; pass < 3; pass++) {
      const scanTop = (node) => {
        if (!node || typeof node !== "object") return;
        const n = node;
        if (n.type === "VarDecl") {
          for (const d of n.decls) {
            if (d.init && isUnsupportedBrowserDomExpr(d.init, skippedBrowserVars)) {
              skippedBrowserVars.add(d.name);
            }
          }
        } else if (n.type === "Assign" && n.left && n.left.type === "Identifier") {
          if (isUnsupportedBrowserDomExpr(n.right, skippedBrowserVars)) {
            skippedBrowserVars.add(n.left.name);
          }
        }
        for (const k of Object.keys(n)) {
          const ch = n[k];
          if (Array.isArray(ch)) ch.forEach((c) => {
            if (c && c.type !== "FunctionDecl") scanTop(c);
          });
          else if (ch && typeof ch === "object" && ch.type !== "FunctionDecl") scanTop(ch);
        }
      };
      topLevelStmts.forEach(scanTop);
      for (const fn of functions.values()) {
        const bound = new Set(fn.params);
        collectBoundDecls(fn.body, bound);
        const fnLocalsSkipped = new Set(skippedBrowserVars);
        for (let fPass = 0; fPass < 2; fPass++) {
          const scanFn = (node) => {
            if (!node || typeof node !== "object") return;
            const n = node;
            if (n.type === "VarDecl") {
              for (const d of n.decls) {
                if (d.init && isUnsupportedBrowserDomExpr(d.init, fnLocalsSkipped)) fnLocalsSkipped.add(d.name);
              }
            } else if (n.type === "Assign" && n.left && n.left.type === "Identifier") {
              if (isUnsupportedBrowserDomExpr(n.right, fnLocalsSkipped)) {
                fnLocalsSkipped.add(n.left.name);
                if (!bound.has(n.left.name) && !fieldMap.has(n.left.name)) {
                  skippedBrowserVars.add(n.left.name);
                }
              }
            }
            for (const k of Object.keys(n)) {
              const ch = n[k];
              if (Array.isArray(ch)) ch.forEach((c) => {
                if (c && c.type !== "FunctionDecl") scanFn(c);
              });
              else if (ch && typeof ch === "object" && ch.type !== "FunctionDecl") scanFn(ch);
            }
          };
          scanFn(fn.body);
        }
      }
    }
  };
  propagateSkippedDomVars();
  const computeFnSkippedVars = (fn) => {
    const out = new Set(skippedBrowserVars);
    for (let pass = 0; pass < 3; pass++) {
      const scan = (node) => {
        if (!node || typeof node !== "object") return;
        const n = node;
        if (n.type === "VarDecl") {
          for (const d of n.decls) {
            if (d.init && isUnsupportedBrowserDomExpr(d.init, out)) out.add(d.name);
          }
        } else if (n.type === "Assign" && n.left && n.left.type === "Identifier") {
          if (isUnsupportedBrowserDomExpr(n.right, out)) out.add(n.left.name);
        } else if (n.type === "Member" && isBrowserOnlyMember(n.property, n.object) && n.object && n.object.type === "Identifier" && !activeEventParams.has(n.object.name)) {
          out.add(n.object.name);
        }
        for (const k of Object.keys(n)) {
          if (k === "property" && n.type === "Member") continue;
          const ch = n[k];
          if (Array.isArray(ch)) ch.forEach(scan);
          else if (ch && typeof ch === "object") scan(ch);
        }
      };
      scan(fn.body);
    }
    return out;
  };
  const topLevelLoopVars = /* @__PURE__ */ new Set();
  const collectTopLevelLoopVars = (node) => {
    if (!node || typeof node !== "object") return;
    const nd = node;
    if (nd.type === "For") {
      const simple = isSimpleForLoop(nd);
      if (simple) topLevelLoopVars.add(simple.loopVar);
    }
    for (const k of Object.keys(nd)) {
      const child = nd[k];
      if (Array.isArray(child)) {
        child.forEach((c) => {
          if (c && typeof c === "object" && c.type !== "FunctionDecl") collectTopLevelLoopVars(c);
        });
      } else if (child && typeof child === "object" && child.type !== "FunctionDecl") {
        collectTopLevelLoopVars(child);
      }
    }
  };
  for (const st of topLevelStmts) collectTopLevelLoopVars(st);
  const collectTopLevelVars = (node) => {
    if (!node || typeof node !== "object") return;
    const n = node;
    if (n.type === "VarDecl") {
      for (const d of n.decls) {
        if (fieldMap.has(d.name) || BUILTIN_GLOBAL_IDENTS.has(d.name) || skippedBrowserVars.has(d.name) || topLevelLoopVars.has(d.name)) continue;
        if (d.init) {
          const isNullLit = d.init.type === "Literal" && (d.init.kind === "null" || d.init.kind === "undefined");
          const isEmptyArr = isEmptyArrayInit(d.init);
          const isEmptyObj = isEmptyObjectInit(d.init);
          const t = isEmptyArr ? "array of Single" : isEmptyObj ? "TJsStrNodeMap" : inferPascalType(d.init, scriptGlobals, null);
          scriptGlobals.set(d.name, t);
          if (isEmptyArr) {
            emptyGlobalArrays.add(d.name);
            allEmptyInitArrays.add(d.name);
          }
          if (isEmptyObj) emptyGlobalMaps.add(d.name);
          if (isNullLit) {
            nullInitGlobals.add(d.name);
            allNullInitGlobals.add(d.name);
          }
        } else if (!scriptGlobals.has(d.name)) {
          scriptGlobals.set(d.name, "Single");
        }
      }
    } else if (n.type === "Assign" && n.left && n.left.type === "Identifier") {
      const name = n.left.name;
      if (!fieldMap.has(name) && !BUILTIN_GLOBAL_IDENTS.has(name) && !skippedBrowserVars.has(name) && !topLevelLoopVars.has(name)) {
        const isNullLit = n.right.type === "Literal" && (n.right.kind === "null" || n.right.kind === "undefined");
        const isEmptyArr = isEmptyArrayInit(n.right);
        const isEmptyObj = isEmptyObjectInit(n.right);
        const t = isEmptyArr ? "array of Single" : isEmptyObj ? "TJsStrNodeMap" : inferPascalType(n.right, scriptGlobals, null);
        if (!scriptGlobals.has(name)) {
          scriptGlobals.set(name, t);
          if (isEmptyArr) {
            emptyGlobalArrays.add(name);
            allEmptyInitArrays.add(name);
          }
          if (isEmptyObj) emptyGlobalMaps.add(name);
          if (isNullLit) {
            nullInitGlobals.add(name);
            allNullInitGlobals.add(name);
          }
        }
      }
    } else if (n.type === "Update" && n.arg && n.arg.type === "Identifier") {
      const name = n.arg.name;
      if (!fieldMap.has(name) && !BUILTIN_GLOBAL_IDENTS.has(name) && !skippedBrowserVars.has(name) && !topLevelLoopVars.has(name) && !scriptGlobals.has(name)) {
        scriptGlobals.set(name, "Integer");
      }
    }
    for (const k of Object.keys(n)) {
      const child = n[k];
      if (Array.isArray(child)) {
        child.forEach((c) => {
          if (c && typeof c === "object" && c.type !== "FunctionDecl") collectTopLevelVars(c);
        });
      } else if (child && typeof child === "object" && child.type !== "FunctionDecl") {
        collectTopLevelVars(child);
      }
    }
  };
  for (const st of topLevelStmts) collectTopLevelVars(st);
  const collectExplicitDecls = (node, out, loopVars) => {
    if (!node || typeof node !== "object") return;
    const n = node;
    if (n.type === "VarDecl") {
      for (const d of n.decls) out.add(d.name);
    } else if (n.type === "ForInOf") {
      if (n.declKind) out.add(n.leftVar);
      loopVars.add(n.leftVar);
    } else if (n.type === "For") {
      const simple = isSimpleForLoop(n);
      if (simple) loopVars.add(simple.loopVar);
    } else if (n.type === "Try" && n.handler && n.handler.param) {
      out.add(n.handler.param);
    }
    for (const k of Object.keys(n)) {
      const child = n[k];
      if (Array.isArray(child)) {
        child.forEach((c) => {
          if (c && typeof c === "object" && c.type !== "FunctionDecl") collectExplicitDecls(c, out, loopVars);
        });
      } else if (child && typeof child === "object" && child.type !== "FunctionDecl") {
        collectExplicitDecls(child, out, loopVars);
      }
    }
  };
  const collectAllIdentRefs = (node, out) => {
    if (!node || typeof node !== "object") return;
    const n = node;
    if (n.type === "Identifier") out.add(n.name);
    for (const k of Object.keys(n)) {
      if (k === "callee" && n.type === "Call" && n.callee && n.callee.type === "Identifier") continue;
      if (k === "property" && n.type === "Member") continue;
      const child = n[k];
      if (Array.isArray(child)) {
        child.forEach((c) => {
          if (c && typeof c === "object" && c.type !== "FunctionDecl") collectAllIdentRefs(c, out);
        });
      } else if (child && typeof child === "object" && child.type !== "FunctionDecl") {
        collectAllIdentRefs(child, out);
      }
    }
  };
  const identToFns = /* @__PURE__ */ new Map();
  const allLoopVars = /* @__PURE__ */ new Set();
  for (const [fnName, fn] of functions.entries()) {
    const expl = new Set(fn.params);
    const loopV = /* @__PURE__ */ new Set();
    collectExplicitDecls(fn.body, expl, loopV);
    for (const lv of loopV) allLoopVars.add(lv);
    const refs = /* @__PURE__ */ new Set();
    collectAllIdentRefs(fn.body, refs);
    for (const id of refs) {
      if (!expl.has(id) && !fieldMap.has(id) && !functions.has(id) && !scriptGlobals.has(id) && !BUILTIN_GLOBAL_IDENTS.has(id) && !skippedBrowserVars.has(id)) {
        if (!identToFns.has(id)) identToFns.set(id, /* @__PURE__ */ new Set());
        identToFns.get(id).add(fnName);
      }
    }
  }
  for (const [id, fnSet] of identToFns.entries()) {
    if (fnSet.size >= 2 && !allLoopVars.has(id)) {
      scriptGlobals.set(id, "Integer");
    }
  }
  const inferMapKind = (keyType, valType) => {
    if (keyType === "Integer" || keyType === "Int32") return "TJsIntBoolMap";
    if (valType === "TX3DNode") return "TJsStrNodeMap";
    if (valType === "TDOMNode") return "TJsStrDomNodeMap";
    return "TJsStrIntMap";
  };
  const observedEmptyArrayElems = /* @__PURE__ */ new Map();
  const refineGlobalArrayWithElem = (name, elemType, isResolved = true) => {
    if (allEmptyInitArrays.has(name) && isResolved) {
      if (!observedEmptyArrayElems.has(name)) observedEmptyArrayElems.set(name, /* @__PURE__ */ new Set());
      observedEmptyArrayElems.get(name).add(elemType);
    }
    const cur = scriptGlobals.get(name);
    const elemNorm = elemType === "Integer" || elemType === "Int32" ? "Int32" : elemType;
    if (emptyGlobalArrays.has(name) || cur === "Integer" || cur === "Single" || nullInitGlobals.has(name) && cur === "TX3DNode") {
      if (!isResolved && (elemNorm === "Single" || elemNorm === "Int32")) return;
      scriptGlobals.set(name, "array of " + elemNorm);
      emptyGlobalArrays.delete(name);
      nullInitGlobals.delete(name);
    } else if (cur === "array of Int32" && (elemType === "Single" || elemType === "Double")) {
      scriptGlobals.set(name, "array of Single");
    } else if (cur === "array of Single" && elemType !== "Single" && elemType !== "Integer" && elemType !== "Int32") {
      scriptGlobals.set(name, "array of " + elemType);
    }
  };
  const isResolvedExpr = (nd, localScope, curParamTypeMap) => {
    if (!nd) return true;
    if (nd.type === "Identifier") {
      return !!(localScope && localScope.has(nd.name) || curParamTypeMap && curParamTypeMap.has(nd.name) || fieldMap.has(nd.name) || scriptGlobals.has(nd.name));
    }
    if (nd.type === "Index" && nd.object && nd.object.type === "Identifier") {
      return !!(localScope && localScope.has(nd.object.name) || curParamTypeMap && curParamTypeMap.has(nd.object.name) || fieldMap.has(nd.object.name) || scriptGlobals.has(nd.object.name) && !emptyGlobalArrays.has(nd.object.name));
    }
    return true;
  };
  const refineGlobalTypes = (node, localScope = null, curParamTypeMap = null, ignoreUnknownIdentFloat = false) => {
    if (!node || typeof node !== "object") return;
    const n = node;
    if (n.type === "Assign") {
      if (n.left && n.left.type === "Identifier" && scriptGlobals.has(n.left.name)) {
        const name = n.left.name;
        const cur = scriptGlobals.get(name);
        const isNullLit = n.right && n.right.type === "Literal" && (n.right.kind === "null" || n.right.kind === "undefined");
        const isEmptyArr = isEmptyArrayInit(n.right);
        const isEmptyObj = isEmptyObjectInit(n.right);
        const resolved = isResolvedExpr(n.right, localScope, curParamTypeMap);
        const rhsType = isEmptyArr ? "array of Single" : isEmptyObj ? cur : inferPascalType(n.right, localScope, curParamTypeMap);
        if (n.op === "=") {
          if (nullInitGlobals.has(name) && !isNullLit) {
            if (isEmptyArr) {
              scriptGlobals.set(name, "array of Single");
              emptyGlobalArrays.add(name);
              allEmptyInitArrays.add(name);
              nullInitGlobals.delete(name);
            } else if (rhsType !== "TX3DNode") {
              scriptGlobals.set(name, rhsType);
              nullInitGlobals.delete(name);
              if (rhsType.startsWith("TVector")) nullableVectorGlobals.add(name);
            }
          } else if (emptyGlobalArrays.has(name) && rhsType.startsWith("array of ") && !isEmptyArr) {
            scriptGlobals.set(name, rhsType);
            emptyGlobalArrays.delete(name);
          } else if (cur === "Integer" && rhsType !== "Integer" && !(ignoreUnknownIdentFloat && !resolved) || cur === "Single" && rhsType !== "Single" && rhsType !== "Integer" && !(ignoreUnknownIdentFloat && !resolved) || cur === "array of Int32" && (rhsType === "array of Single" || rhsType === "array of Double")) {
            scriptGlobals.set(name, rhsType);
            if (!isEmptyArr) emptyGlobalArrays.delete(name);
            if (allNullInitGlobals.has(name) && rhsType.startsWith("TVector")) {
              nullableVectorGlobals.add(name);
            }
          }
          if (allNullInitGlobals.has(name) && !isNullLit && !isEmptyArr && (scriptGlobals.get(name) || "").startsWith("TVector")) {
            nullableVectorGlobals.add(name);
          }
        } else if (n.op === "/=" || rhsType === "Single" || rhsType === "Double") {
          if (cur === "Integer") scriptGlobals.set(name, rhsType === "Double" ? "Double" : "Single");
          else if (cur === "Single" && rhsType === "Double") scriptGlobals.set(name, "Double");
        }
      } else if (n.left && n.left.type === "Index" && n.left.object && n.left.object.type === "Identifier" && scriptGlobals.has(n.left.object.name)) {
        const gName = n.left.object.name;
        const cur = scriptGlobals.get(gName);
        if (emptyGlobalMaps.has(gName) || cur.startsWith("TJs")) {
          const kt = inferPascalType(n.left.index, localScope, curParamTypeMap);
          const vt = inferPascalType(n.right, localScope, curParamTypeMap);
          scriptGlobals.set(gName, inferMapKind(kt, vt));
          emptyGlobalMaps.delete(gName);
        } else {
          const resolved = !ignoreUnknownIdentFloat && isResolvedExpr(n.right, localScope, curParamTypeMap);
          refineGlobalArrayWithElem(gName, inferPascalType(n.right, localScope, curParamTypeMap), resolved);
        }
      } else if (n.left && n.left.type === "Index" && n.left.object && n.left.object.type === "Index" && n.left.object.object && n.left.object.object.type === "Identifier" && scriptGlobals.has(n.left.object.object.name)) {
        const gName = n.left.object.object.name;
        const resolved = !ignoreUnknownIdentFloat && isResolvedExpr(n.right, localScope, curParamTypeMap);
        const vt = inferPascalType(n.right, localScope, curParamTypeMap);
        const norm = vt === "Integer" || vt === "Int32" ? "Int32" : vt;
        refineGlobalArrayWithElem(gName, "array of " + norm, resolved);
      }
    } else if (n.type === "Call" && n.callee && n.callee.type === "Member" && n.callee.property === "push" && n.callee.object) {
      if (n.callee.object.type === "Identifier" && scriptGlobals.has(n.callee.object.name) && n.args.length > 0) {
        const resolved = !ignoreUnknownIdentFloat && isResolvedExpr(n.args[0], localScope, curParamTypeMap);
        refineGlobalArrayWithElem(n.callee.object.name, inferPascalType(n.args[0], localScope, curParamTypeMap), resolved);
      } else if (n.callee.object.type === "Index" && n.callee.object.object && n.callee.object.object.type === "Identifier" && scriptGlobals.has(n.callee.object.object.name) && n.args.length > 0) {
        const resolved = !ignoreUnknownIdentFloat && isResolvedExpr(n.args[0], localScope, curParamTypeMap);
        const vt = inferPascalType(n.args[0], localScope, curParamTypeMap);
        const norm = vt === "Integer" || vt === "Int32" ? "Int32" : vt;
        refineGlobalArrayWithElem(n.callee.object.object.name, "array of " + norm, resolved);
      }
    }
    for (const k of Object.keys(n)) {
      const child = n[k];
      if (Array.isArray(child)) {
        child.forEach((c) => {
          if (c && typeof c === "object" && c.type !== "FunctionDecl") {
            refineGlobalTypes(c, localScope, curParamTypeMap, ignoreUnknownIdentFloat);
          }
        });
      } else if (child && typeof child === "object" && child.type !== "FunctionDecl") {
        refineGlobalTypes(child, localScope, curParamTypeMap, ignoreUnknownIdentFloat);
      }
    }
  };
  for (let pass = 0; pass < 3; pass++) {
    for (const st of topLevelStmts) refineGlobalTypes(st, null, null, true);
    for (const fn of functions.values()) refineGlobalTypes(fn.body, null, null, true);
  }
  const collectFnLocals = (node, locals, assigned, knownNonLocals, uninitVars, emptyArrayVars, emptyMapVars, curParamTypeMap, catchParams) => {
    if (!node || typeof node !== "object") return;
    const n = node;
    const refineLocalArrayWithElem = (arrName, elemType) => {
      const cur = locals.get(arrName);
      const elemNorm = elemType === "Integer" || elemType === "Int32" ? "Int32" : elemType;
      if (emptyArrayVars.has(arrName) || cur === "Integer" || cur === "Single") {
        locals.set(arrName, "array of " + elemNorm);
        emptyArrayVars.delete(arrName);
        uninitVars.delete(arrName);
      } else if (cur === "array of array of Single" && (elemType === "array of Int32" || elemType === "array of Single")) {
        if (elemType === "array of Int32") locals.set(arrName, "array of array of Int32");
      } else if (cur === "array of Int32" && (elemType === "Single" || elemType === "Double")) {
        locals.set(arrName, "array of Single");
        uninitVars.delete(arrName);
      } else if (cur === "array of Single" && elemType !== "Single" && elemType !== "Integer" && elemType !== "Int32") {
        locals.set(arrName, "array of " + elemType);
        uninitVars.delete(arrName);
      }
    };
    if (n.type === "Try" && n.handler && n.handler.param) {
      catchParams.add(n.handler.param);
    }
    if (n.type === "VarDecl") {
      for (const d of n.decls) {
        if (activeSkippedBrowserVars.has(d.name)) continue;
        if (!fieldMap.has(d.name) && !(curParamTypeMap && curParamTypeMap.has(d.name))) {
          if (d.init) {
            const isNullLit = d.init.type === "Literal" && (d.init.kind === "null" || d.init.kind === "undefined");
            const isEmptyArr = isEmptyArrayInit(d.init);
            const isEmptyObj = isEmptyObjectInit(d.init);
            const inferred = isEmptyArr ? "array of Single" : isEmptyObj ? "TJsStrIntMap" : inferPascalType(d.init, locals, curParamTypeMap, catchParams);
            if (!locals.has(d.name)) {
              locals.set(d.name, inferred);
              if (isEmptyArr) emptyArrayVars.add(d.name);
              if (isEmptyObj) emptyMapVars.add(d.name);
              if (isNullLit) uninitVars.add(d.name);
              else uninitVars.delete(d.name);
            } else if (uninitVars.has(d.name) || locals.get(d.name) === "Single" && inferred !== "Single" || locals.get(d.name) === "Integer" && inferred !== "Integer") {
              if (!(isNullLit && locals.get(d.name) !== "Single")) {
                locals.set(d.name, inferred);
                if (!isEmptyArr) emptyArrayVars.delete(d.name);
                if (!isEmptyObj) emptyMapVars.delete(d.name);
                if (!isNullLit) uninitVars.delete(d.name);
              }
            }
            if (d.init.type === "Identifier" && activeNullableVectorVars.has(d.init.name)) {
              activeNullableVectorVars.add(d.name);
            }
          } else if (!locals.has(d.name)) {
            locals.set(d.name, "Single");
            uninitVars.add(d.name);
          }
        }
      }
    } else if (n.type === "ForInOf") {
      if (!knownNonLocals.has(n.leftVar) && !locals.has(n.leftVar)) {
        locals.set(n.leftVar, n.op === "in" ? "Integer" : "Single");
      }
    } else if (n.type === "For") {
      const simple = isSimpleForLoop(n);
      if (simple) {
        if (!fieldMap.has(simple.loopVar) && !(curParamTypeMap && curParamTypeMap.has(simple.loopVar))) {
          locals.set(simple.loopVar, "Integer");
          uninitVars.delete(simple.loopVar);
        }
        if (simple.endNode && simple.endNode.type === "Identifier" && locals.get(simple.endNode.name) === "Single") {
          locals.set(simple.endNode.name, "Integer");
        }
      }
    } else if (n.type === "Assign") {
      const rootId = getRootIdent(n.left);
      if (rootId) assigned.add(rootId);
      if (n.left && n.left.type === "Identifier" && !knownNonLocals.has(n.left.name) && !activeSkippedBrowserVars.has(n.left.name)) {
        const isNullLit = n.right && n.right.type === "Literal" && (n.right.kind === "null" || n.right.kind === "undefined");
        const isEmptyArr = isEmptyArrayInit(n.right);
        const isEmptyObj = isEmptyObjectInit(n.right);
        const rhsType = isEmptyArr ? "array of Single" : isEmptyObj ? "TJsStrIntMap" : inferPascalType(n.right, locals, curParamTypeMap, catchParams);
        const cur = locals.get(n.left.name);
        if (n.op === "=") {
          if (!locals.has(n.left.name)) {
            locals.set(n.left.name, rhsType);
            if (isEmptyArr) emptyArrayVars.add(n.left.name);
            if (isEmptyObj) emptyMapVars.add(n.left.name);
            if (isNullLit) uninitVars.add(n.left.name);
            else uninitVars.delete(n.left.name);
          } else if (emptyArrayVars.has(n.left.name) && rhsType.startsWith("array of ") && !isEmptyArr) {
            locals.set(n.left.name, rhsType);
            emptyArrayVars.delete(n.left.name);
            uninitVars.delete(n.left.name);
          } else if (uninitVars.has(n.left.name) || cur === "Single" && rhsType !== "Single" && rhsType !== "Integer" || cur === "Integer" && rhsType !== "Integer" || cur === "array of Int32" && (rhsType === "array of Single" || rhsType === "array of Double")) {
            if (!(isNullLit && cur && cur !== "Single" && cur !== "TX3DNode")) {
              locals.set(n.left.name, rhsType);
              if (!isEmptyArr) emptyArrayVars.delete(n.left.name);
              if (!isNullLit) uninitVars.delete(n.left.name);
            }
          }
          if (n.right && n.right.type === "Identifier" && activeNullableVectorVars.has(n.right.name)) {
            activeNullableVectorVars.add(n.left.name);
          }
        } else if (n.op === "/=" || rhsType === "Single" || rhsType === "Double") {
          if (cur === "Integer") locals.set(n.left.name, rhsType === "Double" ? "Double" : "Single");
          else if (cur === "Single" && rhsType === "Double") locals.set(n.left.name, "Double");
        }
      } else if (n.left && n.left.type === "Index" && n.left.object && n.left.object.type === "Identifier" && locals.has(n.left.object.name)) {
        const vName = n.left.object.name;
        const cur = locals.get(vName);
        if (emptyMapVars.has(vName) || cur.startsWith("TJs")) {
          const kt = inferPascalType(n.left.index, locals, curParamTypeMap, catchParams);
          const vt = inferPascalType(n.right, locals, curParamTypeMap, catchParams);
          locals.set(vName, inferMapKind(kt, vt));
          emptyMapVars.delete(vName);
        } else if (isEmptyArrayInit(n.right)) {
          if (emptyArrayVars.has(vName) || cur === "array of Single") {
            locals.set(vName, "array of array of Single");
            emptyArrayVars.delete(vName);
          }
        } else {
          refineLocalArrayWithElem(vName, inferPascalType(n.right, locals, curParamTypeMap, catchParams));
        }
      } else if (n.left && n.left.type === "Index" && n.left.object && n.left.object.type === "Index" && n.left.object.object && n.left.object.object.type === "Identifier" && locals.has(n.left.object.object.name)) {
        const vName = n.left.object.object.name;
        const vt = inferPascalType(n.right, locals, curParamTypeMap, catchParams);
        const norm = vt === "Integer" || vt === "Int32" ? "Int32" : vt;
        refineLocalArrayWithElem(vName, "array of " + norm);
      }
      if (n.op === "=" && n.right && n.right.type === "Identifier" && emptyArrayVars.has(n.right.name)) {
        const lhsType = inferPascalType(n.left, locals, curParamTypeMap, catchParams);
        if (lhsType.startsWith("array of ")) {
          locals.set(n.right.name, lhsType);
          emptyArrayVars.delete(n.right.name);
        }
      }
    } else if (n.type === "Call" && n.callee && n.callee.type === "Member" && n.callee.property === "push" && n.callee.object && n.args.length > 0) {
      if (n.callee.object.type === "Identifier" && locals.has(n.callee.object.name)) {
        refineLocalArrayWithElem(n.callee.object.name, inferPascalType(n.args[0], locals, curParamTypeMap, catchParams));
      } else if (n.callee.object.type === "Index" && n.callee.object.object && n.callee.object.object.type === "Identifier" && locals.has(n.callee.object.object.name)) {
        const vt = inferPascalType(n.args[0], locals, curParamTypeMap, catchParams);
        const norm = vt === "Integer" || vt === "Int32" ? "Int32" : vt;
        const cur = locals.get(n.callee.object.object.name);
        if (norm === "Int32" && cur === "array of array of Single") {
          locals.set(n.callee.object.object.name, "array of array of Int32");
        } else {
          refineLocalArrayWithElem(n.callee.object.object.name, "array of " + norm);
        }
      }
    } else if (n.type === "Update") {
      const rootId = getRootIdent(n.arg);
      if (rootId) assigned.add(rootId);
      if (n.arg && n.arg.type === "Identifier" && !knownNonLocals.has(n.arg.name) && !locals.has(n.arg.name)) {
        locals.set(n.arg.name, "Integer");
      }
    }
    for (const k of Object.keys(n)) {
      const child = n[k];
      if (Array.isArray(child)) {
        child.forEach((c) => {
          if (c && typeof c === "object" && c.type !== "FunctionDecl") {
            collectFnLocals(c, locals, assigned, knownNonLocals, uninitVars, emptyArrayVars, emptyMapVars, curParamTypeMap, catchParams);
          }
        });
      } else if (child && typeof child === "object" && child.type !== "FunctionDecl") {
        collectFnLocals(child, locals, assigned, knownNonLocals, uninitVars, emptyArrayVars, emptyMapVars, curParamTypeMap, catchParams);
      }
    }
  };
  const refineParentLocalsFromNested = (fnBody, locals, emptyArrayVars, emptyMapVars, curParamTypeMap) => {
    const scanNestedUse = (node, nestedScope) => {
      if (!node || typeof node !== "object") return;
      const n = node;
      if (n.type === "Assign" && n.left && n.left.type === "Index" && n.left.object && n.left.object.type === "Identifier") {
        const vName = n.left.object.name;
        if (locals.has(vName) && (emptyMapVars.has(vName) || (locals.get(vName) || "").startsWith("TJs"))) {
          const kt = inferPascalType(n.left.index, nestedScope, curParamTypeMap);
          const vt = inferPascalType(n.right, nestedScope, curParamTypeMap);
          locals.set(vName, inferMapKind(kt, vt));
          emptyMapVars.delete(vName);
        }
      } else if (n.type === "Call" && n.callee && n.callee.type === "Member" && n.callee.property === "push" && n.callee.object && n.callee.object.type === "Identifier" && n.args.length > 0) {
        const vName = n.callee.object.name;
        if (locals.has(vName)) {
          const elemT = inferPascalType(n.args[0], nestedScope, curParamTypeMap);
          const norm = elemT === "Integer" || elemT === "Int32" ? "Int32" : elemT;
          if (emptyArrayVars.has(vName) || locals.get(vName) === "array of Single") {
            locals.set(vName, "array of " + norm);
            emptyArrayVars.delete(vName);
          }
        }
      }
      for (const k of Object.keys(n)) {
        const ch = n[k];
        if (Array.isArray(ch)) ch.forEach((c) => scanNestedUse(c, nestedScope));
        else if (ch && typeof ch === "object") scanNestedUse(ch, nestedScope);
      }
    };
    const walkDecls = (node) => {
      if (!node || typeof node !== "object") return;
      const n = node;
      if (n.type === "FunctionDecl") {
        const nestedScope = new Map(locals);
        for (const p of n.params) {
          if (usesAsInteger(n.body, p)) nestedScope.set(p, "Integer");
        }
        scanNestedUse(n.body, nestedScope);
        return;
      }
      for (const k of Object.keys(n)) {
        const ch = n[k];
        if (Array.isArray(ch)) ch.forEach(walkDecls);
        else if (ch && typeof ch === "object") walkDecls(ch);
      }
    };
    walkDecls(fnBody);
  };
  const helperCallArgTypes = /* @__PURE__ */ new Map();
  const helperParamVariants = /* @__PURE__ */ new Map();
  const scanCallSites = (node, localScope, curParamTypeMap) => {
    if (!node || typeof node !== "object") return;
    const n = node;
    if (n.type === "If") {
      const staticCond = evalStaticBoolExpr(n.test, localScope, curParamTypeMap);
      if (staticCond === true) {
        scanCallSites(n.consequent, localScope, curParamTypeMap);
        return;
      }
      if (staticCond === false) {
        if (n.alternate) scanCallSites(n.alternate, localScope, curParamTypeMap);
        return;
      }
    }
    if (n.type === "Call" && n.callee && n.callee.type === "Identifier") {
      const fnName = n.callee.name;
      if (functions.has(fnName) && !isHandlerName(fnName)) {
        if (!helperCallArgTypes.has(fnName)) helperCallArgTypes.set(fnName, []);
        const arr = helperCallArgTypes.get(fnName);
        n.args.forEach((arg, idx) => {
          if (!arr[idx]) arr[idx] = /* @__PURE__ */ new Set();
          arr[idx].add(inferPascalType(arg, localScope, curParamTypeMap));
        });
      }
    }
    for (const k of Object.keys(n)) {
      const child = n[k];
      if (Array.isArray(child)) child.forEach((c) => scanCallSites(c, localScope, curParamTypeMap));
      else if (child && typeof child === "object") scanCallSites(child, localScope, curParamTypeMap);
    }
  };
  for (let pass = 0; pass < 4; pass++) {
    helperCallArgTypes.clear();
    for (const [fnName, fn] of functions.entries()) {
      const evSet = /* @__PURE__ */ new Set();
      if (inputListenerFns.has(fnName) && fn.params[0]) evSet.add(fn.params[0]);
      const prevVars = helperParamVariants.get(fnName);
      if (pass > 0 && prevVars && prevVars[0]) {
        fn.params.forEach((p, idx) => {
          if (prevVars[0][idx] === "JsInputEvent") evSet.add(p);
        });
      }
      activeEventParams = evSet;
      activeSkippedBrowserVars = computeFnSkippedVars(fn);
      const scanWithPMap = (pMap) => {
        const tmpLocals = /* @__PURE__ */ new Map();
        const tmpAssigned = /* @__PURE__ */ new Set();
        const tmpUninit = /* @__PURE__ */ new Set();
        const tmpEmptyArrays = /* @__PURE__ */ new Set();
        const tmpEmptyMaps = /* @__PURE__ */ new Set();
        const tmpCatch = /* @__PURE__ */ new Set();
        const tmpNonLocals = /* @__PURE__ */ new Set([
          ...fieldMap.keys(),
          ...scriptGlobals.keys(),
          ...fn.params,
          "Math",
          "Browser",
          "console"
        ]);
        collectFnLocals(fn.body, tmpLocals, tmpAssigned, tmpNonLocals, tmpUninit, tmpEmptyArrays, tmpEmptyMaps, pMap, tmpCatch);
        collectFnLocals(fn.body, tmpLocals, tmpAssigned, tmpNonLocals, tmpUninit, tmpEmptyArrays, tmpEmptyMaps, pMap, tmpCatch);
        refineParentLocalsFromNested(fn.body, tmpLocals, tmpEmptyArrays, tmpEmptyMaps, pMap);
        scanCallSites(fn.body, tmpLocals, pMap);
      };
      if (isHandlerName(fnName)) {
        let pMap = null;
        if (fn.params.length > 0) {
          const fInfo = fieldMap.get(fnName) || (fnName.startsWith("set_") ? fieldMap.get(fnName.slice(4)) : null);
          if (fInfo) {
            pMap = /* @__PURE__ */ new Map();
            pMap.set(fn.params[0], fInfo.pascalType);
          } else if (autoHandlerParamTypes.has(fnName)) {
            pMap = /* @__PURE__ */ new Map();
            pMap.set(fn.params[0], X3D_TYPE_TO_PASCAL[autoHandlerParamTypes.get(fnName)] || "Single");
          }
          if (pMap && fn.params.length > 1 && fnName !== "initialize" && fnName !== "shutdown") {
            pMap.set(fn.params[1], "Double");
          }
        }
        scanWithPMap(pMap);
      } else if (pass > 0) {
        const vars = helperParamVariants.get(fnName);
        if (vars && vars.length > 0) {
          for (const v of vars) {
            const pMap = /* @__PURE__ */ new Map();
            fn.params.forEach((p, idx) => pMap.set(p, v[idx] || "Single"));
            scanWithPMap(pMap);
          }
        } else {
          scanWithPMap(null);
        }
      } else {
        scanWithPMap(null);
      }
    }
    activeSkippedBrowserVars = skippedBrowserVars;
    activeEventParams = /* @__PURE__ */ new Set();
    for (const [fnName, fn] of functions.entries()) {
      if (!isHandlerName(fnName)) {
        const argTypeSets = helperCallArgTypes.get(fnName) || [];
        const perParamOptions = fn.params.map((p, idx) => {
          const callSet = argTypeSets[idx] || /* @__PURE__ */ new Set();
          if (usesAsString(fn.body, p) || callSet.has("String")) return ["String"];
          if (jsObj.params.has(fnName) && jsObj.params.get(fnName).has(p)) return [JSOBJ];
          if (usesElementsAsString(fn.body, p)) return ["array of String"];
          const vecFromBody = usesAsVector(fn.body, p);
	  const arrayCallTypes = Array.from(callSet).filter((t) => t.startsWith("array of "));
	  if (arrayCallTypes.length > 0) {
            // A helper may intentionally accept several MF* array types.
            // Preserve each distinct call-site type so the generated Pascal
            // helper is overloaded for every compatible array element type.
            return [...new Set(arrayCallTypes)];
          }
	  /*
          const arrayCallTypes = Array.from(callSet).filter((t) => t.startsWith("array of "));
          if (arrayCallTypes.length > 0) {
            if (arrayCallTypes.includes("array of Single")) return ["array of Single"];
            return [arrayCallTypes[0]];
          }
	  */
          if (usesAsArray(fn.body, p)) return ["array of Single"];
          if (callSet.has("TDOMNode") || usesAsDomNode(fn.body, p)) return ["TDOMNode"];
          if (!vecFromBody && !callSet.has("TVector4") && !callSet.has("TVector3") && !callSet.has("TVector2") && (callSet.has("JsInputEvent") || usesAsInputEvent(fn.body, p))) {
            return ["JsInputEvent"];
          }
          const recCallTypes = Array.from(callSet).filter((t) => recordDefsByName.has(t));
          if (recCallTypes.length > 0) return recCallTypes;
          if (usesAsNode(fn.body, p)) return ["TX3DNode"];
          if (callSet.has("TX3DNode") && !(callSet.size === 1 && !usesAsNode(fn.body, p))) return ["TX3DNode"];
          if (callSet.has("TVector4") || vecFromBody === "TVector4") return ["TVector4"];
          if (callSet.has("TVector3") || vecFromBody === "TVector3") return ["TVector3"];
          if (callSet.has("TVector2")) return ["TVector2"];
          let assignedToIntGlobal = false;
          const scanIntUse = (nd) => {
            if (!nd || typeof nd !== "object" || assignedToIntGlobal) return;
            const obj = nd;
            if (obj.type === "Assign" && obj.left && obj.left.type === "Identifier" && isDirectIdent(obj.right, p)) {
              const gt = scriptGlobals.get(obj.left.name);
              if (gt === "Integer" || gt === "Int32") assignedToIntGlobal = true;
            } else if (obj.type === "Call" && obj.callee && obj.callee.type === "Identifier" && helperParamVariants.has(obj.callee.name)) {
              const cVars = helperParamVariants.get(obj.callee.name);
              if (cVars && cVars[0]) {
                obj.args.forEach((a, aIdx) => {
                  if (isDirectIdent(a, p) && (cVars[0][aIdx] === "Integer" || cVars[0][aIdx] === "Int32")) {
                    assignedToIntGlobal = true;
                  }
                });
              }
            }
            for (const kk of Object.keys(obj)) {
              const ch = obj[kk];
              if (Array.isArray(ch)) ch.forEach(scanIntUse);
              else if (ch && typeof ch === "object") scanIntUse(ch);
            }
          };
          scanIntUse(fn.body);
          if (usesAsInteger(fn.body, p) || assignedToIntGlobal) return ["Integer"];
          if (usesAsBoolean(fn.body, p) || callSet.has("Boolean")) return ["Boolean"];
          if (callSet.has("Integer") && !callSet.has("Single")) return ["Integer"];
          if ((usesOnlyAsConcatString(fn.body, p) || /^(f?name|filename|str|txt|msg|text|label|path|url|waveType|key)$/i.test(p)) && (usesOnlyAsConcatString(fn.body, p) && /^(f?name|filename|str|txt|msg|text|label|path|url|waveType|key)$/i.test(p) || !callSet.has("Single")) && !callSet.has("Double") && !callSet.has("Integer") && !callSet.has("Int32")) {
            return ["String"];
          }
          if (callSet.has("TX3DNode")) return ["TX3DNode"];
          return ["Single"];
        });
        let variants = [[]];
        for (const opts of perParamOptions) {
          const next = [];
          for (const prefix of variants) {
            for (const opt of opts) next.push([...prefix, opt]);
          }
          variants = next;
        }
        if (inputListenerFns.has(fnName)) {
          variants = [fn.params.map((_, i) => i === 0 ? "JsInputEvent" : "Single")];
        }
        helperParamVariants.set(fnName, variants);
        const firstVariant = variants[0] || [];
        const pMap = /* @__PURE__ */ new Map();
        const evRetSet = /* @__PURE__ */ new Set();
        fn.params.forEach((p, idx) => {
          const t = firstVariant[idx] || "Single";
          pMap.set(p, t);
          if (t === "JsInputEvent") evRetSet.add(p);
        });
        activeEventParams = evRetSet;
        const retLocals = /* @__PURE__ */ new Map();
        const retAssigned = /* @__PURE__ */ new Set();
        const retUninit = /* @__PURE__ */ new Set();
        const retEmptyArrays = /* @__PURE__ */ new Set();
        const retEmptyMaps = /* @__PURE__ */ new Set();
        const retCatch = /* @__PURE__ */ new Set();
        const retNonLocals = /* @__PURE__ */ new Set([
          ...fieldMap.keys(),
          ...scriptGlobals.keys(),
          ...fn.params,
          "Math",
          "Browser",
          "console"
        ]);
        activeNullableVectorVars = new Set(nullableVectorGlobals);
        collectFnLocals(fn.body, retLocals, retAssigned, retNonLocals, retUninit, retEmptyArrays, retEmptyMaps, pMap, retCatch);
        collectFnLocals(fn.body, retLocals, retAssigned, retNonLocals, retUninit, retEmptyArrays, retEmptyMaps, pMap, retCatch);
        refineParentLocalsFromNested(fn.body, retLocals, retEmptyArrays, retEmptyMaps, pMap);
        const retExprs = getReturnExprs(fn.body, retLocals, pMap);
        if (retExprs.length > 0) {
          const isNullExpr = (nd) => nd.type === "Literal" && (nd.kind === "null" || nd.kind === "undefined");
          const nonNullExprs = retExprs.filter((re) => !isNullExpr(re));
          const retTypes = (nonNullExprs.length > 0 ? nonNullExprs : retExprs).map(
            (re) => inferPascalType(re, retLocals, pMap)
          );
          if (retTypes.includes("Single") && retTypes.includes("Integer")) {
            helperReturnTypes.set(fnName, "Single");
          } else if (retTypes.some((t) => t.startsWith("array of "))) {
            const arrRet = retTypes.includes("array of Single") ? "array of Single" : retTypes.find((t) => t.startsWith("array of "));
            helperReturnTypes.set(fnName, arrRet);
            retExprs.forEach((re) => {
              if (re.type === "Identifier" && pMap.get(re.name) === "TX3DNode") {
                const pIdx = fn.params.indexOf(re.name);
                if (pIdx >= 0 && variants[0]) variants[0][pIdx] = arrRet;
              }
            });
          } else if (retTypes.includes("String")) {
            helperReturnTypes.set(fnName, "String");
          } else {
            helperReturnTypes.set(fnName, retTypes[0]);
          }
        } else {
          helperReturnTypes.set(fnName, null);
        }
        refineGlobalTypes(fn.body, retLocals, pMap, false);
      } else {
        const hParamMap = /* @__PURE__ */ new Map();
        const fInfo = fieldMap.get(fnName) || (fnName.startsWith("set_") ? fieldMap.get(fnName.slice(4)) : null);
        if (fn.params.length > 0) {
          if (fInfo) hParamMap.set(fn.params[0], fInfo.pascalType);
          else if (autoHandlerParamTypes.has(fnName)) {
            hParamMap.set(fn.params[0], X3D_TYPE_TO_PASCAL[autoHandlerParamTypes.get(fnName)] || "Single");
          }
          if (fn.params.length > 1 && fnName !== "initialize" && fnName !== "shutdown") {
            hParamMap.set(fn.params[1], "Double");
          }
        }
        const hLocals = /* @__PURE__ */ new Map();
        const hNonLocals = /* @__PURE__ */ new Set([...fieldMap.keys(), ...scriptGlobals.keys(), ...fn.params, "Math", "Browser", "console"]);
        collectFnLocals(fn.body, hLocals, /* @__PURE__ */ new Set(), hNonLocals, /* @__PURE__ */ new Set(), /* @__PURE__ */ new Set(), /* @__PURE__ */ new Set(), hParamMap, /* @__PURE__ */ new Set());
        refineGlobalTypes(fn.body, hLocals, hParamMap, false);
      }
    }
    for (const st of topLevelStmts) refineGlobalTypes(st, null, null, false);
  }
  activeEventParams = /* @__PURE__ */ new Set();
  activeNullableVectorVars = nullableVectorGlobals;
  observedEmptyArrayElems.clear();
  for (const st of topLevelStmts) refineGlobalTypes(st, null, null, false);
  for (const [fnName, fn] of functions.entries()) {
    const pMap = /* @__PURE__ */ new Map();
    if (isHandlerName(fnName)) {
      const fInfo = fieldMap.get(fnName) || (fnName.startsWith("set_") ? fieldMap.get(fnName.slice(4)) : null);
      if (fn.params.length > 0) {
        if (fInfo) pMap.set(fn.params[0], fInfo.pascalType);
        else if (autoHandlerParamTypes.has(fnName)) {
          pMap.set(fn.params[0], X3D_TYPE_TO_PASCAL[autoHandlerParamTypes.get(fnName)] || "Single");
        }
        if (fn.params.length > 1 && fnName !== "initialize" && fnName !== "shutdown") {
          pMap.set(fn.params[1], "Double");
        }
      }
    } else {
      const variants = helperParamVariants.get(fnName);
      if (variants && variants[0]) {
        fn.params.forEach((p, idx) => pMap.set(p, variants[0][idx] || "Single"));
      }
    }
    const fLocals = /* @__PURE__ */ new Map();
    const fNonLocals = /* @__PURE__ */ new Set([...fieldMap.keys(), ...scriptGlobals.keys(), ...fn.params, "Math", "Browser", "console"]);
    collectFnLocals(fn.body, fLocals, /* @__PURE__ */ new Set(), fNonLocals, /* @__PURE__ */ new Set(), /* @__PURE__ */ new Set(), /* @__PURE__ */ new Set(), pMap, /* @__PURE__ */ new Set());
    collectFnLocals(fn.body, fLocals, /* @__PURE__ */ new Set(), fNonLocals, /* @__PURE__ */ new Set(), /* @__PURE__ */ new Set(), /* @__PURE__ */ new Set(), pMap, /* @__PURE__ */ new Set());
    refineGlobalTypes(fn.body, fLocals, pMap, false);
  }
  for (const [gName, elems] of observedEmptyArrayElems.entries()) {
    if (elems.size > 0 && Array.from(elems).every((e) => e === "Integer" || e === "Int32")) {
      scriptGlobals.set(gName, "array of Int32");
      emptyGlobalArrays.delete(gName);
    }
  }
  for (const [fnName, fn] of functions.entries()) {
    disambiguateFunctionVarDecls(fn.body, fn.params, isHandlerName(fnName));
  }
  const methodNames = /* @__PURE__ */ new Map();
  for (const fnName of functions.keys()) {
    methodNames.set(fnName, upperCaseFirst(sanitizeId(fnName)));
  }
  const calledHandlersWithArgs = /* @__PURE__ */ new Set();
  const scanHandlerCalls = (node) => {
    if (!node || typeof node !== "object") return;
    if (node.type === "Call" && node.callee && node.callee.type === "Identifier") {
      const fnName = node.callee.name;
      if (functions.has(fnName) && isHandlerName(fnName) && Array.isArray(node.args) && node.args.length > 0) {
        calledHandlersWithArgs.add(fnName);
      }
    }
    for (const k of Object.keys(node)) {
      const child = node[k];
      if (Array.isArray(child)) child.forEach(scanHandlerCalls);
      else if (child && typeof child === "object") scanHandlerCalls(child);
    }
  };
  for (const st of topLevelStmts) scanHandlerCalls(st);
  for (const fn of functions.values()) scanHandlerCalls(fn.body);
  const usedMethodNamesLower = new Set([...methodNames.values()].map((n) => n.toLowerCase()));
  const handlerDirectMethods = /* @__PURE__ */ new Map();
  for (const fnName of calledHandlersWithArgs) {
    const fn = functions.get(fnName);
    if (!fn || fn.params.length === 0) continue;
    const fInfo = fieldMap.get(fnName) || (fnName.startsWith("set_") ? fieldMap.get(fnName.slice(4)) : null);
    let paramType = null;
    let isMF = false;
    let fieldType = null;
    if (fInfo) {
      paramType = fInfo.pascalType;
      isMF = !!fInfo.isMF;
      fieldType = fInfo.type;
    } else if (autoHandlerParamTypes.has(fnName)) {
      const x3dT = autoHandlerParamTypes.get(fnName);
      paramType = X3D_TYPE_TO_PASCAL[x3dT] || "Single";
      isMF = x3dT.startsWith("MF");
      fieldType = x3dT;
    }
    if (!paramType) continue;
    let directName = methodNames.get(fnName) + "_Value";
    let suffix = 2;
    while (usedMethodNamesLower.has(directName.toLowerCase())) {
      directName = methodNames.get(fnName) + "_Value" + suffix++;
    }
    usedMethodNamesLower.add(directName.toLowerCase());
    handlerDirectMethods.set(fnName, {
      name: directName,
      paramType,
      paramName: fn.params[0],
      isMF,
      fieldType
    });
  }
  const usedSendHelpers = /* @__PURE__ */ new Set();
  const createNodeNames = /* @__PURE__ */ new Set();
  let usesSceneNames = false;
  let currentReturnType = null;
  let currentReturnFallback = null;
  let tmpVarCounter = 0;
  const makeFx = () => ({ pre: [], post: [], temps: [] });
  const toBoolCode = (expr, code, localScope, curParamTypeMap) => {
    const t = inferPascalType(expr, localScope, curParamTypeMap);
    if (t === "Boolean") return code;
    if (t === "TX3DNode" || t === "TDOMNode" || t === "TObject") return `((${code}) <> nil)`;
    if (t.startsWith("array of ")) return `(Length(${code}) > 0)`;
    if (t === "String") return `((${code}) <> '')`;
    if (t.startsWith("TJs")) return `(Length(${code}) > 0)`;
    if (expr.type === "Identifier" && activeNullableVectorVars.has(expr.name)) {
      if (t === "TVector4") return `(not TVector4.Equals(${code}, Vector4(0, 0, 0, 0)))`;
      if (t === "TVector3") return `(not TVector3.Equals(${code}, Vector3(0, 0, 0)))`;
      if (t === "TVector2") return `(not TVector2.Equals(${code}, Vector2(0, 0)))`;
    }
    if (recordDefsByName.has(t) || t.startsWith("TVector")) return "True";
    return `((${code}) <> 0)`;
  };
  const toStringCode = (expr, code, localScope, curParamTypeMap) => {
    const t = inferPascalType(expr, localScope, curParamTypeMap);
    if (t === "String") return code;
    if (t === "Integer" || t === "Int32") return `IntToStr(${code})`;
    if (t === "Single" || t === "Double") {
      usedSendHelpers.add("JsToFixed");
      return `FloatToStr(${code})`;
    }
    if (t === "Boolean") return `BoolToStr(${code}, True)`;
    if (["TVector2", "TVector3", "TVector4", "TVector2Double", "TVector3Double", "TVector4Double"].includes(t)) {
      const needsParens = expr && ["Binary", "Unary", "Conditional"].includes(expr.type);
      return `${needsParens ? `(${code})` : code}.ToString`;
    }
    if (t === "TX3DNode") {
      usedSendHelpers.add("NodeToStr");
      return `NodeToStr(${code})`;
    }
    if (t === "TDOMNode") {
      usesDom = true;
      usedSendHelpers.add("JsDomSerialize");
      return `JsDomSerialize(${code})`;
    }
    if (t.startsWith("array of ")) {
      return `'[' + IntToStr(Length(${code})) + ' items]'`;
    }
    return code;
  };
  const emitIdent = (name, localScope, curParamMap, curParamTypeMap) => {
    if (curParamMap && curParamMap.has(name)) return curParamMap.get(name);
    if (curParamTypeMap && curParamTypeMap.has(name)) return sanitizeId(name);
    if (localScope && localScope.has(name)) return sanitizeId(name);
    if (fieldMap.has(name)) return "F" + name.replace(/[^A-Za-z0-9_]/g, "_");
    if (scriptGlobals.has(name)) return "F" + sanitizeId(name);
    return sanitizeId(name);
  };
  const markDirtyIfField = (rootId, fx) => {
    if (rootId && fieldMap.has(rootId)) {
      const fm = fieldMap.get(rootId);
      if (fm.accessType === "outputOnly" || fm.accessType === "inputOutput") {
        fx.post.push(`FDirty_${fm.name} := True;`);
      }
    }
  };
  const adaptArrayRhs = (rhsNode, rhsCode, targetType, localScope, curParamTypeMap) => {
    if (!rhsNode || rhsCode === "nil" || rhsCode.startsWith("[")) return rhsCode;
    const rhsType = inferPascalType(rhsNode, localScope, curParamTypeMap);
    if (targetType === "array of Int32" && rhsType === "array of Single") {
      usedSendHelpers.add("FloatArrayToInt32Array");
      return `FloatArrayToInt32Array(${rhsCode})`;
    }
    if (targetType === "array of Single" && rhsType === "array of Int32") {
      usedSendHelpers.add("Int32ArrayToFloatArray");
      return `Int32ArrayToFloatArray(${rhsCode})`;
    }
    return rhsCode;
  };
  const emitArrayInitStmts = (targetVar, arrNode, targetType, localScope, curParamMap, curParamTypeMap, fx) => {
    const elems = arrNode.elements;
    const stmts = [`SetLength(${targetVar}, ${elems.length});`];
    const elemTargetType = targetType.startsWith("array of ") ? targetType.slice("array of ".length) : "Single";
    elems.forEach((el, idx) => {
      if (el.type === "ArrayLiteral") {
        const subStmts = emitArrayInitStmts(
          `${targetVar}[${idx}]`,
          el,
          elemTargetType,
          localScope,
          curParamMap,
          curParamTypeMap,
          fx
        );
        stmts.push(...subStmts);
      } else if (elemTargetType === "String" && el.type === "Literal" && (el.kind === "null" || el.kind === "undefined")) {
        stmts.push(`${targetVar}[${idx}] := '';`);
      } else {
        const valCode = emitExpr(el, localScope, curParamMap, curParamTypeMap, fx);
        stmts.push(`${targetVar}[${idx}] := ${valCode};`);
      }
    });
    return stmts;
  };
  const emitBoolExpr = (expr, localScope, curParamMap, curParamTypeMap, fx) => {
    if (jsObj.arrays.size && expr) {
      const negated = expr.type === "Unary" && expr.op === "!";
      const target = negated ? expr.arg : expr;
      if (target.type !== "Binary" && target.type !== "Logical" && inferPascalType(target, localScope, curParamTypeMap) === JSOBJ) {
        return `${emitExpr(target, localScope, curParamMap, curParamTypeMap, fx)} ${negated ? "=" : "<>"} nil`;
      }
    }
    if (expr && expr.type === "Binary" && (expr.op === "&&" || expr.op === "||")) {
      const opKw = expr.op === "&&" ? "and" : "or";
      const lb = emitBoolExpr(expr.left, localScope, curParamMap, curParamTypeMap, fx);
      const rb = emitBoolExpr(expr.right, localScope, curParamMap, curParamTypeMap, fx);
      return `(${lb}) ${opKw} (${rb})`;
    }
    if (expr && expr.type === "Unary" && expr.op === "!") {
      if (expr.arg && expr.arg.type === "Index") {
        const ot = inferPascalType(expr.arg.object, localScope, curParamTypeMap);
        if (ot === "TJsStrIntMap") {
          const oc = emitExpr(expr.arg.object, localScope, curParamMap, curParamTypeMap, fx);
          const ic = emitExpr(expr.arg.index, localScope, curParamMap, curParamTypeMap, fx);
          usedGlobalMapTypes.add("TJsStrIntMap");
          return `not JsStrIntMapHas(${oc}, ${ic})`;
        }
        if (ot === "TJsIntBoolMap") {
          const oc = emitExpr(expr.arg.object, localScope, curParamMap, curParamTypeMap, fx);
          const rawIdx = emitExpr(expr.arg.index, localScope, curParamMap, curParamTypeMap, fx);
          const ic = inferPascalType(expr.arg.index, localScope, curParamTypeMap) === "Integer" ? rawIdx : `System.Trunc(${rawIdx})`;
          usedGlobalMapTypes.add("TJsIntBoolMap");
          return `not JsIntBoolMapGet(${oc}, ${ic})`;
        }
        if (ot === "TJsStrNodeMap") {
          const oc = emitExpr(expr.arg.object, localScope, curParamMap, curParamTypeMap, fx);
          const ic = emitExpr(expr.arg.index, localScope, curParamMap, curParamTypeMap, fx);
          usedGlobalMapTypes.add("TJsStrNodeMap");
          return `(JsStrNodeMapGet(${oc}, ${ic}) = nil)`;
        }
        if (ot === "TJsStrDomNodeMap") {
          const oc = emitExpr(expr.arg.object, localScope, curParamMap, curParamTypeMap, fx);
          const ic = emitExpr(expr.arg.index, localScope, curParamMap, curParamTypeMap, fx);
          usedGlobalMapTypes.add("TJsStrDomNodeMap");
          return `(JsStrDomNodeMapGet(${oc}, ${ic}) = nil)`;
        }
      }
      return `not (${emitBoolExpr(expr.arg, localScope, curParamMap, curParamTypeMap, fx)})`;
    }
    const code = emitExpr(expr, localScope, curParamMap, curParamTypeMap, fx);
    return toBoolCode(expr, code, localScope, curParamTypeMap);
  };
  const emitExpr = (expr, localScope, curParamMap, curParamTypeMap, fx) => {
    if (!expr || !expr.type) return "0";
    switch (expr.type) {
      case "Literal":
        if (expr.kind === "number") return expr.value;
        if (expr.kind === "string") return escapePascalString(expr.value);
        if (expr.kind === "boolean") return expr.value ? "True" : "False";
        if (expr.kind === "nan") return "NaN";
        if (expr.kind === "null" || expr.kind === "undefined") return "nil";
        if (expr.kind === "regex") return escapePascalString(expr.pattern || "");
        return "0";
      case "Identifier":
        return emitIdent(expr.name, localScope, curParamMap, curParamTypeMap);
      case "ObjectLiteral": {
        if (expr.props.length === 0) return "nil";
        const recType = inferPascalType(expr, localScope, curParamTypeMap);
        const recDef = recordDefsByName.get(recType);
        if (!recDef) return "nil";
        usedRecordTypes.add(recType);
        usedRecordCtors.add(recType);
        const argCodes = recDef.fields.map((rf) => {
          const prop = expr.props.find(
            (p) => sanitizeId(p.key) === rf.fieldName
          );
          return prop ? emitExpr(prop.value, localScope, curParamMap, curParamTypeMap, fx) : pascalDefaultForType(rf.rawType);
        });
        return `${recDef.ctorName}(${argCodes.join(", ")})`;
      }
      case "ArrayLiteral": {
        if (expr.elements.length === 0) return "nil";
        const arrType = inferPascalType(expr, localScope, curParamTypeMap);
        const tmpName = "_arr" + tmpVarCounter++;
        fx.temps.push({ name: tmpName, type: arrType });
        fx.pre.push(...emitArrayInitStmts(tmpName, expr, arrType, localScope, curParamMap, curParamTypeMap, fx));
        return tmpName;
      }
      case "Member": {
        const obj = expr.object;
        const prop = expr.property;
        if (obj && obj.type === "Identifier" && obj.name === "Math") {
          if (prop === "PI") return "Pi";
          if (prop === "E") return "Exp(1.0)";
          if (prop === "SQRT2") return "Sqrt(2.0)";
        }
        if (prop === "length") {
          if (obj && obj.type === "Member" && inferPascalType(obj.object, localScope, curParamTypeMap) === "TX3DNode") {
            const innerCode = emitExpr(obj.object, localScope, curParamMap, curParamTypeMap, fx);
            usedSendHelpers.add("GetNodeFieldCount");
            return `GetNodeFieldCount(${innerCode}, ${escapePascalString(obj.property)})`;
          }
          const objCode2 = emitExpr(obj, localScope, curParamMap, curParamTypeMap, fx);
          return `Length(${objCode2})`;
        }
        const objCode = emitExpr(obj, localScope, curParamMap, curParamTypeMap, fx);
        const needsParens = obj && ["Binary", "Unary", "Conditional", "Assign", "Sequence"].includes(obj.type);
        const wrappedObj = needsParens ? `(${objCode})` : objCode;
        const objType = inferPascalType(obj, localScope, curParamTypeMap);
        if (objType === "JsInputEvent" && INPUT_EVENT_FIELDS[prop]) {
          return `${objCode}.${INPUT_EVENT_FIELDS[prop][0]}`;
        }
        if (objType === "TDOMNode" && domMemberType(prop)) {
          usesDom = true;
          const domHelperMap = {
            tagName: "JsDomNodeName",
            nodeName: "JsDomNodeName",
            nodeValue: "JsDomNodeValue",
            textContent: "JsDomTextContent",
            nodeType: "JsDomNodeType",
            documentElement: "JsDomDocumentElement",
            firstChild: "JsDomFirstChild",
            lastChild: "JsDomLastChild",
            parentNode: "JsDomParentNode",
            nextSibling: "JsDomNextSibling",
            previousSibling: "JsDomPreviousSibling",
            ownerDocument: "JsDomOwnerDocument",
            childNodes: "JsDomChildNodes",
            children: "JsDomChildElements"
          };
          const hn = domHelperMap[prop];
          usedSendHelpers.add(hn);
          return `${hn}(${objCode})`;
        }
        if (recordDefsByName.has(objType)) {
          return `${wrappedObj}.${sanitizeId(prop)}`;
        }
        if (objType === "TX3DNode") {
          if (isUnwrappedSFNodeValueExpr(obj, prop)) {
            return objCode;
          }
          const x3dT = resolveNodeFieldX3DType(obj, prop);
          let getter = "GetNodeFloat";
          if (x3dT === "SFNode") getter = "GetNodeSFNode";
          else if (x3dT === "SFBool") getter = "GetNodeBool";
          else if (x3dT === "SFInt32") getter = "GetNodeInt";
          else if (x3dT === "SFString") getter = "GetNodeString";
          else if (x3dT === "SFVec2f") getter = "GetNodeVec2";
          else if (x3dT === "SFVec3f" || x3dT === "SFColor") getter = "GetNodeVec3";
          else if (x3dT === "SFVec4f" || x3dT === "SFRotation" || x3dT === "SFColorRGBA") getter = "GetNodeVec4";
          else if (x3dT === "MFFloat") getter = "GetNodeMFFloat";
          else if (x3dT === "MFDouble" || x3dT === "MFTime") getter = "GetNodeMFDouble";
          else if (x3dT === "MFInt32") getter = "GetNodeMFInt32";
          else if (x3dT === "MFBool") getter = "GetNodeMFBool";
          else if (x3dT === "MFString") getter = "GetNodeMFString";
          else if (x3dT === "MFVec2f") getter = "GetNodeMFVec2";
          else if (x3dT === "MFVec3f" || x3dT === "MFColor") getter = "GetNodeMFVec3";
          else if (x3dT === "MFVec4f" || x3dT === "MFRotation" || x3dT === "MFColorRGBA") getter = "GetNodeMFVec4";
          else if (x3dT === "MFNode") getter = "GetNodeMFNode";
          usedSendHelpers.add(getter);
          return `${getter}(${objCode}, ${escapePascalString(prop)})`;
        }
        if (["x", "y", "z", "w"].includes(prop)) return `${wrappedObj}.${prop.toUpperCase()}`;
        if (prop === "r") return `${wrappedObj}.X`;
        if (prop === "g") return `${wrappedObj}.Y`;
        if (prop === "b") return `${wrappedObj}.Z`;
        if (prop === "a" || prop === "angle") return `${wrappedObj}.W`;
        return `${wrappedObj}.${prop}`;
      }
      case "Index": {
        if (expr.object && expr.object.type === "Member" && inferPascalType(expr.object.object, localScope, curParamTypeMap) === "TX3DNode") {
          const innerCode = emitExpr(expr.object.object, localScope, curParamMap, curParamTypeMap, fx);
          const idxCode2 = emitExpr(expr.index, localScope, curParamMap, curParamTypeMap, fx);
          const x3dT = resolveNodeFieldX3DType(expr.object.object, expr.object.property);
          let getter = "GetNodeMFFloatItem";
          if (x3dT === "MFNode") getter = "GetNodeMFNodeItem";
          else if (x3dT === "MFInt32") getter = "GetNodeMFInt32Item";
          else if (x3dT === "MFBool") getter = "GetNodeMFBoolItem";
          else if (x3dT === "MFString") getter = "GetNodeMFStringItem";
          else if (x3dT === "MFVec2f") getter = "GetNodeMFVec2Item";
          else if (x3dT === "MFVec3f" || x3dT === "MFColor") getter = "GetNodeMFVec3Item";
          else if (x3dT === "MFVec4f" || x3dT === "MFRotation" || x3dT === "MFColorRGBA") getter = "GetNodeMFVec4Item";
          usedSendHelpers.add(getter);
          return `${getter}(${innerCode}, ${escapePascalString(expr.object.property)}, ${idxCode2})`;
        }
        const objType = inferPascalType(expr.object, localScope, curParamTypeMap);
        if (objType === "TJsStrNodeMap") {
          const objCode2 = emitExpr(expr.object, localScope, curParamMap, curParamTypeMap, fx);
          const idxCode2 = emitExpr(expr.index, localScope, curParamMap, curParamTypeMap, fx);
          usedGlobalMapTypes.add("TJsStrNodeMap");
          return `JsStrNodeMapGet(${objCode2}, ${idxCode2})`;
        }
        if (objType === "TJsStrDomNodeMap") {
          const objCode2 = emitExpr(expr.object, localScope, curParamMap, curParamTypeMap, fx);
          const idxCode2 = emitExpr(expr.index, localScope, curParamMap, curParamTypeMap, fx);
          usedGlobalMapTypes.add("TJsStrDomNodeMap");
          return `JsStrDomNodeMapGet(${objCode2}, ${idxCode2})`;
        }
        if (objType === "TJsStrIntMap") {
          const objCode2 = emitExpr(expr.object, localScope, curParamMap, curParamTypeMap, fx);
          const idxCode2 = emitExpr(expr.index, localScope, curParamMap, curParamTypeMap, fx);
          usedGlobalMapTypes.add("TJsStrIntMap");
          return `JsStrIntMapGet(${objCode2}, ${idxCode2})`;
        }
        if (objType === "TJsIntBoolMap") {
          const objCode2 = emitExpr(expr.object, localScope, curParamMap, curParamTypeMap, fx);
          const rawIdx = emitExpr(expr.index, localScope, curParamMap, curParamTypeMap, fx);
          const idxCode2 = inferPascalType(expr.index, localScope, curParamTypeMap) === "Integer" ? rawIdx : `System.Trunc(${rawIdx})`;
          usedGlobalMapTypes.add("TJsIntBoolMap");
          return `JsIntBoolMapGet(${objCode2}, ${idxCode2})`;
        }
        if (objType === "TX3DNode") {
          const objCode2 = emitExpr(expr.object, localScope, curParamMap, curParamTypeMap, fx);
          const idxCode2 = emitExpr(expr.index, localScope, curParamMap, curParamTypeMap, fx);
          const keyCode = toStringCode(expr.index, idxCode2, localScope, curParamTypeMap);
          usedSendHelpers.add("GetNodeFloat");
          return `GetNodeFloat(${objCode2}, ${keyCode})`;
        }
        const objCode = emitExpr(expr.object, localScope, curParamMap, curParamTypeMap, fx);
        const rawIdxCode = emitExpr(expr.index, localScope, curParamMap, curParamTypeMap, fx);
        const idxType = inferPascalType(expr.index, localScope, curParamTypeMap);
        const idxCode = idxType === "Integer" || idxType === "Int32" ? rawIdxCode : `System.Trunc(${rawIdxCode})`;
        if (["TVector2", "TVector3", "TVector4", "TVector2Double", "TVector3Double", "TVector4Double"].includes(objType)) {
          const needsParens = expr.object && ["Binary", "Unary", "Conditional", "Assign", "Sequence"].includes(expr.object.type);
          const vectorCode = needsParens ? `(${objCode})` : objCode;
          const componentNames = ["X", "Y", "Z", "W"];
          if (expr.index.type === "Literal" && expr.index.kind === "number") {
            const component = Number(expr.index.value);
            if (Number.isInteger(component) && component >= 0 && component < (objType.includes("2") ? 2 : objType.includes("3") ? 3 : 4)) {
              return `${vectorCode}.${componentNames[component]}`;
            }
          }
          usesVectorComponentHelpers = true;
          return `GetVectorComponent(${vectorCode}, ${idxCode})`;
        }
        if (objType === "String") {
          return `${objCode}[(${idxCode}) + 1]`;
        }
        return `${objCode}[${idxCode}]`;
      }
      case "New": {
        const cname = expr.callee && expr.callee.type === "Identifier" ? expr.callee.name : "";
        if (cname === "Date") {
          usedSendHelpers.add("JsNowMs");
          return "JsNowMs";
        }
        if (DOM_XML_IDENTS.has(cname)) {
          usesDom = true;
          return "nil";
        }
        const args = expr.args.map((a) => emitExpr(a, localScope, curParamMap, curParamTypeMap, fx));
        switch (cname) {
          case "SFBool":
            return args.length === 0 ? "False" : args[0];
          case "SFInt32":
            return args.length === 0 ? "0" : args[0];
          case "SFFloat":
          case "SFDouble":
          case "SFTime":
            return args.length === 0 ? "0.0" : args[0];
          case "SFString":
            return args.length === 0 ? "''" : toStringCode(expr.args[0], args[0], localScope, curParamTypeMap);
          case "SFNode":
            return "nil";
          case "SFVec2f":
            if (args.length === 1 && inferPascalType(expr.args[0], localScope, curParamTypeMap) === "TVector2") return args[0];
            return args.length === 0 ? "Vector2(0, 0)" : `Vector2(${args.join(", ")})`;
          case "SFVec3f":
          case "SFColor":
            if (args.length === 1 && inferPascalType(expr.args[0], localScope, curParamTypeMap) === "TVector3") return args[0];
            return args.length === 0 ? "Vector3(0, 0, 0)" : `Vector3(${args.join(", ")})`;
          case "SFVec4f":
          case "SFColorRGBA":
            if (args.length === 1 && inferPascalType(expr.args[0], localScope, curParamTypeMap) === "TVector4") return args[0];
            return args.length === 0 ? "Vector4(0, 0, 0, 0)" : `Vector4(${args.join(", ")})`;
          case "SFRotation":
            if (args.length === 0) return "Vector4(0, 0, 1, 0)";
            if (args.length === 1 && inferPascalType(expr.args[0], localScope, curParamTypeMap) === "TVector4") return args[0];
            if (args.length === 2 && inferPascalType(expr.args[1], localScope, curParamTypeMap) === "TVector3") {
              usedSendHelpers.add("RotationBetweenVectors");
              return `RotationBetweenVectors(${args[0]}, ${args[1]})`;
            }
            return `Vector4(${args.join(", ")})`;
          case "SFVec2d":
            return args.length === 0 ? "Vector2Double(0, 0)" : `Vector2Double(${args.join(", ")})`;
          case "SFVec3d":
            return args.length === 0 ? "Vector3Double(0, 0, 0)" : `Vector3Double(${args.join(", ")})`;
          case "SFVec4d":
            return args.length === 0 ? "Vector4Double(0, 0, 0, 0)" : `Vector4Double(${args.join(", ")})`;
          default: {
            if (args.length === 0) return "nil";
            if (args.length === 1) {
              const argNode = expr.args[0];
              if (argNode.type === "ArrayLiteral") return args[0];
              if (isEmptyArrayInit(argNode)) return "nil";
              const argType = inferPascalType(argNode, localScope, curParamTypeMap);
              if (argType.startsWith("array of ")) {
                const targetArrType2 = X3D_TYPE_TO_PASCAL[cname] || argType;
                return adaptArrayRhs(argNode, args[0], targetArrType2, localScope, curParamTypeMap);
              }
              if (cname === "Array" && ["Integer", "Int32", "Single", "Double"].includes(argType)) {
                return "nil";
              }
            }
            const targetArrType = X3D_TYPE_TO_PASCAL[cname] || inferPascalType(expr, localScope, curParamTypeMap);
            const tmpName = "_mf" + tmpVarCounter++;
            fx.temps.push({ name: tmpName, type: targetArrType });
            fx.pre.push(`SetLength(${tmpName}, ${args.length});`);
            args.forEach((aCode, idx) => {
              fx.pre.push(`${tmpName}[${idx}] := ${aCode};`);
            });
            return tmpName;
          }
        }
      }
      case "Unary": {
        if (expr.op === "typeof") return getTypeofString(expr.arg, localScope, curParamTypeMap);
        if (expr.op === "!") return `not (${emitBoolExpr(expr.arg, localScope, curParamMap, curParamTypeMap, fx)})`;
        const argCode = emitExpr(expr.arg, localScope, curParamMap, curParamTypeMap, fx);
        const needsParens = expr.arg && expr.arg.type === "Binary";
        const wrapped = needsParens ? `(${argCode})` : argCode;
        if (expr.op === "~") return `not (${argCode})`;
        if (expr.op === "+") return wrapped;
        if (expr.op === "-") return `-${wrapped}`;
        return wrapped;
      }
      case "Binary": {
        if (["==", "!=", "===", "!=="].includes(expr.op)) {
          const isEq = expr.op === "==" || expr.op === "===";
          const staticVal = evalStaticBoolExpr(expr, localScope, curParamTypeMap);
          if (staticVal !== null) return staticVal ? "True" : "False";
          const lt = inferPascalType(expr.left, localScope, curParamTypeMap);
          const rt = inferPascalType(expr.right, localScope, curParamTypeMap);
          const isNullOrUndef = (n) => !!(n && n.type === "Literal" && (n.kind === "null" || n.kind === "undefined"));
          const isUndefStr = (n) => !!(n && n.type === "Literal" && n.kind === "string" && n.value === "undefined");
          const canCompareNil = (t) => t === "TX3DNode" || t.startsWith("array of ");
          if (isNullOrUndef(expr.right) && expr.left && expr.left.type === "Identifier" && activeNullableVectorVars.has(expr.left.name) || isNullOrUndef(expr.left) && expr.right && expr.right.type === "Identifier" && activeNullableVectorVars.has(expr.right.name)) {
            const vecNode = isNullOrUndef(expr.right) ? expr.left : expr.right;
            const vt = inferPascalType(vecNode, localScope, curParamTypeMap);
            const vc = emitExpr(vecNode, localScope, curParamMap, curParamTypeMap, fx);
            const zeroLit = vt === "TVector4" ? "Vector4(0, 0, 0, 0)" : vt === "TVector3" ? "Vector3(0, 0, 0)" : "Vector2(0, 0)";
            const vecCls = vt === "TVector4" ? "TVector4" : vt === "TVector3" ? "TVector3" : "TVector2";
            return isEq ? `${vecCls}.Equals(${vc}, ${zeroLit})` : `(not ${vecCls}.Equals(${vc}, ${zeroLit}))`;
          }
          if (isNullOrUndef(expr.right) && expr.left && expr.left.type === "Index" && inferPascalType(expr.left.object, localScope, curParamTypeMap) === "TJsStrIntMap") {
            const oc = emitExpr(expr.left.object, localScope, curParamMap, curParamTypeMap, fx);
            const ic = emitExpr(expr.left.index, localScope, curParamMap, curParamTypeMap, fx);
            return isEq ? `not JsStrIntMapHas(${oc}, ${ic})` : `JsStrIntMapHas(${oc}, ${ic})`;
          }
          if (isNullOrUndef(expr.right) && !canCompareNil(lt) || isNullOrUndef(expr.left) && !canCompareNil(rt) || isUndefStr(expr.right) && lt !== "String" || isUndefStr(expr.left) && rt !== "String") {
            return isEq ? "False" : "True";
          }
        }
        const pPrec = JS_BIN_PREC[expr.op] || 0;
        if (expr.op === "&&" || expr.op === "||") {
          const lt = inferPascalType(expr.left, localScope, curParamTypeMap);
          const rt = inferPascalType(expr.right, localScope, curParamTypeMap);
          if (lt === "Boolean" && rt === "Boolean") {
            const lb2 = emitBoolExpr(expr.left, localScope, curParamMap, curParamTypeMap, fx);
            const rb2 = emitBoolExpr(expr.right, localScope, curParamMap, curParamTypeMap, fx);
            return `(${lb2}) ${expr.op === "&&" ? "and" : "or"} (${rb2})`;
          }
          let l2 = emitExpr(expr.left, localScope, curParamMap, curParamTypeMap, fx);
          let r2 = emitExpr(expr.right, localScope, curParamMap, curParamTypeMap, fx);
          if (expr.op === "||") {
            if (expr.left && expr.left.type === "Literal" && (expr.left.kind === "null" || expr.left.kind === "undefined")) return r2;
            if (lt.startsWith("TVector") || recordDefsByName.has(lt)) return l2;
            if (lt === "TX3DNode") {
              usedSendHelpers.add("CoalesceNode");
              return `CoalesceNode(${l2}, ${r2})`;
            }
            if (lt === "String") {
              usedSendHelpers.add("CoalesceString");
              return `CoalesceString(${l2}, ${r2})`;
            }
            if (lt === "Integer" || lt === "Int32") {
              usedSendHelpers.add("CoalesceInt");
              return `CoalesceInt(${l2}, ${r2})`;
            }
            if (lt === "Single" || lt === "Double") {
              usedSendHelpers.add("CoalesceFloat");
              return `CoalesceFloat(${l2}, ${r2})`;
            }
          } else {
            if (lt.startsWith("TVector") || recordDefsByName.has(lt)) return r2;
          }
          const opKw = expr.op === "&&" ? "and" : "or";
          const lb = emitBoolExpr(expr.left, localScope, curParamMap, curParamTypeMap, fx);
          const rb = emitBoolExpr(expr.right, localScope, curParamMap, curParamTypeMap, fx);
          return `(${lb}) ${opKw} (${rb})`;
        }
        let l = emitExpr(expr.left, localScope, curParamMap, curParamTypeMap, fx);
        let r = emitExpr(expr.right, localScope, curParamMap, curParamTypeMap, fx);
        if (expr.op === "+") {
          const lt = inferPascalType(expr.left, localScope, curParamTypeMap);
          const rt = inferPascalType(expr.right, localScope, curParamTypeMap);
          if (lt === "String" || rt === "String") {
            const ls = toStringCode(expr.left, l, localScope, curParamTypeMap);
            const rs = toStringCode(expr.right, r, localScope, curParamTypeMap);
            return `${ls} + ${rs}`;
          }
        }
        if (expr.left && expr.left.type === "Binary") {
          const lPrec = JS_BIN_PREC[expr.left.op] || 0;
          if (lPrec < pPrec || pPrec <= 6) l = `(${l})`;
        }
        if (expr.right && expr.right.type === "Binary") {
          const rPrec = JS_BIN_PREC[expr.right.op] || 0;
          if (rPrec < pPrec || pPrec <= 6 || rPrec === pPrec && ["-", "/", "%", "<<", ">>", ">>>"].includes(expr.op)) {
            r = `(${r})`;
          }
        }
        const opMap = {
          "===": "=",
          "==": "=",
          "!==": "<>",
          "!=": "<>",
          "&": "and",
          "|": "or",
          "^": "xor",
          "<<": "shl",
          ">>": "shr",
          ">>>": "shr",
          "%": "mod"
        };
        const op = opMap[expr.op] || expr.op;
        if (op === "and" || op === "or" || op === "xor") return `(${l}) ${op} (${r})`;
        return `${l} ${op} ${r}`;
      }
      case "Conditional": {
        const resType = inferPascalType(expr, localScope, curParamTypeMap);
        const tmpName = "_cond" + tmpVarCounter++;
        fx.temps.push({ name: tmpName, type: resType });
        const boolTest = emitBoolExpr(expr.test, localScope, curParamMap, curParamTypeMap, fx);
        const thenFx = makeFx();
        const thenVal = adaptArrayRhs(
          expr.consequent,
          emitExpr(expr.consequent, localScope, curParamMap, curParamTypeMap, thenFx),
          resType,
          localScope,
          curParamTypeMap
        );
        const elseFx = makeFx();
        const elseVal = adaptArrayRhs(
          expr.alternate,
          emitExpr(expr.alternate, localScope, curParamMap, curParamTypeMap, elseFx),
          resType,
          localScope,
          curParamTypeMap
        );
        fx.temps.push(...thenFx.temps, ...elseFx.temps);
        fx.pre.push(`if ${boolTest} then`, "begin");
        for (const p of thenFx.pre) fx.pre.push("  " + p);
        fx.pre.push(`  ${tmpName} := ${thenVal};`);
        for (const p of thenFx.post) fx.pre.push("  " + p);
        fx.pre.push("end", "else", "begin");
        for (const p of elseFx.pre) fx.pre.push("  " + p);
        fx.pre.push(`  ${tmpName} := ${elseVal};`);
        for (const p of elseFx.post) fx.pre.push("  " + p);
        fx.pre.push("end;");
        return tmpName;
      }
      case "Call": {
        if (isRouteCall(expr)) {
          usesRoutes = true;
          const routeArgs = expr.args.map((a) => emitExpr(a, localScope, curParamMap, curParamTypeMap, fx));
          return `X3D${expr.callee.property === "addRoute" ? "Add" : "Delete"}Route(${routeArgs.join(", ")})`;
        }
        const found = isFindById(expr);
        if (found) {
          if (!jsObj.fields.has(found.prop)) throw new Error(`Cannot convert ${found.array}.find(): unknown property '${found.prop}'`);
          usedFindProps.add(found.prop);
          const arr = emitExpr(expr.callee.object, localScope, curParamMap, curParamTypeMap, fx);
          const key = emitExpr(found.value, localScope, curParamMap, curParamTypeMap, fx);
          return `FindObjectBy_${sanitizeId(found.prop)}(${arr}, ${key})`;
        }
        const c = expr.callee;
        if (c && c.type === "Member" && c.property === "getTime" && c.object && c.object.type === "New") {
          usedSendHelpers.add("JsNowMs");
          return "JsNowMs";
        }
        const args = expr.args.map((a) => emitExpr(a, localScope, curParamMap, curParamTypeMap, fx));
        const formatWriteLnArgs = () => expr.args.map((a, idx) => {
          const t = inferPascalType(a, localScope, curParamTypeMap);
          if (t === "TX3DNode" || t.startsWith("TVector")) return toStringCode(a, args[idx], localScope, curParamTypeMap);
          return args[idx];
        }).join(", ");
        if (isSceneCall(expr)) {
          const m = c.property;
          if (m === "createNode") {
            if (expr.args[0] && expr.args[0].type === "Literal" && expr.args[0].kind === "string") {
              createNodeNames.add(expr.args[0].value);
            }
            usedSendHelpers.add("X3DCreateNode");
            return `X3DCreateNode(${args[0]})`;
          }
          if (m === "getNamedNode") {
            usesSceneNames = true;
            usedSendHelpers.add("X3DGetNamedNode");
            return `X3DGetNamedNode(${args[0]})`;
          }
          if (m === "addNamedNode") {
            usesSceneNames = true;
            usedSendHelpers.add("X3DAddNamedNode");
            return `X3DAddNamedNode(${args[0]}, ${args[1]})`;
          }
        }
        if (c && c.type === "Member" && c.property === "push" && c.object && c.object.type === "Member" && inferPascalType(c.object.object, localScope, curParamTypeMap) === "TX3DNode") {
          const parentCode = emitExpr(c.object.object, localScope, curParamMap, curParamTypeMap, fx);
          usedSendHelpers.add("X3DPushNode");
          return `X3DPushNode(${parentCode}, ${escapePascalString(c.object.property)}, ${args[0]})`;
        }
        if (c && c.type === "Member" && c.property === "from" && c.object && c.object.type === "Identifier" && c.object.name === "Array" && args.length === 1) {
          return args[0];
        }
        if (c && c.type === "Member") {
          if (c.object && c.object.type === "Identifier" && c.object.name === "String" && c.property === "fromCharCode") {
            return `Chr(${args[0]})`;
          }
          if (c.object && c.object.type === "Identifier" && c.object.name === "Math") {
            const mathMap = {
              random: () => "Random",
              floor: () => `Floor(${args[0]})`,
              ceil: () => `Ceil(${args[0]})`,
              round: () => `Round(${args[0]})`,
              abs: () => `Abs(${args[0]})`,
              sin: () => `Sin(${args[0]})`,
              cos: () => `Cos(${args[0]})`,
              tan: () => `Tan(${args[0]})`,
              asin: () => `ArcSin(${args[0]})`,
              acos: () => `ArcCos(${args[0]})`,
              atan: () => `ArcTan(${args[0]})`,
              atan2: () => `ArcTan2(${args[0]}, ${args[1]})`,
              sqrt: () => `Sqrt(${args[0]})`,
              pow: () => `Power(${args[0]}, ${args[1]})`,
              exp: () => `Exp(${args[0]})`,
              log: () => `Ln(${args[0]})`,
              min: () => `Min(${args[0]}, ${args[1]})`,
              max: () => `Max(${args[0]}, ${args[1]})`
            };
            if (mathMap[c.property]) return mathMap[c.property]();
          }
          if (isBrowserPrintCall(expr)) return `WriteLn(${formatWriteLnArgs()})`;
          if (c.property === "exec") {
            const patCode = emitExpr(c.object, localScope, curParamMap, curParamTypeMap, fx);
            usedSendHelpers.add("JsRegexExec");
            return `JsRegexExec(${patCode}, ${args[0]})`;
          }
          const objType = inferPascalType(c.object, localScope, curParamTypeMap);
          const objCode = emitExpr(c.object, localScope, curParamMap, curParamTypeMap, fx);
          const wrappedObj = c.object && ["Binary", "Unary", "Conditional", "Assign", "Sequence"].includes(c.object.type) ? `(${objCode})` : objCode;
          if (objType === "JsInputEvent" && INPUT_EVENT_METHODS.has(c.property)) {
            return "FJsEventHandled := True";
          }
          if (DOM_XML_MEMBERS.has(c.property) && (objType === "TDOMNode" || objType === "TObject" || objType === "array of TDOMNode")) {
            const domStr = (i) => toStringCode(expr.args[i], args[i], localScope, curParamTypeMap);
            if (objType === "TObject") {
              usesDom = true;
              if (c.property === "parseFromString") {
                usedSendHelpers.add("JsDomParse");
                return `JsDomParse(${domStr(0)})`;
              }
              if (c.property === "serializeToString") {
                usedSendHelpers.add("JsDomSerialize");
                return `JsDomSerialize(${args[0]})`;
              }
            } else if (objType === "array of TDOMNode") {
              if (c.property === "item") return `${objCode}[${args[0]}]`;
            } else {
              usesDom = true;
              const callMap = {
                getAttribute: ["JsDomGetAttribute", () => [objCode, domStr(0)]],
                hasAttribute: ["JsDomHasAttribute", () => [objCode, domStr(0)]],
                setAttribute: ["JsDomSetAttribute", () => [objCode, domStr(0), domStr(1)]],
                removeAttribute: ["JsDomRemoveAttribute", () => [objCode, domStr(0)]],
                getElementsByTagName: ["JsDomGetElementsByTagName", () => [objCode, domStr(0)]],
                getElementById: ["JsDomGetElementById", () => [objCode, domStr(0)]],
                createElement: ["JsDomCreateElement", () => [objCode, domStr(0)]],
                createTextNode: ["JsDomCreateTextNode", () => [objCode, domStr(0)]],
                appendChild: ["JsDomAppendChild", () => [objCode, args[0]]],
                removeChild: ["JsDomRemoveChild", () => [objCode, args[0]]],
                insertBefore: ["JsDomInsertBefore", () => [objCode, args[0], args[1] || "nil"]],
                cloneNode: [
                  "JsDomCloneNode",
                  () => [objCode, args.length > 0 ? toBoolCode(expr.args[0], args[0], localScope, curParamTypeMap) : "False"]
                ],
                hasChildNodes: ["JsDomHasChildNodes", () => [objCode]]
              };
              const entry = callMap[c.property];
              if (entry) {
                usedSendHelpers.add(entry[0]);
                return `${entry[0]}(${entry[1]().join(", ")})`;
              }
            }
          }
          if (c.property === "toXMLString") {
            usedSendHelpers.add("NodeToXmlString");
            return `NodeToXmlString(${objCode})`;
          }
          if (c.property === "toString") return toStringCode(c.object, objCode, localScope, curParamTypeMap);
          if (c.property === "toFixed") {
            usedSendHelpers.add("JsToFixed");
            return `JsToFixed(${objCode}, ${args[0] || "2"})`;
          }
          if (objType === "String") {
            if (c.property === "toLowerCase") return `LowerCase(${objCode})`;
            if (c.property === "toUpperCase") return `UpperCase(${objCode})`;
            if (c.property === "trim") return `SysUtils.Trim(${objCode})`;
            if (c.property === "indexOf") return `(Pos(${args[0]}, ${objCode}) - 1)`;
            if (c.property === "charAt") {
              usedSendHelpers.add("JsCharAt");
              return `JsCharAt(${objCode}, ${args[0]})`;
            }
            if (c.property === "split") {
              usedSendHelpers.add("JsSplit");
              return `JsSplit(${objCode}, ${args[0] || "''"})`;
            }
            if (c.property === "substr") return `Copy(${objCode}, (${args[0]}) + 1, ${args[1] || `Length(${objCode})`})`;
            if (c.property === "substring" || c.property === "slice") {
              const lenExpr = args.length > 1 ? `(${args[1]}) - (${args[0]})` : `Length(${objCode})`;
              return `Copy(${objCode}, (${args[0]}) + 1, ${lenExpr})`;
            }
          }
          if (objType.startsWith("array of ")) {
            if (c.property === "push") {
              fx.pre.push(`SetLength(${objCode}, Length(${objCode}) + 1);`);
              fx.pre.push(`${objCode}[High(${objCode})] := ${args[0]};`);
              markDirtyIfField(getRootIdent(c.object), fx);
              return "";
            }
            if (c.property === "join") {
              usedSendHelpers.add("JsJoin");
              return `JsJoin(${objCode}, ${args[0] || "','"})`;
            }
            if (c.property === "indexOf") {
              if (objType === "array of String") usedSendHelpers.add("JsArrayIndexOfStr");
              else if (objType === "array of Int32") usedSendHelpers.add("JsArrayIndexOfInt");
              else if (objType === "array of TX3DNode") usedSendHelpers.add("JsArrayIndexOfNode");
              else usedSendHelpers.add("JsArrayIndexOfFloat");
              return `JsArrayIndexOf(${objCode}, ${args[0]})`;
            }
          }
          if (c.property === "normalize") return `${wrappedObj}.Normalize`;
          if (c.property === "length") return `${wrappedObj}.Length`;
          if (c.property === "dot") return `TVector3.DotProduct(${objCode}, ${args[0]})`;
          if (c.property === "cross") return `TVector3.CrossProduct(${objCode}, ${args[0]})`;
          if (c.property === "add") return `(${objCode} + ${args[0]})`;
          if (c.property === "subtract") return `(${objCode} - ${args[0]})`;
          if (c.property === "multiply") {
            if (objType === "TVector4") {
              usedSendHelpers.add("MultiplyRotation");
              return `MultiplyRotation(${objCode}, ${args[0]})`;
            }
            return `(${objCode} * ${args[0]})`;
          }
          if (c.property === "divide") return `(${objCode} / ${args[0]})`;
          if (c.property === "negate") return `(-${wrappedObj})`;
          if (c.property === "getAxis") return `Vector3(${wrappedObj}.X, ${wrappedObj}.Y, ${wrappedObj}.Z)`;
          if (c.property === "slerp") {
            usedSendHelpers.add("SlerpRotation");
            return `SlerpRotation(${objCode}, ${args[0]}, ${args[1]})`;
          }
          if (c.property === "inverse" && objType === "TVector4") {
            usedSendHelpers.add("InvertRotation");
            return `InvertRotation(${objCode})`;
          }
          if (c.property === "multVec") {
            usedSendHelpers.add("RotateVec3");
            return `RotateVec3(${objCode}, ${args[0]})`;
          }
          if (c.property === "equals") {
            const vecCls = objType === "TVector4" ? "TVector4" : "TVector3";
            return `${vecCls}.Equals(${objCode}, ${args[0]})`;
          }
          return `${wrappedObj}.${c.property}(${args.join(", ")})`;
        }
        if (c && c.type === "Identifier") {
          if (c.name === "print") return `WriteLn(${formatWriteLnArgs()})`;
          if (c.name === "parseFloat") {
            usedSendHelpers.add("JsParseFloat");
            return `JsParseFloat(${toStringCode(expr.args[0], args[0], localScope, curParamTypeMap)})`;
          }
          if (c.name === "parseInt") {
            return `StrToIntDef(SysUtils.Trim(${toStringCode(expr.args[0], args[0], localScope, curParamTypeMap)}), 0)`;
          }
          if (c.name === "isNaN") return `IsNan(${args[0]})`;
          if (c.name === "isFinite") return `(not IsNan(${args[0]}) and not IsInfinite(${args[0]}))`;
          if (activeNestedFnParams.has(c.name)) {
            const npTypes = activeNestedFnParams.get(c.name);
            const nArgs = npTypes.map((pt, idx) => {
              if (idx < args.length) {
                const aNode = expr.args[idx];
                if (aNode && aNode.type === "Literal" && (aNode.kind === "null" || aNode.kind === "undefined") && !isNullablePascalType(pt)) {
                  return pascalDefaultForType(pt);
                }
                if (pt === "String") return toStringCode(aNode, args[idx], localScope, curParamTypeMap);
                return adaptArrayRhs(aNode, args[idx], pt, localScope, curParamTypeMap);
              }
              return pascalDefaultForType(pt);
            });
            return `${sanitizeId(c.name)}(${nArgs.join(", ")})`;
          }
          if (functions.has(c.name)) {
            const mName = methodNames.get(c.name);
            if (isHandlerName(c.name)) {
              const directInfo = handlerDirectMethods.get(c.name);
              if (directInfo) {
                const pType = directInfo.paramType;
                let argCode;
                if (args.length > 0) {
                  const aNode = expr.args[0];
                  if (aNode && aNode.type === "Literal" && (aNode.kind === "null" || aNode.kind === "undefined") && !isNullablePascalType(pType)) {
                    argCode = pascalDefaultForType(pType);
                  } else if (pType === "String") {
                    argCode = toStringCode(aNode, args[0], localScope, curParamTypeMap);
                  } else {
                    argCode = adaptArrayRhs(aNode, args[0], pType, localScope, curParamTypeMap);
                  }
                } else {
                  argCode = pascalDefaultForType(pType);
                }
                return `${directInfo.name}(${argCode}, Time)`;
              }
              return `${mName}(nil, Time)`;
            }
            const fnDecl = functions.get(c.name);
            const variants = helperParamVariants.get(c.name) || [[]];
            let pTypes = variants[0] || [];
            if (variants.length > 1) {
              const actualArgTypes = expr.args.map((a) => inferPascalType(a, localScope, curParamTypeMap));
              const exactMatch = variants.find(
                (v) => v.every((vt, idx) => {
                  const at = actualArgTypes[idx];
                  return !at || vt === at;
                })
              );
              const compatMatch = exactMatch || variants.find(
                (v) => v.every((vt, idx) => {
                  const aNode = expr.args[idx];
                  if (!aNode) return true;
                  if (aNode.type === "Literal" && (aNode.kind === "null" || aNode.kind === "undefined")) return true;
                  const at = actualArgTypes[idx];
                  if (vt === at) return true;
                  if ((vt === "Single" || vt === "Double") && (at === "Integer" || at === "Int32" || at === "Single")) {
                    return true;
                  }
                  return false;
                })
              );
              if (compatMatch) pTypes = compatMatch;
            }
            const padded = fnDecl.params.map((_, idx) => {
              const pType = pTypes[idx] || "Single";
              if (idx < args.length) {
                const aNode = expr.args[idx];
                if (aNode && aNode.type === "Literal" && (aNode.kind === "null" || aNode.kind === "undefined") && !isNullablePascalType(pType)) {
                  return pascalDefaultForType(pType);
                }
                if (pType === "String") return toStringCode(aNode, args[idx], localScope, curParamTypeMap);
                return adaptArrayRhs(aNode, args[idx], pType, localScope, curParamTypeMap);
              }
              if (pType === "String") return "''";
              if (pType === "Boolean") return "False";
              if (pType === "TX3DNode") return "nil";
              if (pType === "Integer") return "0";
              if (pType && pType.startsWith("array of ")) return "nil";
              return pascalDefaultForType(pType);
            });
            padded.push("Time");
            return `${mName}(${padded.join(", ")})`;
          }
        }
        return `${emitExpr(c, localScope, curParamMap, curParamTypeMap, fx)}(${args.join(", ")})`;
      }
      case "Assign": {
        if (expr.op === "=" && expr.right.type === "ObjectLiteral" && expr.right.props.length === 0 && inferPascalType(expr.left, localScope, curParamTypeMap) === JSOBJ) {
          return `${emitExpr(expr.left, localScope, curParamMap, curParamTypeMap, fx)} := NewJsObject`;
        }
        if (expr.op === "=" && expr.left && expr.left.type === "Member" && (expr.left.property === "textContent" || expr.left.property === "nodeValue") && inferPascalType(expr.left.object, localScope, curParamTypeMap) === "TDOMNode") {
          const domObj = emitExpr(expr.left.object, localScope, curParamMap, curParamTypeMap, fx);
          const domVal = toStringCode(
            expr.right,
            emitExpr(expr.right, localScope, curParamMap, curParamTypeMap, fx),
            localScope,
            curParamTypeMap
          );
          usesDom = true;
          const sh = expr.left.property === "textContent" ? "JsDomSetTextContent" : "JsDomSetNodeValue";
          usedSendHelpers.add(sh);
          return `${sh}(${domObj}, ${domVal})`;
        }
        if (expr.op === "=" && expr.left && expr.left.type === "Index" && expr.left.object && expr.left.object.type === "Member" && inferPascalType(expr.left.object.object, localScope, curParamTypeMap) === "TX3DNode") {
          const innerCode = emitExpr(expr.left.object.object, localScope, curParamMap, curParamTypeMap, fx);
          const idxCode = emitExpr(expr.left.index, localScope, curParamMap, curParamTypeMap, fx);
          const rhsCode = emitExpr(expr.right, localScope, curParamMap, curParamTypeMap, fx);
          const x3dT = resolveNodeFieldX3DType(expr.left.object.object, expr.left.object.property);
          const rhsType = inferPascalType(expr.right, localScope, curParamTypeMap);
          let setter = "SetNodeMFFloatItem";
          if (x3dT === "MFNode" || rhsType === "TX3DNode") setter = "SetNodeMFNodeItem";
          else if (x3dT === "MFInt32") setter = "SetNodeMFInt32Item";
          else if (x3dT === "MFBool" || rhsType === "Boolean") setter = "SetNodeMFBoolItem";
          else if (x3dT === "MFString" || rhsType === "String") setter = "SetNodeMFStringItem";
          else if (x3dT === "MFVec2f" || rhsType === "TVector2") setter = "SetNodeMFVec2Item";
          else if (x3dT === "MFVec3f" || x3dT === "MFColor" || rhsType === "TVector3") setter = "SetNodeMFVec3Item";
          else if (x3dT === "MFVec4f" || x3dT === "MFRotation" || x3dT === "MFColorRGBA" || rhsType === "TVector4") setter = "SetNodeMFVec4Item";
          usedSendHelpers.add(setter);
          return `${setter}(${innerCode}, ${escapePascalString(expr.left.object.property)}, ${idxCode}, ${rhsCode}, Time)`;
        }
        if (expr.op === "=" && expr.left && expr.left.type === "Index") {
          const ot = inferPascalType(expr.left.object, localScope, curParamTypeMap);
          if (ot === "TJsStrNodeMap") {
            const objCode = emitExpr(expr.left.object, localScope, curParamMap, curParamTypeMap, fx);
            const keyCode = emitExpr(expr.left.index, localScope, curParamMap, curParamTypeMap, fx);
            const rhsCode = emitExpr(expr.right, localScope, curParamMap, curParamTypeMap, fx);
            usedGlobalMapTypes.add("TJsStrNodeMap");
            return `JsStrNodeMapSet(${objCode}, ${keyCode}, ${rhsCode})`;
          }
          if (ot === "TJsStrDomNodeMap") {
            const objCode = emitExpr(expr.left.object, localScope, curParamMap, curParamTypeMap, fx);
            const keyCode = emitExpr(expr.left.index, localScope, curParamMap, curParamTypeMap, fx);
            const rhsCode = emitExpr(expr.right, localScope, curParamMap, curParamTypeMap, fx);
            usedGlobalMapTypes.add("TJsStrDomNodeMap");
            return `JsStrDomNodeMapSet(${objCode}, ${keyCode}, ${rhsCode})`;
          }
          if (ot === "TJsStrIntMap") {
            const objCode = emitExpr(expr.left.object, localScope, curParamMap, curParamTypeMap, fx);
            const keyCode = emitExpr(expr.left.index, localScope, curParamMap, curParamTypeMap, fx);
            const rhsCode = emitExpr(expr.right, localScope, curParamMap, curParamTypeMap, fx);
            usedGlobalMapTypes.add("TJsStrIntMap");
            return `JsStrIntMapSet(${objCode}, ${keyCode}, ${rhsCode})`;
          }
          if (ot === "TJsIntBoolMap") {
            const objCode = emitExpr(expr.left.object, localScope, curParamMap, curParamTypeMap, fx);
            const rawIdx = emitExpr(expr.left.index, localScope, curParamMap, curParamTypeMap, fx);
            const keyCode = inferPascalType(expr.left.index, localScope, curParamTypeMap) === "Integer" ? rawIdx : `System.Trunc(${rawIdx})`;
            const rhsCode = emitBoolExpr(expr.right, localScope, curParamMap, curParamTypeMap, fx);
            usedGlobalMapTypes.add("TJsIntBoolMap");
            return `JsIntBoolMapSet(${objCode}, ${keyCode}, ${rhsCode})`;
          }
          if (ot === "TX3DNode") {
            const objCode = emitExpr(expr.left.object, localScope, curParamMap, curParamTypeMap, fx);
            const idxCode = emitExpr(expr.left.index, localScope, curParamMap, curParamTypeMap, fx);
            const keyCode = toStringCode(expr.left.index, idxCode, localScope, curParamTypeMap);
            const rhsCode = emitExpr(expr.right, localScope, curParamMap, curParamTypeMap, fx);
            const rhsType = inferPascalType(expr.right, localScope, curParamTypeMap);
            let helper = "SendNodeFloat";
            if (rhsType === "Boolean") helper = "SendNodeBool";
            else if (rhsType === "String") helper = "SendNodeString";
            else if (rhsType === "TVector2") helper = "SendNodeVec2";
            else if (rhsType === "TVector3") helper = "SendNodeVec3";
            else if (rhsType === "TVector4") helper = "SendNodeVec4";
            else if (rhsType === "TX3DNode") helper = "SendNodeSFNode";
            else if (rhsType === "array of Single") helper = "SendNodeMFFloat";
            else if (rhsType === "array of Int32") helper = "SendNodeMFInt32";
            else if (rhsType === "array of Boolean") helper = "SendNodeMFBool";
            else if (rhsType === "array of String") helper = "SendNodeMFString";
            else if (rhsType === "array of TVector2") helper = "SendNodeMFVec2";
            else if (rhsType === "array of TVector3") helper = "SendNodeMFVec3";
            else if (rhsType === "array of TVector4") helper = "SendNodeMFVec4";
            usedSendHelpers.add(helper);
            return `${helper}(${objCode}, ${keyCode}, ${rhsCode}, Time)`;
          }
        }
        if (expr.op === "=" && expr.left && expr.left.type === "Member" && inferPascalType(expr.left.object, localScope, curParamTypeMap) === "TX3DNode") {
          const objCode = emitExpr(expr.left.object, localScope, curParamMap, curParamTypeMap, fx);
          const rhsCode = emitExpr(expr.right, localScope, curParamMap, curParamTypeMap, fx);
          const rhsType = inferPascalType(expr.right, localScope, curParamTypeMap);
          const x3dT = resolveNodeFieldX3DType(expr.left.object, expr.left.property);
          let helper = "SendNodeFloat";
          if (rhsType === "Boolean" || x3dT === "SFBool") helper = "SendNodeBool";
          else if (rhsType === "String" || x3dT === "SFString") helper = "SendNodeString";
          else if (rhsType === "TVector2" || x3dT === "SFVec2f" && !["Single", "Double", "Integer"].includes(rhsType)) helper = "SendNodeVec2";
          else if (rhsType === "TVector3" || (x3dT === "SFVec3f" || x3dT === "SFColor") && !["Single", "Double", "Integer"].includes(rhsType)) helper = "SendNodeVec3";
          else if (rhsType === "TVector4" || (x3dT === "SFVec4f" || x3dT === "SFRotation" || x3dT === "SFColorRGBA") && !["Single", "Double", "Integer"].includes(rhsType)) helper = "SendNodeVec4";
          else if (rhsType === "TX3DNode" || x3dT === "SFNode") helper = "SendNodeSFNode";
          else if (x3dT === "MFInt32") helper = "SendNodeMFInt32";
          else if (x3dT === "MFFloat") helper = "SendNodeMFFloat";
          else if (x3dT === "MFBool" || rhsType === "array of Boolean") helper = "SendNodeMFBool";
          else if (x3dT === "MFString" || rhsType === "array of String") helper = "SendNodeMFString";
          else if (x3dT === "MFVec2f" || rhsType === "array of TVector2") helper = "SendNodeMFVec2";
          else if (x3dT === "MFVec3f" || x3dT === "MFColor" || rhsType === "array of TVector3") helper = "SendNodeMFVec3";
          else if (x3dT === "MFVec4f" || x3dT === "MFRotation" || x3dT === "MFColorRGBA" || rhsType === "array of TVector4") helper = "SendNodeMFVec4";
          else if (rhsType === "array of Single") helper = "SendNodeMFFloat";
          else if (rhsType === "array of Int32") helper = "SendNodeMFInt32";
          usedSendHelpers.add(helper);
          const adaptedNodeRhs = helper === "SendNodeMFInt32" ? adaptArrayRhs(expr.right, rhsCode, "array of Int32", localScope, curParamTypeMap) : helper === "SendNodeMFFloat" ? adaptArrayRhs(expr.right, rhsCode, "array of Single", localScope, curParamTypeMap) : rhsCode;
          return `${helper}(${objCode}, ${escapePascalString(expr.left.property)}, ${adaptedNodeRhs}, Time)`;
        }
        if (expr.op === "=" && expr.right && expr.right.type === "ArrayLiteral" && expr.left) {
          const lhsType = inferPascalType(expr.left, localScope, curParamTypeMap);
          let lhsTarget;
          if (expr.left.type === "Index") {
            const arrType = inferPascalType(expr.left.object, localScope, curParamTypeMap);
            const arrCode = emitExpr(expr.left.object, localScope, curParamMap, curParamTypeMap, fx);
            const rawIdxCode = emitExpr(expr.left.index, localScope, curParamMap, curParamTypeMap, fx);
            const idxCode = inferPascalType(expr.left.index, localScope, curParamTypeMap) === "Integer" ? rawIdxCode : `System.Trunc(${rawIdxCode})`;
            if (arrType.startsWith("array of ")) {
              fx.pre.push(`if (${idxCode}) >= Length(${arrCode}) then SetLength(${arrCode}, (${idxCode}) + 1);`);
            }
            lhsTarget = `${arrCode}[${idxCode}]`;
          } else {
            lhsTarget = emitExpr(expr.left, localScope, curParamMap, curParamTypeMap, fx);
          }
          markDirtyIfField(getRootIdent(expr.left), fx);
          if (expr.right.elements.length === 0) {
            return `${lhsTarget} := nil`;
          }
          const stmts = emitArrayInitStmts(lhsTarget, expr.right, lhsType, localScope, curParamMap, curParamTypeMap, fx);
          fx.pre.push(...stmts.slice(0, -1));
          return stmts[stmts.length - 1].replace(/;$/, "");
        }
        let lhs;
        if (expr.left && expr.left.type === "Index") {
          const arrType = inferPascalType(expr.left.object, localScope, curParamTypeMap);
          const arrCode = emitExpr(expr.left.object, localScope, curParamMap, curParamTypeMap, fx);
          const rawIdxCode = emitExpr(expr.left.index, localScope, curParamMap, curParamTypeMap, fx);
          const idxType = inferPascalType(expr.left.index, localScope, curParamTypeMap);
          const idxCode = idxType === "Integer" || idxType === "Int32" ? rawIdxCode : `System.Trunc(${rawIdxCode})`;
          if (["TVector2", "TVector3", "TVector4", "TVector2Double", "TVector3Double", "TVector4Double"].includes(arrType)) {
            const componentNames = ["X", "Y", "Z", "W"];
            if (expr.left.index.type === "Literal" && expr.left.index.kind === "number") {
              const component = Number(expr.left.index.value);
              if (Number.isInteger(component) && component >= 0 && component < (arrType.includes("2") ? 2 : arrType.includes("3") ? 3 : 4)) {
                lhs = `${arrCode}.${componentNames[component]}`;
              } else {
                usesVectorComponentHelpers = true;
                const rhsCode = emitExpr(expr.right, localScope, curParamMap, curParamTypeMap, fx);
                markDirtyIfField(getRootIdent(expr.left), fx);
                if (expr.op === "=") return `SetVectorComponent(${arrCode}, ${idxCode}, ${rhsCode})`;
                const op = expr.op.slice(0, -1);
                return `SetVectorComponent(${arrCode}, ${idxCode}, GetVectorComponent(${arrCode}, ${idxCode}) ${op} (${rhsCode}))`;
              }
            } else {
              usesVectorComponentHelpers = true;
              const rhsCode = emitExpr(expr.right, localScope, curParamMap, curParamTypeMap, fx);
              markDirtyIfField(getRootIdent(expr.left), fx);
              if (expr.op === "=") return `SetVectorComponent(${arrCode}, ${idxCode}, ${rhsCode})`;
              const op = expr.op.slice(0, -1);
              return `SetVectorComponent(${arrCode}, ${idxCode}, GetVectorComponent(${arrCode}, ${idxCode}) ${op} (${rhsCode}))`;
            }
          } else if (idxCode.replace(/^\((.*)\)$/, "$1") === `Length(${arrCode})`) {
            fx.pre.push(`SetLength(${arrCode}, Length(${arrCode}) + 1);`);
            lhs = `${arrCode}[High(${arrCode})]`;
          } else {
            fx.pre.push(`if (${idxCode}) >= Length(${arrCode}) then SetLength(${arrCode}, (${idxCode}) + 1);`);
            lhs = `${arrCode}[${idxCode}]`;
          }
        } else {
          lhs = emitExpr(expr.left, localScope, curParamMap, curParamTypeMap, fx);
        }
        const rhs = emitExpr(expr.right, localScope, curParamMap, curParamTypeMap, fx);
        const rootId = getRootIdent(expr.left);
        markDirtyIfField(rootId, fx);
        if (expr.op === "=") {
          const lhsType = inferPascalType(expr.left, localScope, curParamTypeMap);
          if (expr.right && expr.right.type === "Literal" && (expr.right.kind === "null" || expr.right.kind === "undefined") && !isNullablePascalType(lhsType)) {
            return `${lhs} := ${pascalDefaultForType(lhsType)}`;
          }
          const adaptedRhs = adaptArrayRhs(expr.right, rhs, lhsType, localScope, curParamTypeMap);
          return `${lhs} := ${adaptedRhs}`;
        }
        const baseOp = expr.op.slice(0, -1);
        return `${lhs} := ${lhs} ${baseOp} (${rhs})`;
      }
      case "Update": {
        const target = emitExpr(expr.arg, localScope, curParamMap, curParamTypeMap, fx);
        const deltaOp = expr.op === "++" ? "+" : "-";
        const rootId = getRootIdent(expr.arg);
        const updStmt = `${target} := ${target} ${deltaOp} 1;`;
        if (expr.prefix) fx.pre.push(updStmt);
        else fx.post.push(updStmt);
        markDirtyIfField(rootId, fx);
        return target;
      }
      default:
        return "0";
    }
  };
  const emitExprWithFx = (expr, localScope, curParamMap, curParamTypeMap, pad, lines, tempTarget) => {
    const fx = makeFx();
    const code = emitExpr(expr, localScope, curParamMap, curParamTypeMap, fx);
    if (tempTarget) {
      for (const t of fx.temps) tempTarget.set(t.name, t.type);
    }
    for (const p of fx.pre) lines.push(pad + p);
    return { code, post: fx.post };
  };
  const flushFxPre = (fx, pad, lines, tempTarget) => {
    if (tempTarget) {
      for (const t of fx.temps) tempTarget.set(t.name, t.type);
    }
    for (const p of fx.pre) lines.push(pad + p);
  };
  const emitStmt = (stmt, indent, localScope, curParamMap, curParamTypeMap, lines, tempTarget, catchCounterRef) => {
    const pad = "  ".repeat(indent);
    if (!stmt || stmt.type === "Empty" || stmt.type === "FunctionDecl") return;
    switch (stmt.type) {
      case "Block":
        lines.push(pad + "begin");
        for (const s of stmt.body) {
          emitStmt(s, indent + 1, localScope, curParamMap, curParamTypeMap, lines, tempTarget, catchCounterRef);
        }
        lines.push(pad + "end;");
        break;
      case "VarDecl":
        for (const d of stmt.decls) {
          if (activeSkippedBrowserVars.has(d.name)) {
            lines.push(pad + `{ Browser/DOM variable omitted: ${sanitizeId(d.name)} }`);
            continue;
          }
          if (d.init) {
            if (isUnsupportedBrowserDomExpr(d.init, activeSkippedBrowserVars)) {
              activeSkippedBrowserVars.add(d.name);
              lines.push(pad + `{ Browser/DOM initializer omitted for ${sanitizeId(d.name)} }`);
            } else if (d.init.type === "ArrayLiteral") {
              const identTarget = emitIdent(d.name, localScope, curParamMap, curParamTypeMap);
              const lhsType = inferPascalType({ type: "Identifier", name: d.name }, localScope, curParamTypeMap);
              if (d.init.elements.length === 0) {
                lines.push(`${pad}${identTarget} := nil;`);
              } else {
                const fx = makeFx();
                const stmts = emitArrayInitStmts(identTarget, d.init, lhsType, localScope, curParamMap, curParamTypeMap, fx);
                flushFxPre(fx, pad, lines, tempTarget);
                for (const st of stmts) lines.push(pad + st);
                for (const p of fx.post) lines.push(pad + p);
              }
            } else {
              const { code, post } = emitExprWithFx(d.init, localScope, curParamMap, curParamTypeMap, pad, lines, tempTarget);
              const lhsType = inferPascalType({ type: "Identifier", name: d.name }, localScope, curParamTypeMap);
              const isNullInit = d.init.type === "Literal" && (d.init.kind === "null" || d.init.kind === "undefined");
              const adaptedCode = isNullInit && !isNullablePascalType(lhsType) ? pascalDefaultForType(lhsType) : adaptArrayRhs(d.init, code, lhsType, localScope, curParamTypeMap);
              lines.push(`${pad}${emitIdent(d.name, localScope, curParamMap, curParamTypeMap)} := ${adaptedCode};`);
              for (const p of post) lines.push(pad + p);
            }
          }
        }
        break;
      case "ExprStmt":
        if (isUnsupportedBrowserDomExpr(stmt.expr, activeSkippedBrowserVars)) {
          if (stmt.expr && stmt.expr.type === "Assign" && stmt.expr.left && stmt.expr.left.type === "Identifier") {
            activeSkippedBrowserVars.add(stmt.expr.left.name);
          }
          lines.push(pad + "{ Browser/DOM statement omitted }");
        } else if (stmt.expr && stmt.expr.type === "Update") {
          const fx = makeFx();
          const target = emitExpr(stmt.expr.arg, localScope, curParamMap, curParamTypeMap, fx);
          const deltaOp = stmt.expr.op === "++" ? "+" : "-";
          flushFxPre(fx, pad, lines, tempTarget);
          lines.push(`${pad}${target} := ${target} ${deltaOp} 1;`);
          markDirtyIfField(getRootIdent(stmt.expr.arg), fx);
          for (const p of fx.post) lines.push(pad + p);
        } else {
          const { code, post } = emitExprWithFx(stmt.expr, localScope, curParamMap, curParamTypeMap, pad, lines, tempTarget);
          if (code !== "") lines.push(pad + code + ";");
          for (const p of post) lines.push(pad + p);
        }
        break;
      case "If": {
        if (stmt.test && stmt.test.type === "Identifier" && stmt.test.name === "master") {
          lines.push(`${pad}if Fsnd then JsAudioSetMasterGain(0.6) else JsAudioSetMasterGain(0.0);`);
          break;
        }
        if (isUnsupportedBrowserDomExpr(stmt.test, activeSkippedBrowserVars)) {
          lines.push(pad + "{ Browser/DOM conditional omitted }");
          break;
        }
        const fx = makeFx();
        const testCode = emitBoolExpr(stmt.test, localScope, curParamMap, curParamTypeMap, fx);
        if (fx.pre.length === 0 && fx.post.length === 0 && fx.temps.length === 0) {
          if (testCode === "False") {
            if (stmt.alternate) {
              if (stmt.alternate.type === "Block") {
                for (const s of stmt.alternate.body) {
                  emitStmt(s, indent, localScope, curParamMap, curParamTypeMap, lines, tempTarget, catchCounterRef);
                }
              } else {
                emitStmt(stmt.alternate, indent, localScope, curParamMap, curParamTypeMap, lines, tempTarget, catchCounterRef);
              }
            }
            break;
          }
          if (testCode === "True") {
            if (stmt.consequent.type === "Block") {
              for (const s of stmt.consequent.body) {
                emitStmt(s, indent, localScope, curParamMap, curParamTypeMap, lines, tempTarget, catchCounterRef);
              }
            } else {
              emitStmt(stmt.consequent, indent, localScope, curParamMap, curParamTypeMap, lines, tempTarget, catchCounterRef);
            }
            break;
          }
        }
        flushFxPre(fx, pad, lines, tempTarget);
        const altLines = [];
        if (stmt.alternate) {
          if (stmt.alternate.type === "If") {
            emitStmt(stmt.alternate, indent, localScope, curParamMap, curParamTypeMap, altLines, tempTarget, catchCounterRef);
          } else if (stmt.alternate.type === "Block") {
            for (const s of stmt.alternate.body) {
              emitStmt(s, indent + 1, localScope, curParamMap, curParamTypeMap, altLines, tempTarget, catchCounterRef);
            }
          } else {
            emitStmt(stmt.alternate, indent + 1, localScope, curParamMap, curParamTypeMap, altLines, tempTarget, catchCounterRef);
          }
        }
        const hasAlt = altLines.length > 0;
        const consLines = [];
        if (stmt.consequent.type === "Block") {
          for (const s of stmt.consequent.body) {
            emitStmt(s, indent + 1, localScope, curParamMap, curParamTypeMap, consLines, tempTarget, catchCounterRef);
          }
        } else {
          emitStmt(stmt.consequent, indent + 1, localScope, curParamMap, curParamTypeMap, consLines, tempTarget, catchCounterRef);
        }
        lines.push(`${pad}if ${testCode} then`);
        if (stmt.consequent.type === "Block" || hasAlt || consLines.length !== 1) {
          lines.push(pad + "begin", ...consLines, hasAlt ? pad + "end" : pad + "end;");
        } else {
          lines.push(consLines[0]);
        }
        if (hasAlt) {
          if (stmt.alternate.type === "If") {
            if (altLines[0].trimStart().startsWith("if ")) {
              altLines[0] = pad + "else " + altLines[0].trimStart();
              lines.push(...altLines);
            } else {
              lines.push(pad + "else", pad + "begin");
              for (const l of altLines) lines.push("  " + l);
              lines.push(pad + "end;");
            }
          } else {
            lines.push(pad + "else", pad + "begin", ...altLines, pad + "end;");
          }
        }
        for (const p of fx.post) lines.push(pad + p);
        break;
      }
      case "While": {
        if (isUnsupportedBrowserDomExpr(stmt.test, activeSkippedBrowserVars)) {
          lines.push(pad + "{ Browser/DOM loop omitted }");
          break;
        }
        const fx = makeFx();
        const testCode = emitBoolExpr(stmt.test, localScope, curParamMap, curParamTypeMap, fx);
        flushFxPre(fx, pad, lines, tempTarget);
        lines.push(`${pad}while ${testCode} do`);
        if (stmt.body.type === "Block") {
          emitStmt(stmt.body, indent, localScope, curParamMap, curParamTypeMap, lines, tempTarget, catchCounterRef);
        } else {
          lines.push(pad + "begin");
          emitStmt(stmt.body, indent + 1, localScope, curParamMap, curParamTypeMap, lines, tempTarget, catchCounterRef);
          lines.push(pad + "end;");
        }
        break;
      }
      case "DoWhile": {
        if (isUnsupportedBrowserDomExpr(stmt.test, activeSkippedBrowserVars)) {
          lines.push(pad + "{ Browser/DOM loop omitted }");
          break;
        }
        const fx = makeFx();
        const testCode = emitBoolExpr(stmt.test, localScope, curParamMap, curParamTypeMap, fx);
        flushFxPre(fx, pad, lines, tempTarget);
        lines.push(pad + "repeat");
        if (stmt.body.type === "Block") {
          for (const s of stmt.body.body) {
            emitStmt(s, indent + 1, localScope, curParamMap, curParamTypeMap, lines, tempTarget, catchCounterRef);
          }
        } else {
          emitStmt(stmt.body, indent + 1, localScope, curParamMap, curParamTypeMap, lines, tempTarget, catchCounterRef);
        }
        lines.push(`${pad}until not (${testCode});`);
        break;
      }
      case "For": {
        if (stmt.test && isUnsupportedBrowserDomExpr(stmt.test, activeSkippedBrowserVars) || stmt.init && isUnsupportedBrowserDomExpr(stmt.init, activeSkippedBrowserVars)) {
          lines.push(pad + "{ Browser/DOM loop omitted }");
          break;
        }
        const simple = isSimpleForLoop(stmt);
        if (simple) {
          const fx = makeFx();
          const vName = emitIdent(simple.loopVar, localScope, curParamMap, curParamTypeMap);
          let startCode = emitExpr(simple.startExpr, localScope, curParamMap, curParamTypeMap, fx);
          const startType = inferPascalType(simple.startExpr, localScope, curParamTypeMap);
          if (startType === "Single" || startType === "Double") startCode = `System.Trunc(${startCode})`;
          let endCode = emitExpr(simple.endNode, localScope, curParamMap, curParamTypeMap, fx);
          const endType = inferPascalType(simple.endNode, localScope, curParamTypeMap);
          if (endType === "Single" || endType === "Double") endCode = `System.Trunc(${endCode})`;
          if (simple.adjust === -1) endCode = `(${endCode}) - 1`;
          else if (simple.adjust === 1) endCode = `(${endCode}) + 1`;
          flushFxPre(fx, pad, lines, tempTarget);
          lines.push(`${pad}for ${vName} := ${startCode} ${simple.dir} ${endCode} do`);
          if (stmt.body.type === "Block") {
            emitStmt(stmt.body, indent, localScope, curParamMap, curParamTypeMap, lines, tempTarget, catchCounterRef);
          } else {
            lines.push(pad + "begin");
            emitStmt(stmt.body, indent + 1, localScope, curParamMap, curParamTypeMap, lines, tempTarget, catchCounterRef);
            lines.push(pad + "end;");
          }
        } else {
          if (stmt.init) {
            emitStmt(stmt.init, indent, localScope, curParamMap, curParamTypeMap, lines, tempTarget, catchCounterRef);
          }
          const fx = makeFx();
          const cond = stmt.test ? emitBoolExpr(stmt.test, localScope, curParamMap, curParamTypeMap, fx) : "True";
          flushFxPre(fx, pad, lines, tempTarget);
          lines.push(`${pad}while ${cond} do`, pad + "begin");
          if (stmt.body.type === "Block") {
            for (const s of stmt.body.body) {
              emitStmt(s, indent + 1, localScope, curParamMap, curParamTypeMap, lines, tempTarget, catchCounterRef);
            }
          } else {
            emitStmt(stmt.body, indent + 1, localScope, curParamMap, curParamTypeMap, lines, tempTarget, catchCounterRef);
          }
          if (stmt.update) {
            emitStmt({ type: "ExprStmt", expr: stmt.update }, indent + 1, localScope, curParamMap, curParamTypeMap, lines, tempTarget, catchCounterRef);
          }
          lines.push(pad + "end;");
        }
        break;
      }
      case "ForInOf": {
        if (isUnsupportedBrowserDomExpr(stmt.right, activeSkippedBrowserVars)) {
          lines.push(pad + "{ Browser/DOM loop omitted }");
          break;
        }
        const fx = makeFx();
        const vName = emitIdent(stmt.leftVar, localScope, curParamMap, curParamTypeMap);
        const rightCode = emitExpr(stmt.right, localScope, curParamMap, curParamTypeMap, fx);
        flushFxPre(fx, pad, lines, tempTarget);
        if (stmt.op === "in") lines.push(`${pad}for ${vName} := 0 to High(${rightCode}) do`);
        else lines.push(`${pad}for ${vName} in ${rightCode} do`);
        if (stmt.body.type === "Block") {
          emitStmt(stmt.body, indent, localScope, curParamMap, curParamTypeMap, lines, tempTarget, catchCounterRef);
        } else {
          lines.push(pad + "begin");
          emitStmt(stmt.body, indent + 1, localScope, curParamMap, curParamTypeMap, lines, tempTarget, catchCounterRef);
          lines.push(pad + "end;");
        }
        break;
      }
      case "Switch": {
        if (isUnsupportedBrowserDomExpr(stmt.discriminant, activeSkippedBrowserVars)) {
          lines.push(pad + "{ Browser/DOM switch omitted }");
          break;
        }
        const discType = inferPascalType(stmt.discriminant, localScope, curParamTypeMap);
        const { code: discCode, post } = emitExprWithFx(stmt.discriminant, localScope, curParamMap, curParamTypeMap, pad, lines, tempTarget);
        const cases = stmt.cases;
        const isOrdinalSwitch = (discType === "Integer" || discType === "Int32" || discType === "Boolean") && cases.every((c) => !c.test || c.test.type === "Literal" && c.test.kind === "number" && !/[.]/.test(c.test.value));
        if (isOrdinalSwitch) {
          lines.push(`${pad}case ${discCode} of`);
          let groupedLabels = [];
          for (const c of cases) {
            const bodyStmts = c.consequent.filter((s) => s.type !== "Break");
            if (c.test) {
              const fxT = makeFx();
              const lbl = emitExpr(c.test, localScope, curParamMap, curParamTypeMap, fxT);
              groupedLabels.push(lbl);
              if (bodyStmts.length === 0) continue;
              lines.push(`${pad}  ${groupedLabels.join(", ")}:`);
              groupedLabels = [];
            } else {
              if (groupedLabels.length > 0) {
                lines.push(`${pad}  ${groupedLabels.join(", ")}: begin end;`);
                groupedLabels = [];
              }
              lines.push(pad + "  else");
            }
            lines.push(pad + "  begin");
            for (const s of bodyStmts) {
              emitStmt(s, indent + 2, localScope, curParamMap, curParamTypeMap, lines, tempTarget, catchCounterRef);
            }
            lines.push(pad + "  end;");
          }
          lines.push(pad + "end;");
        } else {
          const swTmp = "_sw" + tmpVarCounter++;
          if (tempTarget) tempTarget.set(swTmp, discType);
          lines.push(`${pad}${swTmp} := ${discCode};`);
          let pendingConds = [];
          let emittedBranchCount = 0;
          for (const c of cases) {
            const bodyStmts = c.consequent.filter((s) => s.type !== "Break");
            if (c.test) {
              const fxT = makeFx();
              const testVal = emitExpr(c.test, localScope, curParamMap, curParamTypeMap, fxT);
              flushFxPre(fxT, pad, lines, tempTarget);
              pendingConds.push(`(${swTmp} = ${testVal})`);
              if (bodyStmts.length === 0) continue;
              const prefix = emittedBranchCount === 0 ? "if " : "else if ";
              lines.push(`${pad}${prefix}${pendingConds.join(" or ")} then`);
              pendingConds = [];
            } else {
              if (pendingConds.length > 0) {
                const prefix = emittedBranchCount === 0 ? "if " : "else if ";
                lines.push(`${pad}${prefix}${pendingConds.join(" or ")} then begin end`);
                emittedBranchCount++;
                pendingConds = [];
              }
              if (bodyStmts.length === 0) continue;
              lines.push(`${pad}${emittedBranchCount === 0 ? "begin" : "else begin"}`);
              for (const s of bodyStmts) {
                emitStmt(s, indent + 1, localScope, curParamMap, curParamTypeMap, lines, tempTarget, catchCounterRef);
              }
              lines.push(pad + "end;");
              emittedBranchCount++;
              continue;
            }
            lines.push(pad + "begin");
            for (const s of bodyStmts) {
              emitStmt(s, indent + 1, localScope, curParamMap, curParamTypeMap, lines, tempTarget, catchCounterRef);
            }
            lines.push(pad + "end");
            emittedBranchCount++;
          }
          if (pendingConds.length > 0) {
            const prefix = emittedBranchCount === 0 ? "if " : "else if ";
            lines.push(`${pad}${prefix}${pendingConds.join(" or ")} then begin end;`);
          } else if (emittedBranchCount > 0 && !lines[lines.length - 1].endsWith(";")) {
            lines[lines.length - 1] += ";";
          }
        }
        for (const p of post) lines.push(pad + p);
        break;
      }
      case "Try": {
        const hasBoth = !!(stmt.handler && stmt.finalizer);
        if (hasBoth) {
          lines.push(pad + "try");
          lines.push(pad + "  try");
          for (const s of stmt.block.body) {
            emitStmt(s, indent + 2, localScope, curParamMap, curParamTypeMap, lines, tempTarget, catchCounterRef);
          }
          lines.push(pad + "  except");
          const excParam = stmt.handler.param;
          const excUsed = excParam && exprMentionsIdent(stmt.handler.body, excParam);
          const nextParamMap = new Map(curParamMap || []);
          const nextParamTypeMap = new Map(curParamTypeMap || []);
          const excIndent = excUsed ? indent + 3 : indent + 2;
          if (excUsed) {
            const excVar = "_E" + catchCounterRef.count++;
            nextParamMap.set(excParam, `${excVar}.Message`);
            nextParamTypeMap.set(excParam, "String");
            lines.push(`${pad}    on ${excVar}: Exception do`);
            lines.push(`${pad}    begin`);
          }
          for (const s of stmt.handler.body.body) {
            emitStmt(s, excIndent, localScope, nextParamMap, nextParamTypeMap, lines, tempTarget, catchCounterRef);
          }
          if (excUsed) lines.push(`${pad}    end;`);
          lines.push(pad + "  end;");
          lines.push(pad + "finally");
          for (const s of stmt.finalizer.body) {
            emitStmt(s, indent + 1, localScope, curParamMap, curParamTypeMap, lines, tempTarget, catchCounterRef);
          }
          lines.push(pad + "end;");
        } else {
          lines.push(pad + "try");
          for (const s of stmt.block.body) {
            emitStmt(s, indent + 1, localScope, curParamMap, curParamTypeMap, lines, tempTarget, catchCounterRef);
          }
          if (stmt.handler) {
            lines.push(pad + "except");
            const excParam = stmt.handler.param;
            const excUsed = excParam && exprMentionsIdent(stmt.handler.body, excParam);
            const nextParamMap = new Map(curParamMap || []);
            const nextParamTypeMap = new Map(curParamTypeMap || []);
            const excIndent = excUsed ? indent + 2 : indent + 1;
            if (excUsed) {
              const excVar = "_E" + catchCounterRef.count++;
              nextParamMap.set(excParam, `${excVar}.Message`);
              nextParamTypeMap.set(excParam, "String");
              lines.push(`${pad}  on ${excVar}: Exception do`);
              lines.push(`${pad}  begin`);
            }
            for (const s of stmt.handler.body.body) {
              emitStmt(s, excIndent, localScope, nextParamMap, nextParamTypeMap, lines, tempTarget, catchCounterRef);
            }
            if (excUsed) lines.push(`${pad}  end;`);
          }
          if (stmt.finalizer) {
            lines.push(pad + "finally");
            for (const s of stmt.finalizer.body) {
              emitStmt(s, indent + 1, localScope, curParamMap, curParamTypeMap, lines, tempTarget, catchCounterRef);
            }
          }
          lines.push(pad + "end;");
        }
        break;
      }
      case "Throw": {
        const { code, post } = emitExprWithFx(stmt.arg, localScope, curParamMap, curParamTypeMap, pad, lines, tempTarget);
        lines.push(`${pad}raise Exception.Create(${code});`);
        for (const p of post) lines.push(pad + p);
        break;
      }
      case "Break":
        lines.push(pad + "Break;");
        break;
      case "Continue":
        lines.push(pad + "Continue;");
        break;
      case "Return":
        if (stmt.arg) {
          if (isUnsupportedBrowserDomExpr(stmt.arg, activeSkippedBrowserVars)) {
            if (currentReturnType) {
              const fallbackVal = currentReturnFallback || pascalDefaultForType(currentReturnType);
              lines.push(`${pad}Result := ${fallbackVal};`);
            }
          } else if (stmt.arg.type === "ArrayLiteral" && currentReturnType) {
            if (stmt.arg.elements.length === 0) {
              lines.push(pad + "Result := nil;");
            } else {
              const fx = makeFx();
              const stmts = emitArrayInitStmts("Result", stmt.arg, currentReturnType, localScope, curParamMap, curParamTypeMap, fx);
              flushFxPre(fx, pad, lines, tempTarget);
              for (const st of stmts) lines.push(pad + st);
              for (const p of fx.post) lines.push(pad + p);
            }
          } else {
            const { code, post } = emitExprWithFx(stmt.arg, localScope, curParamMap, curParamTypeMap, pad, lines, tempTarget);
            const isNullRet = stmt.arg.type === "Literal" && (stmt.arg.kind === "null" || stmt.arg.kind === "undefined");
            const adaptedCode = currentReturnType && isNullRet && !isNullablePascalType(currentReturnType) ? pascalDefaultForType(currentReturnType) : currentReturnType ? adaptArrayRhs(stmt.arg, code, currentReturnType, localScope, curParamTypeMap) : code;
            lines.push(`${pad}Result := ${adaptedCode};`);
            for (const p of post) lines.push(pad + p);
          }
        }
        lines.push(pad + "Exit;");
        break;
    }
  };
  const isParamMutated = (node, paramName) => {
    if (!node || typeof node !== "object") return false;
    const n = node;
    if (n.type === "Assign" && isDirectIdent(n.left, paramName)) return true;
    if (n.type === "Update" && isDirectIdent(n.arg, paramName)) return true;
    for (const k of Object.keys(n)) {
      const ch = n[k];
      if (Array.isArray(ch)) {
        if (ch.some((c) => c && c.type !== "FunctionDecl" && isParamMutated(c, paramName))) return true;
      } else if (ch && typeof ch === "object" && ch.type !== "FunctionDecl") {
        if (isParamMutated(ch, paramName)) return true;
      }
    }
    return false;
  };
  const collectNestedFunctions = (node, out = []) => {
    if (!node || typeof node !== "object") return out;
    const n = node;
    if (n.type === "FunctionDecl") {
      out.push(n);
      return out;
    }
    for (const k of Object.keys(n)) {
      const ch = n[k];
      if (Array.isArray(ch)) ch.forEach((c) => collectNestedFunctions(c, out));
      else if (ch && typeof ch === "object") collectNestedFunctions(ch, out);
    }
    return out;
  };
  const emitNestedFunctions = (parentFn, parentLocals, parentParamTypes, parentParamMap) => {
    const nestedList = collectNestedFunctions(parentFn.body);
    if (nestedList.length === 0) return [];
    const lines = [];
    for (const nf of nestedList) {
      const nParams = nf.params.map((p) => {
        if (usesAsInteger(parentFn.body, p) || usesAsInteger(nf.body, p)) return { name: p, type: "Integer" };
        if (usesAsString(nf.body, p)) return { name: p, type: "String" };
        let inferred = "Single";
        const findCall = (nd) => {
          if (!nd || typeof nd !== "object") return;
          const obj = nd;
          if (obj.type === "Call" && obj.callee && obj.callee.type === "Identifier" && obj.callee.name === nf.name) {
            const idx = nf.params.indexOf(p);
            if (idx >= 0 && obj.args[idx]) {
              const t = inferPascalType(obj.args[idx], parentLocals, parentParamTypes);
              if (t !== "Single") inferred = t;
            }
          }
          for (const k of Object.keys(obj)) {
            const c = obj[k];
            if (Array.isArray(c)) c.forEach(findCall);
            else if (c && typeof c === "object" && c.type !== "FunctionDecl") findCall(c);
          }
        };
        findCall(parentFn.body);
        return { name: p, type: inferred };
      });
      const nParamTypeMap = new Map(parentParamTypes);
      for (const np of nParams) nParamTypeMap.set(np.name, np.type);
      const nLocals = /* @__PURE__ */ new Map();
      const nAssigned = /* @__PURE__ */ new Set();
      const nUninit = /* @__PURE__ */ new Set();
      const nEmptyArr = /* @__PURE__ */ new Set();
      const nEmptyMap = /* @__PURE__ */ new Set();
      const nCatch = /* @__PURE__ */ new Set();
      const nNonLocals = /* @__PURE__ */ new Set([
        ...fieldMap.keys(),
        ...scriptGlobals.keys(),
        ...parentLocals.keys(),
        ...nParams.map((p) => p.name),
        "Math",
        "Browser",
        "console"
      ]);
      const combinedReadScope = new Map([...parentLocals.entries()]);
      collectFnLocals(nf.body, nLocals, nAssigned, nNonLocals, nUninit, nEmptyArr, nEmptyMap, nParamTypeMap, nCatch);
      const nRetExprs = getReturnExprs(nf.body, new Map([...combinedReadScope, ...nLocals]), nParamTypeMap);
      const nRetType = nRetExprs.length > 0 ? inferPascalType(nRetExprs[0], new Map([...combinedReadScope, ...nLocals]), nParamTypeMap) : null;
      activeNestedReturnTypes.set(nf.name, nRetType);
      activeNestedFnParams.set(nf.name, nParams.map((p) => p.type));
      const declRet = nRetType ? toPascalDeclType(nRetType) : null;
      const sigArgs = nParams.map((p) => {
        const mut = isParamMutated(nf.body, p.name);
        return `${mut ? "" : "const "}${sanitizeId(p.name)}: ${toPascalDeclType(p.type)}`;
      });
      const nHeader = declRet ? `  function ${sanitizeId(nf.name)}(${sigArgs.join("; ")}): ${declRet};` : `  procedure ${sanitizeId(nf.name)}(${sigArgs.join("; ")});`;
      const prevRet = currentReturnType;
      currentReturnType = nRetType;
      const nBody = [];
      const nTempVars = /* @__PURE__ */ new Map();
      const nCatchRef = { count: 0 };
      const scopeForBody = new Map([...combinedReadScope, ...nLocals]);
      for (const st of nf.body.body) {
        emitStmt(st, 2, scopeForBody, parentParamMap, nParamTypeMap, nBody, nTempVars, nCatchRef);
      }
      currentReturnType = prevRet;
      const nVarLines = [];
      for (const [vn, vt] of nLocals.entries()) {
        if (!activeSkippedBrowserVars.has(vn)) nVarLines.push(`    ${sanitizeId(vn)}: ${toPascalDeclType(vt)};`);
      }
      for (const [tn, tt] of nTempVars.entries()) {
        nVarLines.push(`    ${tn}: ${toPascalDeclType(tt)};`);
      }
      lines.push(nHeader);
      if (nVarLines.length > 0) lines.push("  var", ...nVarLines);
      lines.push("  begin", ...nBody, "  end;");
    }
    return lines;
  };
  const hasHumanoidReplace = functions.has("applyImport") && fieldMap.has("humanoid");
  if (hasHumanoidReplace) {
    usedSendHelpers.add("GetNodeString");
    usedSendHelpers.add("GetNodeVec4");
    usedSendHelpers.add("JsArrayIndexOfStr");
    usedGlobalMapTypes.add("TJsStrNodeMap");
    usedArrayTypes.add("array of Single");
    usedArrayTypes.add("array of Int32");
    usedArrayTypes.add("array of String");
  }
  const classFields = [
    "FScriptHandlerPrefix: String;",
    "FScriptInitialized: Boolean;",
    "FScriptNode: TScriptNode;"
  ];
  const ctorLines = [
    "FScriptHandlerPrefix := AHandlerPrefix;",
    "FScriptInitialized := False;",
    "FScriptNode := nil;"
  ];
  const dtorLines = [];
  const detachLines = [
    "FScriptNode := nil;"
  ];
  if (functions.has("importNow") || hasHumanoidReplace) {
    classFields.push("FImportUrl: String;");
    ctorLines.push("FImportUrl := '';");
  }
  if (hasHumanoidReplace) {
    classFields.push(
      "FFoundHumanoid: THAnimHumanoidNode;",
      "FEnumJoints: array of THAnimJointNode;",
      "FEnumSensors: array of TTouchSensorNode;",
      `FImportNamedNodes: ${className}_StrNodeMap;`,
      "FImportTouchSensors: array of TTouchSensorNode;",
      "FImportTouchJointIdx: array of Integer;"
    );
    ctorLines.push(
      "FFoundHumanoid := nil;",
      "FEnumJoints := nil;",
      "FEnumSensors := nil;",
      "FImportNamedNodes := nil;",
      "FImportTouchSensors := nil;",
      "FImportTouchJointIdx := nil;"
    );
    detachLines.unshift("JsDetachImportSensorHandlers;");
    dtorLines.push(
      "SetLength(FEnumJoints, 0);",
      "SetLength(FEnumSensors, 0);",
      "SetLength(FImportNamedNodes, 0);",
      "SetLength(FImportTouchSensors, 0);",
      "SetLength(FImportTouchJointIdx, 0);"
    );
  }
  const flushLines = [];
  const methodDecls = [];
  const methodImpls = [];
  const compiledEntries = [];
  const handlerFnNames = [];
  const registerLines = [];
  const bindParams = ["const AHandlerPrefix: String"];
  const bindAssigns = [];
  const nodeLookupArgs = ["AHandlerPrefix"];
  const fieldBindArgs = [escapePascalString(scriptName + "_")];
  let ctorNeedsLoopIdx = false;
  let flushNeedsLoopIdx = false;
  const emitCopyFromFieldToArray = (pName, fm, targetArr) => {
    ctorNeedsLoopIdx = true;
    if (fm.type === "MFNode") {
      return [
        `  if ${pName} <> nil then`,
        "  begin",
        `    SetLength(${targetArr}, ${pName}.Count);`,
        `    for _i := 0 to ${pName}.Count - 1 do`,
        `      ${targetArr}[_i] := ${pName}[_i];`,
        "  end;"
      ];
    }
    return [
      `  if ${pName} <> nil then`,
      "  begin",
      `    SetLength(${targetArr}, ${pName}.Items.Count);`,
      `    for _i := 0 to ${pName}.Items.Count - 1 do`,
      `      ${targetArr}[_i] := ${pName}.Items[_i];`,
      "  end;"
    ];
  };
  for (const fm of fieldMap.values()) {
    if (fm.accessType === "inputOnly") continue;
    const fFieldName = "F" + fm.name.replace(/[^A-Za-z0-9_]/g, "_");
    classFields.push(`${fFieldName}: ${toPascalDeclType(fm.pascalType)};`);
    ctorLines.push(`${fFieldName} := ${fm.defaultVal};`);
    if (fm.accessType === "initializeOnly" && fm.varName) {
      const pName = "AField_" + fm.name;
      bindParams.push(`const ${pName}: T${fm.type} = nil`);
      bindAssigns.push(
        fm.isMF ? emitCopyFromFieldToArray(pName, fm, fFieldName).join("\n") : `  if ${pName} <> nil then ${fFieldName} := ${pName}.Value;`
      );
      fieldBindArgs.push(fm.varName);
      nodeLookupArgs.push(`AScriptNode.FieldOrEvent(${escapePascalString(fm.name)}) as T${fm.type}`);
    } else if (fm.accessType === "inputOutput") {
      classFields.push(`FField_${fm.name}: T${fm.type};`, `FBack_${fm.name}: T${fm.type};`, `FDirty_${fm.name}: Boolean;`, `FFlushing_${fm.name}: Boolean;`);
      ctorLines.push(`FField_${fm.name} := nil;`);
      ctorLines.push(
        fm.isMF || fm.type === "SFNode" ? `FBack_${fm.name} := T${fm.type}.CreateUndefined(nil, False, ${escapePascalString(fm.name)});` : `FBack_${fm.name} := T${fm.type}.Create(nil, False, ${escapePascalString(fm.name)}, ${fm.defaultVal});`
      );
      ctorLines.push(`FDirty_${fm.name} := False;`, `FFlushing_${fm.name} := False;`);
      dtorLines.push(`FreeAndNil(FBack_${fm.name});`);
      if (fm.type === "MFNode") {
        flushNeedsLoopIdx = true;
        flushLines.push(
          `  if FDirty_${fm.name} then`,
          "  begin",
          `    FDirty_${fm.name} := False;`,
          `    if FField_${fm.name} <> nil then`,
          "    begin",
          `      FField_${fm.name}.Clear;`,
          `      FBack_${fm.name}.Clear;`,
          `      for _i := 0 to High(${fFieldName}) do`,
          "      begin",
          `        FField_${fm.name}.Add(${fFieldName}[_i]);`,
          `        FBack_${fm.name}.Add(${fFieldName}[_i]);`,
          "      end;",
          `      FFlushing_${fm.name} := True;`,
          "      try",
          `        if (FField_${fm.name}.ParentNode is TX3DNode) and (TX3DNode(FField_${fm.name}.ParentNode).Scene <> nil) then`,
          `          FField_${fm.name}.EventOut.Send(FBack_${fm.name}, TX3DNode(FField_${fm.name}.ParentNode).Scene.NextEventTime)`,
          "        else",
          `          FField_${fm.name}.EventOut.Send(FBack_${fm.name}, Time);`,
          "      finally",
          `        FFlushing_${fm.name} := False;`,
          "      end;",
          "    end;",
          "  end;"
        );
      } else if (fm.isMF) {
        flushNeedsLoopIdx = true;
        flushLines.push(
          `  if FDirty_${fm.name} then`,
          "  begin",
          `    FDirty_${fm.name} := False;`,
          `    if FField_${fm.name} <> nil then`,
          "    begin",
          `      FField_${fm.name}.Items.Clear;`,
          `      FBack_${fm.name}.Items.Clear;`,
          `      for _i := 0 to High(${fFieldName}) do`,
          "      begin",
          `        FField_${fm.name}.Items.Add(${fFieldName}[_i]);`,
          `        FBack_${fm.name}.Items.Add(${fFieldName}[_i]);`,
          "      end;",
          `      FFlushing_${fm.name} := True;`,
          "      try",
          `        if (FField_${fm.name}.ParentNode is TX3DNode) and (TX3DNode(FField_${fm.name}.ParentNode).Scene <> nil) then`,
          `          FField_${fm.name}.EventOut.Send(FBack_${fm.name}, TX3DNode(FField_${fm.name}.ParentNode).Scene.NextEventTime)`,
          "        else",
          `          FField_${fm.name}.EventOut.Send(FBack_${fm.name}, Time);`,
          "      finally",
          `        FFlushing_${fm.name} := False;`,
          "      end;",
          "    end;",
          "  end;"
        );
      } else {
        flushLines.push(
          `  if FDirty_${fm.name} then`,
          "  begin",
          `    FDirty_${fm.name} := False;`,
          `    if FField_${fm.name} <> nil then`,
          "    begin",
          `      FField_${fm.name}.Value := ${fFieldName};`,
          `      FBack_${fm.name}.Value := ${fFieldName};`,
          `      FFlushing_${fm.name} := True;`,
          "      try",
          `        if (FField_${fm.name}.ParentNode is TX3DNode) and (TX3DNode(FField_${fm.name}.ParentNode).Scene <> nil) then`,
          `          FField_${fm.name}.EventOut.Send(FBack_${fm.name}, TX3DNode(FField_${fm.name}.ParentNode).Scene.NextEventTime)`,
          "        else",
          `          FField_${fm.name}.EventOut.Send(FBack_${fm.name}, Time);`,
          "      finally",
          `        FFlushing_${fm.name} := False;`,
          "      end;",
          "    end;",
          "  end;"
        );
      }
      const pName = "AField_" + fm.name;
      bindParams.push(`const ${pName}: T${fm.type} = nil`);
      bindAssigns.push(`  FField_${fm.name} := ${pName};`);
      if (fm.isMF) bindAssigns.push(...emitCopyFromFieldToArray(pName, fm, fFieldName));
      else bindAssigns.push(`  if ${pName} <> nil then ${fFieldName} := ${pName}.Value;`);
      fieldBindArgs.push(fm.varName || "nil");
      nodeLookupArgs.push(`AScriptNode.FieldOrEvent(${escapePascalString(fm.name)}) as T${fm.type}`);
    } else if (fm.accessType === "outputOnly") {
      classFields.push(`FEvent_${fm.name}: TX3DEvent;`, `FBack_${fm.name}: T${fm.type};`, `FDirty_${fm.name}: Boolean;`);
      ctorLines.push(`FEvent_${fm.name} := nil;`);
      ctorLines.push(
        fm.isMF || fm.type === "SFNode" ? `FBack_${fm.name} := T${fm.type}.CreateUndefined(nil, False, ${escapePascalString(fm.name)});` : `FBack_${fm.name} := T${fm.type}.Create(nil, False, ${escapePascalString(fm.name)}, ${fm.defaultVal});`
      );
      ctorLines.push(`FDirty_${fm.name} := False;`);
      dtorLines.push(`FreeAndNil(FBack_${fm.name});`);
      if (fm.type === "MFNode") {
        flushNeedsLoopIdx = true;
        flushLines.push(
          `  if FDirty_${fm.name} then`,
          "  begin",
          `    FDirty_${fm.name} := False;`,
          `    if FEvent_${fm.name} <> nil then`,
          "    begin",
          `      FBack_${fm.name}.Clear;`,
          `      for _i := 0 to High(${fFieldName}) do FBack_${fm.name}.Add(${fFieldName}[_i]);`,
          `      FEvent_${fm.name}.Send(FBack_${fm.name}, Time);`,
          "    end;",
          "  end;"
        );
      } else if (fm.isMF) {
        flushNeedsLoopIdx = true;
        flushLines.push(
          `  if FDirty_${fm.name} then`,
          "  begin",
          `    FDirty_${fm.name} := False;`,
          `    if FEvent_${fm.name} <> nil then`,
          "    begin",
          `      FBack_${fm.name}.Items.Clear;`,
          `      for _i := 0 to High(${fFieldName}) do FBack_${fm.name}.Items.Add(${fFieldName}[_i]);`,
          `      FEvent_${fm.name}.Send(FBack_${fm.name}, Time);`,
          "    end;",
          "  end;"
        );
      } else {
        flushLines.push(
          `  if FDirty_${fm.name} then`,
          "  begin",
          `    FDirty_${fm.name} := False;`,
          `    if FEvent_${fm.name} <> nil then`,
          "    begin",
          `      FBack_${fm.name}.Value := ${fFieldName};`,
          `      FEvent_${fm.name}.Send(FBack_${fm.name}, Time);`,
          "    end;",
          "  end;"
        );
      }
      const pName = "AEvent_" + fm.name;
      bindParams.push(`const ${pName}: TX3DEvent = nil`);
      bindAssigns.push(`  FEvent_${fm.name} := ${pName};`);
      fieldBindArgs.push(fm.varName || "nil");
      nodeLookupArgs.push(`AScriptNode.AnyEvent(${escapePascalString(fm.name)})`);
    }
  }
  for (const [gName, gType] of scriptGlobals.entries()) {
    const fName = "F" + sanitizeId(gName);
    classFields.push(`${fName}: ${toPascalDeclType(gType)};`);
    if (nullableVectorGlobals.has(gName)) {
      if (gType === "TVector4") ctorLines.push(`${fName} := Vector4(0, 0, 0, 0);`);
      else if (gType === "TVector3") ctorLines.push(`${fName} := Vector3(0, 0, 0);`);
      else if (gType === "TVector2") ctorLines.push(`${fName} := Vector2(0, 0);`);
      else ctorLines.push(`${fName} := ${pascalDefaultForType(gType)};`);
    } else {
      ctorLines.push(`${fName} := ${pascalDefaultForType(gType)};`);
    }
  }
  const topInitLines = [];
  const topInitTemps = /* @__PURE__ */ new Map();
  const topInitCatchRef = { count: 0 };
  const topInitLocalScope = /* @__PURE__ */ new Map();
  const topInitParamMap = /* @__PURE__ */ new Map();
  const topInitParamTypeMap = /* @__PURE__ */ new Map();
  for (const loopVar of topLevelLoopVars) topInitLocalScope.set(loopVar, "Integer");
  for (const st of topLevelStmts) {
    emitStmt(st, 1, topInitLocalScope, topInitParamMap, topInitParamTypeMap, topInitLines, topInitTemps, topInitCatchRef);
  }
  const topInitNeedsTime = topInitLines.some((l) => /\bTime\b/.test(l));
  const hasInitialize = functions.has("initialize");
  const registeredKeys = /* @__PURE__ */ new Set();
  const mfFieldHelperMap = {
    MFBool: "FieldToMFBool",
    MFInt32: "FieldToMFInt32",
    MFFloat: "FieldToMFFloat",
    MFDouble: "FieldToMFDouble",
    MFTime: "FieldToMFDouble",
    MFString: "FieldToMFString",
    MFVec2f: "FieldToMFVec2",
    MFVec3f: "FieldToMFVec3",
    MFColor: "FieldToMFVec3",
    MFVec4f: "FieldToMFVec4",
    MFRotation: "FieldToMFVec4",
    MFColorRGBA: "FieldToMFVec4",
    MFNode: "FieldToMFNode"
  };
  for (const [fnName, fn] of functions.entries()) {
    const mName = methodNames.get(fnName);
    const isHandler = isHandlerName(fnName);
    const fnEvSet = /* @__PURE__ */ new Set();
    if (inputListenerFns.has(fnName) && fn.params[0]) fnEvSet.add(fn.params[0]);
    const hVars = helperParamVariants.get(fnName);
    if (hVars && hVars[0]) {
      fn.params.forEach((p, idx) => {
        if (hVars[0][idx] === "JsInputEvent") fnEvSet.add(p);
      });
    }
    activeEventParams = fnEvSet;
    activeSkippedBrowserVars = computeFnSkippedVars(fn);
    activeNestedReturnTypes.clear();
    activeNestedFnParams.clear();
    if (isHandler) {
      const locals = /* @__PURE__ */ new Map();
      const assigned = /* @__PURE__ */ new Set();
      const uninitVars = /* @__PURE__ */ new Set();
      const emptyArrayVars = /* @__PURE__ */ new Set();
      const emptyMapVars = /* @__PURE__ */ new Set();
      const catchParams = /* @__PURE__ */ new Set();
      const knownNonLocals = /* @__PURE__ */ new Set([
        ...fieldMap.keys(),
        ...scriptGlobals.keys(),
        ...fn.params,
        "Math",
        "Browser",
        "console"
      ]);
      const curParamMap = /* @__PURE__ */ new Map();
      const curParamTypeMap = /* @__PURE__ */ new Map();
      const sig = `procedure ${mName}(Value: TX3DField; const Time: TX3DTime);`;
      methodDecls.push(sig);
      const fInfo = fieldMap.get(fnName) || (fnName.startsWith("set_") ? fieldMap.get(fnName.slice(4)) : null);
      const directInfo = handlerDirectMethods.get(fnName) || null;
      let mfArgInitLine = null;
      let valueGuardLine = null;
      if (directInfo) {
        const paramNm = directInfo.paramName;
        const mut = isParamMutated(fn.body, paramNm);
        const declParamType = toPascalDeclType(directInfo.paramType);
        const directSig = `procedure ${directInfo.name}(${mut ? "" : "const "}${sanitizeId(paramNm)}: ${declParamType}; const Time: TX3DTime);`;
        methodDecls.push(directSig);
        curParamTypeMap.set(paramNm, directInfo.paramType);
        if (fInfo && fInfo.isMF) {
          usedSendHelpers.add(mfFieldHelperMap[fInfo.type] || "FieldToMFFloat");
        }
      } else if (fn.params.length > 0) {
        const paramNm = fn.params[0];
        if (fInfo) {
          if (!fInfo.isMF) {
            const pType = "T" + fInfo.type;
            curParamMap.set(paramNm, `(${pType}(Value)).Value`);
            curParamTypeMap.set(paramNm, fInfo.pascalType);
            if (exprMentionsIdent(fn.body, paramNm)) {
              valueGuardLine = `  if not (Value is ${pType}) then Exit;`;
            }
          } else {
            const mfHelper = mfFieldHelperMap[fInfo.type] || "FieldToMFFloat";
            usedSendHelpers.add(mfHelper);
            const argVar = "_arg_" + sanitizeId(paramNm);
            locals.set(argVar, fInfo.pascalType);
            curParamMap.set(paramNm, argVar);
            curParamTypeMap.set(paramNm, fInfo.pascalType);
            mfArgInitLine = `  ${argVar} := ${mfHelper}(Value);`;
          }
        } else if (autoHandlerParamTypes.has(fnName)) {
          const x3dT = autoHandlerParamTypes.get(fnName);
          const pType = "T" + x3dT;
          const pasType = X3D_TYPE_TO_PASCAL[x3dT] || "Single";
          curParamTypeMap.set(paramNm, pasType);
          if (exprMentionsIdent(fn.body, paramNm)) {
            const argVar = "_arg_" + sanitizeId(paramNm);
            locals.set(argVar, pasType);
            curParamMap.set(paramNm, argVar);
            mfArgInitLine = `  if Value is ${pType} then ${argVar} := ${pType}(Value).Value else ${argVar} := ${X3D_DEFAULT_VALUE[x3dT] || "0"};`;
          }
        }
      }
      if (fn.params.length > 1 && fnName !== "initialize" && fnName !== "shutdown") {
        curParamMap.set(fn.params[1], "Time.Seconds");
        curParamTypeMap.set(fn.params[1], "Double");
      }
      activeNullableVectorVars = new Set(nullableVectorGlobals);
      collectFnLocals(fn.body, locals, assigned, knownNonLocals, uninitVars, emptyArrayVars, emptyMapVars, curParamTypeMap, catchParams);
      collectFnLocals(fn.body, locals, assigned, knownNonLocals, uninitVars, emptyArrayVars, emptyMapVars, curParamTypeMap, catchParams);
      refineParentLocalsFromNested(fn.body, locals, emptyArrayVars, emptyMapVars, curParamTypeMap);
      const nestedLines = emitNestedFunctions(fn, locals, curParamTypeMap, curParamMap);
      const bodyLines = [];
      const wrapperLines = [];
      if (fnName === "initialize") bodyLines.push("  FScriptInitialized := True;");
      if (fInfo && fInfo.accessType === "inputOutput") {
        const lastTimeVar = "FLastTime_" + sanitizeId(fnName);
        const notifName = "OnNotif_" + sanitizeId(fnName);
        classFields.push(`${lastTimeVar}: TX3DTime;`);
        ctorLines.push(`${lastTimeVar} := TX3DTime.Oldest;`);
        bindAssigns.push(
          `  if FField_${fInfo.name} <> nil then`,
          `    FField_${fInfo.name}.EventIn.AddNotification({$ifdef FPC}@{$endif}${notifName});`
        );
        detachLines.push(
          `if FField_${fInfo.name} <> nil then`,
          "begin",
          `  FField_${fInfo.name}.EventIn.RemoveNotification({$ifdef FPC}@{$endif}${notifName});`,
          `  FField_${fInfo.name} := nil;`,
          "end;"
        );
        methodDecls.push(`procedure ${notifName}(const Event: TX3DEvent; const Value: TX3DField; const Time: TX3DTime);`);
        methodImpls.push(
          `procedure ${className}.${notifName}(const Event: TX3DEvent; const Value: TX3DField; const Time: TX3DTime);`,
          "begin",
          `  ${mName}(Value, Time);`,
          "end;",
          ""
        );
        const timeGuard = [
          `  if FFlushing_${fInfo.name} then Exit;`,
          `  if (Time.Seconds = ${lastTimeVar}.Seconds) and (Time.PlusTicks = ${lastTimeVar}.PlusTicks) then Exit;`,
          `  ${lastTimeVar} := Time;`
        ];
        if (directInfo) wrapperLines.push(...timeGuard);
        else bodyLines.push(...timeGuard);
      }
      if (valueGuardLine) bodyLines.push(valueGuardLine);
      if (mfArgInitLine) bodyLines.push(mfArgInitLine);
      const fnTemps = /* @__PURE__ */ new Map();
      const catchRef = { count: 0 };
      currentReturnType = null;
      currentReturnFallback = null;
      for (const s of fn.body.body) {
        emitStmt(s, 1, locals, curParamMap, curParamTypeMap, bodyLines, fnTemps, catchRef);
      }
      if (flushLines.length > 0) bodyLines.push("  FlushOutputs(Time);");
      const localVarLines = [];
      for (const [vName, vType] of locals.entries()) {
        if (!activeSkippedBrowserVars.has(vName)) localVarLines.push(`  ${sanitizeId(vName)}: ${toPascalDeclType(vType)};`);
      }
      for (const [tName, tType] of fnTemps.entries()) {
        localVarLines.push(`  ${tName}: ${toPascalDeclType(tType)};`);
      }
      if (directInfo) {
        const paramNm = directInfo.paramName;
        const mut = isParamMutated(fn.body, paramNm);
        const declParamType = toPascalDeclType(directInfo.paramType);
        methodImpls.push(
          `procedure ${className}.${directInfo.name}(${mut ? "" : "const "}${sanitizeId(paramNm)}: ${declParamType}; const Time: TX3DTime);`,
          ...localVarLines.length > 0 ? ["var", ...localVarLines] : [],
          ...nestedLines,
          "begin",
          ...bodyLines,
          "end;",
          ""
        );
        if (fInfo) {
          if (!fInfo.isMF) {
            const pType = "T" + fInfo.type;
            wrapperLines.push(`  if not (Value is ${pType}) then Exit;`);
            wrapperLines.push(`  ${directInfo.name}(${pType}(Value).Value, Time);`);
          } else {
            const mfHelper = mfFieldHelperMap[fInfo.type] || "FieldToMFFloat";
            wrapperLines.push(`  ${directInfo.name}(${mfHelper}(Value), Time);`);
          }
        } else if (autoHandlerParamTypes.has(fnName)) {
          const x3dT = autoHandlerParamTypes.get(fnName);
          const pType = "T" + x3dT;
          wrapperLines.push(`  if Value is ${pType} then ${directInfo.name}(${pType}(Value).Value, Time) else ${directInfo.name}(${X3D_DEFAULT_VALUE[x3dT] || "0"}, Time);`);
        }
        methodImpls.push(
          `procedure ${className}.${mName}(Value: TX3DField; const Time: TX3DTime);`,
          "begin",
          ...wrapperLines,
          "end;",
          ""
        );
      } else {
        methodImpls.push(
          `procedure ${className}.${mName}(Value: TX3DField; const Time: TX3DTime);`,
          ...localVarLines.length > 0 ? ["var", ...localVarLines] : [],
          ...nestedLines,
          "begin",
          ...bodyLines,
          "end;",
          ""
        );
      }
      const keysToRegister = [fnName];
      if (fInfo && fInfo.accessType === "inputOutput") {
        const baseName = fInfo.name;
        const setAlias = "set_" + baseName;
        if (!keysToRegister.includes(baseName)) keysToRegister.push(baseName);
        if (!keysToRegister.includes(setAlias)) keysToRegister.push(setAlias);
      }
      for (const regKey of keysToRegister) {
        if (registeredKeys.has(regKey)) continue;
        registeredKeys.add(regKey);
        compiledEntries.push(`${regKey}=${scriptName}_${regKey}`);
        handlerFnNames.push(regKey);
        registerLines.push(
          `  Scene.RegisterCompiledScript(FScriptHandlerPrefix + ${escapePascalString(regKey)}, {$ifdef FPC}@{$endif}${mName});`
        );
      }
    } else {
      const variants = helperParamVariants.get(fnName) || [[]];
      const retType = helperReturnTypes.get(fnName) || null;
      const overloadSuffix = variants.length > 1 ? " overload;" : "";
      for (const pTypes of variants) {
        const locals = /* @__PURE__ */ new Map();
        const assigned = /* @__PURE__ */ new Set();
        const uninitVars = /* @__PURE__ */ new Set();
        const emptyArrayVars = /* @__PURE__ */ new Set();
        const emptyMapVars = /* @__PURE__ */ new Set();
        const catchParams = /* @__PURE__ */ new Set();
        const knownNonLocals = /* @__PURE__ */ new Set([
          ...fieldMap.keys(),
          ...scriptGlobals.keys(),
          ...fn.params,
          "Math",
          "Browser",
          "console"
        ]);
        const curParamMap = /* @__PURE__ */ new Map();
        const curParamTypeMap = /* @__PURE__ */ new Map();
        const sigParams = fn.params.map((p, idx) => {
          const mut = isParamMutated(fn.body, p);
          const pType = toPascalDeclType(pTypes[idx] || "Single");
          return `${mut ? "" : "const "}${sanitizeId(p)}: ${pType}`;
        });
        const varEvSet = new Set(fnEvSet);
        fn.params.forEach((p, idx) => {
          const vt = pTypes[idx] || "Single";
          curParamTypeMap.set(p, vt);
          if (vt === "JsInputEvent") varEvSet.add(p);
        });
        activeEventParams = varEvSet;
        sigParams.push("const Time: TX3DTime");
        const declRetType = retType ? toPascalDeclType(retType) : null;
        const header = declRetType ? `function ${mName}(${sigParams.join("; ")}): ${declRetType};` : `procedure ${mName}(${sigParams.join("; ")});`;
        methodDecls.push(header + overloadSuffix);
        activeNullableVectorVars = new Set(nullableVectorGlobals);
        collectFnLocals(fn.body, locals, assigned, knownNonLocals, uninitVars, emptyArrayVars, emptyMapVars, curParamTypeMap, catchParams);
        collectFnLocals(fn.body, locals, assigned, knownNonLocals, uninitVars, emptyArrayVars, emptyMapVars, curParamTypeMap, catchParams);
        refineParentLocalsFromNested(fn.body, locals, emptyArrayVars, emptyMapVars, curParamTypeMap);
        const nestedLines = emitNestedFunctions(fn, locals, curParamTypeMap, curParamMap);
        const bodyLines = [];
        const fnTemps = /* @__PURE__ */ new Map();
        const catchRef = { count: 0 };
        currentReturnType = retType;
        currentReturnFallback = null;
        if (retType === "String") {
          const rExprs = getReturnExprs(fn.body, locals, curParamTypeMap);
          for (const re of rExprs) {
            if (re.type === "Identifier" && curParamTypeMap.get(re.name) === "String" && !isUnsupportedBrowserDomExpr(re, activeSkippedBrowserVars)) {
              currentReturnFallback = sanitizeId(re.name);
              break;
            }
          }
        }
        for (const s of fn.body.body) {
          emitStmt(s, 1, locals, curParamMap, curParamTypeMap, bodyLines, fnTemps, catchRef);
        }
        currentReturnType = null;
        currentReturnFallback = null;
        const localVarLines = [];
        for (const [vName, vType] of locals.entries()) {
          if (!activeSkippedBrowserVars.has(vName)) localVarLines.push(`  ${sanitizeId(vName)}: ${toPascalDeclType(vType)};`);
        }
        for (const [tName, tType] of fnTemps.entries()) {
          localVarLines.push(`  ${tName}: ${toPascalDeclType(tType)};`);
        }
        if (fnName === "beep") {
          bodyLines.length = 0;
          localVarLines.length = 0;
          const hasSndField = fieldMap.has("snd") || fieldMap.has("Fsnd") || scriptGlobals.has("snd");
          if (hasSndField) {
            bodyLines.push("  if not (Fsnd) then Exit;");
          }
          bodyLines.push(
            "  if delay > 0.001 then",
            "  begin",
            "    JsScheduleBeep(f, d, L_type, v, pan, delay);",
            "    Exit;",
            "  end;",
            "  JsAudioBeep(f, d, L_type, v, pan, 0);"
          );
        } else if (fnName === "speak") {
          bodyLines.length = 0;
          localVarLines.length = 0;
          bodyLines.push(
            "  try",
            "    JsSpeechSpeak(msg, 1.15);",
            "  except",
            "  end;"
          );
        } else if (fnName === "stopSpeech") {
          bodyLines.length = 0;
          localVarLines.length = 0;
          bodyLines.push(
            "  try",
            "    JsSpeechCancel;",
            "  except",
            "  end;"
          );
        } else if (fnName === "sayLater") {
          bodyLines.length = 0;
          localVarLines.length = 0;
          bodyLines.push(
            "  ClearSayTimer(Time);",
            "  FSayTimer := JsScheduleSay(msg, ms);"
          );
        } else if (fnName === "clearSayTimer") {
          bodyLines.length = 0;
          localVarLines.length = 0;
          bodyLines.push(
            "  if FSayTimer <> 0 then",
            "  begin",
            "    JsClearTimeout(FSayTimer);",
            "    FSayTimer := 0;",
            "  end;"
          );
        } else if (fnName === "unlock") {
          bodyLines.length = 0;
          localVarLines.length = 0;
          bodyLines.push("  JsAudioInit;");
        } else if (fnName === "actx") {
          bodyLines.length = 0;
          localVarLines.length = 0;
          if (declRetType === "Boolean") {
            bodyLines.push("  Result := JsAudioInit;");
          } else if (declRetType === "Integer" || declRetType === "Int32") {
            bodyLines.push("  if JsAudioInit then Result := 1 else Result := 0;");
          } else if (declRetType === "Single" || declRetType === "Double") {
            bodyLines.push("  if JsAudioInit then Result := 1.0 else Result := 0.0;");
          } else if (declRetType === "String") {
            bodyLines.push("  if JsAudioInit then Result := 'AudioContext' else Result := '';");
          } else if (declRetType) {
            bodyLines.push("  JsAudioInit;", "  Result := nil;");
          } else {
            bodyLines.push("  JsAudioInit;");
          }
        } else if (fnName === "saveText") {
          const pFname = sanitizeId(fn.params[0] || "fname");
          const pText = sanitizeId(fn.params[1] || "text");
          bodyLines.length = 0;
          localVarLines.length = 0;
          localVarLines.push("  _saveUrl: String;");
          bodyLines.push(
            "  if Assigned(FOnSaveText) then",
            "  begin",
            `    FOnSaveText(Self, ${pFname}, ${pText});`,
            "    Exit;",
            "  end;",
            "  try",
            `    _saveUrl := ${pFname};`,
            "    if (_saveUrl <> '') and (UriProtocol(_saveUrl) = '') then",
            "      _saveUrl := FilenameToURISafe(ExpandFileName(_saveUrl));",
            "    {$if not defined(ANDROID) and not defined(IOS) and not defined(CASTLE_IOS) and not defined(WASM)}",
            "    if (Application <> nil) and (Application.MainWindow <> nil) then",
            "    begin",
            "      if not Application.MainWindow.FileDialog('Save X3D File', _saveUrl, False, '*X3D Files (*.x3d;*.xml)|*.x3d;*.xml|All Files (*)|*') then",
            "        Exit;",
            "    end;",
            "    {$endif}",
            `    if (ExtractFileExt(_saveUrl) = '') and (ExtractFileExt(${pFname}) <> '') then`,
            `      _saveUrl := _saveUrl + ExtractFileExt(${pFname});`,
            `    StringToFile(_saveUrl, ${pText});`,
            "  except",
            "  end;"
          );
        } else if (fnName === "importNow") {
          const hasApplyImport = functions.has("applyImport") && (functions.get("applyImport")?.params.length || 0) >= 2;
          bodyLines.length = 0;
          localVarLines.length = 0;
          localVarLines.push("  _openUrl, _fileName, _loadedText: String;");
          bodyLines.push(
            "  _openUrl := '';",
            "  {$if not defined(ANDROID) and not defined(IOS) and not defined(CASTLE_IOS) and not defined(WASM)}",
            "  if (Application <> nil) and (Application.MainWindow <> nil) then",
            "  begin",
            "    if not Application.MainWindow.FileDialog('Open X3D File', _openUrl, True, '*X3D Files (*.x3d;*.xml;*.x3dv;*.wrl)|*.x3d;*.xml;*.x3dv;*.wrl|All Files (*)|*') then",
            "      Exit;",
            "  end;",
            "  {$endif}",
            "  if _openUrl = '' then",
            "  begin",
            "    if Assigned(FOnApplyImport) then",
            "      FOnApplyImport(Self, '', 'HAnimHumanoid.x3d');",
            "    Exit;",
            "  end;",
            "  _loadedText := '';",
            "  try",
            "    _loadedText := FileToString(_openUrl);",
            "  except",
            "    _loadedText := '';",
            "  end;",
            "  _fileName := UriToFilenameSafe(_openUrl);",
            "  if _fileName <> '' then",
            "    _fileName := ExtractFileName(_fileName)",
            "  else",
            "    _fileName := ExtractFileName(_openUrl);",
            "  FImportUrl := _openUrl;",
            "  try",
            "    if Assigned(FOnApplyImport) then",
            "      FOnApplyImport(Self, _loadedText, _fileName)" + (hasApplyImport ? "" : ";"),
            ...hasApplyImport ? [
              "    else",
              "      ApplyImport(_loadedText, _fileName, Time);"
            ] : [],
            "  finally",
            "    FImportUrl := '';",
            "  end;"
          );
        } else if (fnName === "applyImport" && hasHumanoidReplace) {
          const pText = sanitizeId(fn.params[0] || "text");
          const pFname = sanitizeId(fn.params[1] || "fname");
          const hasSetIO = functions.has("setIO");
          const hasClearSel = functions.has("clearSel");
          const hasClearSayTimer = functions.has("clearSayTimer");
          const hasEulerOf = functions.has("eulerOf");
          const hasGetT = functions.has("getT");
          const hasSyncT = functions.has("syncT");
          const hasSelect = functions.has("select");
          const hasShowLabel = functions.has("showLabel");
          const hasJoints = fieldMap.has("joints");
          const hasMats = fieldMap.has("mats");
          const hasLmats = fieldMap.has("lmats");
          const hasJxf = fieldMap.has("jxf");
          const hasLcoords = fieldMap.has("lcoords");
          const hasNames = scriptGlobals.has("names");
          const hasParentName = scriptGlobals.has("parentName");
          const hasParentOf = scriptGlobals.has("parentOf");
          const hasFirstChild = scriptGlobals.has("firstChild");
          const hasNKids = scriptGlobals.has("nKids");
          const hasPrevSib = scriptGlobals.has("prevSib");
          const hasNextSib = scriptGlobals.has("nextSib");
          const hasSide = scriptGlobals.has("side");
          const hasDepthOf = scriptGlobals.has("depthOf");
          const hasAng = scriptGlobals.has("ang");
          const hasLnames = scriptGlobals.has("lnames");
          const hasLmatOf = scriptGlobals.has("lmatOf");
          const hasLcStart = scriptGlobals.has("lcStart");
          const hasSel = scriptGlobals.has("sel");
          const hasHoverJ = scriptGlobals.has("hoverJ");
          const hasActiveIn = scriptGlobals.has("activeIn");
          const hasTypedBuf = scriptGlobals.has("typedBuf");
          const hasActiveT = scriptGlobals.has("activeT");
          const hasTypedBufT = scriptGlobals.has("typedBufT");
          const hasOrigT = scriptGlobals.has("origT");
          const namesTarget = hasNames ? "Fnames" : "_jointNames";
          const emitIO = (msgExpr) => hasSetIO ? [`    SetIO(${msgExpr}, Time);`] : [];
          bodyLines.length = 0;
          localVarLines.length = 0;
          nestedLines.length = 0;
          localVarLines.push(
            "  _root: TX3DRootNode;",
            "  _newHumanoid: THAnimHumanoidNode;",
            "  _oldHumanoid, _ch, _matNode, _lmatNode, _jxfNode, _lcNode: TX3DNode;",
            "  _mem: TStringStream;",
            "  _mime, _ext, _baseUrl, _trimText, _prevSelName, _jName, _tsName: String;",
            "  _pfList: array of TX3DField;",
            "  _pf: TX3DField;",
            "  _mf: TMFNode;",
            "  _snap: array of TX3DNode;",
            "  _foe: TX3DFieldOrEvent;",
            "  _lastChild, _localParentOf, _localNKids: array of Int32;",
            "  _i, _j, _k, _n, _p, _d, _m, _pIdx, _sIdx, _newSelIdx, _tsIdx, _totalLines, _linePos, _jIdx: Integer;",
            "  _rot4: TVector4;",
            `  _rotArr: ${mfDeclTypeMap["array of Single"]};`,
            "  _newTs: TTouchSensorNode;",
            "  _hasSegTs, _jHasInvalid: Boolean;"
          );
          if (!hasNames) {
            localVarLines.push(`  _jointNames: ${mfDeclTypeMap["array of String"]};`);
          }
          nestedLines.push(
            "  function FindParentJointIdx(const ANode: TX3DNode; const ADepth: Integer): Integer;",
            "  var",
            "    _pi, _ji, _r: Integer;",
            "    _pn: TX3DNode;",
            "  begin",
            "    Result := -1;",
            "    if (ANode = nil) or (ADepth > 64) then Exit;",
            "    for _pi := 0 to ANode.ParentFieldsCount - 1 do",
            "    begin",
            "      _pn := ANode.ParentFieldsNode[_pi];",
            "      if (_pn = nil) or (_pn = _newHumanoid) or (_pn is THAnimHumanoidNode) then Continue;",
            "      if _pn is THAnimJointNode then",
            "      begin",
            "        for _ji := 0 to High(FEnumJoints) do",
            "          if FEnumJoints[_ji] = THAnimJointNode(_pn) then",
            "          begin",
            "            Result := _ji;",
            "            Exit;",
            "          end;",
            "      end;",
            "      _r := FindParentJointIdx(_pn, ADepth + 1);",
            "      if _r >= 0 then",
            "      begin",
            "        Result := _r;",
            "        Exit;",
            "      end;",
            "    end;",
            "  end;",
            "",
            "  procedure SyncScriptMF(const AFieldName: String; const ANodes: array of TX3DNode);",
            "  var",
            "    _f: TX3DFieldOrEvent;",
            "    _mfField: TMFNode;",
            "    _idx: Integer;",
            "  begin",
            "    if FScriptNode = nil then Exit;",
            "    _f := FScriptNode.FieldOrEvent(AFieldName);",
            "    if _f is TMFNode then",
            "    begin",
            "      _mfField := TMFNode(_f);",
            "      _mfField.Clear;",
            "      for _idx := 0 to High(ANodes) do",
            "        if ANodes[_idx] <> nil then",
            "          _mfField.Add(ANodes[_idx]);",
            "    end;",
            "  end;"
          );
          bodyLines.push(
            `  if (SysUtils.Trim(${pText}) = '') and (FImportUrl = '') then`,
            "  begin",
            ...emitIO(`'import failed: empty input for ' + ${pFname}`),
            "    Exit;",
            "  end;",
            "  _root := nil;",
            "  try",
            "    if FImportUrl <> '' then",
            "      _root := LoadNode(FImportUrl)",
            "    else",
            "    begin",
            `      _ext := LowerCase(ExtractFileExt(${pFname}));`,
            `      _trimText := SysUtils.Trim(${pText});`,
            "      if (_ext = '.x3dv') or (Pos('#X3D', _trimText) = 1) then",
            "        _mime := 'model/x3d+vrml'",
            "      else if (_ext = '.wrl') or (Pos('#VRML', _trimText) = 1) then",
            "        _mime := 'model/vrml'",
            "      else if (_ext = '.x3dj') or (_ext = '.json') then",
            "        _mime := 'model/x3d+json'",
            "      else",
            "        _mime := 'model/x3d+xml';",
            `      _baseUrl := ${pFname};`,
            `      _mem := TStringStream.Create(${pText});`,
            "      try",
            "        _root := LoadNode(_mem, _baseUrl, _mime);",
            "      finally",
            "        FreeAndNil(_mem);",
            "      end;",
            "    end;",
            "  except",
            "    on E: Exception do",
            "    begin",
            "      FreeAndNil(_root);",
            ...emitIO("'import failed: ' + E.Message"),
            "      Exit;",
            "    end;",
            "  end;",
            "  if _root = nil then",
            "  begin",
            ...emitIO(`'import failed: could not load ' + ${pFname}`),
            "    Exit;",
            "  end;",
            "  FFoundHumanoid := nil;",
            "  _root.EnumerateNodes(THAnimHumanoidNode, {$ifdef FPC}@{$endif}JsEnumHumanoidCb, False);",
            "  if FFoundHumanoid = nil then",
            "  begin",
            "    FreeAndNil(_root);",
            ...emitIO(`'import: no HAnimHumanoid found in ' + ${pFname}`),
            "    Exit;",
            "  end;",
            "  _newHumanoid := FFoundHumanoid.DeepCopy as THAnimHumanoidNode;",
            "  FFoundHumanoid := nil;",
            "  FreeAndNil(_root);",
            "  _jHasInvalid := False;",
            "  for _jIdx := 0 to _newHumanoid.FdJoints.Count - 1 do",
            "    if (_newHumanoid.FdJoints[_jIdx] = nil) or (_newHumanoid.FdJoints[_jIdx].X3DName = '') then",
            "    begin",
            "      _jHasInvalid := True;",
            "      Break;",
            "    end;",
            "  if _jHasInvalid then",
            "  begin",
            "    _newHumanoid.FdJoints.Clear;",
            "    _newHumanoid.FixJoints;",
            "  end",
            "  else if _newHumanoid.FdJoints.Count = 0 then",
            "    _newHumanoid.FixJoints;",
            "  _newHumanoid.ApplyRestPose;",
            "  SetLength(FEnumJoints, 0);",
            "  for _k := 0 to _newHumanoid.FdSkeleton.Count - 1 do",
            "    if _newHumanoid.FdSkeleton[_k] <> nil then",
            "      _newHumanoid.FdSkeleton[_k].EnumerateNodes(THAnimJointNode, {$ifdef FPC}@{$endif}JsEnumJointCb, False);",
            "  if Length(FEnumJoints) = 0 then",
            "    _newHumanoid.EnumerateNodes(THAnimJointNode, {$ifdef FPC}@{$endif}JsEnumJointCb, False);",
            "  _n := Length(FEnumJoints);",
            "  if _n = 0 then",
            "  begin",
            "    FreeAndNil(_newHumanoid);",
            ...emitIO(`'import: HAnimHumanoid has no HAnimJoint nodes in ' + ${pFname}`),
            "    Exit;",
            "  end;",
            "  _prevSelName := '';",
            ...hasSel && hasNames ? [
              "  if (Fsel >= 0) and (Fsel < Length(Fnames)) then",
              "    _prevSelName := Fnames[Fsel];"
            ] : [],
            ...hasClearSayTimer ? ["  ClearSayTimer(Time);"] : [],
            ...hasHoverJ ? ["  FhoverJ := -1;"] : [],
            ...hasActiveIn ? ["  FactiveIn := -1;"] : [],
            ...hasTypedBuf ? ["  FtypedBuf := '';"] : [],
            ...hasActiveT ? ["  FactiveT := -1;"] : [],
            ...hasTypedBufT ? ["  FtypedBufT := '';"] : [],
            ...hasClearSel && hasSel ? [
              "  if Fsel >= 0 then",
              "    ClearSel(Time);"
            ] : hasClearSel ? [
              "  ClearSel(Time);"
            ] : [],
            "  JsDetachImportSensorHandlers;",
            "  _oldHumanoid := Fhumanoid;",
            "  if (_oldHumanoid = nil) and (FScene <> nil) and (FScene.RootNode <> nil) then",
            "  begin",
            "    FFoundHumanoid := nil;",
            "    FScene.RootNode.EnumerateNodes(THAnimHumanoidNode, {$ifdef FPC}@{$endif}JsEnumHumanoidCb, False);",
            "    _oldHumanoid := FFoundHumanoid;",
            "    FFoundHumanoid := nil;",
            "  end;",
            "  if (FScene = nil) and (_oldHumanoid <> nil) and (_oldHumanoid.Scene is TCastleSceneCore) then",
            "    FScene := TCastleSceneCore(_oldHumanoid.Scene);",
            "  if _oldHumanoid <> nil then",
            "  begin",
            "    _oldHumanoid.KeepExistingBegin;",
            "    SetLength(_pfList, _oldHumanoid.ParentFieldsCount);",
            "    for _pIdx := 0 to _oldHumanoid.ParentFieldsCount - 1 do",
            "      _pfList[_pIdx] := _oldHumanoid.ParentFields[_pIdx];",
            "    for _pIdx := 0 to High(_pfList) do",
            "    begin",
            "      _pf := _pfList[_pIdx];",
            "      if _pf = nil then Continue;",
            "      if _pf is TSFNode then",
            "        TSFNode(_pf).Value := _newHumanoid",
            "      else if _pf is TMFNode then",
            "      begin",
            "        _mf := TMFNode(_pf);",
            "        SetLength(_snap, _mf.Count);",
            "        for _sIdx := 0 to _mf.Count - 1 do",
            "        begin",
            "          _snap[_sIdx] := _mf[_sIdx];",
            "          if _snap[_sIdx] <> nil then",
            "            _snap[_sIdx].KeepExistingBegin;",
            "        end;",
            "        _mf.Clear;",
            "        for _sIdx := 0 to High(_snap) do",
            "        begin",
            "          if _snap[_sIdx] = _oldHumanoid then",
            "            _mf.Add(_newHumanoid)",
            "          else",
            "            _mf.Add(_snap[_sIdx]);",
            "        end;",
            "        for _sIdx := 0 to High(_snap) do",
            "          if _snap[_sIdx] <> nil then",
            "            _snap[_sIdx].KeepExistingEnd;",
            "        SetLength(_snap, 0);",
            "      end;",
            "    end;",
            "    SetLength(_pfList, 0);",
            "  end",
            "  else if (FScene <> nil) and (FScene.RootNode <> nil) then",
            "    FScene.RootNode.AddChildren(_newHumanoid);",
            "  Fhumanoid := _newHumanoid;",
            "  if FScriptNode <> nil then",
            "  begin",
            "    _foe := FScriptNode.FieldOrEvent('humanoid');",
            "    if _foe is TSFNode then",
            "      TSFNode(_foe).Value := _newHumanoid;",
            "  end;",
            "  SetLength(FImportNamedNodes, 0);",
            "  _newHumanoid.EnumerateNodes(TX3DNode, {$ifdef FPC}@{$endif}JsEnumNamedNodeCb, False);",
            ...hasJoints ? [
              "  SetLength(Fjoints, _n);",
              "  for _i := 0 to _n - 1 do",
              "    Fjoints[_i] := FEnumJoints[_i];"
            ] : [],
            `  SetLength(${namesTarget}, _n);`,
            "  for _i := 0 to _n - 1 do",
            "  begin",
            "    _jName := SysUtils.Trim(GetNodeString(FEnumJoints[_i], 'name'));",
            "    if _jName = '' then",
            "      _jName := FEnumJoints[_i].X3DName;",
            "    if _jName = '' then",
            "      _jName := 'joint_' + IntToStr(_i);",
            `    ${namesTarget}[_i] := _jName;`,
            "  end;",
            "  SetLength(_localParentOf, _n);",
            "  SetLength(_localNKids, _n);",
            "  SetLength(_lastChild, _n);",
            ...hasParentOf ? ["  SetLength(FparentOf, _n);"] : [],
            ...hasParentName ? ["  SetLength(FparentName, _n);"] : [],
            ...hasSide ? ["  SetLength(Fside, _n);"] : [],
            ...hasFirstChild ? ["  SetLength(FfirstChild, _n);"] : [],
            ...hasNKids ? ["  SetLength(FnKids, _n);"] : [],
            ...hasPrevSib ? ["  SetLength(FprevSib, _n);"] : [],
            ...hasNextSib ? ["  SetLength(FnextSib, _n);"] : [],
            "  for _i := 0 to _n - 1 do",
            "  begin",
            "    _localNKids[_i] := 0;",
            "    _lastChild[_i] := -1;",
            ...hasFirstChild ? ["    FfirstChild[_i] := -1;"] : [],
            ...hasNKids ? ["    FnKids[_i] := 0;"] : [],
            ...hasPrevSib ? ["    FprevSib[_i] := -1;"] : [],
            ...hasNextSib ? ["    FnextSib[_i] := -1;"] : [],
            "    _p := FindParentJointIdx(FEnumJoints[_i], 0);",
            "    if _p = _i then _p := -1;",
            "    _localParentOf[_i] := _p;",
            ...hasParentOf ? ["    FparentOf[_i] := _p;"] : [],
            ...hasParentName ? [
              "    if _p >= 0 then",
              `      FparentName[_i] := ${namesTarget}[_p]`,
              "    else",
              "      FparentName[_i] := '';"
            ] : [],
            ...hasSide ? [
              `    if Pos('l_', ${namesTarget}[_i]) = 1 then`,
              "      Fside[_i] := 0",
              `    else if Pos('r_', ${namesTarget}[_i]) = 1 then`,
              "      Fside[_i] := 1",
              "    else",
              "      Fside[_i] := 2;"
            ] : [],
            "  end;",
            "  for _i := 0 to _n - 1 do",
            "  begin",
            "    _p := _localParentOf[_i];",
            "    if _p >= 0 then",
            "    begin",
            "      Inc(_localNKids[_p]);",
            ...hasNKids ? ["      FnKids[_p] := _localNKids[_p];"] : [],
            "      if _lastChild[_p] < 0 then",
            "      begin",
            ...hasFirstChild ? ["        FfirstChild[_p] := _i;"] : [],
            "      end",
            "      else",
            "      begin",
            ...hasNextSib ? ["        FnextSib[_lastChild[_p]] := _i;"] : [],
            ...hasPrevSib ? ["        FprevSib[_i] := _lastChild[_p];"] : [],
            "      end;",
            "      _lastChild[_p] := _i;",
            "    end;",
            "  end;",
            "  SetLength(_lastChild, 0);",
            ...hasDepthOf ? [
              "  SetLength(FdepthOf, _n);",
              "  for _i := 0 to _n - 1 do",
              "  begin",
              "    _d := 0;",
              "    _p := _localParentOf[_i];",
              "    while (_p >= 0) and (_d < _n) do",
              "    begin",
              "      Inc(_d);",
              "      _p := _localParentOf[_p];",
              "    end;",
              "    FdepthOf[_i] := _d;",
              "  end;"
            ] : [],
            "  SetLength(_localParentOf, 0);",
            ...hasAng && hasEulerOf ? [
              "  SetLength(Fang, _n);",
              "  SetLength(_rotArr, 4);",
              "  for _i := 0 to _n - 1 do",
              "  begin",
              "    _rot4 := GetNodeVec4(FEnumJoints[_i], 'rotation');",
              "    _rotArr[0] := _rot4.X;",
              "    _rotArr[1] := _rot4.Y;",
              "    _rotArr[2] := _rot4.Z;",
              "    _rotArr[3] := _rot4.W;",
              "    Fang[_i] := EulerOf(_rotArr, Time);",
              "  end;"
            ] : hasAng ? [
              "  SetLength(Fang, _n);",
              "  for _i := 0 to _n - 1 do",
              "  begin",
              "    SetLength(Fang[_i], 3);",
              "    Fang[_i][0] := 0; Fang[_i][1] := 0; Fang[_i][2] := 0;",
              "  end;"
            ] : [],
            ...hasMats ? ["  SetLength(Fmats, _n);"] : [],
            ...hasLmats ? ["  SetLength(Flmats, _n);"] : [],
            ...hasLnames ? ["  SetLength(Flnames, _n);"] : [],
            ...hasLmatOf ? ["  SetLength(FlmatOf, 0);"] : [],
            ...hasJxf ? ["  SetLength(Fjxf, _n);"] : [],
            ...hasMats || hasLmats || hasLnames || hasLmatOf || hasJxf ? [
              "  for _i := 0 to _n - 1 do",
              "  begin",
              ...hasMats ? [
                `    _matNode := JsStrNodeMapGet(FImportNamedNodes, 'm_' + ${namesTarget}[_i]);`,
                "    Fmats[_i] := _matNode;"
              ] : [],
              ...hasLmats || hasLmatOf ? [
                `    _lmatNode := JsStrNodeMapGet(FImportNamedNodes, 'lm_' + ${namesTarget}[_i]);`,
                ...hasLmats ? ["    Flmats[_i] := _lmatNode;"] : [],
                ...hasLnames ? [`    Flnames[_i] := ${namesTarget}[_i];`] : [],
                ...hasLmatOf ? [`    JsStrNodeMapSet(FlmatOf, ${namesTarget}[_i], _lmatNode);`] : []
              ] : hasLnames ? [
                `    Flnames[_i] := ${namesTarget}[_i];`
              ] : [],
              ...hasJxf ? [
                `    _jxfNode := JsStrNodeMapGet(FImportNamedNodes, 'jx_' + ${namesTarget}[_i]);`,
                "    Fjxf[_i] := _jxfNode;"
              ] : [],
              "  end;"
            ] : [],
            ...hasLcStart ? ["  FlcStart := nil;"] : [],
            ...hasLcoords ? [
              "  _totalLines := 0;",
              "  for _i := 0 to _n - 1 do",
              "    if _localNKids[_i] > 1 then",
              "      Inc(_totalLines, _localNKids[_i])",
              "    else",
              "      Inc(_totalLines);",
              "  SetLength(Flcoords, _totalLines);",
              "  _linePos := 0;",
              "  for _i := 0 to _n - 1 do",
              "  begin",
              "    _k := _localNKids[_i];",
              "    if _k < 1 then _k := 1;",
              "    for _m := 0 to _k - 1 do",
              "    begin",
              `      _lcNode := JsStrNodeMapGet(FImportNamedNodes, 'lc_' + ${namesTarget}[_i] + '_' + IntToStr(_m));`,
              "      Flcoords[_linePos] := _lcNode;",
              "      Inc(_linePos);",
              "    end;",
              "  end;"
            ] : [],
            "  SetLength(_localNKids, 0);",
            ...hasJoints ? ["  SyncScriptMF('joints', Fjoints);"] : [],
            ...hasMats ? ["  SyncScriptMF('mats', Fmats);"] : [],
            ...hasLmats ? ["  SyncScriptMF('lmats', Flmats);"] : [],
            ...hasJxf ? ["  SyncScriptMF('jxf', Fjxf);"] : [],
            ...hasLcoords ? ["  SyncScriptMF('lcoords', Flcoords);"] : [],
            "  SetLength(FEnumSensors, 0);",
            "  _newHumanoid.EnumerateNodes(TTouchSensorNode, {$ifdef FPC}@{$endif}JsEnumTouchSensorCb, False);",
            "  for _sIdx := 0 to High(FEnumSensors) do",
            "  begin",
            "    _j := FindParentJointIdx(FEnumSensors[_sIdx], 0);",
            "    if (_j < 0) and (Pos('ts_', FEnumSensors[_sIdx].X3DName) = 1) then",
            "    begin",
            "      _tsName := Copy(FEnumSensors[_sIdx].X3DName, 4, Length(FEnumSensors[_sIdx].X3DName) - 3);",
            `      _j := JsArrayIndexOf(${namesTarget}, _tsName);`,
            "    end;",
            "    if _j >= 0 then",
            "    begin",
            "      _tsIdx := Length(FImportTouchSensors);",
            "      SetLength(FImportTouchSensors, _tsIdx + 1);",
            "      SetLength(FImportTouchJointIdx, _tsIdx + 1);",
            "      FImportTouchSensors[_tsIdx] := FEnumSensors[_sIdx];",
            "      FImportTouchJointIdx[_tsIdx] := _j;",
            "      if FEnumSensors[_sIdx].EventTouchTime <> nil then",
            "        FEnumSensors[_sIdx].EventTouchTime.AddNotification({$ifdef FPC}@{$endif}JsOnImportTouchTime);",
            "      if FEnumSensors[_sIdx].EventIsOver <> nil then",
            "        FEnumSensors[_sIdx].EventIsOver.AddNotification({$ifdef FPC}@{$endif}JsOnImportTouchIsOver);",
            "    end;",
            "  end;",
            "  if Length(FImportTouchSensors) = 0 then",
            "  begin",
            "    for _i := 0 to _n - 1 do",
            "    begin",
            "      for _k := 0 to FEnumJoints[_i].FdChildren.Count - 1 do",
            "      begin",
            "        _ch := FEnumJoints[_i].FdChildren[_k];",
            "        if _ch is THAnimSegmentNode then",
            "        begin",
            "          _hasSegTs := False;",
            "          for _m := 0 to THAnimSegmentNode(_ch).FdChildren.Count - 1 do",
            "            if THAnimSegmentNode(_ch).FdChildren[_m] is TTouchSensorNode then",
            "            begin",
            "              _hasSegTs := True;",
            "              Break;",
            "            end;",
            "          if not _hasSegTs then",
            "          begin",
            "            _newTs := TTouchSensorNode.Create;",
            `            _newTs.X3DName := 'ts_' + ${namesTarget}[_i];`,
            "            THAnimSegmentNode(_ch).FdChildren.Add(_newTs);",
            "            _tsIdx := Length(FImportTouchSensors);",
            "            SetLength(FImportTouchSensors, _tsIdx + 1);",
            "            SetLength(FImportTouchJointIdx, _tsIdx + 1);",
            "            FImportTouchSensors[_tsIdx] := _newTs;",
            "            FImportTouchJointIdx[_tsIdx] := _i;",
            "            if _newTs.EventTouchTime <> nil then",
            "              _newTs.EventTouchTime.AddNotification({$ifdef FPC}@{$endif}JsOnImportTouchTime);",
            "            if _newTs.EventIsOver <> nil then",
            "              _newTs.EventIsOver.AddNotification({$ifdef FPC}@{$endif}JsOnImportTouchIsOver);",
            "          end;",
            "        end;",
            "      end;",
            "    end;",
            "  end;",
            "  SetLength(FEnumSensors, 0);",
            "  SetLength(FEnumJoints, 0);",
            "  SetLength(FImportNamedNodes, 0);",
            "  if FScene <> nil then",
            "    FScene.ChangedAll;",
            "  if _oldHumanoid <> nil then",
            "  begin",
            "    _oldHumanoid.KeepExistingEnd;",
            "    FreeIfUnusedAndNil(_oldHumanoid);",
            "  end;",
            ...hasOrigT && hasGetT ? ["  ForigT := GetT(Time);"] : [],
            ...hasSyncT ? ["  SyncT(Time);"] : [],
            ...hasSelect ? [
              "  if _prevSelName <> '' then",
              "  begin",
              `    _newSelIdx := JsArrayIndexOf(${namesTarget}, _prevSelName);`,
              "    if _newSelIdx >= 0 then",
              "      Select(_newSelIdx, Time)",
              ...hasShowLabel ? [
                "    else",
                "      ShowLabel(Time);"
              ] : [";"],
              "  end" + (hasShowLabel ? "" : ";"),
              ...hasShowLabel ? [
                "  else",
                "    ShowLabel(Time);"
              ] : []
            ] : hasShowLabel ? [
              "  ShowLabel(Time);"
            ] : [],
            ...emitIO(`'replaced humanoid (' + IntToStr(_n) + ' joints) from ' + ${pFname}`)
          );
        } else if (fnName === "a11yInit") {
          bodyLines.length = 0;
          localVarLines.length = 0;
          localVarLines.push("  _i, _d, _p: Integer;");
          bodyLines.push(
            "  SetLength(FdepthOf, Length(Fnames));",
            "  for _i := 0 to High(Fnames) do",
            "  begin",
            "    _d := 0;",
            "    _p := FparentOf[_i];",
            "    while _p >= 0 do",
            "    begin",
            "      Inc(_d);",
            "      _p := FparentOf[_p];",
            "    end;",
            "    FdepthOf[_i] := _d;",
            "  end;",
            "  Fa11yReady := True;",
            "  A11ySync(Time);",
            "  ShowStatus(Time);",
            "  Say('Accessibility on. Press H for keyboard help. Press any key or click once to enable sound.', Time);"
          );
        }
        const implHeader = declRetType ? `function ${className}.${mName}(${sigParams.join("; ")}): ${declRetType};` : `procedure ${className}.${mName}(${sigParams.join("; ")});`;
        methodImpls.push(
          implHeader,
          ...localVarLines.length > 0 ? ["var", ...localVarLines] : [],
          ...nestedLines,
          "begin",
          ...bodyLines,
          "end;",
          ""
        );
      }
    }
    activeSkippedBrowserVars = skippedBrowserVars;
    activeEventParams = /* @__PURE__ */ new Set();
    activeNestedReturnTypes.clear();
    activeNestedFnParams.clear();
  }
  const { sendHelperDefs, globalHelperTypes, vectorComponentDecls, vectorComponentImpls } = buildPortableHelpers({
    className,
    createNodeNames,
    mfDeclTypeMap
  });
  const audioBundle = buildAudioSpeechTimerHelpers(className, {
    includeConsumeStub: !functions.has("consume"),
    hasSay: functions.has("say")
  });
  const typeAliasDecls = [];
  typeAliasDecls.push(...audioBundle.typeDecls);
  classFields.push(...audioBundle.fieldDecls);
  const helperDecls = [];
  const helperImpls = [];
  helperDecls.push(...audioBundle.methodDecls);
  helperImpls.push(...audioBundle.methodImpls);
  if (hasHumanoidReplace) {
    helperDecls.push(
      "procedure JsEnumHumanoidCb(Node: TX3DNode);",
      "procedure JsEnumJointCb(Node: TX3DNode);",
      "procedure JsEnumNamedNodeCb(Node: TX3DNode);",
      "procedure JsEnumTouchSensorCb(Node: TX3DNode);",
      "procedure JsDetachImportSensorHandlers;",
      "procedure JsOnImportTouchTime(const Event: TX3DEvent; const Value: TX3DField; const Time: TX3DTime);",
      "procedure JsOnImportTouchIsOver(const Event: TX3DEvent; const Value: TX3DField; const Time: TX3DTime);"
    );
    helperImpls.push(
      `procedure ${className}.JsEnumHumanoidCb(Node: TX3DNode);`,
      "begin",
      "  if (FFoundHumanoid = nil) and (Node is THAnimHumanoidNode) then",
      "    FFoundHumanoid := THAnimHumanoidNode(Node);",
      "end;",
      "",
      `procedure ${className}.JsEnumJointCb(Node: TX3DNode);`,
      "var",
      "  _i, _n: Integer;",
      "begin",
      "  if not (Node is THAnimJointNode) then Exit;",
      "  if (Node.X3DName = '') and (SysUtils.Trim(GetNodeString(Node, 'name')) = '') then Exit;",
      "  for _i := 0 to High(FEnumJoints) do",
      "    if FEnumJoints[_i] = THAnimJointNode(Node) then Exit;",
      "  _n := Length(FEnumJoints);",
      "  SetLength(FEnumJoints, _n + 1);",
      "  FEnumJoints[_n] := THAnimJointNode(Node);",
      "end;",
      "",
      `procedure ${className}.JsEnumNamedNodeCb(Node: TX3DNode);`,
      "begin",
      "  if (Node <> nil) and (Node.X3DName <> '') then",
      "    JsStrNodeMapSet(FImportNamedNodes, Node.X3DName, Node);",
      "end;",
      "",
      `procedure ${className}.JsEnumTouchSensorCb(Node: TX3DNode);`,
      "var",
      "  _i, _n: Integer;",
      "begin",
      "  if not (Node is TTouchSensorNode) then Exit;",
      "  for _i := 0 to High(FEnumSensors) do",
      "    if FEnumSensors[_i] = TTouchSensorNode(Node) then Exit;",
      "  _n := Length(FEnumSensors);",
      "  SetLength(FEnumSensors, _n + 1);",
      "  FEnumSensors[_n] := TTouchSensorNode(Node);",
      "end;",
      "",
      `procedure ${className}.JsDetachImportSensorHandlers;`,
      "var",
      "  _i: Integer;",
      "begin",
      "  for _i := 0 to High(FImportTouchSensors) do",
      "  begin",
      "    if FImportTouchSensors[_i] <> nil then",
      "    begin",
      "      if FImportTouchSensors[_i].EventTouchTime <> nil then",
      "        FImportTouchSensors[_i].EventTouchTime.RemoveNotification({$ifdef FPC}@{$endif}JsOnImportTouchTime);",
      "      if FImportTouchSensors[_i].EventIsOver <> nil then",
      "        FImportTouchSensors[_i].EventIsOver.RemoveNotification({$ifdef FPC}@{$endif}JsOnImportTouchIsOver);",
      "    end;",
      "  end;",
      "  SetLength(FImportTouchSensors, 0);",
      "  SetLength(FImportTouchJointIdx, 0);",
      "end;",
      "",
      `procedure ${className}.JsOnImportTouchTime(const Event: TX3DEvent; const Value: TX3DField; const Time: TX3DTime);`,
      "var",
      "  _i: Integer;",
      "begin",
      "  if Event = nil then Exit;",
      "  for _i := 0 to High(FImportTouchSensors) do",
      "  begin",
      "    if FImportTouchSensors[_i] = Event.ParentNode then",
      "    begin",
      "      try",
      ...functions.has("toggle") ? ["        Toggle(FImportTouchJointIdx[_i], Time);"] : [],
      "      except",
      "      end;",
      "      Exit;",
      "    end;",
      "  end;",
      "end;",
      "",
      `procedure ${className}.JsOnImportTouchIsOver(const Event: TX3DEvent; const Value: TX3DField; const Time: TX3DTime);`,
      "var",
      "  _i: Integer;",
      "begin",
      "  if (Event = nil) or not (Value is TSFBool) then Exit;",
      "  for _i := 0 to High(FImportTouchSensors) do",
      "  begin",
      "    if FImportTouchSensors[_i] = Event.ParentNode then",
      "    begin",
      "      try",
      ...functions.has("overJoint") ? ["        OverJoint(FImportTouchJointIdx[_i], TSFBool(Value).Value, Time);"] : [],
      "      except",
      "      end;",
      "      Exit;",
      "    end;",
      "  end;",
      "end;",
      ""
    );
  }
  for (const helperName of usedSendHelpers) {
    const def = sendHelperDefs[helperName];
    if (def) {
      if (def.usesArrayType) usedArrayTypes.add(def.usesArrayType);
      helperDecls.push(def.decl);
      helperImpls.push(...def.impl);
    }
  }
  const recordDecls = [];
  const recordList = Array.from(recordDefsByName.values());
  for (let ri = recordList.length - 1; ri >= 0; ri--) {
    const def = recordList[ri];
    if (!usedRecordTypes.has(def.name)) continue;
    for (const rf of def.fields) {
      if (recordDefsByName.has(rf.rawType)) usedRecordTypes.add(rf.rawType);
    }
  }
  for (const def of recordList) {
    if (!usedRecordTypes.has(def.name)) continue;
    for (const rf of def.fields) toPascalDeclType(rf.rawType);
  }
  const sortedArrayTypes = Array.from(usedArrayTypes).sort((a, b) => {
    const a2 = a.startsWith("array of array") ? 1 : 0;
    const b2 = b.startsWith("array of array") ? 1 : 0;
    return a2 - b2;
  });
  for (const arrType of sortedArrayTypes) {
    if (arrType === "array of array of Single") {
      typeAliasDecls.push(`${mfDeclTypeMap[arrType]} = array of ${mfDeclTypeMap["array of Single"]};`);
    } else if (arrType === "array of array of Int32") {
      typeAliasDecls.push(`${mfDeclTypeMap[arrType]} = array of ${mfDeclTypeMap["array of Int32"]};`);
    } else if (arrType === "array of array of String") {
      typeAliasDecls.push(`${mfDeclTypeMap[arrType]} = array of ${mfDeclTypeMap["array of String"]};`);
    } else {
      typeAliasDecls.push(`${mfDeclTypeMap[arrType]} = ${arrType};`);
    }
  }
  const globalMapImpls = [];
  for (const mapKey of usedGlobalMapTypes) {
    const def = globalHelperTypes[mapKey];
    if (def) {
      typeAliasDecls.push(...def.typeDecl);
      globalMapImpls.push(...def.impl);
    }
  }
  for (const def of recordList) {
    if (!usedRecordTypes.has(def.name)) continue;
    recordDecls.push(def.name + " = record");
    for (const rf of def.fields) {
      recordDecls.push(`  ${rf.fieldName}: ${toPascalDeclType(rf.rawType)};`);
    }
    recordDecls.push("end;");
    if (usedRecordCtors.has(def.name)) {
      const ctorParams = def.fields.map((rf) => `const A_${rf.fieldName}: ${toPascalDeclType(rf.rawType)}`).join("; ");
      helperDecls.push(`function ${def.ctorName}(${ctorParams}): ${def.name};`);
      helperImpls.push(
        `function ${className}.${def.ctorName}(${ctorParams}): ${def.name};`,
        "begin",
        ...def.fields.map((rf) => `  Result.${rf.fieldName} := A_${rf.fieldName};`),
        "end;",
        ""
      );
    }
  }
  const needsSceneField = usesSceneNames || hasHumanoidReplace;
  if (needsSceneField) {
    classFields.push("FScene: TCastleSceneCore;");
    ctorLines.push("FScene := nil;");
    detachLines.push("FScene := nil;");
  }
  if (usesSceneNames) {
    classFields.push("FNamedKeys: array of String;", "FNamedNodes: array of TX3DNode;");
  }
  if (Array.from(usedSendHelpers).some((h) => h.startsWith("JsDom"))) usesDom = true;
  let inputDecls = [];
  let inputImpls = [];
  let inputRecordDecl = [];
  if (usesInputEvents) {
    const R = className + "_InputEvent";
    inputRecordDecl = [
      `${R} = record`,
      "  EventType, Key, Code, PointerType: String;",
      "  KeyCode, Button, Buttons, DeltaMode, PointerId: Integer;",
      "  Shift, Alt, Ctrl, Meta, Repeated: Boolean;",
      "  ClientX, ClientY, MovementX, MovementY, DeltaX, DeltaY: Single;",
      "end;"
    ];
    classFields.push("FJsEventHandled: Boolean;");
    const callsFor = (list) => list.map((l) => {
      const m = methodNames.get(l.fnName);
      const fn = functions.get(l.fnName);
      const callArgs = fn && fn.params.length > 0 ? "Ev, Time" : "Time";
      const aliasMap = {
        pointerdown: "mousedown",
        touchstart: "mousedown",
        pointerup: "mouseup",
        touchend: "mouseup",
        touchcancel: "mouseup",
        pointermove: "mousemove",
        touchmove: "mousemove",
        mousewheel: "wheel"
      };
      const alias = aliasMap[l.evType] || l.evType;
      if (l.evType === "keypress") {
        return `  if (Ev.EventType = 'keydown') and (Length(Ev.Key) = 1) then ${m}(${callArgs});`;
      }
      return `  if Ev.EventType = ${escapePascalString(alias)} then ${m}(${callArgs});`;
    });
    const hasKey = inputListeners.some((l) => l.evType.startsWith("key"));
    inputDecls = [
      `function DispatchInputEvent(var Ev: ${R}): Boolean;`,
      "function HandleInputPress(const Event: TInputPressRelease; const ContainerHeight: Single): Boolean;",
      "function HandleInputRelease(const Event: TInputPressRelease; const ContainerHeight: Single): Boolean;",
      "function HandleInputMotion(const Event: TInputMotion; const ContainerHeight: Single): Boolean;",
      "function JsKeyName(const K: TKey; const KS: String): String;",
      "function JsKeyCode(const K: TKey; const KS: String): String;",
      ...hasKey ? ["function HandleKeyDown(const AKey: String; const AShift, AAlt, ACtrl: Boolean; const AKeyCode: Integer): Boolean;"] : []
    ];
    const fillPress = (typeKey, typeBtn, typeWheel) => [
      "  Ev.Shift := mkShift in Event.ModifiersDown;",
      "  Ev.Alt := mkAlt in Event.ModifiersDown;",
      "  Ev.Ctrl := mkCtrl in Event.ModifiersDown;",
      "  Ev.ClientX := Event.Position.X;",
      "  Ev.ClientY := ContainerHeight - Event.Position.Y;",
      "  case Event.EventType of",
      "    itKey:",
      "      begin",
      `        Ev.EventType := ${typeKey};`,
      "        Ev.Key := JsKeyName(Event.Key, Event.KeyString);",
      "        Ev.Code := JsKeyCode(Event.Key, Event.KeyString);",
      "        Ev.KeyCode := Ord(Event.Key);",
      "        Ev.Repeated := Event.KeyRepeated;",
      "      end;",
      "    itMouseButton:",
      "      begin",
      `        Ev.EventType := ${typeBtn};`,
      "        Ev.Button := Ord(Event.MouseButton);",
      "        Ev.Buttons := 1 shl Ord(Event.MouseButton);",
      "        Ev.PointerId := Event.FingerIndex;",
      "      end;",
      "    itMouseWheel:",
      "      begin",
      `        Ev.EventType := ${typeWheel};`,
      "        if Event.MouseWheelVertical then Ev.DeltaY := -Event.MouseWheelScroll * 100",
      "        else Ev.DeltaX := -Event.MouseWheelScroll * 100;",
      "      end;",
      "    else Exit;",
      "  end;"
    ];
    inputImpls = [
      `function ${className}.DispatchInputEvent(var Ev: ${R}): Boolean;`,
      "var",
      "  Time: TX3DTime;",
      "begin",
      "  FJsEventHandled := False;",
      "  Time := TX3DTime.Oldest;",
      ...callsFor(inputListeners),
      "  Result := FJsEventHandled;",
      "end;",
      "",
      `function ${className}.HandleInputPress(const Event: TInputPressRelease; const ContainerHeight: Single): Boolean;`,
      "var",
      `  Ev: ${R};`,
      "begin",
      "  Result := False;",
      "  FillChar(Ev, SizeOf(Ev), 0);",
      ...fillPress("'keydown'", "'mousedown'", "'wheel'"),
      "  Result := DispatchInputEvent(Ev);",
      "  if Result and (Event.EventType = itKey) and (Ev.Key <> 'Escape') then",
      "  begin",
      functions.has("typingKey") ? "    if (FactiveIn >= 0) or (FactiveT >= 0) then Result := False;" : "",
      "  end;",
      "end;",
      "",
      `function ${className}.HandleInputRelease(const Event: TInputPressRelease; const ContainerHeight: Single): Boolean;`,
      "var",
      `  Ev: ${R};`,
      "begin",
      "  Result := False;",
      "  FillChar(Ev, SizeOf(Ev), 0);",
      ...fillPress("'keyup'", "'mouseup'", "'wheel'"),
      "  Result := DispatchInputEvent(Ev);",
      "  if Ev.EventType = 'mouseup' then",
      "  begin",
      "    Ev.EventType := 'click';",
      "    if DispatchInputEvent(Ev) then Result := True;",
      "  end;",
      "end;",
      "",
      `function ${className}.HandleInputMotion(const Event: TInputMotion; const ContainerHeight: Single): Boolean;`,
      "var",
      `  Ev: ${R};`,
      "  B: TCastleMouseButton;",
      "begin",
      "  FillChar(Ev, SizeOf(Ev), 0);",
      "  Ev.EventType := 'mousemove';",
      "  Ev.ClientX := Event.Position.X;",
      "  Ev.ClientY := ContainerHeight - Event.Position.Y;",
      "  Ev.MovementX := Event.Delta.X;",
      "  Ev.MovementY := -Event.Delta.Y;",
      "  Ev.PointerId := Event.FingerIndex;",
      "  for B := Low(TCastleMouseButton) to High(TCastleMouseButton) do",
      "    if B in Event.Pressed then Ev.Buttons := Ev.Buttons or (1 shl Ord(B));",
      "  Result := DispatchInputEvent(Ev);",
      "end;",
      "",
      "function " + className + ".JsKeyName(const K: TKey; const KS: String): String;",
      "begin",
      "  case K of",
      "    keyArrowUp: Result := 'ArrowUp';",
      "    keyArrowDown: Result := 'ArrowDown';",
      "    keyArrowLeft: Result := 'ArrowLeft';",
      "    keyArrowRight: Result := 'ArrowRight';",
      "    keyEnter: Result := 'Enter';",
      "    keyEscape: Result := 'Escape';",
      "    keyBackSpace: Result := 'Backspace';",
      "    keyTab: Result := 'Tab';",
      "    keyDelete: Result := 'Delete';",
      "    keyInsert: Result := 'Insert';",
      "    keyHome: Result := 'Home';",
      "    keyEnd: Result := 'End';",
      "    keyPageUp: Result := 'PageUp';",
      "    keyPageDown: Result := 'PageDown';",
      "    keyShift: Result := 'Shift';",
      "    keyCtrl: Result := 'Control';",
      "    keyAlt: Result := 'Alt';",
      "    keySpace: Result := ' ';",
      "    key0..key9: Result := Chr(Ord('0') + Ord(K) - Ord(key0));",
      "    keyA..keyZ:",
      "      begin",
      "        if Length(KS) = 1 then Result := KS",
      "        else Result := Chr(Ord('a') + Ord(K) - Ord(keyA));",
      "      end;",
      "    keyF1..keyF12: Result := 'F' + IntToStr(Ord(K) - Ord(keyF1) + 1);",
      "    else",
      "      if Length(KS) > 0 then Result := KS else Result := KeyToStr(K);",
      "  end;",
      "end;",
      "",
      "function " + className + ".JsKeyCode(const K: TKey; const KS: String): String;",
      "begin",
      "  if (K >= keyA) and (K <= keyZ) then Result := 'Key' + Chr(Ord('A') + Ord(K) - Ord(keyA))",
      "  else if (K >= key0) and (K <= key9) then Result := 'Digit' + Chr(Ord('0') + Ord(K) - Ord(key0))",
      "  else if K = keySpace then Result := 'Space'",
      "  else Result := JsKeyName(K, KS);",
      "end;",
      ""
    ];
    if (hasKey) {
      inputImpls.push(
        `function ${className}.HandleKeyDown(const AKey: String; const AShift, AAlt, ACtrl: Boolean; const AKeyCode: Integer): Boolean;`,
        "var",
        `  Ev: ${R};`,
        "  NormKey: String;",
        "begin",
        "  NormKey := AKey;",
        "  if (NormKey = 'Return') or (NormKey = 'Enter') then NormKey := 'Enter'",
        "  else if (NormKey = 'BackSpace') or (NormKey = 'Backspace') then NormKey := 'Backspace'",
        "  else if (NormKey = 'Space') or (NormKey = 'space') then NormKey := ' '",
        "  else if (NormKey = 'Del') or (NormKey = 'Delete') then NormKey := 'Delete'",
        "  else if (NormKey = 'Up') or (NormKey = 'ArrowUp') then NormKey := 'ArrowUp'",
        "  else if (NormKey = 'Down') or (NormKey = 'ArrowDown') then NormKey := 'ArrowDown'",
        "  else if (NormKey = 'Left') or (NormKey = 'ArrowLeft') then NormKey := 'ArrowLeft'",
        "  else if (NormKey = 'Right') or (NormKey = 'ArrowRight') then NormKey := 'ArrowRight'",
        "  else if (NormKey = 'Page Up') or (NormKey = 'PageUp') then NormKey := 'PageUp'",
        "  else if (NormKey = 'Page Down') or (NormKey = 'PageDown') then NormKey := 'PageDown'",
        "  else if (NormKey = 'Esc') or (NormKey = 'Escape') then NormKey := 'Escape';",
        "  FillChar(Ev, SizeOf(Ev), 0);",
        "  Ev.EventType := 'keydown';",
        "  Ev.Key := NormKey;",
        "  Ev.Code := NormKey;",
        "  Ev.KeyCode := AKeyCode;",
        "  Ev.Shift := AShift;",
        "  Ev.Alt := AAlt;",
        "  Ev.Ctrl := ACtrl;",
        "  Result := DispatchInputEvent(Ev);",
        "end;",
        ""
      );
    }
  }
  if (usesDom) {
    classFields.push("FJsDomDocs: array of TXMLDocument;");
    dtorLines.push("JsDomFreeAll;");
    if (!helperDecls.some((d) => d.startsWith("procedure JsDomFreeAll"))) {
      const freeDef = sendHelperDefs["JsDomFreeAll"];
      helperDecls.push(freeDef.decl);
      helperImpls.push(...freeDef.impl);
    }
  }
  ctorLines.unshift("  FMasterGain := 0.6;", "  FNextTimerId := 1;");
  dtorLines.push(
    "  SetLength(FTimers, 0);",
    "  {$ifdef MSWINDOWS}",
    "  FSapiVoice := Unassigned;",
    "  {$endif}"
  );
  detachLines.push("  SetLength(FTimers, 0);");
  const jsObjectDecls = [];
  if (jsObj.arrays.size) {
    const T = className + "_JsObject";
    jsObjectDecls.push(`${T} = class`, ...Array.from(jsObj.fields, ([k, t]) => `  ${sanitizeId(k)}: ${t};`), "end;");
    classFields.push(`FJsOwned: array of ${T};`);
    helperDecls.push(`function NewJsObject: ${T};`);
    helperImpls.push(`function ${className}.NewJsObject: ${T};`, "begin", `  Result := ${T}.Create;`, "  SetLength(FJsOwned, Length(FJsOwned) + 1);", "  FJsOwned[High(FJsOwned)] := Result;", "end;", "");
    dtorLines.push("  while Length(FJsOwned) > 0 do", "  begin", "    FJsOwned[High(FJsOwned)].Free;", "    SetLength(FJsOwned, Length(FJsOwned) - 1);", "  end;");
    for (const prop of usedFindProps) {
      const f = `FindObjectBy_${sanitizeId(prop)}`;
      const sig = `(const A: array of ${T}; const V: ${jsObj.fields.get(prop)}): ${T};`;
      helperDecls.push(`function ${f}${sig}`);
      helperImpls.push(`function ${className}.${f}${sig}`, "var", "  _i: Integer;", "begin", "  Result := nil;", "  for _i := 0 to High(A) do", `    if A[_i].${sanitizeId(prop)} = V then`, "    begin", "      Result := A[_i];", "      Exit;", "    end;", "end;", "");
    }
  }
  if (usesRoutes) {
    const sig = "(const AFrom: TX3DNode; const AFromName: String; const ATo: TX3DNode; const AToName: String);";
    helperDecls.push("procedure X3DAddRoute" + sig, "procedure X3DDeleteRoute" + sig);
    helperImpls.push(`procedure ${className}.X3DAddRoute${sig}`, "begin", "  X3DDeleteRoute(AFrom, AFromName, ATo, AToName);", "  AFrom.AddRoute(AFrom.AnyEvent(AFromName), ATo.AnyEvent(AToName));", "end;", "", `procedure ${className}.X3DDeleteRoute${sig}`, "var", "  _i: Integer;", "begin", "  for _i := AFrom.RoutesCount - 1 downto 0 do", "    if (AFrom.Routes[_i].SourceEvent = AFrom.AnyEvent(AFromName)) and", "       (AFrom.Routes[_i].DestinationEvent = ATo.AnyEvent(AToName)) then", "      AFrom.RemoveRoute(_i);", "end;", "");
  }
  const publicHelperDecls = helperDecls.filter((d) => /^(?:procedure Update\(|property )/.test(d));
  const privateHelperDecls = helperDecls.filter((d) => !/^(?:procedure Update\(|property )/.test(d));
  const classInterface = [
    ...typeAliasDecls,
    ...recordDecls,
    ...jsObjectDecls,
    ...inputRecordDecl,
    `${className} = class`,
    "private",
    ...classFields.map((l) => "  " + l),
    "  procedure FlushOutputs(const Time: TX3DTime);",
    ...usesVectorComponentHelpers ? vectorComponentDecls.map((l) => "  " + l) : [],
    ...privateHelperDecls.map((l) => "  " + l),
    "public",
    `  constructor Create(${bindParams.join("; ")});`,
    `  class function CreateForNode(const AScriptNode: TScriptNode; const AHandlerPrefix: String): ${className};`,
    "  destructor Destroy; override;",
    "  procedure Detach;",
    "  procedure RegisterHandlers(const Scene: TCastleSceneCore);",
    "  property Initialized: Boolean read FScriptInitialized;",
    ...inputDecls.map((l) => "  " + l),
    ...publicHelperDecls.map((l) => "  " + l),
    ...methodDecls.map((l) => "  " + l),
    "end;"
  ].join("\n");
  const ctorVars = [];
  for (const loopVar of topLevelLoopVars) ctorVars.push(`  ${sanitizeId(loopVar)}: Integer;`);
  if (ctorNeedsLoopIdx) ctorVars.push("  _i: Integer;");
  if (topInitNeedsTime) ctorVars.push("  Time: TX3DTime;");
  for (const [tn, tt] of topInitTemps.entries()) {
    ctorVars.push(`  ${tn}: ${toPascalDeclType(tt)};`);
  }
  const classImplementation = [
    ...usesVectorComponentHelpers ? vectorComponentImpls : [],
    ...globalMapImpls,
    `constructor ${className}.Create(${bindParams.join("; ")});`,
    ...ctorVars.length > 0 ? ["var", ...ctorVars] : [],
    "begin",
    "  inherited Create;",
    ...ctorLines.map((l) => "  " + l),
    ...bindAssigns,
    ...topInitNeedsTime ? ["  Time := TX3DTime.Oldest;"] : [],
    ...topInitLines,
    "end;",
    "",
    `class function ${className}.CreateForNode(const AScriptNode: TScriptNode; const AHandlerPrefix: String): ${className};`,
    "begin",
    `  Result := ${className}.Create(${nodeLookupArgs.join(", ")});`,
    "  Result.FScriptNode := AScriptNode;",
    "end;",
    "",
    `destructor ${className}.Destroy;`,
    "begin",
    ...dtorLines.map((l) => "  " + l),
    "  inherited Destroy;",
    "end;",
    "",
    ...inputImpls,
    `procedure ${className}.Detach;`,
    "begin",
    ...detachLines.map((l) => "  " + l),
    "end;",
    "",
    `procedure ${className}.FlushOutputs(const Time: TX3DTime);`,
    ...flushNeedsLoopIdx ? ["var", "  _i: Integer;"] : [],
    "begin",
    ...flushLines,
    "end;",
    "",
    ...helperImpls,
    `procedure ${className}.RegisterHandlers(const Scene: TCastleSceneCore);`,
    "begin",
    "  if Scene = nil then Exit;",
    "  Scene.ListenPressRelease := True;",
    ...needsSceneField ? ["  FScene := Scene;"] : [],
    ...registerLines,
    "end;",
    "",
    ...methodImpls
  ].join("\n");
  const usesX3DLoad = usedSendHelpers.has("NodeToXmlString") || hasHumanoidReplace;
  const usesFileDialogs = functions.has("saveText") || functions.has("importNow");
  const implUnitParts = [];
  if (usesX3DLoad) implUnitParts.push("X3DLoad");
  if (usesFileDialogs) implUnitParts.push("CastleWindow", "CastleUriUtils", "CastleFilesUtils");
  if (usesDom) implUnitParts.push("XMLRead", "XMLWrite", "CastleXmlUtils", "CastleStringUtils");
  const hasConditionalImplUses = implUnitParts.length > 0;
  const standaloneImplUsesLine = hasConditionalImplUses ? `uses ${implUnitParts.join(", ")}{$ifdef MSWINDOWS}, ComObj{$endif}{$if defined(ANDROID) or defined(IOS) or defined(CASTLE_IOS)}, CastleMessaging{$endif};` : [
    "{$if defined(MSWINDOWS) or defined(ANDROID) or defined(IOS) or defined(CASTLE_IOS)}",
    "uses",
    "  {$ifdef MSWINDOWS}ComObj{$endif}",
    "  {$if defined(ANDROID) or defined(IOS) or defined(CASTLE_IOS)}{$ifdef MSWINDOWS}, {$endif}CastleMessaging{$endif};",
    "{$endif}"
  ].join("\n");
  const pascalUnit = [
    `unit ${unitName};`,
    "",
    "{$ifdef FPC}{$mode objfpc}{$H+}{$endif}",
    "",
    "interface",
    "",
    "uses",
    "  Classes, SysUtils, Math, CastleVectors, CastleSceneCore, X3DFields, X3DNodes, X3DTime, CastleSoundEngine{$ifdef FPC}, Process{$endif}{$ifdef MSWINDOWS}, Variants{$endif}" + (usesDom ? ", DOM" : "") + (usesInputEvents ? ", CastleKeysMouse" : "") + ";",
    "",
    "type",
    classInterface.split("\n").map((l) => l ? "  " + l : "").join("\n"),
    "",
    "implementation",
    "",
    standaloneImplUsesLine,
    "",
    classImplementation,
    "end.",
    ""
  ].join("\n");
  const compiledUrl = "compiled:\n" + compiledEntries.join("\n");
  const portabilityChecks = auditPascalPortability(pascalUnit);
  return {
    unitName,
    className,
    scriptName,
    hasInitialize,
    handlerFnNames,
    compiledUrl,
    compiledEntries,
    fieldBindArgs,
    inferredFields: inferredFieldList,
    classInterface,
    classImplementation,
    pascalUnit,
    portabilityChecks,
    usesAudio: true,
    usesSpeech: true,
    usesTimers: true,
    usesDom,
    usesX3DLoad,
    usesFileDialogs,
    usesInputEvents,
    hasOnKey: inputListeners.some((l) => l.evType.startsWith("key")) || functions.has("onKey"),
    extraUses: ["Classes", "CastleSoundEngine"],
    domInterfaceUnits: usesDom ? ["DOM"] : [],
    domImplementationUnits: usesDom ? ["XMLRead", "XMLWrite", "CastleXmlUtils", "CastleStringUtils"] : []
  };
}

// src/lib/js2pas.ts
function convertECMAScriptToPascal(rawInput, options = {}) {
  const unwrapped = unwrapScriptInput(rawInput);
  const resolvedScriptName = options.scriptName || unwrapped.detectedScriptName || "GeneratedScript";
  const result = transpileECMAScriptToPascal(unwrapped.code, {
    ...options,
    scriptName: resolvedScriptName
  });
  const omitted = (result.pascalUnit.match(/\{ Browser\/DOM [^}]*omitted[^}]*\}/g) || []).length;
  if (omitted) console.warn(`JS2Pas: WARNING: ${omitted} statement(s) NOT converted in ${resolvedScriptName}; search the .pas for "Browser/DOM"`);
  return result;
}
var JS2Pas = class {
  constructor() {
    this.convert = convertECMAScriptToPascal;
  }
};
export {
  auditPascalPortability,
  convertECMAScriptToPascal,
  JS2Pas as default,
  transpileECMAScriptToPascal,
  unwrapScriptInput
};
