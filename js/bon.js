/* =====================================================================
   BON CADEAU IMPRIMABLE
   Dessine le bon sur un canvas au format A5 paysage, 300 dpi, pour que
   le client puisse le telecharger en JPG et l'imprimer chez lui.
   Utilise par la page bon.html et par l'apercu du site.
   ===================================================================== */
(function(global){

/* Les offres achetables en bon cadeau = les formules du site. Doit rester
   identique cote serveur (GIFT_OFFRES dans netlify/mbs-coupons.mjs) :
   le prix n'est jamais lu depuis le navigateur. */
const OFFRES_CADEAU = [
  /* Le Mini-shoot (30/11/2026) : la premiere formule, SANS les photos brutes.
     Il remplace l'Essentielle, gardee "ancien" : les bons deja vendus
     portent son nom et leurs photos brutes restent dues. */
  { id:'minishoot',     nom:'Mini-shoot',    prix:290, duo:false },
  { id:'confort',       nom:'Confort',       prix:390, duo:false },
  { id:'prestige',      nom:'Prestige',      prix:490, duo:false },
  { id:'essentielle',   nom:'Essentielle',   prix:290, duo:false, ancien:true },
  /* Le mini-shoot special Noel (02/11/2026) : il ne s'achete que pendant
     l'offre (mbs-gift le verifie), mais le bon vaut 18 mois, en semaine sur
     les creneaux habituels (choix de Matt). */
  { id:'mini',          nom:'Mini-shoot spécial Noël', prix:97, duo:false, noel:true },
  /* Les trois anciens packs a formule unique. Plus vendus, mais des bons
     les portent encore : "ancien" les garde valides et hors affichage. */
  { id:'duo-essentiel', nom:'Duo Essentiel', prix:590, duo:true, ancien:true },
  { id:'duo-confort',   nom:'Duo Confort',   prix:690, duo:true, ancien:true },
  { id:'duo-prestige',  nom:'Duo Prestige',  prix:890, duo:true, ancien:true }
];

/* Les neuf paires du pack 2 seances : une formule par seance, la grossesse
   d'abord. Engendrees plutot qu'ecrites a la main, pour que la regle de
   prix (-15 %, arrondi a la dizaine inferieure) ne figure qu'une fois.
   La liste reste FERMEE : seuls ces identifiants sont acceptes. */
/* 30/11/2026 : les paires vendues passent par le Mini-shoot ; celles de
   l'ancienne Essentielle restent valides ("ancien"). Un pack ne melange
   jamais les deux. Meme liste que GIFT_OFFRES cote serveur. */
["minishoot", "essentielle", "confort", "prestige"].forEach(function (a) {
  ["minishoot", "essentielle", "confort", "prestige"].forEach(function (b) {
    if ([a, b].indexOf("minishoot") >= 0 && [a, b].indexOf("essentielle") >= 0) return;
    const px = (id) => OFFRES_CADEAU.find((o) => o.id === id).prix;
    const nm = (id) => OFFRES_CADEAU.find((o) => o.id === id).nom;
    const plein = px(a) + px(b);
    const offre = {
      id: "duo-" + a + "-" + b, duo: true,
      nom: "Pack 2 séances . " + (a === b ? nm(a) : nm(a) + " puis " + nm(b)),
      prix: Math.floor(Math.round(plein * 0.875) / 10) * 10
    };
    if ([a, b].indexOf("essentielle") >= 0) offre.ancien = true;
    OFFRES_CADEAU.push(offre);
  });
});


const SEANCES = {
  grossesse: 'Séance photo grossesse',
  naissance: 'Séance photo naissance\u00a0/\u00a0bébé',
  bebe:      'Séance photo bébé',
  famille:   'Séance photo famille',
  duo:       'Séances photo grossesse et naissance'
};

/* Une ambiance par type de seance : la couleur d'accent et le motif changent,
   pour que les bons ne se ressemblent pas tous. */
const AMBIANCES = {
  grossesse: { accent:'#C2A06B', voile:'rgba(194,160,107,.13)', motif:'ventre'  },
  naissance: { accent:'#B0824F', voile:'rgba(176,130,79,.13)',  motif:'lune'    },
  bebe:      { accent:'#A8794E', voile:'rgba(168,121,78,.13)',  motif:'lune'    },
  famille:   { accent:'#9A7048', voile:'rgba(154,112,72,.12)',  motif:'anneaux' },
  duo:       { accent:'#8C6239', voile:'rgba(140,98,57,.12)',   motif:'anneaux' }
};

/* Quinze habillages au choix de l'acheteuse. Chacun definit son fond, ses
   encres, sa couleur d'accent (filets et motif), l'aspect du cadre du code
   et une texture de fond.
   clair:true sert au rendu : sur un fond sombre, le cadre du code et les
   filets doivent s'eclaircir au lieu de s'assombrir.
   Toute modification ici doit etre repercutee dans STYLES_BON du fichier
   netlify/mbs-coupons.mjs, qui valide le choix recu. */
const STYLES = [
  { id:'creme',        nom:'Crème',            fond:'#FAF4EA', encre:'#322619', doux:'#80705C', accent:'#C2A06B', texture:'aucune' },
  { id:'blanc',        nom:'Blanc pur',        fond:'#FFFFFF', encre:'#2B2B2B', doux:'#7A7A7A', accent:'#C2A06B', texture:'aucune' },
  { id:'blanc-lin',    nom:'Blanc lin',        fond:'#F7F4EF', encre:'#33302B', doux:'#857E73', accent:'#B9A88E', texture:'lin' },
  { id:'ivoire',       nom:'Ivoire pointillé', fond:'#FBF7F0', encre:'#3A322A', doux:'#8A7F70', accent:'#CBB08A', texture:'points' },
  { id:'sable',        nom:'Sable',            fond:'#EFE3D0', encre:'#3B2E1F', doux:'#836F57', accent:'#A5763E', texture:'grain' },
  { id:'rose-poudre',  nom:'Rose poudré',      fond:'#F6EAE6', encre:'#40302C', doux:'#8C7671', accent:'#C08C82', texture:'grain' },
  { id:'terracotta',   nom:'Terracotta',       fond:'#E9D5C6', encre:'#3E2A20', doux:'#876654', accent:'#B4613C', texture:'lin' },
  { id:'vert-sauge',   nom:'Vert sauge',       fond:'#E4E9DE', encre:'#2C332A', doux:'#71785F', accent:'#7C8F63', texture:'points' },
  { id:'vert-anglais', nom:'Vert anglais',     fond:'#1F3D33', encre:'#F2EDE2', doux:'#A9BCAF', accent:'#C9A961', texture:'grain', clair:true },
  { id:'kaki',         nom:'Vert kaki',        fond:'#4A4F3C', encre:'#F3F0E4', doux:'#BFC2AA', accent:'#D0B87E', texture:'lin',   clair:true },
  { id:'kaki-clair',   nom:'Kaki clair',       fond:'#D8D8C4', encre:'#33352A', doux:'#787A62', accent:'#8A8C5F', texture:'rayures' },
  { id:'bleu-canard',  nom:'Bleu canard',      fond:'#14505A', encre:'#EFF4F3', doux:'#A3C2C4', accent:'#D9B26A', texture:'grain', clair:true },
  { id:'bleu-orage',   nom:'Bleu orage',       fond:'#DCE4E7', encre:'#25333A', doux:'#6E828C', accent:'#3E6C7E', texture:'points' },
  { id:'bleu-nuit',    nom:'Bleu nuit',        fond:'#161E33', encre:'#EDEFF6', doux:'#A2A9C0', accent:'#C4A55F', texture:'rayures', clair:true },
  { id:'sombre',       nom:'Sombre',           fond:'#1C1B19', encre:'#F2EFE9', doux:'#A39C90', accent:'#C9A961', texture:'grain', clair:true },
  /* Les habillages de Noel (02/11/2026) : proposes seulement pendant l'offre
     de Noel, mais toujours dessinables (un bon vendu garde le sien). Les
     angles portent du houx et un sapin au lieu du motif de la seance. */
  { id:'noel-rouge',   nom:'Noël rouge',       fond:'#B5122B', encre:'#FFF6E8', doux:'#F6D3D3', accent:'#F2C14E', texture:'flocons', clair:true, noel:true, baie:'#FFF6E8' },
  { id:'noel-sapin',   nom:'Noël sapin',       fond:'#14492F', encre:'#FFF6E8', doux:'#C2DCCB', accent:'#F2C14E', texture:'flocons', clair:true, noel:true, baie:'#E23B4F' },
  { id:'pain-epices',  nom:'Pain d\'épices',   fond:'#8B5A2B', encre:'#FFF6E8', doux:'#EBD2B4', accent:'#FFF3E0', texture:'glacage', clair:true, noel:true, baie:'#E23B4F' },
  { id:'noel-neige',   nom:'Neige',            fond:'#F6F9FA', encre:'#1E2B24', doux:'#66736B', accent:'#C8102E', texture:'flocons', noel:true, baie:'#C8102E' },
  /* Les bons de Noel ILLUSTRES (30/11/2026) : Matt trouvait les quatre
     ci-dessus "trop simples, trop monocouleur". Chacun a son decor dessine
     (DECORS plus bas) : la famille, le bebe, la photo, version Noel. */
  { id:'noel-rennes',   nom:'La photo des rennes', fond:'#FFF8EC', encre:'#1B2747', doux:'#66708C', accent:'#D9A93F', noel:true, decor:'rennes' },
  { id:'noel-cheminee', nom:'Au coin du feu',      fond:'#FBF3E6', encre:'#3B2416', doux:'#8A6E57', accent:'#C8102E', noel:true, decor:'cheminee' },
  { id:'noel-biscuits', nom:'Les biscuits',        fond:'#F6E7CE', encre:'#4A2C14', doux:'#8C6A4A', accent:'#C8102E', noel:true, decor:'biscuits' },
  { id:'noel-doudou',   nom:'Au pied du sapin',    fond:'#DDEBEA', encre:'#173B2B', doux:'#5E7A6C', accent:'#C8102E', noel:true, decor:'sapin' },
  { id:'noel-cigogne',  nom:'La cigogne de Noël',  fond:'#14213F', encre:'#FFF6E8', doux:'#B9C4DC', accent:'#F2C14E', clair:true, noel:true, decor:'cigogne' },
  /* (les deux habillages "photos" du 30/11/2026, des tirages poses sur le
     bon, ont ete remplaces le 01/12/2026 : voir BONS_PHOTO plus bas) */
];
/* Les bons AVEC LES PHOTOS DE MATT : quatorze cases, "photo-1" a "photo-14".
   Ce que montre une case depend de la seance du bon (BONS_PHOTO, plus bas).
   Les couleurs ci-dessous ne servent que si les photos manquent : le bon
   se dessine alors comme un bon classique. Meme liste dans STYLES_BON,
   cote serveur. */
for(let i=1;i<=14;i++) STYLES.push({ id:'photo-'+i, nom:'Avec photo '+i, fond:'#F7F1E7', encre:'#2A211A', doux:'#7B6D5C', accent:'#A8853F', texture:'aucune', decor:'photo' });
const STYLE_DEFAUT = 'creme';
function styleDe(id){ return STYLES.find(function(x){ return x.id===id; }) || STYLES[0]; }

const CREME='#FAF4EA', ENCRE='#322619', DOUX='#80705C', CTA='#5E4430';
const W=2480, H=1748;           // A5 paysage a 300 dpi
const DISPLAY="'Bricolage Grotesque', system-ui, sans-serif";
const SERIF="'Fraunces', Georgia, serif";
const CORPS="'Mulish', system-ui, sans-serif";

function arrondi(c,x,y,w,h,r){
  c.beginPath();
  c.moveTo(x+r,y); c.arcTo(x+w,y,x+w,y+h,r); c.arcTo(x+w,y+h,x,y+h,r);
  c.arcTo(x,y+h,x,y,r); c.arcTo(x,y,x+w,y,r); c.closePath();
}

/* Texte centre avec interlettrage (canvas ne le gere pas partout). */
function espace(c,txt,cx,y,px){
  const l=[...txt];
  const total=l.reduce((s,ch)=>s+c.measureText(ch).width,0)+px*(l.length-1);
  let x=cx-total/2;
  /* Chaque lettre se pose par son bord gauche (30/11/2026) : le bon est
     dessine en texte centre, et les lettres, centrees une a une, laissaient
     des espaces inegaux ("EXEM P L") et un mot decale vers la gauche. */
  const avant=c.textAlign; c.textAlign='left';
  for(const ch of l){ c.fillText(ch,x,y); x+=c.measureText(ch).width+px; }
  c.textAlign=avant;
}

/* Motifs au trait, dans les angles. Un par type de seance. */
function feuille(c,lg,lr){            // une feuille posee sur la tige
  c.beginPath();
  c.moveTo(0,0);
  c.quadraticCurveTo(lg*0.45,-lr, lg,0);
  c.quadraticCurveTo(lg*0.45, lr, 0,0);
  c.stroke();
}
function motif(c,kind,x,y,taille,couleur){
  c.save();
  c.translate(x,y); c.scale(taille/100,taille/100);
  c.strokeStyle=couleur; c.lineWidth=3.2; c.lineCap='round'; c.lineJoin='round';

  if(kind==='ventre'){
    // brindille : une tige courbe et trois paires de feuilles bien ecartees
    c.beginPath();
    c.moveTo(-64,62); c.quadraticCurveTo(-4,4, 62,-66);
    c.stroke();
    const pts=[[-40,36],[-4,4],[32,-34]];
    pts.forEach(([px,py],i)=>{
      const lg=52-i*7;
      c.save(); c.translate(px,py); c.rotate(-Math.PI*0.42); feuille(c,lg,17); c.restore();
      c.save(); c.translate(px,py); c.rotate(Math.PI*0.86); feuille(c,lg,17); c.restore();
    });
    // bourgeon au bout de la tige
    c.save(); c.translate(62,-66); c.rotate(-Math.PI*0.25); feuille(c,30,12); c.restore();
  }else if(kind==='lune'){
    // croissant de lune (deux arcs) et trois petites etoiles
    c.beginPath(); c.arc(0,0,46,Math.PI*0.40,Math.PI*1.60); c.stroke();
    c.beginPath(); c.arc(-22,0,44,Math.PI*1.62,Math.PI*0.38,true); c.stroke();
    [[54,-44,12],[70,2,8],[36,-70,7]].forEach(([sx,sy,r])=>{
      c.beginPath();
      c.moveTo(sx,sy-r);      c.quadraticCurveTo(sx,sy,sx+r,sy);
      c.quadraticCurveTo(sx,sy,sx,sy+r); c.quadraticCurveTo(sx,sy,sx-r,sy);
      c.quadraticCurveTo(sx,sy,sx,sy-r); c.stroke();
    });
  }else if(kind==='houx'){
    // deux feuilles de houx dentelees et trois baies
    [[-1,0.38],[1,-0.38]].forEach(([sens,ang])=>{
      c.save(); c.rotate(ang+(sens<0?Math.PI:0));
      c.beginPath(); c.moveTo(0,0);
      for(let i=1;i<=4;i++){ c.quadraticCurveTo(i*18-9,-30,i*18,-14); }
      c.quadraticCurveTo(84,0,72,14);
      for(let i=3;i>=0;i--){ c.quadraticCurveTo(i*18+9,30,i*18,14*(i>0?1:0)); }
      c.stroke();
      c.beginPath(); c.moveTo(4,0); c.lineTo(76,0); c.stroke();
      c.restore();
    });
    c.fillStyle=baieCouleur;
    [[-10,-14],[10,-16],[0,4]].forEach(([bx,by])=>{ c.beginPath(); c.arc(bx,by,11,0,Math.PI*2); c.fill(); });
  }else if(kind==='sapin'){
    // un sapin au trait, trois etages, et son etoile
    c.beginPath();
    c.moveTo(0,-78); c.lineTo(34,-30); c.lineTo(18,-30); c.lineTo(48,10); c.lineTo(26,10); c.lineTo(60,56);
    c.lineTo(-60,56); c.lineTo(-26,10); c.lineTo(-48,10); c.lineTo(-18,-30); c.lineTo(-34,-30); c.closePath();
    c.stroke();
    c.beginPath(); c.moveTo(-8,56); c.lineTo(-8,78); c.lineTo(8,78); c.lineTo(8,56); c.stroke();
    c.fillStyle=baieCouleur;
    [[-14,-2],[16,24],[-22,38],[6,-40],[28,44]].forEach(([bx,by])=>{ c.beginPath(); c.arc(bx,by,6,0,Math.PI*2); c.fill(); });
    c.beginPath();
    for(let i=0;i<10;i++){ const r=i%2?7:17, a=-Math.PI/2+i*Math.PI/5; c.lineTo(Math.cos(a)*r, -92+Math.sin(a)*r); }
    c.closePath(); c.stroke();
  }else{
    // deux anneaux entrelaces
    c.beginPath(); c.arc(-24,0,40,0,Math.PI*2); c.stroke();
    c.beginPath(); c.arc(24,0,40,0,Math.PI*2); c.stroke();
  }
  c.restore();
}
/* La couleur des baies et des boules, fixee par l'habillage de Noel. */
let baieCouleur='#C8102E';

/* Textures de fond, tres discretes : elles doivent se sentir a l'impression
   sans jamais gener la lecture. Le motif est deterministe, pour qu'un meme
   bon redessine donne exactement la meme image. */
function texture(c, st){
  if(!st.texture || st.texture==='aucune') return;
  c.save();
  c.strokeStyle = st.encre; c.fillStyle = st.encre;

  if(st.texture==='grain'){
    // semis regulier mais decale, plus organique qu'une grille
    c.globalAlpha = st.clair ? .055 : .045;
    for(let y=0; y<H; y+=13){
      for(let x=((y/13)%2)*7; x<W; x+=14){
        const r = ((x*7 + y*13) % 5) / 5;
        if(r > .55) continue;
        c.beginPath(); c.arc(x, y, 1.5 + r, 0, Math.PI*2); c.fill();
      }
    }
  } else if(st.texture==='lin'){
    c.globalAlpha = st.clair ? .07 : .05;
    c.lineWidth = 1.4;
    for(let x=0; x<W; x+=9){ c.beginPath(); c.moveTo(x,0); c.lineTo(x,H); c.stroke(); }
    c.globalAlpha = st.clair ? .05 : .035;
    for(let y=0; y<H; y+=9){ c.beginPath(); c.moveTo(0,y); c.lineTo(W,y); c.stroke(); }
  } else if(st.texture==='points'){
    c.globalAlpha = st.clair ? .09 : .07;
    for(let y=22; y<H; y+=44){
      for(let x=22; x<W; x+=44){ c.beginPath(); c.arc(x,y,2.6,0,Math.PI*2); c.fill(); }
    }
  } else if(st.texture==='flocons' || st.texture==='glacage'){
    // flocons a six branches (Noel), ou petits points de sucre (pain d'epices)
    c.globalAlpha = st.clair ? .16 : .12;
    c.lineWidth = 3; c.lineCap = 'round';
    let n = 0;
    for(let y=60; y<H; y+=150){
      for(let x=((y/150)%2)*75+40; x<W; x+=150){
        n++;
        const t = 10 + (n*7 % 5)*3;
        if(st.texture==='glacage'){ c.beginPath(); c.arc(x, y, t*0.35, 0, Math.PI*2); c.fill(); continue; }
        for(let k=0;k<3;k++){
          const a = k*Math.PI/3;
          c.beginPath(); c.moveTo(x-Math.cos(a)*t, y-Math.sin(a)*t); c.lineTo(x+Math.cos(a)*t, y+Math.sin(a)*t); c.stroke();
        }
      }
    }
  } else if(st.texture==='rayures'){
    c.globalAlpha = st.clair ? .06 : .045;
    c.lineWidth = 2;
    for(let x=-H; x<W; x+=26){
      c.beginPath(); c.moveTo(x,0); c.lineTo(x+H,H); c.stroke();
    }
  }
  c.restore();
}

/* =====================================================================
   LES BONS DE NOEL ILLUSTRES (30/11/2026)
   Cinq decors dessines au canvas, en aplats de couleur : rien a charger,
   le meme bon redessine donne toujours la meme image. Un decor peint son
   fond et ses dessins, puis dit ou poser le texte (cx = centre de la
   colonne, large = largeur utile). Le texte, lui, reste celui de tous les
   bons : rien de plus n'est promis sur un bon illustre.
   ===================================================================== */
function rond(c,x,y,r,f){ c.beginPath(); c.arc(x,y,r,0,Math.PI*2); c.fillStyle=f; c.fill(); }
function ovale(c,x,y,rx,ry,f,rot){ c.beginPath(); c.ellipse(x,y,rx,ry,rot||0,0,Math.PI*2); c.fillStyle=f; c.fill(); }
function plein(c,d,f){ c.fillStyle=f; c.fill(new Path2D(d)); }
function ligne(c,d,col,lw,bout){ c.strokeStyle=col; c.lineWidth=lw; c.lineCap=bout||'round'; c.lineJoin='round'; c.stroke(new Path2D(d)); }
function boite(c,x,y,w,h,r,f){ c.fillStyle=f; arrondi(c,x,y,w,h,Math.min(r,w/2,h/2)); c.fill(); }
function pose(c,x,y,k,fn,rot){ c.save(); c.translate(x,y); if(rot) c.rotate(rot); c.scale(k,k); fn(); c.restore(); }
function etoile(c,x,y,r,f,n,creux){
  n=n||5; creux=creux||.46; c.beginPath();
  for(let i=0;i<n*2;i++){ const rr=i%2?r*creux:r, a=-Math.PI/2+i*Math.PI/n; c.lineTo(x+Math.cos(a)*rr,y+Math.sin(a)*rr); }
  c.closePath(); c.fillStyle=f; c.fill();
}
function scintille(c,x,y,r,f){       // petite etoile a quatre branches fines
  c.beginPath(); c.moveTo(x,y-r); c.quadraticCurveTo(x,y,x+r,y); c.quadraticCurveTo(x,y,x,y+r);
  c.quadraticCurveTo(x,y,x-r,y); c.quadraticCurveTo(x,y,x,y-r); c.fillStyle=f; c.fill();
}
function flocon(c,x,y,r,col,lw){
  c.save(); c.strokeStyle=col; c.lineWidth=lw||4; c.lineCap='round';
  for(let k=0;k<3;k++){ const a=k*Math.PI/3; c.beginPath(); c.moveTo(x-Math.cos(a)*r,y-Math.sin(a)*r); c.lineTo(x+Math.cos(a)*r,y+Math.sin(a)*r); c.stroke(); }
  c.restore();
}
/* Un semis deterministe : les memes points a chaque dessin. */
function semis(n,x0,y0,x1,y1,graine){
  const pts=[]; let s=graine||7;
  const al=function(){ s=(s*16807)%2147483647; return s/2147483647; };
  for(let i=0;i<n;i++) pts.push([x0+al()*(x1-x0), y0+al()*(y1-y0), al()]);
  return pts;
}
function coeur(c,x,y,t,f){
  pose(c,x,y,t/30,function(){ plein(c,'M0 26 C-44 -4 -34 -34 -16 -30 C-6 -28 0 -20 0 -14 C0 -20 6 -28 16 -30 C34 -34 44 -4 0 26 Z',f); });
}
function noeud(c,t,col,fonce){        // un noeud de ruban, centre en (0,0)
  plein(c,'M0 0 L'+(-t*.55)+' '+(t*.95)+' L'+(-t*.18)+' '+(t*.85)+' L'+(-t*.04)+' '+(t*.2)+' Z',fonce);
  plein(c,'M0 0 L'+(t*.55)+' '+(t*.95)+' L'+(t*.18)+' '+(t*.85)+' L'+(t*.04)+' '+(t*.2)+' Z',fonce);
  ovale(c,-t*.55,-t*.05,t*.5,t*.3,col,.35); ovale(c,t*.55,-t*.05,t*.5,t*.3,col,-.35);
  rond(c,0,0,t*.2,fonce);
}
function bonnet(c){                   // bonnet de Noel, bord centre en (0,0)
  plein(c,'M-38 -4 Q-30 -64 16 -66 Q52 -62 62 -22 Q44 -34 30 -26 Q36 -14 34 -4 Z','#C8102E');
  boite(c,-44,-10,84,18,9,'#FFFDF8'); rond(c,64,-20,13,'#FFFDF8');
}
function cadeau(c,x,y,w,h,col,rub){   // x,y : le coin haut gauche du couvercle
  boite(c,x+6,y+20,w-12,h-20,6,col);
  c.save(); c.globalAlpha=.18; c.fillStyle='#000000'; c.fillRect(x+6,y+28,w-12,9); c.restore();
  boite(c,x,y,w,30,6,col);
  c.fillStyle=rub; c.fillRect(x+w/2-11,y,22,h);
  pose(c,x+w/2,y-4,1,function(){ noeud(c,34,rub,rub); });
}
function boule(c,x,y,r,col,o){
  o=o||{};
  if(o.fil!=null){ c.strokeStyle=o.filCol||'#C29A4B'; c.lineWidth=4; c.beginPath(); c.moveTo(x,o.fil); c.lineTo(x,y-r-12); c.stroke(); }
  boite(c,x-r*.2,y-r-14,r*.4,r*.26,4,'#D9A93F');
  rond(c,x,y,r,col);
  c.save(); c.beginPath(); c.arc(x,y,r,0,Math.PI*2); c.clip();
  if(o.bande){ c.fillStyle=o.bande; c.fillRect(x-r,y-r*.2,r*2,r*.4); }
  c.globalAlpha=.25; rond(c,x-r*.38,y-r*.4,r*.3,'#FFFFFF'); c.restore();
}
/* Guirlande d'ampoules, tendue entre deux points avec une fleche. */
function lumieres(c,x0,y0,x1,y1,fleche,n,fil){
  const mx=(x0+x1)/2, my=(y0+y1)/2+fleche*2;
  c.strokeStyle=fil||'#0C1428'; c.lineWidth=5; c.lineCap='round';
  c.beginPath(); c.moveTo(x0,y0); c.quadraticCurveTo(mx,my,x1,y1); c.stroke();
  const cols=['#E23B4F','#F2C14E','#3FA36B','#FFF6E8','#5FA8E8'];
  n=n||9;
  for(let i=0;i<n;i++){
    const t=(i+.5)/n, u=1-t, x=u*u*x0+2*u*t*mx+t*t*x1, y=u*u*y0+2*u*t*my+t*t*y1, col=cols[i%cols.length];
    boite(c,x-7,y-2,14,13,3,'#3A3A46');
    c.save(); c.globalAlpha=.22; rond(c,x,y+30,34,col); c.restore();
    ovale(c,x,y+28,13,19,col);
  }
}
/* Branche de sapin en feston, avec ses baies. */
function feston(c,x0,y0,x1,y1,fleche,ep){
  ep=ep||1;
  const mx=(x0+x1)/2, my=(y0+y1)/2+fleche*2, n=Math.max(8,Math.round(Math.hypot(x1-x0,y1-y0)/(15*ep)));
  const P=function(t){ const u=1-t; return [u*u*x0+2*u*t*mx+t*t*x1, u*u*y0+2*u*t*my+t*t*y1]; };
  for(let i=0;i<=n;i++){
    const p=P(i/n);
    [[-2.3,'#17573A'],[-0.85,'#1F6B45'],[2.2,'#2E8A5A'],[0.9,'#1F6B45']].forEach(function(q,k){
      c.save(); c.translate(p[0],p[1]); c.rotate(q[0]+((i*13+k*7)%6)*.06); ovale(c,20*ep,0,24*ep,6.5*ep,q[1]); c.restore();
    });
  }
  c.strokeStyle='#124A31'; c.lineWidth=7*ep; c.lineCap='round';
  c.beginPath(); c.moveTo(x0,y0); c.quadraticCurveTo(mx,my,x1,y1); c.stroke();
  for(let i=2;i<n;i+=5){ const p=P(i/n); rond(c,p[0]-6*ep,p[1]+8*ep,8*ep,'#E23B4F'); rond(c,p[0]+8*ep,p[1]+13*ep,7*ep,'#C8102E'); }
}
function petitSapin(c,vert){          // pied en (0,0), 100 de haut
  vert=vert||'#1D5E43';
  boite(c,-5,-12,10,14,2,'#5A3A22');
  [[46,-10,-52],[36,-40,-78],[26,-64,-100]].forEach(function(e){
    plein(c,'M'+(-e[0])+' '+e[1]+' Q0 '+(e[1]+8)+' '+e[0]+' '+e[1]+' L0 '+e[2]+' Z',vert);
    ligne(c,'M'+(-e[0]*.72)+' '+(e[1]-3)+' Q0 '+(e[1]+6)+' '+(e[0]*.72)+' '+(e[1]-3),'rgba(255,255,255,.9)',5);
  });
  plein(c,'M0 -102 L-11 -82 Q-5 -87 0 -81 Q5 -87 11 -82 Z','#FFFFFF');
}
function grandSapin(c){               // pied en (0,0), 340 de haut, 135 de large
  boite(c,-11,-34,22,38,4,'#6B4220');
  const E=[[66,-28,-128],[58,-84,-184],[48,-138,-234],[38,-190,-280],[27,-240,-318]];
  E.forEach(function(e,i){
    const col=i%2?'#27794F':'#1F6B45', d='M'+(-e[0])+' '+e[1]+' Q0 '+(e[1]+16)+' '+e[0]+' '+e[1]+' L0 '+e[2]+' Z';
    plein(c,d,col); ligne(c,d,col,8);
  });
  E.forEach(function(e){ ligne(c,'M'+(-e[0]*.8)+' '+(e[1]-1)+' Q0 '+(e[1]+13)+' '+(e[0]*.8)+' '+(e[1]-1),'rgba(255,255,255,.92)',7); });
  [[-38,-70,44,-52],[-30,-126,36,-108],[-22,-178,28,-162],[-14,-226,18,-214]].forEach(function(g){
    ligne(c,'M'+g[0]+' '+g[1]+' Q'+((g[0]+g[2])/2)+' '+(Math.max(g[1],g[3])+16)+' '+g[2]+' '+g[3],'#F2C14E',3.5);
  });
  [[-36,-46,9,'#E23B4F'],[10,-40,8,'#FFF6E8'],[40,-60,9,'#F2C14E'],[-22,-100,8,'#F2C14E'],[24,-98,9,'#E23B4F'],[-4,-74,7,'#5FA8E8'],
   [-16,-152,8,'#E23B4F'],[18,-150,7,'#FFF6E8'],[0,-196,7,'#F2C14E'],[-10,-250,6,'#E23B4F'],[12,-228,6,'#5FA8E8']].forEach(function(b){
    rond(c,b[0],b[1],b[2],b[3]); c.save(); c.globalAlpha=.4; rond(c,b[0]-b[2]*.3,b[1]-b[2]*.3,b[2]*.3,'#FFFFFF'); c.restore();
  });
  c.save(); c.globalAlpha=.3; rond(c,0,-336,28,'#F9E7B0'); c.restore();
  etoile(c,0,-336,21,'#F2C14E');
}
/* Le renne du site (celui que le Pere Noel photographe en haut de page). */
function renne(c,o){
  o=o||{};
  boite(c,35,86,5,24,2,'#6B4220'); boite(c,45,88,5,22,2,'#5A3418'); boite(c,62,88,5,22,2,'#5A3418'); boite(c,71,86,5,24,2,'#6B4220');
  boite(c,34,107,7,4,1.5,'#2B1A10'); boite(c,70,107,7,4,1.5,'#2B1A10');
  ovale(c,55,80,27,14,'#8B5A2B'); ovale(c,55,85,17,7,'#A8774A');
  ligne(c,'M29 75 q-7 -2 -6 4','#8B5A2B',4);
  ligne(c,'M72 76 Q78 64 80 56','#8B5A2B',11);
  if(o.bois!==false) ligne(c,'M76 48 L72 36 L65 33 M72 36 L74 28 M85 48 L89 36 L96 33 M89 36 L87 28','#D9B98A',3);
  else ligne(c,'M77 48 L75 42 M85 48 L87 42','#D9B98A',3);
  ovale(c,74,50,4,2.4,'#7A4A26',-.52);
  ovale(c,81,56,11,9,'#8B5A2B'); ovale(c,90,60,7,5.5,'#A8774A');
  rond(c,82,53,1.7,'#2B1A10');
  ligne(c,'M74 66 Q80 70 86 66',o.collier||'#B5122B',3);
  rond(c,80,69,2.2,'#F2C14E');
  if(o.nez) rond(c,96.5,59,3.6,o.nez);
}
function pereNoelPhotographe(c){
  c.fillStyle='#B5122B'; c.fillRect(205,98,9,14); c.fillRect(218,98,9,14);
  plein(c,'M202 110 h14 v6 h-16 a3 3 0 0 1 2 -6 Z M216 110 h14 a3 3 0 0 1 0 6 h-14 Z','#2B1A10');
  plein(c,'M198 100 Q196 70 216 64 Q236 70 234 100 Z','#C8102E');
  boite(c,198,96,36,6,3,'#FFFDF8'); c.fillStyle='#2B1A10'; c.fillRect(198,84,36,5);
  c.strokeStyle='#F2C14E'; c.lineWidth=2; c.strokeRect(212,83,8,7);
  ligne(c,'M216 64 V96','#FFFDF8',3,'butt');
  rond(c,216,52,11,'#F2C9A5');
  plein(c,'M205 54 Q205 74 216 76 Q227 74 227 54 Q222 60 216 59 Q210 60 205 54 Z','#FFFDF8');
  ligne(c,'M210 60 Q216 63 222 60','#E6DCCB',2);
  plein(c,'M204 46 Q206 30 222 30 Q234 31 238 42 Q231 38 226 41 Q229 44 228 46 Z','#C8102E');
  boite(c,202,43,28,6,3,'#FFFDF8'); rond(c,239,43,4,'#FFFDF8');
  ligne(c,'M200 74 Q190 68 194 58','#C8102E',7); ligne(c,'M230 74 Q222 64 204 58','#B5122B',7);
  rond(c,196,58,3.5,'#2B1A10');
  boite(c,186,47,22,15,3,'#2B2B2B'); boite(c,191,43,8,5,1.5,'#3A3A3A');
  rond(c,188,54.5,5.5,'#4A4A4A'); c.strokeStyle='#9A9A9A'; c.lineWidth=1.5; c.beginPath(); c.arc(188,54.5,5.5,0,Math.PI*2); c.stroke();
  rond(c,187,53.5,1.6,'#BFD8FF'); boite(c,200,49,5,3,1,'#F2C14E');
  /* le flash */
  const fg=c.createRadialGradient(186,50,0,186,50,26);
  fg.addColorStop(0,'#FFFFFF'); fg.addColorStop(.35,'rgba(255,248,214,.9)'); fg.addColorStop(1,'rgba(255,243,176,0)');
  c.fillStyle=fg; c.fillRect(158,22,56,56);
  ligne(c,'M186 20 V28 M186 72 V80 M156 50 H164 M166 30 L171 35 M166 70 L171 65 M201 35 L206 30','#FFF3B0',2.5);
}
function chaussette(c,o){             // accrochee en (0,0), la pointe a gauche
  const corps='M-36 26 H36 V150 Q36 208 -22 208 H-66 Q-104 208 -104 172 Q-104 138 -68 138 H-36 Z';
  ligne(c,'M0 -30 V6','#8A6E57',5);
  plein(c,corps,o.corps);
  c.save(); c.clip(new Path2D(corps));
  if(o.rayures){ c.fillStyle=o.rayures; for(let y=52;y<136;y+=40) c.fillRect(-40,y,80,18); }
  rond(c,40,196,46,o.bout); rond(c,-106,174,42,o.bout);
  c.restore();
  boite(c,-44,0,88,42,12,o.revers||'#FFFDF8');
  if(o.signe==='etoile') etoile(c,0,92,19,o.signeCol||'#F2C14E');
  if(o.signe==='coeur') coeur(c,0,92,20,o.signeCol||'#FFFDF8');
}
function couronne(c,R){               // centre en (0,0)
  for(let i=0;i<34;i++){
    const a=i/34*Math.PI*2;
    c.save(); c.translate(Math.cos(a)*R,Math.sin(a)*R); c.rotate(a+Math.PI/2+(i%2?.55:-.55));
    ovale(c,0,0,R*.27,R*.11,i%2?'#1F6B45':'#2E8A5A'); c.restore();
  }
  for(let i=0;i<26;i++){
    const a=(i+.5)/26*Math.PI*2;
    c.save(); c.translate(Math.cos(a)*R*.9,Math.sin(a)*R*.9); c.rotate(a+Math.PI/2+(i%2?-.4:.4));
    ovale(c,0,0,R*.2,R*.085,'#17573A'); c.restore();
  }
  [.5,1.9,2.8,4.1,5.3].forEach(function(a,i){
    const x=Math.cos(a)*R*.96, y=Math.sin(a)*R*.96;
    rond(c,x,y,R*.075,'#E23B4F'); rond(c,x+R*.1,y+R*.06,R*.062,'#C8102E'); if(i%2) rond(c,x-R*.03,y+R*.12,R*.058,'#E23B4F');
  });
  pose(c,0,R*1.02,1,function(){ noeud(c,R*.42,'#C8102E','#A30D26'); });
}
function flamme(c,k){                 // pied en (0,0)
  pose(c,0,0,k,function(){
    plein(c,'M0 0 C-64 -30 -58 -112 -6 -196 C0 -150 62 -110 0 0 Z','#F28C28');
    plein(c,'M0 0 C-34 -20 -30 -70 2 -116 C6 -86 36 -60 0 0 Z','#F9D55B');
  });
}
function bonhomme(c,o){               // pieds en (0,0), 300 de haut
  o=o||{};
  const B='#BF7B3F';
  ligne(c,'M-28 -112 L-48 -26',B,54); ligne(c,'M28 -112 L48 -26',B,54);
  ligne(c,'M-30 -178 L-96 -150',B,46); ligne(c,'M30 -178 L96 -150',B,46);
  ovale(c,0,-150,58,68,B); rond(c,0,-250,58,B);
  /* le glacage : poignets, chevilles */
  ligne(c,'M-88 -174 q8 12 -2 22 q-8 10 2 22','#FFFFFF',7); ligne(c,'M88 -174 q-8 12 2 22 q8 10 -2 22','#FFFFFF',7);
  ligne(c,'M-72 -44 q12 -8 22 2 q10 8 22 -2','#FFFFFF',7); ligne(c,'M28 -44 q12 -8 22 2 q10 8 22 -2','#FFFFFF',7);
  rond(c,-21,-260,7,'#3A2416'); rond(c,21,-260,7,'#3A2416');
  ligne(c,'M-23 -236 Q0 -214 23 -236','#FFFFFF',7);
  c.save(); c.globalAlpha=.75; rond(c,-37,-242,10,'#EE8E8E'); rond(c,37,-242,10,'#EE8E8E'); c.restore();
  if(o.genre==='maman'){
    ligne(c,'M-52 -112 q13 16 26 0 q13 16 26 0 q13 16 26 0 q13 16 26 0','#FFFFFF',7);
    ovale(c,-20,-308,20,13,'#C8102E',-.4); ovale(c,20,-308,20,13,'#C8102E',.4); rond(c,0,-304,9,'#A30D26');
    rond(c,0,-176,9,'#C8102E'); rond(c,0,-146,9,'#FFFFFF');
  }else if(o.genre==='bebe'){
    coeur(c,0,-150,24,'#C8102E');
    ligne(c,'M-6 -306 q10 -14 2 -22','#FFFFFF',7);
  }else{
    plein(c,'M0 -194 L-26 -208 L-26 -180 Z','#1F6B45'); plein(c,'M0 -194 L26 -208 L26 -180 Z','#1F6B45'); rond(c,0,-194,7,'#17573A');
    rond(c,0,-160,9,'#C8102E'); rond(c,0,-130,9,'#FFFFFF');
  }
}
function sucreOrge(c){                // pied en (0,0), 230 de haut
  const d='M0 0 V-150 Q0 -212 44 -212 Q88 -212 88 -168';
  ligne(c,d,'#FFFFFF',36);
  c.save(); c.setLineDash([20,24]); c.strokeStyle='#C8102E'; c.lineWidth=36; c.lineCap='butt'; c.stroke(new Path2D('M0 -8 V-150 Q0 -212 44 -212 Q88 -212 88 -176')); c.restore();
}
function ours(c){                     // assis, pieds en (0,0), 250 de haut avec le bonnet
  const P='#B98250', F='#A9713F', C='#EBCFA6';
  ovale(c,-50,-24,36,26,F); ovale(c,50,-24,36,26,F);
  ovale(c,-58,-20,17,14,C); ovale(c,58,-20,17,14,C);
  ovale(c,0,-74,60,64,P); ovale(c,0,-64,37,42,C);
  ovale(c,-58,-92,20,36,F,.5); ovale(c,58,-92,20,36,F,-.5);
  rond(c,-42,-192,19,P); rond(c,42,-192,19,P); rond(c,-42,-192,9,C); rond(c,42,-192,9,C);
  rond(c,0,-152,52,P);
  ovale(c,0,-138,23,18,C); ovale(c,0,-145,8.5,6.5,'#3A2416');
  ligne(c,'M0 -139 V-132 M-9 -128 Q0 -122 9 -128','#3A2416',3);
  rond(c,-19,-160,5.5,'#2B1A10'); rond(c,19,-160,5.5,'#2B1A10');
  c.save(); c.globalAlpha=.6; rond(c,-33,-142,9,'#EE8E8E'); rond(c,33,-142,9,'#EE8E8E'); c.restore();
  pose(c,0,-194,1.05,function(){ bonnet(c); },-.12);
  coeur(c,0,-64,20,'#C8102E');
}
function lune(c,x,y,r){
  const g=c.createRadialGradient(x,y,r*.9,x,y,r*1.9);
  g.addColorStop(0,'rgba(249,231,176,.32)'); g.addColorStop(1,'rgba(249,231,176,0)');
  c.fillStyle=g; c.fillRect(x-r*2,y-r*2,r*4,r*4);
  rond(c,x,y,r,'#F9E9B8');
  c.save(); c.globalAlpha=.55; rond(c,x-r*.34,y-r*.28,r*.16,'#EBD493'); rond(c,x+r*.22,y+r*.36,r*.22,'#EBD493'); rond(c,x+r*.42,y-r*.38,r*.1,'#EBD493'); c.restore();
}
function cigogne(c){                  // en vol vers la droite, corps en (0,0)
  ligne(c,'M-70 24 L-215 52','#F28C28',8); ligne(c,'M-66 34 L-206 76','#E07A1C',8);
  plein(c,'M-84 -16 L-160 -12 L-146 8 L-160 28 L-88 26 Z','#2B2B33');
  /* l'aile du fond, puis le corps, puis l'aile de devant : les deux levees */
  plein(c,'M-50 -20 C-84 -110 -140 -172 -240 -204 C-216 -164 -210 -134 -190 -108 C-160 -86 -122 -52 -94 -16 Z','#D5DFE8');
  plein(c,'M-240 -204 C-216 -164 -210 -134 -190 -108 C-170 -124 -160 -142 -156 -162 C-186 -180 -210 -194 -240 -204 Z','#2B2B33');
  ovale(c,0,0,104,52,'#FFFFFF',-.06);
  ligne(c,'M72 -12 Q122 -22 152 -68','#FFFFFF',38);
  rond(c,162,-80,32,'#FFFFFF');
  plein(c,'M188 -98 L322 -60 L188 -62 Z','#F28C28');
  ligne(c,'M194 -78 L306 -62','#D9741A',3);
  rond(c,172,-86,5,'#2B1A10');
  c.save(); c.globalAlpha=.7; ovale(c,182,-70,8,5,'#EE8E8E'); c.restore();
  plein(c,'M-74 -2 C-84 -112 -6 -212 108 -252 C92 -202 92 -170 100 -140 C66 -120 44 -70 30 -8 Z','#F6F9FB');
  plein(c,'M108 -252 C92 -202 92 -170 100 -140 C72 -148 52 -172 44 -202 C64 -226 86 -242 108 -252 Z','#2B2B33');
  ligne(c,'M-40 -36 C-16 -100 22 -142 62 -168','rgba(176,194,208,.85)',4);
  ligne(c,'M-18 -20 C6 -70 34 -104 68 -128','rgba(176,194,208,.6)',4);
  pose(c,152,-108,.64,function(){ bonnet(c); },-.3);
  /* le baluchon et le bebe */
  ligne(c,'M314 -60 L290 -6 M314 -60 L322 -6','#D9C8A8',4);
  rond(c,304,26,31,'#F6D2B8');
  ligne(c,'M300 -4 q10 -8 3 -15','#8A5A3A',3.5);
  ligne(c,'M288 24 q6 6 12 0 M308 24 q6 6 12 0','#5A3A2A',3);
  c.save(); c.globalAlpha=.7; rond(c,284,36,7,'#EE8E8E'); rond(c,324,36,7,'#EE8E8E'); c.restore();
  plein(c,'M264 34 Q304 66 344 34 Q374 100 304 114 Q234 100 264 34 Z','#C8102E');
  plein(c,'M262 30 Q256 -8 290 -8 L282 22 Z','#B50E28'); plein(c,'M346 30 Q352 -8 320 -8 L326 22 Z','#B50E28');
  [[284,72],[312,86],[330,64],[298,100],[272,56],[340,84],[306,60]].forEach(function(p){ rond(c,p[0],p[1],5,'#FFFDF8'); });
}
function maison(c){                   // base centree en (0,0)
  boite(c,-70,-92,140,92,4,'#F3E3C8');
  boite(c,34,-166,24,50,3,'#8A4A38'); boite(c,29,-172,34,12,6,'#FFFFFF');
  plein(c,'M-94 -84 L0 -170 L94 -84 Z','#B5533C');
  ligne(c,'M-98 -82 L0 -172 L98 -82','#FFFFFF',17);
  boite(c,-14,-54,28,54,6,'#7A4A2A'); rond(c,7,-26,3,'#F2C14E');
  boite(c,-58,-72,30,30,4,'#F9D55B'); boite(c,28,-72,30,30,4,'#F9D55B');
  ligne(c,'M-43 -72 V-42 M-58 -57 H-28 M43 -72 V-42 M28 -57 H58','#B98B3E',3,'butt');
  c.save(); c.globalAlpha=.55; rond(c,48,-196,11,'#FFFFFF'); rond(c,60,-222,15,'#FFFFFF'); rond(c,78,-254,19,'#FFFFFF'); c.restore();
}
/* Le cadre du texte, quand le decor n'occupe qu'un cote du bon. */
function cadreTexte(c,x0,x1,st){
  c.strokeStyle=st.accent; c.lineWidth=5; arrondi(c,x0+70,96,(x1-x0)-140,H-192,44); c.stroke();
  c.globalAlpha=.5; c.lineWidth=2; arrondi(c,x0+102,128,(x1-x0)-204,H-256,30); c.stroke(); c.globalAlpha=1;
}

/* =====================================================================
   LES BONS AVEC LES PHOTOS DE MATT (01/12/2026, deuxieme version).
   La premiere (ses tirages poses sur le bon, montres en entier) ne lui
   allait pas : « quelque chose de plus luxueux, que les photos prennent
   tout le bon s'il faut, meme si ca doit cropper a certains endroits, par
   exemple sur le ventre ou sur les mains avec les pieds [...] mais il faut
   que ce soit quand meme artistique. Fais plein de variantes. »
   Ses photos : images/bons/, fabriquees par Outils/photos-bons.mjs depuis
   son dossier « PHOTOS POUR BONS CADEAUX MYBABYSHOOT ». Une grande copie
   pour le bon, une petite (v/) pour les vignettes du choix.

   Un habillage "photo-N" designe la N-ieme composition de la SEANCE du bon
   (BONS_PHOTO) : la meme case ne montre pas la meme photo pour une
   grossesse et pour une naissance. UNE FOIS EN LIGNE, NE PLUS CHANGER
   L'ORDRE d'une liste : un bon vendu garde son numero. Ajouter a la fin.
   Le texte est celui du bon classique, mot pour mot (aucune promesse en
   plus) : seule la typographie change.
   ===================================================================== */
const TONS = {
  nuit:   { fond:'#0B0A09', encre:'#F6EFE3', doux:'#B9AE9E', or:'#C9A961', clair:true },
  ivoire: { fond:'#F7F1E7', encre:'#2A211A', doux:'#7B6D5C', or:'#A8853F' },
  blanc:  { fond:'#FFFFFF', encre:'#1F1B18', doux:'#77706A', or:'#A8853F' },
  cacao:  { fond:'#1E140D', encre:'#F6EDE0', doux:'#BDA791', or:'#D0AE6E', clair:true },
  minuit: { fond:'#1B1D2A', encre:'#F4EFE6', doux:'#AEB2C4', or:'#D2B36C', clair:true },
  foret:  { fond:'#0D1915', encre:'#F4EFE2', doux:'#A9B8AD', or:'#D2B36C', clair:true }
};

/* Une composition : son nom (montre a l'acheteuse), sa mise en page (MISES),
   ses couleurs (TONS, avec un fond a part quand il doit se fondre dans la
   photo) et ses photos. Une photo = [nom, fx, fy, zoom] : fx et fy disent
   quel point de la photo reste au milieu du cadre (de 0 a 1). */
const BONS_PHOTO = {
  grossesse: [
    { nom:'Clair-obscur',   mise:'fondu',     ton:'nuit',   fond:'#000000', cote:'g', part:.5,  F:200, p:[['g-profil-noir',.5,.52,1]] },
    { nom:'Le ventre rond', mise:'panorama',  ton:'ivoire', haut:930, p:[['g-ventre-mains',.5,.56,1]] },
    { nom:'À deux',         mise:'fenetre',   ton:'ivoire', forme:'arche', cote:'g', p:[['g-couple-noir',.5,.46,1]] },
    { nom:'Lumière',        mise:'fondu',     ton:'blanc',  fond:'#F2F2F2', cote:'g', part:.5,  F:260, p:[['g-ventre-clair',.5,.5,1]] },
    { nom:'Rouge',          mise:'fondu',     ton:'nuit',   fond:'#1A0506', cote:'g', part:.52, F:420, p:[['g-silhouette-rouge',.5,.5,1]] },
    { nom:'Les amoureux',   mise:'diptyque',  ton:'ivoire', cote:'d', part:.48, p:[['g-couple-rire',.5,.5,1]] },
    { nom:'Néon',           mise:'fondu',     ton:'nuit',   fond:'#02010A', cote:'g', part:.5,  F:220, p:[['g-rouge-bleu',.5,.5,1]] },
    { nom:'Le portrait',    mise:'fenetre',   ton:'nuit',   forme:'cadre', cote:'d', p:[['g-couple-fauteuil',.5,.5,1]] },
    { nom:'Triptyque',      mise:'triptyque', ton:'nuit',   p:[['g-couple-rire',.55,.27,1.5],['g-ventre-clair',.52,.52,1.1],['g-couple-noir',.6,.64,1.5]] },
    { nom:'Quatre mains',   mise:'panorama',  ton:'nuit',   haut:900, p:[['g-couple-rire',.5,.71,1]] },
    { nom:'Peau contre peau', mise:'plein',   ton:'cacao',  fond:'#1A1009', cote:'g', larg:900, p:[['g-ventre-mains',.68,.5,1.15]] }
  ],
  naissance: [
    { nom:'Petits pieds',       mise:'panorama',  ton:'nuit',   haut:930, p:[['n-mains-pieds',.5,.46,1]] },
    { nom:'Le cocon',           mise:'fondu',     ton:'cacao',  fond:'#261C14', cote:'g', part:.5, F:240, p:[['n-tricot',.52,.5,1.22]] },
    { nom:'Dans la lune',       mise:'diptyque',  ton:'minuit', fond:'#1F1B24', cote:'d', part:.48, p:[['n-lune',.5,.5,1]] },
    { nom:'Premier sommeil',    mise:'fondu',     ton:'blanc',  fond:'#FCFCFC', cote:'g', part:.86, F:300, texte:[1575,2345], p:[['n-panier-blanc',.62,.5,1]] },
    { nom:'Nous trois',         mise:'diptyque',  ton:'nuit',   cote:'g', part:.47, p:[['n-silhouette',.5,.5,1]] },
    { nom:'Le nid',             mise:'fenetre',   ton:'ivoire', forme:'rond', cote:'d', p:[['n-jumeaux',.52,.5,1.08]] },
    { nom:'Le doudou',          mise:'fenetre',   ton:'ivoire', forme:'arche', cote:'g', p:[['n-doudou',.5,.48,1]] },
    { nom:'Le berceau',         mise:'diptyque',  ton:'ivoire', cote:'d', part:.48, p:[['n-panier-feuilles',.5,.5,1]] },
    { nom:'Triptyque',          mise:'triptyque', ton:'ivoire', p:[['n-doudou',.4,.42,1.25],['n-tricot',.52,.36,1.4],['n-panier-feuilles',.58,.42,1.3]] },
    { nom:'La forêt enchantée', mise:'diptyque',  ton:'foret',  cote:'g', part:.5, p:[['b-foret',.5,.55,1]] },
    { nom:'Petit chef',         mise:'carte',     ton:'ivoire', cote:'d', larg:770, marge:96, p:[['b-chef',.72,.5,1.1]] },
    { nom:'L’automne',          mise:'diptyque',  ton:'cacao',  fond:'#24140B', cote:'d', part:.5, p:[['b-automne',.5,.45,1]] },
    { nom:'L’attrape-rêves',    mise:'panorama',  ton:'foret',  haut:930, p:[['b-attrape-reves',.5,.43,1]] },
    { nom:'Sur un nuage',       mise:'plein',     ton:'blanc',  cote:'g', larg:900, voile:.94, p:[['n-jumeaux',.7,.5,1.12]] }
  ],
  famille: [
    { nom:'Nous trois',   mise:'diptyque',  ton:'nuit',   cote:'g', part:.47, p:[['n-silhouette',.5,.5,1]] },
    { nom:'Ensemble',     mise:'panorama',  ton:'nuit',   haut:930, p:[['n-mains-pieds',.5,.46,1]] },
    { nom:'Les amoureux', mise:'diptyque',  ton:'ivoire', cote:'d', part:.48, p:[['g-couple-rire',.5,.5,1]] },
    { nom:'Triptyque',    mise:'triptyque', ton:'nuit',   p:[['n-silhouette',.47,.3,1.4],['n-petits-pieds',.48,.42,1.15],['g-couple-rire',.55,.27,1.5]] }
  ],
  duo: [
    { nom:'Avant, après',            mise:'duo',      ton:'nuit',   p:[['g-ventre-clair',.5,.5,1],['n-mains-pieds',.5,.47,1]] },
    { nom:'L’attente, la rencontre', mise:'panorama', ton:'ivoire', haut:930, p:[['g-ventre-mains',.5,.52,1],['n-tricot',.5,.33,1]] },
    { nom:'Deux portraits',          mise:'fenetre',  ton:'ivoire', forme:'arche', cote:'g', p:[['g-profil-noir',.52,.5,1],['n-silhouette',.5,.45,1]] },
    { nom:'La galerie',              mise:'galerie',  ton:'nuit',   p:[['g-ventre-mains',.5,.5,1],['n-tricot',.5,.3,1.2],['g-couple-rire',.5,.3,1.2],['n-mains-pieds',.5,.47,1]] }
  ]
};
BONS_PHOTO.bebe = BONS_PHOTO.naissance;

function compositionDe(id, seance){
  const m=/^photo-(\d+)$/.exec(id||'');
  return m ? ((BONS_PHOTO[seance]||[])[m[1]-1]||null) : null;
}
/* Ce que l'ecran du choix doit savoir d'un habillage pour une seance : son
   nom, sa couleur de fond, et s'il existe pour cette seance. */
function habillage(id, seance){
  const st=styleDe(id), comp=compositionDe(id, seance);
  if(st.decor!=='photo') return { id:st.id, nom:st.nom, fond:st.fond, dispo:true };
  if(!comp) return { id:st.id, nom:st.nom, fond:st.fond, dispo:false };
  return { id:st.id, nom:comp.nom, fond:comp.fond||TONS[comp.ton].fond, dispo:true };
}

/* Les photos se chargent seulement quand un bon qui les montre doit etre
   dessine (pretesPourDessiner) : la grande copie pour le bon, la petite pour
   une vignette. */
const IMAGES = {};
let PETIT = false;
function cheminPhoto(nom, petit){ return 'images/bons/'+(petit?'v/':'')+nom+'.jpg'; }
function chargerImage(src){
  return new Promise(function(fini){
    if(IMAGES[src]){ fini(); return; }
    const im=new Image();
    im.onload=function(){ IMAGES[src]=im; fini(); };
    im.onerror=function(){ fini(); };      // sans la photo, le bon se dessine en classique
    im.src=src;
  });
}
function imageDe(nom){
  const g=IMAGES[cheminPhoto(nom,false)], p=IMAGES[cheminPhoto(nom,true)];
  return PETIT ? (p||g) : (g||p);
}

function teinte(hex,a){ const n=parseInt(hex.slice(1),16); return 'rgba('+(n>>16)+','+((n>>8)&255)+','+(n&255)+','+a+')'; }
/* La photo remplit le rectangle, quitte a etre rognee autour du point q. */
function cadrer(c,im,x,y,w,h,q){
  const iw=im.naturalWidth, ih=im.naturalHeight, k=Math.max(w/iw,h/ih)*(q[3]||1), sw=w/k, sh=h/k;
  const sx=Math.min(Math.max((q[1]==null?.5:q[1])*iw-sw/2,0),iw-sw), sy=Math.min(Math.max((q[2]==null?.5:q[2])*ih-sh/2,0),ih-sh);
  c.imageSmoothingEnabled=true; c.imageSmoothingQuality='high';
  c.drawImage(im,sx,sy,sw,sh,x,y,w,h);
}
/* Un fondu vers la couleur du fond : rien en xa, plein en xb. */
function fonduH(c,xa,xb,couleur){
  const g=c.createLinearGradient(xa,0,xb,0);
  [[0,0],[.2,.06],[.4,.24],[.6,.52],[.8,.82],[1,1]].forEach(function(s){ g.addColorStop(s[0],teinte(couleur,s[1])); });
  c.fillStyle=g; c.fillRect(Math.min(xa,xb)-1,0,Math.abs(xb-xa)+2,H);
}
function filet(c,T,x,y,w,h,a){ c.save(); c.globalAlpha=a==null?.8:a; c.strokeStyle=T.or; c.lineWidth=2.5; c.strokeRect(x,y,w,h); c.restore(); }
function ornement(c,T,x,y,k,al){        // un filet coupe d'un losange
  const cx=al==='g'?x+96*k:x;
  c.save(); c.strokeStyle=T.or; c.fillStyle=T.or; c.lineWidth=2.5*k;
  c.beginPath(); c.moveTo(cx-96*k,y); c.lineTo(cx-18*k,y); c.moveTo(cx+18*k,y); c.lineTo(cx+96*k,y); c.stroke();
  c.translate(cx,y); c.rotate(Math.PI/4); c.fillRect(-6*k,-6*k,12*k,12*k);
  c.restore();
}

/* Le texte, en capitales espacees ou en lignes qui tiennent dans la colonne. */
function largeurEspacee(c,txt,px){ let s=-px; for(const ch of txt) s+=c.measureText(ch).width+px; return s; }
function ecrireEspace(c,txt,x,y,px,al){
  let x0=al==='g'?x:x-largeurEspacee(c,txt,px)/2;
  const avant=c.textAlign; c.textAlign='left';
  for(const ch of txt){ c.fillText(ch,x0,y); x0+=c.measureText(ch).width+px; }
  c.textAlign=avant;
}
function couper(c,txt,max,px){
  const mesure=function(t){ return px?largeurEspacee(c,t,px):c.measureText(t).width; };
  const lignes=[]; let ligne='';
  String(txt).split(/[ \n\t]+/).forEach(function(m){   /* pas \s : une espace insecable ne se coupe pas */
    const essai=ligne?ligne+' '+m:m;
    if(ligne && mesure(essai)>max){ lignes.push(ligne); ligne=m; } else ligne=essai;
  });
  if(ligne) lignes.push(ligne);
  /* deux lignes : on coupe au plus equilibre, pour ne pas laisser un mot seul */
  if(lignes.length===2){
    const mots=String(txt).split(/s+/); let mieux=null;
    for(let i=1;i<mots.length;i++){
      const a=mots.slice(0,i).join(' '), b=mots.slice(i).join(' '), la=mesure(a), lb=mesure(b);
      if(la<=max && lb<=max && (!mieux || Math.abs(la-lb)<mieux.e)) mieux={ e:Math.abs(la-lb), l:[a,b] };
    }
    if(mieux) return mieux.l;
  }
  return lignes;
}

/* Les trois blocs du texte. o = { x, y, w, k, al, sec } : x est le milieu
   de la colonne (ou son bord gauche si al vaut 'g'), k l'echelle, et sec
   demande de mesurer sans dessiner. Chacun rend sa hauteur. */
function blocMot(c,T,data,o){             // le prenom et le petit mot
  const k=o.k, d=!o.sec; let y=o.y;
  c.textAlign=o.al==='g'?'left':'center'; c.textBaseline='alphabetic';
  if(data.pour){
    let px=64*k; c.font='italic 400 '+px+'px '+SERIF;
    const l=c.measureText('Pour '+data.pour).width; if(l>o.w){ px*=o.w/l; c.font='italic 400 '+px+'px '+SERIF; }
    y+=58*k; c.fillStyle=T.encre; if(d) c.fillText('Pour '+data.pour,o.x,y);
  }
  if(data.message){
    if(data.pour) y+=20*k;
    c.font='italic 400 '+(44*k)+'px '+SERIF; c.fillStyle=T.doux;
    couper(c,data.message,o.w).slice(0,2).forEach(function(l){ y+=57*k; if(d) c.fillText(l,o.x,y); });
  }
  return y-o.y;
}
function blocTitre(c,T,data,o){           // la marque, le titre, la seance, la formule
  const k=o.k, al=o.al||'c', x=o.x, d=!o.sec; let y=o.y;
  c.textAlign=al==='g'?'left':'center'; c.textBaseline='alphabetic';
  y+=34*k; c.font='700 '+(34*k)+'px '+CORPS; c.fillStyle=T.or;
  if(d) ecrireEspace(c,'MYBABYSHOOT',x,y,15*k,al);
  y+=46*k; if(d) ornement(c,T,x,y,k,al);
  y+=176*k; c.font='italic 400 '+(182*k)+'px '+SERIF; c.fillStyle=T.encre;
  if(d) c.fillText('Bon cadeau',x-(al==='g'?8*k:0),y);
  y+=42*k; c.font='600 '+(42*k)+'px '+CORPS;
  couper(c,(SEANCES[data.seance]||'').toUpperCase(),o.w,9*k).slice(0,2).forEach(function(l){ y+=60*k; if(d) ecrireEspace(c,l,x,y,9*k,al); });
  if(data.formule){
    let px=56*k; c.font='italic 400 '+px+'px '+SERIF;
    const l=c.measureText('Formule '+data.formule).width; if(l>o.w){ px=Math.max(px*o.w/l,px*.66); c.font='italic 400 '+px+'px '+SERIF; }
    c.fillStyle=T.or; y+=14*k;
    couper(c,'Formule '+data.formule,o.w).slice(0,2).forEach(function(li){ y+=px*1.16; if(d) c.fillText(li,x,y); });
  }
  if(!o.sansMot){
    const h=blocMot(c,T,data,{ x:x, y:y+46*k, w:o.w, k:k, al:al, sec:o.sec });
    if(h) y+=46*k+h;
  }
  return y-o.y+12*k;
}
function blocCode(c,T,data,o){            // le code, sa validite, le studio
  const k=o.k, al=o.al||'c', d=!o.sec; let y=o.y;
  if(o.avecMot){
    const h=blocMot(c,T,data,{ x:o.x, y:y, w:o.w, k:k, al:al, sec:o.sec });
    if(h) y+=h+54*k;
  }
  const bw=Math.min(o.w,880*k), bh=196*k, bx=al==='g'?o.x:o.x-bw/2, cx=bx+bw/2;
  if(d){
    /* le code reste le plus lisible du bon, y compris photocopie */
    c.fillStyle=T.clair?'rgba(255,255,255,.07)':'#FFFFFF'; c.fillRect(bx,y,bw,bh);
    c.strokeStyle=T.or; c.lineWidth=3*k; c.strokeRect(bx,y,bw,bh);
    c.fillStyle=T.doux; c.font='700 '+(26*k)+'px '+CORPS; ecrireEspace(c,'CODE À UTILISER',cx,y+60*k,9*k,'c');
    const code=String(data.code||''), court=code.length<=8;
    c.fillStyle=T.encre; c.font='800 '+((court?98:66)*k)+'px '+CORPS; ecrireEspace(c,code,cx,y+153*k,(court?20:9)*k,'c');
  }
  y+=bh+24*k;
  c.textAlign=al==='g'?'left':'center'; c.fillStyle=T.doux;
  c.font='400 '+(35*k)+'px '+CORPS;
  const une='Valable jusqu’au '+data.expire+'  ·  à utiliser sur mybabyshoot.fr';
  (c.measureText(une).width<=o.w ? [une] : ['Valable jusqu’au '+data.expire,'à utiliser sur mybabyshoot.fr']).forEach(function(l){ y+=50*k; if(d) c.fillText(l,o.x,y); });
  c.font='400 '+(33*k)+'px '+CORPS;
  const studio='Studio à La Mulatière (Lyon)  ·  06 47 76 54 17';
  (c.measureText(studio).width<=o.w ? [studio] : ['Studio à La Mulatière (Lyon)','06 47 76 54 17']).forEach(function(l){ y+=47*k; if(d) c.fillText(l,o.x,y); });
  return y-o.y+8*k;
}
/* Tout le texte en une colonne, au milieu de la hauteur donnee. L'echelle
   baisse toute seule si la colonne est etroite ou le texte trop haut. */
function colonne(c,T,data,x0,x1,y0,y1,o){
  o=o||{};
  const al=o.al||'c', w=x1-x0, x=al==='g'?x0:(x0+x1)/2, ecart=o.ecart||92;
  let k=o.k||1, hT=0, hC=0, total=0;
  c.font='italic 400 182px '+SERIF; k=Math.min(k,w/(c.measureText('Bon cadeau').width+12));
  for(let i=0;i<5;i++){
    hT=blocTitre(c,T,data,{ x:x, y:0, w:w, k:k, al:al, sec:true });
    hC=blocCode(c,T,data,{ x:x, y:0, w:w, k:k, al:al, sec:true });
    total=hT+ecart*k+hC;
    if(total<=y1-y0) break;
    k*=(y1-y0)/total*.985;
  }
  const y=y0+(y1-y0-total)/2;
  blocTitre(c,T,data,{ x:x, y:y, w:w, k:k, al:al });
  blocCode(c,T,data,{ x:x, y:y+hT+ecart*k, w:w, k:k, al:al });
}

/* Les mises en page. Chacune recoit le contexte, les couleurs, le bon, sa
   composition et ses photos chargees, et dessine tout le bon. */
const MISES = {
  /* La photo occupe un cote et se fond dans le fond du bon, comme une
     affiche : le texte se pose a cote, sur la couleur de la photo. */
  fondu: function(c,T,data,o,im){
    const PW=Math.round(W*(o.part||.52)), g=o.cote!=='d', x0=g?0:W-PW, F=o.F==null?280:o.F;
    cadrer(c,im[0],x0,0,PW,H,o.p[0]);
    if(F){ if(g) fonduH(c,PW-F,PW,T.fond); else fonduH(c,x0+F,x0,T.fond); }
    const tx=o.texte||(g?[PW-F*.3+70,W-150]:[150,x0+F*.3-70]);
    filet(c,T,46,46,W-92,H-92,.5);
    colonne(c,T,data,tx[0],tx[1],140,H-140,{ k:o.k||1 });
  },
  /* La photo sur tout le bon ; le texte se pose d'un cote, sur un voile qui
     l'assombrit (ou l'eclaircit) doucement. cote : ou se trouve le sujet. */
  plein: function(c,T,data,o,im){
    cadrer(c,im[0],0,0,W,H,o.p[0]);
    const g=o.cote!=='d', L=o.larg||960, V=o.voile||.92, G=o.glisse||560;
    const gr=c.createLinearGradient(g?W-L-G:L+G,0,g?W-L+140:L-140,0);
    [[0,0],[.25,.1],[.5,.38],[.75,.74],[1,1]].forEach(function(s){ gr.addColorStop(s[0],teinte(T.fond,s[1]*V)); });
    c.fillStyle=gr; c.fillRect(g?W-L-G:0,0,L+G,H);
    filet(c,T,46,46,W-92,H-92,.5);
    colonne(c,T,data,g?W-L+70:150,g?W-150:L-70,140,H-140,{ k:o.k||1 });
  },
  /* Deux volets : la photo a bord perdu d'un cote, le texte de l'autre. */
  diptyque: function(c,T,data,o,im){
    const PW=Math.round(W*(o.part||.48)), g=o.cote!=='d', x0=g?0:W-PW, a=g?PW:0, b=g?W:W-PW;
    cadrer(c,im[0],x0,0,PW,H,o.p[0]);
    filet(c,T,a+44,44,b-a-88,H-88,.75);
    colonne(c,T,data,a+130,b-130,140,H-140,{ k:o.k||1 });
  },
  /* La photo dans une fenetre (arche, cadre ou rond) cernee d'un filet. */
  fenetre: function(c,T,data,o,im){
    const n=im.length, forme=o.forme||'arche', g=o.cote!=='d';
    const larg=o.larg||(forme==='rond'?1230:(n>1?540:800)), haut=forme==='rond'?larg:(o.haut||(forme==='arche'?1400:1300));
    const ecart=64, bande=n*larg+(n-1)*ecart, marge=o.marge||(forme==='rond'?120:190), xa=g?marge:W-marge-bande;
    const trace=function(x,y,w,h){
      c.beginPath();
      if(forme==='rond') c.arc(x+w/2,y+h/2,w/2,0,Math.PI*2);
      else if(forme==='arche'){ c.moveTo(x,y+h); c.lineTo(x,y+w/2); c.arc(x+w/2,y+w/2,w/2,Math.PI,0); c.lineTo(x+w,y+h); c.closePath(); }
      else c.rect(x,y,w,h);
    };
    im.forEach(function(ph,i){
      const x=xa+i*(larg+ecart), y=(H-haut)/2+(n>1?(i?70:-70):0);
      c.save(); trace(x,y,larg,haut); c.clip(); cadrer(c,ph,x,y,larg,haut,o.p[i]); c.restore();
      c.save(); c.strokeStyle=T.or; c.lineWidth=3; c.globalAlpha=.9; trace(x-24,y-24,larg+48,haut+48); c.stroke(); c.restore();
    });
    const tx=g?[xa+bande+150,W-150]:[150,xa-150];
    colonne(c,T,data,tx[0],tx[1],140,H-140,{ k:o.k||1 });
  },
  /* Trois recadrages serres, cote a cote, celui du milieu decale. */
  triptyque: function(c,T,data,o,im){
    const larg=396, haut=1230, ecart=30, g=o.cote!=='d', bande=3*larg+2*ecart, xa=g?140:W-140-bande;
    im.slice(0,3).forEach(function(ph,i){ cadrer(c,ph,xa+i*(larg+ecart),(H-haut)/2+(i===1?-58:58),larg,haut,o.p[i]); });
    const tx=g?[xa+bande+120,W-140]:[140,xa-120];
    colonne(c,T,data,tx[0],tx[1],140,H-140,{ k:o.k||.92 });
  },
  /* Un bandeau panoramique en haut (une photo, ou deux pour le pack), le
     texte en dessous sur deux colonnes. */
  panorama: function(c,T,data,o,im){
    const BH=o.haut||900;
    if(im.length>1){ const m=(W-10)/2; cadrer(c,im[0],0,0,m,BH,o.p[0]); cadrer(c,im[1],m+10,0,m,BH,o.p[1]); }
    else cadrer(c,im[0],0,0,W,BH,o.p[0]);
    c.fillStyle=T.or; c.fillRect(0,BH,W,4);
    const y0=BH+4, k=o.k||1.04, xg=170, wg=1180, xd=1480, wd=W-170-xd;
    const hG=blocTitre(c,T,data,{ x:xg, y:0, w:wg, k:k, al:'g', sansMot:true, sec:true });
    const hD=blocCode(c,T,data,{ x:xd+wd/2, y:0, w:wd, k:k*.88, avecMot:true, sec:true });
    blocTitre(c,T,data,{ x:xg, y:y0+(H-y0-hG)/2, w:wg, k:k, al:'g', sansMot:true });
    blocCode(c,T,data,{ x:xd+wd/2, y:y0+(H-y0-hD)/2, w:wd, k:k*.88, avecMot:true });
  },
  /* La photo sur tout le bon, le texte sur une carte posee dessus. */
  carte: function(c,T,data,o,im){
    cadrer(c,im[0],0,0,W,H,o.p[0]);
    const cw=o.larg||900, m=o.marge==null?110:o.marge, ch=H-2*m, x=o.cote==='c'?(W-cw)/2:(o.cote==='d'?W-m-cw:m);
    c.save(); c.shadowColor='rgba(0,0,0,.38)'; c.shadowBlur=70; c.shadowOffsetY=22;
    c.fillStyle=teinte(T.fond,o.opacite||.96); c.fillRect(x,m,cw,ch); c.restore();
    filet(c,T,x+26,m+26,cw-52,ch-52,.85);
    colonne(c,T,data,x+86,x+cw-86,m+80,m+ch-80,{ k:o.k||.92 });
  },
  /* Une mosaique de trois ou quatre photos, le texte a cote. */
  galerie: function(c,T,data,o,im){
    const GW=o.larg||1430, j=12, g=o.cote!=='d', xa=g?0:W-GW, col=(GW-j)/2, lig=(H-j)/2;
    if(im.length>=4) [[0,0],[1,0],[0,1],[1,1]].forEach(function(q,i){ cadrer(c,im[i],xa+q[0]*(col+j),q[1]*(lig+j),col,lig,o.p[i]); });
    else{ cadrer(c,im[0],xa,0,col,H,o.p[0]); cadrer(c,im[1],xa+col+j,0,col,lig,o.p[1]); cadrer(c,im[2],xa+col+j,lig+j,col,lig,o.p[2]); }
    const a=g?GW:0, b=g?W:W-GW;
    filet(c,T,a+44,44,b-a-88,H-88,.75);
    colonne(c,T,data,a+110,b-110,140,H-140,{ k:o.k||.96 });
  },
  /* Le pack : la grossesse a gauche, la naissance a droite, le texte entre. */
  duo: function(c,T,data,o,im){
    const SW=o.larg||690;
    cadrer(c,im[0],0,0,SW,H,o.p[0]); cadrer(c,im[1],W-SW,0,SW,H,o.p[1]);
    filet(c,T,SW+40,44,W-2*SW-80,H-88,.75);
    colonne(c,T,data,SW+110,W-SW-110,140,H-140,{ k:o.k||.96 });
  }
};

const DECORS = {
  /* Un bon avec les photos de Matt : la composition de sa seance dessine
     tout le bon, texte compris. Rend null si la case n'existe pas pour
     cette seance ou si une photo manque : le bon se dessine en classique. */
  photo: function(c,st,data){
    const comp=compositionDe(st.id,data.seance);
    if(!comp) return null;
    const ims=comp.p.map(function(q){ return imageDe(q[0]); });
    if(ims.some(function(im){ return !im; })) return null;
    const T=Object.assign({},TONS[comp.ton]||TONS.nuit);
    if(comp.fond) T.fond=comp.fond;
    c.fillStyle=T.fond; c.fillRect(0,0,W,H);
    MISES[comp.mise](c,T,data,comp,ims);
    return { fait:true };
  },

  /* Le Pere Noel photographie la famille de rennes : papa, maman, le faon. */
  rennes: function(c,st){
    const PW=840;
    c.save(); c.beginPath(); c.rect(0,0,PW,H); c.clip();
    const g=c.createLinearGradient(0,0,0,H);
    g.addColorStop(0,'#0F1A3A'); g.addColorStop(.72,'#23417C'); g.addColorStop(1,'#2E5594');
    c.fillStyle=g; c.fillRect(0,0,PW,H);
    semis(80,20,220,PW-20,1240,11).forEach(function(p,i){
      if(i%5===0) scintille(c,p[0],p[1],10+p[2]*16,'#F9E7B0'); else rond(c,p[0],p[1],2+p[2]*3.5,i%3?'#FFFFFF':'#F9E7B0');
    });
    lune(c,610,470,132);
    lumieres(c,-30,70,PW+30,90,62,9);
    plein(c,'M0 1400 Q220 1310 470 1380 Q680 1440 840 1360 L840 1748 L0 1748 Z','#C4D6EC');
    pose(c,96,1398,6.4,function(){ petitSapin(c,'#184F3A'); });
    pose(c,742,1372,5.2,function(){ petitSapin(c,'#1D5E43'); });
    pose(c,268,1364,2.6,function(){ petitSapin(c,'#236B4C'); });
    pose(c,585,1392,2.1,function(){ petitSapin(c,'#184F3A'); });
    plein(c,'M0 1560 Q260 1496 520 1550 Q700 1588 840 1540 L840 1748 L0 1748 Z','#FFFFFF');
    pose(c,-36,1244,3.5,function(){
      c.save(); c.globalAlpha=.94; pose(c,-6,6,.9,function(){ renne(c); }); c.restore();
      pose(c,34,0,1,function(){ renne(c,{nez:'#E23B4F'}); });
      pose(c,96,46,.6,function(){ renne(c,{bois:false,nez:'#E23B4F',collier:'#1F6B45'}); });
      pereNoelPhotographe(c);
    });
    c.save(); c.globalAlpha=.9;
    semis(34,10,240,PW-10,1500,23).forEach(function(p){ rond(c,p[0],p[1],3+p[2]*5,'#FFFFFF'); });
    c.restore();
    c.restore();
    c.fillStyle=st.accent; c.fillRect(PW,0,10,H);
    cadreTexte(c,PW+10,W,st);
    pose(c,W-250,150,1,function(){ noeud(c,74,'#C8102E','#A30D26'); });
    return { cx:(PW+10+W)/2, large:1300 };
  },

  /* La cheminee et ses trois chaussettes : la grande, la moyenne, la toute petite. */
  cheminee: function(c,st){
    const X0=1640, PW=W-X0;
    c.save(); c.translate(X0,0); c.beginPath(); c.rect(0,0,PW,H); c.clip();
    c.fillStyle='#1D4A38'; c.fillRect(0,0,PW,H);
    c.save(); c.globalAlpha=.2;
    for(let y=70;y<900;y+=120) for(let x=(Math.round(y/120)%2)*60+50;x<PW;x+=120) scintille(c,x,y,13,'#F2C14E');
    c.restore();
    c.fillStyle='#7A5234'; c.fillRect(0,1650,PW,98); c.fillStyle='#5E3D22'; c.fillRect(0,1650,PW,12);
    /* le manteau en briques */
    boite(c,110,930,620,724,8,'#B8553D');
    c.strokeStyle='#9A4330'; c.lineWidth=4; c.lineCap='butt';
    for(let y=992;y<1650;y+=62){ c.beginPath(); c.moveTo(110,y); c.lineTo(730,y); c.stroke(); }
    for(let r=0,y=930;y<1650;y+=62,r++){
      for(let x=110+(r%2?52:104);x<730;x+=104){ c.beginPath(); c.moveTo(x,y); c.lineTo(x,Math.min(y+62,1652)); c.stroke(); }
    }
    /* le foyer, le feu */
    plein(c,'M236 1652 V1240 Q236 1116 420 1116 Q604 1116 604 1240 V1652 Z','#23130E');
    const fg=c.createRadialGradient(420,1600,20,420,1600,330);
    fg.addColorStop(0,'rgba(249,160,60,.55)'); fg.addColorStop(1,'rgba(249,160,60,0)');
    c.save(); c.clip(new Path2D('M236 1652 V1240 Q236 1116 420 1116 Q604 1116 604 1240 V1652 Z')); c.fillStyle=fg; c.fillRect(200,1100,440,560); c.restore();
    pose(c,340,1622,1.0,function(){ flamme(c,1); }); pose(c,500,1622,1.0,function(){ c.scale(-1,1); flamme(c,.9); });
    pose(c,420,1630,1.0,function(){ flamme(c,1.45); });
    pose(c,420,1622,1,function(){ boite(c,-150,-18,300,40,20,'#6B4220'); rond(c,-132,2,15,'#C99A66'); rond(c,132,2,15,'#C99A66'); },-.05);
    pose(c,420,1600,1,function(){ boite(c,-120,-16,240,34,17,'#7A4E28'); rond(c,104,1,12,'#C99A66'); },.09);
    /* la tablette, la branche de sapin, les chaussettes */
    boite(c,56,876,728,60,10,'#F4E6D2'); boite(c,70,926,700,14,4,'#D5BE9E');
    pose(c,205,972,1.42,function(){ chaussette(c,{corps:'#C8102E',bout:'#FFFDF8',signe:'etoile'}); });
    pose(c,432,972,1.16,function(){ chaussette(c,{corps:'#1F6B45',bout:'#F2C14E',revers:'#FFFDF8',signe:'coeur'}); });
    pose(c,650,972,.9,function(){ chaussette(c,{corps:'#FFFDF8',rayures:'#E23B4F',bout:'#E23B4F',revers:'#F2C14E'}); });
    feston(c,62,892,302,892,34,1.25); feston(c,302,892,540,892,34,1.25); feston(c,540,892,778,892,34,1.25);
    [62,302,540,778].forEach(function(x){ pose(c,x,896,1,function(){ noeud(c,40,'#C8102E','#A30D26'); }); });
    /* au mur : la couronne ; sur la tablette : le cadre et les bougies */
    ligne(c,'M420 180 V330','#C8102E',10,'butt');
    pose(c,420,500,1,function(){ couronne(c,172); });
    boite(c,96,716,150,164,8,'#D9A93F'); boite(c,112,732,118,132,4,'#FFF6E8');
    coeur(c,171,800,38,'#C8102E');
    [[612,770],[668,800]].forEach(function(b){
      boite(c,b[0],b[1],34,876-b[1],5,'#FFF6E8');
      c.save(); c.globalAlpha=.3; rond(c,b[0]+17,b[1]-22,30,'#F9D55B'); c.restore();
      plein(c,'M'+(b[0]+17)+' '+(b[1]-4)+' q-13 -18 0 -42 q13 24 0 42 Z','#F9A63C');
    });
    etoile(c,728,838,30,'#F2C14E');
    c.restore();
    c.fillStyle=st.accent; c.fillRect(X0-10,0,10,H);
    cadreTexte(c,0,X0-10,st);
    return { cx:(X0-10)/2, large:1300 };
  },

  /* La famille en pain d'epices : papa, maman d'un cote, le bebe de l'autre. */
  biscuits: function(c,st){
    semis(46,30,290,470,1200,5).concat(semis(46,2010,290,2450,1200,9)).forEach(function(p,i){
      const col=['#FFFFFF','#E23B4F','#3FA36B','#F2C14E'][i%4];
      c.save(); c.globalAlpha=i%4?.6:.95;
      if(i%3===0) scintille(c,p[0],p[1],13+p[2]*9,col); else rond(c,p[0],p[1],5+p[2]*6,col);
      c.restore();
    });
    /* le toit de pain d'epices et son glacage qui coule */
    c.fillStyle='#A8703C'; c.fillRect(0,0,W,120);
    c.fillStyle='#FFFFFF'; c.beginPath(); c.moveTo(0,66); c.lineTo(0,112);
    for(let x=0,i=0;x<W;i++){
      const w=96+((i*53)%5)*15, h=44+((i*31)%4)*36;
      c.bezierCurveTo(x+w*.12,112+h*1.33, x+w*.88,112+h*1.33, x+w,112); x+=w;
    }
    c.lineTo(W,66); c.closePath(); c.fill();
    for(let x=44,i=0;x<W;x+=88,i++) rond(c,x,34,13,['#E23B4F','#FFFFFF','#3FA36B','#F2C14E'][i%4]);
    /* le sol */
    c.fillStyle='#A8703C'; c.fillRect(0,1636,W,112);
    c.strokeStyle='#FFFFFF'; c.lineWidth=12; c.lineCap='round'; c.lineJoin='round'; c.beginPath(); c.moveTo(-10,1660);
    for(let x=-10;x<W+60;x+=60) c.quadraticCurveTo(x+30,1626,x+60,1660);
    c.stroke();
    for(let x=60,i=0;x<W;x+=120,i++) rond(c,x,1706,12,['#FFFFFF','#E23B4F','#F2C14E','#3FA36B'][i%4]);
    /* la famille */
    pose(c,150,1640,1.22,function(){ bonhomme(c,{}); });
    pose(c,372,1640,1.12,function(){ bonhomme(c,{genre:'maman'}); });
    pose(c,2120,1640,.84,function(){ bonhomme(c,{genre:'bebe'}); });
    pose(c,2292,1640,1.12,function(){ sucreOrge(c); });
    pose(c,2374,1640,.8,function(){ c.scale(-1,1); sucreOrge(c); });
    return {};
  },

  /* Le sapin, les cadeaux, le doudou et ses cubes. */
  sapin: function(c,st){
    const g=c.createLinearGradient(0,0,0,H);
    g.addColorStop(0,'#D3E6E6'); g.addColorStop(1,'#ECF5F3');
    c.fillStyle=g; c.fillRect(0,0,W,H);
    semis(40,20,60,480,1300,31).concat(semis(26,1990,40,2460,420,37)).forEach(function(p,i){
      if(i%3===0) flocon(c,p[0],p[1],12+p[2]*14,'#FFFFFF',5); else rond(c,p[0],p[1],4+p[2]*6,'#FFFFFF');
    });
    plein(c,'M0 1632 Q620 1556 1240 1628 Q1860 1700 2480 1596 L2480 1748 L0 1748 Z','#BFD6DA');
    plein(c,'M0 1650 Q620 1574 1240 1646 Q1860 1718 2480 1614 L2480 1748 L0 1748 Z','#FFFFFF');
    /* les suspensions, en haut a gauche */
    c.strokeStyle='#C29A4B'; c.lineWidth=4;
    [[130,250],[390,300]].forEach(function(s){ c.beginPath(); c.moveTo(s[0],0); c.lineTo(s[0],s[1]-30); c.stroke(); });
    etoile(c,130,262,44,'#F2C14E'); etoile(c,390,312,34,'#F2C14E');
    boule(c,262,470,64,'#C8102E',{fil:0,bande:'#FFFDF8'});
    /* le sapin et ses cadeaux */
    pose(c,2236,1630,3.55,function(){ grandSapin(c); });
    cadeau(c,2010,1470,170,160,'#C8102E','#F2C14E');
    cadeau(c,2320,1500,130,128,'#F2C14E','#C8102E');
    cadeau(c,2166,1556,128,96,'#1F6B45','#FFFDF8');
    /* le doudou et ses cubes */
    pose(c,262,1666,1.52,function(){ ours(c); });
    boite(c,402,1548,112,112,14,'#E9A23B'); etoile(c,458,1604,30,'#FFFDF8');
    boite(c,58,1570,92,92,12,'#5FA8A0'); coeur(c,104,1618,26,'#FFFDF8');
    return { large:1400 };
  },

  /* La cigogne de Noel apporte le bebe, une nuit de neige. */
  cigogne: function(c,st){
    const g=c.createLinearGradient(0,0,0,H);
    g.addColorStop(0,'#0E1836'); g.addColorStop(.75,'#1F3766'); g.addColorStop(1,'#2A4A80');
    c.fillStyle=g; c.fillRect(0,0,W,H);
    /* les etoiles restent hors du texte : il doit se lire d'un trait */
    semis(190,20,20,W-20,1400,41).forEach(function(p,i){
      if(p[0]>470 && p[0]<2010 && p[1]>210) return;
      if(i%6===0) scintille(c,p[0],p[1],9+p[2]*15,'#F9E7B0'); else rond(c,p[0],p[1],1.8+p[2]*3.2,i%3?'#FFFFFF':'#F9E7B0');
    });
    lune(c,330,430,250);
    pose(c,326,452,1.2,function(){ cigogne(c); },-.12);
    /* les etoiles suspendues, a droite */
    c.strokeStyle='#C9B274'; c.lineWidth=3;
    [[2110,330,40],[2250,560,58],[2380,250,32]].forEach(function(s){
      c.beginPath(); c.moveTo(s[0],0); c.lineTo(s[0],s[1]-s[2]+6); c.stroke(); etoile(c,s[0],s[1],s[2],'#F2C14E');
    });
    /* les collines, les sapins, la maison */
    plein(c,'M0 1520 Q240 1440 520 1560 Q900 1700 1240 1680 Q1620 1700 1960 1560 Q2240 1440 2480 1500 L2480 1748 L0 1748 Z','#B9CCE6');
    pose(c,2262,1500,1.45,function(){ maison(c); });
    pose(c,2060,1560,2.3,function(){ petitSapin(c,'#184F3A'); });
    pose(c,2420,1508,3.0,function(){ petitSapin(c,'#1D5E43'); });
    pose(c,120,1530,3.3,function(){ petitSapin(c,'#184F3A'); });
    pose(c,330,1540,2.2,function(){ petitSapin(c,'#236B4C'); });
    plein(c,'M0 1600 Q300 1540 640 1640 Q960 1720 1240 1712 Q1540 1722 1840 1640 Q2180 1540 2480 1590 L2480 1748 L0 1748 Z','#FFFFFF');
    c.save(); c.globalAlpha=.85;
    semis(60,20,60,W-20,1500,53).forEach(function(p){ if(p[0]<500||p[0]>1980) rond(c,p[0],p[1],3+p[2]*5,'#FFFFFF'); });
    c.restore();
    return {};
  }
};

/* data = { formule, seance, style, code, pour, message, expire } */
function dessiner(canvas, data, echelle){
  const c=canvas.getContext('2d');
  /* echelle (facultative) : le meme dessin en petit, pour les vignettes du
     choix de l'habillage. Le bon a imprimer se dessine toujours a 1. */
  const e=echelle||1;
  PETIT=e<0.3;                 // une vignette se contente des petites photos
  canvas.width=Math.round(W*e); canvas.height=Math.round(H*e);
  if(e!==1) c.scale(canvas.width/W, canvas.height/H);
  const amb=AMBIANCES[data.seance]||AMBIANCES.grossesse;
  const st=styleDe(data.style);

  c.fillStyle=st.fond; c.fillRect(0,0,W,H);

  /* Ou se pose le texte : au milieu du bon, sauf si un decor illustre
     occupe un cote (il rend alors le centre et la largeur de la colonne). */
  let cx=W/2, large=1500, zone=null;
  const decor=st.decor&&DECORS[st.decor];
  if(decor){
    c.save();
    zone=decor(c,st,data);
    c.restore();
    c.globalAlpha=1; c.setLineDash([]);
  }
  if(zone && zone.fait) return;     // un bon avec photos a tout dessine, texte compris
  if(zone){
    if(zone.cx) cx=zone.cx;
    if(zone.large) large=zone.large;
  }else{
  texture(c,st);

  // halo tres doux en haut a gauche, dans la couleur d'accent du style
  const g=c.createRadialGradient(430,300,60,430,300,1500);
  g.addColorStop(0,st.accent+(st.clair?'26':'20')); g.addColorStop(1,'rgba(0,0,0,0)');
  c.fillStyle=g; c.fillRect(0,0,W,H);

  // double filet
  c.strokeStyle=st.accent; c.lineWidth=5;
  arrondi(c,96,96,W-192,H-192,44); c.stroke();
  c.globalAlpha=.5; c.lineWidth=2;
  arrondi(c,128,128,W-256,H-256,30); c.stroke();
  c.globalAlpha=1;

  // le motif reste lie au type de seance, seule sa couleur suit le style ;
  // a Noel, du houx en haut et un sapin en bas
  if(st.noel){
    baieCouleur=st.baie||'#C8102E';
    motif(c,'houx',318,322,190,st.accent);
    motif(c,'sapin',W-318,H-342,190,st.accent);
    // pain d'epices : un glacage en zigzag le long du cadre
    if(st.texture==='glacage'){
      c.save(); c.strokeStyle='#FFF6E8'; c.lineWidth=6; c.globalAlpha=.85; c.beginPath();
      for(let x=170, i=0; x<=W-170; x+=36, i++) c.lineTo(x, 168+(i%2?14:0));
      c.stroke(); c.beginPath();
      for(let x=170, i=0; x<=W-170; x+=36, i++) c.lineTo(x, H-168-(i%2?14:0));
      c.stroke(); c.restore();
    }
  }else{
    motif(c,amb.motif,318,322,190,st.accent);
    c.save(); c.translate(W-318,H-322); c.rotate(Math.PI);
    motif(c,amb.motif,0,0,190,st.accent); c.restore();
  }
  }

  c.textAlign='center'; c.textBaseline='alphabetic';

  // entete
  c.fillStyle=st.doux; c.font='700 44px '+CORPS;
  espace(c,'MYBABYSHOOT',cx,300,22);
  c.strokeStyle=st.accent; c.lineWidth=3;
  c.beginPath(); c.moveTo(cx-110,345); c.lineTo(cx+110,345); c.stroke();

  // titre
  c.fillStyle=st.encre; c.font='italic 400 176px '+SERIF;
  c.fillText('Bon cadeau',cx,540);

  // la prestation offerte (le montant n'apparait jamais sur un bon cadeau)
  const seanceTxt=SEANCES[data.seance]||'';
  c.fillStyle=st.encre;
  c.font=(seanceTxt.length>28?'700 76px ':'700 96px ')+DISPLAY;
  c.fillText(seanceTxt,cx,706);
  if(data.formule){
    c.fillStyle=st.doux; c.font='400 52px '+CORPS;
    c.fillText('Formule '+data.formule,cx,784);
  }

  // destinataire et petit mot
  let y=920;
  if(data.pour){
    c.fillStyle=st.encre; c.font='italic 400 68px '+SERIF;
    c.fillText('Pour '+data.pour,cx,y); y+=78;
  }
  if(data.message){
    c.fillStyle=st.doux; c.font='italic 400 46px '+SERIF;
    const mots=String(data.message).split(/\s+/); let ligne='', lignes=[];
    for(const m of mots){
      const essai=ligne?ligne+' '+m:m;
      if(c.measureText(essai).width>large){ lignes.push(ligne); ligne=m; } else ligne=essai;
    }
    if(ligne) lignes.push(ligne);
    for(const l of lignes.slice(0,2)){ c.fillText(l,cx,y); y+=60; }
  }

  // code
  const bw=1150, bh=206, bx=cx-bw/2, by=1180;
  // le code doit rester le plus lisible de la page, y compris photocopie :
  // fond clair sur style clair, cadre translucide sur style sombre
  c.fillStyle = st.clair ? 'rgba(255,255,255,.09)' : '#ffffff';
  arrondi(c,bx,by,bw,bh,26); c.fill();
  c.strokeStyle=st.accent; c.lineWidth=5; arrondi(c,bx,by,bw,bh,26); c.stroke();
  c.fillStyle=st.doux; c.font='700 32px '+CORPS;
  espace(c,'CODE À UTILISER',cx,by+68,10);
  // les codes courts (6 caracteres) meritent d'occuper le cadre
  const court=String(data.code||'').length<=8;
  c.fillStyle=st.encre; c.font=(court?'800 108px ':'800 76px ')+CORPS;
  espace(c,data.code,cx,by+164,court?22:12);

  // pied de page
  c.fillStyle=st.doux; c.font='400 40px '+CORPS;
  c.fillText('Valable jusqu’au '+data.expire+'  ·  à utiliser sur mybabyshoot.fr',cx,1512);
  c.font='400 36px '+CORPS;
  c.fillText('Studio à La Mulatière (Lyon)  ·  06 47 76 54 17',cx,1572);
}

/* Les photos que montre un bon (aucune pour un bon sans photo). */
function photosDuBon(data){
  const comp=data && compositionDe(data.style,data.seance);
  return comp ? comp.p.map(function(q){ return cheminPhoto(q[0],!!data.vignette); }) : [];
}

/* Attend que les polices soient pretes, sinon le canvas dessine en Times.
   Avec un bon en main (data = { style, seance }), charge aussi les photos
   qu'il montre (les petites si data.vignette) : un bon avec photos ne se
   dessine bien qu'apres. */
async function pretesPourDessiner(data){
  try{ await Promise.all(photosDuBon(data).map(chargerImage)); }catch(e){}
  if(!document.fonts) return;
  try{
    await Promise.all([
      document.fonts.load("italic 400 176px 'Fraunces'"),
      document.fonts.load("700 96px 'Bricolage Grotesque'"),
      document.fonts.load("800 120px 'Bricolage Grotesque'"),
      document.fonts.load("800 78px 'Mulish'"),
      document.fonts.load("400 40px 'Mulish'"),
      document.fonts.load("600 42px 'Mulish'"),
      document.fonts.load("700 34px 'Mulish'")
    ]);
    await document.fonts.ready;
  }catch(e){}
}

/* Vrai si ce bon montre des photos qui ne sont pas encore chargees. */
function photosManquantes(data){
  return photosDuBon(data).some(function(s){ return !IMAGES[s]; });
}

global.MBS_BON={ OFFRES_CADEAU, SEANCES, STYLES, STYLE_DEFAUT, styleDe, habillage, BONS_PHOTO, dessiner, pretesPourDessiner, photosManquantes, W, H };

})(window);
