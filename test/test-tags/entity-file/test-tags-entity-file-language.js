import {EntityFileHandlerBase} from "./test-tags-entity-file-base.js";

export class EntityFileHandlerLanguage extends EntityFileHandlerBase {
	_props = ["language"];

	async _pDoTestEntity ({filePath, ent, prop}) {
		this._testReprintedAs(filePath, ent, prop);
	}
}
