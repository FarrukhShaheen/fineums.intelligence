const {DatabaseSync}=require('node:sqlite'),base=new DatabaseSync(process.env.TEST?':memory:':'campus.sqlite')
const DB={prepare(q){let args=[];return {bind(...a){args=a;return this},first(){return base.prepare(q).get(...args)},run(){return {meta:base.prepare(q).run(...args)}}}},batch(a){return a.map(x=>x.run())}}
const app=require('./dist/server/index.js').default
module.exports=req=>app.fetch(req,{DB})
if(require.main===module)require('http').createServer(async(req,res)=>{
let body='';for await(let chunk of req)body+=chunk
const response=await module.exports(new Request('https://campus'+req.url,{headers:req.headers,method:req.method,body:body||undefined}))
res.writeHead(response.status,Object.fromEntries(response.headers));res.end(await response.text())
}).listen(process.env.PORT||3000,'127.0.0.1')
