const site='https://qc-outreach.github.io';
const bucket='zoo-contribution-files';
const maxBytes=5*1024*1024;
const uuid=/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/;
const cors={
  'Access-Control-Allow-Origin':site,
  'Access-Control-Allow-Methods':'POST, OPTIONS',
  'Access-Control-Allow-Headers':'Content-Type, X-Zoo-Upload',
  'Cache-Control':'no-store','Vary':'Origin'
};
const reply=(status,body={})=>Response.json(body,{status,headers:cors});
const ascii=(data,start,end)=>String.fromCharCode(...data.slice(start,end));
function matches(bytes,ext){
  switch(ext){
    case 'pdf':return ascii(bytes,0,5)==='%PDF-'&&ascii(bytes,-1024).includes('%%EOF');
    case 'png':return ascii(bytes,0,8)==='\x89PNG\r\n\x1a\n'&&ascii(bytes,12,16)==='IHDR'&&ascii(bytes,-8,-4)==='IEND';
    case 'jpg':case 'jpeg':return bytes[0]===255&&bytes[1]===216&&bytes[2]===255&&bytes.at(-2)===255&&bytes.at(-1)===217;
    case 'gif':return ['GIF87a','GIF89a'].includes(ascii(bytes,0,6))&&bytes.at(-1)===59;
    case 'webp':return ascii(bytes,0,4)==='RIFF'&&ascii(bytes,8,12)==='WEBP';
    case 'txt':case 'md':case 'tex':
      try{return !bytes.includes(0)&&!!new TextDecoder('utf-8',{fatal:true}).decode(bytes).trim()}
      catch{return false}
    default:return false;
  }
}
async function ensurePrivate(storage){
  let {data}=await storage.getBucket(bucket);
  if(!data){
    await storage.createBucket(bucket,{public:false,fileSizeLimit:maxBytes,allowedMimeTypes:['application/octet-stream']});
    ({data}=await storage.getBucket(bucket));
  }
  if(!data||data.public!==false)throw Error('Private bucket unavailable');
}
const hex=bytes=>Array.from(new Uint8Array(bytes),v=>v.toString(16).padStart(2,'0')).join('');
async function put(req,db,url,tagKey){
  const id=req.headers.get('X-Zoo-Upload'),ext=url.searchParams.get('ext');
  if(!uuid.test(id)||req.headers.get('Content-Type')!=='application/octet-stream')return reply(400);
  // Some proxies omit Content-Length. Bound the body as it arrives in either case.
  const lengthHeader=req.headers.get('Content-Length');
  const expected=lengthHeader===null?null:Number(lengthHeader);
  if(!req.body||(expected!==null&&(!Number.isInteger(expected)||expected<1||expected>maxBytes)))return reply(413);
  const chunks=[];
  let length=0;
  const reader=req.body.getReader();
  while(true){
    const {value,done}=await reader.read();
    if(done)break;
    length+=value.byteLength;
    if(length>(expected??maxBytes)){await reader.cancel();return reply(413)}
    chunks.push(value);
  }
  if(!length||(expected!==null&&length!==expected))return reply(413);
  const bytes=new Uint8Array(await new Blob(chunks).arrayBuffer());
  if(!matches(bytes,ext))return reply(415);
  const digest=hex(await crypto.subtle.digest('SHA-256',bytes));
  // A short-lived tag reduces bursts. The global quotas do not rely on client headers.
  const source=req.headers.get('cf-connecting-ip')||req.headers.get('x-forwarded-for')?.split(',')[0]||'unknown';
  const client=hex(await crypto.subtle.sign('HMAC',await tagKey,new TextEncoder().encode(new Date().toISOString().slice(0,10)+'/'+source)));
  const {data:state,error}=await db.rpc('reserve_zoo_file',{
    file_id:id,file_ext:ext,file_bytes:length,file_digest:digest,file_client:client
  });
  if(error)return reply(503);
  if(state==='limited')return reply(429);
  if(state==='conflict')return reply(409);
  if(state!=='new'&&state!=='retry')return reply(503);
  await ensurePrivate(db.storage);
  const files=db.storage.from(bucket), key=id+'.'+ext;
  if(state!=='retry'||!(await files.exists(key)).data){
    const result=await files.upload(key,bytes,{contentType:'application/octet-stream',upsert:false});
    if(result.error)return reply(503);
  }
  const saved=await db.from('zoo_uploads').update({state:'active'}).eq('id',id).neq('state','revoked').select('id').single();
  return saved.error||!saved.data?reply(503):reply(201,{id});
}
async function get(db,url){
  const id=url.searchParams.get('file');
  if(!uuid.test(id))return reply(404);
  const {data:entry,error}=await db.from('zoo_uploads').select('ext').eq('id',id).eq('state','active').maybeSingle();
  if(error||!entry)return reply(404);
  const {data,error:missing}=await db.storage.from(bucket).download(id+'.'+entry.ext);
  if(missing||!data)return reply(404);
  return new Response(data,{headers:{
    'Content-Type':'application/octet-stream',
    'Content-Disposition':'attachment; filename="zoo-'+id.slice(0,8)+'.'+entry.ext+'"',
    'Content-Security-Policy':"default-src 'none'; sandbox",
    'X-Content-Type-Options':'nosniff','Cache-Control':'no-store',
    'X-Robots-Tag':'noindex, nofollow, noarchive','Referrer-Policy':'no-referrer'
  }});
}
export async function handle(request,db,tagKey){
  try{
    const url=new URL(request.url);
    if(request.method==='GET')return await get(db,url);
    if(request.headers.get('Origin')!==site)return new Response(null,{status:403});
    if(request.method==='OPTIONS')return new Response(null,{status:204,headers:cors});
    if(request.method==='POST')return await put(request,db,url,tagKey);
    return reply(405);
  }catch{return reply(503)}
}
