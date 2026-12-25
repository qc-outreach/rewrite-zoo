'use strict';
// Run with node --test scripts/contribution-files.test.cjs (Node 22.12+). No network.
const test=require('node:test'), assert=require('node:assert/strict');
const {handle}=require('../supabase/functions/zoo-files/handler.mjs');
const source=require('node:fs').readFileSync(require.resolve('../contribution-files.js'),'utf8');
const mail=require('node:vm').runInNewContext(source+';zooContributions',{Blob,TextEncoder,crypto,btoa});
const origin='https://qc-outreach.github.io', url='https://example.invalid/zoo-files';
const key=crypto.subtle.generateKey({name:'HMAC',hash:'SHA-256'},false,['sign']);
function fixture(){
  const rows=new Map(), objects=new Map();
  const db={
    writes:0, storage:{
      getBucket:()=>({data:{public:!!db.public}}),
      from:()=>({
        exists:k=>({data:objects.has(k)}), download:k=>({data:objects.get(k)}),
        upload(k,bytes,opts){
          db.writes++;
          if(db.fail||opts.upsert!==false||objects.has(k))return {error:true};
          objects.set(k,new Blob([bytes]));return {};
        }
      })
    },
    rpc(name,{file_id:id,file_ext:ext,file_digest:digest,file_client:tag}){
      if(name!=='reserve_zoo_file'||!/[a-f0-9]{64}/.test(tag))return {error:true};
      if(db.limited)return {data:'limited'};
      const row=rows.get(id);
      if(row)return {data:row.state!=='revoked'&&row.ext===ext&&row.digest===digest?'retry':'conflict'};
      rows.set(id,{id,ext,digest,state:'pending'});return {data:'new'};
    },
    from(){
      let patch;
      const filters=[], find=()=>[...rows.values()].find(r=>filters.every(f=>f(r)));
      return {
        update(v){patch=v;return this}, select(){return this},
        eq(k,v){filters.push(r=>r[k]===v);return this}, neq(k,v){filters.push(r=>r[k]!==v);return this},
        maybeSingle:()=>({data:find()}), single(){const r=find();return {data:r&&Object.assign(r,patch)}}
      };
    }
  };
  const id=crypto.randomUUID();
  const post=(ext='txt',body='Note',extra={})=>handle(new Request(url+'?ext='+ext,{method:'POST',body,
    headers:{origin,'X-Zoo-Upload':id,'Content-Type':'application/octet-stream','Content-Length':String(Buffer.byteLength(body)),...extra}}),db,key);
  const get=()=>handle(new Request(url+'?file='+id),db,key);
  return {db,rows,id,post,get};
}
test('Only the Zoo origin can preflight and submit from a browser',async()=>{
  const r=await handle(new Request(url,{method:'OPTIONS',headers:{origin}}));
  assert.equal(r.status,204);assert.equal(r.headers.get('access-control-allow-origin'),origin);
  assert.match(r.headers.get('access-control-allow-headers'),/x-zoo-upload/i);
  assert.equal((await fixture().post('md','abc',{origin:'https://example.org'})).status,403);
});
// Minimal signature fixtures exercise the upload filter, not file decoders.
const signatures={pdf:'%PDF-1.6\n%%EOF',png:'\x89PNG\r\n\x1a\n0000IHDRIEND0000',gif:'GIF89a;',
  jpg:'\xff\xd8\xff\xff\xd9',jpeg:'\xff\xd8\xff\xff\xd9',webp:'RIFF0000WEBP',txt:'text',tex:'$x$',md:'# Notes'};
for(const [ext,signature] of Object.entries(signatures))test('Round trip '+ext,async()=>{
  const {post,id,get}=fixture(), bytes=Buffer.from(signature,'latin1');
  const sent=await post(ext,bytes);assert.equal(sent.status,201);assert.deepEqual(await sent.json(),{id});
  const file=await get();assert.equal(file.status,200);
  assert.match(file.headers.get('content-disposition'),/^attachment;/);
  assert.equal(file.headers.get('x-content-type-options'),'nosniff');
  assert.deepEqual(Buffer.from(await file.arrayBuffer()),bytes);
});
test('Reject invalid uploads before writing, and respect quota',async()=>{
  const {post,db}=fixture();
  for(const [ext,body] of [['pdf','text'],['txt','a\0b'],['html','abc'],['md',Uint8Array.of(255)]])
    assert.equal((await post(ext,body)).status,415);
  for(const length of ['0','2','5242881'])assert.equal((await post('txt','abc',{'Content-Length':length})).status,413);
  assert.equal((await post('txt','abc',{'X-Zoo-Upload':'bad'})).status,400);
  db.limited=true;assert.equal((await post()).status,429);assert.equal(db.writes,0);
});
test('Failed uploads stay private, retries never overwrite, revoked links stay dead',async()=>{
  const {db,rows,id,post,get}=fixture();
  db.public=true;assert.equal((await post()).status,503);assert.equal(db.writes,0);
  db.public=false;db.fail=true;assert.equal((await post()).status,503);assert.equal((await get()).status,404);
  db.fail=false;assert.equal((await post()).status,201);assert.equal((await post()).ok,true);
  assert.equal((await post('txt','Edit')).status,409);assert.equal(await (await get()).text(),'Note');
  rows.get(id).state='revoked';assert.equal((await get()).status,404);assert.equal((await post()).status,409);
  assert.equal(db.writes,2);
});
test('Email URLs and local MIME drafts preserve Unicode and isolate headers',async()=>{
  const title='α + β\r\nBcc: other@example.org',body='Diagram & note\n图 #1';
  const link=new URL(mail.mailURL(title,body));
  assert.equal(link.pathname,mail.email);assert.equal(link.searchParams.size,2);
  assert.doesNotMatch(link.searchParams.get('subject'),/[\r\n]/);
  assert.equal(link.searchParams.get('body'),'Diagram & note\r\n图 #1');
  const bytes=Buffer.from([0,2,255,1]), file=new File([bytes],'图.pdf');
  assert.equal(mail.check(file,[]),'');assert.ok(mail.check(file,[{file}]));
  const draft=await mail.makeDraftEmail(title,body,[file]), text=await draft.text();
  assert.equal(draft.type,'message/rfc822');assert.ok(text.startsWith('X-Unsent: 1\r\nTo: '+mail.email+'\r\n'));
  assert.doesNotMatch(text,/^Bcc:/im);assert.match(text,/filename\*=UTF-8''%E5%9B%BE\.pdf/);
  assert.ok(text.includes(bytes.toString('base64')));assert.ok(text.includes(Buffer.from(link.searchParams.get('body')).toString('base64')));
});
test('Uploads without a length header are bounded while reading',async()=>{
  for(const [length,expected] of [[0,413],[3,201],[5242881,413]]){
    const {db,id}=fixture();
    const res=await handle(new Request(url+'?ext=txt',{method:'POST',body:'x'.repeat(length),
      headers:{origin,'X-Zoo-Upload':id,'Content-Type':'application/octet-stream'}}),db,key);
    assert.equal(res.status,expected);
    assert.equal(db.writes,expected===201?1:0);
  }
});
