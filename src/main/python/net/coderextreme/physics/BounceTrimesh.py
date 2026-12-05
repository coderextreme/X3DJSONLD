# pylint: disable=missing-module-docstring,line-too-long,invalid-name
import x3d

# from x3d_validator import validateX3DJSON
X3D0 = x3d.X3D()
X3D0.profile = "Immersive"
X3D0.version = "3.2"
head1 = x3d.head()
component2 = x3d.component()
component2.name = "RigidBodyPhysics"
component2.level = 2

head1.children.append(component2)
meta3 = x3d.meta()
meta3.name = "title"
meta3.content = "BounceTrimesh.x3d"

head1.children.append(meta3)
meta4 = x3d.meta()
meta4.name = "description"
meta4.content = "Example scene for RigidBodyPhysics component"

head1.children.append(meta4)
meta5 = x3d.meta()
meta5.name = "creator"
meta5.content = "Alan Hudson and Justin Couch"

head1.children.append(meta5)
meta6 = x3d.meta()
meta6.name = "translator"
meta6.content = "Don Brutzman"

head1.children.append(meta6)
meta7 = x3d.meta()
meta7.name = "created"
meta7.content = "1 January 2008"

head1.children.append(meta7)
meta8 = x3d.meta()
meta8.name = "translated"
meta8.content = "26 December 2008"

head1.children.append(meta8)
meta9 = x3d.meta()
meta9.name = "modified"
meta9.content = "20 October 2019"

head1.children.append(meta9)
meta10 = x3d.meta()
meta10.name = "reference"
meta10.content = "http://www.xj3d.org/extensions/index.html#Physics"

head1.children.append(meta10)
meta11 = x3d.meta()
meta11.name = "reference"
meta11.content = "originals/bounce_trimesh.x3dv"

head1.children.append(meta11)
meta12 = x3d.meta()
meta12.name = "reference"
meta12.content = "https://www.web3d.org/x3d/specifications/ISO-IEC-FDIS-19775-1.2-X3D-AbstractSpecification/Part01/components/rigid_physics.html"

head1.children.append(meta12)
meta13 = x3d.meta()
meta13.name = "warning"
meta13.content = "under development"

head1.children.append(meta13)
meta14 = x3d.meta()
meta14.name = "identifier"
meta14.content = "https://www.web3d.org/x3d/content/examples/Basic/RigidBodyPhysics/BounceTrimesh.x3d"

head1.children.append(meta14)
meta15 = x3d.meta()
meta15.name = "generator"
meta15.content = "X3D-Edit 3.3, https://www.web3d.org/x3d/tools/X3D-Edit"

head1.children.append(meta15)
meta16 = x3d.meta()
meta16.name = "generator"
meta16.content = "Xj3D converter, http://www.xj3d.org"

head1.children.append(meta16)
meta17 = x3d.meta()
meta17.name = "license"
meta17.content = "../license.html"

head1.children.append(meta17)

X3D0.head = head1
Scene18 = x3d.Scene()
WorldInfo19 = x3d.WorldInfo()
WorldInfo19.title = "BounceTrimesh.x3d"

Scene18.children.append(WorldInfo19)
Viewpoint20 = x3d.Viewpoint()
Viewpoint20.position = [0,0,4]

Scene18.children.append(Viewpoint20)
Group21 = x3d.Group()
CollidableShape22 = x3d.CollidableShape(DEF="BALL-GEOM")
Shape23 = x3d.Shape()
Appearance24 = x3d.Appearance()
Material25 = x3d.Material()
Material25.emissiveColor = [1,0,0]

Appearance24.material = Material25

Shape23.appearance = Appearance24
Sphere26 = x3d.Sphere()
Sphere26.radius = 0.1

Shape23.geometry = Sphere26

CollidableShape22.shape = Shape23

Group21.children.append(CollidableShape22)
CollidableShape27 = x3d.CollidableShape(DEF="GROUND-GEOM")
CollidableShape27.translation = [0,-0.5,0]
Shape28 = x3d.Shape()
Appearance29 = x3d.Appearance()
Material30 = x3d.Material()
Material30.emissiveColor = [0,1,0]

Appearance29.material = Material30

Shape28.appearance = Appearance29
TriangleSet31 = x3d.TriangleSet()
Coordinate32 = x3d.Coordinate()
Coordinate32.point = [(-10, 0, 10),(10, 0, 10),(10, 0, -10),(-10, 0, 10),(10, 0, -10),(-10, 0, -10)]

TriangleSet31.coord = Coordinate32

Shape28.geometry = TriangleSet31

CollidableShape27.shape = Shape28

Group21.children.append(CollidableShape27)

Scene18.children.append(Group21)
Transform33 = x3d.Transform()
Transform33.translation = [1,1,0]
Shape34 = x3d.Shape()
Appearance35 = x3d.Appearance()
Material36 = x3d.Material(DEF="INDICATOR-MATERIAL")
Material36.emissiveColor = [0,0,1]

Appearance35.material = Material36

Shape34.appearance = Appearance35
Sphere37 = x3d.Sphere()
Sphere37.radius = 0.2

Shape34.geometry = Sphere37

Transform33.children.append(Shape34)

Scene18.children.append(Transform33)
RigidBodyCollection38 = x3d.RigidBodyCollection(DEF="BODY-COLLECTION")
RigidBody39 = x3d.RigidBody(DEF="BODY-1")
RigidBody39.position = [0,2,0]
CollidableShape40 = x3d.CollidableShape(USE="BALL-GEOM")

RigidBody39.geometry.append(CollidableShape40)

RigidBodyCollection38.bodies.append(RigidBody39)

Scene18.children.append(RigidBodyCollection38)
CollisionSensor41 = x3d.CollisionSensor(DEF="COLLISION-OUTPUT")
CollisionCollection42 = x3d.CollisionCollection(DEF="COLLISION-GROUP")
CollisionCollection42.bounce = 1
CollisionCollection42.minBounceSpeed = 1
CollidableShape43 = x3d.CollidableShape(USE="BALL-GEOM")

CollisionCollection42.collidables.append(CollidableShape43)
CollidableShape44 = x3d.CollidableShape(USE="GROUND-GEOM")

CollisionCollection42.collidables.append(CollidableShape44)

CollisionSensor41.collider.append(CollisionCollection42)

Scene18.children.append(CollisionSensor41)
Script45 = x3d.Script(DEF="CONTACT-SCRIPT")
Script45.directOutput = True
field46 = x3d.field()
field46.name = "activeSensor"
field46.accessType = "inputOnly"
field46.type = "SFBool"

Script45.field.append(field46)
field47 = x3d.field()
field47.name = "indicatorColor"
field47.accessType = "outputOnly"
field47.type = "SFColor"

Script45.field.append(field47)
field48 = x3d.field()
field48.name = "set_jointContacts"
field48.accessType = "inputOnly"
field48.type = "MFNode"

Script45.field.append(field48)
field49 = x3d.field()
field49.name = "correctedContacts"
field49.accessType = "outputOnly"
field49.type = "MFNode"

Script45.field.append(field49)
field50 = x3d.field()
field50.name = "ground"
field50.accessType = "initializeOnly"
field50.type = "SFNode"
CollidableShape51 = x3d.CollidableShape(USE="GROUND-GEOM")

field50.children.append(CollidableShape51)

Script45.field.append(field50)

Script45.sourceCode = '''ecmascript:\n"+
"    function set_jointContacts(val) {\n"+
"      for(i = 0; i < val.length; i++) {\n"+
"        if(val[i].geometry1.equals(ground)) {\n"+
"	  val[i].geometry1 = null;\n"+
"	  val[i].body1 = null;\n"+
"	  val[i].bounce = 1;\n"+
"	}\n"+
"\n"+
"        if(val[i].geometry2.equals(ground)) {\n"+
"	  val[i].geometry2 = null;\n"+
"	  val[i].body2 = null;\n"+
"	  val[i].bounce = 1;\n"+
"	}\n"+
"      }\n"+
"      correctedContacts = val;\n"+
"    }\n"+
"\n"+
"    function activeSensor(val) {\n"+
"      if(val) {\n"+
"        indicatorColor.r = 0;\n"+
"        indicatorColor.g = 1;\n"+
"        indicatorColor.b = 0;\n"+
"      }	else {\n"+
"        indicatorColor.r = 1;\n"+
"        indicatorColor.g = 0;\n"+
"        indicatorColor.b = 0;\n"+
"      }\n"+
"    }'''

Scene18.children.append(Script45)
ROUTE52 = x3d.ROUTE()
ROUTE52.fromField = "contacts"
ROUTE52.fromNode = "COLLISION-OUTPUT"
ROUTE52.toField = "set_jointContacts"
ROUTE52.toNode = "CONTACT-SCRIPT"

Scene18.children.append(ROUTE52)
ROUTE53 = x3d.ROUTE()
ROUTE53.fromField = "isActive"
ROUTE53.fromNode = "COLLISION-OUTPUT"
ROUTE53.toField = "activeSensor"
ROUTE53.toNode = "CONTACT-SCRIPT"

Scene18.children.append(ROUTE53)
ROUTE54 = x3d.ROUTE()
ROUTE54.fromField = "indicatorColor"
ROUTE54.fromNode = "CONTACT-SCRIPT"
ROUTE54.toField = "emissiveColor"
ROUTE54.toNode = "INDICATOR-MATERIAL"

Scene18.children.append(ROUTE54)
ROUTE55 = x3d.ROUTE()
ROUTE55.fromField = "correctedContacts"
ROUTE55.fromNode = "CONTACT-SCRIPT"
ROUTE55.toField = "set_contacts"
ROUTE55.toNode = "BODY-COLLECTION"

Scene18.children.append(ROUTE55)

X3D0.Scene = Scene18
with open("../physics/BounceTrimesh.new.python.x3d", mode="w", encoding="utf-8") as f:
    f.write(X3D0.XML())
    f.close()
with open("../physics/BounceTrimesh.new.python.x3dv", mode="w", encoding="utf-8") as f:
    f.write(X3D0.VRML())
    f.close()
#with open("../physics/BounceTrimesh.new.python.x3dj", mode="w", encoding="utf-8") as f:
#    x3djson = X3D0.JSON()
#    f.write(x3djson)
#    validateX3DJSON(False, x3djson)
#    f.close()
