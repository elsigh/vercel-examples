import assert from 'node:assert/strict'
import test from 'node:test'
import { parseMarkdown } from './parse-markdown.ts'

test('escapes raw HTML and attribute-shaped heading text', () => {
  const html = parseMarkdown(
    '# Title" onclick="alert(1)\n\n<img src=x onerror=alert(1)>\n<script>alert(1)</script>'
  )
  assert.match(html, /id="title-onclickalert1"/)
  assert.doesNotMatch(html, /<img|<script| onclick="/)
  assert.match(html, /&lt;img/)
})

test('preserves headings, emphasis, and highlighted code without parsing code as prose', () => {
  const html = parseMarkdown(
    '## Hello & World\n\n**bold** and *italic* and `code`\n\n```js\nconst value = "<script>";\n```'
  )
  assert.match(html, /<h2 id="hello-and-world">Hello &amp; World<\/h2>/)
  assert.match(html, /<strong>bold<\/strong>/)
  assert.match(html, /<em>italic<\/em>/)
  assert.match(html, /<code>code<\/code>/)
  assert.match(html, /<pre><code class="language-js">/)
  assert.doesNotMatch(html, /<script>|&amp;lt;/)
  assert.match(html, /&lt;script/)
})
