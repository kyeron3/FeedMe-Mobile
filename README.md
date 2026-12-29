# FeedMe Mobile

Étkezési napló, ami magán a telefonon vagy tableten fut. Nincs mögötte szerver: minden adat a
készüléken marad, és az app net nélkül is elindul. Otthon, ugyanazon a Wi-Fin a Mackel szinkronizálható.

A felület a [FeedMe](https://github.com/kyeron3/FeedMe) projektből jön. Amit ott a C# szerver és az
SQL Server csinál, azt itt az `src/app/core` végzi a készüléken.

## Futtatás

```bash
npm install
npm start          # http://localhost:4200
npm test
npm run build      # dist/feedme-mobile/browser
npm run mac        # a Mac oldala a szinkronhoz: http://localhost:6500
```

A kész mappa bármilyen sima fájlkiszolgálóról megy, almappából is. A telepítéshez és az offline
működéshez HTTPS cím kell (vagy `localhost`).

Kitenni a webre: `npm run release`. Lefuttatja a teszteket, buildel, és a kész fájlokat a `gh-pages`
ágra teszi, ahonnan a GitHub Pages kiszolgálja.

## Telepítés iPhone-ra és iPadre

Safariban nyisd meg a <https://kyeron3.github.io/FeedMe-Mobile/> címet, majd Megosztás → Főképernyőhöz adás. Onnantól az ikonról indul.

A kezdőképernyős app külön tárolót kap, nem azt, amit a Safari lap használ. Ezért az első adatot
már az ikonról indítva érdemes felvinni. Az ikon törlésével az adat is törlődik.

## Felépítés

| Mappa          | Mi van benne                                                                                                                                                                      |
| -------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `core/store`   | Tárolás: IndexedDB, előtte memóriában tartott példány. Minden rekordon ott a módosítás ideje, és a törölt is megmarad megjelölve, hogy két készülék később összefésülhető legyen. |
| `core/domain`  | A számítások (BMR, TDEE, célok, receptek), ugyanazzal a kerekítéssel, mint a szerveren.                                                                                           |
| `core/api`     | Amit a lapok hívnak. Ugyanazok a nevek és típusok, mint a FeedMe-ben, így a lapok közösek maradhatnak.                                                                            |
| `core/update`  | Szól, ha letöltődött az új verzió, és új napon frissen indítja az appot.                                                                                                          |
| `core/account` | Belépés névvel és jelszóval, készülékenként külön.                                                                                                                                |
| `core/sync`    | A szinkron közös része: összefésülés, üzenetek, közvetlen kapcsolat a Mackel.                                                                                                     |
| `mac/`         | A Macen futó program (Node): az ottani napló, a készülékek fogadása, a saját oldala.                                                                                              |
| `features`     | A lapok.                                                                                                                                                                          |

A `src/testing/server-answers.json` az eredeti C# kód válaszait tartalmazza 300 véletlen profilra és
napra. A teszt ezekhez méri a TypeScript változatot.

## Tudnivalók

- 640 képpontnál keskenyebb kijelzőn telefonos nézet van. Állítva az összesítő naptár csak a napi
  egyenleget mutatja. A részletek és a nap kihagyása fekvő helyzetben vagy tableten érhető el.
- A félkész főzés és a bevásárlólista pipái a `localStorage`-ban vannak, minden más az IndexedDB-ben.
- A szinkron működése és használata: [docs/szinkron.md](docs/szinkron.md). Mentés fájlba még nincs.
