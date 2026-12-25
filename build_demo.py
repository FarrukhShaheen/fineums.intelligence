exec(open('build.py',encoding='utf-8').read().split("assets=")[0])
w=read('worker.txt').replace('/*STATE*/',s[s.index('function state'):s.index('const files')]).replace('/*ACTIONS*/',actions)
def swap(a,b,c):
 global w
 w=w[:w.index(a)]+c+'\n'+w[w.index(b,w.index(a)):]
swap('export default',' const send=',"""return async function local(url,opts={}){
 const request=new Request('https://demo.invalid'+url,opts),req={url}
 const storage='fineums-local-1',auth='fineums-session-1'""")
swap(' if(Object.hasOwn(files',' if(req.url', '')
swap(' const sql=', ' const user=', """ let d=JSON.parse(localStorage.getItem(storage)||'null')||seed()""")
swap("await sql('DELETE","return send({})","sessionStorage.removeItem(auth);")
swap(" await db.batch"," return send({...state(u,t),token", " sessionStorage.setItem(auth,JSON.stringify({token,username:u.username,expires:now+3600000,version:u.version}))")
swap(" const session=", " if(!session", " const session=JSON.parse(sessionStorage.getItem(auth)||'null'),u=user(session?.username);denied(session?.token===sid)")
swap(' const result=await sql',' d=next',""" denied((JSON.parse(localStorage.getItem(storage)||'null')?.rev??1)===d.rev,'Refresh before saving.')
 localStorage.setItem(storage,JSON.stringify(next))""")
js='const localAPI=(()=>{\n'+js+w.rstrip()[:-1]+'\n})();\n'
js+="""
let local=false
async function directory(){
 const banner=document.getElementById('mode')
 if(location.protocol!=='file:' && sessionStorage.mode!=='local'){
 try{
 const result=await fetch('/service/portals',{signal:AbortSignal.timeout(4500),cache:'no-store'})
 const list=await result.json()
 if(!result.ok || !list.teacher?.accounts || !list.chairman)throw Error()
 banner.textContent='Shared demo · Use fictional data only'
 return list
 }catch{}
 }
 local=true
 sessionStorage.mode='local'
 banner.innerHTML='Local demo · Changes stay in this browser. <button id="retry">Retry shared connection</button>'
 document.getElementById('retry').onclick=()=>{sessionStorage.removeItem('mode');sessionStorage.removeItem('ums');location.reload()}
 return (await localAPI('/portals')).json()
}
function requestAPI(path,options){return local?localAPI(path,options):fetch('/service'+path,options)}
"""
ui=client.replace("fetch('/portals').then(r=>r.json())","directory()").replace("await fetch('/'+path","await requestAPI('/'+path").replace('Changes are shared across the demo.', 'Check the storage mode above before making changes.').replace('Reset all shared demo records','Reset all current demo records')
js+=';(()=>{'+ui+'})();'
html=read('index.html').replace('<link rel="stylesheet" href="/styles.css">','<style>'+read('styles.css')+' #mode{background:#163864;text-align:center;color:white;font:13px/2 system-ui}#mode button{color:white;background:none;text-decoration:underline;border:none;cursor:pointer}@media print{#mode{display:none}}</style>').replace('<body>','<body><div id="mode">Connecting to University OS…</div>').replace('<script src="/ui.js"></script>','<script>'+js+'</script>')
Path('fineums.html').write_bytes(html.encode('utf-8'))
