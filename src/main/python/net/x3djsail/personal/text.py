####################################################################################################
#
# Invoking X3D model self-test:
#
#   $ python text.py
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
    meta(content='John W Carlson',name='creator'),
    meta(content='December 13 2015',name='created'),
    meta(content='text.x3d',name='title'),
    meta(content='https://coderextreme.net/X3DJSONLD/src/main/personal/text.x3d',name='identifier'),
    meta(content='test \n text',name='description'),
    meta(content='Vim, X3D-Edit, https://savage.nps.edu/X3D-Edit',name='generator')]),
  Scene=Scene(
    children=[
    Transform(
      children=[
      Shape(
        geometry=Text(string=["Node\"\"\""],
          fontStyle=FontStyle(),),
        appearance=Appearance(
          material=Material(),)),
      Shape(
        geometry=Text(string=["Node2","\\","\\\\","Node2"],
          fontStyle=FontStyle(),),
        appearance=Appearance(
          material=Material(),)),
      Shape(
        geometry=Text(string=["Node3 \\\\ \\ ","Node3\"\"\""],
          fontStyle=FontStyle(),),
        appearance=Appearance(
          material=Material(),)),
      Script(
        field=[
        field(accessType='initializeOnly',name='frontUrls',type='MFString',value=["rnl_front.png","uffizi_front.png"])],

      sourceCode="""
ecmascript:
			    var me = '"1" "\"2" "\n3"';
""")])])
)

### X3D model conversion complete ###

####################################################################################################
# Self-test diagnostics
####################################################################################################

print('Self-test diagnostics for text.py:')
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

print("python text.py model loading and self-test diagnostics complete.")
