export function bindHorizontalRails(root,lang){
 const controller=new AbortController(),signal=controller.signal;
 const reduced=window.matchMedia('(prefers-reduced-motion: reduce)');
 const desk=root.querySelector('#desk-rail');
 root.querySelectorAll('[data-desk-step]').forEach(button=>button.addEventListener('click',()=>{
  desk?.scrollBy({left:Number(button.dataset.deskStep)*desk.clientWidth*(lang==='he'?-1:1),behavior:reduced.matches?'instant':'smooth'});
 },{signal}));
 const rail=root.querySelector('#organisation-rail');
 if(!rail)return ()=>controller.abort();
 const toggle=root.querySelector('#organisation-motion');
 let paused=reduced.matches,hover=false,visible=false,frame=0,last=0,direction=1,distance=0;
 const update=()=>{toggle.textContent=paused?(lang==='he'?'הפעלת גלילה':'Play scrolling'):(lang==='he'?'השהיית גלילה':'Pause scrolling');toggle.setAttribute('aria-pressed',String(paused));};
 update();
 toggle.addEventListener('click',()=>{paused=!paused;update();},{signal});
 reduced.addEventListener('change',()=>{if(reduced.matches){paused=true;update();}},{signal});
 rail.addEventListener('pointerenter',()=>hover=true,{signal});
 rail.addEventListener('pointerleave',()=>hover=false,{signal});
 for(const event of ['pointerdown','wheel','keydown','focusin'])rail.addEventListener(event,()=>{paused=true;update();},{signal,passive:true});
 root.querySelectorAll('[data-org-step]').forEach(button=>button.addEventListener('click',()=>{paused=true;update();rail.scrollBy({left:Number(button.dataset.orgStep)*Math.min(rail.clientWidth,360),behavior:reduced.matches?'instant':'smooth'});},{signal}));
 // Right-to-left rails count scrollLeft from 0 down to a negative number, so track the distance moved as a positive number.
 const rtl=getComputedStyle(rail).direction==='rtl',sign=rtl?-1:1;
 let max=0;const measure=()=>{max=rail.scrollWidth-rail.clientWidth;};measure();
 const resize=new ResizeObserver(measure);resize.observe(rail);
 function tick(time){
  frame=0;
  const elapsed=last?Math.min(time-last,50):0;last=time;
  if(!paused&&!hover&&!document.hidden&&!document.querySelector('dialog[open]')&&max>0){
   distance+=elapsed*.025;const step=Math.floor(distance);
   if(step){distance-=step;const pos=Math.abs(rail.scrollLeft)+direction*step;rail.scrollLeft=sign*Math.max(0,Math.min(max,pos));if(pos>=max-1)direction=-1;else if(pos<=0)direction=1;}
  }
  if(visible)frame=requestAnimationFrame(tick);
 }
 // Run the animation only while the rail is on screen.
 const observer=new IntersectionObserver(entries=>{visible=entries[0].isIntersecting;if(visible&&!frame){last=0;frame=requestAnimationFrame(tick);}});
 observer.observe(rail);
 return ()=>{controller.abort();observer.disconnect();resize.disconnect();cancelAnimationFrame(frame);};
}
