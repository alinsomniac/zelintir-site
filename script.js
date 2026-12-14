document.addEventListener("DOMContentLoaded",()=>{const form=document.getElementById("inquiry-form");if(form){form.addEventListener("submit",event=>{event.preventDefault();const data=new FormData(form);const body=["Name: "+data.get("name"),"Practice: "+(data.get("practice")||"Not specified"),"Website: "+(data.get("website")||"Not provided"),"Project: "+data.get("scope"),"","Project details:",data.get("message")].join("\n");const subject="Project enquiry — "+data.get("name");const mailto="mailto:zelintir@gmail.com?subject="+encodeURIComponent(subject)+"&body="+encodeURIComponent(body);window.location.assign(mailto);});}const items=document.querySelectorAll(".reveal");if(!("IntersectionObserver" in window)){items.forEach(el=>el.classList.add("visible"));return;}const observer=new IntersectionObserver(entries=>{entries.forEach(entry=>{if(entry.isIntersecting){entry.target.classList.add("visible");observer.unobserve(entry.target);}});},{threshold:.12});items.forEach(el=>observer.observe(el));});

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
  {
    try{
      if(!sessionStorage.getItem("zelintir-intro-seen")){
        sessionStorage.setItem("zelintir-intro-seen","1");
        const intro=document.createElement("div");
        intro.className="studio-intro";
        intro.setAttribute("aria-hidden","true");
        intro.innerHTML='<div class="studio-intro-mark">ZELINTIR<span>®</span></div><div class="studio-intro-caption">INDEPENDENT DIGITAL STUDIO · FEZ, MOROCCO</div>';
        document.body.appendChild(intro);
        if(reduced){setTimeout(()=>intro.remove(),1100);}else{intro.addEventListener("animationend",e=>{if(e.target===intro)intro.remove();});}
      }
    }catch(e){}
  }
})();


/* Scroll-triggered editorial typography and shared-image navigation */
(()=>{
 const reduce=window.matchMedia("(prefers-reduced-motion: reduce)").matches;
 const headings=document.querySelectorAll("main h1,main h2,main h3");
 if(!reduce&&"IntersectionObserver"in window){
   const io=new IntersectionObserver(entries=>entries.forEach(entry=>{
     if(entry.isIntersecting){entry.target.classList.add("is-type-visible");io.unobserve(entry.target);}
   }),{threshold:0,rootMargin:"120px 0px 120px 0px"});
   headings.forEach((el,i)=>{el.classList.add("type-reveal");el.style.setProperty("--type-delay",Math.min(i*.045,.27)+"s");io.observe(el);});
 }else headings.forEach(el=>el.classList.add("is-type-visible"));

 // Morph the independent concept preview into the Atelier Nør opening image.
 document.querySelectorAll('.concept-feature a[href="/concept/"],.concept-feature a[href="concept/"]').forEach(link=>{
   link.addEventListener("click",()=>{
     const img=link.closest(".concept-feature")?.querySelector("img");
     if(img)img.style.viewTransitionName="concept-feature";
   });
 });
})();


/* Touch-friendly alternate image reveal for the visual direction gallery */
(()=>{
  const cards=document.querySelectorAll(".visual-grid-editorial .visual-card");
  if(!cards.length)return;
  cards.forEach(card=>{
    card.setAttribute("tabindex","0");
    card.setAttribute("role","button");
    card.setAttribute("aria-label",(card.querySelector("img")?.alt||"Architecture image")+" — show alternate view");
    card.setAttribute("aria-pressed","false");
    card.addEventListener("click",e=>{
      if(window.matchMedia("(hover:hover) and (pointer:fine)").matches)return;
      const active=card.classList.toggle("is-alt");
      card.setAttribute("aria-pressed",String(active));
    });
    card.addEventListener("keydown",e=>{
      if(e.key==="Enter"||e.key===" "){e.preventDefault();const active=card.classList.toggle("is-alt");card.setAttribute("aria-pressed",String(active));}
      if(e.key==="Escape"){card.classList.remove("is-alt");card.setAttribute("aria-pressed","false");}
    });
  });
})();


/* Liquid displacement on alternate gallery images */
(()=>{
  const cards=[...document.querySelectorAll(".visual-grid-editorial .visual-card")];
  if(!cards.length||window.matchMedia("(prefers-reduced-motion: reduce)").matches)return;

  const svg=document.createElementNS("http://www.w3.org/2000/svg","svg");
  svg.setAttribute("aria-hidden","true");
  svg.setAttribute("width","0");
  svg.setAttribute("height","0");
  svg.style.cssText="position:absolute;width:0;height:0;overflow:hidden;pointer-events:none";
  svg.innerHTML='<filter id="zelintir-liquid-warp" x="-18%" y="-18%" width="136%" height="136%" color-interpolation-filters="sRGB"><feTurbulence type="fractalNoise" baseFrequency=".012 .024" numOctaves="2" seed="13" result="liquidNoise"/><feDisplacementMap in="SourceGraphic" in2="liquidNoise" scale="0" xChannelSelector="R" yChannelSelector="G"/></filter>';
  document.body.appendChild(svg);
  const displacement=svg.querySelector("feDisplacementMap");
  let frame=0;
  const animate=(from,to,duration)=>{
    cancelAnimationFrame(frame);
    const start=performance.now();
    const tick=now=>{
      const t=Math.min(1,(now-start)/duration);
      const eased=1-Math.pow(1-t,3);
      displacement.setAttribute("scale",(from+(to-from)*eased).toFixed(2));
      if(t<1)frame=requestAnimationFrame(tick);
    };
    frame=requestAnimationFrame(tick);
  };
  cards.forEach(card=>{
    card.addEventListener("pointerenter",e=>{
      if(e.pointerType==="touch")return;
      animate(34,0,980);
    });
    card.addEventListener("pointerleave",e=>{
      if(e.pointerType==="touch")return;
      animate(0,25,620);
    });
    card.addEventListener("click",()=>{
      if(window.matchMedia("(hover:hover) and (pointer:fine)").matches)return;
      animate( card.classList.contains("is-alt")?34:0, card.classList.contains("is-alt")?0:25, 850);
    });
  });
})();

/* Responsive editorial navigation */
(()=>{const toggle=document.querySelector(".menu-toggle"),nav=document.querySelector(".nav-links");if(!toggle||!nav)return;toggle.addEventListener("click",()=>{const open=nav.classList.toggle("is-open");toggle.setAttribute("aria-expanded",String(open));toggle.setAttribute("aria-label",open?"Close navigation":"Open navigation")});nav.querySelectorAll("a").forEach(a=>a.addEventListener("click",()=>{nav.classList.remove("is-open");toggle.setAttribute("aria-expanded","false");toggle.setAttribute("aria-label","Open navigation")}))})();


/* Scroll-linked assembly for the homepage hero */
(()=> {
 const hero=document.querySelector(".hero");
 if(!hero)return;
 const layers=[...hero.querySelectorAll(".hero-assembly .layer")];
 const progress=hero.querySelector(".hero-progress i");
 const reduced=window.matchMedia("(prefers-reduced-motion: reduce)").matches;
 let scheduled=false;
 const render=()=>{
   const travel=Math.max(1,hero.offsetHeight-window.innerHeight);
   const p=reduced?1:Math.max(0,Math.min(1,-hero.getBoundingClientRect().top/travel));
   if(progress)progress.style.width=(p*100)+"%";
   layers.forEach(layer=>{
     const from=Number(layer.dataset.from||0),to=Number(layer.dataset.to||1);
     let t=Math.max(0,Math.min(1,(p-from)/Math.max(.001,to-from)));
     t=t*t*(3-2*t);
     layer.style.opacity=String(t);
     layer.style.transform="translateY("+((1-t)*19)+"px) scale("+(0.985+t*.015)+")";
   });
 };
 const onScroll=()=>{
   if(scheduled)return;
   scheduled=true;
   requestAnimationFrame(()=>{render();scheduled=false;});
 };
 window.addEventListener("scroll",onScroll,{passive:true});
 window.addEventListener("resize",onScroll,{passive:true});
 render();
})();
