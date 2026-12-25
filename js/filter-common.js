"use strict";

class FilterCommon {
	static getCostFilter () {
		return new RangeFilter({
			header: "Cost",
			isLabelled: true,
			isAllowGreater: true,
			labelSortFn: null,
			labels: [
				0,
				...[...new Array(9)].map((_, i) => i + 1),
				...[...new Array(9)].map((_, i) => 10 * (i + 1)),
				...[...new Array(99)].map((_, i) => 100 * (i + 1)),
				...[...new Array(9)].map((_, i) => 10_000 * (i + 1)),
				...[...new Array(9)].map((_, i) => 100_000 * (i + 1)),
				...[...new Array(10)].map((_, i) => 1_000_000 * (i + 1)),
			],
			labelDisplayFn: it => !it ? "None" : Parser.getDisplayCurrency(CurrencyUtil.doSimplifyCoins({cp: it})),
		});
	}

	/* -------------------------------------------- */

	static getSpeedFilter ({header = "Speed", minFeet = 0, maxFeet = 0} = {}) {
		return new RangeFilter({
			header,
			min: minFeet,
			max: maxFeet,
			displayFn: it => Parser.quantity.getUnitInfo({value: it, unit: Parser.UNT_FEET, isShortForm: true, fnGetRoundedMetric: val => NumberUtil.toFixedNumber(val, 1)}).asText,
		});
	}

	static getWeightFilter ({maxLbs}) {
		return new RangeFilter({
			header: "Weight",
			min: 0,
			max: maxLbs,
			isAllowGreater: true,
			displayFn: it => Parser.quantity.getUnitInfo({value: it, unit: Parser.UNT_LBS, isShortForm: true}).asText,
		});
	}

	/* -------------------------------------------- */

	static getDamageVulnerableFilter () {
		return this._getDamageResistVulnImmuneFilter({
			header: "Vulnerability",
			headerShort: "Vuln.",
		});
	}

	static getDamageResistFilter () {
		return this._getDamageResistVulnImmuneFilter({
			header: "Resistance",
			headerShort: "Res.",
		});
	}

	static getDamageImmuneFilter () {
		return this._getDamageResistVulnImmuneFilter({
			header: "Immunity",
			headerShort: "Imm.",
		});
	}

	static _getDamageResistVulnImmuneFilter (
		{
			header,
			headerShort,
		},
	) {
		return new Filter({
			header: header,
			items: [...Parser.DMG_TYPES],
			displayFnMini: str => `${headerShort} ${str.toTitleCase()}`,
			displayFnTitle: str => `Damage ${header}: ${str.toTitleCase()}`,
			displayFn: StrUtil.uppercaseFirst,
		});
	}

	/* -------------------------------------------- */

	static _CONDS = [
		"blinded",
		"charmed",
		"deafened",
		"exhaustion",
		"frightened",
		"grappled",
		"incapacitated",
		"invisible",
		"paralyzed",
		"petrified",
		"poisoned",
		"prone",
		"restrained",
		"stunned",
		"unconscious",
		// not really a condition, but whatever
		"disease",
	];

	static getConditionImmuneFilter () {
		return new Filter({
			header: "Condition Immunity",
			items: this._CONDS,
			displayFnMini: str => `Imm. ${str.toTitleCase()}`,
			displayFnTitle: str => `Condition Immunity: ${str.toTitleCase()}`,
			displayFn: StrUtil.uppercaseFirst,
		});
	}

	/* -------------------------------------------- */

	static mutateForFilters_cost (ent, {prop = "cost"} = {}) {
		ent._fCost = Math.round(ent[prop] || 0);
	}

	/* -------------------------------------------- */

	static mutateForFilters_damageVulnResImmuneNonPlayer (ent) {
		ent._fVuln = this._getAllImmResNonPlayer(ent.vulnerable, "vulnerable");
		ent._fRes = this._getAllImmResNonPlayer(ent.resist, "resist");
		ent._fImm = this._getAllImmResNonPlayer(ent.immune, "immune");
	}

	static mutateForFilters_conditionImmuneNonPlayer (ent) {
		ent._fCondImm = this._getAllImmResNonPlayer(ent.conditionImmune, "conditionImmune");
	}

	static _getAllImmResNonPlayer (val, key) {
		if (!val) return null;
		const out = [];
		for (const valSub of val) this._getAllImmResNonPlayer_recurse(valSub, key, out);
		return out;
	}

	static _getAllImmResNonPlayer_recurse (val, key, out, isConditional) {
		if (val[key]) {
			val[key].forEach(nxt => this._getAllImmResNonPlayer_recurse(nxt, key, out, !!val.cond));
			return;
		}

		if (val.special) return out.push("Other");

		if (typeof val !== "string") return;
		out.push(isConditional ? `${val} (Conditional)` : val);
	}

	/* -------------------------------------------- */

	static mutateForFilters_damageVulnResImmunePlayer (ent) {
		ent._fVuln = this._getAllImmResPlayer(ent.vulnerable);
		ent._fRes = this._getAllImmResPlayer(ent.resist);
		ent._fImm = this._getAllImmResPlayer(ent.immune);
	}

	static mutateForFilters_conditionImmunePlayer (ent) {
		ent._fCondImm = this._getAllImmResPlayer(ent.conditionImmune);
	}

	static _getAllImmResPlayer (val) {
		if (!val) return null;
		const out = [];
		for (const valSub of val) {
			if (typeof valSub === "string") {
				out.push(valSub);
				break;
			}
			valSub.choose?.from?.forEach(it => out.push(it));
		}
		return out;
	}

	/* -------------------------------------------- */

	static PREREQ_FILTER_ITEMS = ["Ability", "Species", "Psionics", "Proficiency", "Special", "Spellcasting"];

	static _PREREQ_KEY_TO_FULL = {
		"other": "Special",
		"otherSummary": "Special",
		"spellcasting2020": "Spellcasting",
		"spellcastingFeature": "Spellcasting",
		"spellcastingPrepared": "Spellcasting",
		"spellcastingFocus": "Spellcasting Focus",
		"level": "Class", // We assume that any filter with meaningful level requirements will have these in a separate filter
		"itemType": "Item Type",
		"itemProperty": "Item Property",
	};

	/**
	 * @param {Array<object>} prerequisite
	 * @param {Set} ignoredKeys
	 */
	static getFilterValuesPrerequisite (prerequisite, {ignoredKeys = null} = {}) {
		return Array.from(
			new Set((prerequisite || [])
				.flatMap(it => Object.keys(it))),
		)
			.filter(k => ignoredKeys == null || !ignoredKeys.has(k))
			.map(it => (this._PREREQ_KEY_TO_FULL[it] || it).uppercaseFirst());
	}

	/* -------------------------------------------- */

	static _getNameSourceFilterDisplay (str) {
		const [name, sourceJson] = str.split("|");
		return `${name.toTitleCase()}${sourceJson ? ` (${Parser.sourceJsonToAbv(sourceJson)})` : ""}`;
	}

	/* -------------------------------------------- */

	static getSkillProficienciesFilter () {
		return new Filter({
			header: "Skill Proficiencies",
			displayFn: this._getNameSourceFilterDisplay.bind(this),
		});
	}

	/* -------------------------------------------- */

	static _LANG_TO_DISPLAY = {
		"anyStandard": "Any Standard",
		"anyExotic": "Any Exotic",
		"anyRare": "Any Rare",
		"anyLanguage": "Any",
	};

	static getLanguageProficienciesFilter () {
		return new Filter({
			header: "Language Proficiencies",
			displayFn: it => {
				if (this._LANG_TO_DISPLAY[it]) return this._LANG_TO_DISPLAY[it];
				return this._getNameSourceFilterDisplay(it);
			},
		});
	}

	/* -------------------------------------------- */

	static _TOOL_TO_DISPLAY = {
		"anyTool": "Any Tool",
		"anyArtisansTool": "Any Artisan's Tool",
		"anyMusicalInstrument": "Any Musical Instrument",
		"anyGamingSet": "Any Gaming Set",
	};

	static getToolProficienciesFilter () {
		return new Filter({
			header: "Tool Proficiencies",
			displayFn: it => {
				if (this._TOOL_TO_DISPLAY[it]) return this._TOOL_TO_DISPLAY[it];
				return this._getNameSourceFilterDisplay(it);
			},
		});
	}
}

globalThis.FilterCommon = FilterCommon;
