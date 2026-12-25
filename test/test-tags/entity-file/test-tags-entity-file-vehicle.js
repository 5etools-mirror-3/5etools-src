import {EntityFileHandlerBase} from "./test-tags-entity-file-base.js";

export class EntityFileHandlerVehicle extends EntityFileHandlerBase {
	_props = ["vehicle", "vehicleUpgrade"];

	async _pDoTestEntity ({filePath, ent, prop}) {
		this._testReprintedAs(filePath, ent, Parser.getPropTag(prop));
	}
}
