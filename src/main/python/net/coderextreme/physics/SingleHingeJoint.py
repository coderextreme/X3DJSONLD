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
meta3.content = "SingleHingeJoint.x3d"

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
meta11.content = "originals/single_hinge_joint.x3dv"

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
meta14.content = "https://www.web3d.org/x3d/content/examples/Basic/RigidBodyPhysics/SingleHingeJoint.x3d"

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
meta17.content = "../../license.html"

head1.children.append(meta17)

X3D0.head = head1
Scene18 = x3d.Scene()
WorldInfo19 = x3d.WorldInfo()
WorldInfo19.title = "SingleHingeJoint.x3d"

Scene18.children.append(WorldInfo19)
Viewpoint20 = x3d.Viewpoint()
Viewpoint20.position = [0,0,4]

Scene18.children.append(Viewpoint20)
Group21 = x3d.Group()
CollidableShape22 = x3d.CollidableShape(DEF="BOX-GEOM-1")
Shape23 = x3d.Shape()
Appearance24 = x3d.Appearance()
Material25 = x3d.Material()
Material25.emissiveColor = [1,0,0]

Appearance24.material = Material25

Shape23.appearance = Appearance24
Box26 = x3d.Box()
Box26.size = [0.3,0.02,0.02]

Shape23.geometry = Box26

CollidableShape22.shape = Shape23

Group21.children.append(CollidableShape22)
CollidableShape27 = x3d.CollidableShape(DEF="BOX-GEOM-2")
Shape28 = x3d.Shape()
Appearance29 = x3d.Appearance()
Material30 = x3d.Material()
Material30.emissiveColor = [0,0,1]

Appearance29.material = Material30

Shape28.appearance = Appearance29
Box31 = x3d.Box()
Box31.size = [0.3,0.02,0.02]

Shape28.geometry = Box31

CollidableShape27.shape = Shape28

Group21.children.append(CollidableShape27)
CollidableShape32 = x3d.CollidableShape(DEF="BOX-GEOM-3")
Shape33 = x3d.Shape()
Appearance34 = x3d.Appearance()
Material35 = x3d.Material()
Material35.emissiveColor = [0,1,0]

Appearance34.material = Material35

Shape33.appearance = Appearance34
Box36 = x3d.Box()
Box36.size = [0.3,0.02,0.02]

Shape33.geometry = Box36

CollidableShape32.shape = Shape33

Group21.children.append(CollidableShape32)

Scene18.children.append(Group21)
RigidBodyCollection37 = x3d.RigidBodyCollection()
RigidBody38 = x3d.RigidBody(DEF="BODY-1")
RigidBody38.mass = 10000
RigidBody38.position = [-0.3,0,0]
RigidBody38.useGlobalGravity = False
CollidableShape39 = x3d.CollidableShape(USE="BOX-GEOM-1")

RigidBody38.geometry.append(CollidableShape39)

RigidBodyCollection37.bodies.append(RigidBody38)
RigidBody40 = x3d.RigidBody(DEF="BODY-2")
RigidBody40.angularDampingFactor = 0
CollidableShape41 = x3d.CollidableShape(USE="BOX-GEOM-2")

RigidBody40.geometry.append(CollidableShape41)

RigidBodyCollection37.bodies.append(RigidBody40)
RigidBody42 = x3d.RigidBody(DEF="BODY-3")
RigidBody42.angularDampingFactor = 0
RigidBody42.mass = 0.1
RigidBody42.position = [0.3,0,0]
CollidableShape43 = x3d.CollidableShape(USE="BOX-GEOM-3")

RigidBody42.geometry.append(CollidableShape43)

RigidBodyCollection37.bodies.append(RigidBody42)
SingleAxisHingeJoint44 = x3d.SingleAxisHingeJoint()
SingleAxisHingeJoint44.anchorPoint = [-0.15,0,0]
RigidBody45 = x3d.RigidBody(USE="BODY-1")

SingleAxisHingeJoint44.body1.append(RigidBody45)
RigidBody46 = x3d.RigidBody(USE="BODY-2")

SingleAxisHingeJoint44.body2.append(RigidBody46)

RigidBodyCollection37.joints.append(SingleAxisHingeJoint44)
SingleAxisHingeJoint47 = x3d.SingleAxisHingeJoint()
SingleAxisHingeJoint47.anchorPoint = [0.15,0,0]
RigidBody48 = x3d.RigidBody(USE="BODY-2")

SingleAxisHingeJoint47.body1.append(RigidBody48)
RigidBody49 = x3d.RigidBody(USE="BODY-3")

SingleAxisHingeJoint47.body2.append(RigidBody49)

RigidBodyCollection37.joints.append(SingleAxisHingeJoint47)

Scene18.children.append(RigidBodyCollection37)

X3D0.Scene = Scene18
with open("../physics/SingleHingeJoint.new.python.x3d", mode="w", encoding="utf-8") as f:
    f.write(X3D0.XML())
    f.close()
with open("../physics/SingleHingeJoint.new.python.x3dv", mode="w", encoding="utf-8") as f:
    f.write(X3D0.VRML())
    f.close()
#with open("../physics/SingleHingeJoint.new.python.x3dj", mode="w", encoding="utf-8") as f:
#    x3djson = X3D0.JSON()
#    f.write(x3djson)
#    validateX3DJSON(False, x3djson)
#    f.close()
