// 原文仍放在原来的路径。添加新文章只需在这里加一行。
const posts = [
  ['rust-01', 'Rust 第 1 课', '程序入口与格式化输出', '2026.11.26', 'articles/rust-lesson/rust-lesson-1-main.html'],
  ['rust-02', 'Rust 第 2 课', '变量与可变性', '2026.11.26', 'articles/rust-lesson/rust-lesson-2-variable.html']
];
if (location.protocol === 'file:') posts.push(['demo', '离线示例', '体验阅读与返回', '', '']);
