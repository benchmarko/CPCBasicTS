import { hoverTooltip, type EditorView } from "@codemirror/view";
import type { Diagnostic as CmDiagnostic } from "@codemirror/lint";
import type { Diagnostic } from "../Interfaces";
import { keywordDocs } from "./keywordDocs";

const wordRegex = /\|[A-Za-z][A-Za-z0-9]*|[A-Za-z][A-Za-z0-9.]*\$?|\?/g;

function isDataItemRange(text: string, segmentStart: number, segmentEnd: number, offset: number): boolean {
	if (offset < segmentStart || offset > segmentEnd) {
		return false;
	}
	const segment = text.slice(segmentStart, segmentEnd);
	const dataMatch = /(?:^|\s)(?:\d+\s+)?DATA\b/i.exec(segment);
	if (!dataMatch) {
		return false;
	}
	const dataIndex = segment.toUpperCase().indexOf("DATA", dataMatch.index);
	return offset >= segmentStart + dataIndex + 4;
}

function isInDataItem(text: string, offset: number): boolean {
	let segmentStart = 0;
	let inString = false;
	for (let i = 0; i <= text.length; i += 1) {
		const ch = text[i];
		if (ch === '"') {
			inString = !inString;
		}
		if ((ch === ":" && !inString) || i === text.length) {
			if (isDataItemRange(text, segmentStart, i, offset)) {
				return true;
			}
			segmentStart = i + 1;
		}
	}
	return false;
}

function isInRemComment(text: string, offset: number): boolean {
	let segmentStart = 0;
	let inString = false;
	let inRemComment = false;
	for (let i = 0; i <= text.length; i += 1) {
		const ch = text[i];
		if (ch === '"') {
			inString = !inString;
		}
		if ((ch === ":" && !inString) || i === text.length) {
			if (offset >= segmentStart && offset <= i) {
				if (inRemComment) {
					return true;
				}
				const remStart = getRemCommentStart(text, segmentStart, i);
				if (remStart !== -1 && offset >= remStart + 3) {
					return true;
				}
			}
			if (offset > i) {
				inRemComment = getRemCommentStart(text, segmentStart, i) !== -1;
			}
			segmentStart = i + 1;
		}
	}
	return false;
}

function getRemCommentStart(text: string, segmentStart: number, segmentEnd: number): number {
	const segment = text.slice(segmentStart, segmentEnd);
	const dataMatch = /(?:^|\s)(?:\d+\s+)?DATA\b/i.exec(segment);
	if (dataMatch) {
		return -1;
	}
	const remMatch = /(^|[\s:])REM\b/i.exec(segment);
	return remMatch ? segmentStart + remMatch.index + remMatch[1].length : -1;
}

export function getBasicHoverTooltip(view: EditorView, pos: number) {
	const line = view.state.doc.lineAt(pos);
	const offset = pos - line.from;
	const before = line.text.slice(0, offset);
	if ((before.match(/"/g) || []).length % 2 === 1) {
		return null;
	}
	const withoutStrings = line.text.replace(/"[^"]*"/g, (match) => " ".repeat(match.length));
	const beforeWithoutStrings = withoutStrings.slice(0, offset);
	if (beforeWithoutStrings.includes("'")) {
		return null;
	}
	if (isInDataItem(line.text, offset)) {
		return null;
	}

	if (isInRemComment(line.text, offset)) {
		return null;
	}

	const words = [...line.text.matchAll(wordRegex)].map((match) => ({
		text: match[0],
		start: match.index,
		end: match.index + match[0].length
	})).flatMap((word) => {
		const prefix = /^(FN)(?=[A-Za-z])/i.exec(word.text);
		if (prefix) {
			return [
				{ text: prefix[1], start: word.start, end: word.start + 2 },
				{ text: word.text.slice(2), start: word.start + 2, end: word.end }
			];
		}
		return [word];
	});
	const index = words.findIndex((word) => offset >= word.start && offset <= word.end);
	if (index < 0) {
		return null;
	}
	for (let len = 3; len >= 1; len -= 1) {
		for (let first = Math.max(0, index - len + 1); first <= index && first + len <= words.length; first += 1) {
			const group = words.slice(first, first + len);
			const adjacent = group.every((word, groupIndex) => groupIndex === 0 ||
				/^\s+$/.test(line.text.slice(group[groupIndex - 1].end, word.start)));
			if (!adjacent) {
				continue;
			}
			const doc = keywordDocs[group.map((word) => word.text.toUpperCase()).join(" ")];
			if (!doc) {
				continue;
			}
			return {
				pos: line.from + group[0].start,
				end: line.from + group[group.length - 1].end,
				above: true,
				create() {
					const dom = document.createElement("div");
					dom.className = "cm-basic-tooltip";
					const usage = document.createElement("code");
					usage.textContent = doc.usage;
					const text = document.createElement("div");
					text.textContent = doc.text;
					dom.append(usage, text);
					return { dom };
				}
			};
		}
	}
	return null;
}

export const basicHover = hoverTooltip(getBasicHoverTooltip);

export function diagnosticToCodeMirror(view: EditorView, diagnostic: Diagnostic): CmDiagnostic[] {
	const length = view.state.doc.length;
	let from = 0;
	if (diagnostic.pos !== undefined) {
		from = Math.max(0, Math.min(diagnostic.pos, length));
	} else if (typeof diagnostic.line === "number") {
		const line = view.state.doc.line(Math.max(1, Math.min(diagnostic.line, view.state.doc.lines)));
		from = line.from;
	}
	const diagnosticLength = diagnostic.len ?? (diagnostic.value ? diagnostic.value.length : 1);
	const to = Math.max(from, Math.min(from + diagnosticLength, length));
	return [{
		from,
		to,
		severity: "error",
		message: diagnostic.shortMessage || diagnostic.message
	}];
}
