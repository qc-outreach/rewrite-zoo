'use strict';
// Only a public function URL belongs here. Credentials stay on the server.
const zooContributions=(()=>{
  const endpoint='https://afcxtxnwtdtzpfjdztvp.supabase.co/functions/v1/zoo-files';
  const email='sarah.li@uva.nl';
  const formats=new Map(Object.entries({pdf:'application/pdf',png:'image/png',jpg:'image/jpeg',
    jpeg:'image/jpeg',webp:'image/webp',gif:'image/gif',txt:'text/plain',md:'text/markdown',tex:'text/plain'}));
  const extension=file=>file.name.split('.').pop().toLowerCase();
  const size=bytes=>bytes<1048576?Math.ceil(bytes/1024)+' KB':(bytes/1048576).toFixed(1)+' MB';
  const help=endpoint?'Only “Upload files for GitHub” sends files to storage. Email drafts are created on your device.':
    'Email drafts include the files. For GitHub, add a link or attach files in the issue editor.';
  function check(file,items){
    if(!file.name.includes('.')||!formats.has(extension(file)))return 'Choose a PDF, PNG, JPEG, GIF, WebP, TXT, MD or TeX file.';
    if(!file.size)return 'This file is empty.';
    if(file.size>5*1048576)return 'Choose a file up to 5 MB.';
    if(items.some(i=>i.file.name===file.name&&i.file.size===file.size&&i.file.lastModified===file.lastModified))return 'Already attached.';
    if(items.length>=5||items.reduce((sum,i)=>sum+i.file.size,file.size)>10*1048576)return 'Up to 5 files and 10 MB in total.';
    return '';
  }
  function mailURL(title,body){
    const subject=('[Rewrite Zoo] '+title).replace(/[\r\n]/g,' ');
    return 'mailto:'+email+'?subject='+encodeURIComponent(subject)+'&body='+encodeURIComponent(body.replace(/\r?\n/g,'\r\n'));
  }
  function download(blob,name){
    const link=document.createElement('a');
    link.href=URL.createObjectURL(blob);
    link.download=name;
    link.click();
    setTimeout(()=>URL.revokeObjectURL(link.href),60000);
  }
  async function upload(item){
    const abort=new AbortController();
    const timeout=setTimeout(()=>abort.abort(),60000);
    try{
      const response=await fetch(endpoint+'?ext='+extension(item.file),{
        method:'POST',body:item.file,headers:{'Content-Type':'application/octet-stream','X-Zoo-Upload':item.id},
        referrerPolicy:'no-referrer',credentials:'omit',redirect:'error',signal:abort.signal
      });
      if(!response.ok)throw Error(response.status===429?'Upload limit reached. Try later or use an email draft.':
        response.status===415?'This file does not match its format.':'Could not upload this file. Retry or use an email draft.');
      const result=await response.json();
      if(result.id!==item.id)throw Error('Could not verify the file link. Please retry.');
      item.url=endpoint+'?file='+item.id;
    }finally{clearTimeout(timeout)}
  }
  function attach(form,reset){
    const drop=$('#file-drop'), input=$('#local-files'), list=$('#attached-files'), notice=$('#file-notice');
    const git=$('#github-draft'), mail=$('#email-draft'), instructions=$('#file-help');
    const items=[], uploadButton=$('#upload-files');
    let busy=false;
    const pending=()=>items.some(item=>!item.url);
    function refresh(){
      list.replaceChildren();
      for(const item of items){
        const row=document.createElement('div'), label=document.createElement('span');
        row.className='attached-file';
        label.textContent=item.file.name+' · '+size(item.file.size);
        label.dir='auto';
        const remove=document.createElement('button');
        remove.type='button';
        remove.className='textbtn';
        remove.textContent='Remove';
        remove.disabled=busy;
        remove.setAttribute('aria-label','Remove '+item.file.name);
        remove.onclick=()=>{
          items.splice(items.indexOf(item),1);
          reset();
          notice.textContent=item.url?'Link removed from the draft. The uploaded file is still available.':'';
          refresh();
          drop.focus();
        };
        row.append(label);
        if(item.url){
          const link=document.createElement('a');
          link.href=item.url;
          link.textContent='File link';
          link.target='_blank';
          link.rel='noopener noreferrer';
          row.append(link);
        }
        row.append(remove);
        list.append(row);
      }
      input.disabled=drop.disabled=mail.disabled=uploadButton.disabled=busy;
      uploadButton.hidden=!endpoint||!pending();
      git.hidden=!uploadButton.hidden;
      git.disabled=busy||git.hidden;
      uploadButton.textContent=busy?'Please wait…':'Upload files for GitHub';
      git.textContent=!endpoint&&pending()?'Open GitHub without files':'Review on GitHub';
      mail.textContent=items.length?'Download email draft (.eml)':'Draft email';
      instructions.textContent=!items.length?help:
        (pending()?(endpoint?'Anyone with a Supabase link can download the file, even before you post. Email Sarah to remove it.':
          'For GitHub, attach the files in the issue editor.'):
          'Your GitHub draft will include the uploaded links.')+' The email draft includes the original files.';
    }
    function addFiles(files){
      if(busy)return;
      const errors=[];
      for(const file of files){
        const reason=check(file,items);
        if(reason)errors.push(file.name+' — '+reason);
        else items.push({file,id:crypto.randomUUID(),url:null});
      }
      reset();
      refresh();
      notice.textContent=errors.join(' ');
    }
    drop.onclick=()=>input.click();
    input.onchange=()=>{addFiles(input.files);input.value=''};
    drop.ondragover=event=>{event.preventDefault();drop.classList.add('over')};
    drop.ondragleave=()=>drop.classList.remove('over');
    drop.ondrop=event=>{
      event.preventDefault();
      drop.classList.remove('over');
      addFiles(event.dataTransfer.files);
    };
    form.addEventListener('drop',event=>{
      if(event.dataTransfer?.files.length&&!drop.contains(event.target)){
        event.preventDefault();
        addFiles(event.dataTransfer.files);
      }
    });
    async function prepare(){
      if(busy||!endpoint||!pending())return;
      busy=true;
      refresh();
      try{
        for(const item of items){
          if(item.url)continue;
          if(!form.isConnected)break;
          notice.textContent='Uploading '+item.file.name+'…';
          await upload(item);
        }
        notice.textContent='Links added. Review your draft on GitHub when you’re ready.';
      }catch(err){
        notice.textContent=err.name==='AbortError'?'Upload timed out. Retry or use an email draft.':
          (err instanceof TypeError?'Upload unavailable. Retry or use an email draft.':err.message);
      }finally{busy=false;refresh()}
    }
    async function saveMail(title,body){
      if(busy)return;
      busy=true;
      refresh();
      try{
        download(await makeDraftEmail('[Rewrite Zoo] '+title,body,items.map(i=>i.file)),'Rewrite-Zoo-contribution.eml');
        notice.textContent='Open the .eml in a compatible mail app and review it before sending. If it opens read-only, use “Edit as new” or forward it to '+email+'.';
      }catch{
        notice.textContent='Could not create the draft. Email '+email+' and attach the files directly.';
      }finally{busy=false;refresh()}
    }
    // A deliberate click is required. Enter in a text field must never upload a file.
    uploadButton.onclick=()=>{if(form.reportValidity())prepare()};
    return {
      get count(){return items.length},
      get urls(){return items.map(item=>item.url).filter(Boolean)},
      get needsUpload(){return endpoint&&pending()},
      get busy(){return busy},
      saveMail
    };
  }
  async function makeDraftEmail(subject,body,files){
    const utf8=new TextEncoder(), boundary='=_RewriteZoo_'+crypto.randomUUID();
    const clean=s=>s.replace(/[\u0000-\u001f\u007f-\u009f\u2028-\u202e\u2066-\u2069\ud800-\udfff]/gu,' ').trim();
    const base64=bytes=>btoa(String.fromCharCode(...bytes));
    // Each encoded word stays below 75 characters, even for four-byte code points.
    const title=(clean(subject)||'Rewrite Zoo').match(/.{1,10}/gu)
      .map(s=>'=?UTF-8?B?'+base64(utf8.encode(s))+'?=').join('\r\n ');
    const lines=['X-Unsent: 1','To: '+email,'Subject: '+title,'MIME-Version: 1.0',
      'Content-Type: multipart/mixed;\r\n boundary="'+boundary+'"',''];
    function part(headers,bytes){
      lines.push('--'+boundary,...headers,'Content-Transfer-Encoding: base64','');
      // 57 bytes encode to one 76-character MIME line. Bound the spread argument count.
      for(let i=0;i<bytes.length;i+=57*256)
        lines.push(...base64(bytes.subarray(i,i+57*256)).match(/.{1,76}/g));
    }
    part(['Content-Type: text/plain; charset=UTF-8'],utf8.encode(body.replace(/\r\n?|\n/g,'\r\n')));
    for(const file of files){
      const name=clean(file.name).replace(/[\\/:*?"<>|]/g,'_').replace(/^\.+/,'')||'attachment';
      const type=formats.get(name.split('.').pop().toLowerCase())||'application/octet-stream';
      // RFC 2231 continuations preserve Unicode names without interpolating raw header text.
      const chunks=["UTF-8''"];
      for(const c of name){
        const escaped=encodeURIComponent(c).replace(/['()*]/g,x=>'%'+x.charCodeAt(0).toString(16));
        if(chunks[chunks.length-1].length+escaped.length>54)chunks.push('');
        chunks[chunks.length-1]+=escaped;
      }
      const params=chunks.map((s,i)=>' filename*'+(chunks.length===1?'':i+'*')+'='+s);
      part(['Content-Type: '+type,'Content-Disposition: attachment;\r\n'+params.join(';\r\n')],
        new Uint8Array(await file.arrayBuffer()));
    }
    lines.push('--'+boundary+'--','');
    return new Blob([lines.join('\r\n')],{type:'message/rfc822'});
  }
  return {attach,check,email,help,mailURL,makeDraftEmail};
})();
