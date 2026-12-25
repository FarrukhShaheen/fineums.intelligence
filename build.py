from pathlib import Path
import json
read=lambda f:Path(f).read_text(encoding='utf-8')
s=read('server.js')
actions=s[s.index(" if(req.url==='/account'"):s.index(' next.events.unshift')].replace('account(n,r,p,e,pw);',"denied(n!=='admin','Keep the demo recovery account unchanged');await account(n,r,p,e,pw);").replace(' for(const [id,a] of sessions)if(a.n===n&&id!==sid)sessions.delete(id)','')
js='const window={};\n'+read('catalog.js')+';\n'+read('model.js')+'\nconst M=window.UMS'+read('domain.js').split('const M=global.UMS')[1].split('module.exports')[0]+'\n'
client=read('ui.js')+';\n'+read('intelligence.js')
assets={'/'+('' if f=='index.html' else f):read(f) for f in ['ui.js','styles.css','index.html']}
assets['/ui.js']=client
js+='const files='+json.dumps(assets)+',ddl='+json.dumps(read('schema.sql').splitlines())+';\n'+read('worker.txt').replace('/*STATE*/',s[s.index('function state'):s.index('const files')]).replace('/*ACTIONS*/',actions)
Path('dist/server').mkdir(parents=True,exist_ok=True)
Path('dist/.openai').mkdir(exist_ok=True)
Path('dist/.openai/hosting.json').write_text(read('.openai/hosting.json'))
Path('dist/server/index.js').write_text(js,encoding='utf-8')
