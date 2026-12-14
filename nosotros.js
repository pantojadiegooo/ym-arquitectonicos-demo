(()=>{
 const frame=document.querySelector('.facade'),slider=frame.querySelector('input');
 const tags=frame.querySelectorAll('.compare-tags span');
 function reveal(){
   const value=slider.valueAsNumber;
   frame.style.setProperty('--reveal',value+'%');
   slider.setAttribute('aria-valuetext',value+' % antes, '+(100-value)+' % después');
   tags[0].style.opacity=value*frame.clientWidth/100>tags[0].offsetWidth+26?1:0;
   tags[1].style.opacity=(100-value)*frame.clientWidth/100>tags[1].offsetWidth+26?1:0;
 }
 function fit(){
   frame.style.setProperty('--fit',Math.max(frame.clientWidth/1296,frame.clientHeight/780));
   reveal();
 }
 slider.addEventListener('input',reveal);
 new ResizeObserver(fit).observe(frame);
 window.addEventListener('pageshow',fit);
 fit();

 const area=document.querySelector('.review-window');
 const cards=[...area.querySelectorAll('.opinion')],marks=area.querySelectorAll('.review-meter i');
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');
 let index=0,paused=reduced.matches,visible=false,timer;
 area.querySelectorAll('.avatar img').forEach(img=>{
   const display=()=>{if(img.naturalWidth)img.classList.add('ready')};
   img.addEventListener('load',display);
   display();
 });
 function schedule(){
   clearTimeout(timer);
   if(visible&&!paused&&!document.hidden)timer=setTimeout(()=>show(1),7800);
 }
 function show(step){
   index=(index+step+cards.length)%cards.length;
   cards.forEach((card,i)=>{
     card.setAttribute('aria-hidden',i!==index);
     marks[i].classList.toggle('current',i===index);
   });
   schedule();
 }
 swipe(area,show);
 area.addEventListener('keydown',e=>{
   if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();show(e.key==='ArrowRight'?1:-1)}
   if(e.key===' '){e.preventDefault();paused=!paused;schedule()}
 });
 reduced.addEventListener('change',()=>{paused=reduced.matches;schedule()});
 document.addEventListener('visibilitychange',schedule);
 new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;schedule()},{threshold:.25}).observe(area);
 show(0);
})();
