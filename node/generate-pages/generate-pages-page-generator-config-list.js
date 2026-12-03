import {PageGeneratorListBase} from "./generate-pages-page-generator.js";
import {HtmlGeneratorListButtons} from "./generate-pages-html-generator.js";

class _PageGeneratorListActions extends PageGeneratorListBase {
	_page = UrlUtil.PG_ACTIONS;
	_pageTitle = "Tindakan";
	_scriptIdentList = "actions";

	_btnsList = [
		HtmlGeneratorListButtons.getBtnPreviewToggle(),
		HtmlGeneratorListButtons.getBtn({width: "5-7", sortIdent: "name", text: "Nama"}),
		HtmlGeneratorListButtons.getBtn({width: "4", sortIdent: "time", text: "Waktu"}),
		HtmlGeneratorListButtons.getBtnSource(),
	];

	_btnsSublist = [
		HtmlGeneratorListButtons.getBtn({width: "8", sortIdent: "name", text: "Nama"}),
		HtmlGeneratorListButtons.getBtn({width: "4", sortIdent: "time", text: "Waktu"}),
	];
}

class _PageGeneratorListBackgrounds extends PageGeneratorListBase {
	_page = UrlUtil.PG_BACKGROUNDS;
	_pageTitle = "Latar Belakang";
	_scriptIdentList = "backgrounds";
	_isHasRenderer = false;

	_isModule = true;

	_btnsList = [
		HtmlGeneratorListButtons.getBtn({width: "2-5", sortIdent: "name", text: "Nama"}),
		HtmlGeneratorListButtons.getBtn({width: "3-5", sortIdent: "ability", text: "Atribut"}),
		HtmlGeneratorListButtons.getBtn({width: "4", sortIdent: "skills", text: "Kemahiran"}),
		HtmlGeneratorListButtons.getBtnSource(),
	];

	_btnsSublist = [
		HtmlGeneratorListButtons.getBtn({width: "3", sortIdent: "name", text: "Nama"}),
		HtmlGeneratorListButtons.getBtn({width: "5", sortIdent: "ability", text: "Atribut"}),
		HtmlGeneratorListButtons.getBtn({width: "4", sortIdent: "skills", text: "Keahlian"}),
	];
}

class _PageGeneratorListBestiary extends PageGeneratorListBase {
	_page = UrlUtil.PG_BESTIARY;
	_pageTitle = "Daftar Monster";

	_stylesheets = [
		"bestiary",
		"encounterbuilder-bundle",
	];

	_scriptIdentList = "bestiary";
	_isHasRenderer = false;

	_scriptsUtilsAdditional = [
		"utils-tableview.js",
	];

	_isModule = true;
	_isMultisource = true;
	_isWrpToken = true;

	_btnsList = [
		HtmlGeneratorListButtons.getBtn({width: "4-2", sortIdent: "name", text: "Nama"}),
		HtmlGeneratorListButtons.getBtn({width: "4-1", sortIdent: "type", text: "Jenis"}),
		HtmlGeneratorListButtons.getBtn({width: "1-7", sortIdent: "cr", text: "CR"}),
		HtmlGeneratorListButtons.getBtnSource(),
	];

	_btnsSublist = [
		HtmlGeneratorListButtons.getBtn({width: "5", sortIdent: "name", text: "Nama"}),

		HtmlGeneratorListButtons.getBtn({width: "3-8", classListAdditional: ["best-ecgen__hidden"], sortIdent: "type", text: "Jenis"}),
		HtmlGeneratorListButtons.getBtn({width: "3-8", classListAdditional: ["best-ecgen__visible"], isDisabled: true, text: "&nbsp;"}),

		HtmlGeneratorListButtons.getBtn({width: "1-2", sortIdent: "cr", text: "CR"}),
		HtmlGeneratorListButtons.getBtn({width: "2", sortIdent: "count", text: "Jumlah"}),
	];

	_registerPartials () {
		super._registerPartials();

		this._registerPartial({
			ident: "listContentwrapperBestiary",
			filename: "list/template-list-contentwrapper--bestiary.hbs",
		});

		this._registerPartial({
			ident: "listSublistContainerBestiary",
			filename: "list/template-list-sublist-container--bestiary.hbs",
		});
	}

	_getData () {
		return {
			...super._getData(),
			identPartialListContentwrapper: "listContentwrapperBestiary",
		};
	}

	_isTableView = true;
}

class _PageGeneratorListCharCreationOptions extends PageGeneratorListBase {
	_page = UrlUtil.PG_CHAR_CREATION_OPTIONS;
	_pageTitle = "Opsi Pembuatan Karakter Lainnya";
	_scriptIdentList = "charcreationoptions";

	_btnsList = [
		HtmlGeneratorListButtons.getBtn({width: "5", sortIdent: "type", text: "Jenis"}),
		HtmlGeneratorListButtons.getBtn({width: "5", sortIdent: "name", text: "Nama"}),
		HtmlGeneratorListButtons.getBtnSource(),
	];

	_btnsSublist = [
		HtmlGeneratorListButtons.getBtn({width: "5", sortIdent: "type", text: "Jenis"}),
		HtmlGeneratorListButtons.getBtn({width: "7", sortIdent: "name", text: "Nama"}),
	];
}

class _PageGeneratorListConditionsDiseases extends PageGeneratorListBase {
	_page = UrlUtil.PG_CONDITIONS_DISEASES;
	_pageTitle = "Kondisi & Penyakit";
	_scriptIdentList = "conditionsdiseases";
	_isHasRenderer = false;

	_isModule = true;

	_btnsList = [
		HtmlGeneratorListButtons.getBtnPreviewToggle(),
		HtmlGeneratorListButtons.getBtn({width: "3", sortIdent: "type", text: "Jenis"}),
		HtmlGeneratorListButtons.getBtn({width: "6-7", sortIdent: "name", text: "Nama"}),
		HtmlGeneratorListButtons.getBtnSource(),
	];

	_btnsSublist = [
		HtmlGeneratorListButtons.getBtn({width: "2", sortIdent: "type", text: "Jenis"}),
		HtmlGeneratorListButtons.getBtn({width: "10", sortIdent: "name", text: "Nama"}),
	];
}

class _PageGeneratorListCultsBoons extends PageGeneratorListBase {
	_page = UrlUtil.PG_CULTS_BOONS;
	_pageTitle = "Kultus & Anugerah Gaib";
	_scriptIdentList = "cultsboons";

	_btnsList = [
		HtmlGeneratorListButtons.getBtn({width: "2", sortIdent: "type", text: "Jenis"}),
		HtmlGeneratorListButtons.getBtn({width: "2", sortIdent: "subType", text: "Subjenis"}),
		HtmlGeneratorListButtons.getBtn({width: "6", sortIdent: "name", text: "Nama"}),
		HtmlGeneratorListButtons.getBtnSource(),
	];

	_btnsSublist = [
		HtmlGeneratorListButtons.getBtn({width: "2", sortIdent: "type", text: "Jenis"}),
		HtmlGeneratorListButtons.getBtn({width: "2", sortIdent: "subType", text: "Subjenis"}),
		HtmlGeneratorListButtons.getBtn({width: "8", sortIdent: "name", text: "Nama"}),
	];
}

class _PageGeneratorListDecks extends PageGeneratorListBase {
	_page = UrlUtil.PG_DECKS;
	_pageTitle = "Dek Kartu";

	_isFontAwesome = true;

	_stylesheets = [
		"decks",
	];
	_isStyleBook = true;

	_scriptIdentList = "decks";

	_styleListContainerAdditional = "ve-flex-4";
	_styleContentWrapperAdditional = "ve-flex-7";

	_btnsList = [
		HtmlGeneratorListButtons.getBtn({width: "10", sortIdent: "name", text: "Nama"}),
		HtmlGeneratorListButtons.getBtnSource(),
	];

	_btnsSublist = [
		HtmlGeneratorListButtons.getBtn({width: "12", sortIdent: "name", text: "Nama"}),
	];
}

class _PageGeneratorListDeities extends PageGeneratorListBase {
	_page = UrlUtil.PG_DEITIES;
	_pageTitle = "Dewa-Dewi";
	_scriptIdentList = "deities";

	_styleListContainerAdditional = "ve-flex-6";
	_styleContentWrapperAdditional = "ve-flex-4";

	_btnsList = [
		HtmlGeneratorListButtons.getBtn({width: "3", sortIdent: "name", text: "Nama"}),
		HtmlGeneratorListButtons.getBtn({width: "2", sortIdent: "pantheon", text: "Panteon"}),
		HtmlGeneratorListButtons.getBtn({width: "2", sortIdent: "alignment", text: "Orientasi"}),
		HtmlGeneratorListButtons.getBtn({width: "3", sortIdent: "domains", text: "Domain"}),
		HtmlGeneratorListButtons.getBtnSource(),
	];

	_btnsSublist = [
		HtmlGeneratorListButtons.getBtn({width: "4", sortIdent: "name", text: "Nama"}),
		HtmlGeneratorListButtons.getBtn({width: "2", sortIdent: "pantheon", text: "Panteon"}),
		HtmlGeneratorListButtons.getBtn({width: "2", sortIdent: "alignment", text: "Orientasi"}),
		HtmlGeneratorListButtons.getBtn({width: "4", sortIdent: "domains", text: "Domain"}),
	];
}

class _PageGeneratorListFeats extends PageGeneratorListBase {
	_page = UrlUtil.PG_FEATS;
	_pageTitle = "Feat";
	_scriptIdentList = "feats";
	_isHasRenderer = false;

	_styleListContainerAdditional = "ve-flex-6";
	_styleContentWrapperAdditional = "ve-flex-5";

	_isModule = true;

	_btnsList = [
		HtmlGeneratorListButtons.getBtnPreviewToggle(),
		HtmlGeneratorListButtons.getBtn({width: "3-2", sortIdent: "name", text: "Nama"}),
		HtmlGeneratorListButtons.getBtn({width: "1-3", sortIdent: "category", title: "Kategori", classListAdditional: ["ve-mobile-sm__px-0"], text: `<span class="ve-mobile-sm__hidden">Kategori</span><span class="ve-mobile-sm__visible">Kat.</span>`}),
		HtmlGeneratorListButtons.getBtn({width: "2-5", sortIdent: "ability", text: "Atribut"}),
		HtmlGeneratorListButtons.getBtn({width: "3", sortIdent: "prerequisite", text: "Prasyarat"}),
		HtmlGeneratorListButtons.getBtnSource(),
	];

	_btnsSublist = [
		HtmlGeneratorListButtons.getBtn({width: "4", sortIdent: "name", text: "Nama"}),
		HtmlGeneratorListButtons.getBtn({width: "2", sortIdent: "category", text: "Kategori"}),
		HtmlGeneratorListButtons.getBtn({width: "2", sortIdent: "ability", text: "Atribut"}),
		HtmlGeneratorListButtons.getBtn({width: "4", sortIdent: "prerequisite", text: "Prasyarat"}),
	];
}

class _PageGeneratorListItems extends PageGeneratorListBase {
	_page = UrlUtil.PG_ITEMS;
	_pageTitle = "Barang";

	_stylesheets = [
		"items",
	];

	_scriptIdentList = "items";
	_isHasRenderer = false;

	_isModule = true;

	_scriptsUtilsAdditional = [
		"utils-tableview.js",
	];

	_styleListContainerAdditional = "ve-flex-6 ve-itm__wrp-lists";
	_styleContentWrapperAdditional = "ve-flex-4 ve-itm__wrp-stats";

	_btnsSublist = [
		HtmlGeneratorListButtons.getBtn({width: "6", sortIdent: "name", text: "Nama"}),
		HtmlGeneratorListButtons.getBtn({width: "2", sortIdent: "weight", text: "Berat"}),
		HtmlGeneratorListButtons.getBtn({width: "2", sortIdent: "cost", text: "Harga"}),
		HtmlGeneratorListButtons.getBtn({width: "2", sortIdent: "count", text: "Jumlah"}),
	];

	_registerPartials () {
		super._registerPartials();

		this._registerPartial({
			ident: "listListcontainerItems",
			filename: "list/template-list-listcontainer--items.hbs",
		});

		this._registerPartial({
			ident: "listSublistContainerItems",
			filename: "list/template-list-sublist-container--items.hbs",
		});
	}

	_getData () {
		return {
			...super._getData(),
			identPartialListListcontainer: "listListcontainerItems",
			identPartialListSublistContainer: "listSublistContainerItems",
		};
	}

	_isTableView = true;
}

class _PageGeneratorListTrapsHazards extends PageGeneratorListBase {
	_page = UrlUtil.PG_TRAPS_HAZARDS;
	_pageTitle = "Jebakan & Bahaya";
	_scriptIdentList = "trapshazards";

	_btnsList = [
		HtmlGeneratorListButtons.getBtn({width: "3", sortIdent: "trapType", text: "Jenis"}),
		HtmlGeneratorListButtons.getBtn({width: "7", sortIdent: "name", text: "Nama"}),
		HtmlGeneratorListButtons.getBtnSource(),
	];

	_btnsSublist = [
		HtmlGeneratorListButtons.getBtn({width: "4", sortIdent: "trapType", text: "Jenis"}),
		HtmlGeneratorListButtons.getBtn({width: "8", sortIdent: "name", text: "Nama"}),
	];
}

class _PageGeneratorListRewards extends PageGeneratorListBase {
	_page = UrlUtil.PG_REWARDS;
	_pageTitle = "Karunia Gaib & Hadiah";
	_scriptIdentList = "rewards";

	_btnsList = [
		HtmlGeneratorListButtons.getBtnPreviewToggle(),
		HtmlGeneratorListButtons.getBtn({width: "2", sortIdent: "type", text: "Jenis"}),
		HtmlGeneratorListButtons.getBtn({width: "7-7", sortIdent: "name", text: "Nama"}),
		HtmlGeneratorListButtons.getBtnSource(),
	];

	_btnsSublist = [
		HtmlGeneratorListButtons.getBtn({width: "2", sortIdent: "type", text: "Jenis"}),
		HtmlGeneratorListButtons.getBtn({width: "10", sortIdent: "name", text: "Nama"}),
	];
}

class _PageGeneratorListLanguages extends PageGeneratorListBase {
	_page = UrlUtil.PG_LANGUAGES;
	_pageTitle = "Bahasa";
	_scriptIdentList = "languages";

	_stylesheets = [
		"languages",
	];

	_btnsList = [
		HtmlGeneratorListButtons.getBtn({width: "6", sortIdent: "name", text: "Nama"}),
		HtmlGeneratorListButtons.getBtn({width: "2", sortIdent: "type", text: "Jenis"}),
		HtmlGeneratorListButtons.getBtn({width: "2", sortIdent: "script", text: "Aksara"}),
		HtmlGeneratorListButtons.getBtnSource(),
	];

	_btnsSublist = [
		HtmlGeneratorListButtons.getBtn({width: "8", sortIdent: "name", text: "Nama"}),
		HtmlGeneratorListButtons.getBtn({width: "2", sortIdent: "type", text: "Jenis"}),
		HtmlGeneratorListButtons.getBtn({width: "2", sortIdent: "script", text: "Aksara"}),
	];
}

class _PageGeneratorListObjects extends PageGeneratorListBase {
	_page = UrlUtil.PG_OBJECTS;
	_pageTitle = "Objek";
	_scriptIdentList = "objects";

	_btnsList = [
		HtmlGeneratorListButtons.getBtn({width: "8", sortIdent: "name", text: "Nama"}),
		HtmlGeneratorListButtons.getBtn({width: "2", sortIdent: "size", text: "Ukuran"}),
		HtmlGeneratorListButtons.getBtnSource(),
	];

	_btnsSublist = [
		HtmlGeneratorListButtons.getBtn({width: "9", sortIdent: "name", text: "Nama"}),
		HtmlGeneratorListButtons.getBtn({width: "3", sortIdent: "size", text: "Ukuran"}),
	];

	_isWrpToken = true;
}

class _PageGeneratorListOptionalFeatures extends PageGeneratorListBase {
	_page = UrlUtil.PG_OPT_FEATURES;
	_pageTitle = "Opsi & Fitur Lainnya";
	_scriptIdentList = "optionalfeatures";
	_isHasRenderer = false;

	_isModule = true;

	_styleListContainerAdditional = "ve-flex-6";
	_styleContentWrapperAdditional = "ve-flex-4";

	_btnsList = [
		HtmlGeneratorListButtons.getBtnPreviewToggle(),
		HtmlGeneratorListButtons.getBtn({width: "3", sortIdent: "name", text: "Nama"}),
		HtmlGeneratorListButtons.getBtn({width: "1-5", sortIdent: "type", text: "Jenis"}),
		HtmlGeneratorListButtons.getBtn({width: "4-7", sortIdent: "prerequisite", text: "Prasyarat"}),
		HtmlGeneratorListButtons.getBtn({width: "1", sortIdent: "level", text: "Tkt."}),
		HtmlGeneratorListButtons.getBtnSource(),
	];

	_btnsSublist = [
		HtmlGeneratorListButtons.getBtn({width: "4", sortIdent: "name", text: "Nama"}),
		HtmlGeneratorListButtons.getBtn({width: "2", sortIdent: "type", text: "Jenis"}),
		HtmlGeneratorListButtons.getBtn({width: "4-5", sortIdent: "prerequisite", text: "Prasyarat"}),
		HtmlGeneratorListButtons.getBtn({width: "1-5", sortIdent: "level", text: "Tkt."}),
	];
}

class _PageGeneratorListPsionics extends PageGeneratorListBase {
	_page = UrlUtil.PG_PSIONICS;
	_pageTitle = "Psionik";
	_scriptIdentList = "psionics";

	_scriptsUtilsAdditional = [
		"utils-tableview.js",
	];

	_btnsList = [
		HtmlGeneratorListButtons.getBtn({width: "6", sortIdent: "name", text: "Nama"}),
		HtmlGeneratorListButtons.getBtn({width: "2", sortIdent: "type", text: "Jenis"}),
		HtmlGeneratorListButtons.getBtn({width: "2", sortIdent: "order", text: "Ordo"}),
		HtmlGeneratorListButtons.getBtnSource(),
	];

	_btnsSublist = [
		HtmlGeneratorListButtons.getBtn({width: "6", sortIdent: "name", text: "Nama"}),
		HtmlGeneratorListButtons.getBtn({width: "3", sortIdent: "type", text: "Jenis"}),
		HtmlGeneratorListButtons.getBtn({width: "3", sortIdent: "order", text: "Ordo"}),
	];

	_isTableView = true;
}

class _PageGeneratorListRaces extends PageGeneratorListBase {
	_page = UrlUtil.PG_RACES;
	_pageTitle = "Spesies";
	_scriptIdentList = "races";
	_isHasRenderer = false;

	_isModule = true;

	_btnsList = [
		HtmlGeneratorListButtons.getBtnPreviewToggle({width: "0-4"}),
		HtmlGeneratorListButtons.getBtn({width: "4-4", sortIdent: "name", text: "Nama"}),
		HtmlGeneratorListButtons.getBtn({width: "3-6", sortIdent: "ability", text: "Atribut"}),
		HtmlGeneratorListButtons.getBtn({width: "1-6", sortIdent: "size", text: "Ukuran"}),
		HtmlGeneratorListButtons.getBtnSource(),
	];

	_btnsSublist = [
		HtmlGeneratorListButtons.getBtn({width: "5", sortIdent: "name", text: "Nama"}),
		HtmlGeneratorListButtons.getBtn({width: "5", sortIdent: "ability", text: "Atribut"}),
		HtmlGeneratorListButtons.getBtn({width: "2", sortIdent: "size", text: "Ukuran"}),
	];
}

class _PageGeneratorListRecipes extends PageGeneratorListBase {
	_page = UrlUtil.PG_RECIPES;
	_pageTitle = "Resep";
	_scriptIdentList = "recipes";
	_isHasRenderer = false;

	_isModule = true;

	_stylesheets = [
		"recipes",
	];

	_isStyleBook = true;

	_styleListContainerAdditional = "ve-flex-4";
	_styleContentWrapperAdditional = "ve-flex-7";
	_stylePageContentAdditional = "recipes__tbl-recipes";

	_btnsList = [
		HtmlGeneratorListButtons.getBtn({width: "6", sortIdent: "name", text: "Nama"}),
		HtmlGeneratorListButtons.getBtn({width: "4", sortIdent: "type", text: "Kategori"}),
		HtmlGeneratorListButtons.getBtnSource(),
	];

	_btnsSublist = [
		HtmlGeneratorListButtons.getBtn({width: "9", sortIdent: "name", text: "Nama"}),
		HtmlGeneratorListButtons.getBtn({width: "3", sortIdent: "type", text: "Kategori"}),
	];

	_registerPartials () {
		super._registerPartials();

		this._registerPartial({
			ident: "listContentwrapperRecipes",
			filename: "list/template-list-contentwrapper--recipes.hbs",
		});
	}

	_getData () {
		return {
			...super._getData(),
			identPartialListContentwrapper: "listContentwrapperRecipes",
		};
	}
}

class _PageGeneratorListHomeCrafts extends PageGeneratorListBase {
	_page = UrlUtil.PG_HOMECRAFTS;
	_pageTitle = "Kerajinan";
	_scriptIdentList = "homecrafts";
	_isHasRenderer = false;

	_isModule = true;

	_stylesheets = [
		"homecrafts",
	];

	_isStyleBook = true;

	_styleListContainerAdditional = "ve-flex-4";
	_styleContentWrapperAdditional = "ve-flex-7";
	_stylePageContentAdditional = "homecrafts__tbl-homecrafts";

	_btnsList = [
		HtmlGeneratorListButtons.getBtn({width: "1-5", sortIdent: "type", text: "Jenis"}),
		HtmlGeneratorListButtons.getBtn({width: "5", sortIdent: "name", text: "Nama"}),
		HtmlGeneratorListButtons.getBtn({width: "3-5", sortIdent: "category", text: "Kategori"}),
		HtmlGeneratorListButtons.getBtnSource(),
	];

	_btnsSublist = [
		HtmlGeneratorListButtons.getBtn({width: "2", sortIdent: "type", text: "Jenis"}),
		HtmlGeneratorListButtons.getBtn({width: "7", sortIdent: "name", text: "Nama"}),
		HtmlGeneratorListButtons.getBtn({width: "3", sortIdent: "category", text: "Kategori"}),
	];
}

class _PageGeneratorListSpells extends PageGeneratorListBase {
	_page = UrlUtil.PG_SPELLS;
	_pageTitle = "Mantra";
	_scriptIdentList = "spells";
	_isHasRenderer = false;

	_stylesheets = [
		"spells",
	];

	_styleListContainerAdditional = "ve-flex-7";
	_styleContentWrapperAdditional = "ve-flex-5";

	_isModule = true;
	_isMultisource = true;

	_scriptsUtilsAdditional = [
		"utils-tableview.js",
	];

	_btnsList = [
		HtmlGeneratorListButtons.getBtn({width: "2-9", sortIdent: "name", text: "Nama"}),
		HtmlGeneratorListButtons.getBtn({width: "1-5", sortIdent: "level", text: "Tkt."}),
		HtmlGeneratorListButtons.getBtn({width: "1-7", sortIdent: "time", text: "Waktu"}),
		HtmlGeneratorListButtons.getBtn({width: "1-2", sortIdent: "school", title: "Aliran", classListAdditional: ["ve-mobile-sm__px-0"], text: "Aliran"}),
		HtmlGeneratorListButtons.getBtn({width: "0-6", sortIdent: "concentration", title: "Konsentrasi", text: "K."}),
		HtmlGeneratorListButtons.getBtn({width: "2-4", sortIdent: "range", text: "Jarak"}),
		HtmlGeneratorListButtons.getBtnSource(),
	];

	_btnsSublist = [
		HtmlGeneratorListButtons.getBtn({width: "3-2", sortIdent: "name", text: "Nama"}),
		HtmlGeneratorListButtons.getBtn({width: "1-5", sortIdent: "level", text: "Tkt."}),
		HtmlGeneratorListButtons.getBtn({width: "1-8", sortIdent: "time", text: "Waktu"}),
		HtmlGeneratorListButtons.getBtn({width: "1-6", sortIdent: "school", text: "Aliran"}),
		HtmlGeneratorListButtons.getBtn({width: "0-7", sortIdent: "concentration", title: "Konsentrasi", text: "K."}),
		HtmlGeneratorListButtons.getBtn({width: "3-2", sortIdent: "range", text: "Jarak"}),
	];

	_isTableView = true;

	_registerPartials () {
		super._registerPartials();

		this._registerPartial({
			ident: "listContentwrapperSpells",
			filename: "list/template-list-contentwrapper--spells.hbs",
		});
	}

	_getData () {
		return {
			...super._getData(),
			identPartialListContentwrapper: "listContentwrapperSpells",
		};
	}
}

class _PageGeneratorListTables extends PageGeneratorListBase {
	_page = UrlUtil.PG_TABLES;
	_pageTitle = "Tabel";
	_scriptIdentList = "tables";

	_styleListContainerAdditional = "ve-flex-4";
	_styleContentWrapperAdditional = "ve-flex-6";

	_btnsList = [
		HtmlGeneratorListButtons.getBtnPreviewToggle({width: "0-5"}),
		HtmlGeneratorListButtons.getBtn({width: "9-5", sortIdent: "sortName", text: "Nama"}),
		HtmlGeneratorListButtons.getBtnSource(),
	];

	_btnsSublist = [
		HtmlGeneratorListButtons.getBtn({width: "12", sortIdent: "sortName", text: "Nama"}),
	];
}

class _PageGeneratorListVariantRules extends PageGeneratorListBase {
	_page = UrlUtil.PG_VARIANTRULES;
	_pageTitle = "Glosarium Aturan";
	_navbarTitle = "Glosarium Aturan";
	_scriptIdentList = "variantrules";

	_btnsList = [
		HtmlGeneratorListButtons.getBtn({width: "7", sortIdent: "name", text: "Nama"}),
		HtmlGeneratorListButtons.getBtn({width: "3", sortIdent: "ruleType", text: "Jenis"}),
		HtmlGeneratorListButtons.getBtnSource(),
	];

	_btnsSublist = [
		HtmlGeneratorListButtons.getBtn({width: "9", sortIdent: "name", text: "Nama"}),
		HtmlGeneratorListButtons.getBtn({width: "3", sortIdent: "ruleType", text: "Jenis"}),
	];
}

class _PageGeneratorListVehicles extends PageGeneratorListBase {
	_page = UrlUtil.PG_VEHICLES;
	_pageTitle = "Kendaraan";
	_scriptIdentList = "vehicles";

	_btnsList = [
		HtmlGeneratorListButtons.getBtn({width: "6", sortIdent: "type", text: "Jenis"}),
		HtmlGeneratorListButtons.getBtn({width: "4", sortIdent: "name", text: "Nama"}),
		HtmlGeneratorListButtons.getBtnSource(),
	];

	_btnsSublist = [
		HtmlGeneratorListButtons.getBtn({width: "8", sortIdent: "type", text: "Jenis"}),
		HtmlGeneratorListButtons.getBtn({width: "4", sortIdent: "name", text: "Nama"}),
	];

	_isWrpToken = true;
}

class _PageGeneratorListBastions extends PageGeneratorListBase {
	_page = UrlUtil.PG_BASTIONS;
	_pageTitle = "Bastion";
	_scriptIdentList = "bastions";
	_isHasRenderer = false;

	_isModule = true;

	_scriptsUtilsAdditional = [
		"utils-tableview.js",
	];

	_btnsList = [
		HtmlGeneratorListButtons.getBtn({width: "2", sortIdent: "facilityType", text: "Jenis"}),
		HtmlGeneratorListButtons.getBtn({width: "3", sortIdent: "name", text: "Nama"}),
		HtmlGeneratorListButtons.getBtn({width: "1", sortIdent: "level", text: "Tkt."}),
		HtmlGeneratorListButtons.getBtn({width: "4", sortIdent: "prerequisite", text: "Prasyarat"}),
		HtmlGeneratorListButtons.getBtnSource(),
	];

	_btnsSublist = [
		HtmlGeneratorListButtons.getBtn({width: "2", sortIdent: "facilityType", text: "Jenis"}),
		HtmlGeneratorListButtons.getBtn({width: "3", sortIdent: "name", text: "Nama"}),
		HtmlGeneratorListButtons.getBtn({width: "2", sortIdent: "level", text: "Tkt."}),
		HtmlGeneratorListButtons.getBtn({width: "5", sortIdent: "prerequisite", text: "Prasyarat"}),
	];

	_isTableView = true;
}

class _PageGeneratorListClasses extends PageGeneratorListBase {
	_filename = "list/template-list--classes.hbs";

	_page = UrlUtil.PG_CLASSES;
	_pageTitle = "Kelas";
	_scriptIdentList = "classes";
	_isHasRenderer = false;

	_stylesheets = [
		"classes",
	];

	_isModule = true;
}

export const PAGE_GENERATORS_LISTPAGE = [
	new _PageGeneratorListActions(),
	new _PageGeneratorListBackgrounds(),
	new _PageGeneratorListBestiary(),
	new _PageGeneratorListCharCreationOptions(),
	new _PageGeneratorListConditionsDiseases(),
	new _PageGeneratorListCultsBoons(),
	new _PageGeneratorListDecks(),
	new _PageGeneratorListDeities(),
	new _PageGeneratorListFeats(),
	new _PageGeneratorListItems(),
	new _PageGeneratorListTrapsHazards(),
	new _PageGeneratorListRewards(),
	new _PageGeneratorListLanguages(),
	new _PageGeneratorListObjects(),
	new _PageGeneratorListOptionalFeatures(),
	new _PageGeneratorListPsionics(),
	new _PageGeneratorListRaces(),
	new _PageGeneratorListRecipes(),
	new _PageGeneratorListHomeCrafts(),
	new _PageGeneratorListSpells(),
	new _PageGeneratorListTables(),
	new _PageGeneratorListVariantRules(),
	new _PageGeneratorListVehicles(),
	new _PageGeneratorListBastions(),

	new _PageGeneratorListClasses(),
];
