# Adventurer's Ledger: static edition

A character builder, character sheet and party tracker for Dungeons & Dragons 5th edition, as a page of a 5etools site.
It supports the 2014 rules and the 2024 rules. It needs no server of its own and has no accounts. This edition is a prototype.

The page has the header, the menu and the night mode of the 5etools site, and it reads the data files of that site. The app itself contains no game content.

## Install

You need your own 5etools site with a web server. The page does not work from a `file://` address.

1. Get the zip `adventurers-ledger-<version>-5etools-page.zip`. To build it from the source code, run `npm ci`, `npm run build:static` and `node scripts/package-site.mjs`. The zip is then in `release/`.
2. Unpack the zip in the folder of the 5etools site. It adds `ledger.html`, `js/ledger` and `css/ledger`, and it replaces no file of the site. This text is then in `js/ledger/README.md`.
3. Add the page to the menu in `js/navigation.js` of that site, below "Stat Generator":
   `this._addElement_li({keyPath: [NavBar._CAT_PLAYER], page: "ledger.html", aText: "Adventurer's Ledger"});`
4. If the site uses its service worker, build it again (`npm run build:sw` of 5etools). The page then also works without a connection.

To update, delete the folders `js/ledger` and `css/ledger`, unpack the new zip and do step 4 again. The characters stay, because they are in the browser.

## Characters

The characters are only in your browser. If you clear its data, they are gone.

- "Save all to a file" on the page "Roster" saves all characters. Do this from time to time. Parties are not in the file.
- "Load from a file" reads this file, the file of one character and an actor file of Foundry VTT.

## Homebrew and blocklist

The Ledger uses the homebrew and the blocklist that you set on the 5etools site. The page "Roster" says how many files and entries it found, and which files it does not use.

## Parties

1. The DM creates a party and checks the allowed books. A new party allows only the core books.
2. The DM selects "Open the table" and sends the invite link to the players.
3. Each player opens the link, selects a character and joins. If the party does not allow a part of the character, the app names it.

The party is in the browser of the DM, so the table is open only while the Ledger is open there. Without the table, a player plays on with the character. The app brings both copies together later. Coins and quantities that changed on both sides add up. For any other value, the newer change counts, and the sheet names a value of the player that got lost.

"New link" makes a new invite link, and the old one stops working. If somebody else uses the address of the table, "New address" moves the table. Every player then opens the new link once.

The browsers find each other through the public broker of PeerJS and then talk directly. They learn the internet address of each other. Some networks do not allow such connections. See [SECURITY.md](SECURITY.md).

## License

MIT, see the file `LICENSE`. The file `NOTICE.md` lists third-party code.

Adventurer's Ledger is unofficial fan software. It is not affiliated with Wizards of the Coast or the 5etools project.
