import "../../../js/parser.js";

describe("Text to number", () => {
	it("Parses valid cases", () => {
		expect(Parser.textToNumber("zero")).toBe(0);
		expect(Parser.textToNumber("double")).toBe(2);
		expect(Parser.textToNumber("first")).toBe(1);
		expect(Parser.textToNumber("a hundred and twenty-one thousand three hundred and five")).toBe(121_305);
		expect(Parser.textToNumber("one million two hundred thousand and forty-five")).toBe(1_200_045);
	});

	it.each(
		[
			"and",
			"twenty zero",
			"hundred",
			"zero hundred",
			"fifteen hundred",
			"one thousand and",
			"one and two",
			"thirty twenty",
			"one thousand two million",
		],
	)(
		"Rejects invalid cases %s",
		str => {
			expect(Parser.textToNumber(str)).toBeNaN();
		});
});
