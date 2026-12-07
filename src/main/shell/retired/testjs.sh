#!/usr/bin/bash
# requires:  (local: /), .good.mjs, basename, dirname, mv, node, .good.mjs
node "$1" && mv "$1" `dirname "$1"`/`basename "$1" .mjs`.good.mjs
