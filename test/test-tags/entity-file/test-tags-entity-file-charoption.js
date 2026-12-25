import {EntityFileHandlerBase} from "./test-tags-entity-file-base.js";

export class EntityFileHandlerCharoption extends EntityFileHandlerBase {
	_props = ["charoption"];

	async _pDoTestEntity ({filePath, ent, prop}) {
		this._testReprintedAs(filePath, ent, prop);
	}
}
