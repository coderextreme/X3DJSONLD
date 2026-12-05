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
meta3.content = "BallBounceSimple.x3d"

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
meta8.name = "reference"
meta8.content = "originals/ball_bounce_simple.x3dv"

head1.children.append(meta8)
meta9 = x3d.meta()
meta9.name = "translated"
meta9.content = "26 December 2008"

head1.children.append(meta9)
meta10 = x3d.meta()
meta10.name = "modified"
meta10.content = "20 October 2019"

head1.children.append(meta10)
meta11 = x3d.meta()
meta11.name = "reference"
meta11.content = "http://www.xj3d.org/extensions/index.html#Physics"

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
meta14.content = "https://www.web3d.org/x3d/content/examples/Basic/RigidBodyPhysics/BallBounceSimple.x3d"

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
WorldInfo19.title = "BallBounceSimple.x3d"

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
Box31 = x3d.Box()
Box31.size = [20,0.1,20]

Shape28.geometry = Box31

CollidableShape27.shape = Shape28

Group21.children.append(CollidableShape27)

Scene18.children.append(Group21)
RigidBodyCollection32 = x3d.RigidBodyCollection(DEF="BODY-COLLECTION")
RigidBody33 = x3d.RigidBody(DEF="BODY-1")
RigidBody33.position = [0,2,0]
CollidableShape34 = x3d.CollidableShape(USE="BALL-GEOM")

RigidBody33.geometry.append(CollidableShape34)

RigidBodyCollection32.bodies.append(RigidBody33)

Scene18.children.append(RigidBodyCollection32)
CollisionSensor35 = x3d.CollisionSensor(DEF="COLLISION-OUTPUT")
CollisionCollection36 = x3d.CollisionCollection(DEF="COLLISION-GROUP")
CollisionCollection36.bounce = 1
CollisionCollection36.minBounceSpeed = 1
CollidableShape37 = x3d.CollidableShape(USE="BALL-GEOM")

CollisionCollection36.collidables.append(CollidableShape37)
CollidableShape38 = x3d.CollidableShape(USE="GROUND-GEOM")

CollisionCollection36.collidables.append(CollidableShape38)

CollisionSensor35.collider.append(CollisionCollection36)

Scene18.children.append(CollisionSensor35)
ROUTE39 = x3d.ROUTE()
ROUTE39.fromField = "contacts"
ROUTE39.fromNode = "COLLISION-OUTPUT"
ROUTE39.toField = "set_contacts"
ROUTE39.toNode = "BODY-COLLECTION"

Scene18.children.append(ROUTE39)

X3D0.Scene = Scene18
with open("../physics/BallBounceSimple.new.python.x3d", mode="w", encoding="utf-8") as f:
    f.write(X3D0.XML())
    f.close()
with open("../physics/BallBounceSimple.new.python.x3dv", mode="w", encoding="utf-8") as f:
    f.write(X3D0.VRML())
    f.close()
#with open("../physics/BallBounceSimple.new.python.x3dj", mode="w", encoding="utf-8") as f:
#    x3djson = X3D0.JSON()
#    f.write(x3djson)
#    validateX3DJSON(False, x3djson)
#    f.close()
