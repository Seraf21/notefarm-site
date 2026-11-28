/* NoteFarm · site v2. Aucune dépendance. */
(() => {
'use strict';

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const html = document.documentElement;
const ANIME = html.classList.contains('anime');
const pause = (ms) => new Promise((r) => setTimeout(r, ms));
const borne = (v, a, b) => Math.min(b, Math.max(a, v));
const svgUse = (id, cls = '') => `<svg class="${cls}" aria-hidden="true"><use href="#${id}"/></svg>`;
const auHasard = (t) => t[Math.floor(Math.random() * t.length)];
const melange = (t) => { const c = [...t]; for (let i = c.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [c[i], c[j]] = [c[j], c[i]]; } return c; };
const pluriel = (n, un, plusieurs) => `${n} ${n > 1 ? plusieurs : un}`;
const ajd = new Date();
const dateLongue = (d) => d.toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long' }).replace(/^./, (c) => c.toUpperCase());
const dansJours = (n) => { const d = new Date(ajd); d.setDate(d.getDate() + n); return d; };

/* ———————————————————— Thème ———————————————————— */
const boutonTheme = $('#theme');
const sombreSysteme = matchMedia('(prefers-color-scheme: dark)');
const themeActuel = () => html.dataset.theme || (sombreSysteme.matches ? 'dark' : 'light');
const ICONE_SOLEIL = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"><circle cx="12" cy="12" r="4"/><path d="M12 2.5v2M12 19.5v2M4.6 4.6l1.4 1.4M18 18l1.4 1.4M2.5 12h2M19.5 12h2M4.6 19.4 6 18M18 6l1.4-1.4"/></svg>';
const ICONE_LUNE = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5Z"/></svg>';
const majIconeTheme = () => {
  const s = themeActuel() === 'dark';
  boutonTheme.innerHTML = s ? ICONE_SOLEIL : ICONE_LUNE;
  boutonTheme.setAttribute('aria-label', s ? 'Passer au thème clair' : 'Passer au thème sombre');
};
boutonTheme.addEventListener('click', () => {
  const t = themeActuel() === 'dark' ? 'light' : 'dark';
  html.dataset.theme = t;
  try { localStorage.setItem('nf-theme', t); } catch (e) {}
  majIconeTheme();
});
sombreSysteme.addEventListener('change', majIconeTheme);
majIconeTheme();

/* ———————————————————— En-tête et défilement ———————————————————— */
const entete = $('#entete');
const liensMenu = $$('.menu a');
const sectionsMenu = liensMenu.map((a) => $(a.getAttribute('href')));
let tickDefil = false;
const surDefilement = () => {
  tickDefil = false;
  const y = scrollY;
  entete.classList.toggle('defile', y > 12);
  const max = document.documentElement.scrollHeight - innerHeight;
  entete.style.setProperty('--av', max > 0 ? (y / max).toFixed(4) : 0);
  let actif = -1;
  sectionsMenu.forEach((s, i) => { if (s && s.getBoundingClientRect().top < innerHeight * .4) actif = i; });
  liensMenu.forEach((a, i) => a.classList.toggle('actif', i === actif));
  manifesteDefile();
};
addEventListener('scroll', () => { if (!tickDefil) { tickDefil = true; requestAnimationFrame(surDefilement); } }, { passive: true });

/* ———————————————————— Apparitions ———————————————————— */
// Découpe un titre en mots, en gardant <em> et <br>.
function decouperMots(el) {
  let i = 0;
  const marcher = (noeud) => {
    [...noeud.childNodes].forEach((n) => {
      if (n.nodeType === 3) {
        const frag = document.createDocumentFragment();
        n.textContent.split(/(\s+)/).forEach((morceau) => {
          if (!morceau) return;
          if (/^\s+$/.test(morceau)) { frag.append(' '); return; }
          const s = document.createElement('span');
          s.className = 'mot'; s.style.setProperty('--i', i++); s.textContent = morceau;
          frag.append(s);
        });
        n.replaceWith(frag);
      } else if (n.nodeType === 1 && n.tagName !== 'BR') marcher(n);
    });
  };
  marcher(el);
}
$$('.mots').forEach(decouperMots);

const observeur = new IntersectionObserver((entrees) => {
  entrees.forEach((e) => {
    if (!e.isIntersecting) return;
    e.target.classList.add('vu');
    e.target.dispatchEvent(new CustomEvent('visible'));
    observeur.unobserve(e.target);
  });
}, { threshold: .18, rootMargin: '0px 0px -6% 0px' });
$$('[data-rev], .mots, .registre, .embleme-pied, #jj-tuile, .chiffres-c').forEach((el) => observeur.observe(el));

// Compteurs qui montent jusqu'à leur valeur quand ils apparaissent.
function compter(el) {
  const fin = +el.dataset.compte; const t0 = performance.now(); const duree = ANIME ? 1400 : 0;
  const pas = (t) => {
    const p = duree ? borne((t - t0) / duree, 0, 1) : 1;
    el.textContent = Math.round(fin * (1 - Math.pow(1 - p, 3)));
    if (p < 1) requestAnimationFrame(pas);
  };
  requestAnimationFrame(pas);
}
$$('.chiffres-c').forEach((c) => c.addEventListener('visible', () => $$('[data-compte]', c).forEach(compter)));

// Lumière qui suit le pointeur (boutons et tuiles).
document.addEventListener('pointermove', (e) => {
  const b = e.target.closest('.bouton');
  if (b) { const r = b.getBoundingClientRect(); b.style.setProperty('--bx', `${e.clientX - r.left}px`); b.style.setProperty('--by', `${e.clientY - r.top}px`); }
  const t = e.target.closest('.tuile');
  if (t) { const r = t.getBoundingClientRect(); t.style.setProperty('--mx', `${e.clientX - r.left}px`); t.style.setProperty('--my', `${e.clientY - r.top}px`); }
}, { passive: true });

/* ———————————————————— Mots cachés (commun à l'ouverture et à l'essai) ———————————————————— */
// Trouve le mot sous le pointeur, même s'il n'était pas préparé, et l'entoure d'un <span class="m">.
function motSousPointeur(e, racine) {
  let deja = e.target.closest('.m');
  if (deja && racine.contains(deja)) return deja;
  let noeud, decalage;
  if (document.caretPositionFromPoint) { const p = document.caretPositionFromPoint(e.clientX, e.clientY); if (p) { noeud = p.offsetNode; decalage = p.offset; } }
  else if (document.caretRangeFromPoint) { const r = document.caretRangeFromPoint(e.clientX, e.clientY); if (r) { noeud = r.startContainer; decalage = r.startOffset; } }
  if (!noeud || noeud.nodeType !== 3 || !racine.contains(noeud)) return null;
  if (noeud.parentElement.closest('.app-sur, .app-chemin, h4, h5, .seg, .def b')) return null;
  const t = noeud.textContent;
  const lettre = /[\p{L}\p{N}\-]/u;
  let a = decalage, b = decalage;
  while (a > 0 && (lettre.test(t[a - 1]) || (t[a - 1] === '.' && /\d/.test(t[a - 2] || '') && /\d/.test(t[a] || '')))) a--;
  while (b < t.length && (lettre.test(t[b]) || (t[b] === '.' && /\d/.test(t[b - 1] || '') && /\d/.test(t[b + 1] || '')))) b++;
  if (b - a < 2) return null;
  const r = document.createRange(); r.setStart(noeud, a); r.setEnd(noeud, b);
  const s = document.createElement('span'); s.className = 'm';
  r.surroundContents(s);
  return s;
}
function numeroterCaches(racine) {
  $$('.m.cache', racine).forEach((m, i) => {
    let sup = $('sup', m); if (!sup) { sup = document.createElement('sup'); m.append(sup); }
    sup.textContent = `c${i + 1}`;
  });
  $$('.m:not(.cache) sup', racine).forEach((s) => s.remove());
}
// Phrase de la carte : le bloc du mot, avec une case à la place du mot.
function phraseAvecTrou(m) {
  const bloc = m.closest('li, p, .encadre') || m.parentElement;
  const copie = bloc.cloneNode(true);
  $$('sup, .app-sur', copie).forEach((s) => s.remove());
  const cible = [...copie.querySelectorAll('.m')][[...bloc.querySelectorAll('.m')].indexOf(m)];
  $$('.m', copie).forEach((x) => { if (x !== cible) x.replaceWith(document.createTextNode(x.textContent)); });
  const trou = document.createElement('span'); trou.className = 'trou'; cible.replaceWith(trou);
  return copie.innerHTML.trim();
}
const texteMot = (m) => [...m.childNodes].filter((n) => n.nodeName !== 'SUP').map((n) => n.textContent).join('').trim();

/* ———————————————————— Ouverture ———————————————————— */
(() => {
  const ouverture = $('.ouverture');
  const scene = $('#scene-ouverture');
  const tel = $('#tel-ouverture');
  const note = $('#note-ouverture');
  const pile = $('#pile-ouverture');
  const nb = $('#nb-ouverture');
  const bulle = $('#bulle-ouverture');
  const indice = $('#mot-indice');
  let touche = false; let n = 0;
  indice.classList.add('sonde');

  ouverture.addEventListener('pointermove', (e) => {
    const r = ouverture.getBoundingClientRect();
    ouverture.style.setProperty('--hx', `${e.clientX - r.left}px`);
    ouverture.style.setProperty('--hy', `${e.clientY - r.top}px`);
    if (!ANIME || innerWidth < 960) return;
    const sr = scene.getBoundingClientRect();
    const dx = (e.clientX - (sr.left + sr.width / 2)) / innerWidth;
    const dy = (e.clientY - (sr.top + sr.height / 2)) / innerHeight;
    tel.style.setProperty('--ry', `${-8 + dx * 14}deg`);
    tel.style.setProperty('--rx', `${4 - dy * 10}deg`);
  });

  function basculer(m) {
    m.classList.remove('sonde');
    const cache = !m.classList.contains('cache');
    m.classList.toggle('cache', cache);
    numeroterCaches(note);
    if (cache) {
      n++;
      if (!m.dataset.k) m.dataset.k = `o${Math.random().toString(36).slice(2, 8)}`;
      const c = document.createElement('div');
      c.className = 'carte-nee entre'; c.dataset.k = m.dataset.k;
      c.innerHTML = `<span class="app-sur">Mot caché · Histoire contemporaine</span><p>${phraseAvecTrou(m)}</p>`;
      pile.append(c);
    } else {
      n--;
      const c = $(`.carte-nee[data-k="${m.dataset.k}"]`, pile); if (c) c.remove();
    }
    const cartes = $$('.carte-nee', pile);
    cartes.forEach((c, i) => {
      const rang = cartes.length - 1 - i;
      c.style.transform = rang ? `translateY(${-rang * 12}px) scale(${1 - rang * .05})` : '';
      c.style.opacity = rang > 2 ? 0 : 1 - rang * .22;
      c.style.zIndex = 10 - rang;
    });
    nb.textContent = n;
    nb.nextElementSibling.textContent = n > 1 ? 'cartes créées' : 'carte créée';
  }
  note.addEventListener('click', (e) => {
    const m = motSousPointeur(e, note); if (!m) return;
    if (!touche) { touche = true; bulle.classList.add('partie'); }
    basculer(m);
  });
  // Si personne ne touche, l'app montre le geste une fois.
  scene.addEventListener('visible', async () => {
    await pause(3200);
    if (!touche && !indice.classList.contains('cache')) basculer(indice);
  });
})();

/* ———————————————————— Manifeste ———————————————————— */
const manifeste = $('#texte-manifeste');
const motsManifeste = [];
(() => {
  const marcher = (noeud, classe) => {
    [...noeud.childNodes].forEach((n) => {
      if (n.nodeType === 3) {
        const frag = document.createDocumentFragment();
        n.textContent.split(/(\s+)/).forEach((m) => {
          if (!m) return;
          if (/^\s+$/.test(m)) { frag.append(' '); return; }
          const s = document.createElement('span'); s.className = `mm ${classe || ''}`; s.textContent = m; frag.append(s); motsManifeste.push(s);
        });
        n.replaceWith(frag);
      } else if (n.nodeType === 1) marcher(n, n.dataset.c);
    });
  };
  marcher(manifeste);
})();
function manifesteDefile() {
  const r = manifeste.getBoundingClientRect();
  const p = borne((innerHeight * .82 - r.top) / (r.height + innerHeight * .25), 0, 1);
  const total = motsManifeste.length;
  motsManifeste.forEach((m, i) => {
    const o = borne((p * total * 1.15 - i) / 3, 0, 1);
    m.style.setProperty('--o', (.14 + o * .86).toFixed(3));
  });
}
if (!ANIME) motsManifeste.forEach((m) => m.style.setProperty('--o', 1));

/* ———————————————————— Fleur (focus) ———————————————————— */
function fleurSVG(classe = '') {
  const petale = 'M100 98 C 76 80 66 46 84 26 C 92 18 108 18 116 26 C 134 46 124 80 100 98 Z';
  let p = '';
  for (let i = 0; i < 5; i++) p += `<g transform="rotate(${i * 72} 100 100)"><g class="p" data-i="${i}" style="transform:scale(.42)"><path d="${petale}"/></g></g>`;
  return `<svg class="fleur ${classe}" viewBox="0 0 200 200" aria-hidden="true">${p}<ellipse class="bouton-f" cx="100" cy="88" rx="10" ry="16"/><circle class="coeur" cx="100" cy="102" r="7"/></svg>`;
}
function fleurOuvrir(svg, nb) {
  $$('.p', svg).forEach((p, i) => { const o = i < nb; p.classList.toggle('ouvert', o); p.style.transform = `scale(${o ? 1 : .42})`; });
  const b = $('.bouton-f', svg); if (b) b.style.transform = `scale(${1 - nb * .12})`;
}
// Tuile : la fleur s'ouvre et se referme lentement, en boucle.
(() => {
  const el = $('#fleur-tuile'); el.innerHTML = fleurSVG(); const svg = $('svg', el);
  let n = 0;
  const cycle = () => { n = (n + 1) % 7; fleurOuvrir(svg, Math.min(n, 5)); };
  if (ANIME) setInterval(cycle, 1500); else fleurOuvrir(svg, 5);
})();

/* ———————————————————— Écrans de l'app ———————————————————— */
const ONGLETS = [['accueil', 'Accueil', 'o-accueil'], ['notes', 'Notes', 'o-notes'], ['reviser', 'Réviser', 'o-reviser'], ['focus', 'Focus', 'o-focus'], ['collection', 'Collection', 'o-collection']];
function ongletsHTML(actif, badge = 0, interactif = false) {
  return ONGLETS.map(([id, nom, ic]) => {
    const tag = interactif ? 'button' : 'span';
    const attrs = interactif ? ` type="button" data-onglet="${id}"${id === actif ? ' aria-current="page"' : ''}` : '';
    const pastille = id === 'reviser' && badge ? `<b class="pastille">${badge}</b>` : '';
    return `<${tag} class="${id === actif ? 'actif' : ''}"${attrs}>${svgUse(ic)}${nom}${pastille}</${tag}>`;
  }).join('');
}
const segHTML = (items, actif, clair = false, attr = 'data-v') => {
  const i = items.findIndex(([v]) => v === actif);
  return `<div class="seg${clair ? ' clair' : ''}"><span class="curseur-seg" style="width:calc(${100 / items.length}% - 2px);transform:translateX(${i * 100}%)"></span>${items.map(([v, t]) => `<button type="button" ${attr}="${v}" class="${v === actif ? 'actif' : ''}">${t}</button>`).join('')}</div>`;
};
const puceP = (n, id = '') => `<span class="puce-petales"${id ? ` id="${id}"` : ''}>${svgUse('fleur-p')}<span>${n}</span></span>`;
const anneauHTML = (val, unite, pct) => `<div class="anneau-j"><svg viewBox="0 0 100 100"><circle class="fond-a" cx="50" cy="50" r="44" fill="none" stroke-width="7"/><circle class="arc-a" cx="50" cy="50" r="44" fill="none" stroke-width="7" stroke-linecap="round" pathLength="100" stroke-dasharray="100" stroke-dashoffset="${100 - pct}"/></svg><div class="val"><b>${val}</b><span>${unite}</span></div></div>`;

const NOTE_INFLATION = (mode) => `
  <div style="margin:2px 0 12px">${segHTML([['ecrire', 'Écrire'], ['cacher', 'Cacher'], ['entrainer', "S'entraîner"]], mode, true)}</div>
  <span class="app-chemin">Microéconomie › Chapitre 4</span>
  <h4 class="app-h" style="font-size:22px;margin:2px 0 6px">L'inflation</h4>
  <p>Hausse <b>durable et générale</b> du niveau des prix.</p>
  <h5>Mesure</h5>
  <ul><li>En France, l'Insee la mesure avec l'<span class="m" data-r="1">indice des prix à la consommation</span>.</li><li>La BCE vise une inflation de <span class="m" data-r="2">2 %</span> à moyen terme.</li></ul>
  <h5>Causes</h5>
  <p class="frappe"></p>`;

const RECIT = {
  ecrire: {
    onglet: 'notes',
    html: () => `<div class="note-app mode-ecrire">${NOTE_INFLATION('ecrire')}</div>
      <div style="position:absolute;left:12px;right:12px;bottom:10px;display:flex;justify-content:space-around;padding:8px;border-radius:14px;background:var(--surface);box-shadow:var(--ombre);font-size:12px;font-weight:700;color:var(--encre)"><span>Aa</span><span>B</span><span style="font-style:italic">I</span><span>•</span><span style="color:var(--jade)">::</span><span>▢</span></div>`,
    async jouer(v, vivant) {
      const p = $('.frappe', v); const t = "Demande supérieure à l'offre, hausse des coûts de production.";
      for (let i = 0; i <= t.length && vivant(); i++) { p.innerHTML = `${t.slice(0, i)}<span style="display:inline-block;width:1.5px;height:1.1em;background:var(--jade);vertical-align:-.2em;margin-left:1px"></span>`; await pause(38); }
    },
  },
  cacher: {
    onglet: 'notes',
    html: () => `<div class="note-app mode-cacher">${NOTE_INFLATION('cacher')}</div><div id="bulle-recit" style="position:absolute;left:18px;right:18px;bottom:12px;display:flex;gap:8px;align-items:center;padding:10px 12px;border-radius:14px;background:var(--jade);color:var(--sur-jade);font-size:11.5px;font-weight:600;opacity:0;transform:translateY(10px);transition:all .6s var(--lent)">${svgUse('o-reviser')}<span>2 cartes créées dans ce cours</span></div>`,
    async jouer(v, vivant) {
      $('.frappe', v).textContent = "Demande supérieure à l'offre, hausse des coûts de production.";
      for (const r of ['1', '2']) { await pause(900); if (!vivant()) return; const m = $(`.m[data-r="${r}"]`, v); m.classList.add('cache'); numeroterCaches(v); }
      await pause(500); const b = $('#bulle-recit', v); if (b && vivant()) { b.style.opacity = 1; b.style.transform = 'none'; b.querySelector('svg').style.cssText = 'width:16px;height:16px'; }
    },
  },
  reviser: {
    onglet: 'reviser',
    html: () => `<div class="haut-revision" style="margin-top:4px"><span style="font-size:16px">✕</span><div class="barre"><i style="--p:.3"></i><span>4 / 12 · Microéconomie</span></div>${puceP('12/50')}</div>
      <div class="flash" style="margin-top:16px;min-height:300px"><div><span class="app-sur">Mot caché</span><div class="app-chemin" style="margin-top:4px">Microéconomie › L'inflation › Mesure</div></div><p class="q">La BCE vise une inflation de <span class="trou" style="min-width:46px"></span> à moyen terme.</p><span class="src">Voir la note source</span></div>
      <div class="choix-note"><button class="encore">Encore<small>dans la séance</small></button><button>Difficile<small>dans la séance</small></button><button class="bien">Bien<small>dans la séance</small></button><button>Facile<small>dans 15 j</small></button></div>`,
    async jouer(v, vivant) {
      await pause(1300); if (!vivant()) return;
      const q = $('.q', v); q.innerHTML = 'La BCE vise une inflation de <span class="r">2 %</span> à moyen terme.';
      await pause(1100); if (!vivant()) return;
      const b = $('.choix-note .bien', v); b.classList.add('presse');
      const pu = $('.puce-petales span', v); pu.textContent = '13/50'; pu.parentElement.classList.add('pop');
      $('.barre i', v).style.setProperty('--p', .38);
    },
  },
  jourj: {
    onglet: 'reviser',
    html: () => `<div style="display:flex;justify-content:space-between;font-size:16px;margin:0 0 8px"><span>←</span><span>···</span></div>
      <span class="app-sur">Jour J · dans 23 jours</span>
      <h4 class="app-h" style="font-size:22px;line-height:1.1;margin:4px 0 2px">Partiel d'histoire contemporaine</h4>
      <div class="app-chemin" style="margin-bottom:10px">${dateLongue(dansJours(23))} · Histoire contemporaine</div>
      <div class="app-carte" style="display:flex;gap:12px;align-items:center">${anneauHTML('64 %', 'vues', 0)}<div style="display:grid;gap:3px;font-size:11px"><b style="color:var(--encre)">18 sues sur 28 · 6 vues aujourd'hui</b><span class="attenue">Une carte vue devient sue quand tu la réussis de nouveau.</span><b style="color:var(--jade)">Le jour J, tu en sauras environ 91 % (estimation)</b></div></div>
      <div class="app-carte" style="margin-top:10px;border-left:3px solid var(--jade)"><span class="app-sur" style="color:var(--attenue)">S'entraîner</span><div class="app-h" style="font-size:17px;margin:3px 0 8px">Une série sur tout le programme</div><div class="chips-app"><span class="sel">Tout, au hasard</span><span>Mes cartes fragiles</span><span>Seulement les QCM</span></div><button class="bouton-app" style="margin-top:10px" tabindex="-1">Commencer · 28 cartes</button></div>`,
    async jouer(v, vivant) { await pause(300); if (!vivant()) return; const a = $('.arc-a', v); a.style.strokeDashoffset = 36; },
  },
};

/* ———————————————————— Récit ———————————————————— */
(() => {
  const vue = $('#vue-recit'); const ongletsR = $('#onglets-recit'); const jalons = $$('#jalons i');
  const etapes = $$('.etape');
  let jeton = 0; let actuel = null;
  async function montrer(nom) {
    if (nom === actuel) return; actuel = nom; const moi = ++jeton;
    vue.classList.add('sort'); await pause(ANIME ? 380 : 0); if (moi !== jeton) return;
    vue.innerHTML = RECIT[nom].html(); ongletsR.innerHTML = ongletsHTML(RECIT[nom].onglet, nom === 'reviser' ? 8 : 0);
    vue.classList.remove('sort');
    RECIT[nom].jouer(vue, () => moi === jeton);
  }
  const obs = new IntersectionObserver((es) => es.forEach((e) => {
    if (!e.isIntersecting) return;
    etapes.forEach((x) => x.classList.toggle('active', x === e.target));
    const i = etapes.indexOf(e.target); jalons.forEach((j, k) => j.classList.toggle('on', k === i));
    montrer(e.target.dataset.ecran);
  }), { rootMargin: '-45% 0px -45% 0px' });
  etapes.forEach((e) => obs.observe(e));
  montrer('ecrire');
  // Sur téléphone, chaque étape a son propre écran, joué à son apparition.
  etapes.forEach((et) => {
    const zone = $('.tel-mobile', et); const nom = et.dataset.ecran;
    zone.innerHTML = `<div class="tel"><div class="ecran"><span class="ile"></span><div class="barre-etat"><span>9:41</span><span class="icones"><b></b><i></i></span></div><div class="vue-app">${RECIT[nom].html()}</div><nav class="onglets">${ongletsHTML(RECIT[nom].onglet)}</nav></div></div>`;
    zone.setAttribute('aria-hidden', 'true');
    const o = new IntersectionObserver(([e]) => { if (e.isIntersecting && getComputedStyle(zone).display !== 'none') { RECIT[nom].jouer($('.vue-app', zone), () => true); o.disconnect(); } }, { threshold: .5 });
    o.observe(zone);
  });
})();

/* ———————————————————— Tuiles de la 1.0 ———————————————————— */
// QCM
(() => {
  const box = $('#qcm-tuile'); const boutons = $$('button', box); const retour = $('.retour', box);
  boutons.forEach((b) => b.addEventListener('click', () => {
    const ok = b.dataset.ok === '1';
    boutons.forEach((x) => { x.disabled = true; if (x.dataset.ok === '1') { x.classList.add('juste'); x.querySelector('i').innerHTML = '✓'; } else if (x !== b) x.classList.add('eteint'); });
    if (!ok) { b.classList.add('faux'); b.querySelector('i').textContent = '✕'; }
    const v = $('.verdict', retour);
    v.classList.toggle('non', !ok);
    v.innerHTML = ok ? `Juste <span class="gain">${svgUse('petale')}+1 pétale</span>` : 'Pas tout à fait';
    retour.classList.add('vu');
    if (!$('.rejouer', retour)) { const r = document.createElement('button'); r.type = 'button'; r.className = 'reinit rejouer'; r.textContent = 'Rejouer'; r.style.justifySelf = 'start'; retour.append(r); r.addEventListener('click', () => { boutons.forEach((x, i) => { x.disabled = false; x.className = ''; x.querySelector('i').textContent = 'ABCD'[i]; }); retour.classList.remove('vu'); }); }
    if (ok) volerPetale(b);
  }));
})();
// Jour J
$('#jj-tuile').addEventListener('visible', (e) => {
  const t = e.currentTarget; $('.arc-a', t).style.strokeDashoffset = 36; $$('[data-compte]', t).forEach(compter);
});
// Définition
$('#carte-def').addEventListener('click', (e) => e.currentTarget.classList.toggle('tourne'));
// Clavier
(() => {
  const tuile = $('#touches').closest('.tuile'); tuile.tabIndex = 0; tuile.setAttribute('aria-label', 'Démonstration du clavier en révision');
  const sortie = $('#fsrs-sortie'); let visible = false; let montree = false;
  new IntersectionObserver(([e]) => { visible = e.intersectionRatio > .6; }, { threshold: [0, .6, 1] }).observe(tuile);
  const textes = {
    ' ': () => { montree = true; return 'Réponse affichée. Note-toi de <b>1</b> à <b>4</b>.'; },
    1: () => '<b>Encore</b> : la carte revient dans la séance.',
    2: () => '<b>Difficile</b> : elle revient dans la séance, un peu plus tard.',
    3: () => '<b>Bien</b> : encore une fois aujourd\'hui, puis dans quelques jours.',
    4: () => '<b>Facile</b> : elle ne reviendra pas avant plusieurs jours.',
  };
  const presser = (k) => {
    const kbd = $(`kbd[data-k="${k}"]`, tuile); if (!kbd) return;
    kbd.classList.add('appui'); setTimeout(() => kbd.classList.remove('appui'), 160);
    sortie.innerHTML = (k !== ' ' && !montree) ? 'D\'abord <b>Espace</b> pour voir la réponse.' : textes[k]();
    if (k !== ' ' && montree) montree = false;
  };
  addEventListener('keydown', (e) => {
    if (e.target.closest('input, textarea, [contenteditable="true"]')) return;
    if (e.key === ' ' && document.activeElement !== tuile) return;
    if (!visible && document.activeElement !== tuile) return;
    if ([' ', '1', '2', '3', '4'].includes(e.key)) { e.preventDefault(); presser(e.key); }
  });
  $$('kbd', tuile).forEach((k) => k.addEventListener('click', () => { tuile.focus({ preventScroll: true }); presser(k.dataset.k); }));
})();

// Un pétale qui s'envole vers une cible (la jauge de l'essai par défaut).
function volerPetale(depuis, vers = $('#jauge'), nb = 1) {
  if (!ANIME) return;
  const a = depuis.getBoundingClientRect(); const b = (vers || depuis).getBoundingClientRect();
  for (let i = 0; i < Math.min(nb, 6); i++) {
    const p = document.createElement('div'); p.className = 'vol-petale'; p.innerHTML = svgUse('petale');
    p.querySelector('svg').style.cssText = 'width:100%;height:100%';
    p.style.left = `${a.left + a.width / 2 - 9 + (Math.random() - .5) * 30}px`; p.style.top = `${a.top + a.height / 2 - 9}px`;
    document.body.append(p);
    const visibleCible = b.top > 0 && b.bottom < innerHeight;
    const dx = visibleCible ? b.left + b.width / 2 - a.left - a.width / 2 : (Math.random() - .5) * 60;
    const dy = visibleCible ? b.top + b.height / 2 - a.top - a.height / 2 : -90;
    setTimeout(() => { p.style.transform = `translate(${dx}px, ${dy}px) rotate(${200 + Math.random() * 160}deg) scale(.7)`; p.style.opacity = visibleCible ? .9 : 0; }, 30 + i * 90);
    setTimeout(() => p.remove(), 1200 + i * 90);
  }
}

/* ———————————————————— Essai : l'app dans la page ———————————————————— */
const RARETES = ['commune', 'peuCommune', 'rare', 'epique', 'legendaire'];
const NOM_RARETE = { commune: 'Commune', peuCommune: 'Peu commune', rare: 'Rare', epique: 'Épique', legendaire: 'Légendaire' };
const POIDS = { commune: 700, peuCommune: 220, rare: 60, epique: 17, legendaire: 3 };
const COULEUR_R = { commune: '#9AA59F', peuCommune: '#2F5D50', rare: '#4F6470', epique: '#8A6A35', legendaire: '#E6C98E' };
const COULEUR_FAM = { Animaux: '#6B8F7A', Droit: '#4F6470', Inventions: '#9A7A45', Monuments: '#A08A62', Cuisine: '#9C6B5A', Pays: '#2F5D50', France: '#6F7B75' };
const GAIN = 5; // Dans l'essai, chaque gain compte cinq fois (dit sur la page).
const PRIX = 50;

const NOTE_REPUBLIQUE = `
  <span class="app-chemin">Droit constitutionnel › La Ve République</span>
  <h5>Naissance</h5>
  <p>La Constitution de la Ve République est adoptée par référendum en <span class="m cache">1958</span>.</p>
  <h5>Le président</h5>
  <p>Depuis le référendum de 2000, le mandat du président dure cinq ans : c'est le <span class="m cache">quinquennat</span>.</p>
  <p>Le président de la République nomme le Premier ministre (article 8).</p>
  <h5>Le gouvernement et le Parlement</h5>
  <p>Avec l'<span class="m cache">article 49.3</span>, le gouvernement engage sa responsabilité sur le vote d'un texte.</p>
  <ul>
    <li class="def"><b>Motion de censure</b> <span class="sep">::</span> vote de l'Assemblée nationale qui peut renverser le gouvernement.</li>
    <li class="def"><b>Bicamérisme</b> <span class="sep">::</span> Parlement composé de deux chambres, l'Assemblée nationale et le Sénat.</li>
  </ul>
  <div class="encadre"><span class="app-sur">Attention</span>Le Sénat ne peut pas renverser le gouvernement : seule l'Assemblée nationale le peut.</div>`;

const CARTES_FIXES = [
  { id: 'f1', type: 'Mot caché', chemin: 'Espagnol › Ser ou estar', q: 'Ser ou estar : la fiesta <span class="trou"></span> en mi casa.', r: 'es', rHtml: 'Ser ou estar : la fiesta <span class="r">es</span> en mi casa.' },
  { id: 'f2', type: 'Question', chemin: 'Biologie cellulaire › La cellule', q: 'Quel organite produit l\'essentiel de l\'énergie de la cellule ?', r: 'La mitochondrie, sous forme d\'ATP.' },
];

const S = {};
function etatInitial() {
  Object.assign(S, { onglet: 'accueil', petales: 50, revues: new Set(), file: [], courante: null, retournee: false, gagnesSeance: 0, revueSeance: 0,
    noteMode: 'cacher', niveau: 'difficile', focus: { duree: 25, ecoule: 0, marche: false, fini: false, mode: '25' }, album: [], premierBooster: true,
    taches: new Set() });
}
etatInitial();

const vueE = $('#vue-essai'); const ongletsE = $('#onglets-essai'); const ecranE = $('#ecran-essai'); const guide = $('#guide');
let noteNoeud = null; let minuteur = null;

function creerNote() {
  noteNoeud = document.createElement('div');
  noteNoeud.className = 'note-app';
  noteNoeud.innerHTML = NOTE_REPUBLIQUE;
  numeroterCaches(noteNoeud);
  noteNoeud.addEventListener('click', (e) => {
    if (S.noteMode === 'cacher') {
      const m = motSousPointeur(e, noteNoeud); if (!m || m.closest('.def b')) return;
      m.classList.toggle('cache'); numeroterCaches(noteNoeud); fait('cacher'); majBadge(); majPiedNote();
    } else if (S.noteMode === 'entrainer') {
      const m = e.target.closest('.m.cache.tire'); if (!m) return;
      m.classList.add('trouve'); majPiedNote(); fait('entrainer');
    }
  });
  noteNoeud.addEventListener('input', () => fait('ecrire'));
}

// Les cartes du jour : les mots cachés de la note, ses définitions et deux cartes d'autres classeurs.
function cartesDuJour() {
  const cartes = [];
  $$('.m.cache', noteNoeud).forEach((m) => {
    if (!m.dataset.k) m.dataset.k = `m${Math.random().toString(36).slice(2, 8)}`;
    const mot = texteMot(m);
    cartes.push({ id: m.dataset.k, type: 'Mot caché', chemin: 'Droit constitutionnel › La Ve République', q: phraseAvecTrou(m), r: mot, rHtml: phraseAvecTrou(m).replace('<span class="trou"></span>', `<span class="r">${mot}</span>`) });
  });
  $$('.def', noteNoeud).forEach((d, i) => {
    const terme = $('b', d).textContent; const def = d.textContent.split('::')[1].trim();
    cartes.push({ id: `d${i}`, type: 'Définition', chemin: 'Droit constitutionnel › La Ve République', q: terme, r: def.charAt(0).toUpperCase() + def.slice(1) });
  });
  return [...cartes, ...CARTES_FIXES];
}
const aReviser = () => cartesDuJour().filter((c) => !S.revues.has(c.id));

function majBadge() {
  const n = aReviser().length;
  const p = $('.pastille', ongletsE);
  if (p) { if (n) p.textContent = n; else p.remove(); }
  else if (n) { const b = $('[data-onglet="reviser"]', ongletsE); b.insertAdjacentHTML('beforeend', `<b class="pastille">${n}</b>`); }
}
function majJauge(bump) {
  const j = borne(S.petales / PRIX, 0, 1);
  $('#jauge').style.setProperty('--j', j);
  $('#jauge-texte').textContent = S.petales >= PRIX ? `${S.petales} pétales · prêt` : `${S.petales} / ${PRIX}`;
  $('#b-boo').classList.toggle('allume', S.petales >= PRIX);
  if (bump) { const b = $('#b-pet'); b.classList.add('allume'); setTimeout(() => b.classList.remove('allume'), 1400); }
  $$('.puce-petales', ecranE).forEach((p) => { if (p.id === 'puce-e') { p.querySelector('span').textContent = S.petales; p.classList.remove('pop'); void p.offsetWidth; p.classList.add('pop'); } });
}
function gagner(n, depuis) { S.petales += n * GAIN; majJauge(true); volerPetale(depuis || ecranE, $('#jauge'), n); }

const GUIDES = {
  accueil: { titre: 'Ton tableau de bord.', texte: 'Chaque matin, l\'Accueil te dit combien de cartes t\'attendent et où tu en es pour ton prochain examen.', taches: [['commencer', 'Lance la révision du jour']] },
  notes: { titre: 'Cache un mot, c\'est une carte.', texte: 'Trois mots sont déjà cachés dans ce cours. En mode Cacher, touche n\'importe quel mot. S\'entraîner te fait chercher les mots cachés.', taches: [['cacher', 'Cache un mot de ton choix'], ['entrainer', 'Trouve un mot en mode S\'entraîner'], ['ecrire', 'Écris dans la note en mode Écrire']] },
  reviser: { titre: 'Chaque carte, au bon moment.', texte: 'Touche la carte pour voir la réponse, puis dis comment ça s\'est passé. Les mots que tu viens de cacher sont déjà là.', taches: [['retourner', 'Retourne une carte'], ['noter', 'Note-la, d\'Encore à Facile'], ['finir', 'Termine la séance']] },
  focus: { titre: 'Travaille au calme.', texte: 'Un pétale s\'ouvre toutes les cinq minutes. Ici, le temps est accéléré soixante fois : une seconde vaut une minute.', taches: [['focus', 'Lance une session'], ['petale', 'Regarde le premier pétale s\'ouvrir'], ['fleur', 'Fais fleurir la fleur entière']] },
  collection: { titre: 'Ouvre ton premier booster.', texte: 'Fais glisser ton doigt ou ta souris le long du haut du sachet pour le déchirer. Les cartes sortent de la moins rare à la plus rare.', taches: [['dechirer', 'Déchire un booster'], ['reveler', 'Révèle les cinq cartes']] },
};
function majGuide(anim) {
  const g = GUIDES[S.onglet];
  guide.innerHTML = `<span class="surtitre nu">${ONGLETS.find((o) => o[0] === S.onglet)[1]}</span><h3>${g.titre}</h3><p>${g.texte}</p><ul class="a-faire">${g.taches.map(([k, t]) => `<li class="${S.taches.has(k) ? 'fait' : ''}">${t}</li>`).join('')}</ul>`;
  if (anim) { guide.classList.remove('guide-change'); void guide.offsetWidth; guide.classList.add('guide-change'); }
}
function fait(k) { if (S.taches.has(k)) return; S.taches.add(k); majGuide(false); }

function changerOnglet(o) {
  // Le minuteur du focus continue quand on change d'onglet, comme dans l'app.
  if (S.onglet === 'reviser' && o !== 'reviser' && !S.courante && !S.file.length) S.seance = false;
  S.onglet = o; rendre(); majGuide(true);
}
ongletsE.addEventListener('click', (e) => { const b = e.target.closest('[data-onglet]'); if (b) changerOnglet(b.dataset.onglet); });

function rendre() {
  if (!noteNoeud) creerNote();
  ongletsE.innerHTML = ongletsHTML(S.onglet, aReviser().length, true);
  vueE.scrollTop = 0;
  ({ accueil: rendreAccueil, notes: rendreNotes, reviser: rendreReviser, focus: rendreFocus, collection: rendreCollection })[S.onglet]();
}

/* Accueil */
function rendreAccueil() {
  const n = aReviser().length; const total = cartesDuJour().length; const vues = S.revues.size / total;
  vueE.innerHTML = `
    <div class="acc-tete"><div><small>${dateLongue(ajd)}</small><span class="app-h">Bonjour</span></div>${puceP(S.petales, 'puce-e')}</div>
    <div class="carte-jour${n ? '' : ' vide'}"><span class="app-sur">${n ? 'Révision du jour · 3 classeurs' : 'Révision du jour'}</span>
      <div class="gros">${n ? `<b>${n}</b><span>${n > 1 ? 'cartes' : 'carte'} · ${Math.max(1, Math.round(n * .3))} min</span>` : '<b>Tout est révisé.</b>'}</div>
      ${n ? '<button class="bouton-app" data-aller="reviser">Commencer →</button>' : '<span style="font-size:11.5px;opacity:.85">Reviens demain pour les suivantes.</span>'}</div>
    <div class="app-carte" style="margin-top:10px"><div style="display:flex;justify-content:space-between;align-items:baseline"><span class="app-h" style="font-size:16px">Prochain examen</span><span style="font-size:11px;color:var(--jade);font-weight:600">Voir le plan ›</span></div>
      <div style="display:flex;gap:12px;align-items:center;margin-top:8px">${anneauHTML('23', 'jours', 100 - 23 / 40 * 100)}
      <div style="display:grid;gap:5px;flex:1"><b style="font-size:12px;color:var(--encre);line-height:1.25">Partiel de droit constitutionnel</b><span style="font-size:10.5px" class="attenue">${dateLongue(dansJours(23))}</span>
      <div class="ligne-stat"><span><i></i>Cartes vues</span><b>${Math.round(vues * 100)} %</b></div><div class="ligne-stat"><span><i class="j"></i>Mémorisation estimée</span><b>${Math.round(48 + vues * 46)} %</b></div></div></div></div>
    <div class="raccourcis-app">
      <button data-aller="notes">${svgUse('i-plus')}Nouvelle note<small>Droit constit.</small></button>
      <button data-aller="focus">${svgUse('i-horloge')}Focus<small>25 minutes</small></button>
      <button data-aller="collection">${svgUse('o-collection')}Booster<small>${S.petales >= PRIX ? 'Prêt à ouvrir' : `${PRIX - S.petales} pétales`}</small></button>
    </div>`;
  $$('[data-aller]', vueE).forEach((b) => b.addEventListener('click', () => { if (b.dataset.aller === 'reviser') fait('commencer'); changerOnglet(b.dataset.aller); }));
}

/* Notes */
function majPiedNote() {
  const pied = $('#pied-note'); if (!pied) return;
  if (S.noteMode === 'entrainer') {
    const tires = $$('.m.cache.tire', noteNoeud); const vus = tires.filter((m) => m.classList.contains('trouve')).length;
    $('#compte-note', pied).innerHTML = vus === tires.length && tires.length ? '<b>Tout est trouvé</b>' : `${vus} ${vus > 1 ? 'mots vus' : 'mot vu'} sur ${tires.length}`;
  } else if (S.noteMode === 'cacher') {
    const n = $$('.m.cache', noteNoeud).length;
    $('#compte-note', pied).innerHTML = `<b>${pluriel(n, 'mot caché', 'mots cachés')}</b> · ${pluriel(n, 'carte', 'cartes')}`;
  }
}
function tirer() {
  const caches = $$('.m.cache', noteNoeud); caches.forEach((m) => m.classList.remove('tire', 'trouve'));
  const part = { facile: 1 / 3, moyen: 2 / 3, difficile: 1 }[S.niveau];
  melange(caches).slice(0, Math.ceil(caches.length * part)).forEach((m) => m.classList.add('tire'));
}
function rendreNotes() {
  if (!noteNoeud) creerNote();
  vueE.innerHTML = `<div style="margin:2px 0 12px" id="seg-note">${segHTML([['ecrire', 'Écrire'], ['cacher', 'Cacher'], ['entrainer', "S'entraîner"]], S.noteMode, false)}</div><h4 class="app-h" style="font-size:23px;margin:0 0 2px;line-height:1.1">La Ve République</h4>`;
  noteNoeud.className = `note-app mode-${S.noteMode}`;
  noteNoeud.contentEditable = S.noteMode === 'ecrire' ? 'true' : 'false';
  noteNoeud.spellcheck = false; noteNoeud.style.outline = 'none';
  vueE.append(noteNoeud);
  $('#pied-note', ecranE)?.remove();
  if (S.noteMode !== 'ecrire') {
    const pied = document.createElement('div'); pied.className = 'pied-app'; pied.id = 'pied-note';
    pied.innerHTML = S.noteMode === 'entrainer'
      ? `${segHTML([['facile', 'Facile'], ['moyen', 'Moyen'], ['difficile', 'Difficile']], S.niveau, true, 'data-n')}<div class="ligne"><span id="compte-note"></span><span style="display:flex;gap:14px"><button class="lien-app" id="melanger">Mélanger</button><button class="lien-app" id="termine">Terminé</button></span></div>`
      : '<div class="ligne"><span id="compte-note"></span><span>Touche un mot pour le cacher</span></div>';
    ecranE.insertBefore(pied, ongletsE);
    if (S.noteMode === 'entrainer') {
      tirer();
      $$('[data-n]', pied).forEach((b) => b.addEventListener('click', () => { S.niveau = b.dataset.n; rendreNotes(); }));
      $('#melanger', pied).addEventListener('click', () => { tirer(); majPiedNote(); });
      $('#termine', pied).addEventListener('click', () => { S.noteMode = 'cacher'; rendreNotes(); });
    }
    majPiedNote();
  }
  $$('#seg-note [data-v]', vueE).forEach((b) => b.addEventListener('click', () => { S.noteMode = b.dataset.v; rendreNotes(); }));
}

/* Réviser */
function rendreReviser() {
  $('#pied-note', ecranE)?.remove();
  if (!S.seance) { S.file = melange(aReviser()); S.revueSeance = 0; S.gagnesSeance = 0; S.courante = null; S.seance = S.file.length > 0; }
  if (!S.courante) S.courante = S.file.shift() || null;
  if (!S.courante) {
    const fin = S.revueSeance > 0;
    if (fin) fait('finir');
    vueE.innerHTML = `<div style="display:grid;justify-items:center;text-align:center;gap:10px;padding-top:40px">
      <svg style="width:64px;height:72px" aria-hidden="true"><use href="#logo"/></svg>
      <span class="app-sur">${fin ? 'Séance terminée' : 'Révision du jour'}</span>
      <span class="app-h" style="font-size:26px;line-height:1.1">${fin ? 'Bien joué.' : 'Rien à revoir.'}</span>
      <p style="margin:0;font-size:12.5px" class="attenue">${fin ? `${pluriel(S.revueSeance, 'carte révisée', 'cartes révisées')}, ${pluriel(S.gagnesSeance * GAIN, 'pétale gagné', 'pétales gagnés')}. Les prochaines reviendront au moment où tu allais les oublier.` : 'Cache de nouveaux mots dans tes notes : ils deviendront des cartes.'}</p>
      <div style="display:grid;gap:8px;width:100%;margin-top:14px"><button class="bouton-app" data-aller="${S.petales >= PRIX ? 'collection' : 'notes'}">${S.petales >= PRIX ? 'Ouvrir un booster' : 'Cacher d\'autres mots'}</button><button class="bouton-app clair" data-aller="accueil">Retour à l'accueil</button></div></div>`;
    $$('[data-aller]', vueE).forEach((b) => b.addEventListener('click', () => changerOnglet(b.dataset.aller)));
    return;
  }
  const c = S.courante; const total = S.revueSeance + S.file.length + 1;
  vueE.innerHTML = `<div class="haut-revision" style="margin-top:2px"><button class="lien-app" style="font-size:16px;color:var(--encre)" data-aller="accueil" aria-label="Quitter la révision">✕</button><div class="barre"><i style="--p:${S.revueSeance / total}"></i><span>${S.revueSeance + 1} / ${total} · ${c.chemin.split(' › ')[0]}</span></div>${puceP(S.petales, 'puce-e')}</div>
    <div class="flash" id="flash" role="button" tabindex="0" aria-label="Voir la réponse" style="margin-top:14px;min-height:290px;cursor:pointer"><div><span class="app-sur">${c.type}</span><div class="app-chemin" style="margin-top:3px">${c.chemin}</div></div>
      <p class="q">${S.retournee && c.rHtml ? c.rHtml : c.q}</p>
      ${S.retournee && !c.rHtml ? `<div class="rep">${c.r}</div>` : ''}
      <span class="src">${S.retournee ? 'Voir la note source' : 'Touche pour voir la réponse'}</span></div>
    ${S.retournee ? '<div class="choix-note"><button class="encore" data-note="1">Encore<small>dans la séance</small></button><button data-note="2">Difficile<small>dans la séance</small></button><button class="bien" data-note="3">Bien<small>dans la séance</small></button><button data-note="4">Facile<small>dans 15 j</small></button></div>' : '<button class="bouton-app" id="voir" style="margin-top:14px">Voir la réponse</button>'}`;
  $('[data-aller]', vueE).addEventListener('click', () => changerOnglet('accueil'));
  const retourner = () => { if (S.retournee) return; S.retournee = true; fait('retourner'); rendreReviser(); };
  $('#flash').addEventListener('click', retourner);
  $('#flash').addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); retourner(); } });
  $('#voir')?.addEventListener('click', retourner);
  $$('[data-note]', vueE).forEach((b) => b.addEventListener('click', () => noter(+b.dataset.note, b)));
  $('#b-rev').classList.add('allume');
}
function noter(n, bouton) {
  fait('noter');
  const c = S.courante;
  if (!S.revues.has(c.id)) { S.revues.add(c.id); S.revueSeance++; S.gagnesSeance++; gagner(1, bouton); }
  if (n === 1) S.file.splice(Math.min(2, S.file.length), 0, c); // « Encore » : elle revient un peu plus loin dans la séance.
  S.courante = null; S.retournee = false;
  majBadge(); rendreReviser();
  if (!S.courante) $('#b-rev').classList.remove('allume');
}

/* Focus */
function libelleFocus() {
  const f = S.focus; const pas = f.mode === '50' ? 10 : 5;
  const ouverts = Math.min(5, Math.floor(f.ecoule / pas));
  if (f.fini) return 'Session validée';
  if (ouverts >= 5) return 'la fleur est ouverte';
  const prochain = (ouverts + 1) * pas - f.ecoule;
  return `le ${ouverts + 1 === 1 ? '1er' : `${ouverts + 1}e`} pétale s'ouvre dans ${prochain} min`;
}
function majFocus() {
  const f = S.focus; const pas = f.mode === '50' ? 10 : 5;
  const reste = f.mode === 'libre' ? f.ecoule : Math.max(0, f.duree - f.ecoule);
  const chrono = $('#chrono'); if (!chrono) return;
  chrono.textContent = `${String(reste).padStart(2, '0')}:00`;
  $('#sous-f').textContent = `${libelleFocus()} · ${f.mode === 'libre' ? 'Libre' : f.mode === '50' ? '50 / 10' : '25 / 5'}`;
  const ouverts = Math.min(5, Math.floor(f.ecoule / pas));
  fleurOuvrir($('.fleur-app svg', vueE), ouverts);
  if (ouverts >= 1) fait('petale');
  if (ouverts >= 5) fait('fleur');
}
function arreterMinuteur() { clearInterval(minuteur); minuteur = null; }
function terminerFocus(valide) {
  const f = S.focus; arreterMinuteur(); f.marche = false;
  const tranches = Math.floor(f.ecoule / 5);
  if (valide && tranches) { f.fini = true; gagner(tranches, $('.fleur-app', vueE) || ecranE); }
  if (S.onglet === 'focus') rendreFocus();
}
function tic() {
  const f = S.focus; f.ecoule++;
  if (f.mode !== 'libre' && f.ecoule >= f.duree) { terminerFocus(true); return; }
  if (f.mode === 'libre' && f.ecoule >= 60) { terminerFocus(true); return; }
  if (S.onglet === 'focus') majFocus();
}
function rendreFocus() {
  $('#pied-note', ecranE)?.remove();
  const f = S.focus;
  const enCours = f.marche || f.ecoule > 0;
  vueE.innerHTML = `<div class="focus-app">
    ${enCours || f.fini ? '' : segHTML([['25', '25 / 5'], ['50', '50 / 10'], ['libre', 'Libre']], f.mode)}
    <span class="app-sur" style="color:var(--attenue);margin-top:${enCours || f.fini ? 10 : 12}px">Session 1 sur 4</span>
    <span class="app-h" style="font-size:20px">Droit constitutionnel</span>
    <div class="fleur-app">${fleurSVG()}</div>
    <span class="chrono" id="chrono" aria-live="off">25:00</span>
    <span class="sous" id="sous-f"></span>
    ${f.fini ? `<span class="bilan-f">${f.mode === 'libre' ? `${f.ecoule} minutes` : `${f.duree} minutes`} · <span class="gain">${svgUse('petale')}+${Math.floor(f.ecoule / 5) * GAIN} pétales</span></span>` : '<span class="acc">Temps accéléré ×60 pour l\'essai</span>'}
    <div class="actions-f">${f.fini ? '<button class="bouton-app clair" id="f-autre">Nouvelle session</button><button class="bouton-app" id="f-pause">Pause · 5 min</button>' : f.marche ? '<button class="bouton-app clair" id="f-pause">Pause</button><button class="bouton-app" id="f-fin">Terminer</button>' : `<button class="bouton-app clair" id="f-fin"${f.ecoule ? '' : ' disabled'}>Terminer</button><button class="bouton-app" id="f-go">${f.ecoule ? 'Reprendre' : 'Démarrer'}</button>`}</div>
  </div>`;
  if (!f.fini) majFocus(); else { fleurOuvrir($('.fleur-app svg', vueE), 5); $('#chrono').textContent = '00:00'; $('#sous-f').textContent = 'Session validée · ta fleur rejoint le jardin du jour'; }
  $$('[data-v]', vueE).forEach((b) => b.addEventListener('click', () => { f.mode = b.dataset.v; f.duree = f.mode === '50' ? 50 : 25; rendreFocus(); }));
  $('#f-go')?.addEventListener('click', () => { f.marche = true; fait('focus'); arreterMinuteur(); minuteur = setInterval(tic, 1000); rendreFocus(); });
  $('#f-pause')?.addEventListener('click', () => { if (f.fini) { Object.assign(f, { ecoule: 0, fini: false, marche: false }); rendreFocus(); return; } f.marche = false; arreterMinuteur(); rendreFocus(); });
  $('#f-fin')?.addEventListener('click', () => terminerFocus(true));
  $('#f-autre')?.addEventListener('click', () => { Object.assign(f, { ecoule: 0, fini: false, marche: false }); rendreFocus(); });
}

/* Collection */
const SACHET_BASE = `<div class="sachet-base"><span class="dents h"></span><span class="nom-s">NOTEFARM</span><span class="cadre-s"></span><svg viewBox="22 10 86 96" aria-hidden="true"><use href="#logo-clair"/></svg><span class="titre-s">Set de base</span><span class="dents b"></span></div>`;
function rendreCollection() {
  $('#pied-note', ecranE)?.remove();
  const peut = S.petales >= PRIX;
  vueE.innerHTML = `
    <div class="acc-tete"><div><small>Album · ${S.album.length} / 174</small><span class="app-h">Collection</span></div>${puceP(S.petales, 'puce-e')}</div>
    <span class="app-sur" style="color:var(--attenue)">Boutique</span>
    <div class="boutique">
      <button class="sachet-mini" data-set="base"${peut ? '' : ' disabled'}><span class="vis">${SACHET_BASE}</span><b>Set de base</b>${peut ? `${svgUse('fleur-p')} ${PRIX} pétales` : `Encore ${PRIX - S.petales} pétales`}</button>
      <button class="sachet-mini" data-set="campus"${peut ? '' : ' disabled'}><span class="vis"><img src="cartes/campus-paquet.webp" alt=""></span><b>Vie étudiante</b>${peut ? `${PRIX} pétales` : `Encore ${PRIX - S.petales} pétales`}</button>
    </div>
    <div style="display:flex;justify-content:space-between;align-items:baseline;margin-top:16px"><span class="app-sur" style="color:var(--attenue)">Mes dernières cartes</span><span style="font-size:10.5px" class="attenue">${S.album.length ? '' : 'Pas encore de carte'}</span></div>
    <div class="album-mini">${Array.from({ length: 10 }, (_, i) => { const c = S.album[S.album.length - 1 - i]; return c ? `<i class="eu" style="background-image:url(${c.img})" title="${c.nom}"></i>` : '<i></i>'; }).join('')}</div>
    ${peut ? '' : '<p style="font-size:11px;margin:12px 0 0" class="attenue">Révise ou lance un focus pour gagner des pétales.</p>'}`;
  $$('.sachet-mini', vueE).forEach((b) => b.querySelector('svg:not([viewBox])')?.setAttribute('style', 'width:11px;height:11px;display:inline;vertical-align:-1px;color:var(--laiton)'));
  $$('[data-set]', vueE).forEach((b) => b.addEventListener('click', () => ouvrirBooster(b.dataset.set)));
}
function tirerBooster(set) {
  const pool = set === 'campus' ? window.CARTES_CAMPUS : window.CARTES_BASE;
  const parRarete = (r) => pool.filter((c) => c.rarete === r);
  const tirerRarete = (min = 0) => {
    const cand = RARETES.slice(min); const tot = cand.reduce((s, r) => s + POIDS[r], 0); let x = Math.random() * tot;
    let r = cand.find((rr) => (x -= POIDS[rr]) < 0) || cand[0];
    let i = RARETES.indexOf(r); while (!parRarete(RARETES[i]).length && i < 4) i++; // le tirage saute une rareté vide
    return RARETES[i];
  };
  const tire = []; for (let i = 0; i < 5; i++) tire.push(tirerRarete(0));
  const min = S.premierBooster ? 2 : 1; // au moins une peu commune ; dans l'essai, une rare au premier booster
  if (!tire.some((r) => RARETES.indexOf(r) >= min)) tire[4] = tirerRarete(min);
  S.premierBooster = false;
  return tire.sort((a, b) => RARETES.indexOf(a) - RARETES.indexOf(b)).map((r) => ({ ...auHasard(parRarete(r)), set }));
}
function carteHTML(c) {
  if (c.set === 'campus') return `<div class="carte-ill" style="background-image:url(${c.img})" role="img" aria-label="${c.nom}, ${NOM_RARETE[c.rarete].toLowerCase()}"></div>`;
  return `<div class="carte-c" data-r="${c.rarete}" style="--fam:${COULEUR_FAM[c.famille] || '#6B8F7A'}"><div class="int"><span class="nom">${c.nom}</span><span class="fam">${c.famille}</span><span class="img" style="background-image:url(${c.img})"></span><span class="txt">${c.texte}</span><span class="pied-c"><span>${NOM_RARETE[c.rarete]}</span><span>${String(c.n).padStart(3, '0')}/130</span></span></div></div>`;
}
function ouvrirBooster(set) {
  if (S.petales < PRIX) return;
  S.petales -= PRIX; majJauge(false);
  const cartes = tirerBooster(set);
  const vus = new Set(S.album.map((a) => a.id));
  cartes.forEach((c) => { c.nouvelle = !vus.has(c.id); vus.add(c.id); });
  const meilleure = cartes[4].rarete;
  const o = document.createElement('div'); o.className = 'ouverture-b'; o.setAttribute('role', 'dialog'); o.setAttribute('aria-label', 'Ouverture d\'un booster');
  o.innerHTML = `<div class="tete-b"><div><span class="app-h">Booster</span><br><small>${set === 'campus' ? 'Vie étudiante' : 'Set de base'}</small></div><button class="fermer" aria-label="Fermer">✕</button></div>
    <div class="zone-b" id="zone-b"><div class="lumiere-b" style="--couleur-b:${COULEUR_R[meilleure]}"></div><span class="voile-epique"></span><span class="rayons"></span>
      <div class="paquet" id="paquet" style="--coupe:${set === 'campus' ? '7%' : '9%'}"><div class="corps">${set === 'campus' ? '<img src="cartes/campus-paquet.webp" alt="">' : SACHET_BASE}</div><div class="haut-p">${set === 'campus' ? '<img src="cartes/campus-paquet.webp" alt="">' : SACHET_BASE}</div><span class="ligne-dechirure"></span><span class="dechire"></span></div>
    </div>
    <div class="consigne-b"><span id="consigne-b">Fais glisser le long du haut du booster</span><div class="cases-b">${cartes.map(() => '<i></i>').join('')}</div></div>`;
  ecranE.append(o);
  $('.fermer', o).addEventListener('click', () => { finirBooster(o, cartes); });
  const paquet = $('#paquet', o); const zone = $('#zone-b', o);
  let depart = null; let ouvert = false; let maxAv = 0;
  const ouvrir = async () => {
    if (ouvert) return; ouvert = true; fait('dechirer');
    paquet.style.setProperty('--av', 1); paquet.classList.add('ouvert'); $('.lumiere-b', o).classList.add('on');
    await pause(900); paquet.classList.add('parti'); await pause(500); paquet.remove();
    reveler(o, cartes);
  };
  zone.addEventListener('pointerdown', (e) => { depart = { x: e.clientX, y: e.clientY }; maxAv = 0; zone.setPointerCapture(e.pointerId); });
  zone.addEventListener('pointermove', (e) => {
    if (!depart || ouvert) return;
    const w = paquet.getBoundingClientRect().width;
    maxAv = Math.max(maxAv, Math.abs(e.clientX - depart.x) / w);
    paquet.style.setProperty('--av', borne(maxAv, 0, 1));
    if (maxAv > .7) ouvrir();
  });
  const lacher = () => { if (!depart) return; if (!ouvert && (maxAv < .08 || maxAv > .45)) ouvrir(); else if (!ouvert) paquet.style.setProperty('--av', 0); depart = null; };
  zone.addEventListener('pointerup', lacher);
  zone.addEventListener('pointercancel', lacher);
  zone.addEventListener('lostpointercapture', lacher);
}
async function reveler(o, cartes) {
  const zone = $('#zone-b', o); const cases = $$('.cases-b i', o); const consigne = $('#consigne-b', o);
  let i = -1;
  const scene = document.createElement('div'); scene.className = 'revelation'; zone.append(scene);
  const suivante = async () => {
    i++;
    if (i >= cartes.length) { recap(); return; }
    const c = cartes[i]; const r = c.rarete; const ri = RARETES.indexOf(r);
    $('.voile-epique', o).classList.toggle('on', ri >= 3); $('.rayons', o).classList.toggle('on', ri >= 3);
    scene.innerHTML = `<div class="tourne cachee ${ri >= 2 ? 'rare' : ''}" style="font-size:15px"><div class="face-c">${carteHTML(c)}</div><div class="dos-c"${c.set === 'campus' ? ' style="background:url(cartes/campus-dos.webp) center/cover;box-shadow:none"' : ''}>${c.set === 'campus' ? '' : '<svg viewBox="22 10 86 96"><use href="#logo-clair"/></svg>'}</div></div><span class="libelle-r${ri >= 3 ? ' or' : ''}">${c.nouvelle ? 'Nouvelle' : 'Doublon'} · ${NOM_RARETE[r]}</span>`;
    const t = $('.tourne', scene);
    t.addEventListener('pointermove', (e) => { const b = t.getBoundingClientRect(); t.firstElementChild.firstElementChild.style.setProperty('--hx', `${(e.clientX - b.left) / b.width * 100}%`); t.firstElementChild.firstElementChild.style.setProperty('--hy', `${(e.clientY - b.top) / b.height * 100}%`); });
    await pause(ri >= 3 ? 700 : ri >= 2 ? 380 : 140);
    t.classList.remove('cachee'); t.classList.add('ouverte');
    cases[i].classList.add('on'); cases[i].style.setProperty('--c', COULEUR_R[r]);
    consigne.textContent = i < 4 ? 'Touche pour la carte suivante' : 'Touche pour voir ton booster';
  };
  const recap = () => {
    fait('reveler'); tout.remove();
    $('.voile-epique', o).classList.remove('on'); $('.rayons', o).classList.remove('on'); $('.lumiere-b', o).classList.remove('on');
    scene.className = 'recap-b'; scene.style.cssText = 'position:absolute;inset:0;font-size:8px;padding:0 2px';
    scene.innerHTML = cartes.map((c, k) => `<div style="--i:${k}">${carteHTML(c)}<span${c.nouvelle ? '' : ' style="color:var(--attenue)"'}>${c.nouvelle ? 'Nouvelle' : 'Doublon'}</span></div>`).join('');
    consigne.innerHTML = '<button class="bouton-app" id="voir-album" style="width:200px">Voir l\'album</button>';
    $('#voir-album', o).addEventListener('click', () => finirBooster(o, cartes));
    zone.removeEventListener('click', clic);
  };
  const clic = () => { if (i < cartes.length) suivante(); };
  const tout = document.createElement('button'); tout.className = 'lien-app'; tout.textContent = 'Tout révéler';
  tout.style.cssText = 'position:absolute;right:50px;top:56px'; o.append(tout);
  tout.addEventListener('click', () => { i = cartes.length; cases.forEach((c, k) => { c.classList.add('on'); c.style.setProperty('--c', COULEUR_R[cartes[k].rarete]); }); tout.remove(); recap(); });
  zone.addEventListener('click', clic);
  suivante();
}
function finirBooster(o, cartes) {
  cartes.forEach((c) => { if (!S.album.some((a) => a.id === c.id)) S.album.push(c); });
  o.remove(); rendreCollection();
}

$('#reinit').addEventListener('click', () => {
  arreterMinuteur(); $$('.ouverture-b', ecranE).forEach((x) => x.remove()); $('#pied-note', ecranE)?.remove();
  etatInitial(); noteNoeud = null; majJauge(false); rendre(); majGuide(true);
});
rendre(); majGuide(false); majJauge(false);

/* ———————————————————— Galerie de tarot ———————————————————— */
(() => {
  const g = $('#galerie-tarot'); const cartes = $$('.t', g);
  cartes.forEach((t) => {
    t.addEventListener('pointermove', (e) => {
      const r = t.getBoundingClientRect(); const x = (e.clientX - r.left) / r.width; const y = (e.clientY - r.top) / r.height;
      t.style.setProperty('--hx', `${x * 100}%`); t.style.setProperty('--hy', `${y * 100}%`);
      t.dataset.base = t.dataset.base || getComputedStyle(t).transform;
      if (ANIME) t.style.transform = `${t.classList.contains('t2') ? 'scale(1.12)' : `rotate(${t.classList.contains('t1') ? -6 : 6}deg) scale(1.04)`} rotateX(${(.5 - y) * 16}deg) rotateY(${(x - .5) * 20}deg)`;
    });
    t.addEventListener('pointerleave', () => { t.style.transform = ''; });
    t.addEventListener('click', () => { cartes.forEach((x) => x.classList.toggle('devant', x === t)); });
  });
})();

/* ———————————————————— La suite (phase 2) ———————————————————— */
(() => {
  const frise = $('#frise'); const onglets = $$('button', frise); const chapitres = $$('.chapitre');
  const choisir = (i) => {
    onglets.forEach((b, k) => { b.classList.toggle('actif', k === i); b.setAttribute('aria-selected', k === i); b.tabIndex = k === i ? 0 : -1; });
    chapitres.forEach((c, k) => c.classList.toggle('actif', k === i));
    $('#avance-f').style.setProperty('--f', `${(i + .5) / 4 * 100}%`);
  };
  onglets.forEach((b, i) => {
    b.addEventListener('click', () => choisir(i));
    b.addEventListener('keydown', (e) => { if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') { const j = (i + (e.key === 'ArrowRight' ? 1 : 3)) % 4; choisir(j); onglets[j].focus(); } });
  });
  choisir(0);

  // Sauvegarde en ligne
  const vs = $('#vue-sauvegarde'); let etatS = 'ajour'; let attente = null;
  const ETATS = {
    ajour: ['', 'À jour', 'Dernière mise à l\'abri : il y a 2 min.'],
    mise: ['respire', 'Mise à l\'abri…', '12 modifications sur 40. Tu peux continuer, ça se fait tout seul.'],
    horsligne: ['gris', 'Hors ligne', '12 modifications attendent le réseau. Elles partiront toutes seules.'],
  };
  const rendreS = () => {
    const [cls, titre, sous] = ETATS[etatS];
    vs.innerHTML = `<div style="display:flex;justify-content:space-between;align-items:center;margin:0 0 10px;font-size:12px;font-weight:600;color:var(--encre)"><span style="font-size:16px">‹</span><span>Sauvegarde en ligne</span><span style="width:12px"></span></div>
      <div class="etat-s"><span class="point ${cls}"></span><div><span class="app-h">${titre}</span><small>${sous}</small></div></div>
      ${etatS === 'mise' ? '<div class="barre-mise"><i></i></div>' : ''}
      <button class="bouton-app clair" id="abri" ${etatS === 'mise' ? 'disabled' : ''}>${etatS === 'mise' ? 'Mise à l\'abri…' : 'Mettre à l\'abri maintenant'}</button>
      <span class="app-sur" style="display:block;margin:14px 0 6px;color:var(--attenue)">À l'abri sur ton compte</span>
      <div class="tableau-s"><div><span>Classeurs</span><b>8</b></div><div><span>Notes</span><b>312</b></div><div><span>Cartes</span><b>1 240</b></div><div><span>Images</span><b>48</b></div><div><span>Collection</span><b>63 cartes · 140 pétales</b></div></div>`;
    $('#abri', vs)?.addEventListener('click', () => { changerS('mise'); });
    $$('#cmd-sauvegarde button').forEach((b) => b.classList.toggle('actif', b.dataset.e === etatS));
  };
  const changerS = (e) => { clearTimeout(attente); etatS = e; rendreS(); if (e === 'mise') attente = setTimeout(() => changerS('ajour'), 3200); };
  $$('#cmd-sauvegarde button').forEach((b) => b.addEventListener('click', () => changerS(b.dataset.e)));
  rendreS();

  // Groupe de focus
  const vg = $('#vue-groupe'); let ongletG = 'salle';
  const MEMBRES = [
    { i: 'K', nom: 'Kenza', cls: 'k', etat: 'Concentration · 31 min', c: true, a: -90 },
    { i: 'S', nom: 'Sam', cls: 's', etat: 'Concentration · 18 min', c: true, a: -18 },
    { i: 'N', nom: 'Noé', cls: 'n', etat: 'Pause · 5 min', c: false, a: 54 },
    { i: 'M', nom: 'Maël', cls: 'ma', etat: 'Session finie · 25 min', c: false, a: 126 },
    { i: 'L', nom: 'Lina', cls: 'l', etat: 'toi', c: false, a: 198 },
  ];
  const REACTIONS = [['i-coeur', 'Cœur'], ['i-flamme', 'Flamme'], ['i-pouce', 'Bravo']];
  let cible = null;
  const rendreG = () => {
    const tete = `<div style="display:flex;justify-content:space-between;align-items:center;margin:0 0 10px;font-size:12px;font-weight:600;color:var(--encre)"><span style="font-size:16px">‹</span><span>Groupe de TD</span><span style="width:12px"></span></div>${segHTML([['salle', 'Salle'], ['classement', 'Classement']], ongletG, false, 'data-g')}`;
    if (ongletG === 'salle') {
      vg.innerHTML = `${tete}<div class="salle"><span class="anneau-g" style="--g:40%"></span><div class="fleur-g">${fleurSVG()}</div><div class="centre-g"><div><b>2</b><span>personnes<br>concentrées</span></div></div>
        ${MEMBRES.map((m, k) => { const r = 42; const x = 50 + r * Math.cos(m.a * Math.PI / 180); const y = 50 + r * Math.sin(m.a * Math.PI / 180); return `<button class="membre ${m.cls}${m.c ? ' concentre' : ''}" data-k="${k}" style="left:${x}%;top:${y}%" aria-label="${m.nom}, ${m.etat}">${m.i}</button>`; }).join('')}</div>
        <div id="zone-g"><div class="liste-g">${MEMBRES.slice(0, 4).map((m) => `<div class="${m.c ? `fort ${m.cls}` : ''}"><i class="${m.cls}">${m.i}</i><b>${m.nom}</b><span>${m.etat}</span></div>`).join('')}</div></div>`;
      fleurOuvrir($('.fleur-g svg', vg), 2);
      $$('.membre', vg).forEach((b) => b.addEventListener('click', () => {
        const m = MEMBRES[+b.dataset.k]; if (m.etat === 'toi') return; cible = b;
        $('#zone-g', vg).innerHTML = `<div class="app-carte" style="text-align:center"><b style="color:var(--encre)">${m.nom}</b><div style="font-size:10.5px" class="attenue">${m.etat}</div><div class="reactions-g">${REACTIONS.map(([ic, n]) => `<button data-r="${ic}" aria-label="Envoyer : ${n}">${svgUse(ic)}</button>`).join('')}</div><div style="font-size:9.5px;margin-top:6px" class="attenue">${m.nom} la verra à la fin de sa session.</div></div>`;
        $$('[data-r]', vg).forEach((r) => r.addEventListener('click', () => {
          const bulle = document.createElement('span'); bulle.className = 'reac'; bulle.innerHTML = svgUse(r.dataset.r); cible.append(bulle); setTimeout(() => bulle.remove(), 1900);
          $('#zone-g', vg).innerHTML = `<p style="text-align:center;font-size:11.5px;color:var(--jade);font-weight:600;margin:10px 0">Réaction envoyée à ${m.nom}.</p>`;
          setTimeout(() => { if (ongletG === 'salle') rendreG(); }, 2200);
        }));
      }));
    } else {
      const cl = [['Kenza', '3 h 10', 'k'], ['Sam', '2 h 35', 's'], ['Maël', '1 h 50', 'ma'], ['Lina · toi', '1 h 25', 'l'], ['Noé', '40 min', 'n']];
      vg.innerHTML = `${tete}<div class="chips-app" style="margin:12px 0"><span class="sel">Aujourd'hui</span><span>Semaine</span><span>Mois</span></div>
        <div style="display:flex;align-items:flex-end;justify-content:center;gap:8px;margin:18px 0 14px">${[1, 0, 2].map((k) => { const h = [92, 70, 54][k]; return `<div style="display:grid;justify-items:center;gap:4px;width:30%"><span class="membre ${cl[k][2]}" style="position:static;margin:0">${cl[k][0][0]}</span><b style="font-size:11px;color:var(--encre)">${cl[k][0]}</b><span style="font-size:10px" class="attenue">${cl[k][1]}</span><div style="width:100%;height:${h}px;border-radius:10px 10px 0 0;background:${k === 0 ? 'var(--laiton-doux)' : 'var(--surface)'};box-shadow:inset 0 0 0 1px var(--filet);display:grid;place-items:center;font-family:var(--titre);font-size:20px;color:var(--encre)">${k + 1}</div></div>`; }).join('')}</div>
        <div class="liste-g">${cl.slice(3).map((c, k) => `<div><i>${k + 4}</i><b>${c[0]}</b><span>${c[1]}</span></div>`).join('')}</div>
        <p style="font-size:10px;margin:10px 0 0" class="attenue">Temps de focus d'aujourd'hui.</p>`;
    }
    $$('[data-g]', vg).forEach((b) => b.addEventListener('click', () => { ongletG = b.dataset.g; rendreG(); }));
  };
  rendreG();

  // Premium : aspects du profil
  const vp = $('#vue-premium'); let aspect = 'jade'; let fondateurP = false;
  const ASPECTS = [['jade', 'Jade', 'Gratuit', '#F8FAF7'], ['nacre', 'Nacre', 'Premium', 'linear-gradient(120deg,#F4EEE4,#EAE4F0,#E2EFEA)'], ['encre', 'Encre', 'Premium', '#16201D'], ['cerisier', 'Cerisier', 'Premium', '#F7E4E6'], ['aube', 'Aube', 'Premium', 'linear-gradient(160deg,#FBEBD2,#F4D7B8)']];
  const rendreP = () => {
    const nom = ASPECTS.find((a) => a[0] === aspect)[1];
    vp.innerHTML = `<div style="display:flex;justify-content:space-between;align-items:center;margin:0 0 12px;font-size:12px;font-weight:600;color:var(--encre)"><span style="font-size:16px">‹</span><span>Mon profil</span><span style="width:12px"></span></div>
      <div class="app-carte" style="padding:16px"><div class="carte-profil${fondateurP ? ' fondateur' : ''}" data-a="${aspect}"><span class="av">L</span><div><b>Lina</b><small>● Concentration · 18 min</small></div><svg class="feuille-p" viewBox="0 0 24 24" style="color:${aspect === 'encre' ? '#C9A66B' : '#9A7A45'}"><use href="#i-feuille"/></svg><span class="badge-f">Membre fondateur</span></div>
      <p style="font-size:10px;text-align:center;margin:8px 0 0" class="attenue">${aspect === 'jade' ? 'Ton aspect, vu par tes groupes' : 'Aperçu visible par toi seul'}</p></div>
      <div style="display:flex;justify-content:space-between;align-items:center;margin-top:14px"><span class="app-sur" style="color:var(--attenue)">Aspect</span><label style="display:flex;gap:6px;align-items:center;font-size:10.5px;color:var(--laiton-texte);font-weight:600;cursor:pointer"><input type="checkbox" id="fond-p" ${fondateurP ? 'checked' : ''} style="accent-color:#9A7A45;margin:0">Fondateur</label></div>
      <div class="aspects">${ASPECTS.map(([id, n, t, fond]) => `<button data-a="${id}" class="${id === aspect ? 'actif' : ''}"><span class="ech" style="background:${fond}"></span>${n}<small>${t}</small></button>`).join('')}<button disabled style="opacity:.6"><span class="ech" style="box-shadow:inset 0 0 0 1px var(--filet);background:none"></span>D'autres<small>bientôt</small></button></div>
      <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:16px"><button class="bouton-app clair" id="jade-p">Revenir à Jade</button><button class="bouton-app">${aspect === 'jade' ? 'Garder Jade' : `Garder ${nom}`}</button></div>
      <p style="font-size:10px;text-align:center;margin:8px 0 0" class="attenue">Les aspects font partie du premium. Jade reste gratuit, pour toujours.</p>`;
    $$('[data-a]', vp).forEach((b) => b.tagName === 'BUTTON' && b.addEventListener('click', () => { aspect = b.dataset.a; rendreP(); }));
    $('#jade-p', vp).addEventListener('click', () => { aspect = 'jade'; rendreP(); });
    $('#fond-p', vp).addEventListener('change', (e) => { fondateurP = e.target.checked; rendreP(); });
  };
  rendreP();

  // Version web
  const nav = $('#navig');
  const barre = '<div class="barre-n"><i></i><i></i><i></i><span class="url"><svg viewBox="0 0 24 24"><use href="#i-cadenas"/></svg>notefarm.app</span></div>';
  const rendreW = (etat) => {
    if (etat === 'connexion') {
      nav.innerHTML = `${barre}<div class="connexion-n"><svg style="width:44px;height:48px" aria-hidden="true"><use href="#logo"/></svg><h4 class="app-h">Retrouve tes notes</h4><p>Connecte-toi avec le même compte que sur ton téléphone.</p><button class="p" data-w>Continuer avec Apple</button><button data-w>Continuer avec Google</button><button data-w>Recevoir un lien par e-mail</button></div>`;
      $$('[data-w]', nav).forEach((b) => b.addEventListener('click', () => rendreW('charge')));
    } else if (etat === 'charge') {
      nav.innerHTML = `${barre}<div class="connexion-n"><div style="width:42px;height:42px;border-radius:50%;box-shadow:inset 0 0 0 3px #DCE7E0;border-top:3px solid #2F5D50;animation:tourne 1s linear infinite"></div><p style="margin-top:10px">Tes classeurs arrivent…</p></div>`;
      setTimeout(() => rendreW('app'), 1300);
    } else {
      nav.innerHTML = `${barre.replace('notefarm.app', 'notefarm.app/notes')}<div class="corps-n"><div class="lat-n"><span style="font-family:var(--titre);font-size:14px;color:#15201C;margin-bottom:6px"><svg viewBox="22 10 86 96" style="width:16px;height:18px"><use href="#logo"/></svg>NoteFarm</span>${ONGLETS.map(([id, n, ic]) => `<span class="${id === 'notes' ? 'sel' : ''}">${svgUse(ic)}${n}</span>`).join('')}<span style="margin-top:20px;cursor:pointer;text-decoration:underline" id="deco">Se déconnecter</span></div>
        <div class="page-n" style="--fond:#EEF2EE;--jade:#2F5D50;--jade-doux:#DCE7E0;--encre:#15201C;--attenue:#56655F;color:#2B3833"><span class="app-chemin">Droit constitutionnel › La Ve République</span><h4 class="app-h">La Ve République</h4><p style="margin:0;font-size:12.5px;line-height:1.6">La Constitution de la Ve République est adoptée par référendum en <span class="m cache" style="color:#2F5D50">1958<sup>c1</sup></span>. Depuis le référendum de 2000, le mandat du président dure cinq ans : c'est le <span class="m cache" style="color:#2F5D50">quinquennat<sup>c2</sup></span>.</p><div style="display:flex;gap:8px;margin-top:6px"><span class="etiquette">Ctrl K · Rechercher</span><span class="etiquette laiton">2 cartes</span></div></div></div>`;
      $('#deco', nav).addEventListener('click', () => rendreW('connexion'));
    }
  };
  rendreW('connexion');
})();

/* ———————————————————— Carte fondateur ———————————————————— */
(() => {
  const carte = $('#carte-f'); const scene = carte.parentElement; let survol = false; let t0 = performance.now();
  scene.addEventListener('pointermove', (e) => {
    survol = true; const r = carte.getBoundingClientRect();
    const x = borne((e.clientX - r.left) / r.width, 0, 1); const y = borne((e.clientY - r.top) / r.height, 0, 1);
    carte.style.setProperty('--ry', `${(x - .5) * 28}deg`); carte.style.setProperty('--rx', `${(.5 - y) * 22}deg`);
    carte.style.setProperty('--px', `${x * 100}%`); carte.style.setProperty('--py', `${y * 100}%`);
  });
  scene.addEventListener('pointerleave', () => { survol = false; });
  if (!ANIME) return;
  let visible = false; new IntersectionObserver(([e]) => { visible = e.isIntersecting; }).observe(scene);
  const flotter = (t) => {
    if (visible && !survol) {
      const s = (t - t0) / 1000;
      carte.style.setProperty('--ry', `${Math.sin(s * .6) * 12}deg`); carte.style.setProperty('--rx', `${Math.cos(s * .45) * 6}deg`);
      carte.style.setProperty('--px', `${50 + Math.sin(s * .6) * 40}%`); carte.style.setProperty('--py', `${50 + Math.cos(s * .45) * 30}%`);
    }
    requestAnimationFrame(flotter);
  };
  requestAnimationFrame(flotter);
})();

/* ———————————————————— Inscription aux tests (Brevo) ———————————————————— */
(() => {
  // Les formulaires Brevo (adresses publiques, sans clé secrète), les mêmes que sur le site v1.
  // « places » ajoute à la liste 3, « attente » à la liste 4 ; chacun envoie sa double
  // confirmation puis son propre e-mail, et renvoie vers confirme.html.
  const FORMULAIRES = {
    places: 'https://97ebac37.sibforms.com/serve/MUIFAH7EmgHc8stbWE_FJMBGx8XzPglrbBpQVHyb5IvfVHJMhqhFcntpQSq_eeSWgtV8b5pzMXxxAZL7L0xeQSn9ZqdpEDEIL2DPRMGlbVJhK_l3WGCHwP-vcVVwUcpsJvtMaMU2uTbPc5v9XRZc-qqvnVtouTqS9asGAyBkkGTWCp-9tqTa5OY_ezfJFoirQ8OLNznIiEkS6jK9VA==',
    attente: 'https://97ebac37.sibforms.com/serve/MUIFADRYXeiBSeH1BAGDlEs2WEIepQS6kgUD53Y1Roq6uNkyvAiSNNy619IjtrEC79yogW9kF6wpCrQMux3S2XjBJV9jbG47e7ULueVNs3A3lWz-Aj4ieL4P6KU-Btxwe8RZXFZOpEwlo5_Vl8EroCEXGkTvsd90bPtj6V9wi2hoyADHdyVzZtsPy06_UcxShkp7XgjdYc7KgAIP9Q==',
  };
  // Passer un système à true quand ses ~30 places sont prises (compte dans Brevo) :
  // ses inscrits suivants vont alors sur la liste d'attente, et la page le dit.
  const COMPLET = { android: false, iphone: false };

  const f = $('#formulaire'); const msg = $('#message-f'); const note = $('#note-sys');
  const NOMS = { android: 'Android', iphone: 'iPhone' };
  $$('[data-places]').forEach((s) => { if (COMPLET[s.dataset.places]) { s.textContent = "Liste d'attente"; s.classList.remove('ouvert'); } });
  $$('[name="systeme"]', f).forEach((r) => r.addEventListener('change', () => {
    note.textContent = COMPLET[r.value] ? `Les places sont prises sur ${NOMS[r.value]} : tu seras sur la liste d'attente, dans l'ordre d'arrivée.` : '';
  }));
  const erreur = (texte, champ) => {
    msg.textContent = texte;
    $$('[aria-invalid]', f).forEach((el) => el.removeAttribute('aria-invalid'));
    if (champ) { champ.setAttribute('aria-invalid', 'true'); champ.focus(); }
  };
  f.addEventListener('submit', (e) => {
    e.preventDefault();
    const prenom = f.prenom.value.trim(); const sys = f.querySelector('[name="systeme"]:checked'); const mail = f.courriel.value.trim();
    if (!prenom) return erreur("Indique ton prénom, pour que l'invitation te soit adressée.", f.prenom);
    if (!sys) return erreur('Choisis ton téléphone : iPhone ou Android.', $('#sys-iphone'));
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(mail)) return erreur('Cette adresse ne semble pas complète. Vérifie le @ et la fin, par exemple .fr ou .com.', f.courriel);
    if (!$('#accord').checked) return erreur('Coche la case pour accepter de recevoir les e-mails des tests.', $('#accord'));
    $$('[aria-invalid]', f).forEach((el) => el.removeAttribute('aria-invalid'));
    const enAttente = COMPLET[sys.value];
    const donnees = new FormData();
    donnees.append('EMAIL', mail);
    donnees.append('PRENOM', prenom);
    donnees.append('SYSTEME', sys.value);
    donnees.append('email_address_check', ''); // piège à robots attendu par Brevo
    donnees.append('locale', 'fr');
    const envoi = $('button[type="submit"]', f);
    envoi.disabled = true; envoi.firstChild.textContent = 'Envoi… ';
    msg.textContent = '';
    // Brevo ne renvoie pas de réponse lisible depuis un autre site : seule une panne du réseau est détectée.
    fetch(enAttente ? FORMULAIRES.attente : FORMULAIRES.places, { method: 'POST', body: donnees, mode: 'no-cors' }).then(() => {
      $('#merci-prenom').textContent = prenom;
      $('#merci-courriel').textContent = mail;
      $('#merci-suite').textContent = enAttente ? "rejoindre la liste d'attente" : 'réserver ta place';
      f.style.display = 'none'; const m = $('#merci'); m.classList.add('vu'); m.focus();
    }).catch(() => {
      envoi.disabled = false; envoi.firstChild.textContent = 'Je participe ';
      erreur("L'envoi n'a pas abouti. Vérifie ta connexion et réessaie.");
    });
  });
})();

surDefilement();
})();
