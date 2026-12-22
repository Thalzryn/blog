(() => {
  const $ = selector => document.querySelector(selector);
  const mode = document.body.dataset.mode;
  const local = location.protocol === 'file:';
  const tool = mode === 'tool' ? createTool() : null;
  const path = mode === 'blog' ? '/blog' : mode === 'lab' ? '/blog/lab'
    : tool ? '/blog/lab/' + tool.id : '/blog/articles';
  const back = $('.parent-link');
  const parent = back.href;
  const form = $('#prompt');
  const input = $('#command');
  const output = $('#output');
  const directory = $('#directory');
  const links = new Map();
  // 根据当前页面生成顶部命令区。目录名由现有链接提供。
  const actions = {
    ls: '列出当前目录',
    'cd <name>': '进入指定目录',
    fastfetch: '显示站点信息',
    pwd: '显示当前路径',
    whoami: '显示当前用户',
    clear: '清空输出'
  };

  function commandMenu() {
    const menu = document.createElement('div');
    menu.className = 'commands';
    menu.setAttribute('role', 'group');
    menu.setAttribute('aria-label', '可点击命令');
    const { pwd, whoami, clear } = actions;
    const items = tool ? { ...tool.actions, pwd, whoami, clear } : { ...actions };
    if (mode !== 'blog') delete items.fastfetch;
    for (const [cmd, desc] of Object.entries(items)) {
      const button = document.createElement('button');
      button.type = 'button';
      button.dataset.cmd = cmd;
      const name = document.createElement('b');
      name.textContent = cmd;
      button.append(name, desc);
      button.onclick = () => {
        const last = output.lastElementChild;
        run(cmd === 'cd <name>' ? 'ls' : cmd);
        const first = last ? last.nextElementSibling : output.firstElementChild;
        if (first) {
          const top = first.getBoundingClientRect().top;
          if (top < menu.getBoundingClientRect().bottom || output.getBoundingClientRect().bottom > innerHeight) {
            window.scrollBy(0, top - menu.offsetHeight - 12);
          }
        }
        if (cmd === 'clear') window.scrollTo(0, 0);
      };
      menu.append(button);
    }
    const previous = back.parentElement;
    menu.append(back);
    previous.remove();
    return menu;
  }

  if (mode === 'list') {
    for (const [id, title, detail, date] of posts) {
      const a = document.createElement('a');
      const name = document.createElement('b');
      const small = document.createElement('small');
      name.textContent = id + '/';
      small.textContent = detail + '　' + date;
      a.href = 'read.html?id=' + encodeURIComponent(id);
      a.append(name, title, small);
      directory.append(a);
    }
  }
  if (directory) {
    for (const a of directory.querySelectorAll('a')) {
      const url = a.getAttribute('href');
      if (local && mode === 'blog' && !['articles.html', 'category-lab.html'].includes(url)) {
        a.href = new URL(url, 'https://blog.thalzryn.com/');
      }
      links.set(a.querySelector('b').textContent.slice(0, -1), a.href);
    }
    directory.remove();
    directory.removeAttribute('id');
  }

  // 仅从固定文章清单取同源正文，保留正文里的相对链接和插图。
  async function read() {
    const id = new URLSearchParams(location.search).get('id');
    const post = posts.find(row => row[0] === id);
    const article = $('#post');
    if (!post) {
      article.textContent = '找不到文章，请点击或输入 cd ..';
      return;
    }
    const label = '[guest@thalzryn ' + path + '/' + id + ']$';
    $('label').textContent = label;
    $('#cat').textContent = label + ' cat ' + (post[4].split('/').pop() || 'README.md');
    document.title = post[1] + ' · ' + post[2] + ' · 观测日志';
    if (local && id === 'demo') {
      article.append($('#sample').content.cloneNode(true));
      return;
    }
    const url = new URL(post[4], local ? 'https://blog.thalzryn.com/' : location.href);
    article.textContent = '正在读取文章…';
    try {
      if (local || url.origin !== location.origin) throw Error();
      const response = await fetch(url);
      if (!response.ok || new URL(response.url).origin !== location.origin) throw Error();
      const source = await response.text();
      let body;
      if (/\.md$/i.test(url.pathname)) {
        body = renderMarkdown(source);
      } else {
        const doc = new DOMParser().parseFromString(source, 'text/html');
        body = doc.querySelector('article') || doc.querySelector('main');
      }
      if (!body) throw Error();
      body.querySelectorAll('script,style,link,iframe,object,embed,form,button,nav').forEach(n => n.remove());
      for (const node of body.querySelectorAll('*')) {
        for (const attr of [...node.attributes]) {
          if (/^on|^(style|srcset|autofocus)$/i.test(attr.name)) node.removeAttribute(attr.name);
          if (['href', 'src', 'poster'].includes(attr.name) && !attr.value.startsWith('#')) {
            let target;
            try { target = new URL(attr.value, response.url); }
            catch { node.removeAttribute(attr.name); continue; }
            const entry = posts.find(row => new URL(row[4], location.href).href === target.href);
            if (attr.name === 'href' && entry) {
              node.href = 'read.html?id=' + encodeURIComponent(entry[0]);
              continue;
            }
            if (['https:', 'http:', 'mailto:'].includes(target.protocol)) node.setAttribute(attr.name, target.href);
            else node.removeAttribute(attr.name);
          }
        }
      }
      formatArticle(body);
      article.textContent = '';
      article.append(...body.childNodes);
    } catch {
      const link = document.createElement('a');
      link.textContent = post[1] + ' · ' + post[2];
      link.href = url.href;
      article.textContent = local ? '本地双击无法加载正文，请启动静态服务器或在线阅读　' : '无法读取正文，请打开原文　';
      article.append(link);
    }
  }

  function print(text) {
    const line = document.createElement('div');
    line.textContent = text;
    output.append(line);
  }

  function run(text) {
    if (/^cd\s+\.\.$/.test(text)) return location.assign(parent);
    if (mode === 'read') {
      output.textContent = text ? '仅支持 cd ..' : '';
      return;
    }
    if (text === 'clear') {
      output.textContent = '';
      return;
    }
    print($('label').textContent + ' ' + text);
    if (tool && !['pwd', 'whoami', ''].includes(text)) return tool.run(text, output);
    if (text === 'ls') output.append(directory.cloneNode(true));
    else if (text === 'fastfetch' && mode === 'blog') {
      output.append($('#' + text).content.cloneNode(true));
    } else if (text === 'pwd') print(path);
    else if (text === 'whoami') print('guest');
    else if (text.startsWith('cd ')) {
      const name = text.slice(3).trim().replace(/^\.\//, '').replace(/\/$/, '');
      if (links.has(name)) location.assign(links.get(name));
      else print('找不到目录，输入 ls 查看当前目录。');
    } else if (text) print('未知命令，请使用顶部命令。');
  }

  const history = [];
  let pos = 0;
  let draft = '';
  form.addEventListener('submit', event => {
    event.preventDefault();
    const text = input.value.trim();
    if (text) history.push(text);
    pos = history.length;
    draft = input.value = '';
    run(text);
    form.scrollIntoView({block: 'nearest'});
  });
  input.addEventListener('keydown', event => {
    if (event.isComposing) return;
    const key = event.key;
    if (key === 'ArrowUp' || key === 'ArrowDown') {
      event.preventDefault();
      if (pos === history.length) draft = input.value;
      pos = Math.max(0, Math.min(history.length, pos + (key === 'ArrowUp' ? -1 : 1)));
      input.value = pos === history.length ? draft : history[pos];
    } else if (key === 'Tab' && input.value && !event.shiftKey) {
      const choices = ['cd ..', ...[...links.keys()].map(name => 'cd ' + name)];
      if (tool) choices.push(...tool.commands, 'clear', 'pwd', 'whoami');
      else if (mode !== 'read') choices.push('ls', 'clear', 'pwd', 'whoami');
      if (mode === 'blog') choices.push('fastfetch');
      const matches = choices.filter(c => c.startsWith(input.value));
      if (matches.length === 1) {
        event.preventDefault();
        input.value = matches[0];
      }
    } else if (event.ctrlKey && key === 'l' && mode !== 'read') {
      event.preventDefault();
      run('clear');
    } else if (event.ctrlKey && key === 'c' && input.selectionStart === input.selectionEnd) {
      input.value = '';
      pos = history.length;
    }
  });

  if (mode === 'blog') {
    run('fastfetch');
    run('ls');
  } else if (tool) {
    $('label').textContent = '[guest@thalzryn ' + path + ']$';
    // 工具面板独立于命令记录，清屏不会删除按钮或重置勾选。
    const panel = document.createElement('section');
    panel.setAttribute('aria-label', '实验工具');
    output.before(panel);
    tool.show(panel);

  } else if (mode === 'lab' || mode === 'list') {
    run('ls');
  } else read();

  if (mode !== 'read') $('.terminal > header').after(commandMenu());
  form.hidden = false;
  if (matchMedia('(pointer: fine)').matches) {
    input.focus({preventScroll: true});
    document.addEventListener('click', e => {
      if (!e.target.closest('a, input, button, label, select') && !window.getSelection().toString()) {
        input.focus({preventScroll: true});
      }
    });
  }
})();
