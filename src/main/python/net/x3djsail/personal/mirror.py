####################################################################################################
#
# Invoking X3D model self-test:
#
#   $ python mirror.py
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
    Comment('<component name=\'Shape\' level=\'4\'></component>'),
    component(level=3,name='Grouping'),
    component(level=1,name='Core'),
    meta(content='mirror.x3d',name='title'),
    meta(content='John Carlson',name='creator'),
    meta(content='manual',name='generator'),
    meta(content='https://coderextreme.net/X3DJSONLD/src/main/personal/mirror.x3d',name='identifier'),
    meta(content='sphere with alternating backgrounds',name='description')]),
  Scene=Scene(
    children=[
    Viewpoint(description='Switch background and images texture',position=(0,5,100)),
    TextureBackground(
      leftTexture=ImageTexture(DEF='leftBackgroundTexture',url=["../resources/images/all_probes/beach_cross/beach_left.png","https://coderextrme.net/X3DJSONLD/src/main/resources/images/all_probes/beach_cross/beach_left.png"]),
      rightTexture=ImageTexture(DEF='rightBackgroundTexture',url=["../resources/images/all_probes/beach_cross/beach_right.png","https://coderextrme.net/X3DJSONLD/src/main/resources/images/all_probes/beach_cross/beach_right.png"]),
      frontTexture=ImageTexture(DEF='frontBackgroundTexture',url=["../resources/images/all_probes/beach_cross/beach_front.png","https://coderextrme.net/X3DJSONLD/src/main/resources/images/all_probes/beach_cross/beach_front.png"]),
      backTexture=ImageTexture(DEF='backBackgroundTexture',url=["../resources/images/all_probes/beach_cross/beach_back.png","https://coderextrme.net/X3DJSONLD/src/main/resources/images/all_probes/beach_cross/beach_back.png"]),
      topTexture=ImageTexture(DEF='topBackgroundTexture',url=["../resources/images/all_probes/beach_cross/beach_top.png","https://coderextrme.net/X3DJSONLD/src/main/resources/images/all_probes/beach_cross/beach_top.png"]),
      bottomTexture=ImageTexture(DEF='bottomBackgroundTexture',url=["../resources/images/all_probes/beach_cross/beach_bottom.png","https://coderextrme.net/X3DJSONLD/src/main/resources/images/all_probes/beach_cross/beach_bottom.png"])),
    Transform(
      children=[
      Shape(
        appearance=Appearance(
          material=Material(diffuseColor=(.7,.7,.7),specularColor=(.5,.5,.5)),
          texture=ComposedCubeMapTexture(
            backTexture=ImageTexture(DEF='backShader',url=["../resources/images/all_probes/beach_cross/beach_back.png","https://coderextrme.net/X3DJSONLD/src/main/resources/images/all_probes/beach_cross/beach_back.png"]),
            bottomTexture=ImageTexture(DEF='bottomShader',url=["../resources/images/all_probes/beach_cross/beach_bottom.png","https://coderextrme.net/X3DJSONLD/src/main/resources/images/all_probes/beach_cross/beach_bottom.png"]),
            frontTexture=ImageTexture(DEF='frontShader',url=["../resources/images/all_probes/beach_cross/beach_front.png","https://coderextrme.net/X3DJSONLD/src/main/resources/images/all_probes/beach_cross/beach_front.png"]),
            leftTexture=ImageTexture(DEF='leftShader',url=["../resources/images/all_probes/beach_cross/beach_left.png","https://coderextrme.net/X3DJSONLD/src/main/resources/images/all_probes/beach_cross/beach_left.png"]),
            rightTexture=ImageTexture(DEF='rightShader',url=["../resources/images/all_probes/beach_cross/beach_right.png","https://coderextrme.net/X3DJSONLD/src/main/resources/images/all_probes/beach_cross/beach_right.png"]),
            topTexture=ImageTexture(DEF='topShader',url=["../resources/images/all_probes/beach_cross/beach_top.png","https://coderextrme.net/X3DJSONLD/src/main/resources/images/all_probes/beach_cross/beach_top.png"])),
          shaders=[
          ComposedShader(DEF='x3dom',language='GLSL',
            field=[
            field(accessType='inputOutput',name='chromaticDispertion',type='SFVec3f',value=(0.98,1,1.033)),
            field(accessType='inputOutput',name='cube',type='SFInt32',value=0),
            field(accessType='inputOutput',name='bias',type='SFFloat',value=0.5),
            field(accessType='inputOutput',name='scale',type='SFFloat',value=0.5),
            field(accessType='inputOutput',name='power',type='SFFloat',value=2)],
            parts=[
            ShaderPart(url=["../shaders/x3dom.vs","https://coderextreme.net/X3DJSONLD/src/main/shaders/x3dom.vs"]),
            ShaderPart(type='FRAGMENT',url=["../shaders/mix.fs","https://coderextreme.net/X3DJSONLD/src/main/shaders/mix.fs"])]),
          ComposedShader(DEF='x_ite',language='GLSL',
            field=[
            Comment('http://hypertextbook.com/facts/2005/JustinChe.shtml'),
            field(accessType='inputOutput',name='chromaticDispertion',type='SFVec3f',value=(0.98,1,1.033)),
            field(accessType='inputOutput',name='cube',type='SFInt32',value=0),
            field(accessType='inputOutput',name='bias',type='SFFloat',value=0.5),
            field(accessType='inputOutput',name='scale',type='SFFloat',value=0.5),
            field(accessType='inputOutput',name='power',type='SFFloat',value=2)],
            ShaderPart(url=["../shaders/x_ite.vs","https://coderextreme.net/X3DJSONLD/src/main/shaders/x_ite.vs"]),
            ShaderPart(type='FRAGMENT',url=["../shaders/x_itemix.fs","https://coderextreme.net/X3DJSONLD/src/main/shaders/x_itemix.fs"])])]),
        geometry=Sphere(radius=30)),
      Script(DEF='UrlSelector',directOutput=True,
        field=[
        field(accessType='initializeOnly',name='frontUrls',type='MFString',value=["../resources/images/all_probes/beach_cross/beach_front.png","../resources/images/all_probes/building_cross/building_front.png","../resources/images/all_probes/campus_cross/campus_front.png","../resources/images/all_probes/galileo_cross/galileo_front.png","../resources/images/all_probes/grace_cross/grace_front.png","../resources/images/all_probes/kitchen_cross/kitchen_front.png","../resources/images/all_probes/rnl_cross/rnl_front.png","../resources/images/all_probes/stpeters_cross/stpeters_front.png","../resources/images/all_probes/uffizi_cross/uffizi_front.png"]),
        field(accessType='initializeOnly',name='backUrls',type='MFString',value=["../resources/images/all_probes/beach_cross/beach_back.png","../resources/images/all_probes/building_cross/building_back.png","../resources/images/all_probes/campus_cross/campus_back.png","../resources/images/all_probes/galileo_cross/galileo_back.png","../resources/images/all_probes/grace_cross/grace_back.png","../resources/images/all_probes/kitchen_cross/kitchen_back.png","../resources/images/all_probes/rnl_cross/rnl_back.png","../resources/images/all_probes/stpeters_cross/stpeters_back.png","../resources/images/all_probes/uffizi_cross/uffizi_back.png"]),
        field(accessType='initializeOnly',name='leftUrls',type='MFString',value=["../resources/images/all_probes/beach_cross/beach_left.png","../resources/images/all_probes/building_cross/building_left.png","../resources/images/all_probes/campus_cross/campus_left.png","../resources/images/all_probes/galileo_cross/galileo_left.png","../resources/images/all_probes/grace_cross/grace_left.png","../resources/images/all_probes/kitchen_cross/kitchen_left.png","../resources/images/all_probes/rnl_cross/rnl_left.png","../resources/images/all_probes/stpeters_cross/stpeters_left.png","../resources/images/all_probes/uffizi_cross/uffizi_left.png"]),
        field(accessType='initializeOnly',name='rightUrls',type='MFString',value=["../resources/images/all_probes/beach_cross/beach_right.png","../resources/images/all_probes/building_cross/building_right.png","../resources/images/all_probes/campus_cross/campus_right.png","../resources/images/all_probes/galileo_cross/galileo_right.png","../resources/images/all_probes/grace_cross/grace_right.png","../resources/images/all_probes/kitchen_cross/kitchen_right.png","../resources/images/all_probes/rnl_cross/rnl_right.png","../resources/images/all_probes/stpeters_cross/stpeters_right.png","../resources/images/all_probes/uffizi_cross/uffizi_right.png"]),
        field(accessType='initializeOnly',name='topUrls',type='MFString',value=["../resources/images/all_probes/beach_cross/beach_top.png","../resources/images/all_probes/building_cross/building_top.png","../resources/images/all_probes/campus_cross/campus_top.png","../resources/images/all_probes/galileo_cross/galileo_top.png","../resources/images/all_probes/grace_cross/grace_top.png","../resources/images/all_probes/kitchen_cross/kitchen_top.png","../resources/images/all_probes/rnl_cross/rnl_top.png","../resources/images/all_probes/stpeters_cross/stpeters_top.png","../resources/images/all_probes/uffizi_cross/uffizi_top.png"]),
        field(accessType='initializeOnly',name='bottomUrls',type='MFString',value=["../resources/images/all_probes/beach_cross/beach_bottom.png","../resources/images/all_probes/building_cross/building_bottom.png","../resources/images/all_probes/campus_cross/campus_bottom.png","../resources/images/all_probes/galileo_cross/galileo_bottom.png","../resources/images/all_probes/grace_cross/grace_bottom.png","../resources/images/all_probes/kitchen_cross/kitchen_bottom.png","../resources/images/all_probes/rnl_cross/rnl_bottom.png","../resources/images/all_probes/stpeters_cross/stpeters_bottom.png","../resources/images/all_probes/uffizi_cross/uffizi_bottom.png"]),
        field(accessType='outputOnly',name='front_changed',type='MFString'),
        field(accessType='outputOnly',name='back_changed',type='MFString'),
        field(accessType='outputOnly',name='left_changed',type='MFString'),
        field(accessType='outputOnly',name='right_changed',type='MFString'),
        field(accessType='outputOnly',name='top_changed',type='MFString'),
        field(accessType='outputOnly',name='bottom_changed',type='MFString'),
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
	    	    Browser.print(f+" "+side);
	    	    old = side;
		    front_changed[0] = frontUrls[side];
		    back_changed[0] = backUrls[side];
		    left_changed[0] = leftUrls[side];
		    right_changed[0] = rightUrls[side];
		    top_changed[0] = topUrls[side];
		    bottom_changed[0] = bottomUrls[side];
            }
        }
"""),
      TimeSensor(DEF='Clock',cycleInterval=45,loop=True),
      ROUTE(fromField='fraction_changed',fromNode='Clock',toField='set_fraction',toNode='UrlSelector'),
      ROUTE(fromField='front_changed',fromNode='UrlSelector',toField='url',toNode='frontBackgroundTexture'),
      ROUTE(fromField='back_changed',fromNode='UrlSelector',toField='url',toNode='backBackgroundTexture'),
      ROUTE(fromField='left_changed',fromNode='UrlSelector',toField='url',toNode='leftBackgroundTexture'),
      ROUTE(fromField='right_changed',fromNode='UrlSelector',toField='url',toNode='rightBackgroundTexture'),
      ROUTE(fromField='top_changed',fromNode='UrlSelector',toField='url',toNode='topBackgroundTexture'),
      ROUTE(fromField='bottom_changed',fromNode='UrlSelector',toField='url',toNode='bottomBackgroundTexture'),
      ROUTE(fromField='front_changed',fromNode='UrlSelector',toField='url',toNode='frontShader'),
      ROUTE(fromField='back_changed',fromNode='UrlSelector',toField='url',toNode='backShader'),
      ROUTE(fromField='left_changed',fromNode='UrlSelector',toField='url',toNode='leftShader'),
      ROUTE(fromField='right_changed',fromNode='UrlSelector',toField='url',toNode='rightShader'),
      ROUTE(fromField='top_changed',fromNode='UrlSelector',toField='url',toNode='topShader'),
      ROUTE(fromField='bottom_changed',fromNode='UrlSelector',toField='url',toNode='bottomShader')])])
)

### X3D model conversion complete ###

####################################################################################################
# Self-test diagnostics
####################################################################################################

print('Self-test diagnostics for mirror.py:')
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

print("python mirror.py model loading and self-test diagnostics complete.")
