// 浮羅岸附近整棟整棟的樓（第 52 版）：編號有專屬資料的照街景蓋，其他的照地圖資料上的樣式（b.st：row 店屋、house 住家、flat3 flat6 flat2 組屋、hall、shed）蓋
import { buildBlock } from './blocks_kit.js';
import { BLOCKS, STYLES } from './blocks_data.js';
import { BLOCKS2 } from './blocks_data2.js';
import { BLOCKS3, office } from './blocks_data3.js';
import { BLOCKS4 } from './blocks_data4.js';
import { BLOCKS5 } from './blocks_data5.js';
import { BLOCKS6 } from './blocks_data6.js';
import { BLOCKS7 } from './blocks_data7.js';
import { BLOCKS8 } from './blocks_data8.js';
import { BLOCKS9 } from './blocks_data9.js';
import { BLOCKS10, KMC } from './blocks_data10.js';
import { BLOCKS11 } from './blocks_data11.js';
import { BLOCKS12 } from './blocks_data12.js';
import { BLOCKS13 } from './blocks_data13.js';
import { BLOCKS14 } from './blocks_data14.js';
import { BLOCKS15 } from './blocks_data15.js';
import { BLOCKS16 } from './blocks_data16.js';
import { BLOCKS17 } from './blocks_data17.js';
import { BLOCKS18 } from './blocks_data18.js';
const ALL = { ...BLOCKS, ...BLOCKS2, ...BLOCKS3, ...BLOCKS4, ...BLOCKS5, ...BLOCKS6, ...BLOCKS7, ...BLOCKS8, ...BLOCKS9, ...BLOCKS10, ...BLOCKS11, ...BLOCKS12, ...BLOCKS13, ...BLOCKS14, ...BLOCKS15, ...BLOCKS16, ...BLOCKS17, ...BLOCKS18 };
STYLES.office = office; STYLES.flat6 = KMC();
const rndOf = (id) => { let s = (id * 48271) % 2147483647 || 11; return () => { s = (s * 16807) % 2147483647; return s / 2147483647; }; };
export const isBlock = (b) => !!(ALL[b.id] || (b.st && STYLES[b.st]));
const spec = (b) => ALL[b.id] || (typeof STYLES[b.st] === 'function' ? STYLES[b.st](b, rndOf(b.id)) : STYLES[b.st]);
export const block = { build: (site, kit) => buildBlock(site, kit, spec(site.b)), face: [0, 1] };
// 擋得住視線的高度（給 cull.js）
export const blockSolid = (b) => { const D = spec(b); return D.hall ? null : [Math.max(0, D.H - 1.6), 2.6]; };
