export const WALKER_CONVERTER_KEY_BLOCKLIST = new Set([
	...MiscUtil.GENERIC_WALKER_ENTRIES_KEY_BLOCKLIST,
	"heightMod",
	"weightMod",
	"traitTags",
	"replace",
	"toolProficiencies",
	"overwrite",
	"conditionImmune",
	"classFeatures",
	"subclassFeatures",
	"reprintedAs",
	"srd",
	"srd52",
]);

export const WALKER_CONVERTER = MiscUtil.getWalker({
	keyBlocklist: WALKER_CONVERTER_KEY_BLOCKLIST,
});

const _LAST_KEY_ALLOWLIST = new Set([
	"entries",
	"entry",
	"items",
	"entriesHigherLevel",
	"rows",
	"row",
	"fluff",
]);

export const mutWalkTaggableEntries = (json, {keySet = null, fnTag}) => {
	Object.keys(json)
		.forEach(k => {
			if (WALKER_CONVERTER_KEY_BLOCKLIST.has(k)) return;
			if (keySet != null && !keySet.has(k)) return;

			json[k] = WALKER_CONVERTER.walk(
				{name: json.name, _: json[k]},
				{
					object: (obj, lastKey) => {
						if (lastKey != null && !_LAST_KEY_ALLOWLIST.has(lastKey)) return obj;
						return fnTag(obj);
					},
				},
			)._;
		});
};
