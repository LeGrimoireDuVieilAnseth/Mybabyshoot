/* LES PIECES ET LES COMPOSITIONS (23/12/2026, Matt).
   « J'aime beaucoup le fait de proposer des variantes de cadres, comme par
   exemple le trio, ça peut être le duo aussi. »  « Attention de bien centrer
   le cadre. »  « Un seul [cadran], avec des petits onglets, salon, chambre de
   bébé avec par exemple un lit de bébé, chambre des parents [...] des plans
   plus larges aussi de la pièce [...] avec une perspective différente. »

   Les trois pieces sont les images de Matt (23/12/2026 : « est-ce que tu
   pourrais utiliser ces images à la place ? »). Tout est en CENTIMETRES sur
   le mur : chaque cadre est pose a sa vraie taille, puis mis en perspective
   avec l'appareil photo de l'image (cam), retrouve en mesurant les plinthes
   et les pieds des meubles (calage.mjs, skill galerie-clientes). Changer
   d'image, c'est refaire ce calage, sinon les cadres se decollent du mur.
   Le groupe se place tout seul au-dessus du meuble.

   Ce fichier est partage par la galerie de la cliente (ses photos a elle) et
   par la page de vente (des photos Mybabyshoot). Aucun prix ici. */
(function(){
"use strict";
const BAGUETTE = 1.8, EPAIS = 2.4, ECART = 5;   // la largeur du cadre, son epaisseur, et l'espace entre deux cadres
/* cam : l'appareil (c : sa place, en metres ; lacet : son angle ; f, px, py :
   la focale et le point de fuite, en part de la largeur de l'image).
   mur : la zone du mur couverte par la carte de lumiere, en metres.
   centre, bas, jeu, oeil, haut : le milieu du groupe, le dessus du meuble, le
   vide au-dessus de lui (18 cm sans autre indication), la
   hauteur habituelle du milieu des cadres et leur limite haute ; place : ou
   des cadres peuvent aller ; objets : [gauche, droite, hauteur] ; tailles :
   une autre taille pour une disposition a une seule taille.
   vues : ce qu'on montre de l'image, [gauche, haut, largeur, hauteur /
   largeur] : petit (telephone), moyen (page de vente, sur ordinateur), grand
   (galerie, sur ordinateur), pres (une seule photo). */
const DECORS = {
  salon: { nom: "Salon", ou: "au-dessus du canapé", cadre: "chene", ombre: -1, cam: { c: [-2.161, .86, 4.367], lacet: 28.31, f: 1.1336, px: .5, py: .3385 }, mur: [-1.5, 1.5, .9, 2.2],
    centre: 7, bas: 88, oeil: 150, haut: 222, place: [-140, 145], objets: [],
    vues: { petit: [.22, .01, .50, 1.20], moyen: [.14, .01, .66, .90], grand: [0, 0, 1, .66], pres: [.26, .05, .39, .92] } },
  bebe: { nom: "Chambre de bébé", ou: "dans la chambre de bébé", cadre: "blanc", ombre: -1, cam: { c: [-1.533, .86, 4.395], lacet: 21.4, f: 1.3857, px: .5, py: .293 }, mur: [-1.3, 1.2, .9, 1.75],
    centre: 0, bas: 88, jeu: 12, oeil: 134, haut: 180, place: [-125, 115], objets: [],
    vues: { petit: [.16, 0, .54, 1.20], moyen: [.11, 0, .66, .90], grand: [0, 0, 1, .66], pres: [.24, 0, .39, .92] } },
  parents: { nom: "Chambre des parents", ou: "au-dessus du lit", cadre: "noir", ombre: -1, cam: { c: [-2.023, .95, 4.208], lacet: 30.01, f: 1.0799, px: .5, py: .3021 }, mur: [-1.5, 1.5, 1, 2.15],
    centre: 0, bas: 97, jeu: 14, oeil: 150, haut: 218, place: [-145, 145], objets: [], tailles: { duo: "40x60" },
    vues: { petit: [.14, 0, .50, 1.20], moyen: [.06, 0, .66, .90], grand: [0, 0, 1, .66], pres: [.20, .03, .39, .92] } },
};
/* Des EXEMPLES de disposition, pas des packs a acheter (Matt, 23/12/2026 :
   « on va simplement montrer des exemples [...] pour donner envie »).
   TOUJOURS SYMETRIQUES, et 5 cadres au plus : « je veux toujours que ce soit
   symétrique [...] un moyen, un grand, un petit, c'est pas très joli. Ce
   serait plus joli un moyen, un grand, un moyen. Ou un petit, un grand, un
   petit [...] Ne va pas au-delà de 5 cadres ». test-dispositions.mjs le
   verifie.
   cols : des colonnes de cadres, de gauche a droite, centrees en hauteur ;
   rangs : des rangees, de haut en bas, centrees en largeur. Un « - » devant
   la taille : plutot une photo en largeur. un : le titre sous l'image. */
const P = "20x30", M = "30x45", G = "40x60";
const COMPOS = {
  seul: { un: "Une photo", cols: [["-" + G]] },
  duo: { un: "Un duo", cols: [[M], [M]] },
  trio: { un: "Un trio", cols: [[M], [M], [M]] },
  moyens: { un: "Un grand entre deux moyens", cols: [[M], [G], [M]] },
  petits: { un: "Un grand entre deux petits", cols: [[P], [G], [P]] },
  encadre: { un: "Un moyen entre deux grands", cols: [[G], [M], [G]] },
  pyramide: { un: "Une pyramide", rangs: [["-" + G], ["-" + P, "-" + P]] },
  carre: { un: "Un carré", cols: [[P, P], [P, P]] },
  ligne4: { un: "Quatre en ligne", cols: [[M], [M], [M], [M]] },
  grands: { un: "Deux petits entre deux grands", cols: [[G], ["-" + P, "-" + P], [G]] },
  losange: { un: "Un losange", cols: [[P], [P, P], [P]] },
  coins: { un: "Un grand et quatre petits", cols: [[P, P], [G], [P, P]] },
  eventail: { un: "Un éventail", cols: [[P], [M], [G], [M], [P]] },
  ligne5: { un: "Cinq en ligne", cols: [[P], [P], [P], [P], [P]] },
};
/* Le nom de chaque taille, ecrit sur les cadres et devant les prix. */
const MOTS = { "20x30": "Petit", "30x45": "Moyen", "40x60": "Grand" };
const dims = cle => { const m = /^(\d+)x(\d+)$/.exec(cle || ""); return m ? [Math.min(+m[1], +m[2]), Math.max(+m[1], +m[2])] : [20, 30]; };
/* La taille d'un tirage, dans le sens de la photo. */
const format = (r, cle) => { const [a, b] = dims(cle); return r < 1 ? [a, b] : [b, a]; };

/* Les places d'une disposition : [{ cle, paysage, i, j, orbite }]. Deux places
   en miroir ont la meme orbite : elles recoivent des photos du meme sens,
   sinon la disposition ne serait plus symetrique. */
function places(c, d){
  const C = COMPOS[c], t = d && (DECORS[d].tailles || {})[c], L = C.cols || C.rangs;
  return L.flatMap((l, i) => l.map((x, j) => { const cle = t || x.replace("-", ""), m = C.cols ? [Math.min(i, L.length - 1 - i), j] : [i, Math.min(j, l.length - 1 - j)];
    return { cle, paysage: x[0] === "-", i, j, orbite: m.join() }; }));
}
/* Le groupe tout seul, autour de son milieu, en centimetres. l : les places,
   avec le sens (r) de chaque photo. */
function groupe(l, enRangs){
  const f = l.map(s => { const [a, b] = format(s.r, s.cle); return { ...s, l: a, h: b, w: a + 2 * BAGUETTE, H: b + 2 * BAGUETTE }; });
  /* a : le sens des lignes (colonnes : la hauteur) ; b : d'une ligne a l'autre */
  const [a, b, x, y] = enRangs ? ["w", "H", "x", "dy"] : ["H", "w", "dy", "x"], lignes = [...new Set(f.map(q => q.i))].map(i => f.filter(q => q.i === i));
  const larg = lignes.map(q => Math.max(...q.map(z => z[b]))), tot = larg.reduce((p, v) => p + v, 0) + ECART * (larg.length - 1), sa = enRangs ? 1 : -1, sb = -sa; let pb = -tot / 2;
  lignes.forEach((q, n) => { const long = q.reduce((p, z) => p + z[a], 0) + ECART * (q.length - 1); let pa = -long / 2;
    q.forEach(z => { z[x] = sa * (pa + z[a] / 2); z[y] = sb * (pb + larg[n] / 2); pa += z[a] + ECART; }); pb += larg[n] + ECART; });
  return { f, W: 2 * Math.max(...f.map(z => Math.abs(z.x) + z.w / 2)), H: 2 * Math.max(...f.map(z => Math.abs(z.dy) + z.H / 2)) };
}
/* Le petit dessin de chaque disposition, tire de la disposition elle-meme. */
function dessin(c){
  const { f, W, H } = groupe(places(c).map(p => ({ ...p, r: p.paysage ? 1.5 : .667 })), !!COMPOS[c].rangs), n = v => v.toFixed(1);
  return '<svg viewBox="' + [-W / 2, -H / 2, W, H].map(n).join(" ") + '" style="aspect-ratio:' + n(W) + "/" + n(H) + ";width:" + n(W / 1.86) + '%" aria-hidden="true">'
    + f.map(z => '<rect x="' + n(z.x - z.w / 2) + '" y="' + n(-z.dy - z.H / 2) + '" width="' + n(z.w) + '" height="' + n(z.H) + '" rx="2.5"/>').join("") + '</svg>';
}
/* OU VONT LES CADRES. l : les places avec leur photo. Renvoie les memes, avec
   leur place sur le mur (x, y : le centre, en centimetres), ou null si le
   groupe ne tient pas (sauf forcer : au mieux de la place). */
function poser(d, places, enRangs, forcer){
  const D = DECORS[d], { f: l, W, H } = groupe(places, enRangs), [g, dr] = D.place; if(W > dr - g && !forcer) return null;
  /* Au milieu du meuble. */
  const xc = Math.max(g + W / 2, Math.min(D.centre, dr - W / 2));
  /* A hauteur des yeux, et au moins 18 cm au-dessus du meuble. Si la lampe
     ou les livres touchent un cadre, le groupe se decale un peu sur le cote
     (13 cm au plus) ou remonte : on garde ce qui se voit le moins. */
  const libre = 7, milieu = Math.max(D.oeil, D.bas + (D.jeu || 18) + H / 2);
  const hauteur = dx => l.reduce((yc, f) => { const x = xc + f.x + dx, sous = D.objets.filter(o => o[0] < x + f.w / 2 + 2 && o[1] > x - f.w / 2 - 2).reduce((a, o) => Math.max(a, o[2]), D.bas);
    return Math.max(yc, sous + libre - (f.dy - f.H / 2)); }, milieu);
  let dx = 0, yc = hauteur(0);
  for(let e = 1; e <= 13 && yc - milieu > .5; e++) [e, -e].forEach(v => { if(xc - W / 2 + v < g || xc + W / 2 + v > dr) return; const h = hauteur(v); if(h - milieu + Math.abs(v) * .45 < yc - milieu + Math.abs(dx) * .45){ yc = h; dx = v; } });
  if(yc + H / 2 > D.haut){ if(!forcer) return null; yc = D.haut - H / 2; }
  return l.map(f => ({ ...f, x: xc + dx + f.x, y: yc + f.dy }));
}
/* Une seule photo, a la taille voulue (la fenetre « Imprimer cette photo »). */
const poserUne = (d, cle, r) => poser(d, [{ cle, r, i: 0, j: 0 }], false, true)[0];
/* LA PERSPECTIVE. Un point du mur (en cm), vu par l'appareil : sa place dans
   l'image, en part de la largeur. */
function projeter(d, x, y, z){
  const { c, lacet, f, px, py } = DECORS[d].cam, a = lacet * Math.PI / 180, X = x / 100 - c[0], Y = y / 100 - c[1], Z = (z || 0) / 100 - c[2];
  const p = Math.sin(a) * X - Math.cos(a) * Z; return [px + f * (Math.cos(a) * X + Math.sin(a) * Z) / p, py - f * Y / p, p];
}
/* Le style d'un cadre. Tout est en cqw (part de la largeur de l'image) : les
   cadres suivent l'image a toutes les tailles d'ecran, sans calcul de plus. */
function style(d, f){
  const D = DECORS[d], C = D.cam, F = C.f * 100, n = v => v.toFixed(3), q = v => n(v) + "cqw", pc = v => n(v) + "%";
  const s = F / (projeter(d, D.centre, D.oeil)[2] * 100);   // 1 cm au mur, en cqw
  const [x0, x1, y0, y1] = D.mur.map(v => v * 100), g = f.x - f.w / 2, t = f.y + f.H / 2;
  return { tab: "width:" + q(f.w * s) + ";height:" + q(f.H * s) + ";--e:" + q(EPAIS * s) + ";--cm:" + q(s) + ";--o:" + D.ombre
      + ";transform:translate(" + q(C.px * 100) + "," + q(C.py * 100) + ") perspective(" + q(F) + ") translateZ(" + q(F) + ") rotateY(" + C.lacet + "deg) translate3d(" + q((g - C.c[0] * 100) * s) + "," + q((C.c[1] * 100 - t) * s) + "," + q(-C.c[2] * 100 * s) + ")",
    ph: "left:" + pc(BAGUETTE / f.w * 100) + ";right:" + pc(BAGUETTE / f.w * 100) + ";top:" + pc(BAGUETTE / f.H * 100) + ";bottom:" + pc(BAGUETTE / f.H * 100),
    /* la lumiere de la fenetre qui tombe dessus (la meme que sur le mur) */
    lum: "background-image:url(/images/decors/" + d + "-lumiere.jpg);background-size:" + pc((x1 - x0) / f.w * 100) + " " + pc((y1 - y0) / f.H * 100)
      + ";background-position:" + pc((g - x0) / (x1 - x0 - f.w) * 100) + " " + pc((y1 - t) / (y1 - y0 - f.H) * 100),
    /* la tranche du cadre, du cote d'ou on le regarde */
    cote: "left:" + (C.c[0] * 100 > f.x ? "100%" : "0") };
}
/* Ce qu'on montre de la piece : v, sur telephone ; V, des 760 px de large. */
function cadrage(d, v, V){
  const c = (m, l) => { const [x, y, w, k] = DECORS[d].vues[m]; return "--k" + l + ":" + k + ";--w" + l + ":" + (100 / w).toFixed(3) + "%;--x" + l + ":" + (-x / w * 100).toFixed(3) + "%;--y" + l + ":" + (-y / (w * k) * 100).toFixed(3) + "%"; };
  return c(v || "petit", "") + ";" + c(V || v || "petit", "g");
}
/* QUELLES PHOTOS. pool : [{ id, r, src, s }], les preferees d'abord. Les grands
   cadres se servent en premier. Les cadres d'une meme taille prennent des
   photos du meme sens ; s'il n'y en a pas assez, au moins les cadres en
   miroir : la disposition reste symetrique quoi qu'il arrive. evite : deja
   montrees ailleurs, elles passent apres les autres.
   s : « grossesse » ou « naissance ». Quand il y a des deux, elles ALTERNENT
   d'un cadre a l'autre (Matt, 23/12/2026 : « pense bien à faire des mix entre
   grossesse et naissance »). Le plus grand cadre garde la seance de la photo
   preferee. Renvoie les choix possibles, le meilleur d'abord. */
function* choix(d, c, pool, evite){
  const pl = places(c, d); if(pool.length < pl.length) return;
  const tri = evite ? [...pool].sort((x, y) => (evite.has(x.id) ? 1 : 0) - (evite.has(y.id) ? 1 : 0)) : pool;
  const lotsDe = cleDe => [...new Set(pl.map(cleDe))].map(k => pl.filter(p => cleDe(p) === k)).sort((a, b) => dims(b[0].cle)[1] - dims(a[0].cle)[1] || b.length - a.length);
  const seances = [...new Set(pool.map(x => x.s).filter(Boolean))], voulus = [];
  if(pl.length > 1 && seances.length > 1){
    /* On passe d'un cadre a son voisin en zigzag : une fois sur deux. */
    const zig = [...new Set(pl.map(p => p.i))].flatMap((i, n) => { const q = pl.filter(p => p.i === i); return n % 2 ? q.reverse() : q; });
    const pair = p => zig.indexOf(p) % 2, vedette = pair(lotsDe(p => p.cle)[0][0]), s0 = pool[0].s || seances[0], s1 = seances.find(s => s !== s0);
    [[s0, s1], [s1, s0]].forEach(([a, b]) => voulus.push(p => pair(p) === vedette ? a : b));
  }
  /* strict : chaque cadre a une photo du sens prevu par la disposition. */
  for(const [voulu, strict] of [...voulus.map(v => [v, true]), ...voulus.map(v => [v, false]), [null, false]]) for(const cleDe of [p => p.cle, p => p.orbite]){
    const pris = new Set(), out = new Map();
    const prendre = (lot, paysage) => { const q = []; for(const p of lot){ const x = tri.find(x => !pris.has(x.id) && !q.includes(x) && (x.r >= 1) === paysage && (!voulu || x.s === voulu(p))); if(!x) return null; q.push(x); } return q; };
    const bon = lotsDe(cleDe).every(lot => { const l = prendre(lot, lot[0].paysage) || (strict ? null : prendre(lot, !lot[0].paysage));
      if(!l) return false; lot.forEach((p, n) => { pris.add(l[n].id); out.set(p, l[n]); }); return true; });
    if(bon) yield pl.map(p => ({ ...p, ...out.get(p) }));
  }
}
/* Une piece, prete a afficher. null si la disposition ne tient pas avec ces
   photos (trop larges, pas assez nombreuses). */
function composer(d, c, pool, o){
  for(const l of choix(d, c, pool, o && o.evite)){ const p = poser(d, l, !!COMPOS[c].rangs);
    if(p) return { d, c, photos: p.map(x => ({ id: x.id, r: x.r, src: x.src, s: x.s, cle: x.cle, pose: x })) }; }
  return null;
}
const esc = s => String(s == null ? "" : s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/"/g, "&quot;");
const fond = d => "/images/decors/" + d + ".webp";
/* Un cadre : son ombre sur le mur, sa tranche, et sa face (la photo). */
const cadre = (d, pose, src, mot, plus) => { const st = style(d, pose);
  return '<div class="tab ' + DECORS[d].cadre + '" style="' + st.tab + '"' + (plus || "") + '><span class="omb"></span><span class="cote" style="' + st.cote + '"></span><div class="face"><div class="ph" style="' + st.ph + '"><img src="' + esc(src) + '" alt="" loading="lazy" decoding="async"></div><span class="lum" style="' + st.lum + '"></span></div>' + (mot ? '<i class="mot">' + mot + '</i>' : "") + '</div>'; };
/* Les vieux navigateurs sans « cqw » ne sauraient pas poser les cadres :
   la page s'affiche alors sans les pieces. */
const PEUT = !(window.CSS && CSS.supports) || CSS.supports("width", "1cqw");
/* large : la vue sur ordinateur (« moyen » ou « grand »). */
/* « Petit », « Moyen », « Grand » sur les cadres : a partir de quatre, ou l'un
   sur l'autre, les mots cacheraient les photos ; la legende les dit deja. */
function html(m, large){
  const mots = m.photos.length < 4 && !COMPOS[m.c].rangs;
  return '<div class="piece" style="' + cadrage(m.d, "petit", large) + '" aria-hidden="true"><div class="monde"><img class="fond" src="' + fond(m.d) + '" alt="" loading="lazy" decoding="async">'
    + m.photos.map(p => cadre(m.d, p.pose, p.src, mots ? MOTS[p.cle] : "", ' data-ph="' + esc(p.id) + '"')).join("") + '</div></div>';
}
/* Deplacer un cadre deja affiche (la fenetre « Imprimer cette photo »). */
function habiller(el, d, pose){
  const st = style(d, pose), tr = el.style.transition; el.className = "tab " + DECORS[d].cadre; el.style.cssText = st.tab + (tr ? ";transition:" + tr : "");
  el.querySelector(".ph").style.cssText = st.ph; el.querySelector(".lum").style.cssText = st.lum; el.querySelector(".cote").style.cssText = st.cote;
}
/* LES ONGLETS : une seule piece a la fois. */
const ICONES = {
  salon: '<path d="M4 11V8.5A2.5 2.5 0 0 1 6.5 6h11A2.5 2.5 0 0 1 20 8.5V11"/><path d="M4.5 11A1.8 1.8 0 0 0 2.700 12.8V17h18.600v-4.200a1.8 1.8 0 0 0-3.6 0V14H6.300v-1.200A1.8 1.8 0 0 0 4.5 11z"/><path d="M5 17v2M19 17v2"/>',
  bebe: '<path d="M3.5 5v15M20.5 5v15M3.5 8h17M3.5 16.5h17M7.750 8v8.5M12 8v8.5M16.250 8v8.5"/>',
  parents: '<path d="M4 11V7a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v4"/><path d="M2.5 19v-5a3 3 0 0 1 3-3h13a3 3 0 0 1 3 3v5M2.5 16h19"/><path d="M7 11V9.5h4V11M13 11V9.5h4V11"/>' };
function onglets(actif, liste){
  return '<div class="onglets-p" role="group" aria-label="La pièce">' + (liste || Object.keys(DECORS)).map(d => '<button type="button" data-piece="' + d + '" class="' + (d === actif ? "on" : "") + '" aria-pressed="' + (d === actif) + '"><svg viewBox="0 0 24 24" aria-hidden="true">' + ICONES[d] + '</svg><span>' + DECORS[d].nom + '</span></button>').join("") + '</div>';
}
/* Les autres pieces se chargent en avance des qu'elle en a touche une. */
let enAvance = false; const precharger = () => { if(enAvance) return; enAvance = true; Object.keys(DECORS).forEach(d => { new Image().src = fond(d); }); };
/* « 1 grand et 4 petits », « 1 grand, 1 moyen et 1 petit » */
function detail(m){
  const n = {}; m.photos.forEach(p => { n[p.cle] = (n[p.cle] || 0) + 1; });
  const l = Object.keys(n).sort((a, b) => dims(b)[1] - dims(a)[1]).map(c => n[c] + " " + (MOTS[c] || "tirage").toLowerCase() + (n[c] > 1 ? "s" : ""));
  return l.length > 1 ? l.slice(0, -1).join(", ") + " et " + l[l.length - 1] : l[0];
}
const titre = m => COMPOS[m.c].un + " " + DECORS[m.d].ou;
/* Les dispositions possibles dans une piece, avec ces photos : des petits
   dessins, le nom s'ecrit sous l'image. */
const possibles = (d, pool) => PEUT ? Object.keys(COMPOS).filter(c => composer(d, c, pool)) : [];
/* Sur telephone, ils sont ranges derriere « Voir d'autres idées » (Matt,
   23/12/2026 : « sinon ça va faire beaucoup de cases »). Une fois ouverts, ils
   le restent d'une piece a l'autre. Sur ordinateur, toujours visibles (CSS). */
let idees = false;
const motIdees = () => idees ? "Masquer les idées" : "Voir d'autres idées";
function boutons(d, pool, actif){
  const l = possibles(d, pool); if(l.length < 2) return "";
  return '<div class="compos-b' + (idees ? " ouvert" : "") + '"><button type="button" class="idees" data-idees aria-expanded="' + idees + '">' + motIdees() + '</button><div class="compos" role="group" aria-label="Exemples de disposition">' + l.map(c => '<button type="button" data-compo="' + c + '" data-piece-compo="' + d + '" class="' + (c === actif ? "on" : "") + '" aria-pressed="' + (c === actif) + '" aria-label="' + COMPOS[c].un + '" title="' + COMPOS[c].un + '">' + dessin(c) + '</button>').join("") + '</div></div>';
}
document.addEventListener("click", e => {
  if(!e.target.closest || !e.target.closest("[data-idees]")) return;
  idees = !idees;
  document.querySelectorAll(".compos-b").forEach(b => { b.classList.toggle("ouvert", idees); const x = b.querySelector("[data-idees]"); x.setAttribute("aria-expanded", idees); x.textContent = motIdees(); });
});
window.Decors = { DECORS, COMPOS, MOTS, PEUT, dims, format, places, poser, poserUne, projeter, style, cadrage, cadre, fond, composer, html, habiller, onglets, precharger, detail, titre, possibles, boutons };
})();
