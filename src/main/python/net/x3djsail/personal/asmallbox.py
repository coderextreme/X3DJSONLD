####################################################################################################
#
# Invoking X3D model self-test:
#
#   $ python asmallbox.py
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

newModel=X3D(profile='Immersive',version='3.3',
  head=head(
    children=[
    meta(content='asmallbox.x3d',name='title'),
    meta(content='John Carlson',name='creator'),
    meta(content='manual',name='generator'),
    meta(content='https://coderextreme.net/X3DJSONLD/src/main/personal/abox.x3d',name='identifier'),
    meta(content='a box',name='description')]),
  Scene=Scene(
    children=[
    ProtoDeclare(name='anyShape',
      ProtoInterface=ProtoInterface(
        field=[
        field(accessType='inputOutput',name='myShape',type='MFNode',
          children=[
          Shape(
            geometry=Sphere(),)])]),
      ProtoBody=ProtoBody(
        children=[
        Transform(
          IS=IS(
            connect=[
            connect(nodeField='children',protoField='myShape')]))])),
    ProtoDeclare(name='one',
      ProtoInterface=ProtoInterface(
        field=[
        field(accessType='inputOutput',name='myShape',type='MFNode',
          children=[
          Shape(
            geometry=Cylinder(),)])]),
      ProtoBody=ProtoBody(
        children=[
        Transform(
          children=[
          ProtoInstance(name='anyShape',
            IS=IS(
              connect=[
              connect(nodeField='myShape',protoField='myShape')]))])])),
    ProtoInstance(name='one',
      fieldValue=[
      fieldValue(name='myShape',
        children=[
        Shape(
          geometry=Box(),)])])])
)

### X3D model conversion complete ###

####################################################################################################
# Self-test diagnostics
####################################################################################################

print('Self-test diagnostics for asmallbox.py:')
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

print("python asmallbox.py model loading and self-test diagnostics complete.")
