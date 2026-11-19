import { highlight } from 'sugar-high'

function escapeHtml(text: string): string {
  return text.replace(
    /[&<>"']/g,
    (character) =>
      ({
        '&': '&amp;',
        '<': '&lt;',
        '>': '&gt;',
        '"': '&quot;',
        "'": '&#39;',
      }[character]!)
  )
}

function inline(text: string): string {
  return escapeHtml(text)
    .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
    .replace(/\*(.*?)\*/g, '<em>$1</em>')
    .replace(/`([^`]+)`/g, '<code>$1</code>')
}

function slugify(text: string): string {
  return text
    .toLowerCase()
    .trim()
    .replace(/\s+/g, '-')
    .replace(/&/g, '-and-')
    .replace(/[^\w-]+/g, '')
    .replace(/--+/g, '-')
}

export function parseMarkdown(content: string): string {
  return content
    .split(/(```\w*\n[\s\S]*?```)/g)
    .map((part, index) => {
      if (index % 2 === 1) {
        const [, language, code] = /^```(\w*)\n([\s\S]*?)```$/.exec(part)!
        return `<pre><code class="language-${language || 'text'}">${highlight(
          code.trim()
        )}</code></pre>`
      }
      return part
        .split('\n\n')
        .map((paragraph) => paragraph.trim())
        .filter(Boolean)
        .map((paragraph) => {
          const heading = /^(#{1,3}) (.*)$/.exec(paragraph)
          if (heading) {
            const level = heading[1].length
            return `<h${level} id="${slugify(heading[2])}">${inline(
              heading[2]
            )}</h${level}>`
          }
          return `<p>${inline(paragraph)}</p>`
        })
        .join('\n')
    })
    .filter(Boolean)
    .join('\n')
}
