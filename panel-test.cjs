// Minimal DOM doubles exercise the panel event handlers without a browser.
const assert=require('node:assert/strict'),fs=require('fs'),run=require('./run.cjs')
const ui=fs.readFileSync('ui.js','utf8'),logic=fs.readFileSync('intelligence.js','utf8')
async function test(){
 const s=await (await run(new Request('https://demo/login',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({role:'teacher',username:'teacher06',password:'Demo-teacher06-26!'})}))).json()
 const nodes={},elem=sel=>nodes[sel]??={value:'',innerHTML:'',setAttribute(){},querySelector:elem,querySelectorAll(){return []}}
 const document={createElement:()=>elem('panel')},host={before(){}}
 const actions=[]
 const storage=new Map()
 const localStorage={getItem:k=>storage.get(k),setItem:(k,v)=>storage.set(k,v),removeItem:k=>storage.delete(k)}
 const build=new Function('s','document','localStorage','actions',`
 const sessionStorage=localStorage,term=s.term,key='',title=r=>r,esc=String,go=k=>actions.push(k),csv=a=>actions.push(a.length),excel=a=>actions.push(a.length),print=body=>actions.push(body)
 ${ui.slice(ui.indexOf('function table('),ui.indexOf('function draw()'))}
 ${logic}
 return mountReports`)
 const mount=build(s,document,localStorage,actions)
 mount(host)
 elem('.fiFlag').onclick()
 assert(elem('.fiTable').innerHTML.includes('Ayesha'))
 elem('.fiActions input').value='STU-001';elem('.fiActions input').oninput()
 for(const f of ['csv','excel','print','source'])elem('[data-f="'+f+'"]').onclick()
 assert.equal(actions[0],1);assert.equal(actions[1],1);assert(actions[2].includes('STU-001'));assert.equal(actions[3],'attendance')
 elem('.fiActions select').value='1';elem('[data-f="save"]').onclick()
 const k=[...storage.keys()].find(k=>!k.endsWith('count'))
 const pref=JSON.parse(storage.get(k));pref.last='2000-01-01';storage.set(k,JSON.stringify(pref));mount(host)
 assert(elem('.fiOutput').innerHTML.includes('Scheduled report'))
 elem('.fiAsk input').value='show payroll';elem('.fiAsk').onsubmit({preventDefault(){}})
 assert(elem('.fiOutput').innerHTML.includes('role="alert"'))
 console.log('Panel handlers, row filtering, export selection and due schedule passed')
}
test()
