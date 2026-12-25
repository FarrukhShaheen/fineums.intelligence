const html=require('fs').readFileSync('fineums.html','utf8')
const script=html.split('<script>')[1].split('</script>')[0]
new Function(script)
function storage(){let map=new Map();return {getItem:k=>map.get(k),setItem:(k,v)=>map.set(k,v),removeItem:k=>map.delete(k)}}
global.localStorage=storage()
const api=new Function(script.split('let local=false')[0]+';return localAPI')()
const users={}
module.exports=async req=>{
 const key=req.headers.get('x-session')
 global.sessionStorage=users[key]||storage()
 const res=await api(new URL(req.url).pathname,{method:'POST',headers:req.headers,body:await req.text()})
 const obj=await res.clone().json()
 if(obj.token)users[obj.token]=global.sessionStorage
 return res
}
