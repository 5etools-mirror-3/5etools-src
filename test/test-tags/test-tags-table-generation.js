import {DataTesterBase} from "5etools-utils";
import {getMissingUidLinkMessages} from "./test-tags-utils.js";

export class GenTablesCheck extends DataTesterBase {
	constructor ({tagTestUrlLookup}) {
		super();
		this._tagTestUrlLookup = tagTestUrlLookup;
	}

	registerParsedPrimitiveHandlers (parsedJsonChecker) {
		parsedJsonChecker.addPrimitiveHandler("object", this._checkTable.bind(this));
	}

	_checkTable (obj, {filePath}) {
		if (obj.type !== "table" && obj.type !== "tableGroup") return;

		const reprintedAs = obj.data?.genTables?.reprintedAs;
		if (!reprintedAs) return;

		getMissingUidLinkMessages({
			file: filePath,
			refs: reprintedAs,
			prop: "reprintedAs",
			tag: "table",
			tagTestUrlLookup: this._tagTestUrlLookup,
		})
			.forEach(msg => this._addMessage(msg));
	}
}
