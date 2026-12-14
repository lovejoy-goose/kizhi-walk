set -e
for i in view; do
node_modules/.bin/esbuild "$i.js" --bundle --minify --outfile="$i.min.js"
node --check "$i.min.js"
done
python3 - <<'PY'
import base64,pathlib,gzip
p=pathlib.Path('dist')
for name,top,js in [("Kizhi-Island","top","view")]:
 data=(p/(name+'.glb')).read_bytes()
 html=open(top).read().replace("CREDIT",open('credit').read())+'<script type="application/octet-stream" id="model">'+base64.b64encode(gzip.compress(data,4)).decode()+'</script><script>'+open(js+'.min.js').read()+'</script></html>'
 assert gzip.decompress(base64.b64decode(html.split('id="model">')[1].split('</script>')[0]))==data
 (p/(name+'.html')).write_text(html)
PY
