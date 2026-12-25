'use strict'
const http=require('node:http'),fs=require('node:fs'),crypto=require('node:crypto'),{DatabaseSync}=require('node:sqlite')
const {upgrade,M,portals,initial,snapshot,save,denied,label}=require('./domain')
let port=Number(process.env.PORT||8080),host=global.lanConfig?.ip||'127.0.0.1'
const scheme=global.lanConfig?'https://':'http://'
const db=new DatabaseSync(process.env.CAMPUS_DB||__dirname+'/campus.sqlite')
db.exec('CREATE TABLE IF NOT EXISTS campus (id INTEGER PRIMARY KEY, data TEXT); CREATE TABLE IF NOT EXISTS users(username TEXT PRIMARY KEY, role TEXT, person TEXT, enabled INTEGER, salt TEXT, hash TEXT)')
const all=()=>db.prepare('SELECT username, role, person, enabled FROM users ORDER BY username').all()
const user=n=>db.prepare('SELECT * FROM users WHERE username=?').get(n)
const hash=(pw,salt)=>crypto.scryptSync(pw,salt,32).toString('hex')
function account(n,r,p,e,pw){
 const old=user(n),salt=pw?crypto.randomBytes(16).toString('hex'):old.salt
 db.prepare('INSERT OR REPLACE INTO users VALUES(?,?,?,?,?,?)').run(n,r,p,e,salt,pw?hash(pw,salt):old.hash)
}
function persist(d){db.prepare('INSERT OR REPLACE INTO campus VALUES(1,?)').run(JSON.stringify(d))}
let d=JSON.parse(db.prepare('SELECT data FROM campus').get()?.data||'null')
if(!d){
 d=initial();db.exec('BEGIN')
 for(const r in portals)if(!['student','teacher'].includes(r))account(r,r,'',1,'Demo-'+r+'-26!')
 for(const [r,rows] of [['teacher',d.teachers],['student',d.students]])rows.forEach((x,i)=>{const n=r+String(i+1).padStart(2,'0');account(n,r,x.id,1,'Demo-'+n+'-26!')})
 persist(d);db.exec('COMMIT')
}
upgrade(d)
if(!user('chairman'))account('chairman','chairman','',1,'Demo-chairman-26!')
const sessions=new Map(),attempts=new Map()
const pub=Object.fromEntries(Object.entries(portals).map(([r,[name,desc]])=>[r,{name,desc}]))
function state(u,t){
 const s=snapshot(d,u,t)
 if(u.role==='teacher'&&!s.classes.length)s.alternate=d.offerings.find(x=>x.teacher===u.person)?.term
 if(u.role==='admin'){
 s.views.users={title:'Users & role assignments',states:['Active','Suspended'],add:true,rows:all().map(a=>({id:a.username,edit:true,values:a,data:{Username:a.username,Portal:portals[a.role][0],Identity:a.person||'Office',Status:a.enabled?'Active':'Suspended'}}))}
 s.people={student:d.students.map(x=>[x.id,label(d,'students',x.id)]),teacher:d.teachers.map(x=>[x.id,label(d,'teachers',x.id)])}
 s.stats={...s.stats,'Active logins':all().filter(x=>x.enabled).length,'Portal roles':Object.keys(portals).length,'Open cases':d.cases.filter(x=>x.status!=='Closed').length,'Pending requests':d.requests.filter(x=>x.status==='Submitted').length}
 }
 return s
}
const files={'/':'index.html','/ui.js':'ui.js','/styles.css':'styles.css'}
const handler=async(req,res)=>{
 const send=(data,code=200)=>{res.writeHead(code,{'Content-Type':'application/json'});res.end(JSON.stringify(data))}
 res.setHeader('Cache-Control','no-store');res.setHeader('X-Content-Type-Options','nosniff');res.setHeader('Content-Security-Policy',"default-src 'self'; style-src 'self' 'unsafe-inline'; frame-ancestors 'none'; base-uri 'none'; form-action 'self'")
 try{
 denied([host+':'+port,'localhost:'+port].includes(req.headers.host))
 if(Object.hasOwn(files,req.url)){const f=files[req.url];res.setHeader('Content-Type',f.endsWith('js')?'application/javascript':f.endsWith('css')?'text/css':'text/html; charset=utf-8');return res.end(fs.readFileSync(__dirname+'/'+f))}
 if(req.url==='/portals')return send(pub)
 denied(req.method==='POST'&&req.headers['content-type']==='application/json'&&(!req.headers.origin||req.headers.origin===scheme+req.headers.host))
 let body='';for await(const chunk of req){body+=chunk;denied(body.length<64000)}
 const b=JSON.parse(body),t=b.term||'Fall 2026';denied(M.terms.includes(t))
 const sid=req.headers.cookie?.match(/(?:^|; *)campus=([a-f0-9]+)/)?.[1]
 if(req.url==='/logout'){sessions.delete(sid);res.setHeader('Set-Cookie','campus=; HttpOnly; SameSite=Strict; Path=/; Max-Age=0');return send({})}
 if(req.url==='/login'){
 const key=req.socket.remoteAddress,now=Date.now(),fail=(attempts.get(key)||[]).filter(x=>now-x<60000)
 denied(fail.length<25,'Please wait one minute before trying again.')
 const u=user(String(b.username))
 if(!u?.enabled||u.role!==b.role||!crypto.timingSafeEqual(Buffer.from(hash(String(b.password),u.salt)),Buffer.from(u.hash))){attempts.set(key,[...fail,now]);return send({error:'Check the selected portal, username and password.'},401)}
 const token=crypto.randomBytes(32).toString('hex');sessions.delete(sid);sessions.set(token,{n:u.username,until:now+3600000})
 res.setHeader('Set-Cookie','campus='+token+'; HttpOnly; SameSite=Strict; Path=/; Max-Age=3600'+(global.lanConfig?'; Secure':''))
 return send(state(u,t))
 }
 const session=sessions.get(sid)
 if(!session||session.until<Date.now())return send({error:'Sign in again.'},401)
 const u=user(session.n);denied(u?.enabled)
 if(req.url==='/state')return send(state(u,t))
 denied(b.rev===d.rev,'Data changed in another portal. Refresh before saving.')
 let next=structuredClone(d),ref,action
 db.exec('BEGIN')
 try{
 if(req.url==='/account'){
 denied(u.role==='admin')
 const {username:n,role:r,person:p,enabled:e,password:pw}=b
 denied(/^[a-z][a-z0-9_.-]{2,39}$/.test(n)&&Object.hasOwn(portals,r)&&[0,1].includes(e),'Invalid account or role')
 denied(b.id?b.id===n&&user(n):!user(n),'Username already exists or was changed')
 denied(n!==u.username||r==='admin'&&e===1,'Keep your own administrator access active')
 denied(typeof pw==='string'&&((b.id&&!pw)||pw.length>=10&&pw.length<=128),'Enter a password of 10 to 128 characters')
 const people=r==='student'?d.students:r==='teacher'?d.teachers:null
 denied(people?people.some(x=>x.id===p&&x.status==='Active'):p==='','Select an active identity')
 account(n,r,p,e,pw);ref=n;action=(b.id?'Updated':'Created')+' · '+r+(e?'':' · suspended')
 for(const [id,a] of sessions)if(a.n===n&&id!==sid)sessions.delete(id)
 }else if(req.url==='/save'){
 ref=save(next,u,t,b);action=b.key+' · '+b.status
 }else if(req.url==='/generate'){
 let n=0
 if(u.role==='finance'&&b.key==='invoices'){
 for(const x of next.registrations.filter(y=>y.term===t&&y.status==='Registered')){
 if(next.invoices.some(y=>y.student===x.student&&y.term===t))continue
 save(next,u,t,{key:'invoices',status:'Issued',values:{student:x.student,term:t,tuition:75000,lab:6000,library:2500,transport:4000,due:t.startsWith('Fall')?'2026-12-31':'2026-06-30'}});n++}
 }else if(u.role==='hr'&&b.key==='payroll'){
 for(const x of next.teachers.filter(y=>y.status==='Active')){
 if(next.payroll.some(y=>y.teacher===x.id&&y.month===b.month))continue
 save(next,u,t,{key:'payroll',status:'Draft',values:{teacher:x.id,term:t,month:b.month,basic:x.basic,allowance:15000,tax:10000}});n++}
 }else throw Error('Access denied')
 ref=n+' created';action=b.key+' generation'
 }else if(req.url==='/rules'){
 denied(['teacher','hod'].includes(u.role))
 const policy=snapshot(next,u,t).views.eligibility
 const selected=policy.rules.filter(x=>x.id===b.offering||u.role==='hod'&&b.offering==='all')
 denied(selected.length>0,'Choose an assigned subject')
 for(const v of [b.attendance,b.assignment])denied(/^\d{1,3}(\.\d{1,2})?$/.test(String(v))&&Number(v)<=100,'Use percentages from 0 to 100')
 for(const c of selected)next.criteria[c.id]={attendance:+b.attendance,assignment:+b.assignment,author:u.username}
 ref=b.offering;action='Eligibility '+t+' · attendance '+b.attendance+'% · assignments '+b.assignment+'%'
 }else if(req.url==='/roll'){
 denied(u.role==='teacher'&&Array.isArray(b.entries))
 const course=snapshot(next,u,t).classes.find(x=>x.id===b.offering)
 denied(course&&b.entries.length>0&&b.entries.length<=course.students.length&&new Set(b.entries.map(x=>x.student)).size===b.entries.length)
 denied(/^2026-\d\d-\d\d$/.test(b.date)&&Number.isFinite(Date.parse(b.date))&&new Date(b.date).toISOString().slice(0,10)===b.date&&(Number(b.date.slice(5,7))<=6)===t.startsWith('Spring'),'Select a class date in the current semester.')
 for(const {student,status} of b.entries){
 denied(course.students.some(x=>x.id===student))
 const old=next.meetings.find(x=>x.offering===b.offering&&x.student===student&&x.date===b.date)
 if(old?.status!==status)save(next,u,t,{key:'meetings',id:old?.id,values:{offering:b.offering,student,date:b.date},status})
 }
 ref=b.entries.length+' attendance records';action=b.offering+' · '+b.date
 }else if(req.url==='/batch'){
 denied(['teacher','hod','exams'].includes(u.role))
 const v=snapshot(next,u,t).views.grades
 const rows=v.rows.filter(x=>x.edit&&x.values.offering===b.offering)
 denied(rows.length,'No eligible marks')
 for(const x of rows)save(next,u,t,{key:'grades',id:x.id,values:Object.fromEntries(x.edit.keys.map(k=>[k,x.values[k]])),status:u.role==='teacher'?'Submitted':x.edit.states[0]})
 ref=b.offering;action='Grades · '+rows.length+' records'
 }else throw Error('Access denied')
 next.events.unshift({Date:new Date().toISOString(),User:u.username,Action:action,Record:ref});next.rev++;persist(next);db.exec('COMMIT');d=next
 }catch(e){db.exec('ROLLBACK');throw e}
 send({...state(u,t),saved:ref})
 }catch(e){send({error:e.message},403)}
}
const server=global.lanConfig?require('node:https').createServer(global.lanConfig,handler):http.createServer(handler)
server.on('error',e=>{
 if(e.code==='EADDRINUSE'&&port<(global.lanConfig?8453:8090)){port++;server.listen(port,host)}
 else{console.error(e.message);process.exit(1)}
})
server.on('listening',()=>{if(global.lanConfig)console.log('Temporary self-signed certificate. Verify SHA-256 fingerprint on the client before using this demo:',new crypto.X509Certificate(server._sharedCreds.context.getCertificate()).fingerprint256);console.log('Open '+scheme+host+':'+port+' in your browser. Keep this window open.');if(process.platform==='win32'&&process.env.OPEN_BROWSER==='yes')require('child_process').spawn('explorer.exe',[scheme+host+':'+port],{stdio:'ignore'}).on('error',()=>{})})

server.listen(port,host)
