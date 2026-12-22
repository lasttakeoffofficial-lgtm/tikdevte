// ==== À RÉGLER ICI ====
const PROPRIETAIRE = "lasttakeoffofficial-lgtm"; // pseudo GitHub
const DEPOT = "tikdevte";                        // dépôt qui contient le site et les versions
// Colle ici le lien VirusTotal ET la version analysée. Tant que c'est vide, rien ne s'affiche.
// Quand une nouvelle version sort, l'ancien lien se cache tout seul : refais l'analyse.
const VIRUSTOTAL = { lien: "https://www.virustotal.com/gui/file/e96d81e69b88d27c8107878efcd97ccff3511a8756f508f745e3457f57ef9e9e", version: "v1.21.0" };
// ======================

document.documentElement.classList.add("js");
const $ = id => document.getElementById(id);
$("annee").textContent = new Date().getFullYear();

// ---- Dernière version sur GitHub (si GitHub ne répond pas, les liens de secours restent en place)
fetch(`https://api.github.com/repos/${PROPRIETAIRE}/${DEPOT}/releases/latest`)
  .then(r => (r.ok ? r.json() : Promise.reject(r.status)))
  .then(version => {
    const exe = (version.assets || []).find(a => a.name.toLowerCase().endsWith(".exe"));
    if (!exe) return;
    $("telecharger").href = $("telecharger-tel").href = exe.browser_download_url;
    $("version").textContent = `Version ${version.tag_name.replace(/^v/, "")} · ${Math.round(exe.size / 1048576)} Mo · Windows 10 et 11 · gratuit, avec pass Pro en option`;
    $("nom-fichier").textContent = exe.name;
    if (/^sha256:[0-9a-f]{64}$/.test(exe.digest || "")) {
      $("sha").textContent = exe.digest.slice(7).toUpperCase(); // même écriture que PowerShell
      $("commande").textContent = `Get-FileHash "$HOME\\Downloads\\${exe.name}"`;
      $("empreinte").hidden = false;
      $("empreinte-secours").hidden = true;
    }
    if (VIRUSTOTAL.lien.startsWith("https://www.virustotal.com/") && VIRUSTOTAL.version === version.tag_name) {
      $("virustotal-lien").href = VIRUSTOTAL.lien;
      $("virustotal").hidden = false;
    }
  })
  .catch(() => {});

// ---- Menu du téléphone
const menu = $("menu"), boutonMenu = $("menu-bouton");
function ouvrirMenu(oui) {
  menu.classList.toggle("ouvert", oui);
  boutonMenu.setAttribute("aria-expanded", oui);
  boutonMenu.textContent = oui ? "Fermer" : "Menu";
}
boutonMenu.addEventListener("click", () => ouvrirMenu(!menu.classList.contains("ouvert")));
menu.addEventListener("click", e => { if (e.target.closest("a")) ouvrirMenu(false); });
document.addEventListener("click", e => { if (!e.target.closest(".entete")) ouvrirMenu(false); });
document.addEventListener("keydown", e => {
  if (e.key === "Escape" && menu.classList.contains("ouvert")) { ouvrirMenu(false); boutonMenu.focus(); }
});

// ---- Sur téléphone ou tablette : envoyer le lien au lieu de télécharger
const tablette = /Macintosh/.test(navigator.userAgent) && navigator.maxTouchPoints > 1;
if (/Android|iPhone|iPad|iPod/i.test(navigator.userAgent) || tablette) document.documentElement.classList.add("sur-tel");
$("partager").addEventListener("click", async () => {
  const lien = $("lien-secours").value, info = $("partage-info");
  if (navigator.share) {
    try { await navigator.share({ title: "tikDevTE", text: "tikDevTE, à installer sur mon PC Windows", url: lien }); return; }
    catch (e) { if (e.name === "AbortError") return; } // partage fermé par l'utilisateur
  }
  try {
    await navigator.clipboard.writeText(lien);
    info.textContent = "Lien copié. Colle-le dans un message ou un e-mail que tu ouvriras sur ton PC.";
  } catch {
    $("lien-secours").hidden = false;
    $("lien-secours").focus();
    $("lien-secours").select();
    info.textContent = "Copie ce lien, puis ouvre-le sur ton PC.";
  }
});

// ---- Démo : une petite boucle de 14 secondes
const doux = matchMedia("(prefers-reduced-motion: reduce)");
const DEPART = { likes: 7420, pieces: { "Captain Biscuit": 320, "Lune Rousse": 180, "Citron Vert": 75 } };
const FIXE = { likes: 7420, pieces: { "Captain Biscuit": 320, "Lune Rousse": 180, "Citron Vert": 225 } };
const lignes = Object.fromEntries([...$("rangs").children].map(l => [l.children[2].textContent, l]));
let etat, temps = 0, minuteur = 0, enPause = false, visible = true;

const choisir = nom => ["s-alerte", "s-top", "s-but"].forEach(id => $(id).classList.toggle("active", id === nom));

function classement(anime) {
  const avant = new Map(Object.values(lignes).map(l => [l, l.getBoundingClientRect().top]));
  Object.entries(etat.pieces).sort((a, b) => b[1] - a[1]).forEach(([nom, n], i) => {
    lignes[nom].children[0].textContent = i + 1;
    lignes[nom].children[3].textContent = `${n} 🪙`;
    $("rangs").append(lignes[nom]);
  });
  if (!anime) return;
  for (const [l, y] of avant) { // chaque ligne glisse vers sa nouvelle place
    const d = y - l.getBoundingClientRect().top;
    if (d) l.animate([{ transform: `translateY(${d}px)` }, { transform: "none" }], { duration: 650, easing: "cubic-bezier(.2,.8,.2,1)" });
  }
}
function likes(n) {
  etat.likes = n;
  $("likes").textContent = n.toLocaleString("fr-FR");
  $("barre").style.transform = `scaleX(${n / 10000})`;
  $("pourcent").textContent = `${Math.round(n / 100)} %`;
}
function coeur() {
  const c = document.createElement("i");
  c.textContent = ["❤️", "💖", "💗", "💜"][Math.floor(Math.random() * 4)];
  c.style.setProperty("--x", `${Math.round(Math.random() * -70)}px`);
  c.addEventListener("animationend", () => c.remove());
  $("coeurs").append(c);
}
function remettre(modele) {
  etat = { likes: modele.likes, pieces: { ...modele.pieces } };
  likes(modele.likes);
  classement(false);
}
const alerte = suite => { $("alerte").className = `w-carte w-alerte ${suite}`; };

// Une étape toutes les 500 ms
function etape() {
  const t = temps++ % 28;
  if (t === 0) { remettre(DEPART); alerte("cache"); choisir("s-but"); }
  if (t >= 1 && t <= 6) { coeur(); likes(etat.likes + 45); }
  if (t === 8) { $("combo").textContent = 1; alerte("entre"); choisir("s-alerte"); }
  if (t >= 9 && t <= 12) $("combo").textContent = t - 7;
  if (t === 14) { etat.pieces["Citron Vert"] += 150; classement(true); choisir("s-top"); } // 5 Doughnut à 30 pièces
  if (t === 18) alerte("cache");
  if (t === 20) choisir("s-but");
  if (t >= 20 && t <= 25) { coeur(); likes(etat.likes + 30); }
}
function regler() {
  clearInterval(minuteur);
  $("pause").hidden = doux.matches;
  if (doux.matches) { // animations réduites : une image fixe
    $("coeurs").replaceChildren();
    remettre(FIXE); $("combo").textContent = 5; alerte(""); choisir("s-alerte");
    return;
  }
  const arret = enPause || !visible || document.hidden;
  for (const a of document.getAnimations()) {
    if (!$("live").contains(a.effect?.target)) continue;
    if (arret && a.playState === "running") a.pause();
    if (!arret && a.playState === "paused") a.play();
  }
  if (!arret) minuteur = setInterval(etape, 500);
}
$("pause").addEventListener("click", () => {
  enPause = !enPause;
  $("pause").textContent = enPause ? "Relancer" : "Mettre en pause";
  regler();
});
doux.addEventListener("change", () => { temps = 0; regler(); });
document.addEventListener("visibilitychange", regler);
new IntersectionObserver(([e]) => { visible = e.isIntersecting; regler(); }).observe($("live"));
remettre(FIXE);
choisir("s-alerte");
regler();
