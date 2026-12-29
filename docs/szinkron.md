# Szinkron a Mac és a készülékek között

Minden készülék a saját naplóját vezeti, és Mac nélkül is teljesen működik. A Macen a
[FeedMe](https://github.com/kyeron3/FeedMe) fut a saját adatbázisával, és a kettő otthon, ugyanazon a
Wi-Fin cserél adatot. Internet és felhő nem kell hozzá.

## Használat

1. A Macen a FeedMe magától fut (`tools/mac-server.sh install` a FeedMe repóban): <http://localhost:4200>.
2. A telefon és a Mac összekapcsolása QR-kóddal, készülékenként egyszer. A kód 5 percig és egy készülékhez jó.

| Hol van már fiókod?      | A Macen                                                   | A másik készüléken                    |
| ------------------------ | --------------------------------------------------------- | ------------------------------------- |
| Csak a telefonon         | Belépés → **Belépés telefonnal**                          | Szinkron ikon → **QR-kód beolvasása** |
| A Macen, új a készülék   | belépés → Szinkron ikon → **Új készülék összekapcsolása** | **Van már fiókom**                    |
| Mindkettőn, azonos néven | belépés → Szinkron ikon → **Új készülék összekapcsolása** | Szinkron ikon → **QR-kód beolvasása** |

Utána két gomb van:

| Gomb                         | Mit csinál                                                                   |
| ---------------------------- | ---------------------------------------------------------------------------- |
| **Export a Macre** (telefon) | Átküldi a Macre, ami a telefonon újabb. A telefonon nem változtat semmit.    |
| **Szinkron** (Mac)           | Megkeresi az összekapcsolt készülékeket, és mindkét irányba átviszi az újat. |

A Szinkron csak azt a készüléket éri el, amelyiken éppen nyitva van a FeedMe. Az iOS nem engedi, hogy egy
kezdőképernyős app a háttérben hívható legyen.

## Egy fiók mindenhol

Elég egyszer regisztrálni, bármelyik készüléken: a QR-kód a fiókot is átviszi. A jelszó maga sosem megy át, csak
az, amihez a beírt jelszót hasonlítani kell (PBKDF2-lenyomat). Mindkét oldalon módosítható, és mindenhol az utoljára
választott jelszó számít. Ezt a két oldal minden kapcsolódáskor egyezteti. Központi szerver nincs, ezért amelyik készülék még nem
találkozott a Mackel, azon addig a régi jelszó jó.

Az azonos név nem bizonyít semmit. Meglévő fiókba csak az a készülék jut be, amelyik már össze van vele kapcsolva,
vagy amelyiknek a Macen belépve mutatják a kódot. Ha a két oldalon más nevű felhasználó van, a készülékek nem kapcsolódnak össze.

## Hogyan dől el, mi az újabb

Minden rekordon ott van a módosítás ideje. Rekordonként a későbbi nyer, és a törlés is módosítás. A két
oldal először csak a kulcsokat és az időket küldi át, utána azokat a rekordokat, amik a másiknál
hiányoznak vagy régebbiek. Ezért a szinkron bármikor megismételhető vagy félbeszakadhat: másodszorra
nem kettőz és nem ront el semmit.

Ha ugyanazt a bejegyzést két készüléken is módosították, a korábbi módosítás elvész.

## Hogyan találnak egymásra

Az app HTTPS címről fut, onnan a böngésző nem engedi a Mac sima `http://` címét hívni. A WebRTC viszont
közvetlenül is összeköt két gépet. Ehhez általában egy szerveren keresztül cserélnek leírást egymásról.
Itt nem kell, mert a Mac fele állandó: rögzített port (UDP 6501) és rögzített tanúsítvány. A
telefon a QR-kódból tudja a Mac címét, portját és a tanúsítvány ujjlenyomatát, és abból maga írja meg a Mac
leírását.

- A telefon hívja a Macet, sosem fordítva. Amíg az app a képernyőn van, néhány másodpercenként próbálja.
- Ha a router új címet adott a Macnek, az Export gomb végignézi az utolsó ismert hálózat címeit. Magától
  az app ezt nem teszi, mert idegen Wi-Fin ez kéretlen kopogtatás lenne.

## Biztonság

- A böngésző csak akkor kapcsolódik, ha a túloldalon a QR-kódban megadott tanúsítvány van.
- A telefon összekapcsoláskor véletlen kulcsot készít, és később ezzel igazolja magát. A Mac csak a
  kulcs lenyomatát tárolja. A Macen törölt készülék többet nem jut be.
- A FeedMe felülete csak magáról a Macről érhető el. A hálózatról csak az UDP 6501 látszik, és azon csak
  összekapcsolt készülékkel áll szóba.
- A telefonon a belépés a naplót nem titkosítja, arra a készülék zárolása való.
