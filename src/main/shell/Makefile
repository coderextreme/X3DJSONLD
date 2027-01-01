# Put this in src/main/shell/ and run make from there (all paths are relative to it).
# Needs GNU make 3.81+.  File names containing spaces are not supported.
#
#   make                                   x3dj, .x3d.new, diffs and all translations
#   make java FILES='../data/a*.x3d'       one stage, wildcards allowed
#   make test -j4 FILES='../data/*.x3dj'   what x3djsonld.sh does

SHELL := /bin/bash

# ---- configuration (defaults from shell/classpath; override on the command line)
X3DJSONLD ?= $(HOME)/X3DJSONLD
ifneq (,$(filter Linux Darwin,$(shell uname)))
  SEP := :
  NODE ?= node
  JAVA_HOME_DIR ?= $(X3DJSONLD)/tools/graalvm
  JAVA  := $(JAVA_HOME_DIR)/bin/java
  JAVAC := $(JAVA_HOME_DIR)/bin/javac
  JRUBY_JAR ?= $(X3DJSONLD)/jruby-complete-10.1.3.1.jar
  CLOJURE_LEIN ?= lein
  VENVPY := ../python/venv/bin/python
else
  SEP := ;
  NODE ?= node.exe
  JAVA  ?= java
  JAVAC ?= javac
  JRUBY_JAR ?= $(X3DJSONLD)/jruby-complete-10.1.3.1.jar
  CLOJURE_LEIN ?= lein
  VENVPY := ../python/venv/Scripts/python.exe
endif
PYTHON ?= python3
export NODE_OPTIONS ?= --max-old-space-size=8192
export LEIN_BREAK_CONVENTION := true

JSAIL  := $(X3DJSONLD)/X3DJSAIL.4.0.full.jar
CPTXT  := $(X3DJSONLD)/cp.txt
CP     := .$(SEP)$(JSAIL)$(SEP)../../..$(SEP)../java$(SEP)$(X3DJSONLD)/target/X3DJSONLD-14.0-SNAPSHOT.jar
# recursive (=) so cp.txt is read only when a GraalVM recipe runs
GRAALCP = ../java$(SEP)$(JSAIL)$(SEP)$(shell cat '$(CPTXT)')
GRAALFLAGS := -Djdk.xml.totalEntitySizeLimit=50000000 -Djdk.xml.entityExpansionLimit=0 \
  -Xss1g -Xmx4g --enable-native-access=ALL-UNNAMED -Dpolyglot.engine.WarnInterpreterOnly=false \
  -Djavax.xml.parsers.SAXParserFactory=com.sun.org.apache.xerces.internal.jaxp.SAXParserFactoryImpl \
  -Djavax.xml.parsers.DocumentBuilderFactory=com.sun.org.apache.xerces.internal.jaxp.DocumentBuilderFactoryImpl
JFLAGS := -Xss1g -Xmx4g
STAMP  := .make

# ---- input files
# FILES may hold names or wildcards, relative (../data/...), ending .x3d or .x3dj
FILES ?= ../data/*.x3d ../data/*.x3dj
override INPUTS := $(foreach f,$(wildcard $(FILES)),\
  $(if $(findstring .new.,$f)$(findstring intermediate,$f),,$(filter %.x3d %.x3dj,$f)))
STEMS := $(sort $(basename $(INPUTS)))

# Same renaming convertJSON.js applies to output names
safe = $(shell printf '%s\n' '$(1)' | sed -E -e 's,^\.\./,,' -e 's/[- ]/_/g' \
         -e 's,^(.*/)([0-9].*|default|switch|for)$$,\1_\2,')

# ---- Node sources
N := ../node
J2S := $(N)/json2several.js
NODE_COMMON := $(addprefix $(N)/,json2several.js convertJSON.js loadValidateServer.js \
  X3DJSONLD.js DOMSerializer.js Script.js config.js mapToMethod.js mapToMethod2.js fieldTypes.js) \
  ../schema/x3d-4.1-JSONSchema.json

# language = serializer name : source file : output folder : extension
LANGS := DOM Java JavaDivided Python GraalPy GraalJS GraalJSNew TruffleRuby JRuby \
  Node ECMAScript VRMLScript Dart Gura C Cpp CppFunctionBody Quarter Pascal Go Clojure ClojureDivided
SRC_DOM := DOMSerializer
SRC_Java := JavaSerializer
SRC_JavaDivided := JavaDividedSerializer
SRC_Python := PythonSerializer
SRC_GraalPy := GraalPySerializer
SRC_GraalJS := JavaScriptSerializer
SRC_GraalJSNew := JavaScriptSerializerNew
SRC_TruffleRuby := TruffleRubySerializer
SRC_JRuby := JRubySerializer
SRC_Node := NodeSerializer
SRC_ECMAScript := ECMAScriptSerializer
SRC_VRMLScript := VRMLScriptSerializer
SRC_Dart := DartSerializer
SRC_Gura := GuraSerializer
SRC_C := CSerializer
SRC_Cpp := CppSerializer
SRC_CppFunctionBody := CppFunctionBodySerializer
SRC_Quarter := QuarterSerializer
SRC_Pascal := PascalSerializer JS2Pas
SRC_Go := GoSerializer
SRC_Clojure := ClojureSerializer
SRC_ClojureDivided := ClojureDividedSerializer

# output file for language $1 and safe stem $2
out_DOM = ../$2.x3d.new
out_Java = ../java/net/whole/$2.java
out_JavaDivided = ../java/net/divided/$2.java
out_Python = ../python/net/whole/$2.py
out_GraalPy = ../graalpy/net/whole/$2.py
out_GraalJS = ../graaljs/net/whole/$2.js
out_GraalJSNew = ../graaljs/net/remove/$2.js
out_TruffleRuby = ../truffleruby/net/whole/$2.rb
out_JRuby = ../jruby/net/whole/$2.rb
out_Node = ../node/net/whole/$2.js
out_ECMAScript = ../node/net/ecma/$2.mjs
out_VRMLScript = ../vrml/net/whole/$2.mjs
out_Dart = ../dart/net/whole/$2.dart
out_Gura = ../gura/net/whole/$2.ura
out_C = ../c/net/whole/$2.c
out_Cpp = ../cplusplus/net/whole/$2.cpp
out_CppFunctionBody = ../cplusplus/net/whole/$2.h
out_Quarter = ../quarter/net/whole/$2.cpp
out_Pascal = ../pascal/net/divided/$2.pas
out_Go = ../go/net/whole/$2.go
out_Clojure = ../clojure/net/whole/$2/$2.clj
out_ClojureDivided = ../clojure/net/divided/$2/$2.clj

.PHONY: all test json new diff translate helpers venv java java-divided python graalpy graaljs \
  truffleruby jruby clojure clojure-divided x3djsail createjson castle list clean
.DELETE_ON_ERROR:
.SECONDARY:

all: json diff translate
test: java python clojure clojure-divided diff graaljs graalpy truffleruby jruby

# ---- helpers (compilehelpers.sh, pipinstall.sh)
helpers: ../java/net/coderextreme/RunSaxon.class ../java/net/coderextreme/X3DRoots.class ../java/net/claude/RunScript.class

../java/net/coderextreme/RunSaxon.class: ../java/net/coderextreme/RunSaxon.java $(JSAIL)
	cd ../java && '$(JAVAC)' -cp '$(CP)' -proc:full net/coderextreme/RunSaxon.java

../java/net/coderextreme/X3DRoots.class: ../java/net/coderextreme/X3DRoots.java $(JSAIL)
	cd ../java && '$(JAVAC)' -cp '$(CP)' -proc:full net/coderextreme/X3DRoots.java

../java/net/claude/RunScript.class: ../java/net/claude/RunScript.java $(JSAIL) $(CPTXT)
	cd ../java && '$(JAVAC)' -cp '$(GRAALCP)' -proc:full net/claude/RunScript.java

venv: $(STAMP)/venv
$(STAMP)/venv:
	$(PYTHON) -m venv ../python/venv
	$(VENVPY) -m pip install --upgrade pip
	$(VENVPY) -m pip install x3d xmlschema
	@mkdir -p $(@D) && touch $@

# ---- XML -> X3D JSON (x3d2json).  A .x3dj with no .x3d beside it is used as a source.
%.x3dj: %.x3d ../lib/stylesheets/X3dToJson.xslt | ../java/net/coderextreme/RunSaxon.class
	@rm -f '$@'
	'$(JAVA)' -cp '$(CP)' net.coderextreme.RunSaxon ---overwrite --../lib/stylesheets/X3dToJson.xslt -x3dj '$<'
	@test -s '$@'

# ---- translation: one rule per (language, file)
# $1 language  $2 source stem  $3 safe stem  $4 output
define TRANSLATE
ALL_$1 += $4
$4: $2.x3dj $$(NODE_COMMON) $$(SRC_$1:%=$$(N)/%.js)
	@rm -f '$$@'
	$$(NODE) $$(J2S) -serializers $1 '$$<'
	@test -s '$$@'
endef

# ---- run the generated programs.  $2 source stem  $3 safe stem  $4 source dir
define RUN
X3DJ += $2.x3dj

# xmldiff.js: original XML against the DOM round trip (only if there is an .x3d)
ifneq (,$(wildcard $2.x3d))
DIFFS += $$(STAMP)/diff/$3.txt
$$(STAMP)/diff/$3.txt: $2.x3d ../$3.x3d.new $$(N)/xmldiff.js
	@mkdir -p $$(@D)
	$$(NODE) --trace-warnings $$(N)/xmldiff.js '$2.x3d' '../$3.x3d.new' > '$$@'
	@cat '$$@'
endif

JAVA_RUN += ../$3.new.java.x3d
../$3.new.java.x3d: ../java/net/whole/$3.java | ../java/net/coderextreme/X3DRoots.class
	@rm -f '$$@'
	cd ../java && '$$(JAVA)' -cp '$$(CP)' $$(JFLAGS) net/whole/$3.java
	@test -s '$$@'

DIVIDED_RUN += ../$3.new.java.divided.x3d
../$3.new.java.divided.x3d: ../java/net/divided/$3.java | ../java/net/coderextreme/X3DRoots.class
	@rm -f '$$@'
	cd ../java && '$$(JAVA)' -cp '$$(CP)' $$(JFLAGS) net/divided/$3.java
	@test -s '$$@'

PY_RUN += ../$3.new.python.x3d
../$3.new.python.x3d: ../python/net/whole/$3.py | $$(STAMP)/venv
	@rm -f '$$@'
	cd ../python && $$(VENVPY) net/whole/$3.py
	@test -s '$$@'

GRAALPY_RUN += ../$3.new.graalpy.x3d
../$3.new.graalpy.x3d: ../graalpy/net/whole/$3.py | ../java/net/claude/RunScript.class
	@rm -f '$$@'
	cd ../graalpy && '$$(JAVA)' $$(GRAALFLAGS) -cp '$$(GRAALCP)' net.claude.RunScript net/whole/$3.py
	@test -s '$$@'

GRAALJS_RUN += ../$3.new.graaljs.x3d
../$3.new.graaljs.x3d: ../graaljs/net/whole/$3.js | ../java/net/claude/RunScript.class
	@rm -f '$$@'
	cd ../graaljs && '$$(JAVA)' $$(GRAALFLAGS) -cp '$$(GRAALCP)' net.claude.RunScript net/whole/$3.js
	@test -s '$$@'

TRUFFLE_RUN += ../$3.new.truffleruby.x3d
../$3.new.truffleruby.x3d: ../truffleruby/net/whole/$3.rb | ../java/net/claude/RunScript.class
	@rm -f '$$@'
	cd ../truffleruby && '$$(JAVA)' $$(GRAALFLAGS) -cp '$$(GRAALCP)' net.claude.RunScript net/whole/$3.rb
	@test -s '$$@'

JRUBY_RUN += ../$3.new.jruby.x3d
../$3.new.jruby.x3d: ../jruby/net/whole/$3.rb $$(JRUBY_JAR)
	@rm -f '$$@'
	cd ../jruby && '$$(JAVA)' $$(JFLAGS) -cp '$$(JSAIL)$$(SEP)$$(JRUBY_JAR)' org.jruby.Main net/whole/$3.rb
	@test -s '$$@'

# clojure.sh: lein project per model
$(call CLJ,CLJ_RUN,whole,Clojure,.new.clojure.x3d,$3,$(notdir $3))
$(call CLJ,CLJDIV_RUN,divided,ClojureDivided,.new.clojure.divided.x3d,$3,$(notdir $3))

# x3djsail.sh / createjson.sh (need the .x3d; these keep the unsanitized name)
ifneq (,$(wildcard $2.x3d))
JSONS += $2.json
$2.json: $2.x3d $$(JSAIL)
	'$$(JAVA)' -cp '$$(CP)' org.web3d.x3d.jsail.CommandLine '$$<' -toJSON -tofile '$$@'
	@test -s '$$@'

JSAIL_DONE += $$(STAMP)/x3djsail/$3
$$(STAMP)/x3djsail/$3: $2.x3d $2.json $$(JSAIL) | $$(STAMP)/venv
	@mkdir -p $$(@D) ../java/net/x3djsail/$4 ../python/net/x3djsail/$4
	'$$(JAVA)' -cp '$$(CP)' org.web3d.x3d.jsail.CommandLine '$2.x3d' -toJava -tofile '../java/net/x3djsail/$4/$(notdir $2).java'
	cd ../java/net/x3djsail/$4 && { printf 'package net.x3djsail.$4;\n\n'; cat '$(notdir $2).java'; } > '$(notdir $2).tmp' && mv '$(notdir $2).tmp' '$(notdir $2).java'
	'$$(JAVA)' -cp '$$(CP)' org.web3d.x3d.jsail.CommandLine '$2.x3d' -toPython -tofile '../python/net/x3djsail/$4/$(notdir $2).py'
	cd ../java && '$$(JAVAC)' -cp '$$(CP)' -proc:full -J-Xss1g -J-Xmx4g 'net/x3djsail/$4/$(notdir $2).java'
	cd ../java && '$$(JAVA)' -cp '$$(CP)' $$(JFLAGS) 'net/x3djsail/$4/$(notdir $2).java'
	cd ../python && $$(VENVPY) 'net/x3djsail/$4/$(notdir $2).py'
	@touch '$$@'
endif
endef

# $1 list  $2 whole|divided  $3 language  $4 suffix  $5 safe stem  $6 model
define CLJ
$1 += ../$5$4
../$5$4: ../clojure/net/$2/$5/$5.clj ../resources/project.clj.template
	@rm -f '$$@'
	cd ../clojure/net/$2/$(patsubst %/,%,$(dir $5)) && env -u CLASSPATH $$(CLOJURE_LEIN) new app $6 --force
	sed 's/{{MODEL}}/$6/g' ../resources/project.clj.template > ../clojure/net/$2/$5/project.clj
	cp ../clojure/net/$2/$5/$5.clj ../clojure/net/$2/$5/src/$6/$6.clj
	cd ../clojure/net/$2/$5 && env -u CLASSPATH $$(CLOJURE_LEIN) run
	@test -s '$$@'
endef

$(foreach s,$(STEMS),\
  $(foreach l,$(LANGS),$(eval $(call TRANSLATE,$l,$s,$(call safe,$s),$(call out_$l,,$(call safe,$s)))))\
  $(eval $(call RUN,,$s,$(call safe,$s),$(patsubst %/,%,$(dir $(call safe,$s))))))

# ---- stage targets
json: $(X3DJ)
new: $(ALL_DOM)
diff: $(DIFFS)
translate: $(foreach l,$(LANGS),$(ALL_$l))
# make translate-Pascal, translate-Go, ...
$(foreach l,$(LANGS),$(eval .PHONY: translate-$l)$(eval translate-$l: $(ALL_$l)))
java: $(JAVA_RUN)
java-divided: $(DIVIDED_RUN)
python: $(PY_RUN)
graalpy: $(GRAALPY_RUN)
graaljs: $(GRAALJS_RUN)
truffleruby: $(TRUFFLE_RUN)
jruby: $(JRUBY_RUN)
clojure: $(CLJ_RUN)
clojure-divided: $(CLJDIV_RUN)
createjson: $(JSONS)
x3djsail: $(JSAIL_DONE)

# runcastle.sh
CASTLE ?= $(HOME)/Downloads/castle-model-viewer/castle-model-converter
castle:
	@for i in $(INPUTS); do $(CASTLE) --validate "$$i" 2>&1 || echo "$$i"; done

list:
	@printf '%s\n' $(INPUTS)

# only .make stamps and compiled helpers; generated sources are left alone
clean:
	rm -rf $(STAMP)/diff $(STAMP)/x3djsail
	rm -f ../java/net/coderextreme/RunSaxon*.class ../java/net/coderextreme/X3DRoots.class ../java/net/claude/RunScript*.class
