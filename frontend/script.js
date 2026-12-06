const toast = document.getElementById("toast");
let toastTimer;
function notify(message) {
  toast.textContent = message;
  toast.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove("show"), 2600);
}
const menuToggle = document.getElementById("menuToggle");
const topNav = document.getElementById("topNav");
menuToggle.addEventListener("click", () => {
  const open = topNav.classList.toggle("open");
  menuToggle.setAttribute("aria-expanded", String(open));
  menuToggle.setAttribute("aria-label", open ? "Close navigation" : "Open navigation");
});
topNav.querySelectorAll("a").forEach(link => link.addEventListener("click", () => {
  topNav.classList.remove("open");
  menuToggle.setAttribute("aria-expanded", "false");
}));
document.querySelectorAll(".download-photo").forEach(button => {
  button.addEventListener("click", () => notify(`${button.dataset.photo} is a demo item. Connect your photo storage to enable downloads.`));
});
document.getElementById("downloadAll").addEventListener("click", () => {
  notify("Demo gallery selected. Connect the backend to download all delivered photos.");
});
document.getElementById("payButton").addEventListener("click", () => {
  notify("Payment gateway is not connected yet. This button is ready for integration.");
});
document.getElementById("logoutBtn").addEventListener("click", () => {
  notify("Demo logout. Authentication will be connected in the backend phase.");
});
document.querySelectorAll('a[href^="#"]').forEach(link => {
  link.addEventListener("click", event => {
    const target = document.querySelector(link.getAttribute("href"));
    if (target) {
      event.preventDefault();
      target.scrollIntoView({ behavior: "smooth", block: "start" });
    } else if (["#account", "#orders", "#support"].includes(link.getAttribute("href"))) {
      event.preventDefault();
      notify("This section will be built in the next development stage.");
    }
  });
});