import Editor from '@monaco-editor/react'
import { useDarkMode } from '../hooks/useDarkMode'

export default function CodeEditor({ value, onChange, language = 'csharp' }) {
  const { isDark } = useDarkMode()

  return (
    <Editor
      height="100%"
      language={language}
      theme={isDark ? 'vs-dark' : 'vs'}
      value={value}
      onChange={onChange}
      options={{
        fontSize: 13,
        fontFamily: "'JetBrains Mono', 'Fira Code', 'Cascadia Code', Consolas, monospace",
        fontLigatures: true,
        minimap: { enabled: false },
        scrollBeyondLastLine: false,
        smoothScrolling: true,
        cursorSmoothCaretAnimation: 'on',
        bracketPairColorization: { enabled: true },
        padding: { top: 12, bottom: 12 },
        lineNumbers: 'on',
        renderLineHighlight: 'line',
        tabSize: 4,
        insertSpaces: true,
        wordWrap: 'off',
        automaticLayout: true,
      }}
    />
  )
}
