import {OmnisearchBacking} from "./omnisearch-backing.js";
import {PARTNERED_CONTENT_MODE_NONE, PARTNERED_CONTENT_MODE_TEXT, PARTNERED_CONTENT_MODE_TOOLTIP, PARTNERED_CONTENT_MODES} from "./omnisearch-consts.js";

export class OmnisearchUtilsUi {
	static _isFauxPage (resultDoc) {
		return !!resultDoc.hx;
	}

	static getResultHref (resultDoc) {
		const isFauxPage = this._isFauxPage(resultDoc);
		if (isFauxPage) return null;
		return resultDoc.c === Parser.CAT_ID_PAGE ? resultDoc.u : `${Renderer.get().baseUrl}${UrlUtil.categoryToPage(resultDoc.c)}#${resultDoc.uh || resultDoc.u}`;
	}

	static getResultLink (resultDoc) {
		const isFauxPage = this._isFauxPage(resultDoc);

		if (isFauxPage) return ee`<span tabindex="0" ${resultDoc.h ? this._getResultLink_getHoverString(resultDoc.c, resultDoc.u, resultDoc.s, {isFauxPage}) : ""} class="omni__lnk-name ve-help">${resultDoc.cf}: ${resultDoc.n}</span>`;

		const href = this.getResultHref(resultDoc);
		return ee`<a href="${href}" ${resultDoc.h ? this._getResultLink_getHoverString(resultDoc.c, resultDoc.u, resultDoc.s, {isFauxPage}) : ""} class="omni__lnk-name">${resultDoc.cf}: ${resultDoc.n}</a>`;
	}

	static _getResultLink_getHoverString (category, url, src, {isFauxPage = false} = {}) {
		return Renderer.hover.getHoverElementAttributes({
			page: UrlUtil.categoryToHoverPage(category),
			source: src,
			hash: url,
			isFauxPage,
		});
	}

	/* -------------------------------------------- */

	static bindBtnCyclePartneredMode ({btn, omnisearchState, fnDoSearch}) {
		btn
			.onn("click", () => {
				omnisearchState.setPartneredMode(PARTNERED_CONTENT_MODES.getNext(omnisearchState.getPartneredMode()));
			})
			.onn("contextmenu", evt => {
				evt.preventDefault();
				omnisearchState.setPartneredMode(PARTNERED_CONTENT_MODES.getPrevious(omnisearchState.getPartneredMode()));
			});

		omnisearchState.addHookPartnered((val) => {
			btn
				.tooltip(PARTNERED_CONTENT_MODE_TOOLTIP[omnisearchState.getPartneredMode()] || "")
				.txt(PARTNERED_CONTENT_MODE_TEXT[omnisearchState.getPartneredMode()])
				.toggleClass("ve-active", omnisearchState.getPartneredMode() !== PARTNERED_CONTENT_MODE_NONE);
			if (val != null) fnDoSearch().then(null);
		})();
	}

	/* -------------------------------------------- */

	static addScrollTopFloat () {
		// "To top" button
		const btnToTop = ee`<button class="ve-btn ve-btn-sm ve-btn-default" title="Ke Atas"><span class="glyphicon glyphicon-arrow-up"></span></button>`
			.onn("click", () => MiscUtil.scrollPageTop());

		const wrpTop = ee`<div class="bk__to-top no-print">
			${btnToTop}
		</div>`.appendTo(document.body);

		e_({ele: window})
			.onn("scroll", () => {
				wrpTop.toggleClass("bk__to-top--scrolled", window.scrollY > 50);
			});

		return wrpTop;
	}

	/* -------------------------------------------- */

	static doShowHelp ({isIncludeHotkeys = false} = {}) {
		const {eleModalInner} = UiUtil.getShowModal({
			title: "Bantuan Pencarian",
			isMinHeight0: true,
			isUncappedHeight: true,
			isMaxWidth640p: true,
		});

		const ptCategoriesShort = Object.entries(OmnisearchBacking.getCategoryAliasesShort())
			.sort(([shortA], [shortB]) => SortUtil.ascSortLower(shortA, shortB))
			.map(([short, longs]) => {
				return `<li class="ve-flex">
					<span class="ve-inline-block ve-min-w-60p ve-text-right"><code>in:${short}</code></span>
					<span class="ve-mx-2">&rarr;</span>
					<span class="ve-flex-wrap">${longs.map(long => `<code>in:${long.toLowerCase()}</code>`).join("/")}</span>
				</li>`;
			})
			.join("");

		eleModalInner.appends(`
			<p>Gunakan sintaks berikut untuk menyaring hasil pencarian.</p>
			<ul>
				<li><code>source:&lt;abbreviation&gt;</code> dengan <code>&lt;abbreviation&gt;</code> berupa singkatan sumber, misalnya &quot;PHB&quot; atau &quot;MM&quot;.</li>
				<li><code>page:&lt;number&gt;</code> atau <code>page:&lt;rangeStart&gt;-&lt;rangeEnd&gt;</code></li>
				<li>
					<code>in:&lt;category&gt;</code> dengan <code>&lt;category&gt;</code> berupa kategori seperti &quot;spell&quot;, &quot;item&quot;, atau &quot;bestiary&quot;.
					<br>
					Kamu juga bisa memakai singkatan kategori berikut.
				</li>
				<ul>
					${ptCategoriesShort}
				</ul>
			</ul>
			${this._doShowHelp_getPtHotkeys({isIncludeHotkeys})}
			<p>Awali nilai dengan <code>!</code> untuk mengecualikannya, misalnya <code>in:!bestiary</code> atau <code>page:!1-100</code>.</p>
		`);
	}

	static _doShowHelp_getPtHotkeys ({isIncludeHotkeys}) {
		if (!isIncludeHotkeys) return ``;

		const keysInput = [
			{keys: ["↵"], description: `Buka hasil pertama`},
			{keys: ["CTRL", "↵"], description: `<span>${Renderer.get().render(`Lihat hasil di halaman {@5etools pencarian|search.html}`)}</span>`},
			{keys: ["↓"], description: `Pilih hasil pertama`},
			{keys: ["PgUp"], description: `Buka halaman hasil sebelumnya`},
			{keys: ["PgDn"], description: `Buka halaman hasil berikutnya`},
		];

		const keysResults = [
			{keys: ["↑"], description: `Pilih hasil sebelumnya`},
			{keys: ["↓"], description: `Pilih hasil berikutnya`},
			{keys: ["←"], description: `Buka halaman hasil sebelumnya`},
			{keys: ["→"], description: `Buka halaman hasil berikutnya`},
			{keys: ["PgUp"], description: `Buka halaman hasil sebelumnya`},
			{keys: ["PgDn"], description: `Buka halaman hasil berikutnya`},
			{keys: ["Home"], description: `Buka halaman hasil pertama`},
			{keys: ["End"], description: `Buka halaman hasil terakhir`},
		];

		const getPtKeys = keys => {
			return keys
				.map(({keys, description}) => {
					return `<div class="ve-flex">
					<span class="ve-inline-block ve-min-w-60p ve-text-right">${keys.map(it => `<kbd>${it}</kbd>`).join("+")}</span>
					<span class="ve-mx-2">&rarr;</span>
					<span class="ve-flex-wrap">${description}</span>
				</div>`;
				})
				.join("");
		};

		return `<hr class="ve-hr-2">
		<div class="ve-mb-1">Pintasan papan ketik</div>
		<div class="ve-ml-2 ve-mb-1"><i>Saat kursor berada di kolom pencarian</i></div>
		<div class="ve-pl-80p ve-mb-2">${getPtKeys(keysInput)}</div>
		<div class="ve-ml-2 ve-mb-1"><i>Saat tautan hasil dipilih</i></div>
		<div class="ve-pl-80p ve-mb-2">${getPtKeys(keysResults)}</div>`;
	}
}
