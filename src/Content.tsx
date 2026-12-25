import { useState } from 'react';
import DOMPurify from 'dompurify';
import parse, { Element, type DOMNode } from 'html-react-parser';
import { createHighlighter } from '@tanstack/highlight/core';
import {
  js,
  ts,
  tsx,
  jsx,
  html,
  css,
  scss,
  json,
  php,
  sql,
  python,
  shell,
  c,
  cpp,
  csharp,
  rust,
  go,
  java,
  yaml,
  markdown,
  diff,
  plaintext,
  dockerfile,
  toml,
  swift,
  powershell,
} from '@tanstack/highlight/languages';
import { oneDarkProTheme } from '@tanstack/highlight/themes/one-dark-pro';
import { createThemeCss } from '@tanstack/highlight/theme';
import { Copy } from 'lucide-react';
const highlighter = createHighlighter({
  languages: [
    js,
    ts,
    tsx,
    jsx,
    html,
    css,
    scss,
    json,
    php,
    sql,
    python,
    shell,
    c,
    cpp,
    csharp,
    rust,
    go,
    java,
    yaml,
    markdown,
    diff,
    plaintext,
    dockerfile,
    toml,
    swift,
    powershell,
  ],
});
const theme = createThemeCss({ dark: oneDarkProTheme, darkSelector: '.snippet' });
function text(node: DOMNode): string {
  if (node.type === 'text') return node.data;
  if (node instanceof Element) return node.name === 'br' ? '\n' : node.children.map((x) => text(x as DOMNode)).join('');
  return '';
}
function snippet(pre: Element) {
  const code = pre.children.find((x): x is Element => x instanceof Element && x.name === 'code');
  const a = pre.attribs;
  const lang = a['data-language'] || /language-([\w+-]+)/.exec(`${a.class} ${code?.attribs.class}`)?.[1] || 'plaintext';
  return { source: text(code ?? pre), title: a['data-filename'] || a.title || lang, lang: lang === 'arduino' ? 'cpp' : lang };
}
function Snippets({ files }: { files: ReturnType<typeof snippet>[] }) {
  const [selected, setSelected] = useState(0);
  const [status, setStatus] = useState('Copy');
  const file = files[selected] ?? files[0]!;
  const result = highlighter.highlight(file.source, { lang: file.lang, lineNumbers: true });
  async function copy() {
    try {
      await navigator.clipboard.writeText(file.source);
      setStatus('Copied');
    } catch {
      setStatus('Select text to copy');
    }
    setTimeout(() => setStatus('Copy'), 1800);
  }
  return (
    <figure className="snippet">
      <div className="snippet__bar">
        <div className="snippet__files">
          {files.map((item, i) =>
            files.length === 1 ? (
              <span key={i}>{item.title}</span>
            ) : (
              <button
                key={i}
                aria-pressed={selected === i}
                onClick={() => {
                  setSelected(i);
                  setStatus('Copy');
                }}
              >
                {item.title}
              </button>
            ),
          )}
        </div>
        <button onClick={copy} aria-live="polite">
          <Copy size={16} />
          {status}
        </button>
      </div>
      <div dangerouslySetInnerHTML={{ __html: result.html }} />
    </figure>
  );
}
export function Content({ html }: { html: string }) {
  const clean = DOMPurify.sanitize(html, {
    USE_PROFILES: { html: true },
    FORBID_TAGS: ['style', 'form', 'input', 'button', 'textarea', 'select'],
    FORBID_ATTR: ['style', 'autofocus'],
  });
  return (
    <div className="prose">
      <style>{theme}</style>
      {parse(clean, {
        replace(node) {
          if (!(node instanceof Element)) return;
          if (node.attribs.class?.split(' ').includes('br-snippets')) {
            const files = node.children.filter((x): x is Element => x instanceof Element && x.name === 'pre').map(snippet);
            if (files.length) return <Snippets files={files} />;
          }
          if (node.name === 'pre' && node.children.some((x) => x instanceof Element && x.name === 'code'))
            return <Snippets files={[snippet(node)]} />;
        },
      })}
    </div>
  );
}
