document.querySelectorAll("img").forEach(img=>{img.addEventListener("error",()=>{img.style.opacity=".25";},{once:true});});

/* Atelier Nør custom cursor — desktop only, native cursor retained on touch */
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
  document.addEventListener("pointerover",e=>{if(e.target.closest("a,button,[role='button'],.project-visual"))cursor.classList.add("is-hover");});
  document.addEventListener("pointerout",e=>{if(e.target.closest("a,button,[role='button'],.project-visual"))cursor.classList.remove("is-hover");});
  document.addEventListener("mouseleave",()=>cursor.classList.add("is-hidden"));
  document.addEventListener("mouseenter",()=>cursor.classList.remove("is-hidden"));
})();
