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
mens CMS'et kører. Backoffice ligger på http://127.0.0.1:3380/umbraco/
og indhold på http://127.0.0.1:3380/umbraco/delivery/api/v2/content.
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
