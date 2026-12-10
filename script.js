document.addEventListener("DOMContentLoaded",()=>{const form=document.getElementById("inquiry-form");if(form){form.addEventListener("submit",event=>{event.preventDefault();const data=new FormData(form);const body=["Name: "+data.get("name"),"Practice: "+(data.get("practice")||"Not specified"),"Website: "+(data.get("website")||"Not provided"),"Project: "+data.get("scope"),"","Project details:",data.get("message")].join("\n");const subject="Project enquiry — "+data.get("name");window.location.href="mailto:zelintir@gmail.com?subject="+encodeURIComponent(subject)+"&body="+encodeURIComponent(body);});}const items=document.querySelectorAll(".reveal");if(!("IntersectionObserver" in window)){items.forEach(el=>el.classList.add("visible"));return;}const observer=new IntersectionObserver(entries=>{entries.forEach(entry=>{if(entry.isIntersecting){entry.target.classList.add("visible");observer.unobserve(entry.target);}});},{threshold:.12});items.forEach(el=>observer.observe(el));});

/* Zelintir custom cursor — shared lime halo, desktop only */
(()=> {
  if(!window.matchMedia("(hover: hover) and (pointer: fine)").matches || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const cursor=document.createElement("div");
  cursor.className="nor-cursor";
  cursor.innerHTML='<span class="nor-cursor-dot"></span><span class="nor-cursor-ring"></span>';
  document.body.appendChild(cursor);
  const dot=cursor.querySelector(".nor-cursor-dot");
  const ring=cursor.querySelector(".nor-cursor-ring");
  let x=-100,y=-100,rx=-100,ry=-100,raf=0;
  const move=e=>{x=e.clientX;y=e.clientY;dot.style.transform=`translate3d(${x}px,${y}px,0) translate(-50%,-50%)`;if(!raf)raf=requestAnimationFrame(function follow(){rx+=(x-rx)*.19;ry+=(y-ry)*.19;ring.style.transform=`translate3d(${rx}px,${ry}px,0) translate(-50%,-50%)`;if(Math.abs(x-rx)+Math.abs(y-ry)>.2)raf=requestAnimationFrame(follow);else raf=0;});};
  document.addEventListener("pointermove",move,{passive:true});
  document.addEventListener("pointerdown",()=>cursor.classList.add("is-down"));
  document.addEventListener("pointerup",()=>cursor.classList.remove("is-down"));
  const interactive="a,button,[role='button'],.visual-card,.hero-image,.concept-feature-image";
  document.addEventListener("pointerover",e=>{if(e.target.closest(interactive))cursor.classList.add("is-hover");});
  document.addEventListener("pointerout",e=>{if(e.target.closest(interactive))cursor.classList.remove("is-hover");});
  document.addEventListener("mouseleave",()=>cursor.classList.add("is-hidden"));
  document.addEventListener("mouseenter",()=>cursor.classList.remove("is-hidden"));
})();


/* Subtle lime particle trail — follows the pointer without obscuring content */
(()=>{
  if(!window.matchMedia("(hover: hover) and (pointer: fine)").matches || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  let lastX=-999,lastY=-999,active=0;
  document.addEventListener("pointermove",e=>{
    const dx=e.clientX-lastX,dy=e.clientY-lastY;
    if(Math.hypot(dx,dy)<13 || active>=22) return;
    lastX=e.clientX;lastY=e.clientY;active++;
    const p=document.createElement("i");p.className="cursor-spark";
    p.style.left=e.clientX+"px";p.style.top=e.clientY+"px";
    p.style.setProperty("--spark-x",(Math.random()*34-17).toFixed(1)+"px");
    p.style.setProperty("--spark-y",(Math.random()*-38-8).toFixed(1)+"px");
    p.style.setProperty("--spark-size",(2+Math.random()*3).toFixed(1)+"px");
    document.body.appendChild(p);
    p.addEventListener("animationend",()=>{p.remove();active=Math.max(0,active-1);},{once:true});
  },{passive:true});
})();
