import { useEffect, useRef } from 'react'
import hljs from 'highlight.js/lib/core'

// Register only common languages to keep bundle small
import javascript from 'highlight.js/lib/languages/javascript'
import typescript from 'highlight.js/lib/languages/typescript'
import python from 'highlight.js/lib/languages/python'
import css from 'highlight.js/lib/languages/css'
import xml from 'highlight.js/lib/languages/xml'
import json from 'highlight.js/lib/languages/json'
import bash from 'highlight.js/lib/languages/bash'
import sql from 'highlight.js/lib/languages/sql'
import markdown from 'highlight.js/lib/languages/markdown'
import java from 'highlight.js/lib/languages/java'
import csharp from 'highlight.js/lib/languages/csharp'
import php from 'highlight.js/lib/languages/php'

hljs.registerLanguage('javascript', javascript)
hljs.registerLanguage('typescript', typescript)
hljs.registerLanguage('python', python)
hljs.registerLanguage('css', css)
hljs.registerLanguage('xml', xml)
hljs.registerLanguage('json', json)
hljs.registerLanguage('bash', bash)
hljs.registerLanguage('sql', sql)
hljs.registerLanguage('markdown', markdown)
hljs.registerLanguage('java', java)
hljs.registerLanguage('csharp', csharp)
hljs.registerLanguage('php', php)

// Map file extensions to hljs language names
const extToLang = {
  js: 'javascript', jsx: 'javascript', mjs: 'javascript',
  ts: 'typescript', tsx: 'typescript',
  py: 'python',
  css: 'css', scss: 'css',
  html: 'xml', htm: 'xml', xml: 'xml', svg: 'xml',
  json: 'json',
  sh: 'bash', bash: 'bash', zsh: 'bash',
  sql: 'sql',
  md: 'markdown',
  java: 'java',
  cs: 'csharp',
  php: 'php',
}

function getLang(filename) {
  const ext = filename.includes('.') ? filename.split('.').pop().toLowerCase() : ''
  return extToLang[ext] || null
}

export default function CodePreview({ code, filename }) {
  const codeRef = useRef(null)

  useEffect(() => {
    if (!codeRef.current) return
    const lang = getLang(filename)
    if (lang) {
      try {
        const result = hljs.highlight(code, { language: lang })
        codeRef.current.innerHTML = result.value
      } catch {
        codeRef.current.textContent = code
      }
    } else {
      // Auto-detect fallback
      try {
        const result = hljs.highlightAuto(code)
        codeRef.current.innerHTML = result.value
      } catch {
        codeRef.current.textContent = code
      }
    }
  }, [code, filename])

  const lineCount = code.split('\n').length

  return (
    <div className="flex flex-1 min-h-0 overflow-auto bg-[#1a1a2e] relative">
      {/* Subtle top glow */}
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_60%_30%_at_50%_0%,rgba(99,102,241,0.08),transparent)]" />

      {/* Line numbers */}
      <div className="shrink-0 py-5 pl-5 pr-4 text-right select-none border-r border-white/[0.04] bg-[#171728]">
        {Array.from({ length: lineCount }, (_, i) => (
          <div key={i} className="text-[12px] leading-[1.7] font-mono text-indigo-300/25">
            {i + 1}
          </div>
        ))}
      </div>

      {/* Code */}
      <pre className="flex-1 py-5 px-6 m-0 overflow-x-auto relative">
        <code
          ref={codeRef}
          className="text-[13px] font-mono leading-[1.7] text-gray-200 whitespace-pre"
        >
          {code}
        </code>
      </pre>
    </div>
  )
}
