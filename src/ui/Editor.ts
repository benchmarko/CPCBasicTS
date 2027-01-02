import { basicSetup } from "codemirror";
import { Annotation, EditorState, type Extension } from "@codemirror/state";
import { closeSearchPanel, openSearchPanel, search, searchPanelOpen } from "@codemirror/search";
import { lintGutter, setDiagnostics, type Diagnostic } from "@codemirror/lint";
import { EditorView, placeholder } from "@codemirror/view";

const programmaticChange = Annotation.define<boolean>();

export interface EditorOptions {
	parent: HTMLElement;
	language: Extension;
	placeholder?: string;
	extensions?: Extension[];
	lint?: boolean;
	onChange: (isProgrammatic: boolean) => void;
}

export class Editor {
	private readonly view: EditorView;
	private onChange: (isProgrammatic: boolean) => void;

	constructor(options: EditorOptions) {
		this.onChange = options.onChange;
		this.view = new EditorView({
			parent: options.parent,
			state: EditorState.create({
				extensions: [
					search({ top: true }),
					basicSetup,
					options.language,
					...(options.lint ? [lintGutter()] : []),
					...(options.extensions || []),
					...(options.placeholder ? [placeholder(options.placeholder)] : []),
					EditorView.updateListener.of((update) => {
						if (update.docChanged) {
							const isProgrammatic = update.transactions.some((transaction) => transaction.annotation(programmaticChange) === true);
							this.onChange(isProgrammatic);
						}
					})
				]
			})
		});
	}

	getValue(): string {
		return this.view.state.doc.toString();
	}

	setValue(value: string): void {
		const current = this.view.state.doc;
		if (current.toString() !== value) {
			this.view.dispatch({
				changes: { from: 0, to: current.length, insert: value },
				annotations: programmaticChange.of(true)
			});
		}
	}

	setOnChange(onChange: (isProgrammatic: boolean) => void): void {
		this.onChange = onChange;
	}

	setDiagnostics(diagnostics: Diagnostic[]): void {
		this.view.dispatch(setDiagnostics(this.view.state, diagnostics));
	}

	getView(): EditorView {
		return this.view;
	}

	setSelection(from: number, to: number): void {
		const length = this.view.state.doc.length;
		this.view.dispatch({
			selection: {
				anchor: Math.max(0, Math.min(from, length)),
				head: Math.max(0, Math.min(to, length))
			},
			scrollIntoView: true
		});
		this.view.focus();
	}

	refresh(): void {
		this.view.requestMeasure();
	}

	toggleSearch(): void {
		if (searchPanelOpen(this.view.state)) {
			closeSearchPanel(this.view);
		} else {
			openSearchPanel(this.view);
		}
		this.view.focus();
	}
}
