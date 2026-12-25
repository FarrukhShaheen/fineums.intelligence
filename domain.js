global.window=global
require('./catalog');require('./model')
const M=global.UMS,D=M.defs
const portals={
chairman:['Chairman','University-wide performance and financial oversight','performance ledger audit'],
student:['Student','My studies, results and services','students registrations offerings attendance meetings lectures assignments submissions quizzes attempts discussions exams seating grades transcripts invoices payments waivers requests cases m5_2 m5_3 m10_1 m10_2 m10_3 m13_0 m13_1 m13_2 m13_3 m8_2'],
teacher:['Teacher','My teaching and assessments','attendance meetings offerings roster actions lectures assignments submissions quizzes attempts discussions grades exams leave'],
hod:['Head of Department','Teaching allocation and review','proposals actions offerings roster attendance meetings grades outcomes subjects programmes m5_*'],
dean:['Dean','Faculty performance and curriculum decisions','proposals actions performance attendance offerings outcomes programmes subjects m12_*'],
exams:['Examinations','Date sheets, results and unfair means','exams seating grades transcripts policies cases requests students'],
affairs:['Student Affairs','Student services and conduct hearings','requests cases students m5_* m10_1 m10_2'],
registrar:['Registrar','Admissions, enrolment and clearance','applications students registrations clearance requests m8_* m18_*'],
curriculum:['Curriculum Office','Programme design and implementation','proposals programmes subjects offerings outcomes policies m12_*'],
finance:['Finance','Accounts, collections and report distribution','invoices payments waivers journals ledger budgets reconciliation payroll shares'],
hr:['Human Resources','Recruitment, employment and payroll','staffReviews teachers requisitions candidates staffAttendance leave appraisals payroll'],
admin:['Administration','User access, student affairs and oversight','users cases requests audit'],
vc:['Vice Chancellor','Institutional performance and approvals','performance proposals m8_1 m12_*'],
library:['Library','Catalogue, lending and reservations','m13_*'],
campus:['Campus Services','Facilities, transport and dining','m10_* m14_*'],
supply:['Procurement & Stores','Purchasing, assets and deliveries','m15_* m16_* m17_*'],
research:['Research & Quality','Grants, assessment and policy review','m11_* m12_* m19_*']
}
function schema(key,title,fields,states){D[key]={key,title,report:title,fields:fields.split('|').map(x=>{const [key,label,t='text']=x.split(':');return {key,label,...(t.startsWith('@')?{type:'ref',table:t.slice(1)}:t.includes('/')?{type:'select',options:t.split('/')}:{type:t})}}),states:states.split('|')}}
schema('meetings','Daily attendance','offering:Class:@offerings|student:Student:@students|date:Class date:date','Present|Absent|Late|Excused')
D.m5_3.fields[2]={key:'v2',label:'Requested change',type:'select',options:['Add','Drop']}
schema('requests','Student service requests','student:Student:@students|kind:Service:Recheck/Certificate/Grievance/Counselling/Profile correction|detail:Request:textarea|reply:Office reply:textarea','Submitted|In review|Resolved|Declined')
schema('cases','Student affairs · conduct cases','student:Student:@students|kind:Category:Exam misconduct/Plagiarism/Campus conduct|date:Incident date:date|detail:Allegation:textarea|evidence:Internal evidence:textarea|hearing:Hearing date:date|response:Student statement:textarea|decision:Committee findings:textarea|appeal:Appeal grounds:textarea|resolution:Appeal decision:textarea','Reported|Notice issued|Hearing|Decided|Appealed|Closed')
schema('proposals','Curriculum proposals','code:Subject code|name:Proposed subject|credits:Credits:number|clo:Course learning outcome|plo:Programme outcome|reason:Academic rationale:textarea','Draft|Submitted|Department endorsed|Dean approved|Implemented|Returned')
schema('actions','Academic action plans','name:Action title|teacher:Assigned teacher:@teachers|due:Due date:date|notes:Required action:textarea|response:Teacher update:textarea','Assigned|In progress|Submitted|Closed')
D.actions.fields.at(-1).optional=true
D.proposals.fields.push({key:'programme',label:'Programme',type:'ref',table:'programmes',optional:true},{key:'semesterNo',label:'Programme semester',type:'number',min:1,max:16,step:1,optional:true},{key:'syllabus',label:'Syllabus and assessment plan',type:'textarea',optional:true},{key:'review',label:'Dean feedback',type:'textarea',optional:true})
schema('shares','Report distribution','recipient:Recipient portal:text|kind:Report:Collections/Expenditure/Financial summary|note:Cover note','Shared|Revoked')
D.shares.fields[0]={key:'recipient',label:'Recipient office',type:'select',options:Object.keys(portals).filter(x=>!['student','teacher','finance'].includes(x))}
D.grades.states=['Draft','Submitted','Verified','Published','Returned']
D.submissions.fields.push({key:'feedback',label:'Feedback',type:'textarea'})
D.applications.fields.push({key:'gender',label:'Gender',type:'select',options:['Female','Male','Other']},{key:'guardian',label:'Guardian',type:'text'})
for(let k of ['applications','submissions'])D[k].fields.slice(k==='applications'?-2:-1).forEach(f=>f.optional=true)
for(let [k,keys] of Object.entries({requests:['reply'],cases:['hearing','response','decision','appeal','resolution']}))D[k].fields.forEach(f=>f.optional=keys.includes(f.key))
const leadRoles=['chairman','admin','vc']
const offices={
 'School of Computing':['grades','Published','Grades published','offerings'],
 'Registrar Office':['applications','Admitted','Applicants admitted','registrations'],
 'Finance Office':['invoices','Settled','Challans settled','ledger'],
 'Human Resources':['payroll','Paid','Salaries paid','teachers'],
 'Campus Operations':['m10_0','Confirmed','Bookings confirmed','m10_3'],
 'Examinations':['exams','Completed','Exams completed','seating'],
 'Student Affairs':['requests','Resolved','Requests resolved','cases'],
 'Curriculum Office':['proposals','Implemented','Proposals implemented','subjects'],
 'Library':['m13_1','Returned','Loans returned','m13_0'],
 'Procurement & Stores':['m15_3','Fulfilled','Orders fulfilled','m16_1'],
 'Research & Quality':['m11_0','Awarded','Grants awarded','m12_0'],
 'Administration':['cases','Closed','Cases closed','audit'],
 'Alumni Office':['m18_0','Verified','Graduates verified','m18_1']
}
schema('staffReviews','Office staff reviews','name:Staff name|department:Department|position:Position|target:Work target:number|done:Completed units:number|unit:Work measure|score:Appraisal out of 100:number|term:Semester','Draft|Reviewed')
D.staffReviews.fields[1]={key:'department',label:'Department',type:'select',options:Object.keys(offices)}
D.staffReviews.fields.at(-1).type='select';D.staffReviews.fields.at(-1).options=M.terms
D.staffReviews.fields[6].max=100
function upgrade(d){
 d.actions??=[]
 if(!d.criteria){
 d.criteria={}
 for(const a of d.assignments.filter(x=>/^ASSIGNMENTS-0\d\d$/.test(x.id)&&x.notes==='Submit a short applied exercise.')){
 for(let i=6;i<=45;i++){
 const student='STU-'+String(i).padStart(3,'0')
 if(!d.students.some(y=>y.id===student)||d.submissions.some(y=>y.assignment===a.id&&y.student===student))continue
 d.submissions.push({id:'DEMO-'+a.id+'-'+i,assignment:a.id,student,term:a.term,answer:'Fictional class exercise',marks:3+(i+Number(a.id.slice(-2)))%8,status:'Graded'})
 }
 }
 }
 if(!d.staffReviews?.length)d.staffReviews=M.terms.flatMap((term,j)=>Object.keys(offices).slice(1).map((department,i)=>({
 id:'OPS-'+j+'-'+(i+1),name:['Isha Shah','Daniyal Mir','Hina Ali','Junaid Zafar','Nadia Khan','Adeel Iqbal','Nimra Aziz','Jawad Raza','Mehwish Ahmed','Faraz Malik','Zoya Hassan','Amir Aslam'][i],department,term,position:'Officer',unit:['Applications checked','Receipts reconciled','Staff files reviewed','Bookings processed','Results checked','Requests processed','Courses reviewed','Loans processed','Orders reviewed','Proposals checked','Files processed','Records checked'][i],target:40,done:26+(i*3+j*4)%15,score:72+(i*5+j*3)%24,status:'Reviewed'
 })))
 return d
}
function leadership(d,u,t,views,stats){
 const rows=k=>d[k].filter(x=>!termOf(d,k,x)||termOf(d,k,x)===t)
 const sum=(a,f)=>M.round(a.reduce((n,x)=>n+Number(f(x)||0),0))
 const pct=(a,b)=>b?M.round(100*a/b)+'%':'—'
 const att=a=>pct(sum(a,x=>x.attended),sum(a,x=>x.held))
 const newViews={}
 function report(k,title,arr){newViews[k]={title,rows:arr.map((data,i)=>({id:'detail-'+i,data}))}}
 const m=M.metrics(d,t),a=rows('applications'),g=rows('grades'),attend=rows('attendance'),o=rows('offerings'),l=M.ledger(d,t)
 const budget=rows('budgets').filter(x=>x.status!=='Draft')
 const deps=Object.entries(offices).map(([Department,[key,goal,Measure,link]])=>{
 const list=rows(key).filter(x=>key!=='invoices'||x.status!=='Cancelled')
 const Done=list.filter(x=>key==='invoices'?M.balance(d,x)===0:x.status===goal).length
 const b=budget.filter(x=>x.department===Department)
 const pay=sum(rows('payroll').filter(x=>x.status==='Paid'&&d.teachers.find(y=>y.id===x.teacher)?.department===Department),M.net)
 return {Department,Measure,Done,Total:list.length,Rate:pct(Done,list.length),'Budget PKR':b.length?sum(b,x=>x.budget):'—','Operating costs PKR':b.length?sum(b,x=>x.actual):'—','Paid payroll PKR':pay,'Budget left PKR':b.length?M.round(sum(b,x=>x.budget-x.actual)-pay):'—'}
 })
 report('departments','Department performance',deps)
 report('staff','Individual staff performance',d.teachers.map(x=>{
 const courses=o.filter(y=>y.teacher===x.id),has=y=>courses.some(z=>z.id===y.offering),gs=g.filter(has),as=attend.filter(has)
 const reviews=d.appraisals.filter(y=>y.teacher===x.id&&y.status!=='Draft'&&(!y.date||y.date.slice(0,7)<=(t.startsWith('Fall')?'2026-12':'2026-06'))).sort((a,b)=>b.date.localeCompare(a.date))
 return {Name:x.name,Department:x.department,Position:x.designation,Measure:'Grades published',Completed:gs.filter(y=>y.status==='Published').length,Total:gs.length,Rate:pct(gs.filter(y=>y.status==='Published').length,gs.length),'Appraisal / 100':reviews[0]?.score??'—',Classes:courses.length,'Class attendance':att(as),'Staff ID':x.id}
 }).concat(rows('staffReviews').filter(x=>x.status==='Reviewed').map(x=>({Name:x.name,Department:x.department,Position:x.position,Measure:x.unit,Completed:x.done,Total:x.target,Rate:pct(x.done,x.target),'Appraisal / 100':x.score,Classes:'—','Class attendance':'—','Staff ID':x.id}))))
 report('progress','Student progress',d.students.map(x=>{
 const own=y=>y.student===x.id,reg=rows('registrations').find(own),inv=rows('invoices').filter(y=>own(y)&&y.status==='Issued')
 return {Student:x.name,ID:x.id,Programme:x.program,Registration:reg?.status||'Unregistered',Section:reg?.section||'—',Attendance:att(attend.filter(own)),GPA:M.gpa(d,x.id,t)??'Pending','Published grades':g.filter(y=>own(y)&&y.status==='Published').length,'Due PKR':sum(inv,y=>M.balance(d,y)),'Open cases':rows('cases').filter(y=>own(y)&&y.status!=='Closed').length}
 }))
 report('pipeline','Admissions by programme',[...new Set([...d.programmes.map(x=>x.name),...a.map(x=>x.program)])].map(Programme=>{
 const list=a.filter(x=>x.program===Programme)
 return {Programme,Applications:list.length,...Object.fromEntries(D.applications.states.map(st=>[st,list.filter(x=>x.status===st).length])),Conversion:pct(list.filter(x=>x.status==='Admitted').length,list.length)}
 }))
 const out=sum(l.filter(x=>x[4]==='Bank'),x=>x[5]),income=sum(l.filter(x=>x[3]==='Bank'),x=>x[5])
 report('money','Financial overview',Object.entries({'Fee challans issued':m.billed,'Fees received':m.collected,'Approved waivers':m.waivers,'Fees outstanding':m.outstanding,'Net payroll paid':m.payroll,'Posted bank inflows':income,'Posted bank outflows including payroll':out,'Net bank movement':M.round(income-out),'Approved budgets':sum(budget,x=>x.budget),'Operating costs recorded against budgets':sum(budget,x=>x.actual)}).map(([Measure,PKR])=>({Measure,PKR})))
 report('compare','Semester comparison',M.terms.map(Semester=>{const z=M.metrics(d,Semester);return {Semester,Registered:z.registered,Attendance:z.attendance+'%',Published:z.published,'Pass rate':z.published?z.pass+'%':'—','Collected PKR':z.collected,'Due PKR':z.outstanding,'Payroll PKR':z.payroll}}))
 for(const k of ['performance','ledger','audit'])if(!views[k])views[k]=snapshot(d,{role:{performance:'dean',ledger:'finance',audit:'admin'}[k],username:'overview',internal:true},t).views[k]
 for(const [k,s] of Object.entries(D)){
 if(views[k]||k.startsWith('m9_'))continue
 views[k]={title:s.title,states:s.states,rows:rows(k).map(x=>{
 const data={ID:x.id}
 for(const f of s.fields)if(!(k==='quizzes'&&f.key==='answer'))data[f.label]=f.table?label(d,f.table,x[f.key]):x[f.key]??''
 Object.assign(data,extra(d,k,x),{Status:x.status})
 return {id:x.id,data,values:k==='transcripts'||k==='grades'?{student:x.student}:{}}
 })}
 }
 const summary={'Registered students':m.registered,'Applications':a.length,'Active faculty':m.teachers,'Average attendance':m.attendance+'%','Collected · PKR':m.collected,'Outstanding · PKR':m.outstanding,'Payroll paid · PKR':m.payroll,'Bank outflows · PKR':out}
 return {stats:summary,views:{...newViews,...views},lead:true}
}

const rawKeys=r=>portals[r][2].split(' ').flatMap(k=>k.endsWith('*')?Object.keys(D).filter(x=>x.startsWith(k.slice(0,-1))):[k])
function initial(){
 let d=M.seed();Object.keys(D).forEach(k=>d[k]??=[])
 d.m5_3[0].v2='Drop'
 d.exclusions=[]
 d.rev=1;d.events=[]
 d.assignments.forEach(x=>{if(x.term==='Fall 2026')x.due='2027-01-15'})
 d.cases.push({id:'CASE-001',student:'STU-001',kind:'Exam misconduct',date:'2026-12-15',detail:'Unauthorised notes reported during the examination. Review pending.',evidence:'Invigilator statement EX-14',status:'Reported'})
 d.requests.push({id:'REQ-001',student:'STU-001',kind:'Certificate',detail:'Enrolment certificate for current semester',status:'Submitted'})
 d.proposals.push({id:'CUR-001',code:'CS201',name:'Data Structures',credits:3,clo:'Implement a search tree',plo:'Analyse computational efficiency',reason:'Follow-on to programming fundamentals',status:'Submitted'})
 return upgrade(d)
}
const denied=(ok,msg='Access denied')=>{if(!ok)throw Error(msg)}
const termOf=(d,k,x)=>M.recordTerm(d,k,x)
function enrolled(d,p,o,t){
 return d.registrations.some(x=>x.student===p&&x.term===t&&x.status==='Registered')&&!d.exclusions.some(x=>x.student===p&&x.offering===o)
}
function permitted(d,u,k,x,t){
 const r=u.role,p=u.person
 if(!rawKeys(r).includes(k))return false
 if(termOf(d,k,x)&&termOf(d,k,x)!==t)return false
 const course=x.offering||d.assignments.find(y=>y.id===x.assignment)?.offering||d.quizzes.find(y=>y.id===x.quiz)?.offering
 if(r==='teacher'){
 if(k==='grades'&&x.status!=='Published'&&!enrolled(d,x.student,x.offering,t))return false
 if(k==='leave'||k==='actions')return x.teacher===p
 
 return d.offerings.some(o=>o.teacher===p&&o.term===t&&o.id===(k==='offerings'?x.id:course))
 }
 if(r==='student'){
 if(k==='students')return x.id===p
 if(['offerings','lectures','assignments','quizzes','discussions','exams','seating'].includes(k)&&!enrolled(d,p,k==='offerings'?x.id:course||d.exams.find(z=>z.id===x.exam)?.offering,t))return false
 if(k==='cases'&&x.status==='Reported'||k==='grades'&&x.status!=='Published'||k==='exams'&&x.status==='Draft'||['lectures','quizzes','m8_2'].includes(k)&&x.status!=='Published'||k==='assignments'&&x.status==='Draft')return false
 if(x.student)return x.student===p
 if(x.invoice)return d.invoices.some(y=>y.id===x.invoice&&y.student===p)
 const f=D[k].fields.find(f=>f.table==='students')
 if(f)return x[f.key]===p
 if(['offerings','lectures','assignments','quizzes','discussions','exams'].includes(k))return d.registrations.some(y=>y.term===t&&y.student===p&&y.status==='Registered')&&(k!=='offerings'||x.status==='Open')
 return true
 }
 if(k==='cases'&&r==='exams')return x.kind==='Exam misconduct'
 if(k==='requests'&&['registrar','exams','affairs'].includes(r))return r===({Recheck:'exams',Certificate:'registrar','Profile correction':'registrar'}[x.kind]||'affairs')
 if(k==='grades'&&x.status!=='Published'&&!enrolled(d,x.student,x.offering,t))return false
 if(k==='grades'&&r==='exams')return ['Verified','Published'].includes(x.status)
 if(k==='payroll'&&r==='finance')return ['Approved','Paid'].includes(x.status)
 if(k==='proposals')return r==='hod'||x.status!=='Draft'
 return true
}
const writable={
 student:'submissions attempts discussions requests transcripts cases m5_3 m10_1 m10_2 m13_2',
 teacher:'attendance meetings lectures assignments submissions quizzes discussions grades actions leave',
 hod:'programmes offerings outcomes grades proposals m5_*', dean:'proposals actions outcomes m12_*',exams:'exams seating grades transcripts cases requests',affairs:'cases requests m5_* m10_1 m10_2',
 registrar:'applications students registrations clearance requests m8_* m18_*',curriculum:'proposals offerings outcomes policies m12_*',finance:'invoices payments waivers journals budgets reconciliation payroll shares',hr:'staffReviews teachers requisitions candidates staffAttendance leave appraisals payroll',admin:'cases requests',vc:'m8_1'}
function rights(u,k,x){
 const r=u.role,s=D[k],st=x?.status
 const enabled=(writable[r]||portals[r][2]).split(' ').some(a=>a===k||a.endsWith('*')&&k.startsWith(a.slice(0,-1)))
 if(!enabled)return null
 let keys=s.fields.map(f=>f.key),states=s.states
 if(k==='m5_3'&&r!=='student'){if(st!=='Submitted')return null;keys=[];states=['Approved','Rejected']}
 if(k==='grades'){
 if(r==='teacher'){if(x&&!['Draft','Returned'].includes(st))return null;states=['Draft','Submitted']}
 else {if(!x||st!==(r==='hod'?'Submitted':'Verified'))return null;keys=[];states=[r==='hod'?'Verified':'Published','Returned']}
 }
 if(k==='actions'){
 if(st==='Closed')return null
 if(r==='teacher'){if(!x||st==='Submitted')return null;keys=['response'];states=['In progress','Submitted']}
 else if(r==='dean'){keys=keys.filter(k=>k!=='response');states=st==='Submitted'?['Closed','Assigned']:['Assigned']}
 else return null
 }
 if(k==='proposals'){
 if(r==='hod'){if(x&&!['Draft','Returned'].includes(st))return null;keys=keys.filter(k=>k!=='review');states=['Draft','Submitted']}
 else if(r==='dean'&&['Submitted','Department endorsed'].includes(st)){keys=['review'];states=['Dean approved','Returned']}
 else if(r==='curriculum'&&st==='Dean approved'){keys=[];states=['Implemented']}
 else return null
 }
 if(k==='cases'){
 if(!x){if(r==='student')return null;keys=['student','kind','date','detail','evidence'];states=['Reported']}
 else if(r==='student'){if(st==='Decided'){keys=['appeal'];states=['Appealed']}else if(['Notice issued','Hearing'].includes(st)){keys=['response'];states=[st]}else return null}
 else{if(st==='Closed')return null;[keys,states]=({Reported:[['hearing'],['Notice issued']],'Notice issued':[[],['Hearing']],Hearing:[['decision'],['Decided']],Decided:[[],['Closed']],Appealed:[['resolution'],['Closed']]})[st]}
 }
 if(k==='requests'){if(r==='student'){if(x)return null;keys=['kind','detail'];states=['Submitted']}else {if(!x||['Resolved','Declined'].includes(st))return null;keys=['reply'];states=['In review','Resolved','Declined']}}
 if(r==='student'&&!['requests','cases'].includes(k)){if(x)return null;keys=keys.filter(a=>!['student','marks','feedback','term'].includes(a)&&s.fields.find(f=>f.key===a).table!=='students');states=[states[0]]}
 if(k==='submissions'&&r==='teacher'){if(!x)return null;keys=['marks','feedback'];states=['Graded']}
 if(k==='payroll'){if(r==='finance'){if(st!=='Approved')return null;keys=[];states=['Paid']}else{if(st==='Paid'||st==='Approved')return null;states=x?['Draft','Approved']:['Draft']}}
 if(k==='shares'){if(x&&st!=='Shared')return null;if(x)keys=[];states=[x?'Revoked':'Shared']}
 if(k==='applications'){if(st==='Admitted')return null;states=({Submitted:['Submitted','Verified','Rejected'],Verified:['Verified','Offered','Rejected'],Offered:['Offered','Admitted','Rejected'],Rejected:['Rejected']})[st]||['Submitted']}
 if(k==='leave'&&r==='teacher'){if(x)return null;keys=keys.filter(a=>a!=='teacher');states=['Submitted']}
 if(['payments','invoices','journals','waivers'].includes(k)&&x){if(['Voided','Cancelled','Reversed','Rejected'].includes(st))return null;if(k!=='journals'||st==='Posted')keys=[];states=states.filter(a=>a!==st&&a!==s.states[0]);if(!states.length)return null}
 return {keys,states}
}
function visibleFields(u,k){return D[k].fields.filter(f=>!(u.role==='student'&&(k==='cases'&&f.key==='evidence'||k==='quizzes'&&f.key==='answer')||k==='students'&&['exams','affairs'].includes(u.role)&&!['name','program'].includes(f.key)))}
function label(d,k,id){const x=d[k]?.find(a=>a.id===id);if(!x)return id
 if(k==='offerings')return label(d,'subjects',x.subject)+' · '+x.term
 if(k==='invoices')return id+' · '+label(d,'students',x.student)
 if(k==='exams')return x.kind+' · '+label(d,'offerings',x.offering)
 return id+' · '+(x.name||x.code||x.v0||x.reference||x.kind||x.letter||'')}
function options(d,u,k,f,t){
 let rows=d[f.table].filter(x=>!termOf(d,f.table,x)||termOf(d,f.table,x)===t)
 if(['teacher','student'].includes(u.role)&&['offerings','quizzes','assignments'].includes(f.table))rows=rows.filter(x=>permitted(d,u,f.table,x,t))
 if(f.table==='students'&&u.role==='teacher')rows=rows.filter(x=>d.registrations.some(y=>y.term===t&&y.student===x.id&&y.status==='Registered')&&d.offerings.some(y=>y.teacher===u.person&&y.term===t))
 if(f.table==='students'&&u.role==='student')rows=rows.filter(x=>x.id===u.person)
 return rows.map(x=>[x.id,label(d,f.table,x.id)])
}
function extra(d,k,x){
 switch(k){
 case 'applications':return {'Merit %':M.round(.1*x.matric+.4*x.inter+.5*x.test)}
 case 'attendance':return {'Attendance %':M.round(x.attended*100/x.held)}
 case 'grades':return {Total:M.marks(x),Grade:M.grade(d,M.marks(x)).letter}
 case 'invoices':return {'Billed PKR':M.amount(x),'Paid PKR':M.received(d,x.id),'Waived PKR':M.waived(d,x.id),'Due PKR':x.status==='Cancelled'?0:M.balance(d,x)}
 case 'payroll':return {'Net PKR':M.net(x)}
 case 'attempts':return {Result:d.quizzes.find(q=>q.id===x.quiz)?.answer.trim().toLowerCase()===x.answer.trim().toLowerCase()?'Correct':'Incorrect'}
 case 'transcripts':return {GPA:M.gpa(d,x.student,x.term),CGPA:M.gpa(d,x.student)}
 case 'budgets':{const paid=d.payroll.filter(p=>p.term===x.term&&p.status==='Paid'&&d.teachers.find(z=>z.id===p.teacher)?.department===x.department).reduce((a,p)=>a+M.net(p),0);return {'Payroll PKR':paid,'Remaining PKR':x.budget-x.actual-paid}}
 case 'shares':return {Snapshot:x.snapshot}
 case 'm14_1':return {'Total PKR':x.v1*x.v2}
 case 'm17_0':return {Variance:x.v3-x.v2}
 case 'm16_1':return {Stock:x.v2<=x.v3?'Reorder':'Sufficient'}
 default:return {}
 }}
function report(d,t,kind){
 const m=M.metrics(d,t),expenses=M.ledger(d,t).filter(a=>a[4]==='Bank').reduce((s,a)=>s+a[5],0)
 return [kind!=='Expenditure'?'Collected PKR '+m.collected+' · Outstanding PKR '+m.outstanding:'',kind!=='Collections'?'Posted bank outflows PKR '+expenses:''].filter(Boolean).join(' · ')
}
function eligibility(d,u,t,views){
 if(!['student','teacher','hod','dean','exams','registrar','affairs','admin','vc','chairman'].includes(u.role))return
 const courses=d.offerings.filter(x=>x.term===t&&x.status!=='Planned'&&(u.role!=='teacher'||x.teacher===u.person)&&(u.role!=='student'||enrolled(d,u.person,x.id,t)))
 const rows=[],rules=[]
 for(const c of courses){
 const rule=d.criteria[c.id]||{attendance:80,assignment:50,author:'Demo default'}
 const name=label(d,'subjects',c.subject)
 rules.push({id:c.id,name,...rule})
 const assignments=new Set(d.assignments.filter(x=>x.offering===c.id&&x.status!=='Draft').map(x=>x.id))
 const scores=d.submissions.filter(x=>assignments.has(x.assignment)&&x.status==='Graded')
 for(const reg of d.registrations.filter(x=>x.term===t&&x.status==='Registered'&&enrolled(d,x.student,c.id,t)&&(u.role!=='student'||x.student===u.person))){
 const st=reg.student,record=d.attendance.find(x=>x.student===st&&x.offering===c.id)
 const marks=scores.filter(x=>x.student===st)
 const a=record?.held?100*record.attended/record.held:null
 const b=marks.length?marks.reduce((sum,z)=>sum+Math.round(z.marks*100),0)/(10*marks.length):null
 const missing=[],failed=[]
 if(a===null)missing.push('Attendance missing');else if(a<rule.attendance)failed.push('Attendance below minimum')
 if(b===null)missing.push('No graded assignments');else if(b<rule.assignment)failed.push('Assignment average below minimum')
 const Status=failed.length?'Not eligible':missing.length?'Pending':'Eligible'
 rows.push({id:c.id+'-'+st,course:c.id,data:{Student:label(d,'students',st),Subject:name,Section:reg.section,Status,Attendance:a===null?'—':M.round(a)+'%', 'Assignment average':b===null?'—':M.round(b)+'%','Required attendance':rule.attendance+'%','Required assignments':rule.assignment+'%',Reason:[...failed,...missing].join(' · ')||'Both criteria met','Sessions attended':record?record.attended+' / '+record.held:'—','Graded assignments':marks.length}})
 }
 }
 views.eligibility={title:'Student eligibility',states:['Eligible','Not eligible','Pending'],rows,rules,manage:['teacher','hod'].includes(u.role)}
}

function snapshot(d,u,t){
 const r=u.role,p=u.person,views={}
 eligibility(d,u,t,views)
 const plain=(k,title,rows)=>views[k]={title,rows:rows.map(data=>({data}))}
 for(const k of rawKeys(r)){
 if(k==='users')continue
 if(k==='audit'){plain(k,'Activity log',d.events);continue}
 if(k==='ledger'){plain(k,'Posted ledger',M.ledger(d,t).map(([ID,Date,Entry,Debit,Credit,PKR])=>({ID,Date,Entry,Debit,Credit,PKR})));continue}
 if(k==='performance'){plain(k,'Academic performance by subject',d.offerings.filter(x=>x.term===t).map(o=>{
 const a=d.attendance.filter(x=>x.offering===o.id),g=d.grades.filter(x=>x.offering===o.id&&x.status==='Published')
 return {Subject:label(d,'subjects',o.subject),Faculty:label(d,'teachers',o.teacher),'Attendance %':a.length?M.round(100*a.reduce((s,x)=>s+x.attended,0)/a.reduce((s,x)=>s+x.held,0)):'—',Published:g.length,'Pass %':g.length?M.round(100*g.filter(x=>M.marks(x)>=50).length/g.length):'—'}
 }));continue}
 if(k==='roster'){plain(k,'Class rosters',d.offerings.filter(o=>o.term===t&&(r==='hod'||o.teacher===p)).flatMap(o=>d.registrations.filter(x=>x.term===t&&enrolled(d,x.student,o.id,t)).map(x=>({Student:label(d,'students',x.student),Section:x.section,Class:label(d,'offerings',o.id)}))));continue}
 const s=D[k],fields=visibleFields(u,k),rows=d[k].filter(x=>permitted(d,u,k,x,t)).map(x=>{
 const data={ID:x.id},values={}
 for(const f of fields){let v=x[f.key]??'';values[f.key]=v;data[f.label]=f.table?label(d,f.table,v):v}
 Object.assign(data,extra(d,k,x),{Status:x.status})
 return {id:x.id,data,values,edit:rights(u,k,x)}
 })
 const add=rights(u,k),needed=new Set([...(add?.keys||[]),...rows.flatMap(x=>x.edit?.keys||[])])
 views[k]={title:s.title,states:s.states,rows,add,fields:fields.filter(f=>needed.has(f.key)).map(f=>({...f,choices:f.table?options(d,u,k,f,t):undefined,options:k==='cases'&&r==='exams'&&f.key==='kind'?['Exam misconduct']:f.options}))}
 }
 if(!['teacher','student','finance'].includes(r)){
 const shared=d.shares.filter(x=>x.term===t&&x.recipient===r&&x.status==='Shared')
 if(shared.length)plain('inbox','Reports from Finance',shared.map(x=>({Report:x.kind,Semester:t,Summary:x.snapshot,Note:x.note,Sent:x.sent})))
 }
 const size=(k,st)=>views[k]?.rows.filter(x=>!st||x.data.Status===st).length||0
 const m=M.metrics(d,t)
 const stats={
 student:{'Semester GPA':M.gpa(d,p,t)??'Pending',CGPA:M.gpa(d,p)??'Pending','My balance · PKR':views.invoices?.rows.reduce((a,b)=>a+b.data['Due PKR'],0),'Open assignments':size('assignments','Open')},
 teacher:{'My classes':size('offerings'),'My students':size('roster'),'Draft marks':size('grades','Draft'),'To grade':size('submissions','Submitted')},
 hod:{'Courses':size('offerings'),'Enrolled':m.registered,'Marks to verify':size('grades','Submitted'),'Awaiting Dean':size('proposals','Submitted')},
 dean:{'Faculty members':m.teachers,'Registered students':m.registered,'Attendance':m.attendance+'%','Pending approvals':size('proposals','Department endorsed')+size('proposals','Submitted')},
 vc:{'Enrolled':m.registered,'Faculty':m.teachers,'Attendance':m.attendance+'%','Published results':m.published},
 finance:{'Received · PKR':m.collected,'Outstanding · PKR':m.outstanding,'Paid salaries · PKR':m.payroll,'Awaiting payment':size('payroll','Approved')},
 exams:{'Scheduled exams':size('exams','Scheduled'),'Ready to publish':size('grades','Verified'),'Published':size('grades','Published'),'Exam cases':size('cases')},
 hr:{'Employees':m.teachers,'Leave requests':size('leave','Submitted'),'Draft salaries':size('payroll','Draft'),'Approved':size('payroll','Approved')}
 }[r]||Object.fromEntries(Object.entries(views).slice(0,4).map(([k,v])=>[v.title,size(k)]))
 const classes=r==='teacher'?d.offerings.filter(o=>o.teacher===p&&o.term===t).map(o=>({id:o.id,name:label(d,'subjects',o.subject),students:d.registrations.filter(z=>z.term===t&&enrolled(d,z.student,o.id,t)).map(z=>({id:z.student,name:label(d,'students',z.student),section:z.section}))})):[]
 return {classes,views,stats,...(leadRoles.includes(r)&&!u.internal?leadership(d,u,t,views,stats):{}),term:t,rev:d.rev,role:r,username:u.username,name:u.person?label(d,r==='student'?'students':'teachers',p):u.username}
}
function save(d,u,t,{key:k,id,values,status}){
 denied(rawKeys(u.role).includes(k)&&Object.hasOwn(D,k))
 const old=id?d[k].find(x=>x.id===id):null
 denied(!id||old&&permitted(d,u,k,old,t))
 const a=rights(u,k,old);denied(a&&a.states.includes(status)&&Object.keys(values).every(b=>a.keys.includes(b)))
 const x={...old,status}
 for(const b of a.keys){
 const f=D[k].fields.find(z=>z.key===b),v=String(values[b]??'').trim()
 denied((v||f.optional)&&v.length<=3000,'Check '+f.label)
 if(f.table&&v)denied(options(d,u,k,f,t).some(([id])=>id===v),'Invalid selection')
 if(f.type==='date'&&v)denied(/^\d{4}-\d\d-\d\d$/.test(v)&&Number.isFinite(Date.parse(v)),'Invalid date')
 x[b]=f.type==='number'&&v!==''?Number(v):v
 }
 if(!old){x.author=u.username;x.term=t
 if(D[k].global||['payments','waivers','reconciliation'].includes(k))delete x.term
 if(u.role==='student')for(const f of D[k].fields)if(f.table==='students')x[f.key]=u.person
 if(u.role==='teacher'&&k==='leave')x.teacher=u.person
 if(k==='submissions')x.marks=0
 if(k==='shares'){x.snapshot=report(d,t,x.kind);x.sent=new Date().toISOString().slice(0,16)}
 }
 denied(permitted(d,u,k,x,t)||old&&['grades','proposals'].includes(k)&&!a.keys.length)
 if(k==='m5_3'&&status==='Approved'){
 const o=d.offerings.find(y=>y.term===t&&y.subject===x.v1&&y.status==='Open')
 denied(o&&d.registrations.some(y=>y.term===t&&y.student===x.v0&&y.status==='Registered'),'Check registration and course offering')
 const active=enrolled(d,x.v0,o.id,t)
 denied(active===(x.v2==='Drop'),'This student already has the requested enrolment status')
 if(active){denied(!d.grades.some(y=>y.student===x.v0&&y.offering===o.id&&y.status==='Published'),'Published courses cannot be dropped');d.exclusions.push({student:x.v0,offering:o.id})}
 else d.exclusions=d.exclusions.filter(y=>y.student!==x.v0||y.offering!==o.id)
 }
 if(k==='meetings'){
 denied(enrolled(d,x.student,x.offering,t),'Student is not enrolled in this class')
 denied(!d.meetings.some(y=>y.id!==id&&y.offering===x.offering&&y.student===x.student&&y.date===x.date),'Attendance already recorded for this class and date')
 denied(!old||old.student===x.student&&old.offering===x.offering,'Only the date and status may be corrected')
 let a=d.attendance.find(y=>y.offering===x.offering&&y.student===x.student)
 if(!a){M.save(d,'attendance',{term:t,student:x.student,offering:x.offering,held:1,attended:['Present','Late'].includes(status)?1:0,status:'Recorded'},null,u.username)}
 else{const count=st=>['Present','Late'].includes(st)?1:0;M.save(d,'attendance',{...a,held:a.held+(old?0:1),attended:a.attended+count(status)-count(old?.status)},a.id,u.username)}
 }
 if(['grades','attendance'].includes(k))denied(enrolled(d,x.student,x.offering,t),'Student is not enrolled in this class')
 if(k==='submissions')denied(old||d.assignments.some(y=>y.id===x.assignment&&y.status==='Open'),'Assignment is closed')
 if(k==='cases'&&x.hearing)denied(x.hearing>=x.date,'Hearing cannot precede incident')
 if(k==='payments'&&status==='Voided')denied(!d.reconciliation.some(y=>y.payment===x.id&&y.status==='Matched'),'Unmatch the bank entry first')
 if(k==='payroll')denied(/^2026-(0[1-9]|1[0-2])$/.test(x.month)&&(Number(x.month.slice(-2))<=6)===t.startsWith('Spring'),'Use a payroll month in the selected semester')
 if(k==='applications'&&status==='Admitted'){M.validate(d,k,x,id);Object.assign(old,x,{status:'Offered'});const sid=M.admit(d,old,u.username);const st=d.students.find(y=>y.id===sid);st.gender=x.gender||'Other';st.guardian=x.guardian||'To be updated';return sid}
 if(k==='proposals'&&x.semesterNo!==' '&&x.semesterNo!=null&&x.semesterNo!=='')denied(x.semesterNo>=1,'Enter a positive semester number')
 if(k==='proposals'&&status==='Returned')denied(x.review,'Explain what the HoD should revise.')
 if(k==='actions'&&u.role==='teacher')denied(x.response,'Enter a progress update.')
 if(k==='proposals'&&status==='Submitted')denied(!d.subjects.some(z=>z.code.toUpperCase()===x.code.toUpperCase()),'This subject code is already in use.')
 if(k==='proposals')denied(Number.isInteger(x.credits)&&x.credits>=1&&x.credits<=6,'Credits must be between 1 and 6')
 if(k==='proposals'&&status==='Implemented'){const {code,name,credits,clo,plo}=x;M.save(d,'subjects',{code,name,credits,clo,plo,status:'Active'},null,u.username)}
 return M.save(d,k,x,id,u.username)
}
module.exports={upgrade,M,D,portals,initial,snapshot,save,denied,rawKeys,label}
