import "../../../js/parser.js";
import "../../../js/utils.js";

describe("Quantities", () => {
	it("Handles valid cases", () => {
		expect(Parser.quantity.getUnitInfo({value: 10, unit: Parser.UNT_FEET, isMetricDistance: true}).asText).toBe("3 meters");
		expect(Parser.quantity.getUnitInfo({value: 10, unit: "FT.", isMetricDistance: true, isShortForm: true}).asText).toBe("3 m");
		expect(Parser.quantity.getUnitInfo({value: 10, unit: "FT.", isMetricDistance: false}).asText).toBe("10 feet");
		expect(Parser.quantity.getUnitInfo({value: 4.5, unit: "mph", isMetricDistance: false, isToVulgar: true}).asText).toBe("4½ mph");
		expect(Parser.quantity.getUnitInfo({value: 4.5, unit: "mph", isMetricDistance: true, isToVulgar: true}).asText).toBe("6.75 km/h");

		const optsSmaller = {unit: Parser.UNT_LBS, isMetricWeight: true, isShortForm: true, isUseSmallerMetricUnit: true, fnGetRoundedMetric: Math.round};
		expect(Parser.quantity.getUnitInfo({value: 0.123, ...optsSmaller}).asText).toBe("62 g");
		expect(Parser.quantity.getUnitInfo({value: 2, ...optsSmaller}).asText).toBe("1 kg");
		expect(Parser.quantity.getUnitInfo({value: 0, ...optsSmaller}).asText).toBe("0 kg");
	});

	it("Handles plural modes", () => {
		const metricDistance = {value: 10, unit: Parser.UNT_FEET, isMetricDistance: true};
		expect(Parser.quantity.getUnitInfo({...metricDistance, pluralMode: Parser.quantity.INFER}).asText).toBe("3 meters");
		expect(Parser.quantity.getUnitInfo({...metricDistance, pluralMode: Parser.quantity.SINGLE}).asText).toBe("3 meter");
		expect(Parser.quantity.getUnitInfo({...metricDistance, value: 3}).asText).toBe("0.9 meter");
		expect(Parser.quantity.getUnitInfo({...metricDistance, value: 3, pluralMode: Parser.quantity.PLURAL}).asText).toBe("0.9 meters");

		expect(Parser.quantity.getMetricUnit({originalUnit: Parser.UNT_FEET})).toBe("meter");
		expect(Parser.quantity.getMetricUnit({originalUnit: Parser.UNT_FEET, pluralMode: Parser.quantity.PLURAL})).toBe("meters");
	});

	it("Handles semi-valid cases", () => {
		expect(Parser.quantity.getUnitInfo({value: "10", unit: Parser.UNT_FEET, isMetricDistance: true}).value).toBe(3);
	});

	it("Passes through invalid cases", () => {
		expect(Parser.quantity.getUnitInfo({value: "5-10", unit: Parser.UNT_FEET, isMetricDistance: true}).asText).toBe("5-10 feet");
		expect(Parser.quantity.getUnitInfo({value: 5, unit: "hexes", isMetricDistance: true}).asText).toBe("5 hexes");
	});

	it("Handles floating point artefacts", () => {
		expect(Parser.quantity.getUnitInfo({value: 3, unit: Parser.UNT_FEET, isMetricDistance: true, isShortForm: true}).asText).toBe("0.9 m");
	});

	it("Uses the override for the quantity's unit", () => {
		const optsMetric = {isMetricDistance: true, isMetricWeight: false, isMetricVolume: true};
		expect(Parser.quantity.getUnitInfo({value: 10, unit: Parser.UNT_FEET, ...optsMetric}).asText).toBe("3 meters");
		expect(Parser.quantity.getUnitInfo({value: 10, unit: Parser.UNT_LBS, ...optsMetric}).asText).toBe("10 pounds");
		expect(Parser.quantity.getUnitInfo({value: 1, unit: "gal.", ...optsMetric}).asText).toBe("4 liters");
	});
});

describe("Downstream quantities", () => {
	it("Renders spell ranges", () => {
		const range = {type: "cylinder", distance: {type: "feet", amount: 10, typeSecondary: "feet", amountSecondary: 20}};
		expect(Parser.spRangeToFull(range, {styleHint: "classic", isMetricDistance: true})).toBe("Self (3-meter-radius, 6-meter-high cylinder)");
		expect(Parser.spRangeToFull(range, {styleHint: "classic", isMetricDistance: false})).toBe("Self (10-foot-radius, 20-foot-high cylinder)");
	});

	it("Renders speeds", () => {
		const ent = {speed: {walk: 20, choose: {from: ["fly", "swim"], amount: 30}}};
		expect(Parser.getSpeedString(ent, {styleHint: "classic", isMetricDistance: true})).toBe("6 m; fly or swim 9 m");
	});
});
