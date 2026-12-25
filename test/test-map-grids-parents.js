import "../js/parser.js";
import "../js/utils.js";
import * as ut from "../node/util.js";
import {Command} from "commander";
import {getCliJsonFiles, mutCommanderJsonFileOptions, pInitConsoleOut} from "../node/util-commander.js";

const program = mutCommanderJsonFileOptions({command: new Command()});

program.parse(process.argv);
const params = program.opts();

const getClosestEntryId = stack => {
	const ent = [...stack].reverse().find(ent => ent.id);
	if (!ent) return null;
	return ent.id;
};

const getMapLogName = ({obj, stack}) => {
	const closestEntryId = getClosestEntryId(stack);
	const ptsId = [
		obj.id ? `id "${obj.id}"` : "",
		obj.mapParent?.id ? `parent id "${obj.mapParent.id}"` : "",
		closestEntryId ? `closest entry id "${closestEntryId}"` : "",
	]
		.filter(Boolean)
		.join("; ");

	return `${obj.title ? `"${obj.title}"` : "[Untitled]"}${ptsId ? ` (${ptsId})` : ""}`;
};

const getJoinedWarnings = ({jsonFile, warnings}) => {
	return `in "${jsonFile.getFilePath()}"\n${warnings.map(warning => `\t${warning}`).join("\n")}`;
};

let ixLogGroup = 0;
const logGroup = ({name, lines}) => {
	if (!lines.length) return;
	if (ixLogGroup++) console.log(`\n${"-".repeat(20)}`);

	console.log(`\n=== ${name} ===\n`);
	lines.forEach(wrn => console.warn(wrn));
};

async function main () {
	await pInitConsoleOut();

	console.log(`##### Validating map grids #####`);

	const warningsNoParent = [];
	const warningsNoGrid = [];

	const filesOfficial = [
		{filename: "adventures.json", prop: "adventure", dir: "adventure"},
		{filename: "books.json", prop: "book", dir: "book"},
	]
		.flatMap(({filename, prop, dir}) => ut.readJson(`./data/${filename}`)[prop]
			.map(({id}) => `./data/${dir}/${dir}-${id.toLowerCase()}.json`));

	const jsonFiles = getCliJsonFiles(
		{
			dirs: params.dir,
			files: params.file,
			convertedBy: params.convertedBy,
			author: params.author,
			filter: params.filter,
			fnMutDefaultSelection: ({files}) => {
				files.push(...filesOfficial);
				files.push("./data/fluff-vehicles.json");
			},
		},
	);

	const walker = MiscUtil.getWalker({isNoModification: true, keyBlocklist: MiscUtil.GENERIC_WALKER_ENTRIES_KEY_BLOCKLIST});
	const IMAGE_TYPES_MAP = new Set(["map", "mapPlayer"]);

	jsonFiles
		.forEach(jsonFile => {
			const warningsNoParentFile = [];
			const warningsNoGridFile = [];

			const stack = [];
			walker.walk(
				jsonFile.getContents(),
				{
					object: (obj) => {
						if (obj.type !== "image" || !IMAGE_TYPES_MAP.has(obj.imageType)) return;
						if (obj.data?.foundryImporterMap?.isIgnore) return;

						if (obj.imageType === "mapPlayer" && !obj.mapParent?.id) {
							warningsNoParentFile.push(getMapLogName({obj, stack}));
						}

						if (obj.grid !== undefined) return;

						warningsNoGridFile.push(getMapLogName({obj, stack}));
					},
				},
				null,
				stack,
			);

			if (warningsNoParentFile.length) warningsNoParent.push(`Found "mapPlayer"${warningsNoParentFile.length === 1 ? "" : "s"} with no "mapParent" ${getJoinedWarnings({jsonFile, warnings: warningsNoParentFile})}`);
			if (warningsNoGridFile.length) warningsNoGrid.push(`Found map${warningsNoGridFile.length === 1 ? "" : "s"} with no "grid" ${getJoinedWarnings({jsonFile, warnings: warningsNoGridFile})}`);
		});

	logGroup({name: "Map Parents", lines: warningsNoParent});
	logGroup({name: "Map Grids", lines: warningsNoGrid});

	if (warningsNoParent.length || warningsNoGrid.length) return false;

	return true;
}

const pMain = main();

if (import.meta.main && !(await pMain)) process.exitCode = 1;

export default pMain;
