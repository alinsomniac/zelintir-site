(() => {
const toggle=document.querySelector(".menu-toggle"),menu=document.querySelector(".menu");
toggle.addEventListener("click",()=>{const open=menu.classList.toggle("open");toggle.setAttribute("aria-expanded",String(open));});
menu.querySelectorAll("a").forEach(a=>a.addEventListener("click",()=>{menu.classList.remove("open");toggle.setAttribute("aria-expanded","false");}));

const targets=document.querySelectorAll(".intro-body,.work-heading,.project,.interlude,.principle-main,.contact h2,.contact>a");
targets.forEach(el=>el.classList.add("reveal"));
if("IntersectionObserver"in window){const io=new IntersectionObserver(entries=>entries.forEach(entry=>{if(entry.isIntersecting){entry.target.classList.add("visible");io.unobserve(entry.target);}}),{threshold:.12});targets.forEach(el=>io.observe(el));}else{targets.forEach(el=>el.classList.add("visible"));}
})();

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


/* Zelintir signature motion — cursor aura, parallax, magnetic imagery, one-time intro */
(()=>{
  const fine=window.matchMedia("(hover:hover) and (pointer:fine)").matches;
  const reduced=window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // A soft pool of lime light follows the custom cursor with a little inertia.
  if(fine&&!reduced){
    const cursor=document.querySelector(".nor-cursor");
    if(cursor&&!cursor.querySelector(".cursor-aura")){
      const aura=document.createElement("span");
      aura.className="cursor-aura";
      cursor.prepend(aura);
      let x=-200,y=-200,ax=-200,ay=-200,frame=0;
      document.addEventListener("pointermove",e=>{
        x=e.clientX;y=e.clientY;
        if(!frame) frame=requestAnimationFrame(function drift(){
          ax+=(x-ax)*.11;ay+=(y-ay)*.11;
          aura.style.transform=`translate3d(${ax}px,${ay}px,0) translate(-50%,-50%)`;
          if(Math.abs(x-ax)+Math.abs(y-ay)>.35) frame=requestAnimationFrame(drift);
          else frame=0;
        });
      },{passive:true});
    }
  }

  // Scroll parallax: independent image layers move only a few pixels.
  const parallax=document.querySelectorAll(".hero-image,.visual-card img,.visual-wide img,.concept-feature-image img,.project-visual img,.project-hero>img,.gallery img,.interlude img");
  if(parallax.length&&!reduced){
    let scheduled=false;
    const update=()=>{
      const vh=window.innerHeight||800;
      parallax.forEach(el=>{
        const r=el.getBoundingClientRect();
        if(r.bottom<0||r.top>vh)return;
        const progress=(r.top+r.height*.5-vh*.5)/vh;
        el.style.setProperty("--scroll-depth",(-progress*(fine?13:7)).toFixed(2)+"px");
      });
      scheduled=false;
    };
    const onScroll=()=>{if(!scheduled){scheduled=true;requestAnimationFrame(update);}};
    window.addEventListener("scroll",onScroll,{passive:true});
    window.addEventListener("resize",onScroll,{passive:true});
    update();
  }

  // Magnetic image cards: restrained 3–4px movement, never affecting layout.
  if(fine&&!reduced){
    document.querySelectorAll(".visual-card,.concept-feature-image,.project-visual,.gallery figure").forEach(card=>{
      card.addEventListener("pointermove",e=>{
        const r=card.getBoundingClientRect();
        const mx=((e.clientX-r.left)/r.width-.5)*7;
        const my=((e.clientY-r.top)/r.height-.5)*7;
        card.style.setProperty("--mag-x",mx.toFixed(2)+"px");
        card.style.setProperty("--mag-y",my.toFixed(2)+"px");
        const img=card.querySelector("img");
        if(img){
          img.style.setProperty("--image-x",(-mx*.65).toFixed(2)+"px");
          img.style.setProperty("--image-y",(-my*.65).toFixed(2)+"px");
        }
      },{passive:true});
      card.addEventListener("pointerleave",()=>{
        card.style.setProperty("--mag-x","0px");
        card.style.setProperty("--mag-y","0px");
        const img=card.querySelector("img");
        if(img){img.style.setProperty("--image-x","0px");img.style.setProperty("--image-y","0px");}
      });
    });
  }

  // Short wordmark reveal once per browser tab session.
  if(!reduced){
    try{
      if(!sessionStorage.getItem("zelintir-intro-seen")){
        sessionStorage.setItem("zelintir-intro-seen","1");
        const intro=document.createElement("div");
        intro.className="studio-intro";
        intro.setAttribute("aria-hidden","true");
        intro.innerHTML='<div class="studio-intro-mark">ZELINTIR<span>®</span></div><div class="studio-intro-caption">INDEPENDENT DIGITAL STUDIO · FEZ, MOROCCO</div>';
        document.body.appendChild(intro);
        intro.addEventListener("animationend",e=>{if(e.target===intro)intro.remove();});
      }
    }catch(e){}
  }
})();


/* Cross-document project transitions, return-image matching and type reveals */
(()=>{
 const links=[...document.querySelectorAll(".project-visual")];
 // Match the clicked project image with the hero image on its case-study page.
 links.forEach(link=>link.addEventListener("click",()=>{
   const img=link.querySelector("img");
   if(img)img.style.viewTransitionName="project-visual";
 }));
 // When returning from a case study, match its hero image to the corresponding card.
 try{
   const returnTo=sessionStorage.getItem("nor-return-project");
   if(returnTo){
     const target=links.find(link=>link.getAttribute("href")===returnTo);
     const img=target?.querySelector("img");
     if(img)img.style.viewTransitionName="project-visual";
     sessionStorage.removeItem("nor-return-project");
   }
 }catch(e){}
 // Match the Zelintir concept preview to the Atelier Nør hero.
 const conceptHero=document.querySelector(".hero-image img");
 if(conceptHero)conceptHero.style.viewTransitionName="concept-feature";
 const reduce=window.matchMedia("(prefers-reduced-motion: reduce)").matches;
 const headings=document.querySelectorAll("main h1,main h2,main h3");
 if(!reduce&&"IntersectionObserver"in window){
   const io=new IntersectionObserver(entries=>entries.forEach(entry=>{
     if(entry.isIntersecting){entry.target.classList.add("is-type-visible");io.unobserve(entry.target);}
   }),{threshold:0,rootMargin:"120px 0px 120px 0px"});
   headings.forEach((el,i)=>{el.classList.add("type-reveal");el.style.setProperty("--type-delay",Math.min(i*.045,.27)+"s");io.observe(el);});
 }else headings.forEach(el=>el.classList.add("is-type-visible"));
})();
