// Read-only recipes. Only the authenticated snapshot supplies records.
function recipes(s){
 const library={
  chairman:'fees departments compare progress staff money attendance performance pipeline',
  vc:'proposals departments compare performance money notes staff progress',
  admin:'requests users suspended cases activity departments compare',
  dean:'proposals performance actions register attendance quality eligibility',
  hod:'verify attendance register eligibility pending proposals roster offerings',
  curriculum:'implement subjects offerings outcomes quality proposals',
  teacher:'attendance grade register eligibility pending classes actions marks',
  student:'ineligible eligibility register attendance assignments results fees requests',
  finance:'fees collections payroll ledger budgets waivers',
  hr:'leave salaries employees payroll reviews',
  registrar:'applications enrolled students certificates clearance',
  exams:'publish pending eligibility schedule rechecks',
  affairs:'requests grievances cases changes risk',
  library:'overdue loans holds books',
  campus:'bookings hostel passes events sales',
  supply:'purchase stock variance orders',
  research:'quality research ethics grants publications'
 }
 const by=(...states)=>r=>states.includes(r.Status)
 const recipes={
  register:['My attendance records','attendance',null,'class attendance|attendance records|attendance report|hazri'],
  grievances:['Open grievances','requests',r=>r.Service==='Grievance'&&['Submitted','In review'].includes(r.Status)],
  attendance:['Attendance below 80%','attendance',r=>Number(r['Attendance %'])<80,'low attendance|short attendance|kam hazri|attendance shortage'],
  eligibility:['Student eligibility','eligibility',null,'eligibility|am i eligible|meri eligibility|exam eligibility'],
  ineligible:['Not eligible','eligibility',by('Not eligible'),'ineligible students'],
  pending:['Pending eligibility','eligibility',by('Pending'),'pending eligibility requirements'],
  verify:['Marks awaiting verification','grades',by('Submitted'),'submitted marks'],
  publish:['Marks ready to publish','grades',by('Verified'),'verified marks'],
  marks:['Draft and returned marks','grades',by('Draft','Returned')],
  results:['Published results','grades',by('Published'),'my results|mere results'],
  grade:['Assignments to grade','submissions',by('Submitted'),'ungraded submissions'],
  assignments:['Open assignments','assignments',by('Open')],
  actions:['Open academic actions','actions',r=>r.Status!=='Closed'],
  classes:['My classes','offerings'],roster:['Class rosters','roster'],offerings:['Semester offerings','offerings'],
  proposals:['Pending curriculum approvals','proposals',by('Submitted','Department endorsed'),'pending proposals'],
  implement:['Approved subjects to implement','proposals',by('Dean approved')],
  outcomes:['Outcome attainment','outcomes'],subjects:['Subject catalogue','subjects'],
  quality:['Open corrective actions','m12_3',r=>r.Status!=='Closed'],
  performance:['Academic performance by subject','performance',null,'subject performance'],
  compare:['Compare semesters','compare',null,'semester comparison'],
  departments:['Department performance','departments',null,'compare departments|department wise performance'],
  money:['Financial overview','money',null,'finance summary|financial summary'],
  progress:['Student progress','progress'],staff:['Staff performance','staff'],pipeline:['Admissions by programme','pipeline'],
  notes:['Note sheets','m8_1'],users:['User accounts','users'],suspended:['Suspended accounts','users',by('Suspended')],
  activity:['Activity log','audit'],requests:['Unresolved requests','requests',by('Submitted','In review'),'pending requests|open requests'],
  cases:['Open conduct cases','cases',r=>r.Status!=='Closed'],changes:['Pending add drop requests','m5_3',by('Submitted')],
  risk:['Open risk alerts','m5_0',r=>r.Status!=='Resolved'],
  fees:['Outstanding fees','invoices',r=>r['Due PKR']>0,'fee defaulters|unpaid fees|fee balance|baqi fees|pending fees'],
  collections:['Fee collections','payments',by('Received'),'fees received|fee collection'],
  payroll:['Approved payroll awaiting payment','payroll',by('Approved'),'approved salaries|pending payroll'],
  ledger:['Posted ledger','ledger'],budgets:['Department budgets','budgets'],waivers:['Pending waivers','waivers',by('Submitted')],
  leave:['Pending leave requests','leave',by('Submitted'),'pending faculty leave requests|leave requests'],
  salaries:['Draft salaries','payroll',by('Draft')],employees:['Faculty directory','teachers',null,'employee list|teachers'],
  reviews:['Staff reviews','staffReviews'],applications:['New applications','applications',by('Submitted')],
  enrolled:['Registered students','registrations',by('Registered'),'semester enrolment|enrolment'],
  students:['Student directory','students'],certificates:['Certificate requests','requests',r=>r.Service==='Certificate'],
  clearance:['Pending clearance','clearance',by('Requested')],schedule:['Scheduled exams','exams',by('Scheduled')],
  rechecks:['Recheck requests','requests',r=>r.Service==='Recheck'],
  overdue:['Overdue books','m13_1',r=>r.Status==='Issued'&&r['Due date']&&r['Due date']<campusDay()],
  loans:['Issued books','m13_1',by('Issued')],holds:['Pending holds','m13_2',by('Requested')],books:['Book catalogue','m13_0'],
  bookings:['Pending bookings','m10_0',by('Requested')],hostel:['Hostel requests','m10_1',by('Requested')],
  passes:['Transport requests','m10_2',by('Requested')],events:['Campus events','m10_3'],sales:['Paid sales','m14_1',by('Paid')],
  purchase:['Pending purchase requests','m15_0',by('Submitted'),'purchase requests awaiting approval'],
  stock:['Low stock','m16_1',r=>r.Stock==='Reorder'],variance:['Delivery discrepancies','m17_0',r=>Number(r.Variance)!==0],
  orders:['Issued purchase orders','m15_3',by('Issued')],research:['Submitted proposals','m11_0',by('Submitted')],
  ethics:['Pending ethics reviews','m11_1',by('Submitted','Under review')],grants:['Active grants','m11_3',by('Active')],
  publications:['Verified publications','m11_2',by('Verified')]
 }
 return (library[s.role]||'').split(' ').map(k=>[k,...recipes[k]]).filter(x=>Object.hasOwn(s.views,x[2]))
}
function campusDay(){return new Intl.DateTimeFormat('sv-SE',{timeZone:'Asia/Karachi'}).format(new Date())}
function interpret(s,query){
 const clean=t=>t.toLowerCase().replace(/[?!,؟]/g,'').replace(/\.$/,'').replace(/([a-z])[-–]([a-z])/g,'$1 $2').replace(/\s+/g,' ').trim()
 let q=clean(query).replace(/^(please )?(show me |show |list |generate |give me |get |find |display )?(a |the )?(report (of|for) )?/,'').replace(/ (report|dikhao|please)$/,'')
 const phrases={
  'حاضری دکھائیں':'my attendance records', 'کم حاضری':'low attendance','اہلیت':'eligibility',
  'میری اہلیت':'eligibility','بقایاجات':'outstanding fees','باقی فیس':'outstanding fees',
  'چھٹی کی درخواستیں':'pending leave requests','زیر التوا درخواستیں':'unresolved requests',
  'سمسٹر کا موازنہ':'compare semesters','نتائج':'published results',
  'my attendance':'my attendance records','attendance':'my attendance records',
  'students below 80% attendance':'attendance below 80%',
  'students with attendance less than 80 percent':'attendance below 80%',
  'pending curriculum proposals':'pending curriculum approvals',
  'students who are not eligible':'not eligible','unresolved student complaints':'open grievances'
 }
 if(Object.hasOwn(phrases,q))q=phrases[q]
 q=q.replace(/^(?:students )?(below|above|under|over) (\d+)%? attendance$/,'attendance $1 $2%').replace(/ percent$/,'%').replace(/^(?:hazri|attendance) (\d+)%? se kam$/,'attendance below $1%').replace(/^حاضری (\d+)%? سے کم$/,'attendance below $1%')
 const a=q.match(/^(?:(?:all )?students (?:with |whose )?(?:an? )?)?(?:my |class )?(?:attendance|hazri)(?: is)? (below|under|less than|above|over|<|>) *(\d+(?:[.]\d+)?) *%?$/)
 for(const [id,name,k,where,aliases] of recipes(s)){
  let label=name, filter=where
  if(id==='attendance'&&a){
   const n=Number(a[2]);if(n>100)return null
   const below=!['above','over','>'].includes(a[1])
   label='Attendance '+(below?'below ':'above ')+n+'%'
   filter=x=>below?+x['Attendance %']<n:+x['Attendance %']>n
  }else if(![name,...(aliases||'').split('|')].filter(Boolean).some(t=>clean(t)===q))continue
  const data=s.views[k].rows.map(x=>x.data)
  return {id,k,label,records:filter?data.filter(filter):data,total:data.length}
 }
 return null
}
function reportSummary(report){
 const a=report.records
 const field=({fees:'Due PKR',collections:'Payment (PKR)',payroll:'Net PKR',salaries:'Net PKR',sales:'Total PKR'})[report.id]
 const sum=field&&a.length?' · PKR '+a.reduce((n,x)=>n+Number(x[field]),0).toLocaleString('en-PK',{maximumFractionDigits:2}):''
 const people=report.id==='attendance'?' · '+new Set(a.map(r=>r.Student)).size+' distinct students':''
 return a.length+' of '+report.total+' rows'+people+sum
}
function reportChart(report){
 const data=report.records
 if(!data.length)return ''
 const col=report.id==='attendance'?'Attendance band':['Status','Section','Department','Registration','Semester'].find(k=>data.some(x=>x[k]))
 const values=new Map()
 if(col)for(const row of data){const name=col==='Attendance band'?(['Under 60%','60–69%','70–79%','80–89%','90–100%'][Math.max(0,Math.min(4,Math.floor(row['Attendance %']/10)-5))]):row[col]||'Unknown';values.set(name,(values.get(name)||0)+1)}
 else for(const row of data){
  const val=Number(row['Attendance %']??row.PKR??row.Applications)
  if(Number.isFinite(val))values.set(row.Subject||row.Measure||row.Programme,val)
 }
 const list=[...values].sort((a,b)=>b[1]-a[1]).slice(0,6),max=Math.max(1,...list.map(x=>Math.abs(x[1])))
 if(!list.length)return ''
 return '<div class="fiChart"><b>'+esc(col?'Rows by '+col.toLowerCase():report.k==='money'?'Amount in PKR · bar length shows magnitude':report.k==='performance'?'Attendance %':'Applications')+(values.size>6?' · top 6':'')+'</b>'+list.map(([n,v])=>'<div><span>'+esc(n)+'</span><i><em style="width:'+100*Math.abs(v)/max+'%"></em></i><strong>'+v.toLocaleString()+'</strong></div>').join('')+'</div>'
}
function mountReports(host){
 const menu=recipes(s)
 if(!menu.length)return
 const panel=document.createElement('section')
 panel.className='fiPanel no-print'
 host.before(panel)
 const storeKey='fine-reports-v1/'+(typeof local!=='undefined'&&local?'local':'shared')+'/'+s.role+'/'+s.username+'/'+term
 let pref=null
 try{pref=JSON.parse(localStorage.getItem(storeKey))}catch{}
 const alert=interpret(s,menu[0][1])
 let delta=''
 try{
  const slot=storeKey+'/count',old=sessionStorage.getItem(slot),n=alert.records.length
  if(old!==null && n!==Number(old))delta=' ('+(n>Number(old)?'+':'')+(n-Number(old))+' since last view)'
  sessionStorage.setItem(slot,String(n))
 }catch{}
 panel.innerHTML='<div class="fiHead"><button type="button" class="fiToggle" aria-expanded="false"><span class="fiIcon">✦</span><strong>Report assistant</strong><span class="fiOpen">Open +</span></button><button class="fiFlag" type="button">'+esc(alert.label)+' · '+alert.records.length+' rows'+esc(delta)+'</button></div>'+
 '<div class="fiBody" hidden><div class="fiIntro">'+esc(title(s.role))+' · '+esc(term)+' · Guided commands · Read only</div>'+
 '<form class="fiAsk"><input maxlength="155" dir="auto" aria-label="Report command" required placeholder="Try: '+esc(menu[0][1])+'"><button class="btn primary">Run report</button></form>'+
 '<div class="fiChoices">'+menu.map(([id,name])=>'<button type="button" data-report="'+id+'">'+esc(name)+'</button>').join('')+'</div>'+
 '<div class="fiSchedule"></div><div class="fiOutput" aria-live="polite"></div></div>'
 const $=q=>panel.querySelector(q),input=$('.fiAsk input'),output=$('.fiOutput'),schedule=$('.fiSchedule')
 function expand(open=true){$('.fiBody').hidden=!open;$('.fiToggle').setAttribute('aria-expanded',String(open));$('.fiOpen').textContent=open?'Close −':'Open +'}
 $('.fiToggle').onclick=()=>{expand($('.fiBody').hidden);if(!$('.fiBody').hidden)input.focus()}
 function setPref(p){
  try{if(p)localStorage.setItem(storeKey,JSON.stringify(p));else localStorage.removeItem(storeKey);pref=p;drawSchedule()}catch{notice('Browser storage is unavailable.')}
 }
 function drawSchedule(){
  schedule.innerHTML=pref?'<span>'+esc(pref.days===7?'Weekly':'Daily')+' on overview · '+esc(pref.label)+' · last run '+esc(pref.last)+'</span> <button class="btn sm">Remove</button>':''
  if(pref)schedule.querySelector('button').onclick=()=>setPref(null)
 }
 function run(q,automatic=false){
  expand();input.value=q
  const r=interpret(s,q)
  if(!r){output.innerHTML='<p role="alert">Choose a suggested report for this portal. Use the semester menu above to change the date range.</p>';return}
  const source=s.views[r.k].title
  output.innerHTML='<div class="fiResult"><div class="fiIntro">'+(automatic?'Scheduled report · ':'')+esc(source)+' · '+esc(campusDay())+'</div><h2>'+esc(r.label)+'</h2><p>'+esc(reportSummary(r))+'</p>'+reportChart(r)+
   '<div class="fiActions"><input aria-label="Filter results" placeholder="Filter by name, ID or any value"><button class="btn sm" data-f="csv">CSV</button><button class="btn sm" data-f="excel">Excel XML</button><button class="btn sm" data-f="print">Print / PDF</button><button class="btn sm" data-f="source">Open register</button></div><p class="fiCount"></p><div class="fiTable"></div>'+
   '<div class="fiActions"><label>Run on overview <select aria-label="Repeat report"><option value="1">Daily</option><option value="7">Weekly</option></select></label><button class="btn sm" data-f="save">Save schedule</button></div><small>One schedule per account and semester in this browser. Runs on the next overview visit when due. No email is sent.</small></div>'
  const search=$('.fiActions input'),act=f=>$('[data-f="'+f+'"]')
  let list=[]
  function filterList(){
   const q=search.value.toLowerCase().trim()
   list=r.records.filter(x=>Object.values(x).join(' ').toLowerCase().includes(q)).map(data=>({data}))
   $('.fiTable').innerHTML=table(list,false)
   $('.fiCount').textContent=list.length+' rows in table and export · Summary above covers the full report.'
   for(const f of ['csv','excel','print'])act(f).disabled=!list.length
  }
  search.oninput=filterList;filterList()
  act('csv').onclick=()=>csv(list,r.id)
  act('excel').onclick=()=>excel(list,r.id+'-'+term)
  act('print').onclick=()=>print('<p>'+esc(source)+' · '+list.length+' rows · '+esc(campusDay())+(search.value?' · Filter '+esc(search.value):'')+'</p>'+table(list,false),r.label)
  act('source').onclick=()=>go(r.k)
  act('save').onclick=()=>setPref({label:r.label,last:campusDay(),days:Number($('.fiActions select').value)})
 }
 $('.fiFlag').onclick=()=>run(alert.label)
 $('.fiAsk').onsubmit=e=>{e.preventDefault();run(input.value)}
 panel.querySelectorAll('[data-report]').forEach(b=>b.onclick=()=>run(menu.find(x=>x[0]===b.dataset.report)[1]))
 drawSchedule()
 if(!key&&pref&&[1,7].includes(pref.days)&&Date.parse(campusDay())-Date.parse(pref.last)>=pref.days*86400000&&interpret(s,pref.label)){
  run(pref.label,true);setPref({...pref,last:campusDay()})
 }
}
