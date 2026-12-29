# Szinkron a Mac és a készülékek között

Minden készülék a saját naplóját vezeti, és Mac nélkül is teljesen működik. A Mac egy további példányt
tart, amit a készülékek otthon, ugyanazon a Wi-Fin frissítenek. Internet, felhő és külön fiók nem
kell hozzá.

## Használat

1. A Macen: `npm run mac`, majd <http://localhost:6500>. Első alkalommal név és jelszó választása.
2. A Macen: Szinkron ikon → **Új készülék összekapcsolása**. Megjelenik egy QR-kód, 5 percig és egy
   készülékhez jó.
3. A telefonon: belépés → Szinkron ikon → **QR-kód beolvasása**. Ezt készülékenként egyszer kell.

Utána két gomb van:

| Gomb                         | Mit csinál                                                                   |
| ---------------------------- | ---------------------------------------------------------------------------- |
| **Export a Macre** (telefon) | Átküldi a Macre, ami a telefonon újabb. A telefonon nem változtat semmit.    |
| **Szinkron** (Mac)           | Megkeresi az összekapcsolt készülékeket, és mindkét irányba átviszi az újat. |

A Szinkron csak azt a készüléket éri el, amelyiken éppen nyitva van a FeedMe. Az iOS nem engedi, hogy egy
kezdőképernyős app a háttérben hívható legyen.

## Hogyan dől el, mi az újabb

Minden rekordon ott van a módosítás ideje. Rekordonként a későbbi nyer, és a törlés is módosítás. A két
oldal először csak a kulcsokat és az időket küldi át, utána azokat a rekordokat, amik a másiknál
hiányoznak vagy régebbiek. Ezért a szinkron bármikor megismételhető vagy félbeszakadhat: másodszorra
nem kettőz és nem ront el semmit.

Ha ugyanazt a bejegyzést két készüléken is módosították, a korábbi módosítás elvész.

## Hogyan találnak egymásra

Az app HTTPS címről fut, onnan a böngésző nem engedi a Mac sima `http://` címét hívni. A WebRTC viszont
közvetlenül is összeköt két gépet. Ehhez általában egy szerveren keresztül cserélnek leírást egymásról.
Itt nem kell, mert a Mac oldala állandó: rögzített port (UDP 6501) és rögzített tanúsítvány. A
telefon a QR-kódból tudja a Mac címét, portját és a tanúsítvány ujjlenyomatát, és abból maga írja meg a Mac
leírását.

- A telefon hívja a Macet, sosem fordítva. Amíg az app a képernyőn van, néhány másodpercenként próbálja.
- Ha a router új címet adott a Macnek, az Export gomb végignézi az utolsó ismert hálózat címeit. Magától
  az app ezt nem teszi, mert idegen Wi-Fin ez kéretlen kopogtatás lenne.

## Biztonság

- A böngésző csak akkor kapcsolódik, ha a túloldalon a QR-kódban megadott tanúsítvány van.
- A telefon összekapcsoláskor véletlen kulcsot készít, és később ezzel igazolja magát. A Mac csak a
  kulcs lenyomatát tárolja. A Macen törölt készülék többet nem jut be.
- A Mac oldala (TCP 6500) csak magáról a Macről érhető el, és más weboldalról jövő kérést elutasít.
- A belépés készülékenként külön él. A telefonon a naplót nem titkosítja, arra a készülék zárolása való.

## Hol van az adat a Macen

A `~/Library/Application Support/FeedMe Mobile/` mappában:

- `naplo.json`: a napló
- `mentesek/`: napi másolat az első módosítás előtti állapotról, az utolsó 14
- `mac.json`: a belépés, a tanúsítvány és az összekapcsolt készülékek. Ha ez elvész, minden készüléket újra
  össze kell kapcsolni.

Elfelejtett jelszó a Macen: a program leállítása után a `mac.json` fájlban az `account` értékét `null`-ra kell
állítani, és a következő megnyitáskor újat lehet választani.
