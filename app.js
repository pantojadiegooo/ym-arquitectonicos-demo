const productsMenu = document.querySelector('.nav-products');
document.addEventListener('click', (event) => {
  if (productsMenu.open && !productsMenu.contains(event.target)) productsMenu.open = false;
});
productsMenu.addEventListener('keydown', (event) => {
  if (event.key === 'Escape' && productsMenu.open) {
    productsMenu.open = false;
    productsMenu.querySelector('summary').focus();
  }
});

const gallery = Array.from(document.querySelectorAll('[data-gallery-image]'));
const viewer = document.querySelector('#visor');
if (viewer && typeof viewer.showModal === 'function') {
  const image = viewer.querySelector('#viewer-image');
  const caption = viewer.querySelector('#visor-caption');
  const count = viewer.querySelector('#viewer-count');
  const previous = viewer.querySelector('#prev-photo');
  const next = viewer.querySelector('#next-photo');
  const close = viewer.querySelector('#close-viewer');
  let current = 0;
  let opener;

  function showPhoto(index) {
    current = Math.max(0, Math.min(index, gallery.length - 1));
    const anchor = gallery[current];
    const label = anchor.getAttribute('aria-label');
    image.alt = label;
    image.src = anchor.href;
    caption.textContent = label.split(' · ')[0];
    count.textContent = `${current + 1} de ${gallery.length}`;
    previous.disabled = current === 0;
    next.disabled = current === gallery.length - 1;
  }

  gallery.forEach((anchor, index) => {
    anchor.addEventListener('click', (event) => {
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      opener = anchor;
      showPhoto(index);
      viewer.showModal();
      close.focus();
    });
  });
  previous.addEventListener('click', () => showPhoto(current - 1));
  next.addEventListener('click', () => showPhoto(current + 1));
  close.addEventListener('click', () => viewer.close());
  viewer.addEventListener('click', (event) => {
    if (event.target === viewer) viewer.close();
  });
  viewer.addEventListener('keydown', (event) => {
    if (event.key === 'ArrowLeft') showPhoto(current - 1);
    if (event.key === 'ArrowRight') showPhoto(current + 1);
  });
  viewer.addEventListener('close', () => opener?.focus());
}

const $=s=>document.querySelector(s);
const menu=$('#menu');
function menuState(open){
  $('#mainnav').classList.toggle('open',open);
  menu.setAttribute('aria-expanded',open);
  if (!open) productsMenu.open=false;
}
menu.onclick=()=>menuState(menu.getAttribute('aria-expanded')==='false');
document.addEventListener('click',e=>{
  if (!e.target.closest('.mast')||e.target.closest('a')) menuState(false);
  if (!e.target.closest('.spot')) document.querySelectorAll('.spot').forEach(s=>s.setAttribute('aria-expanded','false'));
});
document.addEventListener('keydown',e=>{
  if(e.key==='Escape'){
    if($('#mainnav.open')){menuState(false);menu.focus()}
    document.querySelectorAll('.spot').forEach(s=>s.setAttribute('aria-expanded','false'));
  }
});
function swipe(el,fn){
  let start;
  el.addEventListener('touchstart',e=>{start=e.touches.length===1?e.touches[0]:null},{passive:true});
  el.addEventListener('touchend',e=>{
    if(!start)return;
    const dx=e.changedTouches[0].clientX-start.clientX, dy=e.changedTouches[0].clientY-start.clientY;
    if(Math.abs(dx)>Math.max(45,Math.abs(dy)*1.5))fn(dx>0?-1:1);
    start=null;
  });
}
if(viewer){
  swipe($('#viewer-image'),d=>$(d>0?'#next-photo':'#prev-photo').click());
  const cover=$('.detail-photo');
  if(cover)cover.onclick=()=>gallery.find(a=>a.getAttribute('href')===cover.dataset.img)?.click();
}
const compare=$('#compare');
if(compare){
  const choices=[...compare.querySelectorAll('select')],templates=compare.querySelectorAll('template');
  function render(){
    choices.forEach(el=>el.nextElementSibling.replaceChildren(templates[el.selectedIndex].content.cloneNode(true)));
    const rows=choices.map(el=>el.nextElementSibling.querySelectorAll("dl>div")); rows[0].forEach((r,i)=>{if(r.innerText!==rows[1][i].innerText){r.classList.add("diff");rows[1][i].classList.add("diff")}});
  }
  choices[1].selectedIndex=1;
  choices.forEach((el,i)=>el.onchange=()=>{
    if(choices[1-i].value===el.value)choices[1-i].selectedIndex=(el.selectedIndex+1)%templates.length;
    render();
  });
  $('#open-comparison').onclick=()=>{render();compare.showModal()};
  compare.querySelector('button').onclick=()=>compare.close();
}
if($('.stage')){
  const slides=[...document.querySelectorAll('.slide')];
  let active=0;
  function locate(){
    const scene=slides[active].querySelector('.scene'),img=scene.querySelector('img');
    if(!img.naturalWidth)return;
    const w=scene.clientWidth,h=scene.clientHeight,k=Math.max(w/img.naturalWidth,h/img.naturalHeight);
    scene.querySelectorAll('.spot').forEach(btn=>{
      const x=(w-k*img.naturalWidth)*.5+btn.dataset.x*k*img.naturalWidth;
      const y=(h-k*img.naturalHeight)*.46+btn.dataset.y*k*img.naturalHeight;
      btn.style.left=x+'px';btn.style.top=y+'px';
      btn.hidden=(y<55||x<30||x>w-25||y>h*(matchMedia('(max-width:760px)').matches?.61:.91));
    });
  }
  document.querySelectorAll('.spot').forEach(btn=>{
    btn.dataset.x=parseFloat(btn.style.left)/100;
    btn.dataset.y=parseFloat(btn.style.top)/100;
    btn.onclick=()=>{
      const open=btn.getAttribute('aria-expanded')==='true';
      document.querySelectorAll('.spot').forEach(s=>s.setAttribute('aria-expanded','false'));
      btn.setAttribute('aria-expanded',!open);
    };
  });
  slides.forEach(a=>a.querySelector('img').addEventListener('load',locate));
  new ResizeObserver(locate).observe($('.stage'));
  function step(dir){
    slides[active].hidden=true;
    active=(active+dir+slides.length)%slides.length;
    slides[active].hidden=false;
    slides[active].querySelector('img').loading='eager';
    $('#position').textContent=String(active+1).padStart(2,'0');
    $('.meter').style.setProperty('--progress',(active+1)*100/slides.length+'%');
    locate();
  }
  $('#next').onclick=()=>step(1);
  $('#prev').onclick=()=>step(-1);
  swipe($('.stage'),step);
  $('.stage').onkeydown=e=>{if(e.key==='ArrowRight')step(1);if(e.key==='ArrowLeft')step(-1)};
  $('#expand').onclick=()=>{
    const photo=slides[active].querySelector('img');
    $('#full img').src=photo.src;$('#full img').alt=photo.alt;$('#full').showModal();
  };
  $('#full').onclick=()=>$('#full').close();
  const toggles=[...document.querySelectorAll('.toggle button')];
  toggles.forEach((btn,i)=>btn.onclick=()=>{
    toggles.forEach(b=>b.setAttribute('aria-pressed',btn===b));
    $('.product-grid').classList.toggle('list',i===1);
  });
}
const contactToggle=$('#reach');
function quickContact(open){
  if(open) menuState(false);
  contactToggle.setAttribute('aria-expanded',String(open));
  $('#methods').hidden=!open;
}
contactToggle.onclick=()=>quickContact($('#methods').hidden);
document.addEventListener('click',e=>{
  if(!e.target.closest('.reach')||e.target.closest('a'))quickContact(false)
});
document.addEventListener('focusin',e=>{
  if(!e.target.closest('.reach'))quickContact(false)
});
document.addEventListener('keydown',e=>{
  if(e.key==='Escape'&&!$('#methods').hidden){quickContact(false);contactToggle.focus()}
});
if($('.showcase')){
  const works=[...document.querySelectorAll('.work')], picks=[...document.querySelectorAll('.work-picker button')];
  let index=0;
  function showWork(i){
    index=(i+works.length)%works.length;
    works.forEach((w,n)=>{w.hidden=n!==index;picks[n].setAttribute('aria-pressed',String(n===index))});
  }
  picks.forEach((p,i)=>p.onclick=()=>showWork(i));
  swipe($('.showcase'),d=>showWork(index+d));
  $('.work-picker').onkeydown=e=>{
    if(['ArrowRight','ArrowLeft'].includes(e.key)){e.preventDefault();showWork(index+(e.key==='ArrowRight'?1:-1));picks[index].focus()}
  };
}
const projectForm=$('.request-form');
if(projectForm){
  const form=projectForm, f=form.elements, product=f.producto, model=f.modelo;
  const key='ym-brief-v1';
  const query=new URLSearchParams(location.search);
  const initial=Object.fromEntries(query);
  if(form.id==='detailed'&&location.hash==='#continuar'){
    try{
      Object.assign(initial,JSON.parse(sessionStorage.getItem(key)||'{}'));
      sessionStorage.removeItem(key);
    }catch{}
  }
  for(const el of f){
    if(el.name&&typeof initial[el.name]==='string'&&!['nombre','correo','telefono','detalles'].includes(el.name)){
      el.value=initial[el.name].slice(0,el.maxLength>0?el.maxLength:100);
      if(el.tagName==='SELECT'&&el.selectedIndex<0)el.selectedIndex=0;
    }
  }
  function modelsForProduct(){
    const opt=product.selectedOptions[0];
    const items=(opt.dataset.models||'').split('|').filter(Boolean);
    $('#nombres').replaceChildren(...items.map(n=>new Option(n,n)));
    model.placeholder=items.length?'Ej. '+items[0]:'Por definir';
    f.medidas.placeholder=product.selectedIndex===1||product.selectedIndex===2?'Ej. 3 m de largo × 1 m de alto':product.selectedIndex===5?'Ej. 4 m de frente × 3 m de fondo':'Ej. 1.5 m de ancho × 2 m de alto';
  }
  product.addEventListener('change',()=>{model.value='';modelsForProduct()});
  modelsForProduct();
  if(form.id==='starter'){
    form.onsubmit=e=>{
      e.preventDefault();
      try{
        sessionStorage.setItem(key,JSON.stringify(Object.fromEntries(new FormData(form))));
        location.assign('./contacto/#continuar');
      }catch{
        location.assign('./contacto/?'+new URLSearchParams(new FormData(form)));
      }
    };
  }else{
    const message=$('#summary'),note=$('#notice'),review=$('#review'),preview=$('.proof img');
    const names={producto:'Producto',modelo:'Modelo',espacio:'Espacio',zona:'Zona',medidas:'Medidas',plazo:'Plazo',cantidad:'Piezas o tramos',servicio:'Servicio',detalles:'Detalles',nombre:'Nombre',telefono:'Teléfono',correo:'Correo'};
    function refresh(){
      const lines=[];
      for (const [name,raw] of new FormData(form)){
        const value=raw.trim();
        if(value)lines.push(names[name]+': '+value);
      }
      const phone=f.telefono.value.trim();
      f.telefono.setCustomValidity(phone&&(!/^[+()0-9. -]+$/.test(phone)||phone.replace(/\D/g,'').length<7)?'Escribe un número de teléfono con lada.':'');
      message.textContent=lines.length?'Hola, YM. Me gustaría cotizar este proyecto.\n\n'+lines.join('\n'):'Selecciona un producto para comenzar.';
      note.textContent='';
      const data=product.selectedOptions[0].dataset;
      const match=(data.models||'').split('|').findIndex(n=>n&&n.toLowerCase()===model.value.trim().toLowerCase());
      const image=(data.photos||'').split('|')[match]||data.image;
      preview.hidden=!image;
      if(image&&preview.getAttribute('src')!==image)preview.src=image;
    }
    form.addEventListener('input',refresh);
    form.addEventListener('change',refresh);
    window.addEventListener('pageshow',refresh);
    refresh();
    function valid(){refresh();return form.reportValidity()}
    form.onsubmit=e=>{
      e.preventDefault();refresh();review.focus({preventScroll:true});review.scrollIntoView({block:'start'});
    };
    $('#revise').onclick=()=>{product.focus({preventScroll:true});form.scrollIntoView({block:'start'})};
    $('#copy').onclick=async()=>{
      if(!valid())return;
      try{await navigator.clipboard.writeText(message.textContent);note.textContent='Resumen copiado.'}
      catch{const r=document.createRange();r.selectNodeContents(message);const selection=window.getSelection();selection.removeAllRanges();selection.addRange(r);note.textContent='Resumen seleccionado. Usa la opción Copiar de tu dispositivo.'}
    };
    $('#chat').onclick=()=>{
      if(valid())window.open('https://wa.me/525536571754?text='+encodeURIComponent(message.textContent),'_blank','noopener,noreferrer')
    };
    $('#sendmail').onclick=()=>{
      if(valid())location.href='mailto:ventas@ymbarandalesycanceles.com?subject='+encodeURIComponent('Solicitud de cotización · '+product.value)+'&body='+encodeURIComponent(message.textContent)
    };
  }
}
