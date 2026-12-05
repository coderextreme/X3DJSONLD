####################################################################################################
#
# Invoking X3D model self-test:
#
#   $ python pp3.py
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
    meta(content='pp3.x3d',name='title'),
    meta(content='John Carlson',name='creator'),
    meta(content='John Carlson',name='translator'),
    meta(content='5 May 2015',name='created'),
    meta(content='23 Dec 2022',name='modified'),
    meta(content='A process pipeline between three spheres (try typing on spheres and blue',name='description'),
    meta(content='https://coderextreme.net/x3d/pp3.x3d',name='identifier'),
    meta(content='manual',name='generator')]),
  Scene=Scene(
    children=[
    ProtoDeclare(name='Process',
      ProtoBody=ProtoBody(
        children=[
        Group(
          children=[
          Comment('left'),
          Transform(scale=(0.5,0.5,0.5),
            children=[
            Shape(
              appearance=Appearance(
                material=Material(diffuseColor=(0.7,1,0),transparency=0.5)),
              geometry=Extrusion(creaseAngle=0.785,crossSection=[(1,0),(0.92,-0.38),(0.71,-0.71),(0.38,-0.92),(0,-1),(-0.38,-0.92),(-0.71,-0.71),(-0.92,-0.38),(-1,0),(-0.92,0.38),(-0.71,0.71),(-0.38,0.92),(0,1),(0.38,0.92),(0.71,0.71),(0.92,0.38),(1,0)],spine=[(-2.5,0,0),(-2.0,0,0),(-1.5,0,0)])),
            Comment('<Transform translation="-2.5 0 0"> <Shape> <Text DEF="LeftString" string=\'"l"\'/> </Shape> </Transform> <StringSensor DEF="LeftSensor" enabled="false"/> <TouchSensor DEF="LeftTouch" enabled="true"/>')]),
          Comment('right'),
          Transform(scale=(0.5,0.5,0.5),
            children=[
            Shape(
              appearance=Appearance(
                material=Material(diffuseColor=(0,0.7,1),transparency=0.5)),
              geometry=Extrusion(creaseAngle=0.785,crossSection=[(1,0),(0.92,-0.38),(0.71,-0.71),(0.38,-0.92),(0,-1),(-0.38,-0.92),(-0.71,-0.71),(-0.92,-0.38),(-1,0),(-0.92,0.38),(-0.71,0.71),(-0.38,0.92),(0,1),(0.38,0.92),(0.71,0.71),(0.92,0.38),(1,0)],spine=[(1.5,0,0),(2.0,0,0),(2.5,0,0)])),
            Transform(translation=(2,0,0),
              children=[
              Shape(
                appearance=Appearance(
                  material=Material(DEF='MaterialLightBlue',diffuseColor=(1,1,1))),
                geometry=Text(DEF='RightString',string=["r"]))]),
            StringSensor(DEF='RightSensor',enabled=False),
            TouchSensor(DEF='RightTouch',description='touch to activate')]),
          Comment('up'),
          Transform(scale=(0.5,0.5,0.5),
            children=[
            Shape(
              appearance=Appearance(
                material=Material(diffuseColor=(0,0.7,1),transparency=0.5)),
              geometry=Extrusion(creaseAngle=0.785,crossSection=[(1,0),(0.92,-0.38),(0.71,-0.71),(0.38,-0.92),(0,-1),(-0.38,-0.92),(-0.71,-0.71),(-0.92,-0.38),(-1,0),(-0.92,0.38),(-0.71,0.71),(-0.38,0.92),(0,1),(0.38,0.92),(0.71,0.71),(0.92,0.38),(1,0)],spine=[(0,1.5,0),(0,2.0,0),(0,2.5,0)])),
            Transform(translation=(-0.5,2,0),
              children=[
              Shape(
                appearance=Appearance(
                  material=Material(USE='MaterialLightBlue')),
                geometry=Text(DEF='UpString',string=["u"]))]),
            StringSensor(DEF='UpSensor',enabled=False),
            TouchSensor(DEF='UpTouch',description='touch to activate')]),
          Comment('down'),
          Transform(scale=(0.5,0.5,0.5),
            children=[
            Shape(
              appearance=Appearance(
                material=Material(diffuseColor=(0.7,1,0),transparency=0.5)),
              geometry=Extrusion(creaseAngle=0.785,crossSection=[(1,0),(0.92,-0.38),(0.71,-0.71),(0.38,-0.92),(0,-1),(-0.38,-0.92),(-0.71,-0.71),(-0.92,-0.38),(-1,0),(-0.92,0.38),(-0.71,0.71),(-0.38,0.92),(0,1),(0.38,0.92),(0.71,0.71),(0.92,0.38),(1,0)],spine=[(0,-2.5,0),(0,-2.0,0),(0,-1.5,0)])),
            Comment('<Transform translation="-0.5 -2.5 0"> <Shape> <Text DEF="DownString" string=\'"d"\'/> </Shape> </Transform> <StringSensor DEF="DownSensor" enabled="false"/> <TouchSensor description=\'touch to activate\' DEF="DownTouch" enabled="true"/>')]),
          Comment('center'),
          Transform(
            children=[
            Shape(
              appearance=Appearance(
                material=Material(diffuseColor=(1,0,0.7))),
              geometry=Sphere(),),
            Transform(scale=(0.5,0.5,0.5),translation=(-0.5,0,1),
              children=[
              Shape(
                appearance=Appearance(
                  material=Material(USE='MaterialLightBlue')),
                geometry=Text(DEF='CenterString'))]),
            StringSensor(DEF='CenterSensor',enabled=False),
            TouchSensor(DEF='CenterTouch',description='touch to activate')])]),
        Script(DEF='RightSingleToMultiString',
          field=[
          field(accessType='inputOnly',name='set_rightstring',type='SFString'),
          field(accessType='outputOnly',name='rightlines',type='MFString')],

        sourceCode="""
ecmascript:

function initialize() {
	rightlines = new MFString("");
}

function set_rightstring(rightstr) {
	rightlines = new MFString(rightstr);
}
"""),
        Script(DEF='UpSingleToMultiString',
          field=[
          field(accessType='inputOnly',name='set_upstring',type='SFString'),
          field(accessType='outputOnly',name='uplines',type='MFString')],

        sourceCode="""
ecmascript:

function initialize() {
	uplines = new MFString("");
}

function set_upstring(upstr) {
	uplines = new MFString(upstr);
}
"""),
        Script(DEF='CenterSingleToMultiString',
          field=[
          field(accessType='inputOnly',name='set_centerstring',type='SFString'),
          field(accessType='outputOnly',name='centerlines',type='MFString')],

        sourceCode="""
ecmascript:

function initialize() {
	centerlines = new MFString("");
}

function set_centerstring(centerstr) {
	centerlines = new MFString(centerstr);
}
"""),
        ROUTE(fromField='enteredText',fromNode='CenterSensor',toField='set_centerstring',toNode='CenterSingleToMultiString'),
        ROUTE(fromField='centerlines',fromNode='CenterSingleToMultiString',toField='set_string',toNode='CenterString'),
        ROUTE(fromField='isOver',fromNode='CenterTouch',toField='set_enabled',toNode='CenterSensor'),
        ROUTE(fromField='enteredText',fromNode='RightSensor',toField='set_rightstring',toNode='RightSingleToMultiString'),
        ROUTE(fromField='rightlines',fromNode='RightSingleToMultiString',toField='set_string',toNode='RightString'),
        ROUTE(fromField='isOver',fromNode='RightTouch',toField='set_enabled',toNode='RightSensor'),
        ROUTE(fromField='enteredText',fromNode='UpSensor',toField='set_upstring',toNode='UpSingleToMultiString'),
        ROUTE(fromField='uplines',fromNode='UpSingleToMultiString',toField='set_string',toNode='UpString'),
        ROUTE(fromField='isOver',fromNode='UpTouch',toField='set_enabled',toNode='UpSensor')])),
    NavigationInfo(),
    Viewpoint(description='Process pipes',orientation=(1,0,0,-0.4),position=(0,5,12)),
    Transform(translation=(0,-2.5,0),
      children=[
      ProtoInstance(name='Process')]),
    Transform(
      children=[
      ProtoInstance(name='Process')]),
    Transform(translation=(0,2.5,0),
      children=[
      ProtoInstance(name='Process')])])
)

### X3D model conversion complete ###

####################################################################################################
# Self-test diagnostics
####################################################################################################

print('Self-test diagnostics for pp3.py:')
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

print("python pp3.py model loading and self-test diagnostics complete.")
