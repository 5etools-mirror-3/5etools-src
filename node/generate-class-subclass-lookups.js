import fs from "fs";
import "../js/parser.js";
import "../js/utils.js";
import "../js/render.js";
import "../js/hist.js";
import * as ut from "./util.js";

ut.patchLoadJson();

const data = await DataUtil.class.loadRawJSON();
const classLookup = {};
(data.class || []).forEach(cls => {
	if (!cls.isReprinted && !cls.reprintedAs?.length) return;
	MiscUtil.set(
		classLookup,
		cls.source.toLowerCase(),
		cls.name.toLowerCase(),
		{
			isReprinted: cls.isReprinted,
			reprintedAs: cls.reprintedAs,
		},
	);
});
fs.writeFileSync("./data/generated/gendata-class-lookup.json", CleanUtil.getCleanJson(classLookup, {isMinify: true}));

const subclassLookup = {};
(data.subclass || []).forEach(sc => {
	MiscUtil.set(
		subclassLookup,
		sc.classSource.toLowerCase(),
		sc.className.toLowerCase(),
		sc.source.toLowerCase(),
		sc.shortName.toLowerCase(),
		{
			name: sc.name,
			isReprinted: sc.isReprinted,
			reprintedAs: sc.reprintedAs,
		},
	);
});
fs.writeFileSync("./data/generated/gendata-subclass-lookup.json", CleanUtil.getCleanJson(subclassLookup, {isMinify: true}));

ut.unpatchLoadJson();
console.log("Regenerated class and subclass lookups.");
