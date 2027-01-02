import { basicLanguage } from "../ui/BasicLanguage";

function getStyleAt(source: string, pos: number): string {
	const tree = basicLanguage().parser.parse(source);
	let style = "";

	tree.iterate({
		enter: (node) => {
			if (node.from <= pos && pos < node.to) {
				style = node.name;
			}
		}
	});
	return style;
}

QUnit.module("BasicLanguage", function () {
	QUnit.test("a leading quote closes a string continued across a newline", function (assert) {
		const source = '580 PRINT"\n"SPC(11);rn$(z):INPUT"Rufname :";rn$(z):rn$(z)=UPPER$(rn$(z)):';
		assert.strictEqual(getStyleAt(source, source.indexOf("SPC")), "keyword");
		assert.strictEqual(getStyleAt(source, source.indexOf("INPUT")), "keyword");
		assert.strictEqual(getStyleAt(source, source.indexOf("Rufname")), "string");
	});

	QUnit.test("a line number ends an unterminated string at the previous newline", function (assert) {
		const source = '330 PRINT"P - FILL (!Closed forms in 1 PEN only!)\n340 PRINT "FIRE 1: Command (DRAW or PLOT)"';
		assert.strictEqual(getStyleAt(source, source.lastIndexOf("340")), "number");
		assert.strictEqual(getStyleAt(source, source.lastIndexOf("PRINT")), "keyword");
		assert.strictEqual(getStyleAt(source, source.indexOf("FIRE")), "string");
	});

	QUnit.test("keywords, comments, strings, numbers and RSX commands are styled", function (assert) {
		const source = '10 PRINT "HELLO"; 42; |BASIC: REM ignored';
		assert.strictEqual(getStyleAt(source, source.indexOf("PRINT")), "keyword");
		assert.strictEqual(getStyleAt(source, source.indexOf("HELLO")), "string");
		assert.strictEqual(getStyleAt(source, source.indexOf("42")), "number");
		assert.strictEqual(getStyleAt(source, source.indexOf("|BASIC")), "keyword");
		assert.strictEqual(getStyleAt(source, source.indexOf("ignored")), "comment");
	});

	QUnit.test("unquoted DATA items are strings rather than executable keywords", function (assert) {
		const source = "1800 DATA REM,PRINT,42:DATA \"rr\"";
		assert.strictEqual(getStyleAt(source, source.indexOf("DATA")), "keyword");
		assert.strictEqual(getStyleAt(source, source.indexOf("REM")), "string");
		assert.strictEqual(getStyleAt(source, source.indexOf("PRINT")), "string");
		assert.strictEqual(getStyleAt(source, source.indexOf("42")), "number");
		assert.strictEqual(getStyleAt(source, source.lastIndexOf("DATA")), "keyword");
		assert.strictEqual(getStyleAt(source, source.indexOf("rr")), "string");
	});

	QUnit.test("text after REM and a colon stays a comment", function (assert) {
		const source = '2000 REM:Data "rr2"';
		assert.strictEqual(getStyleAt(source, source.indexOf("REM")), "comment");
		assert.strictEqual(getStyleAt(source, source.indexOf("Data")), "comment");
		assert.strictEqual(getStyleAt(source, source.indexOf("rr2")), "comment");
	});
});
