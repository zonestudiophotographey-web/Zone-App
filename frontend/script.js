(() => {
"use strict";
const toast=document.getElementById("toast");let toastTimer;
function notify(message){toast.textContent=message;toast.classList.add("show");clearTimeout(toastTimer);toastTimer=setTimeout(()=>toast.classList.remove("show"),2600)}
const menuToggle=document.getElementById("menuToggle"),topNav=document.getElementById("topNav");
function closeMenu(){topNav.classList.remove("open");menuToggle.setAttribute("aria-expanded","false");menuToggle.setAttribute("aria-label","Open navigation");menuToggle.textContent="☰"}
const viewIds=["home","gallery","payments","orders","support","account"];
const hero=document.querySelector(".hero"),dashboard=document.getElementById("dashboard");
const intro=dashboard.querySelector(".section-intro"),stats=dashboard.querySelector(".stats-grid");
const contentGrid=dashboard.querySelector(".content-grid"),galleryPanel=document.querySelector(".gallery-panel");
const paymentPanel=document.querySelector(".payment-panel"),ordersPanel=document.getElementById("orders");
const supportPanel=document.getElementById("support"),accountPanel=document.getElementById("account");
function showView(id,updateHash=true){
 if(!viewIds.includes(id))id="home";
 const isHome=id==="home";
 hero.hidden=!isHome;intro.hidden=!isHome;stats.hidden=!isHome;
 dashboard.hidden=false;
 contentGrid.hidden=!(isHome||id==="gallery"||id==="payments");
 galleryPanel.hidden=!(isHome||id==="gallery");
 paymentPanel.hidden=!(isHome||id==="payments");
 contentGrid.classList.toggle("single-view",!isHome);
 ordersPanel.hidden=!(isHome||id==="orders");
 supportPanel.hidden=!(isHome||id==="support");
 accountPanel.hidden=!(isHome||id==="account");
 document.querySelectorAll("[data-view]").forEach(link=>{
  const active=link.dataset.view===id;
  link.classList.toggle("active",active);
  link.classList.toggle("selected",active);
  if(active)link.setAttribute("aria-current","page");else link.removeAttribute("aria-current");
 });
 closeMenu();
 if(updateHash)history.replaceState(null,"","#"+id);
 window.scrollTo({top:0,behavior:matchMedia("(prefers-reduced-motion: reduce)").matches?"auto":"smooth"});
}
menuToggle.addEventListener("click",()=>{const open=topNav.classList.toggle("open");menuToggle.setAttribute("aria-expanded",String(open));menuToggle.setAttribute("aria-label",open?"Close navigation":"Open navigation");menuToggle.textContent=open?"×":"☰"});
document.querySelectorAll("[data-view]").forEach(link=>link.addEventListener("click",event=>{event.preventDefault();showView(link.dataset.view)}));
document.querySelectorAll('a[href="#gallery"]:not([data-view])').forEach(link=>link.addEventListener("click",event=>{event.preventDefault();showView("gallery")}));
const search=document.getElementById("gallerySearch"),sort=document.getElementById("gallerySort"),grid=document.getElementById("photoGrid");
function filterGallery(){const query=search.value.trim().toLowerCase();const cards=[...grid.querySelectorAll(".photo-card")];cards.forEach(card=>card.hidden=!card.dataset.name.toLowerCase().includes(query));if(sort.value==="name")cards.sort((a,b)=>a.dataset.name.localeCompare(b.dataset.name));else cards.sort((a,b)=>[...grid.children].indexOf(a)-[...grid.children].indexOf(b));cards.forEach(card=>grid.appendChild(card));document.getElementById("photoCount").textContent=cards.filter(c=>!c.hidden).length}
search.addEventListener("input",filterGallery);sort.addEventListener("change",filterGallery);
const lightbox=document.getElementById("lightbox"),lightboxImage=document.getElementById("lightboxImage");
function closeLightbox(){lightbox.hidden=true;lightboxImage.src="";document.getElementById("lightboxClose").focus()}
grid.addEventListener("click",event=>{const button=event.target.closest(".photo-open");if(!button)return;lightboxImage.src=button.dataset.image;lightboxImage.alt=button.dataset.title;document.getElementById("lightboxTitle").textContent=button.dataset.title;lightbox.hidden=false;document.getElementById("lightboxClose").focus()});
document.getElementById("lightboxClose").addEventListener("click",closeLightbox);lightbox.addEventListener("click",event=>{if(event.target===lightbox)closeLightbox()});document.addEventListener("keydown",event=>{if(event.key==="Escape"){if(!lightbox.hidden)closeLightbox();else closeMenu()}});
if("serviceWorker" in navigator && location.protocol!=="file:"){window.addEventListener("load",()=>navigator.serviceWorker.register("./service-worker.js").catch(()=>{}))}
showView(location.hash.slice(1)||"home",false);
})();