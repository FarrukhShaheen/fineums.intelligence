(function(root){
'use strict';
const terms=['Spring 2026','Fall 2026'], programs=['BS Computer Science'], departments=['School of Computing','Registrar Office','Finance Office','Human Resources','Campus Operations'], statuses=['Active','Inactive'];
const F=(key,label,type='text',extra={})=>({key,label,type,...extra});
const select=(k,l,options)=>F(k,l,'select',{options}); const ref=(k,l,table)=>F(k,l,'ref',{table});
const num=(k,l,max,step=1)=>F(k,l,'number',{min:0,max,step}); const money=(k,l)=>num(k,l,undefined,0.01);
const date=(k,l)=>F(k,l,'date'); const term=()=>select('term','Semester',terms);
const S=(key,title,fields,states=['Draft','Approved','Rejected'],report=title+' report',extra={})=>({key,title,fields,states,report,...extra});
const schemas={
1:[
S('applications','Applications & merit',[F('name','Full name'),F('email','Email','email'),F('phone','Phone'),select('program','Programme',programs),term(),num('matric','Matric %',100,.01),num('inter','Intermediate %',100,.01),num('test','Entry test %',100,.01)],['Submitted','Verified','Offered','Rejected','Admitted'],'Merit list',{calc:'merit'}),
S('students','Student directory',[F('name','Full name'),F('email','Email','email'),F('phone','Phone'),select('program','Programme',programs),select('gender','Gender',['Female','Male','Other']),F('guardian','Guardian name'),date('admitted','Admission date')],statuses,'Student master register',{global:true}),
S('registrations','Semester registration',[ref('student','Student','students'),term(),select('section','Section',['A','B']),date('registered','Registration date')],['Pending','Registered','Withdrawn'],'Semester enrolment register'),
S('clearance','Degree clearance',[ref('student','Student','students'),term(),F('notes','Clearance notes','textarea')],['Requested','Cleared','Rejected'])
],
2:[
S('programmes','Programme structure',[F('name','Programme name'),F('department','Department'),num('years','Duration (years)',8),num('credits','Required credits',240)],statuses,'Programme structure',{global:true}),
S('subjects','Subject catalogue',[F('code','Subject code'),F('name','Subject name'),num('credits','Credit hours',6),F('clo','Course learning outcome'),F('plo','Programme learning outcome')],statuses,'Subject catalogue',{global:true}),
S('offerings','Semester offerings & faculty allocation',[ref('subject','Subject','subjects'),ref('teacher','Teacher','teachers'),term(),F('room','Classroom'),select('day','Day',['Monday','Tuesday','Wednesday','Thursday','Friday','Saturday']),F('time','Start time','time')],['Planned','Open','Closed'],'Timetable & faculty allocation'),
S('outcomes','Outcome attainment',[ref('offering','Semester offering','offerings'),term(),num('attainment','CLO attainment %',100,.01),num('target','Target %',100,.01)],['Draft','Reviewed'])
],
3:[
S('exams','Exam date sheet',[ref('offering','Semester offering','offerings'),term(),select('kind','Exam type',['Midterm','Final']),date('date','Exam date'),F('time','Time','time'),F('venue','Venue'),num('capacity','Seats',1000)],['Draft','Scheduled','Completed'],'Exam date sheet'),
S('grades','Marks & results',[ref('student','Student','students'),ref('offering','Semester offering','offerings'),term(),num('quiz','Quiz / 10',10,.01),num('assignment','Assignment / 10',10,.01),num('mid','Midterm / 30',30,.01),num('final','Final / 50',50,.01)],['Draft','Published'],'Result register',{calc:'grade'}),
S('transcripts','Transcripts & academic standing',[ref('student','Student','students'),term()],['Requested','Issued'],'Transcript register',{calc:'transcript'}),
S('seating','Exam venue & seating',[ref('exam','Scheduled exam','exams'),ref('student','Student','students'),term(),F('seat','Seat number')],['Reserved','Confirmed'],'Exam seating plan'),
S('policies','Grade policy',[F('letter','Letter grade'),num('minimum','Minimum marks',100),num('points','Grade points',4,.01)],statuses,'Grade policy',{global:true})
],
4:[
S('attendance','Student attendance',[ref('student','Student','students'),ref('offering','Semester offering','offerings'),term(),num('held','Sessions held',200),num('attended','Sessions attended',200)],['Recorded','Reviewed'],'Attendance and shortage register',{calc:'attendance'}),
S('lectures','Lecture repository',[ref('offering','Semester offering','offerings'),term(),F('name','Lecture title'),F('url','Resource URL','url'),F('notes','Lecture notes','textarea')],['Draft','Published']),
S('assignments','Assignments',[ref('offering','Semester offering','offerings'),term(),F('name','Assignment title'),date('due','Deadline'),F('notes','Instructions','textarea')],['Draft','Open','Locked']),
S('submissions','Assignment submissions',[ref('assignment','Assignment','assignments'),ref('student','Student','students'),term(),F('answer','Submission','textarea'),num('marks','Marks / 10',10,.01)],['Submitted','Graded'],'Assignment submissions'),
S('quizzes','Quizzes',[ref('offering','Semester offering','offerings'),term(),F('name','Question'),F('answer','Answer key')],['Draft','Published','Closed']),
S('attempts','Quiz attempts',[ref('quiz','Quiz','quizzes'),ref('student','Student','students'),term(),F('answer','Student answer')],['Submitted','Reviewed'],'Quiz attempts',{calc:'quiz'}),
S('discussions','Discussions',[ref('offering','Semester offering','offerings'),term(),F('name','Thread title'),F('notes','Message','textarea')],['Open','Resolved'])
],
6:[
S('invoices','Fee challans',[ref('student','Student','students'),term(),money('tuition','Tuition (PKR)'),money('lab','Lab (PKR)'),money('library','Library (PKR)'),money('transport','Transport (PKR)'),date('due','Due date')],['Issued','Cancelled'],'Fee challan & outstanding report',{calc:'invoice'}),
S('payments','Fee collection',[ref('invoice','Fee challan','invoices'),date('date','Receipt date'),money('amount','Payment (PKR)'),select('method','Method',['Bank transfer','Cash','Online']),F('reference','Receipt / bank reference')],['Received','Voided'],'Fee receipt register',{calc:'payment'}),
S('waivers','Scholarships & waivers',[ref('invoice','Fee challan','invoices'),money('amount','Waiver amount (PKR)'),F('reason','Reason')],['Submitted','Approved','Rejected'],'Scholarship ledger'),
S('journals','General ledger',[term(),date('date','Posting date'),F('name','Narration'),select('debit','Debit account',['Bank','Salary expense','Operating expense','Receivables','Equipment']),select('credit','Credit account',['Bank','Tuition income','Payables','Donations','Capital']),money('amount','Amount (PKR)')],['Draft','Posted','Reversed'],'Manual general ledger'),
S('budgets','Department budgets',[select('department','Department',departments),term(),money('budget','Approved budget (PKR)'),money('actual','Other operating expenditure (PKR)')],['Draft','Approved','Closed'],'Budget variance',{calc:'budget'}),
S('reconciliation','Bank reconciliation',[ref('payment','Receipt','payments'),F('reference','Bank statement reference'),money('amount','Bank amount (PKR)'),date('date','Reconciliation date')],['Unmatched','Matched'],'Bank reconciliation')
],
7:[
S('teachers','Faculty / employee directory',[F('name','Full name'),F('email','Email','email'),F('phone','Phone'),select('department','Department',departments),F('designation','Designation'),F('qualification','Qualification'),date('joined','Joining date'),money('basic','Basic monthly pay (PKR)')],statuses,'Faculty profile register',{global:true}),
S('requisitions','Job requisitions',[F('name','Position title'),select('department','Department',departments),num('vacancies','Vacancies',100),F('track','Appointment track')],['Requested','Approved','Rejected']),
S('candidates','Recruitment & appointment',[F('name','Candidate name'),ref('requisition','Job requisition','requisitions'),F('qualification','Qualification'),F('track','Appointment track'),date('end','Contract end')],['Shortlisted','Appointed','Rejected']),
S('staffAttendance','Employee attendance',[ref('teacher','Employee','teachers'),date('date','Attendance date'),F('inTime','Check-in','time'),F('outTime','Check-out','time')],['Present','Absent','Late','On leave'],'Staff attendance register'),
S('leave','Attendance & leave',[ref('teacher','Employee','teachers'),select('kind','Leave type',['Annual','Sick','Casual']),date('from','From'),date('to','To'),F('reason','Reason')],['Submitted','Approved','Rejected'],'Leave register',{calc:'leave'}),
S('appraisals','Performance appraisal',[ref('teacher','Employee','teachers'),F('reviewer','Reviewer'),num('score','Score %',100,.01),date('date','Review date')],['Draft','Reviewed','Finalised']),
S('payroll','Monthly payroll',[ref('teacher','Employee','teachers'),F('month','Payroll month','month'),term(),money('basic','Basic pay (PKR)'),money('allowance','Allowances (PKR)'),money('tax','Tax / deductions (PKR)')],['Draft','Approved','Paid'],'Salary sheet & bank advice',{calc:'payroll'})
]};
const original=root.ORIGINAL;
for(const [mid,defs] of Object.entries(original.hierarchy)){
 if(+mid===20||+mid<4||[6,7].includes(+mid))continue;
 if(!schemas[mid])schemas[mid]=[];
 defs[0].forEach((d,i)=>{
  if(!Array.isArray(d)||(+mid===4))return;
  const fields=d[1].split('|').map((raw,j)=>{
    const [label,type]=raw.split(':'); const key='v'+j; 
    if(/student roll number|borrower roll number/i.test(label))return ref(key,label,'students');
    if(/employee id/i.test(label))return ref(key,label,'teachers');
    if(/course code/i.test(label))return ref(key,label,'subjects');
    if(+mid===15&&i===1&&j===1||+mid===15&&i===3&&j===1)return ref(key,label,'m15_0');
    if(+mid===15&&i===2&&j===0)return ref(key,label,'m15_1');
    if(+mid===17&&i===0&&j===0)return ref(key,label,'m15_3');
    if(+mid===16&&i===3&&j===0)return ref(key,label,'m16_0');
    if(/advisor$|supervisor$|principal investigator|investigator$/i.test(label))return ref(key,label,'teachers');
    if(type==='int'||type==='pkr'||type==='num')return num(key,label,undefined,type==='int'?1:.01);
    return F(key,label,type||'text');
  });
  schemas[mid].push(S('m'+mid+'_'+i,d[0],[...fields,term()],d[2].split('|'),d[3],{generic:true,module:+mid,index:i}));
 });
}
const defs=Object.fromEntries(Object.values(schemas).flat().map(s=>[s.key,s]));
const ID={students:'STU',teachers:'EMP',applications:'APP',subjects:'SUB',offerings:'OFF',registrations:'REG',invoices:'INV',payments:'REC',payroll:'PAY'};
const labels=(s,r)=>s.key==='subjects'?r.code+' · '+r.name:s.key==='offerings'?r.id+' · '+r.term+' · '+r.subject:s.key==='invoices'?r.id+' · '+r.student:r.name?r.id+' · '+r.name:r.id;
const amount=r=>+r.tuition+ +r.lab+ +r.library+ +r.transport;
const round=n=>Math.round((n+Number.EPSILON)*100)/100;
const net=r=>round(+r.basic+ +r.allowance- +r.tax);
const received=(db,id)=>round(db.payments.filter(r=>r.invoice===id&&r.status==='Received').reduce((s,r)=>s+ +r.amount,0));
const waived=(db,id)=>round(db.waivers.filter(r=>r.invoice===id&&r.status==='Approved').reduce((s,r)=>s+ +r.amount,0));
const balance=(db,r)=>round(amount(r)-received(db,r.id)-waived(db,r.id));
const marks=r=>round(+r.quiz+ +r.assignment+ +r.mid+ +r.final);
function grade(db,m){return [...db.policies].filter(r=>r.status==='Active').sort((a,b)=>b.minimum-a.minimum).find(r=>m>=r.minimum)||{letter:'F',points:0}}
function gpa(db,student,t){let rows=db.grades.filter(r=>r.student===student&&r.status==='Published'&&(!t||r.term===t));let sum=0,c=0;for(const r of rows){const o=db.offerings.find(x=>x.id===r.offering),s=db.subjects.find(x=>x.id===o?.subject);if(s){c+=+s.credits;sum+=grade(db,marks(r)).points*+s.credits}}return c?round(sum/c):null}
function recordTerm(db,key,r){if(r.term)return r.term;if(['payments','waivers'].includes(key))return db.invoices.find(x=>x.id===r.invoice)?.term;if(key==='reconciliation'){const p=db.payments.find(x=>x.id===r.payment);return db.invoices.find(x=>x.id===p?.invoice)?.term}return null}
function seed(){
 const db={version:1,audit:[],seq:1000};for(const k of Object.keys(defs))db[k]=[];
 const add=(k,r,status)=>{const id=r.id||((ID[k]||k.toUpperCase())+'-'+String(db[k].length+1).padStart(3,'0'));db[k].push({...r,id,status:status||defs[k].states[0]});return id;};
 add('programmes',{name:programs[0],department:departments[0],years:4,credits:130});
 const subjects=['Programming Fundamentals','Discrete Mathematics','English Composition','Computer Organisation','Calculus & Analytical Geometry'];subjects.forEach((name,i)=>add('subjects',{code:'CS'+(101+i),name,credits:3,clo:'Demonstrate applied understanding of '+name,plo:'Apply computing and analytical skills'}));
 const faculty=['Dr. Sana Tariq','Dr. Ali Raza','Dr. Hira Javed','Dr. Usman Ahmed','Dr. Mariam Shah','Dr. Ahmed Farooq','Dr. Fatima Noor','Dr. Bilal Hassan','Dr. Ayesha Malik','Dr. Hamza Qureshi'];
 faculty.forEach((name,i)=>add('teachers',{name,email:'faculty'+(i+1)+'@demo.example',phone:'0300-000'+String(i+1).padStart(4,'0'),department:departments[0],designation:i%3===0?'Associate Professor':'Assistant Professor',qualification:'PhD',joined:'2023-08-01',basic:120000+i*7500}));
 const first=['Ayesha','Hamza','Zainab','Omar','Sara','Bilal','Fatima','Ahmed','Hania','Usman','Mariam','Ali','Sana','Hassan','Noor','Ibrahim','Mahnoor','Danish','Iqra','Saad','Anaya','Abdullah','Hira','Zain','Laiba'];
 const last=['Malik','Khan','Ali','Ahmed','Iqbal','Shah','Raza','Hassan','Tariq','Javed','Farooq','Noor','Qureshi'];
 for(let i=0;i<50;i++){const name=first[i%25]+' '+last[(i+Math.floor(i/25)*3)%13];add('students',{name,email:'student'+(i+1)+'@demo.example',phone:'0310-000'+String(i+1).padStart(4,'0'),program:programs[0],gender:i%2?'Male':'Female',guardian:'Guardian of '+name,admitted:'2026-01-10'});}
 [[85,'A',4],[80,'A−',3.66],[75,'B+',3.33],[70,'B',3],[65,'B−',2.66],[60,'C',2],[50,'D',1],[0,'F',0]].forEach(([minimum,letter,points])=>add('policies',{minimum,letter,points}));
 terms.forEach((t,ti)=>{
 const begin=ti?'2026-08':'2026-02',end=ti?'2026-12':'2026-06';
 for(const [i,s] of db.subjects.entries()){
 const o=add('offerings',{subject:s.id,teacher:db.teachers[ti*5+i].id,term:t,room:'C-'+(101+i),day:['Monday','Tuesday','Wednesday','Thursday','Friday'][i],time:'09:00'},'Open');
 add('outcomes',{offering:o,term:t,attainment:78+i*3,target:80},'Reviewed');
 const exam=add('exams',{offering:o,term:t,kind:'Final',date:end+'-'+String(14+i).padStart(2,'0'),time:'09:00',venue:'Exam Hall '+(i+1),capacity:60},'Scheduled');
 add('lectures',{offering:o,term:t,name:'Introduction to '+s.name,url:'https://example.org',notes:'Demo lecture material and learning objectives'},'Published');
 const a=add('assignments',{offering:o,term:t,name:s.name+' assignment',due:end+'-25',notes:'Submit a short applied exercise.'},'Open');const q=add('quizzes',{offering:o,term:t,name:'How many credit hours is this course?',answer:'3'},'Published');
 for(const [j,st] of db.students.entries()){
 add('seating',{exam,student:st.id,term:t,seat:'S-'+String(j+1).padStart(2,'0')},'Confirmed');
 const total=50+((j*11+i*7+ti*3)%48);add('grades',{student:st.id,offering:o,term:t,quiz:Math.min(10,Math.floor(total/10)),assignment:Math.min(10,Math.floor(total/10)),mid:Math.floor(total*.3),final:total-2*Math.floor(total/10)-Math.floor(total*.3)},ti?'Draft':'Published');
 add('attendance',{student:st.id,offering:o,term:t,held:20,attended:12+((j+i)%9)},'Recorded');
 if(j<5){add('submissions',{assignment:a,student:st.id,term:t,answer:'Example submitted exercise',marks:7+j%3},'Graded');add('attempts',{quiz:q,student:st.id,term:t,answer:j%2?'2':'3'},'Reviewed');}
 }
 }
 for(const [j,st] of db.students.entries()){
 add('registrations',{student:st.id,term:t,section:j<25?'A':'B',registered:begin+'-01'},'Registered');
 const inv=add('invoices',{student:st.id,term:t,tuition:75000,lab:6000,library:2500,transport:4000,due:begin+'-15'},'Issued');
 if(j<40)add('payments',{invoice:inv,date:begin+'-10',amount:j<34?87500:40000,method:'Bank transfer',reference:'DEMO-'+ti+'-'+j},'Received');
 }
 for(const [j,te] of db.teachers.entries())add('payroll',{teacher:te.id,month:end,term:t,basic:te.basic,allowance:15000,tax:10000},ti?'Draft':'Paid');
 for(const d of departments)add('budgets',{department:d,term:t,budget:5000000,actual:200000},'Approved');
 });
 ['Maria Akram','Hammad Javaid','Areeba Zaidi'].forEach((name,i)=>add('applications',{name,email:'app'+i+'@demo.example',phone:'0320-000000'+i,program:programs[0],term:terms[1],matric:90-i,inter:88-i,test:85-i},['Submitted','Verified','Offered'][i]));
 for(const [i,t] of db.teachers.entries())add('staffAttendance',{teacher:t.id,date:'2026-12-21',inTime:i%4?'08:50':'09:15',outTime:'16:00'},i%4?'Present':'Late');
 add('requisitions',{name:'Lecturer',department:departments[0],vacancies:2,track:'Contract'},'Approved');add('candidates',{name:'Dr. Demo Candidate',requisition:db.requisitions[0].id,qualification:'PhD',track:'Contract',end:'2027-12-31'},'Shortlisted');add('leave',{teacher:db.teachers[0].id,kind:'Annual',from:'2026-12-22',to:'2026-12-24',reason:'Personal leave'},'Submitted');add('appraisals',{teacher:db.teachers[0].id,reviewer:'Dean',score:86,date:'2026-12-01'},'Reviewed');
 for(const s of Object.values(defs).filter(x=>x.generic)){const vs=original.seeds[s.module]?.[s.index]||[];let r={term:terms[1],id:'M'+s.module+'-'+String(s.index+1).padStart(2,'0')+'-DEMO'};s.fields.forEach((f,j)=>{if(f.key==='term')return;r[f.key]=f.type==='ref'?db[f.table][0]?.id:(vs[j]??'Demo record')});add(s.key,r, ({m15_0:'Approved',m15_1:'Published',m15_3:'Issued',m15_4:'Approved',m17_0:'Discrepancy'}[s.key]||s.states[0]));}
 return db;
}
function validate(db,key,r,id){
 const s=defs[key];for(const f of s.fields){
 let v=r[f.key];if(f.optional&&!v)continue;if(v===undefined||v===null||String(v).trim()==='')throw Error(f.label+' is required.');
 if(f.type==='number'&&(!Number.isFinite(+v)||+v<(f.min??0)||(f.max!==undefined&&+v>f.max)||(f.step===1&&!Number.isInteger(+v))))throw Error('Invalid '+f.label);
 if(f.type==='ref'&&!db[f.table].some(x=>x.id===v))throw Error('Select an existing '+f.label);
 if(f.type==='select'&&!f.options.includes(v))throw Error('Invalid '+f.label);
 }
 if(!s.states.includes(r.status))throw Error('Invalid status');
 const unique=fields=>{if(db[key].some(x=>x.id!==id&&fields.every(f=>x[f]===r[f])))throw Error('A matching '+s.title.toLowerCase()+' record already exists. Edit the existing record.');};
 if(['students','teachers','applications'].includes(key))unique(['email']);
 if(key==='subjects'){unique(['code']);if(!+r.credits)throw Error('Credit hours must be positive')}
 if(key==='offerings'){unique(['subject','term']); if(db.offerings.some(x=>x.id!==id&&x.term===r.term&&x.day===r.day&&x.time===r.time&&(x.room===r.room||x.teacher===r.teacher)))throw Error('Teacher or room has another class at this time.')}
 if(['registrations','invoices','transcripts'].includes(key))unique(['student','term']);
 if(key==='staffAttendance'){unique(['teacher','date']);if(r.outTime<r.inTime)throw Error('Check-out must follow check-in.');}
 if(key==='seating'){unique(['exam','seat']);unique(['exam','student']);const exam=db.exams.find(x=>x.id===r.exam);if(exam.term!==r.term)throw Error('Select an exam for this semester.');if(db.seating.filter(x=>x.exam===r.exam&&x.id!==id).length>=exam.capacity)throw Error('Exam capacity reached.');if(!db.registrations.some(x=>x.student===r.student&&x.term===r.term&&x.status==='Registered'))throw Error('Student must be registered.');}
 if(key==='payroll'){unique(['teacher','month']);if(net(r)<0)throw Error('Deductions exceed gross pay');}
 if(key==='leave'&&r.from>r.to)throw Error('Leave end must follow start.');
 if(key==='attendance'&&(+r.held<=0||+r.attended>+r.held))throw Error('Attended sessions must not exceed sessions held.');
 if(key==='grades'||key==='attendance'){unique(['student','offering']);if(!db.registrations.some(x=>x.student===r.student&&x.term===r.term&&x.status==='Registered'))throw Error('Student must be registered in this semester.');}
 if(r.offering&&db.offerings.find(x=>x.id===r.offering)?.term!==r.term)throw Error('Select an offering for this semester.');
 if(key==='exams'){unique(['offering','kind']);if(+r.capacity<1)throw Error('Seats must be positive.');if(db.exams.some(x=>x.id!==id&&x.date===r.date&&x.time===r.time&&x.venue===r.venue&&x.status!=='Draft'&&r.status!=='Draft'))throw Error('Exam venue is already booked.');}
 for(const [k,foreign] of [['submissions','assignment'],['attempts','quiz']])if(key===k){unique([foreign,'student']);const source=db[foreign==='assignment'?'assignments':'quizzes'].find(x=>x.id===r[foreign]);if(source.term!==r.term||!db.registrations.some(x=>x.student===r.student&&x.term===r.term&&x.status==='Registered'))throw Error('Student and activity must belong to the selected semester.');}
 if(key==='invoices'){if(amount(r)<received(db,id)+waived(db,id))throw Error('Challan total cannot be less than receipts and approved waivers.');if(r.status==='Cancelled'&&(received(db,id)>0||waived(db,id)>0))throw Error('Void receipts and reject waivers before cancelling.');}
 if(['payments','waivers'].includes(key)){const inv=db.invoices.find(x=>x.id===r.invoice);if(inv.status!=='Issued')throw Error('Challan is not active.');if(+r.amount<=0)throw Error('Amount must be positive.');const existing=db[key].find(x=>x.id===id);const old=existing&&existing.invoice===r.invoice&&existing.status===(key==='payments'?'Received':'Approved')?+existing.amount:0;if(r.status===(key==='payments'?'Received':'Approved')&&+r.amount>balance(db,inv)+old)throw Error('Amount exceeds outstanding balance.');if(key==='payments')unique(['reference']);}
 if(key==='journals'&&(r.debit===r.credit||+r.amount<=0))throw Error('Use distinct accounts and a positive amount.');
 if(key==='reconciliation'){unique(['payment']);const p=db.payments.find(x=>x.id===r.payment);if(r.status==='Matched'&&(p.status!=='Received'||+r.amount!==+p.amount))throw Error('Matched bank amount must equal a received payment.');}
 if(key==='policies')unique(['minimum']);
 if(key==='transcripts'&&r.status==='Issued'&&gpa(db,r.student,r.term)===null)throw Error('Publish results before issuing a transcript.');
 if(key==='m15_3'&&['Issued','Fulfilled'].includes(r.status)&&db.m15_0.find(x=>x.id===r.v1)?.status!=='Approved')throw Error('Approve the purchase requisition before issuing the purchase order.');
 if(key==='m17_0'){unique(['v0']);const po=db.m15_3.find(x=>x.id===r.v0);if(!po||!['Issued','Fulfilled'].includes(po.status)||+po.v4!==+r.v2)throw Error('Use an issued purchase order and match its ordered quantity.');if(r.status==='Received'&&+r.v2!==+r.v3)throw Error('Use Discrepancy when quantities differ.');}
 if(key==='m10_0'&&r.v2>=r.v3)throw Error('Booking end must follow start.');
 if(key==='m14_2'&&+r.v3>+r.v2)throw Error('Waste cannot exceed production.');
 if(key==='m16_3'&&(+r.v3<1||+r.v2>+r.v1))throw Error('Invalid useful life or residual value.');
 if(key==='m19_3'&&+r.v2>+r.v1)throw Error('Correct results cannot exceed evaluated cases.');
}
function audit(db,key,id,action,actor){db.audit.unshift({date:new Date().toISOString(),table:defs[key]?.title||key,id,action,actor});}
function save(db,key,r,id,actor='Administrator'){validate(db,key,r,id);const updating=Boolean(id);if(id){const i=db[key].findIndex(x=>x.id===id);if(i<0)throw Error('Record not found');db[key][i]={...r,id};}else{id=(ID[key]||key.toUpperCase())+'-'+(++db.seq);db[key].push({...r,id});}audit(db,key,id,updating?'Updated':'Created',actor);return id;}
function admit(db,app,actor){if(app.status!=='Offered')throw Error('Offer admission first.');if(db.students.some(x=>x.email===app.email))throw Error('Applicant already exists in the student directory.');const student=save(db,'students',{name:app.name,email:app.email,phone:app.phone,program:app.program,gender:'Other',guardian:'To be updated',admitted:'2026-12-21',status:'Active'},null,actor);save(db,'registrations',{student,term:app.term,section:'A',registered:'2026-12-21',status:'Pending'},null,actor);app.status='Admitted';audit(db,'applications',app.id,'Admitted as '+student,actor);return student;}
function remove(db,key,id,actor){for(const s of Object.values(defs))if(s.fields.some(f=>f.type==='ref'&&f.table===key&&db[s.key].some(x=>x[f.key]===id)))throw Error('Record is linked to other records. Remove dependent records first.');db[key]=db[key].filter(r=>r.id!==id);audit(db,key,id,'Deleted',actor);}
function ledger(db,t){const rows=[];for(const r of db.payments.filter(x=>x.status==='Received'&&(!t||recordTerm(db,'payments',x)===t)))rows.push([r.id,r.date,'Student fee receipt','Bank','Tuition income',+r.amount]);for(const r of db.payroll.filter(x=>x.status==='Paid'&&(!t||x.term===t)))rows.push([r.id,r.month,'Net payroll payment','Salary expense','Bank',net(r)]);for(const r of db.journals.filter(x=>x.status==='Posted'&&(!t||x.term===t)))rows.push([r.id,r.date,r.name,r.debit,r.credit,+r.amount]);return rows;}
function metrics(db,t){const inv=db.invoices.filter(r=>r.term===t&&r.status==='Issued'),p=db.payroll.filter(r=>r.term===t&&r.status==='Paid'),at=db.attendance.filter(r=>r.term===t),gr=db.grades.filter(r=>r.term===t&&r.status==='Published');return {students:db.students.filter(r=>r.status==='Active').length,teachers:db.teachers.filter(r=>r.status==='Active').length,registered:db.registrations.filter(r=>r.term===t&&r.status==='Registered').length,subjects:db.offerings.filter(r=>r.term===t).length,billed:round(inv.reduce((s,r)=>s+amount(r),0)),collected:round(inv.reduce((s,r)=>s+received(db,r.id),0)),outstanding:round(inv.reduce((s,r)=>s+balance(db,r),0)),waivers:round(inv.reduce((s,r)=>s+waived(db,r.id),0)),payroll:round(p.reduce((s,r)=>s+net(r),0)),attendance:at.length?round(100*at.reduce((s,r)=>s+ +r.attended,0)/at.reduce((s,r)=>s+ +r.held,0)):0,published:gr.length,pass:gr.length?round(100*gr.filter(r=>marks(r)>=50).length/gr.length):0};}
const model={terms,programs,schemas,defs,seed,labels,amount,net,received,waived,balance,marks,grade,gpa,recordTerm,validate,save,admit,remove,ledger,metrics,round,audit};
root.UMS=model;if(typeof module!=='undefined')module.exports=model;
})(typeof window!=='undefined'?window:globalThis);
