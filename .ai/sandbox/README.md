# Forma Goods — lokal frontend-sandbox

Kræver Python 3.9+, Git, Docker Sandboxes (sbx 0.56) og Docker-login på Apple Silicon.
Kør fra projektroden. Ingen af kommandoerne skal have en Railway-nøgle.
På en ny maskine skal Docker have en global netværkspolitik først.
`sbx policy init deny-all` gælder alle lokale sandboxes. Kør kun denne
engangsopsætning, hvis der ikke allerede findes en politik.

## Nyt miljø

```sh
sbx login
lab=$(python3 -B .ai/sandbox/forma.py prepare)
echo "$lab"
git -C "$lab/source" ls-files
python3 -B .ai/sandbox/forma.py create "$lab"
python3 -B .ai/sandbox/forma.py verify "$lab"
```

Gem stien i $lab. Den ligger i en midlertidig mappe som macOS kan rydde.
prepare eksporterer udvalgte mapper fra HEAD samt AGENTS.md, dev.sh og
fixture.mjs fra denne mappe. Lokale ændringer følger ikke med. Der oprettes
et nyt Git-repository med ét commit. Kontrollér filerne før create, især
ved nye projekter. Filnavne og simple mønstre fanger kun nogle hemmeligheder.
Brug aldrig den oprindelige checkout som mount. En clone har også læseadgang
til hele den valgte kildemappe.

create opretter en lokal Codex-VM med eksplicitte afvisninger for Railway
og GitHub. verify kontrollerer domæner via Docker-politikken uden HTTP-kald
til produktion. Ukendt svarformat stopper opstarten. Gennemgå de øvrige
regler fra Docker, agenten og eventuelle globale politikker. Miljøet har
ikke en komplet netværksblokering. Kontrollér også agentens login og
rettigheder. En interaktiv agent er valgfri. `python3 -B .ai/sandbox/forma.py start "$lab"`
kræver START og åbner en ny session. Docker-login giver ikke i sig selv
OpenAI-login. Tjek agentens adgang særskilt, og undgå at kopiere nøgler ind.

## Lokal forhåndsvisning

create installerer Node 26.13.1, pnpm 10.24.0 og libatomic i Linux-brugerens
hjemmemappe og verificerer kontrolsummer. Kun npm beholder GET/HEAD-reglen.
Portene publiceres én gang pr. VM. Brug kun loopback på værten.

```sh
name=$(basename "$lab" | tr '_' '-' | sed 's/-*$//')
sbx run -d --name "$name"
sbx port publish "$name" 127.0.0.1:3300:3000 127.0.0.1:3301:3001
python3 -B .ai/sandbox/forma.py dev "$lab"
```

Åbn http://127.0.0.1:3300 (B2B) og http://127.0.0.1:3301 (B2C).
Efter stop kan du genbruge stien i lab, starte VM'en igen og køre dev.
Tjek eksisterende porte med `sbx port ls "$name"` før genpublicering.

dev kører `bash dev.sh` inde i sandboxen. Det kræver Node 26,
pnpm 10.24.0 og adgang til npm. Det starter testdata på loopback 22579
samt B2B på 3000 og B2C på 3001. Google Fonts kan falde tilbage på systemskrifter.
Der åbnes ingen porte på Mac automatisk. Testdata er syntetiske, uden
Commerce, ægte CMS, synkronisering eller produktionsdata.
Commit arbejdet i sandboxens egen Git-kopi. Retur på Mac:

```sh
python3 -B .ai/sandbox/forma.py review "$lab"
git apply --stat "$lab/review.patch"
git apply --check "$lab/review.patch"
python3 -B .ai/sandbox/forma.py stop "$lab"
```

Læs diffen manuelt, før noget integreres. review overskriver ikke en
eksisterende patch. Ingen automatisk merge, push eller deployment.
Stop sletter ikke VM'en. Hent arbejdet før du fjerner den.

Lokale tests uden Docker-login:

```sh
python3 -B .ai/sandbox/test_snapshot.py
node --test .ai/sandbox/fixture.test.mjs tests/product-price.test.mjs
bash -n .ai/sandbox/dev.sh
```

## Umbraco 17 i samme VM

Fra projektroden på Mac bruger du den samme lab-mappe som ved create.
VM'en skal være den lokale Debian 13 ARM64-variant. Første kommando
installerer SDK 10.0.405 og ICU i VM'en, gendanner NuGet-pakker og bygger
projektet. De tre ekstra netværksregler fjernes ved normal afslutning og
ved fejl. Kontrollér reglerne manuelt efter en afbrudt installation.

```sh
bash .ai/sandbox/install-cms.sh "$lab"
bash .ai/sandbox/start-cms.sh "$lab"
```

Efter VM-stop er start alene normalt tilstrækkeligt. Brug ikke start igen
mens CMS'et kører. Backoffice ligger på https://127.0.0.1:3380/umbraco/
og indhold på https://127.0.0.1:3380/umbraco/delivery/api/v2/content.
Første opstart opretter en tom SQLite-database og brugeren
`admin@forma.example`. Hent engangsgenereret password i din egen Terminal:

```sh
name=$(basename "$lab" | tr '_' '-' | sed 's/-*$//')
sbx exec "$name" cat /home/agent/.local/state/forma-cms/password
```

Brug kun denne adgang til lokal test. Processer under samme bruger i
VM'en kan læse filen. Del aldrig adgangskoden eller et billede af den.
Database, startlog og loginfil ligger i VM'ens private tilstandsmappe,
uden for Git. Ved sletning af VM'en går de tabt. Stop bevarer dem.
Tag en konsistent SQLite-backup og en separat mediekopi, før du sletter
VM'en eller ændrer et miljø med værdifuldt indhold.

Ingen data synkroniseres med Railway. Storefront API er slået fra i denne
proces. Butikkerne bruger fortsat demo-API'et på port 22579, indtil
CMS'et har egne sidetyper, blokke og publiceret testindhold.
Brug kun fiktive data. NuGet rapporterede bl.a. GHSA-wr57-hqmp-fgvh
for projektets Umbraco 17.4.2. Behold loopback og gennemgå afhængighederne
før brug uden for dette testmiljø.

### Lokal HTTPS

Brug HTTPS fra første besøg, også på login-siden. VM'en opretter et
selvsigneret servercertifikat til 127.0.0.1 i 90 dage. Den private nøgle
bliver i VM'en. start-cms.sh kopierer det offentlige certifikat til
`$lab/loopback.crt` og bruger det til at kontrollere HTTPS.
Browserens certifikatlager er separat. Hvis den viser en advarsel,
så stop før login. En ny VM eller et nyt certifikat kræver ny kontrol.

### Separat Firefox-profil på Mac

Genåbn eksisterende profil fra projektroden efter lukning af Firefox-vinduet.
Erstat navnet med din VM's navn fra `sbx ls`.

```sh
bash .ai/sandbox/firefox.sh forma-mlrb2fqc
```

På en **ny** VM skal du først starte CMS'et med HTTPS én gang. Installér
Mozilla NSS og OpenSSL 3 via Homebrew, hvis de mangler. Kør derefter
`bash .ai/sandbox/firefox-setup.sh "$lab"` én gang fra projektroden.
Genstart VM'en med `python3 -B .ai/sandbox/forma.py stop "$lab"` og
`bash .ai/sandbox/start-cms.sh "$lab"`, når igangværende arbejde er gemt.
Start også butikkerne igen, hvis du bruger dem.

Profilen oprettes i brugerens Firefox-mappe og åbnes med -profile.
Kun den profil får tillid til den nye udsteder. Signeringsnøglen slettes
efter brug. Gem lab-mappen med issuer.pem, så opstartstjekket kan validere
certifikatet. Brug kun profilen til lokal udvikling. Certifikatet gælder
i 90 dage. Ved udløb skal der oprettes et nyt certifikat og en ny profil.

## Læs CMS-strukturen med Umbraco CLI

Kør fra projektroden med den absolutte lab-sti. Kommandoerne verificerer
sandboxen før hvert kald. API'et kaldes i VM'en på https://127.0.0.1:8080
med certifikatet fra Firefox-opsætningen. Der er ingen Railway-forbindelse.

```sh
lab=/private/tmp/forma-mlrb2fqc
bash .ai/sandbox/umbraco.sh "$lab" tools
bash .ai/sandbox/umbraco.sh "$lab" documents
bash .ai/sandbox/umbraco.sh "$lab" datatypes
```

På en ny VM installerer `bash .ai/sandbox/umbraco.sh "$lab" install`
@umbraco-cms/mcp-dev 17.8.2 i VM-brugerens tilstandsmappe. API-brugeren
skal oprettes separat i Umbraco efter backup og godkendelse. Brug kun
gruppen Forma Schema Sandbox med Settings og uden indholds- eller
medierod. Klient-id er `umbraco-back-office-forma-schema`. Gem den lokale
hemmelighed som `~/.local/state/forma-cms/cli-secret` med rettighed 600
i VM'en. Kopiér den aldrig til værten eller Git.

Kun de to listekald er tilladt i scriptet. Settings kan give flere
rettigheder direkte i Management API'et. Andre processer under samme
VM-bruger kan læse filen. Fjern klienten i Users, når den ikke skal bruges.

### Sammenligningsgrundlag

Den lokale udviklingsdatabase fra november 2026 indeholder heroBlock,
productListingBlock, homePage, productComposition, product og products.
Den er et referencepunkt, ikke et verificeret skema fra Railway.
Sammenlign nøgler, editorindstillinger og relationer før import.
Start med heroBlock og productListingBlock, derefter Page Blocks og
homePage. Hold Commerce-typerne uden for den første test. Listekald
kan ikke alene verificere alle underliggende indstillinger.

### Lokale forsider

Når VM'ens firefox.pem findes, kræver dev.sh en kørende lokal CMS og
publicerede sider på /b2b/ og /home/. De to forsider bruger Delivery API
på https://127.0.0.1:8080 inde i VM'en. Kataloget og produktsiderne
bruger fortsat de tre syntetiske produkter. Kør `FORMA_FIXTURES_ONLY=1 bash dev.sh`
i VM'en for kun at bruge testdata. Uden certifikat er det standard.
B2B viser den oprindelige forside uden UMBRACO_B2B_HOME_PATH.
Skemaet inkluderer hverken sider, billeder eller brugere.

### Valgfrie produktfotos i sandboxen

Kør `bash .ai/sandbox/demo-images.sh "$lab"` på Mac efter CMS-start og
før frontendstart. Scriptet kopierer tre udvalgte lokale fotos til
`wwwroot/media/forma-demo` i VM'en. Originalerne ligger uden for Git.
De er statiske filer og optræder derfor ikke i Umbracos mediebibliotek.
Demokataloget viser kun billeder, der findes ved opstart med lokalt CMS.
På en maskine uden originalerne kan dette trin springes over.

### Colour Studio på B2C

Åbn Content → Home → Page Blocks → Colour Studio (B2C). Redigér
overskrift, sektionsnavn og note. Under Shades kan du tilføje, sortere
og fjerne farver (1–12). Brug navn, hex-kode som `#A5B39A` og et tip.
Den første farve vælges ved indlæsning. Gem og publicér, og genindlæs B2C.
Brug blokken én gang på Home. Page Blocks deles med B2B, hvor denne
blok ikke vises. Illustration og interaktion hører til i B2C.
Farver og tekster er indhold og følger ikke med skemaeksporten.

### uSync-eksport til forsiden

`schema/uSync/v17` indeholder elleve Content Types og seks Data Types.
Home Page har feltet pageBlocks med datatypen Page Blocks. Block List
tillader Hero, Benefits, Product Listing, Image Text, FAQ, CTA og Colour Studio.
Benefits har 1–4 elementer og FAQ har 1–12 spørgsmål. Heroens heading og
heroImage er obligatoriske. Home Page har ingen tilladte undersider
i dette udsnit, da Products og Commerce er udeladt.

Filerne ligger uden for apps/cms og kopieres ikke med til nye VM'er af
prepare. Der er ingen automatisk import eller forbindelse til Railway.
Den aktive sandbox fik typerne via Management API efter en
SQLite-backup. CLI-scriptet er fortsat begrænset til læsning.

Genskab prøven i en separat, tom testkopi med Umbraco 17.4.2:

1. Kontrollér filerne med `python3 -B .ai/sandbox/test_schema.py`.
2. Brug uSync 17.4.2 i testkopien alene. Kontrollér at Textstring,
   Textarea, Image Media Picker og Multi URL Picker har de samme nøgler
   som Definition-felterne i XML. Tag backup af målbasen.
3. Kopiér kun de 17 filer til testkopiens tomme uSync/v17-mappe.
   Brug uSync-indstillingen ImportAtStartup=Settings ved den enkelte
   teststart. Slå den fra igen efter importen og hold eksport adskilt.
4. Kontrollér elementflag, egenskaber, rækkefølge og blokreferencer
   i Management API. Kontrollér at Delivery API stadig har nul dokumenter.
   Der skal oprettes separat testindhold før en frontend kan vise siden.

Undgå at importere det fulde eksportkatalog. Det indeholder også
standardtyper. En eksisterende installation med andre relationer eller
undersider kræver en særskilt sammenligning før en eventuel import.
