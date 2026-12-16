# Forma Goods – redaktøropgaver før demo

## B2C-forside

Delivery API (`/umbraco/delivery/api/v2/content/item/home/`) viste 16. december 2026, at første link i **Home → pageBlocks → heroBlock → ctaLink** peger på Home selv. Linket har `destinationType: homePage`, `route.path: /`, `queryString: #/products` og `target: _blank`.

`HeroBlockAdapter` læser `route.path` for interne indholdslinks og sender adressen via `HeroBlock` og `ButtonLink` til Next Link. Fragmentet ville stadig åbne forsiden, selv hvis det blev tilføjet til adressen.

1. Erstat linket i Multi URL Picker med den eksisterende **Products**-side under Home. Ryd anker/querystring og slå åbning i ny fane fra. Behold “Shop products” i `ctaText`.
2. Ret også “basket” til “cart” i heroens `description`. Gem og publicér Home.
3. Kontrollér, at `ctaLink[0].route.path` er `/products/` eller `/products`. Prøv både klik og Enter fra forsiden. Begge skal vise kataloget i samme fane uden fragment.

## Produkter i begge butikker

Begge apps henter `GET /umbraco/delivery/api/v2/content?filter=contentType:product` via deres egen `lib/umbraco/client.ts`. B2C bruger `ProductGrid`, B2B bruger `ProductListing`. De viser dokumentets `name`, `properties.description`, `properties.sku` og første medie fra `properties.productImage[0].url`. Prisen kommer fra `properties.price`. Billedets alt-tekst følger produktnavnet.

Alle tre dokumenter har samme engelske demotekst. Kontrollér hver vare mod produktgrundlaget før redigering. Brug en kort engelsk beskrivelse med én dokumenteret anvendelse og relevant underlag. Bevar SKU'er, priser og produktreferencer.

| Dokument og SKU | Aktuelt medie | Kontrol før godkendelse |
| --- | --- | --- |
| Floor Paint · `PAINT-001` | `floor-paint.jpg` | Etiketten viser Floor Paint 40. Bekræft variant og hvilke gulve malingen passer til. |
| Essential paint · `NOT-FLOOR-PAINT-001` | `not-floor-paint.webp` | Bekræft præcist produktnavn og anvendelse. Gør forskellen fra Floor Paint tydelig i teksten, da begge koster 248,75 kr. |
| Floor paint 2 · `PAINT-002` | `black-floor-paint.jpg` | Etiketten viser Wood Tex 05. Afklar via SKU, om fotoet eller navnet er forkert. Vælg først derefter korrekt medie eller ret navn og beskrivelse. Filnavnet alene afgør det ikke. |

Indhent særskilt godkendelse før ændring af produktdata. Kontrollér bagefter navn, foto, alt-tekst og beskrivelse i begge kataloger.
