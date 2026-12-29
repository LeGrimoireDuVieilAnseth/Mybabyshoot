
/* =====================================================================
   1) PRIX  (modifie librement)
   ===================================================================== */
const PRIX = { photoSupp:15, album:190, acompteBas:90, acompteHaut:190,
  /* Le coffret en bois (18/12/2026, Matt) : 150 EUR, 15 photos 13 x 18
     comprises, choisies dans la galerie. Le meme prix dans PRIX_COFFRET
     (mbs-lib.mjs, CRM) : sinon la reservation est refusee. Vide = option
     « Bientot », qui ne se coche pas. */
  coffret:150 };

/* Tirages papier commandes des la reservation.
   LES MEMES PRIX QUE netlify/mbs-panier.mjs COTE CRM : le serveur recalcule
   le total et refuse la reservation si les deux grilles divergent. */
/* Prix du 18/12/2026 (Matt) : 15, 20 et 25 euros. */
const TIRAGES = [
  { cle:'20x30', nom:'20 × 30 cm', mot:'petit', prix:15 },
  { cle:'30x45', nom:'30 × 45 cm', mot:'moyen', prix:20 },
  { cle:'40x60', nom:'40 × 60 cm', mot:'grand', prix:25 }
];
const TIRAGE_ENVOI = 5, TIRAGE_ENVOI_OFFERT = 50, TIRAGE_MAX = 30;

/* Ce que coutent les tirages choisis, envoi compris. L'envoi ne s'applique
   qu'au papier : le reste de la seance ne se poste pas. */
function tiragesDetail(){
  const lignes=[]; let papier=0, nb=0;
  TIRAGES.forEach(t=>{
    const n=Math.max(0,Math.min(state.tirages[t.cle]||0,TIRAGE_MAX));
    if(!n) return;
    const p=n*t.prix; papier+=p; nb+=n;
    /* « 3 tirages moyens (30 × 45 cm) », « 1 grand tirage » : les memes mots
       que dans le choix des tailles. */
    const s=n>1?'s':'', nom=t.mot==='moyen'?'tirage'+s+' moyen'+s:t.mot+s+' tirage'+s;
    lignes.push({n:n+' '+nom+' ('+t.nom+')', s:t.prix+' € le tirage, papier '+(state.finition==='brillant'?'brillant':'satiné'), p:p});
  });
  const envoi=(nb>0 && papier<TIRAGE_ENVOI_OFFERT)?TIRAGE_ENVOI:0;
  if(envoi) lignes.push({n:'Envoi postal', s:'offert à partir de '+TIRAGE_ENVOI_OFFERT+' € de tirages', p:envoi});
  return { lignes:lignes, nb:nb, papier:papier, envoi:envoi, total:papier+envoi };
}

/* Gammes (formules). Modifie librement noms, prix et inclusions. */
/* LE MINI-SHOOT REMPLACE L'ESSENTIELLE (demande de Matt, 30/11/2026) : la
   premiere formule ne comprend plus les photos brutes, offertes a partir de
   la Confort (« sinon ils risquent de ne rien acheter de plus »). Meme prix,
   meme seance, meme duree : seuls le contenu et le nom changent.
   Son identifiant est "minishoot" : l'ancien, "essentielle", reste accepte
   par le serveur pour ce qui a deja ete vendu AVEC les brutes (bons cadeaux,
   liens a prix convenu). A garder identique a TARIFS dans mbs-lib.mjs.
   "sansBrutes" : la formule ne comprend pas les photos brutes.
   Une ligne d'inclusion qui commence par "!" s'affiche comme NON comprise ;
   par "+", elle est mise en avant, plus grosse et en gras (Matt, 30/11/2026 :
   « qu'on le voie bien », pour les photos brutes de la Confort et de la Prestige).
   "tag" : la petite etiquette posee sur la carte, comme « Le + choisi » de la
   Confort (Matt, 30/11/2026 : « mentionner genre cadeau idéal » sur le Mini-shoot).
   Ne pas confondre avec GAMMES.mini plus bas (97 euros, 45 minutes, les
   dimanches de decembre), retire le 13/11/2026 et jamais vendu. */
const GAMMES = {
  simple: [
    { id:'minishoot', nom:'Mini-shoot', prix:290, retouchees:5, sansBrutes:true, tag:'Cadeau idéal', inclus:['Séance @T en studio@D','<b>5 photos retouchées</b>, que vous choisissez','!Photos brutes non comprises : elles sont offertes à partir de la formule Confort'] },
    { id:'confort', nom:'Confort', prix:390, populaire:true, retouchees:15, inclus:['Séance @T en studio@D','<b>15 photos retouchées</b>, que vous choisissez','+<b>Toutes les photos brutes incluses dans votre séance</b> : à récupérer le jour même, sans retouche'] },
    { id:'prestige', nom:'Prestige', prix:490, inclus:['Séance @T en studio@D','<b>Toutes les plus belles photos retouchées</b>, sans limite','+<b>Toutes les photos brutes incluses dans votre séance</b> : à récupérer le jour même, sans retouche'] }
  ],
  /* Le mini-shoot special Noel : une carte a part, affichee juste au-dessus
     de l'Essentielle pendant l'offre, pour ne pas entrer dans le pack qui
     parcourt GAMMES.simple. */
  mini: [
    { id:'mini', nom:'Mini-shoot spécial Noël', sous:'Uniquement le dimanche', prix:97, retouchees:5, inclus:['Séance @T de <b>45 minutes</b>, un dimanche de décembre (6, 13, 20 ou 27)','<b>5 photos retouchées</b>, que vous choisissez','Les photos brutes ne sont pas comprises dans le mini-shoot'] }
  ]
};

/* LA GRILLE 2027 (demande de Matt, 25/12/2026) : elle remplace TOUTE SEULE les prix de GAMMES le 26 decembre 2026 a
   0 h, heure de Paris, au moment ou s'arrete l'offre de Noel.
   Grossesse et bebe : 190, 290, 390. Naissance : 250, 350, 450 (plus de temps, plus d'efforts). Le pack : la somme des
   deux seances, moins 60 euros. L'acompte passe a 190 euros des 580 (le pack Confort + Confort).
   A garder identique a GRILLE_2027 dans mbs-lib.mjs (CRM), qui seul decide du prix demande. */
const GRILLE_2027 = {
  debut:Date.UTC(2026,11,25,23,0,0),       // 26 decembre 0 h, heure de Paris (avance d'un jour par Matt, le 26/12/2026)
  autres:{ minishoot:190, confort:290, prestige:390 },
  naissance:{ minishoot:250, confort:350, prestige:450 },
  remisePack:60,
  seuilAcompte:580
};
function grille2027(){ return Date.now()>=GRILLE_2027.debut; }
/* Le prix d'une formule pour un type de seance, avant les 100 euros de Noel. */
function prixFormule(id,type){
  if(!grille2027()) return gammeSimple(id).prix;
  const p=type==='naissance'?GRILLE_2027.naissance:GRILLE_2027.autres;
  return p[id]||p.minishoot;
}
/* L'acompte selon le total : la meme regle que acompteFor (mbs-lib.mjs). */
function acomptePour(t){ return t>=(grille2027()?GRILLE_2027.seuilAcompte:590)?PRIX.acompteHaut:PRIX.acompteBas; }

/* LE MINI-SHOOT DU DIMANCHE (demande de Matt, 02/11/2026)
   97 euros, 45 minutes, 5 photos retouchees, SANS les photos brutes.
   Seulement les quatre dimanches de decembre (le studio est ferme le
   dimanche le reste de l'annee), et ces dimanches ne servent qu'a lui.
   Paye en entier a la reservation. Il s'affiche avec l'habillage de Noel et
   s'eteint avec l'offre de Noel (reservation jusqu'au 26 au soir).
   LES MEMES DIMANCHES, HEURES ET PRIX QUE OFFRE_MINI dans
   netlify/mbs-lib.mjs : le serveur refuse ce qui sort de ce cadre, et c'est
   lui qui donne les creneaux libres (mbs-availability, champ "mini"). */
const OFFRE_MINI = {
  types:['grossesse','naissance','bebe','famille']
};

/* LES PRIX DE NOEL (demande de Matt, 02/11/2026, sans code depuis le meme
   jour) : pendant l'offre, 100 euros de moins sur chaque seance unique
   (grossesse, naissance, bebe, famille), affiches directement, prix
   habituel barre ; le pack, lui, a ses prix de Noel par seance (voir
   prixPaireDuo). Bons cadeaux compris. Commande jusqu'au 25 decembre
   inclus, seance quand elle veut. Le serveur seul decide (REMISE_NOEL dans
   mbs-lib.mjs) ; ici on affiche et on compte. */
const REMISE_NOEL = {
  montant:100,
  fin:Date.UTC(2026,11,25,23,0,0)          // 26 decembre 0 h, heure de Paris : arretee un jour plus tot par Matt
};
/* LE DECOR DE NOEL DU STUDIO (demande de Matt, 23/11/2026) : installe du 1er
   au 30 decembre, pour les seances naissance, bebe et famille, avec une
   boite aux lettres pour le Pere Noel. Le bloc du haut de page
   (#decorNoel) se montre des que l'habillage de Noel est allume, pour qu'on
   reserve une date de decembre, et s'efface apres le 30. Il ne depend pas
   de l'offre a -100 euros, qui finit le 26.
   A garder identique a DECOR_NOEL dans mbs-lib.mjs (l'assistant du site). */
const DECOR_NOEL = {
  du:'2026-12-01', au:'2026-12-30',
  fin:Date.UTC(2026,11,30,23,0,0)          // 31 decembre 0 h, heure de Paris
};
function decorNoelVisible(){
  const h = typeof document!=='undefined' && document.documentElement;
  return !!h && !!h.hasAttribute && h.hasAttribute('data-noel') && Date.now() < DECOR_NOEL.fin;
}
/* L'habillage est allume et l'offre court encore. */
function offreNoelActive(){
  /* Les tests font tourner les calculs de prix hors d'une page : sans
     document, pas d'habillage, donc pas d'offre. */
  const h = typeof document!=='undefined' && document.documentElement;
  return !!h && !!h.hasAttribute && h.hasAttribute('data-noel') && Date.now() < REMISE_NOEL.fin;
}
/* LE MINI-SHOOT SPECIAL NOEL EST RETIRE (Matt, 13/11/2026) : « si on vous prend une offre a 390 euros, vous pouvez
   bien nous la placer un dimanche, vu que vous prenez quelqu'un qui paie beaucoup moins cher ». A la place, les
   dimanches de decembre s'ouvrent a toutes les formules, avec un supplement (DIMANCHES_DECEMBRE). La carte, le
   bouton et le bon du mini-shoot ne s'affichent donc plus ; le serveur le refuse aussi (OFFRE_MINI.active, mbs-lib).
   Le code reste en sommeil : pour le rallumer, rendre offreNoelActive() ici ET passer OFFRE_MINI.active a true. */
function offreMiniActive(){ return false; }

/* LES DIMANCHES DE DECEMBRE (demande de Matt, 13/11/2026) : en decembre
   seulement, les formules habituelles (et le pack) se reservent aussi le
   dimanche, aux heures de la semaine, avec un supplement de 50 euros. Pas
   pour le mini-shoot. Les 60 euros se reglent avec le solde, le jour J
   (l'acompte ne change pas) ; avec un bon cadeau ou un code, ils se reglent
   en ligne pour confirmer. C'est la date de la SEANCE qui compte, pas
   l'habillage de Noel : le serveur donne ces dimanches dans ses creneaux.
   A GARDER IDENTIQUE a DIMANCHES_DECEMBRE dans netlify/mbs-lib.mjs : le
   serveur refuse un ecran qui n'annonce pas le supplement.
   SUPPLEMENT RETIRE le 09/12/2026 (Matt) : les dimanches restent ouverts, sans supplement, et une annonce le dit
   en haut du site (dimAnnonce). */
const DIMANCHES_DECEMBRE = {
  dates:['2026-12-06','2026-12-13','2026-12-20','2026-12-27'],
  supplement:0
};
/* Les dimanches encore a venir (09/12/2026) : les annonces ne parlent que d'eux, et se cachent apres le dernier. */
function dimanchesAVenir(){
  const d=new Date();
  const auj=d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
  return DIMANCHES_DECEMBRE.dates.filter(x=>x>=auj);
}
/* « Les dimanches 13, 20 et 27 décembre », ou « Le dimanche 27 décembre » quand il n'en reste qu'un */
function texteDimanches(liste){
  const j=liste.map(x=>String(+x.slice(8)));
  return j.length>1 ? 'Les dimanches '+j.slice(0,-1).join(', ')+' et '+j[j.length-1]+' décembre' : 'Le dimanche '+j[0]+' décembre';
}
/* L'INTERRUPTEUR DES DEUX SUPPLEMENTS (25/12/2026), jumeaux et dimanches de 2027 : tout est pret, mais Matt a d'abord mis
   en ligne « juste » le nouveau style ; ALLUME le meme jour. Le dimanche, les heures viennent du serveur (14 h 30 et
   18 h, pas de matin). A GARDER IDENTIQUE a SUPPLEMENTS_EN_LIGNE dans netlify/mbs-lib.mjs. */
const SUPPLEMENTS_EN_LIGNE = true;
/* TOUS LES DIMANCHES (demande de Matt, 25/12/2026) : a partir de janvier 2027, le studio ouvre chaque dimanche, aux
   heures de la semaine, avec un supplement de 50 euros. Les dimanches de decembre 2026 restent sans supplement. Il se
   regle comme en decembre : avec le solde, le jour J ; avec un bon ou un code, en ligne pour confirmer.
   A GARDER IDENTIQUE a DIMANCHES dans netlify/mbs-lib.mjs et dans reserver.html. */
const DIMANCHES = { depuis: SUPPLEMENTS_EN_LIGNE ? '2027-01-01' : '9999-01-01', supplement:50 };
function dimancheDecembre(iso){ return DIMANCHES_DECEMBRE.dates.indexOf(String(iso||''))>=0; }
function dimancheOuvert(iso){
  const d=String(iso||''); if(dimancheDecembre(d)) return true;
  const p=d.split('-').map(Number);
  return p.length===3 && d>=DIMANCHES.depuis && new Date(Date.UTC(p[0],p[1]-1,p[2])).getUTCDay()===0;
}
/* Le supplement de la date choisie : 50 euros un dimanche a partir de janvier 2027, rien pour le mini-shoot. */
function supplementDimanche(date, section){
  if(section==='mini' || !dimancheOuvert(date)) return 0;
  return dimancheDecembre(date) ? DIMANCHES_DECEMBRE.supplement : DIMANCHES.supplement;
}
/* LES JUMEAUX (demande de Matt, 25/12/2026 : « des fois, on me le précise pas, mais c'est des jumeaux et c'est double
   travail ») : 100 euros de plus pour une seance naissance ou bebe, et une seule fois dans un pack (sa seance
   naissance). Rien pour une grossesse seule. La question est obligatoire, juste avant de payer. Meme reglement que
   le dimanche. Pas de question avec un code de seconde seance : le pack est deja regle.
   A GARDER IDENTIQUE a JUMEAUX dans netlify/mbs-lib.mjs et dans reserver.html. */
const JUMEAUX = { supplement:100, types: SUPPLEMENTS_EN_LIGNE ? ['naissance','bebe','duo'] : [] };
function jumeauxADemander(){
  return !!bookState && bookState.section!=='mini' && !bookState.estResa && JUMEAUX.types.indexOf(bookState.type)>=0;
}
function supDimBook(){ return bookState ? supplementDimanche(bookState.date, bookState.section) : 0; }
function supJumBook(){ return jumeauxADemander() && bookState.jumeaux===true ? JUMEAUX.supplement : 0; }
/* les deux supplements de la reservation en cours */
function supBook(){ return supDimBook()+supJumBook(); }
/* L'ASCENSEUR EN REPARATION (demande de Matt, 25/12/2026) : du 20 janvier au 12 fevrier 2027 inclus, et le studio est
   au 7e etage. On peut reserver si on se sent de monter a pied ; sinon, mieux vaut avancer ou decaler. Le message
   s'affiche en grand des qu'une de ces dates est choisie, puis de nouveau juste avant de payer. Il disparait tout
   seul : ces dates ne sont plus proposees une fois passees. A GARDER IDENTIQUE dans reserver.html. */
const ASCENSEUR = { du:'2027-01-20', au:'2027-02-12' };
function sansAscenseur(iso){ return String(iso||'')>=ASCENSEUR.du && String(iso||'')<=ASCENSEUR.au; }
/* boutons : la derniere date libre avant les travaux, la premiere apres (seulement s'il y en a une) */
function messageAscenseur(jours){
  const avant=jours.filter(d=>d.date<ASCENSEUR.du).pop(), apres=jours.find(d=>d.date>ASCENSEUR.au);
  return '<div class="book-asc" role="note"><p class="book-asc-t">Ascenseur en réparation</p>'
    +'<p><b>Du 20 janvier au 12 février inclus</b>, l\'ascenseur est en réparation et le studio se trouve au <b>7e étage</b> : il faudra monter à pied.</p>'
    +'<p>Si vous vous sentez de venir, vous pouvez réserver. Sinon, le mieux est d\'avancer ou de décaler votre séance.</p>'
    +(avant||apres?'<div class="book-asc-b">'
      +(avant?'<button type="button" data-asc="'+avant.date+'">Avancer <span>avant le 20 janvier</span></button>':'')
      +(apres?'<button type="button" data-asc="'+apres.date+'">Décaler <span>après le 12 février</span></button>':'')+'</div>':'')
    +'</div>';
}
/* Une seance naissance en 45 minutes : possible pour quelques photos, et il
   faut le dire avant qu'elle reserve (demande de Matt). */
const NOTE_MINI_NAISSANCE='Pour un nouveau-né, 45 minutes c\'est très court (tétée, sommeil) : le mini-shoot convient pour quelques photos. Pour une vraie séance naissance, choisissez plutôt une formule Essentielle, Confort ou Prestige.';

/* Le pack deux seances : une formule par seance, et la remise sur le total.
   Les trois anciens packs imposaient la meme formule des deux cotes.

   La remise descend a la dizaine inferieure : on n'affiche pas 663 euros, et
   vers le bas la cliente paie toujours un peu moins que les 15 % promis. La
   meme regle vit dans mbs-lib.mjs : le serveur seul fait foi pour le montant
   preleve, le calcul ci-dessous ne sert qu'a l'affichage. */
const DUO = {
  remise: .125,
  seances: [
    { cle:'grossesse', titre:'Votre séance grossesse', sous:'Vers 7 ou 8 mois, quand le ventre est bien rond' },
    { cle:'naissance', titre:'Votre séance naissance', sous:'Idéalement dans les 10 jours qui suivent la naissance, et jusqu\'à 1 an' }
  ]
};
/* A QUEL AGE ? (Matt, 25/12/2026 : « si je dis qu'un bébé c'est à partir de 6 à 7 mois, on va me dire que je ne peux
   pas faire de photos de mon bébé entre 3 et 6 mois »). Les deux seances se touchent a 3 mois : pas de trou, personne
   n'est refuse, et l'age ideal reste dit. Affiche au-dessus des formules ; les memes ages dans l'assistant du site
   (chat-brands.mjs, CRM). */
const AGES = {
  grossesse:'Vers <b>7 ou 8 mois</b>, quand le ventre est bien rond.',
  naissance:'<b>De quelques jours à 1 an</b>, votre bébé est le bienvenu. Nouveau-né : idéalement dans les 10 jours qui suivent la naissance. Plus grand : 6 à 7 mois, c\'est l\'âge idéal, quand bébé tient assis.',
  bebe:'<b>Dès 3 mois.</b> L\'âge idéal : 6 à 7 mois, quand bébé tient assis.'
};
function gammeSimple(id){ return GAMMES.simple.find(g=>g.id===id)||GAMMES.simple[0]; }
function prixPaireDuo(grossesse,naissance){
  const plein=prixFormule(grossesse,'grossesse')+prixFormule(naissance,'naissance');
  /* Noel 2026 (demande de Matt) : pendant l'offre, le pack passe aux prix de
     Noel, 100 euros de moins sur chaque seance, A LA PLACE de sa remise.
     Rien d'autre : les 5 photos imprimees offertes sont retirees (Matt,
     16/11/2026 : pas de cadeau en plus sur les packs). Meme regle dans
     prixPaireDuo de mbs-lib.mjs, qui seul fait foi. */
  if(offreNoelActive()) return { plein:plein, prix:plein-2*REMISE_NOEL.montant, remise:2*REMISE_NOEL.montant, noel:true };
  if(grille2027()) return { plein:plein, prix:plein-GRILLE_2027.remisePack, remise:GRILLE_2027.remisePack };
  /* On arrondit au centime avant de descendre a la dizaine : sans ce
     passage, un produit qui tombe pile sur une dizaine peut valoir
     629,9999999 en binaire et perdre 10 euros. */
  const prix=Math.floor(Math.round(plein*(1-DUO.remise))/10)*10;
  return { plein:plein, prix:prix, remise:plein-prix };
}
/* Ce que la formule donne en retouches, en une ligne, pour les colonnes du
   pack et pour le devis. */
/* La remise maximum des neuf paires, pour l'annoncer en haut de la
   section. Calculee et non ecrite a la main : au prochain changement de
   taux, un montant fige mentirait a l'endroit le plus visible. */
function remiseDuoMax(){
  let m=0;
  GAMMES.simple.forEach(a=>GAMMES.simple.forEach(b=>{
    m=Math.max(m, prixPaireDuo(a.id,b.id).remise);
  }));
  return m;
}
function retouchesTexte(g){
  return g.retouchees ? g.retouchees+' photos retouchées' : 'Toutes les plus belles retouchées';
}

/* =====================================================================
   2) CHIFFRES MARKETING  (mets tes vrais chiffres ici)
   ===================================================================== */
const CHIFFRES = { note:'5,0', ans:'7 ans', familles:'1 000+' };
document.getElementById('heroRating').textContent=CHIFFRES.note;

/* =====================================================================
   2b) AVIS GOOGLE
   Colle tes vrais avis ici. Tu peux en mettre autant que tu veux,
   ils s'affichent automatiquement (note de 1 à 5).
   ===================================================================== */
/* =====================================================================
   2a) MESURE DES CONVERSIONS (Google Ads)

   Tant que "id" est vide, rien ne se charge et aucun cookie n'est depose :
   la mecanique est en place mais totalement inerte. Le jour ou la campagne
   existe, il suffit de coller les trois valeurs ci-dessous, prises dans
   Google Ads sous Objectifs > Conversions.

   ATTENTION : avant d'activer, il faut un bandeau de consentement sur le
   site. Une balise publicitaire depose des cookies, et en France cela ne
   peut pas se faire sans l'accord de la visiteuse.
   ===================================================================== */
const GOOGLE_ADS = {
  id:              'AW-965285268',
  /* Google Tag Manager (conteneur donne par le technicien Google Ads le
     05/11/2026, qui ne le voyait pas sur le site). Il se charge avec la
     balise Ads, donc sous le meme consentement : "refuse" par defaut,
     jamais charge si la visiteuse a dit non. Les conversions Reservation
     payee et Bon cadeau achete partent deja d'ici (plus bas) : ne pas les
     recreer dans GTM, elles compteraient deux fois. */
  gtm:             'GTM-KW34PZ7',
  conversionResa:  'AW-965285268/GOpgCI2okeAcEJSrpMwD',   // Réservation payée
  conversionCadeau:'AW-965285268/v1ReCJCokeAcEJSrpMwD'    // Bon cadeau acheté
};

/* Ou est rangee la reponse de la visiteuse. Partage avec le bandeau. */
const CLE_COOKIES = 'mbs_cookies';

const MESURE = (function(){
  let chargee = false;
  const actif = () => !!GOOGLE_ADS.id;

  // Repond "a-t-elle explicitement accepte", ce qui declenche le passage
  // du consentement a "granted". Tant que c'est faux, la mesure reste
  // anonyme : aucun cookie, aucun identifiant.
  function accepte(){
    try{
      const v = JSON.parse(localStorage.getItem(CLE_COOKIES) || 'null');
      return !!(v && v.q === 'oui');
    }catch(e){ return false; }
  }

  /* A distinguer de "n'a pas encore repondu" : celle qui a clique sur
     Refuser a exprime une volonte, pas une indifference. */
  function refuse(){
    try{
      const v = JSON.parse(localStorage.getItem(CLE_COOKIES) || 'null');
      return !!(v && v.q === 'non');
    }catch(e){ return false; }
  }

  /* Appele des l'arrivee sur le site, sans attendre de reponse au
     bandeau. C'est ce qui permet a Google d'estimer les conversions des
     visiteuses qui ne repondent pas : sans ce chargement initial, elles
     n'existent nulle part. */
  function charger(){
    if(chargee || !actif()) return;
    chargee = true;
    window.dataLayer = window.dataLayer || [];
    window.gtag = window.gtag || function(){ window.dataLayer.push(arguments); };
    // Consent Mode v2 : tout est refuse tant que la visiteuse n'a pas
    // accepte. Google ne depose alors aucun cookie et ne recoit aucun
    // identifiant ; il ne fait qu'estimer statistiquement.
    gtag('consent', 'default', {
      ad_storage: 'denied', ad_user_data: 'denied',
      ad_personalization: 'denied', analytics_storage: 'denied',
      wait_for_update: 500
    });
    gtag('js', new Date());
    gtag('config', GOOGLE_ADS.id);
    const s = document.createElement('script');
    s.async = true;
    s.src = 'https://www.googletagmanager.com/gtag/js?id=' + encodeURIComponent(GOOGLE_ADS.id);
    document.head.appendChild(s);
    /* Le conteneur GTM, comme le code officiel de Google, mais APRES le
       consentement par defaut ci-dessus : ses balises le lisent et restent
       sans cookie tant que la visiteuse n'a pas accepte. Le "gtm.start"
       est indispensable : sans lui, aucune balise "toutes les pages" ne
       se declenche (le code colle par le technicien ne l'avait pas). */
    if(GOOGLE_ADS.gtm){
      window.dataLayer.push({ 'gtm.start': new Date().getTime(), event: 'gtm.js' });
      const t = document.createElement('script');
      t.async = true;
      t.src = 'https://www.googletagmanager.com/gtm.js?id=' + encodeURIComponent(GOOGLE_ADS.gtm);
      document.head.appendChild(t);
    }
  }

  // Une conversion ne doit compter qu'une fois, meme si la page de retour
  // est rechargee ou remise en favori.
  function dejaComptee(ref){
    if(!ref) return false;
    try{
      if(localStorage.getItem('mbs_conv_' + ref)) return true;
      localStorage.setItem('mbs_conv_' + ref, '1');
    }catch(e){}
    return false;
  }

  function conversion(etiquette, valeur, ref){
    if(!actif() || !etiquette) return;
    // Elle a dit non. On ne cherche pas de biais anonyme pour compter
    // quand meme : c'est cette mesure-la que le bandeau lui a proposee.
    if(refuse()) return;
    if(dejaComptee(ref)) return;
    /* Sans reponse, en revanche, l'evenement part : le Consent Mode est
       reste sur "denied", donc sans cookie ni identifiant, et Google se
       contente d'estimer. Bloquer cet envoi ne protegeait personne de
       plus, ca effacait la vente des statistiques. */
    charger();
    const p = { send_to: etiquette, currency: 'EUR', transaction_id: ref || '' };
    const v = Number(valeur);
    // Montant absent ou aberrant : on n'envoie pas de valeur du tout, pour
    // que Google applique la sienne par defaut. Envoyer 0 lui ferait croire
    // a une vente qui ne rapporte rien, et il apprendrait a en chercher.
    if(Number.isFinite(v) && v > 0) p.value = v;
    gtag('event','conversion', p);
  }

  function autoriser(){
    if(!actif()) return;
    charger();
    gtag('consent', 'update', {
      ad_storage: 'granted', ad_user_data: 'granted',
      ad_personalization: 'granted', analytics_storage: 'granted'
    });
  }

  return {
    preparer: charger,
    autoriser,
    actif,
    reservation: (valeur, ref) => conversion(GOOGLE_ADS.conversionResa, valeur, ref),
    cadeau:      (valeur, ref) => conversion(GOOGLE_ADS.conversionCadeau, valeur, ref)
  };
})();

/* =====================================================================
   2b) BANDEAU COOKIES

   Il n'apparait que s'il y a vraiment quelque chose a accepter : tant que
   GOOGLE_ADS.id est vide, aucun cookie publicitaire n'existe, donc pas de
   bandeau. Refuser est aussi simple qu'accepter, comme l'exige la CNIL :
   deux boutons de meme poids, aucun choix pre-coche, et le refus est
   conserve aussi longtemps que l'acceptation.
   ===================================================================== */
const CONSENT = (function(){
  const CLE = CLE_COOKIES;
  const DUREE = 182 * 24 * 60 * 60 * 1000;   // 6 mois

  function choix(){
    try{
      const v = JSON.parse(localStorage.getItem(CLE) || 'null');
      if(!v || !v.q || (Date.now() - v.t) > DUREE) return null;
      return v.q;
    }catch(e){ return null; }
  }
  function noter(q){
    try{ localStorage.setItem(CLE, JSON.stringify({ q: q, t: Date.now() })); }catch(e){}
  }
  function fermer(){
    const b = document.getElementById('cookieBar');
    if(b) b.parentNode.removeChild(b);
  }
  function repondre(q){
    noter(q);
    fermer();
    if(q === 'oui') MESURE.autoriser();
  }
  function afficher(){
    if(document.getElementById('cookieBar')) return;
    const b = document.createElement('div');
    b.id = 'cookieBar';
    b.className = 'cookiebar';
    b.setAttribute('role', 'dialog');
    b.setAttribute('aria-label', 'Choix concernant les cookies');
    b.innerHTML =
      '<div class="cookiebar-in">'
      + '<p class="cookiebar-txt">Ce site dépose un cookie de mesure publicitaire, uniquement pour savoir '
      + 'si une annonce a mené à une réservation. Rien d\'autre, et rien qui vous suive ailleurs. '
      + '<a href="legal.html">En savoir plus</a></p>'
      + '<div class="cookiebar-btn">'
      + '<button type="button" class="btn btn-ghost" id="ckNon">Refuser</button>'
      + '<button type="button" class="btn btn-coral" id="ckOui">Accepter</button>'
      + '</div></div>';
    document.body.appendChild(b);
    document.getElementById('ckNon').addEventListener('click', function(){ repondre('non'); });
    document.getElementById('ckOui').addEventListener('click', function(){ repondre('oui'); });
  }
  function demarrer(){
    if(!MESURE.actif()) return;      // rien a faire accepter
    const q = choix();
    if(q === 'non') return;     // refus explicite : Google n'est pas charge
    MESURE.preparer();          // consentement par defaut : tout refuse
    if(q === 'oui'){ MESURE.autoriser(); return; }
    afficher();
  }
  return { demarrer: demarrer, repondre: repondre };
})();
CONSENT.demarrer();

/* Les deux parametres poses par Stripe sur l'adresse de retour. */
function paramRetour(nom){
  return (location.search.match(new RegExp('[?&]' + nom + '=([^&]*)')) || [])[1] || '';
}

const AVIS = [
  { nom:'Julie Maure', note:5, type:'Pack grossesse + naissance', date:'il y a 2 jours', texte:'Nous avons pris un pack grossesse + naissance et sommes ravis des photos réalisées par Matteo. Il a été très à l’écoute de nos demandes, patient avec notre grande de 2 ans et demi. Nous n’hésiterons pas à le solliciter de nouveau pour d’autres événements.' },
  { nom:'Audrey', note:5, type:'Séance grossesse', date:'il y a une semaine', texte:'Je suis arrivée très peu à l’aise avec mon corps et Matt a su tout faire pour me mettre à l’aise ! Les photos sont superbes, nous sommes absolument ravis du résultat. Un grand merci à Matt pour ce superbe shooting ! Je recommande les yeux fermés, nous allons faire les photos de naissance de notre fils avec lui.' },
  { nom:'Jeremy', note:5, type:'Pack grossesse + naissance', date:'il y a une semaine', texte:'Merci à toi pour ton professionnalisme et tes sublimes photos de grossesse et de naissance. Je recommande vraiment ce photographe. Merci pour tout.' },
  { nom:'Marie B.', note:5, type:'Séance grossesse', date:'il y a 3 mois', texte:'Encore merci Mattéo pour ces superbes photos ! Enceinte de notre premier enfant, nous avons fait 1h de route après avoir parcouru son portfolio et nous avons eu raison. Accueillis par un café, nous avons appris à faire connaissance et décrit l’ambiance voulue, ce qui nous a permis de nous détendre. Nous avons reçu toutes les photos le soir même : le travail est déjà extraordinaire !' },
  { nom:'L. F.', note:5, type:'Séance naissance', date:'il y a 5 mois', texte:'Shooting naissance avec notre petite fille de 15 jours et tout s’est très bien passé ! Mattéo est très patient et à l’écoute, ça se voit qu’il a l’habitude des bébés. Les photos sont magnifiques et nous avons passé un super moment en famille.' },
  { nom:'Manon B.', note:5, type:'Séance naissance', date:'il y a 6 mois', texte:'Très bonne expérience pour un shooting naissance, Matteo a été au top. Je recommande !' },
  { nom:'Eva D.', note:5, type:'Séance grossesse', date:'il y a 7 mois', texte:'Super accueil et séance géniale ! C’était notre premier shooting et il a su nous mettre à l’aise et nous guider pour les poses. Il y a un énorme choix de tenues pour les mamans ! En plus, super sympa humainement. On recommande à 100 % et on reviendra pour la naissance !' },
  { nom:'Marine', note:5, type:'Séance grossesse', date:'il y a 7 mois', texte:'J’ai fait un shooting grossesse et je suis très satisfaite du résultat. Matteo est très professionnel et sait mettre à l’aise. Vous avez un large choix de jolies tenues. Les photos sont magnifiques. Vous pouvez y aller les yeux fermés, vous ne serez pas déçus !' },
  { nom:'Camille & Clément', note:5, type:'Séance grossesse', date:'il y a 7 mois', texte:'Nous avons réalisé une séance photo grossesse. Tout s’est très bien passé, c’était une première pour moi et j’avais pas mal d’appréhensions mais le photographe a su me mettre à l’aise. C’était au final très plaisant. Nous reviendrons avec plaisir !' },
  { nom:'Petite Lune', note:5, type:'Séance naissance', date:'il y a 7 mois', texte:'On a fait une séance shooting naissance au studio avec un bain de lait pour mon bébé de 13 jours et c’était un bon moment. Le résultat des photos est à la hauteur et ne met pas des semaines à arriver. Je recommande.' },
  { nom:'Aurélie & Kévin', note:5, type:'Séance grossesse', date:'il y a 8 mois', texte:'Nous avons réalisé un shooting grossesse et tout a été parfait du début à la fin. Il nous a guidés pour chaque pose et mis totalement à l’aise ! Ce que j’ai apprécié, c’est qu’il ne regarde pas la montre : il prend vraiment le temps, sans stress. On a aussi beaucoup discuté, ce qui a rendu la séance naturelle. Je recommande à 100 % !' },
  { nom:'Angelique D.', note:5, type:'Pack grossesse + naissance', date:'il y a 9 mois', texte:'Nous avons eu 2 expériences extraordinaires : le shooting grossesse à Lyon et le shooting naissance. Photographe professionnel, à l’écoute, patient et de très bon conseils, même pour les personnes peu photogéniques. Merci encore pour ces moments partagés et ces magnifiques photos !' },
  { nom:'Emmanuelle B.', note:5, type:'Séance grossesse', date:'il y a un an', texte:'Nous avons réalisé une séance de shooting grossesse chez Matteo et nous sommes très satisfaits du résultat. Il a su nous mettre à l’aise, faire preuve de patience avec notre fils de 5 ans pour tirer le meilleur de nous-mêmes. Les photos sont de très belle qualité. Merci Matteo !' },
  { nom:'Mylène S.', note:5, type:'Pack grossesse + naissance', date:'il y a un an', texte:'Nous avons fait un shooting grossesse avec Matteo. Merci à lui d’avoir si bien capté ce moment de notre vie si cher à nos yeux ! Il a été à l’écoute de nos demandes et nous a mis en confiance. Il a aussi su nous proposer des idées qui nous ressemblent. Nous avons pris le pack grossesse et bébé et avons hâte de faire le second shooting. Nous le recommandons.' },
  { nom:'Nicolas C.', note:5, type:'Séance naissance', date:'il y a un an', texte:'Shooting pour notre petit garçon nouveau-né. Matteo a été professionnel, patient et à l’écoute de notre bébé. Nous avons adoré faire la séance avec lui et les photos sont magnifiques. Encore merci à lui !' },
  { nom:'Manon C.', note:5, type:'Séance photo', date:'il y a un an', texte:'Le studio est super sympa, Matteo met très à l’aise. Les photos sont magnifiques, merci encore pour ta patience et ton professionnalisme.' },
  { nom:'Marine', note:5, type:'Séance photo', date:'il y a un an', texte:'Nous avons passé un super moment ! Aucun stress niveau timing, Matteo est très patient ce qui permet de profiter vraiment de l’instant. Il nous a guidés tout au long de la séance, en prenant en compte nos envies. Les photos sont de très belle qualité, nous sommes très heureux d’avoir ces beaux souvenirs. Nous vous recommandons !' },
  { nom:'Joanna D.', note:5, type:'Séance naissance', date:'il y a un an', texte:'Nous avons réalisé un shooting de naissance pour notre fille, Matteo est top ! Patient, professionnel. Un décor sur mesure spécialement pour nous. Il avance au rythme de bébé et c’est très appréciable ! Résultat des photos ultra rapide ! Nous recommandons à 100 %.' },
  { nom:'Joséphine G.', note:5, type:'Pack grossesse + naissance', date:'il y a un an', texte:'Nos deux séances photos, grossesse puis naissance, se sont très bien déroulées. Matteo s’adapte au rythme du bébé. Il a su prendre en compte nos souhaits et nous avons désormais de très beaux souvenirs !' },
  { nom:'Giulia D.', note:5, type:'Séance grossesse', date:'il y a un an', texte:'Excellent photographe ! Mon époux et moi avons eu un shooting grossesse comme cadeau de mariage, les photos sont très belles. Matteo est très à l’écoute et sait très bien mettre en valeur les modèles. Nous reviendrons pour un shooting naissance car nous sommes très satisfaits !' },
  { nom:'Virginie V.', note:5, type:'Pack grossesse + naissance', date:'il y a un an', texte:'Pour des photos authentiques, très naturelles, et une séance sereine, c’est par ici. Nous avons fait une séance grossesse avec notre petite de 2 ans et une séance naissance, les photos sont sublimes. Avec Matteo, on est complètement serein, jamais bousculé : il prend le temps de décontracter tout le monde, petits et grands, avec une redoutable patience. Cadre joli et cocooning, retouches justes ce qu’il faut pour garder l’authenticité. Merci pour ces magnifiques souvenirs.' },
  { nom:'Sophie D.', note:5, type:'Séance naissance', date:'il y a un an', texte:'Photographe d’une patience inégalable ! Notre toute petite pleurait beaucoup, difficilement consolable, et pourtant on a de très belles photos ! Un cadre vraiment cocooning, tout est fait pour le bien-être du bébé. Nous recommandons sans hésiter.' },
  { nom:'Maxime A.', note:5, type:'Séance photo', date:'il y a un an', texte:'Nous avons passé un excellent moment avec Matteo. Les photos et décors sont tops. Nous avons été guidés tout le long de la séance pour réaliser toutes les photos que nous souhaitions faire.' },
  { nom:'Alexandra J.', note:5, type:'Séance photo', date:'il y a un an', texte:'Super séance photo ! Matteo est un photographe très pro qui guide parfaitement tout le long du shooting et qui met en confiance. Je ne peux que recommander !' },
  { nom:'Dorine N.', note:5, type:'Séance grossesse', date:'il y a un an', texte:'Shooting grossesse réalisé en famille avec notre fille de 2 ans ! Matteo a réussi à nous mettre à l’aise face à l’objectif et a fait preuve de patience avec notre fille. On recommande !' },
  { nom:'Gautier S.', note:5, type:'Séance grossesse', date:'il y a un an', texte:'Nous avons passé une excellente séance photo de grossesse avec notre fille de 2 ans et demi. Matteo s’est montré très attentionné. Les prises sont naturelles, efficaces, et le résultat est totalement à la hauteur de nos espérances. Nous y retournerons pour les photos de naissance !' },
  { nom:'Laurence', note:5, type:'Pack grossesse + naissance', date:'il y a un an', texte:'Très satisfaits de notre première séance photo grossesse, nous avons renouvelé l’expérience avec une séance naissance ! Matteo a su s’adapter à nos attentes. Disponible, arrangeant, à l’écoute, patient (surtout quand bébé a faim). On s’est senti à l’aise. Merci pour ces souvenirs immortalisés !' },
  { nom:'Jessica C.', note:5, type:'Séance naissance', date:'il y a un an', texte:'Endroit très cosy avec une décoration vraiment soignée. Mattéo nous a mis à l’aise et a vraiment œuvré pour que bébé se sente apaisé et profite, tout comme ses parents, de la séance photo. Encore merci !' },
  { nom:'Mathilde A.', note:5, type:'Séance naissance', date:'il y a un an', texte:'Très agréable séance photo avec Mattéo, dans un cadre apaisant, cocooning et propice à la mise en confiance. Mattéo propose en douceur, au rythme de bébé, différents décors, tenues et accessoires adorables. Les photos sont chaleureuses et vraiment superbes, je recommande vivement !' },
  { nom:'Démétrio F.', note:5, type:'Séance naissance', date:'il y a un an', texte:'Shooting naissance au top ! Merci pour cet agréable moment, photographe très professionnel, pragmatique, patient et à l’écoute, avec tout le matériel nécessaire. Merci pour le chaleureux accueil et la gentillesse.' }
];
const GLOGO='<svg class="rev-g" viewBox="0 0 48 48" aria-label="Avis Google"><path fill="#4285F4" d="M45.12 24.5c0-1.56-.14-3.06-.4-4.5H24v8.51h11.84c-.51 2.75-2.06 5.08-4.39 6.64v5.52h7.11c4.16-3.83 6.56-9.47 6.56-16.17z"/><path fill="#34A853" d="M24 46c5.94 0 10.92-1.97 14.56-5.33l-7.11-5.52c-1.97 1.32-4.49 2.1-7.45 2.1-5.73 0-10.58-3.87-12.31-9.07H4.34v5.7C7.96 41.07 15.4 46 24 46z"/><path fill="#FBBC05" d="M11.69 28.18C11.25 26.86 11 25.45 11 24s.25-2.86.69-4.18v-5.7H4.34A21.99 21.99 0 0 0 2 24c0 3.55.85 6.91 2.34 9.88l7.35-5.7z"/><path fill="#EA4335" d="M24 10.75c3.23 0 6.13 1.11 8.41 3.29l6.31-6.31C34.91 4.18 29.93 2 24 2 15.4 2 7.96 6.93 4.34 14.12l7.35 5.7c1.73-5.2 6.58-9.07 12.31-9.07z"/></svg>';
(function renderAvis(){
  const g=document.getElementById('revGrid'); if(!g) return;
  const card=a=>{
    const stars='★★★★★'.slice(0,a.note)+'☆☆☆☆☆'.slice(0,5-a.note);
    const initiale=(a.nom||'?').trim().charAt(0).toUpperCase();
    const meta=[a.type,a.date].filter(Boolean).join(' · ');
    const long=(a.texte||'').length>190;
    return '<article class="rev">'+
      '<div class="rev-head"><span class="ava">'+initiale+'</span>'+
        '<div class="who"><b>'+a.nom+'</b><span>'+meta+'</span></div>'+GLOGO+'</div>'+
      '<div class="stars">'+stars+'<span class="rate5">'+a.note+' sur 5</span></div>'+
      '<p'+(long?' class="clamp"':'')+'>'+a.texte+'</p>'+
      (long?'<button type="button" class="rev-more">Voir plus</button>':'')+
      '</article>';
  };
  // liste dupliquee : permet un defilement en boucle continue et sans coupure
  g.innerHTML=AVIS.map(card).join('')+AVIS.map(card).join('');
  // "Voir plus" : deplie ou replie le texte de l'avis
  g.addEventListener('click',e=>{
    const b=e.target.closest('.rev-more'); if(!b)return;
    const p=b.parentNode.querySelector('p');
    const replie=p.classList.toggle('clamp');
    b.textContent=replie?'Voir plus':'Voir moins';
  });
})();

/* =====================================================================
   3) PHOTOS
   PHOTOS_BEBE : colle ici les liens de tes photos de BÉBÉ / nouveau-né
   PHOTOS_GROSSESSE : tes photos de grossesse
   (un lien = juste l'identifiant Wix, comme dans les exemples)
   ===================================================================== */
/* GALERIE-BEBE:DEBUT */ /* Ces deux listes sont reecrites par le CRM. Ne pas modifier a la main. */
const PHOTOS_BEBE = [
  'images/apres.jpg',
  'images/apres2.jpg',
  'images/apres3.jpg',
  'images/g1.jpg',
  'images/g2.jpg',
  'images/g3.jpg',
  'images/g4.jpg',
  'images/g5.jpg',
  'images/g6.jpg',
  'images/g7.jpg',
  'images/g8.jpg',
  'images/g9.jpg',
  'images/g10.jpg',
  'images/g11.jpg',
  'images/g12.jpg',
  'images/naissance-lune-nuages.jpg',
  'images/naissance-jumeaux-panier.jpg',
  'images/naissance-doudou-ours.jpg',
  'images/naissance-silhouettes-parents.jpg',
  'images/bebe-panier-rotin.jpg',
  'images/naissance-mains-et-petit-pied.jpg',
];
/* GALERIE-BEBE:FIN */
/* GALERIE-GROSSESSE:DEBUT */
const PHOTOS_GROSSESSE = [
  'images/apres4.jpg',
  'images/w01.jpg',
  'images/w02.jpg',
  'images/w03.jpg',
  'images/w04.jpg',
  'images/w05.jpg',
  'images/w06.jpg',
  'images/w07.jpg',
  'images/w08.jpg',
  'images/w09.jpg',
  'images/w10.jpg',
  'images/w11.jpg',
  'images/w12.jpg',
  'images/w13.jpg',
  'images/w14.jpg',
  'images/w15.jpg',
  'images/w16.jpg',
  'images/w17.jpg',
  'images/w18.jpg',
  'images/grossesse-robe-tulle-rose.jpg',
  'images/grossesse-couple-salopette.jpg',
  'images/grossesse-mains-sur-le-ventre.jpg',
  'images/grossesse-couple-complice.jpg',
  'images/grossesse-canape-boheme.jpg',
  'images/grossesse-couple-ombre.jpg',
  'images/grossesse-couple-fauteuil.jpg',
  'images/grossesse-allongee-boheme.jpg',
];
/* GALERIE-GROSSESSE:FIN */
/* Toutes les photos sont desormais hebergees avec le site : plus aucune
   dependance a Wix. */
function srcOf(v){return v;}

/* Mélange bébé et grossesse en les répartissant uniformément */
function buildGallery(){
  const bebe=[...PHOTOS_BEBE], gross=[...PHOTOS_GROSSESSE];
  const out=[]; let bi=0,gi=0; const total=bebe.length+gross.length;
  for(let k=0;k<total;k++){
    if(gi<gross.length && (bi>=bebe.length || gi/Math.max(1,gross.length) <= bi/Math.max(1,bebe.length))) out.push(gross[gi++]);
    else out.push(bebe[bi++]);
  }
  return out;
}
let ALL=buildGallery();
const galleryEl=document.getElementById('masonry');

/* Galerie justifiée : rangées alignées, hauteur régulière, sans rognage.
   On n'affiche d'abord qu'un aperçu (mélange grossesse + naissance),
   le bouton "Voir plus de photos" charge le reste. */
const GAL_APERCU=10;
const galItems=[];
function addGalPhoto(id){
  const im=document.createElement('img');
  im.src=srcOf(id); im.loading='lazy'; im.alt='Photographie grossesse ou naissance, Mybabyshoot';
  im.addEventListener('click',()=>openLightbox(im.src));
  galleryEl.appendChild(im);
  const it={el:im,ar:1};
  const grab=()=>{ if(im.naturalWidth){ it.ar=im.naturalWidth/im.naturalHeight; layoutGallery(); } };
  // image deja en cache : on differe, sinon layoutGallery lit galItems avant sa creation (plantage du script)
  if(im.complete&&im.naturalWidth) setTimeout(grab,0); else im.addEventListener('load',grab);
  galItems.push(it);
}
const galMore=document.getElementById('galMore');

function construireGalerie(){
  ALL.slice(0,GAL_APERCU).forEach(addGalPhoto);
  if(galMore){
    if(ALL.length<=GAL_APERCU) galMore.parentNode.style.display='none';
    galMore.addEventListener('click',()=>{
      ALL.slice(GAL_APERCU).forEach(addGalPhoto);
      galMore.parentNode.style.display='none';
      layoutGallery();
    },{once:true});
  }
  layoutGallery();
}

/* Matt range ses photos depuis son CRM. On attend brievement sa reponse
   avant de dessiner, pour eviter que la galerie se reorganise sous les yeux
   du visiteur. Passe ce delai, on affiche l'ordre par defaut : la galerie
   ne doit jamais dependre d'un service distant pour s'afficher. */
(function chargerOrdreGalerie(){
  let fini=false;
  const dessiner=()=>{ if(fini) return; fini=true; construireGalerie(); };
  const secours=setTimeout(dessiner,1200);
  // CRM_API est declare plus bas dans ce fichier : on attend la fin de la
  // lecture du script avant d'y toucher, sinon tout le script s'arrete ici.
  setTimeout(()=>{
  fetch(CRM_API+'/mbs-galerie',{cache:'no-store'})
    .then(r=>r.json())
    .then(j=>{
      if(j&&j.ordre&&j.ordre.length){
        const masquees=new Set(j.masquees||[]);
        const connues=new Set(ALL);
        // on garde l'ordre de Matt, en ignorant les photos qui n'existent plus
        const choisi=j.ordre.filter(p=>connues.has(p)&&!masquees.has(p));
        /* Celles qu'il n'a pas encore classees se glissent entre les siennes,
           une toutes les trois : ajoutees a la fin, personne ne les verrait
           sans toucher "Voir plus de photos" (25/12/2026). */
        const neuves=ALL.filter(p=>!masquees.has(p)&&choisi.indexOf(p)<0);
        neuves.forEach((p,n)=>choisi.splice(Math.min(choisi.length,2+n*3),0,p));
        if(choisi.length) ALL=choisi;
      }
    })
    .catch(()=>{})
    .finally(()=>{ clearTimeout(secours); dessiner(); });
  },0);
})();
function rowH(){ const w=window.innerWidth; return w<560?170:w<980?210:250; }
function layoutGallery(){
  const W=galleryEl.clientWidth, GAP=10, H=rowH();
  let row=[],sum=0,avant=[],sommeAvant=0;
  function poser(r,h){ r.forEach(it=>{ it.el.style.height=h+'px'; it.el.style.width=(it.ar*h)+'px'; }); }
  function flush(last){
    if(!row.length) return;
    let h=(W-(row.length-1)*GAP)/sum;
    if(last && h>H*1.35){
      /* Une ou deux photos seules en bas : elles rejoignent la rangee du
         dessus, si elle ne devient pas trop basse (25/12/2026). */
      const tout=avant.concat(row),h2=(W-(tout.length-1)*GAP)/(sum+sommeAvant);
      if(avant.length && h2>=H*.6){ poser(tout,h2); return; }
      h=H;
    }
    poser(row,h);
    avant=row;sommeAvant=sum;row=[];sum=0;
  }
  galItems.forEach(it=>{
    row.push(it); sum+=it.ar;
    const gaps=(row.length-1)*GAP;
    if(sum*H+gaps>=W) flush(false);
  });
  flush(true);
}
let galTimer; window.addEventListener('resize',()=>{clearTimeout(galTimer);galTimer=setTimeout(layoutGallery,150);});
layoutGallery();

/* Bento du hero : tes vraies photos (naissance, grossesse, bébé) */
const heroBento=['images/apres.jpg','images/apres4.jpg','images/bento-famille.jpg'];
['bento1','bento2','bento3'].forEach((bid,i)=>{document.getElementById(bid).src=srcOf(heroBento[i]);});

const lightbox=document.getElementById('lightbox');
function openLightbox(src){lightbox.querySelector('img').src=src;lightbox.classList.add('show');}
lightbox.addEventListener('click',()=>lightbox.classList.remove('show'));

/* =====================================================================
   3b) AVANT / APRES
   Une photo = une ligne. "id" est le debut du nom de ses fichiers, dans
   images/retouches/ :
     id-avant.webp        id-apres.webp         la photo (telephone)
     id-avant-grand.webp  id-apres-grand.webp   la meme, pour un grand ecran
     id-avant-pres.webp   id-apres-pres.webp    le gros plan
     id-vignette.webp                           la petite image, en dessous
   "l" et "h" : la photo en largeur (3/2) ou en hauteur (2/3).
   "pres" : largeur / hauteur du gros plan.
   ===================================================================== */
const COMPAROS = [
  { id:'robe',    sens:'l', pres:2800/2150, nom:'Grossesse', mot:'Le trépied, les accessoires et les plis du fond ont disparu. La lumière est plus claire, la peau plus lumineuse.' },
  { id:'pyjama',  sens:'h', pres:5/6,       nom:'Naissance', mot:'Le coussin est devenu un fond uni, la lumière et le teint sont plus chauds.' },
  { id:'voile',   sens:'l', pres:2800/2150, nom:'En couple', mot:'Le matériel à droite a disparu, et le voile traverse maintenant toute la photo.' },
  { id:'berceau', sens:'h', pres:5/6,       nom:'Naissance', mot:'Le bout de tapis clair en bas a disparu, les couleurs sont plus profondes.' },
  { id:'nuage',   sens:'h', pres:5/6,       nom:'Bébé',      mot:'Le reflet bleu est corrigé, et le sol ne se voit plus dans les coins.' },
];
(function comparo(){
  const scene=document.getElementById('baScene'); if(!scene||!COMPAROS.length) return;
  const tabs=document.getElementById('baTabs'),mot=document.getElementById('baMot'),vue=document.getElementById('baVue'),
        cadres=[...scene.querySelectorAll('.ba')].map((el,k)=>({el,pres:k===1,imgs:[...el.querySelectorAll('img')],
          dessus:el.querySelector('.ba-dessus'),handle:el.querySelector('.handle')}));
  const calme=window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches;
  let i=0,pct=50,anim=0,tour=0,touche=false;
  const visible=c=>c.el.offsetWidth>0;
  tabs.innerHTML=COMPAROS.map((c,k)=>'<button type="button" class="ba-tab" data-i="'+k+'"><i><img src="images/retouches/'+c.id+'-vignette.webp" width="208" height="208" alt="" loading="lazy"></i>'+c.nom+'</button>').join('');

  /* La photo couvre son cadre. Si elle est plus large que lui (telephone),
     elle glisse avec la tirette : on la voit en grand, et en entier. */
  function mesurer(){
    const c=COMPAROS[i];
    cadres.forEach(k=>{
      if(!visible(k)) return;
      const w=k.el.clientWidth,h=k.el.clientHeight,r=k.pres?c.pres:(c.sens==='l'?3/2:2/3);
      const L=Math.max(w,h*r),H=L/r; k.reste=L-w; k.haut=(H-h)*(k.pres?.3:.5);
      k.imgs.forEach(im=>{im.style.width=L+'px';im.style.height=H+'px';});
    });
    set(pct);
  }
  function set(p){
    pct=Math.max(0,Math.min(100,p));
    cadres.forEach(k=>{
      if(!visible(k)) return;
      k.dessus.style.clipPath='inset(0 '+(100-pct)+'% 0 0)'; k.handle.style.left=pct+'%';
      const t='translate('+(-k.reste*pct/100)+'px,'+(-k.haut)+'px)'; k.imgs.forEach(im=>im.style.transform=t);
    });
    scene.classList.toggle('tout-apres',pct<14); scene.classList.toggle('tout-avant',pct>86);
    cadres[0].el.setAttribute('aria-valuenow',Math.round(pct));
  }
  /* La tirette va d'un point a l'autre, en douceur : [position, duree], ... */
  function glisser(etapes){
    cancelAnimationFrame(anim); if(calme){ set(etapes[etapes.length-1][0]); return; }
    let n=0,de=pct,t0=0;
    (function pas(t){
      if(!t0) t0=t; const [but,ms]=etapes[n],x=Math.min(1,(t-t0)/ms),e=x<.5?2*x*x:1-Math.pow(-2*x+2,2)/2;
      set(de+(but-de)*e);
      if(x<1) anim=requestAnimationFrame(pas);
      else if(++n<etapes.length){ de=but; t0=0; anim=requestAnimationFrame(pas); }
    })(performance.now());
  }
  /* Les fichiers utiles seulement : ce qui est a l'ecran, a la bonne taille. */
  function charger(){
    const c=COMPAROS[i],moi=++tour,dpr=Math.min(2,window.devicePixelRatio||1),att=[];
    cadres.forEach(k=>{
      if(!visible(k)) return;
      const large=Math.max(k.el.clientWidth,k.el.clientHeight*(c.sens==='l'?3/2:2/3))*dpr;
      const fin=k.pres?'-pres':(large>(c.sens==='l'?1400:900)*1.12?'-grand':'');
      k.imgs.forEach(im=>{
        const src='images/retouches/'+c.id+'-'+im.dataset.ba+fin+'.webp'; if(im.getAttribute('src')===src) return;
        const n=new Image(); n.src=src; att.push(n.decode().catch(()=>{}).then(()=>{ if(moi===tour) im.src=src; }));
      });
    });
    return Promise.all(att).then(()=>moi===tour);
  }
  function montrer(k,arrivee){
    i=k; const c=COMPAROS[i];
    tabs.querySelectorAll('.ba-tab').forEach((b,n)=>{b.classList.toggle('active',n===i);b.setAttribute('aria-pressed',n===i);});
    mot.innerHTML='<b>'+c.nom+'.</b> '+c.mot;
    scene.classList.remove('prete'); scene.classList.toggle('paysage',c.sens==='l'); scene.classList.toggle('portrait',c.sens==='h');
    return charger().then(ok=>{ if(!ok) return; mesurer(); scene.classList.add('prete'); if(arrivee){ set(100); glisser([[100,250],[50,1100]]); } });
  }
  function cadrer(pres){
    scene.classList.toggle('de-pres',pres);
    vue.querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',(b.dataset.vue==='pres')===pres));
    scene.classList.remove('prete'); charger().then(ok=>{ if(ok){ mesurer(); scene.classList.add('prete'); } });
  }
  tabs.addEventListener('click',e=>{const b=e.target.closest('.ba-tab'); if(!b) return;
    if(+b.dataset.i!==i){ touche=true; montrer(+b.dataset.i,true); }
    /* Sur telephone la photo peut etre plus haute que l'ecran : on y remonte. */
    const y=scene.getBoundingClientRect().top-78; if(y<-30) window.scrollBy({top:y,behavior:calme?'auto':'smooth'}); });
  vue.addEventListener('click',e=>{const b=e.target.closest('button'); if(b){ touche=true; cadrer(b.dataset.vue==='pres'); }});

  /* A la souris, la tirette vient sous le pointeur. Au doigt, elle suit le
     geste d'ou qu'il parte, et descendre dans la page ne la bouge pas. */
  cadres.forEach(k=>{
    let g=null; const en=x=>{const r=k.el.getBoundingClientRect();return (x-r.left)/r.width*100;};
    k.el.addEventListener('pointerdown',e=>{
      if(e.button) return; touche=true; cancelAnimationFrame(anim);
      g={x:e.clientX,p:pct,doigt:e.pointerType!=='mouse',bouge:false};
      try{k.el.setPointerCapture(e.pointerId);}catch(x){}
      if(!g.doigt) set(en(e.clientX));
    });
    k.el.addEventListener('pointermove',e=>{
      if(!g) return; const dx=e.clientX-g.x; if(Math.abs(dx)>4) g.bouge=true;
      if(!g.doigt) set(en(e.clientX)); else if(g.bouge) set(g.p+dx/k.el.clientWidth*100);
    });
    k.el.addEventListener('pointerup',e=>{ if(g&&g.doigt&&!g.bouge) glisser([[en(e.clientX),380]]); g=null; });
    k.el.addEventListener('pointercancel',()=>{g=null;});
  });
  cadres[0].el.addEventListener('keydown',e=>{
    const d={ArrowLeft:-5,ArrowDown:-5,ArrowRight:5,ArrowUp:5}[e.key]; if(d===undefined&&e.key!=='Home'&&e.key!=='End') return;
    e.preventDefault(); touche=true; cancelAnimationFrame(anim); set(e.key==='Home'?0:e.key==='End'?100:pct+d);
  });
  let attente; window.addEventListener('resize',()=>{clearTimeout(attente);attente=setTimeout(()=>charger().then(ok=>{if(ok)mesurer();}),120);});

  /* Rien ne se telecharge avant d'approcher de la section ; la premiere fois
     qu'on la voit, la tirette montre d'elle-meme qu'elle bouge. */
  if(!('IntersectionObserver' in window)){ montrer(0); return; }
  const pret=new Promise(f=>{ new IntersectionObserver((es,o)=>{ if(es.some(e=>e.isIntersecting)){ o.disconnect(); f(montrer(0)); } },{rootMargin:'900px 0px'}).observe(scene); });
  new IntersectionObserver((es,o)=>{ if(es.some(e=>e.isIntersecting)){ o.disconnect(); pret.then(()=>{ if(!touche) glisser([[50,200],[82,900],[20,1300],[50,900]]); }); } },{threshold:.55}).observe(scene);
})();

/* =====================================================================
   4) Configurateur
   ===================================================================== */
const state={section:'simple',type:'grossesse',gamme:GAMMES.simple[0].id,photos:0,album:false,tirages:{},
  /* Le papier des tirages (18/12/2026) : 'satin' ou 'brillant', au meme prix. */
  finition:'satin',
  /* Le pack n'a pas une formule mais deux, une par seance. */
  duo:{grossesse:'confort',naissance:'confort'},
  ext:false,extLabel:'',extKm:0,extFrais:0};
function euro(n){return n.toLocaleString('fr-FR')+' €';}
/* La formule d'une seance simple. Le pack n'en a pas une seule : il a
   state.duo, une formule par seance. */
function currentGamme(){ return state.section==='mini' ? GAMMES.mini[0] : gammeSimple(state.gamme); }
/* Le prix de la seance ou du pack, avant les options. */
function prixBase(){
  return state.section==='duo'
    ? prixPaireDuo(state.duo.grossesse,state.duo.naissance).prix
    : state.section==='mini' ? currentGamme().prix : prixFormule(state.gamme,state.type);
}
function bookingType(){return state.section==='duo'?'duo':state.type;}
/* Le mot de la seance, pour "Seance @T en studio". */
/* "famille" : revenue pour Noel 2026 (bouton visible pendant l'offre), et
   pour les bons cadeaux offerts a quelqu'un qui n'attend pas d'enfant. */
/* NAISSANCE ET BEBE NE FONT PLUS QU'UNE SEANCE (Matt, 29/12/2026 : « les gens comprendront qu'ils peuvent venir avec un
   bébé de 15 jours autant qu'un bébé de 1 an »), au tarif naissance. Le type « bebe » reste connu : les bons, les codes
   et les liens deja envoyes gardent leur nom et leur prix. */
const MOT_SEANCE = { grossesse:'grossesse', naissance:'naissance / bébé', bebe:'bébé', famille:'famille' };
function motSeance(t){ return MOT_SEANCE[t||state.type] || 'grossesse'; }
/* Sous "Seance ... en studio" : le creneau de 4 h reserve, et la duree
   reelle donnee par Matt (02/11/2026) : grossesse environ 1 h 30,
   naissance 2 h a 2 h 30. Pas de duree inventee pour bebe et famille. */
const DUREE_SEANCE = { grossesse:'séance d\'environ 1 h 30', naissance:'séance de 2 h à 2 h 30 pour un nouveau-né' };
function dureeInc(t){
  const d = DUREE_SEANCE[t||state.type];
  return '<span class="inc-sous">Créneau de 4 h rien que pour vous'+(d?' ('+d+')':'')+'</span>';
}
function resolveInc(i){ return i.replace('@T', motSeance()).replace('@D', dureeInc()); }
/* Les 100 euros de Noel d'une seance unique (le pack a les siens). */
function remiseNoelSeance(){ return (state.section==='simple' && offreNoelActive()) ? REMISE_NOEL.montant : 0; }
function total(){return prixBase()-remiseNoelSeance()+state.photos*PRIX.photoSupp+(state.album?PRIX.album:0)+(state.coffret&&PRIX.coffret?PRIX.coffret:0)+tiragesDetail().total+(state.ext?state.extFrais:0);}
const totalEl=document.getElementById('totalVal');

/* ---------------------------------------------------------------
   Disponibilite reelle : prochaine date libre, et alerte de rareté
   UNIQUEMENT quand elle est vraie (jamais de faux compte a rebours).
   --------------------------------------------------------------- */
const MOIS_FR=['janvier','février','mars','avril','mai','juin','juillet','août','septembre','octobre','novembre','décembre'];
const JOURS_FR=['dimanche','lundi','mardi','mercredi','jeudi','vendredi','samedi'];
const SEUIL_RARETE=12; // en dessous, on signale qu'il reste peu de place ce mois-la

function dateLongue(iso){
  const p=String(iso).split('-').map(Number);
  const d=new Date(Date.UTC(p[0],p[1]-1,p[2]));
  return JOURS_FR[d.getUTCDay()]+' '+p[2]+' '+MOIS_FR[p[1]-1];
}
async function chargerDispoNote(){
  const box=document.getElementById('dispoNote');
  if(!box) return;
  try{
    const r=await fetch(CRM_API+'/mbs-availability',{cache:'no-store'});
    const j=await r.json();
    const days=(j&&j.days)||[];
    if(!days.length){
      box.innerHTML='<span class="dispo-ic">•</span> Plus de créneau en ligne pour le moment. Appelez-moi au 06 47 76 54 17.';
      box.className='dispo-note show';
      return;
    }
    const prochaine=days[0];
    // nombre de creneaux restants sur le mois de la prochaine date
    const mois=prochaine.date.slice(0,7);
    const restants=days.filter(d=>d.date.slice(0,7)===mois).reduce((n,d)=>n+d.slots.length,0);
    const nomMois=MOIS_FR[Number(mois.slice(5,7))-1];
    let txt='<b>Prochaine disponibilité : '+dateLongue(prochaine.date)+'</b>';
    if(restants<=SEUIL_RARETE){
      txt+=' <span class="dispo-rare">Plus que '+restants+' créneau'+(restants>1?'x':'')+' en '+nomMois+'.</span>';
    }
    box.innerHTML='<span class="dispo-ic">•</span> '+txt;
    box.className='dispo-note show';
  }catch(e){ /* silencieux : on n'affiche rien plutot qu'une info fausse */ }
}

/* L'encart "vous pensez aussi faire la naissance ?". Il est commente dans
   index.html depuis le 15/08/2026 ; renderDuoNudge se tait tout seul tant
   que le conteneur n'existe pas, et il suffit de retablir la ligne pour le
   remettre. L'economie affichee est TOUJOURS calculee, jamais inventee. */
function renderDuoNudge(){
  const box=document.getElementById('duoNudge');
  if(!box) return;
  /* Le pack ne concerne que la grossesse et la naissance : le proposer sur
     une seance bebe n'aurait aucun sens. */
  if(state.section==='duo' || (state.type!=='grossesse' && state.type!=='naissance')){
    box.innerHTML=''; box.classList.remove('show'); return;
  }
  /* On propose la meme formule des deux cotes : c'est celle qu'elle vient
     de choisir, et elle pourra changer chaque colonne ensuite. */
  const g=currentGamme();
  const p=prixPaireDuo(g.id,g.id);
  const autre=state.type==='naissance'?'grossesse':'naissance';
  box.innerHTML='<div class="duo-in">'
    +'<div class="duo-txt"><b>Vous pensez aussi faire la '+autre+' ?</b>'
    +'<span>Les 2 séances en '+g.nom+' : '+euro(p.prix)+' au lieu de '+euro(p.plein)
    +', soit <b class="duo-eco">'+euro(p.remise)+' d\'économie</b>. '
    +'Vous choisissez ensuite votre formule pour chaque séance.</span></div>'
    +'<button type="button" class="btn btn-ghost" id="duoGo">Voir le pack 2 séances</button></div>';
  box.classList.add('show');
  const b=document.getElementById('duoGo');
  if(b) b.addEventListener('click',()=>{
    state.section='duo'; state.duo.grossesse=g.id; state.duo.naissance=g.id; render();
    document.getElementById('gammes').scrollIntoView({behavior:'smooth',block:'center'});
  });
}

/* LA LISTE DES FORMULES (choix de Matt, 25/12/2026, parmi quatre presentations) : trois lignes, celle qu'on choisit
   s'ouvre et montre ce qu'elle comprend. Le pack suit le meme dessin, une liste par seance.
   Les vignettes (images/formules, 240 x 300, une quinzaine de Ko) sont tirees des photos du site : `une` = la photo de
   chaque formule, `bande` = les cinq photos de la formule ouverte. */
const VIGNETTES = {
  grossesse:{ une:{minishoot:'w07',confort:'apres4',prestige:'w11'}, bande:['w07','apres4','w09','w15','w14','w12'] },
  naissance:{ une:{minishoot:'g8',confort:'g11',prestige:'g7'}, bande:['apres','g3','g8','g9','g11','g6'] },
  bebe:{ une:{minishoot:'g3',confort:'g9',prestige:'g6'}, bande:['g3','g9','g6','apres3','g4','g2'] }
};
VIGNETTES.famille=VIGNETTES.naissance;
/* Ce que chaque seance comprend, quelle que soit la formule (ses mots, 25/12/2026). */
const COMPRIS = {
  grossesse:['<b>Séance guidée</b>, pose après pose','<b>Tenues, robes, kimonos, voilages</b> disponibles au studio, sans supplément'],
  naissance:['<b>Plusieurs décors</b> installés pendant la séance','<b>Les parents participent</b>, et les aînés aussi s\'il y en a']
};
COMPRIS.bebe=COMPRIS.naissance; COMPRIS.famille=COMPRIS.naissance;
const FO_OUI='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5l4.6 4.6L19 7.6"/></svg>', FO_NON='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 12h12"/></svg>';
const insec=t=>t.replace(/ (€|h\b)/g,'\u00a0$1');
function foPhoto(n,cl){ return '<img src="images/formules/'+n+'.jpg" alt="" width="240" height="300" loading="lazy" decoding="async"'+(cl?' class="'+cl+'"':'')+'>'; }
/* Le prix d'une formule, prix habituel barre pendant l'offre de Noel. */
function foPrix(g,type){
  const noel=g.id!=='mini' && offreNoelActive(), prix=g.id==='mini'?g.prix:prixFormule(g.id,type);
  return (noel?'<s>'+insec(euro(prix))+'</s> ':'')+insec(euro(noel?prix-REMISE_NOEL.montant:prix));
}
function foLigne(oui,t){ return '<span class="fo-l'+(oui?'':' non')+'">'+(oui?FO_OUI:FO_NON)+'<span>'+t+'</span></span>'; }
function foRetouches(g){ return g.retouchees ? '<b>'+g.retouchees+' photos retouchées</b>, que vous choisissez' : '<b>Toutes les plus belles photos retouchées</b>, sans limite'; }
function foBrutes(g){ return g.sansBrutes ? foLigne(false,'Photos brutes non comprises, offertes à partir de la formule Confort') : foLigne(true,'<b>Toutes les photos brutes</b>, à récupérer le jour même, sans retouche'); }
function foTete(g,type,choisie){
  const etiq=g.populaire?'Le + choisi':(g.tag||''), court=g.retouchees?g.retouchees+' photos retouchées':'Retouches sans limite';
  return '<span class="fo-h">'+foPhoto((VIGNETTES[type]||VIGNETTES.grossesse).une[g.id]||'w07','fo-i')
    +'<span class="fo-n"><b>'+g.nom+'</b><small>'+(choisie&&etiq?etiq:court)+'</small></span>'
    +'<span class="fo-p"><b>'+foPrix(g,type)+'</b>'+(!choisie&&etiq?'<small>'+etiq+'</small>':'')+'</span></span>';
}

/* Le pack : une liste par seance, puis l'addition et la remise. */
function duoHtml(){
  const p=prixPaireDuo(state.duo.grossesse,state.duo.naissance);
  return '<div class="duo-wrap">'
    +DUO.seances.map((s,k)=>
      '<div class="duo-col" role="radiogroup" aria-label="'+s.titre+'"><div class="duo-col-h"><i>'+(k+1)+'</i><span><b>'+s.titre+'</b><small>'+s.sous+'</small></span></div>'
      +GAMMES.simple.map(g=>{
        const on=state.duo[s.cle]===g.id;
        return '<button type="button" class="fo fo-duo'+(on?' on':'')+'" role="radio" aria-checked="'+on+'" data-duo="'+s.cle+'" data-duo-gamme="'+g.id+'">'
          +foTete(g,s.cle,on)
          +(on?'<span class="fo-d">'+foLigne(true,foRetouches(g))+foBrutes(g)+COMPRIS[s.cle].map(t=>foLigne(true,t)).join('')+'</span>':'')+'</button>';
      }).join('')+'</div>').join('')
    +'</div>'
    +'<p class="duo-gal"><b>La séance naissance se programme plus tard</b> : vous réservez '
    +'aujourd\'hui la date de la grossesse, et nous fixons la seconde dès l\'arrivée de bébé.</p>'
    +'<div class="duo-sum">'
      +'<span class="duo-sum-l">Les 2 séances séparément<b>'+euro(p.plein)+'</b></span>'
      +(p.noel
        ? '<span class="duo-sum-r">Prix de Noël, 100 € de moins par séance<b>-'+euro(p.remise)+'</b></span>'
        : '<span class="duo-sum-r">Remise pack duo<b>-'+euro(p.remise)+'</b></span>')
      +'<span class="duo-sum-t">Votre pack<b>'+euro(p.prix)+'</b></span>'
    +'</div>';
}

function renderGammes(){
  const sec=state.section;
  const box=document.getElementById('gammes');
  if(sec==='duo'){ box.innerHTML=duoHtml(); return; }
  /* GAMMES.mini (le mini-shoot special Noel a 97 euros) est en sommeil : voir offreMiniActive. */
  const liste=(offreMiniActive()?GAMMES.mini:[]).concat(GAMMES.simple), V=VIGNETTES[state.type]||VIGNETTES.grossesse;
  const duree=DUREE_SEANCE[state.type];
  box.innerHTML=(AGES[state.type]?'<p class="fo-age">'+AGES[state.type]+'</p>':'')+'<div class="fo-liste" role="radiogroup" aria-label="Votre formule">'+liste.map(g=>{
    const on=sec==='mini'?g.id==='mini':state.gamme===g.id;
    const prix=g.id==='mini'?g.prix:prixFormule(g.id,state.type)-(offreNoelActive()?REMISE_NOEL.montant:0);
    return '<button type="button" class="fo'+(on?' on':'')+'" role="radio" aria-checked="'+on+'" data-gamme="'+g.id+'">'+foTete(g,state.type,on)
      +(on?'<span class="fo-d"><span class="fo-f">'+V.bande.filter(n=>n!==V.une[g.id]).slice(0,5).map(n=>foPhoto(n)).join('')
          +(g.retouchees>5?'<em>+ '+(g.retouchees-5)+'</em>':g.retouchees?'':'<em>toutes</em>')+'</span>'
          +foLigne(true,foRetouches(g))+foBrutes(g)+(COMPRIS[state.type]||COMPRIS.grossesse).map(t=>foLigne(true,t)).join('')
          +(g.id==='mini'?'':'<span class="fo-3x">En 3 fois sans frais : '+insec(mensualite3(prix))+' par mois</span>')+'</span>':'')
      +'</button>';
  }).join('')+'</div>'
  +'<p class="fo-commun"><b>Dans les trois formules :</b> séance '+motSeance()+' en studio, créneau de 4\u00a0h rien que pour vous'+(duree?' ('+insec(duree).replace(/h (\d)/g,'h\u00a0$1')+')':'')+'.</p>'
  +(sec==='mini'&&state.type==='naissance'?'<p class="mini-note">'+NOTE_MINI_NAISSANCE+'</p>':'');
}
/* Les supplements, dits a cote des prix (25/12/2026) : les jumeaux seulement pour une naissance, un bebe ou un pack ;
   le dimanche « à partir de janvier » tant qu'il reste un dimanche de decembre sans supplement. */
function texteSupplements(){
  if(!SUPPLEMENTS_EN_LIGNE || state.section==='mini') return '';
  const jum=JUMEAUX.types.indexOf(bookingType())>=0;
  return (jum?'Pour des jumeaux : <b>+ '+JUMEAUX.supplement+'\u00a0€</b>. ':'')
    +'Le dimanche'+(dimanchesAVenir().length?', à partir de janvier':'')+' : <b>+ '+DIMANCHES.supplement+'\u00a0€</b>.';
}
function render(){
  renderGammes();
  const gs=document.getElementById('gammesSup'); if(gs) gs.innerHTML=texteSupplements();
  renderDuoNudge();
  if(typeof majAnnonceDuo==='function') majAnnonceDuo();
  const modeActif=(state.section==='simple'||state.section==='mini')?(state.type==='bebe'?'naissance':state.type):state.section;
  document.querySelectorAll('#typeSeg .seg-btn').forEach(b=>b.classList.toggle('active',b.dataset.mode===modeActif));
  /* "Prochaine disponibilite : 3 novembre" n'a pas de sens pour une offre
     qui ne vaut qu'en decembre : on la tait le temps de l'offre. */
  const dn=document.getElementById('dispoNote');
  if(dn) dn.style.display=state.section==='mini'?'none':'';
  const album=document.getElementById('optAlbum');
  if(album) album.classList.toggle('active',state.album);
  const coffret=document.getElementById('optCoffret');
  if(coffret){
    coffret.classList.toggle('active',!!(state.coffret&&PRIX.coffret));
    coffret.classList.toggle('opt-bientot',!PRIX.coffret);
    const cp=document.getElementById('coffretPrix'); if(cp) cp.textContent=PRIX.coffret?'+'+PRIX.coffret+' €':'Bientôt';
  }
  document.getElementById('photoVal').textContent=state.photos;
  document.querySelectorAll('[data-tir-val]').forEach(el=>{el.textContent=state.tirages[el.dataset.tirVal]||0;});
  /* Les lignes des tailles commandees s'allument ; le papier choisi est coche. */
  const tirB=document.getElementById('tirBloc'); if(tirB) tirB.classList.toggle('tir-vide',!Object.values(state.tirages).some(n=>n>0));
  document.querySelectorAll('[data-tir-val]').forEach(el=>{const l=el.closest('.tir-l'); if(l) l.classList.toggle('on',(state.tirages[el.dataset.tirVal]||0)>0);});
  document.querySelectorAll('[data-papier]').forEach(b=>{const on=b.dataset.papier===state.finition; b.classList.toggle('on',on); b.setAttribute('aria-checked',on);});
  const L=[];
  if(state.section==='duo'){
    /* Le pack se lit ligne par ligne : chaque seance avec SA formule, puis
       la remise en negatif. Un seul montant global cacherait ce qu'elle a
       choisi pour chacune des deux. */
    const p=prixPaireDuo(state.duo.grossesse,state.duo.naissance);
    DUO.seances.forEach(s=>{
      const gs=gammeSimple(state.duo[s.cle]);
      L.push({n:gs.nom+' . '+(s.cle==='grossesse'?'Grossesse':'Naissance'),
              s:retouchesTexte(gs)+(gs.sansBrutes?', sans les photos brutes':' + toutes les brutes'),p:prixFormule(gs.id,s.cle)});
    });
    if(p.noel){
      L.push({n:'Prix de Noël',s:'100 € de moins sur chaque séance',p:-p.remise});
    }else L.push({n:'Remise pack duo',
            s:'Sur le total des 2 séances',p:-p.remise});
  }else{
    const g=currentGamme();
    const titreSeance = motSeance().charAt(0).toUpperCase()+motSeance().slice(1);
    L.push({n:g.nom+' . '+titreSeance,s:resolveInc(g.inclus[0].replace('@D','')),p:state.section==='mini'?g.prix:prixFormule(g.id,state.type)});
    if(remiseNoelSeance()) L.push({n:'Prix de Noël',s:'100 € de moins sur votre séance',p:-remiseNoelSeance()});
  }
  if(state.photos>0)L.push({n:state.photos+' photo'+(state.photos>1?'s':'')+' supplémentaire'+(state.photos>1?'s':''),s:euro(PRIX.photoSupp)+' la photo',p:state.photos*PRIX.photoSupp});
  if(state.album)L.push({n:'Album photo imprimé',s:'25 à 50 photos, choisies dans votre galerie',p:PRIX.album});
  if(state.coffret&&PRIX.coffret)L.push({n:'Coffret en bois',s:'15 photos 13 × 18, choisies dans votre galerie',p:PRIX.coffret});
  tiragesDetail().lignes.forEach(l=>L.push(l));
  if(state.ext&&state.extLabel){
    L.push({n:'Séance en extérieur',
            s:state.extFrais?state.extLabel+' . '+state.extKm+' km':state.extLabel+' . déplacement offert',
            p:state.extFrais});
  }
  majBlocExterieur();
  document.getElementById('devisLines').innerHTML=L.map(l=>'<div class="dline"><span class="dn">'+l.n+'<span class="dsub">'+l.s+'</span></span><span class="dp">'+euro(l.p)+'</span></div>').join('');
  const t=total();
  totalEl.textContent=euro(t);
  totalEl.classList.add('pulse');setTimeout(()=>totalEl.classList.remove('pulse'),250);
  const acompte=acomptePour(t);
  document.getElementById('acompteVal').textContent=euro(acompte);
  const t3=document.getElementById('troisFois');
  if(t3){
    // rien a etaler si l'acompte couvre deja tout
    t3.innerHTML = acompte<t
      ? '<button type="button" id="go3x" class="tf"><span class="tf-p">3x</span>'
        +'<span class="tf-t"><b>ou '+mensualite3(t)+' par mois</b>Payez en 3 fois sans frais, sans attendre le jour J</span>'
        +'<span class="tf-fl">&rsaquo;</span></button>'
      : '';
    const b3=document.getElementById('go3x');
    if(b3) b3.addEventListener('click',()=>{ paiementVoulu='integral'; openBooking(false); });
  }
  const eN=document.getElementById('ecoNormal'),eS=document.getElementById('ecoSave');
  if(eN)eN.classList.remove('show'); if(eS)eS.classList.remove('show');
  const mp=document.getElementById('mctaPrice');
  if(mp)mp.innerHTML=euro(t)+'<span>séance sur mesure</span>';
  majPrepare();
}
/* ---------------------------------------------------------------
   Seance en exterieur : proposee pour la grossesse (le studio reste
   indispensable pour les nouveau-nes). L'adresse est choisie dans une
   liste de suggestions, puis le serveur calcule les frais reels.
   --------------------------------------------------------------- */
const extBloc=document.getElementById('extBloc');
const extToggle=document.getElementById('extToggle');
const extBody=document.getElementById('extBody');
const extAdresse=document.getElementById('extAdresse');
const extSugg=document.getElementById('extSugg');
const extMsg=document.getElementById('extMsg');

function extPossible(){ return state.section==='simple' && state.type==='grossesse'; }

function majBlocExterieur(){
  if(!extBloc) return;
  const ok=extPossible();
  extBloc.hidden=!ok;
  if(!ok && state.ext){ state.ext=false; extToggle.setAttribute('aria-pressed','false'); extBody.hidden=true; }
  extBloc.classList.toggle('on',state.ext);
}

function extMessage(txt,type){
  if(!extMsg) return;
  extMsg.textContent=txt;
  extMsg.className='ext-msg'+(type?' '+type:'');
}

if(extToggle){
  extToggle.addEventListener('click',()=>{
    state.ext=!state.ext;
    extToggle.setAttribute('aria-pressed',state.ext?'true':'false');
    extBody.hidden=!state.ext;
    if(!state.ext){ state.extLabel=''; state.extKm=0; state.extFrais=0; }
    else if(!state.extLabel) extMessage('Déplacement offert dans un rayon de 20 km autour du studio.');
    render();
    if(state.ext) setTimeout(()=>extAdresse.focus(),80);
  });
}

/* Suggestions d'adresses : API officielle, gratuite, sans compte. */
let extTimer=null;
if(extAdresse){
  extAdresse.addEventListener('input',()=>{
    state.extLabel=''; state.extKm=0; state.extFrais=0; render();
    clearTimeout(extTimer);
    const q=extAdresse.value.trim();
    if(q.length<3){ extSugg.hidden=true; return; }
    extTimer=setTimeout(()=>proposerAdresses(q),260);
  });
  extAdresse.addEventListener('blur',()=>setTimeout(()=>{extSugg.hidden=true;},180));
}

async function proposerAdresses(q){
  try{
    const r=await fetch('https://api-adresse.data.gouv.fr/search/?limit=5&lat=45.723&lon=4.8038&q='+encodeURIComponent(q));
    const j=await r.json();
    const l=(j.features||[]).map(f=>f.properties.label);
    if(!l.length){ extSugg.hidden=true; return; }
    extSugg.innerHTML=l.map(x=>'<button type="button" data-a="'+esc(x)+'">'+esc(x)+'</button>').join('');
    extSugg.hidden=false;
    extSugg.querySelectorAll('button').forEach(b=>b.addEventListener('click',()=>{
      extAdresse.value=b.dataset.a; extSugg.hidden=true; calculerFrais(b.dataset.a);
    }));
  }catch(e){ extSugg.hidden=true; }
}

async function calculerFrais(adresse){
  extMessage('Calcul du déplacement...');
  try{
    const r=await fetch(CRM_API+'/mbs-deplacement',{method:'POST',headers:{'Content-Type':'application/json'},
      body:JSON.stringify({adresse})});
    const j=await r.json();
    if(!j||!j.valide){
      state.extLabel=''; state.extKm=0; state.extFrais=0; render();
      extMessage((j&&j.message)||"Adresse non reconnue.", 'err');
      return;
    }
    state.extLabel=j.label; state.extKm=j.km; state.extFrais=j.frais;
    render();
    extMessage(j.offert
      ? 'Déplacement offert : vous êtes à '+j.km+' km du studio.'
      : j.km+' km du studio par la route'+(j.minutes?' ('+j.minutes+' min)':'')+'. Frais de déplacement : '+euro(j.frais)+', qui couvrent uniquement le carburant et les péages éventuels de l\'aller-retour.',
      j.offert?'ok':'');
  }catch(e){
    state.extLabel=''; state.extKm=0; state.extFrais=0; render();
    extMessage('Calcul impossible pour le moment. Réessayez.', 'err');
  }
}

document.getElementById('gammes').addEventListener('click',e=>{
  /* Le pack : un choix par seance, et non une formule unique. */
  const d=e.target.closest('[data-duo]');
  if(d){ state.duo[d.dataset.duo]=d.dataset.duoGamme; render(); return; }
  const b=e.target.closest('[data-gamme]'); if(!b) return;
  if(b.dataset.gamme==='mini'){ state.section='mini'; }
  else { state.section='simple'; state.gamme=b.dataset.gamme; }
  render();
});
document.getElementById('typeSeg').addEventListener('click',e=>{
  const b=e.target.closest('.seg-btn'); if(!b)return;
  const mode=b.dataset.mode;
  if(mode==='duo'){ state.section='duo'; }
  /* Changer de seance garde la formule choisie, mini-shoot compris. */
  else { if(state.section!=='mini') state.section='simple'; state.type=mode; if(!GAMMES.simple.some(g=>g.id===state.gamme)) state.gamme=GAMMES.simple[0].id; }
  render();
});
document.getElementById('photoPlus').addEventListener('click',()=>{state.photos++;render();});
document.getElementById('photoMinus').addEventListener('click',()=>{if(state.photos>0){state.photos--;render();}});
/* Les tirages : un seul ecouteur pour les six boutons. */
document.addEventListener('click',e=>{
  const plus=e.target.closest('[data-tir-plus]'), moins=e.target.closest('[data-tir-moins]');
  if(!plus&&!moins) return;
  const cle=(plus||moins).dataset.tirPlus||(plus||moins).dataset.tirMoins;
  const n=state.tirages[cle]||0;
  state.tirages[cle]=Math.max(0,Math.min(n+(plus?1:-1),TIRAGE_MAX));
  render();
});
/* ---------- LES TIRAGES AU MUR (23/12/2026, Matt) ----------
   Les memes pieces que dans la galerie de la cliente (js/decors.js), avec
   des photos Mybabyshoot : grossesse, naissance et famille melangees. Elle
   change de piece et de disposition, pour voir. Les photos sont des copies legeres de
   celles deja publiees sur le site (images/decors/photos). */
/* g : grossesse, n : naissance. Dans chaque exemple les deux alternent (Matt,
   23/12/2026 : « il faut essayer de bien mixer ») : js/decors.js s'en charge,
   ici on met seulement les preferees d'abord, piece par piece. */
const TIR_PH=(l=>Object.fromEntries(l.map(([n,r,s])=>[n,{id:n,r,s:s==='g'?'grossesse':'naissance',src:'images/decors/photos/'+n+'.jpg'}])))([
  ['drape',1.5,'g'],['famille-bebe',1.5,'n'],['parents-bebe',1.5,'n'],['panier-blanc',1.5,'n'],['petit-chef',1.5,'n'],
  ['petits-pieds',.667,'n'],['nid-feuillage',.667,'n'],['nuage',.667,'n'],['champignon',.667,'n'],['ventre',.667,'g'],['couple-nb',.667,'g'],['papa',.667,'n'],
  ['couple',.667,'g'],['silhouettes',.667,'g'],['famille-ombres',.667,'g'],['arceau',.667,'n']]);
const TIR_POOL={
  salon:['couple','famille-bebe','nuage','papa','ventre','couple-nb','petits-pieds','nid-feuillage','drape','parents-bebe','silhouettes'],
  bebe:['nid-feuillage','silhouettes','nuage','panier-blanc','ventre','petits-pieds','famille-ombres','drape','famille-bebe','arceau','champignon'],
  parents:['couple-nb','drape','papa','petits-pieds','ventre','silhouettes','parents-bebe','famille-bebe','nuage','couple','nid-feuillage'],
};
/* De simples EXEMPLES (Matt, 23/12/2026 : pas de pack a acheter, « juste
   montrer des exemples de disposition [...] pour donner envie »). Elle
   choisit ensuite ses quantites, taille par taille, juste en dessous. */
let tirVue={d:'salon',c:{salon:'moyens',bebe:'trio',parents:'duo'}};
function dessinerTirPiece(){
  const box=document.getElementById('tirPiece'); if(!box||!window.Decors) return;
  const d=tirVue.d, pool=TIR_POOL[d].map(n=>TIR_PH[n]), m=Decors.PEUT&&(Decors.composer(d,tirVue.c[d],pool)||Decors.composer(d,'seul',pool)); if(!m) return;
  box.innerHTML=Decors.onglets(d)+Decors.html(m,'moyen')
    +'<p class="tir-ex"><b>'+Decors.titre(m)+'</b><br>Exemple avec '+Decors.detail(m)+', à la bonne échelle</p>'
    +Decors.boutons(d,pool,m.c);
}
document.addEventListener('click',e=>{
  const l=e.target.closest('#tirPiece [data-piece]'), c=e.target.closest('#tirPiece [data-compo]'); if(!l&&!c) return;
  if(l){ tirVue.d=l.dataset.piece; Decors.precharger(); } else tirVue.c[c.dataset.pieceCompo]=c.dataset.compo;
  dessinerTirPiece();
});
dessinerTirPiece();
/* Le papier des tirages : satine ou brillant. */
document.addEventListener('click',e=>{
  const b=e.target.closest('[data-papier]'); if(!b) return;
  state.finition=b.dataset.papier==='brillant'?'brillant':'satin';
  render();
});
/* L'annonce de la remise, sous le titre "Votre formule" : celles qui
   hesitent entre une seance et deux doivent le voir AVANT de choisir. */
const bandeauDuo=document.getElementById('duoAnnonce');
/* Redessinee a chaque rendu : pendant Noel, le pack passe aux prix de Noel. */
function majAnnonceDuo(){
  if(!bandeauDuo) return;
  bandeauDuo.innerHTML=offreNoelActive()
    ? '<b>Vous prévoyez les deux séances ?</b> Pour Noël, le pack grossesse + naissance passe aux prix de Noël, '
      +'<b>100 € de moins sur chaque séance</b>.'
    : grille2027()
    ? '<b>Vous prévoyez les deux séances ?</b> Avec le pack grossesse + naissance, vous économisez '
      +'<b>'+euro(GRILLE_2027.remisePack).replace(/ /g,'\u00a0')+'</b>.'
    : '<b>Vous prévoyez les deux séances ?</b> Le pack grossesse + naissance '
      +'est remisé, jusqu\'à <b>'+euro(remiseDuoMax()).replace(/ /g,'\u00a0')+' d\'économie</b>.';
}
majAnnonceDuo();

const optAlbum=document.getElementById('optAlbum');
if(optAlbum) optAlbum.addEventListener('click',()=>{state.album=!state.album;render();});
/* Coffret cache (classe « sans-produits » d'index.html, 18/12/2026) : il
   ne se coche pas, ne compte pas et ne part pas au serveur. */
if(document.documentElement.classList.contains('sans-produits')) PRIX.coffret=0;
const optCoffret=document.getElementById('optCoffret');
if(optCoffret) optCoffret.addEventListener('click',()=>{ if(!PRIX.coffret) return; state.coffret=!state.coffret; render(); });

/* Les nombres de retouches annonces dans la section Avant/apres. Ecrits en
   dur dans le HTML, ils mentiraient le jour ou Matt change la grille : ils
   viennent donc des formules, comme les cartes. */
document.querySelectorAll('[data-retouches]').forEach(el=>{
  const g=gammeSimple(el.dataset.retouches);
  el.textContent = g.retouchees ? String(g.retouchees) : 'toutes les plus belles';
});

/* =====================================================================
   5) Réservation maison : sélecteur de créneau + acompte
   Interroge le CRM (disponibilités), collecte les infos client,
   puis redirige vers le paiement Stripe de l'acompte.
   ===================================================================== */

/* URL des fonctions du CRM (memes donnees, meme agenda). */
const CRM_API = 'https://matt-crm.netlify.app/.netlify/functions';

const BOOK_MOIS = ['janvier','février','mars','avril','mai','juin','juillet','août','septembre','octobre','novembre','décembre'];
const BOOK_JOURS = ['dimanche','lundi','mardi','mercredi','jeudi','vendredi','samedi'];
function bookDateLabel(iso){
  const p=iso.split('-').map(Number);
  const wd=new Date(Date.UTC(p[0],p[1]-1,p[2])).getUTCDay();
  return BOOK_JOURS[wd]+' '+p[2]+' '+BOOK_MOIS[p[1]-1];
}
function bookTypeLabel(t){
  if(t==='duo') return 'Grossesse + naissance';
  const m = MOT_SEANCE[t];
  return m ? 'Séance ' + m : 'Séance grossesse';
}
function bookAcompte(t){return acomptePour(t);}
function hLabel(t){return t.replace(':','h');}

const bookModal=document.getElementById('bookModal');
const bookBody=document.getElementById('bookBody');
/* echappement : ces valeurs (code saisi, messages) partent dans du innerHTML */
function esc(s){return String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));}
let bookState=null;
/* Le code porte par l'adresse (?code=K7M4PQ), quand la cliente arrive par un
   lien de reservation deja payee : voir lienCode, plus bas. */
let codeDuLien='';
/* mode consultation : on montre les creneaux libres, sans permettre de reserver */
let bookViewOnly=false;

/* Retenu entre le clic sur "3 fois" et l'ouverture de la fenetre : celle qui
   entre par ce bouton doit trouver l'option deja cochee, pas la rechercher. */
let paiementVoulu='acompte';

function openBooking(viewOnly,choixMini){
  bookViewOnly=!!viewOnly;
  /* Le mini-shoot se paie en entier : l'"acompte" est le total. */
  bookState={type:bookingType(),total:total(),acompte:state.section==='mini'?total():bookAcompte(total()),date:null,time:null,days:null,remise:0,coupon:'',kind:'',giftOnly:false,giftFormule:'',
    paiement:paiementVoulu,
    section:state.section,gamme:state.gamme,
    /* Le pack : une formule par seance. Le serveur refait le calcul et son
       montant seul compte ; ceci ne fait que le lui dire. */
    gammes:state.section==='duo'?{grossesse:state.duo.grossesse,naissance:state.duo.naissance}:null,
    photos:state.photos,album:!!state.album,coffret:!!(state.coffret&&PRIX.coffret),tirages:state.tirages,finition:state.finition,
    exterieur:(state.ext&&state.extLabel)?{adresse:state.extLabel,km:state.extKm,frais:state.extFrais}:null};
  paiementVoulu='acompte';   // ne vaut que pour l'ouverture qui vient de se faire
  bookModal.classList.add('show');
  document.body.style.overflow='hidden';
  if(choixMini){ renderBookChoixMini(); return; }
  bookBody.innerHTML='<div class="book-info">Chargement des disponibilités...</div>';
  loadAvailability();
}
function closeBooking(){bookModal.classList.remove('show');document.body.style.overflow='';}

/* Le bouton du mini-shoot dans l'encadre du haut : un clic, et la fenetre
   s'ouvre sur le choix de la seance, puis directement sur les dimanches. Le
   configurateur passe sur le mini-shoot en meme temps, pour que le devis
   dise la meme chose que la fenetre. */
function ouvrirMini(){
  if(!offreMiniActive()) return;
  state.section='mini';
  if(!OFFRE_MINI.types.includes(state.type)) state.type='grossesse';
  render();
  openBooking(false,true);
}
function renderBookChoixMini(){
  bookBody.innerHTML='<div class="book-head"><span class="book-eyebrow">Mini-shoot spécial Noël · 97 €</span><h3>Pour quelle séance ?</h3>'
    +'<p class="book-recap">45 minutes, 5 photos retouchées <span>Uniquement le dimanche</span></p></div>'
    +'<div class="noel-choix">'
    +OFFRE_MINI.types.map(t=>'<button type="button" class="noel-choix-b" data-choix-mini="'+t+'">Séance '+motSeance(t)+'</button>').join('')
    +'</div>'
    +'<p class="mini-note">'+NOTE_MINI_NAISSANCE+'</p>';
  bookBody.querySelectorAll('[data-choix-mini]').forEach(b=>b.addEventListener('click',()=>{
    state.type=b.dataset.choixMini; render();
    bookState.type=state.type;
    bookBody.innerHTML='<div class="book-info">Chargement des disponibilités...</div>';
    loadAvailability();
  }));
}
/* Fermer une fenetre en touchant son fond, seulement si le geste a
   COMMENCE sur le fond : une selection de texte commencee dans un champ et
   relachee en dehors comptait comme un clic sur le fond, et la fenetre se
   fermait avec tout ce qui etait rempli (vu dans le CRM, 23/10/2026). */
function fermerAuFond(fond,fermer){
  let depart=null;
  fond.addEventListener('pointerdown',e=>{ depart=e.target; });
  fond.addEventListener('click',e=>{ if(e.target===fond && depart===fond) fermer(); depart=null; });
}

/* ---------- Reservation avec un bon cadeau deja paye ----------
   La formule est fixee par le bon : la personne ne choisit que sa date. */
function openBookingBon(){
  bookViewOnly=false;
  /* Venue par un lien : son code est deja dans la case, si elle rouvre la fenetre. */
  bookState={type:'grossesse',total:0,acompte:0,date:null,time:null,days:null,remise:0,coupon:codeDuLien,kind:'cadeau',giftOnly:true,giftFormule:''};
  bookModal.classList.add('show');
  document.body.style.overflow='hidden';
  renderBonCode();
}

function renderBonCode(msg,err){
  bookBody.innerHTML=
    '<div class="book-head"><span class="book-eyebrow">Votre code</span><h3>Choisissez votre date</h3>'
    +'<p class="book-recap">Tout est déjà réglé <span>Bon cadeau, ou code pour votre seconde séance</span></p></div>'

    /* La cliente d'un pack vient caler sa seconde seance : elle doit savoir
       tout de suite qu'elle est au bon endroit, sans faire defiler un texte
       qui parle de cadeau. */
    +'<p class="bon-seconde">Vous avez réservé un <b>pack grossesse + naissance</b> et je vous ai donné un code '
    +'pour la seconde séance ? C\'est ici : entrez-le plus bas, il n\'y a rien d\'autre à faire.</p>'
    +'<div class="bon-intro">'
    +'<p>Quelqu\'un vous offre une séance au studio Mybabyshoot, à La Mulatière, tout près de Lyon. '
    +'Des séances douces, guidées du début à la fin, dans une ambiance détendue.</p>'
    +'<ul class="bon-quoi">'
    +'<li><b>Séance grossesse</b> : idéalement entre 7 et 8 mois, quand le ventre est bien rond. '
    +'Robes et accessoires sont prêtés sur place, et vous pouvez tout à fait apporter vos propres vêtements '
    +'si vous le souhaitez : le tout est simplement de s\'accorder sur les couleurs et le style.</li>'
    +'<li><b>Séance naissance / bébé</b> : de quelques jours à 1 an. Pour un nouveau-né, idéalement dans les 10 jours '
    +'qui suivent la naissance ; plus grand, l\'âge idéal est 6 à 7 mois, quand bébé tient assis. '
    +'Les créneaux sont espacés de 4 heures, la séance suit le rythme de bébé.</li>'
    +'</ul>'
    +'<p class="bon-comment"><b>Comment ça se passe :</b> vous entrez votre code ci-dessous, vous choisissez le jour '
    +'et l\'heure qui vous arrangent, vous laissez vos coordonnées, et c\'est réservé. '
    +'Vous n\'avez rien à payer, ni maintenant ni le jour de la séance'+(SUPPLEMENTS_EN_LIGNE?', sauf un supplément pour un dimanche ou pour des jumeaux':'')+'.</p>'
    +'</div>'

    +'<div class="field"><label for="bonCode">Votre code</label>'
    +'<input id="bonCode" type="text" autocomplete="off" placeholder="Ex : K7M4PQ" maxlength="20" value="'+esc(bookState.coupon||'')+'"></div>'
    +'<div class="book-err'+(err?' show':'')+'" id="bonErr">'+(err?esc(err):'')+'</div>'
    +(msg?'<div class="book-info">'+esc(msg)+'</div>':'')
    +'<div class="book-actions"><button type="button" class="btn btn-ghost" id="bonCancel">Annuler</button>'
    +'<button type="button" class="btn btn-coral" id="bonGo">Voir les dates disponibles</button></div>';
  const go=document.getElementById('bonGo');
  go.addEventListener('click',validerBon);
  document.getElementById('bonCancel').addEventListener('click',closeBooking);
  document.getElementById('bonCode').addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();validerBon();}});
}

/* codeDirect : le code d'un lien (?code=), verifie sans passer par la case.
   Appelee par le bouton, la fonction recoit l'evenement du clic : seul un
   texte compte. */
async function validerBon(codeDirect){
  const direct=typeof codeDirect==='string';
  const inp=document.getElementById('bonCode');
  const btn=document.getElementById('bonGo');
  const code=(direct?codeDirect:(inp.value||'')).trim();
  if(!code){ renderBonCode('', 'Entrez votre code.'); return; }
  if(direct) bookBody.innerHTML='<div class="book-info">Vérification de votre lien...</div>';
  else { btn.disabled=true; btn.textContent='Vérification...'; }
  try{
    const r=await fetch(CRM_API+'/mbs-gift-view?code='+encodeURIComponent(code),{cache:'no-store'});
    const j=await r.json();
    if(!j||!j.ok){
      bookState.coupon=code;
      /* Trop d'essais rates depuis cette adresse : le serveur le dit, on
         le repete plutot que de pretendre que le code n'existe pas. */
      renderBonCode('', (j&&j.error==='trop'&&j.message) ? j.message
        : "Ce code n'existe pas. Vérifiez la saisie, ou appelez le 06 47 76 54 17.");
      return;
    }
    const b=j.bon;
    /* Les deux genres de codes passent ici : un bon cadeau, ou le code
       d'une seconde séance de pack. Les mots ne sont pas les memes. */
    const estResa = b.kind==='reservation';
    const quoi = estResa ? 'Ce code' : 'Ce bon';
    if(b.utilise){ bookState.coupon=code; renderBonCode('', quoi+' a déjà été utilisé pour une réservation.'); return; }
    if(b.desactive){ bookState.coupon=code; renderBonCode('', quoi+" n'est plus valable. Appelez le 06 47 76 54 17."); return; }
    bookState.coupon=b.code;
    bookState.giftFormule=b.formule||'';
    bookState.estResa=estResa;
    /* Le type vient du bon : les trois seances, ou le pack. Sans bebe dans
       cette liste, un bon bebe repartait en grossesse. */
    bookState.type=(b.seance==='duo'||MOT_SEANCE[b.seance])?b.seance:'grossesse';
    bookBody.innerHTML='<div class="book-info">'
      +(estResa
        ? 'Code reconnu. Votre séance '+(MOT_SEANCE[b.seance]||'')+' est déjà réglée : choisissez simplement votre créneau.'
        : 'Bon reconnu. Chargement des disponibilités...')
      +'</div>';
    loadAvailability();
  }catch(e){
    bookState.coupon=code;
    renderBonCode('', 'Vérification impossible pour le moment. Réessayez, ou appelez le 06 47 76 54 17.');
  }
}

async function loadAvailability(){
  try{
    const r=await fetch(CRM_API+'/mbs-availability',{method:'GET'});
    const j=await r.json();
    /* Le mini-shoot n'a que ses dimanches de decembre, que le serveur
       renvoie a part (champ "mini") : les jours habituels n'y servent pas. */
    if(j&&bookState.section==='mini'){
      j.days=j.mini||[];
      if(!j.days.length){
        bookBody.innerHTML='<div class="book-info">Tous les créneaux du mini-shoot sont pris. Appelez-moi au 06 47 76 54 17, on regarde ensemble.</div>';
        return;
      }
    }
    if(!j.ok||!j.days||!j.days.length){
      bookBody.innerHTML='<div class="book-info">Aucun créneau disponible en ligne pour le moment. Appelez-moi au 06 47 76 54 17, on trouve une date ensemble.</div>';
      return;
    }
    bookState.days=j.days;
    /* ouvert par « Voir les dimanches » : le premier dimanche de decembre encore libre */
    if(bookState.dimanches){ const dim=j.days.find(d=>DIMANCHES_DECEMBRE.dates.indexOf(d.date)>=0); if(dim) bookState.date=dim.date; }
    /* ouvert par « Voir les dates de décembre » : le premier jour libre pendant le decor de Noel */
    if(bookState.decor){ const dec=j.days.find(d=>d.date>=DECOR_NOEL.du&&d.date<=DECOR_NOEL.au); if(dec) bookState.date=dec.date; }
    if(!bookState.date||!j.days.some(d=>d.date===bookState.date))bookState.date=j.days[0].date;
    bookState.time=null;
    renderBookStep1();
  }catch(e){
    bookBody.innerHTML='<div class="book-info">Impossible de charger les créneaux pour l\'instant. Réessayez, ou appelez-moi au 06 47 76 54 17.</div>';
  }
}

function bookPad(n){return (n<10?'0':'')+n;}
function bookMonthLabel(ym){const p=ym.split('-').map(Number);return BOOK_MOIS[p[1]-1]+' '+p[0];}
function bookAddMonth(ym,delta){let p=ym.split('-').map(Number),y=p[0],m=p[1]+delta;while(m<1){m+=12;y--;}while(m>12){m-=12;y++;}return y+'-'+bookPad(m);}

function renderBookStep1(){
  const days=bookState.days;
  const avail={}; days.forEach(d=>avail[d.date]=d.slots);
  const firstMonth=days[0].date.slice(0,7);
  const lastMonth=days[days.length-1].date.slice(0,7);
  if(!bookState.viewMonth)bookState.viewMonth=(bookState.date?bookState.date.slice(0,7):firstMonth);
  const ym=bookState.viewMonth, p=ym.split('-').map(Number), y=p[0], m=p[1];
  const firstWd=(new Date(Date.UTC(y,m-1,1)).getUTCDay()+6)%7; // Lundi=0
  const nbDays=new Date(Date.UTC(y,m,0)).getUTCDate();

  const dow=['Lu','Ma','Me','Je','Ve','Sa','Di'].map(d=>'<span class="book-dow">'+d+'</span>').join('');
  let cells='';
  for(let i=0;i<firstWd;i++)cells+='<span class="book-cell empty"></span>';
  for(let d=1;d<=nbDays;d++){
    const ds=y+'-'+bookPad(m)+'-'+bookPad(d);
    const ok=!!avail[ds], sel=ds===bookState.date;
    /* un dimanche ouvert : petit point sous le chiffre (explique sous le calendrier) */
    const dim=ok&&bookState.section!=='mini'&&dimancheOuvert(ds);
    const asc=ok&&!bookState.exterieur&&sansAscenseur(ds);
    cells+='<button type="button" class="book-cell'+(ok?'':' off')+(sel?' active':'')+(dim?' dim':'')+(asc?' asc':'')+'"'+(ok?' data-date="'+ds+'"':' disabled')+'>'+d+'</button>';
  }
  const prevOff=ym<=firstMonth?' disabled':'', nextOff=ym>=lastMonth?' disabled':'';
  /* Le petit texte du dimanche (demande de Matt, 13/11/2026) : sous le calendrier du mois, et plus precis une fois le
     dimanche choisi. Jamais pour le mini-shoot. Les dimanches de decembre 2026 sont sans supplement (09/12/2026),
     les suivants a 50 euros (25/12/2026). */
  const dimDuMois=bookState.section!=='mini' && days.find(d=>d.date.slice(0,7)===ym && dimancheOuvert(d.date));
  const dimChoisi=bookState.section!=='mini' && dimancheOuvert(bookState.date) && !!avail[bookState.date];
  const supDim=supplementDimanche(dimChoisi?bookState.date:dimDuMois?dimDuMois.date:'', bookState.section);
  const noteDim=(dimChoisi&&!supDim)
    ? '<p class="book-dim on"><b>Séance un dimanche, sans supplément.</b> J\'ouvre exceptionnellement le studio le dimanche en décembre.</p>'
    : dimChoisi
    ? '<p class="book-dim on"><b>Séance un dimanche : supplément de '+supDim+'\u00a0€.</b> '
      +(bookState.giftOnly
        ? (bookState.estResa?'Votre séance est déjà réglée ; ':'Votre séance reste réglée par votre bon ; ')+'seul ce supplément se règle en ligne pour confirmer.'
        : 'Il se règle avec le solde, le jour de la séance : l\'acompte ne change pas.')+'</p>'
    : (dimDuMois&&!supDim)
    ? '<p class="book-dim"><span class="book-dim-pt"></span>En décembre, j\'ouvre exceptionnellement le studio le dimanche, <b>sans supplément</b>.</p>'
    : dimDuMois
    ? '<p class="book-dim"><span class="book-dim-pt"></span>Le studio est aussi ouvert le dimanche : <b>supplément de '+supDim+'\u00a0€</b> pour une séance ce jour-là.</p>'
    : '';

  /* l'ascenseur : le grand message des que la date tombe dedans, une simple ligne tant qu'on regarde le mois */
  const ascChoisi=!bookState.exterieur && !!avail[bookState.date] && sansAscenseur(bookState.date) && bookState.date.slice(0,7)===ym;
  const noteAsc=ascChoisi ? messageAscenseur(days)
    : !bookState.exterieur && days.some(d=>d.date.slice(0,7)===ym && sansAscenseur(d.date))
    ? '<p class="book-dim"><span class="book-dim-pt asc"></span>Du 20 janvier au 12 février inclus, <b>l\'ascenseur est en réparation</b> et le studio est au 7e étage.</p>'
    : '';

  let slotsHtml;
  if(bookState.date&&avail[bookState.date]){
    const slotBtns=bookViewOnly
      ? avail[bookState.date].map(t=>'<span class="book-slot ro">'+hLabel(t)+'</span>').join('')
      : avail[bookState.date].map(t=>'<button type="button" class="book-slot'+(t===bookState.time?' active':'')+'" data-time="'+t+'">'+hLabel(t)+'</button>').join('');
    slotsHtml='<div class="book-l">Créneaux du '+bookDateLabel(bookState.date)+'</div><div class="book-slots">'+slotBtns+'</div>'+noteDim;
  }else{
    slotsHtml='<div class="book-slot-hint">Choisissez un jour disponible dans le calendrier.</div>'+noteDim;
  }

  const head=bookViewOnly
    ? '<div class="book-head"><span class="book-eyebrow">Mes disponibilités</span><h3>Les créneaux encore libres</h3>'
      +'<p class="book-recap">Repérez la date qui vous convient, puis choisissez votre formule pour réserver.</p></div>'
    : bookState.giftOnly
    /* Un code de reservation : la seconde seance d'un pack, ou toute seance deja reglee (lien cree par Matt). */
    ? '<div class="book-head"><span class="book-eyebrow">'+(bookState.estResa?'Votre séance':'Votre bon cadeau')+'</span><h3>Choisissez votre créneau</h3>'
      +'<p class="book-recap">'+bookTypeLabel(bookState.type)
      +(bookState.giftFormule?' · formule '+bookState.giftFormule:'')
      +' <span>Séance déjà réglée</span></p></div>'
    : '<div class="book-head"><span class="book-eyebrow">'+(bookState.section==='mini'?'Mini-shoot spécial Noël':'Votre réservation')+'</span><h3>Choisissez votre créneau</h3>'
      +'<p class="book-recap">'+bookTypeLabel(bookState.type)+' <span>'+(bookState.section==='mini'
        ? bookState.acompte+' €, réglés à la réservation'
        : 'Acompte '+bookState.acompte+' €')+'</span></p></div>';

  const foot=bookViewOnly
    ? '<button type="button" class="btn btn-coral book-full" id="bookPick">Choisir une formule</button>'
    : '<button type="button" class="btn btn-coral book-full" id="bookNext"'+(bookState.time?'':' disabled')+'>Continuer</button>';

  bookBody.innerHTML=head
    +'<div class="book-cal"><div class="book-cal-nav">'
    +'<button type="button" class="book-nav" id="bookPrev"'+prevOff+' aria-label="Mois précédent">&lsaquo;</button>'
    +'<span class="book-cal-title">'+bookMonthLabel(ym)+'</span>'
    +'<button type="button" class="book-nav" id="bookNextM"'+nextOff+' aria-label="Mois suivant">&rsaquo;</button></div>'
    +'<div class="book-grid book-dow-row">'+dow+'</div><div class="book-grid">'+cells+'</div></div>'
    +noteAsc
    +slotsHtml
    +foot;

  bookBody.querySelectorAll('.book-cell[data-date]').forEach(b=>b.addEventListener('click',()=>{bookState.date=b.dataset.date;bookState.time=null;renderBookStep1();}));
  brancherAscenseur();
  bookBody.querySelectorAll('.book-slot[data-time]').forEach(b=>b.addEventListener('click',()=>{bookState.time=b.dataset.time;renderBookStep1();}));
  const prev=document.getElementById('bookPrev');if(prev)prev.addEventListener('click',()=>{if(!prev.disabled){bookState.viewMonth=bookAddMonth(ym,-1);renderBookStep1();}});
  const nextM=document.getElementById('bookNextM');if(nextM)nextM.addEventListener('click',()=>{if(!nextM.disabled){bookState.viewMonth=bookAddMonth(ym,1);renderBookStep1();}});
  const nx=document.getElementById('bookNext');if(nx)nx.addEventListener('click',()=>{if(bookState.time)renderBookStep2();});
  const pick=document.getElementById('bookPick');if(pick)pick.addEventListener('click',()=>{closeBooking();gotoTarifs();});
}

/* « Avancer » ou « Decaler » : retour au calendrier, sur la date libre la plus proche */
function brancherAscenseur(){
  bookBody.querySelectorAll('[data-asc]').forEach(b=>b.addEventListener('click',()=>{
    bookState.date=b.dataset.asc; bookState.time=null; bookState.viewMonth=b.dataset.asc.slice(0,7); renderBookStep1();
  }));
}

function renderBookStep2(){
  const remise=bookState.remise||0;
  /* les supplements (dimanche, jumeaux) : dans le total, ils se reglent avec le solde ; avec un bon ou un code, ils
     sont seuls a payer, en ligne */
  const supD=supDimBook(), supJ=supJumBook(), sup=supD+supJ;
  const nomSup=supD&&supJ?'Suppléments dimanche et jumeaux':supJ?'Supplément jumeaux':'Supplément dimanche';
  const totalNet=bookState.total-remise+sup;
  // un bon cadeau peut couvrir toute la seance : il ne reste alors rien a payer
  // "integral" : tout est regle maintenant, il ne reste rien pour le jour J.
  const integral=bookState.paiement==='integral';
  const aPayer=integral?totalNet:bookState.giftOnly?sup:Math.max(0,Math.min(bookState.acompte,totalNet));
  const reste=totalNet-aPayer;
  const cadeau=bookState.kind==='cadeau';
  const libRemise=cadeau?'Bon cadeau':'Code de réduction';
  // venu avec un bon cadeau : le code est deja validé, on ne remontre pas le champ
  /* Le mini-shoot ne se cumule avec aucun code : on ne montre pas le
     champ, le serveur refuse de toute facon. */
  const champCode=bookState.section==='mini'
    ? '<div class="promo-fixe">Mini-shoot de 45 minutes, 5 photos retouchées (les photos brutes ne sont pas comprises). Déjà à prix de Noël : il ne se cumule pas avec un code ou un bon.</div>'
      +(bookState.type==='naissance'?'<p class="mini-note">'+NOTE_MINI_NAISSANCE+'</p>':'')
    : bookState.giftOnly
    ? '<div class="promo-fixe">'+(bookState.estResa?'Code':'Bon cadeau')+' <b>'+esc(bookState.coupon)+'</b> appliqué'
      +(bookState.giftFormule?' · formule '+esc(bookState.giftFormule):'')+'</div>'
    : '<div class="field promo-field"><label for="bPromo">Code de réduction ou bon cadeau <span class="opt">(facultatif)</span></label>'
      +'<div class="promo-row"><input id="bPromo" type="text" autocomplete="off" placeholder="Ex : ABCD-1234" value="'+(bookState.coupon||'')+'">'
      +'<button type="button" class="btn btn-ghost" id="bPromoBtn">'+(remise?'Retirer':'Appliquer')+'</button></div>'
      +'<div class="promo-msg'+(remise?' ok':'')+'" id="bPromoMsg">'+(remise?libRemise+' appliqué : '+euro(remise)+' déduits.':'')+'</div></div>';
  bookBody.innerHTML=
    '<div class="book-head"><span class="book-eyebrow">Vos coordonnées</span><h3>Presque terminé</h3>'
    +'<p class="book-recap">'+bookTypeLabel(bookState.type)+' <span>'+bookDateLabel(bookState.date)+' à '+hLabel(bookState.time)+'</span></p>'
    +(bookState.exterieur?'<p class="book-lieu">Séance en extérieur · '+esc(bookState.exterieur.adresse)+'</p>':'')
    +'</div>'
    +questionJumeaux()
    +'<div class="frow"><div class="field"><label for="bPrenom">Prénom</label><input id="bPrenom" type="text" autocomplete="given-name"></div>'
    +'<div class="field"><label for="bNom">Nom</label><input id="bNom" type="text" autocomplete="family-name"></div></div>'
    +'<div class="frow"><div class="field"><label for="bEmail">Email</label><input id="bEmail" type="email" autocomplete="email"></div>'
    +'<div class="field"><label for="bTel">Téléphone</label><input id="bTel" type="tel" autocomplete="tel"></div></div>'
    +champCode
    +choixReglement(totalNet,remise)
    // sur un bon cadeau on n'affiche aucun montant : la personne qui l'a recu
    // n'a pas a decouvrir le prix de son cadeau
    +(bookState.giftOnly&&sup
      ?'<div class="book-sum"><div class="book-sum-l"><span>'+nomSup+', à régler maintenant</span><b>'+euro(sup)+'</b></div>'
       +'<div class="book-sum-note">'+(bookState.estResa?'Votre séance est déjà réglée':'Votre séance est déjà réglée par le bon cadeau')
       +' : seul'+(supD&&supJ?'s ces suppléments se règlent':' ce supplément se règle')+' maintenant, en ligne. Rien à payer le jour J.</div></div>'
      :bookState.giftOnly
      ?'<div class="book-sum"><div class="book-sum-l"><span>À régler maintenant</span><b>0 €</b></div>'
       +'<div class="book-sum-note">'+(bookState.estResa
           ?'Votre séance est déjà réglée. Rien à payer, ni maintenant, ni le jour J.'
           :'Votre séance est déjà réglée par le bon cadeau. Rien à payer, ni maintenant, ni le jour J.')+'</div></div>'
      :'<div class="book-sum"><div class="book-sum-l"><span>Total de la séance</span><b>'+euro(bookState.total)+'</b></div>'
       +(supD?'<div class="book-sum-l"><span>Supplément dimanche</span><b>+ '+euro(supD)+'</b></div>':'')
       +(supJ?'<div class="book-sum-l"><span>Supplément jumeaux</span><b>+ '+euro(supJ)+'</b></div>':'')
       +(remise?'<div class="book-sum-l promo"><span>'+libRemise+'</span><b>- '+euro(remise)+'</b></div>':'')
       +(remise||sup?'<div class="book-sum-l"><span>'+(remise?'Nouveau total':supD&&supJ?'Total avec les suppléments':supJ?'Total avec les jumeaux':'Total avec le dimanche')+'</span><b>'+euro(totalNet)+'</b></div>':'')
       +(aPayer>0
           /* Sur un paiement en 3 fois, ecrire "a regler maintenant 290 EUR"
              fait croire qu'on prend tout d'un coup. On montre la mensualite,
              le total reste lisible juste au-dessus. */
           ?(integral
               ?'<div class="book-sum-l"><span>Réglé en 3 fois, sans frais</span><b>3 &times; '+mensualite3(aPayer)+'</b></div>'
                +'<div class="book-sum-note">Première mensualité aujourd\'hui, les deux autres à un mois d\'intervalle, prélevées par Klarna. Le détail vous est confirmé avant de valider. Rien à payer le jour de la séance.</div>'
               :reste<=0
               ?'<div class="book-sum-l"><span>À régler maintenant</span><b>'+euro(aPayer)+'</b></div>'
                +'<div class="book-sum-note">Tout est réglé à la réservation : rien à payer le jour de la séance.</div>'
               :'<div class="book-sum-l"><span>Acompte à régler maintenant</span><b>'+euro(aPayer)+'</b></div>'
                +'<div class="book-sum-note">Le solde ('+euro(reste)+') se règle le jour de la séance.</div>')
           :'<div class="book-sum-l"><span>À régler maintenant</span><b>0 €</b></div>'
            +'<div class="book-sum-note">Votre bon cadeau couvre la totalité de la séance : il n\'y a rien à payer, ni maintenant, ni le jour J.</div>')
       +'</div>')
    /* l'ascenseur, une derniere fois, juste au-dessus du bouton qui paie */
    +(!bookState.exterieur&&sansAscenseur(bookState.date)?messageAscenseur(bookState.days):'')
    +'<div class="book-err" id="bookErr"></div>'
    +'<div class="book-actions"><button type="button" class="btn btn-ghost" id="bookBack">Retour</button>'
    /* Le bouton ne porte plus le total sur un 3 fois : "Regler 290 EUR"
       juste avant de partir chez Klarna faisait hesiter au dernier moment. */
    +'<button type="button" class="btn btn-coral" id="bookPay">'+(aPayer>0?(integral?'Régler en 3 fois sans frais':reste<=0?'Payer '+aPayer+'\u00a0€':'Payer l\'acompte de '+aPayer+'\u00a0€'):'Confirmer ma réservation')+'</button></div>';
  bookBody.querySelectorAll('[data-regl]').forEach(b=>b.addEventListener('click',()=>{
    bookState.paiement=b.dataset.regl; redessinerStep2();
  }));
  bookBody.querySelectorAll('[data-jum]').forEach(b=>b.addEventListener('click',()=>{
    bookState.jumeaux=b.dataset.jum==='1'; redessinerStep2();
  }));
  brancherAscenseur();
  document.getElementById('bookBack').addEventListener('click',renderBookStep1);
  document.getElementById('bookPay').addEventListener('click',submitBooking);
  const pb=document.getElementById('bPromoBtn');
  if(pb) pb.addEventListener('click',togglePromo);
  const pi=document.getElementById('bPromo');
  if(pi) pi.addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();togglePromo();}});
}

/* La question des jumeaux (25/12/2026) : deux boutons, rien de coche d'avance, et on ne paie pas sans avoir repondu. */
function questionJumeaux(){
  if(!jumeauxADemander()) return '';
  const j=bookState.jumeaux, b=(v,t,s)=>'<button type="button" class="jum-b'+(j===(v==='1')?' on':'')+'" data-jum="'+v+'" role="radio" aria-checked="'+(j===(v==='1'))+'"><b>'+t+'</b>'+(s?'<span>'+s+'</span>':'')+'</button>';
  return '<div class="jum" id="bJum" role="radiogroup" aria-label="Un bébé ou des jumeaux">'
    +'<p class="jum-t">'+(bookState.type==='duo'?'Vous attendez un bébé ou des jumeaux ?':'La séance est pour un bébé ou des jumeaux ?')+'</p>'
    +'<div class="jum-c">'+b('0','Un bébé','')+b('1','Des jumeaux','+ '+JUMEAUX.supplement+'\u00a0€')+'</div>'
    +(j===true?'<p class="jum-n">Deux bébés à installer, chacun seul puis ensemble. Le supplément '
      +(bookState.giftOnly?'se règle en ligne maintenant, votre bon couvre le reste.'
        :'se règle avec le solde, le jour de la séance : l\'acompte ne change pas.')+'</p>':'')
    +'</div>';
}
/* Redessine l'etape sans effacer ce qu'elle a deja tape (prenom, email, code). */
function redessinerStep2(){
  const ids=['bPrenom','bNom','bEmail','bTel','bPromo'], v={};
  ids.forEach(id=>{ const el=document.getElementById(id); if(el) v[id]=el.value; });
  renderBookStep2();
  ids.forEach(id=>{ const el=document.getElementById(id); if(el && v[id]) el.value=v[id]; });
}

/* Applique ou retire un code de reduction (la remise est revalidee au paiement). */
async function togglePromo(){
  const inp=document.getElementById('bPromo');
  const msg=document.getElementById('bPromoMsg');
  const btn=document.getElementById('bPromoBtn');
  if(bookState.remise){ inp.value=''; bookState.remise=0; bookState.coupon=''; bookState.kind=''; redessinerStep2(); return; }
  const code=(inp.value||'').trim();
  if(!code){ msg.className='promo-msg err'; msg.textContent='Entrez votre code.'; return; }
  btn.disabled=true; msg.className='promo-msg'; msg.textContent='Vérification...';
  try{
    const r=await fetch(CRM_API+'/mbs-coupon',{method:'POST',headers:{'Content-Type':'application/json'},
      body:JSON.stringify({code,total:bookState.total,section:bookState.section})});
    const j=await r.json();
    if(j&&j.valide){ bookState.remise=j.remise; bookState.coupon=code; bookState.kind=j.kind||'promo'; redessinerStep2(); }
    else { msg.className='promo-msg err'; msg.textContent=(j&&j.message)||"Ce code n'est pas valable."; btn.disabled=false; }
  }catch(e){
    msg.className='promo-msg err'; msg.textContent='Vérification impossible, réessayez.'; btn.disabled=false;
  }
}

function bookVal(id){const el=document.getElementById(id);return el?el.value.trim():'';}
function bookErr(msg){const e=document.getElementById('bookErr');if(e){e.textContent=msg;e.classList.add('show');}}
function bookAPayer(){
  /* avec un bon ou un code, seuls les supplements (dimanche, jumeaux) restent a payer */
  if(bookState.giftOnly) return supBook();
  return Math.max(0,Math.min(bookState.acompte,bookState.total-(bookState.remise||0)+supBook()));
}
function resetPayBtn(){const b=document.getElementById('bookPay');if(b){const p=bookAPayer();b.disabled=false;b.textContent=p>0?(bookState.section==='mini'||bookState.giftOnly?'Payer ':'Payer l\'acompte de ')+p+' €':'Confirmer ma réservation';}}

async function submitBooking(){
  const client={prenom:bookVal('bPrenom'),nom:bookVal('bNom'),email:bookVal('bEmail'),tel:bookVal('bTel')};
  if(jumeauxADemander()&&typeof bookState.jumeaux!=='boolean'){
    bookErr('Dites-moi si la séance est pour un bébé ou des jumeaux, en haut de cette fenêtre.');
    const q=document.getElementById('bJum'); if(q){ q.classList.add('manque'); q.scrollIntoView({behavior:'smooth',block:'center'}); }
    return;
  }
  if(!client.prenom||!client.email){bookErr('Indiquez au moins votre prénom et votre email.');return;}
  const gratuit=bookAPayer()===0;
  const btn=document.getElementById('bookPay');btn.disabled=true;
  btn.textContent=gratuit?'Confirmation en cours...':'Redirection vers le paiement...';
  try{
    const r=await fetch(CRM_API+'/mbs-checkout',{method:'POST',headers:{'Content-Type':'application/json'},
      // On envoie la FORMULE, pas un montant : c'est le serveur qui fixe le
      // prix. totalAffiche ne sert qu'a verifier que l'ecran de la cliente
      // et le serveur disent bien la meme chose.
      body:JSON.stringify({type:bookState.type,
        section:bookState.section,gamme:bookState.gamme,gammes:bookState.gammes||null,
        photos:bookState.photos,album:bookState.album,coffret:!!bookState.coffret,
        tirages:bookState.tirages||{},
        finition:bookState.finition||'satin',
        /* les supplements comptent : le serveur refuse un ecran qui ne les annonce pas */
        totalAffiche:bookState.total+supBook(),
        jumeaux:jumeauxADemander()&&bookState.jumeaux===true,
        origine:origineMemorisee(),
        paiement:bookState.paiement||'acompte',
        date:bookState.date,time:bookState.time,client,
        coupon:bookState.coupon||'',giftOnly:!!bookState.giftOnly,
        exterieur:bookState.exterieur||null})});
    const j=await r.json();
    if(j.ok&&j.url){window.location.href=j.url;return;}
    // bon cadeau couvrant tout : pas de passage par Stripe, c'est deja confirme
    if(j.ok&&j.gratuit){renderBookGratuit(client);return;}
    if(j.error==='exterieur'){bookErr(j.message||"Adresse du lieu non reconnue.");resetPayBtn();return;}
    if(j.error==='prix'||j.error==='formule'){bookErr(j.message||"Rechargez la page pour voir le prix à jour.");resetPayBtn();return;}
    if(j.error==='slot_taken'){bookErr('Ce créneau vient d\'être pris. Choisissez-en un autre.');resetPayBtn();loadAvailability();return;}
    if(j.error==='coupon'){
      if(bookState.giftOnly){ renderBonCode('', j.message||"Ce bon n'est plus utilisable."); return; }
      bookErr(j.message||"Ce code n'est pas valable.");bookState.remise=0;bookState.coupon='';bookState.kind='';redessinerStep2();return;
    }
    bookErr('Le paiement en ligne n\'est pas encore actif. Appelez-moi au 06 47 76 54 17 pour réserver.');resetPayBtn();
  }catch(e){
    bookErr('Une erreur est survenue. Réessayez, ou appelez-moi au 06 47 76 54 17.');resetPayBtn();
  }
}

/* Ecran de confirmation quand le bon cadeau couvre tout (aucun passage par Stripe). */
function renderBookGratuit(client){
  /* Le code du lien a servi : on le retire de l'adresse, sinon un
     rechargement rouvrirait la fenetre sur « déjà utilisé ». */
  if(codeDuLien){ codeDuLien=''; try{ history.replaceState(null,'',location.pathname); }catch(e){} }
  bookBody.innerHTML=
    '<div class="book-head"><span class="book-eyebrow">C\'est confirmé</span><h3>Votre séance est réservée</h3>'
    +'<p class="book-recap">'+bookTypeLabel(bookState.type)+' <span>'+bookDateLabel(bookState.date)+' à '+hLabel(bookState.time)+'</span></p></div>'
    +'<div class="book-sum"><div class="book-sum-l"><span>'+(bookState.estResa?'Séance déjà réglée':'Réglé par bon cadeau')+'</span><b>Oui</b></div>'
    +'<div class="book-sum-l"><span>Reste à payer</span><b>0 €</b></div>'
    +'<div class="book-sum-note">Un email de confirmation part vers '+esc(client.email||'votre adresse')+'. À très vite au studio.</div></div>'
    +'<div class="book-actions"><button type="button" class="btn btn-coral" id="bookDone">Parfait</button></div>';
  const d=document.getElementById('bookDone');
  if(d)d.addEventListener('click',()=>{closeBooking();loadAvailability();});
}

document.querySelectorAll('.js-reserve').forEach(b=>b.addEventListener('click',e=>{e.preventDefault();openBooking();}));
['giftUse','heroBon'].forEach(id=>{
  const b=document.getElementById(id);
  if(b) b.addEventListener('click',openBookingBon);
});

/* LIEN DE RESERVATION DEJA PAYEE (02/12/2026, demande de Matt). Pour une
   cliente qui a deja regle sa seance (la seconde d'un pack qu'elle n'a
   jamais calee, un reglement fait autrement), Matt cree dans le CRM un lien
   ?code=K7M4PQ. La fenetre s'ouvre toute seule, le code deja verifie : elle
   n'a plus qu'a choisir sa date, sans rien payer. C'est le meme chemin que
   le code tape a la main (validerBon) : le serveur seul dit ce que vaut le
   code, et un lien vers un bon cadeau marche de la meme facon. L'adresse ne
   porte aucune donnee personnelle. Pas au retour de Stripe (supplement d'un
   dimanche de decembre) : la reservation est deja faite. */
(function lienCode(){
  let c='';
  try{ c=decodeURIComponent(paramRetour('code')); }catch(e){}
  c=c.replace(/[^A-Za-z0-9-]/g,'').slice(0,20);
  if(!c || paramRetour('reservation') || paramRetour('cadeau')) return;
  codeDuLien=c;
  openBookingBon();
  validerBon(c);
})();

/* Menu "Bon cadeau" : on descend vers les formules et on signale brievement
   le bouton, sinon on arrive sur le configurateur sans savoir quoi y faire.
   Sur mobile le bouton est plus bas que la zone d'arrivee : on attend qu'il
   soit reellement a l'ecran pour l'animer, sinon le signal passe inapercu. */
function signalerBonCadeau(){
  const b=document.getElementById('giftOpen');
  if(!b) return;
  const anime=()=>{ b.classList.add('pulse'); setTimeout(()=>b.classList.remove('pulse'),2600); };
  const dansLEcran=()=>{ const r=b.getBoundingClientRect(); return r.top<window.innerHeight-40&&r.bottom>0; };
  if(dansLEcran()||!('IntersectionObserver' in window)){ anime(); return; }
  let fait=false;
  const obs=new IntersectionObserver(es=>{
    if(fait||!es.some(e=>e.isIntersecting)) return;
    fait=true; obs.disconnect(); anime();
  },{threshold:.5});
  obs.observe(b);
  // on ne laisse pas l'observateur arme indefiniment
  setTimeout(()=>{ if(!fait) obs.disconnect(); },20000);
}
document.querySelectorAll('.js-gift-nav').forEach(a=>a.addEventListener('click',()=>gotoTarifs(signalerBonCadeau)));

/* Compatibilite : les mails de confirmation et de bon cadeau deja recus
   pointent vers /#composer, une ancre qui n'existe plus. On les rattrape
   au chargement, sans que le client voie quoi que ce soit. A retirer le
   jour ou plus personne n'ouvrira un mail de l'ete 2026. */
if(location.hash === '#composer'){
  try{ history.replaceState(null, '', location.pathname + location.search + '#tarifs'); }catch(e){}
  if(document.readyState === 'loading') addEventListener('DOMContentLoaded', function(){ gotoTarifs(); });
  else gotoTarifs();
}

/* "Disponibilites" : on descend vers les formules, puis on ouvre le planning en consultation.
   On attend la FIN du defilement avant d'ouvrir (la modale bloque le scroll du fond). */
function gotoTarifs(done){
  const el=document.getElementById('tarifs');
  if(!el){ if(done)done(); return; }
  const dejaLa=Math.abs(el.getBoundingClientRect().top)<40;
  el.scrollIntoView({behavior:'smooth',block:'start'});
  if(!done) return;
  if(dejaLa){done();return;}
  let last=-1, stable=0, tries=0, bouge=false, fini=false;
  const timer=setInterval(()=>{
    const y=Math.round(window.scrollY);
    if(y!==last){bouge=true;stable=0;last=y;}else{stable++;}
    // on ouvre quand le defilement a demarre PUIS s'est arrete (ou apres 3 s au pire)
    if((bouge&&stable>=3)||++tries>60){
      if(fini)return; fini=true; clearInterval(timer); done();
    }
  },50);
}
document.querySelectorAll('.js-availability').forEach(b=>b.addEventListener('click',e=>{
  e.preventDefault();
  gotoTarifs(()=>openBooking(true));
}));
document.getElementById('bookClose').addEventListener('click',closeBooking);
fermerAuFond(bookModal,closeBooking);
document.addEventListener('keydown',e=>{if(e.key==='Escape')closeBooking();});

function showMsg(t,ok){const m=document.getElementById('formMsg');m.textContent=t;m.className='fmsg '+(ok?'ok':'err');}
function collectForm(){return{prenom:prenom.value.trim(),nom:nom.value.trim(),email:email.value.trim(),tel:tel.value.trim(),type:typeSel.value,message:message.value.trim()};}
function validForm(d){if(!d.prenom||!d.email){showMsg("Indiquez au moins votre prénom et votre email.",false);return false;}return true;}
document.getElementById('sendOnly').addEventListener('click',async e=>{
  e.preventDefault();
  const d=collectForm(); if(!validForm(d))return;
  const btn=e.currentTarget; btn.style.pointerEvents='none';
  showMsg("Envoi en cours...",true);
  try{
    const r=await fetch(CRM_API+'/mbs-lead',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(d)});
    const j=await r.json().catch(()=>null);
    if(j&&j.ok){
      showMsg("Merci, votre message est bien parti. Je reviens vers vous très vite.",true);
      prenom.value='';nom.value='';email.value='';tel.value='';message.value='';
    }else{
      showMsg("Une erreur est survenue. Réessayez, ou appelez le 06 47 76 54 17.",false);
    }
  }catch(err){
    showMsg("Une erreur est survenue. Réessayez, ou appelez le 06 47 76 54 17.",false);
  }
  btn.style.pointerEvents='';
});

/* =====================================================================
   6) UI : header, menu, reveals, compteurs
   ===================================================================== */
const header=document.getElementById('header');
window.addEventListener('scroll',()=>header.classList.toggle('scrolled',scrollY>40));
const mobileNav=document.getElementById('mobileNav');
document.getElementById('burger').addEventListener('click',()=>mobileNav.classList.add('open'));
document.getElementById('closeNav').addEventListener('click',()=>mobileNav.classList.remove('open'));
mobileNav.querySelectorAll('a').forEach(a=>a.addEventListener('click',()=>mobileNav.classList.remove('open')));

const io=new IntersectionObserver(es=>es.forEach(en=>{if(en.isIntersecting){en.target.classList.add('in');io.unobserve(en.target);}}),{threshold:.12});
document.querySelectorAll('.reveal').forEach(el=>io.observe(el));

/* COMPRIS DANS CHAQUE SEANCE (29/12/2026, Matt : « quelque chose d'interactif, avec des coches de validation »).
   Chaque carte se coche quand elle arrive a l'ecran, l'une apres l'autre, et un des huit points se remplit. Toucher une carte
   ouvre son detail (une seule a la fois) ; sur ordinateur, le survol suffit. La carte des photos brutes ne compte pas : elle
   n'est comprise qu'a partir de la formule Confort. */
(function(){
  const g=document.getElementById('cpGrille'); if(!g) return;
  const cartes=[...g.children];
  g.addEventListener('click',e=>{
    const b=e.target.closest('.cp-b'), li=b?b.parentNode:e.target.closest('.cp.ouvert'); if(!li||e.target.closest('a')) return;
    const on=!li.classList.contains('ouvert');
    cartes.forEach(c=>{ const o=c===li&&on, x=c.querySelector('.cp-b'); c.classList.toggle('ouvert',o); if(x) x.setAttribute('aria-expanded',o); });
  });
  if(!('IntersectionObserver' in window) || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const points=[...document.querySelectorAll('#cpCpt .cp-points i')]; let n=0, libre=0;
  g.classList.add('anime'); points.forEach(p=>p.classList.remove('ok'));
  const obs=new IntersectionObserver(es=>es.forEach(en=>{
    if(!en.isIntersecting) return; obs.unobserve(en.target);
    const t=performance.now(); libre=Math.max(libre+190,t+120);
    setTimeout(()=>{ en.target.classList.add('ok'); if('cp' in en.target.dataset && points[n]) points[n++].classList.add('ok'); },libre-t);
  }),{threshold:.45});
  cartes.forEach(c=>obs.observe(c));
})();

/* compteurs animés */
function animateCount(el){
  const target=parseFloat(el.dataset.count),dec=+el.dataset.decimal||0,suf=el.dataset.suffix||'';
  let cur=0;const dur=1300,t0=performance.now();
  function tick(now){const p=Math.min(1,(now-t0)/dur);const e=1-Math.pow(1-p,3);cur=target*e;
    el.textContent=(dec?cur.toFixed(dec).replace('.',','):Math.round(cur).toLocaleString('fr-FR'))+suf;
    if(p<1)requestAnimationFrame(tick);}
  requestAnimationFrame(tick);
}
const cio=new IntersectionObserver(es=>es.forEach(en=>{if(en.isIntersecting){animateCount(en.target);cio.unobserve(en.target);}}),{threshold:.5});
document.querySelectorAll('.num[data-count]').forEach(el=>cio.observe(el));

/* ---------- Le lien de reservation prepare par Matt ----------
   Depuis le CRM ("+" > Creer un lien de reservation), Matt envoie a une
   cliente qui a du mal avec le site un lien ?seance=naissance&formule=confort
   (ou ?seance=duo&grossesse=confort&naissance=prestige). Elle arrive sur la
   formule deja choisie, avec un bandeau et un seul bouton : choisir sa
   date. Elle peut encore tout changer, et le prix reste celui du serveur.
   L'adresse ne porte aucune donnee personnelle. */
(function lienPrepare(){
  const seance=paramRetour('seance');
  if(!seance) return;
  const ok=id=>GAMMES.simple.some(g=>g.id===id);
  /* Un lien envoye avant le 30/11/2026 porte encore "essentielle" : il ouvre
     la formule qui l'a remplacee, le Mini-shoot, dont la carte dit ce
     qu'elle comprend. Sans cela, le lien n'ouvrirait plus rien. */
  const formule=id=>id==='essentielle'?'minishoot':id;
  if(seance==='duo'){
    const g=formule(paramRetour('grossesse')), n=formule(paramRetour('naissance'));
    if(!ok(g)||!ok(n)) return;
    state.section='duo'; state.duo.grossesse=g; state.duo.naissance=n;
  } else if(MOT_SEANCE[seance] && ok(formule(paramRetour('formule')))){
    state.section='simple'; state.type=seance; state.gamme=formule(paramRetour('formule'));
  } else return;
  /* Venu d'une page "bon cadeau" (bons-cadeaux/..., 30/11/2026) : le lien
     porte &offrir=1. La formule est la meme, mais c'est la fenetre du bon
     cadeau qui s'ouvre, une fois l'habillage de Noel connu (le prix en
     depend) : voir ouvrirBonPrepare, plus bas. Pas de bandeau de reservation. */
  if(paramRetour('offrir')){
    window.__mbsOffrir={ section:state.section, type:state.type, gamme:state.gamme, grossesse:state.duo.grossesse, naissance:state.duo.naissance };
    return;
  }
  /* Juste sous le titre de la section : c'est la premiere chose qu'elle voit. */
  const head=document.querySelector('#tarifs .head');
  if(!head) return;
  const bloc=document.createElement('div');
  bloc.className='prepare'; bloc.id='prepare';
  head.parentNode.insertBefore(bloc, head.nextSibling);
  /* On l'amene sous ses yeux une fois la page posee. Les photos qui finissent
     de charger plus haut peuvent encore pousser la page : on verifie une
     seconde plus tard, et on recale si besoin. */
  const viser=(doux)=>{ const el=document.getElementById('prepare'); if(el) el.scrollIntoView({behavior:doux?'smooth':'auto',block:'center'}); };
  const aller=()=>{
    setTimeout(()=>viser(true),300);
    setTimeout(()=>{ const el=document.getElementById('prepare'); if(!el) return;
      const r=el.getBoundingClientRect(); if(r.top<0||r.bottom>innerHeight) viser(false); },1600);
  };
  if(document.readyState==='complete') aller(); else addEventListener('load',aller);
})();
function majPrepare(){
  const el=document.getElementById('prepare'); if(!el) return;
  const t=total(), acompte=acomptePour(t);
  let quoi, date='votre date et votre heure';
  if(state.section==='duo'){
    const g=gammeSimple(state.duo.grossesse), n=gammeSimple(state.duo.naissance);
    quoi='votre pack grossesse + naissance : la grossesse en formule '+g.nom+', la naissance en formule '+n.nom;
    date='la date et l\'heure de votre séance grossesse (la séance naissance se cale plus tard, après la naissance)';
  } else quoi='votre séance '+motSeance()+', formule '+currentGamme().nom;
  el.innerHTML='<div class="prepare-t"><b>Votre réservation est prête</b>'
    +'<p>J\'ai préparé '+quoi+' ('+euro(t)+'). Il ne vous reste qu\'à choisir '+date
    +', puis à régler l\'acompte de '+euro(acompte)+' pour bloquer votre créneau. Le solde se règle le jour de la séance.</p></div>'
    +'<button type="button" class="btn btn-coral" id="prepareGo">Choisir ma date</button>';
  document.getElementById('prepareGo').onclick=()=>openBooking(false);
}

render();
chargerDispoNote();

/* =====================================================================
   ASSISTANT DE CHAT (IA)
   Repond aux questions des visiteurs via la fonction mbs-chat du CRM.
   L'historique est conserve sur l'appareil du visiteur (localStorage,
   30 jours) : il retrouve sa conversation meme apres avoir ferme le site.
   ===================================================================== */
(function(){
  const fab=document.getElementById('chatFab');
  const panel=document.getElementById('chatPanel');
  const msgsEl=document.getElementById('chatMsgs');
  const input=document.getElementById('chatInput');
  const sendBtn=document.getElementById('chatSend');
  if(!fab||!panel) return;

  // 09/12/2026 (Matt) : on ne demande plus le nom d'office, il y a la case facultative du rappel
  const HELLO="Bonjour ! Je suis l'assistant du studio. Posez-moi toutes vos questions : tarifs, déroulement des séances, conseils grossesse ou naissance.";
  const MAX_AGE=30*24*3600*1000; // on oublie la conversation au bout de 30 jours
  let hist=[], convId=null, ident={nom:'',tel:'',rappel:false};
  try{
    const saved=JSON.parse(localStorage.getItem('mbsChat')||'null');
    if(saved&&saved.t&&(Date.now()-saved.t)<MAX_AGE){
      hist=Array.isArray(saved.hist)?saved.hist:[];
      convId=saved.convId||null;
      if(saved.ident) ident={nom:String(saved.ident.nom||''),tel:String(saved.ident.tel||''),rappel:!!saved.ident.rappel};
    }else{
      localStorage.removeItem('mbsChat');
    }
  }catch(e){ hist=[]; convId=null; }
  let busy=false, poll=null;

  function save(){
    try{
      localStorage.setItem('mbsChat',JSON.stringify({t:Date.now(),convId,hist:hist.slice(-30),ident}));
    }catch(e){}
  }
  function reset(){
    hist=[]; convId=null; ident={nom:'',tel:'',rappel:false}; stopPoll();
    try{ localStorage.removeItem('mbsChat'); }catch(e){}
    paint(); paintRappel();
  }

  /* LA CASE DU RAPPEL (09/12/2026, demande de Matt) : nom et telephone facultatifs, seulement pour etre
     rappele. Remplis, ils partent avec chaque message ; « Rappelez-moi » previent Matt tout de suite. */
  const rForm=document.getElementById('chatRappelForm');
  const rTexte=rForm?rForm.querySelector('.chat-rappel-t'):null;
  const TEXTE_RAPPEL=rTexte?rTexte.textContent:'';
  const nomIn=document.getElementById('chatNom');
  const telIn=document.getElementById('chatTel');
  const rBtn=document.getElementById('chatRappelBtn');
  const rOk=document.getElementById('chatRappelOk');
  const chiffres=s=>String(s||'').replace(/\D/g,'').length;
  function paintRappel(){
    if(!rForm) return;
    nomIn.value=ident.nom; telIn.value=ident.tel;
    telIn.classList.remove('err');
    if(rTexte){ rTexte.textContent=TEXTE_RAPPEL; rTexte.classList.remove('err'); }
    rForm.hidden=ident.rappel; rOk.hidden=!ident.rappel;
    if(ident.rappel) document.getElementById('chatRappelOkT').textContent='Demande de rappel envoyée à Matt ('+ident.tel+').';
  }
  function visiteur(){
    const v={};
    if(ident.nom.trim()) v.nom=ident.nom.trim().slice(0,60);
    if(ident.tel.trim()) v.tel=ident.tel.trim().slice(0,25);
    return (v.nom||v.tel)?v:null;
  }
  if(rForm){
    nomIn.addEventListener('input',()=>{ ident.nom=nomIn.value; save(); });
    telIn.addEventListener('input',()=>{ ident.tel=telIn.value; telIn.classList.remove('err'); save(); });
    document.getElementById('chatRappel').addEventListener('submit',e=>{
      e.preventDefault();
      if(busy) return;
      ident.nom=nomIn.value; ident.tel=telIn.value;
      if(chiffres(ident.tel)<8){
        telIn.classList.add('err');
        if(rTexte){ rTexte.textContent='Indiquez votre numéro de téléphone pour que Matt puisse vous rappeler.'; rTexte.classList.add('err'); }
        telIn.focus();
        return;
      }
      send('Je souhaite être rappelé(e).',true);
    });
    document.getElementById('chatRappelMod').addEventListener('click',()=>{
      ident.rappel=false; save(); paintRappel(); telIn.focus();
    });
  }
  const QUI={user:'Vous',assistant:'Assistant Mybabyshoot',matt:'Matt de Mybabyshoot'};

  /* LES BOUTONS DE L'ASSISTANT (09/12/2026, demande de Matt : « rediriger la personne suivant la
     demande »). Le serveur ne renvoie qu'un nom de destination de cette liste, jamais une adresse.
     utiliser_bon (un bon cadeau) et utiliser_code (code de reservation, bouton a part demande par Matt) :
     la fenetre « J'ai un bon cadeau ou un code » s'ouvre avec le code deja entre et
     verifie, comme le lien ?code= (validerBon : le serveur seul dit ce que vaut le code). */
  const allerA=id=>{ const el=document.getElementById(id); if(el) el.scrollIntoView({behavior:'smooth',block:'start'}); };
  const avecCode=b=>{ openBookingBon(); if(b.code){ bookState.coupon=b.code; validerBon(b.code); } };
  const ALLER={
    utiliser_bon:{t:'Utiliser mon bon cadeau',tc:c=>'Utiliser mon bon cadeau '+c,f:avecCode},
    utiliser_code:{t:'Entrer mon code et choisir ma date',tc:c=>'Utiliser mon code '+c+' et choisir ma date',f:avecCode},
    reserver:{t:'Réserver ma date',f:()=>openBooking()},
    offrir_bon:{t:'Offrir un bon cadeau',f:()=>{ const g=document.getElementById('giftOpen'); if(g) g.click(); }},
    tarifs:{t:'Voir les formules et les prix',f:()=>allerA('tarifs')},
    galerie:{t:'Voir la galerie photo',f:()=>allerA('galerie')},
    avis:{t:'Lire les avis',f:()=>allerA('avis')},
    itineraire:{t:'Itinéraire vers le studio',lien:'https://www.google.com/maps/dir/?api=1&destination=16+chemin+du+Buisset+69350+La+Mulati%C3%A8re'},
    appeler:{t:'Appeler Matt',lien:'tel:0647765417'},
    /* a la place du formulaire de contact (Matt, 09/12/2026) : le meme lien que les boutons WhatsApp du site */
    whatsapp:{t:'Écrire à Matt sur WhatsApp',lien:'https://wa.me/33647765417?text=Bonjour%20Matteo%2C%20je%20vous%20ecris%20depuis%20votre%20site.%20',wa:true}
  };
  function boutonAller(b){
    const a=b&&ALLER[b.d];
    if(!a) return null;
    const code=b.code?String(b.code).replace(/[^A-Za-z0-9-]/g,'').slice(0,20):'';
    const el=document.createElement(a.lien?'a':'button');
    // js-wa : compte dans les clics WhatsApp du site, comme les autres boutons WhatsApp
    el.className='chat-go'+(a.wa?' chat-go-wa js-wa':'');
    if(a.lien){ el.href=a.lien; if(a.lien.indexOf('http')===0){ el.target='_blank'; el.rel='noopener'; } }
    else{ el.type='button'; el.addEventListener('click',()=>{ closeChat(); a.f({code}); }); }
    if(a.wa){
      // le logo WhatsApp des boutons du site, repris tel quel
      const logo=document.querySelector('.hero-bulle-wa svg, .btn-wa svg');
      if(logo) el.appendChild(logo.cloneNode(true));
    }
    el.appendChild(document.createTextNode((a.tc&&code)?a.tc(code):a.t));
    return el;
  }
  function bubble(role,text,wait,bouton){
    const cls=role==='user'?'moi':(role==='matt'?'matt':'ia');
    const d=document.createElement('div');
    d.className='chat-b '+cls+(wait?' wait':'');
    const w=document.createElement('div');
    w.className='chat-who';
    w.textContent=QUI[role]||QUI.assistant;
    const p=document.createElement('div');
    p.textContent=text;
    d.appendChild(w); d.appendChild(p);
    const go=role==='assistant'?boutonAller(bouton):null;
    if(go) d.appendChild(go);
    msgsEl.appendChild(d);
    msgsEl.scrollTop=msgsEl.scrollHeight;
    return d;
  }
  function paint(){
    msgsEl.innerHTML='';
    bubble('assistant',HELLO);
    hist.forEach(m=>bubble(m.role,m.content,false,m.bouton));
  }
  function openChat(){ panel.classList.add('open'); panel.setAttribute('aria-hidden','false'); paint(); paintRappel(); startPoll(); setTimeout(()=>input.focus(),120); }
  function closeChat(){ panel.classList.remove('open'); panel.setAttribute('aria-hidden','true'); stopPoll(); }

  /* Matt peut reprendre la main depuis son CRM : on va chercher ses reponses */
  function startPoll(){
    stopPoll();
    if(!convId) return;
    poll=setInterval(async ()=>{
      if(busy||!convId) return;
      try{
        const r=await fetch(CRM_API+'/mbs-chat?conv='+encodeURIComponent(convId)+'&after='+hist.length,{cache:'no-store'});
        if(!r.ok) return;
        const j=await r.json();
        if(j&&j.ok&&j.messages&&j.messages.length){
          j.messages.forEach(m=>{
            // on garde le role "matt" pour afficher que c'est bien lui qui repond
            const role=(m.role==='user'||m.role==='matt')?m.role:'assistant';
            hist.push({role,content:m.content});
            if(panel.classList.contains('open')) bubble(role,m.content);
          });
          save();
        }
      }catch(e){}
    },7000);
  }
  function stopPoll(){ if(poll){ clearInterval(poll); poll=null; } }

  fab.addEventListener('click',()=>{ panel.classList.contains('open')?closeChat():openChat(); });
  document.getElementById('chatClose').addEventListener('click',closeChat);
  const newBtn=document.getElementById('chatNew');
  if(newBtn) newBtn.addEventListener('click',()=>{
    if(!hist.length||confirm('Effacer cette conversation et repartir de zéro ?')) reset();
  });

  /* texteImpose et rappel : le bouton « Rappelez-moi » envoie lui-meme son message */
  async function send(texteImpose,rappel){
    const text=(typeof texteImpose==='string'?texteImpose:input.value).trim();
    if(!text||busy) return;
    if(typeof texteImpose!=='string') input.value='';
    hist.push({role:'user',content:text}); save();
    bubble('user',text);
    busy=true; sendBtn.disabled=true; if(rBtn) rBtn.disabled=true;
    const waitB=bubble('assistant','L\'assistant écrit...',true);
    try{
      const corps={convId,message:text,
        history:hist.slice(0,-1).slice(-12).map(m=>({role:m.role==='user'?'user':'assistant',content:m.content}))};
      const v=visiteur();
      if(v) corps.visiteur=v;
      if(rappel===true) corps.rappel=true;
      const r=await fetch(CRM_API+'/mbs-chat',{
        method:'POST',
        headers:{'Content-Type':'application/json'},
        body:JSON.stringify(corps)
      });
      const j=await r.json();
      waitB.remove();
      if(j&&j.convId){ convId=j.convId; save(); startPoll(); }
      if(rappel===true&&j&&j.ok){ ident.rappel=true; save(); paintRappel(); }
      if(j&&j.manual){
        // Matt a repris la main : pas de reponse automatique
        bubble('assistant',"Message transmis à Matt. Restez sur cette fenêtre, il vous répond ici même.",true);
      }else{
        const reply=(j&&j.reply)?j.reply:"Je n'arrive pas à répondre pour le moment. Écrivez à Matt sur WhatsApp, ou appelez-le au 06 47 76 54 17 !";
        const bouton=(j&&j.bouton&&ALLER[j.bouton.d])?{d:j.bouton.d,code:j.bouton.code||''}:((j&&j.reply)?null:{d:'whatsapp'});
        hist.push(bouton?{role:'assistant',content:reply,bouton}:{role:'assistant',content:reply}); save();
        bubble('assistant',reply,false,bouton);
      }
    }catch(e){
      waitB.remove();
      bubble('assistant',"Petit souci de connexion. Réessayez, ou écrivez à Matt sur WhatsApp.",false,{d:'whatsapp'});
    }
    busy=false; sendBtn.disabled=false; if(rBtn) rBtn.disabled=false; input.focus();
  }
  sendBtn.addEventListener('click',()=>send());
  input.addEventListener('keydown',e=>{ if(e.key==='Enter') send(); });
})();

/* =====================================================================
   8bis) HABILLAGE DE NOEL
   Matt l'active depuis son CRM. On retient le dernier theme connu pour
   l'appliquer instantanement a la visite suivante ; le serveur fait foi.
   ===================================================================== */
/* Le 26 decembre 2026 a 0 h, l'habillage s'eteint tout seul, avec l'offre, meme si l'interrupteur du CRM est reste
   sur Noel (Matt, 25/12/2026 : « repasser sur le site normal »). Il se rallume depuis le CRM a partir de novembre
   2027. Memes dates dans index.html (l'habillage retenu, pose avant ce script). */
const NOEL_ETEINT = { du:REMISE_NOEL.fin, au:Date.UTC(2027,9,31,23,0,0) };
function noelEteint(){ const t=Date.now(); return t>=NOEL_ETEINT.du && t<NOEL_ETEINT.au; }
function appliquerTheme(theme){
  const noel = theme === 'noel' && !noelEteint();
  document.documentElement.toggleAttribute('data-noel', noel);
  const tc = document.querySelector('meta[name="theme-color"]');
  if(tc) tc.content = noel ? '#B5122B' : '#FAF4EA';
  try{ localStorage.setItem('mbsTheme', noel?'noel':'normal'); }catch(e){}
  majOffreNoel();
}

/* L'offre de Noel suit l'habillage : visible avec lui, eteinte a la fin
   du code meme si l'habillage reste. html[data-offre] montre l'encadre du
   haut, le bouton Famille et le bouton du mini-shoot des formules
   (css/noel.css). */
function majOffreNoel(){
  const active = offreNoelActive();
  document.documentElement.toggleAttribute('data-offre', active);
  /* Le decor de Noel du studio suit l'habillage, jusqu'au 30 decembre. */
  const decor = document.getElementById('decorNoel');
  if(decor) decor.hidden = !decorNoelVisible();
  if(!offreMiniActive() && state.section==='mini'){
    state.section='simple';
    if(!GAMMES.simple.some(g=>g.id===state.gamme)) state.gamme=GAMMES.simple[0].id;
  }
  /* Le bouton Famille ne se montre que pendant l'offre. */
  if(!active && state.section!=='mini' && state.type==='famille') state.type='grossesse';
  /* Toujours redessiner : les cartes rappellent le code pendant l'offre. */
  render();
}

/* Le compte a rebours : la vraie fin du code, jamais une date qui recule
   a chaque visite. */
let noelFini=false;
function majCompteNoel(){
  if(noelFini) return;
  const reste = Math.max(0, REMISE_NOEL.fin - Date.now());
  const j = Math.floor(reste/864e5), h = Math.floor(reste/36e5)%24,
        m = Math.floor(reste/6e4)%60, s = Math.floor(reste/1e3)%60;
  const deux = n => (n<10?'0':'')+n;
  document.querySelectorAll('[data-compte]').forEach(el=>{
    const v = {j:j, h:deux(h), m:deux(m), s:deux(s)}[el.dataset.compte];
    if(el.textContent !== String(v)) el.textContent = v;
  });
  /* La fin, une seule fois : l'habillage et l'offre s'eteignent et les prix de la grille 2027 s'affichent, meme sur une
     page restee ouverte. Avant le 25/12/2026, la page se redessinait ensuite chaque seconde. */
  if(!reste){
    noelFini=true;
    if(noelEteint() && !/[?&]apercu=noel\b/.test(location.search)) appliquerTheme('normal'); else majOffreNoel();
  }
}
/* Les prix de l'encadre viennent des formules : ecrits en dur, ils
   mentiraient au prochain changement de grille. */
(function(){
  const ul=document.getElementById('onPrix');
  if(ul) ul.innerHTML=GAMMES.simple.map(g=>'<li><span>'+g.nom+'</span> <s>'+euro(g.prix)+'</s> <b>'+euro(g.prix-REMISE_NOEL.montant)+'</b></li>').join('');
})();
majOffreNoel();
majCompteNoel();
setInterval(majCompteNoel, 1000);
document.querySelectorAll('.js-mini').forEach(b=>b.addEventListener('click',e=>{ e.preventDefault(); ouvrirMini(); }));
/* Le bouton « Voir les dimanches » de l'encadre de Noel (13/11/2026) : le calendrier des disponibilites, ouvert
   directement sur decembre, avec le petit texte du supplement. */
function voirDimanches(){
  openBooking(true);
  bookState.viewMonth=DIMANCHES_DECEMBRE.dates[0].slice(0,7);
  bookState.dimanches=true;   // loadAvailability choisit alors le premier dimanche libre
}
document.querySelectorAll('.js-dimanches').forEach(b=>b.addEventListener('click',e=>{ e.preventDefault(); voirDimanches(); }));
/* L'annonce des dimanches sans supplement (09/12/2026) : seulement les dimanches a venir, et plus rien apres le
   dernier. Les textes [data-dimanches] (annonce et encadre de Noel) prennent les memes dates. */
(function annonceDimanches(){
  const liste=dimanchesAVenir();
  if(liste.length) document.querySelectorAll('[data-dimanches]').forEach(el=>{ el.textContent=texteDimanches(liste); });
  const a=document.getElementById('dimAnnonce');
  if(a) a.hidden=!liste.length;
})();
/* Le bouton « Voir les dates de décembre » du decor de Noel (23/11/2026) : le calendrier des disponibilites, ouvert
   sur decembre, premier jour libre de la periode du decor. */
function voirDecor(){
  openBooking(true);
  bookState.viewMonth=DECOR_NOEL.du.slice(0,7);
  bookState.decor=true;       // loadAvailability choisit alors le premier jour libre du decor
}
document.querySelectorAll('.js-decor').forEach(b=>b.addEventListener('click',e=>{ e.preventDefault(); voirDecor(); }));
/* La petite video du decor (envoyee par Matt le 23/11/2026), muette et en boucle. Elle ne se charge et ne tourne que
   lorsqu'elle est a l'ecran : chez Netlify la bande passante se paie, et beaucoup de visiteurs ne descendent pas
   jusque-la. Bloc cache (habillage eteint, 30 decembre passe) : elle n'est jamais a l'ecran, donc jamais chargee.
   Un clic la met en pause ou la relance ; avec « moins d'animations » regle sur l'appareil, elle attend ce clic. */
(function(){
  const v=document.getElementById('decorVideo'); if(!v) return;
  const jouer=()=>{ v.muted=true; const p=v.play(); if(p&&p.catch) p.catch(()=>{}); };
  v.addEventListener('click',()=>{ if(v.paused) jouer(); else v.pause(); });
  const calme=window.matchMedia&&window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if(calme||!('IntersectionObserver' in window)) return;
  new IntersectionObserver(es=>es.forEach(e=>{ if(e.isIntersecting) jouer(); else v.pause(); }),{threshold:.35}).observe(v);
})();

/* Le serveur fait foi : on le lit a chaque visite, sans bloquer la page.
   CRM_API est declare plus bas dans ce fichier : on attend la fin de la
   lecture du script avant d'y toucher.
   En apercu (?apercu=noel), on ne demande rien au serveur et on ne retient
   rien : l'habillage pose par index.html reste le temps de la visite. */
setTimeout(()=>{
  /* Une fois l'habillage connu (ou la lecture ratee), le bon cadeau prepare
     par une page bons-cadeaux/ peut s'ouvrir : son prix est le bon. */
  const suite=()=>{ if(window.__ouvrirBonPrepare) window.__ouvrirBonPrepare(); };
  if(/[?&]apercu=noel\b/.test(location.search)){ suite(); return; }
  fetch(CRM_API+'/mbs-theme',{cache:'no-store'})
    .then(r=>r.json())
    .then(j=>{ if(j&&j.theme) appliquerTheme(j.theme); })
    .catch(()=>{})
    .then(suite);
},0);

/* =====================================================================
   9) BON CADEAU (achat)
   La formule est deja choisie dans le configurateur : le bouton "Offrir un
   bon cadeau" ouvre directement le formulaire de personnalisation.
   L'acheteur paie la totalite et recoit un bon imprimable (bon.html).
   ===================================================================== */
(function(){
  const modal=document.getElementById('giftModal');
  const body=document.getElementById('giftBody');
  const openBtn=document.getElementById('giftOpen');
  const closeBtn=document.getElementById('giftClose');
  if(!modal||!body||!openBtn) return;

  const OFFRES=(window.MBS_BON&&MBS_BON.OFFRES_CADEAU)||[];

  /* La formule choisie dans le configurateur -> l'offre correspondante.
     Le pack porte les deux formules dans son identifiant,
     "duo-confort-prestige" : la grossesse d'abord, la naissance ensuite. */
  function offreCourante(){
    /* Le mini-shoot s'offre aussi (bon de 18 mois, en semaine), seulement
       pendant l'offre. */
    if(state.section==='mini') return offreMiniActive()?(OFFRES.find(o=>o.id==='mini')||null):null;
    const id=state.section==='duo'
      ? 'duo-'+state.duo.grossesse+'-'+state.duo.naissance
      : state.gamme;
    return OFFRES.find(o=>o.id===id)||null;
  }

  function err(t){ const e=document.getElementById('giftErr'); if(e){ e.textContent=t; e.classList.add('show'); } }

  /* Le prix d'une offre, avant Noel : celui de la formule pour la seance choisie, ou du pack. Le serveur refait le
     calcul (prixBon, mbs-lib.mjs). Avant la grille 2027, c'est le prix ecrit dans OFFRES_CADEAU. */
  function prixOffre(offre){
    if(!grille2027() || offre.ancien || offre.id==='mini') return offre.prix;
    const m=/^duo-(minishoot|confort|prestige)-(minishoot|confort|prestige)$/.exec(offre.id||'');
    return m ? prixPaireDuo(m[1],m[2]).prix : prixFormule(offre.id,state.type);
  }

  function render(){
    const offre=offreCourante();
    if(!offre){
      body.innerHTML='<div class="book-info">'+'Choisissez d\'abord une formule ci-contre, puis revenez ici.'
        +'<br><br>Une question ? Appelez Matt au 06 47 76 54 17.</div>';
      return;
    }
    const duo=offre.duo;
    /* Le bon dit pour quelle seance il vaut : les quatre types, ou le pack. */
    const quoi=duo?'Séances grossesse et naissance':('Séance '+motSeance());
    body.innerHTML=
      '<div class="book-head"><span class="book-eyebrow">Bon cadeau</span><h3>Offrir cette séance</h3>'
      +'<p class="book-recap">Formule '+offre.nom+' <span>'+quoi+' · '+(prixBaseCadeau(offre)<prixOffre(offre)?'<s>'+euro(prixOffre(offre))+'</s> ':'')+euro(prixBaseCadeau(offre))+'</span></p>'
      +(packNoelCadeau(offre)
        ? '<p class="gift-noel">Pour Noël, le pack est aux prix de Noël : <b>100 € de moins sur chaque séance</b>. Le bon est valable 18 mois.</p>'
        : '')
      +(noelPossible(offre)
        ? '<p class="gift-noel">Pour Noël, offrez-la à une amie, une sœur, une collègue : une séance famille, par exemple. Le bon est valable 18 mois.</p>'
        : '')
      +'</div>'
      +'<div class="frow"><div class="field"><label for="gPrenom">Votre prénom</label><input id="gPrenom" type="text" autocomplete="given-name"></div>'
      +'<div class="field"><label for="gNom">Votre nom</label><input id="gNom" type="text" autocomplete="family-name"></div></div>'
      +'<div class="frow"><div class="field"><label for="gEmail">Votre email</label><input id="gEmail" type="email" autocomplete="email"></div>'
      +'<div class="field"><label for="gTel">Votre téléphone</label><input id="gTel" type="tel" autocomplete="tel"></div></div>'
      +'<div class="frow"><div class="field"><label for="gPour">Pour qui ?</label><input id="gPour" type="text" placeholder="Son prénom"></div>'
      +'<div class="field"><label for="gMot">Petit mot sur le bon</label><input id="gMot" type="text" maxlength="120" placeholder="Ex : Félicitations !"></div></div>'
      +'<p class="gift-note">Ces deux champs sont facultatifs ; ils seront imprimés sur le bon.</p>'
      +'<div class="field" style="margin-top:4px"><label>Habillage du bon</label>'
      +'<div id="gStyles"></div><p class="gift-note" id="gStyleNom" style="margin-top:6px"></p></div>'
      +'<div id="gApercuZone" style="margin:2px 0 12px"></div>'
      +'<div class="book-sum"><div class="book-sum-l"><span>Formule '+offre.nom+'</span><b>'+euro(offre.duo?prixBaseCadeau(offre):prixOffre(offre))+'</b></div>'
      +(noelPossible(offre)?'<div class="book-sum-l promo"><span>Prix de Noël</span><b>- '+euro(REMISE_NOEL.montant)+'</b></div>':'')
      +'<div class="book-sum-note">'+(offre.id==='mini'
        ? 'Le bon couvre un mini-shoot de 45 minutes avec 5 photos retouchées (sans les photos brutes). Il est valable 18 mois, en semaine sur mes créneaux habituels. '
        /* Celui qui offre doit savoir ce que le bon comprend (30/11/2026). */
        : offre.id==='minishoot'
        ? 'Le Mini-shoot comprend la séance et 5 photos retouchées, sans les photos brutes (elles sont offertes à partir de la formule Confort). '
        : /minishoot/.test(offre.id||'')
        ? 'Dans le pack, les photos brutes sont offertes pour une séance en Confort ou en Prestige, pas pour une séance en Mini-shoot. '
        : '')+'Le bon couvre la formule ; les options éventuelles restent au choix de la personne. '
      +'Après le paiement vous recevez le bon à imprimer, avec son code unique. Elle choisira sa date elle-même. Le bon s\'utilise en une seule fois.</div></div>'
      +'<div class="book-err" id="giftErr"></div>'
      +'<div class="book-actions"><button type="button" class="btn btn-ghost" id="gCancel">Annuler</button>'
      +'<button type="button" class="btn btn-coral" id="gPay">Payer '+euro(prixBaseCadeau(offre))+'</button></div>'
      /* Le meme bouton que sur le configurateur de seance, a l'identique :
         celui qui a hesite entre offrir une seance et l'acheter pour lui
         retrouve le meme geste au meme endroit. */
      +'<button type="button" id="gPay3" class="tf"><span class="tf-p">3x</span>'
      +'<span class="tf-t"><b>Régler le bon cadeau en 3 fois</b>'+mensualite3(prixBaseCadeau(offre))+' par mois, sans frais, avec Klarna</span>'
      +'<span class="tf-fl">&rsaquo;</span></button>';
    document.getElementById('gCancel').addEventListener('click',close);
    document.getElementById('gPay').addEventListener('click',function(){ payer('carte'); });
    document.getElementById('gPay3').addEventListener('click',function(){ payer('3x'); });
    renderStyles(offre);
    lancerApercu(offre);
    // le bon se redessine pendant la frappe : on voit son cadeau se composer
    ['gPour','gMot'].forEach(function(id){
      const el=document.getElementById(id);
      if(el) el.addEventListener('input',function(){ majApercu(offre); });
    });
  }

  /* Le bon d'une seance unique, pendant l'offre de Noel : 100 euros de moins. */
  function noelPossible(offre){ return !!offre && !offre.duo && offre.id!=='mini' && offreNoelActive(); }
  /* Le bon d'un pack pendant Noel : les prix de Noel des deux seances
     (mbs-gift le recalcule). Plus de photos imprimees offertes (16/11/2026). */
  function packNoelCadeau(offre){ return !!offre && offre.duo && !offre.ancien && offreNoelActive(); }
  /* Ce que coute le bon : les prix de Noel pendant l'offre (le serveur
     refait le calcul). */
  function prixBaseCadeau(offre){
    const m=/^duo-(minishoot|confort|prestige)-(minishoot|confort|prestige)$/.exec(offre.id||'');
    if(packNoelCadeau(offre) && m) return prixPaireDuo(m[1],m[2]).prix;
    return prixOffre(offre)-(noelPossible(offre)?REMISE_NOEL.montant:0);
  }

  /* moyen vaut 'carte' ou '3x'. Le choix est fait ICI, avant Stripe, pour
     que sa page n'affiche qu'un seul moyen de paiement. Lui en presenter
     deux ferait reapparaitre l'ecran Link par-dessus Klarna, et l'acheteur
     devrait deviner qu'il faut cliquer "payer autrement" pour arriver a ce
     qu'il vient justement de demander. */
  async function payer(moyen){
    const offre=offreCourante();
    if(!offre) return;
    const val=id=>{const el=document.getElementById(id);return el?el.value.trim():'';};
    const prenom=val('gPrenom'), email=val('gEmail');
    if(!prenom||!email){ err('Indiquez au moins votre prénom et votre email.'); return; }
    const btn=document.getElementById(moyen==='3x'?'gPay3':'gPay');
    const btnAutre=document.getElementById(moyen==='3x'?'gPay':'gPay3');
    const texteInitial=btn.innerHTML;
    btn.disabled=true; if(btnAutre) btnAutre.disabled=true;
    btn.textContent='Redirection vers le paiement...';
    try{
      const r=await fetch(CRM_API+'/mbs-gift',{method:'POST',headers:{'Content-Type':'application/json'},
        body:JSON.stringify({offre:offre.id,seance:offre.duo?'duo':state.type,prenom,nom:val('gNom'),email,tel:val('gTel'),
          pour:val('gPour'),message:val('gMot'),style:styleChoisi,paiement:moyen==='3x'?'3x':'carte'})});
      const j=await r.json();
      if(j&&j.ok&&j.url){ window.location.href=j.url; return; }
      err("Le paiement en ligne n'est pas disponible pour le moment. Appelez Matt au 06 47 76 54 17.");
    }catch(e){ err('Une erreur est survenue. Réessayez, ou appelez le 06 47 76 54 17.'); }
    btn.disabled=false; if(btnAutre) btnAutre.disabled=false;
    btn.innerHTML=texteInitial;
  }

  function open(){ modal.classList.add('show'); document.body.style.overflow='hidden'; render(); }
  function close(){ modal.classList.remove('show'); document.body.style.overflow=''; }

  openBtn.addEventListener('click',open);
  if(closeBtn) closeBtn.addEventListener('click',close);
  fermerAuFond(modal,close);

  /* Le bon cadeau prepare par une page bons-cadeaux/ (lien &offrir=1,
     30/11/2026) : on repose la seance et la formule du lien (l'habillage
     vient d'arriver et a pu remettre "famille" sur "grossesse"), puis la
     fenetre du bon s'ouvre. La seance famille ne se vend que pendant
     l'offre de Noel : hors offre, on montre seulement les formules. */
  window.__ouvrirBonPrepare=function(){
    const p=window.__mbsOffrir;
    if(!p || p.fait || /[?&]cadeau=ok(&|$)/.test(location.search)) return;
    p.fait=true;
    if(p.section!=='duo' && p.type==='famille' && !offreNoelActive()){ gotoTarifs(signalerBonCadeau); return; }
    state.section=p.section; state.type=p.type; state.gamme=p.gamme;
    state.duo.grossesse=p.grossesse; state.duo.naissance=p.naissance;
    /* window.render : le configurateur (ici, "render" est celui de la fenetre du bon) */
    window.render();
    open();
  };

  /* Les quinze habillages, en pastilles. Chacune montre le fond reel et la
     couleur d'accent : on choisit avec les yeux, pas avec un nom. */
  let styleChoisi = (typeof MBS_BON !== 'undefined') ? MBS_BON.STYLE_DEFAUT : 'creme';
  /* Les habillages de Noel ne se proposent que pendant l'offre, en tete de
     liste, et le premier est pre-choisi. Un bon deja vendu garde le sien
     toute l'annee : bon.js sait toujours le dessiner. */
  let stylesNoelVus=false;
  function renderStyles(offre){
    const z=document.getElementById('gStyles');
    if(!z || typeof MBS_BON==='undefined') return;
    const noel=offreNoelActive();
    /* Les bons avec photos (01/12/2026) dependent de la seance : la meme case
       ne montre pas la meme photo pour une grossesse et pour une naissance,
       et une case peut ne pas exister pour une seance. */
    const seance=offre.duo?'duo':state.type;
    const hab=function(id){ return MBS_BON.habillage(id, seance); };
    const liste=MBS_BON.STYLES.filter(st=>(noel||!st.noel)&&hab(st.id).dispo).sort((a,b)=>(b.noel?1:0)-(a.noel?1:0));
    /* Pendant l'offre, le premier bon de Noel illustre est pre-choisi. */
    if(noel && !stylesNoelVus){ stylesNoelVus=true; if(styleChoisi===MBS_BON.STYLE_DEFAUT) styleChoisi=(liste.find(st=>st.decor&&st.noel)||liste[0]).id; }
    if(!liste.some(st=>st.id===styleChoisi)) styleChoisi=MBS_BON.STYLE_DEFAUT;
    /* Les bons illustres et les bons avec photos (30/11/2026) se choisissent
       sur une vignette, le bon lui-meme en petit : une pastille de couleur
       ne dirait rien d'un dessin. Les habillages unis gardent leur pastille. */
    const bouton=function(st){
      const h=hab(st.id);
      return '<button type="button" class="gstyle'+(st.decor?' gstyle-img':'')+(st.id===styleChoisi?' on':'')+'"'
        +' data-s="'+st.id+'" title="'+h.nom+'" aria-label="'+h.nom+'"'
        +' style="background:'+h.fond+'">'
        +(st.decor?'<canvas></canvas>':'<span class="gstyle-a" style="background:'+st.accent+'"></span>')+'</button>';
    };
    const dessines=liste.filter(st=>st.decor), unis=liste.filter(st=>!st.decor);
    z.innerHTML=(dessines.length?'<div class="gstyles gstyles-img">'+dessines.map(bouton).join('')+'</div>':'')
      +'<div class="gstyles">'+unis.map(bouton).join('')+'</div>';
    const nommer=function(){ const n=document.getElementById('gStyleNom'); if(n) n.textContent='Habillage choisi : '+hab(styleChoisi).nom; };
    nommer();
    z.querySelectorAll('.gstyle').forEach(function(b){
      b.addEventListener('click',function(){
        styleChoisi=b.dataset.s;
        z.querySelectorAll('.gstyle').forEach(function(x){ x.classList.toggle('on', x===b); });
        nommer();
        dessinerApercu(offre);
      });
    });
    /* Les vignettes : le vrai dessin du bon, en petit. Un bon avec photos
       attend ses photos (leur petite copie, "vignette") ; un echec laisse la
       couleur de fond, sans gener. */
    z.querySelectorAll('.gstyle-img').forEach(function(b){
      const d=Object.assign(donneesApercu(offre, b.dataset.s), { vignette:true }), cv=b.querySelector('canvas');
      MBS_BON.pretesPourDessiner(d).then(function(){ try{ MBS_BON.dessiner(cv, d, 0.1); }catch(e){} }).catch(function(){});
    });
  }

  /* Apercu du bon, dessine avec le meme code que le vrai. Le montant n'y
     figure pas, c'est un cadeau : ce qu'on montre, c'est la formule, le
     petit mot et le code.

     On garde le meme canvas d'un rendu a l'autre et on le laisse dans la
     page tel quel, sans le convertir en image : encoder un JPEG de
     2480 x 1748 a chaque touche frappee saccaderait sur telephone. */
  let apercuPret = false, apercuCanvas = null, apercuTimer = 0;

  async function lancerApercu(offre){
    const zone = document.getElementById('gApercuZone');
    if(!zone || typeof MBS_BON === 'undefined') return;
    zone.innerHTML = '<div class="book-info">Préparation de l\'aperçu...</div>';
    try{
      await MBS_BON.pretesPourDessiner();
      apercuCanvas = document.createElement('canvas');
      apercuCanvas.style.cssText = 'width:100%;height:auto;border-radius:12px;display:block;box-shadow:0 6px 22px rgba(50,38,25,.16)';
      zone.innerHTML = '';
      zone.appendChild(apercuCanvas);
      const n = document.createElement('p');
      n.className = 'gift-note';
      n.style.marginTop = '8px';
      n.textContent = 'Aperçu en direct. Le code sera unique, et aucun prix n\'est imprimé sur le bon.';
      zone.appendChild(n);
      apercuPret = true;
      dessinerApercu(offre);
    }catch(e){
      zone.innerHTML = '<div class="book-info">Aperçu indisponible pour le moment.</div>';
    }
  }

  /* Pendant la frappe, on attend une courte pause avant de redessiner :
     redessiner a chaque lettre ne servirait a rien et couterait cher. */
  function majApercu(offre){
    if(!apercuPret) return;
    clearTimeout(apercuTimer);
    apercuTimer = setTimeout(function(){ dessinerApercu(offre); }, 220);
  }

  /* Ce que montre l'apercu (et les vignettes, avec un autre habillage). */
  function donneesApercu(offre, style){
    const lire = function(id){ const e = document.getElementById(id); return e ? e.value.trim() : ''; };
    const exp = new Date(Date.now() + 18*30*86400000);
    return {
      style: style || styleChoisi,
      /* Meme libelle que le vrai bon (mbs-gift). */
      formule: offre.nom,
      seance: offre.duo ? 'duo' : state.type,
      // tant que les champs sont vides, on montre un exemple plutot qu'un blanc
      pour: lire('gPour') || 'Camille',
      message: lire('gMot') || 'Félicitations, profitez bien de ce moment !',
      code: 'EXEMPL',
      expire: exp.toISOString().slice(0,10)
    };
  }
  function dessinerApercu(offre){
    if(!apercuPret || !apercuCanvas) return;
    const d = donneesApercu(offre);
    const tracer = function(){ try{ MBS_BON.dessiner(apercuCanvas, d); }catch(e){} };
    /* Un bon avec photos se dessine une fois ses photos arrivees (elles ne
       se chargent qu'a ce moment-la) ; si l'acheteuse a change d'habillage
       entre-temps, on ne dessine pas par-dessus son nouveau choix. */
    if(MBS_BON.photosManquantes && MBS_BON.photosManquantes(d)){
      MBS_BON.pretesPourDessiner(d).then(function(){ if(d.style===styleChoisi) tracer(); }).catch(function(){});
    } else tracer();
  }

  // retour de Stripe apres l'achat : on renvoie vers la page du bon imprimable
  if(/[?&]cadeau=ok(&|$)/.test(location.search)){
    const sid=(location.search.match(/[?&]session_id=([^&]+)/)||[])[1]||'';
    MESURE.cadeau(paramRetour('valeur'), sid);
    modal.classList.add('show'); document.body.style.overflow='hidden';
    body.innerHTML='<div class="book-head"><span class="book-eyebrow">Merci</span><h3>Votre bon cadeau est prêt</h3>'
      +'<p class="book-recap">Il part aussi par email <span>Pensez à vérifier vos spams</span></p></div>'
      +'<div class="book-sum"><div class="book-sum-note">Vous pouvez le télécharger en image pour l\'imprimer et l\'offrir en main propre, '
      +'ou simplement transmettre le code. Le bénéficiaire choisira sa date sur ce site.</div></div>'
      +'<div class="book-actions"><button type="button" class="btn btn-ghost" id="gDone">Fermer</button>'
      +'<a class="btn btn-coral" href="bon.html?session='+encodeURIComponent(sid)+'">Voir et imprimer le bon</a></div>';
    const d=document.getElementById('gDone');
    if(d)d.addEventListener('click',()=>{ close(); history.replaceState(null,'',location.pathname); });
  }
})();

/* =====================================================================
   RETOUR DE STRIPE APRES UNE RESERVATION
   Sans cet ecran, la cliente qui vient de payer son acompte revenait sur
   l'accueil sans un mot : elle croit que le paiement a echoue.
   C'est aussi ici que se compte la conversion Google Ads.
   ===================================================================== */
(function(){
  const propre = () => history.replaceState(null,'',location.pathname);

  if(/[?&]reservation=ok(&|$)/.test(location.search)){
    const sid = paramRetour('session_id');
    /* Seul un supplement (dimanche, jumeaux) a ete paye (seance reglee par un bon ou un code) : ce n'est pas
       une vente de seance, Google Ads ne la compte pas, et il n'y a rien a payer le jour J. */
    const supSeul = paramRetour('supplement')==='1';
    if(!supSeul) MESURE.reservation(paramRetour('valeur'), sid);

    bookModal.classList.add('show');
    document.body.style.overflow='hidden';
    bookBody.innerHTML =
      '<div class="book-head"><span class="book-eyebrow">Merci</span>'
      +'<h3>Votre séance est réservée</h3>'
      +'<p class="book-recap">Un email de confirmation vient de partir <span>Pensez à vérifier vos spams</span></p></div>'
      +'<div class="book-sum"><div class="book-sum-note">'
      +(supSeul
          ? 'Votre supplément est bien réglé et votre créneau vous est réservé. '
            +'Vous retrouverez la date, l\'heure et la facture du supplément dans l\'email. Il n\'y aura rien à payer le jour de la séance.'
          : paramRetour('integral')==='1'
          ? 'Votre séance est réglée en totalité et votre créneau vous est réservé. '
            +'Vous retrouverez la date, l\'heure et votre facture dans l\'email. Il n\'y aura rien à payer le jour de la séance.'
          : 'Votre acompte est bien encaissé et votre créneau vous est réservé. '
            +'Vous retrouverez la date, l\'heure et votre facture dans l\'email. Le solde se règle le jour de la séance, au studio.')
      +'<br><br>'
      +'Une question d\'ici là ? Appelez-moi ou écrivez-moi sur WhatsApp au 06 47 76 54 17.</div></div>'
      +'<div class="book-actions"><button type="button" class="btn btn-coral" id="resaDone">Parfait, merci</button></div>';
    const b=document.getElementById('resaDone');
    if(b) b.addEventListener('click',()=>{ closeBooking(); propre(); });
  }

  if(/[?&]reservation=annulee(&|$)/.test(location.search)){
    bookModal.classList.add('show');
    document.body.style.overflow='hidden';
    bookBody.innerHTML =
      '<div class="book-head"><span class="book-eyebrow">Paiement interrompu</span>'
      +'<h3>Rien n\'a été prélevé</h3>'
      +'<p class="book-recap">Votre créneau reste disponible encore quelques minutes</p></div>'
      +'<div class="book-sum"><div class="book-sum-note">Vous pouvez reprendre la réservation quand vous voulez. '
      +'Si quelque chose vous a bloqué, appelez-moi au 06 47 76 54 17, on la fait ensemble.</div></div>'
      +'<div class="book-actions"><button type="button" class="btn btn-ghost" id="resaKo">Fermer</button>'
      +'<button type="button" class="btn btn-coral" id="resaRetry">Reprendre</button></div>';
    const f=document.getElementById('resaKo');
    if(f) f.addEventListener('click',()=>{ closeBooking(); propre(); });
    const r=document.getElementById('resaRetry');
    if(r) r.addEventListener('click',()=>{ propre(); openBooking(); });
  }
})();

/* =====================================================================
   MESURE D'AUDIENCE MAISON

   Rien ne part chez un tiers et aucun identifiant de visiteur n'existe :
   le navigateur retient seulement la DATE a laquelle il a deja ete
   compte, pour ne pas l'etre deux fois le meme jour. Le serveur ne
   manipule que des compteurs.

   C'est ce qui permet a cette mesure de ne pas dependre du bandeau de
   consentement, contrairement a la balise publicitaire : la CNIL exempte
   la mesure d'audience strictement interne, sans suivi entre sites et
   sans transmission a un tiers.

   Place en fin de fichier : CRM_API est declare plus haut, et le lire
   avant sa declaration ferait echouer tout le script.
   ===================================================================== */
(function(){
  const API = CRM_API + '/mbs-stats';
  const CLE_JOUR = 'mbs_audience_jour';

  function envoyer(o){
    try{
      const s = JSON.stringify(o);
      // sendBeacon part meme si la page se ferme dans la seconde, mais
      // seulement en text/plain : tout autre type oblige le navigateur a une
      // verification CORS prealable qu'il ne sait pas faire depuis un beacon,
      // et l'envoi est abandonne sans le moindre message. Le serveur lit le
      // corps quel que soit le type annonce.
      if(navigator.sendBeacon){
        if(navigator.sendBeacon(API, new Blob([s], { type:'text/plain;charset=UTF-8' }))) return;
      }
      fetch(API, { method:'POST', headers:{'Content-Type':'application/json'},
                   body:s, keepalive:true }).catch(function(){});
    }catch(e){}
  }

  function premiereFoisAujourdhui(){
    const jour = new Date().toISOString().slice(0,10);
    try{
      if(localStorage.getItem(CLE_JOUR) === jour) return false;
      localStorage.setItem(CLE_JOUR, jour);
    }catch(e){ return true; }
    return true;
  }

  /* D'ou vient la visite. gclid est pose par Google sur les clics
     publicitaires, c'est le signal le plus fiable. */
  const gclid = /[?&]gclid=/.test(location.search);
  const utm = (location.search.match(/[?&]utm_(?:source|medium)=([^&]*)/) || [])[1] || '';
  envoyer({ type:'vue', nouveau: premiereFoisAujourdhui(),
            ref: document.referrer || '', utm: gclid ? 'google-ads' : utm });

  /* Temps passe. Mesure une seule fois, quand la page est quittee ou
     mise en arriere-plan. Sous-estime le visiteur qui revient, ce qui
     vaut mieux que de le compter deux fois. */
  const debut = Date.now();
  let envoye = false;
  function fin(){
    if(envoye) return;
    envoye = true;
    envoyer({ type:'duree', secondes: Math.round((Date.now() - debut) / 1000) });
  }
  document.addEventListener('visibilitychange', function(){ if(document.hidden) fin(); });
  window.addEventListener('pagehide', fin);

  /* Clics sur ce qui compte. Tout le reste est ignore, pour ne pas noyer
     l'information utile sous le bruit. */
  function nomDuClic(el){
    if(!el || !el.closest) return '';
    // du plus precis au plus general : sinon tout retomberait sur l'ancre
    if(el.closest('.js-availability')) return 'disponibilites';
    if(el.closest('.js-reserve'))      return 'reserver';
    if(el.closest('.js-gift-nav'))     return 'bon_cadeau';
    if(el.closest('#heroBon'))         return 'bon_cadeau';
    if(el.closest('.js-wa'))           return 'whatsapp';
    const a = el.closest('a');
    if(!a) return '';
    const h = a.getAttribute('href') || '';
    if(h.indexOf('tel:') === 0) return 'telephone';
    if(h.indexOf('maps') > -1) return 'itineraire';
    if(h.indexOf('instagram') > -1) return 'instagram';
    if(h.indexOf('tiktok') > -1) return 'tiktok';
    if(h.indexOf('legal') > -1) return 'mentions';
    if(h.charAt(0) === '#') return h.slice(1);
    return '';
  }
  document.addEventListener('click', function(e){
    const n = nomDuClic(e.target);
    if(n) envoyer({ type:'clic', quoi:n });
  }, true);
})();


/* =====================================================================
   D'OU VIENT LA CLIENTE

   Sert a une seule chose : savoir ce que la publicite rapporte vraiment,
   en mettant face a face le chiffre d'affaires qu'elle amene et ce
   qu'elle coute.

   On ne retient qu'une CATEGORIE, jamais un identifiant : "Google Ads",
   "Instagram", "Google", "Direct". Le gclid n'est pas conserve. Rien ici
   ne permet de reconnaitre quelqu'un, ni de le suivre d'un site a
   l'autre.

   Derniere origine non directe, sur 30 jours. C'est le modele
   d'attribution courant : quelqu'un qui arrive par une annonce, repart,
   puis revient en tapant l'adresse reste attribue a l'annonce.
   ===================================================================== */
const ORIGINE_CLE = 'mbs_origine';
const ORIGINE_JOURS = 30;

function categorieVisite(){
  if(/[?&]gclid=/.test(location.search)) return 'Google Ads';
  const brut = (location.search.match(/[?&]utm_(?:source|medium)=([^&]*)/) || [])[1] || '';
  let u = '';
  try{ u = decodeURIComponent(brut).toLowerCase(); }catch(e){ u = brut.toLowerCase(); }
  if(u.indexOf('google')>-1 || u==='cpc' || u==='ads') return 'Google Ads';
  if(u.indexOf('insta')>-1)  return 'Instagram';
  if(u.indexOf('tiktok')>-1) return 'TikTok';
  const r = (document.referrer || '').toLowerCase();
  if(!r || r.indexOf('mybabyshoot')>-1) return 'Direct';
  if(r.indexOf('google')>-1)    return 'Google';
  if(r.indexOf('instagram')>-1) return 'Instagram';
  if(r.indexOf('tiktok')>-1)    return 'TikTok';
  if(r.indexOf('facebook')>-1)  return 'Facebook';
  if(r.indexOf('bing')>-1 || r.indexOf('duckduck')>-1 || r.indexOf('ecosia')>-1) return 'Autre moteur';
  return 'Autre site';
}

/* Une visite directe n'ecrase pas une provenance connue : sinon revenir sur
   le site par ses favoris effacerait l'annonce qui a amene la cliente.

   Et une provenance GRATUITE n'ecrase pas une provenance PAYANTE. Personne
   ne reserve un photographe a la premiere visite : on clique sur une
   annonce, on reflechit, on revient deux jours plus tard par une recherche
   Google ordinaire. Sans cette regle, la seconde visite effacait l'annonce
   et la reservation etait attribuee au referencement naturel. C'etait le
   cas normal, pas le cas rare. */
(function memoriserOrigine(){
  const c = categorieVisite();
  if(c === 'Direct') return;
  try{
    const o = JSON.parse(localStorage.getItem(ORIGINE_CLE) || 'null');
    const encoreValable = o && o.c && (Date.now() - o.t) <= ORIGINE_JOURS * 864e5;
    if(encoreValable && o.c === 'Google Ads' && c !== 'Google Ads') return;
    localStorage.setItem(ORIGINE_CLE, JSON.stringify({ c: c, t: Date.now() }));
  }catch(e){}
})();

function origineMemorisee(){
  try{
    const o = JSON.parse(localStorage.getItem(ORIGINE_CLE) || 'null');
    if(!o || !o.c) return 'Direct';
    if(Date.now() - o.t > ORIGINE_JOURS * 864e5) return 'Direct';
    return String(o.c).slice(0, 20);
  }catch(e){ return 'Direct'; }
}


/* =====================================================================
   COMMENT REGLER : acompte, ou tout maintenant en trois fois

   Klarna verse la totalite au studio des la reservation et se fait
   rembourser par la cliente en trois mensualites. Le studio n'attend
   plus le solde du jour J, et la cliente n'a plus a sortir 300 ou 700
   euros d'un coup en pleine preparation d'arrivee.

   Le choix n'apparait que s'il y a vraiment un solde a etaler : sur un
   bon cadeau qui couvre tout, ou si le total egale l'acompte, il n'y a
   rien a proposer.
   ===================================================================== */
function choixReglement(totalNet, remise){
  if(bookState.giftOnly) return '';
  const acompte = Math.max(0, Math.min(bookState.acompte, totalNet));
  if(acompte >= totalNet) return '';               // rien a etaler
  const integral = bookState.paiement === 'integral';
  const parMois = mensualite3(totalNet);

  const carte = (mode, titre, detail, actif) =>
    '<button type="button" class="regl' + (actif ? ' on' : '') + '" data-regl="' + mode + '">'
      + '<span class="regl-pt"></span>'
      + '<span class="regl-txt"><b>' + titre + '</b>' + detail + '</span>'
    + '</button>';

  return '<div class="regl-bloc">'
    + '<div class="regl-lab">Comment souhaitez-vous régler ?</div>'
    + carte('acompte', 'Acompte de ' + euro(acompte),
        'Le solde de ' + euro(totalNet - acompte) + ' se règle le jour de la séance.', !integral)
    /* "Tout regler" disait la verite comptable mais pas ce que vit la
       cliente : elle ne sort pas tout d'un coup, elle etale. Le titre dit
       donc ce qu'elle achete et comment, pas le solde du studio. */
    + carte('integral', 'Régler la séance en 3 fois',
        parMois + ' par mois pendant 3 mois avec Klarna, sans frais pour vous. Le détail des échéances vous est indiqué avant de valider.', integral)
    + (integral
        ? '<div class="regl-note">En cas d\'annulation, ' + euro(acompte)
          + ' restent acquis comme pour un acompte, le reste vous est remboursé.</div>'
        : '')
  + '</div>';
}


/* Mensualite affichee. Le decoupage exact est decide par Klarna : quand le
   total ne tombe pas juste sur trois, on dit "environ", ce qui reste vrai
   quel que soit son arrondi. */
function mensualite3(total){
  const cents = Math.round(total * 100);
  return cents % 3 === 0 ? euro(cents / 300) : ('environ ' + euro(Math.round(total / 3)));
}
