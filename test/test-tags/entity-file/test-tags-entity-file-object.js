import {EntityFileHandlerBase} from "./test-tags-entity-file-base.js";

export class EntityFileHandlerObject extends EntityFileHandlerBase {
	_props = ["object"];

	async _pDoTestEntity ({filePath, ent, prop}) {
		this._testReprintedAs(filePath, ent, prop);
	}
}
