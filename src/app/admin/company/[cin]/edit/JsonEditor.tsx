'use client';

/**
 * Lazily-loaded CodeMirror JSON editor.
 * Imported via next/dynamic in the parent page to avoid SSR issues.
 */
import CodeMirror from '@uiw/react-codemirror';
import { json } from '@codemirror/lang-json';
import { oneDark } from '@codemirror/theme-one-dark';
import { EditorView } from '@codemirror/view';
import styles from './page.module.css';

interface JsonEditorProps {
  value: string;
  onChange: (value: string) => void;
}

const editorTheme = EditorView.theme({
  '&': {
    fontFamily: "'JetBrains Mono', 'Fira Code', 'Cascadia Code', monospace",
    fontSize: '13px',
    height: '100%',
    minHeight: '500px',
  },
  '.cm-scroller': {
    overflow: 'auto',
    minHeight: '500px',
  },
  '.cm-content': {
    paddingTop: '12px',
    paddingBottom: '24px',
  },
});

export default function JsonEditor({ value, onChange }: JsonEditorProps) {
  return (
    <div className={styles.editorWrap}>
      <CodeMirror
        value={value}
        height="calc(100vh - 220px)"
        minHeight="500px"
        extensions={[json(), editorTheme]}
        theme={oneDark}
        onChange={onChange}
        basicSetup={{
          lineNumbers: true,
          foldGutter: true,
          highlightActiveLine: true,
          searchKeymap: true,
          autocompletion: true,
        }}
      />
    </div>
  );
}
