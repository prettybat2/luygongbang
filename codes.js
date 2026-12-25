(() => {
  'use strict';
  const $ = id => document.getElementById(id);
  const examples={qrcode:'https://luygongbang.com',isbn:'9780306406157',ean13:'5901234123457',code128:'LUY-2026-001'};
  const hints={qrcode:'한글도 입력할 수 있습니다. 웹 주소는 https://까지 넣어 주세요.',isbn:'발급받은 ISBN-13을 입력하세요. 하이픈과 공백은 자동으로 제외합니다.',ean13:'13자리 상품 번호를 입력하세요. 마지막 검증 숫자도 확인합니다.',code128:'영문·숫자·기호를 80자 이내로 입력하세요. 한글은 QR코드를 사용하세요.'};
  let svgText='',timer;
  function invalidate(){svgText='';$('png').disabled=$('svg').disabled=true;$('canvas').hidden=true;$('empty').hidden=false;$('status').textContent='입력 내용을 변경했습니다. 다시 만들어 주세요.';$('error').textContent='';}
  function options(){const kind=$('kind').value;let text=$('content').value;if(!text.trim())throw Error('코드에 담을 내용을 입력해 주세요.');
    if(kind==='ean13'||kind==='isbn'){text=text.replace(/[\s-]/g,'');if(!/^\d{13}$/.test(text))throw Error('하이픈을 제외한 숫자 13자리를 입력해 주세요.');if(kind==='isbn'&&!/^(978|979)/.test(text))throw Error('ISBN-13은 978 또는 979로 시작해야 합니다.');const sum=[...text.slice(0,12)].reduce((s,n,i)=>s+Number(n)*(i%2?3:1),0);if((10-sum%10)%10!==Number(text[12]))throw Error('마지막 검증 숫자가 맞지 않습니다. 발급받은 번호를 다시 확인해 주세요.');}
    if(kind==='code128'&&(!/^[\x20-\x7e]+$/.test(text)||text.length>80))throw Error('Code 128에는 영문·숫자·기호만 80자 이내로 입력해 주세요.');
    if(kind==='qrcode'&&new TextEncoder().encode(text).length>1200)throw Error('내용이 너무 깁니다. 한글 약 400자 또는 영문 1,200바이트 이내로 줄여 주세요.');
    const o={bcid:kind==='isbn'?'ean13':kind,text,scale:Number($('scale').value),barcolor:$('ink').value,backgroundcolor:'FFFFFF',paddingwidth:12,paddingheight:8};
    if(kind==='qrcode'){o.eclevel=$('level').value;o.paddingwidth=o.paddingheight=8;}else{const h=Number($('height').value);if(!Number.isFinite(h)||h<15||h>60)throw Error('막대 높이를 15~60mm 사이로 입력해 주세요.');o.height=h;o.includetext=$('show-text').checked;o.textcolor=$('ink').value;o.textxalign='center';}
    return o;
  }
  function make(){clearTimeout(timer);try{const o=options();const candidate=bwipjs.toSVG({...o});bwipjs.toCanvas($('canvas'),{...o});svgText=candidate;$('canvas').hidden=false;$('empty').hidden=true;$('png').disabled=$('svg').disabled=false;$('error').textContent='';$('status').textContent=`완성 · PNG ${$('canvas').width} × ${$('canvas').height}px · 흰 여백 포함`;}catch(e){invalidate();$('error').textContent=e.message&& !e.message.startsWith('bwipp.')?e.message:'이 내용으로 코드를 만들 수 없습니다. 글자 수와 번호 형식을 확인해 주세요.';$('status').textContent='내용을 확인해 주세요.';}}
  function save(blob,ext){if(!blob)return;const url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download=`luy-${$('kind').value}.${ext}`;a.click();setTimeout(()=>URL.revokeObjectURL(url),10000);}
  $('kind').addEventListener('change',()=>{const k=$('kind').value;$('content').value=examples[k];$('hint').textContent=hints[k];$('content-label').textContent=k==='qrcode'?'주소 또는 텍스트':k==='code128'?'영문·숫자·기호':'발급받은 번호';$('qr-options').hidden=k!=='qrcode';$('bar-options').hidden=k==='qrcode';make();});
  for(const id of ['content','ink','scale','level','height','show-text'])$(id).addEventListener('input',()=>{invalidate();clearTimeout(timer);timer=setTimeout(make,400);});
  $('make').addEventListener('click',make);$('png').addEventListener('click',()=>{if(svgText)$('canvas').toBlob(b=>save(b,'png'));});$('svg').addEventListener('click',()=>{if(svgText)save(new Blob([svgText],{type:'image/svg+xml;charset=utf-8'}),'svg');});make();
})();
