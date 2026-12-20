#!/usr/bin/env python3
import xml.etree.ElementTree


class ClassPrinter:
    def __init__(self, node, metaInfo):
        self.node = node
        self.parents = []
        addinhers = self.node.iter("AdditionalInheritance")
        for addinher in addinhers:
            self.parents.append(addinher.get('baseType'))
        inhers = self.node.iter("Inheritance")
        for inher in inhers:
            self.parents.append(inher.get('baseType'))
        self.metaInfo = metaInfo
        self.printed = False

    def printClass(self):
        str = ""
        if self.printed:
            return str
        for parent in self.parents:
            try:
                str += classes[parent].printClass()
            except:
                pass
        str += '"'+self.node.get('name')+'" : {\n'   # class
        fields = self.node.iter("field")
        for field in fields:
            if field.get("name") in ("meta", "component", "unit"):
                str += '\t"' + "children" + '" : "'+field.get("accessType")+'",\n';  # TODO need to narrow this down
            str += '\t"' + field.get("name") + '" : "'+field.get("accessType")+'",\n';
        str += '},\n'
        self.printed = True
        return str

code = ""
code += "from x3d import *\n"
code += "from X3Dautoclass import X3dClassLookup\n\n\n"
code += "X3dAccessTypesLookup = {\n"

with open("../../specifications/X3dUnifiedObjectModel-4.1.xml") as sf:
    soup = xml.etree.ElementTree.parse(sf).getroot()

classes = {}

#ants = soup.iter("AbstractNodeType")
#for ant in ants:
#    classes[ant.get('name')] = ClassPrinter(ant, "")

#aots = soup.iter("AbstractObjectType")
#for aot in aots:
#    classes[aot.get('name')] = ClassPrinter(aot, "")

cns = soup.iter("ConcreteNode")
for cn in cns:
    classes[cn.get('name')] = ClassPrinter(cn, "")

sts = soup.iter("Statement")
for st in sts:
    classes[st.get('name')] = ClassPrinter(st, "")

for v in classes.values():
    code += v.printClass()

code += "};\n"

with open("X3DaccessTypes.py", "w") as f:
    f.write(code)
    f.close()
