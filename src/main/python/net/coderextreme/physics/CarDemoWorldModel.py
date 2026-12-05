# pylint: disable=missing-module-docstring,line-too-long,invalid-name
import x3d

# from x3d_validator import validateX3DJSON
X3D0 = x3d.X3D()
X3D0.profile = "Interchange"
X3D0.version = "3.2"
head1 = x3d.head()
meta2 = x3d.meta()
meta2.name = "title"
meta2.content = "CarDemoWorldModel.x3d"

head1.children.append(meta2)
meta3 = x3d.meta()
meta3.name = "description"
meta3.content = "Example scene for RigidBodyPhysics component"

head1.children.append(meta3)
meta4 = x3d.meta()
meta4.name = "creator"
meta4.content = "Alan Hudson and Justin Couch"

head1.children.append(meta4)
meta5 = x3d.meta()
meta5.name = "translator"
meta5.content = "Don Brutzman"

head1.children.append(meta5)
meta6 = x3d.meta()
meta6.name = "created"
meta6.content = "1 January 2008"

head1.children.append(meta6)
meta7 = x3d.meta()
meta7.name = "translated"
meta7.content = "30 December 2008"

head1.children.append(meta7)
meta8 = x3d.meta()
meta8.name = "modified"
meta8.content = "20 October 2019"

head1.children.append(meta8)
meta9 = x3d.meta()
meta9.name = "reference"
meta9.content = "http://www.xj3d.org/extensions/index.html#Physics"

head1.children.append(meta9)
meta10 = x3d.meta()
meta10.name = "reference"
meta10.content = "originals/car/main.x3dv"

head1.children.append(meta10)
meta11 = x3d.meta()
meta11.name = "reference"
meta11.content = "originals/car/worldModel.x3dv"

head1.children.append(meta11)
meta12 = x3d.meta()
meta12.name = "reference"
meta12.content = "http://www.xj3d.org/extensions/rigid_physics_examples.html"

head1.children.append(meta12)
meta13 = x3d.meta()
meta13.name = "reference"
meta13.content = "https://www.web3d.org/x3d/specifications/ISO-IEC-FDIS-19775-1.2-X3D-AbstractSpecification/Part01/components/rigid_physics.html"

head1.children.append(meta13)
meta14 = x3d.meta()
meta14.name = "warning"
meta14.content = "under development"

head1.children.append(meta14)
meta15 = x3d.meta()
meta15.name = "identifier"
meta15.content = "https://www.web3d.org/x3d/content/examples/Basic/RigidBodyPhysics/CarDemoWorldModel.x3d"

head1.children.append(meta15)
meta16 = x3d.meta()
meta16.name = "generator"
meta16.content = "X3D-Edit 3.3, https://www.web3d.org/x3d/tools/X3D-Edit"

head1.children.append(meta16)
meta17 = x3d.meta()
meta17.name = "generator"
meta17.content = "Xj3D converter, http://www.xj3d.org"

head1.children.append(meta17)
meta18 = x3d.meta()
meta18.name = "license"
meta18.content = "../../license.html"

head1.children.append(meta18)

X3D0.head = head1
Scene19 = x3d.Scene()
WorldInfo20 = x3d.WorldInfo()
WorldInfo20.title = "CarDemoWorldModel.x3d"

Scene19.children.append(WorldInfo20)
Transform21 = x3d.Transform(DEF="Ramp1")
Transform21.rotation = [0,0,-1,0.135494]
Transform21.translation = [347.056,4.87479,-376.17]
Shape22 = x3d.Shape()
Appearance23 = x3d.Appearance(DEF="RAMP")
ImageTexture24 = x3d.ImageTexture(DEF="TEXAG_1")
ImageTexture24.url = ["originals/car/textures/wall-stone-001.jpg","https://www.web3d.org/x3d/content/examples/Basic/RigidBodyPhysics/originals/car/textures/wall-stone-001.jpg"]

Appearance23.texture = ImageTexture24

Shape22.appearance = Appearance23
Box25 = x3d.Box()
Box25.size = [90,1,70]

Shape22.geometry = Box25

Transform21.children.append(Shape22)

Scene19.children.append(Transform21)
Transform26 = x3d.Transform(DEF="Ramp2")
Transform26.translation = [301.193,1.4,-376.315]
Shape27 = x3d.Shape()
Appearance28 = x3d.Appearance()
ImageTexture29 = x3d.ImageTexture(USE="TEXAG_1")

Appearance28.texture = ImageTexture29

Shape27.appearance = Appearance28
IndexedFaceSet30 = x3d.IndexedFaceSet(DEF="_0")
IndexedFaceSet30.coordIndex = [0,1,3,2,-1,4,5,7,6,-1,6,7,1,0,-1,2,3,5,4,-1,6,0,2,4,-1,1,7,5,3,-1]
IndexedFaceSet30.creaseAngle = 0.5
IndexedFaceSet30.texCoordIndex = [0,1,3,2,-1,4,5,7,6,-1,6,7,1,0,-1,2,3,5,4,-1,6,0,2,4,-1,1,7,5,3,-1]
Coordinate31 = x3d.Coordinate()
Coordinate31.point = [(-1.5, 10, 35),(-1.5, -10, 35),(1.5, 10, 35),(1.5, -10, 35),(1.5, 10, -35),(1.5, -10, -35),(-1.5, 10, -35),(-1.5, -10, -35)]

IndexedFaceSet30.coord = Coordinate31
TextureCoordinate32 = x3d.TextureCoordinate()
TextureCoordinate32.point = [(0.478571, 0.642857),(0.478571, 0.357143),(0.521429, 0.642857),(0.521429, 0.357143),(0.478571, 0.642857),(0.478571, 0.357143),(0.521429, 0.642857),(0.521429, 0.357143)]

IndexedFaceSet30.texCoord = TextureCoordinate32

Shape27.geometry = IndexedFaceSet30

Transform26.children.append(Shape27)

Scene19.children.append(Transform26)
Transform33 = x3d.Transform(DEF="TallBuilding")
Transform33.translation = [-163.719,24,-590.325]
Shape34 = x3d.Shape()
Appearance35 = x3d.Appearance()
ImageTexture36 = x3d.ImageTexture(DEF="TEXAG_3")
ImageTexture36.url = ["originals/car/textures/019619.jpg","https://www.web3d.org/x3d/content/examples/Basic/RigidBodyPhysics/originals/car/textures/019619.jpg"]

Appearance35.texture = ImageTexture36

Shape34.appearance = Appearance35
IndexedFaceSet37 = x3d.IndexedFaceSet(DEF="_1")
IndexedFaceSet37.coordIndex = [0,1,3,2,-1,4,5,7,6,-1,6,7,1,0,-1,2,3,5,4,-1,1,7,5,3,-1]
IndexedFaceSet37.creaseAngle = 0.5
IndexedFaceSet37.texCoordIndex = [0,1,3,2,-1,4,5,7,6,-1,8,9,11,10,-1,12,13,15,14,-1,16,17,19,18,-1]
Coordinate38 = x3d.Coordinate()
Coordinate38.point = [(-20, 24, 20),(-20, -24, 20),(20, 24, 20),(20, -24, 20),(20, 24, -20),(20, -24, -20),(-20, 24, -20),(-20, -24, -20)]

IndexedFaceSet37.coord = Coordinate38
TextureCoordinate39 = x3d.TextureCoordinate()
TextureCoordinate39.point = [(0, 1),(0, 0),(1, 1),(1, 0),(0, 1),(0, 0),(1, 1),(1, 0),(0, 1),(0, 0),(1, 1),(1, 0),(0, 1),(0, 0),(1, 1),(1, 0),(0, 1),(0, 0),(1, 1),(1, 0)]

IndexedFaceSet37.texCoord = TextureCoordinate39

Shape34.geometry = IndexedFaceSet37

Transform33.children.append(Shape34)

Scene19.children.append(Transform33)
Transform40 = x3d.Transform()
Transform40.translation = [-163.719,24,-590.325]
Shape41 = x3d.Shape()
Appearance42 = x3d.Appearance()
ImageTexture43 = x3d.ImageTexture(DEF="TEXAG_4")
ImageTexture43.url = ["originals/car/textures/stone0.gif","https://www.web3d.org/x3d/content/examples/Basic/RigidBodyPhysics/originals/car/textures/stone0.gif"]

Appearance42.texture = ImageTexture43
TextureTransform44 = x3d.TextureTransform()
TextureTransform44.scale = [20,20]

Appearance42.textureTransform = TextureTransform44

Shape41.appearance = Appearance42
IndexedFaceSet45 = x3d.IndexedFaceSet(DEF="_2")
IndexedFaceSet45.coordIndex = [0,1,2,3,-1]
IndexedFaceSet45.creaseAngle = 0.5
IndexedFaceSet45.texCoordIndex = [0,1,2,3,-1]
Coordinate46 = x3d.Coordinate()
Coordinate46.point = [(-20, 24, -20),(-20, 24, 20),(20, 24, 20),(20, 24, -20)]

IndexedFaceSet45.coord = Coordinate46
TextureCoordinate47 = x3d.TextureCoordinate()
TextureCoordinate47.point = [(0, 1),(0, 0),(1, 0),(1, 1)]

IndexedFaceSet45.texCoord = TextureCoordinate47

Shape41.geometry = IndexedFaceSet45

Transform40.children.append(Shape41)

Scene19.children.append(Transform40)
Transform48 = x3d.Transform(DEF="SmallBuilding-001")
Transform48.translation = [-101.759,19,-451.126]
Transform49 = x3d.Transform(DEF="SmallBuilding")
Transform50 = x3d.Transform()
Shape51 = x3d.Shape()
Appearance52 = x3d.Appearance()
ImageTexture53 = x3d.ImageTexture(USE="TEXAG_3")

Appearance52.texture = ImageTexture53

Shape51.appearance = Appearance52
IndexedFaceSet54 = x3d.IndexedFaceSet()
IndexedFaceSet54.coordIndex = [0,1,3,2,-1,4,5,7,6,-1,6,7,1,0,-1,2,3,5,4,-1,1,7,5,3,-1]
IndexedFaceSet54.creaseAngle = 0.5
IndexedFaceSet54.texCoordIndex = [0,1,3,2,-1,4,5,7,6,-1,8,9,11,10,-1,12,13,15,14,-1,16,17,19,18,-1]
Coordinate55 = x3d.Coordinate()
Coordinate55.point = [(-20, 19, 20),(-20, -19, 20),(20, 19, 20),(20, -19, 20),(20, 19, -20),(20, -19, -20),(-20, 19, -20),(-20, -19, -20)]

IndexedFaceSet54.coord = Coordinate55
TextureCoordinate56 = x3d.TextureCoordinate()
TextureCoordinate56.point = [(0, 1),(0, 0),(1, 1),(1, 0),(0, 1),(0, 0),(1, 1),(1, 0),(0, 1),(0, 0),(1, 1),(1, 0),(0, 1),(0, 0),(1, 1),(1, 0),(0, 1),(0, 0),(1, 1),(1, 0)]

IndexedFaceSet54.texCoord = TextureCoordinate56

Shape51.geometry = IndexedFaceSet54

Transform50.children.append(Shape51)

Transform49.children.append(Transform50)
Transform57 = x3d.Transform()
Shape58 = x3d.Shape()
Appearance59 = x3d.Appearance()
ImageTexture60 = x3d.ImageTexture(USE="TEXAG_4")

Appearance59.texture = ImageTexture60
TextureTransform61 = x3d.TextureTransform()
TextureTransform61.scale = [20,20]

Appearance59.textureTransform = TextureTransform61

Shape58.appearance = Appearance59
IndexedFaceSet62 = x3d.IndexedFaceSet()
IndexedFaceSet62.coordIndex = [0,1,2,3,-1]
IndexedFaceSet62.creaseAngle = 0.5
IndexedFaceSet62.texCoordIndex = [0,1,2,3,-1]
Coordinate63 = x3d.Coordinate()
Coordinate63.point = [(-20, 19, -20),(-20, 19, 20),(20, 19, 20),(20, 19, -20)]

IndexedFaceSet62.coord = Coordinate63
TextureCoordinate64 = x3d.TextureCoordinate()
TextureCoordinate64.point = [(0, 1),(0, 0),(1, 0),(1, 1)]

IndexedFaceSet62.texCoord = TextureCoordinate64

Shape58.geometry = IndexedFaceSet62

Transform57.children.append(Shape58)

Transform49.children.append(Transform57)

Transform48.children.append(Transform49)

Scene19.children.append(Transform48)
Transform65 = x3d.Transform(DEF="SmallBuilding-002")
Transform65.translation = [-314.972,19,-656.376]
Transform66 = x3d.Transform(USE="SmallBuilding")

Transform65.children.append(Transform66)

Scene19.children.append(Transform65)
Transform67 = x3d.Transform(DEF="SmallBuilding-003")
Transform67.translation = [-314.723,19,-580.647]
Transform68 = x3d.Transform(USE="SmallBuilding")

Transform67.children.append(Transform68)

Scene19.children.append(Transform67)
Transform69 = x3d.Transform(DEF="SmallBuilding-004")
Transform69.translation = [-269.737,19,-452.626]
Transform70 = x3d.Transform(USE="SmallBuilding")

Transform69.children.append(Transform70)

Scene19.children.append(Transform69)
Transform71 = x3d.Transform(DEF="SmallBuilding-005")
Transform71.translation = [-217.782,19,-450.082]
Transform72 = x3d.Transform(USE="SmallBuilding")

Transform71.children.append(Transform72)

Scene19.children.append(Transform71)
Transform73 = x3d.Transform(DEF="SmallBuilding-006")
Transform73.translation = [-83.8395,19,-351.859]
Transform74 = x3d.Transform(USE="SmallBuilding")

Transform73.children.append(Transform74)

Scene19.children.append(Transform73)
Transform75 = x3d.Transform(DEF="SmallBuilding-007")
Transform75.translation = [-348.799,19,-511.969]
Transform76 = x3d.Transform(USE="SmallBuilding")

Transform75.children.append(Transform76)

Scene19.children.append(Transform75)
Transform77 = x3d.Transform(DEF="SmallBuilding-008")
Transform77.translation = [-23.9812,19,-501.768]
Transform78 = x3d.Transform(USE="SmallBuilding")

Transform77.children.append(Transform78)

Scene19.children.append(Transform77)
Transform79 = x3d.Transform(DEF="SmallBuilding-009")
Transform79.translation = [-101.759,19,-451.126]
Transform80 = x3d.Transform(USE="SmallBuilding")

Transform79.children.append(Transform80)

Scene19.children.append(Transform79)
Transform81 = x3d.Transform(DEF="Ground")
Transform81.translation = [125,0,-360]
Shape82 = x3d.Shape()
Appearance83 = x3d.Appearance()
ImageTexture84 = x3d.ImageTexture(DEF="TEXAG_7")
ImageTexture84.url = ["originals/car/textures/grass.jpg","https://www.web3d.org/x3d/content/examples/Basic/RigidBodyPhysics/originals/car/textures/grass.jpg"]

Appearance83.texture = ImageTexture84
TextureTransform85 = x3d.TextureTransform()
TextureTransform85.scale = [100,100]

Appearance83.textureTransform = TextureTransform85

Shape82.appearance = Appearance83
IndexedFaceSet86 = x3d.IndexedFaceSet()
IndexedFaceSet86.coordIndex = [0,4,5,3,-1,4,6,12,16,7,5,-1,17,13,8,11,14,18,10,9,-1,6,8,13,12,-1,11,1,15,14,-1,17,9,7,16,-1,19,2,10,18,-1]
IndexedFaceSet86.solid = False
Coordinate87 = x3d.Coordinate()
Coordinate87.point = [(-625, 0, -500),(-625, 0, 500),(625, 0, 500),(625, 0, -500),(-625, 0, 225.99),(625, 0, 225.99),(-625.194, 0, 303.572),(624.806, 0, 294.933),(-625, 0, 352.657),(625, 0, 352.657),(625, 0, 412.38),(-625, 0, 412.38),(-442.167, 0, 302.307),(-442.167, 0, 352.657),(-442.313, 0, 412.38),(-442.313, 0, 500),(449.668, 0, 296.143),(449.668, 0, 352.657),(449.828, 0, 412.38),(449.828, 0, 500)]

IndexedFaceSet86.coord = Coordinate87

Shape82.geometry = IndexedFaceSet86

Transform81.children.append(Shape82)

Scene19.children.append(Transform81)
Transform88 = x3d.Transform(DEF="Sand")
Transform88.translation = [125,0,-360]
Shape89 = x3d.Shape()
Appearance90 = x3d.Appearance()
ImageTexture91 = x3d.ImageTexture(DEF="TEXAG_8")
ImageTexture91.url = ["originals/car/textures/sand2.jpg","https://www.web3d.org/x3d/content/examples/Basic/RigidBodyPhysics/originals/car/textures/sand2.jpg"]

Appearance90.texture = ImageTexture91
TextureTransform92 = x3d.TextureTransform()
TextureTransform92.rotation = 1.57079
TextureTransform92.scale = [10,50]

Appearance90.textureTransform = TextureTransform92

Shape89.appearance = Appearance90
IndexedFaceSet93 = x3d.IndexedFaceSet()
IndexedFaceSet93.coordIndex = [0,1,2,3,-1,4,5,6,7,-1]
IndexedFaceSet93.solid = False
IndexedFaceSet93.texCoordIndex = [0,1,2,3,-1,4,5,6,7,-1]
Coordinate94 = x3d.Coordinate()
Coordinate94.point = [(-442.313, 0, 500),(449.828, 0, 500),(449.828, 0, 412.38),(-442.313, 0, 412.38),(-442.167, 0, 352.657),(449.668, 0, 352.657),(449.668, 0, 296.143),(-442.167, 0, 302.307)]

IndexedFaceSet93.coord = Coordinate94
TextureCoordinate95 = x3d.TextureCoordinate()
TextureCoordinate95.point = [(0, 0),(1, 0),(1, 0.0982132),(0, 0.0982132),(0.000163647, 0.165157),(0.999821, 0.165157),(0.999821, 0.228503),(0.000163647, 0.221594)]

IndexedFaceSet93.texCoord = TextureCoordinate95

Shape89.geometry = IndexedFaceSet93

Transform88.children.append(Shape89)

Scene19.children.append(Transform88)

X3D0.Scene = Scene19
with open("../physics/CarDemoWorldModel.new.python.x3d", mode="w", encoding="utf-8") as f:
    f.write(X3D0.XML())
    f.close()
with open("../physics/CarDemoWorldModel.new.python.x3dv", mode="w", encoding="utf-8") as f:
    f.write(X3D0.VRML())
    f.close()
#with open("../physics/CarDemoWorldModel.new.python.x3dj", mode="w", encoding="utf-8") as f:
#    x3djson = X3D0.JSON()
#    f.write(x3djson)
#    validateX3DJSON(False, x3djson)
#    f.close()
