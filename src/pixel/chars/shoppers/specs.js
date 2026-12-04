// Specs for the 19 pixel shoppers (13 regulars + 6 bosses). Colours are palette names (see PAL in ../../pix.js).
import * as X from './props.js';

const pocket = (c) => (P, G) => { P.r(G.tl + 2, G.tTop + 4, 3, 3, c); };
const apron = (c, trim) => (P, G) => { P.r(G.tl + 1, G.tTop + 3, G.tr - G.tl - 2, G.tBot - G.tTop - 3, c); if (trim) for (let i = 0; i < 3; i++) P.r(G.tl + 2 + i * 3, G.tTop + 3, 1, G.tBot - G.tTop - 3, trim); P.r(G.tl + 3, G.tTop + 7, 5, 3, G.u > 1.3 ? 'white3' : 'white2'); };

export const REGULARS = [
  { id: 'cart-rammer', h: 48, skin: 'skinL3', hairC: 'brown1', shirt: 'blue3', pants: 'green2', shoe: 'ink2', stripe: 'white5', mood: 'angry', stache: 'brown1', sweat: true, sleeve: 'short', prop: X.cart, drop: X.cartDrop, top: X.capTop('red3') },
  { id: 'sample-hog', h: 44, w: 1.45, belly: 1, skin: 'skinL4', hair: 'short', hairC: 'brown3', shirt: 'yellow3', pants: 'purple2', cheeks: true, mood: 'angry', prop: X.sampleTray,
    body: (P, G) => { for (const [x, y] of [[3, 6], [8, 12], [5, 17]]) P.r(G.tl + x, G.tTop + y, 2, 2, 'orange3'); } },
  { id: 'coupon-clipper', h: 44, w: 0.95, skin: 'skinL4', hair: 'bun', hairC: 'grey5', shirt: 'purple3', pants: 'teal2', glasses: true, mood: 'smug', shoe: 'brown2', prop: X.couponFan, body: pocket('pink4') },
  { id: 'bulk-buyer', h: 50, w: 1.4, belly: 1, skin: 'skinD5', hair: 'bald', hairC: 'ink1', hairSides: true, shirt: 'green3', pants: 'steel2', mood: 'angry', stache: 'ink1', shoe: 'white2', prop: X.bulkPack },
  { id: 'impatient-patient', h: 48, w: 0.85, patient: true, skin: 'skinL4', hair: 'tuft', hairC: 'brown3', shirt: 'blue5', pants: 'white4', shoe: 'white3', mood: 'angry', sweat: true, eyeBags: true, prop: X.rxSlip,
    body: (P, G) => { for (const [x, y] of [[2, 5], [6, 10], [3, 15]]) P.r(G.tl + x, G.tTop + y, 1, 1, 'blue4'); P.r(G.tr - 3, G.tTop + 3, 2, G.tBot - G.tTop - 3, 'white5'); } },
  { id: 'coughing-patient', h: 46, w: 1.05, patient: true, sick: true, skin: 'skinL4', hair: 'curly', hairC: 'grey4', shirt: 'purple3', pants: 'purple1', shoe: 'tan3', mood: 'sick', noseC: 'red4', eyeBags: true, prop: X.tissueBox, front: X.germs,
    body: (P, G) => { P.r(G.tl, G.tBot - 6, G.tr - G.tl, 2, 'purple1'); P.r(G.tl + 3, G.tTop + 3, 1, 8, 'purple5'); } },
  { id: 'crutch-swinger', h: 48, patient: true, cast: true, skin: 'skinL3', hair: 'short', hairC: 'ink1', shirt: 'tan5', pants: 'steel3', shoe: 'white4', mood: 'angry', sweat: true, prop: X.crutch,
    body: (P, G) => { P.r(G.tl, G.tTop + 5, G.tr - G.tl, 3, 'white4'); P.r(G.tl + 2, G.tTop + 8, 2, 5, 'white4'); } },
  { id: 'lug-nut-larry', h: 49, w: 1.15, skin: 'skinL3', hair: 'short', hairC: 'brown1', shirt: 'blue3', pants: 'blue3', shoe: 'brown2', beard: 'brown2', mood: 'angry', sleeve: 'long', prop: X.lugWrench, top: X.capTop('red3'),
    body: (P, G) => { P.r(G.tl + 6, G.tTop + 4, 5, 3, 'white5'); P.r(G.tl + 7, G.tTop + 5, 3, 1, 'red3'); P.r(G.tl + 1, G.tBot - 6, 4, 2, 'ink2'); } },
  { id: 'flour-flinger', h: 46, w: 1.15, skin: 'skinL4', hair: 'short', hairC: 'brown3', shirt: 'white5', pants: 'grey2', stache: 'tan3', blush: true, mood: 'angry', prop: X.flourSack, top: X.bakerHat, body: apron('pink4', 'pink5') },
  { id: 'wreath-hurler', h: 47, w: 1.1, skin: 'skinL3', hair: 'short', hairC: 'orange1', shirt: 'red3', pants: 'blue2', beard: 'orange1', mood: 'angry', sleeve: 'long', prop: X.wreath, top: X.beanie('green3', 'white5'),
    body: (P, G) => { for (let i = 0; i < 3; i++) P.r(G.tl + 2 + i * 3, G.tTop + 2, 1, G.tBot - G.tTop - 3, 'red1'); P.r(G.tl, G.tTop + 2, G.tr - G.tl, 2, 'white3'); } },
  { id: 'break-bob', h: 47, w: 1.1, belly: 1, skin: 'skinL2', hair: 'short', hairC: 'ink1', shirt: 'red3', pants: 'tan4', shoe: 'grey2', stache: 'ink1', mood: 'smug', prop: X.lunchBox,
    body: (P, G) => { P.r(G.tl + 2, G.tTop + 1, 1, 8, 'yellow3'); P.r(G.tl + 5, G.tTop + 1, 1, 8, 'yellow3'); P.r(G.tl + 6, G.tTop + 9, 7, 4, 'white5'); P.r(G.tl + 7, G.tTop + 10, 5, 1, 'red3'); P.r(G.tl + 7, G.tTop + 12, 4, 1, 'red3'); } },
  { id: 'demo-dan', h: 48, skin: 'skinL3', hair: 'slick', hairC: 'ink1', shirt: 'white5', pants: 'ink2', shoe: 'ink1', stache: 'ink1', teeth: true, mood: 'smug', prop: X.blender, body: apron('white5', 'red3'),
    top: (P, G) => { P.r(G.x0 - 1, G.y0 + G.hh - 2, 2, 2, 'ink2'); P.r(G.x0 - 3, G.y0 + G.hh - 1, 3, 1, 'ink2'); P.r(G.x0 - 4, G.y0 + G.hh, 1, 1, 'ink2'); } },
  { id: 'pallet-jockey', h: 50, w: 1.2, skin: 'skinD5', hair: 'short', hairC: 'ink1', shirt: 'orange3', pants: 'steel1', shoe: 'brown2', stache: 'ink1', mood: 'angry', prop: X.palletJack, top: X.hardHat,
    body: (P, G) => { P.r(G.tl, G.tTop + 6, G.tr - G.tl, 2, 'yellow5'); P.r(G.tl + 1, G.tBot - 6, G.tr - G.tl - 2, 2, 'yellow5'); } },
];

export const BOSSES = [
  { id: 'line-cutter-lou', h: 60, w: 1.1, arm: 1.1, skin: 'skinL3', hair: 'slick', hairC: 'ink1', shirt: 'yellow3', pants: 'yellow3', shoe: 'ink1', sleeve: 'long', shades: true, mood: 'smug', stache: 'ink1', prop: X.stanchion,
    body: (P, G) => { P.r(G.tl + 4, G.tTop + 1, 5, G.tBot - G.tTop - 1, 'white5'); P.r(G.tl + 5, G.tTop + 3, 3, 10, 'red3'); P.r(G.tl + 2, G.tTop, G.tr - G.tl - 3, 2, 'yellow5'); } },
  { id: 'combo-king', h: 68, w: 1.6, belly: 1, skin: 'skinL4', hair: 'short', hairC: 'orange1', shirt: 'red3', pants: 'red1', shoe: 'yellow3', sleeve: 'long', mood: 'angry', beard: 'orange1', cheeks: true, prop: X.sodaScepter, top: X.hotdogCrown,
    back: (P, G) => { P.line([[-6, G.shY], [-14, G.hipY + 14]], 7, 'red1'); },
    body: (P, G) => { P.r(G.tl + 6, G.tTop + 2, 12, G.tBot - G.tTop - 4, 'white5'); for (let i = 0; i < 5; i++) P.r(G.tl + 12, G.tTop + 4 + i * 4, 2, 2, 'ink1'); P.disc(G.tl + 3, G.tTop + 5, 2, 'yellow3'); } },
  { id: 'sample-hog-supreme', h: 72, w: 1.95, belly: 1.5, torsoH: 1.05, arm: 0.95, headW: 1.1, skin: 'skinL4', hair: 'short', hairC: 'brown3', shirt: 'white5', pants: 'purple2', shoe: 'ink1', cheeks: true, blush: true, mood: 'angry', prop: X.pileTray, top: X.supremeHat,
    body: (P, G) => { for (const [x, y, c] of [[4, 6, 'red3'], [12, 14, 'yellow3'], [7, 22, 'brown3'], [18, 8, 'red3']]) P.r(G.tl + x, G.tTop + y, 3, 3, c); for (const [x, y] of [[9, 10], [20, 18], [3, 16]]) { P.r(G.tl + x, G.tTop + y, 2, 2, 'orange3'); P.r(G.tl + x, G.tTop + y - 2, 1, 2, 'brown3'); } } },
  { id: 'return-ranter', h: 62, w: 0.9, arm: 1.1, skin: 'red5', hair: 'wild', hairC: 'orange3', shirt: 'purple3', pants: 'ink3', shoe: 'ink2', sleeve: 'long', mood: 'angry', glasses: true, eyeBags: true, prop: X.receiptWhip,
    body: (P, G) => { P.r(G.tl + 5, G.tTop + 3, 6, 4, 'white5'); P.r(G.tl + 6, G.tTop + 4, 4, 1, 'red3'); P.r(G.tl + 6, G.tTop + 6, 3, 1, 'ink3'); },
    top: (P, G) => { const f = Math.floor(G.t * 3) % 3; for (let i = 0; i < 3; i++) { const o = (i + f) % 3; P.r(G.x0 + 2 + i * 4, G.y0 - 4 - o * 2, 2 + (o > 0 ? 1 : 0), 2, o === 2 ? 'white3' : 'white5'); } } },
  { id: 'cake-colossus', h: 76, w: 1.9, belly: 0.5, torsoH: 1.1, arm: 1.0, headW: 1.05, skin: 'orange5', hair: 'bald', shirt: 'pink4', pants: 'brown3', shoe: 'brown2', cheeks: true, blush: true, mood: 'angry', top: X.candleHat,
    body: (P, G) => { const w = G.tr - G.tl, h = G.tBot - G.tTop, ty = G.tTop;
      P.r(G.tl - 2, ty + h * 0.6, w + 4, h * 0.4, 'pink4'); P.r(G.tl, ty + h * 0.32, w, h * 0.3, 'white5'); P.r(G.tl + 3, ty + 1, w - 6, h * 0.32, 'blue5');
      P.r(G.tl - 2, ty + h * 0.6, w + 4, 1, 'white5'); P.r(G.tl, ty + h * 0.32, w, 1, 'pink3'); for (let i = 0; i < w; i += 4) P.r(G.tl + i, ty + h * 0.62, 2, 3, 'white5');
      for (let i = 0; i < 7; i++) P.r(G.tl + 2 + (i * 5) % (w - 3), ty + 3 + (i * 7) % (h - 6), 2, 1, ['red4', 'yellow4', 'blue4', 'green4'][i % 4]); } },
  { id: 'lunch-thief', h: 58, skin: 'skinL3', hair: 'short', hairC: 'ink1', shirt: 'green3', pants: 'ink3', shoe: 'ink1', mood: 'smug', top: X.bandit, prop: X.lunchBags,
    body: (P, G) => { P.r(G.tl, G.tTop + 2, G.tr - G.tl, 4, 'red3'); P.r(G.tl + 6, G.tTop + 9, 4, 3, 'white5'); P.r(G.tl + 2, G.tTop + 7, 3, 1, 'ink1'); } },
];
for (const s of [...REGULARS, ...BOSSES]) { s.sleeve = s.sleeve || 'short'; }
