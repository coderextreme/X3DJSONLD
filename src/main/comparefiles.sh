#!/bin/bash
ls -l data/*|  awk  '{ print( $5, $9); }'| awk -F. '{ print NF, $0; }'|grep ^4 |sort --key=4
