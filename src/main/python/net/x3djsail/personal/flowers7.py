####################################################################################################
#
# Invoking X3D model self-test:
#
#   $ python flowers7.py
#
# Python package x3d.py package is available on PyPI for import.
#   This approach simplifies Python X3D deployment and use.
#   https://pypi.org/project/x3d
#
# Installation:
#       pip install x3d
# or
#       python -m pip install x3d
#
# Developer options for loading x3d package in other Python programs:
#
#    from x3d import *  # preferred approach, terser source that avoids x3d.* class prefixes
#
# or
#    import x3d         # traditional way to subclass x3d package, all classes require x3d.* prefix,
#                       # but python source is very verbose, for example x3d.Material x3d.Shape etc.
#                       # X3dToPython.xslt stylesheet insertPackagePrefix=true supports this option.
#
# Project home page:    # X3D Python Scene Access Interface Library (X3DPSAIL)
#                       # https://www.web3d.org/x3d/stylesheets/python/python.html
# Conversion generator: # https://www.web3d.org/x3d/stylesheets/X3dToPython.xslt
#
####################################################################################################

from x3d import *
from x3d_validator  import validateX3DJSON

newModel=X3D(profile='Immersive',version='4.0',
  head=head(
    children=[
    component(level=1,name='Scripting'),
    component(level=3,name='EnvironmentalEffects'),
    component(level=1,name='Shaders'),
    component(level=1,name='CubeMapTexturing'),
    component(level=1,name='Texturing'),
    component(level=1,name='Rendering'),
    component(level=4,name='Shape'),
    component(level=3,name='Grouping'),
    component(level=1,name='Core'),
    meta(content='flowers7.x3d',name='title'),
    meta(content='John Carlson',name='creator'),
    meta(content='manual',name='generator'),
    meta(content='https://coderextreme.net/X3DJSONLD/src/main/personal/flowers7.x3d',name='identifier'),
    meta(content='a flower',name='description')]),
  Scene=Scene(
    children=[
    NavigationInfo(),
    Comment('Images courtesy of Paul Debevec\'s Light Probe Image Gallery'),
    Background(DEF='background',backUrl=["../resources/images/all_probes/beach_cross/beach_back.png","https://coderextreme.net/X3DJSONLD/src/main/resources/images/all_probes/beach_cross/beach_back.png"],bottomUrl=["../resources/images/all_probes/beach_cross/beach_bottom.png","https://coderextreme.net/X3DJSONLD/src/main/resources/images/all_probes/beach_cross/beach_bottom.png"],frontUrl=["../resources/images/all_probes/beach_cross/beach_front.png","https://coderextreme.net/X3DJSONLD/src/main/resources/images/all_probes/beach_cross/beach_front.png"],leftUrl=["../resources/images/all_probes/beach_cross/beach_left.png","https://coderextreme.net/X3DJSONLD/src/main/resources/images/all_probes/beach_cross/beach_left.png"],rightUrl=["../resources/images/all_probes/beach_cross/beach_right.png","https://coderextreme.net/X3DJSONLD/src/main/resources/images/all_probes/beach_cross/beach_right.png"],topUrl=["../resources/images/all_probes/beach_cross/beach_top.png","https://coderextreme.net/X3DJSONLD/src/main/resources/images/all_probes/beach_cross/beach_top.png"]),
    Viewpoint(description='Transparent rose',position=(0,0,40)),
    Transform(
      children=[
      Shape(
        appearance=Appearance(
          material=Material(diffuseColor=(.7,.7,.7),specularColor=(.5,.5,.5)),
          texture=ComposedCubeMapTexture(DEF='texture',
            backTexture=ImageTexture(DEF='backShader',url=["../resources/images/all_probes/beach_cross/beach_back.png","https://coderextreme.net/X3DJSONLD/src/main/resources/images/all_probes/beach_cross/beach_back.png"]),
            bottomTexture=ImageTexture(DEF='bottomShader',url=["../resources/images/all_probes/beach_cross/beach_bottom.png","https://coderextreme.net/X3DJSONLD/src/main/resources/images/all_probes/beach_cross/beach_bottom.png"]),
            frontTexture=ImageTexture(DEF='frontShader',url=["../resources/images/all_probes/beach_cross/beach_front.png","https://coderextreme.net/X3DJSONLD/src/main/resources/images/all_probes/beach_cross/beach_front.png"]),
            leftTexture=ImageTexture(DEF='leftShader',url=["../resources/images/all_probes/beach_cross/beach_left.png","https://coderextreme.net/X3DJSONLD/src/main/resources/images/all_probes/beach_cross/beach_left.png"]),
            rightTexture=ImageTexture(DEF='rightShader',url=["../resources/images/all_probes/beach_cross/beach_right.png","https://coderextreme.net/X3DJSONLD/src/main/resources/images/all_probes/beach_cross/beach_right.png"]),
            topTexture=ImageTexture(DEF='topShader',url=["../resources/images/all_probes/beach_cross/beach_top.png","https://coderextreme.net/X3DJSONLD/src/main/resources/images/all_probes/beach_cross/beach_top.png"])),
          shaders=[
          ComposedShader(DEF='x3dom',language='GLSL',
            field=[
            Comment('TODO VERIFY <field name=\'cube\' type=\'SFInt32\' accessType=\'inputOutput\' value=\'0\'></field>'),
            field(accessType='inputOutput',name='cube',type='SFNode',
              children=[
              ComposedCubeMapTexture(USE='texture')]),
            field(accessType='initializeOnly',name='chromaticDispertion',type='SFVec3f',value=(0.98,1.0,1.033)),
            field(accessType='inputOutput',name='bias',type='SFFloat',value=0.5),
            field(accessType='inputOutput',name='scale',type='SFFloat',value=0.5),
            field(accessType='inputOutput',name='power',type='SFFloat',value=2),
            field(accessType='inputOutput',name='a',type='SFFloat',value=10),
            field(accessType='inputOutput',name='b',type='SFFloat',value=1),
            field(accessType='inputOutput',name='c',type='SFFloat',value=20),
            field(accessType='inputOutput',name='d',type='SFFloat',value=20),
            field(accessType='inputOutput',name='tdelta',type='SFFloat',value=0),
            field(accessType='inputOutput',name='pdelta',type='SFFloat',value=0)],
            ShaderPart(url=["https://coderextreme.net/X3DJSONLD/src/main/shaders/x3dom_flowers_chromatic.vs","https://coderextreme.net/X3DJSONLD/src/main/shaders/x3dom_flowers_chromatic.vs"]),
            ShaderPart(type='FRAGMENT',url=["https://coderextreme.net/X3DJSONLD/src/main/shaders/common.fs","https://coderextreme.net/X3DJSONLD/src/main/shaders/common.fs"])]),
          ComposedShader(DEF='x_ite',language='GLSL',
            field=[
            field(accessType='inputOutput',name='cube',type='SFNode',
              children=[
              ComposedCubeMapTexture(USE='texture')]),
            field(accessType='initializeOnly',name='chromaticDispertion',type='SFVec3f',value=(0.98,1.0,1.033)),
            field(accessType='inputOnly',name='bias',type='SFFloat',value=0.5),
            field(accessType='inputOnly',name='scale',type='SFFloat',value=0.5),
            field(accessType='inputOnly',name='power',type='SFFloat',value=2),
            field(accessType='inputOnly',name='a',type='SFFloat',value=10),
            field(accessType='inputOnly',name='b',type='SFFloat',value=1),
            field(accessType='inputOnly',name='c',type='SFFloat',value=20),
            field(accessType='inputOnly',name='d',type='SFFloat',value=20),
            field(accessType='inputOnly',name='tdelta',type='SFFloat',value=0),
            field(accessType='inputOnly',name='pdelta',type='SFFloat',value=0)],
            parts=[
            ShaderPart(url=["https://coderextreme.net/X3DJSONLD/src/main/shaders/x_ite_flowers_chromatic.vs","https://coderextreme.net/X3DJSONLD/src/main/shaders/x_ite_flowers_chromatic.vs"]),
            ShaderPart(type='FRAGMENT',url=["https://coderextreme.net/X3DJSONLD/src/main/shaders/x_ite.fs","https://coderextreme.net/X3DJSONLD/src/main/shaders/x_ite.fs"])])]),
        geometry=Sphere(),)]),
    Script(DEF='UrlSelector',directOutput=True,
      field=[
      field(accessType='initializeOnly',name='frontUrls',type='MFString',value=["https://coderextreme.net/X3DJSONLD/src/main/resources/images/all_probes/beach_cross/beach_front.png","https://coderextreme.net/X3DJSONLD/src/main/resources/images/all_probes/building_cross/building_front.png","https://coderextreme.net/X3DJSONLD/src/main/resources/images/all_probes/campus_cross/campus_front.png","https://coderextreme.net/X3DJSONLD/src/main/resources/images/all_probes/galileo_cross/galileo_front.png","https://coderextreme.net/X3DJSONLD/src/main/resources/images/all_probes/grace_cross/grace_front.png","https://coderextreme.net/X3DJSONLD/src/main/resources/images/all_probes/kitchen_cross/kitchen_front.png","https://coderextreme.net/X3DJSONLD/src/main/resources/images/all_probes/rnl_cross/rnl_front.png","https://coderextreme.net/X3DJSONLD/src/main/resources/images/all_probes/stpeters_cross/stpeters_front.png","https://coderextreme.net/X3DJSONLD/src/main/resources/images/all_probes/uffizi_cross/uffizi_front.png"]),
      field(accessType='initializeOnly',name='backUrls',type='MFString',value=["https://coderextreme.net/X3DJSONLD/src/main/resources/images/all_probes/beach_cross/beach_back.png","https://coderextreme.net/X3DJSONLD/src/main/resources/images/all_probes/building_cross/building_back.png","https://coderextreme.net/X3DJSONLD/src/main/resources/images/all_probes/campus_cross/campus_back.png","https://coderextreme.net/X3DJSONLD/src/main/resources/images/all_probes/galileo_cross/galileo_back.png","https://coderextreme.net/X3DJSONLD/src/main/resources/images/all_probes/grace_cross/grace_back.png","https://coderextreme.net/X3DJSONLD/src/main/resources/images/all_probes/kitchen_cross/kitchen_back.png","https://coderextreme.net/X3DJSONLD/src/main/resources/images/all_probes/rnl_cross/rnl_back.png","https://coderextreme.net/X3DJSONLD/src/main/resources/images/all_probes/stpeters_cross/stpeters_back.png","https://coderextreme.net/X3DJSONLD/src/main/resources/images/all_probes/uffizi_cross/uffizi_back.png"]),
      field(accessType='initializeOnly',name='leftUrls',type='MFString',value=["https://coderextreme.net/X3DJSONLD/src/main/resources/images/all_probes/beach_cross/beach_left.png","https://coderextreme.net/X3DJSONLD/src/main/resources/images/all_probes/building_cross/building_left.png","https://coderextreme.net/X3DJSONLD/src/main/resources/images/all_probes/campus_cross/campus_left.png","https://coderextreme.net/X3DJSONLD/src/main/resources/images/all_probes/galileo_cross/galileo_left.png","https://coderextreme.net/X3DJSONLD/src/main/resources/images/all_probes/grace_cross/grace_left.png","https://coderextreme.net/X3DJSONLD/src/main/resources/images/all_probes/kitchen_cross/kitchen_left.png","https://coderextreme.net/X3DJSONLD/src/main/resources/images/all_probes/rnl_cross/rnl_left.png","https://coderextreme.net/X3DJSONLD/src/main/resources/images/all_probes/stpeters_cross/stpeters_left.png","https://coderextreme.net/X3DJSONLD/src/main/resources/images/all_probes/uffizi_cross/uffizi_left.png"]),
      field(accessType='initializeOnly',name='rightUrls',type='MFString',value=["https://coderextreme.net/X3DJSONLD/src/main/resources/images/all_probes/beach_cross/beach_right.png","https://coderextreme.net/X3DJSONLD/src/main/resources/images/all_probes/building_cross/building_right.png","https://coderextreme.net/X3DJSONLD/src/main/resources/images/all_probes/campus_cross/campus_right.png","https://coderextreme.net/X3DJSONLD/src/main/resources/images/all_probes/galileo_cross/galileo_right.png","https://coderextreme.net/X3DJSONLD/src/main/resources/images/all_probes/grace_cross/grace_right.png","https://coderextreme.net/X3DJSONLD/src/main/resources/images/all_probes/kitchen_cross/kitchen_right.png","https://coderextreme.net/X3DJSONLD/src/main/resources/images/all_probes/rnl_cross/rnl_right.png","https://coderextreme.net/X3DJSONLD/src/main/resources/images/all_probes/stpeters_cross/stpeters_right.png","https://coderextreme.net/X3DJSONLD/src/main/resources/images/all_probes/uffizi_cross/uffizi_right.png"]),
      field(accessType='initializeOnly',name='topUrls',type='MFString',value=["https://coderextreme.net/X3DJSONLD/src/main/resources/images/all_probes/beach_cross/beach_top.png","https://coderextreme.net/X3DJSONLD/src/main/resources/images/all_probes/building_cross/building_top.png","https://coderextreme.net/X3DJSONLD/src/main/resources/images/all_probes/campus_cross/campus_top.png","https://coderextreme.net/X3DJSONLD/src/main/resources/images/all_probes/galileo_cross/galileo_top.png","https://coderextreme.net/X3DJSONLD/src/main/resources/images/all_probes/grace_cross/grace_top.png","https://coderextreme.net/X3DJSONLD/src/main/resources/images/all_probes/kitchen_cross/kitchen_top.png","https://coderextreme.net/X3DJSONLD/src/main/resources/images/all_probes/rnl_cross/rnl_top.png","https://coderextreme.net/X3DJSONLD/src/main/resources/images/all_probes/stpeters_cross/stpeters_top.png","https://coderextreme.net/X3DJSONLD/src/main/resources/images/all_probes/uffizi_cross/uffizi_top.png"]),
      field(accessType='initializeOnly',name='bottomUrls',type='MFString',value=["https://coderextreme.net/X3DJSONLD/src/main/resources/images/all_probes/beach_cross/beach_bottom.png","https://coderextreme.net/X3DJSONLD/src/main/resources/images/all_probes/building_cross/building_bottom.png","https://coderextreme.net/X3DJSONLD/src/main/resources/images/all_probes/campus_cross/campus_bottom.png","https://coderextreme.net/X3DJSONLD/src/main/resources/images/all_probes/galileo_cross/galileo_bottom.png","https://coderextreme.net/X3DJSONLD/src/main/resources/images/all_probes/grace_cross/grace_bottom.png","https://coderextreme.net/X3DJSONLD/src/main/resources/images/all_probes/kitchen_cross/kitchen_bottom.png","https://coderextreme.net/X3DJSONLD/src/main/resources/images/all_probes/rnl_cross/rnl_bottom.png","https://coderextreme.net/X3DJSONLD/src/main/resources/images/all_probes/stpeters_cross/stpeters_bottom.png","https://coderextreme.net/X3DJSONLD/src/main/resources/images/all_probes/uffizi_cross/uffizi_bottom.png"]),
      field(accessType='inputOutput',name='front',type='MFString'),
      field(accessType='inputOutput',name='back',type='MFString'),
      field(accessType='inputOutput',name='left',type='MFString'),
      field(accessType='inputOutput',name='right',type='MFString'),
      field(accessType='inputOutput',name='top',type='MFString'),
      field(accessType='inputOutput',name='bottom',type='MFString'),
      field(accessType='inputOnly',name='set_fraction',type='SFFloat'),
      field(accessType='inputOutput',name='old',type='SFInt32',value=-1)],

    sourceCode="""
ecmascript:
        function set_fraction( f, tm ) {
            var side = Math.floor(f*frontUrls.length);
            if (side > frontUrls.length-1) {
                side = 0;
            }
            if (side != old) {
                    old = side;
                    front[0] = frontUrls[side];
                    back[0] = backUrls[side];
                    left[0] = leftUrls[side];
                    right[0] = rightUrls[side];
                    top[0] = topUrls[side];
                    bottom[0] = bottomUrls[side];
            }
        }
"""),
    Comment('<TimeSensor DEF="Clock" cycleInterval="45" loop=\'true\'/> <ROUTE fromNode=\'Clock\' fromField=\'fraction_changed\' toNode=\'UrlSelector\' toField=\'set_fraction\'/> <ROUTE fromNode=\'UrlSelector\' fromField=\'front\' toNode=\'background\' toField=\'frontUrl\'/> <ROUTE fromNode=\'UrlSelector\' fromField=\'back\' toNode=\'background\' toField=\'backUrl\'/> <ROUTE fromNode=\'UrlSelector\' fromField=\'left\' toNode=\'background\' toField=\'leftUrl\'/> <ROUTE fromNode=\'UrlSelector\' fromField=\'right\' toNode=\'background\' toField=\'rightUrl\'/> <ROUTE fromNode=\'UrlSelector\' fromField=\'top\' toNode=\'background\' toField=\'topUrl\'/> <ROUTE fromNode=\'UrlSelector\' fromField=\'bottom\' toNode=\'background\' toField=\'bottomUrl\'/> <ROUTE fromNode=\'UrlSelector\' fromField=\'front\' toNode=\'frontShader\' toField=\'url\'/> <ROUTE fromNode=\'UrlSelector\' fromField=\'back\' toNode=\'backShader\' toField=\'url\'/> <ROUTE fromNode=\'UrlSelector\' fromField=\'left\' toNode=\'leftShader\' toField=\'url\'/> <ROUTE fromNode=\'UrlSelector\' fromField=\'right\' toNode=\'rightShader\' toField=\'url\'/> <ROUTE fromNode=\'UrlSelector\' fromField=\'top\' toNode=\'topShader\' toField=\'url\'/> <ROUTE fromNode=\'UrlSelector\' fromField=\'bottom\' toNode=\'bottomShader\' toField=\'url\'/>'),
    Script(DEF='Animate',directOutput=True,
      field=[
      field(accessType='inputOnly',name='set_fraction',type='SFFloat'),
      field(accessType='inputOutput',name='a',type='SFFloat',value=10),
      field(accessType='inputOutput',name='b',type='SFFloat',value=1),
      field(accessType='inputOutput',name='c',type='SFFloat',value=20),
      field(accessType='inputOutput',name='d',type='SFFloat',value=20),
      field(accessType='inputOutput',name='tdelta',type='SFFloat',value=0),
      field(accessType='inputOutput',name='pdelta',type='SFFloat',value=0)],

    sourceCode="""
ecmascript:

function set_fraction() {
	var choice = Math.floor(Math.random() * 4);
	switch (choice) {
	case 0:
		a = a + Math.floor(Math.random() * 2) * 2 - 1;
		break;
	case 1:
		b = b + Math.floor(Math.random() * 2) * 2 - 1;
		break;
	case 2:
		c = c + Math.floor(Math.random() * 2) * 2 - 1;
		break;
	case 3:
		d = d + Math.floor(Math.random() * 2) * 2 - 1;
		break;
	}
	tdelta = tdelta + 0.5;
	pdelta = pdelta + 0.5;
	if (a < 1) {
		a = 10;
	}
	if (b < 1) {
		b = 10;
	}
	if (c < 1) {
		c = 4;
	}
	if (c > 20) {
		c = 4;
	}
	if (d < 1) {
		d = 4;
	}
	if (d > 20) {
		d = 4;
	}
}
"""),
    TimeSensor(DEF='TourTime',cycleInterval=5,loop=True),
    ROUTE(fromField='fraction_changed',fromNode='TourTime',toField='set_fraction',toNode='Animate'),
    ROUTE(fromField='a',fromNode='Animate',toField='a',toNode='x_ite'),
    ROUTE(fromField='b',fromNode='Animate',toField='b',toNode='x_ite'),
    ROUTE(fromField='c',fromNode='Animate',toField='c',toNode='x_ite'),
    ROUTE(fromField='d',fromNode='Animate',toField='d',toNode='x_ite'),
    ROUTE(fromField='pdelta',fromNode='Animate',toField='pdelta',toNode='x_ite'),
    ROUTE(fromField='tdelta',fromNode='Animate',toField='tdelta',toNode='x_ite'),
    ROUTE(fromField='a',fromNode='Animate',toField='a',toNode='x3dom'),
    ROUTE(fromField='b',fromNode='Animate',toField='b',toNode='x3dom'),
    ROUTE(fromField='c',fromNode='Animate',toField='c',toNode='x3dom'),
    ROUTE(fromField='d',fromNode='Animate',toField='d',toNode='x3dom'),
    ROUTE(fromField='pdelta',fromNode='Animate',toField='pdelta',toNode='x3dom'),
    ROUTE(fromField='tdelta',fromNode='Animate',toField='tdelta',toNode='x3dom')])
)

### X3D model conversion complete ###

####################################################################################################
# Self-test diagnostics
####################################################################################################

print('Self-test diagnostics for flowers7.py:')
if        metaDiagnostics(newModel): # built-in utility method in X3D class
    print(metaDiagnostics(newModel)) # display meta info, hint, warning, error, TODO values in this model
# print('check newModel.XML() serialization...')
newModelXML= newModel.XML() # test export method XML() for exceptions during export
newModel.XMLvalidate()
# print(newModelXML) # diagnostic

try:
#   print('check newModel.VRML() serialization...') ### verbose
    newModelVRML=newModel.VRML() # test export method VRML() for exceptions during export
#   print(prependLineNumbers(newModelVRML)) ### debug
    print("Python-to-VRML export of VRML output successful", flush=True)
except Exception as err: # usually BaseException
    # https://stackoverflow.com/questions/18176602/how-to-get-the-name-of-an-exception-that-was-caught-in-python
    print("*** Python-to-VRML export of VRML output failed:", type(err).__name__, err)
    if newModelVRML: # check that VRML model was successfully generated
        print(prependLineNumbers(newModelVRML, err.lineno))

try:
#   print('check newModel.JSON() serialization...')
    newModelJSON=newModel.JSON() # test export method JSON() for exceptions during export
    validateX3DJSON(False, newModelJSON);
#   print(prependLineNumbers(newModelJSON)) ### debug
    print("Python-to-JSON export of JSON output successful (under development)")
except Exception as err: # usually SyntaxError
    print("*** Python-to-JSON export of JSON output failed:", type(err).__name__, err)
    if newModelJSON: #  check that VRML model was successfully generated
        print(prependLineNumbers(newModelJSON,err.lineno))

print("python flowers7.py model loading and self-test diagnostics complete.")
