# Notices

## No game content

Adventurer's Ledger contains no Dungeons & Dragons rules text, spells, monsters, images or other game
content. It reads that data at run time from a 5etools source. The person who runs the app selects that
source and is responsible for using data they are allowed to use.

Adventurer's Ledger is unofficial fan software. It is not affiliated with, endorsed or sponsored by
Wizards of the Coast or the 5etools project. Dungeons & Dragons and D&D are trademarks of Wizards of
the Coast LLC.

## Third-party code

### 5etools

Parts of the data handling re-implement behaviour of 5etools and contain data derived from its source
code: the `_copy` / `_mod` / `_versions` inheritance rules (`server/data/copy.js`) and the list of source
abbreviations and names (`shared/source-names.js`). 5etools is released under the MIT License:

> MIT License
>
> Copyright (c) 2017 TheGiddyLimit and contributors
>
> Permission is hereby granted, free of charge, to any person obtaining a copy of this software and
> associated documentation files (the "Software"), to deal in the Software without restriction,
> including without limitation the rights to use, copy, modify, merge, publish, distribute,
> sublicense, and/or sell copies of the Software, and to permit persons to whom the Software is
> furnished to do so, subject to the following conditions:
>
> The above copyright notice and this permission notice shall be included in all copies or
> substantial portions of the Software.
>
> THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR IMPLIED, INCLUDING BUT NOT
> LIMITED TO THE WARRANTIES OF MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN
> NO EVENT SHALL THE AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY,
> WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM, OUT OF OR IN CONNECTION WITH THE
> SOFTWARE OR THE USE OR OTHER DEALINGS IN THE SOFTWARE.

The look of the interface follows the 5etools site; no 5etools style sheets, fonts or images are copied.

### React

The web client bundles React and React DOM (MIT License, Copyright (c) Meta Platforms, Inc. and affiliates).

### Build and test tools (not shipped)

Vite (MIT License, Copyright (c) 2019-present VoidZero Inc. and Vite contributors),
@vitejs/plugin-react (MIT License, Copyright (c) 2019-present Yuxi (Evan) You and Vite contributors),
Playwright (Apache License 2.0, Copyright (c) Microsoft Corporation).
