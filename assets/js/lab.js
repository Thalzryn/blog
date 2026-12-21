// 每次打开实验独立维护状态，不修改原工具的文件。
function createTool() {
  const id = new URLSearchParams(location.search).get('id');
  const arcana = id === 'arcana';
  if (!arcana && id !== 'mhw') {
    location.replace('category-lab.html');
    return { id: '', show() {}, run() {}, commands: [] };
  }
  const title = arcana ? '奥秘卡占卜 · 三位一体' : '随机武器怪物';
  document.title = title + ' · 观测日志';
  const original = arcana ? 'arcanaDivinationTrinity.html' : 'monsterhunterworlrollweaponmonster.html';
  // position 的绝对值标识同一张牌，正负分别表示正位和逆位。
  const cards = [
    { image: 'https://img.thalzryn.com/blog/arcanaDivination/spire_front.png', meaning: '建筑相关的事情/创造的成功与灵感的乍现。', name: '建筑神之塔 [正位] 建筑与工艺之神比尔格', position: 1 },
    { image: 'https://img.thalzryn.com/blog/arcanaDivination/ewer_front.png', meaning: '学术相关的事情/知识与情感的流动。', name: '河流神之瓶 [正位] 河流与知识之神沙利亚克', position: 2 },
    { image: 'https://img.thalzryn.com/blog/arcanaDivination/bole_front.png', meaning: '大地、农业相关的事情/稳固和丰饶的生命力。', name: '世界树之干 [正位] 大地与丰饶女神诺菲卡', position: 3 },
    { image: 'https://img.thalzryn.com/blog/arcanaDivination/arrow_front.png', meaning: '水、海、船相关的事情/未来的探索和新的冒险。', name: '放浪神之箭 [正位] 海洋与航海女神利姆莱茵', position: 4 },
    { image: 'https://img.thalzryn.com/blog/arcanaDivination/balance_front.png', meaning: '法律、审判相关的事情/光明和公正的审判。', name: '太阳神之衡 [正位] 太阳与审理女神阿泽玛', position: 5 },
    { image: 'https://img.thalzryn.com/blog/arcanaDivination/spear_front.png', meaning: '战斗相关的事情/战斗的胜利和决心。', name: '战争神之枪 [正位] 冰河与战争女神哈罗妮', position: 6 },
    { image: 'https://img.thalzryn.com/blog/arcanaDivination/spire_back.png', meaning: '挑战与苦难的考验。', name: '建筑神之塔 [逆位] 彗星与破坏之神拉尔戈', position: -1 },
    { image: 'https://img.thalzryn.com/blog/arcanaDivination/ewer_back.png', meaning: '情感与知识的阻滞与混乱。', name: '河流神之瓶 [逆位] 行星与命运女神妮美雅', position: -2 },
    { image: 'https://img.thalzryn.com/blog/arcanaDivination/bole_back.png', meaning: '时间的紧迫和自身的不稳定。', name: '世界树之干 [逆位] 重力与光阴之神阿尔基克', position: -3 },
    { image: 'https://img.thalzryn.com/blog/arcanaDivination/arrow_back.png', meaning: '迷失与不安的方向。', name: '放浪神之箭 [逆位] 山岳与放浪之神奥修昂', position: -4 },
    { image: 'https://img.thalzryn.com/blog/arcanaDivination/balance_back.png', meaning: '商业交易的损失和未知的挑战。', name: '太阳神之衡 [逆位] 地底与商贸之神纳尔札尔', position: -5 },
    { image: 'https://img.thalzryn.com/blog/arcanaDivination/spear_back.png', meaning: '冲突的结束和和平的重返。', name: '战争神之枪 [逆位] 双月与慈爱女神梅茵菲娜', position: -6 }
  ];
  const weapons = '大剑 太刀 单手剑 双剑 大锤 狩猎笛 长枪 铳枪 斩击斧 充能斧 操虫棍 轻弩枪 重弩枪 弓箭'.split(' ');
  const monsters = '大贼龙 搔鸟 毒妖鸟 土砂龙 泥鱼龙 飞雷龙 蛮颚龙 雌火龙 眩鸟 浮空龙 大痹贼龙 骨槌龙 风漂龙 惨爪龙 火龙 角龙 麒麟 熔山龙 岩贼龙 樱火龙 爆鳞龙 恐暴龙 熔岩龙 爆锤龙 苍火龙 黑角龙 灭尽龙 炎王龙 炎妃龙 钢龙 尸套龙 绚辉龙 冥灯龙 冰鱼龙 猛牛龙 痹毒龙 浮眠龙 水妖鸟 冰牙龙 迅龙 斩龙 轰龙 碎龙 硫斩龙 霜翼风漂龙 雷颚龙 凶爪龙 冰呪龙 红莲爆鳞龙 雾瘴尸套龙 溟波龙 惶怒恐暴龙 歼世灭尽龙 天地煌啼龙 雷狼龙 黑狼鸟 战痕黑狼鸟 黑轰龙 金火龙 银火龙 金狮子 狱狼龙 冥赤龙 激昂金狮子 猛爆碎龙 霜刃冰牙龙 煌黑龙 黑龙 贝希摩斯 鹿首精 古代鹿首精'.split(' ');
  const special = [18, 32, 63, 69, 70, 71].map(id => monsters[id - 1]);
  const excluded = new Set(special);
  function roll(pool) {
    const name = pick(pool.filter(item => !excluded.has(item)));
    return (pool.indexOf(name) + 1) + ' - ' + name;
  }
  const actions = arcana ? { draw: '抽取三张牌' }
    : { roll: '全部随机', weapon: '随机武器', monster: '随机怪物' };
  const pick = list => list[Math.floor(Math.random() * list.length)];

  function show(output) {
    const heading = document.createElement('p');
    const link = document.createElement('a');
    link.href = 'https://blog.thalzryn.com/lab/' + original;
    link.textContent = '原版工具';
    heading.append(title + '　', link);
    output.append(heading);
    const guide = document.createElement('dl');
    const notes = arcana ? [
      ['抽牌', '洗匀六张大奥秘卡，牌面朝下抽三张。第一张放在中间，第二张放左边，第三张放右边，位置稍高。'],
      ['牌阵', '左边代表过去，中间代表现在，右边代表未来。实际摆牌时横放，网页为了节省空间改为竖放。'],
      ['正位', '图案未颠倒，对应六属性中拥有“星极”神力的十二神。'],
      ['逆位', '图案上下颠倒，对应六属性中拥有“灵极”神力的十二神。'],
      ['注', '《艾欧泽亚百科全书》并没有写出每张牌的含义，大部分牌义都是我自己脑补的。']
    ] : [
      ['随机范围', '14 种武器、71 只怪物。勾选的怪物不会被抽到，取消勾选即可加入抽选。'],
      ['操作', '输入命令或点击顶部命令。结果前的数字是原列表中的编号。']
    ];
    for (const [name, text] of notes) {
      const dt = document.createElement('dt');
      const dd = document.createElement('dd');
      dt.textContent = name;
      dd.textContent = text;
      guide.append(dt, dd);
    }
    output.append(guide);
    if (!arcana) {
      const row = document.createElement('p');
      row.append('排除怪物　');
      for (const name of special) {
        const label = document.createElement('label');
        const box = document.createElement('input');
        box.type = 'checkbox';
        box.checked = excluded.has(name);
        box.onchange = () => box.checked ? excluded.add(name) : excluded.delete(name);
        label.append(box, name);
        row.append(label, '　');
      }
      output.append(row);
    }
  }

  function run(cmd, output) {
    const result = document.createElement('dl');
    function line(key, value) {
      const term = document.createElement('dt');
      const desc = document.createElement('dd');
      term.textContent = key;
      desc.append(value);
      result.append(term, desc);
    }
    if (!Object.prototype.hasOwnProperty.call(actions, cmd)) {
      line('提示', '请使用顶部的实验命令。');
    } else if (arcana) {
      let deck = cards.slice();
      const spread = {};
      for (const key of ['现在', '过去', '未来']) {
        const card = pick(deck);
        spread[key] = card;
        deck = deck.filter(item => Math.abs(item.position) !== Math.abs(card.position));
      }
      const table = document.createElement('table');
      table.setAttribute('aria-label', '三位一体抽牌结果');
      table.style.tableLayout = 'fixed';
      const head = table.createTHead().insertRow();
      const body = table.createTBody();
      const images = body.insertRow();
      const captions = body.insertRow();
      for (const key of ['过去', '现在', '未来']) {
        const { name, image: src, meaning } = spread[key];
        const [title, position, god] = name.split(' ');
        const th = document.createElement('th');
        th.scope = 'col';
        th.textContent = key;
        head.append(th);
        const link = document.createElement('a');
        link.href = src;
        link.target = '_blank';
        link.rel = 'noopener';
        const img = document.createElement('img');
        img.alt = key + ' · ' + name;
        img.width = 153;
        img.addEventListener('error', () => { link.textContent = '查看原图 ↗'; });
        link.append(img);
        images.insertCell().append(link);
        img.src = src;
        captions.insertCell().append(title, document.createElement('br'), position);
        const interpretation = document.createElement('div');
        const deity = document.createElement('strong');
        deity.textContent = god;
        interpretation.append(deity, document.createElement('br'), meaning);
        line(key, interpretation);
      }
      output.append(table, result);
      return;
    } else {
      if (cmd !== 'monster') line('武器', roll(weapons));
      if (cmd !== 'weapon') line('怪物', roll(monsters));
    }
    output.append(result);
  }
  return { id, show, run, actions, commands: Object.keys(actions) };
}
