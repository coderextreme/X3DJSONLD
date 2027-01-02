echo "   Creating JSON statistics.  What validates with x3dvalidate2 and what doesn't"
echo "   First number findes lines with 'File' or 'Success'"
echo "   Stylesheet success"
echo 'npx x3dvalidate2 `ls -d1 ../data/*json 2>&1 |grep -v new`|grep ^Success|wc`'
npx x3dvalidate2 `ls -d1 ../data/*json 2>&1|grep -v new`|grep ^Success | wc
echo "   Stylesheet failure"
echo 'npx x3dvalidate2 `ls -d1 ../data/*json 2>&1 |grep -v new`|grep ^File|wc`'
npx x3dvalidate2 `ls -d1 ../data/*json 2>&1 |grep -v new`|grep ^File | sed 's/^/    /'
npx x3dvalidate2 `ls -d1 ../data/*json 2>&1 |grep -v new`|grep ^File | wc
echo "   x3d-tidy success"
echo 'npx x3dvalidate2 `ls -d1 ../data/*x3dj 2>&1 |grep -v new`|grep ^Success|wc`'
npx x3dvalidate2 `ls -d1 ../data/*x3dj 2>&1|grep -v new`|grep ^Success | wc
echo "   x3d-tidy failure"
echo 'npx x3dvalidate2 `ls -d1 ../data/*x3dj 2>&1 |grep -v new`|grep ^File|wc`'
npx x3dvalidate2 `ls -d1 ../data/*x3dj 2>&1 |grep -v new`|grep ^File | sed 's/^/    /'
npx x3dvalidate2 `ls -d1 ../data/*x3dj 2>&1 |grep -v new`|grep ^File |wc
