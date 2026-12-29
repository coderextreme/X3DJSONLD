<?xml version="1.0" encoding="UTF-8"?>
<!--
    title       : X3duomToX3dPythonPackage.xslt
    created     : 6 July 2019Abstract Node Types (not used by programmers, internal only)
    creator     : Don Brutzman, Loren Peitso and John Carlson
    description : Stylesheet to process X3dUnifiedObjectModel-#.#.xml and convert it to X3D Ontology
    reference   : AllX3dElementsAttributesTextTemplate.xslt
    reference   : https://www.w3.org/TR/xslt
    identifier  : https://www.web3d.org/x3d/stylesheets/X3duomToX3dPythonPackage.xslt
    license     : license.html
-->

<!-- TODO authors can edit this example to customize all transformation rules -->

<!-- TODO insert special tests in context for xs:NMTOKEN fields in order to further strengthen constraints on such SFString values -->

<xsl:stylesheet xmlns:xsl="http://www.w3.org/1999/XSL/Transform" version="2.0"
                xmlns:xs ="http://www.w3.org/2001/XMLSchema"
	            xmlns:fn ="http://www.w3.org/2005/xpath-functions">
	<!--  extension-element-prefixes="xs" -->
	<xsl:param name="X3dPythonPackageDirectory"><xsl:text></xsl:text></xsl:param>
	<xsl:param name="releaseVersion"><xsl:text></xsl:text></xsl:param>
        
    <xsl:output method="text"/> <!-- output methods:  xml html text -->
    
    <xsl:variable name="indent"><xsl:text>    </xsl:text></xsl:variable>
    
    <!-- See X3DJSAIL for original tooltip usage code -->
    <xsl:variable name="x3d.tooltips.path">
        <xsl:text>../tooltips/x3d-4.0.profile.xml</xsl:text>
    </xsl:variable>
    <xsl:variable name="x3d.tooltips.document" select="doc($x3d.tooltips.path)"/>

<!-- TODO
     - is it possible to output metaDiagnostics even if __init__() exception raised on loading?
     - use escaping to handle inclusion of both ' and " in a single string
-->
    <!-- ======================================================= -->
    
    <xsl:template match="/"> <!-- process root of input document -->
            <!-- debug -->
            <xsl:message>
                <xsl:text>$X3dPythonPackageDirectory=</xsl:text>
                <xsl:value-of select="$X3dPythonPackageDirectory"/>
            </xsl:message>
    
        <xsl:result-document href="{$X3dPythonPackageDirectory}/__init__.py" method="text" omit-xml-declaration="yes" encoding="UTF-8" indent="no">
        
            <xsl:text># __init__.py needed for properly configuring pypi distribution of x3d.py package

# releaseVersion=</xsl:text><xsl:value-of select="$releaseVersion"/><xsl:text>

# According to _Learning Python_ by Mark Lutz, fifth edition:
# - Empty __init__.py no longer required as of Python 3.3.  p. 761
# - Using __init__.py is performance advantage for loading, even when empty.  p. 761
# - Using __all__ list to define exported values for import * is allowed but not required.  p. 735 and 771-772.

# 6.4.1. Importing * From a Package
# https://docs.python.org/3/tutorial/modules.html#importing-from-a-package

# indicates that
#     from packagename import *
# "then imports whatever names are defined in the package" and
# "Although certain modules are designed to export only names that follow certain patterns when you use import *,
#     it is still considered bad practice in production code."

# TODO testing continues to fix x3d.py package's class visibility satisfactorily for end users

__all__ = [</xsl:text>
            <xsl:text>
    # Field types
    </xsl:text>
            <xsl:for-each select="//FieldTypes/FieldType">
                <xsl:text>'</xsl:text>
                <xsl:value-of select="@type"/>
                <xsl:text>'</xsl:text>
                <xsl:text>, </xsl:text>
            </xsl:for-each>

            <xsl:text>&#10;</xsl:text>
            <xsl:text>
    # Simple Type Enumerations
    </xsl:text>
        <xsl:for-each select="//SimpleTypeEnumerations/SimpleType[count(enumeration) > 1]
                                [not(starts-with(@name,'containerField')) and not(ends-with(@name,'AccessTypes'))]">
                <xsl:text>'</xsl:text>
                <xsl:value-of select="upper-case(@name)"/><!-- to upper -->
                <xsl:text>'</xsl:text>
                <xsl:text>, </xsl:text>
            </xsl:for-each>

            <xsl:text>&#10;</xsl:text>
            <xsl:text>
    # Abstract Object Types (not used by programmers, internal only)
    # </xsl:text>
            <xsl:for-each select="//AbstractObjectTypes/AbstractObjectType">
                <xsl:text>'</xsl:text>
                <xsl:text>_</xsl:text><!-- _ prefix discourages programmer use of abstract types -->
                <xsl:value-of select="@name"/>
                <xsl:text>'</xsl:text>
                <xsl:text>, </xsl:text>
            </xsl:for-each>

            <xsl:text>&#10;</xsl:text>
            <xsl:text>
    # Abstract Node Types (not used by programmers, internal only)
    # </xsl:text>
            <xsl:for-each select="//AbstractNodeTypes/AbstractNodeType">
                <xsl:text>'</xsl:text>
                <xsl:text>_</xsl:text><!-- _ prefix discourages programmer use of abstract types -->
                <xsl:value-of select="@name"/>
                <xsl:text>'</xsl:text>
                <xsl:text>, </xsl:text>
            </xsl:for-each>

            <xsl:text>&#10;</xsl:text>
            <xsl:text>
    # Concrete Nodes
    </xsl:text>
            <xsl:for-each select="//ConcreteNodes/ConcreteNode">
                <xsl:text>'</xsl:text>
                <xsl:value-of select="@name"/>
                <xsl:text>'</xsl:text>
                <xsl:text>, </xsl:text>
            </xsl:for-each>

            <xsl:text>&#10;</xsl:text>
            <xsl:text>
    # Statements
    </xsl:text>
            <xsl:for-each select="//Statements/Statement">
                <xsl:text>'</xsl:text>
                <xsl:value-of select="@name"/>
                <xsl:text>'</xsl:text>
                <xsl:text>, </xsl:text>
            </xsl:for-each>

        <xsl:text>&#10;</xsl:text>
            <xsl:for-each select="//FieldTypes/FieldType">
                <xsl:text>'isValid</xsl:text>
                <xsl:value-of select="@type"/>
                <xsl:text>'</xsl:text>
                <xsl:text>, </xsl:text>
                <xsl:text>'assertValid</xsl:text>
                <xsl:value-of select="@type"/>
                <xsl:text>'</xsl:text>
                <xsl:text>, </xsl:text>
            </xsl:for-each>
            <xsl:text>
    'fixBoolean', 'isPositive', 'assertPositive', 'isNonNegative', 'assertNonNegative', 'isZeroToOne', 'assertZeroToOne', 'isLessThanEquals', 'assertLessThanEquals', 'isLessThan', 'assertLessThan', 'isGreaterThanEquals', 'assertGreaterThanEquals', 'isGreaterThan', 'assertGreaterThan', 'isBoundingBox', 'assertBoundingBox',
    'metaDiagnostics','prependLineNumbers','isX3DNode','isX3DField','isX3DStatement',</xsl:text>
            <xsl:text>&#10;</xsl:text>

            <!-- note that each continuing line must end with comma -->
            <xsl:text>
    # Utility classes
    'AccessType','FieldType','Comment',</xsl:text>
            <xsl:text>&#10;</xsl:text>
            <xsl:text>
    ]
                
# Zen of Python: Flat is better than nested.
# https://en.wikipedia.org/wiki/Zen_of_Python

# Note insertion of period in following incantation for relative import, thanks Vince!
# https://docs.python.org/3/reference/import.html
# https://docs.python.org/3/reference/import.html#package-relative-imports

import re   # built-in Python regular expressions library
import math # built-in Python math library
import sys  # built-in Python system library

# print('====================================', flush=True)
# print('PyPI x3d package __init__.py diagnostics', flush=True)
try:
    from x3d.x3d import *
#   print('*** __init__.py successful invocation: from x3d.x3d import *', flush=True)
except:
#   print('*** __init__.py invocation failure: from x3d.x3d import *', flush=True)
    try:
        from .x3d import *
    #   print('*** __init__.py successful invocation: from .x3d import *', flush=True)
    except:
    #   print('*** __init__.py invocation failure: from .x3d import *', flush=True)
        try:
            from x3d import *
        #   print('*** __init__.py successful invocation: from x3d import *', flush=True)
        except:
        #   print('*** __init__.py invocation failure: from x3d import *', flush=True)
            try:
                from src.x3d import *
            #   print('*** __init__.py successful invocation: from src.x3d import *', flush=True)
            except:
            #   print('*** __init__.py invocation failure: from src.x3d import *', flush=True)
                try:
                    from src.x3d.x3d import *
                #   print('*** __init__.py successful invocation: from src.x3d.x3d import *', flush=True)
                except:
                #   print('*** __init__.py invocation failure: from src.x3d.x3d import *', flush=True)
                    print('*** __init__.py invocation failure: unable to perform variations of "from x3d import *"', flush=True)

# print('====================================', flush=True)

</xsl:text>
            
        </xsl:result-document>
    
        <xsl:result-document href="{$X3dPythonPackageDirectory}/x3d.py" method="text" omit-xml-declaration="yes" encoding="UTF-8" indent="no">
        
	 <xsl:text disable-output-escaping="yes"><![CDATA[]]></xsl:text>

        <!-- process elements -->
        
        <xsl:text>###############################################

# x3d.py X3D Package for Python

# generator:  X3duomToX3dPythonPackage.xslt
# X3DUOM:     X3dUnifiedObjectModel-</xsl:text><xsl:value-of select="X3dUnifiedObjectModel/@version"/><xsl:text>.xml
# Python X3D: https://www.web3d.org/x3d/stylesheets/python/python.html
"""
The x3d.py Python X3D Package supports programmers with Python interfaces and objects for standards-based X3D programming, all as open source.

This module is build version ### for the X3D Python Scene Access Interface Library (X3DPSAIL).
  
Latest release available at https://pypi.org/project/x3d
"""

# Include regular expression (regex) library: re is built into Python
# https://docs.python.org/3/library/re.html
# https://docs.python.org/3/howto/regex.html#regex-howto
# https://www.web3d.org/specifications/X3dRegularExpressions.html

import re   # built-in Python regular expressions library
import math # built-in Python math library
import sys  # built-in Python system library

_DEBUG = False       # options True False

###############################################

# Utility Functions
</xsl:text>
        <xsl:call-template name="UtilityFunctions"/>
        <xsl:text>

###############################################

# SimpleType Enumerations and corresponding utility functions
</xsl:text>

        <xsl:for-each select="//SimpleTypeEnumerations/SimpleType[count(enumeration) > 0]
                                [not(starts-with(@name,'containerField')) and not(ends-with(@name,'AccessTypes'))]">
            <xsl:text>&#10;</xsl:text>
            <xsl:if test="(@name = 'componentNameChoices')">
              <xsl:text># alternative: consider making these properties immutable as read-only functions within class component
# https://stackoverflow.com/questions/802578/in-python-how-can-i-make-unassignable-attributes-like-ones-marked-with-final

COMPONENTNAME_Core                 = 'Core'
COMPONENTNAME_CADGeometry          = 'CADGeometry'
COMPONENTNAME_CubeMapTexturing     = 'CubeMapTexturing'
COMPONENTNAME_EnvironmentalEffects = 'EnvironmentalEffects'
COMPONENTNAME_EnvironmentalSensor  = 'EnvironmentalSensor'
COMPONENTNAME_EventUtilities       = 'EventUtilities'
COMPONENTNAME_Followers            = 'Followers'
COMPONENTNAME_Geometry2D           = 'Geometry2D'
COMPONENTNAME_Geometry3D           = 'Geometry3D'
COMPONENTNAME_Geospatial           = 'Geospatial'
COMPONENTNAME_Grouping             = 'Grouping'
COMPONENTNAME_HAnim                = 'HAnim'
COMPONENTNAME_Interpolation        = 'Interpolation'
COMPONENTNAME_KeyDeviceSensor      = 'KeyDeviceSensor'
COMPONENTNAME_Layering             = 'Layering'
COMPONENTNAME_Layout               = 'Layout'
COMPONENTNAME_Lighting             = 'Lighting'
COMPONENTNAME_Navigation           = 'Navigation'
COMPONENTNAME_Networking           = 'Networking'
COMPONENTNAME_NURBS                = 'NURBS'
COMPONENTNAME_ParticleSystems      = 'ParticleSystems'
COMPONENTNAME_Picking              = 'Picking'
COMPONENTNAME_PointingDeviceSensor = 'PointingDeviceSensor'
COMPONENTNAME_TextureProjection    = 'TextureProjection'
COMPONENTNAME_Rendering            = 'Rendering'
COMPONENTNAME_RigidBodyPhysics     = 'RigidBodyPhysics'
COMPONENTNAME_Scripting            = 'Scripting'
COMPONENTNAME_Shaders              = 'Shaders'
COMPONENTNAME_Shape                = 'Shape'
COMPONENTNAME_Sound                = 'Sound'
COMPONENTNAME_Text                 = 'Text'
COMPONENTNAME_Texturing            = 'Texturing'
COMPONENTNAME_Texturing3D          = 'Texturing3D'
COMPONENTNAME_Time                 = 'Time'
COMPONENTNAME_VolumeRendering      = 'VolumeRendering'
</xsl:text>
              
            </xsl:if>
            <xsl:value-of select="upper-case(@name)"/>
            <xsl:text> = (</xsl:text>
            <xsl:choose>
                <xsl:when test="ends-with(@name,'Choices')">
                    <xsl:if test="(@baseType = 'MFString')">
                        <xsl:text>&#10;</xsl:text>
                        <xsl:text>    </xsl:text><!-- indent -->
                        <xsl:text># note these MFString values use XML syntax</xsl:text>
                    </xsl:if>
                    <xsl:text>&#10;</xsl:text>
                    <xsl:text>    </xsl:text><!-- indent -->
                    <xsl:text># strict set of allowed values follow, no other values are valid</xsl:text>
                </xsl:when>
                <xsl:when test="ends-with(@name,'Values')">
                    <xsl:text>&#10;</xsl:text>
                    <xsl:text>    </xsl:text><!-- indent -->
                    <xsl:text># specification-defined values follow, other values are also allowed</xsl:text>
                </xsl:when>
            </xsl:choose>
            <xsl:for-each select="enumeration">
                <xsl:text>&#10;</xsl:text>
                <xsl:text>    </xsl:text><!-- indent -->
                <xsl:text>'</xsl:text>
                <xsl:value-of select="@value"/>
                <xsl:text>'</xsl:text>
                <xsl:if test="not(position() = last())">
                    <xsl:text>,</xsl:text>
                </xsl:if>
                <xsl:if test="(string-length(@appinfo) > 0)">
                    <!-- https://peps.python.org/pep-0008/#inline-comments -->
                    <xsl:text>  # </xsl:text>
                    <xsl:value-of select="@appinfo"/>
                </xsl:if>
            </xsl:for-each>
            <xsl:text>&#10;</xsl:text>
            <xsl:text>)</xsl:text>
            <xsl:if test="ends-with(@name,'Choices')">
                <xsl:variable name="assertFunctionName" select="concat('assertValid',upper-case(substring(@name,1,1)),substring(substring-before(@name,'Choices'),2))"/>
                <xsl:text>
def </xsl:text><xsl:value-of select="$assertFunctionName"/><xsl:text>(fieldName, value):
    """
    Utility function to assert type validity of </xsl:text><xsl:value-of select="@name"/><xsl:text> value, otherwise raise X3DTypeError with diagnostic message.
    Note MFString enumeration values are provided in XML syntax, so check validity accordingly.
    """
    if  not value:
        return True # no failure on empty defaults
    if str(MFString(value).XML()) in </xsl:text><xsl:value-of select="upper-case(@name)"/><xsl:text>:
        # print('*** </xsl:text><xsl:value-of select="$assertFunctionName"/><xsl:text> ' + fieldName + ' str(MFString(' + str(value) + ').XML())=' + str(MFString(value).XML()), flush=True) # diagnostic
        return True
    if isinstance(value, (SFString, str)) and str(SFString(value).XML()) in </xsl:text><xsl:value-of select="upper-case(@name)"/><xsl:text>:
        # print('*** </xsl:text><xsl:value-of select="$assertFunctionName"/><xsl:text> ' + fieldName + ' str(SFString(' + str(value) + ').XML())=' + str(MFString(value).XML()), flush=True) # diagnostic
        return True</xsl:text>
        <xsl:if test="($assertFunctionName = 'assertValidHanimVersion')">
            <xsl:text>
    if isinstance(value, (SFString, str)) and str(SFString(value).XML()) in ( '1.0', '1.1' ):
        print('*** assertValidHanimVersion warning: ' + fieldName + '=' + str(MFString(value).XML()) + ' is no longer supported by X3D4 and X3DPSAIL x3d.py library, supported values are ' + str(HANIMVERSIONCHOICES), flush=True)
        print('*** loading halted: sys.exit()')
        sys.exit("HAnim 1 models not supported, upgrade to HAnim 2")</xsl:text>
        <!-- do not return False since that just pushes the exception verbosely deep within HAnimHumanoid -->
        </xsl:if>
        <xsl:text>
    raise X3DTypeError(fieldName + ' value=\'' + MFString(value).XML() + '\' does not match allowed enumerations in </xsl:text><xsl:value-of select="upper-case(@name)"/><xsl:text>=' + str(</xsl:text><xsl:value-of select="upper-case(@name)"/><xsl:text>))</xsl:text>
            </xsl:if>
        <xsl:text>&#10;</xsl:text>
        
    <xsl:for-each select="enumeration">
        <xsl:if test="(../@baseType = 'SFInt32') and (string-length(@alias) > 0)">
            <!-- debug
            <xsl:message>
                <xsl:text>../@name=</xsl:text>
                <xsl:value-of select="../@name"/>
                <xsl:text>, ../@baseType=</xsl:text>
                <xsl:value-of select="../@baseType"/>
                <xsl:text>, @alias=</xsl:text>
                <xsl:value-of select="@alias"/>
            </xsl:message> -->
            <xsl:if test="(position() = 1)">
                <xsl:text>&#10;</xsl:text>
                <xsl:text># Enumeration alias values</xsl:text>
                <xsl:text>&#10;</xsl:text>
            </xsl:if>
            <xsl:value-of select="upper-case(../@name)"/>
            <xsl:text>_</xsl:text>
            <xsl:value-of select="@alias"/>
            <xsl:text> = </xsl:text>
            <xsl:value-of select="@value"/>
            <xsl:text>&#10;</xsl:text>
        </xsl:if>
    </xsl:for-each>
        </xsl:for-each>

        <xsl:text>&#10;</xsl:text>
        <xsl:text>###############################################

# Field Validation Functions
</xsl:text>
        <!-- TODO should Python convention be "__NAME__" ? -->
        <xsl:call-template name="FieldValidationFunctions"/>
        <xsl:text>###############################################

class _X3DField:
    """
    X3DField is the abstract field type from which all single values field types are derived. All fields directly derived from X3DField have names beginning with SF (single-valued field). SF fields may only contain a single value of the type indicated by the name of the field type.
    """
    # immutable constant functions have getter but no setter - - - - - - - - - -
    @classmethod
    def NAME(cls):
        """ Name of this X3D Field class: _X3DField. Prepended underscore to field name since it is abstract. """
        return '_X3DField'
    @classmethod
    def SPECIFICATION_URL(cls):
        """ Extensible 3D (X3D) Graphics International Standard governs the functional architecture for all file formats and programming languages. </xsl:text>
        <xsl:text>https://www.web3d.org/specifications/X3Dv4Draft/ISO-IEC19775-1v4.1-CD/Part01/fieldTypes.html#X3DField</xsl:text>
        <xsl:text> """
        return 'https://www.web3d.org/specifications/X3Dv4Draft/ISO-IEC19775-1v4.1-CD/Part01/fieldTypes.html#X3DField'
    @classmethod
    def TOOLTIP_URL(cls):
        """ X3D Tooltips provide authoring tips, hints and warnings for each node and field in X3D. </xsl:text>
        <xsl:text>https://www.web3d.org/x3d/tooltips/X3dTooltips.html#FieldTypesTable</xsl:text>
        <xsl:text> """
        return 'https://www.web3d.org/x3d/tooltips/X3dTooltips.html#FieldTypesTable'
    def __init__(self, class_="", id_="", style_="", value=None):
        assertValidSFString(class_)
        self.class_ = class_
        assertValidNMTOKEN(id_)
        self.id_ = id_
        assertValidSFString(style_)
        self.style_ = style_
        self.value = value
        # if _DEBUG: print('...DEBUG... in X3DNode __init__(' + str(class_) + ',' + str(id_) + ',' + str(style_) + ',' + str(value) + ')', flush=True)
    def __repl__(self):
        # use of value in Read-Eval-Print-Loop (REPL) means that it must be present in the _X3DField class
        # PEP 762 – REPL-acing the default REPL https://peps.python.org/pep-0762/
        # if _DEBUG: print('...DEBUG... type(self.value)=' + str(type(self.value)), flush=True)
        if isinstance(self.value, (SFString, str)):
            return "'" + self.value + "'"
        if  isinstance(self.value, tuple) and 'SF' in str(type(self)): # avoid X3DTypeError if value is not iterable
            result = '('
            if self.value: # walk each child in list, if any (avoid empty list recursion)
                for each in self.value:
                    result += str(each) + ', '
                    # if _DEBUG: print('...DEBUG... _X3DField debug: str(each)=' + str(each), flush=True)
            return result.rstrip(', ') + ')'
        if  isinstance(self.value, list) and 'MF' in str(type(self)): # avoid X3DTypeError if value is not iterable
            # isinstance(self.value, MFNode): not working, what got passed in was not an MFNode object apparently
            result = '['
            if self.value: # walk each child in list, if any (avoid empty list recursion)
                for each in self.value:
                    result += str(each) + ', '
                    # if _DEBUG: print('...DEBUG... _X3DField debug: str(each)=' + str(each), flush=True)
            return result.rstrip(', ') + ']'
        if (self is None) or (self.value is None):
            return None
        return str(self.value)
    @property # getter - - - - - - - - - -
    def value(self):
        """ Provide value of this field type. """
        return self.value
    def __str__(self):
        if (self is None):
            return None
        if isinstance(self, str):
            return self
        if isinstance(self, bool | int | float):
            return str(self)
#        if 'MFNode' not in str(type(self)): # problematic test
#           return self.__repl__()
        return self.__repr__() # not repl (which will recurse) # _X3DField

class _X3DArrayField(_X3DField):
    """
    X3DArrayField is the abstract field type from which all field types that can contain multiple values are derived, implementing the X3DField interface. All fields derived from X3DArrayField have names beginning with MF (multiple-valued field). MF fields may zero or more values, each of which shall be of the type indicated by the corresponding SF field type. It is illegal for any MF field to mix values of different SF field types.
    """
    # immutable constant functions have getter but no setter - - - - - - - - - -
    @classmethod
    def NAME(cls):
        """ Name of this X3D Abstract Type class: _X3DArrayField. Prepended underscore to field name since it is abstract. """
        return '_X3DArrayField'
    @classmethod
    def SPECIFICATION_URL(cls):
        """ Extensible 3D (X3D) Graphics International Standard governs the functional architecture for all file formats and programming languages.  
            https://www.web3d.org/specifications/X3Dv4Draft/ISO-IEC19775-1v4.1-CD/Part01/fieldTypes.html#X3DArrayField """
        return 'https://www.web3d.org/specifications/X3Dv4Draft/ISO-IEC19775-1v4.1-CD/Part01/fieldTypes.html#X3DArrayField'

def isX3DField(value):
    """
    Determine whether object is an instance of _X3DField.
    """
    return isinstance(value, _X3DField)

# Access Types

class AccessType(_X3DField):
    """
    accessType determines whether a field corresponds to event input, event output, or persistent state information. Events are strictly typed values with a corresponding timestamp. ROUTE connections must match accessType between source field and target field.
    """
    @classmethod
    def SPECIFICATION_URL(cls):
        """ Extensible 3D (X3D) Graphics International Standard governs the functional architecture for all file formats and programming languages. 
            https://www.web3d.org/specifications/X3Dv4Draft/ISO-IEC19775-1v4.1-CD/Part01/concepts.html#FieldSemantics """
        return 'https://www.web3d.org/specifications/X3Dv4Draft/ISO-IEC19775-1v4.1-CD/Part01/concepts.html#FieldSemantics'
    @classmethod
    def TOOLTIP_URL(cls):
        """ X3D Tooltips provide authoring tips, hints and warnings for each node and field in X3D. </xsl:text>
        <xsl:text>https://www.web3d.org/x3d/tooltips/X3dTooltips.html#accessType</xsl:text>
        <xsl:text> """
        return 'https://www.web3d.org/x3d/tooltips/X3dTooltips.html#accessType'
    @staticmethod
    def initializeOnly():
        """ initializeOnly: can be initialized, but cannot send or receive events. This is usually the case for fields that are considered too computationally expensive to change at run time. """
        return 'initializeOnly'
    @staticmethod
    def inputOutput():
        """ inputOutput: can be initialized, and can also send or receive events during run-time operations. """
        return 'inputOutput'
    @staticmethod
    def inputOnly():
        """ inputOnly: cannot be initialized or included in a scene file, but can receive input event values via a ROUTE during run-time operations. """
        return 'inputOnly'
    @staticmethod
    def outputOnly():
        """ outputOnly: cannot be initialized or included in a scene file, but can send output event values via a ROUTE during run-time operations. """
        return 'outputOnly'


# Field Types

class FieldType(_X3DField):
    """
    The X3D Architecture specification of field types classify the possible values for a field.
    Each field in each node (i.e. each XML attribute) has a strictly defined data type.
    Multiple data types are provided for boolean, integer, floating-point and string values.
    X3D is a strongly typed language, meaning that all data must strictly conform to these data types in order for a scene to be correct.
    """
    @classmethod
    def SPECIFICATION_URL(cls):
        """ Extensible 3D (X3D) Graphics International Standard governs the functional architecture for all file formats and programming languages. 
            https://www.web3d.org/specifications/X3Dv4Dr4.0.64aft/ISO-IEC19775-1v4.1-CD/Part01/fieldsDef.html """
        return 'https://www.web3d.org/specifications/X3Dv4Draft/ISO-IEC19775-1v4.1-CD/Part01/fieldsDef.html'
    @classmethod
    def TOOLTIP_URL(cls):
        """ X3D Tooltips provide authoring tips, hints and warnings for each node and field in X3D. </xsl:text>
        <xsl:text>https://www.web3d.org/x3d/tooltips/X3dTooltips.html#type</xsl:text>
        <xsl:text> """
        return 'https://www.web3d.org/x3d/tooltips/X3dTooltips.html#type'
    # string constants listing each allowed type</xsl:text>
        <xsl:for-each select="//FieldTypes/FieldType">
            <xsl:text>
    @staticmethod
    def </xsl:text>
            <xsl:value-of select="@type"/>
            <xsl:text>():
        """ Type </xsl:text><xsl:value-of select="@type"/><xsl:text> https://www.web3d.org/x3d/tooltips/X3dTooltips.html#</xsl:text><xsl:value-of select="@type"/><xsl:text> """
        return '</xsl:text>
            <xsl:value-of select="@type"/>
            <xsl:text>'</xsl:text>
        </xsl:for-each>

        <xsl:text>

</xsl:text>
        <!-- TODO mappings for X3D types to xsd types; further decorate XML Schema and X3DUOM to account for them -->
        
        <xsl:apply-templates select="//FieldTypes/*"/>
        <xsl:text>###############################################

# Abstract Node Types

# Note that these package-internal class names are preceded by an underscore _ character for hidden scope, since X3D authors are not expected to use them.

</xsl:text>
        <!-- order matters for class generation, since Python superclass must precede subclass, apparently unaffected by __init__.py predefinitions -->
        <xsl:apply-templates select="//AbstractNodeTypes/AbstractNodeType[    @name = 'X3DNode']"  />     <!-- must go first -->

        <!-- Abstract type sorting (in addition to alphabetization) is necessary in order for Python dependencies to be defined in correct order -->
        <xsl:apply-templates select="//AbstractNodeTypes/AbstractNodeType[not(@name = 'X3DNode') and not(@name = 'X3DField')  and not(@name = 'X3DArrayField') and not(@name = 'X3DStatement')]">
            <xsl:sort select="not((@name = 'X3DNode') or (@name = 'X3DBindableNode') or (@name = 'X3DChildNode') or (@name = 'X3DFollowerNode') or 
                                  (@name = 'X3DGeometricPropertyNode') or (@name = 'X3DVolumeRenderStyleNode') or (@name = 'X3DPointingDeviceSensorNode') or 
                                  (@name = 'X3DSensorNode') or (@name = 'X3DTextureNode') or (@name = 'X3DAppearanceChildNode') or 
                                  (@name = 'X3DParametricGeometryNode') or (@name = 'X3DGeometryNode') or 
                                  (@name = 'X3DSoundNode')  or (@name = 'X3DSoundChannelNode') or
                                  (@name = 'X3DTimeDependentNode'))"/>
            <xsl:sort select="(@name = 'X3DBindableNode')"/>
            <xsl:sort select="(@name = 'X3DFollowerNode')"/>
            <xsl:sort select="(@name = 'X3DGeometricPropertyNode')"/>
            <xsl:sort select="(@name = 'X3DVolumeRenderStyleNode')"/>
            <xsl:sort select="(@name = 'X3DPointingDeviceSensorNode')"/>
            <xsl:sort select="(@name = 'X3DSensorNode')"/>
            <xsl:sort select="(@name = 'X3DTexture2DNode')"/>
            <xsl:sort select="(@name = 'X3DEnvironmentTextureNode')"/>
            <xsl:sort select="(@name = 'X3DSingleTextureNode')"/>
            <xsl:sort select="(@name = 'X3DTextureNode')"/>
            <xsl:sort select="(@name = 'X3DSingleTextureCoordinateNode')"/>
            <xsl:sort select="(@name = 'X3DTextureCoordinateNode')"/>
            <xsl:sort select="(@name = 'X3DSingleTextureTransformNode')"/>
            <xsl:sort select="(@name = 'X3DEnvironmentTextureNode')"/>
            <xsl:sort select="(@name = 'X3DTextureTransformNode')"/>
            <xsl:sort select="(@name = 'X3DAppearanceChildNode')"/>
            <xsl:sort select="(@name = 'X3DParametricGeometryNode')"/>
            <xsl:sort select="(@name = 'X3DGeometryNode')"/>
            <xsl:sort select="(@name = 'X3DTimeDependentNode')"/>
            <xsl:sort select="(@name = 'X3DSoundChannelNode')"/>
            <xsl:sort select="(@name = 'X3DSoundNode')"/>
            <xsl:sort select="(@name = 'X3DChildNode')"/>
        </xsl:apply-templates>
        <xsl:text>###############################################

# Abstract Object Types

# Note that these package-internal class names are preceded by an underscore _ character since X3D authors are not expected to use them

</xsl:text>
        <xsl:apply-templates select="//AbstractObjectTypes/*"/>

        <xsl:text disable-output-escaping="yes"><![CDATA[###############################################

# Statements

class _X3DStatement:
    """
    All X3D statements implement _X3DStatement abstract type.
    """
    # immutable constant functions have getter but no setter - - - - - - - - - -
    @classmethod
    def NAME(cls):
        """ Name of this X3D Statement class: _X3DStatement. Prepended underscore to class name since it is abstract. """
        return '_X3DStatement'
    @classmethod
    def FIELD_DECLARATIONS(cls):
        """ Field declarations are not defined for class _X3DStatement """
        return []
    @classmethod
    def SPECIFICATION_URL(cls):
        """ Extensible 3D (X3D) Graphics International Standard governs the functional architecture for all file formats and programming languages. 
            https://www.web3d.org/specifications/X3Dv4Draft/ISO-IEC19775-1v4.1-CD/Part01/components/core.html#AbstractX3DStructure """
        return 'https://www.web3d.org/specifications/X3Dv4Draft/ISO-IEC19775-1v4.1-CD/Part01/components/core.html#AbstractX3DStructure'
    @classmethod
    def TOOLTIP_URL(cls):
        """ X3D Tooltips provide authoring tips, hints and warnings for each node and field in X3D. https://www.web3d.org/x3d/tooltips/X3dTooltips.html """
        return 'https://www.web3d.org/x3d/tooltips/X3dTooltips.html'
    def __init__(self, class_="", id_="", style_=""):
        assertValidSFString(class_)
        self.class_ = class_
        assertValidNMTOKEN(id_)
        self.id_ = id_
        assertValidSFString(style_)
        self.style_ = style_
        # if _DEBUG: print('...DEBUG... in X3DNode __init__(' + str(class_) + ',' + str(id_) + ',' + str(style_) + ',' + ')', flush=True)
    @property # getter - - - - - - - - - -
    def class_(self):
        """ Space-separated list of classes, reserved for use by Cascading Stylesheets (CSS). Appended underscore to field name to avoid naming collision with Python reserved word. """
        return self.__class_
    @class_.setter # SFString
    def class_(self, class_):
        if  class_ is None:
            class_ = SFString.DEFAULT_VALUE()
        assertValidSFString(class_)
        self.__class_ = class_
    @property # getter - - - - - - - - - -
    def id_(self):
        """ id_ attribute is a unique identifier for use within HTML pages. Appended underscore to field name to avoid naming collision with Python reserved word. """
        return self.__id_
    @id_.setter # SFString
    def id_(self, id_):
        if  id_ is None:
            id_ = SFString.DEFAULT_VALUE()
        assertValidNMTOKEN(id_)
        self.__id_ = id_
    @property # getter - - - - - - - - - -
    def style_(self):
        """ Space-separated list of classes, reserved for use by Cascading Stylesheets (CSS). Appended underscore to field name to avoid naming collision with Python reserved word. """
        return self.__style_
    @style_.setter # SFString
    def style_(self, style_):
        """ Space-separated list of classes, reserved for use by Cascading Stylesheets (CSS). Appended underscore to field name to avoid naming collision with Python reserved word. """
        if  style_ is None:
            style_ = SFString.DEFAULT_VALUE()
        assertValidSFString(style_)
        self.__style_ = style_
    def __repl__(self):
        result = self.NAME() + '('
        # if _DEBUG: print(self.NAME() + ' self.FIELD_DECLARATIONS(): ' + str(self.FIELD_DECLARATIONS))
        if self.FIELD_DECLARATIONS():
            for each in self.FIELD_DECLARATIONS():
                # if _DEBUG: print(self.NAME() + ' for each in self.FIELD_DECLARATIONS(): each=' + str(each))
                name = each[0]
                default = each[1]
                # type_ = each[2]
                # accessType = each[3]
                value = getattr(self, name)
                # if _DEBUG: print('gettattr(self, ' + name + ') value="' + value[:100] + '" for FIELD_DECLARATIONS() ' + str(each) + ')', flush=True)
                if value != default:
                    if  isinstance(value, list): # avoid X3DTypeError if value is not iterable
                        result += name + '=['
                        for each in value:
                            result += str(each) + ', '
                            # if _DEBUG: print('...DEBUG... _X3DStatement debug: str(each)=' + str(each), flush=True)
                        result = result.rstrip(', ')
                        result += '],'
                    elif isinstance(value, str) and "'" in value:
                        result += name + '=' + '"' + value[:100] + '"' + ','
                    elif isinstance(value, str) and value != default:
                        result += name + '=' + "'" + value[:100] + "'" + ','
                    elif value != default: # not a string
                        if len(str(value)) > 100:
                            ellipsis = ' ...'
                        else:
                            ellipsis = ''
                        result += name + '=' + "'" + str(value)[:100] + ellipsis + "'" + ',' # pylint: disable=used-before-assignment
                    # elif _DEBUG:
        #   result += name + '=' + "'" + value[:100] + "'" + ','
        return result.strip().rstrip(',').rstrip(', ') + ')'
    def __str__(self):
        if (self is None):
            return None
        if isinstance(self, str):
            return self
        if isinstance(self, bool | int | float):
            return str(self)
#        if 'MFNode' not in str(type(self)): # problematic test
            # print('...DEBUG... X3DStatement debug #4: str(type(self))=' + str(type(self)), flush=True)
#            return self.__repl__()
        return self.__repr__() # not repl (which will recurse) # _X3DStatement

def isX3DStatement(value):
    """
    Whether or not value is an _X3DStatement object.
    """
    return isinstance(value, _X3DStatement)

class Comment(_X3DStatement):
    """
    X3D statement containing zero or more comment strings.
    """
    # immutable constant functions have getter but no setter - - - - - - - - - -
    @classmethod
    def NAME(cls):
        """ Name of this X3D Statement class: Comment """
        return 'Comment'
    @property # getter - - - - - - - - - -
    def name(self):
        """ of possible internal use when supporting Comments class for persistent comments """
        return '_Comment' # "Comment" is not a reserved word in X3D, might be a prototype name
    @classmethod
    def SPECIFICATION_URL(cls):
        """ Extensible 3D (X3D) Graphics International Standard governs the functional architecture for all file formats and programming languages. 
            https://www.web3d.org/specifications/X3Dv4Draft/ISO-IEC19775-1v4.1-CD/Part01/components/core.html#Organization """
        return 'https://www.web3d.org/specifications/X3Dv4Draft/ISO-IEC19775-1v4.1-CD/Part01/components/core.html#Organization'
    @classmethod
    def TOOLTIP_URL(cls):
        """ X3D Tooltips provide authoring tips, hints and warnings for each node and field in X3D. https://www.web3d.org/x3d/tooltips/X3dTooltips.html """
        return 'https://www.web3d.org/x3d/tooltips/X3dTooltips.html'
    # immutable constant functions have getter but no setter - - - - - - - - - -
    @classmethod
    def DEFAULT_VALUE(cls):
        """ Default value for comments is empty string """
        return ''
    @classmethod
    def FIELD_DECLARATIONS(cls):
        """ Field declarations are not defined for class Comment """
        return []
    @classmethod
    def REGEX_PYTHON(cls):
        """' Regular expression (regex) for validating values, for more information see https://www.web3d.org/specifications/X3dRegularExpressions.html """
        return r'(\s|\S)*' # (includes lower-case true, false)
    @classmethod
    def REGEX_XML(cls):
        """' Regular expression (regex) for validating values, for more information see https://www.web3d.org/specifications/X3dRegularExpressions.html """
        return r'(\s|\S)*' # (includes lower-case true, false)
    def __init__(self, value=''):
        super().__init__()
        self.__value = str(value)
    @property # getter - - - - - - - - - -
    def value(self):
        """ Provide list of comment strings. """
        return self.__value
    @value.setter # SFString
    def value(self, value):
        """ The value setter only allows correctly typed values. """
        if  value is None:
            value = SFString.DEFAULT_VALUE()
        self.__value = str(value)
    # output function - - - - - - - - - -
    def XML(self, indentLevel=0, syntax="XML", x3dVersion=X3D_VERSION_4_1): # pylint: disable=unused-argument
        """ <!-- XML comments are wrapped in special delimiters --> """
        result = ''
        indent = '  ' * indentLevel
        if self.value:
            result = indent + '<!-- ' + self.value + ' -->' + '\n'
        return result
    # output function - - - - - - - - - -
    def VRML(self, indentLevel=0, VRML97=True): # pylint: disable=unused-argument
        """ VRML comments begin with hash sign (pound character) # and are effective to end of line, similarly for ClassicVRML encoding """
        result = ''
        indent = '  ' * indentLevel
        if self.value:
            result = '\n' + indent + '# ' + self.value + '\n' + indent
        return result
    # output function - - - - - - - - - -
    def JSON(self, indentLevel=0, syntax="JSON"): # pylint: disable=unused-argument
        """ JSON does not support comments, so X3D JSON created a specific object for them """
        result = ''
        indent = '  ' * indentLevel
        if self.value:
            result = indent + '{ "#comment" : "' + self.value + '" }' + '\n'
        return result

def isComment(value):
    """
    Whether or not value is a Comment object.
    """
    return isinstance(value, Comment)

]]></xsl:text>
        <xsl:apply-templates select="//Statements/*"/>
        <xsl:text>###############################################

# Concrete Nodes

def isX3DNode(value):
    """
    Whether or not value is a concrete node (Shape WorldInfo etc.) meaning any _X3DNode object.
    """
    return isinstance(value, _X3DNode)

</xsl:text>
        <xsl:apply-templates select="//ConcreteNodes/*"/>
        <xsl:text>###############################################

# Exceptions
</xsl:text>
        <xsl:call-template name="Exceptions"/>
        <xsl:text>###############################################

# Python x3d Package Loading Complete

print("x3d.py package </xsl:text><xsl:value-of select="$releaseVersion"/><xsl:text> loaded, have fun with X3D Graphics!", flush=True)

###############################################
</xsl:text>
<!-- TODO put version in x3d.py from pyproject.toml -->

<!-- (testing version) (post-deployment revisions)

    TODO how to perform runtime look up __version__ or setup.py setuptools.setup(
    name="x3d",
    version="4.0.54", 
-->
        </xsl:result-document>
    </xsl:template>

    <!-- ===================================================== -->

    <xsl:template name="UtilityFunctions">
        
        <xsl:text># Utility Functions

X3D_VERSION_3_0 = '3.0'
X3D_VERSION_3_1 = '3.1'
X3D_VERSION_3_2 = '3.2'
X3D_VERSION_3_3 = '3.3'
X3D_VERSION_4_0 = '4.0' # ISO Standard
X3D_VERSION_4_1 = '4.1' # Web3D Draft

def isX3dVersionValid(value):
    """ Whether the value is a legal version for X3D """
    return value in (X3D_VERSION_3_0,X3D_VERSION_3_1,X3D_VERSION_3_2,X3D_VERSION_3_3,X3D_VERSION_4_0,X3D_VERSION_4_1)

def isX3dVersion3(value):
    """ Whether the value is a legal version for X3D version 3 (3.0, 3.1, 3.2, or 3.3)"""
    return value in (X3D_VERSION_3_0,X3D_VERSION_3_1,X3D_VERSION_3_2,X3D_VERSION_3_3)

def isX3dVersion4(value):
    """ Whether the value is a legal version for X3D version 4 (4.0 or 4.1)"""
    return value in (X3D_VERSION_4_0,X3D_VERSION_4_1)

def metaDiagnostics(self, headElement=None):
    """
    Utility function to return any meta info, hint, warning, error, TODO values in this model.
    """
    if  headElement is None:
        headElement = self
    if  isinstance(headElement, X3D):
        headElement = headElement.head
    # print('type(headElement)=' + str(type(headElement)), flush=True) # diagnostic
    if  isinstance(headElement, head):
        result = "[model meta information] "
        for each in headElement.children:
            if isinstance(each, meta) and each.name.lower() in ('info', 'hint', 'warning', 'error', 'todo'):
                result += each.name.strip() + ': ' + each.content.strip()
                if  result.endswith('.') or result.endswith(',') or result.endswith(';'):
                    result += ' '
                else:
                    result += '; '
        if  result.strip() != "[model meta information]":
            return result.rstrip(', ').strip()
    return ''

def prependLineNumbers(someText="", lineNumber=0, blockInterval = 3):
    """
    Utility function to prepend line numbers to block of text, can optionally define lineNumber and blockInterval.
    """
    # https://stackoverflow.com/questions/64621076/how-to-add-line-numbers-to-multiline-string
    result = ''
    count = 1
    splitLines = someText.splitlines()
    if not lineNumber:
        lineNumber = 0
    if lineNumber == 0:
        first = 0
        last  = len(splitLines)
    else:
        first = max(lineNumber - blockInterval - 1, 0)
        last  = min(lineNumber + blockInterval,     len(splitLines))
        print("*** issue in line", str(lineNumber), "of", str(len(splitLines)), "***") # "first=" + str(first), "last=" + str(last) +
    for line in splitLines[first:last]:
        result += ("{}{:2d}{}{}".format("[",first + count,"] ",line)) + '\n' # pylint: disable=consider-using-f-string
        count += 1
    return result

def isValidHAnimDEF(humanoidNode, nodeDEF, nodeName, forceEvaluation=False):
    """
    Utility function to check that HAnim naming conventions are met for a DEF name.
    """
    ### print ("*** isValidHAnimDEF() !!!") #debug
    if (not humanoidNode or (nodeDEF.strip() == "") or (nodeName.strip() == "")) and not forceEvaluation:
        ### print("*** isValidHAnimDEF() is premature: humanoidNode=" + repr(humanoidNode) + " nodeDEF='" + nodeDEF + "' nodeName='" + nodeName + "'") #debug
        return False # premature check, node construction is not yet complete
    if  not hasattr(humanoidNode,"name"):
        ### print("*** isValidHAnimDEF() is premature: humanoidNode=" + repr(humanoidNode) + " nodeDEF='" + nodeDEF + "' nodeName=''") #debug
        return False # premature check, node construction is not yet complete
    # build triple-check diagnostic
    diagnostics = ""
    if  not humanoidNode.name or not isValidX3dNMTOKEN(humanoidNode.name):
        diagnostics += "humanoidNode.name '" + humanoidNode.name + "' is not a valid name, "
    if  not nodeDEF      or not isValidX3dNMTOKEN(nodeDEF):
        diagnostics += "nodeDEF '"      + nodeDEF      + "' is not a valid name, "
    if  not nodeName     or not isValidX3dNMTOKEN(nodeName):
        diagnostics += "nodeName '"     + nodeName     + "' is not a valid name, "
    if len(diagnostics) > 0:
        print ("*** isValidHAnimDEF() failed: " + diagnostics[:-2]) # strip trailing ", "
        return False

    expectedDEF = humanoidNode.name + "_" + nodeName
    if not nodeDEF == expectedDEF:
        print ("[error] isValidHAnimDEF() failed: current nodeDEF=" + nodeDEF + " does not match expectedDEF=" + expectedDEF)
        return False
    ### print ("[info] isValidHAnimDEF() passed: DEF=" + nodeDEF + " matches humanoidNode.name=" + humanoidNode.name + " plus nodeName=" + nodeName) #debug
    return True

</xsl:text>
        
    </xsl:template>

    <!-- ===================================================== -->

    <xsl:template name="Exceptions">
        <!-- https://docs.python.org/3/tutorial/errors.html#user-defined-exceptions -->
        <!-- https://www.geeksforgeeks.org/python/user-defined-exceptions-python-examples/ -->
        <xsl:text>
class _X3DError(Exception):
    """ Base class for all exceptions raised by this module.
        Reference: X3D Scene Access Interface (SAI), 5.3 Error types
        https://www.web3d.org/documents/specifications/19775-2/V3.3/Part02/dataRef.html
    """
    def __init__(self):
        super().__init__()

class X3DTypeError(_X3DError):
    """ Type error for simple fields (SFBool, SFInt32, SFVec3f etc.) or contained nodes (SFNode, MFNode) according to content model."""
    def __init__(self, message):
        self.message = message
        super().__init__()
    def __str__(self):
        return f"{self.message})"

class X3DValueError(_X3DError):
    """ Value error for a given X3D type."""
    def __init__(self, message):
        self.message = message
        super().__init__()
    def __str__(self):
        return f"{self.message})"

</xsl:text>
        
    </xsl:template>

    <!-- ===================================================== -->
    
    <!-- functions to check valid values each X3D field type -->
    <xsl:template name="FieldValidationFunctions">
        <xsl:text disable-output-escaping="yes"><![CDATA[
# Type-specific functions to check for valid values, raise exception if illegal value is found

def fixBoolean(value, default=None):
    """
    Utility function to convert boolean to corresponding Python value.
    """
    TRUE_SYNONYMS = ('true', 'True', 'yes', 'Yes', '1', '1.', '1.0')
    FALSE_SYNONYMS = ('false', 'False', 'No', 'no', '0', '0.', '0.0', '-0', '-0.', '-0.0')
    # if _DEBUG: print('fixBoolean(value=' + str(value) + ', type=' + str(type(value)) + ', default=' + str(default) + ')', flush=True)
    if  value is None:
        ### if _DEBUG: print('...DEBUG... fixBoolean set value to default=' + str(default))
        return default
#   print('fixBoolean #0a')
#    if isinstance(value, MFBool):
#        value = value.value # dereference
#       print('fixBoolean #0a dereferenced')
#   print('fixBoolean #0b')
    if isinstance(value, list) and len(value) == 0:
        return False
#   print('fixBoolean #1') # debug
#   if isinstance(value, list) and len(value) == 1:
        # if _DEBUG: print('fixBoolean downcasting by resetting singleton list value=' + str(value) + ' as value=' + str(value[0]), flush=True)
#       return value[0] # dereference
    if isinstance(value, SFBool):
        return value.value # dereference
#   if isinstance(value, MFBool) and len(value) == 1:
#       return value # do not dereference MFBool
#   print('fixBoolean #2') # debug
    if isinstance(value, SFString):
        value = str(SFString.value)
    if isinstance(value, str):
        if value in TRUE_SYNONYMS:
            return True
        if value in FALSE_SYNONYMS : # non-empty strings are True
            print("*** fixBoolean: '" + value + "' is a non-empty string that evaluates as True")
            return True
        return (len(value) > 1)
    # print('fixBoolean #3') # debug
    if isinstance(value, bool):
        return value
    # print('fixBoolean #4') # debug
    if isinstance(value, MFBool):
        # print('fixBoolean #4a, fix MFBool via iteration, value=' + str(value)) # debug
        index = 0
        result = value.value # dereference, replace each element as needed
        if not isinstance(result, list):
            result = [ result ]
        for each in result:
            if  each in TRUE_SYNONYMS:
                result[index] = True
            elif each in FALSE_SYNONYMS: # non-empty strings are True
                print("*** fixBoolean: '" + each + "' is a non-empty string that evaluates as True")
                result[index] = True
            while isinstance(each, list) and len(each) == 1:
                # if _DEBUG: print('fixBoolean downcasting by extracting singleton list value[' + str(index) + ']=' + str(each) + ' as each[0]=' + str(each[0]), flush=True)
                result[index] = each[0]
            # print('fixBoolean #4b found each=' + str(each), 'result=' + str(result), flush=True) # debug
            if not isinstance(result[index], bool):
                # print(flush=True)
                raise X3DTypeError('fixBoolean(value=' + str(value) + ') MFBool value[' + str(index) + ']=' + str(each) + ', result[' + str(index) + ']=' + str(result[index]) + ' with type=' + str(type(value)) + ' is not a valid Python bool expression')
            index += 1
        if not isinstance(result, list):
            result = [ result ]
        # if _DEBUG: print('...DEBUG...fixBoolean result=' + str(result), flush=True)
        return MFBool(result)
    if isinstance(value, (list,tuple)):
        # print('fixBoolean #4c found type=' + str(type(value)) + ', value=' + str(value)) # debug
        index = 0
        result = value # replace each element as needed
        for each in value:
            if  each in TRUE_SYNONYMS:
                result[index] = True
            elif each in FALSE_SYNONYMS: # non-empty strings are True
                print("*** fixBoolean: '" + each + "' is a non-empty string that evaluates as True")
                result[index] = True
            while isinstance(each, list) and len(each) == 1:
                # if _DEBUG: print('fixBoolean downcasting by extracting singleton list value[' + str(index) + ']=' + str(each) + ' as each[0]=' + str(each[0]), flush=True)
                result[index] = each[0]
            # print('fixBoolean #4d found each=' + str(each), 'result=' + str(result), flush=True) # debug
            if not isinstance(result[index], bool):
                # print(flush=True)
                raise X3DTypeError('fixBoolean(value=' + str(value) + ') MFBool value[' + str(index) + ']=' + str(each) + ', result[' + str(index) + ']=' + str(result[index]) + ' with type=' + str(type(value)) + ' is not a valid Python bool expression')
            index += 1
        # if _DEBUG: print('...DEBUG...fixBoolean result=' + str(result), flush=True)
        if not isinstance(result, list):
            result = [ result ]
        return result
#   print('fixBoolean #5, unhandled case: value=' + str(value), ' length=' + str(len(value))) # debug
    print(flush=True)
    raise X3DTypeError('fixBoolean(value=' + str(value) + ') with type=' + str(type(value)) + ') is not a valid Python boolean value')

def isPositive(value):
    """
    Utility function to confirm positive value(s) greater than or equal to zero.
    """
    if  value is None:
        return None
    if isinstance(value, list) and any(isinstance(x, tuple) for x in value):
        for each in value:
            for element in each:
                if element <= 0:
                    return False
        return True
    if isinstance(value, (list, tuple)):
        for each in value:
            if each <= 0:
                return False
        return True
    if isinstance(value, (int, float)):
        return value > 0
    raise X3DTypeError('isPositive(value=' + str(value) + ') with type=' + str(type(value)) + ') is not a valid positive Python number')

def assertPositive(fieldName, value):
    """
    Utility function to raise X3DTypeError if not isPositive(value).
    """
    # if _DEBUG: print('...DEBUG... assertPositive(' + str(fieldName) + ', ' + str(value) + ')', flush=True)
    assert isPositive(value), str(fieldName) + '=' + str(value) + ' fails assertPositive requirements: value(s) must be greater than or equal to zero'

def isNonNegative(value):
    """
    Utility function to confirm nonnegative value(s) greater than or equal to zero.
    """
    if  value is None:
        return None
    if isinstance(value, list) and any(isinstance(x, tuple) for x in value):
        for each in value:
            for element in each:
                if element < 0:
                    return False
        return True
    if isinstance(value, (list, tuple)):
        # if _DEBUG: print('isNonNegative: ', value, flush=True)
        for each in value:
            if each < 0:
                return False
        return True
    if isinstance(value, (int, float)):
        return value >= 0
    raise X3DTypeError('isNonNegative(value=' + str(value) + ') with type=' + str(type(value)) + ') is not a valid nonNegative Python number')

def assertNonNegative(fieldName, value):
    """
    Utility function to raise X3DTypeError if not isNonNegative(value).
    """
    # if _DEBUG: print('...DEBUG... assertNonNegative(' + str(fieldName) + ', ' + str(value) + ')', flush=True)
    assert isNonNegative(value), str(fieldName) + '=' + str(value) + ' fails assertNonNegative requirements: value(s) must be greater than or equal to zero'

def isZeroToOne(value):
    """
    Utility function to confirm value(s) in range [0..1]
    """
    # if _DEBUG: print('...DEBUG... isZeroToOne(' + str(value) + ')', flush=True)
    if  value is None:
        return None
    if isinstance(value,_X3DField):
        value = value.value # dereference
    if isinstance(value, (list, tuple)):
        for each in value:
            if isinstance(each, (list, tuple)):
                for another in each:
                    if not 0 <= another <= 1:
                        return False
            elif not 0 <= each <= 1:
                return False
        return True
    if isinstance(value, (int, float)):
        return 0 <= value <= 1
    raise X3DTypeError('isZeroToOne(value=' + str(value) + ') with type=' + str(type(value)) + ') is not a valid Python number in range [0..1]')

def assertZeroToOne(fieldName, value):
    """
    Utility function to raise X3DTypeError if not isZeroToOne(value)
    """
    # if _DEBUG: print('...DEBUG... assertZeroToOne(' + str(fieldName) + ', ' + str(value) + ')', flush=True)
    assert isZeroToOne(value), str(fieldName) + '=' + str(value) + ' fails assertZeroToOne requirements: value(s) must be in range [0..1]'

def isLessThanEquals(value, maximum):
    """
    Utility function to confirm value(s) less than or equal to maximum.
    """
    # if True or _DEBUG: print('* debug: isLessThanEquals(' + str(value) + ')', flush=True)
    if  value is None:
        return None
    if isinstance(value, list) and any(isinstance(x, tuple) for x in value):
        for each in value:
            for element in each:
                if element > maximum:
                    return False
        return True
    if isinstance(value, (list, tuple)):
        for each in value:
            if each > maximum:
                return False
        return True
    if isinstance(value, (int, float)):
        return value <= maximum
    raise X3DTypeError('isLessThanEquals(value=' + str(value) + ') with type=' + str(type(value)) + ') is not a valid Python number less than or equal to ' + str(maximum))

def assertLessThanEquals(fieldName, value, maximum):
    """
    Utility function to raise X3DTypeError if not isLessThanEquals(value)
    """
    # if _DEBUG: print('...DEBUG... assertLessThanEquals(' + str(fieldName) + ', ' + str(value) + ')', flush=True)
    assert isLessThanEquals(value, maximum), fieldName + '=' + str(value) + ' fails assertLessThanEquals maximum=' + str(maximum)

def isLessThan(value, maximum):
    """
    Utility function to confirm value(s) less than maximum.
    """
    # if True or _DEBUG: print('* debug: isLessThan(' + str(value) + ')', flush=True)
    if  value is None:
        return None
    if isinstance(value, list) and any(isinstance(x, tuple) for x in value):
        for each in value:
            for element in each:
                if element >= maximum:
                    return False
        return True
    if isinstance(value, (list, tuple)):
        for each in value:
            if each >= maximum:
                return False
        return True
    if isinstance(value, (int, float)):
        return value < maximum
    raise X3DTypeError('isLessThan(value=' + str(value) + ') with type=' + str(type(value)) + ') is not a valid Python number less than ' + str(maximum))

def assertLessThan(fieldName, value, maximum):
    """
    Utility function to raise X3DTypeError if not isLessThan(value)
    """
    # if _DEBUG: print('...DEBUG... assertLessThan(' + str(fieldName) + ', ' + str(value) + ')', flush=True)
    assert isLessThan(value, maximum), str(fieldName) + '=' + str(value) + ' fails assertLessThan maximum=' + str(maximum)

######
def isGreaterThanEquals(value, minimum):
    """
    Utility function to confirm value(s) less than or equal to minimum.
    """
    # if True or _DEBUG: print('* debug: isGreaterThanEquals(' + str(value) + ')', flush=True)
    if  value is None:
        return None
    if isinstance(value, list) and any(isinstance(x, tuple) for x in value):
        for each in value:
            for element in each:
                if element < minimum:
                    return False
        return True
    if isinstance(value, (list, tuple)):
        for each in value:
            if each < minimum:
                return False
        return True
    if isinstance(value, (int, float)):
        return value >= minimum
    raise X3DTypeError('isGreaterThanEquals(value=' + str(value) + ') with type=' + str(type(value)) + ') is not a valid Python number greater than or equal to ' +  str(minimum))

def assertGreaterThanEquals(fieldName, value, minimum):
    """
    Utility function to raise X3DTypeError if not isGreaterThanEquals(value)
    """
    # if _DEBUG: print('...DEBUG... assertGreaterThanEquals(' + str(fieldName) + ', ' + str(value) + ')', flush=True)
    assert isGreaterThanEquals(value, minimum), str(fieldName) + '=' + str(value) + ' fails assertGreaterThanEquals minimum=' + str(minimum)

def isGreaterThan(value, minimum):
    """
    Utility function to confirm value(s) less than minimum.
    """
    # if True or _DEBUG: print('* debug: isGreaterThan(' + str(value) + ')', flush=True)
    if isinstance(value, list) and any(isinstance(x, tuple) for x in value):
        for each in value:
            for element in each:
                if element <= minimum:
                    return False
        return True
    if isinstance(value, (list, tuple)):
        for each in value:
            if each <= minimum:
                return False
        return True
    if isinstance(value, (int, float)):
        return value > minimum
    raise X3DTypeError('isGreaterThan(value=' + str(value) + ') with type=' + str(type(value)) + ') is not a valid Python number greater than ' +  str(minimum))

def assertGreaterThan(fieldName, value, minimum):
    """
    Utility function to raise X3DTypeError if not isGreaterThan(value)
    """
    # if _DEBUG: print('...DEBUG... assertGreaterThan(' + str(fieldName) + ', ' + str(value) + ')', flush=True)
    assert isGreaterThan(value, minimum), str(fieldName) + '=' + str(value) + ' fails assertGreaterThan minimum=' + str(minimum)

def isBoundingBox(value):
    """
    Utility function to confirm legal X3D bounding box value of (-1 -1 -1) or nonnegative triple.
    """
    if value is None:
        return None
    # if True or _DEBUG: print('* debug: isBoundingBox(' + str(value) + ')', 'isinstance(value, tuple)=' + str(isinstance(value, tuple)), 'len(value)=' + str(len(value)), flush=True)
    if isinstance(value, (list, tuple)):
        if len(value) != 3:
            return False
        if value[0] == -1 and value[1] == -1 and value[2] == -1:
            return True
        return isNonNegative(value) # legal bounding box tuple
    raise X3DTypeError('isBoundingBox(value=' + str(value) + ') with type=' + str(type(value)) + ') is not a valid Python numeric triple')

def assertBoundingBox(fieldName, value):
    """
    Utility function to raise X3DTypeError if not isBoundingBox(value)
    """
    # if True or _DEBUG: print('* debug: assertBoundingBox(' + str(fieldName) + ', ' + str(value) + ')', flush=True)
    assert isBoundingBox(value), str(fieldName) + '=' + str(value) + ' fails assertBoundingBox requirements: must be (-1, -1, -1) or non-negative 3-tuple'
]]></xsl:text>

        <xsl:for-each select="//FieldTypes/FieldType[not(@name = 'X3DField') and not(@name = 'X3DArrayField')]">
            <xsl:variable name="fieldTypeName" select="@type"/>
            <xsl:variable name="pythonBaseType">
                <xsl:call-template name="pythonBaseType">
                    <xsl:with-param name="x3dFieldType" select="$fieldTypeName"/>
                </xsl:call-template>
            </xsl:variable>
            <xsl:variable name="tupleSize" select="@tupleSize"/>
            <xsl:variable name="isTuple"         select="(number($tupleSize) > 1)"/>
            <xsl:variable name="isList"          select="starts-with($fieldTypeName,'MF') or ($fieldTypeName = 'SFImage')"/>
            <xsl:variable name="hasEmptyDefault" select="(string-length(@defaultValue) = 0)"/>

            <xsl:text>
def isValid</xsl:text>
            <xsl:value-of select="$fieldTypeName"/>
            <xsl:text>(value):
    """
    Utility function to determine type validity of a </xsl:text><xsl:value-of select="$fieldTypeName"/><xsl:text> value.
    """</xsl:text>
            <xsl:if test="not(contains($fieldTypeName,'Node'))">
               <xsl:text>
    if re.fullmatch(</xsl:text>
                <xsl:value-of select="$fieldTypeName"/>
                <xsl:text>().REGEX_PYTHON(),str(value)) is None:
        print('* regex mismatch </xsl:text>
                <xsl:value-of select="$fieldTypeName"/>
                <xsl:text>().REGEX_PYTHON(),' + str(value) + ')')
        return False</xsl:text>
            </xsl:if>
            <xsl:text>
    try:
        </xsl:text>
            <xsl:value-of select="$fieldTypeName"/>
            <xsl:text>(value)
        return True
    except ValueError:
        print('isValid</xsl:text>
            <xsl:value-of select="$fieldTypeName"/>
            <xsl:text> failed with illegal value=' + str(value)) # pylint:disable=raise-missing-from
        return False</xsl:text>

            <xsl:text>
    ### if isinstance(value, _X3DField):
    ###     if len(str(value)) > 100:
    ###         ellipsis = ' ...'
    ###     else:
    ###         ellipsis = ''
    ###     if not isinstance(value, SF</xsl:text>
            <xsl:value-of select="substring($fieldTypeName,3)"/>
            <xsl:text>) and not isinstance(value, MF</xsl:text>
            <xsl:value-of select="substring($fieldTypeName,3)"/>
            <xsl:text>):
    ###         # if _DEBUG: print('</xsl:text>
            <xsl:value-of select="$fieldTypeName"/>
            <xsl:text> type mismatch diagnostic: value=' + str(value)[:100] + ellipsis + ' has type=' + str(type(value)) + ', isinstance(value, </xsl:text>
            <xsl:value-of select="$fieldTypeName"/>
            <xsl:text>)=' + str(isinstance(value, </xsl:text>
            <xsl:value-of select="$fieldTypeName"/>
            <xsl:text>)), flush=True)
    ###        return False # type mismatch!</xsl:text>
            <xsl:text>
    ### if isinstance(value, </xsl:text>
            <xsl:value-of select="$fieldTypeName"/>
            <xsl:text>):
    ###     value = value.value # dereference value from base type</xsl:text>
            <xsl:if test="not(contains($fieldTypeName,'Node'))">
               <xsl:text>
    ###     if re.fullmatch(</xsl:text>
                <xsl:value-of select="$fieldTypeName"/>
                <xsl:text>().REGEX_PYTHON(),str(value)) is None:
    ###         return False</xsl:text>
            </xsl:if>
               <xsl:text>
    ###     return True</xsl:text>
            <!-- SF/MF promotion/demotion -->
            <xsl:choose>
                <xsl:when test="starts-with($fieldTypeName, 'SF')">
                    <xsl:text>
    ### if isinstance(value, MF</xsl:text>
                    <xsl:value-of select="substring($fieldTypeName,3)"/>
                    <xsl:text>) and (len(value) == 1) and isValidMF</xsl:text>
                    <xsl:value-of select="substring($fieldTypeName,3)"/>
                    <xsl:text>(value):
    ###     value = value.value[0] # dereference value from this MF type
    ###     return True</xsl:text>
                </xsl:when>
                <xsl:when test="starts-with($fieldTypeName, 'MF')">
                    <xsl:text>
    ### if isinstance(value, SF</xsl:text>
                    <xsl:value-of select="substring($fieldTypeName,3)"/>
                    <xsl:text>):
    ###     value = list(value.value) # dereference value from this SF type, convert to list #1
    ###     return True</xsl:text>
                </xsl:when>
            </xsl:choose>
            
            <xsl:choose>
                <xsl:when test="($fieldTypeName = 'MFNode')">
                    <xsl:text>
    ### if value and isinstance(value,list):
    ###     for each in value:
    ###         if not isinstance(each, (_X3DNode, _X3DStatement)):
    ###             return False</xsl:text>
                </xsl:when>
                <xsl:otherwise>
        <xsl:text>
    ### if not isinstance(value, </xsl:text>
            <xsl:choose>
                <xsl:when test="($fieldTypeName = 'MFNode')">
                    <xsl:text>_X3DNode) and not isinstance(value, _X3DStatement</xsl:text>
                </xsl:when>
                <xsl:when test="$isList">
                    <xsl:text>list</xsl:text>
                </xsl:when>
                <xsl:when test="$isTuple">
                    <xsl:text>tuple</xsl:text>
                </xsl:when>
                <xsl:otherwise>
                    <xsl:value-of select="$pythonBaseType"/>
                    <xsl:if test="($pythonBaseType = 'float')">
                        <xsl:text>) and not isinstance(value, int</xsl:text>
                    </xsl:if>
                </xsl:otherwise>
            </xsl:choose>
            <xsl:text>):
    ###     return False</xsl:text>
            
            <xsl:choose>
                <xsl:when test="($isTuple and not($isList)) or ($isList and not($isTuple))">
                    <xsl:if test="($tupleSize > 1)">
                        <xsl:text>
    ### tupleCount = 0</xsl:text>
                    </xsl:if>
                    <xsl:text>
    ### for each in value:</xsl:text>
                    <xsl:if test="($tupleSize > 1)">
                        <xsl:text>
    ###     tupleCount += 1</xsl:text>
                    </xsl:if>
                    <xsl:text>
    ###     while isinstance(each, list) and len(each) == 1:
    ###         each = each[0] # dereference
    ###     if isinstance(each, SF</xsl:text>
                    <xsl:value-of select="substring($fieldTypeName,3)"/>
                    <xsl:text>):
    ###         each = each.value # dereference
    ###     if not isinstance(each, </xsl:text>
                    <xsl:value-of select="$pythonBaseType"/>
                    <xsl:if test="($pythonBaseType = 'float')">
                        <xsl:text>) and not isinstance(each, int</xsl:text>
                    </xsl:if>
                    <xsl:text>):
    ###         return False</xsl:text>
                    <!-- SF range checks -->
                    <xsl:choose>
                        <xsl:when test="starts-with($fieldTypeName, 'SFColor')">
                            <xsl:text disable-output-escaping="yes"><![CDATA[
    ###     if (each < 0) or (each > 1):
    ###         return False]]></xsl:text>
                        </xsl:when>
                    </xsl:choose>
                    <!-- tupleSize checks -->
                    <xsl:if test="($tupleSize > 1)">
                        <xsl:text>
    ### if tupleCount != </xsl:text>
                        <xsl:value-of select="$tupleSize"/>
                        <xsl:text>:
    ###     return False</xsl:text>
                    </xsl:if>
                </xsl:when>
                <xsl:when test="$isTuple and $isList">
                    <xsl:text>
    ### index = 0
    ### for each in value:
    ###     index += 1
    ###      if len(each) % </xsl:text>
                        <xsl:value-of select="$fieldTypeName"/>
                        <xsl:text>().TUPLE_SIZE()  != 0:
    ###         # if _DEBUG:
    ###         print('* isValid</xsl:text>
                <xsl:value-of select="$fieldTypeName"/>
                <xsl:text> tuple ' + str(each) + ' has length ' + str(len(each)) + ' which is not a multiple of </xsl:text>
                <xsl:value-of select="$fieldTypeName"/>
                <xsl:text>().TUPLE_SIZE() =' + str(</xsl:text>
                        <xsl:value-of select="$fieldTypeName"/>
                        <xsl:text>().TUPLE_SIZE() ) + ' for value=' + str(value), flush=True)
    ###         return False
    ###     for element in each:
    ###         if not isinstance(element, </xsl:text>
                    <xsl:value-of select="$pythonBaseType"/>
                    <xsl:if test="($pythonBaseType = 'float')">
                        <xsl:text>) and not isinstance(element, int</xsl:text>
                    </xsl:if>
                    <xsl:text>):
    ###             return False</xsl:text>
                    <!-- MF range checks -->
                    <xsl:choose>
                        <xsl:when test="starts-with($fieldTypeName, 'MFColor')">
                            <xsl:text disable-output-escaping="yes"><![CDATA[
    ###         if (element < 0) or (element > 1):
    ###             return False]]></xsl:text>
                        </xsl:when>
                    </xsl:choose>
                </xsl:when>
            </xsl:choose>
            <xsl:if test="contains($fieldTypeName, 'Color')">
                <xsl:text>
    ### if not isZeroToOne(value):
    ###     return False</xsl:text>
            </xsl:if>
                </xsl:otherwise>
            </xsl:choose>
            <xsl:if test="($fieldTypeName = 'SFImage')">
                <xsl:text disable-output-escaping="yes"><![CDATA[
    ### if len(value) > 0: # SFImage list length checks
    ###     if 0 < len(value) < 3:
    ###         return False # SFImage list must start with width, height and number of components (0..4)
    ###     width = value[0]
    ###     height = value[1]
    ###     # numberComponents = value[2]
    ###     if  len(value) != (width * height) + 3: # assumes each value in array has all component values in single integer
    ###         print('SFImage array length of ' + str(len(value)) + ' does not equal (width=' + str(width)+ ' * height=' + str(height)+ ') + 3) = ' + str(width * height * numberComponents + 3) + ' (numberComponents=' + numberComponents + ')', flush=True)
    ###         return False # SFImage has invalid list length]]></xsl:text>
            </xsl:if>
            <xsl:text>
    ### return True

def assertValid</xsl:text>
            <xsl:value-of select="$fieldTypeName"/>
            <xsl:text>(value):
    """
    Utility function to assert type validity of a </xsl:text><xsl:value-of select="$fieldTypeName"/><xsl:text> value, otherwise raise X3DTypeError with diagnostic message.
    """</xsl:text>
            <xsl:text>
    try:
        </xsl:text>
            <xsl:value-of select="$fieldTypeName"/>
            <xsl:text>(value)
    except Exception as exception:
        # https://stackoverflow.com/questions/66995878/consider-explicitly-re-raising-using-the-from-keyword-pylint-suggestion
        print(flush=True)
        if len(str(value)) > 100:
            ellipsis = ' ...'
        else:
            ellipsis = ''
        raise X3DTypeError("assertValid</xsl:text>
            <xsl:value-of select="$fieldTypeName"/>
            <xsl:text> " + str(value)[:100] + ellipsis + ' has type ' + str(type(value)) + ' but is not a valid </xsl:text>
            <xsl:value-of select="$fieldTypeName"/>
            <xsl:text>' ) from exception</xsl:text>

            <!-- provide special error message if SF type provided for MF field 
            <xsl:if test="starts-with($fieldTypeName, 'MF')">
                <xsl:variable name="sfTypeName" select="concat('S',substring($fieldTypeName,2,string-length($fieldTypeName)))"/>
                <xsl:text>
    if isinstance(value, list) and assertValid</xsl:text>
                <xsl:value-of select="$sfTypeName"/>
                <xsl:text>(value):
        # print(flush=True)
        if len(str(value)) > 100:
            ellipsis = ' ...'
        else:
            ellipsis = ''
        raise X3DTypeError(str(value)[:100] + elliipsis + ' has X3D type </xsl:text>
                <xsl:value-of select="$sfTypeName"/>
                <xsl:text> rather than </xsl:text>
                <xsl:value-of select="$fieldTypeName"/>
                <xsl:text>, must be a Python list')</xsl:text>
            </xsl:if>
            -->
            <!-- isinstance(value, bool): # equivalent to ((value == True) or (value == False)): -->

            <!-- <xsl:if test="ends-with($fieldTypeName,'String')">
                        <xsl:text>
    print("debug list commence...")</xsl:text>
                 </xsl:if> -->
            <xsl:text>
    # if _DEBUG: print('...DEBUG... debug value.__class__=' + str(value.__class__) + ', issubclass(value.__class__, _X3DField)=' + str(issubclass(value.__class__, _X3DField)) + ', super(value.__class__)=' + str(super(value.__class__)), flush=True)
    # if _DEBUG: print('value=', value, 'str(value)=', str(value))
    ### if isinstance(value, _X3DField) and not isinstance(value, SF</xsl:text>
            <xsl:value-of select="substring($fieldTypeName,3)"/>
            <xsl:text>) and not isinstance(value, MF</xsl:text>
            <xsl:value-of select="substring($fieldTypeName,3)"/>
            <xsl:text>):
    ###     # print(flush=True)
    ###     if len(str(value)) > 100:
    ###         ellipsis = ' ...'
    ###     else:
    ###         ellipsis = ''
    ###     raise X3DTypeError(str(value)[:100] + ellipsis + ' has type ' + str(type(value)) + ' and is not a </xsl:text>
            <xsl:value-of select="$fieldTypeName"/>
            <xsl:text>')</xsl:text>
            <xsl:text>
    ### if isinstance(value, </xsl:text>
            <xsl:value-of select="$fieldTypeName"/>
            <xsl:text>):
    ###     value = value.value # dereference value from this base type #2a</xsl:text>
                <!-- <xsl:if test="ends-with($fieldTypeName,'String')">
                        <xsl:text>
    ###     print("debug list #2a")</xsl:text>
                    </xsl:if>-->
                    <xsl:choose>
                        <xsl:when test="contains($fieldTypeName, 'Int32')">
                            <xsl:text>
    ### if isinstance(value,str):
    ###     try:
    ###         value = SFInt32(value)
    ###         print('found string for </xsl:text>
                    <xsl:value-of select="$fieldTypeName"/>
                    <xsl:text>, isinstance(value,list)=' + str(isinstance(value,list)),flush=True)
    ###         return True
    ###     except:
    ###     if len(str(value)) > 100:
    ###         ellipsis = ' ...'
    ###     else:
    ###         ellipsis = ''
    ###         raise X3DTypeError(str(value)[:100] + ellipsis + ', type=' + str(type(value)) + ' is not a valid int value for SFInt32')</xsl:text>
                        </xsl:when>
                        <xsl:when test="contains($fieldTypeName,'Double') or contains($fieldTypeName,'Float') or contains($fieldTypeName,'Color') or contains($fieldTypeName,'Rotation') or contains($fieldTypeName,'Vec')">
                            <xsl:text>
    ### if isinstance(value,str):
    ###     value = </xsl:text>
                    <xsl:value-of select="$fieldTypeName"/>
                    <xsl:text>(value)
    ###     print('found string for </xsl:text>
                    <xsl:value-of select="$fieldTypeName"/>
                    <xsl:text>, isinstance(value,list)=' + str(isinstance(value,list)),flush=True)</xsl:text>
                        </xsl:when>
                    </xsl:choose>
            <!-- SF/MF promotion/demotion -->
            <xsl:choose>
                <xsl:when test="starts-with($fieldTypeName, 'SF')">
                    <xsl:text>
    ### elif isinstance(value, MF</xsl:text>
                    <xsl:value-of select="substring($fieldTypeName,3)"/>
                    <xsl:text>) and len(value) == 1:
    ###     value = value.value[0] # dereference value from this MF type #2b</xsl:text>
                    <!-- <xsl:if test="ends-with($fieldTypeName,'String')">
                        <xsl:text>
    ###     print("debug list #2b")</xsl:text>
                    </xsl:if> -->
                    <xsl:choose>
                        <xsl:when test="($fieldTypeName = 'SFString')">
                            <!-- ignore, no additional test performed -->
                        </xsl:when>
                        <xsl:when test="($fieldTypeName = 'SFInt32')">
                            <xsl:text>
    # https://stackoverflow.com/questions/354038/how-do-i-check-if-a-string-is-a-number-float
    ### elif isinstance(value, str):
    ###     try:
    ###         int(value) # checks but does not set value, may raise exception
    ###     except ValueError:
    ###         print('</xsl:text>
            <xsl:value-of select="$fieldTypeName"/>
            <xsl:text> encountered string with illegal value=' + str(value))
    ###         raise X3DTypeError(str(value)[:100] + ellipsis + ', type=' + str(type(value)) + ' is not a valid int value for SFInt32') # pylint:disable=raise-missing-from</xsl:text>
                        </xsl:when>
                        <xsl:when test="not(contains($fieldTypeName, 'Bool')) and not(contains($fieldTypeName, 'String')) and not(contains($fieldTypeName, 'Node'))">
                            <xsl:text>
    # https://stackoverflow.com/questions/354038/how-do-i-check-if-a-string-is-a-number-float
    ### elif isinstance(value, str):
    ###     try:
    ###         float(value) # checks but does not set value, may raise exception
    ###     except ValueError:
    ###         if len(str(value)) > 100:
    ###             ellipsis = ' ...'
    ###         else:
    ###             ellipsis = ''
    ###         print('</xsl:text>
            <xsl:value-of select="$fieldTypeName"/>
            <xsl:text> encountered string with illegal value=' + str(value))
    ###         raise X3DTypeError(str(value)[:100] + ellipsis + ', type=' + str(type(value)) + ' is not a valid float value for </xsl:text>
                        <xsl:value-of select="$fieldTypeName"/>
                        <xsl:text>') # pylint:disable=raise-missing-from</xsl:text>
                        </xsl:when>
                    </xsl:choose>
                </xsl:when>
                <xsl:when test="starts-with($fieldTypeName, 'MF')">
                    <xsl:text>
    ### elif (isinstance(value, SF</xsl:text>
                    <xsl:value-of select="substring($fieldTypeName,3)"/>
                    <xsl:text>)</xsl:text>
                    <xsl:if test="ends-with($fieldTypeName,'String')">
                        <xsl:text> or isinstance(value, str)</xsl:text>
                    </xsl:if>
                    <xsl:text>) and not isinstance(value, list):
        ### value = list(SF</xsl:text>
                    <xsl:value-of select="substring($fieldTypeName,3)"/>
                    <xsl:text>(value).value) # dereference value from this SF type, convert to list #2c</xsl:text>
                </xsl:when>
            </xsl:choose>
            
            <xsl:choose>
                <xsl:when test="($fieldTypeName = 'MFNode')">
                    <xsl:text>
    ### if value and isinstance(value,list):
    ###     for each in value:
    ###         if not isinstance(each, _X3DNode) and not isinstance(each, _X3DStatement):
    ###             print(flush=True)
    ###     if len(str(value)) > 100:
    ###         ellipsis = ' ...'
    ###     else:
    ###         ellipsis = ''
    ###             raise X3DTypeError(str(value)[:100] + ellipsis + ' element ' + str(each) + ', type=' + str(type(each)) + ' is not a valid _X3DNode or _X3DStatement for MFNode')</xsl:text>
                </xsl:when>
                <xsl:otherwise>
            <xsl:text>
    ### if not isinstance(value, </xsl:text>
            <xsl:choose>
                <xsl:when test="($fieldTypeName = 'MFNode')">
                    <xsl:text>_X3DNode) and not isinstance(value, _X3DStatement</xsl:text>
                </xsl:when>
                <xsl:when test="$isList">
                    <xsl:text>list</xsl:text>
                </xsl:when>
                <xsl:when test="$isTuple">
                    <xsl:text>tuple</xsl:text>
                </xsl:when>
                <xsl:otherwise>
                    <xsl:value-of select="$pythonBaseType"/>
                    <xsl:if test="($pythonBaseType = 'float')">
                        <xsl:text>) and not isinstance(value, int</xsl:text>
                    </xsl:if>
                </xsl:otherwise>
            </xsl:choose>
            <xsl:text>):
    ###     print(flush=True)
    ###     if len(str(value)) > 100:
    ###         ellipsis = ' ...'
    ###     else:
    ###         ellipsis = ''
    ###     raise X3DTypeError(str(value)[:100] + ellipsis + ', type=' + str(type(value)) + ' is not a valid </xsl:text>
            <xsl:choose>
                <xsl:when test="($fieldTypeName = 'MFNode')">
                    <xsl:text>_X3DNode or _X3DStatement</xsl:text>
                </xsl:when>
                <xsl:when test="$isList">
                    <xsl:text>Python list</xsl:text>
                    <xsl:if test="($fieldTypeName = 'MFNode')">
                        <xsl:text> of X3D objects</xsl:text>
                    </xsl:if>
                </xsl:when>
                <xsl:when test="$isTuple">
                    <xsl:text>Python tuple</xsl:text>
                </xsl:when>
                <xsl:otherwise>
                    <xsl:value-of select="$pythonBaseType"/>
                    <xsl:text> value</xsl:text>
                </xsl:otherwise>
            </xsl:choose>
            <xsl:choose>
                <xsl:when test="($fieldTypeName = 'SFBool')">
                    <xsl:text> (True or False)</xsl:text>
                </xsl:when>
            </xsl:choose>
            <xsl:text> for </xsl:text>
            <xsl:value-of select="$fieldTypeName"/>
            <xsl:text>')</xsl:text>
            
            <xsl:choose>
                <xsl:when test="($isTuple and not($isList)) or ($isList and not($isTuple))">
                    <xsl:text>
    ### # perform duplicative tests prior to isValid call in order to provide better assertion diagnostics #1</xsl:text>
                    <xsl:if test="($tupleSize > 1)">
                        <xsl:text>
    ### tupleCount = 0</xsl:text>
                    </xsl:if>
                    <xsl:text>
    ### for each in value:</xsl:text>
                    <xsl:if test="($tupleSize > 1)">
                        <xsl:text>
    ###     tupleCount += 1</xsl:text>
                    </xsl:if>
                    <xsl:text>
    ###     while isinstance(each, list) and len(each) == 1:
    ###         each = each[0] # dereference
    ###     if isinstance(each, SF</xsl:text>
                    <xsl:value-of select="substring($fieldTypeName,3)"/>
                    <xsl:text>):
    ###         each = each.value # dereference
    ###     if not isinstance(each, </xsl:text>
                    <xsl:value-of select="$pythonBaseType"/>
                    <xsl:if test="($pythonBaseType = 'float')">
                        <xsl:text>) and not isinstance(each, int</xsl:text>
                    </xsl:if>
                    <xsl:text>):
    ###         # print(flush=True)
    ###         raise X3DTypeError('</xsl:text>
                    <xsl:value-of select="$fieldTypeName"/>
                    <xsl:text> list has contained value=' + str(each) + ' with type=' + str(type(each)) + ' which is not a valid </xsl:text>
                    <xsl:value-of select="$pythonBaseType"/>
                    <xsl:text>')</xsl:text>
                    <!-- SF range checks -->
                    <xsl:choose>
                        <xsl:when test="starts-with($fieldTypeName, 'SFColor')">
                            <xsl:text disable-output-escaping="yes"><![CDATA[
    ###     if (each < 0) or (each > 1):
    ###         # print(flush=True)
    ###         if len(str(value)) > 100:
    ###             ellipsis = ' ...'
    ###         else:
    ###             ellipsis = ''
    ###         raise X3DTypeError(']]></xsl:text>
                            <xsl:value-of select="$fieldTypeName"/>
                            <xsl:text>' + str(value)[:100] + ellipsis + ' has value ' + str(each) + ' with type=' + str(type(value)) + ' is  out of range [0..1] and is not a valid </xsl:text>
                            <xsl:value-of select="$fieldTypeName"/>
                            <xsl:text>')</xsl:text>
                        </xsl:when>
                    </xsl:choose>
                    <xsl:if test="($tupleSize > 1)">
                        <!-- tupleSize checks -->
                        <xsl:text>
    ### if tupleCount != </xsl:text>
                        <xsl:value-of select="$tupleSize"/>
                        <xsl:text>:
    ###     # print(flush=True)
    ###     if len(str(value)) > 100:
    ###         ellipsis = ' ...'
    ###     else:
    ###         ellipsis = ''
    ###     raise X3DTypeError('</xsl:text>
                        <xsl:value-of select="$fieldTypeName"/>
                        <xsl:text> ' + str(value)[:100] + ellipsis + ', type=' + str(type(value)) + '</xsl:text>
                        <xsl:text> has ' + str(tupleCount) + ' elements instead of </xsl:text>
                        <xsl:value-of select="$tupleSize"/>
                        <xsl:text>')</xsl:text>
                    </xsl:if>
                </xsl:when>
                <xsl:when test="$isTuple and $isList">
                    <xsl:text>
    # perform duplicative tests prior to isValid call in order to provide better assertion diagnostics #2
    ### if isinstance(value, list):
    ###     index = 0
    ###     for each in value:
    ###         if len(each) % </xsl:text>
                            <xsl:value-of select="$fieldTypeName"/>
                            <xsl:text>().TUPLE_SIZE()  != 0:
                # print(flush=True)
    ###         if len(str(value)) > 100:
    ###             ellipsis = ' ...'
    ###         else:
    ###             ellipsis = ''
    ###         raise X3DValueError('</xsl:text>
                    <xsl:value-of select="$fieldTypeName"/>
                    <xsl:text> tuple ' + str(each) + ' has length ' + str(len(each)) + ' which is not a multiple of </xsl:text>
                    <xsl:value-of select="$fieldTypeName"/>
                    <xsl:text>().TUPLE_SIZE() =' + str(</xsl:text>
                    <xsl:value-of select="$fieldTypeName"/>
                    <xsl:text>().TUPLE_SIZE() ) + ' for value=' + str(value)[:100] + ellipsis)
#            if not isinstance(each, (tuple, SF</xsl:text><!-- SF corresponding to this MF type -->
                <xsl:value-of select="substring($fieldTypeName,3)"/>
                <xsl:text>)):
#                # print(flush=True)
#                raise X3DTypeError('</xsl:text>
                    <xsl:value-of select="$fieldTypeName"/>
                    <xsl:text> element #' + str(index) + ' with value ' + str(each) + ', type=' + str(type(each)) + ' is not a valid tuple')
        ###     index += 1
        ###     if isinstance(each, tuple):
        ###         for element in each:
        ###             if not isinstance(element, </xsl:text>
                    <xsl:value-of select="$pythonBaseType"/>
                    <xsl:if test="($pythonBaseType = 'float')">
                        <xsl:text>) and not isinstance(element, int</xsl:text>
                    </xsl:if>
                    <xsl:text>):
        ###                 # print(flush=True)
        ###                 raise X3DTypeError('</xsl:text>
                    <xsl:value-of select="$fieldTypeName"/>
                    <xsl:text> element #' + str(index) + ' tuple ' + str(each) + ' has value=' + str(element) + ', type=' + str(type(element)) + ' that is not a valid </xsl:text>
                    <xsl:value-of select="$pythonBaseType"/>
                    <xsl:text>')</xsl:text>
                    <!-- MF range checks -->
                    <xsl:choose>
                        <xsl:when test="starts-with($fieldTypeName, 'MFColor')">
                            <xsl:text disable-output-escaping="yes"><![CDATA[
        ###             if (element < 0) or (element > 1):
        ###                 # print(flush=True)
        ###                 if len(str(value)) > 100:
        ###                     ellipsis = ' ...'
        ###                  else:
        ###                     ellipsis = ''
        ###                 raise X3DTypeError(']]></xsl:text>
                            <xsl:value-of select="$fieldTypeName"/>
                            <xsl:text>' + str(value)[:100] + ellipsis + ' has value ' + str(element) + ' with type=' + str(type(value)) + ' out of range [0..1] and is not a valid </xsl:text>
                            <xsl:value-of select="$fieldTypeName"/>
                            <xsl:text>')</xsl:text>
                        </xsl:when>
                    </xsl:choose>
                </xsl:when>
            </xsl:choose>
            <xsl:choose>
                <xsl:when test="contains($fieldTypeName, 'Color')">
                    <xsl:text>
</xsl:text>
        ###             <xsl:text>    assertZeroToOne('</xsl:text>
                    <xsl:value-of select="$fieldTypeName"/>
                    <xsl:text>', value)</xsl:text>
                </xsl:when>
            </xsl:choose>

                </xsl:otherwise>
            </xsl:choose>

            <xsl:text>
    ### if not isValid</xsl:text>
            <xsl:value-of select="$fieldTypeName"/>
            <xsl:text>(value):
    ###     # print(flush=True)</xsl:text>
            <xsl:if test="($fieldTypeName = 'SFImage')">
                <xsl:text disable-output-escaping="yes"><![CDATA[
    ###     diagnostic = ''
    ###     if len(value) > 0: # SFImage list length checks
    ###         if 0 < len(value) < 3:
    ###             diagnostic = 'SFImage list must start with width, height and number of components (0..4)'
    ###         else:
    ###             width = value[0]
    ###             height = value[1]
    ###             numberComponents = value[2]
    ###             diagnostic = ' array length of ' + str(len(value)) + ' does not equal (width=' + str(width)+ ' * height=' + str(height)+ ') + 3) = ' + str(width * height + 3)]]></xsl:text>
            </xsl:if>
            <xsl:text>
    ###     if len(str(value)) > 100:
    ###         ellipsis = ' ...'
    ###     else:
    ###         ellipsis = ''
    ###     raise X3DTypeError(str(value)[:100] + ellipsis + ', type=' + str(type(value)) + ' is not a valid </xsl:text>
            <xsl:choose>
                <xsl:when test="($fieldTypeName = 'MFNode')">
                    <xsl:text>_X3DNode or _X3DStatement</xsl:text>
                </xsl:when>
                <xsl:when test="$isList">
                    <xsl:text>Python list</xsl:text>
                    <xsl:if test="($fieldTypeName = 'MFNode')">
                        <xsl:text> of X3D objects</xsl:text>
                    </xsl:if>
                </xsl:when>
                <xsl:when test="$isTuple">
                    <xsl:text>Python tuple</xsl:text>
                </xsl:when>
                <xsl:otherwise>
                    <xsl:text>Python </xsl:text>
                    <xsl:value-of select="$pythonBaseType"/>
                    <xsl:text> value</xsl:text>
                </xsl:otherwise>
            </xsl:choose>
            <xsl:choose>
                <xsl:when test="($fieldTypeName = 'SFBool')">
                    <xsl:text> (True or False)</xsl:text>
                </xsl:when>
            </xsl:choose>
            <xsl:text> for </xsl:text>
            <xsl:value-of select="$fieldTypeName"/>
            <xsl:text>'</xsl:text>
            <xsl:if test="($fieldTypeName = 'SFImage')">
                <xsl:text> + diagnostic</xsl:text>
            </xsl:if>
            <xsl:text>)
    ### return True
</xsl:text>

        </xsl:for-each>
        <xsl:text>&#10;</xsl:text>
        
        <xsl:text>
def isValidX3dNMTOKEN(value):
    """
    Utility function to determine type validity of a NMTOKEN value that meets X3D naming conventions.
    """
    if value is None or len(value) == 0:
        return True
    if re.fullmatch(SFString().REGEX_NMTOKEN(),str(value)) is None:
        print('* regex mismatch SFString().REGEX_PYTHON(),' + str(value) + ')')
        return False
    try:
        SFString(value)
        return True
    except ValueError: # pylint:disable=raise-missing-from
        print('isValidX3dNMTOKEN checks failed for an illegal SFString value=' + str(value) + '\'')
        return False

def assertValidNMTOKEN(value,fieldName=None):
    """
    Utility function to assert type validity of a NMTOKEN value that meets X3D naming conventions, otherwise raise X3DTypeError with diagnostic message.
    """
    if not isValidX3dNMTOKEN(value):
        # https://stackoverflow.com/questions/66995878/consider-explicitly-re-raising-using-the-from-keyword-pylint-suggestion
        print(flush=True)
        if fieldName:
            identification = str(fieldName) + '=' + str(value)[:150]
        else:
            identification = str(value)[:150]
        if "." in value:
            explanation = ' (likely due to contained "." character, which does not translate correctly in VRML/ClassicVRML ROUTE statements)'
        else:
            explanation = ''
        if "_" in value:
            explanation +=' (likely due to contained "-" hyphen character, which translates into a minus sign in Python source)'
        raise X3DTypeError(identification + ' has type ' + str(type(value)) + ' but is not a valid NMTOKEN that meets naming conventions in X3D Scene Authoring Hints https://www.web3d.org/x3d/content/examples/X3dSceneAuthoringHints.html#NamingConventions' + explanation)
    return True

def assertValidFieldInitializationValue(name, fieldType, value, parent=''):
    """
    Utility function to assert fieldType validity of a field initialization value, otherwise raise X3DTypeError with diagnostic message.
    """
    if len(str(value)) > 100:
        ellipsis = ' ...'
    else:
        ellipsis = ''
    # if _DEBUG: print('...DEBUG... assertValidFieldInitializationValue name=' + name + ', fieldType=' + str(fieldType) + ', value=' + str(value)[:100] + ellipsis + ', parent=' + parent, flush=True)
    # note that ExternProtoDeclare field definitions do not have any value
    if name is None:
        print('* assertValidFieldInitializationValue improper invocation: name=' + name + ', fieldType=' + str(fieldType) + ', value=' + str(value)[:100] + ellipsis + ', parent=' + parent + ', ignored', flush=True)
        return None # ignore
    if value is None or (not(fieldType == bool) and not value):
        return None # ignore
    if fieldType == 'SFString':
        assertValidSFString(value)
    elif fieldType == 'MFString':
        assertValidMFString(value)
    elif (fieldType == 'SFBool') or (fieldType == bool) or isinstance(value, bool):
        assertValidSFBool(value)
    elif fieldType == 'MFBool':
        assertValidMFBool(value)
    elif (fieldType == 'SFInt32') or (fieldType == int) or isinstance(value, int):
        assertValidSFInt32(value)
    elif fieldType == 'MFInt32':
        assertValidMFInt32(value)
    elif (fieldType == 'SFFloat') or (fieldType == float) or isinstance(value, float):
        assertValidSFFloat(value)
    elif fieldType == 'MFFloat':
        assertValidMFFloat(value)
    elif fieldType == 'SFDouble':
        assertValidSFDouble(value)
    elif fieldType == 'MFDouble':
        assertValidMFDouble(value)
    elif fieldType == 'SFTime':
        assertValidSFTime(value)
    elif fieldType == 'MFTime':
        assertValidMFTime(value)
    elif fieldType == 'SFColor':
        assertValidSFColor(value)
    elif fieldType == 'MFColorRGBA':
        assertValidMFColorRGBA(value)
    elif fieldType == 'SFRotation':
        assertValidSFRotation(value)
    elif fieldType == 'MFRotation':
        assertValidMFRotation(value)
    elif fieldType == 'SFImage':
        assertValidSFImage(value)
    elif fieldType == 'MFImage':
        assertValidMFImage(value)
    elif fieldType == 'SFNode':
        assertValidSFNode(value)
    elif fieldType == 'MFNode':
        assertValidMFNode(value)
    elif fieldType == 'SFVec2f':
        assertValidSFVec2f(value)
    elif fieldType == 'MFVec2f':
        assertValidMFVec2f(value)
    elif fieldType == 'SFVec3f':
        assertValidSFVec3f(value)
    elif fieldType == 'MFVec3f':
        assertValidMFVec3f(value)
    elif fieldType == 'SFVec4f':
        assertValidSFVec4f(value)
    elif fieldType == 'MFVec4f':
        assertValidMFVec4f(value)
    elif fieldType == 'SFVec2d':
        assertValidSFVec2d(value)
    elif fieldType == 'MFVec2d':
        assertValidMFVec2d(value)
    elif fieldType == 'SFVec3d':
        assertValidSFVec3d(value)
    elif fieldType == 'MFVec3d':
        assertValidMFVec3d(value)
    elif fieldType == 'SFVec4d':
        assertValidSFVec4d(value)
    elif fieldType == 'MFVec4d':
        assertValidMFVec4d(value)
    elif fieldType == 'SFMatrix3d':
        assertValidSFMatrix3f(value)
    elif fieldType == 'MFMatrix3f':
        assertValidMFMatrix3f(value)
    elif fieldType == 'SFMatrix4f':
        assertValidSFMatrix4f(value)
    elif fieldType == 'MFMatrix4f':
        assertValidMFMatrix4f(value)
    elif fieldType == 'SFMatrix3d':
        assertValidSFMatrix3d(value)
    elif fieldType == 'MFMatrix3d':
        assertValidMFMatrix3d(value)
    elif fieldType == 'SFMatrix4d':
        assertValidSFMatrix4d(value)
    elif fieldType == 'MFMatrix4d':
        assertValidMFMatrix4d(value)
    elif (fieldType == str)   or isinstance(value, str):
        assertValidSFString(value)
    elif str(parent) == 'fieldValue':
        return True
    elif (fieldType == list) or isinstance(value, list):
        try:
            if isinstance(value[0], tuple):
                if len(str(value)) > 100:
                    ellipsis = ' ...'
                else:
                    ellipsis = ''
                print('*** assertValidFieldInitializationValue TODO validate list fieldType: name=' + name + ', passed fieldType=' + str(fieldType) + ', fieldType(value)=' + str(fieldType(value)) + ', value=' + str(value)[:100] + ellipsis + ', parent=' + parent, flush=True) # pylint: disable=used-before-assignment
                return True
            initialListItemType = fieldType(value[0])
            # https://stackoverflow.com/questions/522563/accessing-the-index-in-for-loops/28072982#28072982
            # https://stackoverflow.com/questions/1952464/in-python-how-do-i-determine-if-an-object-is-iterable
            for index, each in enumerate(value):
                assertValidFieldInitializationValue(name + '[' + str(index) + ']', initialListItemType, each, parent)
            return True
        except TypeError as error:
            print(error)
            raise X3DTypeError('assertValidFieldInitializationValue(' + name + ', ' + fieldType + ', ' + value + ', parent=' + parent)
    elif (fieldType == tuple) or isinstance(value, tuple):
        if len(str(value)) > 100:
            ellipsis = ' ...'
        else:
            ellipsis = ''
        print('*** assertValidFieldInitializationValue TODO validate tuple fieldType: name=' + name + ', passed fieldType=' + str(fieldType) + ', fieldType(value)=' + str(fieldType(value)) + ', value=' + str(value)[:100] + ellipsis + ', parent=' + parent, flush=True) # pylint: disable=used-before-assignment
        return True
#       initialListItemType = fieldType(value[0])
#       for index, each in enumerate(value):
#           assertValidFieldInitializationValue(name + '[' + str(index) + '], fieldType(each)', each, parent)
    else:
        if len(str(value)) > 100:
            ellipsis = ' ...'
        else:
            ellipsis = ''
        print('*** assertValidFieldInitializationValue unknown fieldType: name=' + name + ', passed fieldType=' + str(fieldType) + ', fieldType(value)=' + str(fieldType(value)) + ', value=' + str(value)[:100] + ellipsis + ', parent=' + parent, flush=True) # pylint: disable=used-before-assignment
        return False
    return True</xsl:text>
        <xsl:text>&#10;</xsl:text>
        <!-- TODO raise X3DTypeError once fieldType checks are thorough and working -->
        
        <!-- https://stackoverflow.com/questions/4202538/escape-special-characters-in-a-python-string -->
        <xsl:text>def escapeOutputTextString(message):
    """ takes unescaped input message and produces escaped version for X3D """
    if message is None:
        return ""
    escapedMessage = message
    re.sub(r'([\"])',    r'\\\1', escapedMessage) # 'it\'s "this"')  # it's \"this\"
    re.sub(r'([\\])',    r'\\\1', escapedMessage) # escape backslashes
#   re.sub(r"([\'])",    r'\\\1', escapedMessage) # 'it\'s "this"')  # it\'s "this"
#   re.sub(r'([\" \'])', r'\\\1', escapedMessage) # 'it\'s "this"')  # it\'s\ \"this\"
    return escapedMessage
</xsl:text>
        <xsl:text>&#10;</xsl:text>

    </xsl:template>

    <!-- ===================================================== -->
    
    <!-- create python definitions for each X3D field type -->
    <xsl:template match="FieldType">
        
        <xsl:variable name="fieldTypeName" select="@type"/>
        <xsl:variable name="pythonBaseType">
            <xsl:call-template name="pythonBaseType">
                <xsl:with-param name="x3dFieldType" select="$fieldTypeName"/>
            </xsl:call-template>
        </xsl:variable>
        <xsl:variable name="tupleSize" select="@tupleSize"/>
        <xsl:variable name="isTuple"         select="(number($tupleSize) > 1)"/>
        <xsl:variable name="isList"          select="starts-with($fieldTypeName,'MF') or ($fieldTypeName = 'SFImage')"/>
        <xsl:variable name="hasEmptyDefault" select="(string-length(@defaultValue) = 0)"/>
        <xsl:variable name="annotation">
            <xsl:choose>
                <xsl:when test="contains($fieldTypeName, 'FBool')">
                    <xsl:text>Python Boolean values are capitalized as True or False. </xsl:text>
                    <xsl:value-of select="InterfaceDefinition/@appinfo"/>
                </xsl:when>
                <xsl:otherwise>
                    <xsl:value-of select="InterfaceDefinition/@appinfo"/>
                </xsl:otherwise>
            </xsl:choose>
        </xsl:variable>
        <xsl:variable name="tupleSize">
            <xsl:call-template name="tupleSize">
                <xsl:with-param name="x3dType" select="@type"/>
            </xsl:call-template>
        </xsl:variable>

        <xsl:text>class </xsl:text>
        <xsl:value-of select="$fieldTypeName"/>
        <xsl:choose>
            <xsl:when test="starts-with($fieldTypeName,'SF')">
                <xsl:text>(_X3DField)</xsl:text>
            </xsl:when>
            <xsl:when test="starts-with($fieldTypeName,'MF')">
                <xsl:text>(_X3DArrayField)</xsl:text>
            </xsl:when>
            <xsl:otherwise>
                <xsl:message>
                    <xsl:text>*** FieldType definitions, erroneous $fieldTypeName=</xsl:text>
                    <xsl:value-of select="$fieldTypeName"/>
                </xsl:message>
            </xsl:otherwise>
        </xsl:choose>
        <xsl:text>:</xsl:text>
        
        <!-- Python docstring -->
        <xsl:if test="(string-length(normalize-space($annotation)) > 0)">
            <xsl:text>
    """
    </xsl:text>
        <xsl:text>Field type </xsl:text>
            <xsl:value-of select="$annotation"/>
            <xsl:text>
    """</xsl:text>
        </xsl:if>

        <!-- https://stackoverflow.com/questions/2682745/how-do-i-create-a-constant-in-python -->
        <xsl:text>
    # immutable constant functions have getter but no setter - - - - - - - - - -
    @classmethod
    def NAME(cls):
        """ Name of this X3D Field class: </xsl:text>
        <xsl:value-of select="InterfaceDefinition/@specificationUrl"/>
        <xsl:text> """
        return '</xsl:text>
        <xsl:value-of select="$fieldTypeName"/>
        <xsl:text>'</xsl:text>
        
        <!-- TODO is there a suggested name or form for documentation url? -->
        <xsl:text>
    @classmethod
    def SPECIFICATION_URL(cls):
        """ Extensible 3D (X3D) Graphics International Standard governs the functional architecture for all file formats and programming languages. </xsl:text>
        <xsl:value-of select="InterfaceDefinition/@specificationUrl"/>
        <xsl:text> """
        return '</xsl:text>
        <xsl:value-of select="InterfaceDefinition/@specificationUrl"/>
        <xsl:text>'
    @classmethod
    def TOOLTIP_URL(cls):
        """ X3D Tooltips provide authoring tips, hints and warnings for each node and field in X3D. </xsl:text>
        <xsl:text>https://www.web3d.org/x3d/tooltips/X3dTooltips.html#</xsl:text>
        <xsl:value-of select="$fieldTypeName"/>
        <xsl:text>"""
        return 'https://www.web3d.org/x3d/tooltips/X3dTooltips.html#</xsl:text>
        <xsl:value-of select="$fieldTypeName"/>
        <xsl:text>'</xsl:text>
    
        <xsl:text>
    @classmethod
    def DEFAULT_VALUE(cls):
        """ Default value defined for this data type by the X3D Specification</xsl:text>
        <xsl:choose>
          <xsl:when test="(string-length(@defaultValue) > 0)">
            <xsl:text>: </xsl:text>
            <xsl:value-of select="@defaultValue"/>
          </xsl:when>
          <xsl:otherwise>
            <xsl:text>: (empty) </xsl:text>
          </xsl:otherwise>
        </xsl:choose>
        <xsl:text> """
        return </xsl:text>
        <xsl:variable name="defaultValue">
            <xsl:call-template name="pythonValue">
                <xsl:with-param name="x3dValue" select="@defaultValue"/>
                <xsl:with-param name="x3dType" select="$fieldTypeName"/>
            </xsl:call-template>
        </xsl:variable>
        <xsl:choose>
            <xsl:when test="starts-with($fieldTypeName,'MF')">
                <xsl:text>[] # use empty list object, don't keep resetting a mutable python DEFAULT_VALUE</xsl:text>
            </xsl:when>
            <xsl:otherwise>
                <xsl:value-of select="$defaultValue"/>
            </xsl:otherwise>
        </xsl:choose>

        <!-- few special declarations or functions are needed, since they are essentially built into python already for each of the sequence types -->
        <xsl:choose>
            <xsl:when test="($fieldTypeName = 'SFNode')">
                <xsl:text>
    @classmethod
    def FIELD_DECLARATIONS(cls):
        """ Field declarations provided for class SFNode include: name, defaultValue, type, accessType, inheritedFrom """
        return [('value', 'None', FieldType.SFNode, AccessType.inputOutput, 'SFNode')]</xsl:text>
            </xsl:when>
            <xsl:when test="($fieldTypeName = 'MFNode')">
                <xsl:text>
    @classmethod
    def FIELD_DECLARATIONS(cls):
        """ Field declarations provided for class MFNode include: name, defaultValue, type, accessType, inheritedFrom """
        return [('value', None, FieldType.MFNode, AccessType.inputOutput, 'MFNode')]</xsl:text>
            </xsl:when>
            <xsl:otherwise>
            </xsl:otherwise>
        </xsl:choose>
        
        <xsl:text>
    @classmethod
    def ARRAY_TYPE(cls):
        """ Whether or not this field class is array based: </xsl:text>
          <xsl:value-of select="@isArray"/>
        <xsl:text>. """
        return </xsl:text>
        <xsl:call-template name="pythonValue">
            <xsl:with-param name="x3dValue" select="@isArray"/>
            <xsl:with-param name="x3dType">
                <xsl:text>SFBool</xsl:text>
            </xsl:with-param>
        </xsl:call-template>
        <xsl:text>
    @classmethod
    def TUPLE_SIZE(cls):
        """ How many values make up each data tuple: </xsl:text>
          <xsl:value-of select="@tupleSize"/>
        <xsl:text> """
        return </xsl:text>
        <xsl:call-template name="pythonValue">
            <xsl:with-param name="x3dValue" select="@tupleSize"/>
            <xsl:with-param name="x3dType">
                <xsl:text>SFBool</xsl:text>
            </xsl:with-param>
        </xsl:call-template>
        
        <xsl:variable name="regexPrefix">
            <xsl:choose>
                <xsl:when test="contains($fieldTypeName,'Node')">
                    <!-- no change -->
                </xsl:when>
                <xsl:when test="starts-with($fieldTypeName,'MFVec') or ($fieldTypeName = 'MFRotation') or starts-with($fieldTypeName,'MFColor')">
                    <xsl:text>\s*\[?\s*(\s*\(?</xsl:text><!-- prepend python list bracket and tuple parenthesis -->
                </xsl:when>
                <xsl:when test="starts-with($fieldTypeName,'SFVec') or ($fieldTypeName = 'SFRotation') or starts-with($fieldTypeName,'SFColor')">
                    <xsl:text>\s*\(</xsl:text><!-- prepend python tuple parenthesis -->
                </xsl:when>
                <xsl:when test="starts-with($fieldTypeName,'MF')">
                    <xsl:text>\s*\[?</xsl:text><!-- prepend python list bracket -->
                </xsl:when>
            </xsl:choose>
        </xsl:variable>
        <xsl:variable name="regexSuffix">
            <xsl:choose>
                <xsl:when test="contains($fieldTypeName,'Node')">
                    <!-- no change -->
                </xsl:when>
                <xsl:when test="contains($fieldTypeName,'MFVec') or ($fieldTypeName = 'MFRotation') or starts-with($fieldTypeName,'MFColor')">
                    <xsl:text>\)?\s*\,?)*\s*\]?\s*</xsl:text><!-- append python tuple parenthesis and list bracket -->
                </xsl:when>
                <xsl:when test="contains($fieldTypeName,'SFVec') or ($fieldTypeName = 'SFRotation') or starts-with($fieldTypeName,'SFColor')">
                    <xsl:text>\)\s*</xsl:text><!-- append python tuple parenthesis -->
                </xsl:when>
                <xsl:when test="starts-with($fieldTypeName,'MF')">
                    <xsl:text>\]?\s*</xsl:text><!-- append python list bracket -->
                </xsl:when>
            </xsl:choose>
        </xsl:variable>
        <xsl:variable name="regexModified.1">
            <xsl:choose>
                <xsl:when test="contains($fieldTypeName,'Node')">
                    <!-- no change -->
                </xsl:when>
                <xsl:when test="contains(@regex,'?)\s+){')">
                    <xsl:value-of select="substring-before(@regex,'?)\s+){')"/>
                    <xsl:text>?)\s*</xsl:text>
                    <xsl:text>\,?\s*</xsl:text><!-- insertion to allow intervening commas -->
                    <xsl:text>){</xsl:text>
                    <xsl:value-of select="substring-after (@regex,'?)\s+){')"/>
                </xsl:when>
                <xsl:when test="contains(@regex,'?)\s+){')">
                    <xsl:value-of select="substring-before(@regex,'?)\s+){')"/>
                    <xsl:text>?)\s*</xsl:text>
                    <xsl:text>\,?\s*</xsl:text><!-- insertion to allow intervening commas -->
                    <xsl:text>){</xsl:text>
                    <xsl:value-of select="substring-after (@regex,'?)\s+){')"/>
                </xsl:when>
                <xsl:otherwise>
                    <xsl:value-of select="@regex"/>
                </xsl:otherwise>
            </xsl:choose>
        </xsl:variable>
        <xsl:variable name="regexModified">
            <xsl:choose>
                <xsl:when test="contains($fieldTypeName,'Node')">
                    <!-- no change -->
                </xsl:when>
                <!--
                <xsl:when test="contains(regexModified,'?)\s+){')">
                    <xsl:value-of select="substring-before(regexModified,'?)\s+){')"/>
                    <xsl:text>?)\s*</xsl:text>
                    <xsl:text>\,?\s*</xsl:text>< ! - - insertion to allow intervening commas - - >
                    <xsl:text>){</xsl:text>
                    <xsl:value-of select="substring-after (regexModified,'?)\s+){')"/>
                </xsl:when>
                -->
                <xsl:otherwise>
                    <xsl:value-of select="$regexModified.1"/>
                </xsl:otherwise>
            </xsl:choose>
        </xsl:variable>
        <xsl:text>
    @classmethod
    def REGEX_PYTHON(cls):
        """ Regular expression (regex) for validating Python values, for more information see https://www.web3d.org/specifications/X3dRegularExpressions.html</xsl:text>
        <xsl:text>#</xsl:text>
        <xsl:value-of select="$fieldTypeName"/>
        <xsl:text> """
        return r'</xsl:text> <!-- "raw" python string, unescaped -->
        <xsl:value-of select="$regexPrefix"/>
        <xsl:choose>
            <xsl:when test="contains(@regex,'true|false')">
                <xsl:value-of select="substring-before(@regex,'true|false')"/>
                <xsl:text>True|False</xsl:text>
                <xsl:value-of select="substring-after (@regex,'true|false')"/>
                <xsl:value-of select="$regexSuffix"/>
                <xsl:text>'</xsl:text>
                <!-- https://peps.python.org/pep-0008/#inline-comments -->
                <xsl:text>  # (less than fully strict Python: allows lower-case strings true, false)</xsl:text>
            </xsl:when>
            <xsl:otherwise>
                <xsl:value-of select="$regexModified"/>
                <xsl:value-of select="$regexSuffix"/>
                <xsl:text>'</xsl:text>
            </xsl:otherwise>
        </xsl:choose>
        <xsl:text>
    @classmethod
    def REGEX_XML(cls):
        """ Regular expression (regex) for validating XML values, for more information see https://www.web3d.org/specifications/X3dRegularExpressions.html</xsl:text>
        <xsl:text>#</xsl:text>
        <xsl:value-of select="$fieldTypeName"/>
        <xsl:text> """
        return r'</xsl:text> <!-- "raw" python string, unescaped -->
        <xsl:value-of select="@regex"/>
        <xsl:text>'</xsl:text>
        <xsl:if test="($fieldTypeName = 'SFString')">
             <xsl:text disable-output-escaping="yes"><![CDATA[
    @classmethod
    def REGEX_NMTOKEN(cls):
        """ Regular expression (regex) for validating XML NMTOKEN values, with further restrictions for X3D:
            no special characters except underscore for best interoperability.
            This regex also permits hyphen characters since that is a common occurrence when performing conversions.
            For more information see https://www.web3d.org/specifications/X3dRegularExpressions.html#NMTOKEN """
        return r'([a-zA-Z]|_)([0-9a-zA-Z]|_|\-)*']]></xsl:text> <!-- "raw" python string, unescaped -->
        <!-- [^d\s"'/<=>][\s"'/<=>] from Mastering Regular Expressions pp. 446-447 -->
        </xsl:if>

        <xsl:text>
    # - - - - - - - - - -
    def __init__(self, value1=</xsl:text>
        <xsl:choose>
            <xsl:when test="(@type = 'SFVec2f') or (@type = 'SFVec2d') or ($tupleSize = 2)">
                <xsl:text>None,value2=None</xsl:text>
                <xsl:text>):</xsl:text>
            </xsl:when>
            <xsl:when test="(@type = 'SFVec3f') or (@type = 'SFVec3d') or (@type = 'SFColor') or ($tupleSize = 3)">
                <xsl:text>None,value2=None,value3=None</xsl:text>
                <xsl:text>):</xsl:text>
            </xsl:when>
            <xsl:when test="(@type = 'SFVec4f') or (@type = 'SFVec4d') or (@type = 'SFColorRGBA') or (@type = 'SFRotation') or (@type = 'SFQuaternion') or ($tupleSize = 4)">
                <xsl:text>None,value2=None,value3=None,value4=None</xsl:text>
                <xsl:text>):</xsl:text>
            </xsl:when>
            <!-- watch out for initializing with [] -->
            <!-- https://stackoverflow.com/questions/9526465/best-practice-for-setting-the-default-value-of-a-parameter-thats-supposed-to-be -->
            <xsl:when test="($defaultValue = '[]')">
                <xsl:text>None</xsl:text>
                <xsl:text>):</xsl:text>
            </xsl:when>
            <xsl:otherwise>
                <xsl:value-of select="$defaultValue"/>
                <xsl:text>):</xsl:text>
                <xsl:if test="starts-with($defaultValue,'[')">
                    <xsl:text> # pylint: disable=dangerous-default-value</xsl:text>
                </xsl:if>
            </xsl:otherwise>
        </xsl:choose>

        <!-- convenience debug statement for testing x3d.py -->
        <xsl:text>
        # print('*** </xsl:text><xsl:value-of select="$fieldTypeName"/><xsl:text> __init__ value1=' + str(value1),</xsl:text>
        <xsl:choose>
            <xsl:when test="(@type = 'SFVec2f') or (@type = 'SFVec2d') or ($tupleSize = 2)">
                <xsl:text> 'value2=' + str(value2),</xsl:text>
            </xsl:when>
            <xsl:when test="(@type = 'SFVec3f') or (@type = 'SFVec3d') or (@type = 'SFColor') or ($tupleSize = 3)">
                <xsl:text> 'value2=' + str(value2), 'value3=' + str(value3),</xsl:text>
            </xsl:when>
            <xsl:when test="(@type = 'SFVec4f') or (@type = 'SFVec4d') or (@type = 'SFColorRGBA') or (@type = 'SFRotation') or (@type = 'SFQuaternion') or ($tupleSize = 4)">
                <xsl:text> 'value2=' + str(value2), 'value3=' + str(value3), 'value4=' + str(value4),</xsl:text>
            </xsl:when>
        </xsl:choose>
        <xsl:text> 'type=' + str(type(value1))) # debug</xsl:text>
        
        <!-- watch out for initializing with [] -->
        <!-- https://stackoverflow.com/questions/9526465/best-practice-for-setting-the-default-value-of-a-parameter-thats-supposed-to-be -->
        <!--
        -->
        <xsl:if test="(@type = 'SFBool') or (@type = 'MFBool')">
            <xsl:text>
        value  = fixBoolean(value1)
        if not isinstance(value,list):
            value = [value]</xsl:text>
        </xsl:if>
        <xsl:if test="(@type = 'SFInt32') or (@type = 'SFDouble') or (@type = 'SFFloat') or (@type = 'SFTime')">
            <xsl:text>
        if value1 is None:
            value1 = self.DEFAULT_VALUE()</xsl:text>
            <xsl:if test="not(@type = 'SFInt32')">
                <!-- python integers cannot hold nan; nan is float type -->
                <xsl:text>
        if isinstance(value1,float) and math.isnan(value1):
            raise X3DValueError("</xsl:text>
            <xsl:value-of select="@type"/>
            <xsl:text> value1=" + str(value1) + ", found illegal Not A Number (math.nan)")
        value = value1</xsl:text>
            </xsl:if>
        </xsl:if>
        <xsl:if test="(@type = 'SFString') or (@type = 'SFNode') or (@type = 'MFNode') or contains(@type,'Matrix')">
            <xsl:text>
        if value1 is None:
            value1 = self.DEFAULT_VALUE()
        value = value1</xsl:text>
        </xsl:if>
        <xsl:if test="(@type = 'SFImage')">
            <xsl:text disable-output-escaping="yes"><![CDATA[
        if isinstance(value1, list) and (len(value1) < 3):
            raise X3DValueError("SFImage value " + value1 + " list length is shorter than 3")
        # TODO check that values are OK in SFImage list (can be a hodgepodge of integer and hexadecimal values)
        value = value1]]></xsl:text>
        </xsl:if>
            
        <xsl:choose>
            <xsl:when test="(@type = 'SFInt32')">
                <xsl:text>
        if isinstance(value1,SFInt32):
            value1 = value1.value
        try:
            int(value1) # attempt conversion
        except ValueError:
            raise X3DValueError("</xsl:text><xsl:value-of select="@type"/><xsl:text> illegal integer value, value1=" + value1) # pylint:disable=raise-missing-from
        if value1 is not None:
            value = int(value1) # possibly converting str
        else:
            value = None</xsl:text>
            </xsl:when>
            <xsl:when test="(@type = 'SFDouble') or (@type = 'SFFloat') or (@type = 'SFTime')">
                <xsl:text>
        if isinstance(value1,(SFDouble,SFFloat,SFTime)):
            value1 = value1.value
        try:
            float(value1) # attempt conversion
            if isinstance(value1,float) and math.isnan(value1):
                raise X3DValueError("</xsl:text>
                <xsl:value-of select="@type"/>
                <xsl:text> value1=" + str(value1) + ", found illegal Not A Number (math.nan)")
        except ValueError:
            raise X3DValueError("</xsl:text><xsl:value-of select="@type"/><xsl:text> illegal float value, value1=" + value1) # pylint:disable=raise-missing-from
        if value1 is not None:
            value1 = float(value1) # possibly converting int or str
        if value1 is None:
            self.__value = self.DEFAULT_VALUE()
            return
        if value1 is not None:
            value = float(value1)
        else:
            value = None</xsl:text>
            </xsl:when>
            <xsl:when test="(@type = 'SFVec2f') or (@type = 'SFVec2d') or ($tupleSize = 2)">
                    <xsl:text>
        if value1 is None and (value2 is None):
            self.__value = self.DEFAULT_VALUE()
            return
        if isinstance(value1,(SFVec2f, SFVec2d)):
            temp = value1.value
            value1 = float(temp[0]) # possibly converting int or str
            value2 = float(temp[1])
        elif isinstance(value1, (list,tuple)):
            if (len(value1) == 2):
                temp = value1
                value1 = float(temp[0]) # possibly converting int or str
                value2 = float(temp[1])
            else:
                raise X3DValueError("</xsl:text><xsl:value-of select="@type"/><xsl:text> illegal </xsl:text><xsl:value-of select="@type"/><xsl:text> value with incorrect length=" + len(value1) + ", value1=" + value1)
        try:
            float(value1) # attempt conversion
            if math.isnan(value1):
                raise X3DValueError("</xsl:text>
                <xsl:value-of select="@type"/>
                <xsl:text> value1=" + str(value1) + ", found illegal Not A Number (math.nan)")
        except ValueError:
            raise X3DValueError("</xsl:text><xsl:value-of select="@type"/><xsl:text> illegal float value, value1=" + value1) # pylint:disable=raise-missing-from
        if value1 is not None:
            value1 = float(value1) # possibly converting int or str
        try:
            float(value2) # attempt conversion
            if math.isnan(value2):
                raise X3DValueError("</xsl:text>
                <xsl:value-of select="@type"/>
                <xsl:text> value2=" + str(value2) + ", found illegal Not A Number (math.nan)")
        except ValueError:
            raise X3DValueError("</xsl:text><xsl:value-of select="@type"/><xsl:text> illegal float value, value2=" + value2) # pylint:disable=raise-missing-from
        if value2 is not None:
            value2 = float(value2) # possibly converting int or str
        if value1 is not None and value2 is not None:
            value = (float(value1),float(value2))
        else:
            value = None</xsl:text>
            </xsl:when>
            <xsl:when test="(@type = 'SFVec3f') or (@type = 'SFVec3d') or (@type = 'SFColor') or ($tupleSize = 3)">
                    <xsl:text>
        if value1 is None and (value2 is None) and (value3 is None):
            self.__value = self.DEFAULT_VALUE()
            return
        if isinstance(value1,(SFVec3f, SFVec3d, SFColor)):
            temp = value1.value
            value1 = float(temp[0]) # possibly converting int or str
            value2 = float(temp[1])
            value3 = float(temp[2])
        elif isinstance(value1, (list,tuple)):
            if (len(value1) == 3):
                temp = value1
                value1 = float(temp[0]) # possibly converting int or str
                value2 = float(temp[1])
                value3 = float(temp[2])
            else:
                raise X3DValueError("</xsl:text><xsl:value-of select="@type"/><xsl:text> illegal </xsl:text><xsl:value-of select="@type"/><xsl:text> value with incorrect length=" + len(value1) + ", value1=" + value1)</xsl:text>
                <xsl:text>
        try:
            float(value1) # attempt conversion
            if math.isnan(value1):
                raise X3DValueError("</xsl:text>
                <xsl:value-of select="@type"/>
                <xsl:text> value1=" + str(value1) + ", found illegal Not A Number (math.nan)")
        except ValueError:
            raise X3DValueError("</xsl:text><xsl:value-of select="@type"/><xsl:text> illegal float value, value1=" + value1) # pylint:disable=raise-missing-from
        if value1 is not None:
            value1 = float(value1) # possibly converting int or str
        try:
            float(value2) # attempt conversion
            if math.isnan(value2):
                raise X3DValueError("</xsl:text>
                <xsl:value-of select="@type"/>
                <xsl:text> value2=" + str(value2) + ", found illegal Not A Number (math.nan)")
        except ValueError:
            raise X3DValueError("</xsl:text><xsl:value-of select="@type"/><xsl:text> illegal float value, value2=" + value2) # pylint:disable=raise-missing-from
        if value2 is not None:
            value2 = float(value2) # possibly converting int or str
        try:
            float(value3) # attempt conversion
            if math.isnan(value3):
                raise X3DValueError("</xsl:text>
                <xsl:value-of select="@type"/>
                <xsl:text> value3=" + str(value3) + ", found illegal Not A Number (math.nan)")
        except ValueError:
            raise X3DValueError("</xsl:text><xsl:value-of select="@type"/><xsl:text> illegal float value, value3=" + value3) # pylint:disable=raise-missing-from
        if value3 is not None:
            value3 = float(value3) # possibly converting int or str
        if value1 is not None and value2 is not None and value3 is not None:
            value = (float(value1),float(value2),float(value3))
        else:
            value = None</xsl:text>
            </xsl:when>
            <xsl:when test="(@type = 'SFVec4f') or (@type = 'SFVec4d') or (@type = 'SFColorRGBA') or (@type = 'SFRotation') or (@type = 'SFQuaternion') or ($tupleSize = 4)">
                    <xsl:text>
        if value1 is None and (value2 is None) and (value3 is None) and (value4 is None):
            self.__value = self.DEFAULT_VALUE()
            return
        if isinstance(value1,(SFVec4f,SFVec4d,SFColorRGBA,SFRotation,SFQuaternion)):
            temp = value1.value
            value1 = float(temp[0]) # possibly converting int or str
            value2 = float(temp[1])
            value3 = float(temp[2])
            value4 = float(temp[3])
        elif isinstance(value1, (list,tuple)):
            if (len(value1) == 4):
                temp = value1
                value1 = float(temp[0]) # possibly converting int or str
                value2 = float(temp[1])
                value3 = float(temp[2])
                value4 = float(temp[3])
            else:
                raise X3DValueError("</xsl:text>
                    <xsl:value-of select="@type"/>
                    <xsl:text> illegal tuple with incorrect length=" + len(value1) + ", value1=" + value1)</xsl:text>
                <xsl:text>
        try:
            float(value1) # attempt conversion
            if math.isnan(value1):
                raise X3DValueError("</xsl:text>
                <xsl:value-of select="@type"/>
                <xsl:text> value1=" + str(value1) + ", found illegal Not A Number (math.nan)")
        except ValueError:
            raise X3DValueError("</xsl:text><xsl:value-of select="@type"/><xsl:text> illegal float value, value1=" + value1) # pylint:disable=raise-missing-from
        if value1 is not None:
            value1 = float(value1) # possibly converting int or str
        try:
            float(value2) # attempt conversion
            if math.isnan(value2):
                raise X3DValueError("</xsl:text>
                <xsl:value-of select="@type"/>
                <xsl:text> value2=" + str(value2) + ", found illegal Not A Number (math.nan)")
        except ValueError:
            raise X3DValueError("</xsl:text><xsl:value-of select="@type"/><xsl:text> illegal float value, value2=" + value2) # pylint:disable=raise-missing-from
        if value2 is not None:
            value2 = float(value2) # possibly converting int or str
        try:
            float(value3) # attempt conversion
            if math.isnan(value3):
                raise X3DValueError("</xsl:text>
                <xsl:value-of select="@type"/>
                <xsl:text> value3=" + str(value3) + ", found illegal Not A Number (math.nan)")
        except ValueError:
            raise X3DValueError("</xsl:text><xsl:value-of select="@type"/><xsl:text> illegal float value, value3=" + value3) # pylint:disable=raise-missing-from
        if value3 is not None:
            value3 = float(value3) # possibly converting int or str
        try:
            float(value4) # attempt conversion
            if math.isnan(value4):
                raise X3DValueError("</xsl:text>
                <xsl:value-of select="@type"/>
                <xsl:text> value4=" + str(value4) + ", found illegal Not A Number (math.nan)")
        except ValueError:
            raise X3DValueError("</xsl:text><xsl:value-of select="@type"/><xsl:text> illegal float value, value4=" + value4) # pylint:disable=raise-missing-from
        if value4 is not None:
            value4 = float(value4) # possibly converting int or str
        if value1 is not None and value2 is not None and value3 is not None and value4 is not None:
            value = (float(value1),float(value2),float(value3),float(value4))
        else:
            value = None</xsl:text>
            </xsl:when>
            <xsl:when test="($defaultValue = '[]') or starts-with(@type, 'MF')">
            <xsl:text>
        if value1 is None:
            self.__value = self.DEFAULT_VALUE()
            return
        value = value1
        if not isinstance(value,list):
            value = [value]</xsl:text>
            </xsl:when>
        </xsl:choose>
        <xsl:text>
        self.value = value</xsl:text>
        <!-- directly set value -->
        <!-- goal: use setter to set value so that any utility conversions and validation checks occur -->
        <!-- python property pattern: first entry is a getter -->
        <xsl:if test="starts-with($fieldTypeName, 'MF')">
            <xsl:text>
        self.index = len(value) # iterator support</xsl:text>
        </xsl:if>
        <xsl:text>
        super().__init__(self.value) # initialize parent abstract class now that value is correctly initialized</xsl:text>
        
        <xsl:if test="starts-with($fieldTypeName, 'MF')">
        <xsl:text>
    # iterator - - - - - - - - - -
    # https://docs.python.org/3/tutorial/classes.html#iterators
    def __iter__(self):
        return self
    def __next__(self):
        if self.index == 0:
            raise StopIteration
        self.index = self.index - 1
        return self.value[self.index]</xsl:text>
        </xsl:if>
        <xsl:text>
    @property # getter - - - - - - - - - -
    def value(self):
        """ Provide typed value of this field instance. """</xsl:text>
        <xsl:choose>
            <xsl:when test="(@type = 'SFBool')">
                <xsl:text disable-output-escaping="yes"><![CDATA[
        if not isinstance(self.__value, bool):
            self.__value = (len(str(self.__value)) > 0)]]></xsl:text>
            </xsl:when>
            <xsl:when test="not(@type = 'SFString')">
                <xsl:text>
        if isinstance(self.value, str):
            self.value = </xsl:text>
                <xsl:value-of select="@type"/>
                <xsl:text>(self.value).value # create new instance based on string, dereference</xsl:text>
            </xsl:when>
        </xsl:choose>
        <xsl:text>
        return self.value
    @value.setter
    def value(self, value1=None</xsl:text>
        <xsl:choose>
            <xsl:when test="starts-with(@type,'MF')">
                <!-- single parameter only -->
            </xsl:when>
            <xsl:when test="(@type = 'SFVec2f') or (@type = 'SFVec2d')">
                <xsl:text>,value2=None</xsl:text>
            </xsl:when>
            <xsl:when test="(@type = 'SFVec3f') or (@type = 'SFVec3d') or (@type = 'SFColor')">
                <xsl:text>,value2=None,value3=None</xsl:text>
            </xsl:when>
            <xsl:when test="(@type = 'SFVec4f') or (@type = 'SFVec4d') or (@type = 'SFColorRGBA') or (@type = 'SFRotation') or (@type = 'SFQuaternion')">
                <xsl:text>,value2=None,value3=None,value4=None</xsl:text>
            </xsl:when>
        </xsl:choose>
        <xsl:text>): ### here @type=</xsl:text><xsl:value-of select="@type"/><xsl:text> $fieldTypeName=</xsl:text><xsl:value-of select="$fieldTypeName"/>
        <xsl:text>
        """ The value setter only allows correctly typed and sized values. """</xsl:text>
        <!-- utility conversions -->
        <xsl:choose>
            <xsl:when test="($fieldTypeName = 'SFBool')">
                <xsl:text disable-output-escaping="yes"><![CDATA[
        if isinstance(value1, (list,tuple)):
            value1 = (len(value1) > 0)
        value1 = fixBoolean(value1, default=]]></xsl:text><xsl:value-of select="$fieldTypeName"/><xsl:text>.DEFAULT_VALUE())</xsl:text>
            </xsl:when>
            <xsl:when test="($fieldTypeName = 'MFBool')">
                    <xsl:text>
        value1 = fixBoolean(value1, default=</xsl:text><xsl:value-of select="$fieldTypeName"/><xsl:text>.DEFAULT_VALUE())
        if not isinstance(value1,list):
            _newValue = [ value1 ]
        else:
            _newValue = [] # pylint: disable=dangerous-default-value
            for each in value1:
                _newValue.append(SFBool(each).value)
        value = _newValue</xsl:text>
            </xsl:when>
            <xsl:when test="(@type = 'SFVec2f') or (@type = 'SFVec2d')">
                <xsl:text>
        if value1 is not None and value2 is not None:
            value = (float(value1),float(value2))</xsl:text>
            </xsl:when>
            <xsl:when test="(@type = 'SFVec3f') or (@type = 'SFVec3d') or (@type = 'SFColor')">
                <xsl:text>
        if value1 is not None and value2 is not None and value3 is not None:
            value = (float(value1),float(value2),float(value3))</xsl:text>
            </xsl:when>
            <xsl:when test="(@type = 'SFVec4f') or (@type = 'SFVec4d') or (@type = 'SFColorRGBA') or (@type = 'SFRotation') or (@type = 'SFQuaternion')">
                <xsl:text>
        if value1 is not None and value2 is not None and value3 is not None and value4 is not None:
            value = (float(value1),float(value2),float(value3),float(value4))</xsl:text>
            </xsl:when>
        </xsl:choose>
        <xsl:text>
        if isinstance(value1,SF</xsl:text>
                <xsl:value-of select="substring($fieldTypeName,3)"/>
                <xsl:text>):
            value1 = value1.value # dereference
        elif value1 is None:
            value = </xsl:text><xsl:value-of select="$fieldTypeName"/><xsl:text>.DEFAULT_VALUE()
            # if _DEBUG: print('...DEBUG... set value to </xsl:text>
                        <xsl:value-of select="@type"/>
                        <xsl:text>.DEFAULT_VALUE()=' + str(</xsl:text>
                        <xsl:value-of select="@type"/>
                        <xsl:text>.DEFAULT_VALUE()))</xsl:text>
        <!-- tuple-ize list https://stackoverflow.com/questions/48745275/convert-list-of-string-to-list-of-tuples -->
        <!-- https://docs.python.org/3/tutorial/controlflow.html?highlight=break%20continue#break-and-continue-statements-and-else-clauses-on-loops -->
        <xsl:choose>
            <xsl:when test="(@type = 'SFVec2f') or (@type = 'SFVec2d')">
                <xsl:text>
        elif isinstance(value1, list):
            for each in value1: # check that contained elements are not tuples or lists
                if isinstance(each, tuple):
                    break
            if len(value1) == 2:
                value = (value1[0],value1[1])
            else: # no tuples found, create 2-tuples
                value = [(x, y) for x, y, in value1] # pylint: disable=unnecessary-comprehension</xsl:text>
            </xsl:when>
            <xsl:when test="(@type = 'SFVec3f') or (@type = 'SFVec3d') or (@type = 'SFColor')">
                <xsl:text>
        elif isinstance(value1, list):
            for each in value1: # check that contained elements are not tuples or lists
                if isinstance(each, tuple):
                    break
            if len(value1) == 3:
                value = (value1[0],value1[1],value1[2])
            else: # no tuples found, create 3-tuples
                value = [(x, y, z) for x, y, z in value1] # pylint: disable=unnecessary-comprehension</xsl:text>
            </xsl:when>
            <xsl:when test="(@type = 'SFVec4f') or (@type = 'SFVec4d') or (@type = 'SFColorRGBA') or (@type = 'SFRotation') or (@type = 'SFQuaternion')">
                <xsl:text>
        elif isinstance(value1, list):
            for each in value1: # check that contained elements are not tuples or lists
                if isinstance(each, tuple):
                    break
            if len(value1) == 4:
                value = (value1[0],value1[1],value1[2],value1[3])
            else: # no tuples found, create 4-tuples
                value = [(x, y, z, w) for x, y, z, w in value1] # pylint: disable=unnecessary-comprehension</xsl:text>
            </xsl:when>
        </xsl:choose>
        <!-- add type-aware valid-value checks -->
        <xsl:choose>
            <xsl:when test="starts-with($fieldTypeName, 'SF')">
                <!-- downcast singleton to SF type -->
                <xsl:text>
        elif isinstance(value1, MF</xsl:text><!-- MF corresponding to this SF type -->
                <xsl:value-of select="substring($fieldTypeName,3)"/>
                <xsl:text>) and isinstance(value1, list) and len(value1) == 1:
            if len(str(value1)) > 100:
                ellipsis = ' ...'
            else:
                ellipsis = ''
            print("downcasting by dereferencing simple-list value=" + str(value1)[:100] + ellipsis + ", type=" + str(type(value1)) + " as " + str(value1.value[0])) # pylint: disable=used-before-assignment
            value1 = </xsl:text>
                <xsl:text>value1.value[0] # dereference
        elif isinstance(value1, list) and len(value) == 1:
            value1 = </xsl:text>
                <xsl:text>value1[0] # dereference</xsl:text>
                <xsl:choose>
                        <xsl:when test="($fieldTypeName = 'SFInt32')">
                            <xsl:text>
        # https://stackoverflow.com/questions/354038/how-do-i-check-if-a-string-is-a-number-float
        if isinstance(value1, str):
            try:
                int(value1)
                value = int(value1)
            except ValueError as error:
                print(error)
                # https://stackoverflow.com/questions/66995878/consider-explicitly-re-raising-using-the-from-keyword-pylint-suggestion
                raise X3DValueError('</xsl:text>
                            <xsl:value-of select="$fieldTypeName"/>
                            <xsl:text> encountered string with illegal value=' + str(value)) from error</xsl:text>
                        </xsl:when>
                        <xsl:when test="not(contains($fieldTypeName, 'Bool')) and not(contains($fieldTypeName, 'String')) and not(contains($fieldTypeName, 'Node'))">
                            <xsl:text>
        # https://stackoverflow.com/questions/354038/how-do-i-check-if-a-string-is-a-number-float
        if isinstance(value1, str):
            try:
                float(value1) # this statement checks but does not set value, may raise exception
                value = float(value1)
            except ValueError as error:
                print(error)
                # https://stackoverflow.com/questions/66995878/consider-explicitly-re-raising-using-the-from-keyword-pylint-suggestion
                raise X3DValueError('</xsl:text>
                            <xsl:value-of select="$fieldTypeName"/>
                            <xsl:text> encountered string with illegal value=' + str(value)) from error</xsl:text>
                        </xsl:when>
                </xsl:choose>
            </xsl:when>
            <xsl:when test="starts-with($fieldTypeName, 'MF')">
                <xsl:text>
    ###     elif not isinstance(value1, list) and isValidSF</xsl:text><!-- SF corresponding to this MF type -->
                <xsl:value-of select="substring($fieldTypeName,3)"/>
                <!-- upcast to MF type -->
                <xsl:text>(value):
    ###         print(' upcast to MF type', value)
    ###         value = MF</xsl:text>
                <xsl:value-of select="substring($fieldTypeName,3)"/>
                <xsl:text>(SF</xsl:text>
                <xsl:value-of select="substring($fieldTypeName,3)"/>
                <xsl:text>(value))</xsl:text>
                <xsl:if test="starts-with($fieldTypeName, 'MF')">
                    <xsl:text>
        elif isinstance(value1, list):
            if not value is None and not (isinstance(value,list) and len(value) == 0):
                _newValue = [] # pylint: disable=dangerous-default-value
                for each in value1:
                    _newValue.append(SF</xsl:text>
                    <xsl:value-of select="substring($fieldTypeName,3)"/>
                    <xsl:text>(each).value)
                # if _DEBUG: print('...DEBUG... assign list, value=' + str(value), ', type=' + str(type(value)), ', _newValue=' + str(_newValue),flush=True)
                value = _newValue
        elif isinstance(value1, str):
            raise X3DTypeError("Type not known: </xsl:text>
                <xsl:value-of select="$pythonBaseType"/>
                <xsl:text>")</xsl:text>
                </xsl:if>
            </xsl:when>
        </xsl:choose>
        <!-- check value restrictions -->
        <xsl:choose>
            <xsl:when test="contains($fieldTypeName, 'Color')">
                <xsl:text>
        assertZeroToOne(</xsl:text>
                <xsl:value-of select="$fieldTypeName"/>
                <xsl:text>,value1)</xsl:text>
            </xsl:when>
        </xsl:choose>
        <!-- ready to save -->
        <xsl:text>
        self.__value = value1</xsl:text>
        
        <xsl:choose>
            <!-- string output support -->
            <xsl:when test="($fieldTypeName = 'MFNode')">
                <!-- string-getter utility method, since regular repl function not available for list of nodes -->
                <xsl:text>
    def __repl__(self):
        result = '['
        if self.__value: # walk each child in list, if any (avoid empty list recursion)
            for each in self.__value:
                result += str(each) + ', '
        return result.rstrip(', ') + ']'</xsl:text>
            </xsl:when>
        </xsl:choose>
        <!-- additional methods follow -->
        <xsl:choose>
            <xsl:when test="($fieldTypeName = 'SFBool') or ($fieldTypeName = 'SFInt32') or ($fieldTypeName = 'SFFloat') or ($fieldTypeName = 'SFDouble') or ($fieldTypeName = 'SFTime')">
                <xsl:text>
    def __bool__(self):
        if isinstance(self.__value,list):
            print('*** x3d.py internal error, </xsl:text>
                <xsl:value-of select="$fieldTypeName"/>
        <xsl:text> self.__value type=' + str(type(self.__value)) + ' is unexepectedly a list')
        return len(str(self.__value)) > 0</xsl:text>
            </xsl:when>
            <xsl:when test="starts-with($fieldTypeName, 'MF')">
                <xsl:text>
    def append(self, value=None):
        """ Add to existing value list, first ensuring that a correctly typed value is applied. """
        if  not value is None:
            # if _DEBUG: print('...DEBUG... append to list, value=' + str(self.__value), ', type=' + str(type(self.__value)), ', value=' + str(value),flush=True)
            if isinstance(value,SF</xsl:text>
                <xsl:value-of select="substring($fieldTypeName,3)"/>
                <xsl:text>):
                self.__value.append(value.value) # dereference
            elif not isinstance(value,list) and not isinstance(value,</xsl:text>
                <xsl:value-of select="$fieldTypeName"/>
                <xsl:text>):
                self.__value.append(SF</xsl:text>
                <xsl:value-of select="substring($fieldTypeName,3)"/>
                <xsl:text>(value).value) # checks validity
            elif (isinstance(value,list) and len(value) > 0) or isinstance(value,</xsl:text>
                <xsl:value-of select="$fieldTypeName"/>
                <xsl:text>):
                for each in value:
                    self.__value.append(SF</xsl:text>
                <xsl:value-of select="substring($fieldTypeName,3)"/>
                <xsl:text>(each).value) # checks validity
            elif isinstance(value,str):
                self.__value.append(SF</xsl:text>
                <xsl:value-of select="substring($fieldTypeName,3)"/>
                <xsl:text>(value).value) # checks validity
    ###     if  not value is None:
    ###         if isValidSF</xsl:text><!-- SF corresponding to this MF type -->
                <xsl:value-of select="substring($fieldTypeName,3)"/>
                <xsl:text>(value):
    ###             if isinstance(value, SF</xsl:text><!-- SF corresponding to this MF type -->
                <xsl:value-of select="substring($fieldTypeName,3)"/>
                <xsl:text>):
    ###                 value = SF</xsl:text><!-- SF corresponding to this MF type -->
                <xsl:value-of select="substring($fieldTypeName,3)"/>
            <xsl:text>(value).value # dereference value from base type
    ###             self.__value.append(value)
    ###         elif isValid</xsl:text>
                <xsl:value-of select="$fieldTypeName"/>
                <xsl:text>(value):
    ###             for each in value:
    ###                 while isinstance(each, list) and len(each) == 1:
    ###                     each = each[0] # dereference
    ###                 if isinstance(each, SF</xsl:text><!-- SF corresponding to this MF type -->
                <xsl:value-of select="substring($fieldTypeName,3)"/>
                <xsl:text>):
    ###                     each = each.value # dereference
    ###                 self.__value.append(each)
    ###         else:
    ###             assertValid</xsl:text>
                <xsl:value-of select="$fieldTypeName"/>
                <xsl:text>(value) # report type failure
    def __bool__(self):
        if not isinstance(self.__value,list):
            print('*** x3d.py internal error, </xsl:text>
                <xsl:value-of select="$fieldTypeName"/>
        <xsl:text> self.__value=' + str(self.__value) + ' type=' + str(type(self.__value)) + ' is unexepectedly not a list', flush=True)
        return len(str(self.__value)) > 0
    def __len__(self):
        return len(self.__value)</xsl:text>
            </xsl:when>
        </xsl:choose>
        
        <xsl:text>
    def XML(self):
        """ Provide XML value for this field type. """
        </xsl:text>
        <xsl:choose>
            <xsl:when test="($fieldTypeName = 'SFString')">
                <xsl:text>return str(self.__value).replace("'","&amp;apos;").replace("&amp; ","&amp;amp; ").replace("&lt;","&amp;lt;").replace("&gt;","&amp;gt;")</xsl:text>
            </xsl:when>
            <xsl:when test="($fieldTypeName = 'MFString')">
                <xsl:text>result = ''
        if self.__value: # walk each child in list, if any (avoid empty list recursion)
            for each in self.__value:
                result += '"' + str(each).replace("'","&amp;apos;").replace("&amp; ","&amp;amp; ").replace("&lt;","&amp;lt;").replace("&gt;","&amp;gt;") + '"' + ' '
        result = result.rstrip(' ')
        return result</xsl:text>
            </xsl:when>
            <xsl:when test="($fieldTypeName = 'SFBool')">
                <xsl:text>return str(self.__value).lower()</xsl:text>
            </xsl:when>
            <xsl:when test="($fieldTypeName = 'MFBool')">
                <xsl:text>return str(self.__value).lower().replace(',', '').replace('[', '').replace(']', '')</xsl:text>
            </xsl:when>
            <xsl:when test="starts-with($fieldTypeName, 'SF') and (contains($fieldTypeName, 'Double') or contains($fieldTypeName, 'Float') or contains($fieldTypeName, 'Vec') or
                            contains($fieldTypeName, 'Int32') or contains($fieldTypeName, 'Time') or contains($fieldTypeName, 'Color') or contains($fieldTypeName, 'Quaternion') or contains($fieldTypeName, 'Rotation') or
                            contains($fieldTypeName, 'Image') or contains($fieldTypeName, 'Matrix'))">
                <xsl:text>return str(self.__value).lower().replace(',', '').replace('(', '').replace(')', '').replace('[', '').replace(']', '')</xsl:text>
            </xsl:when>
            <xsl:when test="starts-with($fieldTypeName, 'MF') and (contains($fieldTypeName, 'Double') or contains($fieldTypeName, 'Float') or contains($fieldTypeName, 'Vec') or 
                            contains($fieldTypeName, 'Int32') or contains($fieldTypeName, 'Time') or contains($fieldTypeName, 'Color') or contains($fieldTypeName, 'Quaternion') or contains($fieldTypeName, 'Rotation') or
                            contains($fieldTypeName, 'Image') or contains($fieldTypeName, 'Matrix'))">
                <xsl:text>return str(self.__value).lower().replace('(', '').replace(')', '').replace(',', '').replace('[', '').replace(']', '')</xsl:text>
            </xsl:when>
            <xsl:when test="($fieldTypeName = 'SFNode')">
                <xsl:text>if not self.__value is None:
            return self.__value.XML()
        return None</xsl:text>
            </xsl:when>
            <xsl:when test="($fieldTypeName = 'MFNode')">
                <xsl:text>result = ''
        if self.__value: # walk each child in list, if any (avoid empty list recursion)
            for each in self.__value:
                if not self.__value is None:
                    result += each.XML() # has line break '\n' at end, which is OK
        result = result.rstrip('\n')
        return result</xsl:text>
            </xsl:when>
            <xsl:otherwise>
                <xsl:text>return str(self.__value)</xsl:text>
                <xsl:message>
                    <xsl:text>*** missing XML() method for fieldType </xsl:text>
                    <xsl:value-of select="$fieldTypeName"/>
                </xsl:message>
            </xsl:otherwise>
        </xsl:choose>
        
        <xsl:text>
    def VRML(self, indentLevel=0, VRML97=True): # pylint: disable=unused-argument
        """ Provide VRML value for this field type, if VRML97=False then produce ClassicVRML value (which is typically the same). """
        </xsl:text>
        <xsl:choose>
            <!-- TODO covered ?? -->
            <xsl:when test="($fieldTypeName = 'NMTOKEN')">
                <xsl:text>return str(self.__value)</xsl:text>
            </xsl:when>
            <xsl:when test="($fieldTypeName = 'SFString')">
                <xsl:text>return '"' + str(self.__value) + '"'</xsl:text>
            </xsl:when>
            <xsl:when test="($fieldTypeName = 'MFString')">
                <xsl:text>result = ''
        if self.__value: # walk each child in list, if any (avoid empty list recursion)
            for each in self.__value:
                result += '"' + str(each) + '"' + ' '
        result = '[' + result.rstrip(' ') + ']'
        return result</xsl:text>
            </xsl:when>
            <xsl:when test="($fieldTypeName = 'SFBool')">
                <xsl:text>return str(self.__value).upper()</xsl:text>
            </xsl:when>
            <xsl:when test="($fieldTypeName = 'MFBool')">
                <xsl:text>return str(self.__value).upper().replace(',', '').replace('[', '').replace(']', '')</xsl:text>
            </xsl:when>
            <xsl:when test="starts-with($fieldTypeName, 'SF') and (contains($fieldTypeName, 'Double') or contains($fieldTypeName, 'Float') or contains($fieldTypeName, 'Vec') or
                            contains($fieldTypeName, 'Int32') or contains($fieldTypeName, 'Time') or contains($fieldTypeName, 'Color') or contains($fieldTypeName, 'Quaternion') or contains($fieldTypeName, 'Rotation') or
                            contains($fieldTypeName, 'Image') or contains($fieldTypeName, 'Matrix'))">
                <xsl:text>return str(self.__value).lower().replace(',', '').replace('(', '').replace(')', '').replace('[', '').replace(']', '')</xsl:text>
            </xsl:when>
            <xsl:when test="starts-with($fieldTypeName, 'MF') and (contains($fieldTypeName, 'Double') or contains($fieldTypeName, 'Float') or contains($fieldTypeName, 'Vec') or 
                            contains($fieldTypeName, 'Int32') or contains($fieldTypeName, 'Time') or contains($fieldTypeName, 'Color') or contains($fieldTypeName, 'Quaternion') or contains($fieldTypeName, 'Rotation') or
                            contains($fieldTypeName, 'Image') or contains($fieldTypeName, 'Matrix'))">
                <xsl:text>return '[' + str(self.__value).lower().replace('(', '').replace(')', '').replace(',', '').replace('[', '').replace(']', '') + ']'</xsl:text>
            </xsl:when>
            <xsl:when test="($fieldTypeName = 'SFNode')">
                <xsl:text>if not self.__value is None:
            return self.__value.VRML(indentLevel=indentLevel+1, VRML97=VRML97)
        return None</xsl:text>
            </xsl:when>
            <xsl:when test="($fieldTypeName = 'MFNode')">
                <xsl:text>result = ''
        if self.__value: # walk each child in list, if any (avoid empty list recursion)
            for each in self.__value:
                if not self.__value is None:
                    result += each.VRML(indentLevel=indentLevel+1, VRML97=VRML97) # has line break '\n' at end, which is OK
        result = result.rstrip('\n')
        return result</xsl:text>
            </xsl:when>
            <xsl:otherwise>
                <xsl:text>return str(self.__value)</xsl:text>
                <xsl:message>
                    <xsl:text>*** missing XML() method for fieldType </xsl:text>
                    <xsl:value-of select="$fieldTypeName"/>
                </xsl:message>
            </xsl:otherwise>
        </xsl:choose>
        
        <xsl:text>
    def JSON(self):
        """ Provide JSON value for this field type. """
        </xsl:text>
        <xsl:choose>
            <xsl:when test="($fieldTypeName = 'SFString')">
                <xsl:text>return str(self.__value).replace('"','&amp;quot;')</xsl:text>
            </xsl:when>
            <xsl:when test="($fieldTypeName = 'MFString')">
                <xsl:text>result = ''
        if self.__value: # walk each child in list, if any (avoid empty list recursion)
            for each in self.__value:
                result += '"' + str(each).replace('"','&amp;quot;') + '"' + ' '
        result = result.rstrip(' ')
        return result</xsl:text>
            </xsl:when>
            <xsl:when test="($fieldTypeName = 'SFBool')">
                <xsl:text>return str(self.__value).lower()</xsl:text>
            </xsl:when>
            <xsl:when test="($fieldTypeName = 'MFBool')">
                <xsl:text>return str(self.__value).lower().replace(',', '').replace('[', '').replace(']', '')</xsl:text>
            </xsl:when>
            <xsl:when test="starts-with($fieldTypeName, 'SF') and (contains($fieldTypeName, 'Double') or contains($fieldTypeName, 'Float') or contains($fieldTypeName, 'Vec') or
                            contains($fieldTypeName, 'Int32') or contains($fieldTypeName, 'Time') or contains($fieldTypeName, 'Color') or contains($fieldTypeName, 'Quaternion') or contains($fieldTypeName, 'Rotation') or
                            contains($fieldTypeName, 'Image') or contains($fieldTypeName, 'Matrix'))">
                <xsl:text>return str(self.__value).lower().replace(',', '').replace('(', '').replace(')', '').replace('[', '').replace(']', '')</xsl:text>
            </xsl:when>
            <xsl:when test="starts-with($fieldTypeName, 'MF') and (contains($fieldTypeName, 'Double') or contains($fieldTypeName, 'Float') or contains($fieldTypeName, 'Vec') or 
                            contains($fieldTypeName, 'Int32') or contains($fieldTypeName, 'Time') or contains($fieldTypeName, 'Color') or contains($fieldTypeName, 'Quaternion') or contains($fieldTypeName, 'Rotation') or
                            contains($fieldTypeName, 'Image') or contains($fieldTypeName, 'Matrix'))">
                <xsl:text>return str(self.__value).lower().replace('(', '').replace(')', '').replace(',', '').replace('[', '').replace(']', '')</xsl:text>
            </xsl:when>
            <xsl:when test="($fieldTypeName = 'SFNode')">
                <xsl:text>if not self.__value is None:
            return self.__value.JSON()
        return None</xsl:text>
            </xsl:when>
            <xsl:when test="($fieldTypeName = 'MFNode')">
                <xsl:text>result = ''
        if self.__value: # walk each child in list, if any (avoid empty list recursion)
            for each in self.__value:
                if not self.__value is None:
                    result += each.JSON() # TODO? has line break '\n' at end, which is OK
        result = result.rstrip('\n')
        return result</xsl:text>
            </xsl:when>
            <xsl:otherwise>
                <xsl:text>return str(self.__value)</xsl:text>
                <xsl:message>
                    <xsl:text>*** missing JSON() method for fieldType </xsl:text>
                    <xsl:value-of select="$fieldTypeName"/>
                </xsl:message>
            </xsl:otherwise>
        </xsl:choose>
        
        <xsl:text>&#10;</xsl:text>
        <xsl:text>&#10;</xsl:text>
        
    </xsl:template>

    <!-- ===================================================== -->
    
    <!-- create python definitions for each X3D field type, prefixed with _ underscore since intended for internal use only -->
    <xsl:template match="AbstractNodeType | AbstractObjectType">

        <xsl:variable name="annotation">
            <xsl:value-of select="InterfaceDefinition/@appinfo"/>
        </xsl:variable>
        <xsl:variable name="baseType" select="InterfaceDefinition/Inheritance/@baseType"/>
        <xsl:variable name="x3dType"  select="InterfaceDefinition/Inheritance/@x3dType"/>
        
        <xsl:text>class _</xsl:text>
        <xsl:value-of select="@name"/>
        <xsl:choose>
            <xsl:when test="(@name = 'X3DNode') or (@name = 'X3DField')">
                <!-- pylint reports no need to inherit from object in python 3 -->
            </xsl:when>
            <xsl:when test="(string-length($baseType) > 0)">
                <xsl:text>(</xsl:text>
                <xsl:text>_</xsl:text>
                <xsl:value-of select="$baseType"/>
                <xsl:text>)</xsl:text>
            </xsl:when>
            <xsl:when test="(string-length($x3dType) > 0)">
                <xsl:text>(</xsl:text>
                <xsl:text>_</xsl:text>
                <xsl:value-of select="$x3dType"/>
                <xsl:text>)</xsl:text>
            </xsl:when>
            <xsl:otherwise>
                <xsl:text>(</xsl:text>
                <xsl:text>_X3DNode</xsl:text>
                <xsl:text>)</xsl:text>
            </xsl:otherwise>
        </xsl:choose>
        <xsl:text>:</xsl:text>
        
        <!-- Python docstring -->
        <xsl:if test="(string-length(normalize-space($annotation)) > 0)">
            <xsl:text>
    """
    </xsl:text>
            <xsl:value-of select="$annotation"/>
            <xsl:text>
    """</xsl:text>
        </xsl:if>

        <xsl:text>
    # immutable constant functions have getter but no setter - - - - - - - - - -
    @classmethod
    def NAME(cls):
        """ Name of this X3D Abstract Type class: </xsl:text>
        <xsl:value-of select="@name"/>
        <xsl:text> """
        return '_</xsl:text>
        <xsl:value-of select="@name"/>
        <xsl:text>'</xsl:text>
        
        <xsl:if test="(@name = 'X3DNode')">
            <xsl:text>
    @classmethod
    def FIELD_DECLARATIONS(cls):
        """ Field declarations are not defined for class _X3DNode """
        return []</xsl:text>
        </xsl:if>
        
        <!-- TODO is there a suggested name or form for documentation url? -->
        <xsl:text>
    @classmethod
    def SPECIFICATION_URL(cls):
        """ Extensible 3D (X3D) Graphics International Standard governs the functional architecture for all file formats and programming languages. </xsl:text>
        <xsl:value-of select="InterfaceDefinition/@specificationUrl"/>
        <xsl:text> """
        return '</xsl:text>
        <xsl:value-of select="InterfaceDefinition/@specificationUrl"/>
        <xsl:text>'</xsl:text>

        <xsl:choose>
            <xsl:when test="(@name = 'X3DNode')">
            <xsl:text>
    @classmethod
    def TOOLTIP_URL(cls):
        """ X3D Tooltips provide authoring tips, hints and warnings for each node and field in X3D. </xsl:text>
        <xsl:text>https://www.web3d.org/x3d/tooltips/X3dTooltips.html</xsl:text>
        <xsl:text> """
        return 'https://www.web3d.org/x3d/tooltips/X3dTooltips.html'
    # Field declarations for this abstract _</xsl:text>
        <xsl:value-of select="@name"/>
        <xsl:text> are performed by implementing node
    def __init__(self, DEF="", USE="", class_="", id_="", style_="", IS=None, metadata=None,</xsl:text>
        <xsl:text>_parentNode=None,_containerField=""):
        assertValidNMTOKEN(DEF)
        self.DEF = DEF
        assertValidNMTOKEN(USE)
        self.USE = USE
        assertValidSFString(class_)
        self.class_ = class_
        assertValidNMTOKEN(id_)
        self.id_ = id_
        assertValidSFString(style_)
        self.style_ = style_
        assertValidSFNode(IS)
        self.IS = IS
        self.metadata = metadata
        # if _DEBUG: print('...DEBUG... in </xsl:text>
                <xsl:value-of select="@name"/>
                <xsl:text> __init__(' + str(DEF) + ',' + str(USE) + ',' + str(class_) + ',' + str(id_) + ',' + str(style_) + ',' + str(metadata) + ',' + str(IS) + ')', flush=True)
    @property # getter - - - - - - - - - -
    def DEF(self):
        """ Unique ID name for this node, referenceable by other X3D nodes. """
        return self.__DEF
    @DEF.setter # SFString NMTOKEN
    def DEF(self, DEF):
        if  DEF is None:
            DEF = SFString.DEFAULT_VALUE()
        assertValidNMTOKEN(DEF,fieldName='DEF')
        self.__DEF = str(DEF)
        if self.__DEF:
            self.__USE = SFString.DEFAULT_VALUE() # DEF and USE are mutually exclusive
    @property # getter - - - - - - - - - -
    def USE(self):
        """ Reuse an already DEF-ed node ID, excluding all child nodes and all other attributes. """
        return self.__USE
    @USE.setter # SFString NMTOKEN
    def USE(self, USE):
        if  USE is None:
            USE = SFString.DEFAULT_VALUE()
        assertValidNMTOKEN(USE,'USE')
        self.__USE = str(USE)
        if self.__USE:
            self.__DEF = SFString.DEFAULT_VALUE() # DEF and USE are mutually exclusive
    @property # getter - - - - - - - - - -
    def class_(self):
        """ Space-separated list of classes, reserved for use by Cascading Stylesheets (CSS). Appended underscore to field name to avoid naming collision with Python reserved word. """
        return self.__class_
    @class_.setter # SFString
    def class_(self, class_):
        if  class_ is None:
            class_ = SFString.DEFAULT_VALUE()
        assertValidSFString(class_)
        self.__class_ = class_
    @property # getter - - - - - - - - - -
    def id_(self):
        """ id_ attribute is a unique identifier for use within HTML pages. Appended underscore to field name to avoid naming collision with Python reserved word. """
        return self.__id
    @id_.setter # SFString
    def id_(self, id_):
        if  id_ is None:
            id_ = SFString.DEFAULT_VALUE()
        assertValidNMTOKEN(id_)
        self.__id = id_
    @property # getter - - - - - - - - - -
    def style_(self):
        """ Space-separated list of classes, reserved for use by Cascading Stylesheets (CSS). Appended underscore to field name to avoid naming collision with Python reserved word. """
        return self.__style_
    @style_.setter # SFString
    def style_(self, style_):
        if  style_ is None:
            style_ = SFString.DEFAULT_VALUE()
        assertValidSFString(style_)
        self.__style_ = style_
    @property # getter - - - - - - - - - -
    def IS(self):
        """ The IS statement can hold 'connect' statements for connecting a nodeinside a ProtoBody to a corresponding ProtoInterface field. """
        return self.__IS
    @IS.setter # connect array
    def IS(self, newISstatement):
        """ The IS statement can hold 'connect' statements for connecting a nodeinside a ProtoBody to a corresponding ProtoInterface field. """
        if newISstatement is None:
            self.__IS = SFNode.DEFAULT_VALUE()
            return
        assertValidSFNode(newISstatement)
        if not isinstance(newISstatement, _X3DStatement)  and not isinstance(IS, newISstatement):
            raise X3DTypeError(str(newISstatement) + ' error: IS.setter does not have a valid node type object, must be an IS statement')
        self.__IS = IS
    @property # getter - - - - - - - - - -
    def metadata(self):
        """ The metadata field can contain a single MetadataBoolean, MetadataInteger, MetadataFloat, MetadataDouble, MetadataString or MetadataSet node. """
        return self.__metadata
    @metadata.setter # SFNode
    def metadata(self, metadata):
        if  metadata is None:
            self.__metadata = SFNode.DEFAULT_VALUE()
            return
        assertValidSFNode(metadata)
        if isinstance(metadata, object) and isinstance(metadata, ( MetadataBoolean, MetadataInteger, MetadataFloat, MetadataDouble, MetadataString, MetadataSet, ProtoInstance ) ):
            # https://stackoverflow.com/questions/35701624/pylint-w0212-protected-access#comment107679180_35701863
            metadata._parentNode     = self       # pylint: disable=protected-access
            metadata._containerField = 'metadata' # pylint: disable=protected-access
        else:
            # print(flush=True)
            raise X3DTypeError(str(metadata) + ' metadata.setter does not have a valid node type object, must be a Metadata* node or ProtoInstance')
        self.__metadata = metadata
    def __repl__(self):
        result = self.NAME() + '('
        if self.FIELD_DECLARATIONS():
            for each in self.FIELD_DECLARATIONS():
                # if _DEBUG: print(self.NAME() + ' for each in self.FIELD_DECLARATIONS(): each=' + str(each))
                name = each[0]
                default = each[1]
                # type_ = each[2]
                # accessType = each[3]
                value = getattr(self, name)
                # if _DEBUG: print('gettattr(self, ' + name + ') value="' + value[:100] + '" for FIELD_DECLARATIONS() ' + str(each) + ')', flush=True)
                if value != default:
                    # consider whether indentation is useful; probably not
                    # print("\n\t")
                    if  isinstance(value, list): # avoid X3DTypeError if value is not iterable
                        result += name + '=['
                        for each in value:
                            # if _DEBUG: print('...DEBUG... X3DNode debug #1: str(each)=' + str(each), flush=True)
                            result += str(each) + ', '
                        result = result.rstrip(', ')
                        result += '],'
                    elif  isinstance(value, tuple): # handle simple tuple types
                        result += name + '=' + "'"
                        for each in value:
                            # print('...DEBUG... X3DNode debug #2: str(each)=' + str(each) + ' str(type(each))=' + str(type(each)), flush=True)
                            result += str(each) + ' '
                        result = result.rstrip(' ') + "'"
                    elif value is None:
                        result += name + '=' + '""' + ','
                    elif name == '_parentNode':
                        result += name + '=' + '"' + value.NAME() + '"' + ','
                    elif isinstance(value, str) and "'" in value:
                        result += name + '=' + '"' + value[:100] + '"' + ','
                    elif isinstance(value, str) and value != default:
                        result += name + '=' + "'" + value[:100] + "'" + ','
                    elif value != default: # not a string
                        # print('...DEBUG... X3DNode debug #3: name=' + name + ', str(type(value))=' + str(type(value)), flush=True)
                        if len(str(value)) > 100:
                            ellipsis = ' ...'
                        else:
                            ellipsis = ''
                        result += name + '=' + "'" + str(value)[:100] + ellipsis + "'" + ',' # pylint: disable=used-before-assignment
                    # elif _DEBUG:
                    #   result += name + '=' + "'" + value[:100] + "'" + ','
        return result.strip().rstrip(',').rstrip(', ') + ')'
    def __str__(self):
        if self is None:
            return None
        if isinstance(self, str):
            return self
        if isinstance(self, bool | int | float):
            return str(self)
#        if 'MFNode' not in str(type(self)): # problematic test
#            return self.__repl__()
        return self.__repr__() # not repl (which will recurse) # </xsl:text>
                <xsl:value-of select="@name"/>
            </xsl:when>
            
<!-- __str__ not needed if __repl__ is satisfactory
    def __str__(self):
        result = self.NAME() + ' '
        if self.FIELD_DECLARATIONS():
          for each in self.FIELD_DECLARATIONS():
            name= each[0]
            default = each[1]
            value= getattr(self, name)
            if value != default:
                if len(str(value)) > 100:
                    ellipsis = ' ...'
                else:
                    ellipsis = ''
                if   isinstance(value, str) and "'" in value:
                    result += name + '=' + '"' + str(value)[:100] + ellipsis + '"' + ' '
                elif isinstance(value, str):
                    result += name + '=' + "'" + str(value)[:100] + ellipsis + "'" + ' '
                else:
                    result += name + '='       + str(value)[:100] + ellipsis +      + ' '
        return result.strip()
-->
            <xsl:when test="(local-name() = 'AbstractNodeType') or (@name = 'X3DMetadataObject')">
                <!-- discussion to avoid use of super(), especially when explicit superclass is known - but self can become problematic.
                     see Mark Lutz, Learning Python, 5th edition, pp. 1076-1086 -->
                <!-- __init__() of the superclass is called automatically, so this block is not need
                <xsl:text>
    def __init__(self, DEF, USE, class_, id_, style_, IS, metadata):
        # if _DEBUG: print('...DEBUG... in </xsl:text>
                <xsl:value-of select="local-name()"/>
                <xsl:text> </xsl:text>
                <xsl:value-of select="@name"/>
                <xsl:text> __init__ calling super.__init__(' + str(DEF) + ',' + str(USE) + ',' + str(class_) + ',' + str(id_) + ',' + str(style_) + ',' + str(metadata) + ',' + str(IS) + ')', flush=True)
        super().__init__(DEF, USE, class_, id_, style_, IS, metadata) # fields for _X3DNode only</xsl:text>
                -->
            </xsl:when>
        </xsl:choose>

        <xsl:text>&#10;</xsl:text>
        <xsl:text>&#10;</xsl:text>
        
    </xsl:template>

    <!-- ===================================================== -->
    
    <xsl:template match="*"> <!-- rule to process each ConcreteNode and Statement element -->
    
        <xsl:variable name="annotation">
            <xsl:value-of select="InterfaceDefinition/@appinfo"/>
        </xsl:variable>
        
        <!-- common initial processing for each element -->
        <xsl:variable name="elementName" select="@name"/>
        <xsl:text>class </xsl:text>
        <xsl:value-of select="$elementName"/>
        <xsl:variable name="baseType" select="InterfaceDefinition/Inheritance/@baseType"/>
        <xsl:choose>
            <xsl:when test="($elementName = 'X3D')">
                <xsl:text>(</xsl:text>
                <xsl:text>_X3DNode</xsl:text> <!-- necessary for string output, TODO verify -->
            </xsl:when>
            <xsl:when test="(local-name() = 'Statement')">
                <xsl:text>(</xsl:text>
                <xsl:text>_X3DStatement</xsl:text>
            </xsl:when>
            <xsl:when test="($elementName = 'FontLibrary')">
              <!-- skip baseType=X3DNode to avoid overlapping with X3DUrlObject class in this library -->
                <xsl:text>(</xsl:text>
            </xsl:when>
            <xsl:when test="(string-length($baseType) > 0)">
                <xsl:text>(_</xsl:text>
                <xsl:value-of select="$baseType"/>
            </xsl:when>
            <xsl:otherwise>
                <!-- TODO perhaps not needed -->
            </xsl:otherwise>
        </xsl:choose>
        <!-- Python multiple inheritance https://docs.python.org/3/tutorial/classes.html#multiple-inheritance -->
        <!-- TODO fix nodes with problematic hierarchy -->
        <xsl:choose>
            <xsl:when test="starts-with($elementName, 'Metadata') or contains($elementName, 'Layout') or contains($elementName, 'Shader') or contains($elementName, 'RigidBody')">
                <xsl:text>)</xsl:text>
                <xsl:text>:</xsl:text>
                <!-- https://peps.python.org/pep-0008/#inline-comments -->
                <xsl:text>  # </xsl:text>
                <xsl:for-each select=".//AdditionalInheritance">
                    <xsl:text>, _</xsl:text>
                    <xsl:value-of select="@baseType"/>
                </xsl:for-each>
                <!-- https://peps.python.org/pep-0008/#inline-comments -->
                <xsl:text>  # TODO fix additional inheritance method resolution order (MRO)</xsl:text>
            </xsl:when>
            <xsl:otherwise>
                <xsl:for-each select=".//AdditionalInheritance">
                    <xsl:if test="not($elementName = 'FontLibrary')">
                      <!-- skip baseType=X3DNode to avoid overlapping with X3DUrlObject class in this library -->
                      <xsl:text>, </xsl:text>
                    </xsl:if>
                    <xsl:text>_</xsl:text>
                    <xsl:value-of select="@baseType"/>
                </xsl:for-each>
                <xsl:text>)</xsl:text>
                <xsl:text>:</xsl:text>
            </xsl:otherwise>
        </xsl:choose>
        
        <!-- Python docstring -->
            <xsl:text>
    """
    </xsl:text>
    
        <xsl:variable name="tooltipText"><!-- /attribute[@name = $fieldName] -->
            <xsl:value-of select="$x3d.tooltips.document//element[@name = $elementName]/@tooltip" disable-output-escaping="yes"/>
        </xsl:variable>
        <xsl:variable name="fieldTooltip">
            <xsl:if test="(string-length(normalize-space($tooltipText)) > 0)"><!-- doc-available($x3d.tooltips.path) -->
                <xsl:value-of select="replace(replace($tooltipText,'&#8734;','infinity'),'&#960;','pi')" disable-output-escaping="yes"/>
                <!-- consistent javadoc punctuation -->
                <xsl:if test="not(ends-with(normalize-space($tooltipText),'.')) and not(contains($tooltipText,'http')) and not(contains($tooltipText,'mailto')) and not(contains($tooltipText,'ftp'))">
                    <xsl:text>.</xsl:text>
                </xsl:if>
            </xsl:if>
        </xsl:variable>

        <xsl:choose>
            <xsl:when test="(string-length(normalize-space($annotation)) > 0)">
                <xsl:value-of select="$annotation"/>
            </xsl:when>
            <xsl:when test="(string-length(normalize-space($fieldTooltip)) > 0)">
                <xsl:value-of select="substring-before($fieldTooltip,'.')"/>
                <xsl:text>.</xsl:text>
                <xsl:message>
                    <xsl:text>*** Warning: annotation not found in X3DUOM, used tooltip as docstring for </xsl:text>
                    <xsl:value-of select="$elementName"/>
                </xsl:message>
            </xsl:when>
            <xsl:otherwise>
                <xsl:text>X3D element</xsl:text>
                <xsl:message>
                    <xsl:text>*** Warning: no annotation or tooltip found for </xsl:text>
                    <xsl:value-of select="$elementName"/>
                </xsl:message>
            </xsl:otherwise>
        </xsl:choose>
            <xsl:text>
    """</xsl:text>

        <xsl:text>
    # immutable constant functions have getter but no setter - - - - - - - - - -
    @classmethod
    def NAME(cls):
        """ Name of this X3D Node class: </xsl:text>
        <xsl:value-of select="$elementName"/>
        <xsl:text> """
        return '</xsl:text>
        <xsl:value-of select="$elementName"/>
        <xsl:text>'</xsl:text>
        
        <!-- TODO is there a suggested name or form for documentation url? -->
        <xsl:text>
    @classmethod
    def SPECIFICATION_URL(cls):
        """ Extensible 3D (X3D) Graphics International Standard governs the functional architecture for all file formats and programming languages. </xsl:text>
        <xsl:value-of select="InterfaceDefinition/@specificationUrl"/>
        <xsl:text> """
        return '</xsl:text>
        <xsl:value-of select="InterfaceDefinition/@specificationUrl"/>
        <xsl:text>'
    @classmethod
    def TOOLTIP_URL(cls):
        """ X3D Tooltips provide authoring tips, hints and warnings for each node and field in X3D. </xsl:text>
        <xsl:text>https://www.web3d.org/x3d/tooltips/X3dTooltips.html#</xsl:text>
        <xsl:value-of select="$elementName"/>
        <xsl:text> """
        return 'https://www.web3d.org/x3d/tooltips/X3dTooltips.html#</xsl:text>
        <xsl:value-of select="$elementName"/>
        <xsl:text>'</xsl:text>
        <xsl:if test="not(local-name() = 'Statement') and not($elementName = 'ProtoInstance')">
            <xsl:text>
    @classmethod
    def CONTAINERFIELD_DEFAULT(cls):
        """ Default value for containerField attribute in XML encoding (unused in other file encodings) """</xsl:text>
        <xsl:if test="starts-with($elementName,'Metadata')">
            <xsl:text>
        # Caution: default is 'metadata' for X3D version 3, 'value' for X3D version 4</xsl:text>
        </xsl:if>
        <xsl:text>
        return '</xsl:text>
            <xsl:value-of select="InterfaceDefinition/containerField/@default"/>
            <xsl:text>'</xsl:text>
            <!--
            <xsl:text>
    @property # getter - - - - - - - - - -
    def _parentNode(self):
        """ Element name of parent node. """
        return self._parentNode
    @_parentNode.setter #SFNode
    def _parentNode(self, _parentNode):
        """ Parent node. """
        if  _parentNode is None:
            _parentNode = SFNode.DEFAULT_VALUE()
        self._parentNode = _parentNode
    @property # getter - - - - - - - - - -
    def _containerField(self):
        """ field name of parent node, used in XML encoding. """
        return self._containerField
    @_containerField.setter # SFString
    def _containerField(self, _containerField):
        """ Parent node. """
        if  _containerField is None:
            _containerField = self.CONTAINERFIELD_DEFAULT()
        assertValidNMTOKEN(_containerField,'containerField')
        self._containerField = _containerField</xsl:text>
        -->
        </xsl:if>
        
        <!-- Special constants -->
        <xsl:choose>
            <xsl:when test="($elementName = 'X3D')">
                <!-- special constant declarations -->
                <xsl:text disable-output-escaping="yes"><![CDATA[
    XML_HEADER = '<?xml version="1.0" encoding="UTF-8"?>'
    XML_DOCTYPE_X3D_3_0 = '<!DOCTYPE X3D PUBLIC "ISO//Web3D//DTD X3D 3.0//EN" "https://www.web3d.org/specifications/x3d-3.0.dtd">'
    XML_DOCTYPE_X3D_3_1 = '<!DOCTYPE X3D PUBLIC "ISO//Web3D//DTD X3D 3.1//EN" "https://www.web3d.org/specifications/x3d-3.1.dtd">'
    XML_DOCTYPE_X3D_3_2 = '<!DOCTYPE X3D PUBLIC "ISO//Web3D//DTD X3D 3.2//EN" "https://www.web3d.org/specifications/x3d-3.2.dtd">'
    XML_DOCTYPE_X3D_3_3 = '<!DOCTYPE X3D PUBLIC "ISO//Web3D//DTD X3D 3.3//EN" "https://www.web3d.org/specifications/x3d-3.3.dtd">'
    XML_DOCTYPE_X3D_4_0 = '<!DOCTYPE X3D PUBLIC "ISO//Web3D//DTD X3D 4.0//EN" "https://www.web3d.org/specifications/x3d-4.0.dtd">'
    XML_DOCTYPE_X3D_4_1 = '<!DOCTYPE X3D PUBLIC "ISO//Web3D//DTD X3D 4.1//EN" "https://www.web3d.org/specifications/x3d-4.1.dtd">'
    X3D_XML_SCHEMA_ATTRIBUTES_3_0 = "xmlns:xsd='http://www.w3.org/2001/XMLSchema-instance' xsd:noNamespaceSchemaLocation='https://www.web3d.org/specifications/x3d-3.0.xsd'"
    X3D_XML_SCHEMA_ATTRIBUTES_3_1 = "xmlns:xsd='http://www.w3.org/2001/XMLSchema-instance' xsd:noNamespaceSchemaLocation='https://www.web3d.org/specifications/x3d-3.1.xsd'"
    X3D_XML_SCHEMA_ATTRIBUTES_3_2 = "xmlns:xsd='http://www.w3.org/2001/XMLSchema-instance' xsd:noNamespaceSchemaLocation='https://www.web3d.org/specifications/x3d-3.2.xsd'"
    X3D_XML_SCHEMA_ATTRIBUTES_3_3 = "xmlns:xsd='http://www.w3.org/2001/XMLSchema-instance' xsd:noNamespaceSchemaLocation='https://www.web3d.org/specifications/x3d-3.3.xsd'"
    X3D_XML_SCHEMA_ATTRIBUTES_4_0 = "xmlns:xsd='http://www.w3.org/2001/XMLSchema-instance' xsd:noNamespaceSchemaLocation='https://www.web3d.org/specifications/x3d-4.0.xsd'"
    X3D_XML_SCHEMA_ATTRIBUTES_4_1 = "xmlns:xsd='http://www.w3.org/2001/XMLSchema-instance' xsd:noNamespaceSchemaLocation='https://www.web3d.org/specifications/x3d-4.1.xsd'"
    VRML97_HEADER = '#VRML V2.0 utf8'
    CLASSIC_VRML_HEADER_PREFIX = '#VRML V' # followed by X3D version number
    CLASSIC_VRML_HEADER_SUFFIX = ' utf8'

    # TODO include JSON Schema header in JSON documents, once a draft standard is available
    JSON_HEADER = '''{
    "X3D":,
    {
        "encoding":"UTF-8",
        "$id":   "https://www.web3d.org/specifications/x3d-4.0-JSONSchema.json",
        "$schema": "https://json-schema.org/draft/2020-12/schema",
'''

    X3D_XML_VALIDATOR  = "https://savage.nps.edu/X3dValidator"
    X3D_JSON_VALIDATOR = "https://coderextreme.net/X3DJSONLD/src/main/html/validator.html"

    X3DOM_HEADER = """<!DOCTYPE html PUBLIC "-//W3C//DTD XHTML 1.0 Transitional//EN" "https://www.w3.org/TR/xhtml1/DTD/xhtml1-transitional.dtd">

<!-- =================================================================== -->
<!-- embedded X3D scene appears after html/head/script and style entries -->
<!-- =================================================================== -->
<html>
   <head>
      <title></title>
      <meta http-equiv="X-UA-Compatible" content="chrome=1,IE=edge"/>
      <meta http-equiv="Content-Type" content="text/html;charset=utf-8"/>
<script type="text/javascript" src="https://ajax.googleapis.com/ajax/libs/jquery/3.2.1/jquery.min.js"></script>
<!-- Numbered X3DOM release versions: https://doc.x3dom.org/download -->
<!-- Developer X3DOM release version: https://doc.x3dom.org/download/dev -->
<link rel="stylesheet"
            type="text/css"
            href="https://x3dom.org/release/x3dom.css"/>
      <script type="text/javascript" src="https://x3dom.org/release/x3dom-full.js"/>
      <meta name="warning"
            content="Webfonts must be loaded prior to using Text node in X3D scene... see https://x3dom.org/x3dom/example/x3dom_text.html"/>
      <!-- X3DOM needs Web Fonts when an X3D Text node is included -->
      <!-- adapted from https://x3dom.org/x3dom/example/x3dom_text.html and https://web.mit.edu/jmorzins/www/fonts.html -->
      <style type="text/css">
/* ============================================================================= */
@font-face {
  font-family: 'SERIF'; /* default original */
  font-style: normal;
  font-weight: 700;
  src: local('Roman'), url('Roman.ttf') format('truetype');
}
@font-face {
  font-family: 'SERIF'; /* default alternate */
  font-style: normal;
  font-weight: 700;
  src: local('Times New Roman'), local('TimesNewRoman'), url('Times New Roman.ttf') format('truetype');
}
/* ============================================================================= */
@font-face {
  font-family: 'SANS'; /* default original */
  font-style: normal;
  font-weight: 400;
  src: local('Arial'), url('Arial.ttf') format('truetype');
}
@font-face {
  font-family: 'SANS'; /* default alternate */
  font-style: normal;
  font-weight: 400;
  src: local('Helvetica'), url('Helvetica.ttf') format('truetype');
}
/* ============================================================================= */
@font-face {
  font-family: 'TYPEWRITER'; /* default original */
  font-style: normal;
  font-weight: 900;
  src: local('Courier'), url('Courier.ttf') format('truetype');
}
@font-face {
  font-family: 'TYPEWRITER'; /* default alternate */
  font-style: normal;
  font-weight: 900;
  src: local('Courier New'), url('Courier New.ttf') format('truetype');
}
/* ============================================================================= */
</style>
   </head>
   <body>"""
    X3DOM_FOOTER = """
   </body>
</html>
"""]]></xsl:text>
            </xsl:when>
        </xsl:choose>
    
        <xsl:variable name="allFields"    select="InterfaceDefinition/field[(@accessType = 'initializeOnly') or (@accessType = 'inputOutput')]"/>
        <!-- TODO sometimes need to avoid DEF, USE, IS, metadata, class_
        <xsl:variable name="localFields"  select="InterfaceDefinition/field[(@accessType = 'initializeOnly') or (@accessType = 'inputOutput')]
                                                        [not(@name = 'DEF') and not(@name = 'USE') and not(@name = 'IS') and not(@name = 'metadata') and not(@name = 'class_')]"/>
        -->
        <!--
        <xsl:variable name="simpleFields" select="InterfaceDefinition/field[(@accessType = 'initializeOnly') or (@accessType = 'inputOutput')][not(contains(@type,'Node'))]"/>
        <xsl:variable name="nodeFields"   select="InterfaceDefinition/field[(@accessType = 'initializeOnly') or (@accessType = 'inputOutput')][   (contains(@type,'Node'))]"/>
        -->
        <!-- special case, treat component/unit/meta as children (same as Scene) but select fails mysteriously
        <xsl:variable name="allFields">
            <xsl:choose>
                <xsl:when test="($elementName = 'head')">
                    <xsl:value-of select="//Statement[@name='Scene']/InterfaceDefinition/field[(@accessType = 'initializeOnly') or (@accessType = 'inputOutput')]"/>
                </xsl:when>
            <xsl:choose>
                    <xsl:value-of select="InterfaceDefinition/field[(@accessType = 'initializeOnly') or (@accessType = 'inputOutput')]"/>
                </xsl:otherwise>
            </xsl:choose>
        </xsl:variable> -->
        <!-- debug
        <xsl:message>
            <xsl:text>*** $elementName=</xsl:text>
            <xsl:value-of select="$elementName"/>
            <xsl:text>, count($allFields)=</xsl:text>
            <xsl:value-of select="count($allFields)"/>
            <xsl:text>, count($localFields)=</xsl:text>
            <xsl:value-of select="count($localFields)"/>
        </xsl:message> -->
        
        <!-- FIELD_DECLARATIONS() -->
        <xsl:choose>
            <xsl:when test="($elementName = 'head')">
                <!-- brute-force copied from class Scene  :( -->
                <!-- beware: original was tuple of tuples, which failed intermittently/bitterly. list of tuples is better. -->
                <xsl:text>
    @classmethod
    def FIELD_DECLARATIONS(cls):
        """ Field declarations provided for class head include: name, defaultValue, type, accessType, inheritedFrom """
        return [('children', None, FieldType.MFNode, AccessType.inputOutput, 'head')]
    def __init__(self, class_="", id_="", style_="", children=None):
        super().__init__(class_, id_, style_) # fields for _X3DStatement only
        assertValidSFString(class_)
        self.class_ = class_
        assertValidNMTOKEN(id_)
        self.id_ = id_
        assertValidSFString(style_)
        self.style_ = style_
        self.children = children
    @property # getter - - - - - - - - - -
    def class_(self):
        """ Space-separated list of classes, reserved for use by Cascading Stylesheets (CSS). Appended underscore to field name to avoid naming collision with Python reserved word. """
        return self.__class_
    @class_.setter # SFString
    def class_(self, class_):
        if  class_ is None:
            class_ = SFString.DEFAULT_VALUE()
        assertValidSFString(class_)
        self.__class_ = class_
    @property # getter - - - - - - - - - -
    def id_(self):
        """ id_ attribute is a unique identifier for use within HTML pages. Appended underscore to field name to avoid naming collision with Python reserved word. """
        return self.__id
    @id_.setter # SFString
    def id_(self, id_):
        if  id_ is None:
            id_ = SFString.DEFAULT_VALUE()
        assertValidNMTOKEN(id_)
        self.__id = id_
    @property # getter - - - - - - - - - -
    def style_(self):
        """ Space-separated list of classes, reserved for use by Cascading Stylesheets (CSS). Appended underscore to field name to avoid naming collision with Python reserved word. """
        return self.__style_
    @style_.setter # SFString
    def style_(self, style_):
        if  style_ is None:
            style_ = SFString.DEFAULT_VALUE()
        assertValidSFString(style_)
        self.__style_ = style_
    @property # getter - - - - - - - - - -
    def children(self):
        """ The head statement has children consisting of component, unit and meta statements. """
        return self.children
    @children.setter # MFNode
    def children(self, children):
        if  children is None:
            children = MFNode.DEFAULT_VALUE()
        assertValidMFNode(children)
        self.children = children</xsl:text>
            </xsl:when>
            <xsl:otherwise>
                
        <!-- field default values -->
        <xsl:for-each select="$allFields">
                <xsl:sort select="(@name = 'style')"/>
                <xsl:sort select="(@name = 'id')"/>
                <xsl:sort select="(@name = 'class')"/>
                <xsl:sort select="(@name = 'metadata')"/>
                <xsl:sort select="(@name = 'IS')"/>
                <xsl:sort select="(@name = 'USE')"/>
                <xsl:sort select="(@name = 'DEF')"/>
                <xsl:sort select="(@type='MFNode')"/>
                <xsl:sort select="(@type='SFNode') and not(@name = 'IS') and not(@name = 'metadata')"/>
                <xsl:sort select="not(contains(@type,'Node')) and not(@name = 'DEF') and not(@name = 'USE') and not(@name = 'class') and not(@name = 'id') and not(@name = 'style')"/>

            <xsl:variable name="fieldName">
                <xsl:call-template name="fieldName">
                    <xsl:with-param name="name" select="@name"/>
                </xsl:call-template>
            </xsl:variable>
            <xsl:variable name="defaultValue">
                <xsl:call-template name="pythonValue">
                    <xsl:with-param name="x3dValue" select="@default"/>
                    <xsl:with-param name="x3dType" select="@type"/>
                </xsl:call-template>
            </xsl:variable>
            <xsl:variable name="correctedType">    
                <xsl:choose>
                    <xsl:when test="(@type = 'xs:NMTOKEN')">
                        <xsl:text>SFString</xsl:text>
                    </xsl:when>
                    <xsl:otherwise>
                        <xsl:value-of select="@type"/>
                    </xsl:otherwise>
                </xsl:choose>
            </xsl:variable>
            
            <xsl:if test="(position() = 1)">
                <xsl:text>
    @classmethod
    def FIELD_DECLARATIONS(cls):
        """ Field declarations provided for class </xsl:text>
        <xsl:value-of select="$elementName"/><!-- this object -->
        <xsl:text> include: name, defaultValue, type, accessType, inheritedFrom """
        return [</xsl:text>
            </xsl:if>
            <!-- avoid duplicate fields problem in X3DUOM, e.g. ParticleSet geometry (TODO fix X3DUOM) -->
            <xsl:choose>
                <xsl:when test="not(preceding-sibling::*[@name = $fieldName])">
                    <xsl:text>
        </xsl:text><!-- pylint requires 12 columns of whitespace -->
                    <xsl:text>('</xsl:text>
                    <xsl:value-of select="$fieldName"/>
                    <xsl:text>', </xsl:text>
                    <xsl:value-of select="$defaultValue"/>
                    <xsl:text>, FieldType.</xsl:text>
                    <xsl:value-of select="$correctedType"/>
                    <xsl:text>, AccessType.</xsl:text>
                    <xsl:value-of select="@accessType"/>
                    <xsl:text>, '</xsl:text>
                    <xsl:choose>
                        <xsl:when test="(string-length(@inheritedFrom) > 0)">
                            <xsl:value-of select="@inheritedFrom"/>
                        </xsl:when>
                        <xsl:otherwise>
                            <xsl:value-of select="$elementName"/><!-- this object -->
                        </xsl:otherwise>
                    </xsl:choose>
                    <xsl:text>'</xsl:text>
                    <xsl:text>)</xsl:text>
                    <xsl:choose>
                        <xsl:when test="not(position() = last())">
                            <xsl:text>,</xsl:text><!-- pylint requires consistently indenting each value -->
                        </xsl:when>
                        <xsl:otherwise>
                            <!-- more to follow below <xsl:text>]</xsl:text> -->
                        </xsl:otherwise>
                    </xsl:choose>
                </xsl:when>
                <xsl:otherwise>
                    <xsl:message>
                        <xsl:text>*** Warning, duplicate field encountered in X3DUOM: </xsl:text>
                        <xsl:value-of select="$elementName"/>
                        <xsl:text> </xsl:text>
                        <xsl:value-of select="$fieldName"/>
                    </xsl:message>
                </xsl:otherwise>
            </xsl:choose>
        </xsl:for-each>
        <xsl:if test="not(local-name() = 'Statement') and not($elementName = 'ProtoInstance')">
            <xsl:text>,</xsl:text>
            <xsl:if test="starts-with($elementName,'HAnim') and not($elementName = 'HAnimHumanoid')">
                <xsl:text>
        ('_humanoidNode', '', FieldType.SFNode, AccessType.inputOutput, 'X3DNode'),</xsl:text>
            </xsl:if>
            <xsl:text>
        ('_parentNode', '', FieldType.SFNode, AccessType.inputOutput, 'X3DNode'),
        ('_containerField', '</xsl:text>
            <xsl:value-of select="InterfaceDefinition/containerField/@default"/>
            <xsl:text>', FieldType.SFString, AccessType.inputOutput, 'X3DNode') # current name of SFNode/MFNode parentNode field
        </xsl:text>
        </xsl:if>
        <xsl:if test="($elementName = 'fieldValue')">
            <xsl:text>,</xsl:text>
            <xsl:text>
        ('type_', '', FieldType.SFString, AccessType.inputOutput, 'X3DStatement') # 'type_' is distinct from built-in 'type'
        </xsl:text>
        </xsl:if>
        <xsl:text>]
    # </xsl:text><xsl:value-of select="$elementName"/><xsl:text> initialization constructor - - - - - - - - - -
    def __init__(self</xsl:text>
        <!-- , XML=None -->
        <!-- field declarations as parameters -->
        <xsl:if test="$allFields">
            <xsl:text>,</xsl:text>
            <xsl:for-each select="$allFields">
                <!-- all fields get initial values so that any-order invocation of __init__.py is supported -->
                <xsl:sort select="(@name = 'style')"/>
                <xsl:sort select="(@name = 'id')"/>
                <xsl:sort select="(@name = 'class')"/>
                <xsl:sort select="(@name = 'metadata')"/>
                <xsl:sort select="(@name = 'IS')"/>
                <xsl:sort select="(@name = 'USE')"/>
                <xsl:sort select="(@name = 'DEF')"/>
                <xsl:sort select="(@type='MFNode')"/>
                <xsl:sort select="(@type='SFNode') and not(@name = 'IS') and not(@name = 'metadata')"/>
                <xsl:sort select="not(contains(@type,'Node')) and not(@name = 'DEF') and not(@name = 'USE') and not(@name = 'class') and not(@name = 'id') and not(@name = 'style')"/>
                <xsl:if test="(position() = 1)">
                  <xsl:text>*,
        # relational arguments, keyword only: </xsl:text>
                  <xsl:text>https://pylint.pycqa.org/en/latest/user_guide/messages/refactor/too-many-positional-arguments.html</xsl:text>
                </xsl:if>
                
                <xsl:variable name="fieldName">
                    <xsl:call-template name="fieldName">
                        <xsl:with-param name="name" select="@name"/>
                    </xsl:call-template>
                </xsl:variable>
                <xsl:variable name="defaultValue">
                    <xsl:call-template name="pythonValue">
                        <xsl:with-param name="x3dValue" select="@default"/>
                        <xsl:with-param name="x3dType" select="@type"/>
                    </xsl:call-template>
                </xsl:variable>
                <!-- avoid duplicate fields problem in X3DUOM, e.g. ParticleSet geometry (TODO fix X3DUOM) -->
                <xsl:if test="not(preceding-sibling::*[@name = $fieldName])">
                    <xsl:text>
        </xsl:text><!-- indent each field -->
                    <!-- might be overloading reserved word or class name in parameter list, can't be helped -->
                    <xsl:value-of select="$fieldName"/>
                    <xsl:text>=</xsl:text>
                    <xsl:choose>
                        <!-- avoid pylint (dangerous-default-value) warnings, Pylint W0102: Dangerous default value [] as argument -->
                        <xsl:when test="(@type='SFNode')">
                            <!-- initialization occurs property getter/setter -->
                            <xsl:text>None</xsl:text> 
                        </xsl:when>
                        <xsl:when test="(@type='MFNode')">
                            <!-- initialization occurs property getter/setter -->
                            <xsl:text>None</xsl:text> 
                        </xsl:when>
                        <!-- pylint reports that empty array [] is a dangerous initializer, and so not used -->
                        <xsl:when test="starts-with(@type,'MF') and ((string-length($defaultValue) = 0) or ($defaultValue = '[]'))">
                            <!-- initialization occurs property getter/setter -->
                            <xsl:text>None</xsl:text> 
                        </xsl:when>
                        <!-- pylint reports that initialization array [] is mutable, and so initialization goes in method body instead -->
                        <xsl:when test="starts-with($defaultValue, '[')">
                            <!-- initialization occurs in method body -->
                            <xsl:text>None</xsl:text> 
                        </xsl:when>
                        <xsl:otherwise>
                            <xsl:value-of select="$defaultValue"/>
                        </xsl:otherwise>
                    </xsl:choose>
                    
                    <xsl:if test="(position() != last())">
                        <xsl:text>,</xsl:text>
                    </xsl:if>
                    
                    <xsl:variable name="overridesBuiltin" select="(@name = 'type') or ($fieldName = 'dir') or (@name = 'range')"/>
                    <!-- multiple disable codes on single line https://stackoverflow.com/a/23542817/5825237 -->
                    <xsl:choose>
                        <xsl:when test="starts-with($defaultValue, '[') and $overridesBuiltin">
                            <!-- initialization occurs in method body -->
                            <xsl:text> # pylint: disable=unused-argument, redefined-builtin</xsl:text> 
                        </xsl:when>
                        <xsl:when test="starts-with($defaultValue, '[')">
                            <!-- initialization occurs in method body -->
                            <xsl:text> # pylint: disable=unused-argument</xsl:text>
                        </xsl:when>
                        <xsl:when test="$overridesBuiltin">
                            <xsl:text> # pylint: disable=redefined-builtin</xsl:text>
                        </xsl:when>
                    </xsl:choose>
                    
                </xsl:if>
            </xsl:for-each>
            <!-- additional utility fields -->
            <!-- X3Dv3 watchList is alias for X3Dv4 children, no field needed
            <xsl:if test="($elementName='LoadSensor')">
                <xsl:text>,
        watchList=None</xsl:text>
            </xsl:if> -->
            <xsl:if test="($elementName='ProtoDeclare')">
                <!-- handle contained Comment objects -->
                <xsl:text>,
        children=None</xsl:text>
            </xsl:if>
            <xsl:if test="starts-with($elementName,'HAnim') and not($elementName = 'HAnimHumanoid')">
                <xsl:text>,
        _humanoidNode=None</xsl:text>
            </xsl:if>
            <xsl:if test="not(local-name() = 'Statement') and not($elementName = 'ProtoInstance')">
                <xsl:text>,
        _parentNode=None,
        _containerField='</xsl:text>
                <xsl:value-of select="InterfaceDefinition/containerField/@default"/>
                <xsl:text>'</xsl:text>
            </xsl:if>
            <xsl:if test="($elementName = 'fieldValue')">
                <xsl:text>,
        type_=''</xsl:text>
            </xsl:if>
            <!-- https://sourceforge.net/p/x3d/tickets/148 -->
            <xsl:text>):
        """The asterisk in the function signature determines that parameters have to be passed as keywords, not positional parameters, in this function."""</xsl:text>
        </xsl:if>

        <xsl:choose>
            <xsl:when test="(local-name() = 'ConcreteNode')">
            <xsl:text>
        # if _DEBUG: print('...DEBUG... in </xsl:text>
                <xsl:value-of select="local-name()"/>
                <xsl:text> </xsl:text>
                <xsl:value-of select="@name"/>
                <!-- discussion to avoid use of super(), especially when explicit superclass is known - but self can become problematic.
                     see Mark Lutz, Learning Python, 5th edition, pp. 1076-1086 -->
                <xsl:text> __init__ calling super.__init__(' + str(DEF) + ',' + str(USE) + ',' + str(class_) + ',' + str(id_) + ',' + str(style_) + ',' + str(metadata) + ',' + str(IS) + ')', flush=True)
        super().__init__(DEF, USE, class_, id_, style_, IS, metadata) # fields for _X3DNode only</xsl:text>
            </xsl:when>
            <xsl:when test="(local-name() = 'Statement')">
                <!-- discussion to avoid use of super(), especially when explicit superclass is known - but self can become problematic.
                     see Mark Lutz, Learning Python, 5th edition, pp. 1076-1086 -->
                <xsl:text>
        # if _DEBUG: print('...DEBUG... in </xsl:text>
                <xsl:value-of select="local-name()"/>
                <xsl:text> </xsl:text>
                <xsl:value-of select="@name"/>
                <xsl:text> __init__ calling super.__init__(' + str(class_) + ',' + str(id_) + ',' + str(style_) +  + ')', flush=True)
        super().__init__(class_, id_, style_) # fields for _X3DStatement only</xsl:text>
            </xsl:when>
        </xsl:choose>
        
        <!-- field initializations -->
        <xsl:for-each select="$allFields">
            <xsl:sort select="(@name = 'style')"/>
            <xsl:sort select="(@name = 'id')"/>
            <xsl:sort select="(@name = 'class')"/>
            <xsl:sort select="(@name = 'metadata')"/>
            <xsl:sort select="(@name = 'IS')"/>
            <xsl:sort select="(@name = 'USE')"/>
            <xsl:sort select="(@name = 'DEF')"/>
            <xsl:sort select="(@type='MFNode')"/>
            <xsl:sort select="(@type='SFNode') and not(@name = 'IS') and not(@name = 'metadata')"/>
            <xsl:sort select="not(contains(@type,'Node')) and not(@name = 'DEF') and not(@name = 'USE') and not(@name = 'class')  and not(@name = 'id') and not(@name = 'style')"/>

            <xsl:variable name="fieldName">
                <xsl:call-template name="fieldName">
                    <xsl:with-param name="name" select="@name"/>
                </xsl:call-template>
            </xsl:variable>
            
            <xsl:variable name="defaultValue">
                <xsl:call-template name="pythonValue">
                    <xsl:with-param name="x3dValue" select="@default"/>
                    <xsl:with-param name="x3dType" select="@type"/>
                </xsl:call-template>
            </xsl:variable>
            
            <!-- ensure values are checked at instantiation, ticket 151.1 https://sourceforge.net/p/x3d/tickets/151 -->
            <xsl:if test="not($fieldName = 'DEF')      and not($fieldName = 'USE') and
                          not($fieldName = 'class_')   and
                          not($fieldName = 'metadata') and not($fieldName = 'IS')">
                
                <xsl:text>
        assertValid</xsl:text>
                <xsl:choose>
                    <xsl:when test="($fieldName = 'DEF') or ($fieldName = 'USE') or ($fieldName = 'AS') or ($fieldName = 'name') or 
                                    ($fieldName = 'id_') or ($fieldName = 'importedDEF') or ($fieldName = 'inlineDEF') or
                                    ($fieldName = 'nodeField') or ($fieldName = 'protoField') or
                                    ($fieldName = 'fromNode') or ($fieldName = 'toNode') or ($fieldName = 'fromField') or ($fieldName = 'toField')">
                        <xsl:text>NMTOKEN</xsl:text>
                    </xsl:when>
                    <xsl:otherwise>
                        <xsl:value-of select="@type"/>
                    </xsl:otherwise>
                </xsl:choose>
                <xsl:text>(</xsl:text>
                <xsl:value-of select="$fieldName"/>
                <xsl:text>)</xsl:text>
            </xsl:if>
            
            <!-- do not redeclare fields included in X3DNode or X3DStatement -->
            <xsl:if test="not($fieldName = 'DEF')      and not($fieldName = 'USE') and
                          not($fieldName = 'class_')   and not($fieldName = 'id')  and not($fieldName = 'style') and
                          not($fieldName = 'metadata') and not($fieldName = 'IS')">
                <xsl:text>
        self.</xsl:text>
                <xsl:value-of select="$fieldName"/>
                <xsl:text> = </xsl:text>
                <xsl:value-of select="$fieldName"/>
                <!-- pylint reports that initialization array [] is mutable, and so initialization goes in method body
                <xsl:choose>
                    <xsl:when test="starts-with($defaultValue, '[')">
                        <xsl:value-of select="$defaultValue"/>
                    </xsl:when>
                    <xsl:otherwise>
                    </xsl:otherwise>
                </xsl:choose> -->
            </xsl:if>
        </xsl:for-each>
        <xsl:if test="($elementName='ProtoDeclare')">
            <!-- handle contained Comment objects -->
            <xsl:text>
        self.children = children # supports inclusion of Comment objects</xsl:text>
        </xsl:if>
        <xsl:if test="not(local-name() = 'Statement') and not($elementName = 'ProtoInstance')">
        <!-- TODO confirm whether superfluous since defined in X3DNode
        -->
            <xsl:text>
        # https://stackoverflow.com/questions/35701624/pylint-w0212-protected-access#comment107679180_35701863
        self._parentNode     = _parentNode     # pylint: disable=protected-access
        self._containerField = _containerField # pylint: disable=protected-access</xsl:text>
        </xsl:if>
        <xsl:if test="($elementName = 'fieldValue')">
            <xsl:text>
        self.type_=type</xsl:text>
        </xsl:if>
        <xsl:choose>
            <xsl:when test="($elementName = 'HAnimHumanoid')">
                <xsl:text>
        self._UpdateHumanoidReferences()
        ### print("[loop update] ??? HAnimHumanoid __init__() complete, looking for automatic invocation of __post_init__()")
        ### print("[loop update] ??? why must post_init be directly invoked, since it it overriding a built-in class function?")
        ### self.post_init()
    # https://docs.python.org/3/library/dataclasses.html#dataclasses.__post_init__
    # def __post_init__(self): # overriding __post_init__ does not appear to work
        # super().__init__() # recommended by python documentation
        ### print("[loop update] HAnimHumanoid post_init invoked!!!") ### self._UpdateHumanoidReferences()")
        # self._UpdateHumanoidReferences()
    def _UpdateHumanoidReferences(self):
        ### print("[loop update] HAnimHumanoid invocation _UpdateHumanoidReferences()")
        # repeat for all MFNode fields</xsl:text>
                <xsl:for-each select="$allFields[@type = 'MFNode']">
                    <!-- process skeleton field first to support tree-walk setting of _parentNode -->
                    <xsl:sort select="not(@name='skeleton')"/>
                    <xsl:sort select="   (@name='skeleton')"/>
                    
                    <xsl:variable name="fieldName">
                        <xsl:call-template name="fieldName">
                            <xsl:with-param name="name" select="@name"/>
                        </xsl:call-template>
                    </xsl:variable>
                    <xsl:text>
        ### print("[loop update] </xsl:text>
                    <xsl:value-of select="$elementName"/>
                    <xsl:text> number of contained </xsl:text>
                    <xsl:value-of select="$fieldName"/>
                    <xsl:text> nodes: " + str(len(self.</xsl:text>
                    <xsl:value-of select="$fieldName"/>
                    <xsl:text>)))
        if self and hasattr(self,"</xsl:text><xsl:value-of select="$fieldName"/><xsl:text>") and self.</xsl:text><xsl:value-of select="$fieldName"/><xsl:text>:
            ### print("[loop update] HAnimHumanoid self.</xsl:text><xsl:value-of select="$fieldName"/><xsl:text>=" + str(self.</xsl:text><xsl:value-of select="$fieldName"/><xsl:text>))
            for each in self.</xsl:text><xsl:value-of select="$fieldName"/><xsl:text>:
                if not each.NAME().startswith('HAnim') or each.USE:
                    continue
                ### print("[loop update] inside for each in self.</xsl:text><xsl:value-of select="$fieldName"/><xsl:text>: each.NAME()=" + each.NAME())
                each._humanoidNode   = self # pylint: disable=protected-access
                ### print("[loop update] HAnimHumanoid _UpdateHumanoidReferences(): each._humanoidNode=" + repr(each._humanoidNode)) # debug
                isValidHAnimDEF(each._humanoidNode, each.DEF, each.name) # pylint: disable=protected-access
                if each.NAME().startswith('HAnim') and not each.USE: # pylint: disable=protected-access
                    each._UpdateHumanoidReferences(_humanoidNode=self) # pylint: disable=protected-access</xsl:text>
                </xsl:for-each>
            </xsl:when>
            <xsl:when test="starts-with($elementName,'HAnim') and not($elementName = 'HAnimHumanoid')">
                <xsl:text>
        self._humanoidNode = _humanoidNode
        self._UpdateHumanoidReferences()
    def _UpdateHumanoidReferences(self, _humanoidNode=None):
        ### print("[loop update] </xsl:text><xsl:value-of select="$elementName"/><xsl:text> invocation _UpdateHumanoidReferences(" + repr(_humanoidNode) + ")")
        if _humanoidNode and isinstance(_humanoidNode,HAnimHumanoid):
            self._humanoidNode   = _humanoidNode
            ### print("**** found _humanoidNode 1")
        elif self._parentNode and self._parentNode.NAME() == "HAnimHumanoid":
            self._humanoidNode   = self._parentNode
            ### print("**** found _humanoidNode 2")
        elif self._parentNode and  hasattr(self._parentNode,"_humanoidNode"):
            self._humanoidNode   = getattr(self._parentNode,"_humanoidNode")
            ### print("**** found _humanoidNode 3")
        else:
            self._humanoidNode   = None
        if not self.USE:
        #   print("[debug init] self._parentNode=" + repr(self._parentNode))_UpdateHumanoidReferences
            self._findHumanoidAncestor()
        #   print("[debug init] </xsl:text><xsl:value-of select="$elementName"/><xsl:text> isValidHAnimDEF(" + repr(self._humanoidNode) + ",'" + str(self.DEF) + "','" + str(self.name) + "')")
            isValidHAnimDEF(self._humanoidNode, self.DEF, self.name)</xsl:text>
            <xsl:if test="($elementName = 'HAnimJoint') or ($elementName = 'HAnimSEgment')">
            <xsl:text>
            for each in self.children:
                if not each.NAME().startswith('HAnim') or each.USE:
                    continue
                ### print("[loop update] inside for each in self.children: each.NAME()=" + each.NAME())
                each._humanoidNode   = self._humanoidNode # pylint: disable=protected-access
                ### print("[loop update] </xsl:text><xsl:value-of select="$elementName"/><xsl:text> _UpdateHumanoidReferences(): each._humanoidNode=" + repr(each._humanoidNode)) # debug
                isValidHAnimDEF(each._humanoidNode, each.DEF, each.name) # pylint: disable=protected-access
                if each.NAME().startswith('HAnim') and not each.USE: # pylint: disable=protected-access
                    each._UpdateHumanoidReferences(_humanoidNode=self) # pylint: disable=protected-access</xsl:text>
            </xsl:if>
            <xsl:text>
    def _findHumanoidAncestor(self):
        """ If still needed, walk up the HAnim tree to find reference to the HAnimHumanoid """
        if hasattr(self,"_humanoidNode") and isinstance(self._humanoidNode,HAnimHumanoid):
            return True
        if hasattr(self,"_parentNode"):
            nextParent = self._parentNode
        else:
            nextParent = self
        ### print("[debug] _findHumanoidAncestor inside loop for " + repr(self) + " name='" + self.name + "', initial nextParent=" + repr(nextParent))
        while nextParent is not None:
            if isinstance(nextParent,HAnimHumanoid):
                self._humanoidNode   = nextParent
                return True
            if hasattr(nextParent,"_parentNode") and isinstance(nextParent._parentNode,HAnimHumanoid): # pylint: disable=protected-access
                self._humanoidNode   = nextParent._parentNode # pylint: disable=protected-access
                return True
            if hasattr(nextParent,"_parentNode"):
                nextParent   = nextParent._parentNode # keep walking up the HAnim tree # pylint: disable=protected-access
                ### print("[debug] _findHumanoidAncestor walking up tree, nextParent=" + repr(nextParent))
            else:
                nextParent = None
        ### print("[debug] _findHumanoidAncestor fail")
        return False</xsl:text>
            </xsl:when>
            <xsl:when test="($elementName = 'fieldValue')">
                <xsl:text>
        self.type_=type_ # convenience property matching corresponding field declaration</xsl:text>
            </xsl:when>
        </xsl:choose>
        <!-- end of __init__ constructor -->
        
        <xsl:if test="($elementName = 'fieldValue')">
                <xsl:text>
    @property # getter - - - - - - - - - -
    # convenience property matching corresponding field declaration
    def type_(self):
        """ Computed type of this fieldValue corresponding to corresponding field declaration. """
        if self.__type_ is None:
            self.__type_ = 'SFString'
        ### print('*** need to find fieldValue type_, using type_=' + str(self.__type_))
        return self.__type_
    @type_.setter # SFString
    def type_(self, type_):
        if  type_ is None:
            type_ = SFString.NAME()
            # if _DEBUG: print('...DEBUG... set type_ to SFString.NAME()=' + str(SFString.NAME()))
        assertValidSFString(type_)
    ### assertValidFieldType('type_', type_) # something strange is happening here
        self.__type_ = type_</xsl:text>
            </xsl:if>
            
        <!-- TODO unused?
        <xsl:if test="starts-with($elementName,'HAnim') and not($elementName = 'HAnimHumanoid')">
            <xsl:text>
    def DEF(self, DEF): # override
        super().DEF()
        ### try:
        if self is not None and hasattr(self,"_humanoidNode"):
            isValidHAnimDEF(self._humanoidNode, DEF, self.name)
        ### except Exception as exception:
        ###     print("incorrect invocation, raises exception: if self._humanoidNode: 1")
        ###     pass</xsl:text>
        </xsl:if>
        -->
        
        <!-- property of each field in this element -->
        <xsl:for-each select="$allFields">
                <xsl:sort select="(@name = 'style')"/>
                <xsl:sort select="(@name = 'id')"/>
                <xsl:sort select="(@name = 'class')"/>
                <xsl:sort select="(@name = 'metadata')"/>
                <xsl:sort select="(@name = 'IS')"/>
                <xsl:sort select="(@name = 'USE')"/>
                <xsl:sort select="(@name = 'DEF')"/>
                <xsl:sort select="(@type='MFNode')"/>
                <xsl:sort select="(@type='SFNode') and not(@name = 'IS') and not(@name = 'metadata')"/>
                <xsl:sort select="not(contains(@type,'Node')) and not(@name = 'DEF') and not(@name = 'USE') and not(@name = 'class') and not(@name = 'id') and not(@name = 'style')"/>

            <xsl:variable name="fieldName">
                <xsl:call-template name="fieldName">
                    <xsl:with-param name="name" select="@name"/>
                </xsl:call-template>
            </xsl:variable>
            <xsl:variable name="defaultValue">
                <xsl:call-template name="pythonValue">
                    <xsl:with-param name="x3dValue" select="@default"/>
                    <xsl:with-param name="x3dType" select="@type"/>
                </xsl:call-template>
            </xsl:variable>
            <xsl:variable name="acceptableNodeTypes">
                <xsl:choose>
                    <xsl:when test="(@acceptableNodeTypes = 'Scene') or (@acceptableNodeTypes = 'head') or (@acceptableNodeTypes = 'IS')">
                        <xsl:text>object</xsl:text><!--  -->
                        <!-- TODO refer to class without creating instance, not local variable for disambiguation of field names and element names -->
                        <!-- https://stackoverflow.com/questions/2168964/how-to-create-a-class-instance-without-calling-initializer
                        <xsl:value-of select="@acceptableNodeTypes"/>
                        <xsl:text>.__new__(</xsl:text>
                        <xsl:value-of select="@acceptableNodeTypes"/>
                        <xsl:text>)</xsl:text> -->
                    </xsl:when>
                    <xsl:when test="contains(@acceptableNodeTypes,'|')">
                        <xsl:text>(</xsl:text>
                        <xsl:for-each select="tokenize(@acceptableNodeTypes,'\|')">
                            <xsl:if test="starts-with(.,'X3D')">
                                <xsl:text>_</xsl:text><!-- abstract node type -->
                            </xsl:if>
                            <xsl:value-of select="."/>
                            <xsl:text>,</xsl:text>
                        </xsl:for-each>
                        <xsl:text>ProtoInstance</xsl:text>
                        <xsl:text>)</xsl:text>
                        <!-- construction diagnostic
                        <xsl:if test="contains(@acceptableNodeTypes,'X3D')">
                            <xsl:message>
                                <xsl:text>*** </xsl:text>
                                <xsl:value-of select="$elementName"/>
                                <xsl:text> </xsl:text>
                                <xsl:value-of select="$fieldName"/>
                                <xsl:text> @acceptableNodeTypes='</xsl:text>
                                <xsl:value-of select="@acceptableNodeTypes"/>
                                <xsl:text>' list includes an X3D abstract node type, need to insert underscore...</xsl:text>
                            </xsl:message>
                        </xsl:if> -->
                    </xsl:when>
                    <xsl:when test="(string-length(@acceptableNodeTypes) > 0)">
                        <xsl:text>(</xsl:text>
                        <!-- single value -->
                        <xsl:if test="starts-with(@acceptableNodeTypes,'X3D')">
                            <xsl:text>_</xsl:text><!-- abstract node type -->
                        </xsl:if>
                        <xsl:value-of select="@acceptableNodeTypes"/>
                        <xsl:text>,ProtoInstance</xsl:text>
                        <xsl:text>)</xsl:text>
                    </xsl:when>
                    <xsl:otherwise>
                        <xsl:text>object</xsl:text>
                    </xsl:otherwise>
                </xsl:choose>
            </xsl:variable>
            <xsl:variable name="correctedType">    
                <xsl:choose>
                    <xsl:when test="(@type = 'xs:NMTOKEN')">
                        <xsl:text>SFString</xsl:text>
                    </xsl:when>
                    <xsl:otherwise>
                        <xsl:value-of select="@type"/>
                    </xsl:otherwise>
                </xsl:choose>
            </xsl:variable>
            
            <!-- debug
            <xsl:variable name="inheritanceName"           select="../Inheritance/@baseType"/>
            <xsl:variable name="additionalInheritanceName" select="../AdditionalInheritance/@baseType"/>
            <xsl:variable name="upperFieldName"            select="concat(upper-case(substring(@name,1,1)),substring(@name,2))"/>
            <xsl:variable name="isNodeType"                select="(@type = 'SFNode') or (@type = 'MFNode')"/>
            <xsl:message>
                <xsl:value-of select="$elementName"/>
                <xsl:text> fieldName=</xsl:text>
                <xsl:value-of select="$fieldName"/>
                <xsl:text>, upperFieldName=</xsl:text>
                <xsl:value-of select="$upperFieldName"/>
                <xsl:text>, inheritanceName=</xsl:text>
                <xsl:value-of select="$inheritanceName"/>
                <xsl:text>, isNodeType=</xsl:text>
                <xsl:value-of select="$isNodeType"/>
                <xsl:if test="(string-length($additionalInheritanceName) > 0)">
                    <xsl:text>, additionalInheritanceName=</xsl:text>
                    <xsl:value-of select="$additionalInheritanceName"/>
                </xsl:if>
            </xsl:message> -->
            
            <!-- do not redeclare fields included in X3DNode and X3DStatement to avoid inconsistent method resolution order (MRO) -->
            <xsl:if test="not($fieldName = 'DEF')      and not($fieldName = 'USE') and
                          not($fieldName = 'class_')   and not($fieldName = 'id')  and not($fieldName = 'style') and
                          not($fieldName = 'metadata') and not($fieldName = 'IS')">
                <xsl:text>
    @property # getter - - - - - - - - - -
    def </xsl:text>
                <xsl:value-of select="$fieldName"/>
                <xsl:text>(self):</xsl:text>
                <xsl:variable name="tooltipText">
                    <xsl:choose>
                        <xsl:when test="($elementName = 'meta') and ($fieldName = 'httpequiv')">
                            <!-- some field names got munged -->
                            <xsl:value-of select="$x3d.tooltips.document//element[@name = $elementName]/attribute[@name = 'http-equiv']/@tooltip" disable-output-escaping="yes"/>
                        </xsl:when>
                        <xsl:otherwise>
                            <!-- some field names have underscores to avoid collisions with Python reserved words -->
                            <xsl:value-of select="$x3d.tooltips.document//element[@name = $elementName]/attribute[@name = translate($fieldName,'_','')]/@tooltip" disable-output-escaping="yes"/>
                        </xsl:otherwise>
                    </xsl:choose>
                </xsl:variable>
                <xsl:variable name="fieldTooltip">
                    <xsl:if test="(string-length(normalize-space($tooltipText)) > 0)"><!-- doc-available($x3d.tooltips.path) -->
                            <xsl:value-of select="replace(replace($tooltipText,'&#8734;','infinity'),'&#960;','pi')" disable-output-escaping="yes"/>
                            <!-- consistent javadoc punctuation -->
                            <xsl:if test="not(ends-with(normalize-space($tooltipText),'.')) and not(contains($tooltipText,'http')) and not(contains($tooltipText,'mailto')) and not(contains($tooltipText,'ftp'))">
                                <xsl:text>.</xsl:text>
                            </xsl:if>
                    </xsl:if>
                </xsl:variable>
                <!-- insert docstring """ tooltip """ -->
                <xsl:choose>
                    <xsl:when test="($fieldName = 'class_')"><!-- TODO handled at top? -->
                        <xsl:text>
        """</xsl:text>
                        <xsl:text> Space-separated list of classes, reserved for use by Cascading Stylesheets (CSS).</xsl:text>
                        <xsl:text> Appended underscore to field name to avoid naming collision with Python reserved word. </xsl:text>
                        <xsl:text>"""</xsl:text>
                    </xsl:when>
                    <xsl:when test="($fieldName = 'id_')">
                        <xsl:text>
        """</xsl:text>
                        <xsl:text> id_ attribute is a unique identifier for use within HTML pages.</xsl:text>
                        <xsl:text> Appended underscore to field name to avoid naming collision with Python reserved word. </xsl:text>
                        <xsl:text>"""</xsl:text>
                    </xsl:when>
                    <xsl:when test="($fieldName = 'sourceCode')">
                        <xsl:text>
        """</xsl:text>
                        <xsl:text> Embedded source code for a local program. </xsl:text>
                        <xsl:text>"""</xsl:text>
                    </xsl:when>
                    <xsl:when test="($fieldName = 'style_')">
                        <xsl:text>
        """</xsl:text>
                        <xsl:text> Space-separated list of classes, reserved for use by Cascading Stylesheets (CSS).</xsl:text>
                        <xsl:text> Appended underscore to field name to avoid naming collision with Python reserved word. </xsl:text>
                        <xsl:text>"""</xsl:text>
                    </xsl:when>
                    <xsl:when test="(string-length(normalize-space($fieldTooltip)) > 0)">
                        <xsl:text>
        """</xsl:text>
                        <xsl:value-of select="normalize-space(substring-before(substring-after($fieldTooltip,']'),'.'))"/>
                        <xsl:text>.</xsl:text>
                        <xsl:text>"""</xsl:text>
                    </xsl:when>
                    <xsl:when test="starts-with($fieldName, 'field') or ($fieldName = 'children')">
                        <xsl:text>
        """</xsl:text>
                        <xsl:value-of select="$fieldName"/>
                        <xsl:text> children are nodes, statements and comments if corresponding type='SFNode' or 'MFNode'.</xsl:text>
                        <xsl:text>"""</xsl:text>
                    </xsl:when>
                    <xsl:when test="($fieldName, 'meta') or ($fieldName = 'httpequiv')">
                        <xsl:text>
        """</xsl:text>
                        <xsl:value-of select="$fieldName"/>
                        <xsl:text> children are nodes, statements and comments if corresponding type='SFNode' or 'MFNode'.</xsl:text>
                        <xsl:text>"""</xsl:text>
                    </xsl:when>
                    <xsl:when test="(string-length($fieldTooltip) = 0)">
                        <xsl:message>
                            <xsl:text>*** TODO node.field tooltip not found: </xsl:text>
                            <xsl:value-of select="$elementName"/>
                            <xsl:text>.</xsl:text>
                            <xsl:value-of select="translate($fieldName,'_','')"/>
                        </xsl:message>
                    </xsl:when>
                </xsl:choose>

                <xsl:choose>
                    <xsl:when test="(@type = 'SFNode') or (@type = 'MFNode')">
                        <xsl:text>
        return self._</xsl:text>
                        <xsl:value-of select="$fieldName"/>
                        <!--
                        <xsl:text>
        try:
            return self._</xsl:text>
                        <xsl:value-of select="$fieldName"/>
        # https://docs.python.org/3/library/exceptions.html#BaseExceptionGroup
        except Exception as exception:
            ### import traceback
            ### traceback.print_exc() # note that many fields are empty, so the current object may not have an existing value for this </xsl:text>
                        <xsl:value-of select="@type"/>
                        <xsl:text> field
            return None</xsl:text> ### getter default for type
                        <xsl:value-of select="@type"/> -->
                    </xsl:when>
                    <xsl:otherwise>
                        <xsl:text>
        return self._</xsl:text>
                        <xsl:value-of select="$fieldName"/>
                    <!--<xsl:text> ### getter default</xsl:text>-->
                    </xsl:otherwise>
                </xsl:choose>

                <!-- setter -->
                <xsl:text>
    @</xsl:text>
                <xsl:value-of select="$fieldName"/>
                <xsl:text>.setter</xsl:text>
                <xsl:text> # </xsl:text>
                <xsl:value-of select="@type"/>
                <xsl:text> - - - - - - -</xsl:text>
                <xsl:text>
    def </xsl:text><!-- setter -->
                <xsl:value-of select="$fieldName"/>
                <xsl:text>(self, </xsl:text>
                <xsl:value-of select="$fieldName"/>
                <!-- =None is omitted; note that setter NEVER needs a default argument, it is only EVER called if attribute is being assigned with RHS passed as single argument -->
                <xsl:text>):</xsl:text>
                <xsl:if test="($fieldName = 'type') or ($fieldName = 'dir') or ($fieldName = 'range')">
                    <xsl:text># pylint: disable=redefined-builtin</xsl:text>
                </xsl:if>
                <xsl:text>
        if  </xsl:text>
                <xsl:value-of select="$fieldName"/>
                <xsl:text> is None:
            </xsl:text>
                <xsl:if test="($fieldName = 'IS')">
                    <xsl:text>self.__</xsl:text><!-- avoid masking function IS, Pylint W0621 -->
                </xsl:if>
                <xsl:value-of select="$fieldName"/>
                <xsl:text> = </xsl:text>
                <xsl:choose>
                    <xsl:when test="(string-length(@default) > 0)">
                        <xsl:value-of select="$defaultValue"/>
                        <!-- https://peps.python.org/pep-0008/#inline-comments -->
                        <xsl:text> # default</xsl:text>
                        <xsl:if test="(@type = 'SFNode')">
                            <xsl:text>
            return # no further action needed</xsl:text>
                        </xsl:if>
                    </xsl:when>
                    <xsl:otherwise>
                        <xsl:value-of select="$correctedType"/>
                        <xsl:text>.DEFAULT_VALUE()</xsl:text>
                        <xsl:text>
            # if _DEBUG: print('...DEBUG... set </xsl:text><xsl:value-of select="$fieldName"/><xsl:text> value to </xsl:text>
                        <xsl:value-of select="correctedType"/>
                        <xsl:text>.DEFAULT_VALUE()=' + str(</xsl:text>
                        <xsl:value-of select="$correctedType"/>
                        <xsl:text>.DEFAULT_VALUE()))</xsl:text>
                    </xsl:otherwise>
                </xsl:choose>
                <xsl:if test="($correctedType = 'MFNode')">
                    <xsl:text>
        if isinstance(</xsl:text><xsl:value-of select="$fieldName"/><xsl:text>,SFNode):
            </xsl:text><xsl:value-of select="$fieldName"/><xsl:text> = MFNode(</xsl:text><xsl:value-of select="$fieldName"/><xsl:text>) # SFNode promotion to MFNode</xsl:text>
                </xsl:if>
                <xsl:variable name="parentElementName" select="../../@name"/><!-- if present -->
                <xsl:choose>
                    <!-- first is MFNode list for field/fieldValue -->
                    <xsl:when test="($fieldName = 'field') or ($fieldName = 'fieldValue')">
                        <xsl:text>
        # perform type-aware checks for </xsl:text>
                        <xsl:value-of select="$fieldName"/>
                        <!-- trace 
                        <xsl:text> parentElementName=</xsl:text><xsl:value-of select="$parentElementName"/> -->
                        <xsl:text>
        if </xsl:text>
                        <xsl:value-of select="$fieldName"/>
                        <xsl:text>: # walk each child in list, if any (avoid empty list recursion)
            for each in </xsl:text>
                        <xsl:value-of select="$fieldName"/>
                        <xsl:text>:
                if not Comment:
                    assertValidFieldInitializationValue(each.name, </xsl:text>
                        <xsl:choose>
                            <xsl:when test="($fieldName = 'fieldValue')">
                                <xsl:text>type(each.value), each.value, parent='fieldValue'</xsl:text><!-- fieldValue and ExternProtoDeclare/field have no local type information -->
                            </xsl:when>
                            <xsl:when test="($parentElementName = 'ExternProtoDeclare')">
                                <xsl:text>type(each.value), each.value, parent='ExternProtoDeclare/field'</xsl:text><!-- fieldValue and ExternProtoDeclare/field have no local type information -->
                            </xsl:when>
                            <xsl:when test="($fieldName = 'field')">
                                <xsl:text>each.type, each.value, parent='</xsl:text>
                                <xsl:value-of select="$parentElementName"/>
                                <xsl:text>'</xsl:text>
                            </xsl:when>
                        </xsl:choose>
                        <xsl:text>)</xsl:text>
                    </xsl:when>
                    
                    <!-- next two are value attribute within 'fieldValue' or field within ExternProtoDeclare, which have no local definition of type -->
                    <xsl:when test="(($elementName = 'fieldValue') and ($fieldName = 'value'))">
                        <xsl:text>
        assertValidFieldInitializationValue(self.name, type(value), value, parent='fieldValue')
        if isinstance(value,list) and isinstance(value[0],str): # ensure MFString type is set correctly for fieldValue
            # print('*** fieldValue name=' + self.name + ' found MFString ' + str(MFString(value)) + ' when setting fieldValue') # hack, better would be matching proto declaration
            self.type_ = 'MFString'</xsl:text>
                    </xsl:when>
                    <xsl:when test="(($elementName = 'field')      and ($fieldName = 'value') and ($parentElementName = 'ExternProtoDeclare'))">
                        <xsl:text>
        assertValidFieldInitializationValue(self.name, type(value), value, parent='ExternProtoDeclare/field')</xsl:text>
                        <!-- ExternProtoDeclare field definitions do not reset values -->
                    </xsl:when>
                    <!-- next is value attribute within 'field' -->
                    <xsl:when test="($elementName = 'field') and ($fieldName = 'value')">
                        <xsl:text>
        assertValidFieldInitializationValue(self.name, self.type, value, parent='field/@value')
        if isinstance(value,list) and isinstance(value[0],str): # ensure MFString type is set correctly for field
            # print('*** field name=' + self.name + ' found MFString ' + str(MFString(value)) + ' when setting field') # hack, better would be matching proto declaration
            self.type = 'MFString' # (not self.type_)</xsl:text>
                    </xsl:when>
                    <xsl:otherwise>
                <xsl:text>
        assertValid</xsl:text>
                <xsl:value-of select="$correctedType"/>
                <xsl:text>(</xsl:text>
                <xsl:value-of select="$fieldName"/>
                <xsl:text>)</xsl:text>
                <xsl:if test="starts-with($elementName,'HAnim') and not($elementName = 'HAnimHumanoid') and ($fieldName = 'name')">
                    <xsl:text>
        ### try: ### TODO needed?
        if self is not None and hasattr(self,"_humanoidNode"):
            if not self.USE:
                self._findHumanoidAncestor() # if still needed
                isValidHAnimDEF(self._humanoidNode, self.DEF, name)
        ### except Exception as exception:
        ###     print("incorrect invocation, raise exception: if self._humanoidNode: 2")
        ###     import traceback
        ###     traceback.print_exc()
        ###     pass</xsl:text>
                </xsl:if>
                <xsl:call-template name="valueRestrictionCheck">
                    <xsl:with-param name="fieldName" select="$fieldName"/>
                    <xsl:with-param name="indent"><xsl:text>    </xsl:text></xsl:with-param>
                    <xsl:with-param name="simpleType"  ><xsl:value-of select="@simpleType"/></xsl:with-param>
                    <xsl:with-param name="type"        ><xsl:value-of select="@type"/></xsl:with-param>
                    <xsl:with-param name="minInclusive"><xsl:value-of select="@minInclusive"/></xsl:with-param>
                    <xsl:with-param name="maxInclusive"><xsl:value-of select="@maxInclusive"/></xsl:with-param>
                    <xsl:with-param name="minExclusive"><xsl:value-of select="@minExclusive"/></xsl:with-param>
                    <xsl:with-param name="maxExclusive"><xsl:value-of select="@maxExclusive"/></xsl:with-param>
                </xsl:call-template>
                <xsl:choose>
                    <xsl:when test="(@type = 'SFNode') and (string-length($acceptableNodeTypes) > 0) and not(starts-with($fieldName,'Proto'))">
                        <xsl:text>
        if not </xsl:text>
                        <xsl:value-of select="$fieldName"/>
                        <xsl:text> is None</xsl:text>
                        <xsl:text> and not isinstance(</xsl:text>
                        <xsl:value-of select="$fieldName"/>
                        <xsl:text>,</xsl:text>
                        <xsl:value-of select="$acceptableNodeTypes"/>
                        <xsl:text>)</xsl:text>
                        <xsl:text>:
            # print(flush=True)
            raise X3DTypeError(str(</xsl:text>
                        <xsl:value-of select="$fieldName"/>
                        <xsl:text>) + ' with type ' + str(type(</xsl:text>
                        <xsl:value-of select="$fieldName"/>
                        <xsl:text>)) + ' does not match required node type</xsl:text>
                        <xsl:if test="not($fieldName = 'ProtoBody')">
                        <xsl:text> </xsl:text>
                            <xsl:value-of select="$acceptableNodeTypes"/>
                        </xsl:if>
                        <xsl:text> and is invalid</xsl:text>
                        <xsl:text>')</xsl:text>
                        <xsl:if test="not(local-name() = 'Statement') and not($elementName = 'ProtoInstance')">
                            <xsl:text>
        if self is not None:
            </xsl:text>
            <!-- excessive precaution: and </xsl:text><xsl:value-of select="$fieldName"/><xsl:text> is not None: -->
                            <xsl:value-of select="$fieldName"/>
                            <xsl:text>._parentNode     = self # pylint: disable=protected-access
        </xsl:text>
                            <xsl:value-of select="$fieldName"/>
                            <xsl:text>._containerField = "</xsl:text>
                            <xsl:value-of select="$fieldName"/>
                            <xsl:text>" # pylint: disable=protected-access
        ### print("[debug] initialize </xsl:text>
                            <xsl:value-of select="$elementName"/>
                            <xsl:text> DEF='" + self.DEF + "' </xsl:text>
                            <xsl:value-of select="$fieldName"/>
                            <xsl:text>._parentNode=" + repr(</xsl:text>
                            <xsl:value-of select="$fieldName"/>
                            <xsl:text>._parentNode)) # pylint: disable=protected-access</xsl:text>
                        </xsl:if>
                    </xsl:when>
                    <xsl:when test="(@type = 'MFNode')">
                        <xsl:if test="not(local-name() = 'Statement') and not($elementName = 'ProtoInstance')">
                            <xsl:text>
        if self is not None and </xsl:text><xsl:value-of select="$fieldName"/><xsl:text> is not None and isinstance(</xsl:text><xsl:value-of select="$fieldName"/><xsl:text>,MFNode) and len(</xsl:text><xsl:value-of select="$fieldName"/><xsl:text>) > 0:</xsl:text>
                            <xsl:if test="starts-with($elementName,'HAnim')">
                                <xsl:text>
            ### print("[debug def] </xsl:text>
                                <xsl:value-of select="$elementName"/>
                                <xsl:text> DEF='" + self.DEF + "' </xsl:text>
                                <xsl:value-of select="$fieldName"/>
                                <xsl:text> (" + str(len(</xsl:text>
                                <xsl:value-of select="$fieldName"/>
                                <xsl:text>)) + " total)</xsl:text>
                                <xsl:text>: " + repr(</xsl:text>
                                <xsl:value-of select="$fieldName"/>
                                <xsl:text>))</xsl:text>
                            </xsl:if>
                            <xsl:text>
            for index, each in enumerate(</xsl:text>
                            <xsl:value-of select="$fieldName"/>
                            <xsl:text>): # pylint: disable=unused-variable
                </xsl:text>
                            <xsl:text>each._parentNode     = self # pylint: disable=protected-access
                </xsl:text>
                            <xsl:text>each._containerField = "</xsl:text>
                            <xsl:value-of select="$fieldName"/>
                            <xsl:text>" # pylint: disable=protected-access
                </xsl:text>
                            <xsl:choose>
                                <xsl:when test="($elementName = 'HAnimHumanoid')">
                            <xsl:text>if each.NAME().startswith('HAnim'):
                    each._humanoidNode   = self # pylint: disable=protected-access
                    if not each.USE: # pylint: disable=protected-access
                        ### print("           each._humanoidNode=" + repr(each._humanoidNode)) # debug
                        isValidHAnimDEF(each._humanoidNode, each.DEF, each.name) # pylint: disable=protected-access
                    #else:
                        ### print("           USE=" + each.USE) # debug
                </xsl:text>
                                </xsl:when>
                                <xsl:when test="starts-with($elementName,'HAnim') and not($elementName = 'HAnimHumanoid')">
                                    <xsl:text>if each.NAME().startswith('HAnim'):
                    ### print("   current each [" + str(index) + "] in </xsl:text>
                                    <xsl:value-of select="$fieldName"/>
                                    <xsl:text>: " + repr(each) + " each.DEF=" + each.DEF + " each.name=" + each.name)
                    if hasattr(self,"_humanoidNode"):
                        each._humanoidNode   = self._humanoidNode # pylint: disable=protected-access
                    self._findHumanoidAncestor() # if still needed
                    if not each.USE: # pylint: disable=protected-access
                        ### print("           each._humanoidNode=" + str(each._humanoidNode)) # debug
                        isValidHAnimDEF(each._humanoidNode, each.DEF, each.name) # pylint: disable=protected-access
                    #else:
                        ### print("           USE=" + each.USE) # debug
                </xsl:text>
                                </xsl:when>
                            </xsl:choose>
                            <xsl:text>#try:
                ###     DEFvalue = ""
                ###     if self.DEF:
                ###         DEFvalue = " DEF='" + self.DEF + "'"
                ### except Exception as exception:
                ###     DEFvalue = ""
                ### print("[debug] initialize </xsl:text>
                            <xsl:value-of select="$elementName"/>
                            <xsl:text>" + DEFvalue + " </xsl:text>
                            <xsl:value-of select="$fieldName"/>
                            <xsl:text>[" + str(index) + "] " + each.NAME() + " each._parentNode=" + repr(each._parentNode)) # pylint: disable=protected-access</xsl:text>
                        </xsl:if>
                    </xsl:when>
                </xsl:choose>
                    </xsl:otherwise>
                </xsl:choose>
                <xsl:text>
        self._</xsl:text>
                <xsl:value-of select="$fieldName"/>
                <xsl:text> = </xsl:text>
                <xsl:value-of select="$fieldName"/>
            </xsl:if>
            
            <!-- For MFNode fiels, also provide an append method
            <xsl:if test="(@type = 'MFNode')">
                <xsl:text>
    # utility method for MFNode handling
    def append</xsl:text>
                < ! - - simple append() method is for children, otherwise insert field name
                <xsl:if test="not($fieldName = 'children')">
                </xsl:if> - - >
                <xsl:value-of select="upper-case(substring($fieldName,1,1))"/>
                <xsl:value-of select="           substring($fieldName,2)"/>
    <xsl:text>(self, additionalNodes):
        """append additional node(s) to the current '</xsl:text><xsl:value-of select="$fieldName"/><xsl:text>' field """
        self.</xsl:text><xsl:value-of select="$fieldName"/><xsl:text>.append(additionalNodes)</xsl:text>
            </xsl:if> -->
        
        </xsl:for-each>
            </xsl:otherwise>
        </xsl:choose>
        
        <xsl:if test="($elementName='LoadSensor')">
            <xsl:text>
    # utility methods for backwards compatibility
    @property # getter - - - - - - - - - -
    def watchList(self):
        """ watchList is alternate name in X3D3 models for children field """
        return self.children
    @watchList.setter # MFNode
    def watchList(self, children):
        """ watchList is alternate name in X3D3 models for children field """
        self._children(children)</xsl:text>
        </xsl:if>
        
        <!-- enable including comments if no children field is present -->
        <xsl:if test="($elementName='ProtoDeclare')">
            <!-- handle contained Comment objects -->
            <xsl:text>
    @property # getter - - - - - - - - - -
    def children(self):
        """ Nodes and statements can contain comments, even if no children field is defined in X3DUOM """
        return self.children
    @children.setter # MFNode
    def children(self, newComment):
        if  newComment is None:
            # ignore empty comments
            return
        # TODO confirm that both singleton string and list of strings can create Comment
        if isinstance(newComment, (str, list)):
            self.children.append(Comment(newComment))
            return
        if newComment and not isinstance(newComment,Comment):
            raise X3DTypeError ("</xsl:text><xsl:value-of select="$elementName"/><xsl:text> children field received class " + str(type(newComment)) + " but only Comment class is allowed.")
        self.children.append(newComment)</xsl:text>
        </xsl:if>
        
        <!-- hasChild() function -->
        <xsl:text>
    # hasChild() function - - - - - - - - - -
    def hasChild(self):
        """ Whether or not this node currently has any child node or statement. """</xsl:text>
        <xsl:choose>
                <!-- TODO hasComment
            <xsl:when test="($elementName = 'X3D')">
                <xsl:text>
        return bool(self.head) or bool(self.Scene)</xsl:text>
            </xsl:when> -->
            <xsl:when test="($elementName = 'head')">
                <!-- TODO hasComment -->
                <xsl:text>
        return bool(self.children)</xsl:text>
            </xsl:when>
            <xsl:when test="(count($allFields[contains(@type,'Node')]) > 0)">
                <!-- TODO hasComment -->
                <xsl:for-each select="$allFields[contains(@type,'Node')]">
                            <!--<xsl:sort select="@name" order="ascending"/>-->
                    <xsl:sort select="(@type = 'MFNode')"/>
                    <xsl:sort select="(@type = 'SFNode')"/>
                            <xsl:sort select="(@name = 'geoOrigin')"/>
                            <xsl:sort select="(@name='sites')"/>
                            <xsl:sort select="(@name='segments')"/>
                            <xsl:sort select="(@name='joints')"/>
                            <xsl:sort select="(@name='skeleton')"/>
                            <xsl:sort select="(@name='metadata')"/>
                            <!-- IS appears before Metadata* node -->
                            <xsl:sort select="(@name='IS')"/>
                    
                    <xsl:variable name="fieldName">
                        <xsl:call-template name="fieldName">
                            <xsl:with-param name="name" select="@name"/>
                        </xsl:call-template>
                    </xsl:variable>

                    <xsl:if test="(position() = 1)">
                        <!-- debug
                        <xsl:if test="(@type = 'MFNode')">
                            <xsl:text>
        print('* </xsl:text>
                            <xsl:value-of select="$elementName"/>
                            <xsl:text> hasChild() tests: bool(self.</xsl:text><xsl:value-of select="$fieldName"/>
                            <xsl:text>)=' + str(bool(self.</xsl:text><xsl:value-of select="$fieldName"/>
                            <xsl:text>)) + ', len(self.</xsl:text><xsl:value-of select="$fieldName"/>
                            <xsl:text>)=' + str(len(self.</xsl:text><xsl:value-of select="$fieldName"/>
                            <xsl:text>)) + ', bool(self.</xsl:text><xsl:value-of select="$fieldName"/>
                            <xsl:text>)=' + str(bool(self.</xsl:text><xsl:value-of select="$fieldName"/>
                            <xsl:text>)) + ', len(self.</xsl:text><xsl:value-of select="$fieldName"/>
                            <xsl:text>)=' + str(len(self.</xsl:text><xsl:value-of select="$fieldName"/>
                            <xsl:text>)) + ', type(self.</xsl:text><xsl:value-of select="$fieldName"/>
                            <xsl:text>)=' + str(type(self.</xsl:text><xsl:value-of select="$fieldName"/>
                            <xsl:text>))</xsl:text>
                            <xsl:text> + ', ' + str(self.</xsl:text>
                            <xsl:value-of select="$fieldName"/>
                            <xsl:text>[0])</xsl:text>
                            <xsl:text>) # debug</xsl:text>
                            <xsl:if test="(count(preceding-sibling::*[@name = 'children']) + count(following-sibling::*[@name = 'children']) > 0)">
                                <xsl:text>
       </xsl:text>
                                <xsl:value-of select="$elementName"/>
                                <xsl:text> hasChild() tests: str(self.children)=' + str(self.children) + ', bool(self.metadata)=' + str(bool(self.metadata)) + ', bool(self.IS)=' + str(bool(self.IS))</xsl:text>
                                <xsl:text>) # debug</xsl:text>
                            </xsl:if>
                                <xsl:text>
        for each in self.</xsl:text>
                                <xsl:value-of select="$fieldName"/>
                                <xsl:text>:
            print('*** each=' + str(each))</xsl:text>
                        </xsl:if>
                        -->
                        <xsl:text>
        return </xsl:text>
                    </xsl:if>
                    <!-- avoid duplicate fields problem in X3DUOM, e.g. ParticleSet geometry (TODO fix X3DUOM) -->
                    <xsl:if test="not(preceding-sibling::*[@name = $fieldName])">
                        <xsl:choose>
                            <xsl:when test="(@type = 'SFNode')">
                                <xsl:text>(not self.</xsl:text>
                                <xsl:value-of select="$fieldName"/>
                                <xsl:text> is None)</xsl:text>
                            </xsl:when>
                            <xsl:when test="(@type = 'MFNode')">
                                <xsl:text>((not self.</xsl:text>
                                <xsl:value-of select="$fieldName"/>
                                <xsl:text> is None) and (len(self.</xsl:text>
                                <xsl:value-of select="$fieldName"/>
                                <xsl:text disable-output-escaping="yes"><![CDATA[) > 0))]]></xsl:text>
                            </xsl:when>
                        </xsl:choose>
                        <xsl:if test="not(position() = last())">
                            <xsl:text> or </xsl:text>
                        </xsl:if>
                    </xsl:if>
                </xsl:for-each>
            </xsl:when>
            <xsl:otherwise>
                <!-- TODO hasComment -->
                <xsl:text>
        return False</xsl:text>
            </xsl:otherwise>
        </xsl:choose>
        
        <!-- XML() functions -->
        <xsl:text>
    # output function - - - - - - - - - -
    def XML(self, indentLevel=0, syntax="XML", x3dVersion=X3D_VERSION_4_1): # pylint: disable=unused-argument
        """ Provide Canonical X3D output serialization for this field using XML encoding (usable for .x3d file suffix). """
        result = ''
        indent = '  ' * indentLevel</xsl:text>
        <xsl:if test="($elementName = 'Text')">
            <!-- Text node @string field is type MFString and each individual SFString needs to be escaped -->
<xsl:text>
        oldStringField = MFString(self.string)
        print("*** oldStringField=" + str(oldStringField) + ", type(oldStringField.value)=" + str(type(oldStringField.value)))
        newStringField = ""
        for each in oldStringField.value:
            print("*** each=" + each + ", escapeOutputTextString(each)=" + escapeOutputTextString(each))
            newStringField += escapeOutputTextString(each) + " "
        newStringField.rstrip()
        print("*** self.string=" + str(self.string) + "type(self.string)=" + str(type(self.string)) + ", oldStringField=" + str(oldStringField) + "type(oldStringField)=" + str(type(oldStringField)) + ", newStringField=" + newStringField)</xsl:text>
        </xsl:if>
        <xsl:choose>
            <xsl:when test="($elementName = 'X3D')">
        <xsl:text>
        # if _DEBUG: result += indent + '# invoked class function </xsl:text>
            <xsl:value-of select="$elementName"/>
            <xsl:text disable-output-escaping="yes"><![CDATA[.XML(indentLevel=' + str(indentLevel) + '), indent="' + indent + '"' + x3dVersion=' + str(self.version) + '), '\n'
        result += indent + self.XML_HEADER + '\n'
        if self.version == '3.0':
            result += indent + self.XML_DOCTYPE_X3D_3_0 + '\n'
        elif self.version == '3.1':
            result += indent + self.XML_DOCTYPE_X3D_3_1 + '\n'
        elif self.version == '3.2':
            result += indent + self.XML_DOCTYPE_X3D_3_2 + '\n'
        elif self.version == '3.3':
            result += indent + self.XML_DOCTYPE_X3D_3_3 + '\n'
        elif self.version == '4.0':
            result += indent + self.XML_DOCTYPE_X3D_4_0 + '\n'
        elif self.version == '4.1':
            result += indent + self.XML_DOCTYPE_X3D_4_1 + '\n'
        result += indent + "<X3D profile='" + self.profile + "' version='" + self.version +"' "
        if self.version == '3.0':
            result += self.X3D_XML_SCHEMA_ATTRIBUTES_3_0
        elif self.version == '3.1':
            result += self.X3D_XML_SCHEMA_ATTRIBUTES_3_1
        elif self.version == '3.2':
            result += self.X3D_XML_SCHEMA_ATTRIBUTES_3_2
        elif self.version == '3.3':
            result += self.X3D_XML_SCHEMA_ATTRIBUTES_3_3
        elif self.version == '4.0':
            result += self.X3D_XML_SCHEMA_ATTRIBUTES_4_0
        elif self.version == '4.1':
            result += self.X3D_XML_SCHEMA_ATTRIBUTES_4_1
        result += '>' + '\n' # finish open tag
        if self.head and self.head.hasChild():
            result += str(self.head.XML(indentLevel=indentLevel+1, syntax=syntax, x3dVersion=self.version))
        if self.Scene and self.Scene.hasChild():
            result += str(self.Scene.XML(indentLevel=indentLevel+1, syntax=syntax, x3dVersion=self.version))
        result += '</X3D>' + '\n'
#       print('XML serialization complete.', flush=True)
        return result
    # output function - - - - - - - - - -
    def XMLvalidate(self,otherX3dVersion=""):
        """
        XML well-formed test and XML Schema validation test
        """
        if otherX3dVersion:
            validationVersion = str(otherX3dVersion)
            print("XMLvalidate validationVersion=" + validationVersion)
        else:
            validationVersion = str(self.version)
        try:
            selfX3dXmlText = ''
            import xmlschema # only if needed # pylint: disable=import-outside-toplevel
            # XML Security dsig namespace validation problem fixed: https://github.com/sissaschool/xmlschema/issues/357
            x3dSchemaUrl = 'https://www.web3d.org/specifications/x3d-' + validationVersion + '.xsd'
            x3dschema = xmlschema.XMLSchema(x3dSchemaUrl)
            try:
                from xml.etree import ElementTree # pylint: disable=import-outside-toplevel
                selfX3dXmlText = self.XML(x3dVersion=validationVersion)
                selfX3dXmlTree = ElementTree.fromstring(selfX3dXmlText)
                print("Python-to-XML well-formed XML document  test of XML output complete")
                x3dschema.is_valid(selfX3dXmlTree)
                # https://sourceforge.net/p/x3d/tickets/151/#2-xmlvalidate-does-not-report-the-schemas-answer
                problems = list(x3dschema.iter_errors(selfX3dXmlTree))
                for problem in problems:
                    print("*** X3D schema:", problem.path, problem.reason)
                print("Python-to-XML X3D", str(self.version), "schema validation test of XML output complete")
                return not problems
            except SyntaxError as error: # Exception
                print(error)
                # https://stackoverflow.com/questions/18176602/how-to-get-the-name-of-an-exception-that-was-caught-in-python
                print("*** Python-to-XML X3D", str(self.version), "schema validation test of XML output failed.")
                print("    x3dSchemaUrl=", x3dSchemaUrl)
                if hasattr(error,'position') and error.position[0]: # pylint: disable=no-member
                    print("   ", type(error).__name__, "(line=" + str(error.lineno) + ')', error)
                if selfX3dXmlText: # might have failed to generate
                    print(prependLineNumbers(selfX3dXmlText,error.lineno))
                return False
        except Exception as error: # pylint: disable=broad-exception-caught
            # usually ParseError
            # https://docs.python.org/3/library/xml.etree.elementtree.html#exceptions
            print("*** Python-to-XML well-formed XML document test failed.")
            print("    x3dSchemaUrl=" + x3dSchemaUrl)
            print("    " + type(error).__name__, error)
            if hasattr(error,'position') and error.position[0]: # pylint: disable=no-member
                lineNumber = error.position[0]
                print('type(error.position)=' + str(type(error.position)), 'lineNumber=' + str(lineNumber))
            else:
                lineNumber = 1
            if selfX3dXmlText: # might have failed to generate
                print(prependLineNumbers(selfX3dXmlText,lineNumber))
            # TODO handle xmldsig# namespace error by xmlschema library - otherwise trap/identify this error
            # Submitted bug report: validation problem, xmldsig# namespace for XML digital signature #357
            # https://github.com/sissaschool/xmlschema/issues/357
            return False
    # output function - - - - - - - - - -
    def ClassicVRML(self, indentLevel=0):
        """ Provide ClassicVRML output serialization suitable for .x3dv file. """
        result = ""
        if head is not None:
            result += head.VRML(indentLevel, VRML97=False)
        if Scene is not None:
            result += Scene.VRML(indentLevel, VRML97=False)
        return result
    # output function - - - - - - - - - -
#    def X_ITE(self): # TODO implement
#        """ Provide X_ITE output serialization suitable for .html file. """
#        return X3D.X_ITE_HEADER + result + self.XML(indentLevel=0, syntax="XML", x3dVersion=self.version) + X3D.X_ITE_FOOTER:
    # output function - - - - - - - - - -
    def X3DOM(self, indentLevel=0):
        """ Provide X3DOM output serialization suitable for .html file. """
        return X3D.X3DOM_HEADER + self.XML(indentLevel, syntax="HTML5") + X3D.X3DOM_FOOTER]]></xsl:text>
            </xsl:when>
            <xsl:otherwise> <!-- non-X3D (i.e. non-root) XML() -->
                <xsl:text>
        result = indent ### confirm
        # if _DEBUG: result += indent + '# invoked class function </xsl:text>
                <xsl:value-of select="$elementName"/>
                <xsl:text disable-output-escaping="yes"><![CDATA[.XML(self=' + str(self) + ', indentLevel=' + str(indentLevel) + '), indent="' + indent + ', x3dVersion=' + ]]></xsl:text>
                <xsl:choose>
                    <xsl:when test="($elementName = 'X3D')">
                        <xsl:text>str(self.version) + '"'</xsl:text>
                    </xsl:when>
                    <xsl:otherwise>
                        <xsl:text>x3dVersion + '"'</xsl:text>
                    </xsl:otherwise>
                </xsl:choose>
                <xsl:text disable-output-escaping="yes"><![CDATA[.
        # print(result)
        result += '<]]></xsl:text>
                <!-- opening tag is unclosed since followed by attributes -->
                <xsl:value-of select="$elementName"/>
                <xsl:text>'</xsl:text>
                <!-- opening tag is unclosed since followed by attributes -->
                <!-- output simple-type fields as XML attributes -->
                <xsl:for-each select="$allFields[not(contains(@type,'Node')) and not(@name = 'sourceCode')]">
                    <xsl:sort select="@name[not(.='DEF') and not(.='USE')]" order="ascending"/>
                    <xsl:sort select="(@name = 'USE')"/>
                    <xsl:sort select="(@name = 'DEF')"/>
                    
                    <xsl:variable name="fieldName">
                        <xsl:call-template name="fieldName">
                            <xsl:with-param name="name" select="@name"/>
                        </xsl:call-template>
                    </xsl:variable>
                    <xsl:variable name="defaultValue">
                        <xsl:call-template name="pythonValue">
                            <xsl:with-param name="x3dValue" select="@default"/>
                            <xsl:with-param name="x3dType" select="@type"/>
                        </xsl:call-template>
                    </xsl:variable>
                    <xsl:variable name="correctedType">    
                        <xsl:choose>
                            <xsl:when test="(@type = 'xs:NMTOKEN')">
                                <xsl:text>SFString</xsl:text>
                            </xsl:when>
                            <xsl:otherwise>
                                <xsl:value-of select="@type"/>
                            </xsl:otherwise>
                        </xsl:choose>
                    </xsl:variable>
                    
                    <!-- TODO containerField parent checks
                    <xsl:choose>
                        <xsl:when test="($fieldName = 'HAnimJoint')">
                            <xsl:text>
        if parent = 'HAnimHumanoid'
           result += containerField='skeleton'</xsl:text>
                        </xsl:when>
                    </xsl:choose> -->
                    
                    <!-- avoid duplicate fields problem in X3DUOM, e.g. ParticleSet geometry (TODO fix X3DUOM) -->
                    <xsl:if test="not(preceding-sibling::*[@name = $fieldName])">
                        <xsl:text>
        if </xsl:text>
                        <xsl:if test="not($fieldName = 'DEF') and not($fieldName = 'USE') and not($fieldName = 'containerField') and
                                      not(($elementName = 'ProtoInstance') and ($fieldName = 'name')) and
                              not($elementName = 'ROUTE')  and not(contains($elementName, 'Proto')) and not(starts-with($elementName, 'field')) and
                              not($elementName = 'EXPORT') and not($elementName = 'IMPORT') and not($elementName = 'IS') and not($elementName = 'connect') and 
                              not($elementName = 'head')   and not($elementName = 'component') and not($elementName = 'unit') and not($elementName = 'meta') and
                              not($elementName = 'Scene')">
                            <xsl:text>self.USE=="" and </xsl:text>
                            <xsl:if test="starts-with(@type, 'MF') and not(@type = 'MFNode')">
                                <xsl:text>self.</xsl:text>
                                <xsl:value-of select="$fieldName"/>
                                <xsl:if test="($defaultValue != '[]')">
                                    <xsl:text> and </xsl:text>
                                </xsl:if>
                            </xsl:if>
                        </xsl:if>
                        <xsl:choose>
                            <xsl:when test="(@use = 'required')">
                                <xsl:text>True: # </xsl:text>
                                <xsl:value-of select="$fieldName"/>
                                <xsl:text> is a required field # pylint: disable=simplifiable-condition, using-constant-test</xsl:text>
                            </xsl:when>
                            <xsl:when test="($defaultValue = '[]')">
                                <xsl:text>:</xsl:text>
                                <!-- "= []" can be simplified/omitted since an empty list is falsey -->
                            </xsl:when>
                            <xsl:when test="(@type = 'SFBool')">
                                <xsl:if test="(@default = 'true')">
                                    <xsl:text>not </xsl:text>
                                </xsl:if>
                                <xsl:text>self.</xsl:text>
                                <xsl:value-of select="$fieldName"/>
                                <xsl:text>:</xsl:text>
                                <!-- https://peps.python.org/pep-0008/#inline-comments -->
                                <xsl:text> # default=</xsl:text>
                                <xsl:value-of select="@default"/>
                            </xsl:when>
                            <xsl:when test="not(@type = 'SFString') or (string-length(@default) > 0)">
                                <xsl:text>self.</xsl:text>
                                <xsl:value-of select="$fieldName"/>
                                <xsl:choose>
                                  <xsl:when test="($defaultValue = 'None')">
                                      <xsl:text> is not None</xsl:text>
                                  </xsl:when>
                                  <xsl:otherwise>
                                      <xsl:text> != </xsl:text>
                                      <xsl:value-of select="$defaultValue"/>
                                  </xsl:otherwise>
                                </xsl:choose>
                                <xsl:text>:</xsl:text>
                            </xsl:when>
                            <xsl:otherwise>
                                <xsl:text>self.</xsl:text>
                                <xsl:value-of select="$fieldName"/>
                                <xsl:text>:</xsl:text>
                            </xsl:otherwise>
                        </xsl:choose>
                        <!-- xsl:text>='" + </xsl:text -->

                        <xsl:choose>
                            <xsl:when test="($elementName = 'field') and ($fieldName = 'value')">
                                <xsl:text>
            # print('</xsl:text>
                                <xsl:value-of select="$elementName"/>
                                <xsl:text> name=' + self.name + ' self.type=' + str(self.type) + ' type(value)=' + str(type(self.value)) + ' value=' + str(self.value))</xsl:text>
                                <xsl:text>
            if   (self.type  == 'SFBool'):
                _newValue =  SFBool(self.value).XML()
            elif (self.type == 'MFBool'):
                _newValue =  MFBool(self.value).XML()
            elif (self.type == 'SFInt32'):
                _newValue =  SFInt32(self.value).XML()
            elif (self.type == 'MFInt32'):
                _newValue =  MFInt32(self.value).XML()
            elif (self.type == 'SFFloat'):
                _newValue =  SFFloat(self.value).XML()
            elif (self.type == 'MFFloat'):
                _newValue =  MFFloat(self.value).XML()
            elif (self.type == 'SFDouble'):
                _newValue =  SFDouble(self.value).XML()
            elif (self.type == 'MFDouble'):
                _newValue =  MFDouble(self.value).XML()

            elif (self.type == 'SFString'):
                _newValue =  SFString(self.value).XML()
            elif (self.type == 'MFString'):
                _newValue =  MFString(self.value).XML()

            elif (self.type == 'SFRotation'):
                _newValue =  SFRotation(self.value).XML()
            elif (self.type == 'MFRotation'):
                _newValue =  MFRotation(self.value).XML()
            elif (self.type == 'SFColor'):
                _newValue =  SFColor(self.value).XML()
            elif (self.type == 'MFColor'):
                _newValue =  MFColor(self.value).XML()
            elif (self.type == 'SFColorRGBA'):
                _newValue =  SFColorRGBA(self.value).XML()
            elif (self.type == 'MFColorRGBA'):
                _newValue =  MFColorRGBA(self.value).XML()

            elif (self.type == 'SFVec2f'):
                _newValue =  SFVec2f(self.value).XML()
            elif (self.type == 'MFVec2f'):
                _newValue =  MFVec2f(self.value).XML()
            elif (self.type == 'SFVec2d'):
                _newValue =  SFVec2d(self.value).XML()
            elif (self.type == 'MFVec2d'):
                _newValue =  MFVec2d(self.value).XML()

            elif (self.type == 'SFVec3f'):
                _newValue =  SFVec3f(self.value).XML()
            elif (self.type == 'MFVec3f'):
                _newValue =  MFVec3f(self.value).XML()
            elif (self.type == 'SFVec3d'):
                _newValue =  SFVec3d(self.value).XML()
            elif (self.type == 'MFVec3d'):
                _newValue =  MFVec3d(self.value).XML()

            elif (self.type == 'SFVec4f'):
                _newValue =  SFVec4f(self.value).XML()
            elif (self.type == 'MFVec4f'):
                _newValue =  MFVec4f(self.value).XML()
            elif (self.type == 'SFVec4d'):
                _newValue =  SFVec4d(self.value).XML()
            elif (self.type == 'MFVec4d'):
                _newValue =  MFVec4d(self.value).XML()

            elif (self.type == 'SFMatrix3d'):
                _newValue = SFMatrix3f(self.value).XML()
            elif (self.type == 'MFMatrix3f'):
                _newValue = MFMatrix3f(self.value).XML()
            elif (self.type == 'SFMatrix4f'):
                _newValue = SFMatrix4f(self.value).XML()
            elif (self.type == 'MFMatrix4f'):
                _newValue = MFMatrix4f(self.value).XML()
            elif (self.type == 'SFMatrix3d'):
                _newValue = SFMatrix3d(self.value).XML()
            elif (self.type == 'MFMatrix3d'):
                _newValue = MFMatrix3d(self.value).XML()
            elif (self.type == 'SFMatrix4d'):
                _newValue = SFMatrix4d(self.value).XML()
            elif (self.type == 'MFMatrix4d'):
                _newValue = MFMatrix4d(self.value).XML()
            else:
                _newValue = str(self.value)
                print("*** warning, field .XML() self.type=" + str(self.type) + " not found for _newValue=" + str(self.value))
            result += " value=" + "'" + _newValue.rstrip() + "'"</xsl:text>
                            </xsl:when>
                            <xsl:when test="($elementName = 'fieldValue') and ($fieldName = 'value')">
                                <!-- special handling needed for SFString/MFString using special property self.type_ -->
                                <xsl:text>
            # heuristic (i.e. hack) to infer MFString type from Python object, if not deduced from (Extern)ProtoDeclare
            if not (self.type_ == 'MFString') and isinstance(self.value,list) and isinstance(self.value[0],str):
                # print('*** found MFString when preparing XML output, fieldValue name=' + self.name)
                self.type_ = 'MFString'</xsl:text>
            <!--
            if isinstance(self.value,str) and isinstance(self.value,list) and isValidMFString(self.value): # TODO and (len(MFString(self.value).value) > 1) consider MF length method
                print('*** found MFString #2 fieldValue name=' + self.name)
                self.type_ = 'MFString' # contains quoted string</xsl:text> -->
                                <xsl:text>
            # print('</xsl:text>
                                <xsl:value-of select="$elementName"/>
                                <xsl:text> name=' + self.name + ' type=' + str(self.type) + ' type(value)=' + str(type(self.value)) + ' value=' + str(self.value))</xsl:text>
                                <xsl:text>
            if (self.type_ == 'MFString'):
                _newValue = "'" + MFString(self.value).XML() + "'"
                # print('*** computed fieldValue MFString',_newValue)
            elif isinstance(self.value,str):    ### (self.type_ == 'SFString'):
                _newValue = "'" + SFString(self.value).XML() + "'" ## here!
                # print('*** computed fieldValue (str)',_newValue)
            elif isinstance(self.value,(list,tuple)):
                # print('*** found',str(type(self.value)))
                _newValue = "'"
                for each in self.value:
                    _newValue += str(each).replace('(','').replace(')','').replace(',',' ') + ' '
                _newValue = _newValue.strip()
                _newValue += "'"
                # print('*** computed fieldValue (list,tuple)',_newValue)
            else:
                _newValue = "'" + str(self.value).replace('(','').replace(')','').replace(',',' ')
                _newValue = _newValue.rstrip() + "'"
                # print('*** computed fieldValue default',_newValue)</xsl:text>
                <!--
                                <xsl:text>='" + </xsl:text>
                                <xsl:text>str</xsl:text>
                                <xsl:text>(</xsl:text>
                                <xsl:text>self.</xsl:text>
                                <xsl:value-of select="$fieldName"/>
                                <xsl:text>) + "'" -->
                                <xsl:text>
            result += " value=" + _newValue</xsl:text>
                            </xsl:when>
                            <xsl:when test="(string-length(@type) > 0)"><!-- not(@type='SFString')" -->
                                <!-- Use field type for value conversion, for example SFString handling of apostrophes and quotes -->
                                <xsl:text>
            result += " </xsl:text>
                                <xsl:value-of select="translate($fieldName,'_','')"/><!-- de-mung class_ id_ and style attributes -->
                                <xsl:text>='" + </xsl:text>
                                <xsl:choose>   
                                    <xsl:when test="($correctedType = 'MFString') and ($fieldName = 'string')">
                                        <xsl:text>newStringField</xsl:text>
                                    </xsl:when>
                                    <xsl:when test="($fieldName = 'content')">
                                        <xsl:value-of select="$correctedType"/>
                                        <xsl:text>(</xsl:text>
                                        <xsl:text>escapeOutputTextString(</xsl:text>
                                        <!-- meta content is SFString -->
                                        <xsl:text>self.</xsl:text>
                                        <xsl:value-of select="$fieldName"/>
                                        <xsl:text>)</xsl:text>
                                        <xsl:text>).XML()</xsl:text>
                                    </xsl:when>
                                    <xsl:otherwise>
                                        <xsl:value-of select="$correctedType"/>
                                        <xsl:text>(</xsl:text>
                                        <xsl:text>self.</xsl:text>
                                        <xsl:value-of select="$fieldName"/>
                                        <xsl:text>).XML()</xsl:text>
                                    </xsl:otherwise>
                                </xsl:choose>
                                <xsl:text> + "'"</xsl:text>
                            </xsl:when>
                            <xsl:otherwise>
                                <xsl:value-of select="translate($fieldName,'_','')"/><!-- de-mung class_ id_ and style attributes -->
                                <xsl:text>
            result += " </xsl:text>
                                <xsl:text>='" + </xsl:text>
                                <xsl:text>self.</xsl:text>
                                <xsl:value-of select="$fieldName"/>
                                <xsl:text> + "'"</xsl:text>
                            </xsl:otherwise>
                        </xsl:choose>                        
                    </xsl:if>
                </xsl:for-each>
                <xsl:if test="not(local-name() = 'Statement') and not($elementName = 'ProtoInstance')">
                    <xsl:choose>
                        <xsl:when test="starts-with($elementName, 'Metadata')">
                    <xsl:text>
        ## If X3D version 4, default containerField is value. X3D version 3 differs and deserves explicit declaration.
        if isX3dVersion3(x3dVersion) or (isX3dVersion4(x3dVersion) and self._containerField != self.CONTAINERFIELD_DEFAULT()):
            result += " containerField='" + self._containerField + "'"</xsl:text>
                        </xsl:when>
                        <xsl:otherwise>
                    <xsl:text>
        if self._containerField != self.CONTAINERFIELD_DEFAULT():
            result += " containerField='" + self._containerField + "'"</xsl:text>
                        </xsl:otherwise>
                    </xsl:choose>
                </xsl:if>
                
                <xsl:text>
        if not self.hasChild()</xsl:text>
            <xsl:if test="(@name = 'Script') or (@name = 'ShaderProgram') or (@name = 'ShaderPart')">
                <xsl:text> and not self.sourceCode</xsl:text>
            </xsl:if>
            <xsl:text>:</xsl:text>
                <xsl:text disable-output-escaping="yes"><![CDATA[
            if syntax.upper() == "HTML5":
                result += '></]]></xsl:text><!-- closing tag -->
                <xsl:value-of select="$elementName"/>
                <xsl:text disable-output-escaping="yes"><![CDATA[>' + '\n' # no self-closing tags allowed by HTML5
            elif syntax.upper() == "XML":
                result += '/>' + '\n' # singleton element
            else:
                raise X3DValueError('.toXML(syntax=' + syntax + ') is incorrect, allowed values for syntax are "HTML5" and "XML"')
        else:
            result += '>' + '\n']]></xsl:text>
                <!-- output child SFNode/MFNode fields as child XML elements -->
                <xsl:choose>
                    <xsl:when test="($elementName = 'head')">
                        <!-- head is a special case, component/unit/meta are forcibly collected under MFNode 'children' -->
                        <!-- ## result += indent + '  ' + 'TODO iterate over each child element' + '\n' -->
                        <xsl:text>
            if self.children: # walk each child in list, if any (avoid empty list recursion)
                ## print('* </xsl:text>
                        <xsl:value-of select="$elementName"/>
                        <xsl:text> found self.children, now invoking XML(' + str(indentLevel+1) + ')', flush=True)
                # order is significant for component, unit, meta statements
                if self.children: # walk each child in list, if any (avoid empty list recursion)
                    for each in self.children:
                        # (assumes correct order of elements when creating head: component unit meta)
                        result += each.XML(indentLevel=indentLevel+1, syntax=syntax, x3dVersion=x3dVersion)</xsl:text>
                    </xsl:when>
                    <xsl:otherwise>
                        <xsl:for-each select="$allFields[contains(@type,'Node')]">
                            <!-- sorted elements: last entries appear first -->
                            <!--<xsl:sort select="@name" order="ascending"/>-->
                            <xsl:sort select="(@type='MFNode') and not(@name='skeleton')  and not(@name='joints') and not(@name='segments') and not(@name='sites')"/>
                            <xsl:sort select="(@type='SFNode') and not(@name='geoOrigin') and not(@name='metadata') and not(@name='IS')"/>
                            <xsl:sort select="(@name = 'ProtoBody')"/>
                            <xsl:sort select="(@name = 'ProtoInterface')"/>
                            <xsl:sort select="(@name = 'geoOrigin')"/>
                            <xsl:sort select="(@name='sites')"/>
                            <xsl:sort select="(@name='segments')"/>
                            <xsl:sort select="(@name='joints')"/>
                            <xsl:sort select="(@name='skeleton')"/>
                            <xsl:sort select="(@name='metadata')"/>
                            <!-- IS appears before Metadata* node -->
                            <xsl:sort select="(@name='IS')"/>

                            <xsl:variable name="fieldName">
                                <xsl:call-template name="fieldName">
                                    <xsl:with-param name="name" select="@name"/>
                                </xsl:call-template>
                            </xsl:variable>
                            <xsl:variable name="defaultValue">
                                <xsl:call-template name="pythonValue">
                                    <xsl:with-param name="x3dValue" select="@default"/>
                                    <xsl:with-param name="x3dType" select="@type"/>
                                </xsl:call-template>
                            </xsl:variable>
                            <!-- avoid duplicate fields problem in X3DUOM, e.g. ParticleSet geometry (TODO fix X3DUOM) -->
                            <xsl:if test="not(preceding-sibling::*[@name = $fieldName])">
                                <xsl:choose>
                                    <xsl:when test="(@type='SFNode')">
                                        <xsl:text>
            if self.</xsl:text>
                        <!-- not inherited from  _X3DNode
                        <xsl:if test="not($fieldName = 'IS') and not($fieldName = 'metadata')"> 
                            <xsl:text>__</xsl:text>
                        </xsl:if> -->
                        <xsl:value-of select="$fieldName"/>
                        <xsl:text>: # output this SFNode
                result += self.</xsl:text>
                        <xsl:value-of select="$fieldName"/>
                        <xsl:text>.XML(indentLevel=indentLevel+1, syntax=syntax, x3dVersion=x3dVersion)</xsl:text>
                                    </xsl:when>
                                    <xsl:otherwise>
                        <!-- ## result += indent + '  ' + 'TODO iterate over each child element' + '\n' -->
                                        <xsl:text>
            ### if self.</xsl:text>
                        <xsl:value-of select="$fieldName"/>
                        <xsl:text>: # walk each child in list, if any
            ### print('* </xsl:text>
                        <xsl:value-of select="$elementName"/>
                        <xsl:text> found self.children with self.hasChild()=' + str(self.hasChild()) + ' and len(</xsl:text>
                        <xsl:value-of select="$fieldName"/>
                        <xsl:text>)=' + str(len(self.</xsl:text>
                        <xsl:value-of select="$fieldName"/>
                        <xsl:text>)) + ', now invoking XML(' + str(indentLevel+1) + ')', flush=True)
            if self.</xsl:text>
                        <xsl:value-of select="$fieldName"/>
                        <xsl:text>: # walk each child in list, if any (avoid empty list recursion)
                for each in self.</xsl:text>
                        <xsl:value-of select="$fieldName"/>
                        <xsl:text>:
                    result += each.XML(indentLevel=indentLevel+1, syntax=syntax, x3dVersion=x3dVersion)</xsl:text>
                                    </xsl:otherwise>
                                </xsl:choose>
                            </xsl:if>
                        </xsl:for-each>
                    </xsl:otherwise>
                </xsl:choose>
<!-- '\n']]></xsl:text>
                <xsl:text disable-output-escaping="yes"><![CDATA[
        result += indent +
-->
                <xsl:if test="(@name = 'Script') or (@name = 'ShaderProgram') or (@name = 'ShaderPart')">
                    <!-- debug diagnostic
                    <xsl:message>
                        <xsl:text>*** found @name=</xsl:text>
                        <xsl:value-of select="@name"/>
                        <xsl:text> for sourceCode test</xsl:text>
                    </xsl:message> -->
                    <xsl:text disable-output-escaping="yes"><![CDATA[
            if self.sourceCode:
                result += indent + '<![]]></xsl:text><xsl:text>CDATA[' + (self.sourceCode) + ']</xsl:text>
                    <xsl:text disable-output-escaping="yes"><![CDATA[]>\n']]></xsl:text>
                </xsl:if>
                <xsl:text disable-output-escaping="yes"><![CDATA[
            result += indent + '</]]></xsl:text><!-- closing tag -->
                <xsl:value-of select="$elementName"/>
                <xsl:text disable-output-escaping="yes"><![CDATA[>' + '\n'
#       print('XML serialization complete.', flush=True)
        return result]]></xsl:text>
            </xsl:otherwise>
        </xsl:choose>
        
        <!-- JSON() functions -->
        <xsl:text>
    # output function - - - - - - - - - -
    def JSON(self, indentLevel=0, syntax="JSON"):
        """ Provide X3D output serialization using JSON encoding (usable for .json or .x3dj file suffix). """
        result = ''
        indent = '    ' * indentLevel</xsl:text>
        <xsl:choose>
            <xsl:when test="($elementName = 'X3D')">
        <xsl:text>
        # if _DEBUG: result += indent + '# invoked class function </xsl:text>
            <xsl:value-of select="$elementName"/>
            <xsl:text>.JSON(indentLevel=' + str(indentLevel) + '), indent="' + indent + '"' + '\n'
        result += indent + self.JSON_HEADER
        indent = '    ' * 2
        result += indent + '"@version":"' + self.version + '",' + '\n'
        result += indent + '"@profile":"' + self.profile + '",' + '\n'
        if self.head and self.head.hasChild():
            result += str(self.head.JSON(indentLevel=indentLevel+1, syntax=syntax))
        if self.Scene and self.Scene.hasChild():
            result += str(self.Scene.JSON(indentLevel=indentLevel+1, syntax=syntax))
        result += '}' + '\n'
#       print('JSON serialization complete.', flush=True)
        return result</xsl:text>
            </xsl:when>
            <xsl:otherwise> <!-- non-X3D (i.e. non-root) JSON() -->
                <xsl:text>
        result = indent ### confirm
        # if _DEBUG: result += indent + '# invoked class function </xsl:text>
                <xsl:value-of select="$elementName"/>
                <xsl:text disable-output-escaping="yes"><![CDATA[.JSON(self=' + str(self) + ', indentLevel=' + str(indentLevel) + '), indent="' + indent + '"'
        # print(result)
        result += '"]]></xsl:text>
                <xsl:value-of select="$elementName"/>
                <xsl:text>":\n'
        result += indent + '{\n'
        attributeResult = ''</xsl:text>
                <!-- opening tag is unclosed since followed by attributes -->
                <!-- output simple-type fields as JSON attributes -->
                <xsl:for-each select="$allFields[not(contains(@type,'Node'))]">
                    <xsl:sort select="@name[not(.='DEF') and not(.='USE')]" order="ascending"/>
                    <xsl:sort select="(@name = 'USE')"/>
                    <xsl:sort select="(@name = 'DEF')"/>
                    
                    <xsl:variable name="fieldName">
                        <xsl:call-template name="fieldName">
                            <xsl:with-param name="name" select="@name"/>
                        </xsl:call-template>
                    </xsl:variable>
                    <xsl:variable name="defaultValue">
                        <xsl:call-template name="pythonValue">
                            <xsl:with-param name="x3dValue" select="@default"/>
                            <xsl:with-param name="x3dType" select="@type"/>
                        </xsl:call-template>
                    </xsl:variable>
                    <xsl:variable name="correctedType">    
                        <xsl:choose>
                            <xsl:when test="(@type = 'xs:NMTOKEN')">
                                <xsl:text>SFString</xsl:text>
                            </xsl:when>
                            <xsl:otherwise>
                                <xsl:value-of select="@type"/>
                            </xsl:otherwise>
                        </xsl:choose>
                    </xsl:variable>
            
                    <!-- avoid duplicate fields problem in X3DUOM, e.g. ParticleSet geometry (TODO fix X3DUOM) -->
                    <xsl:if test="not(preceding-sibling::*[@name = $fieldName])">
                        <xsl:text>
        if </xsl:text>
                        <xsl:if test="not($fieldName = 'DEF') and not($fieldName = 'USE') and not($fieldName = 'containerField') and
                                      not(($elementName = 'ProtoInstance') and ($fieldName = 'name')) and
                              not($elementName = 'ROUTE')  and not(contains($elementName, 'Proto')) and not(starts-with($elementName, 'field')) and
                              not($elementName = 'EXPORT') and not($elementName = 'IMPORT') and not($elementName = 'IS') and not($elementName = 'connect') and 
                              not($elementName = 'head')   and not($elementName = 'component') and not($elementName = 'unit') and not($elementName = 'meta') and
                              not($elementName = 'Scene')">
                            <xsl:text>self.USE=="" and </xsl:text>
                            <xsl:if test="starts-with(@type, 'MF') and not(@type = 'MFNode')">
                                <xsl:text>self.</xsl:text>
                                <xsl:value-of select="$fieldName"/>
                                <xsl:if test="($defaultValue != '[]')">
                                    <xsl:text> and </xsl:text>
                                </xsl:if>
                            </xsl:if>
                        </xsl:if>
                        <xsl:choose>
                            <xsl:when test="(@use = 'required')">
                                <xsl:text>True: # </xsl:text>
                                <xsl:value-of select="$fieldName"/>
                                <xsl:text> is a required field # pylint: disable=simplifiable-condition, using-constant-test</xsl:text>
                            </xsl:when>
                            <xsl:when test="($defaultValue = '[]')">
                                <xsl:text>:</xsl:text>
                                <!-- "= []" can be simplified/omitted since an empty list is falsey -->
                            </xsl:when>
                            <xsl:when test="(@type = 'SFBool')">
                                <xsl:if test="(@default = 'true')">
                                    <xsl:text>not </xsl:text>
                                </xsl:if>
                                <xsl:text>self.</xsl:text>
                                <xsl:value-of select="$fieldName"/>
                                <xsl:text>:</xsl:text>
                                <!-- https://peps.python.org/pep-0008/#inline-comments -->
                                <xsl:text> # default=</xsl:text>
                                <xsl:value-of select="@default"/>
                            </xsl:when>
                            <xsl:when test="not(@type = 'SFString') or (string-length(@default) > 0)">
                                <xsl:text>self.</xsl:text>
                                <xsl:value-of select="$fieldName"/>
                                <xsl:choose>
                                  <xsl:when test="($defaultValue = 'None')">
                                      <xsl:text> is not None</xsl:text>
                                  </xsl:when>
                                  <xsl:otherwise>
                                      <xsl:text> != </xsl:text>
                                      <xsl:value-of select="$defaultValue"/>
                                  </xsl:otherwise>
                                </xsl:choose>
                                <xsl:text>:</xsl:text>
                            </xsl:when>
                            <xsl:otherwise>
                                <xsl:text>self.</xsl:text>
                                <xsl:value-of select="$fieldName"/>
                                <xsl:text>:</xsl:text>
                            </xsl:otherwise>
                        </xsl:choose>
                        <xsl:text>
            attributeResult += "</xsl:text>
                        <xsl:value-of select="$indent"/>
                        <xsl:text>    </xsl:text>
                        <xsl:text>" + '"@</xsl:text>
                        <xsl:value-of select="translate($fieldName,'_','')"/><!-- de-mung class_ id_ and style attributes -->
                        <xsl:text>":"' + </xsl:text>
                        <xsl:choose>
                            <!-- always stringify value in field/fieldValue since it is arbitrary type -->
                            <xsl:when test="(starts-with($elementName,'field') and ($fieldName = 'value'))">
                                <xsl:text>str</xsl:text>
                                <xsl:text>(</xsl:text>
                                <xsl:text>self.</xsl:text>
                                <xsl:value-of select="$fieldName"/>
                                <xsl:text>)</xsl:text>
                            </xsl:when>
                            <xsl:when test="(string-length(@type) > 0)"><!-- not(@type='SFString')" -->
                                <!-- Use field type for value conversion, for example SFString handling of apostrophes and quotes -->
                                <xsl:value-of select="$correctedType"/>
                                <xsl:text>(</xsl:text>
                                <xsl:text>self.</xsl:text>
                                <xsl:value-of select="$fieldName"/>
                                <xsl:text>).JSON()</xsl:text>
                            </xsl:when>
                            <xsl:otherwise>
                                <xsl:text>str(</xsl:text>
                                <xsl:text>self.</xsl:text>
                                <xsl:value-of select="$fieldName"/>
                                <xsl:text>)</xsl:text>
                            </xsl:otherwise>
                        </xsl:choose>
                        
                        <xsl:text> + '"'</xsl:text>
                        <xsl:if test="not(position() = last())">
                            <xsl:text> + ',\n'</xsl:text>
                        </xsl:if>
                    </xsl:if>
                </xsl:for-each>
                <xsl:text>
        # print("attributeResult=" + attributeResult) # debug
        attributeResult = attributeResult.rstrip()
        if attributeResult.endswith(","):
            attributeResult = attributeResult[:-1] # remove trailing comma from last element of list
        if attributeResult:
            result += "</xsl:text>
                <xsl:value-of select="$indent"/>
                <xsl:text>  </xsl:text>
                <xsl:text>{\n</xsl:text>
                <xsl:text>" + attributeResult + '\n' + "</xsl:text>
                <xsl:value-of select="$indent"/>
                <xsl:text>  </xsl:text>
                <xsl:text>" + '}</xsl:text>
                <!-- https://peps.python.org/pep-0008/#inline-comments -->
            <!--<xsl:text>  # after adding attributeResult </xsl:text> debug -->
                <xsl:text>\n'</xsl:text>
                
                <!-- close element -->
                <xsl:text>
        if not self.hasChild():</xsl:text>
                <xsl:text>
            if syntax.upper() == "JSON":
                result += '</xsl:text>
                <xsl:value-of select="$indent"/>
                <xsl:text>}</xsl:text>
                <xsl:if test="(count(following-sibling::*) > 0)">
                    <xsl:text>,</xsl:text>
                </xsl:if>
                <!-- https://peps.python.org/pep-0008/#inline-comments -->
            <!--<xsl:text>  # </xsl:text><xsl:value-of select="$elementName"/><xsl:text> element singleton complete</xsl:text> debug -->
                <xsl:text>' + '\n'
            else:
                raise X3DValueError('.toJSON(syntax=' + syntax + ') is incorrect, allowed value for syntax is "JSON"')
        else:</xsl:text>
            <!--<xsl:text>
            result += '</xsl:text>
                <xsl:value-of select="$indent"/>
                <xsl:text>  </xsl:text>
                <xsl:text>'</xsl:text> -->
            <!--<xsl:text>}' + ' # hasChild()' + '\n'</xsl:text>-->
                <!-- output child SFNode/MFNode fields as child JSON elements -->
                <xsl:choose>
                    <xsl:when test="($elementName = 'head')">
                        <!-- head is a special case, component/unit/meta are forcibly collected under MFNode 'children' -->
                        <!-- ## result += indent + '  ' + 'TODO iterate over each child element' + '\n' -->
                        <xsl:text>
            if self.children: # walk each child in list, if any
                ## print('* </xsl:text>
                        <xsl:value-of select="$elementName"/>
                        <xsl:text> found self.children, now invoking JSON(' + str(indentLevel+1) + ')', flush=True)
                # order is significant for component, unit, meta statements
                if self.children: # walk each child in list, if any (avoid empty list recursion)
                    for each in self.children:
                        # (assumes correct order of elements when creating head: component unit meta)
                        result += each.JSON(indentLevel=indentLevel+1, syntax=syntax)</xsl:text>
                        </xsl:when>
                    <xsl:otherwise>
                        <xsl:for-each select="$allFields[contains(@type,'Node')]">
                            <!--<xsl:sort select="@name" order="ascending"/>-->
                            <xsl:sort select="(@type='MFNode')"/>
                            <xsl:sort select="(@type='SFNode')"/>
                            <xsl:sort select="(@name = 'ProtoBody')"/>
                            <xsl:sort select="(@name = 'ProtoInterface')"/>
                            <xsl:sort select="(@name = 'geoOrigin')"/>
                            <xsl:sort select="(@name='sites')"/>
                            <xsl:sort select="(@name='segments')"/>
                            <xsl:sort select="(@name='joints')"/>
                            <xsl:sort select="(@name='skeleton')"/>
                            <xsl:sort select="(@name='metadata')"/>
                            <!-- IS appears before Metadata* node -->
                            <xsl:sort select="(@name='IS')"/>

                            <xsl:variable name="fieldName">
                                <xsl:call-template name="fieldName">
                                    <xsl:with-param name="name" select="@name"/>
                                </xsl:call-template>
                            </xsl:variable>
                            <xsl:variable name="defaultValue">
                                <xsl:call-template name="pythonValue">
                                    <xsl:with-param name="x3dValue" select="@default"/>
                                    <xsl:with-param name="x3dType" select="@type"/>
                                </xsl:call-template>
                            </xsl:variable>
                            <!-- avoid duplicate fields problem in X3DUOM, e.g. ParticleSet geometry (TODO fix X3DUOM) -->
                            <xsl:if test="not(preceding-sibling::*[@name = $fieldName])">
                                <xsl:choose>
                                    <xsl:when test="(@type='SFNode')">
                                        <xsl:text>
            if self.</xsl:text>
                        <!-- not inherited from  _X3DNode
                        <xsl:if test="not($fieldName = 'IS') and not($fieldName = 'metadata')"> 
                            <xsl:text>__</xsl:text>
                        </xsl:if> -->
                        <xsl:value-of select="$fieldName"/>
                        <xsl:text>: # output this SFNode
                result += self.</xsl:text>
                        <xsl:value-of select="$fieldName"/>
                        <xsl:text>.JSON(indentLevel=indentLevel+1, syntax=syntax)</xsl:text>
                                    </xsl:when>
                                    <xsl:otherwise>
                        <!-- ## result += indent + '  ' + 'TODO iterate over each child element' + '\n' -->
                                        <xsl:text>
            ### if self.</xsl:text>
                        <xsl:value-of select="$fieldName"/>
                        <xsl:text>: # walk each child in list, if any (avoid empty list recursion)
            ### print('* </xsl:text>
                        <xsl:value-of select="$elementName"/>
                        <xsl:text> found self.children with self.hasChild()=' + str(self.hasChild()) + ' and len(</xsl:text>
                        <xsl:value-of select="$fieldName"/>
                        <xsl:text>)=' + str(len(self.</xsl:text>
                        <xsl:value-of select="$fieldName"/>
                        <xsl:text>)) + ', now invoking JSON(' + str(indentLevel+1) + ')', flush=True)
            if self.</xsl:text>
                        <xsl:value-of select="$fieldName"/>
                        <xsl:text>: # walk each child in list, if any (avoid empty list recursion)
                for each in self.</xsl:text>
                        <xsl:value-of select="$fieldName"/>
                        <xsl:text>:
                    result += each.JSON(indentLevel=indentLevel+1, syntax=syntax)</xsl:text>
                                    </xsl:otherwise>
                                </xsl:choose>
                            </xsl:if>
                        </xsl:for-each>
                    </xsl:otherwise>
                </xsl:choose>
                
                <xsl:text>
            result += indent + '}' ### here?</xsl:text>
            <!--<xsl:text> + ' # </xsl:text><xsl:value-of select="$elementName"/><xsl:text> element with children complete '</xsl:text> debug -->
                <xsl:text> + '\n'
#       print('JSON serialization complete.', flush=True)
        return result</xsl:text>
            </xsl:otherwise>
        </xsl:choose>
        
        <!-- VRML() and HTML5() functions -->
        <xsl:text>
    # output function - - - - - - - - - -
    def HTML5(self, indentLevel=0):
        """ Provide HTML5 output serialization using modified XML encoding with no singleton self-closing elements. """
        return self.XML(indentLevel=indentLevel+1, syntax="HTML5")</xsl:text>
        <!-- VRML() functions -->
        <xsl:text>
    # output function - - - - - - - - - -
    def VRML(self, indentLevel=0, VRML97=True): # pylint: disable=unused-argument
        """ Provide X3D output serialization using VRML97 encoding (.wrl file suffix) or ClassicVRML encoding (.x3dv file suffix). """
        result = ''</xsl:text>
        <xsl:if test="not($elementName = 'X3D')       and not($elementName = 'head') and not($elementName = 'Scene') and 
                      not($elementName = 'component') and not($elementName = 'unit') and not($elementName = 'meta')">
            <xsl:text>
        indent = '  ' * indentLevel</xsl:text>
        </xsl:if>
        <xsl:choose>
            <xsl:when test="($elementName = 'X3D')">
                <xsl:text>
        if VRML97:
            result += self.VRML97_HEADER + '\n'
            result += '# X3D-to-VRML97 serialization created by X3DPSAIL x3d.py' + '\n'
        else:
            result += self.CLASSIC_VRML_HEADER_PREFIX + str(self.version) + self.CLASSIC_VRML_HEADER_SUFFIX + '\n'
        result += '#X3D-to-ClassicVRML serialization created by X3DPSAIL x3d.py' + '\n'
        result += '\n'
        if not VRML97:
            result += 'PROFILE '
            if not self.profile or VRML97:
                result += 'IMMERSIVE' + '\n'
            else:
                result += self.profile + '\n'
        if self.head and self.head.hasChild():
            result += str(self.head.VRML(indentLevel=indentLevel+1, VRML97=VRML97))
        if self.Scene and self.Scene.hasChild():
            result += str(self.Scene.VRML(indentLevel=indentLevel+1, VRML97=VRML97))
        result += '\n'</xsl:text>
            </xsl:when>
            <xsl:when test="($elementName = 'Scene')">
                                        <xsl:text>
        if self.children: # walk each child in list, if any (avoid empty list recursion)
            for each in self.children:
                result += each.VRML(indentLevel=indentLevel+1, VRML97=VRML97)</xsl:text>
            </xsl:when>
            <xsl:when test="($elementName = 'head')">
                <!-- head is a special case, component/unit/meta are forcibly collected under MFNode 'children' -->
                <!-- ## result += indent + '  ' + 'TODO iterate over each child element' + '\n' -->
                <xsl:text>
        if self.children: # walk each child in list, if any (avoid empty list recursion)
            ## print('* </xsl:text>
                        <xsl:value-of select="$elementName"/>
                        <!-- do not further indent comment under head -->
                        <xsl:text> found self.children, now invoking VRML(' + str(indentLevel) + ', ' + VRML97 + ')', flush=True)
            # order is significant for component, unit, meta statements
            for each in self.children:
                # (assumes correct order of elements when creating head: component unit meta)
                result += each.VRML(indentLevel=indentLevel+1, VRML97=VRML97)</xsl:text>
            </xsl:when>
            <xsl:when test="($elementName = 'component')">
                <xsl:text>
        result += 'COMPONENT ' + self.name + ':' + str(self.level) + '\n'</xsl:text>
            </xsl:when>
            <xsl:when test="($elementName = 'unit')">
                <xsl:text>
        result += 'UNIT ' + self.category + ' ' + self.name + ' ' + str(self.conversionFactor) + '\n'</xsl:text>
            </xsl:when>
            <xsl:when test="($elementName = 'meta')">
                <xsl:text>
        result += 'META "' + self.name + '" "' + self.content + '"' + '\n'</xsl:text>
            </xsl:when>
            <xsl:when test="($elementName = 'ROUTE')">
              <xsl:text>
        result += '\n' + indent + 'ROUTE ' + self.fromNode + '.' + self.fromField + ' TO ' + self.toNode + '.' + self.toField + '\n' + indent</xsl:text>
            </xsl:when>
            
            <xsl:otherwise> <!-- non-X3D VRML() -->
                <xsl:if test="not($elementName = 'Scene') and not($elementName = 'head') and not($elementName = 'ROUTE') and not(contains($elementName, 'Proto'))">
                    <xsl:text>
        # if _DEBUG: result += indent + '# invoked class function </xsl:text>
                    <xsl:value-of select="$elementName"/>
                    <xsl:text disable-output-escaping="yes"><![CDATA[.VRML(self=' + str(self) + ', indentLevel=' + str(indentLevel) + '), indent="' + indent + '"'
        # print(result)]]></xsl:text>
                </xsl:if>
                <xsl:text>
        if indentLevel == 0:
            result += '\n'</xsl:text>
                
                <xsl:choose>
                  <xsl:when test="not($elementName = 'ROUTE') and not(contains($elementName, 'Proto')) and not(starts-with($elementName, 'field')) and
                                  not($elementName = 'EXPORT') and not($elementName = 'IMPORT') and not($elementName = 'IS') and not($elementName = 'connect') and 
                                  not($elementName = 'head') and not($elementName = 'component') and not($elementName = 'unit') and not($elementName = 'meta') and
                                  not($elementName = 'Scene')">
                    <!-- also see below; TODO simpler construct possible? -->
                    <xsl:text>
        if self.DEF:
            result += 'DEF ' + self.DEF + ' ' + '</xsl:text>
                    <xsl:value-of select="$elementName"/>
                    <xsl:text>' + ' {'
        elif self.USE:
            result += 'USE ' + self.USE # no node name, nothing follows
        else:
            result += '</xsl:text>
                    <xsl:value-of select="$elementName"/>
                    <xsl:text>' + ' {'</xsl:text>
                  </xsl:when>
                  <xsl:otherwise>
                      <!-- non-node statement -->
                      <xsl:text>
        result += '</xsl:text>
                    <xsl:value-of select="$elementName"/>
                    <xsl:text>' + ' {'</xsl:text>
                  </xsl:otherwise>
                </xsl:choose>
                <!-- opening tag is unclosed since followed by attributes -->
                <!-- output simple-type fields as XML attributes -->
                <xsl:for-each select="$allFields[not(contains(@type,'Node'))][not(@name='DEF') and not(@name='USE')]">
                    <!--<xsl:sort select="@name" order="ascending"/>-->
                    <xsl:sort select="(@name = 'USE')"/>
                    <xsl:sort select="(@name = 'DEF')"/>
                    
                    <xsl:variable name="fieldName">
                        <xsl:call-template name="fieldName">
                            <xsl:with-param name="name" select="@name"/>
                        </xsl:call-template>
                    </xsl:variable>
                    <xsl:variable name="defaultValue">
                        <xsl:call-template name="pythonValue">
                            <xsl:with-param name="x3dValue" select="@default"/>
                            <xsl:with-param name="x3dType" select="@type"/>
                        </xsl:call-template>
                    </xsl:variable>
                    <xsl:variable name="correctedType">    
                        <xsl:choose>
                            <xsl:when test="(@type = 'xs:NMTOKEN')">
                                <xsl:text>SFString</xsl:text>
                            </xsl:when>
                            <xsl:otherwise>
                                <xsl:value-of select="@type"/>
                            </xsl:otherwise>
                        </xsl:choose>
                    </xsl:variable>
                    
                    <!-- avoid duplicate fields problem in X3DUOM, e.g. ParticleSet geometry (TODO fix X3DUOM) -->
                    <xsl:if test="not(preceding-sibling::*[@name = $fieldName])">
                        <xsl:choose>
                            <xsl:when test="($elementName = 'field') and ($fieldName = 'value')">
                                <xsl:text>
        if self.value and (self.type == 'SFString'):
            result += '\n' + indent + '  ' + "value " + '"' + str(self.value) + '"' + ""
        elif </xsl:text>
                            </xsl:when>
                            <xsl:when test="($elementName = 'fieldValue') and ($fieldName = 'value')">
                                <xsl:text>
        if self.value and (self.type_ == 'SFString'):
            result += '\n' + indent + '  '+ "value " + '"'  + str(self.value) + '"' + ""
        elif </xsl:text>
                            </xsl:when>
                            <xsl:otherwise>
                                <xsl:text>
        if </xsl:text>
                            </xsl:otherwise>
                        </xsl:choose>
                        <xsl:if test="not($fieldName = 'DEF') and not($fieldName = 'USE') and not($fieldName = 'containerField') and
                                      not(($elementName = 'ProtoInstance') and ($fieldName = 'name')) and
                              not($elementName = 'ROUTE')  and not(contains($elementName, 'Proto')) and not(starts-with($elementName, 'field')) and
                              not($elementName = 'EXPORT') and not($elementName = 'IMPORT') and not($elementName = 'IS') and not($elementName = 'connect') and 
                              not($elementName = 'head')   and not($elementName = 'component') and not($elementName = 'unit') and not($elementName = 'meta') and
                              not($elementName = 'Scene')">
                            <xsl:text>self.USE=="" and </xsl:text>
                            <xsl:if test="starts-with(@type, 'MF') and not(@type = 'MFNode')">
                                <xsl:text>self.</xsl:text>
                                <xsl:value-of select="$fieldName"/>
                                <xsl:if test="($defaultValue != '[]')">
                                    <xsl:text> and </xsl:text>
                                </xsl:if>
                            </xsl:if>
                        </xsl:if>
                        <xsl:choose>
                            <xsl:when test="(@use = 'required')">
                                <xsl:text>True: # </xsl:text>
                                <xsl:value-of select="$fieldName"/>
                                <xsl:text> is a required field # pylint: disable=simplifiable-condition, using-constant-test</xsl:text>
                            </xsl:when>
                            <xsl:when test="($defaultValue = '[]')">
                                <xsl:text>:</xsl:text>
                                <!-- "= []" can be simplified/omitted since an empty list is falsey -->
                            </xsl:when>
                            <xsl:when test="(@type = 'SFBool')">
                                <xsl:if test="(@default = 'true')">
                                    <xsl:text>not </xsl:text>
                                </xsl:if>
                                <xsl:text>self.</xsl:text>
                                <xsl:value-of select="$fieldName"/>
                                <xsl:text>:</xsl:text>
                                <!-- https://peps.python.org/pep-0008/#inline-comments -->
                                <xsl:text> # default=</xsl:text>
                                <xsl:value-of select="@default"/>
                            </xsl:when>
                            <xsl:when test="not(@type = 'SFString') or (string-length(@default) > 0)">
                                <xsl:text>self.</xsl:text>
                                <xsl:value-of select="$fieldName"/>
                                <xsl:choose>
                                  <xsl:when test="($defaultValue = 'None')">
                                      <xsl:text> is not None</xsl:text>
                                  </xsl:when>
                                  <xsl:otherwise>
                                      <xsl:text> != </xsl:text>
                                      <xsl:value-of select="$defaultValue"/>
                                  </xsl:otherwise>
                                </xsl:choose>
                                <xsl:text>:</xsl:text>
                            </xsl:when>
                            <xsl:otherwise>
                                <xsl:text>self.</xsl:text>
                                <xsl:value-of select="$fieldName"/>
                                <xsl:text>:</xsl:text>
                            </xsl:otherwise>
                        </xsl:choose>
                        <xsl:text>
            result += '\n' + indent + '  ' + "</xsl:text>
                        <xsl:choose>
                            <xsl:when test="($fieldName = 'sourceCode')">
                                <xsl:text>url</xsl:text>
                            </xsl:when>
                            <xsl:otherwise>
                                <xsl:value-of select="translate($fieldName,'_','')"/><!-- de-mung class_ id_ and style attributes -->
                            </xsl:otherwise>
                        </xsl:choose>
                        <xsl:text> </xsl:text>
                        <xsl:text>" + </xsl:text>
                        <xsl:choose>
                            <!-- always stringify value output in field/fieldValue since it can be any arbitrary type -->
                            <xsl:when test="(starts-with($elementName,'field') and ($fieldName = 'value'))">
                                <xsl:text> '"' + </xsl:text>
                                <xsl:text>str(</xsl:text>
                                <xsl:text>self.</xsl:text>
                                <xsl:value-of select="$fieldName"/>
                                <xsl:text>)</xsl:text>
                                <xsl:text> + '"'</xsl:text>
                            </xsl:when>
                            <xsl:when test="(@type='NMTOKEN')">
                                <xsl:text>str(</xsl:text>
                                <xsl:text>self.</xsl:text>
                                <xsl:value-of select="$fieldName"/>
                                <xsl:text>)</xsl:text>
                            </xsl:when>
                            <xsl:when test="(@type='SFString')">
                                <xsl:text> '"' + </xsl:text>
                                <!-- TODO python escape for quote characters -->
                                <xsl:text>str(</xsl:text>
                                <xsl:text>self.</xsl:text>
                                <xsl:value-of select="$fieldName"/>
                                <xsl:text>)</xsl:text>
                                <xsl:text> + '"'</xsl:text>
                            </xsl:when>
                            <xsl:when test="not(@type='SFString')">
                                <!-- Use field type for value conversion -->
                                <xsl:value-of select="$correctedType"/>
                                <xsl:text>(</xsl:text>
                                <xsl:text>self.</xsl:text>
                                <xsl:value-of select="$fieldName"/>
                                <xsl:text>).VRML(indentLevel=indentLevel+1, VRML97=VRML97)</xsl:text>
                            </xsl:when>
                            <xsl:otherwise>
                                <xsl:text>str(</xsl:text>
                                <xsl:text>self.</xsl:text>
                                <xsl:value-of select="$fieldName"/>
                                <xsl:text>)</xsl:text>
                            </xsl:otherwise>
                        </xsl:choose>
                        
                        <xsl:text> + ""</xsl:text>
                    </xsl:if>
                </xsl:for-each>
                <!-- output child SFNode/MFNode fields as child XML elements -->
                        <xsl:for-each select="$allFields[contains(@type,'Node')]">
                            <!--<xsl:sort select="@name" order="ascending"/>-->
                            <xsl:sort select="(@type='MFNode')"/>
                            <xsl:sort select="(@type='SFNode')"/>
                            <xsl:sort select="(@name = 'ProtoBody')"/>
                            <xsl:sort select="(@name = 'ProtoInterface')"/>
                            <xsl:sort select="(@name = 'geoOrigin')"/>
                            <xsl:sort select="(@name='sites')"/>
                            <xsl:sort select="(@name='segments')"/>
                            <xsl:sort select="(@name='joints')"/>
                            <xsl:sort select="(@name='skeleton')"/>
                            <xsl:sort select="(@name='metadata')"/>
                            <!-- IS appears before Metadata* node -->
                            <xsl:sort select="(@name='IS')"/>

                            <xsl:variable name="fieldName">
                                <xsl:call-template name="fieldName">
                                    <xsl:with-param name="name" select="@name"/>
                                </xsl:call-template>
                            </xsl:variable>
                            <xsl:variable name="defaultValue">
                                <xsl:call-template name="pythonValue">
                                    <xsl:with-param name="x3dValue" select="@default"/>
                                    <xsl:with-param name="x3dType" select="@type"/>
                                </xsl:call-template>
                            </xsl:variable>
                            <!-- diagostic
                            <xsl:message>
                                    <xsl:text>*** elementName=</xsl:text>
                                    <xsl:value-of select="$elementName"/>
                                    <xsl:text>, @name=</xsl:text>
                                    <xsl:value-of select="@name"/>
                                    <xsl:text>, fieldName=</xsl:text>
                                    <xsl:value-of select="$fieldName"/>
                            </xsl:message> -->
                            <!-- avoid duplicate fields problem in X3DUOM, e.g. ParticleSet geometry (TODO fix X3DUOM) -->
                            <xsl:if test="not(preceding-sibling::*[@name = $fieldName])">
                                <xsl:choose>
                                    <xsl:when test="(@type='SFNode')">
                                        <xsl:text>
        if self.</xsl:text>
                        <xsl:value-of select="$fieldName"/>
                        <xsl:text>: # output this SFNode
            result += '\n' + '  ' + indent + '</xsl:text><!-- one further indent -->
                        <xsl:value-of select="$fieldName"/>
                        <xsl:text> ' + self.</xsl:text>
                        <xsl:value-of select="$fieldName"/>
                        <xsl:text>.VRML(indentLevel=indentLevel+1, VRML97=VRML97)</xsl:text>
                                    </xsl:when>
                                    <xsl:otherwise>
                        <!-- ## result += indent + '  ' + 'TODO iterate over each child element' + '\n' -->
                                        <xsl:text>
        if self.</xsl:text>
                        <xsl:value-of select="$fieldName"/>
                        <xsl:text>: # walk each child in list, if any (avoid empty list recursion)
            result += '\n' + indent + '  ' + 'children [' + '\n' + indent + '  ' + '  '
            for each in self.</xsl:text>
                        <xsl:value-of select="$fieldName"/>
                        <xsl:text>:
                result += each.VRML(indentLevel=indentLevel+2, VRML97=VRML97)
            result += '\n' + indent + '  ' + ']' + '\n' + indent</xsl:text>
                                    </xsl:otherwise>
                                </xsl:choose>
                            </xsl:if>
                        </xsl:for-each>
                        <xsl:if test="not($elementName = 'ROUTE')">
                <!--  and not(contains($elementName, 'Proto')) and not(starts-with($elementName, 'field')) and
                              not($elementName = 'EXPORT') and not($elementName = 'IMPORT') and not($elementName = 'IS') and not($elementName = 'connect') and 
                              not($elementName = 'head') and not($elementName = 'component') and not($elementName = 'unit')  and not($elementName = 'meta') and
                              not($elementName = 'Scene')"> also see above TODO simpler construct possible? -->
                        <xsl:text>
        else:
            result += ' '</xsl:text>
                        <xsl:choose>
                  <xsl:when test="not($elementName = 'ROUTE') and not(contains($elementName, 'Proto')) and not(starts-with($elementName, 'field')) and
                                  not($elementName = 'EXPORT') and not($elementName = 'IMPORT') and not($elementName = 'IS') and not($elementName = 'connect') and 
                                  not($elementName = 'head') and not($elementName = 'component') and not($elementName = 'unit') and not($elementName = 'meta') and
                                  not($elementName = 'Scene')">
                        <xsl:text>
        if not self.USE:
            result += '\n' + indent + '}' +  '\n' + indent</xsl:text>
                  </xsl:when>
                  <xsl:otherwise>
                        <xsl:text>
        result += '\n' + indent + '}' +  '\n' + indent</xsl:text>
                  </xsl:otherwise>
                        </xsl:choose>
                </xsl:if>
            </xsl:otherwise>
        </xsl:choose>

        <xsl:text>
###     print('VRML serialization complete.', flush=True)
        return result</xsl:text>
        
        <xsl:text>&#10;</xsl:text>
        <xsl:text>&#10;</xsl:text>
    </xsl:template>

    <!-- ===================================================== -->
    
    <xsl:template match="@*"> <!-- rule to process each attribute -->
    
        <xsl:variable name="attributeNameNormalizedPython">
            <!-- some X3D field names collide with Python reserved words, append _ character -->
            <!-- "single_trailing_underscore_: used by convention to avoid conflicts with Python keyword" -->
            <!-- PEP 8 - Style Guide for Python Code, Descriptive: Naming Styles -->
            <!-- https://www.python.org/dev/peps/pep-0008/#descriptive-naming-styles -->
            <xsl:choose>
                <xsl:when test="(local-name() = 'class') or (local-name() = 'global') or (local-name() = 'type')">
                    <xsl:value-of select="local-name()"/>
                    <xsl:text>_</xsl:text>
                </xsl:when>
                <xsl:otherwise>
                    <xsl:value-of select="local-name()"/>
                </xsl:otherwise>
            </xsl:choose>
        </xsl:variable>
        
        <!-- common processing for each attribute -->
        <xsl:text> </xsl:text>
        <xsl:value-of select="$attributeNameNormalizedPython"/>
        <xsl:text>='</xsl:text>
        <xsl:value-of select="."/>
        <xsl:text>'</xsl:text>
        <xsl:if test="not(local-name() = $attributeNameNormalizedPython)">
            <xsl:text>&#10;</xsl:text>
            <xsl:text>""" Prepended underscore to field name '</xsl:text>
            <xsl:value-of select="local-name()"/>
            <xsl:text>' to avoid naming collision with Python reserved word"""</xsl:text>
        </xsl:if>
        
    </xsl:template>

    <!-- ===================================================== -->
    
    <xsl:template match="comment()"> <!-- rule to process each comment -->
    
        <!-- TODO indent -->
        <xsl:text>&#10;</xsl:text>
        <xsl:text disable-output-escaping="yes"># </xsl:text>
        <xsl:value-of select="."/>
        <!-- <xsl:text>&#10;</xsl:text> safety net to ensure this comment does not hide next active line of code -->
        
    </xsl:template>

    <!-- ===================================================== -->

    <xsl:template name="pythonBaseType">
        <xsl:param name="x3dFieldType"></xsl:param>
        
        <xsl:choose>
            <xsl:when test="contains($x3dFieldType,'Bool')">
                <!-- SFBool MFBool -->
                <xsl:text>bool</xsl:text>
            </xsl:when>
            <xsl:when test="contains($x3dFieldType,'Int32') or contains($x3dFieldType,'Image')">
                <!-- SFInt32 MFInt32, SFImage MFImage -->
                <xsl:text>int</xsl:text>
            </xsl:when>
            <xsl:when test="contains($x3dFieldType,'String')">
                <!-- SFString MFString -->
                <xsl:text>str</xsl:text>
            </xsl:when>
            <xsl:when test="($x3dFieldType = 'SFNode')">
                <xsl:text>object</xsl:text>
            </xsl:when>
            <xsl:when test="($x3dFieldType = 'MFNode')">
                <!-- MFNode -->
                <xsl:text>list</xsl:text>
            </xsl:when>
            <xsl:when test="contains($x3dFieldType,'Float') or contains($x3dFieldType,'Double')   or contains($x3dFieldType,'Time') or
                            contains($x3dFieldType,'Color') or contains($x3dFieldType,'Rotation') or contains($x3dFieldType,'Vec')  or contains($x3dFieldType,'Matrix')">
                <!-- SF/MF Float, Double, Color, ColorRGBA, Rotation, Vec, Matrix -->
                <xsl:text>float</xsl:text>
            </xsl:when>
            <!-- SFNode, MFNode not accounted for here -->
            <xsl:otherwise>
                <xsl:text>pythonBaseTypeUnknown</xsl:text>
            </xsl:otherwise>
        </xsl:choose>
        
    </xsl:template>

    <!-- ===================================================== -->

    <xsl:template name="pythonValue">
        <xsl:param name="x3dValue"/>
        <xsl:param name="x3dType">SFString</xsl:param><!-- default if x3dType is unknown -->
        <xsl:variable name="isMFType"        select="starts-with($x3dType,'MF')"/>
        <xsl:variable name="isTuple"         select="contains($x3dType,'Vec') or contains($x3dType,'Rotation') or contains($x3dType,'Color') or contains($x3dType,'Matrix')"/>
        <xsl:variable name="isList"          select="starts-with($x3dType,'MF') or ($x3dType = 'SFImage')"/>
        <xsl:variable name="isString"        select="($x3dType = 'SFString') or ($x3dType ='xs:string') or ($x3dType ='xs:NMTOKEN')"/>
        <xsl:variable name="tupleSize">
            <xsl:call-template name="tupleSize">
                <xsl:with-param name="x3dType" select="@type"/>
            </xsl:call-template>
        </xsl:variable>
        <xsl:variable name="inputString" select="normalize-space(translate(string($x3dValue),',',' '))"/>
        <xsl:variable name="whitespaceCount" select="string-length($inputString) - string-length(translate($inputString,' ', ''))"/>
        
        <!-- prepend delimiter if appropriate -->
        <xsl:choose>
            <xsl:when test="$isTuple and $isList and (string-length($x3dValue) > 0)">
                <xsl:text>[(</xsl:text>
            </xsl:when>
            <xsl:when test="$isList and (string-length($x3dValue) > 0)">
                <xsl:text>[</xsl:text>
            </xsl:when>
            <xsl:when test="$isTuple and not($isList)">
                <xsl:text>(</xsl:text>
            </xsl:when>
            <xsl:when test='$isString and contains($x3dValue,"&apos;")'>
                <xsl:text>"</xsl:text>
            </xsl:when>
            <xsl:when test="$isString">
                <xsl:text>'</xsl:text>
            </xsl:when>
        </xsl:choose>
        <!-- convert value from .x3d XML syntax to Python -->
        <xsl:choose>
            <xsl:when test="($x3dValue = 'true') and ($x3dType = 'SFBool')">
                <xsl:text>True</xsl:text>
            </xsl:when>
            <xsl:when test="($x3dValue = 'false') and ($x3dType = 'SFBool')">
                <xsl:text>False</xsl:text>
            </xsl:when>
            <xsl:when test="($x3dValue = 'NULL') and ($x3dType = 'SFNode')">
                <xsl:text>None</xsl:text>
            </xsl:when>
            <xsl:when test="$isList and (string-length($x3dValue) = 0)">
                <!-- https://pylint.pycqa.org/en/latest/user_guide/messages/warning/dangerous-default-value.html -->
                <xsl:text>[]</xsl:text><!-- pylint prefers None vice empty array [] or list() but [] works better for serialization comparisons if empty -->
            </xsl:when>
            <xsl:when test="(string-length($x3dValue) > 0) and $isString">
                <xsl:value-of select="$x3dValue"/>
            </xsl:when>
            <!-- TODO MFString commas between list entries -->
            <xsl:when test="(string-length($inputString) > 0) and $isMFType and ($tupleSize > 1) and ($whitespaceCount + 1 > $tupleSize)">
                <xsl:for-each select="tokenize($inputString,' ')">
                   <xsl:value-of select="."/>
                   <xsl:choose>
                       <xsl:when test="(position() = last())">
                           <!-- done -->
                       </xsl:when>
                       <xsl:when test="(position() mod $tupleSize = 0)">
                            <xsl:text>)</xsl:text>
                            <xsl:if test="(position() != last())">
                                <xsl:text>, (</xsl:text>
                            </xsl:if>
                       </xsl:when>
                       <xsl:otherwise>
                           <xsl:text>, </xsl:text>
                       </xsl:otherwise>
                   </xsl:choose>
               </xsl:for-each>
            </xsl:when>
            <xsl:when test="(string-length($x3dValue) > 0)">
                <xsl:value-of select="replace($x3dValue,' ',', ')"/><!-- pylint wants space after each comma separating values -->
            </xsl:when>
            <xsl:when test="$isString">
                <xsl:text></xsl:text>
            </xsl:when>
             <xsl:when test="not($isList) and not($isTuple)">
                <xsl:text>None</xsl:text>
            </xsl:when>
        </xsl:choose>
        <!-- append delimiter if appropriate -->
        <xsl:choose>
            <xsl:when test="$isTuple and $isList and (string-length($x3dValue) > 0)">
                <xsl:text>)]</xsl:text>
            </xsl:when>
            <xsl:when test="$isList and (string-length($x3dValue) > 0)">
                <xsl:text>]</xsl:text>
            </xsl:when>
            <xsl:when test="$isTuple and not($isList)">
                <xsl:text>)</xsl:text>
            </xsl:when>
            <xsl:when test='$isString and contains($x3dValue,"&apos;")'>
                <xsl:text>"</xsl:text>
            </xsl:when>
            <xsl:when test="$isString">
                <xsl:text>'</xsl:text>
            </xsl:when>
        </xsl:choose>
    </xsl:template>

    <!-- ===================================================== -->

    <xsl:template name="fieldName">
        <xsl:param name="name"></xsl:param>
        
        <!-- python reserved keywords -->
        <!-- https://docs.python.org/3/reference/lexical_analysis.html#keywords -->
            
        <!-- some X3D field names collide with Python reserved words, append _ character -->
        <!-- "single_trailing_underscore_: used by convention to avoid conflicts with Python keyword" -->
        <!-- PEP 8 - Style Guide for Python Code, Descriptive: Naming Styles -->
        <!-- https://www.python.org/dev/peps/pep-0008/#descriptive-naming-styles -->
    
        <xsl:choose>
            <xsl:when test="($name='class') or ($name='id') or ($name='style') or ($name='global')">
                <xsl:value-of select="$name"/>
                <xsl:text>_</xsl:text>
            </xsl:when>
            <xsl:otherwise>
                <xsl:value-of select="translate(@name,'-','')"/>
            </xsl:otherwise>
        </xsl:choose>
    </xsl:template>
    
    <xsl:template name="valueRestrictionCheck">
        <xsl:param name="fieldName"></xsl:param>
        <xsl:param name="simpleType"></xsl:param>
        <xsl:param name="type"></xsl:param>
        <xsl:param name="minInclusive"></xsl:param>
        <xsl:param name="maxInclusive"></xsl:param>
        <xsl:param name="minExclusive"></xsl:param>
        <xsl:param name="maxExclusive"></xsl:param>
        <xsl:param name="indent"></xsl:param>
        
        <xsl:variable name="assertionPrefix">
            <xsl:text>
</xsl:text>
            <xsl:value-of select="$indent"/>
            <xsl:text>    </xsl:text>
        </xsl:variable>
        <xsl:variable name="assertionSuffix">
            <xsl:text>('</xsl:text>
            <xsl:value-of select="$fieldName"/>
            <xsl:text>', </xsl:text>
            <xsl:value-of select="$fieldName"/>
        </xsl:variable>
        
        <xsl:choose>
            <xsl:when test="($fieldName = 'bboxSize')">
                <xsl:value-of select="$assertionPrefix"/>
                <xsl:text>assertBoundingBox</xsl:text>
                <xsl:value-of select="$assertionSuffix"/>
                <xsl:text>)</xsl:text>
            </xsl:when>
            <xsl:when test="ends-with($simpleType,'Choices')">
                <xsl:variable name="assertFunctionName" select="concat('assertValid',upper-case(substring($simpleType,1,1)),substring(substring-before($simpleType,'Choices'),2))"/>
                <xsl:value-of select="$assertionPrefix"/>
                <xsl:value-of select="$assertFunctionName"/>
                <xsl:value-of select="$assertionSuffix"/>
                <xsl:text>)</xsl:text>
            </xsl:when>
            <xsl:when test="contains($type, 'Color') or ((number($minInclusive) = 0) and (number($maxInclusive) = 1))">
                <xsl:value-of select="$assertionPrefix"/>
                <xsl:text>assertZeroToOne</xsl:text>
                <xsl:value-of select="$assertionSuffix"/>
                <xsl:text>)</xsl:text>
            </xsl:when>
            <xsl:when test="(number($minInclusive) = 0) and (string-length($maxInclusive) = 0) and (string-length($maxExclusive) = 0)">
                <xsl:value-of select="$assertionPrefix"/>
                <xsl:text>assertNonNegative</xsl:text>
                <xsl:value-of select="$assertionSuffix"/>
                <xsl:text>)</xsl:text>
            </xsl:when>
            <xsl:when test="(number($minExclusive) = 0) and (string-length($maxInclusive) = 0) and (string-length($maxExclusive) = 0)">
                <xsl:value-of select="$assertionPrefix"/>
                <xsl:text>assertPositive</xsl:text>
                <xsl:value-of select="$assertionSuffix"/>
                <xsl:text>)</xsl:text>
            </xsl:when>
            <xsl:otherwise>
                <xsl:choose>
                    <xsl:when test="(string-length($minInclusive) > 0)">
                        <xsl:value-of select="$assertionPrefix"/>
                        <xsl:text>assertGreaterThanEquals</xsl:text>
                        <xsl:value-of select="$assertionSuffix"/>
                        <xsl:text>, </xsl:text>
                        <xsl:value-of select="$minInclusive"/>
                        <xsl:text>)</xsl:text>
                    </xsl:when>
                    <xsl:when test="(string-length($minExclusive) > 0)">
                        <xsl:value-of select="$assertionPrefix"/>
                        <xsl:text>assertGreaterThan</xsl:text>
                        <xsl:value-of select="$assertionSuffix"/>
                        <xsl:text>, </xsl:text>
                        <xsl:value-of select="$minExclusive"/>
                        <xsl:text>)</xsl:text>
                    </xsl:when>
                </xsl:choose>
                <xsl:choose>
                    <xsl:when test="(string-length($maxInclusive) > 0)">
                        <xsl:value-of select="$assertionPrefix"/>
                        <xsl:text>assertLessThanEquals</xsl:text>
                        <xsl:value-of select="$assertionSuffix"/>
                        <xsl:text>, </xsl:text>
                        <xsl:value-of select="$maxInclusive"/>
                        <xsl:text>)</xsl:text>
                    </xsl:when>
                    <xsl:when test="(string-length($maxExclusive) > 0)">
                        <xsl:value-of select="$assertionPrefix"/>
                        <xsl:text>assertLessThan</xsl:text>
                        <xsl:value-of select="$assertionSuffix"/>
                        <xsl:text>, </xsl:text>
                        <xsl:value-of select="$maxExclusive"/>
                        <xsl:text>)</xsl:text>
                    </xsl:when>
                    <xsl:otherwise>
                        <xsl:text></xsl:text><!-- empty string -->
                    </xsl:otherwise>
                </xsl:choose>
            </xsl:otherwise>
        </xsl:choose>
    </xsl:template>

    <!-- ===================================================== -->
    
    <xsl:template name="tupleSize">
		<xsl:param name="x3dType"/>
		
		<xsl:choose>
			<xsl:when test="contains($x3dType,'FBool')   or contains($x3dType,'FInt32')   or contains($x3dType,'FFloat') or 
                            contains($x3dType,'FDouble') or contains($x3dType,'FString')  or contains($x3dType,'FTime') or 
                            contains($x3dType,'FNode')   or 
                            contains($x3dType,'token')   or starts-with($x3dType,'xs:ID') or contains($x3dType,'NMTOKEN')">
				<xsl:text>1</xsl:text>
			</xsl:when>
			<xsl:when test="contains($x3dType,'FImage')">
				<!-- irregular tuple size, ignore -->
				<xsl:text>1</xsl:text>
			</xsl:when>
			<xsl:when test="contains($x3dType,'FVec2')">
				<xsl:text>2</xsl:text>
			</xsl:when>
			<xsl:when test="contains($x3dType,'FVec3') or ends-with($x3dType,'FColor') or (@baseType='bboxSizeType')">
				<xsl:text>3</xsl:text>
			</xsl:when>
			<xsl:when test="contains($x3dType,'FVec4') or contains($x3dType,'Quaternion') or contains($x3dType,'Rotation') or ends-with($x3dType,'FColorRGBA')">
				<xsl:text>4</xsl:text>
			</xsl:when>
			<xsl:when test="contains($x3dType,'FMatrix3')">
				<xsl:text>9</xsl:text>
			</xsl:when>
			<xsl:when test="contains($x3dType,'FMatrix4')">
				<xsl:text>16</xsl:text>
			</xsl:when>
			<xsl:otherwise>
				<!-- report problem -->
				<xsl:message>
					<xsl:text>*** tupleSize not computed for type=</xsl:text>
					<xsl:value-of select="$x3dType"/>
				</xsl:message>
				<xsl:text>0</xsl:text>
			</xsl:otherwise>
		</xsl:choose>
    </xsl:template>

    <!-- ===================================================== -->

</xsl:stylesheet>
