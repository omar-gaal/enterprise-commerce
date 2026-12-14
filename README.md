# Forma Goods · Enterprise Commerce

**Bachelorprojekt i webudvikling · Omar Gaal · Erhvervsakademi Aarhus · 2026**

Forma Goods er en prototype med to fiktive webshops, B2B og B2C. Begge bruger det samme React-komponentbibliotek og henter produktdata fra Umbraco, men har hver sit visuelle udtryk og håndterer deres egen kurvlogik. Prototypen afprøver arkitekturvalg fra bachelorprojektet *Genbrugelige React-komponenter på tværs af B2B og B2C*.

[Problemformulering](#problemformulering) · [Arkitektur](#arkitektur) · [Lokal opstart](#lokal-opstart) · [Eksamensdemo](#eksamensdemo) · [Afprøvning](#afprøvning)

## Problemformulering

> Hvordan kan et fælles design system struktureres, så React-komponenter kan genbruges mellem B2B- og B2C-commerce-applikationer med forskellige visuelle og kontekstuelle behov uden at skabe unødig app-specifik kobling?

Undersøgelsen tager afsæt i en analyse af Flüggers B2B- og B2C-arkitektur hos Novicell. Forma Goods er udviklet som en selvstændig prototype til at undersøge, hvor grænsen mellem fælles UI og app-specifik kode giver mening. Prototypen dækker forside, produktkatalog og kurv. Login, checkout, betaling og avanceret ordrebehandling ligger uden for projektets afgrænsning.

## Arkitektur

De to storefronts er bygget med Next.js, React og TypeScript i et monorepo med pnpm workspaces og Turborepo.

| Del | Ansvar |
| --- | --- |
| [B2C](apps/b2c) | Indholdsdrevet storefront med Umbraco-sider og -blokke, produktoversigt og kurv. |
| [B2B](apps/b2b) | Storefront med eget theme, produktkatalog med SKU og kurv med antalregulering og subtotal. |
| [Fælles UI](packages/ui) | `@enterprise/ui` eksporterer bl.a. `Button`, `ButtonLink`, `ProductCard` og `QuantitySelector`. |
| [Umbraco](apps/cms) | Umbraco CMS og Commerce på .NET 10. Delivery API leverer publiceret indhold og produktdata. Storefront API læser og opdaterer kurve. |
| [Storybook](apps/storybook) | Viser de fælles komponenter med forskellige props, tilstande og B2B- og B2C-themes. |

### Produktkortet som eksempel

Begge apps har en lokal wrapper, der tilpasser Umbracos produktdata til den [fælles `ProductCard`](packages/ui/src/ProductCard/ProductCard.tsx). Wrapperen leverer bl.a. en færdig `priceLabel`, bruger `media` til billedet og indsætter appens egne kurvhandlinger via `children`. Hver app sætter sine egne værdier for de fælles CSS-variabler, så den samme `Button` får forskellige farver i de to storefronts.

## Lokal opstart

Brug Node.js 26 og pnpm 10.24.0. Installér afhængighederne fra roden:

```bash
pnpm install
```

Storybook kan køres med det samme. Begge storefronts kræver adgang til en konfigureret Umbraco-instans med publiceret indhold og et Commerce-store, der kan genkende produkt-id'erne fra Delivery API. B2C-forsiden forventer en publiceret side på `/home/`. Brug en eksisterende instans, eller start [CMS-projektet](apps/cms) med `dotnet run --project apps/cms` efter lokal opsætning af database, indhold og Commerce. Lokale Umbraco-indstillinger og databasedata følger ikke med i Git.

Opret `apps/b2c/.env.local` og `apps/b2b/.env.local`. Angiv følgende værdier i begge filer:

```dotenv
UMBRACO_API_URL=https://your-umbraco-host
UMBRACO_COMMERCE_API_KEY=your-storefront-api-key
```

- **B2C** bruger store-aliaset `headlessCommerceStore` fra koden.
- **B2B** kræver `UMBRACO_B2B_COMMERCE_STORE_ALIAS`. Brug `headlessCommerceStore`, hvis begge apps skal bruge samme store. En separat B2B-nøgle kan angives med `UMBRACO_B2B_COMMERCE_API_KEY`.
- Angiv `NEXT_PUBLIC_UMBRACO_MEDIA_URL`, hvis billeder leveres fra en anden vært. Hvis B2B skal vise billeder fra en lokal CMS-instans, sæt `ALLOW_LOCAL_UMBRACO_IMAGES=true` i B2B's lokale konfiguration. Hold Commerce-nøgler på serversiden og ude af Git.

Kør hver tjeneste i sin egen terminal fra roden:

| Tjeneste | Kommando | Lokal adresse |
| --- | --- | --- |
| B2C | `pnpm --filter web dev --port 3000` | [localhost:3000](http://localhost:3000) |
| B2B | `pnpm --filter b2b dev --port 3001` | [localhost:3001](http://localhost:3001) |
| Storybook | `pnpm --filter @enterprise/storybook storybook` | [localhost:6006](http://localhost:6006) |

## Eksamensdemo

1. **Sammenlign produktkortene.** Åbn `/products` i begge storefronts. Vis, hvordan samme kortstruktur bruges med forskellige themes, billeder og købsknapper. Vis SKU på B2B-kortet.
2. **Følg en kurvhandling.** Tilføj et produkt, åbn `/cart`, og ændr antal. Vis, hvordan storefronten håndterer handlingen, mens fælles UI-komponenter står for præsentationen. De to apps har hver sin kurvcookie.
3. **Vis komponenten isoleret.** Åbn **Shared UI → Button → Theme Comparison** i Storybook, og sammenlign samme komponent i begge themes. Vis derefter, hvordan den lokale wrapper leverer en formateret pris til det fælles produktkort.

## Afprøvning

| Forsøg | Resultat i bachelorprojektet |
| --- | --- |
| **Prisdata** (rapportens afsnit 5.1) | Umbracos prisobjekt håndteres i begge apps, så det fælles produktkort fortsat modtager tekst via `priceLabel`. De samme testcases køres mod begge formatteringsfunktioner, som fortsat vedligeholdes i hver app. |
| **Theming** (rapportens afsnit 5.2) | En lokal ændring af `--ui-color-action-primary` ændrede både B2B-knappen og B2B-sidehovedet. B2C beholdt sin farve. Storybook har sine egne theme-værdier, som skal ajourføres, når de skal afspejle storefronts. |

Kør pristestene fra roden:

```bash
node --test tests/product-price.test.mjs
```

Storybook indeholder også interaktionstests via Vitest. Rapportens kapitel 6 gennemgår evalueringen og begrænsningerne for de undersøgte cases.
