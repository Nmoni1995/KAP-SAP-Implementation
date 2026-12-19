from pathlib import Path
Path('dist/server').mkdir(parents=True, exist_ok=True)
import json, base64
annex=json.loads(Path('annex.json').read_text(encoding='utf-8'))
annex['file']=base64.b64encode(Path('KAP_Report_Annexure.xlsx').read_bytes()).decode()
def read(path):return json.dumps(open(path).read().strip())
open('dist/server/index.js','w').write('const html='+read('index.html')+', publicForm='+read('public.html')+', ownerHash='+read('owner.hash')+', seed='+open('seed.json').read()+', annex='+json.dumps(annex)+';\n'+open('worker.js').read())

