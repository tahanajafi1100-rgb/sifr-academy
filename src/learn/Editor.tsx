/** The CodeMirror editor. Loaded on demand: it is only needed where the learner writes code. */
import { defaultKeymap, history, historyKeymap, indentWithTab, toggleComment } from '@codemirror/commands';
import { java } from '@codemirror/lang-java';
import { python } from '@codemirror/lang-python';
import { HighlightStyle, bracketMatching, indentOnInput, indentUnit, syntaxHighlighting } from '@codemirror/language';
import { Annotation, Compartment, EditorState, type Range, StateEffect, StateField } from '@codemirror/state';
import { Decoration, type DecorationSet, EditorView, drawSelection, highlightActiveLine, highlightActiveLineGutter, highlightSpecialChars, keymap, lineNumbers } from '@codemirror/view';
import { tags as t } from '@lezer/highlight';
import { useEffect, useRef } from 'react';
import type { ProgLang } from '../content/dsl.ts';

const colors = HighlightStyle.define([
  { tag: [t.keyword, t.bool, t.null, t.self, t.modifier, t.operatorKeyword, t.controlKeyword, t.definitionKeyword, t.moduleKeyword], color: '#b9a7ff' },
  { tag: [t.string, t.character, t.special(t.string)], color: '#96e6b3' },
  { tag: [t.number], color: '#ffb985' },
  { tag: [t.comment, t.lineComment, t.blockComment], color: '#8a8a9b' },
  { tag: [t.function(t.variableName), t.function(t.definition(t.variableName)), t.function(t.propertyName), t.standard(t.variableName)], color: '#8ab4ff' },
  { tag: [t.typeName, t.className, t.definition(t.className)], color: '#74e3ea' },
  { tag: [t.annotation, t.meta], color: '#ffd08a' },
  { tag: [t.operator], color: '#c3c3d1' },
  { tag: t.invalid, color: '#ff7d86' },
]);

const setMark = StateEffect.define<{ line: number; kind: 'bad' | 'now' } | null>();
const markField = StateField.define<DecorationSet>({
  create: () => Decoration.none,
  update(set, tr) {
    let next = tr.docChanged ? Decoration.none : set.map(tr.changes);
    for (const e of tr.effects)
      if (e.is(setMark)) {
        const marks: Range<Decoration>[] = [];
        if (e.value && e.value.line >= 1 && e.value.line <= tr.state.doc.lines) marks.push(Decoration.line({ class: `cm-line-${e.value.kind}` }).range(tr.state.doc.line(e.value.line).from));
        next = Decoration.set(marks);
      }
    return next;
  },
  provide: (f) => EditorView.decorations.from(f),
});

/** Marks a change that the page makes. The learner can still undo it. */
const byPage = Annotation.define<true>();

export interface EditorProps {
  value: string;
  lang: ProgLang;
  label: string;
  /** called for the learner's own changes only */
  onChange: (v: string) => void;
  /** Ctrl/Cmd + Enter */
  onRun?: () => void;
  mark?: { line: number; kind: 'bad' | 'now' } | null;
}

export default function Editor({ value, lang, label, onChange, onRun, mark }: EditorProps) {
  const host = useRef<HTMLDivElement>(null);
  const view = useRef<EditorView | null>(null);
  const cb = useRef({ onChange, onRun });
  cb.current = { onChange, onRun };
  const slots = useRef({ lang: new Compartment(), label: new Compartment() });

  useEffect(() => {
    const s = slots.current;
    const v = new EditorView({
      parent: host.current!,
      state: EditorState.create({
        doc: value,
        extensions: [
          lineNumbers(),
          highlightActiveLineGutter(),
          highlightSpecialChars(),
          history(),
          drawSelection(),
          indentOnInput(),
          bracketMatching(),
          highlightActiveLine(),
          syntaxHighlighting(colors, { fallback: true }),
          indentUnit.of('    '),
          EditorState.tabSize.of(4),
          markField,
          keymap.of([
            { key: 'Mod-Enter', run: () => (cb.current.onRun?.(), true) },
            { key: 'Mod-/', run: toggleComment },
            // Tab indents code here; Escape then Tab leaves the editor, so the keyboard is never trapped.
            ...defaultKeymap,
            ...historyKeymap,
            indentWithTab,
          ]),
          s.lang.of(lang === 'python' ? python() : java()),
          s.label.of(EditorView.contentAttributes.of({ 'aria-label': label })),
          EditorView.contentAttributes.of({ spellcheck: 'false', autocapitalize: 'off', autocorrect: 'off', translate: 'no', dir: 'ltr' }),
          EditorView.updateListener.of((u) => {
            if (u.docChanged && !u.transactions.some((tr) => tr.annotation(byPage))) cb.current.onChange(u.state.doc.toString());
          }),
        ],
      }),
    });
    view.current = v;
    return () => v.destroy();
    // The editor is created once; later changes to the props are applied by the effects below.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    const v = view.current;
    if (v && v.state.doc.toString() !== value) v.dispatch({ changes: { from: 0, to: v.state.doc.length, insert: value }, annotations: byPage.of(true) });
  }, [value]);
  useEffect(() => {
    const s = slots.current;
    view.current?.dispatch({ effects: [s.lang.reconfigure(lang === 'python' ? python() : java()), s.label.reconfigure(EditorView.contentAttributes.of({ 'aria-label': label }))] });
  }, [lang, label]);
  useEffect(() => {
    view.current?.dispatch({ effects: setMark.of(mark ?? null) });
  }, [mark, value]);

  return <div ref={host} dir="ltr" className="h-full min-h-0 [&_.cm-editor]:h-full" />;
}
