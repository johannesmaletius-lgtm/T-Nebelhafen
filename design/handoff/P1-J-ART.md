# P1-J – Erste Art-Quellen
Drei original gerenderte Raumplatten auf Basis des freigegebenen Hafenplatz-Stils. **Nicht** als fertige Screenshots, animierte Sprites oder getestete Kollisionen ausgeben.

| Datei | Verwendung |
| --- | --- |
| [Hafenplatz](../rooms/hafenplatz.webp) | Leerer Platz, Bank, Fundbüro-Tür, Uhr, Fahrplan, Telefon; Paket als separate Ebene ergänzen. |
| [Fundbüro](../rooms/fundbuero.webp) | Raum mit Register, Stempeln, Karte, Klingel, Stühlen; Angestellten und Kater separat. |
| [Funkwerkstatt](../rooms/funkwerkstatt.webp) | Werkbank, Radio/Kassettengerät, fiktives Prüfmodul, Planschema, Materialschubladen. |
| [Figuren-Entwurf](../characters/cast-konzept.webp) | Mara, Bodo, Ada: Farbsignale, Gesicht, Kleidung, Silhouette. Haze/teilweises Alpha, keine direkt nutzbaren einzelnen Sprites. |
| [Asset-/Raum-Manifest](p1-art-manifest.json) | tatsächliche Quelle 1672×941, normalisierte Interaktionszonen und Fußpunkte als **Vorschläge**, noch im Browser prüfen. |

Für Engine-Spike diese drei Hintergründe als Temp-Gameplayquellen mit testbaren Hotspots importieren. 16:9 Szene erhalten, HUD separat und responsiv oder über stille untere Zone, nie verzerren; bei 480×216 soll der Crop die begehbare Fläche nicht verschlucken. Schilder/Pläne im Bild dienen Atmosphäre – der wirklich für Rätsel lesbare Text wird als gerendertes In-Game-Detail implementiert. Die statischen Regenreflexe werden später durch eigene dezente bewegte Layer ergänzt. Kein Originalmaterial fremder Spiele.

Nächstes James-Paket: Hafentor, Leuchtturmsteuerraum, echte einzeln freigestellte Figuren/Animationen und interaktive Props. Alle hier verzeichneten Hotspot-Zonen sind Arbeitsvorschläge, nicht gemessene Implementierung.
