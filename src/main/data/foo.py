import sys
import xml.etree.ElementTree as ET

root = ET.parse(sys.argv[1]).getroot()

def walk(node, ancestors=()):
    tag = node.tag.split('}')[-1]
    name = node.get('name', '')
    defn = node.get('DEF', '')
    label = f"{tag} name={name!r} DEF={defn!r}"

    if tag == 'HAnimJoint' and (
        name in ('l_shoulder', 'l_elbow', 'l_acromioclavicular')
        or defn in ('hanim_l_shoulder', 'hanim_l_elbow')
    ):
        print("ANCESTORS:", " -> ".join(ancestors))
        print("JOINT:", label)
        print("  center:", node.get('center'))
        print("  rotation:", node.get('rotation'))
        print("  translation:", node.get('translation'))

    next_ancestors = ancestors + (label,)
    for child in node:
        walk(child, next_ancestors)

walk(root)
