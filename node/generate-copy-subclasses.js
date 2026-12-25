import {Command} from "commander";
import {writeJsonSync} from "5etools-utils/lib/UtilFs.js";
import {getCliJsonFiles, mutCommanderJsonFileOptions} from "./util-commander.js";
import * as ut from "./util.js";
import "../js/parser.js";
import "../js/utils.js";
import "../js/render.js";
import "../js/hist.js";
import {PropOrder} from "../js/utils-proporder.js";

class SubclassCopyGenerator {
	constructor ({data, classIndex}) {
		this._classIndex = classIndex;

		this._classLookup = Object.fromEntries(
			(data.class || [])
				.map(cls => [DataUtil.generic.getUid(cls), cls]),
		);

		this._subclassLookup = (data.subclass || [])
			.reduce(
				(accum, sc) => {
					MiscUtil.set(accum, DataUtil.generic.getUid({name: sc.className, source: sc.classSource}), DataUtil.subclass.getUid(sc), sc);
					return accum;
				},
				{},
			);
	}

	/* -------------------------------------------- */

	_mutGenerate_mutDependencies ({json, sc}) {
		if (
			(json.subclass || [])
				.some(scOther => DataUtil.subclass.getUid(scOther) === DataUtil.subclass.getUid(sc))
		) {
			const internalCopies = (json._meta ||= {}).internalCopies ||= [];
			if (!internalCopies.includes("subclass")) internalCopies.push("subclass");

			return;
		}

		const dep = SourceUtil.isSiteSource(sc.source) && this._classIndex[sc.className.toLowerCase()]
			? sc.className.toLowerCase()
			: sc.source;

		const dependencies = ((json._meta ||= {}).dependencies ||= {}).subclass ||= [];
		if (!dependencies.some(depOther => depOther.toLowerCase() === dep.toLowerCase())) dependencies.push(dep);
	}

	mutGenerate (json) {
		const lookupSubclasses = Object.fromEntries(
			(json.subclass || [])
				.map(sc => [DataUtil.subclass.getUid(sc), sc]),
		);

		let cntAdded = 0;
		(json.class || [])
			.forEach(cls => {
				(cls.includeSubclassesFrom || [])
					.forEach(uid => {
						const uidLookup = DataUtil.generic.getUid(DataUtil.generic.unpackUid(uid, "class"));

						if (!this._classLookup[uidLookup]) throw new Error(`Could not find "includeSubclassesFrom" class "${uid}" for "${cls.name}|${cls.source}"!`);

						Object.values(this._subclassLookup[uidLookup] || {})
							.forEach(sc => {
								const cpy = {
									name: sc.name,
									shortName: sc.shortName,
									source: sc.source,
									className: cls.name,
									classSource: cls.source,

									_copy: {
										name: sc.name,
										source: sc.source,
										shortName: sc.shortName,
										className: sc.className,
										classSource: sc.classSource,
									},
								};

								const uidCopy = DataUtil.subclass.getUid(cpy);
								if (lookupSubclasses[uidCopy]) return;

								(json.subclass ||= []).push(cpy);
								lookupSubclasses[uidCopy] = cpy;

								this._mutGenerate_mutDependencies({json, sc});

								cntAdded++;
							});
					});
			});
		return cntAdded;
	}
}

const program = mutCommanderJsonFileOptions({command: new Command()})
	.description(`Populate subclass "_copy"s for classes with "includeSubclassesFrom"`)
	.option("--dry", "If this should be a dry-run")
;

program.parse(process.argv);
const params = program.opts();

async function main () {
	ut.patchLoadJson();

	const jsonFiles = getCliJsonFiles({
		dirs: params.dir,
		files: params.file,
		convertedBy: params.convertedBy,
		author: params.author,
		filter: params.filter,
		fnMutDefaultSelection: () => {
			// Avoid accidentally spam-tagging site files; we expect these to already be complete
			throw new Error(`One of "--file" or "--dir" is required!`);
		},
	});

	const dataSite = await DataUtil.class.loadRawJSON();

	const generator = new SubclassCopyGenerator({
		data: {
			class: [...dataSite.class, ...jsonFiles.flatMap(file => file.getContents().class || [])],
			subclass: [...dataSite.subclass, ...jsonFiles.flatMap(file => file.getContents().subclass || [])],
		},
		classIndex: ut.readJson("data/class/index.json"),
	});

	jsonFiles
		.forEach(jsonFile => {
			const cntAdded = generator.mutGenerate(jsonFile.getContents());

			if (!params.dry) writeJsonSync(jsonFile.getFilePath(), PropOrder.getOrderedRoot(jsonFile.getContents()), {isClean: true});

			console.log(`\t${params.dry ? "Would add" : "Added"} ${cntAdded} subclass "_copy"s to file "${jsonFile.getFilePath()}"`);
		});

	console.log(`Subclass "_copy" generation complete.`);

	ut.unpatchLoadJson();
}

await main();
