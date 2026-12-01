import {ActionTag, DiceConvert, SenseTag, SkillTag, TagCondition, TaggerUtils} from "./converterutils-tags.js";
import {ConverterConst} from "./converterutils-const.js";
import {VetoolsConfig} from "../utils-config/utils-config-config.js";
import {ConverterTaggerInitializable} from "./converterutils-tagger-base.js";
import {SITE_STYLE__CLASSIC, SITE_STYLE__ONE} from "../consts.js";
import {mutWalkTaggableEntries, WALKER_CONVERTER, WALKER_CONVERTER_KEY_BLOCKLIST} from "./converterutils-walker.js";

export class TagJsons {
	static async pInit ({spells}) {
		await TagCondition.pInit();
		await SkillTag.pInit();
		await SenseTag.pInit();
		await SpellTag.pInit(spells);
		await ItemTag.pInit();
		await ActionTag.pInit();
		await TrapTag.pInit();
		await HazardTag.pInit();
		await CoreRuleTag.pInit();
		await FeatTag.pInit();
		await AdventureBookTag.pInit();
		await CreatureTag.pInit();
	}

	/**
	 * @param json
	 * @param {?Set<string>} keySet
	 * @param {boolean} isOptimistic
	 * @param {?Array<object>} creaturesToTag
	 * @param {"classic" | "one" | null} styleHint
	 * @param {?ConverterStringBlocklist} blocklistNames
	 * @param {?Set<Function>} blocklistClazzTaggers
	 */
	static mutTagObject (json, {keySet = null, isOptimistic = true, creaturesToTag = null, styleHint = null, blocklistNames = null, blocklistClazzTaggers = null} = {}) {
		styleHint ||= VetoolsConfig.get("styleSwitcher", "style");

		const optsShared = {styleHint, isOptimistic, blocklistNames};

		const taggerMetas = [
			{ClazzTagger: TagCondition},
			{ClazzTagger: SkillTag, isStrict: true},
			// spells > senses, as "casts Darkvision" should reference the spell
			// spells > rules, as "Cone of Cold" can be mis-tagged as "Cone [AoE] of Cold"
			{ClazzTagger: SpellTag},
			{ClazzTagger: SenseTag},
			// items > actions, as "Hide Armor" can be mis-tagged as "Hide"
			{ClazzTagger: ItemTag},
			{ClazzTagger: ActionTag, isStrict: true},
			{ClazzTagger: TableTag},
			{ClazzTagger: TrapTag, isStrict: true},
			{ClazzTagger: TrapTag},
			{ClazzTagger: HazardTag, isStrict: true},
			{ClazzTagger: HazardTag},
			{ClazzTagger: ChanceTag},
			{ClazzTagger: QuickrefTag},
			{ClazzTagger: CoreRuleTag},
			{ClazzTagger: DiceConvert},
			{ClazzTagger: FeatTag},
			{ClazzTagger: AdventureBookTag},
		]
			.filter(({ClazzTagger}) => !blocklistClazzTaggers?.has(ClazzTagger));

		const fnCreatureTagSpecific = blocklistClazzTaggers?.has(CreatureTag) ? null : CreatureTag.getFnTryRunSpecific(creaturesToTag);

		mutWalkTaggableEntries(json, {
			keySet,
			fnTag: obj => {
				for (const {ClazzTagger, isStrict} of taggerMetas) {
					obj = ClazzTagger[isStrict ? "tryRunStrictCapsWords" : "tryRun"](obj, optsShared);
				}

				if (fnCreatureTagSpecific) obj = fnCreatureTagSpecific(obj);

				return obj;
			},
		});
	}

	/**
	 * @param json
	 * @param {?Set<string>} keySet
	 * @param {boolean} isOptimistic
	 * @param {"classic" | "one" | null} styleHint
	 * @param {?ConverterStringBlocklist} blocklistNames
	 * @param {?Set<Function>} blocklistClazzTaggers
	 */
	static mutTagObjectStrictCapsWords (json, {keySet = null, isOptimistic = false, styleHint = null, blocklistNames = null, blocklistClazzTaggers = null} = {}) {
		styleHint ||= VetoolsConfig.get("styleSwitcher", "style");

		const optsShared = {styleHint, isOptimistic, blocklistNames};

		const taggerMetas = [
			{ClazzTagger: TagCondition},
			{ClazzTagger: SkillTag},
			{ClazzTagger: ItemTag},
			{ClazzTagger: ActionTag},
			{ClazzTagger: SpellTag},
			{ClazzTagger: TrapTag},
			{ClazzTagger: HazardTag},
			{ClazzTagger: CoreRuleTag},
			{ClazzTagger: CreatureTag},
		]
			.filter(({ClazzTagger}) => !blocklistClazzTaggers?.has(ClazzTagger));

		mutWalkTaggableEntries(json, {
			keySet,
			fnTag: obj => {
				for (const {ClazzTagger} of taggerMetas) obj = ClazzTagger.tryRunPreStrictCapsWords(obj, optsShared);
				for (const {ClazzTagger} of taggerMetas) obj = ClazzTagger.tryRunStrictCapsWords(obj, optsShared);

				return obj;
			},
		});
	}
}

export class SpellTag extends ConverterTaggerInitializable {
	static _SPELL_NAMES = {};
	static _SPELL_NAMES_LEGACY = {};
	static _SPELL_NAME_REGEX = null;
	static _SPELL_NAME_REGEX_SPELL = null;
	static _SPELL_NAME_REGEX_AND = null;
	static _SPELL_NAME_REGEX_CAST = null;

	static _NON_STANDARD = new Set([
		// Skip "Divination" to avoid tagging occurrences of the school
		"Divination",
		// Skip spells we specifically handle
		"Antimagic Field",
		"Dispel Magic",
	].map(it => it.toLowerCase()));

	static async _pInit (spells) {
		spells
			.forEach(sp => {
				const tgt = SourceUtil.isClassicSource(sp.source) ? this._SPELL_NAMES_LEGACY : this._SPELL_NAMES;
				tgt[sp.name.toLowerCase()] = {name: sp.name, source: sp.source};
			});

		const ptSpellNames = [
			...Object.keys(this._SPELL_NAMES),
			...Object.keys(this._SPELL_NAMES_LEGACY),
		]
			.unique()
			.filter(n => !this._NON_STANDARD.has(n))
			.sort((a, b) => b.length - a.length)
			.map(RegExp.escape)
			.join("|");
		this._SPELL_NAME_REGEX = new RegExp(`\\b(${ptSpellNames})\\b`, "gi");
		this._SPELL_NAME_REGEX_SPELL = new RegExp(`\\b(${ptSpellNames}) (spell|cantrip)`, "gi");
		this._SPELL_NAME_REGEX_AND = new RegExp(`\\b(${ptSpellNames}) (and {@spell)`, "gi");

		const ptSpellNamesList = `(?:${ptSpellNames})\\b(?:(?:,? (?:and|or) |, )(?:${ptSpellNames})\\b)*`;
		this._SPELL_NAME_REGEX_CAST = new RegExp(`\\b(?<prefix>casts?(?: the(?: spell)?)? )(?<spells>${ptSpellNamesList})`, "gi");
		this._SPELL_NAME_REGEX_STRICT = new RegExp(`^(${Object.values(this._SPELL_NAMES).map(it => RegExp.escape(it.name)).join("|")})$`, "g");
	}

	static _getWalkedStringEnt ({ent, styleHint, blocklistNames, fnTag}) {
		styleHint ||= VetoolsConfig.get("styleSwitcher", "style");

		if (blocklistNames && ent.name) blocklistNames = blocklistNames.getWithBlocklistIgnore([ent.name]);

		return WALKER_CONVERTER.walk(
			ent,
			{
				string: (str) => {
					const ptrStack = {_: ""};
					TaggerUtils.walkerStringHandler(
						["@spell"],
						ptrStack,
						0,
						0,
						str,
						{
							fnTag: (strMod) => fnTag({strMod, styleHint, blocklistNames}),
						},
					);
					return ptrStack._;
				},
			},
		);
	}

	static _getSpellMeta ({name, styleHint}) {
		name = name.toLowerCase();
		if (styleHint === SITE_STYLE__ONE && this._SPELL_NAMES[name]) return this._SPELL_NAMES[name];
		return this._SPELL_NAMES_LEGACY[name];
	}

	static _fnTagSpellNames ({strMod, styleHint, blocklistNames}) {
		return strMod.replace(this._SPELL_NAME_REGEX, (full, name) => {
			const spellMeta = this._getSpellMeta({name, styleHint});
			if (!spellMeta) return full;
			if (blocklistNames?.isBlocked(spellMeta.name)) return full;
			return `{@spell ${name}${spellMeta.source !== Parser.SRC_PHB ? `|${spellMeta.source}` : ""}}`;
		});
	}

	static _fnTagExplicitCasts ({strMod, styleHint, blocklistNames}) {
		return strMod.replace(this._SPELL_NAME_REGEX_CAST, (...m) => {
			const {prefix, spells} = m.at(-1);
			return `${prefix}${this._fnTagSpellNames({strMod: spells, styleHint, blocklistNames})}`;
		});
	}

	/* -------------------------------------------- */

	static _fnTag ({strMod, styleHint, blocklistNames, isOptimistic}) {
		if (isOptimistic) {
			strMod = strMod
				.replace(this._SPELL_NAME_REGEX_SPELL, (...m) => {
					const spellMeta = this._getSpellMeta({name: m[1], styleHint});
					if (!spellMeta) return m[0];
					if (blocklistNames?.isBlocked(spellMeta.name)) return m[0];
					return `{@spell ${m[1]}${spellMeta.source !== Parser.SRC_PHB ? `|${spellMeta.source}` : ""}} ${m[2]}`;
				});
		}

		// Tag common spells which often don't have e.g. the word "spell" nearby
		strMod = strMod
			.replace(/\b(antimagic field|dispel magic)\b/gi, (...m) => {
				const spellMeta = this._getSpellMeta({name: m[1], styleHint});
				if (!spellMeta) return m[0];
				if (blocklistNames?.isBlocked(spellMeta.name)) return m[0];
				return `{@spell ${m[1]}${spellMeta.source !== Parser.SRC_PHB ? `|${spellMeta.source}` : ""}}`;
			});

		strMod = this._fnTagExplicitCasts({strMod, styleHint, blocklistNames});

		strMod = strMod
			.replace(this._SPELL_NAME_REGEX_AND, (...m) => {
				const spellMeta = this._getSpellMeta({name: m[1], styleHint});
				if (!spellMeta) return m[0];
				if (blocklistNames?.isBlocked(spellMeta.name)) return m[0];
				return `{@spell ${m[1]}${spellMeta.source !== Parser.SRC_PHB ? `|${spellMeta.source}` : ""}} ${m[2]}`;
			})
			.replace(/(?<prefix>spells(?:|[^.!?:{]*): )(?<spells>[^.!?]+)/gi, (...m) => {
				const {prefix, spells} = m.at(-1);
				return `${prefix}${this._fnTagSpellNames({strMod: spells, styleHint, blocklistNames})}`;
			})
		;
		return this._fnTagExplicitCasts({strMod, styleHint, blocklistNames});
	}

	static _tryRun (ent, {styleHint = null, blocklistNames = null, isOptimistic = true} = {}) {
		return this._getWalkedStringEnt({
			ent,
			styleHint,
			blocklistNames,
			fnTag: opts => this._fnTag({...opts, isOptimistic}),
		});
	}

	/* -------------------------------------------- */

	static _tryRunPreStrictCapsWords (ent, {styleHint = null, blocklistNames = null} = {}) {
		return this._getWalkedStringEnt({
			ent,
			styleHint,
			blocklistNames,
			fnTag: this._fnTagExplicitCasts.bind(this),
		});
	}

	/* -------------------------------------------- */

	static _tryRunStrictCapsWords (ent, {styleHint = null, blocklistNames = null} = {}) {
		styleHint ||= VetoolsConfig.get("styleSwitcher", "style");

		if (blocklistNames && ent.name) blocklistNames = blocklistNames.getWithBlocklistIgnore([ent.name]);

		return WALKER_CONVERTER.walk(
			ent,
			{
				string: (str) => {
					const ptrStack = {_: ""};
					TaggerUtils.walkerStringHandlerStrictCapsWords(
						["@spell"],
						ptrStack,
						str,
						{
							fnTag: (strMod) => this._fnTagStrict({strMod, styleHint, blocklistNames}),
						},
					);
					return ptrStack._
						.replace(/{@spell (Resistance)\|XPHB}( to)/g, "$1$2")
						.replace(/(bypasses ){@spell (Resistance)\|XPHB}/g, "$1$2")

						.replace(/{@spell (Darkvision)\|XPHB}( can't| \d+ (?:ft\.|feet))/g, "$1$2")

						.replace(/(Dim Light or ){@spell (Darkness)\|XPHB}/g, "$1$2")
						.replace(/(magical ){@spell (Darkness)\|XPHB}/g, "$1$2")

						.replace(/{@spell (Fly)\|XPHB}( \d+ (?:ft\.|feet))/g, "$1$2")
					;
				},
			},
		);
	}

	static _fnTagStrict ({strMod, styleHint, blocklistNames}) {
		const mBase = strMod.match(this._SPELL_NAME_REGEX_STRICT);
		if (mBase?.length) {
			const [strMatch] = mBase;
			const spellMeta = this._getSpellMeta({name: strMatch, styleHint});
			if (!spellMeta) return strMatch;
			if (blocklistNames?.isBlocked(spellMeta.name)) return strMatch;
			return `{@spell ${strMatch}|${spellMeta.source}}`;
		}

		// Split title-case runs on lowercase conjunctions/etc., as we may have e.g.:
		//   - "Fireball or Counterspell"
		//   - "replace one Fireball with Hold Monster" (Pit Fiend; XMM)
		const pts = this._getCapsWordConjunctionTokens(strMod);
		if (pts.length === 1) return strMod;

		return pts
			.map(pt => {
				return pt
					.replace(this._SPELL_NAME_REGEX_STRICT, (...m) => {
						const spellMeta = this._getSpellMeta({name: m[1], styleHint});
						if (!spellMeta) return m[0];
						if (blocklistNames?.isBlocked(spellMeta.name)) return m[0];
						return `{@spell ${m[1]}|${spellMeta.source}}`;
					});
			})
			.join(" ");
	}
}

export class ItemTag extends ConverterTaggerInitializable {
	static _DAMAGE_TYPE_SEPARATOR_PATTERN = /(?:,\s+(?:(?:and|or)\s+)?|\s+(?:and|or)\s+)/.source;
	static _RE_DAMAGE_TYPE_SUFFIX = new RegExp(`^(?:${this._DAMAGE_TYPE_SEPARATOR_PATTERN}${ConverterConst.STR_RE_DAMAGE_TYPE}\\b)*\\s+damage\\b`, "i");
	static _RE_DAMAGE_TYPE_LIST_PREFIX = new RegExp(`\\bdamage (?:of a type|types?)\\b[^.!?:]*:\\s*(?:${ConverterConst.STR_RE_DAMAGE_TYPE}\\b${this._DAMAGE_TYPE_SEPARATOR_PATTERN})*$`, "i");
	static _WALKER = MiscUtil.getWalker({
		keyBlocklist: new Set([
			...WALKER_CONVERTER_KEY_BLOCKLIST,
			"packContents", // Avoid tagging item pack contents
		]),
	});

	static async _pInit () {
		const itemArr = await Renderer.item.pBuildList();
		const standardItems = itemArr.filter(it => !SourceUtil.isNonstandardSource(it.source));
		const [standardItemsClassic, standardItemsOne] = standardItems.segregate(ent => SourceUtil.isClassicSource(ent.source));

		const itemProperties = await DataLoader.pCacheAndGetAllSite("itemProperty");
		const standardItemProperties = itemProperties.filter(it => !SourceUtil.isNonstandardSource(it.source));
		const [standardItemPropertiesClassic, standardItemPropertiesOne] = standardItemProperties.segregate(ent => SourceUtil.isClassicSource(ent.source));

		await this._pInit_one({standardItems: standardItemsOne, standardProperties: standardItemPropertiesOne});
		await this._pInit_classic({standardItems: standardItemsClassic, standardProperties: standardItemPropertiesClassic});
	}

	static _ITEM_NAMES__ONE = {};
	static _ITEM_PROPERTY_NAMES__ONE = {};
	static ITEM_NAMES_REGEX_OTHER__ONE = null;
	static _ITEM_NAMES_REGEX_EQUIPMENT__ONE = null;
	static _ITEM_NAMES_REGEX_STRICT__ONE = null;
	static _ITEM_NAMES_GEMSTONE__ONE = {};
	static _ITEM_NAMES_REGEX_GEMSTONE__ONE = null;
	static _ITEM_PROPERTY_REGEX__ONE = null;

	static async _pInit_one ({standardItems, standardProperties}) {
		await this._pInit_generic({
			standardItems,
			standardProperties,
			lookupItemNames: this._ITEM_NAMES__ONE,
			lookupItemPropertyNames: this._ITEM_PROPERTY_NAMES__ONE,
			propItemNamesRegexOther: "ITEM_NAMES_REGEX_OTHER__ONE",
			propItemNamesRegexEquipment: "_ITEM_NAMES_REGEX_EQUIPMENT__ONE",
			propItemNamesRegexStrict: "_ITEM_NAMES_REGEX_STRICT__ONE",
			lookupItemNamesGemstone: this._ITEM_NAMES_GEMSTONE__ONE,
			propItemNamesRegexGemstone: "_ITEM_NAMES_REGEX_GEMSTONE__ONE",
			propItemPropertyNamesRegex: "_ITEM_PROPERTY_REGEX__ONE",
			srcPhb: Parser.SRC_XPHB,
		});
	}

	static _ITEM_NAMES__CLASSIC = {};
	static _ITEM_PROPERTY_NAMES__CLASSIC = {};
	static ITEM_NAMES_REGEX_OTHER__CLASSIC = null;
	static _ITEM_NAMES_REGEX_EQUIPMENT__CLASSIC = null;
	static _ITEM_NAMES_REGEX_STRICT__CLASSIC = null;
	static _ITEM_NAMES_GEMSTONE__CLASSIC = {};
	static _ITEM_NAMES_REGEX_GEMSTONE__CLASSIC = null;
	static _ITEM_PROPERTY_REGEX__CLASSIC = null;

	static async _pInit_classic ({standardItems, standardProperties}) {
		await this._pInit_generic({
			standardItems,
			standardProperties,
			lookupItemNames: this._ITEM_NAMES__CLASSIC,
			lookupItemPropertyNames: this._ITEM_PROPERTY_NAMES__CLASSIC,
			propItemNamesRegexOther: "ITEM_NAMES_REGEX_OTHER__CLASSIC",
			propItemNamesRegexEquipment: "_ITEM_NAMES_REGEX_EQUIPMENT__CLASSIC",
			propItemNamesRegexStrict: "_ITEM_NAMES_REGEX_STRICT__CLASSIC",
			lookupItemNamesGemstone: this._ITEM_NAMES_GEMSTONE__CLASSIC,
			propItemNamesRegexGemstone: "_ITEM_NAMES_REGEX_GEMSTONE__CLASSIC",
			propItemPropertyNamesRegex: "_ITEM_PROPERTY_REGEX__CLASSIC",
			srcPhb: Parser.SRC_PHB,
		});
	}

	static _TOOL_TYPES = new Set([
		Parser.ITM_TYP_ABV__ARTISAN_TOOL,
		Parser.ITM_TYP_ABV__GAMING_SET,
		Parser.ITM_TYP_ABV__INSTRUMENT,
		Parser.ITM_TYP_ABV__TOOL,
	]);

	static _NON_EQUIPMENT_TYPES = new Set([
		Parser.ITM_TYP_ABV__MELEE_WEAPON,
		Parser.ITM_TYP_ABV__RANGED_WEAPON,
		Parser.ITM_TYP_ABV__LIGHT_ARMOR,
		Parser.ITM_TYP_ABV__MEDIUM_ARMOR,
		Parser.ITM_TYP_ABV__HEAVY_ARMOR,
		Parser.ITM_TYP_ABV__SHIELD,
	]);

	static _pInit_generic (
		{
			standardItems,
			standardProperties,
			lookupItemNames,
			lookupItemPropertyNames,
			propItemNamesRegexOther,
			propItemNamesRegexEquipment,
			propItemNamesRegexStrict,
			lookupItemNamesGemstone,
			propItemNamesRegexGemstone,
			propItemPropertyNamesRegex,
			srcPhb,
		},
	) {
		if (!standardItems.length) return;

		// region Tools
		const tools = standardItems.filter(it => it.type && this._TOOL_TYPES.has(DataUtil.itemType.unpackUid(it.type).abbreviation) && it.name !== "Horn");
		tools.forEach(tool => {
			lookupItemNames[tool.name.toLowerCase()] = {name: tool.name, source: tool.source};
		});

		// endregion

		// region Other items
		const otherItems = standardItems
			.filter(it => {
				if (it.type && this._TOOL_TYPES.has(DataUtil.itemType.unpackUid(it.type).abbreviation)) return false;
				// Disallow specific items
				if (it.name === "Wave" && [Parser.SRC_DMG, Parser.SRC_XDMG].includes(it.source)) return false;
				// Allow all non-mundane DMG items
				if ([Parser.SRC_DMG, Parser.SRC_XDMG].includes(it.source) && !Renderer.item.isMundane(it)) return true;
				// Allow "sufficiently complex name" items
				if (it.name.split(" ").length > 2) return true;
				// Allow basic weapons
				if (it.weaponCategory && Renderer.item.isMundane(it)) return true;
				// Allow specific variants, as generally longer "basic weapon" names
				if (it._category === "Specific Variant") return true;
				return false;
			})
			.sort((itemA, itemB) => {
				// Prefer specific variants first, as they have longer names
				const compType = Number(itemB._category === "Specific Variant") - Number(itemA._category === "Specific Variant");
				if (compType) return compType;
				// Prefer names with more parts
				const compTks = itemB.name.split(" ").length - itemA.name.split(" ").length;
				if (compTks) return compTks;
				return SortUtil.ascSortLower(itemA.name, itemB.name);
			})
		;
		otherItems.forEach(it => {
			lookupItemNames[it.name.toLowerCase()] = {name: it.name, source: it.source};
		});

		// Match tools and other items together, so a tool cannot end up part of a longer item name/tag
		const itemNames = [...tools, ...otherItems].map(it => it.name);
		if (itemNames.length) this[propItemNamesRegexOther] = TaggerUtils.getNameRegex(itemNames, {flags: "gi"});
		// endregion

		// region Basic equipment
		// (Has some overlap with others)
		const itemsEquipment = standardItems
			.filter(itm => itm.source === srcPhb && (!itm.type || !this._NON_EQUIPMENT_TYPES.has(DataUtil.itemType.unpackUid(itm.type).abbreviation)));
		if (itemsEquipment.length) this[propItemNamesRegexEquipment] = TaggerUtils.getNameRegex(itemsEquipment.map(it => it.name), {flags: "gi"});
		itemsEquipment.forEach(itm => lookupItemNames[itm.name.toLowerCase()] = {name: itm.name, source: itm.source});
		// endregion

		// region Strict naming
		if (propItemNamesRegexStrict) {
			this[propItemNamesRegexStrict] = new RegExp(`^(${standardItems.map(it => RegExp.escape(it.name)).join("|")})$`, "gi");

			standardItems.forEach(itm => {
				const key = itm.name.toLowerCase();
				// Prevent e.g. SCAG "Musical Instrument" overriding PHB
				if (lookupItemNames[key]?.source === srcPhb) return;
				lookupItemNames[key] = {name: itm.name, source: itm.source};
			});
		}
		// endregion

		// region Gemstones
		const gemstones = standardItems
			.filter(it => it.type && DataUtil.itemType.unpackUid(it.type).abbreviation === Parser.ITM_TYP_ABV__TREASURE_GEMSTONE);
		const gemstoneNames = gemstones
			.flatMap(it => {
				const namePlural = it.name.toPlural();
				lookupItemNamesGemstone[it.name.toLowerCase()] = {name: it.name, source: it.source, valueGp: it.value / 100, isPlural: false};
				lookupItemNamesGemstone[namePlural.toLowerCase()] = {name: it.name, source: it.source, valueGp: it.value / 100, isPlural: true};
				return [it.name, namePlural];
			})
			.sort((nameA, nameB) => nameB.length - nameA.length || SortUtil.ascSortLower(nameA, nameB));

		if (gemstoneNames.length) this[propItemNamesRegexGemstone] = new RegExp(`\\b(?<itemName>${gemstoneNames.map(RegExp.escape).join("|")})\\b(?: (?<itemSuffix>gemstones?|gems?|stones?|crystals?))?(?=(?: \\((?:worth [^.!?]*?)?(?<valueParens>[\\d,]+)\\+? gp|[^.!?]*?\\bworth\\b[^.!?]*?(?<value>[\\d,]+)\\+? gp))`, "gi");
		// endregion

		// region Item properties
		standardProperties.forEach(ent => {
			const name = Renderer.item.getPropertyName(ent);
			lookupItemPropertyNames[name.toLowerCase()] = {abbreviation: ent.abbreviation, source: ent.source};
		});

		if (standardProperties.length) this[propItemPropertyNamesRegex] = new RegExp(`(?<=the )(?<propertyName>${standardProperties.map(ent => RegExp.escape(Renderer.item.getPropertyName(ent))).join("|")})(?= property)`, "gi");
		// endregion
	}

	/* -------------------------------------------- */

	/**
	 * @param ent
	 * @param {"classic" | "one" | null} styleHint
	 */
	static _tryRun (ent, {styleHint = null} = {}) {
		styleHint ||= VetoolsConfig.get("styleSwitcher", "style");

		const entTagged = this._WALKER.walk(
			ent,
			{
				string: (str) => {
					const ptrStack = {_: ""};

					if (styleHint === SITE_STYLE__ONE) {
						TaggerUtils.walkerStringHandler(
							["@item"],
							ptrStack,
							0,
							0,
							str,
							{
								fnTag: this._fnTag_one.bind(this),
							},
						);

						str = ptrStack._;
						ptrStack._ = "";
					}

					TaggerUtils.walkerStringHandler(
						["@item"],
						ptrStack,
						0,
						0,
						str,
						{
							fnTag: this._fnTag_classic.bind(this),
						},
					);

					str = ptrStack._;
					ptrStack._ = "";

					if (styleHint === SITE_STYLE__ONE) {
						TaggerUtils.walkerStringHandler(
							["@itemProperty"],
							ptrStack,
							0,
							0,
							str,
							{
								fnTag: this._fnTag_one_properties.bind(this),
							},
						);

						str = ptrStack._;
						ptrStack._ = "";
					}

					TaggerUtils.walkerStringHandler(
						["@itemProperty"],
						ptrStack,
						0,
						0,
						str,
						{
							fnTag: this._fnTag_classic_properties.bind(this),
						},
					);

					return ptrStack._;
				},
			},
		);

		return this._WALKER.walk(
			entTagged,
			{
				string: (str) => {
					const ptrStack = {_: ""};

					if (styleHint === SITE_STYLE__ONE) {
						TaggerUtils.walkerStringHandler(
							["@item"],
							ptrStack,
							0,
							0,
							str,
							{
								fnTag: this._fnTag_one_gemstones.bind(this),
							},
						);

						str = ptrStack._;
						ptrStack._ = "";
					}

					TaggerUtils.walkerStringHandler(
						["@item"],
						ptrStack,
						0,
						0,
						str,
						{
							fnTag: this._fnTag_classic_gemstones.bind(this),
						},
					);

					return ptrStack._;
				},
			},
		);
	}

	static _fnTag_one (strMod) {
		if (this.ITEM_NAMES_REGEX_OTHER__ONE != null) {
			strMod = strMod
				.replace(this.ITEM_NAMES_REGEX_OTHER__ONE, (...m) => {
					const itemMeta = this._ITEM_NAMES__ONE[m[1].toLowerCase()];
					return `{@item ${m[1]}|${itemMeta.source}}`;
				});
		}

		return strMod;
	}

	static _fnTag_classic (strMod) {
		if (this.ITEM_NAMES_REGEX_OTHER__CLASSIC != null) {
			strMod = strMod
				.replace(this.ITEM_NAMES_REGEX_OTHER__CLASSIC, (...m) => {
					const itemMeta = this._ITEM_NAMES__CLASSIC[m[1].toLowerCase()];
					return `{@item ${m[1]}${itemMeta.source !== Parser.SRC_DMG ? `|${itemMeta.source}` : ""}}`;
				});
		}

		return strMod;
	}

	static _fnTag_gemstones ({strMod, itemNamesRegex, itemNames}) {
		if (itemNamesRegex == null) return strMod;

		return strMod
			.replace(itemNamesRegex, (...m) => {
				const {itemName, valueParens, value} = m.at(-1);

				const itemMeta = itemNames[itemName.toLowerCase()];
				const valueGp = Number((valueParens || value).replace(/,/g, ""));
				if (valueGp !== itemMeta.valueGp) return m[0];

				const ptUid = m[0].toLowerCase() === itemMeta.name.toLowerCase()
					? DataUtil.proxy.getUidPacked("item", {name: m[0], source: itemMeta.source}, "item", {isMaintainCase: true})
					: DataUtil.proxy.getUidPacked("item", {name: itemMeta.name, source: itemMeta.source}, "item", {isMaintainCase: true, displayName: m[0]});

				return `{@item ${ptUid}}`;
			});
	}

	static _fnTag_one_gemstones (strMod) {
		return this._fnTag_gemstones({
			strMod,
			itemNamesRegex: this._ITEM_NAMES_REGEX_GEMSTONE__ONE,
			itemNames: this._ITEM_NAMES_GEMSTONE__ONE,
		});
	}

	static _fnTag_classic_gemstones (strMod) {
		return this._fnTag_gemstones({
			strMod,
			itemNamesRegex: this._ITEM_NAMES_REGEX_GEMSTONE__CLASSIC,
			itemNames: this._ITEM_NAMES_GEMSTONE__CLASSIC,
		});
	}

	static _fnTag_one_properties (strMod) {
		if (this._ITEM_PROPERTY_REGEX__ONE != null) {
			strMod = strMod
				.replace(this._ITEM_PROPERTY_REGEX__ONE, (...m) => {
					const meta = this._ITEM_PROPERTY_NAMES__ONE[m[1].toLowerCase()];
					return `{@itemProperty ${meta.abbreviation}|${meta.source}|${m[1]}}`;
				});
		}

		return strMod;
	}

	static _fnTag_classic_properties (strMod) {
		if (this._ITEM_PROPERTY_REGEX__CLASSIC != null) {
			strMod = strMod
				.replace(this._ITEM_PROPERTY_REGEX__CLASSIC, (...m) => {
					const meta = this._ITEM_PROPERTY_NAMES__CLASSIC[m[1].toLowerCase()];
					return `{@itemProperty ${meta.abbreviation}|${meta.source !== Parser.SRC_PHB ? `${meta.source}` : ""}|${m[1]}}`;
				});
		}

		return strMod;
	}

	/* -------------------------------------------- */

	static tryRunBasicEquipment (ent, {styleHint = null} = {}) {
		if (!this._IS_INIT) throw new Error("Not initialized!");

		styleHint ||= VetoolsConfig.get("styleSwitcher", "style");

		return this._WALKER.walk(
			ent,
			{
				string: (str) => {
					const ptrStack = {_: ""};

					if (styleHint === SITE_STYLE__ONE) {
						TaggerUtils.walkerStringHandler(
							["@item"],
							ptrStack,
							0,
							0,
							str,
							{
								fnTag: this._fnTagBasicEquipment_one.bind(this),
							},
						);

						str = ptrStack._;
						ptrStack._ = "";
					}

					TaggerUtils.walkerStringHandler(
						["@item"],
						ptrStack,
						0,
						0,
						str,
						{
							fnTag: this._fnTagBasicEquipment_classic.bind(this),
						},
					);
					return ptrStack._;
				},
			},
		);
	}

	static _fnTagBasicEquipment_one (strMod) {
		if (this._ITEM_NAMES_REGEX_EQUIPMENT__ONE == null) return strMod;

		return strMod
			.replace(this._ITEM_NAMES_REGEX_EQUIPMENT__ONE, (...m) => {
				const itemMeta = this._ITEM_NAMES__ONE[m[1].toLowerCase()];
				return `{@item ${m[1]}|${itemMeta.source}}`;
			})
		;
	}

	static _fnTagBasicEquipment_classic (strMod) {
		if (this._ITEM_NAMES_REGEX_EQUIPMENT__CLASSIC == null) return strMod;

		return strMod
			.replace(this._ITEM_NAMES_REGEX_EQUIPMENT__CLASSIC, (...m) => {
				const itemMeta = this._ITEM_NAMES__CLASSIC[m[1].toLowerCase()];
				return `{@item ${m[1]}${itemMeta.source !== Parser.SRC_DMG ? `|${itemMeta.source}` : ""}}`;
			})
		;
	}

	/* -------------------------------------------- */

	static _tryRunStrictCapsWords (ent, {styleHint = null} = {}) {
		styleHint ||= VetoolsConfig.get("styleSwitcher", "style");

		return WALKER_CONVERTER.walk(
			ent,
			{
				string: (str) => {
					const ptrStack = {_: ""};
					TaggerUtils.walkerStringHandlerStrictCapsWords(
						["@item"],
						ptrStack,
						str,
						{
							fnTag: (strMod, context) => this._fnTagStrict({strMod, styleHint, context}),
						},
					);
					return ptrStack._;
				},
			},
		);
	}

	static _fnTagStrict ({strMod, styleHint, context}) {
		if (
			Parser.DMG_TYPES.includes(strMod.toLowerCase())
			&& (
				this._RE_DAMAGE_TYPE_SUFFIX.test(context.str.slice(context.ixStart + strMod.length))
				|| this._RE_DAMAGE_TYPE_LIST_PREFIX.test(context.str.slice(0, context.ixStart))
			)
		) return strMod;

		if (styleHint === SITE_STYLE__ONE) {
			const out = strMod.replace(this._ITEM_NAMES_REGEX_STRICT__ONE, (...m) => {
				const itemMeta = this._ITEM_NAMES__ONE[m[1].toLowerCase()];
				return `{@item ${m[1]}|${itemMeta.source}}`;
			});
			if (out !== strMod) return out;
		}

		return strMod.replace(this._ITEM_NAMES_REGEX_STRICT__CLASSIC, (...m) => {
			const itemMeta = this._ITEM_NAMES__CLASSIC[m[1].toLowerCase()];
			return `{@item ${m[1]}|${itemMeta.source}}`;
		});
	}
}

export class TableTag {
	static tryRun (it) {
		return WALKER_CONVERTER.walk(
			it,
			{
				string: (str) => {
					const ptrStack = {_: ""};
					TaggerUtils.walkerStringHandler(
						["@table"],
						ptrStack,
						0,
						0,
						str,
						{
							fnTag: this._fnTag.bind(this),
						},
					);
					return ptrStack._;
				},
			},
		);
	}

	static _fnTag (strMod) {
		return strMod
			.replace(/Wild Magic Surge table/g, `{@table Wild Magic Surge|PHB} table`)
		;
	}
}

export class TrapTag extends ConverterTaggerInitializable {
	static _RE_BASIC_XDMG = null;
	static _RE_BASIC_XDMG_LOWER = null;
	static _RE_TRAP_SEE = /\b(?<name>Fire-Breathing Statue|Sphere of Annihilation|Collapsing Roof|Falling Net|Pits|Poison Darts|Poison Needle|Rolling Sphere)(?<suffix> \(see)/gi;

	static async _pInit () {
		const trapData = await DataLoader.pCacheAndGetAllSite("trap");

		const coreTraps = [...trapData]
			.filter(ent => ent.source === Parser.SRC_XDMG);

		this._RE_BASIC_XDMG = new RegExp(`\\b(?<name>${(coreTraps.map(ent => ent.name).join("|"))})\\b`, "g");
		this._RE_BASIC_XDMG_LOWER = new RegExp(`\\b(?<name>${(coreTraps.map(ent => ent.name.toLowerCase()).join("|"))})\\b`, "g");
	}

	/**
	 * @param ent
	 * @param {"classic" | "one" | null} styleHint
	 */
	static _tryRun (ent, {styleHint = null} = {}) {
		styleHint ||= VetoolsConfig.get("styleSwitcher", "style");

		return WALKER_CONVERTER.walk(
			ent,
			{
				string: (str) => {
					const ptrStack = {_: ""};

					if (styleHint === SITE_STYLE__ONE) {
						TaggerUtils.walkerStringHandler(
							["@trap"],
							ptrStack,
							0,
							0,
							str,
							{
								fnTag: this._fnTag_one.bind(this),
							},
						);

						str = ptrStack._;
						ptrStack._ = "";
					}

					TaggerUtils.walkerStringHandler(
						["@trap"],
						ptrStack,
						0,
						0,
						str,
						{
							fnTag: this._fnTag_classic.bind(this),
						},
					);
					return ptrStack._;
				},
			},
		);
	}

	static _fnTag_one (strMod) {
		return strMod
			.replace(this._RE_BASIC_XDMG, (...m) => `{@trap ${m.at(-1).name}|${Parser.SRC_XDMG}}`)
			.replace(this._RE_BASIC_XDMG_LOWER, (...m) => `{@trap ${m.at(-1).name}|${Parser.SRC_XDMG}}`)
		;
	}

	static _fnTag_classic (strMod) {
		return strMod
			.replace(this._RE_TRAP_SEE, (...m) => {
				const {name, suffix} = m.at(-1);
				return `{@trap ${name}}${suffix}`;
			})
		;
	}

	static _tryRunStrictCapsWords (ent, {styleHint = null} = {}) {
		if (styleHint === SITE_STYLE__CLASSIC) return ent;

		return WALKER_CONVERTER.walk(
			ent,
			{
				string: (str) => {
					const ptrStack = {_: ""};

					TaggerUtils.walkerStringHandlerStrictCapsWords(
						["@trap"],
						ptrStack,
						str,
						{
							fnTag: strMod => this._fnTagStrict_one(strMod),
						},
					);

					return ptrStack._;
				},
			},
		);
	}

	static _fnTagStrict_one (strMod) {
		return strMod
			.replace(this._RE_BASIC_XDMG, (...m) => `{@trap ${m.at(-1).name}|${Parser.SRC_XDMG}}`)
		;
	}
}

export class HazardTag extends ConverterTaggerInitializable {
	static _RE_BASIC_XPHB = null;
	static _RE_HAZARD_SEE = /\b(?<name>High Altitude|Brown Mold|Green Slime|Webs|Yellow Mold|Extreme Cold|Extreme Heat|Heavy Precipitation|Strong Wind|Desecrated Ground|Frigid Water|Quicksand|Razorvine|Slippery Ice|Thin Ice)(?<suffix> \(see)/gi;

	static async _pInit () {
		const hazardData = await DataLoader.pCacheAndGetAllSite("hazard");

		const coreHazards = [...hazardData]
			.filter(ent => ent.source === Parser.SRC_XPHB);

		this._RE_BASIC_XPHB = new RegExp(`\\b(?<name>${(coreHazards.map(ent => ent.name).join("|"))})\\b`, "g");
	}

	/**
	 * @param ent
	 * @param {"classic" | "one" | null} styleHint
	 */
	static _tryRun (ent, {styleHint = null} = {}) {
		styleHint ||= VetoolsConfig.get("styleSwitcher", "style");

		return WALKER_CONVERTER.walk(
			ent,
			{
				string: (str) => {
					const ptrStack = {_: ""};

					if (styleHint === SITE_STYLE__ONE) {
						TaggerUtils.walkerStringHandler(
							["@hazard"],
							ptrStack,
							0,
							0,
							str,
							{
								fnTag: this._fnTag_one.bind(this),
							},
						);

						str = ptrStack._;
						ptrStack._ = "";
					}

					TaggerUtils.walkerStringHandler(
						["@hazard"],
						ptrStack,
						0,
						0,
						str,
						{
							fnTag: this._fnTag_classic.bind(this),
						},
					);

					return ptrStack._;
				},
			},
		);
	}

	static _fnTag_one (strMod) {
		return strMod
			.replace(this._RE_BASIC_XPHB, (...m) => `{@hazard ${m.at(-1).name}|${Parser.SRC_XPHB}}`)
		;
	}

	static _fnTag_classic (strMod) {
		return strMod
			.replace(this._RE_HAZARD_SEE, (...m) => {
				const {name, suffix} = m.at(-1);
				return `{@hazard ${name}}${suffix}`;
			})
		;
	}

	static _tryRunStrictCapsWords (ent, {styleHint = null} = {}) {
		if (styleHint === SITE_STYLE__CLASSIC) return ent;

		return WALKER_CONVERTER.walk(
			ent,
			{
				string: (str) => {
					const ptrStack = {_: ""};

					TaggerUtils.walkerStringHandlerStrictCapsWords(
						["@hazard"],
						ptrStack,
						str,
						{
							fnTag: strMod => this._fnTagStrict_one(strMod),
						},
					);

					return ptrStack._
						.replace(/(?<prefix>\bstarts )burning\b/g, (...m) => {
							return `${m.at(-1).prefix}{@hazard burning|XPHB}`;
						});
				},
			},
		);
	}

	static _fnTagStrict_one (strMod) {
		return strMod
			.replace(this._RE_BASIC_XPHB, (...m) => `{@hazard ${m.at(-1).name}|${Parser.SRC_XPHB}}`)
		;
	}
}

export class CreatureTag extends ConverterTaggerInitializable {
	/**
	 * Dynamically create a walker which can be re-used.
	 */
	static getFnTryRunSpecific (creaturesToTag) {
		if (!creaturesToTag?.length) return null;

		// region Create a regular expression per source
		const bySource = {};
		creaturesToTag.forEach(({name, source}) => {
			(bySource[source] = bySource[source] || []).push(name);
		});
		const res = Object.entries(bySource)
			.mergeMap(([source, names]) => {
				const re = new RegExp(`\\b(${names.map(RegExp.escape).join("|")})\\b`, "gi");
				return {[source]: re};
			});
		// endregion

		const fnTag = strMod => {
			Object.entries(res)
				.forEach(([source, re]) => {
					strMod = strMod.replace(re, (...m) => `{@creature ${m[0]}${source !== Parser.SRC_MM ? `|${source}` : ""}}`);
				});
			return strMod;
		};

		return (it) => {
			return WALKER_CONVERTER.walk(
				it,
				{
					string: (str) => {
						const ptrStack = {_: ""};
						TaggerUtils.walkerStringHandler(
							["@creature"],
							ptrStack,
							0,
							0,
							str,
							{
								fnTag,
							},
						);
						return ptrStack._;
					},
				},
			);
		};
	}

	/* -------------------------------------------- */

	static _WALKER = MiscUtil.getWalker({
		keyBlocklist: new Set([
			...WALKER_CONVERTER_KEY_BLOCKLIST,
		]),
	});

	static _LOOKUP_CLASSIC = null;
	static _LOOKUP_CLASSIC_PLURAL = null;

	static _LOOKUP_ONE = null;
	static _LOOKUP_ONE_PLURAL = null;

	static _RE_CLASSIC = null;
	static _RE_CLASSIC_PLURAL = null;
	static _RE_ONE = null;
	static _RE_ONE_PLURAL = null;

	static async _pInit () {
		const creatures = await DataLoader.pCacheAndGetAllSite(UrlUtil.PG_BESTIARY);

		this._LOOKUP_CLASSIC = {};
		this._LOOKUP_CLASSIC_PLURAL = {};
		this._LOOKUP_ONE = {};
		this._LOOKUP_ONE_PLURAL = {};

		creatures
			.forEach(
				function (mon) {
					const {lookup, lookupPlural} = this[Number(SourceUtil.isClassicSource(SourceUtil.getEntitySource(mon)))];

					lookup[mon.name.toLowerCase()] = mon.source;
					lookupPlural[mon.name.toPlural().toLowerCase()] = `${mon.name}|${mon.source}`;
				},
				[
					{lookup: this._LOOKUP_ONE, lookupPlural: this._LOOKUP_ONE_PLURAL},
					{lookup: this._LOOKUP_CLASSIC, lookupPlural: this._LOOKUP_CLASSIC_PLURAL},
				],
			);

		// (Note `_CLASSIC` versions not initialized, as unused)
		this._RE_ONE = new RegExp(`^(${Object.keys(this._LOOKUP_ONE).map(RegExp.escape).join("|")})$`, "gi");
		this._RE_ONE_PLURAL = new RegExp(`^(${Object.keys(this._LOOKUP_ONE_PLURAL).map(RegExp.escape).join("|")})$`, "gi");
	}

	/* -------------------------------------------- */

	/**
	 * @param ent
	 * @param {"classic" | "one" | null} styleHint
	 */
	static _tryRun (ent, {styleHint = null} = {}) {
		styleHint ||= VetoolsConfig.get("styleSwitcher", "style");

		// No-op
		return ent;
	}

	/* -------------------------------------------- */

	static _tryRunStrictCapsWords (ent) {
		return WALKER_CONVERTER.walk(
			ent,
			{
				string: (str) => {
					const ptrStack = {_: ""};
					TaggerUtils.walkerStringHandlerStrictCapsWords(
						["@creature"],
						ptrStack,
						str,
						{
							fnTag: (strMod) => this._fnTagStrict({strMod}),
						},
					);
					return ptrStack._;
				},
			},
		);
	}

	static _fnTagStrict ({strMod}) {
		return strMod
			.replace(this._RE_ONE, (...m) => {
				const source = this._LOOKUP_ONE[m[1].toLowerCase()];
				return `{@creature ${m[1]}|${source}}`;
			})
			.replace(this._RE_ONE_PLURAL, (...m) => {
				const uid = this._LOOKUP_ONE_PLURAL[m[1].toLowerCase()];
				return `{@creature ${uid}|${m[1]}}`;
			});
	}
}

export class ChanceTag {
	static tryRun (it) {
		return WALKER_CONVERTER.walk(
			it,
			{
				string: (str) => {
					const ptrStack = {_: ""};
					TaggerUtils.walkerStringHandler(
						["@chance"],
						ptrStack,
						0,
						0,
						str,
						{
							fnTag: this._fnTag.bind(this),
						},
					);
					return ptrStack._;
				},
			},
		);
	}

	static _fnTag (strMod) {
		return strMod
			.replace(/\b(?<pct>\d+)(?: percent)(?<suffix> chance)/g, (...m) => `{@chance ${m.at(-1).pct}}${m.at(-1).suffix}`)
		;
	}
}

export class QuickrefTag {
	static tryRun (ent, {styleHint = null} = {}) {
		// Avoid tagging; we expect these to be tagged as core rules
		if (styleHint === SITE_STYLE__ONE) return ent;

		return WALKER_CONVERTER.walk(
			ent,
			{
				string: (str) => {
					const ptrStack = {_: ""};
					TaggerUtils.walkerStringHandler(
						["@quickref"],
						ptrStack,
						0,
						0,
						str,
						{
							fnTag: this._fnTag.bind(this),
						},
					);
					return ptrStack._;
				},
			},
		);
	}

	static _fnTag (strMod) {
		return strMod
			.replace(QuickrefTag._RE_BASIC, (...m) => `{@quickref ${QuickrefTag._LOOKUP_BASIC[m[0].toLowerCase()]}}`)
			.replace(QuickrefTag._RE_VISION, (...m) => `{@quickref ${QuickrefTag._LOOKUP_VISION[m[0].toLowerCase()]}||${m[0]}}`)
			.replace(QuickrefTag._RE_COVER, (...m) => `{@quickref ${QuickrefTag._LOOKUP_COVER[m[0].toLowerCase()]}||${m[0]}}`)
		;
	}
}
QuickrefTag._RE_BASIC = /\b([Dd]ifficult [Tt]errain|Vision and Light)\b/g;
QuickrefTag._RE_VISION = /\b(dim light|bright light|lightly obscured|heavily obscured)\b/gi;
QuickrefTag._RE_COVER = /\b(half cover|three-quarters cover|total cover)\b/gi;
QuickrefTag._LOOKUP_BASIC = {
	"difficult terrain": "difficult terrain||3",
	"vision and light": "Vision and Light||2",
};
QuickrefTag._LOOKUP_VISION = {
	"bright light": "Vision and Light||2",
	"dim light": "Vision and Light||2",
	"lightly obscured": "Vision and Light||2",
	"heavily obscured": "Vision and Light||2",
};
QuickrefTag._LOOKUP_COVER = {
	"half cover": "Cover||3",
	"three-quarters cover": "Cover||3",
	"total cover": "Cover||3",
};

export class CoreRuleTag extends ConverterTaggerInitializable {
	static _RE_BASIC_XPHB = null;
	static _BLOCKLIST_XPHB = new Set([
		"Target",
		"Monster",
		"Weapon",
		"Spell",
		"Illusions",
	]);
	static _ALIASES_XPHB = {
		"Proficiency Bonus": "Proficiency",
		"Half Cover": "Cover",
		"Three-Quarters Cover": "Cover",
		"Total Cover": "Cover",
		"Short": "Short Rest",
		"Hit Point Die": "Hit Point Dice",
		"Death Saving Throws": "Death Saving Throw",
		"D20 Tests": "D20 Test",
	};
	static _LOOKUP_XPHB = {};

	static async _pInit () {
		const variantruleData = await DataUtil.variantrule.loadJSON();

		const coreRules = [...variantruleData.variantrule]
			.filter(rule => SourceUtil.getEntitySource(rule) === Parser.SRC_XPHB && rule.ruleType === "C" && !this._BLOCKLIST_XPHB.has(rule.name));

		coreRules
			.forEach(rule => {
				this._LOOKUP_XPHB[rule.name] = rule;
			});
		coreRules
			.forEach(rule => {
				const nameNoSquareBrackets = rule.name.replace(/ \[[^\]]+\]$/, "").trim();
				const nameNoPlural = rule.name.replace(/s$/, "").trim();

				this._LOOKUP_XPHB[nameNoSquareBrackets] ||= rule;
				this._LOOKUP_XPHB[nameNoPlural] ||= rule;
			});
		Object.entries(this._ALIASES_XPHB)
			.forEach(([alias, name]) => {
				this._LOOKUP_XPHB[alias] = this._LOOKUP_XPHB[name];
			});

		this._RE_BASIC_XPHB = TaggerUtils.getNameRegex(Object.keys(this._LOOKUP_XPHB), {flags: "g"});
	}

	static _tryRun (it, {styleHint = null} = {}) {
		if (styleHint === SITE_STYLE__CLASSIC) return it;

		return WALKER_CONVERTER.walk(
			it,
			{
				string: (str) => {
					const ptrStack = {_: ""};
					TaggerUtils.walkerStringHandler(
						["@variantrule"],
						ptrStack,
						0,
						0,
						str,
						{
							fnTag: this._fnTag.bind(this),
						},
					);
					return ptrStack._;
				},
			},
		);
	}

	static _fnTag (strMod, context) {
		return strMod
			.replace(this._RE_BASIC_XPHB, (...m) => {
				const {name} = m.at(-1);
				const ixStart = context.ixStart + m.at(-3);
				const ptPrecedes = context.str.slice(0, ixStart);
				const ptFollows = context.str.slice(ixStart + name.length);

				if (name === "Short" && !/^ or Long Rest\b/.test(Renderer.stripTags(ptFollows))) return m[0];
				if (name === "Action" && /\bLegendary $/.test(ptPrecedes)) return m[0];
				if (name === "Flying" && /^ Sword\b/.test(ptFollows)) return m[0];

				const rule = this._LOOKUP_XPHB[name];
				if (name === rule.name) return `{@variantrule ${name}|${Parser.SRC_XPHB}}`;
				return `{@variantrule ${rule.name}|${Parser.SRC_XPHB}|${name}}`;
			})
		;
	}

	static _tryRunStrictCapsWords (ent, {styleHint = null} = {}) {
		if (styleHint === SITE_STYLE__CLASSIC) return ent;

		return WALKER_CONVERTER.walk(
			ent,
			{
				string: (str) => {
					const ptrStack = {_: ""};
					TaggerUtils.walkerStringHandlerStrictCapsWords(
						["@variantrule"],
						ptrStack,
						str,
						{
							fnTag: (strMod, context) => this._fnTagStrict_one(strMod, context),
						},
					);
					return ptrStack._;
				},
			},
		);
	}

	static _fnTagStrict_one (strMod, context) {
		return this._fnTag(strMod, context);
	}
}

export class FeatTag extends ConverterTaggerInitializable {
	static _FEAT_LOOKUP = [];

	static async _pInit () {
		const featData = await DataUtil.feat.loadJSON();
		const [featsNonStandard, feats] = [...featData.feat]
			.sort((a, b) => SortUtil.ascSortDateString(Parser.sourceJsonToDate(a.source), Parser.sourceJsonToDate(b.source)) || SortUtil.ascSortLower(a.name, b.name) || SortUtil.ascSortLower(a.source, b.source))
			.segregate(feat => SourceUtil.isNonstandardSource(feat.source));
		this._FEAT_LOOKUP = [
			...feats,
			...featsNonStandard,
		]
			.map(feat => ({searchName: feat.name.toLowerCase(), feat}));
	}

	static _tryRun (it) {
		return WALKER_CONVERTER.walk(
			it,
			{
				string: (str) => {
					const ptrStack = {_: ""};
					TaggerUtils.walkerStringHandler(
						["@feat"],
						ptrStack,
						0,
						0,
						str,
						{
							fnTag: this._fnTag.bind(this),
						},
					);
					return ptrStack._;
				},
			},
		);
	}

	static _fnTag (strMod) {
		return strMod
			.replace(/(?<pre>\bgain the )(?<name>.*)(?<post> feat\b)/, (...m) => {
				const {pre, post, name} = m.at(-1);
				const feat = this._getFeat(name);
				if (!feat) return m[0];
				const uid = DataUtil.proxy.getUid("feat", feat, {isMaintainCase: true});
				const [uidName, ...uidRest] = uid.split("|");

				// Tag display name not expected
				if (name.toLowerCase() !== uidName.toLowerCase()) throw new Error(`Unimplemented!`);

				const uidFinal = [
					name,
					...uidRest,
				]
					.join("|");
				return `${pre}{@feat ${uidFinal}}${post}`;
			})
		;
	}

	static _getFeat (name) {
		const searchName = name.toLowerCase().trim();
		const featMeta = this._FEAT_LOOKUP.find(it => it.searchName === searchName);
		if (!featMeta) return null;
		return featMeta.feat;
	}
}

export class AdventureBookTag extends ConverterTaggerInitializable {
	static _ADVENTURE_RES = [];
	static _BOOK_RES = [];

	static async _pInit () {
		for (const meta of [
			{
				propRes: "_ADVENTURE_RES",
				propData: "adventure",
				tag: "adventure",
			},
			{
				propRes: "_BOOK_RES",
				propData: "book",
				tag: "book",
			},
		]) {
			const contents = await DataUtil[meta.propData].loadJSON();

			this[meta.propRes] = contents[meta.propData]
				.map(({name, id}) => {
					const re = new RegExp(`\\b${RegExp.escape(name)}\\b`, "g");
					return str => str.replace(re, (...m) => `{@${meta.tag} ${m[0]}|${id}}`);
				});
		}
	}

	static _tryRun (it) {
		return WALKER_CONVERTER.walk(
			it,
			{
				string: (str) => {
					const ptrStack = {_: ""};
					TaggerUtils.walkerStringHandler(
						["@adventure", "@book"],
						ptrStack,
						0,
						0,
						str,
						{
							fnTag: this._fnTag.bind(this),
						},
					);
					return ptrStack._;
				},
			},
		);
	}

	static _fnTag (strMod) {
		for (const arr of [this._ADVENTURE_RES, this._BOOK_RES]) {
			strMod = arr.reduce((str, fn) => fn(str), strMod);
		}
		return strMod;
	}
}
