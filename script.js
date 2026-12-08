// Menu mobile
const burger = document.getElementById("burger");
const nav = document.getElementById("nav");
burger.addEventListener("click", () => {
  const open = nav.classList.toggle("open");
  burger.setAttribute("aria-expanded", open);
});
nav.querySelectorAll("a").forEach((a) =>
  a.addEventListener("click", () => {
    nav.classList.remove("open");
    burger.setAttribute("aria-expanded", "false");
  }),
);

// Ombre du header au scroll
const header = document.getElementById("header");
window.addEventListener("scroll", () => {
  header.classList.toggle("scrolled", window.scrollY > 10);
});

// Mode sombre / clair (mémorisé si possible)
const root = document.documentElement;
const toggle = document.getElementById("themeToggle");
try {
  const saved = localStorage.getItem("neo-theme");
  if (saved) root.setAttribute("data-theme", saved);
} catch (e) {}
function syncIcon() {
  toggle.textContent = root.getAttribute("data-theme") === "dark" ? "☀" : "☾";
}
syncIcon();
toggle.addEventListener("click", () => {
  const next = root.getAttribute("data-theme") === "dark" ? "light" : "dark";
  root.setAttribute("data-theme", next);
  try {
    localStorage.setItem("neo-theme", next);
  } catch (e) {}
  syncIcon();
});

// Apparition au scroll
const io = new IntersectionObserver(
  (entries) => {
    entries.forEach((e) => {
      if (e.isIntersecting) {
        e.target.classList.add("visible");
        io.unobserve(e.target);
      }
    });
  },
  { threshold: 0.12 },
);
document.querySelectorAll(".reveal").forEach((el) => io.observe(el));

// Formulaire : ouvre le mail du destinataire avec le message prérempli
// (à remplacer par un vrai envoi serveur, ex. Formspree, si besoin)
const form = document.getElementById("contactForm");
const status = document.getElementById("formStatus");
form.addEventListener("submit", async (e) => {
  e.preventDefault();
  const en = currentLang === "en";
  const btn = form.querySelector('button[type="submit"]');
  const d = new FormData(form);
  d.append(
    "_subject",
    (en
      ? "Nearshore website - contact request: "
      : "Site nearshore - demande de contact : ") +
      (d.get("entreprise") || d.get("nom")),
  );
  d.append("_cc", "mroua@neo-data.com");
  d.append("_template", "table");
  d.append("_captcha", "false");
  d.append("_replyto", d.get("email"));
  btn.disabled = true;
  status.textContent = en ? "Sending…" : "Envoi en cours…";
  try {
    const r = await fetch("https://formsubmit.co/ajax/zchamma@neo-data.com", {
      method: "POST",
      headers: { Accept: "application/json" },
      body: d,
    });
    const j = await r.json();
    if (!r.ok || !(j.success === true || j.success === "true"))
      throw new Error("send failed");
    status.textContent = en
      ? EN_MISC.ok
      : "Merci ! Votre message a bien été envoyé, nous vous répondons rapidement.";
    form.reset();
  } catch (err) {
    status.textContent = en
      ? EN_MISC.err
      : "L'envoi a échoué. Réessayez dans un instant ou écrivez-nous à zchamma@neo-data.com.";
  }
  btn.disabled = false;
});

// Logos défilants : on duplique la piste pour une boucle sans coupure
const logoTrack = document.getElementById("logoTrack");
if (logoTrack) {
  Array.from(logoTrack.children).forEach((el) => {
    const c = el.cloneNode(true);
    c.setAttribute("aria-hidden", "true");
    logoTrack.appendChild(c);
  });
}

// Logos : essaie plusieurs extensions/noms (photo/<marque>-logo.png, .jpg...) ;
// si aucun fichier n'existe, affiche le nom de la marque à la place
document.querySelectorAll("img[data-logo]").forEach((img) => {
  const base = img.dataset.logo;
  const tries = [];
  ["-logo", "-Logo"].forEach((suf) =>
    ["png", "jpg", "jpeg", "webp", "svg"].forEach((ext) =>
      tries.push(base + suf + "." + ext),
    ),
  );
  let i = 0;
  img.addEventListener("error", () => {
    i++;
    if (i < tries.length) {
      img.src = tries[i];
    } else {
      img.replaceWith(document.createTextNode(img.alt));
    }
  });
  img.src = tries[0];
});

// Images (logos partenaires, opérations) : essaie plusieurs extensions (png, jpg, jpeg, webp, svg)
document.querySelectorAll("img[data-try]").forEach((img) => {
  const base = img.dataset.try;
  const tries = ["png", "jpg", "jpeg", "webp", "svg", "PNG", "JPG", "JPEG"].map(
    (e) => base + "." + e,
  );
  let i = 0;
  img.addEventListener("error", () => {
    i++;
    if (i < tries.length) {
      img.src = tries[i];
    } else {
      const box = img.closest(".partner__logo");
      if (box)
        box.remove(); // pas de logo : on masque la case (le nom est déjà dans le titre)
      else img.replaceWith(document.createTextNode(img.alt));
    }
  });
  img.src = tries[0];
});

// Barre de progression du scroll
const bar = document.createElement("div");
bar.className = "progress";
document.body.appendChild(bar);
window.addEventListener(
  "scroll",
  () => {
    const h = document.documentElement.scrollHeight - innerHeight;
    bar.style.width = (h > 0 ? (scrollY / h) * 100 : 0) + "%";
  },
  { passive: true },
);

// Compteurs animés (chiffres clés)
const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;
document.querySelectorAll(".stat strong").forEach((el) => {
  const m = el.textContent.trim().match(/^(\D*)(\d+)(.*)$/);
  if (!m || reduceMotion) return;
  const [, pre, num, suf] = m;
  const target = parseInt(num, 10);
  el.textContent = pre + "0" + suf;
  new IntersectionObserver(
    (ents, ob) => {
      if (!ents[0].isIntersecting) return;
      ob.disconnect();
      const t0 = performance.now();
      (function tick(t) {
        const p = Math.min((t - t0) / 1400, 1);
        el.textContent =
          pre + Math.round(target * (1 - Math.pow(1 - p, 3))) + suf;
        if (p < 1) requestAnimationFrame(tick);
      })(t0);
    },
    { threshold: 0.6 },
  ).observe(el);
});

// Lueur qui suit la souris dans la bannière
const hero = document.getElementById("accueil");
const glow = document.getElementById("heroGlow");
if (hero && glow) {
  hero.addEventListener("mousemove", (e) => {
    const r = hero.getBoundingClientRect();
    glow.style.left = e.clientX - r.left + "px";
    glow.style.top = e.clientY - r.top + "px";
  });
}

// Légère inclinaison 3D des cartes
if (!reduceMotion && matchMedia("(hover: hover)").matches) {
  document.querySelectorAll(".card, .partner").forEach((card) => {
    card.addEventListener("mousemove", (e) => {
      const r = card.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width - 0.5;
      const y = (e.clientY - r.top) / r.height - 0.5;
      card.style.transform = `perspective(700px) rotateX(${-y * 8}deg) rotateY(${x * 8}deg) translateY(-8px)`;
    });
    card.addEventListener("mouseleave", () => {
      card.style.transform = "";
    });
  });
}

// ===== Langue FR / EN =====
// Le texte du site est écrit en français dans index.html ; cette table donne la version anglaise.
// Clé = texte français exact, valeur = texte anglais. Pour corriger une traduction, modifiez simplement la valeur.
const EN = {
  "Neo-Data | Externalisation nearshore depuis l'Algérie":
    "Neo-Data | Nearshore outsourcing from Algeria",
  "Qui sommes-nous": "About us",
  Expertises: "Expertise",
  Nearshore: "Nearshore",
  "Nos moyens": "Our resources",
  Références: "References",
  Contact: "Contact",
  "Depuis 2009 · Alger": "Since 2009 · Algiers",
  "Solutions d'externalisation <b>nearshore</b>":
    "<b>Nearshore</b> outsourcing solutions",
  "BPO, back office métier, data, relation client et traitement documentaire : optimisez vos ressources, améliorez votre performance et réduisez vos coûts.":
    "BPO, business back office, data, customer relations and document processing: optimise your resources, improve your performance and cut your costs.",
  "Parler à un expert": "Talk to an expert",
  "Découvrir nos expertises": "Discover our expertise",
  "<b>2 h</b> de vol depuis Paris": "<b>2 h</b> flight from Paris",
  "<b>15+</b> ans d'expertise": "<b>15+</b> years of expertise",
  collaborateurs: "employees",
  clients: "clients",
  "ans d'expertise nearshore": "years of nearshore expertise",
  "de turn-over": "staff turnover",
  "Experts en externalisation, nous accompagnons les entreprises qui veulent se concentrer sur leur cœur de métier, améliorer leur performance et réduire leurs coûts.":
    "As outsourcing experts, we support companies that want to focus on their core business, improve their performance and reduce their costs.",
  "Neo-Data propose des solutions de BPO, de back office métier, de data, de relation client et de traitement documentaire, depuis ses sites sécurisés d'Alger, à 2 h de Paris. Des tarifs compétitifs, des engagements de qualité et de délais, de la souplesse, de la réactivité et de la flexibilité.":
    "Neo-Data offers BPO, business back office, data, customer relations and document processing solutions from its secure sites in Algiers, just 2 hours from Paris. Competitive rates, commitments on quality and deadlines, plus flexibility and responsiveness.",
  "Nos <b>expertises</b>": "Our <b>expertise</b>",
  "Back office métier": "Business back office",
  "Expertise de 15 ans en activation marketing. Autres secteurs : banques, assurance.":
    "15 years of expertise in marketing activation. Other sectors: banking, insurance.",
  "Collecte et traitement de données": "Data collection and processing",
  "Saisie, extraction, OCR, qualification, enrichissement…":
    "Data entry, extraction, OCR, qualification, enrichment…",
  "Relation client multicanal": "Multichannel customer relations",
  "Community management, modération, animation de communautés.":
    "Community management, moderation, community animation.",
  "Traitements documentaires": "Document processing",
  "Archivage, dématérialisation, transformation digitale.":
    "Archiving, digitisation, digital transformation.",
  "Pourquoi le <b>nearshore</b>": "Why <b>nearshore</b>",
  "Un modèle sécurisé et compétitif": "A secure and competitive model",
  "Business model sécurisé et compétitif":
    "Secure and competitive business model",
  "Équipes formées et mutualisées sur toutes les prestations":
    "Trained teams shared across all services",
  "Gestion des variations de volumes et scalabilité":
    "Management of volume fluctuations and scalability",
  "Réactivité opérationnelle": "Operational responsiveness",
  "Maîtrise des délais, jusqu'au traitement en temps réel":
    "Control of deadlines, up to real-time processing",
  "Des partenariats exclusifs à long terme": "Exclusive long-term partnerships",
  "Des solutions pérennes": "Lasting solutions",
  "Des équipes stables": "Stable teams",
  "Une montée en compétence auprès de nos partenaires":
    "Skills development alongside our partners",
  "30 % de notre activité totale est réalisée en nearshore, de façon volontairement limitée pour garantir des partenariats durables.":
    "30% of our total activity is nearshore, deliberately limited in order to guarantee lasting partnerships.",
  "L'Algérie, un atout pour l'externalisation vers la France":
    "Algeria, an asset for outsourcing to France",
  "3<sup>e</sup>": "3<sup>rd</sup>",
  "pays francophone au monde, plus de 15 millions de personnes maîtrisent le français":
    "largest French-speaking country in the world, with over 15 million French speakers",
  "depuis Paris, une proximité géographique idéale":
    "from Paris, an ideal geographic proximity",
  Jeune: "Young",
  "une ressource humaine qualifiée, disponible et compétitive":
    "a qualified, available and competitive workforce",
  Fiable: "Reliable",
  "des infrastructures aux normes internationales":
    "infrastructure to international standards",
  "Neo-Data est implantée à Alger et ouvre une nouvelle implantation en Europe, en Espagne (Alicante).":
    "Neo-Data is based in Algiers and is opening a new site in Europe, in Spain (Alicante).",
  "Nos <b>moyens</b>": "Our <b>resources</b>",
  "2 sites de production à Alger · 100 positions · ouverts 7j/7 (amplitude 18 h sur 24)":
    "2 production sites in Algiers · 100 workstations · open 7 days a week (18 hours a day)",
  "Sécurité physique": "Physical security",
  "Gardiennage 24h/24, accès contrôlés, alarmes et détection anti-incendie.":
    "24/7 security guards, controlled access, alarms and fire detection.",
  Confidentialité: "Confidentiality",
  "Interdiction d'appareils photo, accès contrôlés aux salles de production, plan d'action sécurité pour la confidentialité des informations et des données.":
    "No cameras allowed, controlled access to production rooms, and a security action plan to protect the confidentiality of information and data.",
  "Infrastructure IT": "IT infrastructure",
  "Salles informatiques entièrement sécurisées : climatisation, générateurs de secours, onduleurs et systèmes de sauvegarde.":
    "Fully secured server rooms: air conditioning, backup generators, UPS units and backup systems.",
  Connectivité: "Connectivity",
  "Connexions Internet à haut débit garanti par fibre optique, lignes de secours et maintenance 24h/24 et 7j/7.":
    "Guaranteed high-speed fibre-optic Internet, backup lines and 24/7 maintenance.",
  "Notre expertise <b>BPO</b>": "Our <b>BPO</b> expertise",
  "Toute la palette des traitements BPO, de la saisie manuelle aux solutions d'intelligence artificielle.":
    "The full range of BPO processing, from manual data entry to artificial intelligence solutions.",
  "Techniques de traitement": "Processing techniques",
  "<b>Traitements manuels</b> par opérateurs spécialisés":
    "<b>Manual processing</b> by specialised operators",
  "<b>Traitements semi-automatiques</b>": "<b>Semi-automatic processing</b>",
  "<b>Traitements automatiques</b> : OCR, ICR, BCR, IA…":
    "<b>Automatic processing</b>: OCR, ICR, BCR, AI…",
  "Solutions techniques": "Technical solutions",
  "Traitement <b>en ligne</b>, directement sur votre système":
    "<b>Online</b> processing, directly on your system",
  "Traitement en <b>batch</b>, sur vos applications installées sur notre réseau":
    "<b>Batch</b> processing, on your applications installed on our network",
  "Traitement via <b>nos applications</b>":
    "Processing through <b>our applications</b>",
  "Ils nous font <b>confiance</b>": "They <b>trust us</b>",
  "Des centaines de projets gérés pour des marques et des institutions de premier plan.":
    "Hundreds of projects managed for leading brands and institutions.",
  "Exemples d'opérations traitées": "Examples of operations handled",
  "Prime différée": "Deferred bonus offer",
  "Offre de remboursement": "Refund offer",
  "Offre promotionnelle": "Promotional offer",
  "Nos principales références nearshore vers l'Europe":
    "Our main nearshore references for Europe",
  "Traitement des participations consommateurs (ODR, jeux, primes différées).":
    "Processing of consumer participations (refund offers, contests, deferred bonuses).",
  "15+ ans de partenariat": "15+ years of partnership",
  "Gestion du programme de fidélité dédié au marché des produits Bio. Traitement des participations, relations clients.":
    "Management of the loyalty programme dedicated to the organic products market. Participation processing, customer relations.",
  "Prestations de veille médias pour de grandes entreprises et institutions.":
    "Media monitoring services for large companies and institutions.",
  "10+ ans de partenariat": "10+ years of partnership",
  "Data management.": "Data management.",
  "Gestion de planogrammes grande distribution.":
    "Planogram management for large-scale retail.",
  "Nos <b>équipes</b>": "Our <b>teams</b>",
  "Un interlocuteur unique et dédié": "A single, dedicated point of contact",
  "Il assure la relation client et le suivi en interne de l'ensemble de vos opérations avec les différents services du centre de production.":
    "They handle the client relationship and the internal follow-up of all your operations with the various departments of the production centre.",
  "Directeur de production": "Production director",
  "Chefs de projet": "Project managers",
  Superviseurs: "Supervisors",
  "Contrôleurs qualité": "Quality controllers",
  "Équipes de production": "Production teams",
  "Notre politique RH": "Our HR policy",
  "Formation spécifique à chaque métier, définie avec nos partenaires":
    "Job-specific training, defined with our partners",
  "Rémunération attractive, tout en restant compétitive pour nos partenaires":
    "Attractive pay, while remaining competitive for our partners",
  "Politique de promotion interne": "Internal promotion policy",
  "Code déontologique : travail des enfants prohibé, respect des règles sociales":
    "Code of ethics: child labour prohibited, compliance with social rules",
  "Des ressources humaines qualifiées et motivées":
    "Qualified and motivated staff",
  "Des équipes stables : turn-over inférieur à 3 %":
    "Stable teams: staff turnover below 3%",
  "Promotion de la parité et de l'égalité salariale":
    "Promotion of gender parity and equal pay",
  "Prêt à externaliser <br>vos opérations ?":
    "Ready to outsource <br>your operations?",
  "Nous contacter": "Contact us",
  "Nous <b>contacter</b>": "Contact <b>us</b>",
  "Écrivez-nous : votre message est transmis directement à notre équipe, qui vous répond rapidement.":
    "Write to us: your message goes straight to our team, who will reply shortly.",
  Envoyer: "Send",
  "Solutions d'externalisation nearshore": "Nearshore outsourcing solutions",
  "À propos": "About",
  "Qui sommes-nous ?": "Who are we?",
  "Pourquoi le nearshore": "Why nearshore",
  "Nos équipes": "Our teams",
  "Nos expertises": "Our expertise",
  "Traitement de données": "Data processing",
  "Relation client": "Customer relations",
  "Formulaire de contact": "Contact form",
  'Neo-Data – Tous droits réservés <span id="year"></span>':
    'Neo-Data – All rights reserved <span id="year"></span>',
};
const EN_LABELS = {
  Nom: "Name",
  Entreprise: "Company",
  "E-mail": "Email",
  Message: "Message",
};
const EN_MISC = {
  ok: "Thank you! Your message has been sent, we will reply shortly.",
  err: "Sending failed. Please try again in a moment or email us at zchamma@neo-data.com.",
};
const norm = (s) =>
  s
    .replace(/\s+/g, " ")
    .replace(/<br\s*\/?>/g, "<br>")
    .trim();
let currentLang = "fr";
const i18nEls = [
  ...document.querySelectorAll(
    "h1,h2,h3,h4,p,li,summary,span,strong,figcaption,a,.chip,.form button,title,.footer__bottom .container",
  ),
]
  .filter((el) => !el.closest(".marquee"))
  .map((el) => ({ el, key: norm(el.innerHTML) }))
  .filter((o) => EN[o.key]);
const i18nLabels = [...document.querySelectorAll(".form label")].map((l) => ({
  l,
  n: l.firstChild,
  key: l.firstChild.textContent.trim(),
}));
const langBtn = document.getElementById("langToggle");
function setLang(lang) {
  currentLang = lang;
  document.documentElement.lang = lang;
  i18nEls.forEach((o) => {
    if (o.orig === undefined) o.orig = o.el.innerHTML;
    o.el.innerHTML = lang === "en" ? EN[o.key] : o.orig;
  });
  i18nLabels.forEach((o) => {
    if (EN_LABELS[o.key])
      o.n.textContent = lang === "en" ? EN_LABELS[o.key] : o.key;
  });
  if (langBtn) langBtn.textContent = lang === "en" ? "FR" : "EN";
  const y = document.getElementById("year");
  if (y) y.textContent = new Date().getFullYear();
  try {
    localStorage.setItem("neo-lang", lang);
  } catch (e) {}
}
if (langBtn)
  langBtn.addEventListener("click", () =>
    setLang(currentLang === "fr" ? "en" : "fr"),
  );

// Année du footer
document.getElementById("year").textContent = new Date().getFullYear();

// Langue mémorisée
try {
  if (localStorage.getItem("neo-lang") === "en") setLang("en");
} catch (e) {}
