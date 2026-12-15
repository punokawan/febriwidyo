#!/bin/bash
# bodydiff.sh <repo> <relpath> : selisih bagian setelah </head><body>
R=$1; P=$2
sed -n '/<\/head><body>/,$p' out/$P > /tmp/o.txt; sed -n '/<\/head><body>/,$p' $R/$P > /tmp/l.txt
diff /tmp/o.txt /tmp/l.txt | cut -c1-${3:-200}
