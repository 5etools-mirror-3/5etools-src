import {EntityFileHandlerBase} from "./test-tags-entity-file-base.js";

export class EntityFileHandlerBastion extends EntityFileHandlerBase {
	_props = ["facility"];

	async _pDoTestEntity ({filePath, ent, prop}) {
		this._testReprintedAs(filePath, ent, prop);
	}
}
