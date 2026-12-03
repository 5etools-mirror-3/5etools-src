import {PageGeneratorTablepageBase} from "./generate-pages-page-generator.js";

class _PageGeneratorEncountergen extends PageGeneratorTablepageBase {
	_page = "encountergen.html";

	_pageTitle = "Pertemuan";
	_navbarTitle = "Generator Pertemuan";
	_navbarDescriptionHtml = `Pilih tabel, lalu lempar dadu. Kamu juga bisa mencoba <a href="${UrlUtil.PG_BESTIARY}#${globalThis.HASH_BLANK},encounterbuilder:true">Pembuat Pertemuan di Daftar Monster</a>.`;

	_scripts = [
		"encountergen.js",
	];
}

class _PageGeneratorNames extends PageGeneratorTablepageBase {
	_page = "names.html";

	_pageTitle = "Nama";
	_navbarDescription = "Pilih spesies dan jenis nama, lalu lempar dadu!";

	_scripts = [
		"names.js",
	];
}

export const PAGE_GENERATORS_TABLEPAGE = [
	new _PageGeneratorEncountergen(),
	new _PageGeneratorNames(),
];
