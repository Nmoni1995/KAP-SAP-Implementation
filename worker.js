export default {async fetch(req,{DB}){
let u=new URL(req.url)
let page=body=>new Response(body,{headers:{'Content-Type':'text/html;charset=utf-8','Cache-Control':'private,no-store'}})
if(u.pathname=='/updates')return page(publicForm)
let hash=async x=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(x))),n=>n.toString(16).padStart(2,'0')).join('')
let email=req.headers.get('oai-authenticated-user-email')?.toLowerCase().trim(),owner=email&&await hash(email)===ownerHash
if(['/workspace','/sessions','/presentation','/'].includes(u.pathname)&&!owner){
if(email)return page('<p>Owner access required. <a href="/updates">Submit an update</a></p>')
return Response.redirect(u.origin+'/signin-with-chatgpt?return_to='+encodeURIComponent(u.pathname=='/'?'/workspace':u.pathname),302)}
if(u.pathname!='/plan'&&u.pathname!='/submit')return page(owner?html:publicForm)
let submit=u.pathname=='/submit'
if(!submit&&!owner)return new Response(null,{status:403})
if(submit&&req.method!='POST')return new Response(null,{status:405})
if(req.method=='POST'&&req.headers.get('Origin')&&req.headers.get('Origin')!=u.origin)return new Response(null,{status:403})

let sql=q=>DB.prepare(q),reply=x=>Response.json(x,{headers:{'Cache-Control':'no-store'}})
await sql('CREATE TABLE IF NOT EXISTS snapshots(rev INTEGER PRIMARY KEY, stamp TEXT, note TEXT, body TEXT)').run()
await sql('CREATE TABLE IF NOT EXISTS plan(id INTEGER PRIMARY KEY, rev INTEGER, body TEXT)').run()
if(submit){
let bad=()=>new Response(null,{status:400})
if(req.headers.get('Content-Type')!='application/json'||Number(req.headers.get('Content-Length'))>24000)return bad()
let x=await req.json().catch(()=>null)
if(!x||typeof x!='object'||JSON.stringify(x).length>8000)return bad()
let session=x.kind=='Session',date=s=>/^\d{4}-\d\d-\d\d$/.test(s)&&!isNaN(Date.parse(s))&&new Date(s).toISOString().startsWith(s)
if(!['Session','Activity'].includes(x.kind)||!date(x.start)||x.end&&(!date(x.end)||x.end<x.start))return bad()
for(let k of ['title','author','summary',...(session?['people','purpose']:['progress'])])if(typeof x[k]!='string'||!x[k].trim())return bad()
if(!Object.values(x).every(v=>typeof v=='string'))return bad()
let id=(session?'SES-':'UPD-')+crypto.randomUUID().slice(0,8),idx=session?12:13
let record=session?[id,x.title,x.start,x.end||'',x.people,x.purpose,x.summary,'Pending review','','',x.author,'']:[id,x.title,x.start,x.end||'',x.author,x.progress,x.summary,'Pending review','']
await sql('CREATE TABLE IF NOT EXISTS intake_limits (slot TEXT PRIMARY KEY, n INTEGER)').run()
let stamp=new Date().toISOString(),slot=stamp.slice(0,13)
let rate=await sql('INSERT INTO intake_limits VALUES(?,1) ON CONFLICT(slot) DO UPDATE SET n=n+1 RETURNING n').bind(slot).first()
if(rate.n>60)return new Response(null,{status:429})
for(let i=0;i<3;i++){
let current=await sql('SELECT rev,body FROM plan WHERE id=1').first(),d=current?JSON.parse(current.body):seed
if(!current){await sql('INSERT OR IGNORE INTO plan VALUES(1,0,?)').bind(JSON.stringify(seed)).run();continue}
while(d.length<14)d.push([])
d[idx].push(record)
let [_,r]=await DB.batch([sql('INSERT OR IGNORE INTO snapshots SELECT rev,?,?,body FROM plan').bind(stamp,'Baseline'),sql('UPDATE plan SET body=?,rev=rev+1 WHERE id=1 AND rev=?').bind(JSON.stringify(d),current.rev),sql('INSERT OR IGNORE INTO snapshots SELECT rev,?,?,body FROM plan WHERE rev=?').bind(stamp,'Public submission · '+id,current.rev+1)])
if(r.meta.changes)return reply({id})
}
return new Response(null,{status:409})
}

if(req.method=='POST'){
if(req.headers.get('Content-Type')!='application/json')return new Response(null,{status:400})
let {rev,data,note}=await req.json()
if(!Array.isArray(data)||!data[0]?.length||!note)return new Response(null,{status:400})
let stamp=new Date().toISOString()
let [r]=await DB.batch([sql('UPDATE plan SET body=?,rev=rev+1 WHERE id=1 AND rev=?').bind(JSON.stringify(data),rev),sql('INSERT OR IGNORE INTO snapshots SELECT rev,?,?,body FROM plan WHERE rev=?').bind(stamp,note,rev+1)])
return reply({ok:r.meta.changes===1,stamp})
}
await sql('CREATE TABLE IF NOT EXISTS plan(id INTEGER PRIMARY KEY, rev INTEGER, body TEXT)').run()
await sql('INSERT OR IGNORE INTO plan VALUES(1,0,?)').bind(JSON.stringify(seed)).run()
await sql('INSERT OR IGNORE INTO snapshots SELECT rev,?,?,body FROM plan').bind(new Date().toISOString(),'Baseline at first access to revision history').run()
let {rev,body}=u.searchParams.has('v')?await sql('SELECT rev,body FROM snapshots WHERE rev=?').bind(Number(u.searchParams.get('v'))).first():await sql('SELECT rev,body FROM plan WHERE id=1').first()
return reply({rev,data:JSON.parse(body),history:(await sql('SELECT rev,stamp,note FROM snapshots ORDER BY rev DESC').all()).results})
}}