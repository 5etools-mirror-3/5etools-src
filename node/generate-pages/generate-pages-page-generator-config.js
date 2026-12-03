import {PAGE_GENERATORS_LISTPAGE} from "./generate-pages-page-generator-config-list.js";
import {PAGE_GENERATORS_REDIRECT} from "./generate-pages-page-generator-config-redirect.js";
import {PAGE_GENERATORS_ADVENTURE_BOOK} from "./generate-pages-page-generator-config-advbook.js";
import {PageGeneratorGeneric} from "./generate-pages-page-generator.js";
import {PAGE_GENERATORS_TABLEPAGE} from "./generate-pages-page-generator-config-tablepage.js";
import {PAGE_GENERATORS_MANAGER} from "./generate-pages-page-generator-config-manager.js";
import {PAGE_GENERATORS_SEO_INDEX} from "./generate-pages-page-generator-config-seo.js";

class _PageGeneratorMaps extends PageGeneratorGeneric {
	_filename = "page/template-page-maps.hbs";
	_page = UrlUtil.PG_MAPS;

	_pageTitle = "Peta";
	_navbarDescription = "Telusuri peta dari petualangan dan buku.";

	_stylesheets = [
		"maps",
	];

	_scriptsModules = [
		"render-map.js",
		"maps-util.js",
		"maps.js",
	];
}

class _PageGeneratorDmscreen extends PageGeneratorGeneric {
	_filename = "page/template-page-dmscreen.hbs";
	_page = UrlUtil.PG_DM_SCREEN;

	_pageTitle = "Layar DM";
	_navbarDescription = "Buat layar DM sesuai kebutuhanmu.";

	_isFontAwesome = true;
	_stylesheets = [
		"dmscreen",
	];

	_scriptsLibAdditional = [
		"peerjs.js",
		"lzma.js",
	];

	_scriptsUtilsAdditional = [
		"utils-list.js",
		"utils-p2p.js",
	];

	_scriptsModules = [
		"render-map.js",
		"dmscreen.js",
	];
}

class _PageGeneratorBlocklist extends PageGeneratorGeneric {
	_filename = "page/template-page-blocklist.hbs";
	_page = "blocklist.html";

	_pageTitle = "Daftar Blokir Konten";
	_navbarDescription = "Blokir konten dan ekspor pengaturannya.";

	_scripts = [
		"blocklist-ui.js",
		"blocklist.js",
	];
}

class _PageGeneratorChangelog extends PageGeneratorGeneric {
	_filename = "page/template-page-changelog.hbs";
	_page = "changelog.html";

	_pageTitle = "Riwayat Perubahan";
	_navbarDescription = "Lihat perubahan terbaru.";

	_stylesheets = [
		"changelog",
	];

	_scriptsUtilsAdditional = [
		"utils-changelog.js",
	];

	_scripts = [
		"changelog.js",
	];
}

class _PageGeneratorConverter extends PageGeneratorGeneric {
	_filename = "page/template-page-converter.hbs";
	_page = "converter.html";

	_pageTitle = "Konverter Teks";
	_navbarDescription = "Masukkan teks di kiri, klik Parse, lalu salin JSON di kanan.";

	_stylesheets = [
		"converter",
	];

	_scriptsLibAdditional = [
		"ace.js",
	];

	_scriptsRenderAdditional = [
		"render-markdown.js",
	];

	_scriptsModules = [
		"converter.js",
	];
}

class _PageGeneratorCrcalculator extends PageGeneratorGeneric {
	_filename = "page/template-page-crcalculator.hbs";
	_page = "crcalculator.html";

	_pageTitle = "Kalkulator CR (5e/2014)";
	_navbarDescription = "Hitung CR untuk makhluk buatanmu.";

	_stylesheets = [
		"crcalculator",
	];

	_scriptsModules = [
		"crcalculator.js",
	];
}

class _PageGeneratorIndex extends PageGeneratorGeneric {
	_filename = "page/template-page-index.hbs";
	_page = "index.html";
	_pageDescription = "Perangkat untuk pemain dan Dungeon Master Dungeons & Dragons Edisi ke-5.";

	_navbarTitleHtml = `5e<span>tools</span>`;
	_navbarDescription = this._pageDescription;
	_navbarPageTitleStyleAdditional = "page__title--home";

	_isFontAwesome = true;
	_stylesheets = [
		"index",
	];

	_scriptsModules = [
		"index.js",
	];
}

class _PageGeneratorInittrackerplayerview extends PageGeneratorGeneric {
	_filename = "page/template-page-inittrackerplayerview.hbs";
	_page = "inittrackerplayerview.html";

	_pageTitle = "Pelacak Inisiatif untuk Pemain";
	_navbarDescription = "Tekan F untuk masuk atau keluar dari layar penuh. Semoga berhasil!";

	_stylesheets = [
		"inittrackerplayerview",
	];

	_scriptsLibAdditional = [
		"peerjs.js",
		"lzma.js",
	];

	_scriptsUtilsAdditional = [
		"utils-p2p.js",
	];

	_scriptsModules = [
		"inittrackerplayerview.js",
	];
}

class _PageGeneratorLangdemo extends PageGeneratorGeneric {
	_filename = "page/template-page-langdemo.hbs";
	_page = "langdemo.html";

	_pageTitle = "Demo RoLang";
	_navbarDescription = "Ubah masukan dan konteks, lalu klik Run.";

	_stylesheets = [
		"langdemo",
	];

	_scriptsRenderAdditional = [
		"render-markdown.js",
		"render-card.js",
	];

	_scriptsLibAdditional = [
		"ace.js",
	];

	_scriptsModules = [
		"langdemo.js",
		"rolang.js",
	];
}

class _PageGeneratorLifegen extends PageGeneratorGeneric {
	_filename = "page/template-page-lifegen.hbs";
	_page = "lifegen.html";

	_pageTitle = "Kisah Hidup Karakter";
	_navbarDescription = "Pilih opsi, lalu klik Generate.";

	_stylesheets = [
		"lifegen",
	];

	_scriptsUtilsAdditional = [
		"utils-generate.js",
	];

	_scripts = [
		"lifegen.js",
	];
}

class _PageGeneratorLootgen extends PageGeneratorGeneric {
	_filename = "page/template-page-lootgen.hbs";
	_page = "lootgen.html";

	_pageTitle = "Generator Harta";
	_navbarDescription = "Atur generator, lalu klik Roll Loot!";

	_stylesheets = [
		"lootgen-bundle",
	];

	_scriptsUtilsAdditional = [
		"utils-generate.js",
		"filter-common.js",
		"filter-items.js",
		"filter-spells.js",
	];

	_scriptsModules = [
		"lootgen.js",
	];
}

class _PageGeneratorMakebrew extends PageGeneratorGeneric {
	_filename = "page/template-page-makebrew.hbs";
	_page = "makebrew.html";

	_pageTitle = "Pembuat Homebrew";
	_navbarDescription = "Isi nilai di kiri dan lihat hasilnya di kanan.";

	_stylesheets = [
		"makebrew",
	];

	_scriptsRenderAdditional = [
		"render-markdown.js",
	];

	_scriptsUtilsAdditional = [
		"filter-spells.js",
	];

	_scriptsModules = [
		"makebrew.js",
	];
}

class _PageGeneratorMakecards extends PageGeneratorGeneric {
	_filename = "page/template-page-makecards.hbs";
	_page = "makecards.html";

	_pageTitle = "Pembuat JSON Kartu RPG";
	_navbarDescription = "Buat kartu dan ekspor datanya dalam format JSON.";

	_stylesheets = [
		"makecards",
	];

	_scriptsLibAdditionalRemote = [
		"https://rpg-cards.vercel.app/js/icons.js",
	];

	_scriptsRenderAdditional = [
		"render-card.js",
	];

	_scriptsUtilsAdditional = [
		"filter-common.js",
		"filter-bestiary.js",
		"filter-items.js",
		"filter-spells.js",
		"filter-races.js",
		"filter-backgrounds.js",
		"filter-feats.js",
		"filter-optionalfeatures.js",
	];

	_scripts = [
		"makecards.js",
	];
}

class _PageGeneratorPlutonium extends PageGeneratorGeneric {
	_filename = "page/template-page-plutonium.hbs";
	_page = "plutonium.html";

	_pageTitle = "Fitur Plutonium";
	_navbarDescription = "Kenali integrasi 5etools untuk Foundry VTT.";

	_stylesheets = [
		"plutonium",
	];

	_scriptsModules = [
		"plutonium.js",
	];
}

class _PageGeneratorPrivacyPolicy extends PageGeneratorGeneric {
	_filename = "page/template-page-privacy-policy.hbs";
	_page = "privacy-policy.html";

	_pageTitle = "Kebijakan Privasi";
	_navbarDescription = `Baca kebijakan privasi 5etools.`;

	_scripts = [
		"privacy-policy.js",
	];
}

class _PageGeneratorRenderdemo extends PageGeneratorGeneric {
	_filename = "page/template-page-renderdemo.hbs";
	_page = "renderdemo.html";

	_pageTitle = "Demo Perender";
	_navbarDescription = "Ubah JSON di kiri dan lihat hasilnya di kanan.";

	_stylesheets = [
		"renderdemo",
	];

	_scriptsRenderAdditional = [
		"render-markdown.js",
		"render-card.js",
	];

	_scriptsLibAdditional = [
		"ace.js",
	];

	_scriptsModules = [
		"renderdemo.js",
	];
}

class _PageGeneratorSearch extends PageGeneratorGeneric {
	_filename = "page/template-page-search.hbs";
	_page = "search.html";

	_pageTitle = "Pencarian";
	_navbarDescription = "Cari konten 5etools atau tambahkan pencarian ini ke perambanmu.";

	_stylesheets = [
		"search",
	];

	_scriptsModules = [
		"search.js",
	];
}

class _PageGeneratorStatgen extends PageGeneratorGeneric {
	_filename = "page/template-page-statgen.hbs";
	_page = "statgen.html";

	_pageTitle = "Generator Atribut";
	_navbarDescription = "Pilih metode di kiri dan ikuti petunjuk di kanan.";

	_isFontAwesome = true;
	_stylesheets = [
		"statgen-bundle",
	];

	_scriptsUtilsAdditional = [
		"filter-common.js",
		"filter-races.js",
		"filter-backgrounds.js",
		"filter-feats.js",
	];

	_scriptsModules = [
		"statgen.js",
	];
}

export const PAGE_GENERATORS = 	[
	...PAGE_GENERATORS_LISTPAGE,
	...PAGE_GENERATORS_REDIRECT,
	...PAGE_GENERATORS_ADVENTURE_BOOK,
	...PAGE_GENERATORS_TABLEPAGE,
	...PAGE_GENERATORS_MANAGER,
	...PAGE_GENERATORS_SEO_INDEX,

	new _PageGeneratorMaps(),
	new _PageGeneratorDmscreen(),
	new _PageGeneratorBlocklist(),
	new _PageGeneratorChangelog(),
	new _PageGeneratorConverter(),
	new _PageGeneratorCrcalculator(),
	new _PageGeneratorIndex(),
	new _PageGeneratorInittrackerplayerview(),
	new _PageGeneratorLangdemo(),
	new _PageGeneratorLifegen(),
	new _PageGeneratorLootgen(),
	new _PageGeneratorMakebrew(),
	new _PageGeneratorMakecards(),
	new _PageGeneratorPlutonium(),
	new _PageGeneratorPrivacyPolicy(),
	new _PageGeneratorRenderdemo(),
	new _PageGeneratorSearch(),
	new _PageGeneratorStatgen(),
];
