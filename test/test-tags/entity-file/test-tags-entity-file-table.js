import {EntityFileHandlerBase} from "./test-tags-entity-file-base.js";

export class EntityFileHandlerTable extends EntityFileHandlerBase {
	_props = ["table", "tableGroup"];

	async _pDoTestEntity ({filePath, ent}) {
		this._testReprintedAs(filePath, ent, "table");
	}
}
