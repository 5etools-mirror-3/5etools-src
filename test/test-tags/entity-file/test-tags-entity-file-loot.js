import {EntityFileHandlerBase} from "./test-tags-entity-file-base.js";

export class EntityFileHandlerLoot extends EntityFileHandlerBase {
	_props = ["magicItems", "gems", "artObjects"];

	_handleItemReference ({filePath, itmRef}) {
		const toCheck = DataUtil.proxy.unpackUid("item", itmRef, "item");
		const url = `${Renderer.tag.getPage("item")}#${UrlUtil.encodeForHash([toCheck.name, toCheck.source])}`.toLowerCase().trim();
		if (!this._tagTestUrlLookup.hasUrl(url)) this._addMessage(`Missing link: ${JSON.stringify(itmRef)} in file "${filePath}" (evaluates to "${url}")\n${this._tagTestUrlLookup.getLogPtSimilarUrls({url})}`);
	}

	_pDoTestEntity_magicItems ({filePath, ent, prop}) {
		if (!ent.table) return;

		ent.table
			.forEach(row => {
				if (row.choose) {
					if (row.choose.fromGeneric) {
						row.choose.fromGeneric.forEach(itmRef => this._handleItemReference({filePath, itmRef}));
					}

					if (row.choose.fromGroup) {
						row.choose.fromGroup.forEach(itmRef => this._handleItemReference({filePath, itmRef}));
					}

					if (row.choose.fromItems) {
						row.choose.fromItems.forEach(itmRef => this._handleItemReference({filePath, itmRef}));
					}
				}
			});
	}

	_pDoTestEntity_gems ({filePath, ent, prop}) {
		this._testReprintedAs(filePath, ent, prop);
	}

	_pDoTestEntity_artObjects ({filePath, ent, prop}) {
		this._testReprintedAs(filePath, ent, prop);
	}

	async _pDoTestEntity ({filePath, ent, prop}) {
		switch (prop) {
			case "magicItems": return this._pDoTestEntity_magicItems({filePath, ent, prop});
			case "gems": return this._pDoTestEntity_gems({filePath, ent, prop});
			case "artObjects": return this._pDoTestEntity_artObjects({filePath, ent, prop});
			default: throw new Error(`Unhandled prop "${prop}"!`);
		}
	}
}
