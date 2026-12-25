// @vitest-environment jsdom
import { it, expect } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import { Content } from './Content';
function render(html: string) {
  const div = document.createElement('div');
  div.innerHTML = renderToStaticMarkup(<Content html={html} />);
  return div;
}
it('keeps snippet tabs, indentation, escaped source and One Dark Pro tokens', () => {
  const doc = render(
    '<div class="br-snippets"><pre data-language="ts" data-filename="demo.ts"><code>const x = 2;\n\t&lt;b&gt;</code></pre><pre data-language="css"><code>body {}</code></pre></div>',
  );
  expect(doc.querySelectorAll('button[aria-pressed]')).toHaveLength(2);
  expect(doc.textContent).toContain('demo.ts');
  expect(doc.querySelector('.th-keyword')?.textContent).toBe('const');
  expect(doc.querySelector('code')?.textContent).toContain('\t<b>');
});
it('keeps ordinary WP code and rejects executable markup', () => {
  const doc = render('<p onclick="test()">Hello<script>alert(1)</script></p><pre class="wp-block-code"><code>abc &amp; x</code></pre>');
  expect(doc.querySelector('script,[onclick]')).toBeNull();
  expect(doc.querySelector('pre code')?.textContent).toBe('abc & x');
});
