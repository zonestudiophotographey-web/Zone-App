(() => {
"use strict";
const toast=document.getElementById("toast");let toastTimer;
function notify(message){toast.textContent=message;toast.classList.add("show");clearTimeout(toastTimer);toastTimer=setTimeout(()=>toast.classList.remove("show"),2600)}
const menuToggle=document.getElementById("menuToggle"),topNav=document.getElementById("topNav");
menuToggle.addEventListener("click",()=>{const open=topNav.classList.toggle("open");menuToggle.setAttribute("aria-expanded",String(open));menuToggle.setAttribute("aria-label",open?"Close navigation":"Open navigation");menuToggle.textContent=open?"×":"☰"});
function activateView(id){document.querySelectorAll("[data-view]").forEach(link=>link.classList.toggle("active",link.dataset.view===id));topNav.classList.remove("open");menuToggle.setAttribute("aria-expanded","false");menuToggle.textContent="☰"}
document.querySelectorAll("[data-view]").forEach(link=>link.addEventListener("click",event=>{const id=link.dataset.view;const target=document.getElementById(id==="home"?"home":id);if(target){event.preventDefault();activateView(id);target.scrollIntoView({behavior:matchMedia("(prefers-reduced-motion: reduce)").matches?"auto":"smooth",block:"start"});history.replaceState(null,"","#"+id)}}));
const search=document.getElementById("gallerySearch"),sort=document.getElementById("gallerySort"),grid=document.getElementById("photoGrid");
function filterGallery(){const query=search.value.trim().toLowerCase();const cards=[...grid.querySelectorAll(".photo-card")];cards.forEach(card=>card.hidden=!card.dataset.name.toLowerCase().includes(query));if(sort.value==="name")cards.sort((a,b)=>a.dataset.name.localeCompare(b.dataset.name));else cards.sort((a,b)=>[...grid.children].indexOf(a)-[...grid.children].indexOf(b));cards.forEach(card=>grid.appendChild(card));document.getElementById("photoCount").textContent=cards.filter(c=>!c.hidden).length}
search.addEventListener("input",filterGallery);sort.addEventListener("change",filterGallery);
const lightbox=document.getElementById("lightbox"),lightboxImage=document.getElementById("lightboxImage");
function closeLightbox(){lightbox.hidden=true;lightboxImage.src="";document.getElementById("lightboxClose").focus()}
grid.addEventListener("click",event=>{const button=event.target.closest(".photo-open");if(!button)return;lightboxImage.src=button.dataset.image;lightboxImage.alt=button.dataset.title;document.getElementById("lightboxTitle").textContent=button.dataset.title;lightbox.hidden=false;document.getElementById("lightboxClose").focus()});
document.getElementById("lightboxClose").addEventListener("click",closeLightbox);lightbox.addEventListener("click",event=>{if(event.target===lightbox)closeLightbox()});document.addEventListener("keydown",event=>{if(event.key==="Escape"&&!lightbox.hidden)closeLightbox()});
if("serviceWorker" in navigator && location.protocol!=="file:"){window.addEventListener("load",()=>navigator.serviceWorker.register("./service-worker.js").catch(()=>{}))}
})();