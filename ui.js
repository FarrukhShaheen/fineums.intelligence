'use strict'
const root=document.querySelector('#app'),esc=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))
let portals,s,portal='',term='Fall 2026',key='',query='',filter='',page=0
const button=(txt,a,cls='')=>'<button type="button" class="btn '+cls+'" data-a="'+esc(a)+'">'+esc(txt)+'</button>'
const options=(rows,v)=>rows.map(q=>{const [a,b]=Array.isArray(q)?q:[q,q];return '<option value="'+esc(a)+'" '+(String(a)===String(v)?'selected':'')+'>'+esc(b)+'</option>'}).join('')
const title=r=>portals[r].name
function notice(txt){const t=document.createElement('div');t.className='toast';t.textContent=txt;document.body.append(t);setTimeout(()=>t.remove(),4000)}
async function api(path,data={}){
 const res=await fetch('/'+path,{method:'POST',headers:{'X-Session':sessionStorage.ums||'','Content-Type':'application/json'},body:JSON.stringify({term,rev:s?.rev,...data})})
 const x=await res.json()
 if(x.token)sessionStorage.ums=x.token;if(!res.ok){if(res.status===401&&path!=='login')home();throw Error(x.error)}
 return x
}
const glyphs={
chairman:'M3 6l5 5 4-8 4 8 5-5-2 11H5z M6 21h12',
vc:'M2 8l10-5 10 5H2z M5 11v7m5-7v7m4-7v7m5-7v7M3 21h18',
admin:'M12 2l8 3v6q0 7-8 11-8-4-8-11V5z M8 11l3 3 5-5',
dean:'M2 5q5-2 10 1 5-3 10-1v14q-5-2-10 1-5-3-10-1z M12 6v14',
hod:'M9 3h6v5H9z M12 8v4 M5 16v-4h14v4 M2 16h6v5H2z M16 16h6v5h-6z',
teacher:'M9 4h13v13h-7 M13 8h5 M6 7a3 3 0 1 0 .01 0 M2 21v-4q0-2 3-2h5l5-4 M9 21v-5',
student:'M2 9l10-5 10 5-10 5z M6 11v6q6 5 12 0v-6 M22 9v8',
exams:'M9 5H5v16h14V5h-4 M9 3h6v4H9z M8 14l3 3 5-6',
affairs:'M9 4a4 4 0 1 0 .01 0M2 21q0-6 7-6t7 6 M16 5q6 3 0 6 M18 15q4 1 4 6',
registrar:'M3 6h18v14H3z M7 10h5m-5 4h3m4 1 2 2 3-5',
curriculum:'M3 7l9-5 9 5-9 5z M3 12l9 5 9-5M3 17l9 5 9-5',
finance:'M3 7h18v13H3V6l15-3v4 M21 12h-6v4h6',
hr:'M12 3a4 4 0 1 0 .01 0M4 21q0-7 8-7t8 7',
library:'M3 4h4v16H3z M10 4v16 M13 5l4-1 5 15-4 1z',
campus:'M3 21V8h5V3h8v5h5v13z M10 21v-6h4v6 M12 7v3M5 12h1m12 0h1',
supply:'M3 7l9-5 9 5v10l-9 5-9-5z M3 7l9 5 9-5M12 12v10 M7 5l10 5',
research:'M8 3h8M10 3v7L3 20q0 1 2 1h14q2 0 2-1l-7-10V3M7 15h10',
lock:'M5 10h14v11H5z M8 10V7a4 4 0 0 1 8 0v3M12 15v2',
arrow:'M4 12h16m-6-6 6 6-6 6',search:'M10 3a7 7 0 1 0 .01 0M15 15l6 6',
help:'M12 2a10 10 0 1 0 .01 0M9 9a3 3 0 1 1 4 3q-1 0-1 2M12 17h.01'
}
const icon=k=>'<svg aria-hidden="true" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="'+glyphs[k]+'"/></svg>'
const logo='<div class="brandmark">'+icon('student')+'</div>'
const order=Object.keys(glyphs).slice(0,17)
const groups={'All portals':order,Leadership:['chairman','vc','dean','hod'],Academics:['teacher','student','exams','curriculum','research'],Administration:['admin','registrar','finance','hr','supply'],Services:['affairs','library','campus']}
const colors=['#315ee9','#7646ce','#008779','#c36110','#1475b9','#bc4083','#168357','#6354ce']
const summaries=['University performance and finances','Strategy and approvals','User accounts and oversight','Faculty and curriculum reviews','Courses and teaching allocation','Classes, attendance and marks','Courses, results and services','Exam schedules and results','Student requests and conduct','Admissions and enrolment','Programmes and course proposals','Fees and financial reports','Recruitment, leave and payroll','Catalogue, loans and reservations','Transport, dining and facilities','Purchasing, stock and deliveries','Grants, quality and policy reviews']
function panorama(){
const repeat=(n,f)=>Array.from({length:n},(_,i)=>f(i)).join('')
const wing='<path fill="#95bbee" d="M0 123h215v97H0z"/><path fill="#618dd0" d="M-8 125l18-24h190l23 24z"/><path fill="#d7eaff" d="M-5 125h224v6H-5z"/>'+repeat(9,i=>'<path fill="#507ec0" d="M'+(9+i*23)+' 142h11v21h-11z m0 35h11v30h-11z"/>')
return '<svg class="sky" viewBox="0 0 710 220" aria-hidden="true"><circle cx="435" cy="121" r="112" fill="#fff" opacity=".56"/><path fill="#c0dcfe" d="M0 211Q80 116 171 152T420 139T710 134V220H0Z"/><path fill="white" opacity=".8" d="M92 99q19-19 33-11 18-37 47-8 19-5 35 19zM515 60q12-13 24-10 19-30 45 0 20-2 30 10z"/><path stroke="#4d7ab1" fill="none" stroke-width="2" d="M205 48q7-1 12 5 5-7 12-7M239 29q5 0 9 4 5-6 10-6M535 94q6-1 11 5 5-7 11-7"/><g transform="translate(106 0)">'+wing+'</g><g transform="translate(438 0)">'+wing+'</g><path fill="#739cdc" d="M312 202V82h134v120z"/><path fill="#e9f5ff" d="M341 98V52h76v46z"/><path fill="#335da1" d="M335 54q4-28 44-33 40 5 44 33zM378 23V4h2v19"/><circle cx="379" cy="71" r="14" fill="#fff" stroke="#527cc2" stroke-width="4"/><path stroke="#294f91" stroke-width="2" d="M379 62v10l7 3"/><path fill="#315994" d="M266 205v-82h226v82z"/><path fill="#b4d4f8" stroke="#f0f8ff" stroke-width="5" d="M253 121l126-37 126 37z"/><path fill="#638eca" d="M293 115l86-24 86 24z"/>'+repeat(6,i=>'<path fill="#e0f1ff" d="M'+(269+i*41)+' 129h16v69h-16z m-3 0v6h22v-6z m0 63v7h22v-7z"/>')+'<path fill="#b1d4ff" d="M253 123h252v7H253zM258 199h242v6H258zM249 208h260v6H249zM240 216h278v5H240z"/>'+[60,104,143,194,560,603,660,699].map((x,i)=>'<g transform="translate('+x+' 220) scale('+[.52,.86,1.18,.61,.79,1.35,.93,.69][i]+')"><path fill="'+(i%2?'#3e75b7':'#609cce')+'" d="M-28-42Q-36-58-21-79Q-3-142 19-89Q51-27 0-26Q-18-25-28-42"/><path stroke="#2c598f" stroke-width="4" fill="none" d="M0 0v-82M0-40l-16-20M0-54l13-17"/></g>').join('')+'<path fill="#2a5793" d="M0 220q70-35 123-20 55-31 117 20M515 220q43-33 86-17 65-30 109-9v26z"/></svg>'
}
const defaultUser=r=>r==='student'?'student01':r==='teacher'?'teacher06':r
function home(){
 sessionStorage.removeItem('ums');s=null;key='';portal='';term='Fall 2026';document.querySelector('.modal')?.remove()
 root.innerHTML='<div class="directory"><header><div class="bound">'+logo+'<strong>University OS</strong><span class="spacer"></span><span class="demo">Demo mode</span><button data-a="help">'+icon('help')+'<span>Help</span></button></div></header><section class="banner"><div class="bound">'+panorama()+'<div><h1>Choose your portal</h1><p>Select a demo account to sign in with one click.</p></div></div></section><main class="bound"><div class="tools"><div class="tabs">'+Object.keys(groups).map((g,i)=>'<button aria-pressed="'+!i+'">'+g+'</button>').join('')+'</div><label>'+icon('search')+'<input type="search" placeholder="Search portals" aria-label="Search portals or accounts"></label></div><div class="cards"></div><p class="foot">University OS · Pakistan Campus · Fictional data only</p></main></div>'
 let group='All portals'
 const search=root.querySelector('input')
 function fill(){
 const q=search.value.trim().toLowerCase()
 root.querySelector('.cards').innerHTML=groups[group].map(r=>{
 const p=portals[r],i=order.indexOf(r),match=p.accounts.find(x=>x.join(' ').toLowerCase().includes(q))
 if(!match&&!(p.name+' '+summaries[i]+' '+r).toLowerCase().includes(q))return ''
 const n=q&&match?match[0]:defaultUser(r)
 return '<article style="--accent:'+colors[i%8]+'"><button class="role" data-a="portal:'+r+'"><span>'+icon(r)+'</span><b>'+esc(p.name)+'</b></button><p>'+summaries[i]+'</p><button class="cred" data-a="quick:'+n+'" aria-label="Sign in as '+n+'"><span>'+icon('hr')+n+'</span><span>'+icon('lock')+'Demo-'+n+'-26!</span></button><div class="cardfoot"><button class="enter" data-a="quick:'+n+'">Sign in '+icon('arrow')+'</button>'+(p.accounts.length>1?'<button class="more" data-a="portal:'+r+'">'+p.accounts.length+' accounts</button>':'')+'</div></article>'
 }).join('')||'<p>No matching portals. Try another name or category.</p>'
 }
 search.oninput=fill
 root.querySelectorAll('.tabs button').forEach(b=>b.onclick=()=>{group=b.textContent;root.querySelectorAll('.tabs button').forEach(x=>x.setAttribute('aria-pressed',x===b));fill()})
 fill();window.scrollTo(0,0)
}
function picker(r){
 const d=document.createElement('dialog');d.className='picker'
 d.innerHTML='<div class="row"><h2>'+esc(r?title(r):'Using the demo')+'</h2><span class="spacer"></span>'+button('Close','dismiss')+'</div>'+(r?'<p>Choose an account to sign in.</p>'+(portals[r].accounts.length>1?'<input type="search" placeholder="Find a name or username" aria-label="Find account">':'')+'<div class="choices"></div>'+button('Sign in manually','manual:'+r):'<p>Choose Sign in or click either credential to open a portal. Select the account count to see every teacher or student.</p><p>Sign out to switch roles. Changes are shared across the demo. Use fictional information only.</p>')
 document.body.append(d);d.onclose=()=>d.remove()
 if(r){const drawChoices=(q='')=>d.querySelector('.choices').innerHTML=portals[r].accounts.filter(x=>x.join(' ').toLowerCase().includes(q.toLowerCase())).map(([n,name])=>'<button class="choice" data-a="quick:'+n+'"><b>'+esc(name)+'</b><span>'+n+' · Demo-'+n+'-26!</span></button>').join('')||'No matches'
 drawChoices();if(d.querySelector('input'))d.querySelector('input').oninput=e=>drawChoices(e.target.value)}
 d.showModal()
}
function login(r){portal=r;root.innerHTML='<main class="landing"><form class="login">'+button('← All portals','home')+'<h1>'+esc(title(r))+'</h1><label>Username<input required name="username" autocomplete="username"></label><label>Password<input type="password" required name="password" autocomplete="current-password"></label><div class="error"></div><button class="btn primary">Sign in</button></form></main>';const f=document.querySelector('form');f.onsubmit=async e=>{e.preventDefault();try{s=await api('login',{role:r,...Object.fromEntries(new FormData(f))});if(s.alternate){term=s.alternate;s=await api('state')}go('')}catch(e){f.querySelector('.error').textContent=e.message}}}
let courseFilter=''
let sortKey='',sortDir=1;function go(k){sortKey='';courseFilter='';key=k;page=0;query=filter='';render();window.scrollTo(0,0)}
function overview(){
 const links=[['departments','Department performance'],['staff','Individual staff'],['progress','Student progress'],['pipeline','Admissions'],['money','Finance'],['compare','Compare semesters']]
 if(s.views.users)links.push(['users','Manage users'])
 const units=s.views.departments.rows.map(({data:x})=>'<button class="unit" data-a="unit:'+esc(x.Department)+'"><span><b>'+esc(x.Department)+'</b><small>'+esc(x.Measure)+'</small></span><span class="track"><i style="width:'+(x.Total?100*x.Done/x.Total:0)+'%"></i></span><b>'+x.Done+' / '+x.Total+'</b></button>').join('')
 const funds=s.views.money.rows.slice(0,5).map(({data:x})=>'<div class="fund"><span>'+esc(x.Measure)+'</span><b>'+x.PKR.toLocaleString()+'</b></div>').join('')
 return '<div class="jump">'+links.map(([k,l])=>button(l,'go:'+k)).join('')+'</div><div class="two"><section class="panel"><div class="panelhead"><h2>Department progress</h2>'+button('Report','go:departments')+'</div><div class="panelbody">'+units+'</div></section><div><section class="panel"><div class="panelhead"><h2>Finance · PKR</h2>'+button('Ledger','go:ledger')+'</div><div class="panelbody">'+funds+'</div></section><section class="panel"><div class="panelhead"><h2>Admissions</h2>'+button('Applications','go:applications')+'</div><div class="panelbody">'+['Submitted','Verified','Offered','Admitted','Rejected'].map(st=>'<div class="fund"><span>'+st+'</span><b>'+s.views.applications.rows.filter(x=>x.data.Status===st).length+'</b></div>').join('')+'</div></section><section class="panel"><div class="panelhead"><h2>Academic performance</h2></div><div class="panelbody">'+s.views.performance.rows.map(({data:x})=>'<div class="fund"><span>'+esc(x.Subject)+'</span><b>'+esc(x['Attendance %'])+'%</b></div>').join('')+'<p class="sub">Attendance by subject</p></div></section></div></div>'
}

function academicHome(){
 if(s.role==='teacher'){
 const a=s.views.attendance.rows
 return '<section class="panel"><div class="panelhead"><div><h2>Student attendance</h2><p class="sub">'+esc(term)+' · '+a.length+' course attendance records</p></div><div class="row">'+button('View register','go:attendance')+(s.classes?.length?button('Mark attendance','roll','primary'):'')+'</div></div>'+(s.classes?.length?'<div class="panelbody">'+s.classes.map(c=>'<div class="fund"><b>'+esc(c.name)+'</b><span>'+c.students.length+' students</span>'+button('Take roll','roll:'+c.id,'sm primary')+'</div>').join('')+'</div>'+table(a.slice(0,5).map(x=>({data:{Student:x.data.Student,Held:x.values.held,Attended:x.values.attended,'Attendance %':x.data['Attendance %']}})),false):'<div class="panelbody">No classes assigned this semester. '+(s.alternate?button('Open '+s.alternate,'switch:'+s.alternate):'Ask the HoD for a class allocation.')+'</div>')+'</section>'
 }
 if(s.role==='hod'||s.role==='dean'){
 const dean=s.role==='dean'
 return '<section class="panel"><div class="panelhead"><h2>Academic work</h2></div><div class="panelbody row">'+(dean?button('Review curriculum','go:proposals','primary')+button('Assign academic action','create:actions')+button('Add outcome review','create:outcomes')+button('New corrective action','create:m12_3'):button('Create curriculum proposal','create:proposals','primary')+button('Add programme','create:programmes')+button('Assign class','create:offerings'))+'</div></section>'
 }
 return ''
}
function takeRoll(course){
 const box=document.createElement('div');box.className='modal'
 const initial=term.startsWith('Fall')?'2026-12-24':'2026-05-15'
 box.innerHTML='<section class="dialog"><div class="dialogheader"><h2>Mark student attendance</h2>'+button('Close','close')+'</div><div class="filters"><select aria-label="Class" id="chooseClass">'+options(s.classes.map(c=>[c.id,c.name]),course)+'</select><input aria-label="Class date" id="classDate" type="date" value="'+initial+'"><select id="chooseSection" aria-label="Section"></select></div><div class="filters">'+button('Mark displayed present','present')+'<span id="rollCount"></span></div><div id="register" style="max-height:44vh;overflow:auto"></div><div class="error"></div><div class="dialogfooter">'+button('Save attendance','saveRoll','primary')+'</div></section>'
 document.body.append(box)
 const el=id=>box.querySelector('#'+id),cls=()=>s.classes.find(c=>c.id===el('chooseClass').value),selects=()=>Array.from(box.querySelectorAll('[data-person]'))
 function count(){el('rollCount').textContent=selects().filter(z=>z.value).length+' / '+selects().length+' marked'}
 function load(){
 const c=cls(),day=el('classDate').value,section=el('chooseSection').value
 const saved=s.views.meetings.rows.filter(x=>x.values.offering===c.id&&x.values.date===day)
 el('register').innerHTML='<table><thead><tr><th>Student</th><th>Section</th><th>Status</th></tr></thead><tbody>'+c.students.filter(p=>!section||p.section===section).map(p=>'<tr><td>'+esc(p.name)+'</td><td>'+esc(p.section)+'</td><td><select aria-label="'+esc(p.name)+'" data-person="'+esc(p.id)+'">'+options([['','Unmarked'],'Present','Absent','Late','Excused'],saved.find(x=>x.values.student===p.id)?.data.Status||'')+'</select></td></tr>').join('')+'</tbody></table>'
 count()
 }
 function reset(){el('chooseSection').innerHTML=options([['','All sections'],...new Set(cls().students.map(x=>x.section))],'');load()}
 el('chooseClass').onchange=reset;el('classDate').onchange=el('chooseSection').onchange=load;el('register').onchange=count
 box.querySelector('[data-a=present]').onclick=()=>{selects().forEach(z=>{if(!z.value)z.value='Present'});count()}
 box.querySelector('[data-a=saveRoll]').onclick=async e=>{
 const entries=selects().map(z=>({student:z.dataset.person,status:z.value}))
 if(!entries.length||entries.some(x=>!x.status))return notice('Mark all displayed students before saving.')
 e.target.disabled=true
 try{s=await api('roll',{offering:cls().id,date:el('classDate').value,entries});box.remove();go('meetings');notice('Saved '+s.saved)}catch(err){box.querySelector('.error').textContent=err.message;e.target.disabled=false}
 }
 reset()
}

function criteriaPanel(v){
 const rule=v.rules.find(r=>r.id===courseFilter)
 return '<div class="panelbody"><div class="row"><label>Subject <select id="subjectFilter">'+options([['','All subjects'],...v.rules.map(r=>[r.id,r.name])],courseFilter)+'</select></label>'+(v.manage&&v.rules.length?button('Set eligibility rules','rules','primary'):'')+'</div><p class="sub">'+(rule?'Minimum attendance '+rule.attendance+'% · Minimum assignment average '+rule.assignment+'% · Set by '+esc(rule.author):'Both thresholds must be met in each subject.')+' Assignment averages use graded submissions only. Missing evidence stays pending unless a known score already falls short.</p><div class="row">'+v.states.map(st=>'<span class="badge '+(st==='Eligible'?'good':st==='Pending'?'warn':'bad')+'">'+st+' · '+v.rows.filter(x=>(!courseFilter||x.course===courseFilter)&&x.data.Status===st).length+'</span>').join('')+'</div></div>'
}
function rulesForm(){
 const v=s.views.eligibility,d=document.createElement('div')
 d.className='modal'
 d.innerHTML='<section class="dialog"><div class="dialogheader"><h2>Eligibility rules · '+esc(term)+'</h2>'+button('Close','close')+'</div><form><div class="dialogform">'+field({key:'offering',label:'Apply to',choices:[...v.rules.map(r=>[r.id,r.name]),...(s.role==='hod'?[["all","All offered subjects this semester"]]:[])]},courseFilter||v.rules[0].id)+field({key:'attendance',label:'Minimum attendance (%)',type:'number',step:0.01,max:100},80)+field({key:'assignment',label:'Minimum assignment average (%)',type:'number',step:0.01,max:100},50)+'</div><div class="error"></div><div class="dialogfooter">'+button('Use 80% / 50%','defaults')+'<button class="btn primary">Save rules</button></div></form></section>'
 document.body.append(d)
 const f=d.querySelector('form'),fill=r=>{f.elements.attendance.value=r?.attendance??80;f.elements.assignment.value=r?.assignment??50}
 f.elements.offering.onchange=()=>fill(v.rules.find(r=>r.id===f.elements.offering.value));f.elements.offering.onchange()
 d.querySelector('[data-a=defaults]').onclick=()=>fill()
 f.onsubmit=async e=>{e.preventDefault();const data=Object.fromEntries(new FormData(f));if(data.offering==='all'&&!confirm('Replace all subject rules in '+term+'?'))return
 try{s=await api('rules',data);d.remove();courseFilter=data.offering==='all'?'':data.offering;filter=query='';page=0;render();notice('Eligibility recalculated')}catch(err){d.querySelector('.error').textContent=err.message}}
}
function filterSpec(v){
 const col=v.states?.length?'Status':['Status','Registration','Department','Section','Programme','Semester','Faculty','User','Debit'].find(k=>v.rows.some(x=>x.data[k]))
 const choices=col?[...new Set([...(v.states||[]),...v.rows.map(x=>x.data[col])].filter(Boolean))]:[]
 return {col,choices}
}

function render(){
 if(!s.views[key])key=''
 const v=s.views[key],role=title(s.role),entries=Object.entries(s.views).sort(([a],[b])=>Number(b==='users')-Number(a==='users'))
 root.innerHTML='<div class="layout"><aside class="sidebar"><div class="brand">'+logo+'<div><strong>University OS</strong><small>'+esc(role)+'</small></div></div><div class="nav">'+(s.lead?'<input aria-label="Find a report" placeholder="Find a report…" id="findReport">':'')+[['',{title:'Overview'}],...entries].map(([k,o])=>'<button data-a="go:'+k+'" class="'+(key===k?'active':'')+'">'+esc(o.title)+'</button>').join('')+'</div><div class="sidefoot">'+button('Sign out','out')+'</div></aside><main class="main"><div class="topbar"><div class="dock">'+button('☰','menu','hamb')+'<b>'+esc(role)+'</b><span class="sub">'+esc(s.name)+'</span></div><div class="row"><select id="term" aria-label="Semester">'+options(['Spring 2026','Fall 2026'],term)+'</select>'+(s.role==='admin'?button('Backup','backup')+(s.username==='admin'?button('Reset demo','reset'):''):'')+button('Refresh','refresh')+button('Sign out','out')+'</div></div><div class="workspace"><div class="header"><div><div class="eyebrow">'+esc(role)+' portal</div><h1>'+esc(v?.title||(s.lead?'University overview':'Overview'))+'</h1><p class="sub">'+esc(portals[s.role].desc)+'</p></div><div class="row">'+(key==='invoices'&&s.role==='finance'?button('Generate missing challans','generate'):key==='payroll'&&s.role==='hr'?button('Generate salary drafts','generate'):'')+(s.role==='teacher'&&['attendance','meetings'].includes(key)&&s.classes?.length?button('Mark attendance','roll','primary'):'')+(v?.add?button(key==='users'?'Create user':key==='shares'?'Share report':key==='cases'?'Report incident':key==='proposals'?'Create curriculum proposal':'+ Add record','new','primary'):'')+'</div></div><div id="content"></div></div></main></div>'
 const c=document.querySelector('#content');mountReports(c)
 if(s.lead)document.querySelector('#findReport').oninput=e=>document.querySelectorAll('.nav button').forEach(b=>b.style.display=b.textContent.toLowerCase().includes(e.target.value.toLowerCase())?'flex':'none')
 if(!v){c.innerHTML=(s.views.eligibility?'<div class="row" style="margin-bottom:16px">'+button('Student eligibility','go:eligibility','primary')+'<span class="sub">'+s.views.eligibility.rows.filter(x=>x.data.Status==='Eligible').length+' of '+s.views.eligibility.rows.length+' subject registrations eligible</span></div>':'')+'<div class="grid">'+Object.entries(s.stats).map(([n,x])=>'<div class="metric"><div class="label">'+esc(n)+'</div><div class="number">'+esc(typeof x==='number'?x.toLocaleString():x)+'</div></div>').join('')+'</div>'+academicHome()+(s.lead?overview():'')+'<section class="panel"><div class="panelhead"><h2>My workspace</h2></div><div class="panelbody"><div class="quick">'+entries.map(([k,o])=>'<button data-a="go:'+k+'"><b>'+esc(o.title)+' →</b><small>'+o.rows.length+' records</small></button>').join('')+'</div></div></section>';return}
 const {col,choices}=filterSpec(v)
 const batch=key==='grades'&&v.rows.some(x=>x.edit)
 const map={departments:'Each rate uses the measure shown for that office. A dash means no denominator or no budget record. Operating costs are budget inputs, separate from posted ledger entries.',staff:'Teaching progress uses published grades. Office progress uses HR-reviewed work targets. Appraisals are separate review scores.',money:'Posted bank outflows already include paid payroll. Budget expenses are tracked independently.',grades:'Teacher submits marks → Head of Department verifies → Examinations publishes. Returned marks go back to the teacher.',cases:'Report → notice → hearing → decision → appeal or closure. Internal evidence stays with the reviewing offices.',shares:'Select a recipient office to share a dated summary for this semester. Revocation removes it from the recipient’s inbox.',proposals:'HoD creates and submits → Dean approves or returns for revision → Curriculum Office implements the approved subject.',payroll:'HR prepares and approves pay. Finance records disbursement.',users:'Assign a portal role. Student and teacher accounts also require a linked identity. Editing a user ends their other sessions.'}
 c.innerHTML=(key==='eligibility'?'<section class="panel">'+criteriaPanel(v)+'</section>':'')+(map[key]?'<div class="notice">'+esc(map[key])+'</div>':'')+'<section class="panel"><div class="filters"><input id="q" class="search" aria-label="Search records" placeholder="Search records" value="'+esc(query)+'">'+(choices.length?'<select id="filter" aria-label="'+esc(col)+'">'+options([['',col==='Status'?'All statuses':'All · '+col],...choices],filter)+'</select>':'')+'<span class="spacer"></span>'+button('Excel','excel')+button('Export CSV','csv')+button('Print / PDF','print')+'</div>'+(batch?'<div class="filters"><select id="course">'+options([...new Map(v.rows.filter(x=>x.edit).map(x=>[x.values.offering,x.data['Semester offering']])).entries()])+'</select>'+button(({teacher:'Submit',hod:'Verify',exams:'Publish'})[s.role]+' all eligible marks in class','batch','primary')+'</div>':'')+'<div id="records"></div></section>'
 document.querySelector('#q').oninput=e=>{query=e.target.value;page=0;draw()}
 if(key==='eligibility')document.querySelector('#subjectFilter').onchange=e=>{courseFilter=e.target.value;page=0;render()}
 if(choices.length)document.querySelector('#filter').onchange=e=>{filter=e.target.value;page=0;draw()}
 draw()
}
function rows(){const {col}=filterSpec(s.views[key]);return s.views[key].rows.filter(x=>(!courseFilter||key!=='eligibility'||x.course===courseFilter)&&(!filter||String(x.data[col])===filter)&&Object.values(x.data).join(' ').toLowerCase().includes(query.toLowerCase())).sort((a,b)=>sortKey?sortDir*String(a.data[sortKey]).localeCompare(String(b.data[sortKey]),'en',{numeric:true}):0)}
function table(list,buttons){
 if(!list.length)return '<div class="empty">No matching records.</div>'
 return '<div class="tablewrap"><table><thead><tr>'+(buttons?'<th>Actions</th>':'')+Object.keys(list[0].data).map(k=>'<th>'+(buttons?button(k+(sortKey===k?(sortDir>0?' ↑':' ↓'):''),'sort:'+k,'sm'):esc(k))+'</th>').join('')+'</tr></thead><tbody>'+list.map(x=>'<tr>'+(buttons?'<td><div class="row">'+(key==='invoices'&&s.role==='finance'&&x.data['Due PKR']>0?button('Collect','collect:'+x.id,'sm primary'):'')+(x.edit?button(key==='proposals'&&s.role==='dean'?'Approve / return':x.edit.states?.length===1&&x.edit.keys.length===0?x.edit.states[0]:'Edit / review','edit:'+x.id,'sm primary'):'')+button('View','detail:'+x.id,'sm')+'</div></td>':'')+Object.entries(x.data).map(([k,v])=>'<td>'+(k==='Status'?'<span class="badge">'+esc(v)+'</span>':esc(v))+'</td>').join('')+'</tr>').join('')+'</tbody></table></div>'
}
function draw(){const a=rows();page=Math.max(0,Math.min(page,Math.ceil(a.length/25)-1));document.querySelector('#records').innerHTML=table(a.slice(page*25,page*25+25),a.some(x=>x.id))+'<div class="pagination">'+a.length+' records · Page '+(page+1)+'<span class="spacer"></span>'+(page?button('Previous','prev'):'')+((page+1)*25<a.length?button('Next','next'):'')+'</div>'}
function print(body,heading=s.views[key]?.title){const p=document.createElement('div');p.className='reportprint';p.innerHTML='<h1>University OS · '+esc(heading)+'</h1><p>'+esc(term)+' · '+esc(title(s.role))+'</p>'+body;document.body.append(p);document.body.classList.add('printing');window.print();document.body.classList.remove('printing');p.remove()}
function csv(a=rows(),filename=key){if(!a.length)return notice('No matching rows')
 const quote=x=>{let v=String(x??'');if(/^\s*[=+@\-]/.test(v))v="'"+v;return '"'+v.replace(/"/g,'""')+'"'}
 const data=[Object.keys(a[0].data),...a.map(x=>Object.values(x.data))].map(r=>r.map(quote).join(',')).join('\r\n')
 const link=document.createElement('a');link.href=URL.createObjectURL(new Blob(['\uFEFF'+data],{type:'text/csv'}));link.download=filename+'-'+term+'.csv';link.click();setTimeout(()=>URL.revokeObjectURL(link.href),2000)}
function field(f,v){
 const a=' name="'+esc(f.key)+'" '+(f.optional?'':'required'),opts=f.choices||f.options
 return '<label class="field">'+esc(f.label)+(opts?'<select'+a+'><option value="">Choose…</option>'+options(opts,v)+'</select>':f.type==='textarea'?'<textarea'+a+'>'+esc(v)+'</textarea>':'<input type="'+esc(f.type||'text')+'"'+a+' value="'+esc(v)+'" '+(f.type==='number'?'min="0" step="'+(f.step||1)+'" '+(f.max!=null?'max="'+f.max+'"':''):'')+'>')+'</label>'
}
function modal(x,detail=false){
 const d=document.createElement('div'),v=s.views[key],user=key==='users',a=x?.edit||v.add,b=x?.values||{}
 d.className='modal'
 let info=x?table(Object.entries(x.data).map(([Field,Value])=>({data:{Field,Value}})),false):''
 if(x&&key==='transcripts'&&x.values.status!=='Requested'&&x.data.Status==='Issued')info+=table(s.views.grades.rows.filter(g=>g.values.student===b.student&&g.data.Status==='Published'),false)
 let form=''
 if(!detail&&user)form='<label class="field">Username<input name="username" required '+(x?'readonly':'')+' value="'+esc(x?.id)+'"></label>'+field({key:'role',label:'Portal role',options:Object.keys(portals).map(k=>[k,title(k)])},b.role)+'<div id="person"></div>'+field({key:'enabled',label:'Access',options:[[1,'Active'],[0,'Suspended']]},b.enabled??1)+field({key:'password',type:'password',label:x?'New password (blank keeps current)':'Password · minimum 10 characters',optional:!!x},'')
 else if(!detail)form=a.keys.map(k=>{const f=v.fields.find(f=>f.key===k);return field(f,b[k]??(k==='term'?term:''))}).join('')+field({key:'status',label:'Workflow status',options:a.states},a.states.includes(x?.data.Status)?x.data.Status:a.states[0])
 d.innerHTML='<section class="dialog"><div class="dialogheader"><h2>'+esc(v.title)+' '+esc(x?.id)+'</h2>'+button('Close','close')+'</div>'+(detail?info: x?'<details '+(key==='proposals'?'open':'')+'><summary class="panelbody">Review record</summary>'+info+'</details>':'')+'<form>'+(detail?'':'<div class="dialogform">'+form+'</div>')+'<div class="error"></div><div class="dialogfooter">'+(detail?button('Print / PDF','one'):'<button class="btn primary">Save</button>')+'</div></form></section>'
 document.body.append(d);const f=d.querySelector('form')
 if(detail){d.querySelector('[data-a=one]').onclick=()=>print(info);return}
 if(user){const change=()=>{const people=s.people[f.elements.role.value];d.querySelector('#person').innerHTML=people?field({key:'person',label:'Linked identity',options:people},b.person):''};f.elements.role.onchange=change;change()}
 f.onsubmit=async e=>{e.preventDefault();const values=Object.fromEntries(new FormData(f)),status=values.status;delete values.status
 try{s=await api(user?'account':'save',user?{id:x?.id,...values,enabled:+values.enabled,person:values.person||''}:{key,id:x?.id,values,status});d.remove();query=filter='';page=x?page:Math.max(0,Math.ceil(s.views[key].rows.length/25)-1);render();notice('Saved · '+s.saved)}catch(e){const z=d.querySelector('.error');z.textContent=e.message;z.scrollIntoView()}}
}
document.addEventListener('click',async e=>{const a=e.target.closest('[data-a]')?.dataset.a;if(!a)return;const [action,id]=a.split(':')
 try{switch(action){
 case 'portal':return picker(id)
 case 'help':return picker()
 case 'dismiss':return e.target.closest('dialog').close()
 case 'manual':e.target.closest('dialog').close();return login(id)
 case 'quick':{
 if(root.inert)return
 const r=id.replace(/[0-9]+$/,'')
 root.inert=true;e.target.closest('dialog')?.close()
 try{s=await api('login',{role:r,username:id,password:'Demo-'+id+'-26!'});if(s.alternate){term=s.alternate;s=await api('state')}go('')}finally{root.inert=false}
 return}
 case 'reset':if(confirm('Reset all shared demo records and accounts?')){s=await api('reset');go('')}return
 case 'backup':return download(JSON.stringify(await api('backup')), 'campus.json','application/json')
 case 'sort':sortDir=sortKey===id?-sortDir:1;sortKey=id;page=0;return draw()
 case 'excel':return excel()
 case 'home':return home()
 case 'out':await api('logout');return home()
 case 'menu':return document.querySelector('.sidebar').classList.toggle('open')
 case 'unit':go('staff');query=id;document.querySelector('#q').value=id;return draw()
 case 'go':return go(id)
 case 'refresh':s=await api('state');return go(key)
 case 'switch':term=id;s=await api('state');return go('')
 case 'create':go(id);return modal()
 case 'roll':return takeRoll(id)
 case 'rules':return rulesForm()
 case 'new':return modal()
 case 'collect':{const x=s.views.invoices.rows.find(r=>r.id===id);go('payments');modal();const f=document.querySelector('.modal form');f.elements.invoice.value=id;f.elements.amount.value=x.data['Due PKR'];f.elements.date.value='2026-12-24';return}
 case 'generate':{let month;if(key==='payroll'){month=prompt('Salary month (YYYY-MM) · PKR 15,000 allowance and PKR 10,000 deduction per employee',term.startsWith('Fall')?'2026-11':'2026-05');if(!month)return}else if(!confirm('Issue PKR 87,500 per registered student with no challan for this semester?'))return;s=await api('generate',{key,month});go(key);notice(s.saved);return}
 case 'edit':case 'detail':return modal(s.views[key].rows.find(x=>x.id===id),action==='detail')
 case 'close':return document.querySelector('.modal')?.remove()
 case 'csv':return csv()
 case 'print':return print(table(rows(),false))
 case 'prev':page--;return draw()
 case 'next':page++;return draw()
 case 'batch':if(confirm('Process every eligible result in this class, including rows outside the search filter?')){s=await api('batch',{offering:document.querySelector('#course').value});go(key);notice('Class marks processed')}break
 }}catch(e){notice(e.message)}})
document.addEventListener('change',async e=>{if(e.target.id==='term'){try{s=await api('state',{term:e.target.value});term=s.term;go(key)}catch(e){notice(e.message)}}})
document.addEventListener('keydown',e=>{if(e.key==='Escape')document.querySelector('.modal')?.remove()})
function download(data,name,type){const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([data],{type}));a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),3000)}
function excel(a=rows(),filename=key){
if(!a.length)return notice('No matching rows')
const cols=Object.keys(a[0].data)
download('<?xml version="1.0"?><Workbook xmlns="urn:schemas-microsoft-com:office:spreadsheet" xmlns:ss="urn:schemas-microsoft-com:office:spreadsheet"><Worksheet ss:Name="Report"><Table>'+[cols,...a.map(x=>cols.map(c=>x.data[c]))].map(row=>'<Row>'+row.map(v=>'<Cell><Data ss:Type="'+(typeof v==='number'?'Number':'String')+'">'+esc(v)+'</Data></Cell>').join('')+'</Row>').join('')+'</Table></Worksheet></Workbook>',filename+'.xml','application/vnd.ms-excel')}
fetch('/portals').then(r=>r.json()).then(async x=>{portals=x;if(sessionStorage.ums){try{s=await api('state');go('');return}catch{}}home()}).catch(()=>root.textContent='Unable to open the portal directory. Please reload.')
