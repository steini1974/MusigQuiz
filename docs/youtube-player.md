# YouTube-Player und neue Quizvarianten

Stand 23.12.2026. Einschätzung aus Produktsicht, keine Rechtsberatung.

## Entscheid
Der eingebettete Player ist vertretbar, wenn Beatrush die [YouTube-Regeln](https://developers.google.com/youtube/terms/developer-policies) und die [Mindestanforderungen](https://developers.google.com/youtube/terms/required-minimum-functionality) einhält. Laut [YouTube-Hilfe](https://support.google.com/youtube/answer/171780) gelten sie für jede Nutzung des eingebetteten Players. Spiele sind darin nicht genannt, also weder ausdrücklich erlaubt noch verboten.

- Player ganz sichtbar, mindestens 200 x 200 Pixel, nichts darüber, nur einer aufs Mal
- Einmalige Zustimmung und Datenschutzseite, vorher lädt nichts von YouTube
- Punkte nur für Antworten, nie fürs Anschauen
- Kein Herunterladen, kein Trennen von Ton und Bild, kein Abspielen im Hintergrund

## Varianten
1. **Jahr raten** mit Player: Titel sichtbar, gefragt ist das Jahr der Nummer 1 in der Schweiz.
2. **Wer sang das Original?** Coverversion läuft, gefragt ist der Interpret des Originals.
3. **Titel raten:** Die Person dreht das Handy um, während der sichtbare Player läuft. Die App verdeckt nichts. Heikel bleibt die Regel gegen Abspielen im Hintergrund, für den privaten Test ist das vertretbar, vor dem Store bei YouTube klären.
4. **Zeitstrahl:** Hits nach Jahr einordnen.

## Vor dem Store klären
- YouTube verlangt, für jedes eingebettete Video den Status «Made for Kids» abzufragen. Das braucht einen Schlüssel und ist noch nicht gemacht. Beatrush selbst verfolgt niemanden.
- Variante 3 und das Quiz insgesamt bei YouTube prüfen lassen.
- In einer nativen App läuft der Player in einer WebView, der Modus mit erweitertem Datenschutz ist nur für Webseiten vorgesehen.

## Datenstand
- Videotitel und Kanal sind über die YouTube-Schnittstelle oEmbed abgefragt, teils aus Zwischenspeichern. Überwiegend sind es offizielle Kanäle. Ob jedes Video in der Schweiz und eingebettet läuft, ist nicht geprüft. Darum steht immer ein Link daneben.
- Die 15 Originale in `original-raten.json` hat der Test-Thread mit der englischen Wikipedia verglichen. «La Bamba» (ältere Aufnahme als Ritchie Valens) und «Girls Just Want to Have Fun» (nur Demo belegt) sind gestrichen. Namen im Feld `avoid` dürfen nicht als falsche Antwort erscheinen, ebenso nie der Interpret der laufenden Coverversion.
