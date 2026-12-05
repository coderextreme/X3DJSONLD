# pylint: disable=missing-module-docstring,line-too-long,invalid-name
import x3d

# from x3d_validator import validateX3DJSON
X3D0 = x3d.X3D()
X3D0.profile = "Immersive"
X3D0.version = "3.2"
head1 = x3d.head()
# head1.children.append(x3d.Comment("""previously <component level='2' name='xj3d_RigidBodyPhysics'/> <component level='2' name='xj3d_IODevice'/>"""))
component2 = x3d.component()
component2.name = "RigidBodyPhysics"
component2.level = 2

head1.children.append(component2)
meta3 = x3d.meta()
meta3.name = "title"
meta3.content = "CarDemoMain.x3d"

head1.children.append(meta3)
meta4 = x3d.meta()
meta4.name = "description"
meta4.content = "Example scene for RigidBodyPhysics component, runnable as Xj3D application and invoked using shell script runogl"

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
meta8.content = "30 December 2008"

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
meta11.name = "warning"
meta11.content = "Test scene includes custom Xj3D components and elements, will not validate"

head1.children.append(meta11)
meta12 = x3d.meta()
meta12.name = "warning"
meta12.content = "Test scene under development, runogl fails http://bugzilla.xj3d.org/show_bug.cgi?id=556"

head1.children.append(meta12)
meta13 = x3d.meta()
meta13.name = "reference"
meta13.content = "originals/car/runogl"

head1.children.append(meta13)
meta14 = x3d.meta()
meta14.name = "reference"
meta14.content = "originals/car/main.x3dv"

head1.children.append(meta14)
meta15 = x3d.meta()
meta15.name = "reference"
meta15.content = "originals/car/worldModel.x3dv"

head1.children.append(meta15)
meta16 = x3d.meta()
meta16.name = "reference"
meta16.content = "originals/car/CameraControl.java"

head1.children.append(meta16)
meta17 = x3d.meta()
meta17.name = "reference"
meta17.content = "originals/car/CarControlScript.java"

head1.children.append(meta17)
meta18 = x3d.meta()
meta18.name = "reference"
meta18.content = "http://www.xj3d.org/extensions/rigid_physics_examples.html"

head1.children.append(meta18)
meta19 = x3d.meta()
meta19.name = "reference"
meta19.content = "https://www.web3d.org/x3d/specifications/ISO-IEC-FDIS-19775-1.2-X3D-AbstractSpecification/Part01/components/rigid_physics.html"

head1.children.append(meta19)
meta20 = x3d.meta()
meta20.name = "identifier"
meta20.content = "https://www.web3d.org/x3d/content/examples/Basic/RigidBodyPhysics/CarDemoMain.x3d"

head1.children.append(meta20)
meta21 = x3d.meta()
meta21.name = "generator"
meta21.content = "X3D-Edit 3.3, https://www.web3d.org/x3d/tools/X3D-Edit"

head1.children.append(meta21)
meta22 = x3d.meta()
meta22.name = "generator"
meta22.content = "Xj3D converter, http://www.xj3d.org"

head1.children.append(meta22)
meta23 = x3d.meta()
meta23.name = "license"
meta23.content = "../../license.html"

head1.children.append(meta23)

X3D0.head = head1
Scene24 = x3d.Scene()
WorldInfo25 = x3d.WorldInfo()
WorldInfo25.title = "CarDemoMain.x3d"

Scene24.children.append(WorldInfo25)
Group26 = x3d.Group()
Group27 = x3d.Group(DEF="CAR-CONTAINER")
Switch28 = x3d.Switch(DEF="DEBUG-GEOM")
Switch28.whichChoice = 0
Group29 = x3d.Group()
Transform30 = x3d.Transform(DEF="ACTIVE-SECTOR-INDICATOR")
Shape31 = x3d.Shape()
Appearance32 = x3d.Appearance()
Material33 = x3d.Material()
Material33.emissiveColor = [1,1,0]
Material33.transparency = 0.5

Appearance32.material = Material33

Shape31.appearance = Appearance32

Transform30.children.append(Shape31)

Group29.children.append(Transform30)
Transform34 = x3d.Transform(DEF="FRONT-LEFT-WHEEL-TX-DEBUG-HINGE")
Transform34.translation = [-1.1,0.5,-1.5]
Shape35 = x3d.Shape(DEF="FRONT-LEFT-DEBUG-POINTER")
Appearance36 = x3d.Appearance(DEF="DEBUG-POINTER-APP")
Material37 = x3d.Material()

Appearance36.material = Material37
LineProperties38 = x3d.LineProperties()
LineProperties38.linetype = 2

Appearance36.lineProperties = LineProperties38

Shape35.appearance = Appearance36
LineSet39 = x3d.LineSet()
LineSet39.vertexCount = [2]
Coordinate40 = x3d.Coordinate()
Coordinate40.point = [(0, 0, 0),(1, 0, 0)]

LineSet39.coord = Coordinate40
Color41 = x3d.Color()
Color41.color = [(1, 1, 1),(1, 1, 1)]

LineSet39.color = Color41

Shape35.geometry = LineSet39

Transform34.children.append(Shape35)

Group29.children.append(Transform34)
Transform42 = x3d.Transform(DEF="FRONT-RIGHT-WHEEL-TX-DEBUG-HINGE")
Transform42.translation = [-1.1,0.5,-1.5]
Shape43 = x3d.Shape(DEF="FRONT-RIGHT-DEBUG-POINTER")
Appearance44 = x3d.Appearance(USE="DEBUG-POINTER-APP")

Shape43.appearance = Appearance44
LineSet45 = x3d.LineSet()
LineSet45.vertexCount = [2]
Coordinate46 = x3d.Coordinate()
Coordinate46.point = [(0, 0, 0),(-1, 0, 0)]

LineSet45.coord = Coordinate46
Color47 = x3d.Color()
Color47.color = [(1, 1, 1),(1, 1, 1)]

LineSet45.color = Color47

Shape43.geometry = LineSet45

Transform42.children.append(Shape43)

Group29.children.append(Transform42)
Transform48 = x3d.Transform(DEF="FRONT-LEFT-WHEEL-TX-DEBUG-MIN")
Transform48.translation = [-1.1,0.5,-1.5]
Shape49 = x3d.Shape(DEF="FRONT-LEFT-TX-DEBUG-POINTER")
Appearance50 = x3d.Appearance(USE="DEBUG-POINTER-APP")

Shape49.appearance = Appearance50
LineSet51 = x3d.LineSet()
LineSet51.vertexCount = [2]
Coordinate52 = x3d.Coordinate()
Coordinate52.point = [(0, 0, 0),(1, 0, 0)]

LineSet51.coord = Coordinate52
Color53 = x3d.Color()
Color53.color = [(1, 1, 0),(1, 1, 0)]

LineSet51.color = Color53

Shape49.geometry = LineSet51

Transform48.children.append(Shape49)

Group29.children.append(Transform48)
Transform54 = x3d.Transform(DEF="FRONT-RIGHT-WHEEL-TX-DEBUG-MIN")
Transform54.translation = [-1.1,0.5,-1.5]
Shape55 = x3d.Shape(DEF="FRONT-RIGHT-TX-DEBUG-POINTER")
Appearance56 = x3d.Appearance(USE="DEBUG-POINTER-APP")

Shape55.appearance = Appearance56
LineSet57 = x3d.LineSet()
LineSet57.vertexCount = [2]
Coordinate58 = x3d.Coordinate()
Coordinate58.point = [(0, 0, 0),(-1, 0, 0)]

LineSet57.coord = Coordinate58
Color59 = x3d.Color()
Color59.color = [(0, 0, 1),(0, 0, 1)]

LineSet57.color = Color59

Shape55.geometry = LineSet57

Transform54.children.append(Shape55)

Group29.children.append(Transform54)
Transform60 = x3d.Transform(DEF="FRONT-LEFT-WHEEL-TX-DEBUG-MAX")
Transform60.translation = [-1.1,0.5,-1.5]
Shape61 = x3d.Shape()
Appearance62 = x3d.Appearance(USE="DEBUG-POINTER-APP")

Shape61.appearance = Appearance62
LineSet63 = x3d.LineSet()
LineSet63.vertexCount = [2]
Coordinate64 = x3d.Coordinate()
Coordinate64.point = [(0, 0, 0),(1, 0, 0)]

LineSet63.coord = Coordinate64
Color65 = x3d.Color()
Color65.color = [(0, 0, 1),(0, 0, 1)]

LineSet63.color = Color65

Shape61.geometry = LineSet63

Transform60.children.append(Shape61)

Group29.children.append(Transform60)
Transform66 = x3d.Transform(DEF="FRONT-RIGHT-WHEEL-TX-DEBUG-MAX")
Transform66.translation = [-1.1,0.5,-1.5]
Shape67 = x3d.Shape()
Appearance68 = x3d.Appearance(USE="DEBUG-POINTER-APP")

Shape67.appearance = Appearance68
LineSet69 = x3d.LineSet()
LineSet69.vertexCount = [2]
Coordinate70 = x3d.Coordinate()
Coordinate70.point = [(0, 0, 0),(-1, 0, 0)]

LineSet69.coord = Coordinate70
Color71 = x3d.Color()
Color71.color = [(1, 1, 1),(1, 1, 1)]

LineSet69.color = Color71

Shape67.geometry = LineSet69

Transform66.children.append(Shape67)

Group29.children.append(Transform66)

Switch28.children.append(Group29)

Group27.children.append(Switch28)
Transform72 = x3d.Transform(DEF="FRONT-LEFT-WHEEL-TX")
Transform72.translation = [-1.1,0.5,-1.5]
Transform73 = x3d.Transform(DEF="WHEEL-SHAPE")
Transform73.rotation = [0,0,1,1.572]
Shape74 = x3d.Shape()
Appearance75 = x3d.Appearance()
Material76 = x3d.Material()
Material76.emissiveColor = [1,0,1]

Appearance75.material = Material76

Shape74.appearance = Appearance75
Cylinder77 = x3d.Cylinder()
Cylinder77.height = 0.1
Cylinder77.radius = 0.5

Shape74.geometry = Cylinder77

Transform73.children.append(Shape74)

Transform72.children.append(Transform73)
Group78 = x3d.Group(DEF="JOINT-INDICATOR-LEFT")
Shape79 = x3d.Shape()
LineSet80 = x3d.LineSet()
LineSet80.vertexCount = [2,2]
Coordinate81 = x3d.Coordinate()
Coordinate81.point = [(0, 0, 0),(-1, 0, 0),(0, 0, 0),(0, 1, 0)]

LineSet80.coord = Coordinate81
Color82 = x3d.Color()
Color82.color = [(1, 1, 0),(1, 1, 0),(1, 1, 1),(1, 1, 1)]

LineSet80.color = Color82

Shape79.geometry = LineSet80

Group78.children.append(Shape79)
Shape83 = x3d.Shape(DEF="JOINT-SPHERE")
Appearance84 = x3d.Appearance()
Material85 = x3d.Material()
Material85.emissiveColor = [0,1,1]

Appearance84.material = Material85

Shape83.appearance = Appearance84
Sphere86 = x3d.Sphere()
Sphere86.radius = 0.1

Shape83.geometry = Sphere86

Group78.children.append(Shape83)

Transform72.children.append(Group78)

Group27.children.append(Transform72)
Transform87 = x3d.Transform(DEF="FRONT-RIGHT-WHEEL-TX")
Transform87.translation = [1.1,0.5,-1.5]
Transform88 = x3d.Transform(USE="WHEEL-SHAPE")

Transform87.children.append(Transform88)
Group89 = x3d.Group(DEF="JOINT-INDICATOR-RIGHT")
Shape90 = x3d.Shape()
LineSet91 = x3d.LineSet()
LineSet91.vertexCount = [2,2]
Coordinate92 = x3d.Coordinate()
Coordinate92.point = [(0, 0, 0),(1, 0, 0),(0, 0, 0),(0, 1, 0)]

LineSet91.coord = Coordinate92
Color93 = x3d.Color()
Color93.color = [(1, 1, 0),(1, 1, 0),(1, 1, 1),(1, 1, 1)]

LineSet91.color = Color93

Shape90.geometry = LineSet91

Group89.children.append(Shape90)
Shape94 = x3d.Shape(USE="JOINT-SPHERE")

Group89.children.append(Shape94)

Transform87.children.append(Group89)

Group27.children.append(Transform87)
Transform95 = x3d.Transform(DEF="BACK-LEFT-WHEEL-TX")
Transform95.translation = [-1.1,0.5,1.5]
Transform96 = x3d.Transform(USE="WHEEL-SHAPE")

Transform95.children.append(Transform96)
Group97 = x3d.Group(USE="JOINT-INDICATOR-LEFT")

Transform95.children.append(Group97)

Group27.children.append(Transform95)
Transform98 = x3d.Transform(DEF="BACK-RIGHT-WHEEL-TX")
Transform98.translation = [1.1,0.5,1.5]
Transform99 = x3d.Transform(USE="WHEEL-SHAPE")

Transform98.children.append(Transform99)
Group100 = x3d.Group(USE="JOINT-INDICATOR-RIGHT")

Transform98.children.append(Group100)

Group27.children.append(Transform98)
Transform101 = x3d.Transform(DEF="CAR-BODY-TX")
Shape102 = x3d.Shape()
Appearance103 = x3d.Appearance()
Material104 = x3d.Material()
Material104.emissiveColor = [0.8,0.8,0]

Appearance103.material = Material104

Shape102.appearance = Appearance103
Box105 = x3d.Box(DEF="CHASSIS-BOX")
Box105.size = [2.2,0.05,5]

Shape102.geometry = Box105

Transform101.children.append(Shape102)
Transform106 = x3d.Transform(DEF="SPEED-INDICATOR")
Transform106.translation = [1.2,1,0]
Shape107 = x3d.Shape()
Appearance108 = x3d.Appearance()
Material109 = x3d.Material(DEF="SPEED-INDICATOR-COLOR")

Appearance108.material = Material109

Shape107.appearance = Appearance108
Box110 = x3d.Box()
Box110.size = [0.1,1,0.1]

Shape107.geometry = Box110

Transform106.children.append(Shape107)

Transform101.children.append(Transform106)
Transform111 = x3d.Transform()
Transform111.translation = [0,0.4,0]
Shape112 = x3d.Shape()
Appearance113 = x3d.Appearance()
Material114 = x3d.Material()
Material114.emissiveColor = [0,0,0.8]
Material114.transparency = 0.5

Appearance113.material = Material114

Shape112.appearance = Appearance113
Box115 = x3d.Box(DEF="CHASSIS-PROXY-GEOM")
Box115.size = [2.25,0.4,5.1]

Shape112.geometry = Box115

Transform111.children.append(Shape112)
Transform116 = x3d.Transform()
Transform116.translation = [1,0.1,2.65]
Shape117 = x3d.Shape(DEF="BRAKE-LIGHT-GEOM")
Appearance118 = x3d.Appearance()
Material119 = x3d.Material(DEF="BRAKE-LIGHT-COLOR")
Material119.diffuseColor = [0.1,0,0]
Material119.emissiveColor = [0.1,0,0]

Appearance118.material = Material119

Shape117.appearance = Appearance118
Box120 = x3d.Box()
Box120.size = [0.1,0.2,0.1]

Shape117.geometry = Box120

Transform116.children.append(Shape117)

Transform111.children.append(Transform116)
Transform121 = x3d.Transform()
Transform121.translation = [-1,0.1,2.65]
Shape122 = x3d.Shape(USE="BRAKE-LIGHT-GEOM")

Transform121.children.append(Shape122)

Transform111.children.append(Transform121)
Transform123 = x3d.Transform()
Transform123.translation = [0.9,0.1,2.65]
Shape124 = x3d.Shape(DEF="REVERSE-LIGHT-GEOM")
Appearance125 = x3d.Appearance()
Material126 = x3d.Material(DEF="REVERSE-LIGHT-COLOR")
Material126.diffuseColor = [0.1,0.1,0.1]
Material126.emissiveColor = [0.1,0.1,0.1]

Appearance125.material = Material126

Shape124.appearance = Appearance125
Box127 = x3d.Box()
Box127.size = [0.1,0.1,0.1]

Shape124.geometry = Box127

Transform123.children.append(Shape124)

Transform111.children.append(Transform123)
Transform128 = x3d.Transform()
Transform128.translation = [-0.9,0.1,2.65]
Shape129 = x3d.Shape(USE="REVERSE-LIGHT-GEOM")

Transform128.children.append(Shape129)

Transform111.children.append(Transform128)

Transform101.children.append(Transform111)

Group27.children.append(Transform101)
Transform130 = x3d.Transform(DEF="CAMERA-TX")
Transform131 = x3d.Transform()
Viewpoint132 = x3d.Viewpoint(DEF="Camera03")
Viewpoint132.description = "AutoCam"
Viewpoint132.position = [0,0,0]

Transform131.children.append(Viewpoint132)

Transform130.children.append(Transform131)

Group27.children.append(Transform130)

Group26.children.append(Group27)

Scene24.children.append(Group26)
NavigationInfo133 = x3d.NavigationInfo()
NavigationInfo133.speed = 10
NavigationInfo133.type = ["NONE"]

Scene24.children.append(NavigationInfo133)
Inline134 = x3d.Inline()

Scene24.children.append(Inline134)
Shape135 = x3d.Shape(DEF="ENEMY-GEOM")

Scene24.children.append(Shape135)
Transform136 = x3d.Transform(DEF="carGroup")
Transform136.rotation = [0.006813,-0.9999,0.01227,-4.155]
Transform136.translation = [-82.59,6.8,-48.1]
Transform137 = x3d.Transform(DEF="carCamTransform")
Transform137.translation = [0,1,5]
Viewpoint138 = x3d.Viewpoint(DEF="Camera03-OLD")
Viewpoint138.description = "Car 3rd Person"
Viewpoint138.position = [0,0,5]

Transform137.children.append(Viewpoint138)

Transform136.children.append(Transform137)

Scene24.children.append(Transform136)
TimeSensor139 = x3d.TimeSensor(DEF="cam_car_chase-TIMER")
TimeSensor139.cycleInterval = 120
TimeSensor139.enabled = False
TimeSensor139.loop = True

Scene24.children.append(TimeSensor139)
PositionInterpolator140 = x3d.PositionInterpolator(DEF="cam_car_chase-POS-INTERP")
PositionInterpolator140.key = [0,0.005,0.01,0.015,0.02,0.025,0.03,0.035,0.04,0.045,0.05,0.055,0.06,0.065,0.07,0.075,0.08,0.085,0.09,0.095,0.1,0.105,0.11,0.115,0.12,0.125,0.13,0.135,0.14,0.145,0.15,0.155,0.16,0.165,0.17,0.175,0.18,0.185,0.19,0.195,0.2,0.205,0.21,0.215,0.22,0.225,0.23,0.235,0.24,0.245,0.25,0.255,0.26,0.265,0.27,0.275,0.28,0.285,0.29,0.295,0.3,0.305,0.31,0.315,0.32,0.325,0.33,0.335,0.34,0.345,0.35,0.355,0.36,0.365,0.37,0.375,0.38,0.385,0.39,0.395,0.4,0.405,0.41,0.415,0.42,0.425,0.43,0.435,0.44,0.445,0.45,0.455,0.46,0.465,0.47,0.475,0.48,0.485,0.49,0.495,0.5,0.505,0.51,0.515,0.52,0.525,0.53,0.535,0.54,0.545,0.55,0.555,0.56,0.565,0.57,0.575,0.58,0.585,0.59,0.595,0.6,0.605,0.61,0.615,0.62,0.625,0.63,0.635,0.64,0.645,0.65,0.655,0.66,0.665,0.67,0.675,0.68,0.685,0.69,0.695,0.7,0.705,0.71,0.715,0.72,0.725,0.73,0.735,0.74,0.745,0.75,0.755,0.76,0.765,0.77,0.775,0.78,0.785,0.79,0.795,0.8,0.805,0.81,0.815,0.82,0.825,0.83,0.835,0.84,0.845,0.85,0.855,0.86,0.865,0.87,0.875,0.88,0.885,0.89,0.895,0.9,0.905,0.91,0.915,0.92,0.925,0.93,0.935,0.94,0.945,0.95,0.955,0.96,0.965,0.97,0.975,0.98,0.985,0.99,0.995,1]
PositionInterpolator140.keyValue = [(-82.59, 6.8, -46.1),(-62.37, 7.482, -34.12),(-45.75, 8.077, -24.49),(-30.63, 8.902, -15.22),(-14.28, 9.772, -7.022),(2.577, 10.66, 0.2272),(19.5, 11.58, 7.357),(36.34, 12.33, 14.35),(53.06, 12.96, 21.47),(69.88, 13.31, 28.19),(86.65, 13.45, 34.39),(103, 13.08, 41.36),(120.3, 12.53, 47.38),(137.9, 11.52, 53.08),(156, 11.13, 55.74),(174.3, 10.82, 56.99),(192.6, 10.72, 59.23),(210.8, 10.17, 59.67),(229.1, 9.332, 58.07),(247.3, 7.655, 57.25),(265.2, 6.045, 56.14),(283.9, 3.88, 56.28),(305.8, 3.112, 54.26),(324.5, 3.111, 54.26),(340.3, 3.338, 51.85),(353.7, 3.376, 40.25),(367, 2.986, 24.67),(368.9, 2.698, 4.603),(367, 2.426, -16.23),(352.9, 2.476, -24.65),(333, 2.496, -27.47),(313.1, 2.5, -26.23),(296.2, 2.472, -22.66),(278.8, 2.428, -17.45),(260.8, 2.399, -12.16),(243, 2.371, -7.717),(225, 2.348, -3.115),(206.7, 2.312, -2.477),(188.5, 2.288, -3.483),(169.7, 2.239, -1.287),(149.8, 2.275, -3.75),(131.7, 2.358, -8.071),(114.9, 2.463, -14.18),(100.4, 2.562, -25.71),(90.72, 2.614, -41.85),(86.37, 2.654, -60.62),(85.63, 2.678, -79.14),(89.62, 2.695, -96.48),(93.92, 2.706, -114.4),(98.32, 2.705, -132.4),(102.4, 2.704, -150),(106.6, 2.701, -168.2),(109.9, 2.699, -186.9),(113.2, 2.697, -205),(116.3, 2.703, -223.3),(119.5, 2.677, -242.2),(124.6, 2.671, -260.7),(136, 2.586, -274.3),(147.6, 2.655, -286.3),(162.2, 2.934, -297),(180.1, 3.192, -305.3),(198, 3.424, -311.6),(216.3, 3.605, -313.4),(234.2, 3.771, -315.6),(252.3, 3.92, -317.4),(270.7, 4.05, -318.9),(289.1, 4.156, -319.6),(307.5, 4.109, -319.7),(325.9, 4.208, -318.6),(344.3, 4.346, -316.6),(362.7, 4.906, -314.4),(380.4, 5.254, -311.4),(397.7, 5.339, -306.8),(415.4, 5.254, -302.2),(432.7, 5.108, -297.5),(449.9, 4.975, -292.7),(467.4, 4.904, -287.6),(485.2, 4.894, -282),(503.5, 4.918, -276.8),(521.7, 4.979, -272.2),(539.2, 5.025, -264.4),(559.5, 5.217, -261.1),(577.1, 5.521, -259.7),(592.7, 5.536, -260),(609.2, 5.673, -266.6),(625.8, 5.681, -275.3),(637.2, 5.98, -287.9),(643.5, 6.524, -304.4),(647.8, 7.731, -322.9),(649.2, 8.83, -341.2),(645.5, 9.758, -359.2),(641.8, 10.57, -377.1),(637.5, 11.32, -394.9),(633.8, 12.09, -413),(630.2, 12.87, -431.1),(626.9, 13.65, -449.2),(623.2, 14.43, -467.1),(619.5, 15.2, -484.9),(615.9, 15.99, -502.7),(612.4, 16.78, -520.8),(609.1, 17.56, -538.7),(606.3, 18.33, -556.6),(603.1, 19.09, -574.6),(600.8, 19.84, -592.7),(596.6, 20.53, -610),(590.4, 21.21, -626.5),(586.1, 21.66, -643.9),(578.2, 22.27, -660.2),(565.8, 23.26, -673.1),(551.5, 23.85, -684.5),(537.3, 24.29, -693.4),(522.5, 24.88, -701.2),(502.6, 26.11, -708.5),(483.1, 27.4, -715),(465.6, 28.76, -718.8),(447.7, 30.48, -721),(429.6, 32.79, -721.6),(411.5, 35.32, -721.8),(393.4, 38.14, -721.8),(375.3, 41.01, -721.1),(357.2, 43.63, -720.4),(338.9, 45.85, -719.5),(320.6, 47.65, -720),(302.5, 49.12, -721.8),(284.2, 49.91, -722),(266.1, 50.75, -721.8),(248, 51.6, -721.1),(229.9, 52.98, -719.5),(211.4, 54.62, -717.8),(193.6, 55.88, -716.9),(181, 56.93, -715.5),(170.3, 57.06, -717.5),(159.7, 57.14, -721),(147.3, 57.03, -725.2),(134, 56.99, -730.3),(119.9, 57.01, -733.3),(106.6, 57.88, -737.3),(93.7, 58.32, -738.9),(79.87, 57.82, -736.2),(79.41, 56.84, -725.4),(77.53, 54.88, -714.7),(76.89, 51.27, -700.9),(68.47, 48.1, -691.1),(59.62, 45.34, -683.6),(47.72, 44.12, -676.4),(30.01, 41.79, -672.2),(11.54, 39.43, -669.3),(-6.463, 36.79, -672.5),(-24.68, 34.26, -675.1),(-42.89, 31.75, -677.3),(-61.71, 29.48, -681.1),(-85.61, 27.17, -677.3),(-108.9, 25.76, -662.8),(-126.4, 24.6, -648),(-139.1, 23.79, -629.3),(-144.8, 22.49, -606.4),(-147.4, 21.33, -586.7),(-145.9, 20.34, -568.9),(-142.3, 19.44, -553.3),(-130.3, 18, -528.6),(-113.8, 15.9, -492.6),(-104.1, 14.73, -472.3),(-97.49, 13.85, -457.7),(-91.04, 12.82, -440.9),(-86.09, 11.67, -422.3),(-85.55, 10.82, -402.1),(-87.88, 10.06, -383.9),(-95.84, 9.198, -368.4),(-107.3, 8.613, -354.6),(-121.1, 8.209, -342.7),(-137, 8.053, -333.2),(-153.3, 7.908, -324.3),(-170, 7.788, -316.4),(-186.6, 7.674, -308.6),(-203.2, 7.56, -300.9),(-220.1, 7.47, -293.7),(-236.8, 7.35, -285.5),(-253, 7.234, -276.5),(-269.2, 6.995, -268.4),(-284.8, 6.757, -259.6),(-300.1, 6.612, -253.3),(-313.8, 6.511, -248.3),(-327.9, 6.508, -238.7),(-328.8, 6.546, -225.6),(-324, 6.535, -213),(-314, 6.51, -201.5),(-299.1, 6.324, -190.4),(-283.3, 6.095, -180.7),(-267.9, 5.805, -170.6),(-252.8, 5.539, -160.5),(-237.7, 5.251, -150.2),(-222.7, 5.056, -139.5),(-207.9, 4.936, -128.7),(-192.7, 4.93, -118.5),(-177.7, 4.997, -108.3),(-162.6, 5.143, -97.98),(-147.5, 5.369, -87.61),(-132.3, 5.653, -77.38),(-116.4, 6.003, -67.74),(-100.5, 6.361, -57.64),(-82.59, 6.8, -46.1)]

Scene24.children.append(PositionInterpolator140)
OrientationInterpolator141 = x3d.OrientationInterpolator(DEF="cam_car_chase-ROT-INTERP")
OrientationInterpolator141.key = [0,0.005,0.01,0.015,0.02,0.025,0.03,0.035,0.04,0.045,0.05,0.055,0.06,0.065,0.07,0.075,0.08,0.085,0.09,0.095,0.1,0.105,0.11,0.115,0.12,0.125,0.13,0.135,0.14,0.145,0.15,0.155,0.16,0.165,0.17,0.175,0.18,0.185,0.19,0.195,0.2,0.205,0.21,0.215,0.22,0.225,0.23,0.235,0.24,0.245,0.25,0.255,0.26,0.265,0.27,0.275,0.28,0.285,0.29,0.295,0.3,0.305,0.31,0.315,0.32,0.325,0.33,0.335,0.34,0.345,0.35,0.355,0.36,0.365,0.37,0.375,0.38,0.385,0.39,0.395,0.4,0.405,0.41,0.415,0.42,0.425,0.43,0.435,0.44,0.445,0.45,0.455,0.46,0.465,0.47,0.475,0.48,0.485,0.49,0.495,0.5,0.505,0.51,0.515,0.52,0.525,0.53,0.535,0.54,0.545,0.55,0.555,0.56,0.565,0.57,0.575,0.58,0.585,0.59,0.595,0.6,0.605,0.61,0.615,0.62,0.625,0.63,0.635,0.64,0.645,0.65,0.655,0.66,0.665,0.67,0.675,0.68,0.685,0.69,0.695,0.7,0.705,0.71,0.715,0.72,0.725,0.73,0.735,0.74,0.745,0.75,0.755,0.76,0.765,0.77,0.775,0.78,0.785,0.79,0.795,0.8,0.805,0.81,0.815,0.82,0.825,0.83,0.835,0.84,0.845,0.85,0.855,0.86,0.865,0.87,0.875,0.88,0.885,0.89,0.895,0.9,0.905,0.91,0.915,0.92,0.925,0.93,0.935,0.94,0.945,0.95,0.955,0.96,0.965,0.97,0.975,0.98,0.985,0.99,0.995,1]
OrientationInterpolator141.keyValue = [(0.006813, -0.9999, 0.01227, -4.155),(0.008468, -0.9999, 0.01499, -4.17),(0.0112, -0.9997, 0.01951, -4.184),(0.012, -0.9997, 0.01954, -4.243),(0.01241, -0.9997, 0.01934, -4.282),(0.0113, -0.9998, 0.01751, -4.287),(0.00833, -0.9999, 0.01283, -4.293),(0.005032, -1, 0.007728, -4.296),(0.0001064, -1, 0.00016, -4.315),(-0.004939, -1, -0.007298, -4.331),(-0.01123, -0.9998, -0.01653, -4.335),(-0.01465, -0.9997, -0.0202, -4.396),(-0.01819, -0.9996, -0.02355, -4.457),(-0.01259, -0.9998, -0.01455, -4.568),(-0.01216, -0.9998, -0.01333, -4.621),(-0.01397, -0.9998, -0.01528, -4.623),(0.02539, 0.9993, 0.02583, -1.589),(0.0371, 0.9987, 0.0355, -1.528),(0.04743, 0.9978, 0.04625, -1.548),(0.04668, 0.9979, 0.04507, -1.538),(0.04263, 0.9982, 0.04123, -1.539),(0.01831, 0.9997, 0.01608, -1.442),(0.002981, 1, 0.002377, -1.346),(0.003686, 1, 0.002119, -1.044),(0.0197, 0.9998, 0.006598, -0.6466),(0.06883, 0.9976, 0.01236, -0.3561),(0.1277, -0.9918, -0.009755, -0.1537),(0.0265, -0.9996, -0.007593, -0.5582),(0.00428, -1, -0.002994, -1.221),(0.003623, -1, -0.003378, -1.501),(0.003552, -1, -0.003945, -1.676),(0.003677, -1, -0.004492, -1.77),(0.003642, -1, -0.004669, -1.817),(0.003532, -1, -0.004394, -1.787),(0.003678, -1, -0.004347, -1.737),(0.003838, -1, -0.004295, -1.683),(0.00444, -1, -0.004325, -1.545),(0.004366, -1, -0.004015, -1.487),(0.003943, -1, -0.003682, -1.502),(0.002829, -1, -0.002169, -1.308),(0.001765, -1, -0.001138, -1.145),(0.001966, -1, -0.000992, -0.9346),(0.004464, -1, -0.001472, -0.6368),(0.01489, -0.9999, -0.002438, -0.3246),(0.0684, -0.9977, -0.002774, -0.08126),(0.05839, 0.9983, 0.003113, -0.1067),(0.02621, 0.9997, 0.003279, -0.249),(0.02607, 0.9997, 0.003471, -0.2649),(0.02794, 0.9996, 0.003665, -0.261),(0.02929, 0.9996, 0.003668, -0.2492),(0.03071, 0.9995, 0.003686, -0.239),(0.03326, 0.9994, 0.003678, -0.2204),(0.03103, 0.9995, 0.00367, -0.2355),(0.02881, 0.9996, 0.00366, -0.2528),(0.02226, 0.9997, 0.00383, -0.3409),(0.01283, 0.9999, 0.003359, -0.5122),(0.006523, 1, 0.002811, -0.8137),(-0.001283, 1, -0.0006491, -0.9365),(-0.005889, 1, -0.003555, -1.086),(-0.003506, 1, -0.002509, -1.242),(-0.002375, 1, -0.001917, -1.358),(-0.00105, 1, -0.000975, -1.497),(-0.0005828, 1, -0.0005423, -1.499),(0, 1, 0, -1.523),(0.0006321, 1, 0.000621, -1.553),(-0.001247, -1, -0.001276, -4.689),(-0.002221, -1, -0.002371, -4.647),(0.0006834, -1, 0.0007693, -4.594),(0.002608, -1, 0.003065, -4.552),(0.005679, -1, 0.00685, -4.526),(0.001657, -1, 0.002102, -4.476),(-0.002623, -1, -0.003525, -4.421),(-0.004588, -1, -0.006159, -4.422),(-0.005234, -1, -0.007088, -4.414),(-0.004443, -1, -0.006067, -4.406),(-0.003333, -1, -0.004585, -4.399),(-0.002337, -1, -0.003232, -4.394),(-0.001732, -1, -0.002339, -4.417),(-0.001067, -1, -0.001414, -4.434),(-0.0004932, -1, -0.0006638, -4.42),(0.00133, -1, 0.001463, -4.617),(-0.002762, 1, -0.002598, -1.51),(0.0001712, 1, 0.0001324, -1.317),(-0.003318, 1, -0.001938, -1.057),(-0.008097, 1, -0.003699, -0.857),(-0.04174, 0.9991, -0.01169, -0.5467),(-0.1274, 0.9917, -0.01805, -0.2839),(-0.3406, 0.9399, -0.0244, -0.1521),(-0.9828, -0.1844, 0.004405, -0.04859),(-0.2223, -0.9748, 0.01955, -0.18),(-0.1959, -0.9805, 0.01769, -0.1837),(-0.1755, -0.9843, 0.01672, -0.1929),(-0.2006, -0.9795, 0.01711, -0.1737),(-0.2069, -0.9782, 0.01709, -0.1686),(-0.213, -0.9769, 0.01709, -0.1639),(-0.2005, -0.9796, 0.01736, -0.1764),(-0.2025, -0.9791, 0.01743, -0.1754),(-0.2127, -0.977, 0.01741, -0.1671),(-0.222, -0.9749, 0.01722, -0.1588),(-0.2296, -0.9731, 0.01704, -0.1522),(-0.2331, -0.9723, 0.01676, -0.1476),(-0.2018, -0.9793, 0.01638, -0.1654),(-0.1775, -0.984, 0.01591, -0.1816),(-0.1088, -0.9939, 0.01501, -0.2757),(-0.07828, -0.9968, 0.01412, -0.3581),(-0.0632, -0.9979, 0.01267, -0.3964),(-0.05145, -0.9986, 0.01578, -0.5959),(-0.04383, -0.9989, 0.01929, -0.8299),(-0.02789, -0.9995, 0.01431, -0.9485),(-0.02498, -0.9996, 0.01456, -1.056),(-0.03264, -0.9993, 0.02078, -1.135),(-0.04034, -0.9988, 0.02832, -1.225),(-0.04472, -0.9984, 0.03358, -1.29),(-0.05088, -0.9978, 0.04226, -1.388),(-0.05779, -0.997, 0.05194, -1.467),(-0.06605, -0.9958, 0.06289, -1.526),(-0.06953, -0.9953, 0.06736, -1.544),(-0.07211, -0.9949, 0.07119, -1.563),(-0.0676, -0.9954, 0.06765, -1.576),(-0.06018, -0.9964, 0.05985, -1.569),(-0.0499, -0.9976, 0.049, -1.555),(-0.04129, -0.9984, 0.03873, -1.509),(-0.03193, -0.9991, 0.02935, -1.488),(-0.02117, -0.9996, 0.02068, -1.548),(-0.02214, -0.9995, 0.02215, -1.572),(-0.02553, -0.9993, 0.02612, -1.594),(-0.03197, -0.9989, 0.03307, -1.606),(-0.03325, -0.9989, 0.0339, -1.591),(-0.0253, -0.9994, 0.02416, -1.525),(-0.01739, -0.9997, 0.0154, -1.45),(0.002328, -1, -0.001778, -1.304),(0.005608, -1, -0.00414, -1.272),(0.0096, -0.9999, -0.007223, -1.29),(0.007995, -0.9999, -0.006446, -1.357),(0.008529, -0.9999, -0.007984, -1.505),(0.009671, -0.9999, -0.01052, -1.655),(0.02633, -0.9989, -0.03954, -1.968),(0.02941, -0.9971, -0.0705, -2.353),(0.01406, -0.9956, -0.09264, -2.842),(0.02508, -0.993, -0.1156, -2.717),(0.03637, -0.9909, -0.1293, -2.598),(0.05382, -0.993, -0.105, -2.2),(0.05445, -0.9947, -0.08679, -2.026),(0.04423, -0.9972, -0.06055, -1.882),(0.06106, -0.9958, -0.06866, -1.692),(0.06938, -0.9952, -0.06964, -1.579),(0.08475, -0.9938, -0.07195, -1.414),(0.07884, -0.9945, -0.06865, -1.438),(0.07166, -0.9953, -0.06499, -1.478),(0.05672, -0.9968, -0.05656, -1.571),(0.0359, -0.9983, -0.04621, -1.822),(0.01567, -0.9994, -0.02997, -2.178),(0.01129, -0.9995, -0.02859, -2.39),(0.006174, -0.9997, -0.02543, -2.665),(0.003213, -0.9995, -0.03158, -2.939),(0.0004052, -0.9995, -0.03242, -3.117),(-0.002454, -0.9995, -0.03144, -3.297),(-0.004565, -0.9995, -0.03087, -3.435),(-0.006414, -0.9995, -0.02982, -3.565),(-0.006017, -0.9995, -0.03018, -3.535),(-0.005782, -0.9995, -0.03043, -3.517),(-0.004953, -0.9995, -0.03145, -3.454),(-0.00336, -0.9995, -0.03152, -3.354),(-0.001179, -0.9995, -0.03065, -3.218),(0.001952, -0.9997, -0.02531, -2.988),(0.004557, -0.9997, -0.02433, -2.771),(0.007829, -0.9997, -0.02317, -2.49),(0.007298, -0.9998, -0.0166, -2.313),(0.006208, -0.9999, -0.01167, -2.164),(0.004698, -1, -0.007807, -2.058),(0.00454, -1, -0.007213, -2.018),(0.004463, -1, -0.006813, -1.982),(0.00443, -1, -0.006738, -1.978),(0.004412, -1, -0.006705, -1.978),(0.004378, -1, -0.006671, -1.98),(0.004624, -1, -0.007342, -2.018),(0.004843, -1, -0.007982, -2.051),(0.005715, -0.9999, -0.00945, -2.054),(0.005056, -0.9999, -0.008898, -2.108),(0.003634, -1, -0.006937, -2.177),(0.002201, -1, -0.005743, -2.41),(0.0006766, -1, -0.00403, -2.809),(-0.0006182, -1, -0.004311, -3.426),(-0.001735, -1, -0.005669, -3.736),(-0.002944, -1, -0.00691, -3.947),(-0.004618, -0.9999, -0.009269, -4.066),(-0.005489, -0.9999, -0.01031, -4.12),(-0.005622, -0.9999, -0.01089, -4.094),(-0.005248, -0.9999, -0.01027, -4.086),(-0.004855, -0.9999, -0.00961, -4.077),(-0.003567, -1, -0.007168, -4.065),(-0.002444, -1, -0.004901, -4.067),(-0.001167, -1, -0.002277, -4.089),(-0.0001237, -1, -0.0002417, -4.088),(0.0009202, -1, 0.001799, -4.087),(0.001855, -1, 0.003596, -4.094),(0.002665, -1, 0.005084, -4.107),(0.003413, -1, 0.006335, -4.13),(0.003873, -1, 0.00724, -4.124),(0.004619, -1, 0.008618, -4.126),(0.006813, -0.9999, 0.01227, -4.155)]

Scene24.children.append(OrientationInterpolator141)
KeySensor142 = x3d.KeySensor(DEF="keysensor")

Scene24.children.append(KeySensor142)
Switch143 = x3d.Switch(DEF="DEBUG_TERRAIN")
Switch143.whichChoice = 0
Group144 = x3d.Group(DEF="TERRAIN-CONTAINER")
CollidableShape145 = x3d.CollidableShape(DEF="Road-v-001")
CollidableShape145.translation = [124.936,-0.5,-461.607]
Shape146 = x3d.Shape()
Appearance147 = x3d.Appearance(DEF="ROAD-APP")
Material148 = x3d.Material()
Material148.emissiveColor = [1,0,0]

Appearance147.material = Material148

Shape146.appearance = Appearance147
Box149 = x3d.Box()
Box149.size = [1250,1,800]

Shape146.geometry = Box149

CollidableShape145.shape = Shape146

Group144.children.append(CollidableShape145)
CollidableShape150 = x3d.CollidableShape(DEF="Road-v-002")
CollidableShape150.translation = [-417.631,-0.5,24.7947]
Shape151 = x3d.Shape()
Appearance152 = x3d.Appearance(USE="ROAD-APP")

Shape151.appearance = Appearance152
Box153 = x3d.Box()
Box153.size = [200,1,250]

Shape151.geometry = Box153

CollidableShape150.shape = Shape151

Group144.children.append(CollidableShape150)
CollidableShape154 = x3d.CollidableShape(DEF="Road-v-003")
CollidableShape154.translation = [675.143,-0.5,17.6217]
Shape155 = x3d.Shape()
Appearance156 = x3d.Appearance(USE="ROAD-APP")

Shape155.appearance = Appearance156
Box157 = x3d.Box()
Box157.size = [200,1,250]

Shape155.geometry = Box157

CollidableShape154.shape = Shape155

Group144.children.append(CollidableShape154)
CollidableShape158 = x3d.CollidableShape(DEF="Road-v-004")
CollidableShape158.translation = [138.008,-0.5,23.1087]
Shape159 = x3d.Shape()
Appearance160 = x3d.Appearance(USE="ROAD-APP")

Shape159.appearance = Appearance160
Box161 = x3d.Box()
Box161.size = [1000,1,60]

Shape159.geometry = Box161

CollidableShape158.shape = Shape159

Group144.children.append(CollidableShape158)
CollidableShape162 = x3d.CollidableShape(DEF="Road-v-006")
CollidableShape162.rotation = [0,0,-1,0.135494]
CollidableShape162.translation = [347.056,4.87479,-376.17]
Shape163 = x3d.Shape()
Appearance164 = x3d.Appearance(DEF="RAMP_APP")
Material165 = x3d.Material()
Material165.diffuseColor = [0,0,1]

Appearance164.material = Material165
ImageTexture166 = x3d.ImageTexture()
ImageTexture166.url = ["originals/car/textures/wall-stone-001.jpg","https://www.web3d.org/x3d/content/examples/Basic/RigidBodyPhysics/originals/car/textures/wall-stone-001.jpg"]

Appearance164.texture = ImageTexture166

Shape163.appearance = Appearance164
Box167 = x3d.Box()
Box167.size = [90,1,70]

Shape163.geometry = Box167

CollidableShape162.shape = Shape163

Group144.children.append(CollidableShape162)
CollidableShape168 = x3d.CollidableShape(DEF="Road-v-007")
CollidableShape168.translation = [301.193,1.4,-376.315]
Shape169 = x3d.Shape()
Appearance170 = x3d.Appearance(USE="ROAD-APP")

Shape169.appearance = Appearance170
Box171 = x3d.Box()
Box171.size = [3,20,70]

Shape169.geometry = Box171

CollidableShape168.shape = Shape169

Group144.children.append(CollidableShape168)
CollidableShape172 = x3d.CollidableShape(DEF="Sand-v-001")
CollidableShape172.translation = [101.232,-0.55,-31.8107]
Shape173 = x3d.Shape()
Appearance174 = x3d.Appearance(DEF="SAND-APP")
Material175 = x3d.Material()
Material175.ambientIntensity = 0.258621
Material175.diffuseColor = [0.58,0.27,0.01]
Material175.shininess = 0.07
Material175.specularColor = [0.43,0.2,0]

Appearance174.material = Material175
ImageTexture176 = x3d.ImageTexture()

Appearance174.texture = ImageTexture176

Shape173.appearance = Appearance174
Box177 = x3d.Box()
Box177.size = [1000,1,60]

Shape173.geometry = Box177

CollidableShape172.shape = Shape173

Group144.children.append(CollidableShape172)
CollidableShape178 = x3d.CollidableShape(DEF="Sand-v-002")
CollidableShape178.translation = [108.906,-0.55,93.8712]
Shape179 = x3d.Shape()
Appearance180 = x3d.Appearance(USE="SAND-APP")

Shape179.appearance = Appearance180
Box181 = x3d.Box()
Box181.size = [1000,1,100]

Shape179.geometry = Box181

CollidableShape178.shape = Shape179

Group144.children.append(CollidableShape178)
CollidableShape182 = x3d.CollidableShape(DEF="WALL-v-001a")
CollidableShape182.translation = [750,10,-360]
Shape183 = x3d.Shape()
Appearance184 = x3d.Appearance(DEF="WALL-APP")
Material185 = x3d.Material()
Material185.emissiveColor = [0.5,0.5,0.5]
Material185.transparency = 0.2

Appearance184.material = Material185

Shape183.appearance = Appearance184
Box186 = x3d.Box()
Box186.size = [1,20,1000]

Shape183.geometry = Box186

CollidableShape182.shape = Shape183

Group144.children.append(CollidableShape182)
CollidableShape187 = x3d.CollidableShape(DEF="WALL-v-001b")
CollidableShape187.translation = [-500,10,-360]
Shape188 = x3d.Shape()
Appearance189 = x3d.Appearance(USE="WALL-APP")

Shape188.appearance = Appearance189
Box190 = x3d.Box()
Box190.size = [1,20,1000]

Shape188.geometry = Box190

CollidableShape187.shape = Shape188

Group144.children.append(CollidableShape187)
CollidableShape191 = x3d.CollidableShape(DEF="WALL-v-001c")
CollidableShape191.translation = [125,10,140.99]
Shape192 = x3d.Shape()
Appearance193 = x3d.Appearance(USE="WALL-APP")

Shape192.appearance = Appearance193
Box194 = x3d.Box()
Box194.size = [1250,20,1]

Shape192.geometry = Box194

CollidableShape191.shape = Shape192

Group144.children.append(CollidableShape191)
CollidableShape195 = x3d.CollidableShape(DEF="WALL-v-001d")
CollidableShape195.translation = [125,10,-859.733]
Shape196 = x3d.Shape()
Appearance197 = x3d.Appearance(USE="WALL-APP")

Shape196.appearance = Appearance197
Box198 = x3d.Box()
Box198.size = [1250,20,1]

Shape196.geometry = Box198

CollidableShape195.shape = Shape196

Group144.children.append(CollidableShape195)
CollidableShape199 = x3d.CollidableShape(DEF="Wall-v-002")
CollidableShape199.translation = [-163.362,24,-589.528]
Shape200 = x3d.Shape()
Appearance201 = x3d.Appearance(USE="WALL-APP")

Shape200.appearance = Appearance201
Box202 = x3d.Box()
Box202.size = [40,48,40]

Shape200.geometry = Box202

CollidableShape199.shape = Shape200

Group144.children.append(CollidableShape199)
CollidableShape203 = x3d.CollidableShape(DEF="Wall-v-003")
CollidableShape203.translation = [-100.093,19,-587.841]
Shape204 = x3d.Shape(DEF="SmallBulding")
Appearance205 = x3d.Appearance(USE="WALL-APP")

Shape204.appearance = Appearance205
Box206 = x3d.Box()
Box206.size = [40,38,40]

Shape204.geometry = Box206

CollidableShape203.shape = Shape204

Group144.children.append(CollidableShape203)
CollidableShape207 = x3d.CollidableShape(DEF="Wall-v-004")
CollidableShape207.translation = [-314.972,19,-656.376]
Shape208 = x3d.Shape(USE="SmallBulding")

CollidableShape207.shape = Shape208

Group144.children.append(CollidableShape207)
CollidableShape209 = x3d.CollidableShape(DEF="Wall-v-005")
CollidableShape209.translation = [-314.723,19,-580.647]
Shape210 = x3d.Shape(USE="SmallBulding")

CollidableShape209.shape = Shape210

Group144.children.append(CollidableShape209)
CollidableShape211 = x3d.CollidableShape(DEF="Wall-v-006")
CollidableShape211.translation = [-269.737,19,-452.626]
Shape212 = x3d.Shape(USE="SmallBulding")

CollidableShape211.shape = Shape212

Group144.children.append(CollidableShape211)
CollidableShape213 = x3d.CollidableShape(DEF="Wall-v-007")
CollidableShape213.translation = [-217.782,19,-450.082]
Shape214 = x3d.Shape(USE="SmallBulding")

CollidableShape213.shape = Shape214

Group144.children.append(CollidableShape213)
CollidableShape215 = x3d.CollidableShape(DEF="Wall-v-008")
CollidableShape215.translation = [-83.8395,19,-351.859]
Shape216 = x3d.Shape(USE="SmallBulding")

CollidableShape215.shape = Shape216

Group144.children.append(CollidableShape215)
CollidableShape217 = x3d.CollidableShape(DEF="Wall-v-009")
CollidableShape217.translation = [-348.799,19,-511.969]
Shape218 = x3d.Shape(USE="SmallBulding")

CollidableShape217.shape = Shape218

Group144.children.append(CollidableShape217)
CollidableShape219 = x3d.CollidableShape(DEF="Wall-v-010")
CollidableShape219.translation = [-23.9812,19,-501.768]
Shape220 = x3d.Shape(USE="SmallBulding")

CollidableShape219.shape = Shape220

Group144.children.append(CollidableShape219)
CollidableShape221 = x3d.CollidableShape(DEF="Wall-v-011")
CollidableShape221.translation = [-101.759,19,-451.126]
Shape222 = x3d.Shape(USE="SmallBulding")

CollidableShape221.shape = Shape222

Group144.children.append(CollidableShape221)

Switch143.children.append(Group144)

Scene24.children.append(Switch143)
Script223 = x3d.Script(DEF="physicsSectorScript")
field224 = x3d.field()
field224.name = "sector1"
field224.accessType = "inputOnly"
field224.type = "SFTime"

Script223.field.append(field224)
field225 = x3d.field()
field225.name = "sector2"
field225.accessType = "inputOnly"
field225.type = "SFTime"

Script223.field.append(field225)
field226 = x3d.field()
field226.name = "sector3"
field226.accessType = "inputOnly"
field226.type = "SFTime"

Script223.field.append(field226)
field227 = x3d.field()
field227.name = "sector4"
field227.accessType = "inputOnly"
field227.type = "SFTime"

Script223.field.append(field227)
field228 = x3d.field()
field228.name = "sector5"
field228.accessType = "inputOnly"
field228.type = "SFTime"

Script223.field.append(field228)
field229 = x3d.field()
field229.name = "sector6"
field229.accessType = "inputOnly"
field229.type = "SFTime"

Script223.field.append(field229)
field230 = x3d.field()
field230.name = "sector7"
field230.accessType = "inputOnly"
field230.type = "SFTime"

Script223.field.append(field230)
field231 = x3d.field()
field231.name = "sector8"
field231.accessType = "inputOnly"
field231.type = "SFTime"

Script223.field.append(field231)
field232 = x3d.field()
field232.name = "sector9"
field232.accessType = "inputOnly"
field232.type = "SFTime"

Script223.field.append(field232)
field233 = x3d.field()
field233.name = "sector1Enabled"
field233.accessType = "outputOnly"
field233.type = "SFBool"

Script223.field.append(field233)
field234 = x3d.field()
field234.name = "sector2Enabled"
field234.accessType = "outputOnly"
field234.type = "SFBool"

Script223.field.append(field234)
field235 = x3d.field()
field235.name = "sector3Enabled"
field235.accessType = "outputOnly"
field235.type = "SFBool"

Script223.field.append(field235)
field236 = x3d.field()
field236.name = "sector4Enabled"
field236.accessType = "outputOnly"
field236.type = "SFBool"

Script223.field.append(field236)
field237 = x3d.field()
field237.name = "sector5Enabled"
field237.accessType = "outputOnly"
field237.type = "SFBool"

Script223.field.append(field237)
field238 = x3d.field()
field238.name = "sector6Enabled"
field238.accessType = "outputOnly"
field238.type = "SFBool"

Script223.field.append(field238)
field239 = x3d.field()
field239.name = "sector7Enabled"
field239.accessType = "outputOnly"
field239.type = "SFBool"

Script223.field.append(field239)
field240 = x3d.field()
field240.name = "sector8Enabled"
field240.accessType = "outputOnly"
field240.type = "SFBool"

Script223.field.append(field240)
field241 = x3d.field()
field241.name = "sector9Enabled"
field241.accessType = "outputOnly"
field241.type = "SFBool"

Script223.field.append(field241)

Script223.sourceCode = '''ecmascript:\n"+
"    function sector1(val) {\n"+
"       if (val) {\n"+
"Browser.println('Physics Sector1');\n"+
"        sector1Enabled = true;\n"+
"        sector2Enabled = true;\n"+
"        sector3Enabled = false;\n"+
"        sector4Enabled = false;\n"+
"        sector5Enabled = false;\n"+
"        sector6Enabled = false;\n"+
"        sector7Enabled = false;\n"+
"        sector8Enabled = false;\n"+
"        sector9Enabled = false;\n"+
"       }\n"+
"    }\n"+
"    function sector2(val) {\n"+
"       if (val) {\n"+
"Browser.println('Physics Sector2');\n"+
"        sector1Enabled = true;\n"+
"        sector2Enabled = true;\n"+
"        sector3Enabled = true;\n"+
"        sector4Enabled = false;\n"+
"        sector5Enabled = false;\n"+
"        sector6Enabled = false;\n"+
"        sector7Enabled = false;\n"+
"        sector8Enabled = false;\n"+
"        sector9Enabled = false;\n"+
"       }\n"+
"    }\n"+
"    function sector3(val) {\n"+
"       if (val) {\n"+
"Browser.println('Physics Sector3');\n"+
"        sector1Enabled = false;\n"+
"        sector2Enabled = true;\n"+
"        sector3Enabled = true;\n"+
"        sector4Enabled = true;\n"+
"        sector5Enabled = false;\n"+
"        sector6Enabled = false;\n"+
"        sector7Enabled = false;\n"+
"        sector8Enabled = false;\n"+
"        sector9Enabled = false;\n"+
"       }\n"+
"    }\n"+
"    function sector4(val) {\n"+
"       if (val) {\n"+
"Browser.println('Physics Sector4');\n"+
"        sector1Enabled = false;\n"+
"        sector2Enabled = false;\n"+
"        sector3Enabled = true;\n"+
"        sector4Enabled = true;\n"+
"        sector5Enabled = true;\n"+
"        sector6Enabled = false;\n"+
"        sector7Enabled = false;\n"+
"        sector8Enabled = false;\n"+
"        sector9Enabled = false;\n"+
"       }\n"+
"    }\n"+
"    function sector5(val) {\n"+
"       if (val) {\n"+
"Browser.println('Physics Sector5');\n"+
"        sector1Enabled = false;\n"+
"        sector2Enabled = false;\n"+
"        sector3Enabled = false;\n"+
"        sector4Enabled = true;\n"+
"        sector5Enabled = true;\n"+
"        sector6Enabled = true;\n"+
"        sector7Enabled = false;\n"+
"        sector8Enabled = false;\n"+
"        sector9Enabled = false;\n"+
"       }\n"+
"    }\n"+
"    function sector6(val) {\n"+
"       if (val) {\n"+
"Browser.println('Physics Sector6');\n"+
"        sector1Enabled = false;\n"+
"        sector2Enabled = false;\n"+
"        sector3Enabled = false;\n"+
"        sector4Enabled = false;\n"+
"        sector5Enabled = true;\n"+
"        sector6Enabled = true;\n"+
"        sector7Enabled = true;\n"+
"        sector8Enabled = false;\n"+
"        sector9Enabled = false;\n"+
"       }\n"+
"    }\n"+
"    function sector7(val) {\n"+
"       if (val) {\n"+
"Browser.println('Physics Sector7');\n"+
"        sector1Enabled = false;\n"+
"        sector2Enabled = false;\n"+
"        sector3Enabled = false;\n"+
"        sector4Enabled = false;\n"+
"        sector5Enabled = false;\n"+
"        sector6Enabled = true;\n"+
"        sector7Enabled = true;\n"+
"        sector8Enabled = true;\n"+
"        sector9Enabled = false;\n"+
"       }\n"+
"    }\n"+
"    function sector8(val) {\n"+
"       if (val) {\n"+
"Browser.println('Physics Sector8');\n"+
"\n"+
"        sector1Enabled = false;\n"+
"        sector2Enabled = false;\n"+
"        sector3Enabled = false;\n"+
"        sector4Enabled = false;\n"+
"        sector5Enabled = false;\n"+
"        sector6Enabled = false;\n"+
"        sector7Enabled = true;\n"+
"        sector8Enabled = true;\n"+
"        sector9Enabled = true;\n"+
"       }\n"+
"    }\n"+
"    function sector9(val) {\n"+
"       if (val) {\n"+
"Browser.println('Physics Sector9');\n"+
"\n"+
"        sector1Enabled = true;\n"+
"        sector2Enabled = false;\n"+
"        sector3Enabled = false;\n"+
"        sector4Enabled = false;\n"+
"        sector5Enabled = false;\n"+
"        sector6Enabled = false;\n"+
"        sector7Enabled = false;\n"+
"        sector8Enabled = true;\n"+
"        sector9Enabled = true;\n"+
"       }\n"+
"    }\n"+
"\n"+
"    function sector9(val) {\n"+
"       if (val) {\n"+
"Browser.println('Physics Sector9');\n"+
"\n"+
"        sector1Enabled = true;\n"+
"        sector2Enabled = false;\n"+
"        sector3Enabled = false;\n"+
"        sector4Enabled = false;\n"+
"        sector5Enabled = false;\n"+
"        sector6Enabled = false;\n"+
"        sector7Enabled = false;\n"+
"        sector8Enabled = true;\n"+
"        sector9Enabled = true;\n"+
"       }\n"+
"    }'''

Scene24.children.append(Script223)
RigidBodyCollection242 = x3d.RigidBodyCollection(DEF="BODY-COLLECTION")
RigidBodyCollection242.constantForceMix = 0.005
RigidBodyCollection242.contactSurfaceThickness = 0.001
RigidBodyCollection242.enabled = False
RigidBodyCollection242.iterations = 20
RigidBody243 = x3d.RigidBody(DEF="CAR-BODY")
RigidBody243.autoDamp = True
RigidBody243.enabled = False
RigidBody243.mass = 900
RigidBody243.position = [0,1.25,0]
Box244 = x3d.Box(USE="CHASSIS-BOX")

RigidBody243.massDensityModel.append(Box244)
CollidableShape245 = x3d.CollidableShape(DEF="CAR-BODY-GEOM")
Shape246 = x3d.Shape()
Box247 = x3d.Box(USE="CHASSIS-BOX")

Shape246.geometry = Box247

CollidableShape245.shape = Shape246

RigidBody243.geometry.append(CollidableShape245)

RigidBodyCollection242.bodies.append(RigidBody243)
RigidBody248 = x3d.RigidBody(DEF="FRONT-LEFT-WHEEL-BODY")
RigidBody248.angularDampingFactor = 0
RigidBody248.autoDamp = True
RigidBody248.enabled = False
RigidBody248.mass = 20
RigidBody248.position = [-0.9,1.5,-2.5]
RigidBody248.useFiniteRotation = True
Sphere249 = x3d.Sphere(DEF="WHEEL-MASS")
Sphere249.radius = 0.5

RigidBody248.massDensityModel.append(Sphere249)
CollidableShape250 = x3d.CollidableShape(DEF="FRONT-LEFT-WHEEL-GEOM")
Shape251 = x3d.Shape(DEF="WHEEL-GEOM")
Sphere252 = x3d.Sphere(USE="WHEEL-MASS")

Shape251.geometry = Sphere252

CollidableShape250.shape = Shape251

RigidBody248.geometry.append(CollidableShape250)

RigidBodyCollection242.bodies.append(RigidBody248)
RigidBody253 = x3d.RigidBody(DEF="FRONT-RIGHT-WHEEL-BODY")
RigidBody253.angularDampingFactor = 0
RigidBody253.autoDamp = True
RigidBody253.enabled = False
RigidBody253.mass = 20
RigidBody253.position = [0.9,1.5,-2.5]
RigidBody253.useFiniteRotation = True
Sphere254 = x3d.Sphere(USE="WHEEL-MASS")

RigidBody253.massDensityModel.append(Sphere254)
CollidableShape255 = x3d.CollidableShape(DEF="FRONT-RIGHT-WHEEL-GEOM")
Shape256 = x3d.Shape(USE="WHEEL-GEOM")

CollidableShape255.shape = Shape256

RigidBody253.geometry.append(CollidableShape255)

RigidBodyCollection242.bodies.append(RigidBody253)
RigidBody257 = x3d.RigidBody(DEF="BACK-LEFT-WHEEL-BODY")
RigidBody257.angularDampingFactor = 0
RigidBody257.autoDamp = True
RigidBody257.enabled = False
RigidBody257.mass = 20
RigidBody257.position = [-0.9,1.5,2.5]
RigidBody257.useFiniteRotation = True
Sphere258 = x3d.Sphere(USE="WHEEL-MASS")

RigidBody257.massDensityModel.append(Sphere258)
CollidableShape259 = x3d.CollidableShape(DEF="BACK-LEFT-WHEEL-GEOM")
Shape260 = x3d.Shape(USE="WHEEL-GEOM")

CollidableShape259.shape = Shape260

RigidBody257.geometry.append(CollidableShape259)

RigidBodyCollection242.bodies.append(RigidBody257)
RigidBody261 = x3d.RigidBody(DEF="BACK-RIGHT-WHEEL-BODY")
RigidBody261.angularDampingFactor = 0
RigidBody261.autoDamp = True
RigidBody261.enabled = False
RigidBody261.mass = 20
RigidBody261.position = [0.9,1.5,2.5]
RigidBody261.useFiniteRotation = True
Sphere262 = x3d.Sphere(USE="WHEEL-MASS")

RigidBody261.massDensityModel.append(Sphere262)
CollidableShape263 = x3d.CollidableShape(DEF="BACK-RIGHT-WHEEL-GEOM")
Shape264 = x3d.Shape(USE="WHEEL-GEOM")

CollidableShape263.shape = Shape264

RigidBody261.geometry.append(CollidableShape263)

RigidBodyCollection242.bodies.append(RigidBody261)

Scene24.children.append(RigidBodyCollection242)
CollisionSensor265 = x3d.CollisionSensor(DEF="COLLISION-OUTPUT")
CollisionCollection266 = x3d.CollisionCollection(DEF="COLLISION-GROUP")
CollisionCollection266.bounce = 0.3
CollisionCollection266.enabled = False
CollisionCollection266.frictionCoefficients = [500,500]
CollisionCollection266.minBounceSpeed = 0.3
CollisionCollection266.softnessConstantForceMix = 0.001
CollidableShape267 = x3d.CollidableShape(USE="FRONT-LEFT-WHEEL-GEOM")

CollisionCollection266.collidables.append(CollidableShape267)
CollidableShape268 = x3d.CollidableShape(USE="FRONT-RIGHT-WHEEL-GEOM")

CollisionCollection266.collidables.append(CollidableShape268)
CollidableShape269 = x3d.CollidableShape(USE="BACK-LEFT-WHEEL-GEOM")

CollisionCollection266.collidables.append(CollidableShape269)
CollidableShape270 = x3d.CollidableShape(USE="BACK-RIGHT-WHEEL-GEOM")

CollisionCollection266.collidables.append(CollidableShape270)
CollidableShape271 = x3d.CollidableShape(USE="CAR-BODY-GEOM")

CollisionCollection266.collidables.append(CollidableShape271)
CollidableShape272 = x3d.CollidableShape(USE="Road-v-001")

CollisionCollection266.collidables.append(CollidableShape272)
CollidableShape273 = x3d.CollidableShape(USE="Road-v-002")

CollisionCollection266.collidables.append(CollidableShape273)
CollidableShape274 = x3d.CollidableShape(USE="Road-v-003")

CollisionCollection266.collidables.append(CollidableShape274)
CollidableShape275 = x3d.CollidableShape(USE="Road-v-004")

CollisionCollection266.collidables.append(CollidableShape275)
CollidableShape276 = x3d.CollidableShape(USE="Road-v-006")

CollisionCollection266.collidables.append(CollidableShape276)
CollidableShape277 = x3d.CollidableShape(USE="Road-v-007")

CollisionCollection266.collidables.append(CollidableShape277)
CollidableShape278 = x3d.CollidableShape(USE="Sand-v-001")

CollisionCollection266.collidables.append(CollidableShape278)
CollidableShape279 = x3d.CollidableShape(USE="Sand-v-002")

CollisionCollection266.collidables.append(CollidableShape279)
CollidableShape280 = x3d.CollidableShape(USE="WALL-v-001a")

CollisionCollection266.collidables.append(CollidableShape280)
CollidableShape281 = x3d.CollidableShape(USE="WALL-v-001b")

CollisionCollection266.collidables.append(CollidableShape281)
CollidableShape282 = x3d.CollidableShape(USE="WALL-v-001c")

CollisionCollection266.collidables.append(CollidableShape282)
CollidableShape283 = x3d.CollidableShape(USE="WALL-v-001d")

CollisionCollection266.collidables.append(CollidableShape283)
CollidableShape284 = x3d.CollidableShape(USE="Wall-v-002")

CollisionCollection266.collidables.append(CollidableShape284)
CollidableShape285 = x3d.CollidableShape(USE="Wall-v-003")

CollisionCollection266.collidables.append(CollidableShape285)
CollidableShape286 = x3d.CollidableShape(USE="Wall-v-004")

CollisionCollection266.collidables.append(CollidableShape286)
CollidableShape287 = x3d.CollidableShape(USE="Wall-v-005")

CollisionCollection266.collidables.append(CollidableShape287)
CollidableShape288 = x3d.CollidableShape(USE="Wall-v-006")

CollisionCollection266.collidables.append(CollidableShape288)
CollidableShape289 = x3d.CollidableShape(USE="Wall-v-007")

CollisionCollection266.collidables.append(CollidableShape289)
CollidableShape290 = x3d.CollidableShape(USE="Wall-v-008")

CollisionCollection266.collidables.append(CollidableShape290)
CollidableShape291 = x3d.CollidableShape(USE="Wall-v-009")

CollisionCollection266.collidables.append(CollidableShape291)
CollidableShape292 = x3d.CollidableShape(USE="Wall-v-010")

CollisionCollection266.collidables.append(CollidableShape292)
CollidableShape293 = x3d.CollidableShape(USE="Wall-v-011")

CollisionCollection266.collidables.append(CollidableShape293)

CollisionSensor265.collider.append(CollisionCollection266)

Scene24.children.append(CollisionSensor265)
Script294 = x3d.Script(DEF="CAR-CONTROL-SCRIPT")
Script294.directOutput = True
Script294.url = ["originals/car/CarControlScript.class","https://www.web3d.org/x3d/content/examples/Basic/RigidBodyPhysics/originals/car/CarControlScript.class"]
field295 = x3d.field()
field295.name = "resetRequest"
field295.accessType = "inputOnly"
field295.type = "SFBool"

Script294.field.append(field295)
field296 = x3d.field()
field296.name = "startingPosition"
field296.accessType = "inputOutput"
field296.type = "SFVec3f"

Script294.field.append(field296)
field297 = x3d.field()
field297.name = "startingOrientation"
field297.accessType = "inputOutput"
field297.type = "SFRotation"

Script294.field.append(field297)
field298 = x3d.field()
field298.name = "wheelBodyRadius"
field298.accessType = "initializeOnly"
field298.type = "SFFloat"

Script294.field.append(field298)
field299 = x3d.field()
field299.name = "chassisBodyDimensions"
field299.accessType = "initializeOnly"
field299.type = "SFVec3f"

Script294.field.append(field299)
field300 = x3d.field()
field300.name = "speedLimit"
field300.accessType = "initializeOnly"
field300.type = "SFFloat"

Script294.field.append(field300)
field301 = x3d.field()
field301.name = "steeringLimitAngle"
field301.accessType = "initializeOnly"
field301.type = "SFFloat"

Script294.field.append(field301)
field302 = x3d.field()
field302.name = "steeringDeadspot"
field302.accessType = "initializeOnly"
field302.type = "SFFloat"

Script294.field.append(field302)
field303 = x3d.field()
field303.name = "maxEngineTorque"
field303.accessType = "initializeOnly"
field303.type = "SFFloat"

Script294.field.append(field303)
field304 = x3d.field()
field304.name = "maxBrakingTorque"
field304.accessType = "initializeOnly"
field304.type = "SFFloat"

Script294.field.append(field304)
field305 = x3d.field()
field305.name = "maxEngineRevs"
field305.accessType = "initializeOnly"
field305.type = "SFFloat"

Script294.field.append(field305)
field306 = x3d.field()
field306.name = "roadFrictionCoefficient"
field306.accessType = "inputOutput"
field306.type = "SFFloat"

Script294.field.append(field306)
field307 = x3d.field()
field307.name = "wallFrictionCoefficient"
field307.accessType = "inputOutput"
field307.type = "SFFloat"

Script294.field.append(field307)
field308 = x3d.field()
field308.name = "sandFrictionCoefficient"
field308.accessType = "inputOutput"
field308.type = "SFFloat"

Script294.field.append(field308)
field309 = x3d.field()
field309.name = "grassFrictionCoefficient"
field309.accessType = "inputOutput"
field309.type = "SFFloat"

Script294.field.append(field309)
field310 = x3d.field()
field310.name = "otherFrictionCoefficient"
field310.accessType = "inputOutput"
field310.type = "SFFloat"

Script294.field.append(field310)
field311 = x3d.field()
field311.name = "sideSlipCoefficient"
field311.accessType = "inputOutput"
field311.type = "SFFloat"

Script294.field.append(field311)
field312 = x3d.field()
field312.name = "brakeBias"
field312.accessType = "inputOutput"
field312.type = "SFFloat"

Script294.field.append(field312)
field313 = x3d.field()
field313.name = "engineFrontPercentage"
field313.accessType = "inputOutput"
field313.type = "SFFloat"

Script294.field.append(field313)
field314 = x3d.field()
field314.name = "engineRearPercentage"
field314.accessType = "inputOutput"
field314.type = "SFFloat"

Script294.field.append(field314)
field315 = x3d.field()
field315.name = "dragCoefficient"
field315.accessType = "inputOutput"
field315.type = "SFFloat"

Script294.field.append(field315)
field316 = x3d.field()
field316.name = "downforceCoefficient"
field316.accessType = "inputOutput"
field316.type = "SFFloat"

Script294.field.append(field316)
field317 = x3d.field()
field317.name = "reverseSelected"
field317.accessType = "inputOnly"
field317.type = "SFBool"

Script294.field.append(field317)
field318 = x3d.field()
field318.name = "carVelocity"
field318.accessType = "inputOnly"
field318.type = "SFVec3f"

Script294.field.append(field318)
field319 = x3d.field()
field319.name = "carOrientation"
field319.accessType = "inputOnly"
field319.type = "SFRotation"

Script294.field.append(field319)
field320 = x3d.field()
field320.name = "currentSteeringAngle"
field320.accessType = "inputOnly"
field320.type = "SFFloat"

Script294.field.append(field320)
field321 = x3d.field()
field321.name = "wheelAcceleratorInput"
field321.accessType = "inputOnly"
field321.type = "SFFloat"

Script294.field.append(field321)
field322 = x3d.field()
field322.name = "wheelDirectionInput"
field322.accessType = "inputOnly"
field322.type = "SFFloat"

Script294.field.append(field322)
field323 = x3d.field()
field323.name = "frontWheelOrientation"
field323.accessType = "inputOnly"
field323.type = "SFVec3f"

Script294.field.append(field323)
field324 = x3d.field()
field324.name = "rearWheelOrientation"
field324.accessType = "inputOnly"
field324.type = "SFVec3f"

Script294.field.append(field324)
field325 = x3d.field()
field325.name = "correctedChassisOrientation"
field325.accessType = "outputOnly"
field325.type = "SFRotation"

Script294.field.append(field325)
field326 = x3d.field()
field326.name = "frontWheelMinStop"
field326.accessType = "outputOnly"
field326.type = "SFFloat"

Script294.field.append(field326)
field327 = x3d.field()
field327.name = "frontWheelMaxStop"
field327.accessType = "outputOnly"
field327.type = "SFFloat"

Script294.field.append(field327)
field328 = x3d.field()
field328.name = "frontLeftWheelSpeed"
field328.accessType = "outputOnly"
field328.type = "SFFloat"

Script294.field.append(field328)
field329 = x3d.field()
field329.name = "frontRightWheelSpeed"
field329.accessType = "outputOnly"
field329.type = "SFFloat"

Script294.field.append(field329)
field330 = x3d.field()
field330.name = "rearLeftWheelSpeed"
field330.accessType = "outputOnly"
field330.type = "SFFloat"

Script294.field.append(field330)
field331 = x3d.field()
field331.name = "rearRightWheelSpeed"
field331.accessType = "outputOnly"
field331.type = "SFFloat"

Script294.field.append(field331)
field332 = x3d.field()
field332.name = "frontWheelTorque"
field332.accessType = "outputOnly"
field332.type = "SFFloat"

Script294.field.append(field332)
field333 = x3d.field()
field333.name = "rearWheelTorque"
field333.accessType = "outputOnly"
field333.type = "SFFloat"

Script294.field.append(field333)
field334 = x3d.field()
field334.name = "frontLeftAxleAxis"
field334.accessType = "outputOnly"
field334.type = "SFVec3f"

Script294.field.append(field334)
field335 = x3d.field()
field335.name = "frontRightAxleAxis"
field335.accessType = "outputOnly"
field335.type = "SFVec3f"

Script294.field.append(field335)
field336 = x3d.field()
field336.name = "rearLeftAxleAxis"
field336.accessType = "outputOnly"
field336.type = "SFVec3f"

Script294.field.append(field336)
field337 = x3d.field()
field337.name = "rearRightAxleAxis"
field337.accessType = "outputOnly"
field337.type = "SFVec3f"

Script294.field.append(field337)
field338 = x3d.field()
field338.name = "frictionForces"
field338.accessType = "outputOnly"
field338.type = "MFVec3f"

Script294.field.append(field338)
field339 = x3d.field()
field339.name = "chassisPosition_reset"
field339.accessType = "outputOnly"
field339.type = "SFVec3f"

Script294.field.append(field339)
field340 = x3d.field()
field340.name = "chassisOrientation_reset"
field340.accessType = "outputOnly"
field340.type = "SFRotation"

Script294.field.append(field340)
field341 = x3d.field()
field341.name = "frontLeftWheelPosition_reset"
field341.accessType = "outputOnly"
field341.type = "SFVec3f"

Script294.field.append(field341)
field342 = x3d.field()
field342.name = "frontLeftWheelOrientation_reset"
field342.accessType = "outputOnly"
field342.type = "SFRotation"

Script294.field.append(field342)
field343 = x3d.field()
field343.name = "frontRightWheelPosition_reset"
field343.accessType = "outputOnly"
field343.type = "SFVec3f"

Script294.field.append(field343)
field344 = x3d.field()
field344.name = "frontRightWheelOrientation_reset"
field344.accessType = "outputOnly"
field344.type = "SFRotation"

Script294.field.append(field344)
field345 = x3d.field()
field345.name = "backLeftWheelPosition_reset"
field345.accessType = "outputOnly"
field345.type = "SFVec3f"

Script294.field.append(field345)
field346 = x3d.field()
field346.name = "backLeftWheelOrientation_reset"
field346.accessType = "outputOnly"
field346.type = "SFRotation"

Script294.field.append(field346)
field347 = x3d.field()
field347.name = "backRightWheelPosition_reset"
field347.accessType = "outputOnly"
field347.type = "SFVec3f"

Script294.field.append(field347)
field348 = x3d.field()
field348.name = "backRightWheelOrientation_reset"
field348.accessType = "outputOnly"
field348.type = "SFRotation"

Script294.field.append(field348)
field349 = x3d.field()
field349.name = "enablePhysics"
field349.accessType = "outputOnly"
field349.type = "SFBool"

Script294.field.append(field349)
field350 = x3d.field()
field350.name = "speed"
field350.accessType = "outputOnly"
field350.type = "SFFloat"

Script294.field.append(field350)
field351 = x3d.field()
field351.name = "revs"
field351.accessType = "outputOnly"
field351.type = "SFFloat"

Script294.field.append(field351)
field352 = x3d.field()
field352.name = "brakesApplied"
field352.accessType = "outputOnly"
field352.type = "SFBool"

Script294.field.append(field352)
field353 = x3d.field()
field353.name = "reversing"
field353.accessType = "outputOnly"
field353.type = "SFBool"

Script294.field.append(field353)
field354 = x3d.field()
field354.name = "chassis"
field354.accessType = "initializeOnly"
field354.type = "SFNode"
CollidableShape355 = x3d.CollidableShape(USE="CAR-BODY-GEOM")

field354.children.append(CollidableShape355)

Script294.field.append(field354)
field356 = x3d.field()
field356.name = "frontLeftWheel"
field356.accessType = "initializeOnly"
field356.type = "SFNode"
CollidableShape357 = x3d.CollidableShape(USE="FRONT-LEFT-WHEEL-GEOM")

field356.children.append(CollidableShape357)

Script294.field.append(field356)
field358 = x3d.field()
field358.name = "frontRightWheel"
field358.accessType = "initializeOnly"
field358.type = "SFNode"
CollidableShape359 = x3d.CollidableShape(USE="FRONT-RIGHT-WHEEL-GEOM")

field358.children.append(CollidableShape359)

Script294.field.append(field358)
field360 = x3d.field()
field360.name = "backLeftWheel"
field360.accessType = "initializeOnly"
field360.type = "SFNode"
CollidableShape361 = x3d.CollidableShape(USE="BACK-LEFT-WHEEL-GEOM")

field360.children.append(CollidableShape361)

Script294.field.append(field360)
field362 = x3d.field()
field362.name = "backRightWheel"
field362.accessType = "initializeOnly"
field362.type = "SFNode"
CollidableShape363 = x3d.CollidableShape(USE="BACK-RIGHT-WHEEL-GEOM")

field362.children.append(CollidableShape363)

Script294.field.append(field362)
field364 = x3d.field()
field364.name = "bigTerrainBox"
field364.accessType = "initializeOnly"
field364.type = "MFNode"

Script294.field.append(field364)
field365 = x3d.field()
field365.name = "roadTerrain"
field365.accessType = "initializeOnly"
field365.type = "MFNode"
CollidableShape366 = x3d.CollidableShape(USE="Road-v-001")

field365.children.append(CollidableShape366)
CollidableShape367 = x3d.CollidableShape(USE="Road-v-002")

field365.children.append(CollidableShape367)
CollidableShape368 = x3d.CollidableShape(USE="Road-v-003")

field365.children.append(CollidableShape368)
CollidableShape369 = x3d.CollidableShape(USE="Road-v-004")

field365.children.append(CollidableShape369)
CollidableShape370 = x3d.CollidableShape(USE="Road-v-006")

field365.children.append(CollidableShape370)
CollidableShape371 = x3d.CollidableShape(USE="Road-v-007")

field365.children.append(CollidableShape371)

Script294.field.append(field365)
field372 = x3d.field()
field372.name = "sandTerrain"
field372.accessType = "initializeOnly"
field372.type = "MFNode"
CollidableShape373 = x3d.CollidableShape(USE="Sand-v-001")

field372.children.append(CollidableShape373)
CollidableShape374 = x3d.CollidableShape(USE="Sand-v-002")

field372.children.append(CollidableShape374)

Script294.field.append(field372)
field375 = x3d.field()
field375.name = "grassTerrain"
field375.accessType = "initializeOnly"
field375.type = "MFNode"

Script294.field.append(field375)
field376 = x3d.field()
field376.name = "wallTerrain"
field376.accessType = "initializeOnly"
field376.type = "MFNode"
CollidableShape377 = x3d.CollidableShape(USE="WALL-v-001a")

field376.children.append(CollidableShape377)
CollidableShape378 = x3d.CollidableShape(USE="WALL-v-001b")

field376.children.append(CollidableShape378)
CollidableShape379 = x3d.CollidableShape(USE="WALL-v-001c")

field376.children.append(CollidableShape379)
CollidableShape380 = x3d.CollidableShape(USE="WALL-v-001d")

field376.children.append(CollidableShape380)
CollidableShape381 = x3d.CollidableShape(USE="Wall-v-002")

field376.children.append(CollidableShape381)
CollidableShape382 = x3d.CollidableShape(USE="Wall-v-003")

field376.children.append(CollidableShape382)
CollidableShape383 = x3d.CollidableShape(USE="Wall-v-004")

field376.children.append(CollidableShape383)
CollidableShape384 = x3d.CollidableShape(USE="Wall-v-005")

field376.children.append(CollidableShape384)
CollidableShape385 = x3d.CollidableShape(USE="Wall-v-006")

field376.children.append(CollidableShape385)
CollidableShape386 = x3d.CollidableShape(USE="Wall-v-007")

field376.children.append(CollidableShape386)
CollidableShape387 = x3d.CollidableShape(USE="Wall-v-008")

field376.children.append(CollidableShape387)
CollidableShape388 = x3d.CollidableShape(USE="Wall-v-009")

field376.children.append(CollidableShape388)
CollidableShape389 = x3d.CollidableShape(USE="Wall-v-010")

field376.children.append(CollidableShape389)
CollidableShape390 = x3d.CollidableShape(USE="Wall-v-011")

field376.children.append(CollidableShape390)

Script294.field.append(field376)
field391 = x3d.field()
field391.name = "bodies"
field391.accessType = "initializeOnly"
field391.type = "MFNode"
RigidBody392 = x3d.RigidBody(USE="CAR-BODY")

field391.children.append(RigidBody392)
RigidBody393 = x3d.RigidBody(USE="FRONT-LEFT-WHEEL-BODY")

field391.children.append(RigidBody393)
RigidBody394 = x3d.RigidBody(USE="FRONT-RIGHT-WHEEL-BODY")

field391.children.append(RigidBody394)
RigidBody395 = x3d.RigidBody(USE="BACK-LEFT-WHEEL-BODY")

field391.children.append(RigidBody395)
RigidBody396 = x3d.RigidBody(USE="BACK-RIGHT-WHEEL-BODY")

field391.children.append(RigidBody396)

Script294.field.append(field391)
field397 = x3d.field()
field397.name = "joints"
field397.accessType = "initializeOnly"
field397.type = "MFNode"
DoubleAxisHingeJoint398 = x3d.DoubleAxisHingeJoint(DEF="FRONT-LEFT-JOINT")
DoubleAxisHingeJoint398.anchorPoint = [-0.9,1.5,-2.5]
DoubleAxisHingeJoint398.axis1 = [0,1,0]
DoubleAxisHingeJoint398.axis2 = [-1,0,0]
DoubleAxisHingeJoint398.forceOutput = ["body2Axis","hinge1Angle"]
DoubleAxisHingeJoint398.maxAngle1 = 0
DoubleAxisHingeJoint398.maxTorque2 = 100
DoubleAxisHingeJoint398.minAngle1 = 0
DoubleAxisHingeJoint398.stop1ErrorCorrection = 0.98
DoubleAxisHingeJoint398.suspensionErrorCorrection = 0.9
DoubleAxisHingeJoint398.suspensionForce = 0.003
RigidBody399 = x3d.RigidBody(USE="CAR-BODY")

DoubleAxisHingeJoint398.body1.append(RigidBody399)
RigidBody400 = x3d.RigidBody(USE="FRONT-LEFT-WHEEL-BODY")

DoubleAxisHingeJoint398.body2.append(RigidBody400)

field397.children.append(DoubleAxisHingeJoint398)
DoubleAxisHingeJoint401 = x3d.DoubleAxisHingeJoint(DEF="FRONT-RIGHT-JOINT")
DoubleAxisHingeJoint401.anchorPoint = [0.9,1.5,-2.5]
DoubleAxisHingeJoint401.axis1 = [0,1,0]
DoubleAxisHingeJoint401.axis2 = [1,0,0]
DoubleAxisHingeJoint401.forceOutput = ["body2Axis","hinge1Angle"]
DoubleAxisHingeJoint401.maxAngle1 = 0
DoubleAxisHingeJoint401.maxTorque2 = 100
DoubleAxisHingeJoint401.minAngle1 = 0
DoubleAxisHingeJoint401.stop1ErrorCorrection = 0.98
DoubleAxisHingeJoint401.suspensionErrorCorrection = 0.9
DoubleAxisHingeJoint401.suspensionForce = 0.003
RigidBody402 = x3d.RigidBody(USE="CAR-BODY")

DoubleAxisHingeJoint401.body1.append(RigidBody402)
RigidBody403 = x3d.RigidBody(USE="FRONT-RIGHT-WHEEL-BODY")

DoubleAxisHingeJoint401.body2.append(RigidBody403)

field397.children.append(DoubleAxisHingeJoint401)
DoubleAxisHingeJoint404 = x3d.DoubleAxisHingeJoint(DEF="BACK-LEFT-JOINT")
DoubleAxisHingeJoint404.anchorPoint = [-0.9,1.5,2.5]
DoubleAxisHingeJoint404.axis1 = [0,1,0]
DoubleAxisHingeJoint404.axis2 = [-1,0,0]
DoubleAxisHingeJoint404.forceOutput = ["body2Axis"]
DoubleAxisHingeJoint404.maxAngle1 = 0
DoubleAxisHingeJoint404.maxTorque2 = 100
DoubleAxisHingeJoint404.minAngle1 = 0
DoubleAxisHingeJoint404.stop1ErrorCorrection = 0.98
DoubleAxisHingeJoint404.suspensionErrorCorrection = 0.9
DoubleAxisHingeJoint404.suspensionForce = 0.003
RigidBody405 = x3d.RigidBody(USE="CAR-BODY")

DoubleAxisHingeJoint404.body1.append(RigidBody405)
RigidBody406 = x3d.RigidBody(USE="BACK-LEFT-WHEEL-BODY")

DoubleAxisHingeJoint404.body2.append(RigidBody406)

field397.children.append(DoubleAxisHingeJoint404)
DoubleAxisHingeJoint407 = x3d.DoubleAxisHingeJoint(DEF="BACK-RIGHT-JOINT")
DoubleAxisHingeJoint407.anchorPoint = [0.9,1.5,2.5]
DoubleAxisHingeJoint407.axis1 = [0,1,0]
DoubleAxisHingeJoint407.axis2 = [1,0,0]
DoubleAxisHingeJoint407.forceOutput = ["body2Axis"]
DoubleAxisHingeJoint407.maxAngle1 = 0
DoubleAxisHingeJoint407.maxTorque2 = 100
DoubleAxisHingeJoint407.minAngle1 = 0
DoubleAxisHingeJoint407.stop1ErrorCorrection = 0.98
DoubleAxisHingeJoint407.suspensionErrorCorrection = 0.9
DoubleAxisHingeJoint407.suspensionForce = 0.003
RigidBody408 = x3d.RigidBody(USE="CAR-BODY")

DoubleAxisHingeJoint407.body1.append(RigidBody408)
RigidBody409 = x3d.RigidBody(USE="BACK-RIGHT-WHEEL-BODY")

DoubleAxisHingeJoint407.body2.append(RigidBody409)

field397.children.append(DoubleAxisHingeJoint407)

Script294.field.append(field397)
field410 = x3d.field()
field410.name = "collisionContacts"
field410.accessType = "inputOnly"
field410.type = "MFNode"

Script294.field.append(field410)
field411 = x3d.field()
field411.name = "correctedContacts"
field411.accessType = "outputOnly"
field411.type = "MFNode"

Script294.field.append(field411)
field412 = x3d.field()
field412.name = "connectJoints"
field412.accessType = "outputOnly"
field412.type = "MFNode"

Script294.field.append(field412)

Scene24.children.append(Script294)
KeySensor413 = x3d.KeySensor(DEF="KEYS")

Scene24.children.append(KeySensor413)
TimeSensor414 = x3d.TimeSensor(DEF="KEYTIMER")
TimeSensor414.loop = True

Scene24.children.append(TimeSensor414)
Script415 = x3d.Script(DEF="KEYSC")
field416 = x3d.field()
field416.name = "actionKeyPress"
field416.accessType = "inputOnly"
field416.type = "SFInt32"

Script415.field.append(field416)
field417 = x3d.field()
field417.name = "decay"
field417.accessType = "inputOnly"
field417.type = "SFFloat"

Script415.field.append(field417)
field418 = x3d.field()
field418.name = "dir"
field418.accessType = "outputOnly"
field418.type = "SFFloat"

Script415.field.append(field418)
field419 = x3d.field()
field419.name = "accel"
field419.accessType = "outputOnly"
field419.type = "SFFloat"

Script415.field.append(field419)
field420 = x3d.field()
field420.name = "reverse"
field420.accessType = "outputOnly"
field420.type = "SFBool"

Script415.field.append(field420)
field421 = x3d.field()
field421.name = "reset"
field421.accessType = "outputOnly"
field421.type = "SFBool"

Script415.field.append(field421)

Script415.sourceCode = '''ecmascript:\n"+
"    var accelVar = 0;\n"+
"    var dirVar = 0;\n"+
"    var accelFactor = 0.1;\n"+
"    var dirFactor = 0.5;\n"+
"    var decayVar = 0.1;\n"+
"    var applyDecay = false;\n"+
"\n"+
"    function decay(val) {\n"+
"       if (!applyDecay)\n"+
"          return;\n"+
"\n"+
"       if (dir >= decayVar) {\n"+
"          dir = dir - decayVar;          \n"+
"          if (dir < -1)\n"+
"             dir = -1;\n"+
"       } else if (dir <= -decayVar) {\n"+
"          dir = dir + decayVar;\n"+
"\n"+
"          if (dir > 1)\n"+
"             dir = 1;\n"+
"       } else {\n"+
"          dir = 0;\n"+
"\n"+
"          applyDecay = false;\n"+
"       }   \n"+
"    }\n"+
"\n"+
"    function actionKeyPress(val) {\n"+
"        applyDecay = true;\n"+
"\n"+
"    	if (val == 17) {\n"+
"    	   accelVar = accelVar + accelFactor;\n"+
"    	   \n"+
"    	   if (accelVar > 1)\n"+
"    	      accelVar = 1.0;\n"+
"    	      \n"+
"    	   accel = accelVar;\n"+
"    	} else if (val == 18) {\n"+
"    	   accelVar = accelVar - accelFactor;\n"+
"    	   \n"+
"    	   if (accelVar < -1)\n"+
"    	      accelVar = -1.0;\n"+
"    	      \n"+
"    	   accel = accelVar;\n"+
"    	} else if (val == 19) {\n"+
"    	   dirVar = dirVar - dirFactor;\n"+
"    	   \n"+
"    	   if (dirVar < -1)\n"+
"    	      dirVar = -1.0;\n"+
"    	      \n"+
"    	   dir = dirVar;\n"+
"    	} else if (val == 20) {\n"+
"    	   dirVar = dirVar + dirFactor;\n"+
"    	   \n"+
"    	   if (dirVar > 1)\n"+
"    	      dirVar = 1.0;\n"+
"    	      \n"+
"    	   dir = dirVar;\n"+
"    	} else {\n"+
"    	   dir = 0;\n"+
"    	   accel = 0;\n"+
"    	}\n"+
"    }'''

Scene24.children.append(Script415)
Script422 = x3d.Script(DEF="UI-CONTROL-SCRIPT")
field423 = x3d.field()
field423.name = "speed"
field423.accessType = "inputOnly"
field423.type = "SFFloat"

Script422.field.append(field423)
field424 = x3d.field()
field424.name = "revs"
field424.accessType = "inputOnly"
field424.type = "SFFloat"

Script422.field.append(field424)
field425 = x3d.field()
field425.name = "brakesApplied"
field425.accessType = "inputOnly"
field425.type = "SFBool"

Script422.field.append(field425)
field426 = x3d.field()
field426.name = "reversing"
field426.accessType = "inputOnly"
field426.type = "SFBool"

Script422.field.append(field426)
field427 = x3d.field()
field427.name = "maxSpeed"
field427.accessType = "initializeOnly"
field427.type = "SFFloat"

Script422.field.append(field427)
field428 = x3d.field()
field428.name = "brakeLightColor"
field428.accessType = "outputOnly"
field428.type = "SFColor"

Script422.field.append(field428)
field429 = x3d.field()
field429.name = "reverseLightColor"
field429.accessType = "outputOnly"
field429.type = "SFColor"

Script422.field.append(field429)
field430 = x3d.field()
field430.name = "speedScale"
field430.accessType = "outputOnly"
field430.type = "SFVec3f"

Script422.field.append(field430)
field431 = x3d.field()
field431.name = "speedFraction"
field431.accessType = "outputOnly"
field431.type = "SFFloat"

Script422.field.append(field431)

Script422.sourceCode = '''ecmascript:\n"+
"    function brakesApplied(val) {\n"+
"      if(val)\n"+
"        brakeLightColor.r = 1;\n"+
"      else\n"+
"        brakeLightColor.r = 0.1;\n"+
"    }\n"+
"\n"+
"    function reversing(val) {\n"+
"      if(val) {\n"+
"        reverseLightColor.r = 1;\n"+
"        reverseLightColor.g = 1;\n"+
"        reverseLightColor.b = 1;\n"+
"      } else {\n"+
"        reverseLightColor.r = 0.1;\n"+
"        reverseLightColor.g = 0.1;\n"+
"        reverseLightColor.b = 0.1;\n"+
"      }\n"+
"    }\n"+
"\n"+
"    function speed(val) {\n"+
"      speedScale.x = 1;\n"+
"      speedScale.y = val / maxSpeed;\n"+
"      speedScale.z = 1;\n"+
"      speedFraction = val / maxSpeed;\n"+
"    }'''

Scene24.children.append(Script422)
ColorInterpolator432 = x3d.ColorInterpolator(DEF="SPEED-COLOR")
ColorInterpolator432.key = [0,0.8,0.9,1]
ColorInterpolator432.keyValue = [(0, 0, 0),(1, 1, 0),(1, 0, 0),(0, 0, 1)]

Scene24.children.append(ColorInterpolator432)
OrientationInterpolator433 = x3d.OrientationInterpolator(DEF="FRONT-LEFT-HINGE-WHEEL-INTERP")
OrientationInterpolator433.key = [-1,0,1]
OrientationInterpolator433.keyValue = [(0, 1, 0, 0.5236),(0, 1, 0, 0),(0, 1, 0, -0.5236)]

Scene24.children.append(OrientationInterpolator433)
OrientationInterpolator434 = x3d.OrientationInterpolator(DEF="FRONT-RIGHT-HINGE-WHEEL-INTERP")
OrientationInterpolator434.key = [-1,0,1]
OrientationInterpolator434.keyValue = [(0, 1, 0, 0.5236),(0, 1, 0, 0),(0, 1, 0, -0.5236)]

Scene24.children.append(OrientationInterpolator434)
OrientationInterpolator435 = x3d.OrientationInterpolator(DEF="FRONT-LEFT-HINGE-ANGLE-INTERP")
OrientationInterpolator435.key = [-0.5236,0,0.5236]
OrientationInterpolator435.keyValue = [(0, 1, 0, 0.5236),(0, 1, 0, 0),(0, 1, 0, -0.5236)]

Scene24.children.append(OrientationInterpolator435)
OrientationInterpolator436 = x3d.OrientationInterpolator(DEF="FRONT-RIGHT-HINGE-ANGLE-INTERP")
OrientationInterpolator436.key = [-0.5236,0,0.5236]
OrientationInterpolator436.keyValue = [(0, 1, 0, 0.5236),(0, 1, 0, 0),(0, 1, 0, -0.5236)]

Scene24.children.append(OrientationInterpolator436)
OrientationInterpolator437 = x3d.OrientationInterpolator(DEF="FRONT-LEFT-MAXSTOP-ANGLE-INTERP")
OrientationInterpolator437.key = [-0.5236,0,0.5236]
OrientationInterpolator437.keyValue = [(0, 1, 0, 0.5236),(0, 1, 0, 0),(0, 1, 0, -0.5236)]

Scene24.children.append(OrientationInterpolator437)
OrientationInterpolator438 = x3d.OrientationInterpolator(DEF="FRONT-RIGHT-MAXSTOP-ANGLE-INTERP")
OrientationInterpolator438.key = [-0.5236,0,0.5236]
OrientationInterpolator438.keyValue = [(0, 1, 0, 0.5236),(0, 1, 0, 0),(0, 1, 0, -0.5236)]

Scene24.children.append(OrientationInterpolator438)
OrientationInterpolator439 = x3d.OrientationInterpolator(DEF="FRONT-LEFT-MINSTOP-ANGLE-INTERP")
OrientationInterpolator439.key = [-0.5236,0,0.5236]
OrientationInterpolator439.keyValue = [(0, 1, 0, 0.5236),(0, 1, 0, 0),(0, 1, 0, -0.5236)]

Scene24.children.append(OrientationInterpolator439)
OrientationInterpolator440 = x3d.OrientationInterpolator(DEF="FRONT-RIGHT-MINSTOP-ANGLE-INTERP")
OrientationInterpolator440.key = [-0.5236,0,0.5236]
OrientationInterpolator440.keyValue = [(0, 1, 0, 0.5236),(0, 1, 0, 0),(0, 1, 0, -0.5236)]

Scene24.children.append(OrientationInterpolator440)
Viewpoint441 = x3d.Viewpoint()
Viewpoint441.description = "Other position"
Viewpoint441.position = [0,2,10]

Scene24.children.append(Viewpoint441)
Viewpoint442 = x3d.Viewpoint()
Viewpoint442.description = "Top down view of starting position"
Viewpoint442.orientation = [1,0,0,-1.5712]
Viewpoint442.position = [-114.86,20,-66.1922]

Scene24.children.append(Viewpoint442)
Viewpoint443 = x3d.Viewpoint(DEF="CHASSIS-VIEW")
Viewpoint443.description = "Chassis starting position"
Viewpoint443.position = [0,0,0]

Scene24.children.append(Viewpoint443)
Background444 = x3d.Background()
Background444.skyAngle = [1.5712,3.14159]
Background444.skyColor = [(0, 1, 0),(0, 0, 1),(0, 0, 0)]

Scene24.children.append(Background444)
NavigationInfo445 = x3d.NavigationInfo()
NavigationInfo445.type = ["NONE"]

Scene24.children.append(NavigationInfo445)
Script446 = x3d.Script(DEF="CAMERA-CONTROL-SCRIPT")
Script446.url = ["originals/car/CameraControl.class","https://www.web3d.org/x3d/content/examples/Basic/RigidBodyPhysics/originals/car/CameraControl.class"]
field447 = x3d.field()
field447.name = "carPosition"
field447.accessType = "inputOnly"
field447.type = "SFVec3f"

Script446.field.append(field447)
field448 = x3d.field()
field448.name = "resetPosition"
field448.accessType = "inputOnly"
field448.type = "SFVec3f"

Script446.field.append(field448)
field449 = x3d.field()
field449.name = "resetOrientation"
field449.accessType = "inputOnly"
field449.type = "SFRotation"

Script446.field.append(field449)
field450 = x3d.field()
field450.name = "cameraTranslation"
field450.accessType = "outputOnly"
field450.type = "SFVec3f"

Script446.field.append(field450)
field451 = x3d.field()
field451.name = "cameraRotation"
field451.accessType = "outputOnly"
field451.type = "SFRotation"

Script446.field.append(field451)
field452 = x3d.field()
field452.name = "height"
field452.accessType = "initializeOnly"
field452.type = "SFFloat"

Script446.field.append(field452)
field453 = x3d.field()
field453.name = "chainLength"
field453.accessType = "initializeOnly"
field453.type = "SFFloat"

Script446.field.append(field453)

Scene24.children.append(Script446)
ROUTE454 = x3d.ROUTE()
ROUTE454.fromField = "fraction_changed"
ROUTE454.fromNode = "cam_car_chase-TIMER"
ROUTE454.toField = "set_fraction"
ROUTE454.toNode = "cam_car_chase-POS-INTERP"

Scene24.children.append(ROUTE454)
ROUTE455 = x3d.ROUTE()
ROUTE455.fromField = "value_changed"
ROUTE455.fromNode = "cam_car_chase-POS-INTERP"
ROUTE455.toField = "translation"
ROUTE455.toNode = "carGroup"

Scene24.children.append(ROUTE455)
ROUTE456 = x3d.ROUTE()
ROUTE456.fromField = "fraction_changed"
ROUTE456.fromNode = "cam_car_chase-TIMER"
ROUTE456.toField = "set_fraction"
ROUTE456.toNode = "cam_car_chase-ROT-INTERP"

Scene24.children.append(ROUTE456)
ROUTE457 = x3d.ROUTE()
ROUTE457.fromField = "value_changed"
ROUTE457.fromNode = "cam_car_chase-ROT-INTERP"
ROUTE457.toField = "rotation"
ROUTE457.toNode = "carGroup"

Scene24.children.append(ROUTE457)
ROUTE458 = x3d.ROUTE()
ROUTE458.fromField = "value_changed"
ROUTE458.fromNode = "cam_car_chase-POS-INTERP"
ROUTE458.toField = "translation"
ROUTE458.toNode = "CAR-BODY-TX"

Scene24.children.append(ROUTE458)
ROUTE459 = x3d.ROUTE()
ROUTE459.fromField = "value_changed"
ROUTE459.fromNode = "cam_car_chase-ROT-INTERP"
ROUTE459.toField = "rotation"
ROUTE459.toNode = "CAR-BODY-TX"

Scene24.children.append(ROUTE459)
ROUTE460 = x3d.ROUTE()
ROUTE460.fromField = "position"
ROUTE460.fromNode = "FRONT-LEFT-WHEEL-BODY"
ROUTE460.toField = "translation"
ROUTE460.toNode = "FRONT-LEFT-WHEEL-TX"

Scene24.children.append(ROUTE460)
ROUTE461 = x3d.ROUTE()
ROUTE461.fromField = "orientation"
ROUTE461.fromNode = "FRONT-LEFT-WHEEL-BODY"
ROUTE461.toField = "rotation"
ROUTE461.toNode = "FRONT-LEFT-WHEEL-TX"

Scene24.children.append(ROUTE461)
ROUTE462 = x3d.ROUTE()
ROUTE462.fromField = "position"
ROUTE462.fromNode = "FRONT-RIGHT-WHEEL-BODY"
ROUTE462.toField = "translation"
ROUTE462.toNode = "FRONT-RIGHT-WHEEL-TX"

Scene24.children.append(ROUTE462)
ROUTE463 = x3d.ROUTE()
ROUTE463.fromField = "orientation"
ROUTE463.fromNode = "FRONT-RIGHT-WHEEL-BODY"
ROUTE463.toField = "rotation"
ROUTE463.toNode = "FRONT-RIGHT-WHEEL-TX"

Scene24.children.append(ROUTE463)
ROUTE464 = x3d.ROUTE()
ROUTE464.fromField = "position"
ROUTE464.fromNode = "BACK-LEFT-WHEEL-BODY"
ROUTE464.toField = "translation"
ROUTE464.toNode = "BACK-LEFT-WHEEL-TX"

Scene24.children.append(ROUTE464)
ROUTE465 = x3d.ROUTE()
ROUTE465.fromField = "orientation"
ROUTE465.fromNode = "BACK-LEFT-WHEEL-BODY"
ROUTE465.toField = "rotation"
ROUTE465.toNode = "BACK-LEFT-WHEEL-TX"

Scene24.children.append(ROUTE465)
ROUTE466 = x3d.ROUTE()
ROUTE466.fromField = "position"
ROUTE466.fromNode = "BACK-RIGHT-WHEEL-BODY"
ROUTE466.toField = "translation"
ROUTE466.toNode = "BACK-RIGHT-WHEEL-TX"

Scene24.children.append(ROUTE466)
ROUTE467 = x3d.ROUTE()
ROUTE467.fromField = "orientation"
ROUTE467.fromNode = "BACK-RIGHT-WHEEL-BODY"
ROUTE467.toField = "rotation"
ROUTE467.toNode = "BACK-RIGHT-WHEEL-TX"

Scene24.children.append(ROUTE467)
ROUTE468 = x3d.ROUTE()
ROUTE468.fromField = "position"
ROUTE468.fromNode = "CAR-BODY"
ROUTE468.toField = "translation"
ROUTE468.toNode = "CAR-BODY-TX"

Scene24.children.append(ROUTE468)
ROUTE469 = x3d.ROUTE()
ROUTE469.fromField = "orientation"
ROUTE469.fromNode = "CAR-BODY"
ROUTE469.toField = "rotation"
ROUTE469.toNode = "CAR-BODY-TX"

Scene24.children.append(ROUTE469)
ROUTE470 = x3d.ROUTE()
ROUTE470.fromField = "wheelX"
ROUTE470.fromNode = "WHEEL"
ROUTE470.toField = "wheelDirectionInput"
ROUTE470.toNode = "CAR-CONTROL-SCRIPT"

Scene24.children.append(ROUTE470)
ROUTE471 = x3d.ROUTE()
ROUTE471.fromField = "throttleSlider"
ROUTE471.fromNode = "WHEEL"
ROUTE471.toField = "wheelAcceleratorInput"
ROUTE471.toNode = "CAR-CONTROL-SCRIPT"

Scene24.children.append(ROUTE471)
ROUTE472 = x3d.ROUTE()
ROUTE472.fromField = "button2"
ROUTE472.fromNode = "WHEEL"
ROUTE472.toField = "reverseSelected"
ROUTE472.toNode = "CAR-CONTROL-SCRIPT"

Scene24.children.append(ROUTE472)
ROUTE473 = x3d.ROUTE()
ROUTE473.fromField = "button3"
ROUTE473.fromNode = "WHEEL"
ROUTE473.toField = "resetRequest"
ROUTE473.toNode = "CAR-CONTROL-SCRIPT"

Scene24.children.append(ROUTE473)
ROUTE474 = x3d.ROUTE()
ROUTE474.fromField = "leftStickX"
ROUTE474.fromNode = "GAMEPAD"
ROUTE474.toField = "wheelDirectionInput"
ROUTE474.toNode = "CAR-CONTROL-SCRIPT"

Scene24.children.append(ROUTE474)
ROUTE475 = x3d.ROUTE()
ROUTE475.fromField = "rightStickY"
ROUTE475.fromNode = "GAMEPAD"
ROUTE475.toField = "wheelAcceleratorInput"
ROUTE475.toNode = "CAR-CONTROL-SCRIPT"

Scene24.children.append(ROUTE475)
ROUTE476 = x3d.ROUTE()
ROUTE476.fromField = "l1Button"
ROUTE476.fromNode = "GAMEPAD"
ROUTE476.toField = "reverseSelected"
ROUTE476.toNode = "CAR-CONTROL-SCRIPT"

Scene24.children.append(ROUTE476)
ROUTE477 = x3d.ROUTE()
ROUTE477.fromField = "r1Button"
ROUTE477.fromNode = "GAMEPAD"
ROUTE477.toField = "resetRequest"
ROUTE477.toNode = "CAR-CONTROL-SCRIPT"

Scene24.children.append(ROUTE477)
ROUTE478 = x3d.ROUTE()
ROUTE478.fromField = "actionKeyPress"
ROUTE478.fromNode = "KEYS"
ROUTE478.toField = "actionKeyPress"
ROUTE478.toNode = "KEYSC"

Scene24.children.append(ROUTE478)
ROUTE479 = x3d.ROUTE()
ROUTE479.fromField = "fraction_changed"
ROUTE479.fromNode = "KEYTIMER"
ROUTE479.toField = "decay"
ROUTE479.toNode = "KEYSC"

Scene24.children.append(ROUTE479)
ROUTE480 = x3d.ROUTE()
ROUTE480.fromField = "dir"
ROUTE480.fromNode = "KEYSC"
ROUTE480.toField = "wheelDirectionInput"
ROUTE480.toNode = "CAR-CONTROL-SCRIPT"

Scene24.children.append(ROUTE480)
ROUTE481 = x3d.ROUTE()
ROUTE481.fromField = "accel"
ROUTE481.fromNode = "KEYSC"
ROUTE481.toField = "wheelAcceleratorInput"
ROUTE481.toNode = "CAR-CONTROL-SCRIPT"

Scene24.children.append(ROUTE481)
ROUTE482 = x3d.ROUTE()
ROUTE482.fromField = "reverse"
ROUTE482.fromNode = "KEYSC"
ROUTE482.toField = "reverseSelected"
ROUTE482.toNode = "CAR-CONTROL-SCRIPT"

Scene24.children.append(ROUTE482)
ROUTE483 = x3d.ROUTE()
ROUTE483.fromField = "reset"
ROUTE483.fromNode = "KEYSC"
ROUTE483.toField = "resetRequest"
ROUTE483.toNode = "CAR-CONTROL-SCRIPT"

Scene24.children.append(ROUTE483)
ROUTE484 = x3d.ROUTE()
ROUTE484.fromField = "contacts"
ROUTE484.fromNode = "COLLISION-OUTPUT"
ROUTE484.toField = "collisionContacts"
ROUTE484.toNode = "CAR-CONTROL-SCRIPT"

Scene24.children.append(ROUTE484)
ROUTE485 = x3d.ROUTE()
ROUTE485.fromField = "linearVelocity"
ROUTE485.fromNode = "CAR-BODY"
ROUTE485.toField = "carVelocity"
ROUTE485.toNode = "CAR-CONTROL-SCRIPT"

Scene24.children.append(ROUTE485)
ROUTE486 = x3d.ROUTE()
ROUTE486.fromField = "orientation"
ROUTE486.fromNode = "CAR-BODY"
ROUTE486.toField = "carOrientation"
ROUTE486.toNode = "CAR-CONTROL-SCRIPT"

Scene24.children.append(ROUTE486)
ROUTE487 = x3d.ROUTE()
ROUTE487.fromField = "body2Axis"
ROUTE487.fromNode = "FRONT-LEFT-JOINT"
ROUTE487.toField = "frontWheelOrientation"
ROUTE487.toNode = "CAR-CONTROL-SCRIPT"

Scene24.children.append(ROUTE487)
ROUTE488 = x3d.ROUTE()
ROUTE488.fromField = "body2Axis"
ROUTE488.fromNode = "BACK-LEFT-JOINT"
ROUTE488.toField = "rearWheelOrientation"
ROUTE488.toNode = "CAR-CONTROL-SCRIPT"

Scene24.children.append(ROUTE488)
ROUTE489 = x3d.ROUTE()
ROUTE489.fromField = "hinge1Angle"
ROUTE489.fromNode = "FRONT-LEFT-JOINT"
ROUTE489.toField = "currentSteeringAngle"
ROUTE489.toNode = "CAR-CONTROL-SCRIPT"

Scene24.children.append(ROUTE489)
ROUTE490 = x3d.ROUTE()
ROUTE490.fromField = "body2Axis"
ROUTE490.fromNode = "FRONT-LEFT-JOINT"
ROUTE490.toField = "finiteRotationAxis"
ROUTE490.toNode = "FRONT-LEFT-WHEEL-BODY"

Scene24.children.append(ROUTE490)
ROUTE491 = x3d.ROUTE()
ROUTE491.fromField = "body2Axis"
ROUTE491.fromNode = "FRONT-RIGHT-JOINT"
ROUTE491.toField = "finiteRotationAxis"
ROUTE491.toNode = "FRONT-RIGHT-WHEEL-BODY"

Scene24.children.append(ROUTE491)
ROUTE492 = x3d.ROUTE()
ROUTE492.fromField = "body2Axis"
ROUTE492.fromNode = "BACK-LEFT-JOINT"
ROUTE492.toField = "finiteRotationAxis"
ROUTE492.toNode = "BACK-LEFT-WHEEL-BODY"

Scene24.children.append(ROUTE492)
ROUTE493 = x3d.ROUTE()
ROUTE493.fromField = "body2Axis"
ROUTE493.fromNode = "BACK-RIGHT-JOINT"
ROUTE493.toField = "finiteRotationAxis"
ROUTE493.toNode = "BACK-RIGHT-WHEEL-BODY"

Scene24.children.append(ROUTE493)
ROUTE494 = x3d.ROUTE()
ROUTE494.fromField = "enablePhysics"
ROUTE494.fromNode = "CAR-CONTROL-SCRIPT"
ROUTE494.toField = "enabled"
ROUTE494.toNode = "BODY-COLLECTION"

Scene24.children.append(ROUTE494)
ROUTE495 = x3d.ROUTE()
ROUTE495.fromField = "enablePhysics"
ROUTE495.fromNode = "CAR-CONTROL-SCRIPT"
ROUTE495.toField = "enabled"
ROUTE495.toNode = "COLLISION-GROUP"

Scene24.children.append(ROUTE495)
ROUTE496 = x3d.ROUTE()
ROUTE496.fromField = "enablePhysics"
ROUTE496.fromNode = "CAR-CONTROL-SCRIPT"
ROUTE496.toField = "enabled"
ROUTE496.toNode = "CAR-BODY"

Scene24.children.append(ROUTE496)
ROUTE497 = x3d.ROUTE()
ROUTE497.fromField = "enablePhysics"
ROUTE497.fromNode = "CAR-CONTROL-SCRIPT"
ROUTE497.toField = "enabled"
ROUTE497.toNode = "FRONT-LEFT-WHEEL-BODY"

Scene24.children.append(ROUTE497)
ROUTE498 = x3d.ROUTE()
ROUTE498.fromField = "enablePhysics"
ROUTE498.fromNode = "CAR-CONTROL-SCRIPT"
ROUTE498.toField = "enabled"
ROUTE498.toNode = "FRONT-RIGHT-WHEEL-BODY"

Scene24.children.append(ROUTE498)
ROUTE499 = x3d.ROUTE()
ROUTE499.fromField = "enablePhysics"
ROUTE499.fromNode = "CAR-CONTROL-SCRIPT"
ROUTE499.toField = "enabled"
ROUTE499.toNode = "BACK-LEFT-WHEEL-BODY"

Scene24.children.append(ROUTE499)
ROUTE500 = x3d.ROUTE()
ROUTE500.fromField = "enablePhysics"
ROUTE500.fromNode = "CAR-CONTROL-SCRIPT"
ROUTE500.toField = "enabled"
ROUTE500.toNode = "BACK-RIGHT-WHEEL-BODY"

Scene24.children.append(ROUTE500)
ROUTE501 = x3d.ROUTE()
ROUTE501.fromField = "chassisPosition_reset"
ROUTE501.fromNode = "CAR-CONTROL-SCRIPT"
ROUTE501.toField = "position"
ROUTE501.toNode = "CAR-BODY"

Scene24.children.append(ROUTE501)
ROUTE502 = x3d.ROUTE()
ROUTE502.fromField = "chassisOrientation_reset"
ROUTE502.fromNode = "CAR-CONTROL-SCRIPT"
ROUTE502.toField = "orientation"
ROUTE502.toNode = "CAR-BODY"

Scene24.children.append(ROUTE502)
ROUTE503 = x3d.ROUTE()
ROUTE503.fromField = "frontLeftWheelPosition_reset"
ROUTE503.fromNode = "CAR-CONTROL-SCRIPT"
ROUTE503.toField = "position"
ROUTE503.toNode = "FRONT-LEFT-WHEEL-BODY"

Scene24.children.append(ROUTE503)
ROUTE504 = x3d.ROUTE()
ROUTE504.fromField = "frontLeftWheelPosition_reset"
ROUTE504.fromNode = "CAR-CONTROL-SCRIPT"
ROUTE504.toField = "anchorPoint"
ROUTE504.toNode = "FRONT-LEFT-JOINT"

Scene24.children.append(ROUTE504)
ROUTE505 = x3d.ROUTE()
ROUTE505.fromField = "frontLeftWheelOrientation_reset"
ROUTE505.fromNode = "CAR-CONTROL-SCRIPT"
ROUTE505.toField = "orientation"
ROUTE505.toNode = "FRONT-LEFT-WHEEL-BODY"

Scene24.children.append(ROUTE505)
ROUTE506 = x3d.ROUTE()
ROUTE506.fromField = "frontRightWheelPosition_reset"
ROUTE506.fromNode = "CAR-CONTROL-SCRIPT"
ROUTE506.toField = "position"
ROUTE506.toNode = "FRONT-RIGHT-WHEEL-BODY"

Scene24.children.append(ROUTE506)
ROUTE507 = x3d.ROUTE()
ROUTE507.fromField = "frontRightWheelPosition_reset"
ROUTE507.fromNode = "CAR-CONTROL-SCRIPT"
ROUTE507.toField = "anchorPoint"
ROUTE507.toNode = "FRONT-RIGHT-JOINT"

Scene24.children.append(ROUTE507)
ROUTE508 = x3d.ROUTE()
ROUTE508.fromField = "frontRightWheelOrientation_reset"
ROUTE508.fromNode = "CAR-CONTROL-SCRIPT"
ROUTE508.toField = "orientation"
ROUTE508.toNode = "FRONT-RIGHT-WHEEL-BODY"

Scene24.children.append(ROUTE508)
ROUTE509 = x3d.ROUTE()
ROUTE509.fromField = "backLeftWheelPosition_reset"
ROUTE509.fromNode = "CAR-CONTROL-SCRIPT"
ROUTE509.toField = "position"
ROUTE509.toNode = "BACK-LEFT-WHEEL-BODY"

Scene24.children.append(ROUTE509)
ROUTE510 = x3d.ROUTE()
ROUTE510.fromField = "backLeftWheelPosition_reset"
ROUTE510.fromNode = "CAR-CONTROL-SCRIPT"
ROUTE510.toField = "anchorPoint"
ROUTE510.toNode = "BACK-LEFT-JOINT"

Scene24.children.append(ROUTE510)
ROUTE511 = x3d.ROUTE()
ROUTE511.fromField = "backLeftWheelOrientation_reset"
ROUTE511.fromNode = "CAR-CONTROL-SCRIPT"
ROUTE511.toField = "orientation"
ROUTE511.toNode = "BACK-LEFT-WHEEL-BODY"

Scene24.children.append(ROUTE511)
ROUTE512 = x3d.ROUTE()
ROUTE512.fromField = "backRightWheelPosition_reset"
ROUTE512.fromNode = "CAR-CONTROL-SCRIPT"
ROUTE512.toField = "position"
ROUTE512.toNode = "BACK-RIGHT-WHEEL-BODY"

Scene24.children.append(ROUTE512)
ROUTE513 = x3d.ROUTE()
ROUTE513.fromField = "backRightWheelPosition_reset"
ROUTE513.fromNode = "CAR-CONTROL-SCRIPT"
ROUTE513.toField = "anchorPoint"
ROUTE513.toNode = "BACK-RIGHT-JOINT"

Scene24.children.append(ROUTE513)
ROUTE514 = x3d.ROUTE()
ROUTE514.fromField = "backRightWheelOrientation_reset"
ROUTE514.fromNode = "CAR-CONTROL-SCRIPT"
ROUTE514.toField = "orientation"
ROUTE514.toNode = "BACK-RIGHT-WHEEL-BODY"

Scene24.children.append(ROUTE514)
ROUTE515 = x3d.ROUTE()
ROUTE515.fromField = "frontWheelMinStop"
ROUTE515.fromNode = "CAR-CONTROL-SCRIPT"
ROUTE515.toField = "minAngle1"
ROUTE515.toNode = "FRONT-LEFT-JOINT"

Scene24.children.append(ROUTE515)
ROUTE516 = x3d.ROUTE()
ROUTE516.fromField = "frontWheelMinStop"
ROUTE516.fromNode = "CAR-CONTROL-SCRIPT"
ROUTE516.toField = "minAngle1"
ROUTE516.toNode = "FRONT-RIGHT-JOINT"

Scene24.children.append(ROUTE516)
ROUTE517 = x3d.ROUTE()
ROUTE517.fromField = "frontWheelMaxStop"
ROUTE517.fromNode = "CAR-CONTROL-SCRIPT"
ROUTE517.toField = "maxAngle1"
ROUTE517.toNode = "FRONT-LEFT-JOINT"

Scene24.children.append(ROUTE517)
ROUTE518 = x3d.ROUTE()
ROUTE518.fromField = "frontWheelMaxStop"
ROUTE518.fromNode = "CAR-CONTROL-SCRIPT"
ROUTE518.toField = "maxAngle1"
ROUTE518.toNode = "FRONT-RIGHT-JOINT"

Scene24.children.append(ROUTE518)
ROUTE519 = x3d.ROUTE()
ROUTE519.fromField = "frontLeftWheelSpeed"
ROUTE519.fromNode = "CAR-CONTROL-SCRIPT"
ROUTE519.toField = "desiredAngularVelocity2"
ROUTE519.toNode = "FRONT-LEFT-JOINT"

Scene24.children.append(ROUTE519)
ROUTE520 = x3d.ROUTE()
ROUTE520.fromField = "frontRightWheelSpeed"
ROUTE520.fromNode = "CAR-CONTROL-SCRIPT"
ROUTE520.toField = "desiredAngularVelocity2"
ROUTE520.toNode = "FRONT-RIGHT-JOINT"

Scene24.children.append(ROUTE520)
ROUTE521 = x3d.ROUTE()
ROUTE521.fromField = "rearLeftWheelSpeed"
ROUTE521.fromNode = "CAR-CONTROL-SCRIPT"
ROUTE521.toField = "desiredAngularVelocity2"
ROUTE521.toNode = "BACK-LEFT-JOINT"

Scene24.children.append(ROUTE521)
ROUTE522 = x3d.ROUTE()
ROUTE522.fromField = "rearRightWheelSpeed"
ROUTE522.fromNode = "CAR-CONTROL-SCRIPT"
ROUTE522.toField = "desiredAngularVelocity2"
ROUTE522.toNode = "BACK-RIGHT-JOINT"

Scene24.children.append(ROUTE522)
ROUTE523 = x3d.ROUTE()
ROUTE523.fromField = "frontWheelTorque"
ROUTE523.fromNode = "CAR-CONTROL-SCRIPT"
ROUTE523.toField = "maxTorque2"
ROUTE523.toNode = "FRONT-LEFT-JOINT"

Scene24.children.append(ROUTE523)
ROUTE524 = x3d.ROUTE()
ROUTE524.fromField = "frontWheelTorque"
ROUTE524.fromNode = "CAR-CONTROL-SCRIPT"
ROUTE524.toField = "maxTorque2"
ROUTE524.toNode = "FRONT-RIGHT-JOINT"

Scene24.children.append(ROUTE524)
ROUTE525 = x3d.ROUTE()
ROUTE525.fromField = "rearWheelTorque"
ROUTE525.fromNode = "CAR-CONTROL-SCRIPT"
ROUTE525.toField = "maxTorque2"
ROUTE525.toNode = "BACK-LEFT-JOINT"

Scene24.children.append(ROUTE525)
ROUTE526 = x3d.ROUTE()
ROUTE526.fromField = "rearWheelTorque"
ROUTE526.fromNode = "CAR-CONTROL-SCRIPT"
ROUTE526.toField = "maxTorque2"
ROUTE526.toNode = "BACK-RIGHT-JOINT"

Scene24.children.append(ROUTE526)
ROUTE527 = x3d.ROUTE()
ROUTE527.fromField = "frontLeftAxleAxis"
ROUTE527.fromNode = "CAR-CONTROL-SCRIPT"
ROUTE527.toField = "axis2"
ROUTE527.toNode = "FRONT-LEFT-JOINT"

Scene24.children.append(ROUTE527)
ROUTE528 = x3d.ROUTE()
ROUTE528.fromField = "frontRightAxleAxis"
ROUTE528.fromNode = "CAR-CONTROL-SCRIPT"
ROUTE528.toField = "axis2"
ROUTE528.toNode = "FRONT-RIGHT-JOINT"

Scene24.children.append(ROUTE528)
ROUTE529 = x3d.ROUTE()
ROUTE529.fromField = "rearLeftAxleAxis"
ROUTE529.fromNode = "CAR-CONTROL-SCRIPT"
ROUTE529.toField = "axis2"
ROUTE529.toNode = "BACK-LEFT-JOINT"

Scene24.children.append(ROUTE529)
ROUTE530 = x3d.ROUTE()
ROUTE530.fromField = "rearRightAxleAxis"
ROUTE530.fromNode = "CAR-CONTROL-SCRIPT"
ROUTE530.toField = "axis2"
ROUTE530.toNode = "BACK-RIGHT-JOINT"

Scene24.children.append(ROUTE530)
ROUTE531 = x3d.ROUTE()
ROUTE531.fromField = "frictionForces"
ROUTE531.fromNode = "CAR-CONTROL-SCRIPT"
ROUTE531.toField = "forces"
ROUTE531.toNode = "CAR-BODY"

Scene24.children.append(ROUTE531)
ROUTE532 = x3d.ROUTE()
ROUTE532.fromField = "correctedContacts"
ROUTE532.fromNode = "CAR-CONTROL-SCRIPT"
ROUTE532.toField = "set_contacts"
ROUTE532.toNode = "BODY-COLLECTION"

Scene24.children.append(ROUTE532)
ROUTE533 = x3d.ROUTE()
ROUTE533.fromField = "correctedChassisOrientation"
ROUTE533.fromNode = "CAR-CONTROL-SCRIPT"
ROUTE533.toField = "orientation"
ROUTE533.toNode = "CAR-BODY"

Scene24.children.append(ROUTE533)
ROUTE534 = x3d.ROUTE()
ROUTE534.fromField = "connectJoints"
ROUTE534.fromNode = "CAR-CONTROL-SCRIPT"
ROUTE534.toField = "joints"
ROUTE534.toNode = "BODY-COLLECTION"

Scene24.children.append(ROUTE534)
ROUTE535 = x3d.ROUTE()
ROUTE535.fromField = "speed"
ROUTE535.fromNode = "CAR-CONTROL-SCRIPT"
ROUTE535.toField = "speed"
ROUTE535.toNode = "UI-CONTROL-SCRIPT"

Scene24.children.append(ROUTE535)
ROUTE536 = x3d.ROUTE()
ROUTE536.fromField = "revs"
ROUTE536.fromNode = "CAR-CONTROL-SCRIPT"
ROUTE536.toField = "revs"
ROUTE536.toNode = "UI-CONTROL-SCRIPT"

Scene24.children.append(ROUTE536)
ROUTE537 = x3d.ROUTE()
ROUTE537.fromField = "brakesApplied"
ROUTE537.fromNode = "CAR-CONTROL-SCRIPT"
ROUTE537.toField = "brakesApplied"
ROUTE537.toNode = "UI-CONTROL-SCRIPT"

Scene24.children.append(ROUTE537)
ROUTE538 = x3d.ROUTE()
ROUTE538.fromField = "reversing"
ROUTE538.fromNode = "CAR-CONTROL-SCRIPT"
ROUTE538.toField = "reversing"
ROUTE538.toNode = "UI-CONTROL-SCRIPT"

Scene24.children.append(ROUTE538)
ROUTE539 = x3d.ROUTE()
ROUTE539.fromField = "brakeLightColor"
ROUTE539.fromNode = "UI-CONTROL-SCRIPT"
ROUTE539.toField = "emissiveColor"
ROUTE539.toNode = "BRAKE-LIGHT-COLOR"

Scene24.children.append(ROUTE539)
ROUTE540 = x3d.ROUTE()
ROUTE540.fromField = "reverseLightColor"
ROUTE540.fromNode = "UI-CONTROL-SCRIPT"
ROUTE540.toField = "emissiveColor"
ROUTE540.toNode = "REVERSE-LIGHT-COLOR"

Scene24.children.append(ROUTE540)
ROUTE541 = x3d.ROUTE()
ROUTE541.fromField = "speedScale"
ROUTE541.fromNode = "UI-CONTROL-SCRIPT"
ROUTE541.toField = "scale"
ROUTE541.toNode = "SPEED-INDICATOR"

Scene24.children.append(ROUTE541)
ROUTE542 = x3d.ROUTE()
ROUTE542.fromField = "speedFraction"
ROUTE542.fromNode = "UI-CONTROL-SCRIPT"
ROUTE542.toField = "set_fraction"
ROUTE542.toNode = "SPEED-COLOR"

Scene24.children.append(ROUTE542)
ROUTE543 = x3d.ROUTE()
ROUTE543.fromField = "value_changed"
ROUTE543.fromNode = "SPEED-COLOR"
ROUTE543.toField = "emissiveColor"
ROUTE543.toNode = "SPEED-INDICATOR-COLOR"

Scene24.children.append(ROUTE543)
ROUTE544 = x3d.ROUTE()
ROUTE544.fromField = "wheelX"
ROUTE544.fromNode = "WHEEL"
ROUTE544.toField = "set_fraction"
ROUTE544.toNode = "FRONT-LEFT-HINGE-WHEEL-INTERP"

Scene24.children.append(ROUTE544)
ROUTE545 = x3d.ROUTE()
ROUTE545.fromField = "value_changed"
ROUTE545.fromNode = "FRONT-LEFT-HINGE-WHEEL-INTERP"
ROUTE545.toField = "rotation"
ROUTE545.toNode = "FRONT-LEFT-WHEEL-TX-DEBUG-HINGE"

Scene24.children.append(ROUTE545)
ROUTE546 = x3d.ROUTE()
ROUTE546.fromField = "wheelX"
ROUTE546.fromNode = "WHEEL"
ROUTE546.toField = "set_fraction"
ROUTE546.toNode = "FRONT-RIGHT-HINGE-WHEEL-INTERP"

Scene24.children.append(ROUTE546)
ROUTE547 = x3d.ROUTE()
ROUTE547.fromField = "value_changed"
ROUTE547.fromNode = "FRONT-RIGHT-HINGE-WHEEL-INTERP"
ROUTE547.toField = "rotation"
ROUTE547.toNode = "FRONT-RIGHT-WHEEL-TX-DEBUG-HINGE"

Scene24.children.append(ROUTE547)
ROUTE548 = x3d.ROUTE()
ROUTE548.fromField = "hinge1Angle"
ROUTE548.fromNode = "FRONT-LEFT-JOINT"
ROUTE548.toField = "set_fraction"
ROUTE548.toNode = "FRONT-LEFT-HINGE-ANGLE-INTERP"

Scene24.children.append(ROUTE548)
ROUTE549 = x3d.ROUTE()
ROUTE549.fromField = "value_changed"
ROUTE549.fromNode = "FRONT-LEFT-HINGE-ANGLE-INTERP"
ROUTE549.toField = "rotation"
ROUTE549.toNode = "FRONT-LEFT-WHEEL-TX-DEBUG-HINGE"

Scene24.children.append(ROUTE549)
ROUTE550 = x3d.ROUTE()
ROUTE550.fromField = "hinge1Angle"
ROUTE550.fromNode = "FRONT-RIGHT-JOINT"
ROUTE550.toField = "set_fraction"
ROUTE550.toNode = "FRONT-RIGHT-HINGE-ANGLE-INTERP"

Scene24.children.append(ROUTE550)
ROUTE551 = x3d.ROUTE()
ROUTE551.fromField = "value_changed"
ROUTE551.fromNode = "FRONT-RIGHT-HINGE-ANGLE-INTERP"
ROUTE551.toField = "rotation"
ROUTE551.toNode = "FRONT-RIGHT-WHEEL-TX-DEBUG-HINGE"

Scene24.children.append(ROUTE551)
ROUTE552 = x3d.ROUTE()
ROUTE552.fromField = "maxAngle1"
ROUTE552.fromNode = "FRONT-LEFT-JOINT"
ROUTE552.toField = "set_fraction"
ROUTE552.toNode = "FRONT-LEFT-MAXSTOP-ANGLE-INTERP"

Scene24.children.append(ROUTE552)
ROUTE553 = x3d.ROUTE()
ROUTE553.fromField = "value_changed"
ROUTE553.fromNode = "FRONT-LEFT-MAXSTOP-ANGLE-INTERP"
ROUTE553.toField = "rotation"
ROUTE553.toNode = "FRONT-LEFT-WHEEL-TX-DEBUG-MAX"

Scene24.children.append(ROUTE553)
ROUTE554 = x3d.ROUTE()
ROUTE554.fromField = "maxAngle1"
ROUTE554.fromNode = "FRONT-RIGHT-JOINT"
ROUTE554.toField = "set_fraction"
ROUTE554.toNode = "FRONT-RIGHT-MAXSTOP-ANGLE-INTERP"

Scene24.children.append(ROUTE554)
ROUTE555 = x3d.ROUTE()
ROUTE555.fromField = "value_changed"
ROUTE555.fromNode = "FRONT-RIGHT-MAXSTOP-ANGLE-INTERP"
ROUTE555.toField = "rotation"
ROUTE555.toNode = "FRONT-RIGHT-WHEEL-TX-DEBUG-MAX"

Scene24.children.append(ROUTE555)
ROUTE556 = x3d.ROUTE()
ROUTE556.fromField = "minAngle1"
ROUTE556.fromNode = "FRONT-LEFT-JOINT"
ROUTE556.toField = "set_fraction"
ROUTE556.toNode = "FRONT-LEFT-MINSTOP-ANGLE-INTERP"

Scene24.children.append(ROUTE556)
ROUTE557 = x3d.ROUTE()
ROUTE557.fromField = "value_changed"
ROUTE557.fromNode = "FRONT-LEFT-MINSTOP-ANGLE-INTERP"
ROUTE557.toField = "rotation"
ROUTE557.toNode = "FRONT-LEFT-WHEEL-TX-DEBUG-MIN"

Scene24.children.append(ROUTE557)
ROUTE558 = x3d.ROUTE()
ROUTE558.fromField = "minAngle1"
ROUTE558.fromNode = "FRONT-RIGHT-JOINT"
ROUTE558.toField = "set_fraction"
ROUTE558.toNode = "FRONT-RIGHT-MINSTOP-ANGLE-INTERP"

Scene24.children.append(ROUTE558)
ROUTE559 = x3d.ROUTE()
ROUTE559.fromField = "value_changed"
ROUTE559.fromNode = "FRONT-RIGHT-MINSTOP-ANGLE-INTERP"
ROUTE559.toField = "rotation"
ROUTE559.toNode = "FRONT-RIGHT-WHEEL-TX-DEBUG-MIN"

Scene24.children.append(ROUTE559)
ROUTE560 = x3d.ROUTE()
ROUTE560.fromField = "position"
ROUTE560.fromNode = "FRONT-LEFT-WHEEL-BODY"
ROUTE560.toField = "translation"
ROUTE560.toNode = "FRONT-LEFT-WHEEL-TX-DEBUG-HINGE"

Scene24.children.append(ROUTE560)
ROUTE561 = x3d.ROUTE()
ROUTE561.fromField = "position"
ROUTE561.fromNode = "FRONT-RIGHT-WHEEL-BODY"
ROUTE561.toField = "translation"
ROUTE561.toNode = "FRONT-RIGHT-WHEEL-TX-DEBUG-HINGE"

Scene24.children.append(ROUTE561)
ROUTE562 = x3d.ROUTE()
ROUTE562.fromField = "position"
ROUTE562.fromNode = "FRONT-LEFT-WHEEL-BODY"
ROUTE562.toField = "translation"
ROUTE562.toNode = "FRONT-LEFT-WHEEL-TX-DEBUG-MAX"

Scene24.children.append(ROUTE562)
ROUTE563 = x3d.ROUTE()
ROUTE563.fromField = "position"
ROUTE563.fromNode = "FRONT-RIGHT-WHEEL-BODY"
ROUTE563.toField = "translation"
ROUTE563.toNode = "FRONT-RIGHT-WHEEL-TX-DEBUG-MAX"

Scene24.children.append(ROUTE563)
ROUTE564 = x3d.ROUTE()
ROUTE564.fromField = "position"
ROUTE564.fromNode = "FRONT-LEFT-WHEEL-BODY"
ROUTE564.toField = "translation"
ROUTE564.toNode = "FRONT-LEFT-WHEEL-TX-DEBUG-MIN"

Scene24.children.append(ROUTE564)
ROUTE565 = x3d.ROUTE()
ROUTE565.fromField = "position"
ROUTE565.fromNode = "FRONT-RIGHT-WHEEL-BODY"
ROUTE565.toField = "translation"
ROUTE565.toNode = "FRONT-RIGHT-WHEEL-TX-DEBUG-MIN"

Scene24.children.append(ROUTE565)
ROUTE566 = x3d.ROUTE()
ROUTE566.fromField = "chassisPosition_reset"
ROUTE566.fromNode = "CAR-CONTROL-SCRIPT"
ROUTE566.toField = "position"
ROUTE566.toNode = "CHASSIS-VIEW"

Scene24.children.append(ROUTE566)
ROUTE567 = x3d.ROUTE()
ROUTE567.fromField = "chassisOrientation_reset"
ROUTE567.fromNode = "CAR-CONTROL-SCRIPT"
ROUTE567.toField = "orientation"
ROUTE567.toNode = "CHASSIS-VIEW"

Scene24.children.append(ROUTE567)
ROUTE568 = x3d.ROUTE()
ROUTE568.fromField = "position"
ROUTE568.fromNode = "CAR-BODY"
ROUTE568.toField = "carPosition"
ROUTE568.toNode = "CAMERA-CONTROL-SCRIPT"

Scene24.children.append(ROUTE568)
ROUTE569 = x3d.ROUTE()
ROUTE569.fromField = "chassisPosition_reset"
ROUTE569.fromNode = "CAR-CONTROL-SCRIPT"
ROUTE569.toField = "resetPosition"
ROUTE569.toNode = "CAMERA-CONTROL-SCRIPT"

Scene24.children.append(ROUTE569)
ROUTE570 = x3d.ROUTE()
ROUTE570.fromField = "chassisOrientation_reset"
ROUTE570.fromNode = "CAR-CONTROL-SCRIPT"
ROUTE570.toField = "resetOrientation"
ROUTE570.toNode = "CAMERA-CONTROL-SCRIPT"

Scene24.children.append(ROUTE570)
ROUTE571 = x3d.ROUTE()
ROUTE571.fromField = "cameraTranslation"
ROUTE571.fromNode = "CAMERA-CONTROL-SCRIPT"
ROUTE571.toField = "translation"
ROUTE571.toNode = "CAMERA-TX"

Scene24.children.append(ROUTE571)
ROUTE572 = x3d.ROUTE()
ROUTE572.fromField = "cameraRotation"
ROUTE572.fromNode = "CAMERA-CONTROL-SCRIPT"
ROUTE572.toField = "rotation"
ROUTE572.toNode = "CAMERA-TX"

Scene24.children.append(ROUTE572)

X3D0.Scene = Scene24
with open("../physics/CarDemoMain.new.python.x3d", mode="w", encoding="utf-8") as f:
    f.write(X3D0.XML())
    f.close()
with open("../physics/CarDemoMain.new.python.x3dv", mode="w", encoding="utf-8") as f:
    f.write(X3D0.VRML())
    f.close()
#with open("../physics/CarDemoMain.new.python.x3dj", mode="w", encoding="utf-8") as f:
#    x3djson = X3D0.JSON()
#    f.write(x3djson)
#    validateX3DJSON(False, x3djson)
#    f.close()
