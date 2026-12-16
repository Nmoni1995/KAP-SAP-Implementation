from pathlib import Path
Path('dist/server').mkdir(parents=True, exist_ok=True)
import json
def read(path):return json.dumps(open(path).read().strip())
open('dist/server/index.js','w').write('const html='+read('index.html')+', publicForm='+read('public.html')+', ownerHash='+read('owner.hash')+', seed='+open('seed.json').read()+';\n'+open('worker.js').read())
