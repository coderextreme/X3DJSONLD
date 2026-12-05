####################################################################################################
#
# Invoking X3D model self-test:
#
#   $ python sphereflowers.py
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
    component(level=3,name='Grouping'),
    component(level=1,name='Core'),
    meta(content='sphereflowers.x3d',name='title'),
    meta(content='John Carlson',name='creator'),
    meta(content='Jan 17 2022',name='created'),
    meta(content='Sep 3 2023',name='modified'),
    meta(content='5 or more prismatic flowers',name='description'),
    meta(content='X3D-Edit, https://savage.nps.edu/X3D-Edit',name='generator'),
    meta(content='https://coderextreme.net/X3DJSONLD/src/main/personal/sphereflowers.x3d',name='identifier')]),
  Scene=Scene(
    children=[
    NavigationInfo(),
    Background(backUrl=["../resources/images/all_probes/stpeters_cross/stpeters_back.png","https://coderextreme.net/X3DJSONLD/src/main/resources/images/all_probes/stpeters_cross/stpeters_back.png"],bottomUrl=["../resources/images/all_probes/stpeters_cross/stpeters_bottom.png","https://coderextreme.net/X3DJSONLD/src/main/resources/images/all_probes/stpeters_cross/stpeters_bottom.png"],frontUrl=["../resources/images/all_probes/stpeters_cross/stpeters_front.png","https://coderextreme.net/X3DJSONLD/src/main/resources/images/all_probes/stpeters_cross/stpeters_front.png"],leftUrl=["../resources/images/all_probes/stpeters_cross/stpeters_left.png","https://coderextreme.net/X3DJSONLD/src/main/resources/images/all_probes/stpeters_cross/stpeters_left.png"],rightUrl=["../resources/images/all_probes/stpeters_cross/stpeters_right.png","https://coderextreme.net/X3DJSONLD/src/main/resources/images/all_probes/stpeters_cross/stpeters_right.png"],topUrl=["../resources/images/all_probes/stpeters_cross/stpeters_top.png","https://coderextreme.net/X3DJSONLD/src/main/resources/images/all_probes/stpeters_cross/stpeters_top.png"]),
    Group(
      children=[
      ExternProtoDeclare(name='FlowerProto',url=["../personal/flowerproto.x3d#FlowerProto","https://coderextreme.net/X3DJSONLD/src/main/personal/flowerproto.x3d#FlowerProto"],
        field=[
        field(accessType='inputOutput',name='vertex',type='MFString'),
        field(accessType='inputOutput',name='fragment',type='MFString')]),
      ProtoDeclare(name='flower',
        ProtoBody=ProtoBody(
          children=[
          Group(
            children=[
            ProtoInstance(name='FlowerProto',
              fieldValue=[
              fieldValue(name='vertex',value=["../shaders/x_ite_flowers_chromatic.vs"]),
              fieldValue(name='fragment',value=["../shaders/x_ite.fs"])])])])),
      ProtoInstance(name='flower'),
      ProtoInstance(name='flower'),
      ProtoInstance(name='flower'),
      ProtoInstance(name='flower'),
      ProtoInstance(name='flower'),
      ProtoInstance(name='flower'),
      TimeSensor(DEF='SongTime',loop=True),
      Sound(location=(0,1,0),maxBack=100,maxFront=100,minBack=20,minFront=20,
        source=AudioClip(DEF='AudioClip',description='Chandubabamusic #1',url=["../resources/chandubabamusic1.wav","https://coderextreme.net/X3DJSONLD/src/main/resources/chandubabamusic1.wav"])),
      ROUTE(fromField='cycleTime',fromNode='SongTime',toField='startTime',toNode='AudioClip')])])
)

### X3D model conversion complete ###

####################################################################################################
# Self-test diagnostics
####################################################################################################

print('Self-test diagnostics for sphereflowers.py:')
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

print("python sphereflowers.py model loading and self-test diagnostics complete.")
