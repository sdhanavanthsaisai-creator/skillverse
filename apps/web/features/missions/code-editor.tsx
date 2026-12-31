'use client';

import dynamic from 'next/dynamic';
import { Loader2 } from 'lucide-react';

const MonacoEditor = dynamic(() => import('@monaco-editor/react').then((mod) => mod.default), {
  ssr: false,
  loading: () => (
    <div className="grid h-full place-items-center">
      <div className="flex items-center gap-2 text-sm text-muted">
        <Loader2 className="h-4 w-4 animate-spin text-secondary" aria-hidden="true" />
        Loading code editor...
      </div>
    </div>
  ),
});

/**
 * Code editor. Monaco is fetched only on mission pages (client-side dynamic
 * import), so no other route pays for it.
 */
export function CodeEditor({
  value,
  language,
  onChange,
  readOnly = false,
}: {
  value: string;
  language: string;
  onChange: (next: string) => void;
  readOnly?: boolean;
}) {
  return (
    <MonacoEditor
      height="100%"
      language={language}
      theme="skillverse-dark"
      value={value}
      onChange={(next) => onChange(next ?? '')}
      beforeMount={(monaco) => {
        monaco.editor.defineTheme('skillverse-dark', {
          base: 'vs-dark',
          inherit: true,
          rules: [
            { token: 'comment', foreground: '6B7396', fontStyle: 'italic' },
            { token: 'keyword', foreground: 'B9AEFF' },
            { token: 'string', foreground: '6FF2EA' },
            { token: 'number', foreground: 'FFB547' },
            { token: 'type.identifier', foreground: '7DF5EE' },
          ],
          colors: {
            'editor.background': '#0C1020',
            'editor.foreground': '#E6E9FF',
            'editorLineNumber.foreground': '#3A4368',
            'editorLineNumber.activeForeground': '#9299B5',
            'editor.selectionBackground': '#2A2350',
            'editor.lineHighlightBackground': '#121A32',
            'editorCursor.foreground': '#00D6C9',
            'editorGutter.background': '#0C1020',
            'editorIndentGuide.background1': '#1C2340',
            'scrollbarSlider.background': '#232A4499',
            'scrollbarSlider.hoverBackground': '#2B3355',
          },
        });
      }}
      onMount={(editor) => {
        editor.focus();
      }}
      options={{
        fontSize: 14,
        fontFamily: '"JetBrains Mono Variable", ui-monospace, monospace',
        fontLigatures: true,
        minimap: { enabled: false },
        scrollBeyondLastLine: false,
        padding: { top: 16, bottom: 16 },
        lineNumbersMinChars: 3,
        tabSize: 2,
        automaticLayout: true,
        wordWrap: 'on',
        renderLineHighlight: 'all',
        smoothScrolling: true,
        cursorBlinking: 'smooth',
        scrollbar: { verticalScrollbarSize: 8, horizontalScrollbarSize: 8 },
        overviewRulerLanes: 0,
        hideCursorInOverviewRuler: true,
        readOnly,
      }}
    />
  );
}
