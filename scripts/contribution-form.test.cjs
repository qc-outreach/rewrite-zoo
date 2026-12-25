'use strict';
// Exercise the production form handlers offline, with a fake DOM and a stub upload service.
const test=require('node:test'), assert=require('node:assert/strict'), vm=require('node:vm');
const read=name=>require('node:fs').readFileSync(require.resolve('../'+name),'utf8');
const endpoint='https://storage.invalid/zoo-files';
test('Local attachments stay private until explicit upload, then only failed files retry',async()=>{
  const nodes=new Map(), requests=[], downloads=[], fields={title:{},body:{}};
  const element=()=>({
    children:[],value:'',classList:{remove(){}},addEventListener(){},setAttribute(){},querySelectorAll:()=>[],
    append(...children){this.children.push(...children)},replaceChildren(){this.children=[]},
    click(){downloads.push(this)}
  });
  const $=selector=>{
    if(!nodes.has(selector))nodes.set(selector,element());
    return nodes.get(selector);
  };
  const form=Object.assign($('.suggest'),{isConnected:true,action:'https://example.invalid/issues/new',
    reportValidity:()=>true,elements:{namedItem:k=>fields[k]}});
  const el={}, context=vm.createContext({el,$,document:{createElement:element},esc:String,ext:String,
    REPO:'https://example.invalid',Blob,TextEncoder,crypto,btoa,URLSearchParams,AbortController,
    URL:class extends URL{static createObjectURL(blob){return blob}},
    setTimeout:()=>0,clearTimeout(){},
    async fetch(url,options){
      const id=options.headers['X-Zoo-Upload'];
      requests.push({url,id,options});
      return Response.json({id},{status:requests.length===2?503:201});
    }
  });
  vm.runInContext(read('contribution-files.js').replace(/const endpoint='[^']*'/,"const endpoint='"+endpoint+"'"),context);
  vm.runInContext(read('research.js')+"\ncontributePage('proof')",context);
  assert.match(el.innerHTML,/<button[^>]*type="button"[^>]*id="upload-files"/);
  $('#kind').value='proof';$('#subject').value='Clifford';$('#change').value='See attached.';
  const picker=$('#local-files'),upload=$('#upload-files'),git=$('#github-draft'),email=$('#email-draft');
  const pdf=new File(['%PDF-1.6\n%%EOF'],'figure.pdf'),note=new File(['Notes α'],'notes.md');
  picker.files=[pdf];picker.onchange();
  $('#file-drop').ondrop({preventDefault(){},dataTransfer:{files:[note]}});
  assert.equal($('#attached-files').children.length,2);
  assert.equal(upload.hidden,false);assert.equal(git.disabled,true);
  function submit(submitter){
    let allowed=true;
    form.onsubmit({submitter,preventDefault(){allowed=false}});
    return allowed;
  }
  async function click(button){
    assert.ok(!button.disabled);
    button.onclick();
    for(let i=0;i<20&&upload.disabled;i++)await new Promise(resolve=>setImmediate(resolve));
    assert.equal(upload.disabled,false);
  }
  assert.equal(submit(null),false);
  await click(email);
  assert.equal(requests.length,0);assert.equal(downloads.length,1);
  assert.match(downloads[0].download,/\.eml$/);
  const eml=await downloads[0].href.text();
  for(const file of [pdf,note])assert.ok(eml.includes(Buffer.from(await file.arrayBuffer()).toString('base64')));
  await click(upload);
  assert.deepEqual(requests.map(r=>r.url),[endpoint+'?ext=pdf',endpoint+'?ext=md']);
  assert.equal(git.disabled,true);assert.equal(submit(git),false);assert.equal(fields.body.value,undefined);
  await click(upload);
  assert.deepEqual(requests.map(r=>r.options.body.name),['figure.pdf','notes.md','notes.md']);
  assert.ok(requests.every(r=>r.options.method==='POST'&&r.options.credentials==='omit'));
  const [a,b,retry]=requests;
  assert.equal(b.id,retry.id);assert.notEqual(a.id,b.id);
  assert.equal(upload.hidden,true);assert.equal(git.disabled,false);
  assert.equal(submit(git),true);
  assert.equal(fields.title.value,'[Proof or derivation] Clifford');
  const expected=['See attached.','','Figures and notes',...[a,b].map(r=>'- <'+endpoint+'?file='+r.id+'>')].join('\n');
  assert.equal(fields.body.value,expected);
  assert.equal(submit(git),true);assert.equal(fields.body.value,expected);assert.equal(requests.length,3);
});
