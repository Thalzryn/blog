// 兼容缺少 Array.at 的旧浏览器。
if (!Array.prototype.at) Object.defineProperty(Array.prototype, 'at', {
  configurable: true, writable: true,
  value(index) { const i = Math.trunc(index) || 0; return this[i < 0 ? this.length + i : i]; }
});

function renderMarkdown(source) {
  const renderer = new marked.Renderer();
  // 原始 HTML 只显示文本，文章插图用 Markdown 语法。
  renderer.html = ({text}) => text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  const template = document.createElement('template');
  template.innerHTML = marked.parse(source, {renderer, gfm: true});
  return template.content;
}

function formatArticle(body) {
  for (const table of body.querySelectorAll('table')) {
    const wrap = document.createElement('div');
    wrap.className = 'scroll';
    table.replaceWith(wrap);
    wrap.append(table);
  }
  // Rust 入门示例的轻量着色，保留原代码文本。
  const tokens = /\/\/[^\n]*|"(?:\\.|[^"\\])*"|\b(?:fn|let|mut|const|if|else|for|in|loop|while|return|true|false|use|pub|struct|impl|enum|match|as|i32|u32|f64|bool|char|String)\b|\b\w+!/g;
  for (const code of body.querySelectorAll('pre code.language-rust')) {
    const text = code.textContent;
    code.textContent = '';
    let start = 0;
    for (const match of text.matchAll(tokens)) {
      const word = match[0];
      const span = document.createElement('span');
      span.className = word.startsWith('//') ? 'comment' : word.startsWith('"') ? 'string' : 'keyword';
      span.textContent = word;
      code.append(text.slice(start, match.index), span);
      start = match.index + word.length;
    }
    code.append(text.slice(start));
  }
}
