// Adds Traditional Chinese (zh-tw) to the Seoul survival game text: every object with a 'zh-cn'
// value gets 'zh-tw' from OpenCC cn -> twp plus Taiwan vocabulary overrides.
// usage: node scripts/gen-seoul-survival-zh-tw.mjs
import { readFileSync, writeFileSync } from 'node:fs';
import * as OpenCC from 'opencc-js';

const convert = OpenCC.Converter({ from: 'cn', to: 'twp' });
const OVERRIDES = [
  ['出租車', '計程車'],
  ['打車', '叫計程車'],
  ['公交', '公車'],
  ['谷歌地圖', 'Google 地圖'],
  ['手機沒網', '手機沒網路'],
  ['連上網', '連上網路'],
  ['上網', '上網'],
  ['酒店', '飯店'],
  ['便利店', '便利商店'],
  ['紫菜包飯', '韓式飯捲'],
];
const tw = (s) => OVERRIDES.reduce((t, [a, b]) => t.split(a).join(b), convert(s));

const walk = (node) => {
  if (Array.isArray(node)) return node.forEach(walk);
  if (!node || typeof node !== 'object') return;
  if ('zh-cn' in node) node['zh-tw'] = tw(node['zh-cn']);
  Object.values(node).forEach(walk);
};

const path = 'src/data/seoul-survival/game.json';
const data = JSON.parse(readFileSync(path, 'utf8'));
walk(data);
writeFileSync(path, JSON.stringify(data, null, 2) + '\n');
console.log('zh-tw added:', path);
