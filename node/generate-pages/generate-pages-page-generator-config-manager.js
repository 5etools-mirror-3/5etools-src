import {PageGeneratorManagerBase} from "./generate-pages-page-generator.js";

class _PageGeneratorManagebrew extends PageGeneratorManagerBase {
	_page = "managebrew.html";

	_pageTitle = "Kelola Homebrew";
	_navbarDescription = "Lihat, tambahkan, dan hapus homebrew.";

	_scriptsModules = [
		"manageexternal/manageexternal-utils.js",
		"managebrew.js",
	];
}

class _PageGeneratorManageprerelease extends PageGeneratorManagerBase {
	_page = "manageprerelease.html";

	_pageTitle = "Kelola Konten Prapeluncuran";
	_navbarDescription = "Lihat, tambahkan, dan hapus konten prapeluncuran.";

	_scriptsModules = [
		"manageexternal/manageexternal-utils.js",
		"manageprerelease.js",
	];
}

export const PAGE_GENERATORS_MANAGER = [
	new _PageGeneratorManagebrew(),
	new _PageGeneratorManageprerelease(),
];
