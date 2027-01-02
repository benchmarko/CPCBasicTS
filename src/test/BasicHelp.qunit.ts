import { EditorState } from "@codemirror/state";
import type { EditorView } from "@codemirror/view";
import { diagnosticToCodeMirror, getBasicHoverTooltip } from "../ui/BasicHelp";
import { keywordDocs } from "../ui/keywordDocs";

function createView(doc: string): EditorView {
	const state = EditorState.create({ doc });
	return { state } as unknown as EditorView;
}

QUnit.module("BasicHelp", function () {
	QUnit.test("returns keyword hover documentation", function (assert) {
		const tooltip = getBasicHoverTooltip(createView("10 PRINT 1"), 8);

		assert.ok(tooltip);
		assert.strictEqual(tooltip?.pos, 3);
		assert.strictEqual(tooltip?.end, 8);
	});

	QUnit.test("shows hover documentation for REM and question-mark PRINT", function (assert) {
		const remTooltip = getBasicHoverTooltip(createView("10 REM comment"), 5);
		assert.ok(remTooltip);
		assert.strictEqual(remTooltip?.pos, 3);
		assert.strictEqual(remTooltip?.end, 6);

		const questionTooltip = getBasicHoverTooltip(createView("10 ? 42"), 4);
		assert.ok(questionTooltip);
		assert.strictEqual(questionTooltip?.pos, 3);
		assert.strictEqual(questionTooltip?.end, 4);
	});

	QUnit.test("documents the complete BASIC command and function families", function (assert) {
		const required = [
			"AFTER", "AND", "ASC", "AUTO", "BIN$", "BORDER", "BREAK", "CALL", "CAT", "CHAIN",
			"CLEAR", "CLG", "CLOSEIN", "CLOSEOUT", "CLS", "CONT", "COPYCHR$", "COS",
			"DATA", "DEF", "DEFINT", "DEFREAL", "DEFSTR", "DEG", "DELETE", "DIM",
			"DRAWR", "EDIT", "ENT", "ENV", "EOF", "ERASE", "ERL", "ERR", "ERROR",
			"EVERY", "FILL", "FOR", "FRAME", "FRE", "GOSUB", "GOTO", "GRAPHICS",
			"HIMEM", "IF", "INP", "INKEY", "INKEY$", "INPUT", "INSTR", "INT",
			"KEY", "LINE", "LIST", "LOAD", "LOCATE", "MASK", "MAX", "MEMORY", "MERGE",
			"MIN", "MODE", "MOVE", "MOVER", "NEXT", "NEW", "ON", "OPENIN", "OPENOUT",
			"ORIGIN", "OUT", "PAPER", "PEEK", "PEN", "PI", "PLOT", "PLOTR", "POKE",
			"POS", "PRINT", "?", "RAD", "RANDOMIZE", "READ", "RELEASE", "REM", "RENUM", "RESTORE",
			"REMAIN", "RESUME", "RETURN", "RND", "ROUND", "RUN", "SAVE", "SGN", "SIN", "SOUND",
			"SPACE$", "SPC", "SPEED", "SQ", "SQR", "STEP", "STOP", "STR$", "STRING$",
			"SWAP", "SYMBOL", "TAB", "TAG", "TAGOFF", "TAN", "TEST", "TESTR", "THEN",
			"TIME", "TO", "TROFF", "TRON", "UNT", "UPPER$", "USING", "VAL", "VPOS",
			"WAIT", "WEND", "WHILE", "WIDTH", "WINDOW", "WRITE", "XOR", "XPOS", "YPOS", "ZONE"
		];
		for (const keyword of required) {
			assert.ok(keywordDocs[keyword], "Missing documentation for " + keyword);
		}
		assert.ok(keywordDocs["|DIR"]);
		assert.ok(keywordDocs["|REN"]);
		assert.ok(keywordDocs["|MODE"]);
	});

	QUnit.test("keyword documentation keys are sorted alphabetically", function (assert) {
		const keys = Object.keys(keywordDocs);
		const alphabetical = [...keys].sort((a, b) => {
			const ra = a.startsWith("|") ? 1 : 0;
			const rb = b.startsWith("|") ? 1 : 0;
			if (ra !== rb) {
				return ra - rb;
			}
			return a.replace(/\$/g, "").localeCompare(b.replace(/\$/g, ""));
		});
		assert.deepEqual(keys, alphabetical);
	});

QUnit.test("ignores keywords inside strings and comments", function (assert) {
		assert.strictEqual(getBasicHoverTooltip(createView('PRINT "CLEAR"'), 9), null);
		assert.strictEqual(getBasicHoverTooltip(createView("PRINT 1 ' CLEAR"), 15), null);
		assert.strictEqual(getBasicHoverTooltip(createView("PRINT 1 REM CLEAR"), 16), null);
	});

	QUnit.test("ignores keyword hover for unquoted DATA items", function (assert) {
		assert.strictEqual(getBasicHoverTooltip(createView("1800 DATA REM"), 11), null);
		assert.strictEqual(getBasicHoverTooltip(createView("1800 DATA PRINT"), 13), null);
		assert.ok(getBasicHoverTooltip(createView("1800 DATA REM"), 6));
	});

	QUnit.test("allows tooltip on repeated DATA statements", function (assert) {
		const line = '1800 DATA REM:DATA "rr"';
		const dataKeyword = line.lastIndexOf("DATA");
		assert.ok(getBasicHoverTooltip(createView(line), dataKeyword + 2));
		assert.strictEqual(getBasicHoverTooltip(createView(line), line.indexOf("REM") + 1), null);
	});

	QUnit.test("documents optional CPCBasicTS parameters", function (assert) {
		assert.strictEqual(keywordDocs.ORIGIN?.usage, "ORIGIN x,y[,left,right,top,bottom]");
		assert.strictEqual(keywordDocs.CHAIN?.usage, 'CHAIN "file"[,line][,DELETE first[-last]]');
		assert.strictEqual(keywordDocs.CHAIN?.usage?.includes("DELETE"), true);
		assert.strictEqual(keywordDocs["CHAIN MERGE"]?.usage, 'CHAIN MERGE "file"[,line][,DELETE first[-last]]');
		assert.strictEqual(keywordDocs.CLS?.usage, "CLS[#stream]");
		assert.strictEqual(keywordDocs.RENUM?.usage, "RENUM [new][,old][,increment]");
		assert.strictEqual(keywordDocs["|RENUM"]?.usage, "|RENUM [new][,old][,increment][,end]");
		assert.strictEqual(keywordDocs.AUTO?.text?.includes("automatic line entry"), true);
		assert.strictEqual(keywordDocs.DERR?.text?.includes("0"), true);
		assert.strictEqual(keywordDocs.SWAP?.usage, "WINDOW SWAP stream1[,stream2]");
		assert.strictEqual(keywordDocs.INPUT?.usage, "INPUT[#stream,][;][prompt;|,]variable[,variable,...]");
		assert.strictEqual(keywordDocs["LINE INPUT"]?.usage, "LINE INPUT[#stream,][;][prompt;|,]variable");
		assert.strictEqual(keywordDocs["END IF"], undefined);
		assert.strictEqual(keywordDocs.ENDIF, undefined);
	});

	QUnit.test("ignores text after REM across a colon", function (assert) {
		const line = '2000 REM:Data "rr2"';
		const remKeyword = line.indexOf("REM");
		const dataKeyword = line.indexOf("Data");
		assert.ok(getBasicHoverTooltip(createView(line), remKeyword + 1));
		assert.strictEqual(getBasicHoverTooltip(createView(line), dataKeyword + 2), null);
	});

	QUnit.test("converts a source diagnostic to a CodeMirror diagnostic", function (assert) {
		const diagnostics = diagnosticToCodeMirror(createView("PRINT HELLO"), {
			name: "BasicParser",
			message: "Unknown token",
			shortMessage: "Unknown token",
			pos: 6,
			len: 5,
			selectSource: true
		});

		assert.deepEqual(diagnostics, [{
			from: 6,
			to: 11,
			severity: "error",
			message: "Unknown token"
		}]);
	});

	QUnit.test("maps a line diagnostic when position is unavailable", function (assert) {
		const diagnostics = diagnosticToCodeMirror(createView("PRINT A\nGOTO"), {
			name: "BasicParser",
			message: "Bad statement",
			shortMessage: "Bad statement",
			line: 2,
			selectSource: false
		});

		assert.strictEqual(diagnostics[0].from, 8);
		assert.strictEqual(diagnostics[0].to, 9);
	});
});
