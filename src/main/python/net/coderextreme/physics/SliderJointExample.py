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
meta3.content = "SliderJointExample.x3d"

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
meta9.content = "4 February 2024"

head1.children.append(meta9)
meta10 = x3d.meta()
meta10.name = "reference"
meta10.content = "http://www.xj3d.org/extensions/index.html#Physics"

head1.children.append(meta10)
meta11 = x3d.meta()
meta11.name = "reference"
meta11.content = "originals/slider_joint.x3dv"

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
meta14.content = "https://www.web3d.org/x3d/content/examples/Basic/RigidBodyPhysics/SliderJointExample.x3d"

head1.children.append(meta14)
meta15 = x3d.meta()
meta15.name = "generator"
meta15.content = "X3D-Edit 4.0, https://www.web3d.org/x3d/tools/X3D-Edit"

head1.children.append(meta15)
meta16 = x3d.meta()
meta16.name = "license"
meta16.content = "../../license.html"

head1.children.append(meta16)

X3D0.head = head1
Scene17 = x3d.Scene()
WorldInfo18 = x3d.WorldInfo()
WorldInfo18.title = "SliderJointExample.x3d"

Scene17.children.append(WorldInfo18)
Group19 = x3d.Group()
CollidableShape20 = x3d.CollidableShape(DEF="SPHERE-GEOM-1")
Shape21 = x3d.Shape()
Appearance22 = x3d.Appearance()
Material23 = x3d.Material()
Material23.emissiveColor = [1,0,0]

Appearance22.material = Material23

Shape21.appearance = Appearance22
Sphere24 = x3d.Sphere()
Sphere24.radius = 0.2

Shape21.geometry = Sphere24

CollidableShape20.shape = Shape21

Group19.children.append(CollidableShape20)
CollidableShape25 = x3d.CollidableShape(DEF="SPHERE-GEOM-2")
Shape26 = x3d.Shape()
Appearance27 = x3d.Appearance()
Material28 = x3d.Material()
Material28.emissiveColor = [0,0,1]

Appearance27.material = Material28

Shape26.appearance = Appearance27
Sphere29 = x3d.Sphere()
Sphere29.radius = 0.2

Shape26.geometry = Sphere29

CollidableShape25.shape = Shape26

Group19.children.append(CollidableShape25)

Scene17.children.append(Group19)
RigidBodyCollection30 = x3d.RigidBodyCollection()
RigidBody31 = x3d.RigidBody(DEF="BODY-1")
RigidBody31.mass = 0.1
RigidBody31.position = [-0.3,0,0]
RigidBody31.useGlobalGravity = False
CollidableShape32 = x3d.CollidableShape(USE="SPHERE-GEOM-1")

RigidBody31.geometry.append(CollidableShape32)

RigidBodyCollection30.bodies.append(RigidBody31)
RigidBody33 = x3d.RigidBody(DEF="BODY-2")
RigidBody33.angularDampingFactor = 0
RigidBody33.linearVelocity = [0.1,0,0]
RigidBody33.mass = 0.1
RigidBody33.position = [0.3,0,0]
RigidBody33.useGlobalGravity = False
CollidableShape34 = x3d.CollidableShape(USE="SPHERE-GEOM-2")

RigidBody33.geometry.append(CollidableShape34)

RigidBodyCollection30.bodies.append(RigidBody33)
SliderJoint35 = x3d.SliderJoint()
SliderJoint35.axis = [1,0,0]
RigidBody36 = x3d.RigidBody(USE="BODY-1")

SliderJoint35.body1.append(RigidBody36)
RigidBody37 = x3d.RigidBody(USE="BODY-2")

SliderJoint35.body2.append(RigidBody37)

RigidBodyCollection30.joints.append(SliderJoint35)

Scene17.children.append(RigidBodyCollection30)
TimeSensor38 = x3d.TimeSensor(DEF="TS")
TimeSensor38.cycleInterval = 10
TimeSensor38.loop = True

Scene17.children.append(TimeSensor38)
PositionInterpolator39 = x3d.PositionInterpolator(DEF="PI")
PositionInterpolator39.key = [0,0.25,0.5,0.75,1]
PositionInterpolator39.keyValue = [(-1, 0, 0),(0, 1, 0),(1, 0, 0),(0, -1, 0),(-1, 0, 0)]

Scene17.children.append(PositionInterpolator39)
ROUTE40 = x3d.ROUTE()
ROUTE40.fromField = "fraction_changed"
ROUTE40.fromNode = "TS"
ROUTE40.toField = "set_fraction"
ROUTE40.toNode = "PI"

Scene17.children.append(ROUTE40)
ROUTE41 = x3d.ROUTE()
ROUTE41.fromField = "value_changed"
ROUTE41.fromNode = "PI"
ROUTE41.toField = "position"
ROUTE41.toNode = "BODY-2"

Scene17.children.append(ROUTE41)

X3D0.Scene = Scene17
with open("../physics/SliderJointExample.new.python.x3d", mode="w", encoding="utf-8") as f:
    f.write(X3D0.XML())
    f.close()
with open("../physics/SliderJointExample.new.python.x3dv", mode="w", encoding="utf-8") as f:
    f.write(X3D0.VRML())
    f.close()
#with open("../physics/SliderJointExample.new.python.x3dj", mode="w", encoding="utf-8") as f:
#    x3djson = X3D0.JSON()
#    f.write(x3djson)
#    validateX3DJSON(False, x3djson)
#    f.close()
