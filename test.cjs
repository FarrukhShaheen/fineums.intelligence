process.env.TEST='1'
const assert=require('node:assert/strict'),{portals}=require('./domain'),run=require('./local.cjs')
const sessions={}
let rev=1
async function call(n,route='state',data={},ok=true){
const res=await run(new Request('https://campus/'+route,{method:'POST',headers:{'content-type':'application/json','x-session':sessions[n]||''},body:JSON.stringify({rev,...data})}))
const out=await res.json()
assert.equal(res.ok,ok,n+' '+route+' '+out.error)
if(out.token)sessions[n]=out.token
if(out.rev)rev=out.rev
return out
}
const login=(n,role,password='Demo-'+n+'-26!',ok=true)=>call(n,'login',{username:n,role,password},ok)
const save=(n,key,id,status,values={},ok=true)=>call(n,'save',{key,id,status,values},ok)
async function test(){
 await call('guest','state',{},false)
 await login('teacher06','dean',undefined,false)
 for(let r in portals){
 const n=r==='teacher'?'teacher06':r==='student'?'student01':r
 let o=await login(n,r)
 for(let [k,v] of Object.entries(o.views)){
 if(k==='users')continue
 for(let a of [v.add,...v.rows.map(x=>x.edit)].filter(Boolean))for(let f of a.keys)assert(v.fields.some(z=>z.key===f),r+k+f)
 }
 if(['dean','teacher'].includes(r))assert(!/tuition|billed|salary|payroll|outstanding|expense|PKR|invoices/i.test(JSON.stringify(o)))
 }
 console.log('17 portals and form permissions passed')
 let teacher=await call('teacher06')
 assert.equal(teacher.views.grades.rows.length,50)
 assert.equal(teacher.views.offerings.rows.length,1)
 await save('teacher06','invoices',null,'Issued',{},false)
 const g=teacher.views.grades.rows[0]
 await save('teacher06','grades',g.id,'Published',g.values,false)
 await save('teacher06','grades',g.id,'Submitted',g.values)
 await save('hod','grades',g.id,'Verified')
 await save('exams','grades',g.id,'Published')
 const stu=await call('student01')
 assert.equal(stu.views.grades.rows.length,1)
 assert(!JSON.stringify(stu).includes('STU-002'))
 await call('teacher06','batch',{offering:g.values.offering})
 await call('hod','batch',{offering:g.values.offering})
 await call('exams','batch',{offering:g.values.offering})
 console.log('Grades passed')
 const attendance={offering:g.values.offering,student:'STU-001',date:'2026-12-23'}
 await save('teacher06','meetings',null,'Present',attendance)
 await save('teacher06','meetings',null,'Present',attendance,false)
 assert.equal((await call('student01')).views.attendance.rows[0].values.held,21)
 await login('student50','student')
 const assignment=stu.views.assignments.rows[0].id
 await save('student50','submissions',null,'Submitted',{assignment,answer:'Sample answer'})
 const sub=(await call('teacher06')).views.submissions.rows.at(-1)
 await save('teacher06','submissions',sub.id,'Graded',{marks:9,feedback:'Strong work'})
 assert.equal((await call('student50')).views.submissions.rows[0].values.marks,9)
 const invoice=(await call('student50')).views.invoices.rows[0].id
 await save('finance','payments',null,'Received',{invoice,date:'2026-12-24',amount:500,reference:'DEMO-NEW',method:'Cash'})
 assert.equal((await call('student50')).stats['My balance · PKR'],87000)
 const applicant=(await call('registrar')).views.applications.rows.find(a=>a.data.Status==='Offered')
 const admitted=await save('registrar','applications',applicant.id,'Admitted',applicant.values)
 const reg=admitted.views.registrations.rows.at(-1)
 await save('registrar','registrations',reg.id,'Registered',reg.values)
 assert.equal((await call('finance','generate',{key:'invoices'})).saved,'1 created')
 assert.equal((await call('hr','generate',{key:'payroll',month:'2026-11'})).saved,'10 created')
 console.log('Daily attendance, coursework, receipt, admission and batch generation passed')
 const sh=await save('finance','shares',null,'Shared',{recipient:'dean',kind:'Financial summary',note:'December'})
 assert((await call('dean')).views.inbox)
 assert(!(await call('teacher06')).views.inbox)
 await save('finance','shares',sh.saved,'Revoked')
 assert(!(await call('dean')).views.inbox)
 const id='CASE-001'
 assert.equal(stu.views.cases.rows.length,0)
 await save('exams','cases',id,'Notice issued',{hearing:'2026-12-26'})
 assert(!JSON.stringify((await call('student01')).views.cases).includes('Invigilator'))
 await save('student01','cases',id,'Notice issued',{response:'Statement'})
 await save('affairs','cases',id,'Hearing')
 await save('admin','cases',id,'Decided',{decision:'Committee decision'})
 await save('student01','cases',id,'Appealed',{appeal:'Review'})
 await save('affairs','cases',id,'Closed',{resolution:'Reviewed'})
 for(let [n,st] of [['dean','Dean approved'],['curriculum','Implemented']])await save(n,'proposals','CUR-001',st)
 assert.equal((await call('curriculum')).views.subjects.rows.length,6)
 const p=(await call('hr')).views.payroll.rows[0]
 await save('hr','payroll',p.id,'Approved',p.values)
 await save('finance','payroll',p.id,'Paid')
 assert((await call('finance')).views.ledger.rows.some(y=>y.data.ID===p.id))
 const a={username:'newuser',role:'teacher',password:'Local-demo-26!',person:'EMP-006',enabled:1}
 await call('admin','account',a)
 await login('newuser','teacher',a.password)
 await call('admin','account',{...a,id:a.username,role:'dean',person:'',password:''})
 await call('newuser','state',{},false)
 await login('newuser','dean',a.password)
 console.log('Sharing, revocation, cases, curriculum, payroll and user reassignment passed')
}
test().then(async()=>{
const dir=await call('guest','portals')
let count=0
for(let [r,p] of Object.entries(dir))for(let [n] of p.accounts){assert.equal((await login(n,r)).username,n);count++}
assert.equal(count,75)
await call('hod','rules',{offering:'all',attendance:60,assignment:70})
await call('student01','reset',{},false)
await call('admin','reset')
console.log(count,'logins, eligibility and reset passed')
})
