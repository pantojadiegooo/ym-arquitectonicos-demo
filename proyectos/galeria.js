(()=>{
 const one=sel=>document.querySelector(sel);
 const all=sel=>Array.from(document.querySelectorAll(sel));
 const feature=one('.feature'), featured=one('.site-photo img');
 const cards=all('.proof-card'),byId=new Map(cards.map(c=>[Number(c.dataset.pic),c]));
 const pairs=JSON.parse(feature.dataset.pairs);
 const phases=all('.phase button'),[prev,next]=all('.project-nav button');
 const filters=all('.filters button');
 const title=card=>card.querySelector('h3').textContent;
 const motion=matchMedia('(prefers-reduced-motion:reduce)');
 const fade=el=>{if(!motion.matches)el.animate([{opacity:.86},{opacity:1}],{duration:240,easing:'ease-out'})};
 let current=0, phase=0,activePhotos=cards;
 function updateFeature(index,step){
   current=(index+pairs.length)%pairs.length;
   phase=step;
   const card=byId.get(pairs[current][phase]);
   one('#featured-title').textContent=title(byId.get(pairs[current][0]));
   one('#phase-label').textContent=phase?'En obra':'Resultado';
   phases.forEach(el=>el.setAttribute('aria-pressed',Number(el.dataset.step)===phase));
   one('#work-at').textContent=String(current+1).padStart(2,'0');
   one('.project-nav .meter').style.setProperty('--progress',(current+1)*100/pairs.length+'%');
   featured.src=card.href;
   featured.alt=card.dataset.caption;
   featured.onload=()=>fade(featured);
 }
 prev.onclick=()=>updateFeature(current-1,phase);
 next.onclick=()=>updateFeature(current+1,phase);
 phases.forEach(btn=>btn.onclick=()=>updateFeature(current,Number(btn.dataset.step)));
 feature.addEventListener('keydown',e=>{
   if(!['ArrowLeft','ArrowRight'].includes(e.key))return;
   e.preventDefault();
   if(e.target.closest('.phase')){
     const i=e.key==='ArrowLeft'?0:1;
     phases[i].focus();phases[i].click();
   }else updateFeature(current+(e.key==='ArrowLeft'?-1:1),phase);
 });
 swipe(feature,d=>updateFeature(current+d,phase));
 function selectFilter(btn){
    filters.forEach(el=>el.setAttribute('aria-pressed',el===btn));
    const kind=btn.textContent;
    activePhotos=cards.filter(card=>{
      const show=kind==='Todas'||kind===card.dataset.type||(kind==='En obra'&&card.dataset.building==='1');
      card.hidden=!show;
      return show;
    });
    activePhotos.forEach((c,i)=>{
      c.dataset.shape=activePhotos.length%2&&i===activePhotos.length-1?'single':['wide','narrow','narrow','wide','even','even'][i%6];
    });
    one('#photo-status').textContent=kind+' · '+activePhotos.length+' fotografías';
 }
 filters.forEach(btn=>btn.onclick=()=>selectFilter(btn));
 selectFilter(filters[0]);
 const viewer=one('#work-view'),main=one('.large-photo img'),film=one('.film');
 let sequence=[],pos=0,source;
 function show(i){
    pos=(i+sequence.length)%sequence.length;
    const card=sequence[pos];
    main.src=card.href;
    main.alt=card.dataset.caption;
    one('#photo-title').textContent=title(card);
    one('.legend p').textContent=card.dataset.caption;
    one('#view-count').textContent=(pos+1)+' de '+sequence.length;
    Array.from(film.children).forEach((btn,n)=>btn.setAttribute('aria-pressed',pos===n));
    const active=film.children[pos];
    film.scrollLeft=active.offsetLeft-film.offsetLeft+active.clientWidth/2-film.clientWidth/2;
    fade(main);
 }
 function openView(list,card,trigger){
    sequence=list;source=trigger;
    film.replaceChildren(...list.map((item,i)=>{
       const btn=document.createElement('button');
       btn.setAttribute('aria-label','Mostrar '+title(item));
       const thumb=document.createElement('img');
       thumb.alt='';thumb.src=item.href.replace(/\.webp$/,'-mini.webp');
       btn.append(thumb);btn.onclick=()=>show(i);
       return btn;
    }));
    viewer.showModal();
    viewer.scrollTop=0;
    show(list.indexOf(card));
    one('#dismiss').focus({preventScroll:true});
 }
 cards.forEach(card=>card.onclick=e=>{
    if(e.metaKey||e.ctrlKey||e.altKey||e.shiftKey)return;
    e.preventDefault();openView(activePhotos,card,card);
 });
 one('.enlarge').onclick=e=>openView(pairs.flat().map(n=>byId.get(n)),byId.get(pairs[current][phase]),e.currentTarget);
 one('#back-photo').onclick=()=>show(pos-1);
 one('#forward-photo').onclick=()=>show(pos+1);
 one('#dismiss').onclick=()=>viewer.close();
 viewer.onclose=()=>source?.focus({preventScroll:true});
 viewer.addEventListener('keydown',e=>{
    if(!['ArrowLeft','ArrowRight'].includes(e.key))return;
    e.preventDefault();show(pos+(e.key==='ArrowLeft'?-1:1));
    if(film.contains(e.target))film.children[pos].focus({preventScroll:true});
 });
 viewer.onclick=e=>{
    if(e.target!==viewer)return;
    const b=viewer.getBoundingClientRect();
    if(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom)viewer.close();
 };
 swipe(main,d=>show(pos+d));
})();
