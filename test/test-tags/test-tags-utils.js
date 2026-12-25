export const WALKER = MiscUtil.getWalker({
	keyBlocklist: MiscUtil.GENERIC_WALKER_ENTRIES_KEY_BLOCKLIST,
	isNoModification: true,
});

export function getMissingUidLinkMessages ({file, refs, prop, tag, tagTestUrlLookup}) {
	return refs
		.map(ref => {
			const refTag = ref.tag ?? tag;
			const refUid = ref.uid ?? ref;

			const url = tagTestUrlLookup.getEncodedProxy(refUid, refTag);

			if (tagTestUrlLookup.hasUrl(url)) return null;

			return `Missing ${prop} link: ${refUid} ${url} in file ${file} (evaluates to "${url}") in "${refTag}"\n${tagTestUrlLookup.getLogPtSimilarUrls({url})}`;
		})
		.filter(Boolean);
}
