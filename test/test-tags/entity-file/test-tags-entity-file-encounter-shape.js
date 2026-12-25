import {EntityFileHandlerBase} from "./test-tags-entity-file-base.js";

export class EntityFileHandlerEncounterShape extends EntityFileHandlerBase {
	_props = ["encounterShape"];

	async _pDoTestEntity ({filePath, ent, prop}) {
		this._testReprintedAs(filePath, ent, prop);
	}
}
