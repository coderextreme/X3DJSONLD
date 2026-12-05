####################################################################################################
#
# Invoking X3D model self-test:
#
#   $ python variationalflowers2.py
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

newModel=X3D(profile='Full',version='4.0',
  head=head(
    children=[
    component(level=3,name='EnvironmentalEffects'),
    component(level=1,name='Shaders'),
    component(level=1,name='CubeMapTexturing'),
    component(level=1,name='Texturing'),
    component(level=1,name='Rendering'),
    component(level=3,name='Grouping'),
    component(level=1,name='Core'),
    component(level=3,name='ParticleSystems'),
    meta(content='variationalflowers2.x3d',name='title'),
    meta(content='John Carlson',name='creator'),
    meta(content='A flower variational system',name='description'),
    meta(content='https://coderextreme.net/X3DJSONLD/src/main/personal/variationalflowers2.x3d',name='identifier')]),
  Scene=Scene(
    children=[
    WorldInfo(title='variationalflowers2.x3d'),
    NavigationInfo(type=["ANY","EXAMINE","FLY","LOOKAT"]),
    Viewpoint(description='Tour Views',position=(0,0,12)),
    Background(backUrl=["../resources/images/all_probes/stpeters_cross/stpeters_back.png"],bottomUrl=["../resources/images/all_probes/stpeters_cross/stpeters_bottom.png"],frontUrl=["../resources/images/all_probes/stpeters_cross/stpeters_front.png"],leftUrl=["../resources/images/all_probes/stpeters_cross/stpeters_left.png"],rightUrl=["../resources/images/all_probes/stpeters_cross/stpeters_right.png"],topUrl=["../resources/images/all_probes/stpeters_cross/stpeters_top.png"]),
    Transform(
      children=[
      ParticleSystem(geometryType='GEOMETRY',maxParticles=20,
        # values - array of MFFloats to pass to ComposedShader variations in values - array of MFFloats to pass to ComposedShader that varies values
        
        VariationPhysicsModel(values=2,2,5,5,0,0,variations=0.2,0.1,0.3,0.3,0.01,0.01),
        emitter=ExplosionEmitter(speed=1,variation=0.75),
        geometry=Sphere(),
        appearance=Appearance(
          material=Material(diffuseColor=(0.7,0.7,0.7),specularColor=(0.5,0.5,0.5)),
          texture=ComposedCubeMapTexture(DEF='texture',
            backTexture=ImageTexture(url=["../resources/images/all_probes/stpeters_cross/stpeters_back.png"]),
            bottomTexture=ImageTexture(url=["../resources/images/all_probes/stpeters_cross/stpeters_bottom.png"]),
            frontTexture=ImageTexture(url=["../resources/images/all_probes/stpeters_cross/stpeters_front.png"]),
            leftTexture=ImageTexture(url=["../resources/images/all_probes/stpeters_cross/stpeters_left.png"]),
            rightTexture=ImageTexture(url=["../resources/images/all_probes/stpeters_cross/stpeters_right.png"]),
            topTexture=ImageTexture(url=["../resources/images/all_probes/stpeters_cross/stpeters_top.png"])),
          shaders=[
          ComposedShader(DEF='x_ite',language='GLSL',
            field=[
            field(accessType='initializeOnly',name='chromaticDispertion',type='SFVec3f',value=(0.98,1,1.033)),
            field(accessType='initializeOnly',name='cube',type='SFNode',
              children=[
              ComposedCubeMapTexture(USE='texture')]),
            field(accessType='initializeOnly',name='bias',type='SFFloat',value=0.5),
            field(accessType='initializeOnly',name='scale',type='SFFloat',value=0.5),
            field(accessType='initializeOnly',name='power',type='SFFloat',value=2),
            field(accessType='inputOutput',name='x3d_ParticleValues',type='MFFloat',value=[2,1,4,4,0,0])],
            parts=[
            ShaderPart(url=["../shaders/x_ite_variations.vs"]),
            ShaderPart(type='FRAGMENT',url=["../shaders/commonnew.fs"])])])),
      Script(DEF='Animate',
        field=[
        field(accessType='inputOnly',name='set_fraction',type='SFFloat'),
        field(accessType='inputOutput',name='values',type='MFFloat',value=[2,2,5,5,0,0]),
        field(accessType='inputOutput',name='variations',type='MFFloat',value=[0.2,0.1,0.3,0.3,0.01,0.01]),
        field(accessType='inputOutput',name='lastframe',type='SFFloat',value=0),
        field(accessType='inputOutput',name='updaterate',type='SFFloat',value=0.1)],

      sourceCode="""
ecmascript:
			function set_fraction(f, tm) {
			    if (lastframe + updaterate < tm) {
			  	lastframe = tm;
				for (let v in values) {
					values[v] = values[v] + (2 * Math.random() - 1) * variations[v];
				}
			    }
			}
"""),
      TimeSensor(DEF='TourTime',cycleInterval=45,loop=True),
      ROUTE(fromField='fraction_changed',fromNode='TourTime',toField='set_fraction',toNode='Animate'),
      ROUTE(fromField='values',fromNode='Animate',toField='x3d_ParticleValues',toNode='x_ite')])])
)

### X3D model conversion complete ###

####################################################################################################
# Self-test diagnostics
####################################################################################################

print('Self-test diagnostics for variationalflowers2.py:')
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

print("python variationalflowers2.py model loading and self-test diagnostics complete.")
