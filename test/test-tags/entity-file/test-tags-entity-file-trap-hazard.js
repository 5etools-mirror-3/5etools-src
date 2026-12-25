import {EntityFileHandlerBase} from "./test-tags-entity-file-base.js";

export class EntityFileHandlerTrapHazard extends EntityFileHandlerBase {
	_props = ["trap", "hazard"];

	async _pDoTestEntity ({filePath, ent, prop}) {
		this._testReprintedAs(filePath, ent, prop);
	}
}
