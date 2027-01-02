import { StreamLanguage, type StreamParser, type StringStream } from "@codemirror/language";

interface BasicState {
	inString: boolean;
	inData: boolean;
}

const keywords = new Set([
	"ABS", "AFTER", "AND", "ASC", "ATN", "AUTO", "BIN$", "BORDER", "BREAK", "CALL", "CAT", "CHAIN", "CHR$", "CINT", "CLEAR", "CLG", "CLOSEIN",
	"CLOSEOUT", "CLS", "CONT", "COPYCHR$", "COS", "CREAL", "CURSOR", "DATA", "DEC$", "DEF", "DEFINT", "DEFREAL", "DEFSTR", "DEG", "DELETE",
	"DERR", "DI", "DIM", "DRAW", "DRAWR", "EDIT", "EI", "ELSE", "END", "ENT", "ENV", "EOF", "ERASE", "ERL", "ERR", "ERROR", "EVERY", "EXP",
	"FILL", "FIX", "FN", "FOR", "FRAME", "FRE", "GOSUB", "GOTO", "GRAPHICS", "HEX$", "HIMEM", "IF", "INK", "INKEY", "INKEY$", "INP", "INPUT",
	"INSTR", "INT", "JOY", "KEY", "LEFT$", "LEN", "LET", "LINE", "LIST", "LOAD", "LOCATE", "LOG", "LOG10", "LOWER$", "MASK", "MAX", "MEMORY",
	"MERGE", "MID$", "MIN", "MOD", "MODE", "MOVE", "MOVER", "NEW", "NEXT", "NOT", "ON", "OPENIN", "OPENOUT", "OR", "ORIGIN", "OUT", "PAPER",
	"PEEK", "PEN", "PI", "PLOT", "PLOTR", "POKE", "POS", "PRINT", "RAD", "RANDOMIZE", "READ", "RELEASE", "REM", "REMAIN", "RENUM", "RESTORE",
	"RESUME", "RETURN", "RIGHT$", "RND", "ROUND", "RUN", "SAVE", "SGN", "SIN", "SOUND", "SPACE$", "SPC", "SPEED", "SQ", "SQR", "STEP", "STOP",
	"STR$", "STRING$", "SWAP", "SYMBOL", "TAB", "TAG", "TAGOFF", "TAN", "TEST", "TESTR", "THEN", "TIME", "TO", "TROFF", "TRON", "UNT", "UPPER$",
	"USING", "VAL", "VPOS", "WAIT", "WEND", "WHILE", "WIDTH", "WINDOW", "WRITE", "XOR", "XPOS", "YPOS", "ZONE"
]);

const operators = /[+\-*=<>^\\@/]/;

function tokenString(stream: StringStream, state: BasicState): string {
	stream.eatWhile(/[^"]/);
	if (stream.eat('"')) {
		state.inString = false;
	}
	return "string";
}

function tokenNumber(stream: StringStream): string {
	stream.eatWhile(/\d/);
	if (stream.eat(".")) {
		stream.eatWhile(/\d/);
	}
	if (stream.eat(/[Ee]/)) {
		stream.eat(/[+-]/);
		stream.eatWhile(/\d/);
	}
	return "number";
}

function tokenIdentifier(stream: StringStream, state: BasicState, ch: string): string {
	if ((ch === "F" || ch === "f") && (stream.eat("N") || stream.eat("n"))) {
		return "keyword";
	}
	stream.eatWhile(/[\w]/);
	stream.eat("$");
	const word = stream.current().toUpperCase();
	if (word === "REM") {
		if (state.inData) {
			return "string";
		}
		stream.skipToEnd();
		return "comment";
	}
	if (state.inData) {
		return "string";
	}
	if (word === "DATA") {
		state.inData = true;
	}
	return keywords.has(word) ? "keyword" : "variable";
}

function tokenBasic(stream: StringStream, state: BasicState): string | null {
	const ch = stream.next();
	if (!ch) {
		return null;
	}
	if (state.inString) {
		return tokenString(stream, state);
	}
	if (ch === "'") {
		stream.skipToEnd();
		return "comment";
	}
	if (ch === '"') {
		state.inString = true;
		return tokenString(stream, state);
	}
	if ("[](),:;".includes(ch)) {
		if (ch === ":") {
			state.inData = false;
		}
		return null;
	}
	if (ch === "&") {
		if (!stream.match(/^[Xx][01]+/)) {
			stream.match(/^[\da-f]+/i);
		}
		return "number";
	}
	if (/\d/.test(ch) || ch === "." && stream.match(/^\d/)) {
		return tokenNumber(stream);
	}
	if (operators.test(ch)) {
		stream.eatWhile(operators);
		return "operator";
	}
	if (ch === "?") {
		return "keyword";
	}
	if (ch === "|") {
		return stream.match(/^[A-Za-z][A-Za-z0-9.]*/) ? "keyword" : null;
	}
	if (/[A-Za-z0-9_]/.test(ch)) {
		return tokenIdentifier(stream, state, ch);
	}
	return null;
}

const basicParser: StreamParser<BasicState> = {
	startState: () => ({ inString: false, inData: false }),
	token: (stream, state) => {
		if (stream.sol()) {
			state.inData = false;
		}
		if (state.inString && stream.sol()) {
			const firstChar = stream.peek();
			if (firstChar && /\d/.test(firstChar)) {
				state.inString = false;
			} else if (firstChar === '"') {
				stream.next();
				state.inString = false;
				return "string";
			}
		}
		return !state.inString && stream.eatSpace() ? null : tokenBasic(stream, state);
	}
};

export function basicLanguage() {
	return StreamLanguage.define(basicParser);
}
