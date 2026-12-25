const fs=require('fs'), assert=require('node:assert/strict'),run=require('./run.cjs')
const script=fs.readFileSync('fineums.html','utf8').split('<script>')[1].split('</script>')[0]
const logic=fs.readFileSync('intelligence.js','utf8')
assert(script.includes(logic))
const {interpret,recipes,reportSummary,reportChart}=new Function("const esc=String;"+logic+';return {interpret,recipes,reportSummary,reportChart}')()
async function call(path,b){
 const res=await run(new Request('https://demo/'+path,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(b)}))
 assert(res.ok);return res.json()
}
async function main(){
 let count=0,names=0
 const dir=await call('portals',{})
 for(const [role,p] of Object.entries(dir))for(const [username] of p.accounts){
 const s=await call('login',{role,username,password:'Demo-'+username+'-26!',term:role==='teacher'&&+username.slice(-2)<=5?'Spring 2026':'Fall 2026'})
 names++
 const m=recipes(s);assert(m.length>=2)
 for(const [id,label,k] of m){
  let r=interpret(s,'Show me '+label)
  assert.equal(r?.id,id,label)
  assert.equal(r.total,s.views[k].rows.length)
  assert(!reportSummary(r).includes('NaN'))
  assert(!reportChart(r).includes('NaN'))
  count++
 }
 assert(!interpret(s,'change marks to 90'))
 if(role==='teacher'||role==='student'){
  assert(!interpret(s,'draft salaries'))
  for(const q of ['Show me students whose attendance is below 80%.','hazri 80 se kam','حاضری 80 سے کم']){
    const r=interpret(s,q)
    assert.deepEqual(r.records,s.views.attendance.rows.map(a=>a.data).filter(x=>x['Attendance %']<80))
  }
  assert(!interpret(s,'Attendance below -1%'))
  assert(!interpret(s,'Attendance below 101%'))
  if(role==='student')assert(interpret(s,'meri eligibility dikhao').records.every(r=>r.Student===s.name))
 }
 if(role==='finance')assert(interpret(s,'outstanding fees').records.every(x=>x['Due PKR']>0))
 }
 console.log(names,'users,',count,'recipe runs passed')
}
main()
