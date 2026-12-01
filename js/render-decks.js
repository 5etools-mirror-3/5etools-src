"use strict";

class RenderDecks {
	static SETTINGS = {
		cardLayout: new SettingsUtil.EnumSetting({
			type: "enum",
			name: "Card Layout",
			help: `The layout to use when displaying cards in a deck.`,
			defaultVal: "list",
			enumVals: [
				{
					value: "list",
					name: "List",
				},
				{
					value: "grid",
					name: "Grid",
				},
			],
		}),
	};

	static getCardTextHtml ({card, deck = null}) {
		const ptText = Renderer.get()
			.setFirstSection(true)
			.setPartPageExpandCollapseDisabled(true)
			.render({name: card.name, entries: Renderer.card.getFullEntries(card, {backCredit: deck?.back?.credit})}, 1);
		Renderer.get().setPartPageExpandCollapseDisabled(false);
		return ptText;
	}

	static getRenderedDeckMeta (
		ent,
		{
			settingsManager,

			cardStateManager,
		} = {},
	) {
		const fnsCleanup = [];

		const hashDeck = UrlUtil.autoEncodeHash(ent);

		const rowsCards = ent.cards
			.map((card, ixCard) => {
				const ptText = this.getCardTextHtml({card});

				const btnMarkDrawn = veT`<button class="ve-btn ve-btn-default ve-btn-xs" title="Mark Card as Drawn"><i class="fas fa-fw fa-cards"></i></button>`
					.vee.onn("click", async evt => {
						evt.stopPropagation();
						await cardStateManager.pDrawCard(ent, card);
					});

				const btnReplace = veT`<button class="ve-btn ve-btn-default ve-btn-xs" title="Return Card to Deck"><i class="fas fa-arrow-rotate-left"></i></button>`
					.vee.onn("click", async evt => {
						evt.stopPropagation();
						await cardStateManager.pReplaceCard(ent, card);
					});

				const btnViewer = veT`<button class="ve-btn ve-btn-default ve-btn-xs" title="Open Card Viewer"><span class="glyphicon glyphicon-eye-open"></span></button>`
					.vee.onn("click", async evt => {
						evt.stopPropagation();
						try {
							btnViewer.vee.prop("disabled", true);
							await RenderDecks.pRenderStgCard({deck: ent, card});
						} finally {
							btnViewer.vee.prop("disabled", false);
						}
					});

				const wrpFace = veT`<div class="ve-no-shrink ve-px-1 decks__wrp-card-face ve-relative">
					<div class="ve-absolute ve-pt-2 ve-pr-2 decks__wrp-btn-show-card">
						<div class="ve-btn-group ve-flex-v-center">
							${btnMarkDrawn}
							${btnReplace}
							${btnViewer}
						</div>
					</div>
					${Renderer.get().setFirstSection(true).render({...card.face, title: card.name, altText: card.name})}
				</div>`;

				const imgFace = wrpFace.vee.find("img");
				const title = imgFace.vee.closest(`[title]`).vee.tooltip();
				const propCardDrawn = cardStateManager.getPropCardDrawn({hashDeck, ixCard});
				const hkCardDrawn = cardStateManager.addHookBase(propCardDrawn, () => {
					const isDrawn = !!cardStateManager.get(propCardDrawn);
					btnMarkDrawn.vee.prop("disabled", isDrawn);
					btnReplace.vee.prop("disabled", !isDrawn);
					wrpFace.vee.toggleClass("decks__wrp-card-face--drawn", isDrawn);
					imgFace.vee.tooltip(isDrawn ? `${title} (Drawn)` : title);
				});
				fnsCleanup.push(() => cardStateManager.removeHookBase(propCardDrawn, hkCardDrawn));
				hkCardDrawn();

				return veT`<div class="ve-flex-v-center decks__wrp-row">
					${wrpFace}
					<div class="ve-ml-2 decks__wrp-card-text ve-w-100">${ptText}</div>
				</div>`;
			});

		const wrpCardRows = veT`<div class="decks__wrp-card-rows">
			${rowsCards}
		</div>`;

		const ptCards = veT`<div class="ve-flex-col">
			<h3 class="ve-dnd-font ve-my-0 ve-mb-1 decks__h-cards">Cards</h3>
			${wrpCardRows}
		</div>`;

		const hkCardLayout = settingsManager.addHookBase("cardLayout", () => {
			const mode = settingsManager.get("cardLayout");
			wrpCardRows.vee.toggleClass(`decks__wrp-card-rows--list`, mode === "list");
			wrpCardRows.vee.toggleClass(`decks__wrp-card-rows--grid`, mode === "grid");
		});
		fnsCleanup.push(() => settingsManager.removeHookBase("cardLayout", hkCardLayout));
		hkCardLayout();

		const ele = veT`
		${Renderer.utils.getBorderTr()}
		${Renderer.utils.getExcludedTr({entity: ent, dataProp: "deck"})}
		${Renderer.utils.getNameTr(ent, {page: UrlUtil.PG_DECKS})}

		<tr><td colspan="6">
			${Renderer.get().setFirstSection(true).render({entries: ent.entries}, 1)}
			<hr class="ve-hr-3">
			${ptCards}
		</td></tr>

		${Renderer.utils.getPageTr(ent)}
		${Renderer.utils.getBorderTr()}`;

		return {ele, fnsCleanup};
	}

	/* -------------------------------------------- */

	static async pRenderStgCard ({deck, card}) {
		const imgUrlBack = (card.back || deck.back) ? Renderer.utils.getEntryMediaUrl(card.back || deck.back, "href", "img") : null;
		const imgUrlCard = Renderer.utils.getEntryMediaUrl(card.face, "href", "img");

		const imgBack = imgUrlBack ? await AnimationUtil.pLoadImage(imgUrlBack) : null;
		if (imgBack) {
			veE({
				ele: imgBack,
				clazz: "decks-draw__img-card-back ve-absolute",
			});
		}

		const imgCard = await AnimationUtil.pLoadImage(imgUrlCard);
		veE({
			ele: imgCard,
			clazz: "decks-draw__img-card",
		});

		const dispGlint = veE({
			tag: "div",
			clazz: "decks-draw__disp-glint ve-no-events ve-no-select ve-absolute",
		});

		const wrpCard = veE({
			tag: "div",
			clazz: "decks-draw__wrp-card ve-relative",
			children: [
				imgBack,
				imgCard,
				dispGlint,
			],
		});

		const wrpCardFlip = veE({
			tag: "div",
			clazz: "decks-draw__wrp-card-flip",
			children: [
				wrpCard,
			],
		});

		const wrpCardSway = veT`<div class="decks-draw__wrp-card-sway ve-flex-col ve-no-select ve-relative">${wrpCardFlip}</div>`
			.vee.onn("click", evt => evt.stopPropagation());

		const metasSparkles = await [...new Array(8)]
			.pSerialAwaitMap(async (_, i) => {
				const imgSparkle = i % 2
					? await AnimationUtil.pLoadImage(Renderer.get().getMediaUrl("img", "decks/page/medium-2.webp"))
					: await AnimationUtil.pLoadImage(Renderer.get().getMediaUrl("img", "decks/page/medium-1.webp"));

				veE({
					ele: imgSparkle,
					clazz: "decks-draw__img-sparkle ve-relative",
				});

				imgSparkle.style.animationDuration = `${4_500 + (Math.random() * 3_000)}ms, ${60_000 + (Math.random() * 60_000)}ms`;
				imgSparkle.style.animationDelay = `-${i + 1}00ms, -${i + 1}00ms`;

				const wrpSparkleSway = veE({
					tag: "div",
					clazz: "decks-draw__wrp-sparkle-sway ve-flex-col ve-absolute",
					children: [
						imgSparkle,
					],
				});

				wrpSparkleSway.style.top = `${-10 + (120 * Math.random())}%`;
				wrpSparkleSway.style.left = `${-10 + (120 * Math.random())}%`;

				wrpSparkleSway.style.width = `min(67%, ${imgSparkle.width}px)`;
				wrpSparkleSway.style.height = `min(67%, ${imgSparkle.height}px)`;

				wrpSparkleSway.style.animationDuration = `${10_000 + (Math.random() * 4_000)}ms`;
				wrpSparkleSway.style.animationDelay = `-${3_000 + (Math.random() * 1_500)}ms`;

				return {wrpSparkleSway, imgSparkle};
			});

		const wrpCardOuter = veT`<div class="ve-flex-col ve-no-select ve-relative">
			${metasSparkles.map(it => it.wrpSparkleSway)}
			${wrpCardSway}
		</div>`
			.vee.onn("mouseup", evt => {
				if (!EventUtil.isMiddleMouse(evt) || !imgBack) return;
				wrpCardFlip.classList.toggle("decks-draw__wrp-card-flip--flipped");
			});

		const ptText = RenderDecks.getCardTextHtml({card, deck});

		const wrpInfo = veT`<div class="ve-stats ve-stats--book decks-draw__wrp-desc ve-mobile-sm__hidden ve-px-2 ve-text-center ve-mb-4 ve-overflow-y-auto">${ptText}</div>`
			.vee.onn("click", evt => evt.stopPropagation());

		Renderer.dice.bindOnclickListener(wrpInfo);

		const btnFlip = imgBack
			? veT`<button class="ve-btn ve-btn-default ve-btn-xs ve-px-3" title="Flip Card"><i class="fas fa-rotate"></i> Flip</button>`
				.vee.onn("click", evt => {
					evt.stopPropagation();
					wrpCardFlip.classList.toggle("decks-draw__wrp-card-flip--flipped");
				})
			: null;

		const wrpRhs = veT`<div class="decks-draw__wrp-rhs ve-flex-col ve-mobile-sm__ml-0">
			${wrpInfo}
			<div class="ve-flex-vh-center ve-mobile-sm__mt-5">${btnFlip}</div>
		</div>`
			.vee.onn("click", evt => evt.stopPropagation());

		const onDeviceorientation = evt => {
			// region Emulate mouse position by projecting orientation angle from a point `depth` behind the screen
			const bcr = wrpCard.getBoundingClientRect();

			const cCenterX = bcr.left + bcr.width / 2;
			const cCenterY = bcr.top + bcr.height / 2;

			const depth = (window.innerWidth + window.innerHeight) / 2;

			const gammaRot = Math.max(Math.min(Math.abs(evt.gamma - 90), 135), 45);
			const betaRot = Math.max(Math.min(Math.abs(evt.beta - 90), 135), 45);

			const fromCenterX = depth / Math.tan(-gammaRot * Math.PI / 180);
			const fromCenterY = depth / Math.tan(-betaRot * Math.PI / 180);

			const mouseX = cCenterX + fromCenterX;
			const mouseY = cCenterY + fromCenterY;
			// endregion

			this._pRenderStgCard_onMouseMove_mutElements({mouseX, mouseY, wrpCard, dispGlint});
		};

		const wrpDrawn = veT`<div class="decks-draw__stg ve-flex-vh-center">
			<div class="ve-flex-v-center ve-mobile-sm__flex-col">
				${wrpCardOuter}
				${wrpRhs}
			</div>
		</div>`
			.vee.onn("click", evt => {
				evt.stopPropagation();
				wrpDrawn.remove();
				window.removeEventListener("deviceorientation", onDeviceorientation);
			})
			.vee.onn("mousemove", evt => {
				const mouseX = EventUtil.getClientX(evt);
				const mouseY = EventUtil.getClientY(evt);

				requestAnimationFrame(() => {
					this._pRenderStgCard_onMouseMove_mutElements({mouseX, mouseY, wrpCard, dispGlint});
				});
			});

		window.addEventListener("deviceorientation", onDeviceorientation);

		const {x: mouseX, y: mouseY} = EventUtil.getMousePos();
		this._pRenderStgCard_onMouseMove_mutElements({mouseX, mouseY, wrpCard, dispGlint});

		wrpDrawn.vee.appendTo(document.body);

		await AnimationUtil.pRecomputeStyles();

		wrpDrawn.vee.addClass("decks-draw__stg--visible");
		wrpCard.classList.add("decks-draw__wrp-card--visible");
		wrpRhs.vee.addClass("decks-draw__wrp-rhs--visible");
		metasSparkles.forEach(it => it.imgSparkle.classList.add("decks-draw__img-sparkle--visible"));
	}

	static _pRenderStgCard_onMouseMove_mutElements ({mouseX, mouseY, wrpCard, dispGlint}) {
		const perStyles = this._pRenderStgCard_getPerspectiveStyles({mouseX, mouseY, ele: wrpCard});
		wrpCard.style.transform = perStyles.cardTransform;
		dispGlint.style.background = perStyles.glintBackground;
	}

	static _pRenderStgCard_getPerspectiveStyles ({mouseX, mouseY, ele}) {
		const bcr = ele.getBoundingClientRect();
		const hView = window.innerHeight;

		const cCenterX = bcr.left + bcr.width / 2;
		const cCenterY = bcr.top + bcr.height / 2;

		const cMouseX = mouseX - cCenterX;
		const cMouseY = (hView - mouseY) - (hView - cCenterY);

		const scaleFactor = hView * 2;

		const rotX = cMouseY / scaleFactor;
		const rotY = cMouseX / scaleFactor;

		return {
			...this._pRenderStgCard_getPerspectiveStyles_card({mouseX, mouseY, bcr, hView, rotX, rotY}),
			...this._pRenderStgCard_getPerspectiveStyles_glint({mouseX, mouseY, bcr, hView, rotX, rotY}),
		};
	}

	static _pRenderStgCard_getPerspectiveStyles_card ({rotX, rotY}) {
		return {
			cardTransform: `perspective(100dvh) rotateX(${rotX}rad) rotateY(${rotY}rad)`,
		};
	}

	static _pRenderStgCard_getPerspectiveStyles_glint ({mouseX, mouseY, bcr, hView, rotX, rotY}) {
		const cCenterX = bcr.left + bcr.width / 2;
		const cCenterY = bcr.top + bcr.height / 2;

		const cMouseX = mouseX - cCenterX;
		const cMouseY = (hView - mouseY) - (hView - cCenterY);

		const glintDist = Math.sqrt(Math.pow(cMouseX, 2) + Math.pow(cMouseY, 2));
		const glintDistRatio = glintDist / hView;

		const pctLeft = ((mouseX - bcr.left) / bcr.width) * 100;
		const pctTop = ((mouseY - bcr.top) / bcr.height) * 100;

		const pctLeftClamped = Math.max(0, Math.min(100, pctLeft));
		const pctTopClamped = Math.max(0, Math.min(100, pctTop));

		const glintOpacityFalloff = glintDistRatio * 0.33;

		const gradSpot = `radial-gradient(
			circle at left ${pctLeftClamped}% top ${pctTopClamped}%,
			rgba(255, 255, 255, 0.73) 0%,
			rgba(255, 255, 255, ${1.0 - glintOpacityFalloff}) 1%,
			rgba(255, 255, 255, ${1.0 - glintOpacityFalloff}) ${1 + (glintDistRatio * 2)}%,
			rgba(255, 255, 255, 0.53) ${2 + (glintDistRatio * 2)}%,
			transparent ${5 + (glintDistRatio * 13)}%
		)`;

		const gradSpotInv = `radial-gradient(
			circle at left ${100 - pctLeftClamped}% top ${100 - pctTopClamped}%,
			#fff2 0%,
			#fff2 ${10 + (glintDistRatio * 2)}%,
			transparent ${20 + (glintDistRatio * 5)}%
		)`;

		const gradEdge = `linear-gradient(
			${-rotX + rotY}rad,
			var(--rgb-card-glint--edge) 0%,
			transparent 4%,
			transparent 96%,
			var(--rgb-card-glint--edge) 100%
		)`;

		return {
			glintBackground: `${gradSpot}, ${gradSpotInv}, ${gradEdge}`,
		};
	}
}
