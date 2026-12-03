export class OmnisearchConsts {
	static BTN_META_BREW = {
		propOmnisearch: "isShowBrew",
		fnAddHookOmnisearch: "addHookBrew",
		fnDoToggleOmnisearch: "doToggleBrew",
		title: "Sertakan homebrew",
		text: "Homebrew",
	};
	static BTN_META_UA = {
		propOmnisearch: "isShowUa",
		fnAddHookOmnisearch: "addHookUa",
		fnDoToggleOmnisearch: "doToggleUa",
		title: "Sertakan Unearthed Arcana dan sumber tidak resmi lainnya",
		text: "UA/dll.",
	};
	static BTN_META_BLOCKLISTED = {
		propOmnisearch: "isShowBlocklisted",
		fnAddHookOmnisearch: "addHookBlocklisted",
		fnDoToggleOmnisearch: "doToggleBlocklisted",
		title: "Sertakan konten yang diblokir",
		text: "Diblokir",
	};
	static BTN_META_LEGACY = {
		propOmnisearch: "isShowLegacy",
		fnAddHookOmnisearch: "addHookLegacy",
		fnDoToggleOmnisearch: "doToggleLegacy",
		title: "Sertakan konten dari versi lama",
		text: "Versi Lama",
	};
	static BTN_META_SRD_ONLY = {
		propOmnisearch: "isSrdOnly",
		fnAddHookOmnisearch: "addHookSrdOnly",
		fnDoToggleOmnisearch: "doToggleSrdOnly",
		title: "Tampilkan hanya konten dalam Systems Reference Document",
		text: "SRD",
	};
	static BTN_METAS = [
		this.BTN_META_BREW,
		this.BTN_META_UA,
		this.BTN_META_BLOCKLISTED,
		this.BTN_META_LEGACY,
		this.BTN_META_SRD_ONLY,
	];
}

export const PARTNERED_CONTENT_MODE_ALL = "all";
export const PARTNERED_CONTENT_MODE_LOCAL = "local";
export const PARTNERED_CONTENT_MODE_NONE = "none";

export const PARTNERED_CONTENT_MODES = [
	PARTNERED_CONTENT_MODE_ALL,
	PARTNERED_CONTENT_MODE_LOCAL,
	PARTNERED_CONTENT_MODE_NONE,
];

export const PARTNERED_CONTENT_MODE_TOOLTIP = {
	[PARTNERED_CONTENT_MODE_NONE]: "Sembunyikan konten mitra",
	[PARTNERED_CONTENT_MODE_LOCAL]: "Sertakan konten mitra yang dimuat secara lokal",
	[PARTNERED_CONTENT_MODE_ALL]: "Sertakan semua konten mitra",
};

export const PARTNERED_CONTENT_MODE_TEXT = {
	[PARTNERED_CONTENT_MODE_ALL]: "Mitra (Semua)",
	[PARTNERED_CONTENT_MODE_LOCAL]: "Mitra (Lokal)",
	[PARTNERED_CONTENT_MODE_NONE]: "Mitra",
};
