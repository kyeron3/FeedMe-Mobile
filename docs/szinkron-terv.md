# Szinkron a készülékek között (terv)

Még nem készült el semmi belőle. Az export és import után következik.

## Cél

A készülékeket egyszer QR-kóddal párosítod, utána közös Wi-Fin elég a „Szinkron” gomb. A gomb minden
készüléken ott van, így a telefon és a tablet laptop nélkül is összeér.

Akkor van kész, ha:

- egy gombnyomás után mindkét készüléken ugyanaz a napló látszik,
- az ismételt szinkron nem duplázik,
- a törölt tétel nem jön vissza,
- mindez a telefon és az iPad között, Mac nélkül is működik.

## Sorrend

1. **Export és import fájlba.** Verziózott adatformátum és összefésülés: a későbbi módosítás nyer, a
   törlésjelölés is számít. A szinkron ugyanezt használja, és biztonsági mentésnek is jó.
2. **Próba valódi készülékeken**, mielőtt a szinkron elkészül (lásd lent).
3. **Szinkron Wi-Fin**, WebRTC adatcsatornán, oda-vissza egy menetben. A QR-kódban hosszú, véletlen
   közös kulcs van, kapcsolódáskor ezzel igazolják egymást a készülékek. Ha a kamera nem működik,
   négyjegyű kóddal is lehet párosítani.
4. **Mac:** először ugyanez az app, böngészőben. A régi FeedMe (C#, SQL Server) bekötése külön, későbbi
   lépés, mert ott globális azonosító és törlésjelölés is kell hozzá.

Ha a Wi-Fis út nem megbízható, tartalék az adatot átvivő QR-kód.

## Eldöntendő

- A böngésző nem tud készüléket keresni a hálózaton, ezért a kapcsolat felépítéséhez kell egy kis
  közvetítő a neten. Naplóadat nem mehet át rajta. Hogy melyik legyen és hol fusson, még nyitott.
- Egy négyjegyű kód önmagában kitalálható, ezért csak rövid ideig, néhány próbálkozásig élhet.

## Kipróbálandó

- Működik-e a WebRTC adatcsatorna kezdőképernyőre tett iOS-webappok között, azonos Wi-Fin.
- Működik-e a fájl megosztása AirDroppal (`navigator.share`), majd az import a másik készüléken.
- Vendéghálózaton a készülékek várhatóan nem látják egymást.
- Szinkron közben mindkét készüléken nyitva kell lennie az appnak.
