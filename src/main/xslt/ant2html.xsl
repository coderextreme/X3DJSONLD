<?xml version="1.0" encoding="UTF-8"?>
<!--
  ant2html.xsl - turn an Ant build file into browsable HTML documentation.
  XSLT 1.0 (works with xsltproc, Xalan, Saxon, and Ant's <xslt> task).
  Documents: project, description, properties, imports/includes, macrodefs,
  presetdefs, and targets (description, comment above the target, if/unless,
  depends, "required by", and the task body).
  Tip: a comment directly above a <target> or <macrodef> is used as its docs.
-->
<xsl:stylesheet version="1.0" xmlns:xsl="http://www.w3.org/1999/XSL/Transform">
  <xsl:output method="html" encoding="UTF-8" indent="yes"/>
  <xsl:key name="tgt" match="/project/target" use="@name"/>

  <xsl:template match="/project">
    <xsl:variable name="title">
      <xsl:choose>
        <xsl:when test="@name"><xsl:value-of select="@name"/></xsl:when>
        <xsl:otherwise>Ant build</xsl:otherwise>
      </xsl:choose>
    </xsl:variable>
    <html lang="en">
      <head>
        <meta charset="UTF-8"/>
        <meta name="viewport" content="width=device-width, initial-scale=1"/>
        <title><xsl:value-of select="$title"/> - build documentation</title>
        <style>
:root{--bg:#fff;--fg:#1d2330;--mut:#5d6677;--line:#dde1e8;--card:#f6f8fb;--acc:#2456c6;--code:#f0f2f6;--tag:#e6edfb}
@media (prefers-color-scheme:dark){:root{--bg:#14171d;--fg:#e4e8ef;--mut:#9aa4b5;--line:#2b313c;--card:#1a1e26;--acc:#7aa2ff;--code:#1f242d;--tag:#243255}}
*{box-sizing:border-box}
body{margin:0;font:16px/1.55 system-ui,-apple-system,"Segoe UI",sans-serif;background:var(--bg);color:var(--fg);display:flex}
nav{position:sticky;top:0;align-self:flex-start;width:260px;min-width:260px;height:100vh;overflow:auto;padding:1.2rem 1rem;border-right:1px solid var(--line);background:var(--card);font-size:14px}
nav h2{font-size:12px;text-transform:uppercase;letter-spacing:.08em;color:var(--mut);margin:1.2rem 0 .4rem}
nav a{display:block;padding:2px 0;color:var(--fg);text-decoration:none;overflow-wrap:anywhere}
nav a:hover{color:var(--acc)}
main{flex:1;min-width:0;max-width:960px;padding:2rem 2.5rem 4rem}
h1{margin:0 0 .3rem;font-size:2rem}
h2{margin:2.5rem 0 .8rem;padding-bottom:.3rem;border-bottom:1px solid var(--line);font-size:1.4rem}
h3{margin:0;font-size:1.1rem;font-family:ui-monospace,Consolas,monospace}
a{color:var(--acc)}
.mut{color:var(--mut)}
table{border-collapse:collapse;width:100%;font-size:14px;display:block;overflow-x:auto}
th,td{text-align:left;padding:.4rem .7rem;border-bottom:1px solid var(--line);vertical-align:top}
th{color:var(--mut);font-weight:600}
td:first-child{font-family:ui-monospace,Consolas,monospace;white-space:nowrap}
code,pre{font-family:ui-monospace,Consolas,monospace;font-size:13px}
code{background:var(--code);padding:1px 5px;border-radius:4px}
pre{background:var(--code);padding:.8rem 1rem;border-radius:8px;overflow:auto;margin:.6rem 0 0}
.card{border:1px solid var(--line);background:var(--card);border-radius:10px;padding:1rem 1.2rem;margin:1rem 0}
.tag{display:inline-block;background:var(--tag);color:var(--acc);border-radius:99px;padding:0 .6rem;font-size:12px;margin:0 .3rem .2rem 0}
.tag.def{background:var(--acc);color:var(--bg)}
.meta{margin:.5rem 0;font-size:14px}
.meta b{color:var(--mut);font-weight:600;margin-right:.3rem}
.doc{white-space:pre-line;margin:.5rem 0}
@media (max-width:800px){body{display:block}nav{position:static;width:auto;height:auto;border:0;border-bottom:1px solid var(--line)}main{padding:1.2rem}}
@media print{nav{display:none}main{max-width:none}}
        </style>
      </head>
      <body>
        <nav>
          <a href="#top"><b><xsl:value-of select="$title"/></b></a>
          <xsl:if test="property|loadproperties">
            <h2>Properties</h2><a href="#properties">All properties</a>
          </xsl:if>
          <xsl:if test="import|include">
            <h2>Imports</h2><a href="#imports">Imported files</a>
          </xsl:if>
          <xsl:if test="macrodef|presetdef">
            <h2>Macros</h2>
            <xsl:for-each select="macrodef|presetdef">
              <a href="#def-{@name}"><xsl:value-of select="@name"/></a>
            </xsl:for-each>
          </xsl:if>
          <h2>Targets</h2>
          <xsl:for-each select="target">
            <xsl:sort select="@name"/>
            <a href="#t-{@name}"><xsl:value-of select="@name"/></a>
          </xsl:for-each>
        </nav>
        <main id="top">
          <h1><xsl:value-of select="$title"/></h1>
          <p class="mut">
            <xsl:if test="@default">Default target:
              <a href="#t-{@default}"><code><xsl:value-of select="@default"/></code></a>
              &#183; </xsl:if>
            <xsl:if test="@basedir">basedir <code><xsl:value-of select="@basedir"/></code> &#183; </xsl:if>
            <xsl:value-of select="count(target)"/> targets
          </p>
          <xsl:if test="description">
            <div class="doc"><xsl:value-of select="normalize-space(description)"/></div>
          </xsl:if>
          <xsl:call-template name="leading-comment"/>

          <xsl:if test="property|loadproperties">
            <h2 id="properties">Properties</h2>
            <table>
              <tr><th>Name</th><th>Value</th><th>Notes</th></tr>
              <xsl:for-each select="property|loadproperties">
                <tr>
                  <td><xsl:value-of select="@name|@srcFile"/></td>
                  <td><xsl:choose>
                    <xsl:when test="@value"><xsl:value-of select="@value"/></xsl:when>
                    <xsl:when test="@location">location: <xsl:value-of select="@location"/></xsl:when>
                    <xsl:when test="@file">file: <xsl:value-of select="@file"/></xsl:when>
                    <xsl:when test="@environment">env prefix: <xsl:value-of select="@environment"/></xsl:when>
                    <xsl:when test="@resource">resource: <xsl:value-of select="@resource"/></xsl:when>
                    <xsl:otherwise><xsl:value-of select="normalize-space(.)"/></xsl:otherwise>
                  </xsl:choose></td>
                  <td class="mut"><xsl:call-template name="comment-text"/></td>
                </tr>
              </xsl:for-each>
            </table>
          </xsl:if>

          <xsl:if test="import|include">
            <h2 id="imports">Imports</h2>
            <ul>
              <xsl:for-each select="import|include">
                <li><code><xsl:value-of select="@file"/></code>
                  <span class="mut"> (<xsl:value-of select="name()"/>)</span></li>
              </xsl:for-each>
            </ul>
          </xsl:if>

          <xsl:if test="macrodef|presetdef">
            <h2>Macros</h2>
            <xsl:for-each select="macrodef|presetdef">
              <div class="card" id="def-{@name}">
                <h3><xsl:value-of select="@name"/>
                  <span class="mut"> &#183; <xsl:value-of select="name()"/></span></h3>
                <xsl:call-template name="leading-comment"/>
                <xsl:if test="attribute">
                  <div class="meta"><b>Attributes</b>
                    <xsl:for-each select="attribute">
                      <span class="tag"><xsl:value-of select="@name"/><xsl:if test="@default">=<xsl:value-of select="@default"/></xsl:if></span>
                    </xsl:for-each></div>
                </xsl:if>
                <xsl:if test="element">
                  <div class="meta"><b>Elements</b>
                    <xsl:for-each select="element">
                      <span class="tag"><xsl:value-of select="@name"/></span>
                    </xsl:for-each></div>
                </xsl:if>
                <pre><xsl:apply-templates select="*[not(self::attribute or self::element)]" mode="src"/></pre>
              </div>
            </xsl:for-each>
          </xsl:if>

          <h2>Targets</h2>
          <xsl:for-each select="target">
            <xsl:variable name="n" select="@name"/>
            <div class="card" id="t-{$n}">
              <h3><xsl:value-of select="$n"/></h3>
              <div class="meta">
                <xsl:if test="@name = /project/@default"><span class="tag def">default</span></xsl:if>
                <xsl:if test="not(@description)"><span class="tag">internal</span></xsl:if>
                <xsl:if test="@if"><span class="tag">if <xsl:value-of select="@if"/></span></xsl:if>
                <xsl:if test="@unless"><span class="tag">unless <xsl:value-of select="@unless"/></span></xsl:if>
              </div>
              <xsl:if test="@description"><div class="doc"><xsl:value-of select="@description"/></div></xsl:if>
              <xsl:call-template name="leading-comment"/>
              <xsl:if test="@depends">
                <div class="meta"><b>Depends on</b>
                  <xsl:call-template name="links"><xsl:with-param name="list" select="@depends"/></xsl:call-template>
                </div>
              </xsl:if>
              <xsl:if test="/project/target[contains(concat(',',translate(@depends,' ',''),','),concat(',',$n,','))]">
                <div class="meta"><b>Required by</b>
                  <xsl:for-each select="/project/target[contains(concat(',',translate(@depends,' ',''),','),concat(',',$n,','))]">
                    <a class="tag" href="#t-{@name}"><xsl:value-of select="@name"/></a>
                  </xsl:for-each>
                </div>
              </xsl:if>
              <xsl:if test="*">
                <pre><xsl:apply-templates select="*" mode="src"/></pre>
              </xsl:if>
            </div>
          </xsl:for-each>
        </main>
      </body>
    </html>
  </xsl:template>

  <!-- comma separated target list -> links (unresolved names, e.g. from imports, stay plain) -->
  <xsl:template name="links">
    <xsl:param name="list"/>
    <xsl:variable name="clean" select="normalize-space(translate($list,',',' '))"/>
    <xsl:variable name="first" select="substring-before(concat($clean,' '),' ')"/>
    <xsl:variable name="rest" select="substring-after($clean,' ')"/>
    <xsl:if test="$first != ''">
      <xsl:choose>
        <xsl:when test="key('tgt',$first)"><a class="tag" href="#t-{$first}"><xsl:value-of select="$first"/></a></xsl:when>
        <xsl:otherwise><span class="tag"><xsl:value-of select="$first"/></span></xsl:otherwise>
      </xsl:choose>
      <xsl:call-template name="links"><xsl:with-param name="list" select="$rest"/></xsl:call-template>
    </xsl:if>
  </xsl:template>

  <!-- comment immediately preceding the current element (skipping whitespace) -->
  <xsl:template name="comment-text">
    <xsl:variable name="p" select="preceding-sibling::node()[not(self::text() and normalize-space()='')][1]"/>
    <xsl:if test="$p[self::comment()]"><xsl:value-of select="normalize-space($p)"/></xsl:if>
  </xsl:template>
  <xsl:template name="leading-comment">
    <xsl:variable name="p" select="preceding-sibling::node()[not(self::text() and normalize-space()='')][1]"/>
    <xsl:if test="$p[self::comment()]"><div class="doc"><xsl:value-of select="$p"/></div></xsl:if>
  </xsl:template>

  <!-- pretty-print task bodies as indented XML -->
  <xsl:template match="*" mode="src">
    <xsl:variable name="d" select="count(ancestor::*) - 1 - count(ancestor::target|ancestor::macrodef|ancestor::presetdef) + 1"/>
    <xsl:call-template name="indent"><xsl:with-param name="n" select="$d - 1"/></xsl:call-template>
    <xsl:text>&lt;</xsl:text><xsl:value-of select="name()"/>
    <xsl:for-each select="@*"><xsl:text> </xsl:text><xsl:value-of select="name()"/>="<xsl:value-of select="."/>"</xsl:for-each>
    <xsl:choose>
      <xsl:when test="*">
        <xsl:text>&gt;&#10;</xsl:text>
        <xsl:apply-templates select="*" mode="src"/>
        <xsl:call-template name="indent"><xsl:with-param name="n" select="$d - 1"/></xsl:call-template>
        <xsl:text>&lt;/</xsl:text><xsl:value-of select="name()"/><xsl:text>&gt;&#10;</xsl:text>
      </xsl:when>
      <xsl:when test="normalize-space(.) != ''">
        <xsl:text>&gt;</xsl:text><xsl:value-of select="normalize-space(.)"/>
        <xsl:text>&lt;/</xsl:text><xsl:value-of select="name()"/><xsl:text>&gt;&#10;</xsl:text>
      </xsl:when>
      <xsl:otherwise><xsl:text>/&gt;&#10;</xsl:text></xsl:otherwise>
    </xsl:choose>
  </xsl:template>
  <xsl:template name="indent">
    <xsl:param name="n"/>
    <xsl:if test="$n &gt; 0"><xsl:text>  </xsl:text>
      <xsl:call-template name="indent"><xsl:with-param name="n" select="$n - 1"/></xsl:call-template></xsl:if>
  </xsl:template>
</xsl:stylesheet>
