// Génère les pages de la maquette SIYO à partir d'un gabarit commun.
// Usage : node build.mjs
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const dir = path.dirname(fileURLToPath(import.meta.url));
const IMG = 'assets/img/';
const arrow = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4"><path d="M5 12h14M13 6l6 6-6 6"/></svg>';
const icons = {
  pin: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 21s-7-6.3-7-11a7 7 0 1 1 14 0c0 4.7-7 11-7 11z"/><circle cx="12" cy="10" r="2.5"/></svg>',
  phone: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1.9.4 1.8.7 2.7a2 2 0 0 1-.5 2.1L8 9.8a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.7.7a2 2 0 0 1 1.7 2z"/></svg>',
  mail: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 7l9 6 9-6"/></svg>',
  check: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 2l8 4v6c0 5-3.5 8.5-8 10-4.5-1.5-8-5-8-10V6z"/><path d="M8.5 12l2.5 2.5 4.5-5"/></svg>',
  leaf: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M5 19c8 0 14-6 14-14-8 0-14 6-14 14z"/><path d="M5 19l7-7"/></svg>',
  helmet: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M3 17h18M5 17v-3a7 7 0 0 1 14 0v3"/><path d="M10 7v4M14 7v4"/></svg>',
  people: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="9" cy="8" r="3.5"/><path d="M2.5 20a6.5 6.5 0 0 1 13 0"/><circle cx="17" cy="9" r="2.5"/><path d="M16 14.5a5 5 0 0 1 5.5 5"/></svg>',
};
const TODO = ''; // les textes à faire valider par SIYO sont listés dans le README

const services = [
  { slug: 'forage', pole: 'h2o', title: 'Forage', img: 'Forage.webp',
    lead: "Implanter, forer et équiper des ouvrages de captage fiables pour l'alimentation en eau des populations et des sites industriels.",
    intro: "Un forage réussi commence bien avant la foration : SIYO s'appuie sur des études géophysiques pour implanter l'ouvrage au bon endroit, puis assure la foration, l'équipement et les essais jusqu'à la mise en service.",
    items: [['Études géophysiques', 'Prospection électrique et implantation des points de forage.'], ['Foration', 'Forages en terrain meuble et en socle selon la géologie du site.'], ['Équipement', 'Tubage, crépines, massif filtrant et cimentation de tête.'], ['Essais de pompage', "Mesure du débit d'exploitation et analyses de l'eau."], ['Pompage', 'Pompes immergées, alimentation réseau ou solaire.'], ['Réhabilitation', 'Diagnostic, nettoyage et remise en service de forages existants.']],
    refs: ['foxtrot'] },
  { slug: 'eau-potable', pole: 'h2o', title: 'Adduction en eau potable', img: 'eau-potable-1024x1024.jpg',
    lead: "Transporter et distribuer l'eau potable, de l'usine de production jusqu'au point de livraison.",
    intro: "Nos équipes posent et raccordent les réseaux d'adduction et de distribution, avec une maîtrise reconnue du PEHD : soudure bout à bout et électrofusion, sur des diamètres variés.",
    items: [['Conduites PEHD & PVC', 'Fourniture et pose de canalisations de transport et de distribution.'], ['Soudure PEHD', 'Bout à bout et électrofusion, par des soudeurs qualifiés.'], ['Branchements', 'Raccordements particuliers et industriels, compteurs.'], ['Ouvrages de stockage', 'Réservoirs et châteaux d\'eau.'], ['Défense incendie', "Pose de poteaux et bouches d'incendie."], ['Mise en service', 'Essais de pression, désinfection et récolement.']],
    refs: ['besix', 'mota'] },
  { slug: 'assainissement', pole: 'h2o', title: 'Assainissement', img: 'assainissement-min.jpg',
    lead: "Collecter, évacuer et traiter les eaux usées et pluviales pour protéger les sites et leur environnement.",
    intro: "Des caniveaux aux stations d'épuration, SIYO réalise les ouvrages qui gèrent les eaux pluviales et les effluents de sites industriels et urbains.",
    items: [['Caniveaux & fossés', 'Ouvrages béton coulés en place ou préfabriqués.'], ['Dalots', 'Ouvrages de franchissement et de traversée.'], ['Réseaux & regards', 'Collecteurs, buses béton et PVC, regards de visite.'], ["Stations d'épuration", 'Réalisation de STEP pour sites industriels.'], ['Drainage', 'Gestion des eaux pluviales de plateformes.'], ['Curage & réhabilitation', 'Remise en état de réseaux existants.']],
    refs: ['agro', 'nada'] },
  { slug: 'vrd', pole: 'btp', title: 'Voirie, réseaux & divers', img: 'VRD-min.jpg',
    lead: "Préparer et viabiliser les terrains : terrassement, voiries, pistes et réseaux enterrés.",
    intro: "SIYO intervient sur les plateformes industrielles et les aménagements urbains, avec ses propres engins de terrassement et ses équipes de génie civil.",
    items: [['Terrassement', 'Déblais, remblais, nivellement et compactage.'], ['Voiries & pistes béton', 'Chaussées et pistes de circulation lourde.'], ['Réseaux enterrés', 'Fourreaux eau, électricité et télécom.'], ['Plateformes', 'Aménagement de sites industriels.'], ['Bordures & trottoirs', 'Finitions et cheminements.'], ['Ouvrages annexes', 'Murets, clôtures, dalles techniques.']],
    refs: ['oryx', 'nada', 'agro'] },
  { slug: 'rehabilitation', pole: 'btp', title: 'Réhabilitation de bâtiment', img: 'rehabilitation-min.jpg',
    lead: "Redonner aux bâtiments existants leur solidité, leur confort et leur conformité.",
    intro: "Avant toute intervention, nous établissons un diagnostic de l'existant pour définir les travaux justes nécessaires, puis nous coordonnons l'ensemble des corps d'état.",
    items: [['Diagnostic', "État des lieux structurel et fonctionnel."], ['Reprise de structure', 'Renforcement, maçonnerie et béton.'], ['Étanchéité & toiture', 'Traitement des infiltrations, couvertures.'], ['Plomberie & sanitaires', 'Réseaux intérieurs et équipements.'], ['Second œuvre', 'Revêtements, menuiseries, peinture.'], ['Mise aux normes', 'Sécurité, accessibilité, électricité.']],
    refs: [] },
  { slug: 'construction', pole: 'btp', title: 'Construction neuve de bâtiment', img: 'Homeafrica.png',
    lead: "Concevoir et construire des bâtiments durables, du gros œuvre à la livraison.",
    intro: "SIYO réalise des bâtiments industriels, tertiaires et résidentiels, en intégrant dès la conception les réseaux d'eau et d'assainissement qui sont notre cœur de métier.",
    items: [["Plans d'exécution", 'Études et coordination technique.'], ['Fondations & gros œuvre', 'Structures béton armé et maçonnerie.'], ['Bâtiments industriels', 'Ateliers, entrepôts, locaux techniques.'], ['Bureaux & logements', 'Bâtiments tertiaires et résidentiels.'], ['Corps d\'état secondaires', 'Coordination de tous les lots.'], ['Clé en main', 'Un seul interlocuteur jusqu\'à la réception.']],
    refs: [] },
];

const projects = {
  besix: { cat: 'Adduction eau potable', pole: 'h2o', date: 'Avr. → Oct. 2020', title: 'BESIX CI / PFO Africa', text: "Renforcement de l'alimentation en eau potable d'Abidjan depuis la rivière Mé : fourniture et pose des conduites PEHD sur le site de l'usine.", loc: 'Usine de la Mé, Abidjan' },
  mota: { cat: 'Réseaux PEHD', pole: 'h2o', date: 'Mars → Mai 2020', title: 'Mota-Engil', text: "Mise en œuvre de conduites PEHD Ø160, Ø90 et Ø63 (soudure bout à bout et électrofusion), pose de poteaux d'incendie.", loc: "Côte d'Ivoire" },
  nada: { cat: 'Génie civil', pole: 'btp', date: 'Déc. 2019 → Mars 2020', title: 'Nada Oil West Africa', text: 'Terrassement, bétonnage, caniveaux, buses PVC et béton, dalot et regards de visite dans une huilerie.', loc: 'Bonoua' },
  oryx: { cat: 'VRD', pole: 'btp', date: 'Fév. → Mai 2020', title: "Oryx Gaz Côte d'Ivoire", text: 'Bétonnage de la piste du centre emplisseur de gaz.', loc: 'Abengourou' },
  agro: { cat: 'Terrassement & STEP', pole: 'h2o', date: 'Oct. 2018 → Mars 2019', title: 'Agro-CI / Bitiplus', text: "Terrassement et réalisation d'une station d'épuration pour une usine d'eau minérale (Kirène).", loc: 'Bonoua' },
  foxtrot: { cat: 'Études', pole: 'h2o', date: 'Août → Sept. 2020', title: 'Foxtrot International', text: 'Études géophysiques, bathymétrie et rédaction des rapports techniques associés.', loc: "Côte d'Ivoire" },
};
const projCard = (k) => { const p = projects[k]; return `<article class="proj rv" data-cat="${p.pole}">
        <div class="meta"><span class="cat">${p.cat}</span><span>${p.date}</span></div>
        <h3>${p.title}</h3>
        <p>${p.text}</p>
        <div class="loc">📍 ${p.loc}</div>
      </article>`; };

// Thème 3D : monde WebGL en arrière-plan + interface sombre en verre.
// Passer à false pour revenir au thème clair d'origine.
const THEME_3D = true;
const THREE_VERSION = '0.160.0';
const sceneOf = (file) => ({ 'index.html': 'home', 'qui-sommes-nous.html': 'entreprise' }[file] || file.replace('.html', ''));

function layout({ file, title, desc, active, body }) {
  const nav = [['qui-sommes-nous.html', "L'entreprise", 'entreprise'], ['index.html#expertises', 'Expertises', 'expertises'], ['index.html#realisations', 'Réalisations', 'realisations'], ['contact.html', 'Contact', 'contact']]
    .map(([h, t, k]) => `<a href="${h}"${active === k ? ' class="active" aria-current="page"' : ''}>${t}</a>`).join('\n      ');
  return `<!DOCTYPE html>
<html lang="fr">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${title}</title>
<meta name="description" content="${desc}">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Archivo:wdth,wght@62..125,400..900&family=Source+Sans+3:wght@400;500;600&display=swap" rel="stylesheet">
<link rel="stylesheet" href="assets/siyo.css">
<link rel="stylesheet" href="assets/motion.css">
<link rel="stylesheet" href="assets/motion3d.css">
<link rel="stylesheet" href="assets/hscroll.css">${THEME_3D ? `
<link rel="stylesheet" href="assets/theme3d.css">
<meta name="theme-color" content="#061329">
<script type="importmap">{"imports":{"three":"https://cdn.jsdelivr.net/npm/three@${THREE_VERSION}/build/three.module.js","three/addons/":"https://cdn.jsdelivr.net/npm/three@${THREE_VERSION}/examples/jsm/"}}</script>` : ''}
</head>
<body${THEME_3D ? ` data-scene="${sceneOf(file)}"` : ''}>

<header>
  <div class="wrap nav">
    <a href="index.html" class="logo"><img src="${IMG}LOGO-SIYO.png" alt="SIYO"><span>Hydraulique<br>&amp; BTP</span></a>
    <nav class="menu" id="menu">
      ${nav}
    </nav>
    <div class="nav-cta">
      <a class="tel" href="tel:+2252723002140">+225 27 23 00 21 40</a>
      <a class="btn btn-sun" href="contact.html">Demander un devis</a>
      <button class="burger" aria-label="Menu" onclick="document.getElementById('menu').classList.toggle('open')"><span></span><span></span><span></span></button>
    </div>
  </div>
</header>

${body}

<footer>
  <div class="wrap">
    <div class="fgrid">
      <div>
        <span class="flogo"><img src="${IMG}LOGO-SIYO.png" alt="SIYO"></span>
        <p>Hydraulique et travaux publics en Côte d'Ivoire depuis 2015. Forage, eau potable, assainissement, VRD et bâtiment.</p>
      </div>
      <div><h5>Entreprise</h5><ul><li><a href="qui-sommes-nous.html">Qui sommes-nous</a></li><li><a href="qui-sommes-nous.html#mot-du-dg">Le mot du DG</a></li><li><a href="qui-sommes-nous.html#engagements">Nos engagements</a></li><li><a href="index.html#realisations">Réalisations</a></li></ul></div>
      <div><h5>Expertises</h5><ul>${services.map(s => `<li><a href="${s.slug}.html">${s.title}</a></li>`).join('')}</ul></div>
      <div><h5>Contact</h5><ul><li>Yopougon Ananeraie, Abidjan</li><li><a href="mailto:siyo@siyo.ci">siyo@siyo.ci</a></li><li><a href="tel:+2252723002140">+225 27 23 00 21 40</a></li><li><a href="tel:+2250747065078">+225 07 47 06 50 78</a></li></ul></div>
    </div>
    <div class="fbot"><span>© 2026 SIYO SARL — Tous droits réservés</span><span><a href="#">Mentions légales</a> · <a href="#">Confidentialité</a></span></div>
  </div>
</footer>

<a class="wa" href="contact.html" aria-label="Nous écrire sur WhatsApp"><svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2zm5.3 14.1c-.2.6-1.3 1.2-1.8 1.2-.5.1-1 .3-3.4-.7-2.9-1.2-4.7-4.1-4.9-4.3-.1-.2-1.2-1.6-1.2-3s.8-2.2 1-2.5c.3-.3.6-.4.8-.4h.6c.2 0 .4 0 .6.5l.9 2.1c.1.2.1.4 0 .6l-.4.6-.4.5c-.1.2-.3.3-.1.6.2.3.8 1.4 1.8 2.2 1.2 1.1 2.3 1.4 2.6 1.6.3.1.5.1.7-.1l.9-1.1c.2-.3.4-.2.7-.1l2 1c.3.1.5.2.6.3.1.2.1.8-.1 1.4z"/></svg></a>

<script src="assets/siyo.js"></script>
<script src="assets/motion.js"></script>
<script src="assets/motion3d.js"></script>
<script src="assets/hscroll.js"></script>${THEME_3D ? '\n<script type="module" src="assets/world3d.js"></script>' : ''}
</body>
</html>
`;
}

const pageHero = ({ img, crumbs, eyebrow, h1, lead }) => `<section class="page-hero">
  ${img ? `<div class="hero-bg" style="background-image:url('${IMG}${img}')"></div>` : ''}
  <div class="wrap">
    <div class="inner">
      <nav class="crumbs" aria-label="Fil d'Ariane"><a href="index.html">Accueil</a>${crumbs.map(c => `<span>/</span>${c}`).join('')}</nav>
      <span class="eyebrow" style="margin-top:22px">${eyebrow}</span>
      <h1>${h1}</h1>
      <p>${lead}</p>
    </div>
  </div>
  <svg class="wave" viewBox="0 0 1440 60" preserveAspectRatio="none"><path fill="currentColor" d="M0 60V30c180 22 360 30 540 18S900 6 1080 8s270 18 360 26v26z"/></svg>
</section>`;

const ctaBand = (h, p) => `<section class="sec" style="padding-top:0">
  <div class="wrap">
    <div class="cta-band rv">
      <div><h2>${h}</h2><p>${p}</p></div>
      <a class="btn btn-navy" href="contact.html">Demander un devis ${arrow}</a>
    </div>
  </div>
</section>`;

const pages = [];

// ---------- Accueil ----------
pages.push({ file: 'index.html', title: 'SIYO — Hydraulique & BTP en Côte d\'Ivoire', desc: "SIYO, entreprise ivoirienne d'hydraulique et de travaux publics : forage, eau potable, assainissement, VRD et bâtiment.", active: '', body: fs.readFileSync(path.join(dir, 'src/home.html'), 'utf8') });

// ---------- Qui sommes-nous ----------
pages.push({ file: 'qui-sommes-nous.html', title: 'Qui sommes-nous — SIYO Hydraulique & BTP', desc: "Créée en 2015 à Abidjan, SIYO réunit 170 collaborateurs autour de l'hydraulique et des travaux publics.", active: 'entreprise', body: `
${pageHero({ img: 'Chantier.webp', crumbs: ["L'entreprise"], eyebrow: 'Qui sommes-nous', h1: "Une entreprise ivoirienne <em>au service</em> de l'eau et des infrastructures.", lead: "Depuis 2015, SIYO met son savoir-faire en hydraulique et en travaux publics au service des industriels, des grands groupes du BTP et des collectivités." })}

<div class="stats">
  <div class="wrap">
    <div class="stats-card">
      <div class="stat"><div class="n">10<small>+</small></div><div class="l">Années d'existence</div></div>
      <div class="stat"><div class="n">170</div><div class="l">Collaborateurs</div></div>
      <div class="stat"><div class="n">50<small>+</small></div><div class="l">Projets réalisés</div></div>
      <div class="stat"><div class="n">6</div><div class="l">Métiers en hydraulique &amp; BTP</div></div>
    </div>
  </div>
</div>

<section class="sec">
  <div class="wrap two">
    <div class="prose rv">
      <span class="eyebrow">Notre histoire</span>
      <h2>Deux expertises réunies sous un même toit.</h2>
      <p>SIYO est une SARL de droit ivoirien créée en 2015 et installée à Yopougon, Abidjan. L'entreprise s'est construite autour d'un constat simple : les projets d'eau ne s'arrêtent pas au forage ou à la conduite. Ils exigent aussi du terrassement, du génie civil et des ouvrages bâtis.</p>
      <p>Nous avons donc réuni ces compétences dans une même équipe. Nos clients disposent ainsi d'un interlocuteur unique, de l'étude à la réception des travaux.</p>
    </div>
    <div class="vm">
      <div class="vm-card dark rv"><h3>Notre vision</h3><p>Devenir une référence ouest-africaine de l'hydraulique et des travaux publics, reconnue pour la fiabilité de ses ouvrages. ${TODO}</p></div>
      <div class="vm-card rv"><h3>Notre mission</h3><p>Concevoir et réaliser des infrastructures d'eau et de génie civil durables, dans les délais et les budgets convenus avec nos clients. ${TODO}</p></div>
    </div>
  </div>
</section>

<section class="sec exp" id="mot-du-dg">
  <div class="wrap dg">
    <div class="dg-card rv">
      <div class="dg-photo" aria-label="Photo du Directeur Général à fournir">FK</div>
      <div class="who"><b>François Kouassi</b><span>Directeur Général, SIYO HBTP</span></div>
    </div>
    <div class="prose rv">
      <span class="eyebrow">Le mot du DG</span>
      <blockquote>« La satisfaction de nos clients et le respect de nos engagements sont au cœur de notre stratégie. »</blockquote>
      <p>Bienvenue sur le site de SIYO. Il a été pensé pour faciliter nos échanges avec nos clients et partenaires, en Côte d'Ivoire comme à l'international.</p>
      <p>Avec une équipe hautement qualifiée, nous vous accompagnons dans vos projets de forage, d'adduction en eau potable, de contrôle, de conseil et de travaux publics.</p>
      <p>Nous sommes engagés dans une démarche de certification ISO 9001 et ISO 14001. Elle nous impose une amélioration continue, au service de la qualité de nos ouvrages et du respect de l'environnement.</p>
      <p>Notre ambition : gagner des parts de marché, contribuer au développement économique et social de notre pays et assumer pleinement notre responsabilité sociétale. Au plaisir de collaborer avec vous.</p>
      <p class="sign">— François Kouassi, Directeur Général</p>
    </div>
  </div>
</section>

<section class="sec" id="engagements">
  <div class="wrap">
    <div class="sec-head rv">
      <div><span class="eyebrow">Nos engagements</span><h2>Ce qui guide chacun de nos chantiers.</h2></div>
      <p>Des engagements tirés du mot du Directeur Général, déclinés en actes sur le terrain.</p>
    </div>
    <div class="commit">
      <div class="rv"><span class="ico">${icons.check}</span><h3>Qualité</h3><p>Amélioration continue de nos méthodes et contrôle à chaque phase.</p><span class="pill">ISO 9001 en cours</span></div>
      <div class="rv"><span class="ico">${icons.leaf}</span><h3>Environnement</h3><p>Limiter l'impact de nos chantiers sur les sols, l'eau et les riverains.</p><span class="pill">ISO 14001 en cours</span></div>
      <div class="rv"><span class="ico">${icons.helmet}</span><h3>Sécurité</h3><p>Protéger nos équipes et les tiers sur chaque site d'intervention. ${TODO}</p></div>
      <div class="rv"><span class="ico">${icons.people}</span><h3>Responsabilité</h3><p>Contribuer au développement économique et social local par l'emploi.</p></div>
    </div>
  </div>
</section>

<section class="sec exp">
  <div class="wrap">
    <div class="sec-head rv">
      <div><span class="eyebrow">Repères</span><h2>Une décennie de chantiers.</h2></div>
    </div>
    <div class="tl">
      <div class="tl-item rv"><span class="y">2015</span><div><h3>Création de SIYO</h3><p>Fondation à Abidjan, spécialisée en hydraulique et travaux publics.</p></div></div>
      <div class="tl-item rv"><span class="y">2018</span><div><h3>Premiers chantiers industriels à Bonoua</h3><p>Terrassement et station d'épuration pour une usine d'eau minérale (Agro-CI / Bitiplus).</p></div></div>
      <div class="tl-item rv"><span class="y">2020</span><div><h3>Une année de grandes références</h3><p>BESIX / PFO Africa (eau potable d'Abidjan), Mota-Engil, Oryx Gaz, Nada Oil et Foxtrot International.</p></div></div>
      <div class="tl-item rv"><span class="y">Auj.</span><div><h3>170 collaborateurs, certification en cours</h3><p>Plus de 50 projets réalisés et une démarche ISO 9001 / ISO 14001 engagée.</p></div></div>
    </div>
  </div>
</section>

${ctaBand('Un projet en hydraulique ou en BTP ?', "Parlons-en : nos équipes étudient votre besoin et vous proposent une solution adaptée.")}
` });

// ---------- Pages métiers ----------
for (const s of services) {
  const poleName = s.pole === 'h2o' ? 'Pôle Hydraulique' : 'Pôle BTP';
  const refs = s.refs.length
    ? `<div class="projects two-col">${s.refs.map(projCard).join('\n')}</div>`
    : `<div class="empty-ref">Vous souhaitez découvrir nos chantiers en ${s.title.toLowerCase()} ? <a class="link" href="contact.html?type=${s.slug}">Demandez nos références →</a></div>`;
  pages.push({ file: `${s.slug}.html`, title: `${s.title} — SIYO Hydraulique & BTP`, desc: s.lead, active: 'expertises', body: `
${pageHero({ img: s.img, crumbs: ['<a href="index.html#expertises">Expertises</a>', s.title], eyebrow: poleName, h1: s.title, lead: s.lead })}

<section class="sec">
  <div class="wrap svc-layout">
    <div class="prose">
      <img class="svc-img rv" src="${IMG}${s.img}" alt="${s.title} — chantier SIYO">
      <div class="rv">
        <span class="eyebrow">Notre savoir-faire</span>
        <h2>${s.title === 'Forage' ? "Du choix de l'implantation à la mise en service." : 'Une prise en charge complète, de l\'étude à la livraison.'}</h2>
        <p>${s.intro}</p>
      </div>
      <h3 class="rv">Nos prestations ${TODO}</h3>
      <ul class="deliver rv">
        ${s.items.map(([b, t]) => `<li><div><b>${b}</b><span>${t}</span></div></li>`).join('\n        ')}
      </ul>
      <h3 class="rv">Notre démarche</h3>
      <div class="mini-steps rv">
        <div><b>01 · Étudier</b><span>Visite, relevés et dimensionnement.</span></div>
        <div><b>02 · Planifier</b><span>Méthode, planning et devis détaillé.</span></div>
        <div><b>03 · Réaliser</b><span>Exécution et contrôle qualité.</span></div>
        <div><b>04 · Livrer</b><span>Essais, réception et récolement.</span></div>
      </div>
      <h3 class="rv">Références</h3>
      ${refs}
    </div>
    <aside>
      <div class="side">
        <h4>Nos expertises</h4>
        ${services.map(o => `<a href="${o.slug}.html"${o.slug === s.slug ? ' class="cur" aria-current="page"' : ''}>${o.title}<span>→</span></a>`).join('\n        ')}
      </div>
      <div class="side-cta">
        <h4>Un projet de ${s.title.toLowerCase()} ?</h4>
        <p>Envoyez-nous votre besoin, un ingénieur SIYO vous recontacte.</p>
        <a class="btn btn-sun" href="contact.html?type=${s.slug}">Demander un devis</a>
        <a class="tel" href="tel:+2250777102234">+225 07 77 10 22 34</a>
      </div>
    </aside>
  </div>
</section>

${ctaBand('Besoin d\'un interlocuteur unique pour votre projet ?', 'Hydraulique et BTP réunis : un seul contrat, une seule équipe, de l\'étude à la réception.')}
` });
}

// ---------- Contact ----------
const typeChips = [['forage', 'Forage'], ['eau-potable', 'Eau potable'], ['assainissement', 'Assainissement'], ['vrd', 'VRD'], ['rehabilitation', 'Réhabilitation'], ['construction', 'Construction']];
pages.push({ file: 'contact.html', title: 'Contact & devis — SIYO Hydraulique & BTP', desc: 'Contactez SIYO à Abidjan pour vos projets de forage, eau potable, assainissement, VRD et bâtiment.', active: 'contact', body: `
${pageHero({ img: '', crumbs: ['Contact'], eyebrow: 'Contact', h1: 'Parlons de <em>votre projet</em>.', lead: "Une demande de devis, une question technique ou un partenariat : écrivez-nous ou appelez-nous directement." })}

<div class="wrap">
  <div class="cards3">
    <div class="ccard rv"><span class="ic">${icons.phone}</span><small>Téléphone</small><a href="tel:+2252723002140">+225 27 23 00 21 40</a><a href="tel:+2250777102234">+225 07 77 10 22 34</a><a href="tel:+2250747065078">+225 07 47 06 50 78</a></div>
    <div class="ccard rv"><span class="ic">${icons.mail}</span><small>E-mail</small><a href="mailto:siyo@siyo.ci">siyo@siyo.ci</a></div>
    <div class="ccard rv"><span class="ic">${icons.pin}</span><small>Siège</small><b>Yopougon Ananeraie, Immeuble COOPEC, 4ᵉ étage</b><b style="font-weight:400;color:var(--muted)">23 BP 4701 Abidjan 23</b></div>
  </div>
</div>

<section class="sec">
  <div class="wrap contact">
    <form class="rv" id="devis" data-mailto>
      <h3>Votre demande</h3>
      <label class="subject">Objet
        <select id="objet">
          <option>Demande de devis</option>
          <option>Demande d'information</option>
          <option>Partenariat</option>
          <option>Candidature</option>
          <option>Réclamation</option>
        </select>
      </label>
      <div class="chips" aria-label="Type de travaux">
        ${typeChips.map(([v, t], i) => `<input type="radio" name="type" id="c-${v}" value="${v}"${i === 0 ? ' checked' : ''}><label for="c-${v}">${t}</label>`).join('\n        ')}
      </div>
      <label>Nom et prénoms<input required autocomplete="name" placeholder="Votre nom"></label>
      <label>Société<input autocomplete="organization" placeholder="Entreprise / organisme"></label>
      <label>E-mail<input type="email" required autocomplete="email" placeholder="vous@exemple.com"></label>
      <label>Téléphone<input type="tel" autocomplete="tel" placeholder="+225 …"></label>
      <label class="full">Localisation du projet<input placeholder="Ville, région"></label>
      <label class="full">Votre message<textarea placeholder="Nature des travaux, quantités, délais souhaités, documents disponibles…"></textarea></label>
      <button class="btn btn-sun" type="submit">Envoyer ma demande ${arrow}</button>
      <div class="ok" role="status">✓ Votre messagerie s'ouvre avec la demande pré-remplie : il ne reste qu'à l'envoyer.</div>
    </form>
    <div class="rv">
      <div class="map"><iframe title="Plan d'accès SIYO, Yopougon Ananeraie" loading="lazy" src="https://maps.google.com/maps?q=5.3601,-4.0024&z=16&output=embed"></iframe></div>
      <div class="prose" style="margin-top:34px">
        <h3 style="margin-top:0">Pour un devis rapide, précisez-nous</h3>
        <ul class="prep">
          <li><span><b>Le lieu</b> du chantier et son accessibilité</span></li>
          <li><span><b>La nature et les quantités</b> : diamètres, linéaires, surfaces…</span></li>
          <li><span><b>Vos délais</b> et la date de démarrage souhaitée</span></li>
          <li><span><b>Les documents disponibles</b> : plans, études, cahier des charges</span></li>
        </ul>
      </div>
    </div>
  </div>
</section>

<script>
// Pré-sélectionne le type de travaux depuis ?type=… (liens des pages métiers)
(function(){var t=new URLSearchParams(location.search).get('type');var el=t&&document.getElementById('c-'+t);if(el)el.checked=true;})();
</script>
` });

for (const p of pages) fs.writeFileSync(path.join(dir, p.file), layout(p));
console.log('Pages générées :', pages.map(p => p.file).join(', '));
