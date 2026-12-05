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
meta3.content = "DoubleHingeJoint.x3d"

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
meta11.content = "originals/double_hinge_joint.x3dv"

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
meta14.content = "https://www.web3d.org/x3d/content/examples/Basic/RigidBodyPhysics/DoubleHingeJoint.x3d"

head1.children.append(meta14)
meta15 = x3d.meta()
meta15.name = "generator"
meta15.content = "X3D-Edit 4.0, https://www.web3d.org/x3d/tools/X3D-Edit"

head1.children.append(meta15)
meta16 = x3d.meta()
meta16.name = "generator"
meta16.content = "Xj3D converter, http://www.xj3d.org"

head1.children.append(meta16)
meta17 = x3d.meta()
meta17.name = "license"
meta17.content = "../../license.html"

head1.children.append(meta17)

X3D0.head = head1
Scene18 = x3d.Scene()
WorldInfo19 = x3d.WorldInfo()
WorldInfo19.title = "DoubleHingeJoint.x3d"

Scene18.children.append(WorldInfo19)
Group20 = x3d.Group()
CollidableShape21 = x3d.CollidableShape(DEF="SPHERE-GEOM-1")
Shape22 = x3d.Shape()
Appearance23 = x3d.Appearance()
Material24 = x3d.Material()
Material24.emissiveColor = [1,0,0]

Appearance23.material = Material24

Shape22.appearance = Appearance23
Sphere25 = x3d.Sphere()
Sphere25.radius = 0.2

Shape22.geometry = Sphere25

CollidableShape21.shape = Shape22

Group20.children.append(CollidableShape21)
CollidableShape26 = x3d.CollidableShape(DEF="SPHERE-GEOM-2")
Shape27 = x3d.Shape()
Appearance28 = x3d.Appearance()
Material29 = x3d.Material()
Material29.emissiveColor = [0,0,1]

Appearance28.material = Material29

Shape27.appearance = Appearance28
Sphere30 = x3d.Sphere()
Sphere30.radius = 0.2

Shape27.geometry = Sphere30

CollidableShape26.shape = Shape27

Group20.children.append(CollidableShape26)

Scene18.children.append(Group20)
RigidBodyCollection31 = x3d.RigidBodyCollection()
RigidBody32 = x3d.RigidBody(DEF="BODY-1")
RigidBody32.mass = 0.1
RigidBody32.position = [-0.3,0,0]
RigidBody32.useGlobalGravity = False
CollidableShape33 = x3d.CollidableShape(USE="SPHERE-GEOM-1")

RigidBody32.geometry.append(CollidableShape33)

RigidBodyCollection31.bodies.append(RigidBody32)
RigidBody34 = x3d.RigidBody(DEF="BODY-2")
RigidBody34.angularDampingFactor = 0
RigidBody34.linearVelocity = [0.1,0,0]
RigidBody34.mass = 0.1
RigidBody34.position = [0.3,0,0]
RigidBody34.useGlobalGravity = False
CollidableShape35 = x3d.CollidableShape(USE="SPHERE-GEOM-2")

RigidBody34.geometry.append(CollidableShape35)

RigidBodyCollection31.bodies.append(RigidBody34)
SliderJoint36 = x3d.SliderJoint()
SliderJoint36.axis = [1,0,0]
RigidBody37 = x3d.RigidBody(USE="BODY-1")

SliderJoint36.body1.append(RigidBody37)
RigidBody38 = x3d.RigidBody(USE="BODY-2")

SliderJoint36.body2.append(RigidBody38)

RigidBodyCollection31.joints.append(SliderJoint36)

Scene18.children.append(RigidBodyCollection31)
TimeSensor39 = x3d.TimeSensor(DEF="TS")
TimeSensor39.cycleInterval = 10
TimeSensor39.loop = True

Scene18.children.append(TimeSensor39)
PositionInterpolator40 = x3d.PositionInterpolator(DEF="PI")
PositionInterpolator40.key = [0,0.25,0.5,0.75,1]
PositionInterpolator40.keyValue = [(-1, 0, 0),(0, 1, 0),(1, 0, 0),(0, -1, 0),(-1, 0, 0)]

Scene18.children.append(PositionInterpolator40)
ROUTE41 = x3d.ROUTE()
ROUTE41.fromField = "fraction_changed"
ROUTE41.fromNode = "TS"
ROUTE41.toField = "set_fraction"
ROUTE41.toNode = "PI"

Scene18.children.append(ROUTE41)
ROUTE42 = x3d.ROUTE()
ROUTE42.fromField = "value_changed"
ROUTE42.fromNode = "PI"
ROUTE42.toField = "position"
ROUTE42.toNode = "BODY-2"

Scene18.children.append(ROUTE42)

X3D0.Scene = Scene18
with open("../physics/DoubleHingeJoint.new.python.x3d", mode="w", encoding="utf-8") as f:
    f.write(X3D0.XML())
    f.close()
with open("../physics/DoubleHingeJoint.new.python.x3dv", mode="w", encoding="utf-8") as f:
    f.write(X3D0.VRML())
    f.close()
#with open("../physics/DoubleHingeJoint.new.python.x3dj", mode="w", encoding="utf-8") as f:
#    x3djson = X3D0.JSON()
#    f.write(x3djson)
#    validateX3DJSON(False, x3djson)
#    f.close()
