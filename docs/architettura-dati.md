# 5etools-src: architettura dei dati

Reference tecnica per leggere i dati con uno script Python.

- **Repo:** `vietts/5etools-src`, versione 2.42.1, commit `0f39b69`
- **Verificato il:** 26 dicembre 2026
- **Numeri e campi:** misurati sui file di questa versione. A ogni release possono cambiare.

## Indice

1. [Mappa della repo](#1-mappa-della-repo)
2. [Struttura di un file dati](#2-struttura-di-un-file-dati)
3. [Identità delle voci](#3-identità-delle-voci)
4. [Riferimenti (UID)](#4-riferimenti-uid)
5. [Ereditarietà: `_copy` e `_mod`](#5-ereditarietà-_copy-e-_mod)
6. [Testo: `entries`](#6-testo-entries)
7. [Tag inline](#7-tag-inline)
8. [Schema per tipo di contenuto](#8-schema-per-tipo-di-contenuto)
9. [File `foundry*.json`](#9-file-foundryjson)
10. [Edizioni, ristampe e SRD](#10-edizioni-ristampe-e-srd)
11. [Modulo Python di riferimento](#11-modulo-python-di-riferimento)
12. [Usare il codice originale da Node](#12-usare-il-codice-originale-da-node)
13. [Trappole](#13-trappole)

---

## 1. Mappa della repo

| Percorso | Contenuto |
|---|---|
| `data/` | Tutti i dati, circa 119 MB di JSON |
| `data/generated/` | Lookup derivati. Non modificarli: si rigenerano con `npm run gen` |
| `js/parser.js` | Costanti: codici fonte, scuole, taglie, abbreviazioni |
| `js/utils.js` | `DataUtil`: caricamento, UID, risoluzione di `_copy` |
| `js/render.js` | `Renderer`: `entries` e tag verso HTML o testo, varianti magiche |
| `js/utils-dataloader/dereferencer/` | Risoluzione dei `ref*` dentro `entries` |
| `node/` | Script di generazione e manutenzione |
| `test/` | Validazione dei dati, eseguita con `npm run test:data` |
| `homebrew/`, `prerelease/` | Solo un `index.json` ciascuna |

### File in `data/`

| File | Chiavi principali | Voci |
|---|---|---|
| `bestiary/bestiary-*.json` | `monster` | 4692 |
| `bestiary/legendarygroups.json` | `legendaryGroup` | 191 |
| `bestiary/template.json` | `monsterTemplate` | 66 |
| `spells/spells-*.json` | `spell` | 1038 |
| `spells/sources.json` | quali classi hanno ogni incantesimo | |
| `class/class-*.json` | `class`, `subclass`, `classFeature`, `subclassFeature` | 43, 367, 690, 1564 |
| `items.json` | `item`, `itemGroup` | 2608, 127 |
| `items-base.json` | `baseitem`, `itemProperty`, `itemType`, `itemMastery`, `itemEntry` | 230 `baseitem` |
| `magicvariants.json` | `magicvariant` | 230 |
| `optionalfeatures.json` | `optionalfeature` | 233 |
| `feats.json` | `feat` | 317 |
| `races.json` | `race`, `subrace` | 177, 93 |
| `backgrounds.json` | `background` | 175 |
| `variantrules.json` | `variantrule` | 231 |
| `conditionsdiseases.json` | `condition`, `disease`, `status` | |
| `actions.json` | `action` | 48 |
| `book/`, `adventure/` | testo integrale di manuali e avventure | |

`spells/`, `bestiary/` e `class/` hanno un `index.json`. Per incantesimi e bestiario mappa **fonte → file**, per le classi **nome classe → file**.

I file `fluff-*.json` contengono ambientazione e immagini, con chiavi come `monsterFluff` e `subclassFluff`. Per le meccaniche si possono ignorare.

---

## 2. Struttura di un file dati

```json
{
  "_meta": { "internalCopies": ["subclass"] },
  "class": [ ... ],
  "subclass": [ ... ]
}
```

Ogni chiave di primo livello è il **tipo** (nel codice: *prop*), e il valore è una lista di voci.

| Campo di `_meta` | Significato |
|---|---|
| `internalCopies` | Tipi con `_copy` verso voci dello stesso file |
| `dependencies` | Altri file da caricare prima per risolvere i `_copy`, per esempio `{"monster": ["MM"]}` |
| `otherSources` | Voci di altri file da mostrare anche sotto questa fonte |

Se carichi tutto `data/` in un unico indice prima di risolvere le copie, `_meta` si può ignorare.

### Campi comuni

| Campo | Significato |
|---|---|
| `name` | Nome |
| `source` | Codice fonte: `PHB`, `XPHB`, `TCE`, `XGE`… Circa 190 valori |
| `page` | Pagina nel manuale |
| `entries` | Testo, vedi sezione 6 |
| `edition` | `classic` (2014) oppure `one` (2024), vedi sezione 10 |
| `reprintedAs` | UID delle ristampe |
| `otherSources` | Altri manuali che contengono la voce |
| `srd`, `srd52` | Presente nell'SRD 5.1 o 5.2 |
| `basicRules`, `basicRules2024` | Presente nelle Basic Rules |
| `hasFluff`, `hasFluffImages` | Esiste una voce fluff collegata |

I nomi completi dei codici fonte stanno in `js/parser.js`, in `Parser.SOURCE_JSON_TO_FULL`.

---

## 3. Identità delle voci

`name` da solo non basta, e in alcuni casi non basta nemmeno `name` + `source`. Il confronto **non distingue maiuscole e minuscole**.

| Tipo | Chiave |
|---|---|
| Regola generale | `name`, `source` |
| `subclass` | `shortName`, `className`, `classSource`, `source` |
| `classFeature` | `name`, `className`, `classSource`, `level`, `source` |
| `subclassFeature` | `name`, `className`, `classSource`, `subclassShortName`, `subclassSource`, `level`, `source` |
| `subrace` | `name`, `raceName`, `raceSource`, `source` |
| `deity` | `name`, `pantheon`, `source` |
| `card` | `name`, `set`, `source` |
| `magicvariant` | `name`, `source` oppure `inherits.source` |

Con queste chiavi non ci sono collisioni nei tipi di gioco. Fa eccezione `subclassFluff`, con due nomi doppi.

`magicvariant` è il caso anomalo: quasi nessuna voce ha `source` alla radice (5 su 230). La fonte sta in `inherits.source`, e senza quella `+1 Weapon` 2014 e 2024 collidono.

---

## 4. Riferimenti (UID)

Stringhe separate da `|`. Un segmento vuoto o mancante prende il default. I pipe finali vengono tagliati.

| Tipo | Formato | Default |
|---|---|---|
| Generico | `nome\|fonte\|testo mostrato` | fonte: dipende dal tipo |
| `subclass` | `shortName\|classe\|fonte classe\|fonte` | entrambe `PHB` |
| `classFeature` | `nome\|classe\|fonte classe\|livello\|fonte` | classe `PHB`, fonte = fonte classe |
| `subclassFeature` | `nome\|classe\|fonte classe\|sottoclasse\|fonte sottoclasse\|livello\|fonte` | classe e sottoclasse `PHB`, fonte = fonte sottoclasse |

Esempio:

```
Bolstering Magic|Barbarian||Wild Magic|TCE|6
│                │        ││          │   └ livello 6
│                │        ││          └ fonte sottoclasse TCE
│                │        │└ shortName della sottoclasse
│                │        └ vuoto: la classe è PHB
│                └ classe
└ nome (la fonte finale manca, quindi vale TCE)
```

### Fonte di default per i riferimenti generici

| Default | Tipi |
|---|---|
| `PHB` | `spell`, `class`, `subclass`, `condition`, `status`, `background`, `race`, `optfeature`, `feat`, `deity`, `action`, `language`, `skill`, `sense`, `itemProperty`, `quickref` |
| `DMG` | `item`, `disease`, `reward`, `object`, `trap`, `hazard`, `variantrule`, `table`, `card`, `deck`, `itemEntry` |
| `MM` | `creature`, `legroup` |
| `XPHB` | `itemMastery` |
| `XDMG` | `facility` |

Attenzione a `item`: `{@item longsword}` senza fonte punta a `DMG`, quindi i riferimenti a un'arma base portano sempre la fonte esplicita.

---

## 5. Ereditarietà: `_copy` e `_mod`

Una voce con `_copy` è incompleta: contiene solo le differenze rispetto a un'altra.

```json
{
  "name": "Path of Wild Magic",
  "shortName": "Wild Magic",
  "source": "TCE",
  "className": "Barbarian",
  "classSource": "XPHB",
  "_copy": {
    "name": "Path of Wild Magic",
    "source": "TCE",
    "shortName": "Wild Magic",
    "className": "Barbarian",
    "classSource": "PHB",
    "_preserve": { "page": true, "reprintedAs": true }
  }
}
```

Dentro `_copy`, i campi senza underscore sono la chiave della voce madre (sezione 3).

### Dove compare

| Tipo | Voci con `_copy` |
|---|---|
| `monster` | 1146 |
| `subclass` | 152 |
| `item` | 90 |
| `subclassFeature` | 76 |
| `background` | 26 |
| `race` | 21 |
| `class` | 13 |
| `magicvariant` | 5 |

`spell`, `feat`, `optionalfeature` e `classFeature` non lo usano.

### Ordine di risoluzione

1. Trova la madre. Se ha a sua volta `_copy`, risolvi prima lei.
2. Lavora su una **copia profonda** della madre.
3. Per ogni campo della madre:
   - se nella figlia vale `null`, rimuovilo dalla figlia
   - se nella figlia manca, copialo, tranne i campi riservati
   - se nella figlia c'è già, vince la figlia
4. Applica `_mod`: prima le proprietà normali, poi `_`, infine `*`.
5. Rimuovi `_copy`.

**Campi riservati**, copiati solo se elencati in `_preserve` (o con `"_preserve": {"*": true}`):

`page`, `otherSources`, `referenceSources`, `srd`, `srd52`, `basicRules`, `basicRules2024`, `reprintedAs`, `hasFluff`, `hasFluffImages`, `hasToken`, `tokenCredit`, `tokenCustom`, `foundryTokenScale`, `altArt`, `_versions`

In più, per tipo:

- `monster`: `legendaryGroup`, `environment`, `soundClip`, `variant`, `dragonCastingColor`, `familiar`
- `item` e `magicvariant`: `lootTables`, `tier`

### `_mod`

Mappa **proprietà → modifica** (o lista di modifiche). La proprietà può essere un percorso con punti, come `inherits.entries`.

| Chiave | Si applica a |
|---|---|
| `entries`, `action`, … | quella proprietà |
| `_` | la voce intera |
| `*` | tutte le sezioni di un mostro: `action`, `bonus`, `reaction`, `trait`, `legendary`, `mythic`, `variant`, `spellcasting` e i relativi `*Header` |

| `mode` | Usi | Parametri | Effetto |
|---|---|---|---|
| `prependArr` | 1287 | `items` | Aggiunge in testa |
| `replaceTxt` | 808 | `replace`, `with`, `flags`, `props` | Regex sul testo |
| `replaceArr` | 238 | `replace`, `items` | Sostituisce un elemento |
| `appendArr` | 195 | `items` | Aggiunge in coda |
| `setProp` | 56 | `prop`, `value` | Imposta un valore |
| `insertArr` | 46 | `index`, `items` | Inserisce; `-1` significa in coda |
| `removeArr` | 45 | `names` oppure `items` | Rimuove |
| `appendIfNotExistsArr` | 24 | `items` | Aggiunge se assente |
| `"remove"` (stringa) | 15 | | Elimina la proprietà |
| `replaceSpells`, `addSkills`, `addSpells`, `removeSpells` | 28 | | Solo mostri. Non gestiti dal modulo della sezione 11 |

Gli usi comprendono anche le voci fluff.

Dettagli che contano:

- `items` può essere un valore singolo, non una lista.
- In `replaceArr`, `replace` può essere un nome, `{"regex": "...", "flags": "i"}` oppure `{"index": 0}`.
- `replaceTxt` **non tocca il testo dentro i tag**, a meno di `tagInsensitive: true`.
- `replaceTxt` lavora, per ogni elemento, su `entries`, `headerEntries` e `footerEntries`, oltre alle stringhe pure.
- Le regex sono JavaScript: `$1` va convertito in `\1`.

### `_templates` (solo mostri)

`_copy._templates` applica un template di `bestiary/template.json`: campi `_root` e `_mod`, con variabili dinamiche `<$name$>`. Riguarda meno di 190 voci. Per queste conviene Node (sezione 12).

---

## 6. Testo: `entries`

Struttura ricorsiva. Ogni elemento è una stringa, con eventuali tag, oppure un oggetto con `type`. Se `type` manca e c'è `entries`, vale `entries`.

| `type` | Campi | Note |
|---|---|---|
| `entries` | `name`, `entries` | Sottosezione. Il più comune |
| `section` | `name`, `entries` | Sezione principale |
| `list` | `items`, `style`, `columns` | |
| `item` | `name`, `entry` oppure `entries` | Elemento di lista con titolo |
| `table` | `caption`, `colLabels`, `colStyles`, `rows` | |
| `cell` | `roll`, `entry` | Cella di tabella |
| `inset`, `insetReadaloud` | `name`, `entries` | Riquadro |
| `quote` | `entries`, `by`, `from` | |
| `options` | `count`, `entries` | Scelta fra opzioni |
| `abilityDc`, `abilityAttackMod` | `name`, `attributes` | CD e attacco calcolati |
| `image` | `href`, `title` | |
| `refClassFeature` | `classFeature` | Riferimento da espandere |
| `refSubclassFeature` | `subclassFeature` | Riferimento da espandere |
| `refOptionalfeature` | `optionalfeature` | Riferimento da espandere |
| `refFeat` | `feat` | Riferimento da espandere |
| `statblock` | `tag`, `name`, `source` | Scheda di un'altra voce, per esempio una creatura evocata |

**`rows` di una tabella:** ogni riga è una lista di celle, oppure `{"type": "row", "row": [...]}`. Una cella può essere stringa, numero, oggetto `cell` o un altro blocco.

```json
{ "type": "cell", "roll": { "exact": 1 } }
{ "type": "cell", "roll": { "min": 2, "max": 5 } }
```

**Riferimenti:** `ref*` va sostituito con la voce puntata. Il sito copia la voce, le assegna `type: "entries"` se manca, elimina `header` e, se il riferimento ha un `name`, usa quello.

---

## 7. Tag inline

Forma: `{@tag contenuto|parametro|...}`. Ne esistono circa 120 tipi. Possono essere **annidati**, per esempio `{@b testo {@i altro}}`: elaborali dal più interno.

### Quale segmento si mostra

| Tag | Testo mostrato |
|---|---|
| Generici: `spell`, `item`, `creature`, `condition`, `feat`, `action`, `variantrule`… | 3° segmento, altrimenti il 1° |
| `classFeature` | 6°, altrimenti il 1° |
| `subclassFeature` | 8°, altrimenti il 1° |
| `subclass` | 5°, altrimenti il 1° |
| `card`, `deity` | 4°, altrimenti il 1° |
| `quickref` | 5°, altrimenti il 1° |
| `dice`, `damage`, `d20`, `skillCheck` | 2°, altrimenti il 1° |
| `scaledice`, `scaledamage` | 5°, altrimenti il 3° |
| `filter`, `book`, `adventure`, `link`, `note`, `color` | 1° |
| `b`, `bold`, `i`, `italic`, `u`, `s` | tutto il contenuto |

### Tag che generano testo

| Tag | Diventa |
|---|---|
| `{@dc 15}` | DC 15 |
| `{@hit 5}` | +5 |
| `{@h}` | Hit: |
| `{@hom}` | Hit or Miss: |
| `{@chance 25}` | 25 percent |
| `{@recharge 5}`, `{@recharge}` | (Recharge 5–6), (Recharge 6). Con `\|m` senza parentesi |
| `{@area 12}` | area 12. Con flag `x` solo il testo |
| `{@atk mw}`, `{@atkr m}` | Melee Weapon Attack:, Melee Attack Roll: |
| `{@actSave dex}` | Dexterity Saving Throw: |
| `{@actSaveFail}`, `{@actSaveFail 1}` | Failure:, First Failure: |
| `{@actSaveSuccess}` | Success: |
| `{@actSaveSuccessOrFail}` | Failure or Success: |
| `{@actTrigger}`, `{@actResponse}` | Trigger:, Response: |
| `{@dcYourSpellSave}` | your spell save DC |

Per generare testo in un'altra lingua, questa è la tabella da localizzare.

### Conversione verso Foundry (dnd5e)

| 5etools | Enricher |
|---|---|
| `{@damage 1d6}` | `[[/damage 1d6]]` |
| `{@dice 2d6}` | `[[/r 2d6]]` |
| `{@condition blinded}` | `&Reference[blinded]` |
| `{@spell ...}`, `{@item ...}` | `@UUID[Compendium....]{nome}` |

Non provata in Foundry: verifica la sintassi sulla tua versione del sistema.

### Variabili nei modelli

`{=bonusWeapon}`, `{=dmgType}` e simili compaiono in `magicvariant.inherits.entries` e in `itemEntry`. Si sostituiscono con il campo omonimo dell'oggetto risultante. Un suffisso dopo `/` applica un modificatore.

---

## 8. Schema per tipo di contenuto

### 8.1 Classi e sottoclassi

```
class ──classFeatures──────► classFeature ──entries/ref*──► altri privilegi
  ▲
  │ className + classSource
subclass ──subclassFeatures──► subclassFeature ──entries/ref*──► altri privilegi
```

**`class.classFeatures`** è una lista mista:

```json
"Rage|Barbarian||1"
{ "classFeature": "Primal Path|Barbarian||3", "gainSubclassFeature": true }
```

`gainSubclassFeature` segna i livelli in cui la sottoclasse dà un privilegio.

**`subclass.subclassFeatures`** contiene solo stringhe, di solito **una per livello**. Il primo privilegio fa da contenitore: descrive la sottoclasse e richiama gli altri dello stesso livello con `refSubclassFeature`. Se leggi solo gli UID della lista senza espandere i `ref`, perdi dei privilegi.

`header` (1 o 2) è il livello di titolo, utile solo per l'impaginazione.

Altri campi di `class`:

| Campo | Contenuto |
|---|---|
| `hd` | `{"number": 1, "faces": 12}` |
| `proficiency` | Tiri salvezza, `["str", "con"]` |
| `startingProficiencies` | Armi, armature, abilità |
| `casterProgression` | `full`, `1/2`, `artificer`, `pact`. Le sottoclassi incantatrici hanno il proprio campo |
| `cantripProgression`, `preparedSpellsProgression` | Liste di 20 valori |
| `classTableGroups` | Colonne extra della tabella: `colLabels`, `rows`, `rowsSpellProgression` |

`class-sidekick.json` e le classi con `reskinOf` non sono classi standard: escludile se ti servono solo le classi base.

#### Sottoclassi 2014 con classi 2024

La stessa sottoclasse può comparire due volte, con `classSource` diverso:

| Conteggio | `classSource` | `_copy` |
|---|---|---|
| 170 | diverso da `XPHB` | 32 sì, 138 no |
| 120 | `XPHB` | sì: adattamento di una sottoclasse precedente |
| 77 | `XPHB` | no: sottoclasse nativa 2024 |

Nell'adattamento, `subclassFeatures` può:

- **mancare**, quindi si ereditano gli UID originali con classe `PHB` (Wild Magic)
- **essere riscritto**, quando nel 2024 cambia il livello di ingresso. Per esempio il chierico passa da 1 a 3: i privilegi spostati sono `subclassFeature` con `_copy` e `level` nuovo

Per ottenere una sola versione, filtra per `classSource`.

### 8.2 Incantesimi

| Campo | Forma |
|---|---|
| `level` | 0 = trucchetto |
| `school` | `A` abiurazione, `C` evocazione (conjuration), `D` divinazione, `E` ammaliamento, `V` invocazione (evocation), `I` illusione, `N` necromanzia, `T` trasmutazione |
| `time` | `[{"number": 1, "unit": "action"}]`; unità: `action`, `bonus`, `reaction`, `minute`, `hour`. `condition` per le reazioni |
| `range` | `{"type": "point", "distance": {"type": "feet", "amount": 150}}` |
| `components` | `v`, `s` booleani; `m` stringa oppure `{"text", "cost", "consume"}`, costo in monete di rame |
| `duration` | `[{"type": "timed", "duration": {"type": "minute", "amount": 1}, "concentration": true}]`; altri tipi: `instant`, `permanent`, `special` |
| `meta` | `{"ritual": true}` |
| `entriesHigherLevel` | Slot superiori e potenziamento dei trucchetti |
| `scalingLevelDice` | Danni dei trucchetti per livello |
| `damageInflict`, `savingThrow`, `conditionInflict`, `areaTags`, `miscTags` | Metadati per i filtri |

`range.type` vale `point` oppure una forma (`cone`, `line`, `emanation`, `radius`, `sphere`, `cube`, `hemisphere`) o `special`. `distance.type` può essere `feet`, `miles`, `self`, `touch`, `sight`, `unlimited`.

**Le classi non sono dentro l'incantesimo.** Stanno in `spells/sources.json`, per fonte e nome:

```json
{ "XPHB": { "Shield": { "class": [ { "name": "Wizard", "source": "XPHB" } ] } } }
```

`generated/gendata-spell-source-lookup.json` ha anche sottoclassi e altre origini, con chiavi minuscole.

### 8.3 Oggetti

Gli oggetti finali nascono da tre file:

```
items.json ─────────────────────────► oggetti già completi
items-base.json (baseitem) ─┐
magicvariants.json ─────────┴─ combinati a runtime ─► "+1 Longsword"
```

Le combinazioni **non esistono nei file**: `+1 Longsword` va generata.

Campi di `item` e `baseitem`:

| Campo | Contenuto |
|---|---|
| `type` | Codice con fonte, `M\|XPHB`. Si risolve in `itemType` |
| `rarity` | `none`, `common`, `uncommon`, `rare`, `very rare`, `legendary`, `artifact`… |
| `value` | Prezzo in monete di **rame** |
| `weight` | Libbre |
| `dmg1`, `dmg2`, `dmgType` | Dado, dado versatile, tipo: `B` contundente, `P` perforante, `S` tagliente, `N` necrotico, `R` radioso… |
| `property` | `["V\|XPHB"]`, si risolve in `itemProperty` |
| `mastery` | `["Sap\|XPHB"]`, si risolve in `itemMastery` |
| `ac`, `strength`, `stealth` | Armature. `stealth: true` = svantaggio |
| `reqAttune` | `true` oppure testo con il requisito |
| `charges`, `recharge`, `rechargeAmount` | Cariche |
| `bonusWeapon`, `bonusAc`, `bonusSpellAttack` | Stringhe, `"+1"` |
| `attachedSpells` | Incantesimi lanciabili |
| `baseItem` | Oggetto base, `longsword\|phb` |

Codici `type` principali (senza la fonte): `M` mischia, `R` distanza, `A` munizioni, `LA`/`MA`/`HA` armature leggere/medie/pesanti, `S` scudo, `P` pozione, `SC` pergamena, `RG` anello, `RD` verga, `WD` bacchetta, `SCF` focus, `INS` strumento musicale, `T`/`AT`/`GS` strumenti, `G` equipaggiamento, `GV` variante generica. Gli oggetti meravigliosi non hanno `type` ma `wondrous: true`.

**`magicvariant`:**

- `requires`: lista di condizioni in **OR**, i campi di ciascuna in AND. `[{"weapon": true}]`
- `excludes`: condizioni che escludono l'oggetto base
- `inherits`: campi da applicare, con `namePrefix`, `nameSuffix`, `nameRemove`, `source`, `entries`, `bonusWeapon`…

Compatibilità di edizione fra `baseitem` e `magicvariant`:

| Base | Variante | Si combina |
|---|---|---|
| uguale | uguale | sì |
| nessuna | qualsiasi | sì |
| `one` | nessuna | sì |
| `one` | `classic` | no |
| `classic` | nessuna o `one` | no |

Gli oggetti con `packContents` si saltano. `itemGroup` raggruppa varianti in `items`, con UID di `item`.

### 8.4 Talenti, opzioni, specie, background

| Tipo | Campi utili |
|---|---|
| `feat` | `category` (`O` origine, `G` generale, `FS` stile di combattimento, `EB` dono epico), `prerequisite`, `ability`, `additionalSpells` |
| `optionalfeature` | `featureType` (lista di codici: `EI` invocazioni, `MM` metamagia, `MV:B` manovre, `AI` infusioni, `FS:F` stili di combattimento del guerriero…), `prerequisite`, `consumes` |
| `race` | `size`, `speed`, `darkvision` in piedi, `resist`, `additionalSpells`, `_versions` |
| `subrace` | `raceName`, `raceSource`, `overwrite` |
| `background` | `skillProficiencies`, `toolProficiencies`, `startingEquipment`, `feats`, `ability` |

**`speed`:** numero oppure `{"walk": 30, "fly": 50}`.

**`_versions`:** varianti della stessa voce, per esempio le eredità del tiefling. Ognuna contiene `name`, `source`, campi sostitutivi e un `_mod` da applicare alla voce che la contiene.

**Struttura delle scelte**, usata per competenze e caratteristiche:

```json
{ "choose": { "from": ["athletics", "nature"], "count": 2 } }
```

### 8.5 Mostri

| Campo | Forma |
|---|---|
| `ac` | `[15]` oppure `[{"ac": 15, "from": ["..."]}]` |
| `hp` | `{"average": 7, "formula": "2d6"}` oppure `{"special": "..."}` |
| `cr` | `"1/4"` oppure `{"cr": "5", "lair": "6"}` |
| `type` | `"humanoid"` oppure `{"type": "humanoid", "tags": [...]}` |
| `save`, `skill` | `{"dex": "+4"}`, bonus come stringa |
| `trait`, `action`, `bonus`, `reaction`, `legendary` | Liste di `{"name", "entries"}` |
| `spellcasting` | Blocchi con `will`, `daily`, `spells` |
| `summonedBySpell`, `summonedByClass` | Creature evocate |

---

## 9. File `foundry*.json`

Percorsi: `class/foundry.json`, `spells/foundry.json`, `bestiary/foundry.json`, `foundry-items.json`, `foundry-optionalfeatures.json`, `foundry-feats.json`, `foundry-races.json` e altri con lo stesso prefisso.

Contengono **aggiunte** per il sistema dnd5e, da unire alla voce normale con la chiave della sezione 3. Non sono documenti Foundry completi.

| Tipo | Voci | Con `activities` | Con `effects` |
|---|---|---|---|
| `subclassFeature` | 487 | 337 | 129 |
| `item` | 453 | 420 | 193 |
| `classFeature` | 180 | 73 | 60 |
| `spell` | 168 | 165 | 83 |
| `raceFeature` | 117 | 88 | 39 |
| `optionalfeature` | 116 | 111 | 49 |
| `feat` | 92 | 66 | 55 |

| Campo | Contenuto |
|---|---|
| `system` | Frammento da fondere in `system` del documento |
| `activities` | **Lista** di attività parziali |
| `effects` | Lista di Active Effect parziali |
| `advancement` | Avanzamenti, per classi e sottoclassi |
| `entryData` | Dati aggiuntivi nel formato 5etools |
| `subEntities` | Voci figlie |
| `isIgnored` | La voce non va creata come documento separato |
| `ignoreSrdActivities`, `ignoreSrdEffects` | Non riusare quelli dell'SRD |
| `migrationVersion` | Versione interna del formato, qui sempre `3`. **Non** è la versione di dnd5e |

Il codice che usa questi campi non è nella repo. Il significato di `subEntities`, `isIgnored` e `ignoreSrd*` è dedotto da nomi e dati.

Da fare a mano per avere un documento valido:

- In dnd5e `system.activities` è un oggetto indicizzato per `_id` di 16 caratteri. Qui è una lista senza `_id`.
- Gli effetti si collegano alle attività con `foundryId`, da convertire nell'`_id` dell'effetto.
- `consumption.targets[].target` usa `{"prop", "uid"}`, un riferimento 5etools da tradurre.
- `effects[].changes[].mode` è testuale (`"ADD"`).
- La copertura è parziale. Un privilegio senza voce in `foundry.json` ha solo il testo: per Wild Magic c'è Magic Awareness, ma non Wild Surge.

---

## 10. Edizioni, ristampe e SRD

**Fonti 2024:** `XPHB`, `XDMG`, `XMM`. Quelle 2014 sono `PHB`, `DMG`, `MM`.

`edition` è presente solo su alcuni tipi: `class`, `subclass`, `baseitem`, `magicvariant`, `background`, `race`. Su `spell`, `item`, `feat` e `monster` manca, quindi lì si ragiona per `source`.

**`reprintedAs`** elenca le versioni successive. Di solito sono UID, ma 71 elementi sono oggetti:

```json
{ "uid": "Unarmed Strike|XPHB", "tag": "variantrule" }
```

Per tenere solo l'ultima versione di ogni voce, scarta quelle con `reprintedAs` se la ristampa è fra le fonti che includi.

**`srd` e `srd52`** valgono `true` oppure una **stringa**: il nome usato nell'SRD quando è diverso dall'originale. Controlla la verità del valore, non `is True`.

**Licenza:** il codice della repo è MIT. Il testo dei manuali resta di Wizards of the Coast. Le voci con `srd52` corrispondono all'SRD 5.2, in CC-BY-4.0. Se pubblichi qualcosa, filtra su quel campo.

---

## 11. Modulo Python di riferimento

Solo libreria standard, Python 3.9 o superiore.

**Verifica** su questa versione, confrontando il risultato con il codice JavaScript del sito:

| Controllo | Esito |
|---|---|
| Voci con `_copy` risolte | 1309 su 1309 identiche |
| Stringhe con tag convertite in testo | 25.529 su 25.530 identiche |
| Sottoclassi con riferimenti espansi | 367 su 367, nessun riferimento rotto |

**Non coperto:** 209 mostri, di cui 186 con `_templates` e 23 con modifiche a incantesimi o abilità. Il modulo solleva `NotImplementedError`; per questi usa Node (sezione 12). Non genera nemmeno le combinazioni di `magicvariant`.

### 11.1 Caricamento e indice

```python
import copy, json, re
from collections import defaultdict
from pathlib import Path

KEYS = {
    "subclass": ("shortName", "className", "classSource", "source"),
    "classFeature": ("name", "className", "classSource", "level", "source"),
    "subclassFeature": ("name", "className", "classSource", "subclassShortName",
                        "subclassSource", "level", "source"),
    "subrace": ("name", "raceName", "raceSource", "source"),
    "deity": ("name", "pantheon", "source"),
    "card": ("name", "set", "source"),
}

def source_of(ent):
    return ent.get("source") or ent.get("inherits", {}).get("source")

def key_of(prop, ent):
    fields = KEYS.get(prop, ("name", "source"))
    return tuple(str(source_of(ent) if f == "source" else ent.get(f)).lower() for f in fields)

class Data:
    """Indice di tutte le voci. kind: 'core', 'fluff' o 'foundry'."""

    def __init__(self, root, kind="core"):
        self.root = Path(root) / "data"
        self.index = defaultdict(dict)
        for path in sorted(self.root.rglob("*.json")):
            rel = path.relative_to(self.root)
            if rel.parts[0] in ("generated", "book", "adventure"):
                continue
            file_kind = next((k for k in ("foundry", "fluff") if k in path.name), "core")
            if file_kind != kind:
                continue
            with open(path, encoding="utf-8") as fh:
                doc = json.load(fh)
            if not isinstance(doc, dict):       # changelog.json è una lista
                continue
            for prop, ents in doc.items():
                if prop.startswith("_") or not isinstance(ents, list):
                    continue
                for ent in ents:
                    if isinstance(ent, dict) and "name" in ent:
                        self.index[prop].setdefault(key_of(prop, ent), ent)

    def get(self, prop, ref):
        """ref: dizionario con i campi chiave. Restituisce la voce già risolta."""
        ent = self.index[prop].get(key_of(prop, ref))
        return resolve(self, prop, ent) if ent else None

    def all(self, prop, **where):
        for ent in list(self.index[prop].values()):
            if all(ent.get(k) == v for k, v in where.items()):
                yield resolve(self, prop, ent)
```

### 11.2 UID

```python
DEFAULT_SOURCE = defaultdict(lambda: "PHB", {
    "item": "DMG", "disease": "DMG", "reward": "DMG", "object": "DMG", "trap": "DMG",
    "hazard": "DMG", "variantrule": "DMG", "table": "DMG", "card": "DMG", "deck": "DMG",
    "itemEntry": "DMG", "creature": "MM", "legroup": "MM",
    "itemMastery": "XPHB", "facility": "XDMG",
})

def parse_uid(prop, uid):
    p = [s.strip() for s in uid.split("|")] + [""] * 8
    if prop == "classFeature":
        cs = p[2] or "PHB"
        return {"name": p[0], "className": p[1], "classSource": cs,
                "level": int(p[3]), "source": p[4] or cs}
    if prop == "subclassFeature":
        ss = p[4] or "PHB"
        return {"name": p[0], "className": p[1], "classSource": p[2] or "PHB",
                "subclassShortName": p[3], "subclassSource": ss,
                "level": int(p[5]), "source": p[6] or ss}
    if prop == "subclass":
        return {"shortName": p[0], "className": p[1],
                "classSource": p[2] or "PHB", "source": p[3] or "PHB"}
    return {"name": p[0], "source": p[1] or DEFAULT_SOURCE[prop]}
```

### 11.3 Risoluzione di `_copy`

```python
RESERVED = {"page", "otherSources", "referenceSources", "srd", "srd52", "basicRules",
            "basicRules2024", "reprintedAs", "hasFluff", "hasFluffImages", "hasToken",
            "tokenCredit", "tokenCustom", "foundryTokenScale", "altArt", "_versions"}
RESERVED_BY_PROP = {
    "monster": {"legendaryGroup", "environment", "soundClip", "variant",
                "dragonCastingColor", "familiar"},
    "item": {"lootTables", "tier"},
    "magicvariant": {"lootTables", "tier"},
}
STAR_PROPS = ["action", "bonus", "reaction", "trait", "legendary", "mythic", "variant",
              "spellcasting", "actionHeader", "bonusHeader", "reactionHeader",
              "legendaryHeader", "mythicHeader"]

def as_list(v):
    return v if isinstance(v, list) else [v]

def resolve(data, prop, ent):
    """Restituisce una copia della voce senza _copy. Non modifica l'indice."""
    if "_copy" not in ent:
        return copy.deepcopy(ent)
    meta = ent["_copy"]
    if meta.get("_templates"):
        raise NotImplementedError(f"_templates: {ent['name']} (usa Node, sezione 12)")
    parent = data.index[prop].get(key_of(prop, meta))
    if parent is None:
        raise KeyError(f"madre non trovata: {prop} {key_of(prop, meta)}")
    base = resolve(data, prop, parent)
    out = copy.deepcopy(ent)
    keep = meta.get("_preserve", {})
    reserved = RESERVED | RESERVED_BY_PROP.get(prop, set())
    for k, v in base.items():
        if k in out:
            if out[k] is None:
                del out[k]
        elif k not in reserved or keep.get("*") or keep.get(k):
            out[k] = v
    tail = {"_": 1, "*": 2}
    mods = copy.deepcopy(meta.get("_mod") or {})
    for path, changes in sorted(mods.items(), key=lambda kv: tail.get(kv[0], 0)):
        targets = STAR_PROPS if path == "*" else [None if path == "_" else path]
        for target in targets:
            for change in as_list(changes):
                apply_mod(out, target, change)
    del out["_copy"]
    return out

def get_path(obj, path):
    for k in path:
        if not isinstance(obj, dict) or k not in obj:
            return None
        obj = obj[k]
    return obj

def set_path(obj, path, value):
    for k in path[:-1]:
        obj = obj.setdefault(k, {})
    obj[path[-1]] = value

def del_path(obj, path):
    parent = get_path(obj, path[:-1])
    if parent:
        parent.pop(path[-1], None)

def apply_mod(ent, target, mod):
    path = target.split(".") if target else []
    if mod == "remove":
        return del_path(ent, path)
    mode = mod["mode"]
    if mode == "setProp":
        sub = mod["prop"].split(".") if mod.get("prop") else []
        return set_path(ent, path + sub, copy.deepcopy(mod["value"]))
    cur = get_path(ent, path)
    items = copy.deepcopy(as_list(mod["items"])) if "items" in mod else []
    if mode == "appendArr":
        set_path(ent, path, (cur or []) + items)
    elif mode == "prependArr":
        set_path(ent, path, items + (cur or []))
    elif mode == "appendIfNotExistsArr":
        cur = cur or []
        set_path(ent, path, cur + [i for i in items if i not in cur])
    elif mode == "insertArr":
        i = mod["index"]
        cur[len(cur) if i == -1 else i:len(cur) if i == -1 else i] = items
    elif mode == "replaceArr":
        i = find_index(cur, mod["replace"])
        cur[i:i + 1] = items
    elif mode == "removeArr":
        for name in as_list(mod.get("names", [])):
            i = next((n for n, x in enumerate(cur)
                      if isinstance(x, dict) and x.get("name") == name), None)
            if i is not None:
                del cur[i]
            elif not mod.get("force"):
                raise ValueError(f"elemento da rimuovere assente: {name}")
        if "names" not in mod:
            for item in items:
                cur.remove(item)
    elif mode == "replaceTxt":
        if cur is not None:
            set_path(ent, path, replace_txt(cur, mod))
    else:
        raise NotImplementedError(f"mode {mode}")

def js_regex(pattern, flags=""):
    return re.compile(pattern, re.IGNORECASE if "i" in (flags or "") else 0)

def find_index(arr, rule):
    if isinstance(rule, dict) and "index" in rule:
        return rule["index"]
    if isinstance(rule, dict):
        rx = js_regex(rule["regex"], rule.get("flags"))
        test = lambda s: isinstance(s, str) and rx.search(s)
    else:
        test = lambda s: s == rule
    for i, x in enumerate(arr):
        if test(x.get("name") if isinstance(x, dict) else x):
            return i
    raise ValueError(f"elemento da sostituire assente: {rule}")

def split_tags(s):
    """Divide in pezzi, tenendo interi i tag {@...} più esterni."""
    out, depth, start = [], 0, 0
    for i, ch in enumerate(s):
        if ch == "{" and (depth or s[i + 1:i + 2] in ("@", "=")):
            if depth == 0:
                out.append(s[start:i])
                start = i
            depth += 1
        elif ch == "}" and depth:
            depth -= 1
            if depth == 0:
                out.append(s[start:i + 1])
                start = i + 1
    out.append(s[start:])
    return [p for p in out if p]

def replace_txt(arr, mod):
    rx = js_regex(mod["replace"], mod.get("flags"))
    repl = re.sub(r"\$(\d)", r"\\\1", mod["with"])

    def text(s):
        if mod.get("tagInsensitive"):
            return rx.sub(repl, s)
        return "".join(p if p.startswith("{@") else rx.sub(repl, p) for p in split_tags(s))

    def walk(o):
        if isinstance(o, str):
            return text(o)
        if isinstance(o, list):
            return [walk(x) for x in o]
        if isinstance(o, dict):
            return {k: walk(v) for k, v in o.items()}
        return o

    props = mod.get("props") or [None, "entries", "headerEntries", "footerEntries"]
    out = []
    for x in arr:
        if isinstance(x, str):
            out.append(text(x) if None in props else x)
        elif isinstance(x, dict):
            out.append({k: walk(v) if k in props else v for k, v in x.items()})
        else:
            out.append(x)
    return out
```

### 11.4 Espandere i riferimenti

```python
REFS = {"refFeat": "feat", "refClassFeature": "classFeature", "refSubclassFeature": "subclassFeature",
        "refOptionalfeature": "optionalfeature"}

def expand(data, node):
    """Sostituisce ricorsivamente i ref* con la voce puntata."""
    if isinstance(node, list):
        return [expand(data, x) for x in node]
    if not isinstance(node, dict):
        return node
    prop = REFS.get(node.get("type"))
    if prop:
        ent = data.get(prop, parse_uid(prop, node[prop]))
        if ent is None:
            raise KeyError(f"riferimento rotto: {node[prop]}")
        ent.setdefault("type", "entries")
        ent.pop("header", None)
        if node.get("name"):
            ent["name"] = node["name"]
        return expand(data, ent)
    return {k: expand(data, v) for k, v in node.items()}

def subclass_levels(data, sc):
    """Privilegi di una sottoclasse: {livello: [voci espanse]}."""
    out = defaultdict(list)
    for uid in sc.get("subclassFeatures", []):
        ref = parse_uid("subclassFeature", uid)
        out[ref["level"]].append(expand(data, data.get("subclassFeature", ref)))
    return dict(out)
```

### 11.5 Tag verso testo

```python
TAG = re.compile(r"\{@(\w+)(?: ([^{}]*))?\}")
DISPLAY = {"classFeature": 5, "subclassFeature": 7, "subclass": 4, "card": 3, "deity": 3,
           "quickref": 4, "dice": 1, "damage": 1, "autodice": 1, "d20": 1, "skillCheck": 1}
FIRST = {"filter", "book", "adventure", "link", "5etools", "note", "color", "tip",
         "footnote", "5etoolsImg", "homebrew", "style", "font", "help"}
WHOLE = {"b", "bold", "i", "italic", "u", "s", "sup", "sub", "kbd", "code"}
FIXED = {"h": "Hit: ", "m": "Miss: ", "hom": "Hit or Miss: ",
         "actSaveSuccess": "Success:", "actSaveSuccessOrFail": "Failure or Success:",
         "actTrigger": "Trigger:",
         "dcYourSpellSave": "your spell save DC",
         "hitYourSpellAttack": "your spell attack modifier", "coinflip": "flip a coin"}
ORDINAL = {"1": "First", "2": "Second", "3": "Third", "4": "Fourth"}
ABILITY = {"str": "Strength", "dex": "Dexterity", "con": "Constitution",
           "int": "Intelligence", "wis": "Wisdom", "cha": "Charisma"}

def attack_label(body, is_roll):
    """{@atk mw,rw} -> 'Melee or Ranged Weapon Attack:'"""
    kinds = {"m": "Melee ", "r": "Ranged ", "g": "Magical ", "a": "Area "}
    methods = {"w": "Weapon ", "s": "Spell ", "p": "Power "}
    groups = [list(g.strip()) for g in body.lower().split(",") if g.strip()]
    seen = set(groups[-1])
    for i in range(len(groups) - 2, -1, -1):
        kept = [c for c in groups[i] if c not in seen]
        seen.update(groups[i])
        groups[i] = kept
    pick = lambda g, table: next((v for k, v in table.items() if k in g), "")
    label = " or ".join(pick(g, kinds) + pick(g, methods) for g in groups)
    return f"{label}Attack{' Roll' if is_roll else ''}:"

def render_tag(m):
    tag, body = m.group(1), m.group(2) or ""
    p = body.split("|")
    seg = lambda i: p[i].strip() if len(p) > i else ""
    if tag in FIXED:
        return seg(0) or FIXED[tag]
    if tag in ("atk", "atkr"):
        return attack_label(body, tag == "atkr")
    if tag == "actSaveFail":
        return f"{ORDINAL.get(seg(0), seg(0))} Failure:".strip()
    if tag == "actSaveFailBy":
        return f"Failure by {seg(0)} or More:"
    if tag == "actResponse":
        return "Response—" if "d" in body else "Response:"
    if tag == "area":
        return seg(0) if "x" in seg(2) else ("Area " if "u" in seg(2) else "area ") + seg(0)
    if tag == "unit":
        return (seg(2) or seg(1) + "s") if float(seg(0)) > 1 else seg(1)
    if tag == "dc":
        return "DC " + (seg(1) or seg(0))
    if tag == "hit":
        return seg(1) or (seg(0) if seg(0)[:1] in "+-" else "+" + seg(0))
    if tag == "chance":
        return seg(1) or seg(0) + " percent"
    if tag == "recharge":
        text = "Recharge 6" if seg(0) in ("", "6") else f"Recharge {seg(0)}–6"
        return text if "m" in seg(1) else f"({text})"
    if tag == "actSave":
        return ABILITY.get(seg(0), seg(0)) + " Saving Throw:"
    if tag in ("scaledice", "scaledamage"):
        return seg(4) or seg(2)
    if tag in WHOLE:
        return body
    if tag in FIRST:
        return seg(0)
    return seg(DISPLAY.get(tag, 2)) or seg(0)

def strip_tags(s):
    """Dal più interno verso l'esterno, finché non restano tag."""
    while True:
        new = TAG.sub(render_tag, s)
        if new == s:
            return s
        s = new
```

### 11.6 Dati Foundry

```python
def with_foundry(core, foundry, prop, ent):
    """Affianca alla voce le aggiunte per dnd5e, se esistono."""
    extra = foundry.index[prop].get(key_of(prop, ent))
    return ent, {k: v for k, v in (extra or {}).items() if k not in ent}
```

### 11.7 Uso

```python
if __name__ == "__main__":
    core = Data(".")
    foundry = Data(".", kind="foundry")

    sc = core.get("subclass", {"shortName": "Berserker", "className": "Barbarian",
                               "classSource": "XPHB", "source": "XPHB"})
    for level, feats in subclass_levels(core, sc).items():
        print(level, [f["name"] for f in feats])

    # Voci riutilizzabili pubblicamente
    print(sum(1 for s in core.all("spell") if s.get("srd52")))
```

---

## 12. Usare il codice originale da Node

Il JavaScript del sito gira anche fuori dal browser. Conviene per i mostri con `_templates`, per le varianti magiche e come controprova dello script Python. Provato con Node 22, dalla radice della repo, senza installare dipendenze.

```js
// dump.mjs
import * as ut from "./node/util.js";
import "./js/parser.js";
import "./js/utils.js";
import "./js/render.js";
import "./js/hist.js";                    // serve per risolvere le sottoclassi

ut.patchLoadJson();                       // legge da disco invece che via fetch
const monster = await DataUtil.monster.pLoadAll();
process.stdout.write(JSON.stringify(monster));
```

```bash
node dump.mjs > monsters.json
```

Funzioni utili:

| Funzione | Uso |
|---|---|
| `Renderer.stripTags(str)` | Tag verso testo |
| `Renderer.get().render(entry)` | `entries` verso HTML |
| `DataUtil.class.unpackUidSubclassFeature(uid)` | Parsing degli UID |
| `DataUtil.<prop>.pMergeCopy(lista, voce)` | Risoluzione di un `_copy` |
| `Parser.getTagSource(tag)` | Fonte di default di un tag |

---

## 13. Trappole

1. **Copie superficiali.** Le voci condividono oggetti annidati. Senza copia profonda, un `_mod` altera la madre e tutte le altre figlie.
2. **Filtrare per `source` prima di risolvere.** La madre può essere in un'altra fonte. Carica tutto, risolvi, poi filtra.
3. **Doppioni 2014/2024.** La stessa sottoclasse `TCE` compare per `PHB` e per `XPHB`. Filtra su `classSource`.
4. **Fonte dei privilegi.** Una sottoclasse adattata al 2024 può puntare a privilegi con `classSource: "PHB"`. Segui gli UID, non cercare per `classSource`.
5. **`ref*` non espansi.** Mancano privilegi interi, senza alcun errore.
6. **Confronto delle chiavi.** Va fatto in minuscolo.
7. **Tipi variabili.** `items`, `m`, `cr`, `type`, `speed`, `reqAttune`, `srd52` e `reprintedAs` hanno più forme.
8. **Tag annidati.** Una singola passata di regex non basta: ce ne sono 175 nei dati.
9. **Unità.** Prezzi in rame, pesi in libbre, distanze in piedi. In italiano 5 piedi = 1,5 m.
10. **Encoding.** Apri sempre in UTF-8 esplicito. Ci sono trattini, virgolette tipografiche e accenti.
11. **`null` è significativo.** In una voce con `_copy` vuol dire "togli questo campo".
12. **`data/changelog.json`** è una lista, non un oggetto.
