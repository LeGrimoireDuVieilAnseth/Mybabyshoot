/* L'ICONE « MES PHOTOS » (23/12/2026, demande de Matt).
   « Les clients, pour revoir leur galerie, doivent retourner dans leur mail
   [...] créer une icône sur l'écran d'accueil de leur téléphone, qui donnerait
   l'accès directement à leur propre galerie. »

   Pour poser une icone, un telephone lit une petite fiche (un « manifeste »)
   qui dit le nom, le dessin et L'ADRESSE a ouvrir. Cette adresse change avec
   chaque cliente : la fiche est donc fabriquee ici, a partir du jeton de sa
   galerie (?g=). Rien n'est lu ni enregistre, et un jeton invente donnerait
   seulement une icone vers une galerie introuvable.

   iPhone (?ios=1) : l'icone ouvre la galerie dans Safari, avec ses boutons
   habituels : le paiement et les telechargements y sont plus surs que dans
   une fenetre sans barre. */
export default async (request) => {
  const url = new URL(request.url);
  const g = String(url.searchParams.get("g") || "").toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, 16);
  if (g.length !== 16) return new Response("{}", { status: 404, headers: { "Content-Type": "application/manifest+json" } });
  const adresse = "/galerie.html?g=" + g;
  const fiche = {
    name: "Mes photos · Mybabyshoot", short_name: "Mes photos",
    description: "Votre galerie privée Mybabyshoot.",
    id: adresse, start_url: adresse + "&icone=1", scope: "/",
    display: url.searchParams.get("ios") === "1" ? "browser" : "standalone",
    lang: "fr", background_color: "#FAF4EA", theme_color: "#FAF4EA",
    icons: [
      { src: "/images/marque/icone-192.png?v=2", sizes: "192x192", type: "image/png", purpose: "any" },
      { src: "/images/marque/icone-512.png?v=2", sizes: "512x512", type: "image/png", purpose: "any" },
      { src: "/images/marque/icone-masque-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
  };
  return new Response(JSON.stringify(fiche), { headers: { "Content-Type": "application/manifest+json; charset=utf-8", "Cache-Control": "private, max-age=86400" } });
};
export const config = { path: "/mes-photos.webmanifest" };
