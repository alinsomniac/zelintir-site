(() => {
const toggle=document.querySelector(".menu-toggle"),menu=document.querySelector(".menu");
toggle.addEventListener("click",()=>{const open=menu.classList.toggle("open");toggle.setAttribute("aria-expanded",String(open));});
menu.querySelectorAll("a").forEach(a=>a.addEventListener("click",()=>{menu.classList.remove("open");toggle.setAttribute("aria-expanded","false");}));
// Assign the shared transition name only to the card the visitor actually opens.
document.querySelectorAll(".project-visual").forEach(link=>{
  link.addEventListener("click",()=>{
    if(!("startViewTransition" in document)) return;
    const image=link.querySelector("img");
    if(image) image.style.viewTransitionName="project-visual";
  });
});
const targets=document.querySelectorAll(".intro-body,.work-heading,.project,.interlude,.principle-main,.contact h2,.contact>a");
targets.forEach(el=>el.classList.add("reveal"));
if("IntersectionObserver"in window){const io=new IntersectionObserver(entries=>entries.forEach(entry=>{if(entry.isIntersecting){entry.target.classList.add("visible");io.unobserve(entry.target);}}),{threshold:.12});targets.forEach(el=>io.observe(el));}else{targets.forEach(el=>el.classList.add("visible"));}
})();