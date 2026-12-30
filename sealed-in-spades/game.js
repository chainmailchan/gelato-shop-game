{
/* In Spades (first released as "Sealed in Spades"): a spy casino gelato game for the In Spades brand. Plain canvas, no libraries.
   Art is drawn into a 270px tall pixel buffer and scaled up; text is drawn on top at full resolution.
   Chapters 1 (Spades), 2 (Clubs), 3 (Hearts) and 4 (Diamonds). Flavour names and suits live in FL so they are easy to swap. */
const VER = 'v14', KEY = 'sealed_in_spades_v1';
const W = 480, H = 270, FONT = '"Jersey 15",system-ui,sans-serif', FS = 1.25;
const cv = document.getElementById('cv'), ctx = cv.getContext('2d');
const low = document.createElement('canvas'), g = low.getContext('2d');
let S = 1, VW = W, OX = 0, A = 1, texts = [], NOW = 0;
let RW = 0, RH = 0; // the window size the canvas was last fitted to; the frame loop re-fits when it changes (iPhone rotation can fire 'resize' too early)
function resize() {
  RW = innerWidth; RH = innerHeight; const d = window.devicePixelRatio || 1, aw = innerWidth * d, ah = innerHeight * d;
  S = Math.min(aw / W, ah / H); VW = Math.floor(Math.min(aw / S, W * 1.35)); OX = Math.floor((VW - W) / 2);
  cv.width = Math.round(VW * S); cv.height = Math.round(H * S);
  cv.style.width = cv.width / d + 'px'; cv.style.height = cv.height / d + 'px';
  low.width = VW; low.height = H;
}
addEventListener('resize', resize); resize();

/* ---------- pixel drawing ---------- */
let XF = null; // while set, everything is drawn enlarged by XF.s around a fixed point, snapped to whole pixels so it stays crisp
const R = (x, y, w, h, c) => {
  g.fillStyle = c; if (!XF) { g.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); return; }
  const x1 = XF.x + (Math.round(x) - XF.ax) * XF.s, y1 = XF.y + (Math.round(y) - XF.ay) * XF.s, X = Math.round(x1), Y = Math.round(y1);
  g.fillRect(X, Y, Math.max(1, Math.round(x1 + Math.round(w) * XF.s) - X), Math.max(1, Math.round(y1 + Math.round(h) * XF.s) - Y));
};
function box(x, y, w, h, fill, line) { // rectangle with clipped corners
  x = Math.round(x); y = Math.round(y);
  if (line) { R(x + 1, y, w - 2, h, line); R(x, y + 1, w, h - 2, line); if (fill) { R(x + 2, y + 1, w - 4, h - 2, fill); R(x + 1, y + 2, w - 2, h - 4, fill); } }
  else { R(x + 1, y, w - 2, h, fill); R(x, y + 1, w, h - 2, fill); }
}
function disc(cx, cy, r, c) { for (let y = -r; y <= r; y++) { const w = Math.floor(Math.sqrt(r * r + r * .8 - y * y)); if (w >= 0) R(cx - w, cy + y, w * 2 + 1, 1, c); } }
function line(x0, y0, x1, y1, c, t = 1) { const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)))); for (let i = 0; i <= n; i++) R(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, t, t, c); }
function map(rows, x, y, k, pal) { rows.forEach((r, j) => { for (let i = 0; i < r.length; i++) { const c = pal[r[i]]; if (c) R(x + i * k, y + j * k, k, k, c); } }); }
function alpha(a) { A = a; g.globalAlpha = a; }
function T(s, x, y, sz, c, al) { texts.push([String(s), x, y, sz, c, al || 'left', A]); }
function flush() {
  ctx.imageSmoothingEnabled = false; ctx.drawImage(low, 0, 0, VW, H, 0, 0, VW * S, H * S);
  ctx.setTransform(S, 0, 0, S, OX * S, 0); ctx.textBaseline = 'middle';
  for (const [s, x, y, sz, c, al, a] of texts) { ctx.globalAlpha = a; ctx.font = sz * FS + 'px ' + FONT; ctx.fillStyle = c; ctx.textAlign = al; ctx.fillText(s, x, y); }
  ctx.globalAlpha = 1; ctx.setTransform(1, 0, 0, 1, 0, 0); texts = [];
  g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, VW, H); g.setTransform(1, 0, 0, 1, OX, 0);
}
function measure(s, sz) { ctx.font = sz * FS + 'px ' + FONT; return ctx.measureText(s).width; }
function wrap(s, max, sz) { const out = []; let l = ''; for (const w of s.split(' ')) { const t = l ? l + ' ' + w : w; if (l && measure(t, sz) > max) { out.push(l); l = w; } else l = t; } out.push(l); return out; }
const rnd = (a, b) => a + Math.random() * (b - a), ri = n => Math.floor(Math.random() * n);

/* ---------- brand palette, suits, flavours ---------- */
const C = { ink: '#0c0c0d', night: '#0c0c0d', red: '#c9343c', cream: '#f2ede3', brass: '#b9985b', brassD: '#7d6332', wall: '#17171a', wall2: '#232327', wood: '#1d1a19', carpet: '#5a1a22', carpet2: '#6a222b', good: '#6bd46b', warn: '#ffd34d', dim: '#6b655c' };
const SUIT = [
  ['...X...', '..XXX..', '.XXXXX.', 'XXXXXXX', 'XXXXXXX', 'XX.X.XX', '...X...', '..XXX..'],
  ['.XX.XX.', 'XXXXXXX', 'XXXXXXX', 'XXXXXXX', '.XXXXX.', '..XXX..', '...X...'],
  ['..XXX..', '..XXX..', 'XX.X.XX', 'XXXXXXX', 'XX.X.XX', '...X...', '..XXX..'],
  ['...X...', '..XXX..', '.XXXXX.', 'XXXXXXX', '.XXXXX.', '..XXX..', '...X...']];
const suit = (i, cx, cy, k, c) => map(SUIT[((Math.floor(i) % 4) + 4) % 4], Math.round(cx - 3.5 * k), Math.round(cy - 3.5 * k), k, { X: c });
const suitCol = i => i % 2 ? C.red : C.ink;
// r is the card rank (release order, never quality). The cocktail has no rank yet, so it shows a small glass.
const FL = [
  { n: 'Dark Chocolate', r: 'A', c: '#3a2219', d: '#1f110c', t: '#fff' },
  { n: 'Coffee', r: '2', c: '#8a5530', d: '#5f381d', t: '#fff' },
  { n: 'Gianduja', r: '3', c: '#cf9a62', d: '#9c6c3c', t: '#0c0c0d' },
  { n: 'Pistachio', r: '4', c: '#93bf52', d: '#64902f', t: '#0c0c0d' },
  { n: 'Vanilla', r: '5', c: '#f6e7b4', d: '#cdb878', t: '#0c0c0d' },
  { n: 'Old Fashioned', r: '', c: '#e8802a', d: '#b0561a', t: '#fff' },
  { n: 'Hojicha', r: 'A', s: 2, c: '#a8563a', d: '#7a3a24', t: '#fff' },
  { n: 'Matcha', r: '2', s: 2, c: '#4f7d2a', d: '#345a18', t: '#fff' },
  { n: 'Chrysanthemum', r: '3', s: 2, c: '#f0c93a', d: '#c49a1a', t: '#0c0c0d' },
  { n: 'Earl Grey Marteani', r: '', s: 2, c: '#b9aed6', d: '#8a7eb0', t: '#0c0c0d' },
  { n: 'Mandarin Orange', r: 'A', s: 3, c: '#ee7a1c', d: '#b85608', t: '#fff' }, // a sorbetto: the ace of diamonds
  { n: 'Mango', r: 'A', s: 1, c: '#f7b52e', d: '#c98a10', t: '#0c0c0d' }, // not used: mango is a sorbetto only (id 16)
  { n: 'Lemon', r: 'A', s: 1, c: '#f3ee8c', d: '#c9c35a', t: '#0c0c0d' },
  { n: 'Pear', r: '2', s: 1, c: '#b9cf7a', d: '#8aa24e', t: '#0c0c0d' },
  { n: 'Pina Colada', r: '', s: 1, c: '#fbf5dc', d: '#d6cda8', t: '#0c0c0d' },
  { n: 'Tiramisu', tira: 1, c: '#6b4226', d: '#3f2616', t: '#fff' },
  { n: 'Mango', r: '2', s: 3, c: '#ffc94a', d: '#d39a1c', t: '#0c0c0d' },
  { n: 'Red Dates & Longan', r: '3', s: 3, c: '#a8473a', d: '#742a22', t: '#fff' },
  { n: 'Espresso Martini', r: '', s: 3, c: '#5a3a28', d: '#38221a', t: '#fff' }]; // not a gelato: a tray of portions that sits in the display
const TIRA = 15, TMAX = 6;
// Each night shows a few of the flavours. Everything in play (pans, orders, trays) counts pans from the left, and fl() turns that into the flavour.
let ABS = false; // true while an instruction picture is drawn: those name flavours directly
const fl = i => FL[ABS || !G || !G.F ? i : G.F[i]];

/* ---------- balance ---------- */
const READY = 6, LAST = 19, SPD = 140, CSPD = 52, QMAX = 10;
const MODES = {
  relaxed: { n: 'Relaxed', drain: .55, gap: [9, 13], rush: [6.5, 9], tk: 1, peek: 6, start: 5, low: 2, goal: [40, 45, 50, 55, 60, 65, 70, 75, 80, 90, 95, 100, 105, 110, 120, 125, 130, 135, 140, 150], ex: 40 },
  normal: { n: 'Normal', drain: .8, gap: [6.5, 10], rush: [4.5, 7], tk: .7, peek: 4, start: 4, low: 0, goal: [55, 60, 65, 70, 80, 85, 90, 95, 100, 110, 115, 120, 125, 130, 140, 145, 150, 155, 160, 170], ex: 35 } };
let MODE = 'relaxed';
const DAYS = [
  { nf: 2, taste: 0, guests: [], gap: 1.15 },
  { nf: 3, taste: .3, guests: ['colonel'], gap: 1.05, music: 1 },
  { nf: 4, taste: .3, guests: [], gap: 1, music: 1, seal: .4 },
  { nf: 5, taste: .25, guests: ['dame'], gap: 1, music: 1, seal: .35, secret: .3 },
  { nf: 6, taste: .25, guests: ['colonel', 'dame'], gap: .92, music: 1, seal: .35, secret: .3 },
  // chapter 2: fl lists the flavours on display, nw is the new one (its pan starts low)
  { fl: [0, 2, 3, 4, 5, 6], nw: 6, taste: .25, guests: [], gap: .95, music: 1, seal: .3, secret: .25 },
  { fl: [0, 2, 4, 5, 6, 7], nw: 7, taste: .2, guests: [], gap: .95, music: 1, seal: .25, secret: .2, set: .3 },
  { fl: [0, 2, 5, 6, 7, 8], nw: 8, taste: .25, guests: ['sage'], gap: .92, music: 1, seal: .25, secret: .2, set: .25 },
  { fl: [0, 2, 5, 6, 7, 8], taste: .2, guests: [], gap: .92, music: 1, seal: .2, secret: .2, set: .2, coll: .3 },
  { fl: [0, 5, 6, 7, 8, 9], nw: 9, taste: .2, guests: ['sage', 'clover'], gap: .9, music: 1, seal: .2, secret: .2, set: .2, coll: .25 },
  // chapter 3: tiramisu (TIRA) takes the last place in the display from night 12
  { fl: [0, 2, 6, 7, 9, 12], nw: 12, taste: .2, guests: [], gap: .92, music: 1, seal: .2, secret: .2, set: .2, coll: .2 },
  { fl: [0, 6, 7, 9, 12, TIRA], taste: .2, guests: [], gap: .92, music: 1, seal: .2, secret: .15, set: .2, coll: .2, tira: .35 },
  { fl: [0, 6, 9, 12, 13, TIRA], nw: 13, taste: .2, guests: ['valentine'], gap: .9, music: 1, seal: .2, secret: .15, set: .2, coll: .2, tira: .3 },
  { fl: [0, 5, 9, 12, 13, TIRA], taste: .15, guests: [], gap: .9, music: 1, seal: .15, secret: .15, set: .2, coll: .2, tira: .3, copy: .3 },
  { fl: [0, 9, 12, 13, 14, TIRA], nw: 14, taste: .15, guests: ['valentine', 'rose'], gap: .88, music: 1, seal: .15, secret: .15, set: .2, coll: .2, tira: .3, copy: .25 },
  // chapter 4: sorbetti are diamonds. Old Fashioned and Mandarin Orange look alike, so they never share a display.
  { fl: [0, 9, 12, 14, 10, TIRA], nw: 10, taste: .15, guests: [], gap: .9, music: 1, seal: .15, secret: .15, set: .2, coll: .2, tira: .25, copy: .2 },
  { fl: [0, 9, 14, 10, 16, TIRA], nw: 16, taste: .15, guests: [], gap: .9, music: 1, seal: .15, secret: .15, set: .15, coll: .15, tira: .25, copy: .2, rush: .3 },
  { fl: [0, 9, 13, 10, 17, TIRA], nw: 17, taste: .15, guests: ['sterling'], gap: .88, music: 1, seal: .15, secret: .15, set: .15, coll: .15, tira: .25, copy: .2, rush: .25 },
  // no tiramisu on the last two nights: six pans give Four Suits four combinations
  { fl: [0, 3, 9, 14, 10, 17], taste: .15, guests: [], gap: .88, music: 1, seal: .15, secret: .1, set: .1, coll: .15, copy: .15, rush: .2, four: .3 },
  { fl: [5, 3, 9, 14, 18, 17], nw: 18, taste: .15, guests: ['sterling', 'joker'], gap: .86, music: 1, seal: .15, secret: .1, set: .1, coll: .15, copy: .15, rush: .2, four: .25 }];
const CHS = [{ flag: 'cellar', done: 'done', suit: 0, n: 'cellar' }, { flag: 'tea', done: 'done2', suit: 2, n: 'tea room' }, { flag: 'garden', done: 'done3', suit: 1, n: 'garden' }, { flag: 'pent', done: 'done4', suit: 3, n: 'penthouse' }];
const UPS = [
  { k: 'chill2', n: 'Second chiller', lv: [[80, 'Chill two trays at once']] },
  { k: 'shoes', n: 'Polished shoes', lv: [[70, 'Walk 15% faster'], [180, 'Walk 30% faster'], [320, 'Walk 45% faster', 5]] },
  { k: 'pan', n: 'Deeper pans', lv: [[80, 'Pans hold 11 scoops, not 8'], [200, 'Pans hold 14 scoops'], [340, 'Pans hold 17 scoops', 5]] },
  { k: 'window', n: 'Smart chiller', lv: [[70, 'Trays stay ready longer'], [170, 'Ready for much longer']] },
  { k: 'rope', n: 'Velvet rope', lv: [[110, 'Everyone is more patient'], [260, 'Much more patient']] },
  { k: 'turbo', n: 'Turbo freezer', lv: [[130, 'Batches churn faster'], [300, 'Batches churn much faster', 5]] },
  { k: 'jar', n: 'Bigger tip jar', from: 2, lv: [[90, 'Every customer tips $1 more'], [260, 'Every customer tips $2 more', 5]] },
  { k: 'memo', n: 'Good memory', from: 3, lv: [[90, 'Secret orders stay up twice as long']] }];

/* ---------- story ---------- */
const STORY = [
  ['The cheapest pitch in the Grand Royale is a strip of lobby between the casino doors and a potted palm tree. You hang up your sign, IN SPADES, and set out your first two flavours.',
    'A man in a dinner jacket reads the sign, looks at the gelato spade in your hand, and nods very slowly. "So it is true," he says. "The Spade is here."',
    'The hotel is full of secret agents, and from tonight every one of them believes your counter is a front for a spy operation. It is not. You just sell gelato.'],
  ['There was a note under the tip jar this morning: "PACKAGE RECEIVED. SMOOTH. NO ICE CRYSTALS. EXCELLENT WORK." You did not know it was work.',
    'Gianduja joins the display tonight. A gentleman with a monocle is expected. He has sent word ahead that he requires three scoops and absolute discretion.'],
  ['Pistachio tonight, and takeaway. You bought a roll of seals, so nobody can say a tub was opened on the way home. Each one reads: UNBROKEN = UNOPENED.',
    'Three guests have photographed the seal. One saluted it.'],
  ['Vanilla arrives. So does a new habit: some guests now slide their order across the counter face down, then study the ceiling.',
    '"The palm tree has ears," one of them whispers. You check. It is a palm tree.'],
  ['A stranger stopped by after closing and asked for something "churned, not stirred". You had no idea what that meant, so you made an Old Fashioned cocktail-flavoured gelato. It goes on sale tonight.',
    'Colonel Blackwood and Lady Blackwood will both visit. They work for the same people and do not trust each other at all.',
    'Nobody in the casino has placed a bet since you opened. They are all too busy watching your counter.'],
  ['The cellar changed nothing. You still sell gelato, and the Spades still salute it. But the quiet people from the corner have joined the queue at last. They carry teacups and speak very softly. They are the Clubs.',
    'For them you add Hojicha, a roasted tea. Its card is the Ace of Clubs, so you now have two aces. From tonight every card shows its suit.'],
  ['The Clubs never buy one tub. They buy three small ones on a tray, all different, and share them without a word. The set is called Three of a Kind.',
    'Matcha joins the display. A lady studies it for a long time, then tells you the green is "a very clear answer". You were not aware of a question.'],
  ['Chrysanthemum joins the display. The Clubs take it as a peace offering, because in their line of work flowers always mean something. You chose it because it tastes nice.',
    'Professor Sage is expected tonight. The Clubs say he has not raised his voice since 1987.'],
  ['Some guests now order, nod, and walk away. They come back later to collect, as if nothing had happened. The Clubs call this a "dead drop". You call it a collection, and you have put up a shelf.',
    'The Spades have noticed the shelf. Two of them are guarding it. Nobody asked them to.'],
  ['The stranger came back after closing. "Churned, not stirred," the stranger said again, more slowly, as if that helped. This time you were sure it meant a martini. You only had tea, so you made an Earl Grey Marteani gelato: a cocktail flavour made with Earl Grey tea.',
    'Professor Sage and Miss Clover will both visit. The Spades are watching the Clubs. The Clubs are watching the Spades. Everybody is holding a small tub.'],
  ['The tea room changed nothing either. The agents are still sure your counter is a spy operation. And a new crowd has arrived, dressed in red. They sigh a great deal. They are the Hearts, and every one of them is in love with somebody from another agency.',
    'For them you add Lemon, the Ace of Hearts. Hearts are printed in red, so they are easy to spot.'],
  ['You now sell tiramisu, and you have added three words to your sign: PICK ME UP. It is what "tiramisu" means. By midnight, four agents had asked where and when you wished to be picked up.',
    'The tiramisu takes the last place in the display.'],
  ['Pear joins the display. A Heart bought a tub, wrote a name on the lid, and left it on the shelf for a Club. The Club has not collected it. The Heart has been watching the shelf for two hours.',
    'Captain Valentine is expected tonight. He has fallen in love eleven times this week. It is Tuesday.'],
  ['There is a new habit. A Heart reaches the counter, looks at the guest standing next to them, and says: "I will have what they are having." They believe this is subtle.'],
  ['The stranger came back. "Churned. Not. Stirred." You tried again. Something with a little umbrella, you thought, and made a Pina Colada gelato: a cocktail flavour of pineapple and coconut.',
    'Captain Valentine and Madame Rose will both visit. They are in love with each other, and each is certain the other has not noticed.'],
  ['The roof garden changed nothing. But summer has arrived, and with it the Diamonds, dressed in white. They are quick, cheerful and very direct. One of them looked at your counter and said, "Oh, good. Gelato." Nobody has ever said that to you before. Everybody else still thinks you are a spy.',
    'For them you add sorbetto. Mandarin Orange is the Ace of Diamonds. Diamonds are printed in red, like hearts.'],
  ['Mango sorbetto joins the display. The Diamonds do not whisper, wear dark glasses or leave notes. They simply order.',
    'Some of them are in a great hurry. The hotel\'s summer gala is this week, and the Diamonds are organising it.'],
  ['Red Dates and Longan sorbetto joins the display. The other agencies have noticed that the Diamonds are not afraid of you. They have decided the Diamonds must know something. The Diamonds do. They know it is gelato.',
    'Miss Sterling is expected tonight. She has told everyone the truth about your counter. Nobody believed her.'],
  ['The gala is tomorrow. Tonight, to be diplomatic, guests are ordering one small tub from each suit. They call it Four Suits.',
    'The gala committee has bought every tray of tiramisu you can make. Pistachio takes its place in the display, so there are two spades and two diamonds to choose from.'],
  ['Gala night. The stranger is back. "Churned. Not. Stirred." This time you are ready: an Espresso Martini sorbetto, a cocktail flavour made with coffee. All four of your cocktail flavours are in the display, one for each suit.',
    'Miss Sterling will visit, and so will the stranger. Every agency is in the lobby tonight. Nobody is betting.']];
const TIPS = [
  [[{ h: 'How to serve' }, 'Tap things in order and your server walks to each. Red numbers show the queue. Tap the server to cancel them all.', 'Each flavour is a card: A, 2, 3 and so on. Tap Tubs, then the flavours on the customer\'s order, then the customer. A wrong tub goes in the Trash.', { demo: 'serve' }],
    [{ h: 'How to make gelato' }, 'Tap the Batch freezer and pick a flavour. When it shows !, tap it again to take the tray, then tap the Chiller.', 'Take the tray out while the bar is green and tap the matching pan to refill it. Too early is too soft. Too late and it freezes hard and must go in the Trash.', { demo: 'make' }],
    [{ h: 'Before you open' }, 'Doors open at 20:00. The pans will not last the night, so use the quiet time to get a batch going.', 'Hearts are patience. Happier customers tip more. Tap the floor behind the counter to walk there and wait.']],
  [[{ h: 'New tonight: tastes' }, 'Gianduja, the 3, joins the display. Its pan starts low.', 'Some customers want a taste first. With empty hands tap that flavour, then the customer. A taste gives back a heart, and then they order.', { demo: 'taste' }],
    [{ h: 'New tonight: the gramophone' }, 'Queue getting restless? Tap the Gramophone. For ten seconds the music refills everyone\'s hearts.', 'Then it needs a rest before it will play again.', { demo: 'music' }]],
  [[{ h: 'New tonight: seals' }, 'Pistachio, the 4, joins the display. Its pan starts low.', 'A black tub on an order means a sealed takeaway. Scoop the flavours first, then tap Seals, then the customer. A seal pays $1 extra. A seal nobody asked for is a wrong order.', { demo: 'seal' }]],
  [[{ h: 'New tonight: secret orders' }, 'Vanilla, the 5, joins the display. Its pan starts low.', 'Customers in dark glasses order face down. With empty hands, tap them to turn the card over. It turns back after a few seconds, so remember it. Tap again for another look.', { demo: 'secret' }]],
  [[{ h: 'New tonight: Old Fashioned' }, 'Your first cocktail flavour joins the display, marked with a small glass. Its pan starts low, and there are six pans now.', 'Colonel Blackwood and Lady Blackwood each want tastes, then three scoops. Start your batches early.']],
  [[{ h: 'New tonight: clubs' }, 'Hojicha joins the display as the Ace of Clubs. Its pan starts low.', 'There are now two aces, so every card shows its suit next to its rank. Check both before you scoop. The colours help too.', 'The display holds six flavours, so the line-up changes a little each night.']],
  [[{ h: 'New tonight: Three of a Kind' }, 'Matcha, the 2 of clubs, joins the display. Its pan starts low.', 'An order of three small tubs is a set. Tap Sets instead of Tubs, then three different flavours, then the customer. A set pays $3 extra.', { demo: 'set' }]],
  [[{ h: 'New tonight: Chrysanthemum' }, 'Chrysanthemum, the 3 of clubs, joins the display. Its pan starts low.', 'Professor Sage wants two tastes, then three scoops. Nothing else is new tonight.']],
  [[{ h: 'New tonight: collections' }, 'Some customers order, leave, and come back. Their order waits on a ticket above the Shelf.', 'Make the tub and tap the Shelf to leave it there. When they return, tap the Shelf, then the customer. A collection pays $2 extra.', { demo: 'collect' }]],
  [[{ h: 'New tonight: Earl Grey Marteani' }, 'Your second cocktail flavour joins the display, marked with a small glass and a club. Its pan starts low.', 'Professor Sage and Miss Clover each want tastes, then three scoops. Start your batches early.']],
  [[{ h: 'New tonight: hearts' }, 'Lemon joins the display as the Ace of Hearts. Its pan starts low.', 'Hearts are the fruit flavours. Their suit is printed in red, so an ace of hearts is easy to tell from the other aces.']],
  [[{ h: 'New tonight: tiramisu' }, 'Some customers want a portion of tiramisu, with a tub or on its own. With empty hands, tap the Tiramisu tray, then the customer. A portion pays $4.', 'When the tray is empty, tap it to make a new one. It takes a few seconds to set.']],
  [[{ h: 'New tonight: Pear' }, 'Pear, the 2 of hearts, joins the display. Its pan starts low.', 'Captain Valentine wants two tastes, then three scoops. Nothing else is new tonight.']],
  [[{ h: 'New tonight: the same, please' }, 'A customer whose bubble shows a heart and an arrow wants the same order as the guest next to them. Make that order twice. It pays $2 extra.', 'If the other guest leaves first, the bubble shows the order itself.']],
  [[{ h: 'New tonight: Pina Colada' }, 'Your third cocktail flavour joins the display, marked with a small glass and a red heart. Its pan starts low.', 'Captain Valentine and Madame Rose each want tastes, then three scoops. Start your batches early.']],
  [[{ h: 'New tonight: diamonds' }, 'Mandarin Orange sorbetto joins the display as the Ace of Diamonds. Its pan starts low.', 'Diamonds are the sorbetti. Their suit is printed in red, like hearts, so check the shape as well as the colour.']],
  [[{ h: 'New tonight: in a hurry' }, 'Mango sorbetto, the 2 of diamonds, joins the display. Its pan starts low.', 'A customer marked "in a hurry" loses hearts faster than the others. Serve them first. They pay $3 extra.']],
  [[{ h: 'New tonight: Red Dates and Longan' }, 'Red Dates and Longan sorbetto, the 3 of diamonds, joins the display. Its pan starts low.', 'Miss Sterling wants two tastes, then three scoops. Nothing else is new tonight.']],
  [[{ h: 'New tonight: Four Suits' }, 'A Four Suits order is four small tubs: one spade, one club, one heart and one diamond. Tap Sets, then the four flavours shown, then the customer. It pays $5 extra.', 'Tonight the Sets tray holds four tubs. Three of a Kind orders still take three.', 'There are two spades and two diamonds in the display, so read each Four Suits order. No tiramisu tonight.']],
  [[{ h: 'New tonight: Espresso Martini' }, 'Your fourth cocktail flavour joins the display, marked with a small glass and a red diamond. Its pan starts low.', 'Miss Sterling and the stranger each want tastes, then three scoops. Start your batches early.']]];
const CHAT4 = ['It is gelato. I keep telling them. They keep taking notes.', 'No code word. I would just like a sorbetto, please.', 'The gala needs four hundred chairs. I have found nine.', 'Lovely evening. Lovely counter. That is the whole message.', 'The man behind the palm tree is not hiding very well.', 'Mandarin Orange. I mean the flavour. Only the flavour.', 'Everyone here is so serious. Have they tried the mango?', 'I asked a Spade the time. He asked who sent me.'];
const CHAT3 = ['Do not tell the Club in the green tie that I asked about him.', 'I am not in love. I am gathering intelligence. Constantly.', 'Pick me up at eight, your sign says. I shall be ready.', 'She saluted the seal. I have never felt so alive.', 'Is the lemon for me? Say nothing. I know.', 'My heart is a secret. Everybody has been briefed.', 'One portion of tiramisu. Two spoons. Do not ask.', 'I wrote him a letter in invisible ink. He has not replied.'];
const CHAT2 = ['The tea room closes at nine. We stay until four.', 'I do not work for anyone. They told me to say that.', 'A Spade smiled at me. I have reported it.', 'We prefer to queue in silence. Thank you for asking.', 'Is the matcha a signal? Please do not answer.', 'I have been here every night. You have not seen me. Good.', 'Three small tubs. No witnesses.', 'The roulette wheel has still not been spun. We checked.'];
const CHAT = ['Everyone here is a professional gambler. Nobody seems to be gambling.', 'I am here for the conference. Do not ask which one.', 'Is it true you are the Spade? Forget I asked.', 'Six hours at the roulette table. Nobody has spun it.', 'The quiet people drinking tea in the corner are not with us. Remember that.', 'Somebody left a joker in my shoe.', 'My wife thinks I am at home. I think she is at home. We are both at table nine.', 'Rank means nothing here. I respect that.'];
const GUEST = {
  colonel: { n: 'Colonel Blackwood', hi: ['', 'The moon is full. As am I, nearly.', '', '', 'Do not look at Lady Blackwood.'], ok: 'Outstanding. Burn the recipe.', bad: 'Spades will hear of this.' },
  dame: { n: 'Lady Blackwood', hi: ['', '', '', 'I was never here. Three scoops.', 'Do not look at the Colonel.'], ok: 'Divine. Trust no one.', bad: 'Spades never forgets.' },
  sage: { n: 'Professor Sage', hi: { 7: 'Good evening. I was told to say nothing else.', 9: 'Miss Clover is not here. Neither am I.' }, ok: 'Most calming. Thank you.', bad: 'I am almost annoyed.' },
  clover: { n: 'Miss Clover', hi: { 9: 'I only came for the tea. This is not tea. Three scoops.' }, ok: 'Delightful. We never spoke.', bad: 'I shall mention this, quietly.' },
  valentine: { n: 'Captain Valentine', hi: { 12: 'Good evening. Has anyone asked about me? Anyone at all?', 14: 'Madame Rose must not see me. Is my hair all right?' }, ok: 'Magnificent. I am in love again.', bad: 'My heart is broken. Again.' },
  sterling: { n: 'Miss Sterling', hi: { 17: 'Good evening. I am here for the sorbetto. That is all.', 19: 'Happy gala. I told them it was gelato. They wrote it down as a code.' }, ok: 'Delicious. See? Just gelato.', bad: 'Oh. That is a pity.' },
  joker: { n: 'The Stranger', hi: { 19: 'Churned. Not. Stirred. One more try.' }, ok: 'At last.', bad: 'Not yet.' },
  rose: { n: 'Madame Rose', hi: { 14: 'The Captain must not see me. Is he looking?' }, ok: 'Exquisite. Tell no one I smiled.', bad: 'I have been disappointed before. Never by gelato.' } };
const PENT = [[{ h: 'After closing' }, 'The gala ends. On your counter lies the last joker. "RIGHT GLASS. COME UP."', 'The lift has a button it did not have yesterday. It is marked P.']];
const ENDING4 = [
  [{ h: 'The penthouse' }, 'An old man in a purple dinner jacket is sitting by the window, finishing a tub of Espresso Martini sorbetto. "Churned, not stirred," he says. "For forty years I have asked for that. People kept bringing me drinks."', 'He has lived in this hotel longer than anyone. He has watched four agencies watch each other across the lobby and never agree on anything. "Until your counter," he says. "They all queue for it."'],
  [{ h: 'The truce' }, 'The next evening he came down to the lobby for the first time in years and ordered a Four Suits for the table: Old Fashioned, Earl Grey Marteani, Pina Colada and Espresso Martini. One agent from each agency sat down to share it.', 'They signed a truce on a napkin. The Spades insisted it be sealed. The Clubs made tea. The Hearts cried. The Diamonds, who had said from the start that it was only gelato, said, "We did tell you."'],
  [{ h: 'The end' }, 'Your counter is still in the lobby. The sign still says IN SPADES. Nobody in the casino has placed a bet.', 'Thank you for playing In Spades.']];
const GARDEN = [[{ h: 'After closing' }, 'The lobby empties. Under the tiramisu tray lies a joker. On the back, in neat handwriting: "WARMER. THE ROOF GARDEN. THE ROSES ARE THIRSTY."', 'The lift goes up one floor further than its buttons admit.']];
const ENDING3 = [
  [{ h: 'Inside the gate' }, 'A table laid for two. Only one chair has been used. A dish of your tiramisu, scraped perfectly clean, and a tub of Pina Colada with its seal broken very neatly.', 'Against the candle leans another joker. "WARMER. WRONG GLASS. ONE MORE TRY."'],
  [{ h: 'End of chapter 3' }, 'Downstairs, the Hearts are writing a report about you. It is eleven pages long and mostly about your eyes.', 'By the lobby doors, a woman in white is watching your counter and smiling. "It is just gelato, is it not?" she says. "How wonderful." Diamonds, apparently.', 'Chapter 4 is now open on the main menu.']];
function finishCh(k) { const C = CHS[k]; if (!SAVE[C.done]) { SAVE[C.done] = true; if (k < 3) { SAVE.day = Math.max(SAVE.day, k * 5 + 5); SAVE.cur = k * 5 + 5; MCH = -1; } } store(); show([ENDING, ENDING2, ENDING3, ENDING4][k], () => { SCENE = 'menu'; }); }
const chWait = () => SAVE ? CHS.findIndex(C => SAVE[C.flag] && !SAVE[C.done]) : -1, chGo = k => show([CELLAR, TEA, GARDEN, PENT][k], OPENERS()[k]);
const OPENERS = () => [openCellar, openTea, openGarden, openPent];
const chOpen = () => 1 + (SAVE && SAVE.done ? 1 : 0) + (SAVE && SAVE.done2 ? 1 : 0) + (SAVE && SAVE.done3 ? 1 : 0), nightOpen = n => SAVE.day >= n && (n < 5 || SAVE[CHS[Math.floor(n / 5) - 1].done]);
const TEA = [[{ h: 'After closing' }, 'The lobby empties. On the collection shelf sits a ticket nobody ordered. It is a joker. On the back, in neat handwriting: "CLOSER. THE TEA ROOM. AFTER HOURS. PUT THE KETTLE ON."', 'The tea room is at the end of the corridor. The door is open and the stove is ready.']];
const ENDING2 = [
  [{ h: 'Inside the cabinet' }, 'No documents. No microfilm. One tub of your Earl Grey Marteani, scraped perfectly clean, and a teacup that is still warm.', 'Under the cup is another joker. "RIGHT IDEA. WRONG MARTINI. KEEP GOING."'],
  [{ h: 'End of chapter 2' }, 'In the tea room, the Clubs are writing a report about you. It says you answered every question without saying a word.', 'Back in the lobby, somebody has left a single red rose on your counter. The note reads: "From an admirer. Possibly several." Hearts, apparently.', 'Chapter 3 is now open on the main menu.']];
const CELLAR = [[{ h: 'After closing' }, 'The lobby empties. Under the tip jar lies a playing card. It is a joker. On the back, in neat handwriting: "CHURNED. CLOSE. NOT YET. THE CELLAR. COME ALONE. MIND THE CAT."', 'The stairs behind the potted palm tree go down much further than they should.']];
const ENDING = [
  [{ h: 'Behind the door' }, 'No gold. No secret plans. A small table laid for one, a candle still burning, and five of your tubs, scraped perfectly clean. Every seal has been broken very neatly.', 'Against the last tub leans another joker. "RIGHT IDEA. WRONG DRINK. KEEP GOING."'],
  [{ h: 'End of chapter 1' }, 'Upstairs, the Spades are filing a report about you. It says you are the calmest professional they have ever met.', 'In the corner of the lobby, some very quiet people are drinking tea and watching your counter. Clubs, apparently.', 'Chapter 2 is now open on the main menu.']];

/* ---------- save and night setup ---------- */
let G, MCH = -1, SAVE = null, SCENE = 'menu', PAGES = [], PG = 0, AFTER = null, DEMO0 = 0, confirmNew = false;
function load() { try { const v = JSON.parse(localStorage.getItem(KEY)); if (v && typeof v.day === 'number' && v.up) { [0, 1, 2].forEach(k => { if (v[CHS[k].done] && v.day < k * 5 + 5) v.day = v.cur = k * 5 + 5; }); return v; } } catch (e) { } return null; }
function store() { try { localStorage.setItem(KEY, JSON.stringify(SAVE)); } catch (e) { } }
function fresh() { SAVE = { day: 0, cur: 0, bank: 0, up: {}, stars: [], mode: MODE, cellar: false, done: false }; MCH = -1; store(); }
const L = { cups: { x: 22, y: 36, w: 38, h: 46, px: 41 }, trash: { x: 68, y: 54, w: 24, h: 28, px: 80 }, freezer: { x: 286, y: 26, w: 54, h: 58, px: 313 }, chill: [{ x: 348, y: 26, w: 58, h: 58, px: 377 }, { x: 412, y: 26, w: 58, h: 58, px: 441 }], pan: [], seal: { x: 40, y: 110, w: 30, h: 30, px: 55 }, set: { x: 2, y: 108, w: 32, h: 32, px: 18 }, shelf: [{ x: 151, y: 65, w: 59, h: 24, px: 180 }, { x: 212, y: 65, w: 59, h: 24, px: 241 }], music: { x: 78, y: 104, w: 32, h: 36, px: 94 }, spots: [{ cx: 364, cy: 230, px: 364 }, { cx: 436, cy: 230, px: 436 }] };
const PY = 116, LINEY = 260;
function mkDay(d) {
  const M = MODES[MODE], D = DAYS[d], F = D.fl || Array.from({ length: D.nf }, (_, i) => i), nf = F.length, u = (SAVE && SAVE.up) || {}, lv = k => u[k] | 0, two = nf > 4, cols = two ? 3 : nf, w = Math.min(73, Math.floor(219 / cols)), x0 = 116 + Math.floor((219 - w * cols) / 2); // five or six pans sit in two rows so each stays large
  L.pan = Array.from({ length: nf }, (_, i) => ({ x: x0 + (i % cols) * w, y: 144 + (two ? Math.floor(i / cols) * 28 : 0), w: w - 1, h: two ? 27 : 55, px: x0 + (i % cols) * w + w / 2 }));
  G = { M, D, d, F, nf, ng: F.filter(f => f !== TIRA).length, ts: F.indexOf(TIRA), tiraT: 0, mix: F.some(f => FL[f].s), shelf: [{ c: null, tub: null }, { c: null, tub: null }], away: [], clock: 480, phase: 'prep', closeT: 0, coins: 0, served: 0, angry: 0, walked: 0, goal: M.goal[d], expert: M.goal[d] + M.ex,
    pan: F.map((f, i) => f === TIRA ? TMAX : (D.fl ? f === D.nw : d > 0 && i >= DAYS[d - 1].nf) ? M.low : M.start + (d ? 0 : 1)), max: [8, 11, 14, 17][lv('pan')], hard: [22, 34, 46][lv('window')], spd: SPD * [1, 1.15, 1.3, 1.45][lv('shoes')], drain: M.drain * [1, .85, .7][lv('rope')], nChill: 1 + lv('chill2'), churn: [4, 2.5, 1.6][lv('turbo')], jar: lv('jar'), peek: M.peek * (1 + lv('memo')),
    fz: { st: 'idle', f: -1, t: 0 }, chill: [null, null], P: { x: 200, y: PY, dir: 1, hands: null, act: null, t: 0 }, q: [], cust: [], line: [], spawnT: 1, fx: [], picker: false, guestN: 0, lost: 0, starT: 0, starN: 0, music: { on: 0, cd: 0 }, newN: 0, paused: false, banner: null, t: 0, pass: false };
}
function begin(d) {
  if (d === 0 && SAVE && !SAVE.tut) { mkDay(0); return show([[{ h: 'Night 1' }, ...STORY[0], 'First, a quick practice round. There is no timer.']], () => startTut(() => { mkDay(0); show([[...TIPS[0][2], 'Goal tonight: $' + G.goal + ' by 04:00 ($' + G.expert + ' for two stars).']], () => { SCENE = 'day'; }); })); }
  const gd = GUIDED[d];
  if (gd && SAVE && !SAVE[gd] && SAVE.day <= d) { // the first time, the night's new idea is tried once by hand
    mkDay(d); const goal = 'Goal tonight: $' + G.goal + ' by 04:00 ($' + G.expert + ' for two stars).', rest = TIPS[d].slice(1).map(p => [...p]); if (rest.length) rest[rest.length - 1].push(goal); else rest.push([{ h: 'Doors open soon' }, goal]);
    return show([[{ h: 'Night ' + (d + 1) }, ...STORY[d]], [...TIPS[d][0].filter(l => !l.demo), 'Try it once now, with no timer.']], () => startTut(() => { mkDay(d); show(rest, () => { SCENE = 'day'; }); }, gd));
  }
  mkDay(d); const pages = [[{ h: 'Night ' + (d + 1) }, ...STORY[d]], ...TIPS[d].map(p => [...p])];
  pages[pages.length - 1].push('Goal tonight: $' + G.goal + ' by 04:00 ($' + G.expert + ' for two stars).');
  show(pages, () => { SCENE = 'day'; });
}
function show(pages, after) { PAGES = pages; PG = 0; DEMO0 = NOW; AFTER = after; SCENE = 'pages'; }
function endDay() {
  G.q = []; SCENE = 'results'; G.pass = G.coins >= G.goal; if (!G.pass) return;
  SAVE.bank += G.coins; SAVE.stars[G.d] = Math.max(SAVE.stars[G.d] || 0, G.coins >= G.expert ? 2 : 1); SAVE.day = Math.max(SAVE.day, Math.min(LAST, G.d + 1));
  if (G.d % 5 === 4) SAVE[CHS[(G.d - 4) / 5].flag] = true; G.one = !!SAVE.one; SAVE.cur = G.one ? SAVE.day : Math.min(LAST, G.d + 1); SAVE.one = false; store();
}
const fx = (x, y, s, c, t) => G.fx.push({ x, y, s, c: c || '#fff', t: t || 1.1, m: t || 1.1 });
const fail = s => fx(G.P.x, G.P.y - 50, s, '#ff8f9c');
const clk = m => { m += 600; return String(Math.floor(m / 60) % 24).padStart(2, '0') + ':' + String(Math.floor(m % 60)).padStart(2, '0'); };
const quality = t => t < READY ? 'soft' : t < G.hard ? 'ready' : 'hard';

/* ---------- customers ---------- */
const SKIN = ['#f1c6a0', '#d99c6c', '#a86a42', '#7a4a30', '#f6d5b8'], HAIR = ['#2b1a18', '#6b3a22', '#c98a3a', '#8b8790', '#a3342e'], GOWN = ['#c23b6a', '#3a6fb0', '#7a4bb0', '#d08a2a', '#2f8f78'];
function mkLook(kind) {
  if (kind === 'colonel') return { skin: '#f1c6a0', hair: '#d9d4d0', fit: 'tux', col: '#39465e', mono: 1 };
  if (kind === 'dame') return { skin: '#d99c6c', hair: '#2b1a18', fit: 'gown', col: '#26222e', hat: 1 };
  if (kind === 'sage') return { skin: '#a86a42', hair: '#d9d4d0', fit: 'tux', col: '#2f5a3a', mono: 1 };
  if (kind === 'clover') return { skin: '#f6d5b8', hair: '#a3342e', fit: 'gown', col: '#3f8a4a', hat: 1 };
  if (kind === 'valentine') return { skin: '#d99c6c', hair: '#2b1a18', fit: 'tux', col: '#a3242e', mono: 0 };
  if (kind === 'sterling') return { skin: '#d99c6c', hair: '#2b1a18', fit: 'gown', col: '#e8edf2', hat: 0 };
  if (kind === 'joker') return { skin: '#f1c6a0', hair: '#f2ede3', fit: 'tux', col: '#5a2a6a', mono: 0 };
  if (kind === 'rose') return { skin: '#f1c6a0', hair: '#c98a3a', fit: 'gown', col: '#c9343c', hat: 1 };
  const fit = Math.random() < .5 ? 'gown' : 'tux'; return { skin: SKIN[ri(5)], hair: HAIR[ri(5)], fit, col: fit === 'gown' ? GOWN[ri(5)] : ['#3a3644', '#e9e2d4', '#33415c', '#5a3a4a'][ri(4)] };
}
const p0 = s => G.F.map((f, i) => i).filter(i => G.F[i] !== TIRA && (FL[G.F[i]].s || 0) === s);
function spawn(kind) {
  if (G.line.length >= 7) { if (!kind) G.walked++; return; }
  const c = { x: -OX - 20, y: LINEY, dir: 1, st: 'line', spot: -1, p: 4, pm: 4, kind: kind || 'norm', look: mkLook(kind), taste: 0, say: null, sayT: 0, bob: Math.random() * 6, sl: 0, up: 0 }, r = Math.random(), D = G.D;
  let n = r < .35 ? 1 : r < .8 ? 2 : 3; if (G.d === 0 && n > 2) n = 2;
  let first = null;
  if (kind) { n = G.d === 1 ? 2 : 3; c.sl = G.d === 1 ? 1 : 2; c.say = GUEST[kind].hi[G.d]; c.sayT = 3.5; }
  else {
    first = G.newN < 2 ? { 2: 'seal', 3: 'secret', 6: 'set', 8: 'coll', 11: 'tira', 16: 'rush', 18: 'four' }[G.d] : G.newN > 1 && G.newN < 5 && G.d === 13 ? 'copy' : null; // the night's new idea always shows up early
    const roll = k => D[k] && (first === k || (!first && Math.random() < D[k]));
    if (roll('secret')) { c.secret = true; c.look.shades = 1; if (first) n = Math.min(n, 2); }
    else if (roll('seal')) c.seal = true;
    else if (roll('four')) c.set = c.four = true;
    else if (roll('set')) c.set = true;
    else if (G.clock < 930 && G.shelf.some(s => !s.c) && roll('coll')) c.coll = 1;
    else if (roll('copy')) c.copy = true;
    if (!c.coll && D.rush && (first === 'rush' || (!first && Math.random() < D.rush))) c.rush = true; // in a hurry: less patient, pays more
    else if (Math.random() < D.taste * G.M.tk) c.sl = 1;
    G.newN++;
  }
  c.order = Array.from({ length: n }, () => ri(G.ng)); c.sf = ri(G.ng);
  if (!kind && !c.secret && !c.set && !c.coll && !c.copy && !c.seal && D.tira && (first === 'tira' || Math.random() < D.tira)) { c.tira = true; if (first !== 'tira' && Math.random() < .3) c.order = []; else c.order.length = Math.min(c.order.length, 2); } // a portion of tiramisu with the tub, or on its own
  if (c.set) { const p = Array.from({ length: G.ng }, (_, i) => i); c.order = [0, 1, 2].map(() => p.splice(ri(p.length), 1)[0]);
    if (c.four) c.order = [0, 2, 1, 3].map(s => { const o = p0(s); return o[ri(o.length)]; }); } // Four Suits: one pan from each suit
  G.cust.push(c); G.line.push(c);
}
function leave(c, angry) {
  const i = G.line.indexOf(c); if (i >= 0) G.line.splice(i, 1); c.spot = -1; c.st = 'leave'; c.leg = 0; if (c.coll === 2) G.shelf.forEach(s => { if (s.c === c) s.c = null; });
  if (angry) { G.angry++; c.say = GUEST[c.kind] ? GUEST[c.kind].bad : ['Forget it!', 'I shall try the buffet.', 'The mission is off.'][ri(3)]; c.sayT = 2; fx(c.x, c.y - 56, 'Left angry', '#ff8f9c', 1.4); if (GUEST[c.kind]) G.lost++; }
}
function step(o, x, y, s, dt) { const dx = x - o.x, dy = y - o.y, d = Math.hypot(dx, dy); if (d <= s * dt) { o.x = x; o.y = y; return true; } o.x += dx / d * s * dt; o.y += dy / d * s * dt; if (Math.abs(dx) > .5) o.dir = Math.sign(dx); return false; }
function updCust(c, dt) {
  const m = G.drain * (c.rush ? 1.7 : 1); c.bob += dt; if (c.sayT > 0) c.sayT -= dt; if (c.up > 0) c.up -= dt; c.mv = false;
  if (c.st === 'line') {
    const i = G.line.indexOf(c), at = step(c, 296 - i * 27, LINEY, CSPD, dt); c.mv = !at; if (at) { c.dir = 1; c.p -= .04 * m * dt; }
    if (i === 0 && at) { const s = [0, 1].find(k => !G.cust.some(o => o.spot === k)); if (s != null) { G.line.shift(); c.spot = s; c.st = 'toSpot'; } }
  } else if (c.st === 'toSpot') { const s = L.spots[c.spot]; c.mv = true; if (step(c, s.cx, s.cy, CSPD, dt)) { c.st = c.sl > 0 ? 'sample' : 'order'; c.dir = -1; c.mv = false;
    if (c.copy) { const o = G.cust.find(o => o !== c && o.spot >= 0 && o.st === 'order' && !o.secret && !o.copy && !o.tira && o.coll !== 1); if (o) { c.order = [...o.order]; c.set = o.set; c.seal = o.seal; c.ref = o; } else c.copy = false; } } } // "I will have what they are having"
  else if (c.st === 'sample') { if (c.taste > 0) { c.taste -= dt; if (c.taste <= 0) { if (c.sl <= 0) c.st = 'order'; else { let f; do f = ri(G.ng); while (f === c.sf); c.sf = f; } } } else c.p -= .15 * m * dt; }
  else if (c.st === 'order') {
    if (c.coll === 1) { c.ct = (c.ct ?? 3) - dt; if (c.ct <= 0) { const s = G.shelf.find(s => !s.c); if (s) { s.c = c; c.away = rnd(20, 30); c.say = 'Back soon.'; c.sayT = 2; leave(c, false); return; } c.coll = 0; } } // order goes on a ticket; they collect later
    else c.p -= .1 * m * dt;
  }
  else if (c.st === 'leave') { c.mv = true; if (c.leg === 0) { if (step(c, c.x, LINEY + 4, CSPD * 1.2, dt)) c.leg = 1; } else if (step(c, -OX - 30, LINEY + 4, CSPD * 1.3, dt)) c.gone = true; }
  if (/line|sample|order/.test(c.st) && c.p <= 0) leave(c, true);
}
const same = (h, c) => !!h.seal === !!c.seal && !!h.set === !!c.set && [...h.s].sort().join() === [...c.order].sort().join();
function earn(v) {
  const c0 = G.coins; G.coins += v;
  [[G.goal, 1, 'One star reached!'], [G.expert, 2, 'Two stars reached!']].forEach(([t, n, m]) => { if (c0 < t && G.coins >= t) { G.starT = 1.6; G.starN = n; fx(240, 46, m, C.warn, 2.2); } });
}
function pay(c) {
  const tip = Math.max(0, Math.floor(c.p)) + G.jar, v = 3 * c.order.length + (c.seal ? 1 : 0) + (c.set ? (c.order.length > 3 ? 5 : 3) : 0) + (c.rush ? 3 : 0) + (c.coll === 2 ? 2 : 0) + (c.tira ? 4 : 0) + (c.copy ? 2 : 0) + tip; earn(v); G.served++; fx(c.x, c.y - 60, '+$' + v + (tip ? ' (tip ' + tip + ')' : ''), C.warn, 1.4);
  if (GUEST[c.kind]) { c.say = GUEST[c.kind].ok; c.sayT = 2.8; } else if (Math.random() < .35) { const l = G.d > 14 && Math.random() < .7 ? CHAT4 : G.d > 9 && Math.random() < .7 ? CHAT3 : G.d > 4 && Math.random() < .7 ? CHAT2 : CHAT; c.say = l[ri(l.length)]; c.sayT = 3.4; }
  c.took = c.order.length ? { s: c.order, seal: c.seal, set: c.set } : null; leave(c, false);
}

/* ---------- server ---------- */
const place = a => a.k === 'walk' ? { px: a.x, x: a.x - 8, y: 106, w: 12, h: 8 } : a.k === 'pan' ? L.pan[a.i] : a.k === 'chill' ? L.chill[a.i] : a.k === 'spot' ? L.spots[a.i] : a.k === 'shelf' ? L.shelf[a.i] : L[a.k];
function perform(a) {
  const P = G.P, h = P.hands;
  if (a.k === 'cups') { if (!h) P.hands = { t: 'cup', s: [] }; else fail('Hands full'); }
  else if (a.k === 'trash') { if (h) P.hands = null; else fail('Nothing to bin'); }
  else if (a.k === 'set') { if (!h) P.hands = { t: 'cup', set: true, s: [] }; else fail('Hands full'); }
  else if (a.k === 'shelf') {
    const s = G.shelf[a.i];
    if (h && h.t === 'cup' && h.s.length && !s.tub) { s.tub = h; P.hands = null; }
    else if (!h && s.tub) { P.hands = s.tub; s.tub = null; }
    else fail(h ? (h.t !== 'cup' ? 'Only tubs go here' : !h.s.length ? 'Scoop first' : 'Shelf is full') : 'Nothing to pick up');
  }
  else if (a.k === 'seal') { if (!h || h.t !== 'cup' || !h.s.length) fail('Scoop first'); else if (h.set) fail('Sets are not sealed'); else if (h.seal) fail('Already sealed'); else { h.seal = true; fx(P.x, P.y - 50, 'Sealed', '#bff5a0', .8); } }
  else if (a.k === 'pan' && a.i === G.ts) { // the tiramisu tray: take a portion, or make a new tray when it is empty
    if (h) fail('Hands full'); else if (G.tiraT > 0) fail('Still setting'); else if (G.pan[a.i] <= 0) { G.tiraT = 7; fx(P.x, P.y - 50, 'Making a new tray', '#bff5a0'); } else { G.pan[a.i]--; P.hands = { t: 'tira' }; }
  }
  else if (a.k === 'pan') {
    const n = G.pan[a.i];
    if (h && h.t === 'tray') { if (h.f !== a.i) fail('Wrong pan'); else if (h.q !== 'ready') fail(h.q === 'soft' ? 'Too soft to serve' : 'Frozen too hard'); else { G.pan[a.i] = G.max; P.hands = null; fx(P.x, P.y - 50, 'Restocked', '#bff5a0'); } }
    else if (h && h.t === 'spoon') fail('Hands full');
    else if (h && h.seal) fail('Already sealed');
    else if (n <= 0) fail('Pan is empty');
    else if (!h) P.hands = { t: 'spoon', f: a.i };
    else if (h.s.length >= (h.set && G.D.four ? 4 : 3)) fail(h.set ? 'Set is full' : 'Tub is full'); else if (h.set && h.s.includes(a.i)) fail('Already in the set'); else { h.s.push(a.i); G.pan[a.i]--; }
  }
  else if (a.k === 'spot') {
    const c = G.cust.find(c => c.spot === a.i && (c.st === 'sample' || c.st === 'order'));
    if (!c) fail('Nobody here');
    else if (c.st === 'sample') {
      if (h && h.t === 'spoon' && c.taste <= 0) { if (h.f === c.sf) { c.sl--; c.p = Math.min(c.pm, c.p + 1); c.taste = .8; fx(c.x, c.y - 104, '+1 heart', '#ff9aa8', .9); } else { fail('Not that flavour'); c.p -= .4; } P.hands = null; }
      else fail(c.taste > 0 ? 'Still tasting' : 'Wants a taste first');
    }
    else if (h && h.t === 'tira') { if (c.tira && !c.tGot) { P.hands = null; c.tGot = true; if (!c.order.length || c.gGot) pay(c); } else { fail(c.tGot ? 'Already has one' : 'No tiramisu ordered'); c.p -= .4; } }
    else if (h && h.t === 'cup' && h.s.length) { if (c.order.length && !c.gGot && same(h, c)) { P.hands = null; if (c.tira && !c.tGot) { c.gGot = true; fx(c.x, c.y - 104, 'Now the tiramisu', '#bff5a0', .9); } else pay(c); } else { fail('Wrong order'); c.p -= .7; } }
    else if (c.secret && !h) c.up = G.peek;
    else fail(c.secret ? 'Empty your hands to peek' : c.coll === 1 ? 'They will collect it later' : c.set ? 'Needs their set' : c.tira && (c.gGot || !c.order.length) ? 'Needs their tiramisu' : 'Needs their tub');
  }
  else if (a.k === 'music') { if (G.music.on > 0) fail('Already playing'); else if (G.music.cd > 0) fail('It needs a rest'); else { G.music.on = 10; G.music.cd = 35; fx(P.x, P.y - 50, 'Music on', '#bff5a0'); } }
  else if (a.k === 'freezer') {
    const F = G.fz;
    if (a.f != null) { if (F.st !== 'idle') fail('Freezer busy'); else { F.st = 'churn'; F.f = a.f; F.t = 0; } }
    else if (F.st === 'done') { if (h) fail('Hands full'); else { P.hands = { t: 'tray', f: F.f, q: 'soft', age: 0 }; F.st = 'idle'; F.f = -1; } }
    else fail(F.st === 'churn' ? 'Still churning' : 'Freezer is empty');
  }
  else if (a.k === 'chill') {
    const s = G.chill[a.i];
    if (h && h.t === 'tray' && !s) { G.chill[a.i] = { f: h.f, t: h.age }; P.hands = null; }
    else if (!h && s) { P.hands = { t: 'tray', f: s.f, q: quality(s.t), age: s.t }; G.chill[a.i] = null; }
    else fail(s ? 'Hands full' : h && h.t === 'tray' ? 'Slot taken' : 'Chiller is empty');
  }
}
function updPlayer(dt) {
  const P = G.P; P.t += dt;
  if (!P.act) { if (!G.q.length) return; P.act = { a: G.q.shift(), st: 'walk' }; }
  const B = P.act;
  if (B.st === 'walk') { if (step(P, place(B.a).px, PY, G.spd, dt)) { B.st = 'work'; B.t = B.a.k === 'walk' ? 0 : .22; } }
  else { B.t -= dt; if (B.t <= 0) { P.act = null; perform(B.a); } }
}
function update(dt) {
  G.t += dt; if (G.banner && (G.banner.t -= dt) <= 0) G.banner = null;
  if (G.phase === 'tut') tutUpdate(); else if (G.phase === 'prep') { G.clock += dt * 4; if (G.clock >= 600) { G.clock = 600; G.phase = 'open'; G.banner = { s: 'Doors open!', t: 1.6 }; } }
  else if (G.phase === 'open') {
    G.clock += dt * 3;
    if (G.clock < 1050) {
      G.spawnT -= dt; if (G.spawnT <= 0) { const rush = G.clock > 720 && G.clock < 840; spawn(); G.spawnT = rnd(...(rush ? G.M.rush : G.M.gap)) * G.D.gap; }
      if (G.guestN < G.D.guests.length && G.clock >= 780 + G.guestN * 90 && G.line.length < 7) spawn(G.D.guests[G.guestN++]);
    }
    if (G.clock >= 1080) { G.clock = 1080; G.phase = 'closing'; G.banner = { s: 'Closing time. Serve the last guests.', t: 2 }; }
  } else { G.closeT += dt; G.away.forEach(c => { c.away = 0; }); if ((!G.cust.length && !G.away.length) || G.closeT > 45) { endDay(); return; } }
  if (G.starT > 0) G.starT -= dt;
  if (G.music.on > 0) { G.music.on -= dt; G.cust.forEach(c => { if (c.st !== 'leave') c.p = Math.min(c.pm, c.p + .25 * dt); }); } else if (G.music.cd > 0) G.music.cd -= dt;
  if (G.fz.st === 'churn' && (G.fz.t += dt) >= G.churn) G.fz.st = 'done';
  if (G.tiraT > 0 && (G.tiraT -= dt) <= 0) { G.tiraT = 0; G.pan[G.ts] = TMAX; }
  G.chill.forEach(s => { if (s) s.t += dt; });
  updPlayer(dt); G.cust.forEach(c => updCust(c, dt));
  G.cust.forEach(c => { if (c.gone && c.coll === 1) { c.coll = 2; G.away.push(c); } }); G.cust = G.cust.filter(c => !c.gone);
  G.away = G.away.filter(c => { if ((c.away -= dt) > 0 || G.line.length >= 7) return true; Object.assign(c, { gone: false, st: 'line', x: -OX - 20, y: LINEY, spot: -1, p: c.pm, say: null, sayT: 0 }); G.cust.push(c); G.line.push(c); return false; });
  G.fx.forEach(f => { f.t -= dt; f.y -= dt * 10; }); G.fx = G.fx.filter(f => f.t > 0);
}

/* ---------- practice round: one customer, one batch, no timer. Only the glowing thing can be tapped. ---------- */
const tutC = () => G.cust.find(c => c.spot >= 0 && c.st === 'order');
const TUT = [
  { say: 'Here comes a customer. Their order will appear on a card.', done: () => !!tutC() },
  { say: 'They want an A and a 2. First, tap Tubs to pick up a tub.', ex: () => ({ k: 'cups' }), done: () => G.P.hands && G.P.hands.t === 'cup' },
  { say: 'Tap the A, Dark Chocolate, to scoop it.', ex: () => ({ k: 'pan', i: 0 }), done: () => G.P.hands && G.P.hands.s.length === 1 },
  { say: 'Now tap the 2, Coffee.', ex: () => ({ k: 'pan', i: 1 }), done: () => G.P.hands && G.P.hands.s.length === 2 },
  { say: 'Tap the customer to hand it over.', ex: () => { const c = tutC(); return c && { k: 'spot', i: c.spot }; }, done: () => G.served > 0 },
  { say: 'Paid! Now the Coffee pan is nearly empty. Tap the Batch freezer to make more.', ex: () => ({ k: 'freezer' }), done: () => G.picker },
  { say: 'Pick Coffee.', ex: () => ({ k: 'pick', f: 1 }), done: () => G.fz.st !== 'idle' },
  { say: 'It is churning. Wait for the ! to appear.', done: () => G.fz.st === 'done' },
  { say: 'Done. Tap the Batch freezer to take the tray.', ex: () => ({ k: 'freezer' }), done: () => G.P.hands && G.P.hands.t === 'tray' },
  { say: 'The tray is still too soft to serve. Tap the Chiller to put it in.', ex: () => ({ k: 'chill', i: 0 }), done: () => !!G.chill[0] },
  { say: 'Wait for the bar to turn green.', done: () => G.chill[0] && quality(G.chill[0].t) === 'ready' },
  { say: 'Green means ready. Tap the Chiller to take it out. On a real night, leaving it too long freezes it hard.', ex: () => ({ k: 'chill', i: 0 }), done: () => G.P.hands && G.P.hands.t === 'tray' },
  { say: 'Tap the Coffee pan to refill it.', ex: () => ({ k: 'pan', i: 1 }), done: () => G.pan[1] === G.max },
  { say: 'That is everything. You can tap several things in a row and your server does them in order. Tap anywhere to begin.' }];
const tutS = () => G.cust.find(c => c.spot >= 0 && c.st === 'sample');
const TUT2 = [
  { say: 'This customer wants a taste before ordering. The bubble shows which flavour: the 3, Gianduja.', done: () => !!tutS() },
  { say: 'Your hands are empty, so tap the 3 to take a tasting spoon.', ex: () => ({ k: 'pan', i: 2 }), done: () => G.P.hands && G.P.hands.t === 'spoon' },
  { say: 'Tap the customer to give them the taste.', ex: () => { const c = tutS(); return c && { k: 'spot', i: c.spot }; }, done: () => !!tutC() },
  { say: 'A taste gives back a heart. Now they order as usual. Tap Tubs.', ex: () => ({ k: 'cups' }), done: () => G.P.hands && G.P.hands.t === 'cup' },
  { say: 'They want the 3. Tap it to scoop.', ex: () => ({ k: 'pan', i: 2 }), done: () => G.P.hands && G.P.hands.s.length === 1 },
  { say: 'Tap the customer to hand it over.', ex: () => { const c = tutC(); return c && { k: 'spot', i: c.spot }; }, done: () => G.served > 0 },
  { say: 'That is a taste. Some customers ask for more than one, each of a different flavour. Tap anywhere to continue.' }];
const tutH = n => G.P.hands && G.P.hands.t === 'cup' && G.P.hands.s.length === n, tutK = () => Math.max(0, G.shelf.findIndex(s => s.c));
const TUT3 = [
  { say: 'This customer wants Three of a Kind: three small tubs, each a different flavour.', done: () => !!tutC() },
  { say: 'Tap Sets, not Tubs, to pick up a tray of three small tubs.', ex: () => ({ k: 'set' }), done: () => tutH(0) },
  { say: 'Tap the first flavour on the order.', ex: () => ({ k: 'pan', i: 0 }), done: () => tutH(1) },
  { say: 'Now the second. Check the suit as well as the rank.', ex: () => ({ k: 'pan', i: 4 }), done: () => tutH(2) },
  { say: 'And the third.', ex: () => ({ k: 'pan', i: 5 }), done: () => tutH(3) },
  { say: 'Tap the customer to hand over the set.', ex: () => { const c = tutC(); return c && { k: 'spot', i: c.spot }; }, done: () => G.served > 0 },
  { say: 'A set pays $3 extra, and the three flavours can be scooped in any order. Tap anywhere to continue.' }];
const TUT4 = [
  { say: 'This customer orders now and collects later. Watch where the order goes.', done: () => G.shelf.some(s => s.c) && !G.cust.length },
  { say: 'Their order is now on a ticket above the Shelf. Make it while they are away. Tap Tubs.', ex: () => ({ k: 'cups' }), done: () => tutH(0) },
  { say: 'Tap the first flavour on the ticket.', ex: () => ({ k: 'pan', i: 0 }), done: () => tutH(1) },
  { say: 'Now the second.', ex: () => ({ k: 'pan', i: 3 }), done: () => tutH(2) },
  { say: 'Tap the Shelf, under the ticket, to leave the tub there.', ex: () => ({ k: 'shelf', i: tutK() }), done: () => G.shelf.some(s => s.tub) },
  { say: 'Your hands are free for other customers. Here they come back.', done: () => !!tutC() },
  { say: 'Tap the Shelf to pick up their tub.', ex: () => { const i = G.shelf.findIndex(s => s.tub); return i < 0 ? null : { k: 'shelf', i }; }, done: () => tutH(2) },
  { say: 'Tap the customer to hand it over.', ex: () => { const c = tutC(); return c && { k: 'spot', i: c.spot }; }, done: () => G.served > 0 },
  { say: 'A collection pays $2 extra. You can also use the Shelf to keep any tub ready. Tap anywhere to continue.' }];
const TUT5 = [
  { say: 'This customer wants a tub and a portion of tiramisu. Make the tub first.', done: () => !!tutC() },
  { say: 'Tap Tubs.', ex: () => ({ k: 'cups' }), done: () => tutH(0) },
  { say: 'Tap the flavour on the order.', ex: () => ({ k: 'pan', i: 0 }), done: () => tutH(1) },
  { say: 'Tap the customer to hand over the tub.', ex: () => { const c = tutC(); return c && { k: 'spot', i: c.spot }; }, done: () => { const c = tutC(); return c && c.gGot; } },
  { say: 'They are still waiting for the tiramisu. Tap the Tiramisu tray to take a portion.', ex: () => ({ k: 'pan', i: G.ts }), done: () => G.P.hands && G.P.hands.t === 'tira' },
  { say: 'Tap the customer again.', ex: () => { const c = tutC(); return c && { k: 'spot', i: c.spot }; }, done: () => G.served > 0 },
  { say: 'Tiramisu pays $4. When the tray is empty, tap it to make a new one. It takes a few seconds to set. Tap anywhere to continue.' }];
const TUT6 = [
  { say: 'This customer wants Four Suits: four small tubs, one flavour from each suit.', done: () => !!tutC() },
  { say: 'Tap Sets. Tonight the tray holds four small tubs.', ex: () => ({ k: 'set' }), done: () => tutH(0) },
  { say: 'Tap the spade on the order. There are two spades tonight, so check the rank.', ex: () => ({ k: 'pan', i: 0 }), done: () => tutH(1) },
  { say: 'Now the club.', ex: () => ({ k: 'pan', i: 2 }), done: () => tutH(2) },
  { say: 'Now the heart.', ex: () => ({ k: 'pan', i: 3 }), done: () => tutH(3) },
  { say: 'And the diamond.', ex: () => ({ k: 'pan', i: 4 }), done: () => tutH(4) },
  { say: 'Tap the customer to hand over the set.', ex: () => { const c = tutC(); return c && { k: 'spot', i: c.spot }; }, done: () => G.served > 0 },
  { say: 'Four Suits pays $5 extra, and the four flavours can be scooped in any order. Tap anywhere to continue.' }];
const GUIDED = { 1: 'tut2', 6: 'tut3', 8: 'tut4', 11: 'tut5', 18: 'tut6' };
const TUTS = { tut: { d: 0, s: TUT, pan: [6, 2], c: { order: [0, 1] } }, tut2: { d: 1, s: TUT2, c: { order: [2], sl: 1, sf: 2 } }, tut3: { d: 6, s: TUT3, c: { order: [0, 4, 5], set: true } }, tut4: { d: 8, s: TUT4, c: { order: [0, 3], coll: 1 } }, tut5: { d: 11, s: TUT5, c: { order: [0], tira: true } }, tut6: { d: 18, s: TUT6, c: { order: [0, 2, 3, 4], set: true, four: true } } };
function startTut(after, flag = 'tut') {
  const t = TUTS[flag]; mkDay(t.d); G.phase = 'tut'; G.drain = 0; G.pan = t.pan || G.pan.map(() => 6); G.newN = 9; G.tut = { i: 0, after, s: t.s, flag }; SCENE = 'day'; spawn();
  const c = G.cust[0]; c.look.shades = 0; Object.assign(c, { sl: 0, seal: false, secret: false, set: false, coll: 0, copy: false, tira: false, rush: false, four: false, x: 120 }, t.c);
}
const tutBusy = () => G.q.length > 0 || !!G.P.act;
function tutUpdate() { const s = G.tut.s[G.tut.i], c = G.chill[0]; if (c && c.t > READY + 2) c.t = READY + 2; if (G.tut.flag === 'tut4') G.away.forEach(c => { c.away = G.tut.i < 5 ? 2 : Math.min(c.away, .5); }); if (s.done && s.done()) G.tut.i++; }
function tutEnd() { if (SAVE) { SAVE[G.tut.flag] = true; store(); } const a = G.tut.after; G.tut = null; a(); }
function tutRect(a) { return a.k === 'pick' ? pickAt(a.f) : a.k === 'spot' ? { x: L.spots[a.i].cx - 27, y: 110, w: 54, h: 126 } : place(a); }
function tutTap(x, y) {
  if (y < 28 && x > 428) return tutEnd();
  const s = G.tut.s[G.tut.i]; if (!s.done) return tutEnd(); if (!s.ex || tutBusy()) return; const e = s.ex(); if (!e) return;
  if (e.k === 'pick') { if (inR(x, y, pickAt(e.f), 3)) { G.picker = false; G.q.push({ k: 'freezer', f: e.f }); } return; }
  const t = targetAt(x, y); if (!t || t.k !== e.k || (t.i ?? -1) !== (e.i ?? -1)) return;
  if (t.k === 'freezer' && G.fz.st === 'idle') G.picker = true; else G.q.push(t);
}
function drawTut() {
  const s = G.tut.s[G.tut.i], e = s.ex && !tutBusy() && s.ex();
  if (e) { const r = tutRect(e), p = Math.round(Math.abs(Math.sin(NOW * 5)) * 3), x0 = r.x - 3 - p, y0 = r.y - 3 - p, x1 = r.x + r.w + 3 + p, y1 = r.y + r.h + 3 + p, c = C.warn;
    for (const [a, b, dx, dy] of [[x0, y0, 1, 1], [x1, y0, -1, 1], [x0, y1, 1, -1], [x1, y1, -1, -1]]) { R(dx > 0 ? a : a - 9, dy > 0 ? b : b - 3, 9, 3, c); R(dx > 0 ? a : a - 3, dy > 0 ? b : b - 9, 3, 9, c); }
    const ax = Math.round(r.x + r.w / 2), ay = y0 - 4; for (let i = 0; i < 6; i++) R(ax - i, ay - i - 1, i * 2 + 1, 1, c); R(ax - 2, ay - 14, 5, 8, c); }
  flush(); const ls = wrap(s.say, 296, 11), h = ls.length * 13 + 10; box(12, 264 - h, 320, h, C.cream, C.ink); R(12, 266 - h, 4, h - 4, C.red); ls.forEach((l, i) => T(l, 24, 264 - h + 11 + i * 13, 11, C.ink));
}
/* ---------- sprites (placeholders until real art) ---------- */
function person(x, y, k, dir, walk, o = {}) { // feet at x,y; about 18 x 46
  x = Math.round(x); y = Math.round(y);
  const b = walk ? Math.round(Math.abs(Math.sin(walk * 9)) * 1.4) : Math.round(Math.sin(NOW * 2.4 + x * .05) * .5 + .5), a = walk ? Math.round(Math.sin(walk * 9) * 3) : 0;
  const Y = y - b, gown = k.fit === 'gown', legs = gown ? '#2a1a20' : k.col === '#e9e2d4' ? '#26222e' : k.col;
  alpha(.3); R(x - 9, y - 1, 18, 3, '#000'); alpha(1);
  R(x - 5 + a, y - 9, 4, 9, legs); R(x + 1 - a, y - 9, 4, 9, legs); R(x - 6 + a, y - 2, 6, 2, C.ink); R(x + 1 - a, y - 2, 6, 2, C.ink);
  if (gown) { R(x - 6, Y - 28, 12, 10, k.col); for (let i = 0; i < 14; i++) { const w = 6 + i * .32; R(x - w, Y - 18 + i, w * 2, 1, k.col); } R(x - 6, Y - 19, 12, 2, C.brass); R(x + 3, Y - 16, 2, 11, 'rgba(0,0,0,.16)'); R(x - 9, Y - 27, 3, 10, k.skin); R(x + 6, Y - 27, 3, 10, k.skin); R(x - 3, Y - 28, 6, 2, k.skin); }
  else { R(x - 7, Y - 28, 14, 20, k.col); R(x - 10, Y - 27, 3, 14, k.col); R(x + 7, Y - 27, 3, 14, k.col); R(x - 10, Y - 13, 3, 3, k.skin); R(x + 7, Y - 13, 3, 3, k.skin); R(x + 5, Y - 28, 2, 20, 'rgba(0,0,0,.2)'); if (!k.apron) { R(x - 2, Y - 28, 4, 10, '#fff'); R(x - 1, Y - 24, 1, 5, '#cfc7bd'); R(x - 3, Y - 28, 2, 2, C.red); R(x + 1, Y - 28, 2, 2, C.red); } }
  if (k.apron) { R(x - 6, Y - 22, 12, 15, C.ink); suit(0, x, Y - 15, 1, C.red); R(x - 3, Y - 28, 2, 2, C.red); R(x + 1, Y - 28, 2, 2, C.red); }
  R(x - 2, Y - 30, 4, 2, k.skin); R(x - 6, Y - 42, 12, 12, k.skin); R(x + (dir > 0 ? -6 : 5), Y - 42, 1, 12, 'rgba(0,0,0,.12)');
  R(x - 6, Y - 45, 12, 5, k.hair); if (gown) { R(x - 7, Y - 43, 3, 14, k.hair); R(x + 4, Y - 43, 3, 14, k.hair); } else R(x + (dir > 0 ? -7 : 4), Y - 43, 3, 6, k.hair);
  const e = dir > 0 ? 1 : -4;
  if (k.shades) { R(x - 6, Y - 38, 12, 3, '#0b0b10'); R(x + e, Y - 38, 1, 1, '#8fa3c0'); } else { R(x + e, Y - 37, 1, 2, C.ink); R(x + e + 3, Y - 37, 1, 2, C.ink); }
  if (k.mono) { R(x + e + 2, Y - 38, 3, 4, C.brass); R(x + e + 3, Y - 37, 1, 2, '#dff'); R(x - 4, Y - 33, 8, 2, k.hair); }
  if (k.hat) { R(x - 12, Y - 45, 24, 2, C.ink); R(x - 7, Y - 50, 14, 5, C.ink); R(x - 7, Y - 46, 14, 1, C.red); }
  if (o.angry) R(x - 3, Y - 32, 6, 1, '#7a1f2a'); else R(x + (dir > 0 ? 0 : -3), Y - 32, 3, 1, '#9a4a3a');
}
const GLASS = ['X...X', 'X...X', 'XXXXX', '.XXX.', '.XXX.'];
function mark(f, x, y, sz, col) { // the card rank, plus the suit once two suits are on display
  const o = fl(f), c = col || o.t, pip = G && G.mix && sz >= 9, dx = pip ? -3.5 : 0;
  if (o.r) T(o.r, x + .5 + dx, y + .5, sz, c, 'center'); else map(GLASS, Math.round(x - 2 + dx), Math.round(y - 2), 1, { X: c });
  if (pip) suit(o.s || 0, x + 5, y + .5, 1, c);
}
function fitName(n, w, sz) { // one or two lines, shrunk to fit the width
  n = n.toUpperCase(); const ws = n.split(' '); let ls = [n];
  if (ws.length > 1 && measure(n, sz) > w) { let best = 1e9; for (let j = 1; j < ws.length; j++) { const c = [ws.slice(0, j).join(' '), ws.slice(j).join(' ')], m = Math.max(measure(c[0], sz), measure(c[1], sz)); if (m < best) { best = m; ls = c; } } }
  const m = Math.max(...ls.map(l => measure(l, sz))); return { ls, sz: m > w ? Math.max(5, sz * w / m) : sz };
}
function setTray(x, y, s, k, n = Math.max(3, s.length)) { R(x - (n * 5.25 + .5) * k, y - 1, (n * 10.5 + 1) * k, k + 1, '#8f9aa3'); for (let i = 0; i < n; i++) tub(x + Math.round((i - (n - 1) / 2) * 10.5 * k), y - 1, s[i] != null ? [s[i]] : [], k); }
function tiraSlice(x, y, k) { R(x, y, 11 * k, 2 * k, '#3f2616'); R(x, y + 2 * k, 11 * k, 2 * k, '#f2e6c8'); R(x, y + 4 * k, 11 * k, k, '#8a5a34'); R(x, y + 5 * k, 11 * k, k, '#f2e6c8'); }
function held(x, y, h, k) { if (h.set) setTray(x, y, h.s, k, G && G.D.four ? 4 : 3); else tub(x, y, h.s, k, h.seal); }
const chipW = () => G.mix ? 14 : 10;
function chips(x, y, s) { const w = chipW(); s.forEach((f, i) => { box(x + i * w, y, w - 1, 10, fl(f).c, C.ink); mark(f, x + i * w + (w - 1) / 2, y + 5, w > 10 ? 9 : 8); }); }
function scoop(x, y, f, r, lab) { disc(x, y, r, fl(f).d); disc(x, y - 1, r - 1, fl(f).c); R(x - r + 2, y - r + 1, 2, 1, 'rgba(255,255,255,.45)'); if (lab) mark(f, x, y, r > 6 ? 10 : 8); }
const SPOS = [[0, -11], [-3.6, -16.5], [3.6, -16.5]];
function tub(x, y, s, k, seal) { // base at x,y. k=1 in hand, k=2 in order bubbles
  x = Math.round(x); y = Math.round(y);
  s.forEach((f, i) => scoop(x + Math.round(SPOS[i][0] * k), y + Math.round(SPOS[i][1] * k), f, 4 * k, k > 1));
  const body = seal ? C.ink : C.cream;
  for (let i = 0; i < 8 * k; i++) { const w = Math.round(5 * k - i * 1.6 / (8 * k) * k); R(x - w, y - 8 * k + i, w * 2, 1, body); }
  if (seal) { R(x - 5 * k - 1, y - 9 * k, 10 * k + 2, 2 * k, C.ink); R(x - 5 * k - 1, y - 9 * k, 10 * k + 2, 1, '#55555c'); suit(0, x, y - 3.5 * k, k > 1 ? 1 : .6, C.red); }
  else { for (let i = -5 * k; i < 5 * k; i += k) R(x + i, y - 8 * k, k, k, (i / k) % 2 ? C.ink : '#fff'); R(x - 5 * k, y - 7 * k, 10 * k, 1, '#bdb6a8'); suit(0, x, y - 3.5 * k, k > 1 ? 1 : .6, C.ink); }
}
function cardBack(x, y, w, h) { box(x, y, w, h, C.ink, '#fff'); R(x + 3, y + 3, w - 6, 1, '#3a3a40'); R(x + 3, y + h - 4, w - 6, 1, '#3a3a40'); R(x + 3, y + 3, 1, h - 6, '#3a3a40'); R(x + w - 4, y + 3, 1, h - 6, '#3a3a40'); suit(0, x + w / 2, y + h / 2, w > 34 ? 2 : 1, C.red); }
function tray(x, y, f, q) { R(x - 10, y - 6, 20, 6, '#aab3bb'); R(x - 9, y - 9, 18, 5, fl(f).c); R(x - 9, y - 9, 18, 1, 'rgba(255,255,255,.5)'); if (q === 'hard') { alpha(.75); R(x - 10, y - 10, 20, 10, '#d6f0ff'); alpha(1); R(x - 6, y - 12, 1, 3, '#fff'); R(x + 4, y - 13, 1, 3, '#fff'); } }
function spoon(x, y, f) { R(x, y, 2, 9, '#d4d8de'); disc(x, y - 1, 3, fl(f).c); R(x - 1, y - 3, 2, 1, '#fff'); }
function note(x, y, c) { R(x, y - 6, 1, 6, c); R(x - 3, y - 1, 4, 3, c); R(x, y - 6, 4, 2, c); }
function gramophone(x, y, on) { const j = on ? Math.round(Math.sin(NOW * 14)) : 0; R(x - 9, y - 8, 18, 8, '#6b3a22'); R(x - 9, y - 8, 18, 1, '#94572f'); R(x - 10, y - 1, 20, 1, C.brassD); R(x - 6, y - 10, 11, 2, C.ink); R(x + 6, y - 17, 2, 9, C.brass);
  for (let i = 0; i < 10; i++) R(x + 5 - i, y - 19 - i * .7 + j - i * .45, 2, 4 + i * .9, i > 7 ? '#e6cf9a' : C.brass); disc(x - 6, y - 22 + j, 2, C.brassD);
  if (on) for (let i = 0; i < 3; i++) { const t = (NOW * .9 + i / 3) % 1; alpha(1 - t); note(x - 12 + i * 8, y - 28 - t * 14, C.warn); alpha(1); } }
function sealRoll(x, y) { R(x - 10, y - 3, 20, 3, C.brassD); disc(x - 3, y - 11, 8, C.ink); disc(x - 3, y - 11, 3, C.cream); R(x - 3, y - 6, 15, 4, C.ink); R(x + 6, y - 5, 2, 2, C.red); R(x + 11, y - 6, 1, 4, '#55555c'); }
function heart(x, y, on) { map(['XX.XX', 'XXXXX', '.XXX.', '..X..'], Math.round(x), Math.round(y), 1, { X: on ? '#ff4560' : '#4a3a40' }); }
function bar(x, y, w, f, c) { R(x, y, w, 4, C.ink); R(x + 1, y + 1, Math.max(0, Math.min(1, f)) * (w - 2), 2, c); }
function freezerArt(x, y, F) { // 54 x 58 at top left
  box(x, y, 54, 58, '#b9c2cc', '#6f7984'); R(x + 2, y + 2, 50, 3, '#dfe6ec'); R(x + 4, y + 50, 46, 5, '#8d97a3'); disc(x + 27, y + 27, 16, '#6f7984'); disc(x + 27, y + 27, 14, '#e7eef4');
  if (F.f >= 0) { disc(x + 27, y + 27, 11, fl(F.f).c); mark(F.f, x + 27, y + 27, 11); if (F.st === 'churn') { const a = NOW * 6; R(x + 26 + Math.cos(a) * 8, y + 26 + Math.sin(a) * 8, 3, 3, '#fff'); R(x + 26 - Math.cos(a) * 8, y + 26 - Math.sin(a) * 8, 3, 3, '#fff'); } }
  R(x + 44, y + 8, 4, 4, F.st === 'churn' ? C.warn : F.st === 'done' ? C.good : '#6f7984');
}
function chillArt(x, y, s, f, q) { box(x, y, 58, 58, '#d5e6ee', '#7e99a8'); R(x + 5, y + 7, 48, 34, '#17324a'); R(x + 5, y + 7, 48, 2, '#0e2233'); R(x + 5, y + 36, 48, 2, '#8fb4c8'); R(x + 9, y + 9, 2, 26, 'rgba(255,255,255,.12)'); if (s) { tray(x + 29, y + 36, f, q); mark(f, x + 29, y + 20, 10, '#fff'); } R(x + 51, y + 44, 3, 9, '#7e99a8'); }
function slot(x, y, sp) { // idle casino machine in the background, 26 x 46, base at y
  box(x, y - 46, 26, 46, '#6a1a24', C.ink); R(x + 3, y - 44, 20, 5, C.brass); for (let i = 0; i < 4; i++) R(x + 4 + i * 5, y - 43, 3, 3, (Math.floor(NOW * 3 + i + sp) % 2) ? '#fff6c8' : '#8a3020'); R(x + 3, y - 36, 20, 13, C.cream);
  for (let i = 0; i < 3; i++) suit(Math.floor(sp + i * 1.7), x + 6.5 + i * 7, y - 29.5, 1, suitCol(Math.floor(sp + i * 1.7) % 4));
  R(x + 5, y - 18, 16, 3, C.ink); R(x + 6, y - 10, 14, 5, C.brassD); R(x + 26, y - 34, 2, 12, '#c9ced4'); disc(x + 27, y - 36, 2, C.red);
}
function palm(x, y) { box(x - 8, y - 14, 16, 14, '#8a4a2a', C.ink); R(x - 1, y - 40, 3, 26, '#5a3a20'); for (let i = 0; i < 5; i++) { const a = -2.6 + i * .52; for (let j = 0; j < 14; j++) R(x + Math.cos(a) * j * 1.6 - 1, y - 40 + Math.sin(a) * j * 1.2 + j * j * .07, 4, 2, j % 4 ? '#3f8a4a' : '#2f6a3a'); } }
function painting(x, y, wig) { R(x - 6, y + 13, 6, 9, C.brass); R(x - 4, y + 15, 3, 5, '#e8b08a'); R(x + 30, y + 13, 6, 9, C.brass); R(x + 31, y + 15, 3, 5, '#e8b08a'); if (wig) { R(x - 8, y + 11, 3, 5, '#e8b08a'); R(x + 35, y + 11, 3, 5, '#e8b08a'); }
  box(x, y, 30, 38, '#2e3f38', C.brass); R(x + 9, y + 9, 12, 13, '#e8b08a'); R(x + 8, y + 5, 14, 6, '#4a2a1a'); R(x + 6, y + 22, 18, 14, '#33415c'); const lk = wig ? Math.round(Math.sin(NOW * 5)) : 0; R(x + 11 + lk, y + 14, 2, 2, C.ink); R(x + 17 + lk, y + 14, 2, 2, C.ink); R(x + 12, y + 19, 6, 1, '#8a3a2a'); }
function bubble(x, y, w, h) { box(x - w / 2, y - h, w, h, C.cream, C.ink); for (let i = 0; i < 4; i++) R(x - 4 + i, y - 1 + i, 8 - i * 2, 1, C.cream); }
function chipBand(x, y, w) { for (let i = 0; i < w; i += 6) { R(x + i, y, Math.min(3, w - i), 2, '#fff'); } }

/* ---------- the lobby ---------- */
function drawBack() {
  R(-OX, 24, VW, 114, C.wall);
  for (let x = -96; x < W + 96; x += 24) for (let y = 34; y < 94; y += 16) suit(0, x + ((y - 34) / 16 % 2 ? 12 : 0), y, 1, C.wall2);
  R(-OX, 90, VW, 3, C.brassD); R(-OX, 90, VW, 1, C.brass); R(-OX, 93, VW, 45, C.wood); for (let x = -96; x < W + 96; x += 32) { R(x + 4, 98, 24, 30, '#262221'); R(x + 4, 98, 24, 1, '#3a3432'); }
  R(-OX, 128, VW, 10, '#121010');
  box(150, 29, 122, 34, C.ink, C.cream); suit(0, 163, 46, 2, C.red); const fl = NOW % 11 < .1 || (NOW % 11 > .22 && NOW % 11 < .3) ? .55 : 1; alpha(fl); T('IN SPADES', 219, 41, 15, C.cream, 'center'); alpha(1); T(G.tut ? 'Gelato · practice' : 'Gelato · night ' + (G.d + 1), 219, 54, 8, '#c9343c', 'center');
  drawClock();
  if (G.D.coll) L.shelf.forEach((r, i) => { const s = G.shelf[i], back = s.c && s.c.coll === 2 && s.c.st !== 'leave' && !G.away.includes(s.c);
    R(r.x, r.y + r.h - 2, r.w, 2, C.brass); R(r.x + 2, r.y + r.h, 2, 2, C.brassD); R(r.x + r.w - 4, r.y + r.h, 2, 2, C.brassD);
    if (s.tub) held(r.x + (s.tub.set ? 17 : 9), r.y + r.h - 2, s.tub, 1); else T('shelf', r.x + 10, r.y + 16, 6.5, '#6a6a72', 'center');
    if (s.c) { const n = s.c.order.length, w = n * chipW() + 3; box(r.x + r.w - w - 1, r.y + 3, w, 14, back && Math.sin(NOW * 8) > 0 ? C.warn : C.cream, C.ink); chips(r.x + r.w - w + 1, r.y + 5, s.c.order); } });
  const c = L.cups; R(c.x, c.y + 20, c.w, 2, C.brass); R(c.x, c.y + 44, c.w, 2, C.brass); for (let i = 0; i < 3; i++) for (let j = 0; j < 2; j++) tub(c.x + 8 + i * 11, c.y + 20 + j * 24, [], 1);
  T('Tubs', c.x + c.w / 2, c.y - 4, 8, C.cream, 'center');
  const t = L.trash; box(t.x + 1, t.y + 4, t.w - 2, t.h - 4, '#8a929c', C.ink); R(t.x, t.y + 1, t.w, 4, '#5c636c'); R(t.x + 7, t.y + 10, 2, 13, '#6a717b'); R(t.x + 14, t.y + 10, 2, 13, '#6a717b'); T('Trash', t.x + t.w / 2, t.y - 5, 8, C.cream, 'center');
  const m = L.freezer, F = G.fz; freezerArt(m.x, m.y, F); T('Batch freezer', m.x + m.w / 2, m.y + m.h + 6, 8, C.cream, 'center');
  if (F.st === 'churn') bar(m.x + 5, m.y + 51, m.w - 10, F.t / G.churn, C.warn); else if (F.st === 'idle') T('tap', m.x + 27, m.y + 27, 9, '#6f7984', 'center');
  if (F.st === 'done') { const b = Math.round(Math.sin(NOW * 8) * 2); box(m.x + m.w - 12, m.y - 4 + b, 14, 14, C.warn, C.ink); T('!', m.x + m.w - 5, m.y + 3 + b, 11, C.ink, 'center'); }
  L.chill.forEach((r, i) => {
    if (i >= G.nChill) { box(r.x, r.y, r.w, r.h, '#1f1f23', '#3a3a40'); T('Room for', r.x + 29, r.y + 24, 8, '#6a6a72', 'center'); T('one more', r.x + 29, r.y + 35, 8, '#6a6a72', 'center'); return; }
    const s = G.chill[i], q = s && quality(s.t); if (q === 'ready' && Math.sin(NOW * 10) > 0) box(r.x - 2, r.y - 2, r.w + 4, r.h + 4, C.good); chillArt(r.x, r.y, s, s && s.f, q);
    if (!s) T('empty', r.x + 29, r.y + 23, 8, '#7fa6bd', 'center'); else if (q === 'soft') bar(r.x + 5, r.y + 46, 44, s.t / READY, C.warn); else if (q === 'ready') bar(r.x + 5, r.y + 46, 44, 1 - (s.t - READY) / (G.hard - READY), C.good); else T('Too hard', r.x + 27, r.y + 49, 9, '#2c6fa0', 'center');
    T(G.nChill > 1 ? 'Chiller ' + (i + 1) : 'Chiller', r.x + 29, r.y + r.h + 6, 8, C.cream, 'center');
  });
}
function drawClock() {
  const cx = 121, cy = 47, r = 18, h = (G.clock + 600) / 60, at = t => t / 12 * Math.PI * 2 - Math.PI / 2;
  disc(cx, cy, r + 2, C.brass); disc(cx, cy, r, C.cream);
  for (let t = 18; t < 28; t += .12) { const a = at(t), col = t < h ? '#d2cabb' : t < 20 ? C.warn : t < 27 ? '#4db36a' : C.red; R(cx + Math.cos(a) * (r - 2) - 1, cy + Math.sin(a) * (r - 2) - 1, 3, 3, col); }
  const hand = (a, l, c, t) => line(cx, cy, cx + Math.cos(a) * l, cy + Math.sin(a) * l, c, t); hand(G.clock % 60 / 60 * Math.PI * 2 - Math.PI / 2, 12, '#9a8a80', 1); hand(at(h), 8, C.red, 2); disc(cx, cy, 1, C.ink);
  T(G.phase === 'tut' ? 'Practice' : G.phase === 'prep' ? 'Opens 20:00' : G.phase === 'closing' ? 'Closed' : 'Closes 04:00', cx, cy + r + 9, 8, G.clock > 1020 && Math.sin(NOW * 8) > 0 ? '#ff8f9c' : C.cream, 'center');
}
function panLabel(f, x, y, w, sz) { let n = fl(f).n.toUpperCase(), s = sz; const m = measure(n, sz); if (m > w - 4) s = Math.max(5.5, sz * (w - 4) / m); T(n, x, y, s, C.ink, 'center'); }
function drawFront() {
  R(-OX, 180, VW, 90, C.carpet); for (let x = -104; x < W + 104; x += 26) for (let y = 192; y < 270; y += 20) suit((x + 104) / 26 + (y - 192) / 20, x + ((y - 192) / 20 % 2 ? 13 : 0), y, 1, C.carpet2);
  R(-OX, 180, VW, 5, 'rgba(0,0,0,.3)');
  R(-OX, 138, 116 + OX, 42, '#1d1a19'); R(-OX, 138, 116 + OX, 3, C.brass); box(81, 143, 24, 37, '#0b0909', C.brassD); for (let i = 0; i < 4; i++) R(84 + i * 4, 172 - i * 4 + 4, 18 - i * 4, 1, '#3a3432'); R(84, 147, 18, 1, '#2a2423');
  for (let i = 0; i < 3; i++) slot(-14 + i * 28, 218, i * 2.3); palm(92, 222); if (OX >= 30) { palm(-OX + 13, 224); palm(W + OX - 14, 224); }
  R(112, 138, W - 112 + OX, 42, C.ink); R(112, 138, W - 112 + OX, 3, '#3a3a40'); chipBand(112, 141, W - 112 + OX); R(112, 178, W - 112 + OX, 2, C.brassD);
  R(113, 141, 224, 62, C.ink); R(113, 201, 224, 2, C.brassD); R(115, 143, 220, 58, '#cfe6ee'); R(115, 143, 220, 1, '#fff');
  L.pan.forEach((d, i) => {
    const n = G.pan[i], o = fl(i), lab = d.h > 30 ? 13 : 9, ph = d.h - lab, fh = Math.round((ph - 2) * Math.min(1, n / G.max)), by = d.y + Math.floor((ph - 18) / 2), bw = G.mix ? 32 : 17;
    R(d.x, d.y, d.w, ph, '#8f9aa3'); R(d.x + 1, d.y + 1, d.w - 2, ph - 2, '#46505a');
    if (o.tira) { for (let j = 0; j < TMAX; j++) if (j < n) tiraSlice(d.x + 6 + (j % 3) * 14, d.y + 3 + Math.floor(j / 3) * 7, 1); if (G.tiraT > 0) { bar(d.x + 4, d.y + ph - 7, d.w - 8, 1 - G.tiraT / 7, C.warn); T('setting', d.x + d.w / 2, d.y + 6, 8, '#fff', 'center'); } else if (n <= 0) T('tap to make', d.x + d.w / 2, d.y + ph / 2, 8, '#ff9aa8', 'center'); else if (n > 0) T(n, d.x + d.w - 12, d.y + ph / 2 + .5, 14, '#fff', 'center');
      R(d.x, d.y + ph, d.w, lab, C.cream); panLabel(i, d.x + d.w / 2, d.y + ph + lab / 2 + .5, d.w, lab > 9 ? 9 : 8); return; }
    if (n > 0) { R(d.x + 1, d.y + ph - 1 - fh, d.w - 2, fh, o.c); R(d.x + 1, d.y + ph - 1 - fh, d.w - 2, 1, 'rgba(255,255,255,.5)'); }
    box(d.x + 2, by, bw, 18, C.cream, C.ink); if (o.r) T(o.r, d.x + 10.5, by + 9.5, 14, C.ink, 'center'); else map(GLASS, d.x + 6, by + 4, 2, { X: C.ink });
    if (G.mix) suit(o.s || 0, d.x + 25, by + (o.s ? 9 : 8), 2, o.s % 2 ? C.red : C.ink);
    const nx = d.x + (bw + 2 + d.w) / 2; if (n > 0) T(n, nx, by + 9.5, 14, '#fff', 'center'); else if (Math.sin(NOW * 6) > 0) T('0', nx, by + 9.5, 14, '#ff9aa8', 'center');
    R(d.x, d.y + ph, d.w, lab, C.cream); panLabel(i, d.x + d.w / 2, d.y + ph + lab / 2 + .5, d.w, lab > 9 ? 9 : 8);
  });
  if (G.D.set) { setTray(18, 138, [], 1); T('Sets', 18, 113, 8, C.cream, 'center'); }
  if (G.D.seal) { sealRoll(55, 138); T('Seals', 55, 113, 8, C.cream, 'center'); }
  if (G.D.music) { gramophone(94, 138, G.music.on > 0); if (G.music.on <= 0 && G.music.cd > 0) bar(82, 142, 24, 1 - G.music.cd / 35, C.warn); }
}
const ME = { skin: '#f1c6a0', hair: '#4a2a1a', fit: 'tux', col: C.cream, apron: 1 };
function drawPlayer() {
  const P = G.P, mv = P.act && P.act.st === 'walk'; person(P.x, P.y + 20, ME, P.dir, mv ? P.t : 0); const h = P.hands, x = P.x + P.dir * 12, y = P.y + 2;
  if (!h) { R(P.x - P.dir * 10, P.y - 2, 2, 8, '#c9ced4'); R(P.x - P.dir * 10 - 1, P.y + 5, 4, 5, '#e8edf2'); return; }
  const side = G.D.coll; // on nights with the shelf, labels sit beside the head, not above it
  if (h.t === 'cup') { held(x + (h.set ? P.dir * 6 : 0), y, h, 1); if (side) chips(P.x + 9, P.y - 24, h.s); else chips(P.x - h.s.length * chipW() / 2 + .5, P.y - 42, h.s); }
  else if (h.t === 'tira') { R(x - 8, y - 1, 16, 2, '#e8edf2'); tiraSlice(x - 6, y - 7, 1); }
  else if (h.t === 'spoon') spoon(x, y - 8, h.f); else { tray(x, y, h.f, h.q); T(h.q === 'ready' ? 'ready' : h.q === 'soft' ? 'soft' : 'hard', side ? P.x + 10 : P.x, side ? P.y - 20 : P.y - 41, 9, h.q === 'ready' ? '#a6f0a6' : '#bfe4ff', side ? 'left' : 'center'); }
}
function drawBubble(c) {
  const at = c.st === 'sample' || c.st === 'order';
  if (c.st !== 'leave') for (let i = 0; i < 4; i++) heart(c.x - 12 + i * 6, c.y - 53, c.p >= i + .5);
  if (c.st === 'leave' && c.took) held(c.x + c.dir * (c.took.set ? 14 : 11), c.y - 16, c.took, 1);
  if (c.st !== 'leave' && G.music.on > 0) { const t = (NOW * .8 + c.bob) % 1; alpha(1 - t); note(c.x + 12, c.y - 48 - t * 12, C.warn); alpha(1); }
  if (GUEST[c.kind] && c.st !== 'leave' && !at) T(GUEST[c.kind].n, c.x, c.y - 64, 8, C.warn, 'center');
  const y = c.y - 62;
  if (c.st === 'sample') { bubble(c.x, y, 66, 40); if (c.taste > 0) T('mmm', c.x, y - 20, 13, C.ink, 'center'); else { scoop(c.x - 19, y - 22, c.sf, 9, 1); T('taste', c.x + 11, y - 23, 11, C.ink, 'center'); for (let i = 0; i < c.sl; i++) R(c.x - 2 - (c.sl - 1) * 4 + i * 8, y - 8, 5, 4, C.red); } }
  if (c.rush && c.st === 'order') { const ry = c.y - 46; box(c.x - 22, ry - 5, 44, 11, C.red, '#7a1a20'); T('in a hurry', c.x, ry + .5, 7.5, '#fff', 'center'); }
  if (c.st === 'order') {
    if (c.secret && c.up <= 0) { cardBack(c.x - 24, y - 58, 48, 58); T('tap to peek', c.x, y - 9, 7.5, C.cream, 'center'); }
    else if (c.copy && c.ref && c.ref.st === 'order' && G.cust.includes(c.ref)) { const dr = Math.sign(c.ref.x - c.x) || 1; bubble(c.x, y, 50, 40); map(['.XX.XX.', 'XXXXXXX', 'XXXXXXX', '.XXXXX.', '..XXX..', '...X...'], c.x - 7 - dr * 8, y - 34, 2, { X: C.red }); for (let j = 0; j < 5; j++) R(c.x + dr * (10 + j) - (dr < 0 ? 1 : 0), y - 30 + j, 2, 9 - j * 2, C.ink); T('the same', c.x, y - 9, 8, C.red, 'center'); }
    else if (c.tira && (c.gGot || !c.order.length)) { bubble(c.x, y, 44, 40); tiraSlice(c.x - 11, y - 26, 2); T('tiramisu', c.x, y - 34, 7.5, C.red, 'center'); }
    else if (c.tira) { bubble(c.x, y, 68, 58); tub(c.x - 12, y - 5, c.order, 2); tiraSlice(c.x + 9, y - 22, 2); T('+', c.x + 4, y - 30, 11, C.ink, 'center'); }
    else if (c.set) { const n4 = c.order.length > 3; bubble(c.x, y, n4 ? 88 : 66, 52); setTray(c.x, y - 6, c.order, 2); T(n4 ? 'four suits' : 'set of 3', c.x, y - 46, 8, C.red, 'center'); }
    else { bubble(c.x, y, 44, 58); tub(c.x, y - 5, c.order, 2, c.seal); if (c.seal) T('sealed', c.x, y - 50, 8, C.red, 'center'); else if (c.coll) T(c.coll === 1 ? 'back later' : 'collecting', c.x, y - 51, 7.5, C.red, 'center'); if (c.secret) bar(c.x - 19, y - 56, 38, c.up / G.peek, C.red); }
  }
}
function speech(c) { const s = c.say, ls = wrap(s, 128, 9), w = Math.max(...ls.map(l => measure(l, 9))) + 12, h = ls.length * 11 + 6, x = Math.max(4 - OX, Math.min(W + OX - w - 4, c.x - w / 2)), y = c.y - (c.st === 'leave' ? 56 : 66); box(x, y - h, w, h, '#fff', C.ink); ls.forEach((l, i) => T(l, x + 6, y - h + 9 + i * 11, 9, C.ink)); }
function drawBadges() { const all = G.P.act ? [G.P.act.a, ...G.q] : G.q, seen = {}; all.forEach((a, i) => { const k = a.k + (a.i ?? a.x ?? ''), n = seen[k] = (seen[k] || 0) + 1; let x, y; if (a.k === 'spot') { x = L.spots[a.i].cx + 14; y = 194; } else if (a.k === 'pan') { x = L.pan[a.i].x + L.pan[a.i].w - 3; y = L.pan[a.i].y + 2; } else { const r = place(a); x = r.x + r.w - 2; y = r.y + 3; } x += (n - 1) * 9; disc(x, y, 6, '#fff'); disc(x, y, 5, C.red); T(i + 1, x + .5, y + .5, 9, '#fff', 'center'); }); }
function star(x, y, on) { map(['...X...', '..XXX..', 'XXXXXXX', '.XXXXX.', '..XXX..', '.XX.XX.', '.X...X.'], Math.round(x - 3), Math.round(y - 3), 1, { X: on ? C.warn : '#5a5a60' }); }
function drawHUD() {
  R(-OX, 0, VW, 24, C.night); R(-OX, 23, VW, 1, C.brassD); T(G.tut ? 'Practice' : 'Night ' + (G.d + 1), 4, 7, 10, C.cream); T(G.tut ? 'No timer' : (G.phase === 'prep' ? 'Prep ' : G.phase === 'closing' ? 'Closing ' : 'Open ') + clk(G.clock), 4, 18, 9, '#b9b3a8');
  const c = G.coins, mx = G.expert * 1.25, x0 = 124, w = 250, col = c >= G.expert ? '#ff8fc0' : c >= G.goal ? '#8fe38f' : C.warn; T('$' + c, x0 - 6, 11, 14, col, 'right');
  R(x0, 5, w, 7, '#2e2e33'); R(x0, 5, Math.min(1, c / mx) * w, 7, col); R(x0, 5, w, 1, 'rgba(255,255,255,.2)');
  [[G.goal, 1], [G.expert, 2]].forEach(([v, n]) => { const x = x0 + w * v / mx, on = c >= v, p = on && G.starT > 0 && G.starN === n && Math.sin(NOW * 14) > 0; disc(x, 8, p ? 8 : 6, on ? '#8a5a10' : '#1c1c20'); if (n === 1) star(x, 8, on); else { star(x - 2, 7, on); star(x + 3, 9, on); } T('$' + v, x, 19, 9, on ? C.warn : '#b9b3a8', 'center'); });
  if (c > G.expert) T('+$' + (c - G.expert), x0 + w, 19, 9, '#ff8fc0', 'right'); T('Angry ' + G.angry, 392, 12, 10, '#ff9aa8');
  if (G.tut) { box(436, 2, 40, 20, '#2e2e33', '#5a5a60'); T('Skip', 456, 12.5, 10, C.cream, 'center'); return; }
  box(448, 2, 28, 20, '#2e2e33', '#5a5a60'); R(456, 6, 4, 12, C.cream); R(464, 6, 4, 12, C.cream);
}
const pickAt = i => { const n = G.ng, cols = n > 4 ? 3 : n, w = 244 / cols; return { x: 230 + (i % cols) * w, y: (n > 4 ? 84 : 98) + Math.floor(i / cols) * 27, w: w - 4, h: 24 }; };
function drawPicker() { const two = G.ng > 4; box(224, two ? 70 : 84, 252, two ? 70 : 42, C.ink, C.cream); T('Which flavour?', 232, two ? 77 : 91, 9, C.cream); for (let i = 0; i < G.ng; i++) { const b = pickAt(i); box(b.x, b.y, b.w, b.h, C.cream, fl(i).d); scoop(b.x + 11, b.y + 12, i, 8, 1); const t = fitName(fl(i).n, b.w - 25, 8); t.ls.forEach((l, j) => T(l, b.x + 22, b.y + 12.5 + (j - (t.ls.length - 1) / 2) * 9, t.sz, C.ink)); } }

/* ---------- animated instructions ---------- */
const DEMOS = {
  serve: { t: [{ ic: 'cups' }, { ic: 'pan', f: 0 }, { ic: 'pan', f: 1 }, { ic: 'cust', o: [0, 1] }], c: ['Tap Tubs to take one', 'Tap a flavour to scoop it', 'Tap the next flavour', 'Tap the customer to hand it over'] },
  make: { t: [{ ic: 'fz' }, { ic: 'pick', f: 0 }, { ic: 'fz', f: 0, done: 1 }, { ic: 'chill', f: 0, p: .5 }, { ic: 'chill', f: 0, p: 1, ok: 1 }, { ic: 'pan', f: 0, full: 1 }], c: ['Tap the Batch freezer', 'Pick a flavour', 'When it shows !, tap it to take the tray', 'Tap the Chiller to put the tray in', 'Tap it again while the bar is green', 'Tap the matching pan to refill it'] },
  taste: { t: [{ ic: 'cust', ta: 2, nt: 1 }, { ic: 'pan', f: 2 }, { ic: 'cust', ta: 2 }, { ic: 'cust', o: [2, 0], nt: 1 }], c: ['They want a taste of the 3', 'With empty hands, tap that flavour', 'Tap the customer to give the taste', 'Now they order as usual'] },
  music: { t: [{ ic: 'q', h: 1, nt: 1 }, { ic: 'music' }, { ic: 'q', h: 3, nt: 1 }, { ic: 'music', cd: 1, nt: 1 }], c: ['Hearts running low', 'Tap the Gramophone', 'Everyone\'s hearts refill while it plays', 'Then it rests until the bar fills'] },
  seal: { t: [{ ic: 'cust', o: [3, 0], seal: 1, nt: 1 }, { ic: 'cups' }, { ic: 'pan', f: 3 }, { ic: 'pan', f: 0 }, { ic: 'seal' }, { ic: 'cust', o: [3, 0], seal: 1 }], c: ['A black tub means a sealed takeaway', 'Take a tub', 'Scoop the flavours first', 'Scoop the next one', 'Then tap Seals', 'Hand it over'] },
  secret: { t: [{ ic: 'cust', back: 1 }, { ic: 'cust', o: [4, 1], sh: 1, nt: 1 }, { ic: 'cups' }, { ic: 'pan', f: 4 }, { ic: 'pan', f: 1 }, { ic: 'cust', back: 1 }], c: ['Tap the face-down card with empty hands', 'It turns over for a few seconds. Remember it', 'Take a tub', 'Scoop the first flavour', 'Scoop the second', 'Hand it over, even though it is face down again'] },
  set: { t: [{ ic: 'cust', set: [0, 6, 7], nt: 1 }, { ic: 'setst' }, { ic: 'pan', f: 0 }, { ic: 'pan', f: 6 }, { ic: 'pan', f: 7 }, { ic: 'cust', set: [0, 6, 7] }], c: ['Three small tubs on a tray is a set', 'Tap Sets, not Tubs', 'Scoop the first flavour', 'Scoop a different one', 'And a third', 'Hand it over'] },
  collect: { t: [{ ic: 'cust', o: [0, 6], nt: 1 }, { ic: 'cups' }, { ic: 'pan', f: 0 }, { ic: 'pan', f: 6 }, { ic: 'shelf', o: [0, 6] }, { ic: 'cust', o: [0, 6], nt: 1 }, { ic: 'shelf', o: [0, 6] }, { ic: 'cust', o: [0, 6] }], c: ['They order, then leave. A ticket appears', 'Take a tub', 'Scoop what the ticket shows', 'Scoop the next one', 'Tap the Shelf to leave it there', 'Later, they come back', 'Tap the Shelf to pick it up', 'Hand it over'] } };
function demoIcon(t, x, y) {
  if (t.ic === 'cups') tub(x, y + 14, [], 2);
  else if (t.ic === 'pan') { const h = t.full ? 18 : 11; R(x - 17, y - 11, 34, 23, '#8f9aa3'); R(x - 15, y - 9, 30, 19, '#46505a'); R(x - 15, y + 10 - h, 30, h, fl(t.f).c); box(x - 7, y - 7, 13, 13, C.cream, C.ink); mark(t.f, x - 1, y - 1, 10, C.ink); }
  else if (t.ic === 'fz') { g.save(); g.translate(Math.round(x - 19), Math.round(y - 19)); g.scale(.7, .66); freezerArt(0, 0, { st: t.f == null ? 'idle' : 'done', f: -1 }); g.restore(); if (t.f != null) disc(x, y - 1, 7, fl(t.f).c); if (t.done) { box(x + 9, y - 21, 11, 12, C.warn, C.ink); T('!', x + 14.5, y - 15, 9, C.ink, 'center'); } }
  else if (t.ic === 'pick') for (let i = 0; i < 4; i++) { const a = x - 17 + i % 2 * 18, b = y - 17 + (i >> 1) * 18; box(a, b, 16, 16, fl(i).c, i === t.f ? C.red : C.ink); mark(i, a + 8, b + 8, 9); }
  else if (t.ic === 'chill') { box(x - 18, y - 18, 36, 36, '#d5e6ee', '#7e99a8'); R(x - 15, y - 15, 30, 21, '#17324a'); tray(x, y + 4, t.f); bar(x - 14, y + 10, 28, t.p, t.ok ? C.good : C.warn); }
  else if (t.ic === 'music') { gramophone(x + 1, y + 16, !t.cd); if (t.cd) bar(x - 13, y + 17, 26, .4, C.warn); }
  else if (t.ic === 'seal') sealRoll(x, y + 12);
  else if (t.ic === 'setst') setTray(x, y + 12, [], 1);
  else if (t.ic === 'shelf') { R(x - 18, y + 10, 36, 2, C.brass); tub(x - 6, y + 10, t.o, 1); box(x - 1, y - 16, 20, 12, C.cream, C.ink); t.o.forEach((f, j) => R(x + 2 + j * 8, y - 13, 6, 6, fl(f).c)); }
  else {
    g.save(); g.beginPath(); g.rect(Math.round(x - 21), Math.round(y - 19), 42, 38); g.clip();
    const k = { skin: '#f1c6a0', hair: '#6b3a22', fit: 'tux', col: '#33415c', shades: t.back || t.sh };
    if (t.ic === 'q') { person(x - 10, y + 32, k, 1, 0); person(x + 10, y + 32, { ...k, fit: 'gown', col: GOWN[0], shades: 0 }, 1, 0); for (let i = 0; i < 3; i++) { heart(x - 19 + i * 6, y - 18, i < t.h); heart(x + 2 + i * 6, y - 18, i < t.h); } }
    else person(x - 11, y + 32, k, 1, 0); g.restore();
    if (t.back) cardBack(x, y - 17, 20, 28); else if (t.set) { box(x - 14, y - 19, 35, 26, C.cream, C.ink); setTray(x + 3, y + 3, t.set, 1); } else if (t.o) { box(x - 2, y - 19, 23, 33, C.cream, C.ink); tub(x + 10, y + 11, t.o, 1, t.seal); t.o.forEach((f, i) => mark(f, x + 10 + SPOS[i][0], y + 11 + SPOS[i][1], 7)); } else if (t.ta != null) { box(x, y - 17, 20, 20, C.cream, C.ink); scoop(x + 10, y - 7, t.ta, 7, 1); }
  }
}
function drawDemo(k) {
  ABS = true; const D = DEMOS[k], n = D.t.length, el = (NOW - DEMO0) % (n * 1.6 + 1.2), cur = Math.min(n - 1, Math.floor(el / 1.6)), ph = el / 1.6 - cur, sp = 372 / n; let tap = 0;
  D.t.forEach((t, i) => {
    const x = Math.round(54 + sp * (i + .5)), y = 160, act = i === cur, bw = Math.min(50, Math.floor(sp) - 3), hw = bw / 2; if (!t.nt) tap++; const n0 = tap;
    if (act) box(x - hw, y - 23, bw, 46, C.red); box(x - hw + 2, y - 21, bw - 4, 42, '#fff', act ? C.red : '#c9c2b4'); demoIcon(t, x, y);
    if (i > cur) { alpha(.55); box(x - hw + 2, y - 21, bw - 4, 42, C.cream); alpha(1); }
    if (i < n - 1) for (let j = 0; j < 3; j++) R(x + sp / 2 - 1 + j, y - 2 + j, 1, 5 - j * 2, '#a9a294');
    if (!t.nt) { disc(x - 21, y - 19, 6, '#fff'); disc(x - 21, y - 19, 5, C.red); T(n0, x - 20.5, y - 18.5, 9, '#fff', 'center'); if (act && ph < .5) { const r = Math.round(3 + ph * 18); alpha(1 - ph * 2); for (let a = 0; a < 6.28; a += .16) R(x + Math.cos(a) * r, y + 4 + Math.sin(a) * r, 2, 2, C.red); alpha(1); } }
  });
  T(D.c[cur], 240, 194, 10, C.red, 'center'); ABS = false;
}

/* ---------- panels and menus ---------- */
function shade() { flush(); alpha(.86); R(-OX, 0, VW, H, C.night); alpha(1); }
function button(x, y, w, h, s, main) { box(x, y, w, h, main ? C.red : C.cream, main ? '#7a1a20' : C.ink); if (main) R(x + 3, y + 2, w - 6, 1, '#e8747a'); T(s, x + w / 2, y + h / 2 + .5, 11, main ? '#fff' : C.ink, 'center'); }
function modeRow(y) { ['relaxed', 'normal'].forEach((m, i) => { const x = 150 + i * 94, on = MODE === m; box(x, y - 9, 86, 18, on ? C.ink : C.cream, on ? C.cream : C.ink); if (on) box(x + 1, y - 8, 84, 16, C.ink, C.red); T(MODES[m].n, x + 43, y + .5, 10, on ? C.cream : C.ink, 'center'); }); }
function panel(lines, b1, b2) {
  shade(); box(36, 12, 408, 234, C.cream, C.ink); for (const [x, y] of [[47, 24], [433, 234]]) suit(0, x, y, 1, C.ink);
  let y = 30; for (const l of lines) { if (l.demo) drawDemo(l.demo); else if (l.mode) modeRow(194); else if (l.lab) T(l.lab, 240, 178, 10, C.dim, 'center'); else if (l.h) { T(l.h, 240, y, 16, C.red, 'center'); y += 19; } else { for (const s of wrap(l, 362, 10.5)) { T(s, 59, y, 10.5, C.ink); y += 13; } y += 5; } }
  if (b2) { button(112, 212, 120, 26, b1, 1); button(248, 212, 120, 26, b2); } else button(180, 212, 120, 26, b1, 1);
}
const chBtn = k => ({ x: k < 2 ? 5 : 421, y: 88 + (k % 2) * 38, w: 54, h: 34 }); // one button per open chapter, two each side of the cards
const cardAt = i => ({ x: 66 + i * 59, y: 88, w: 52, h: 72 });
const mch = () => Math.min(chOpen() - 1, MCH >= 0 ? MCH : SAVE ? Math.floor(SAVE.cur / 5) : 0);
function drawMenu() {
  R(-OX, 0, VW, H, C.night); for (let x = -90; x < W + 90; x += 30) for (let y = 10; y < 270; y += 26) suit(0, x + ((y - 10) / 26 % 2 ? 15 : 0), y, 1, '#19191c');
  suit(0, 158, 38, 3, C.red); T('IN SPADES', 256, 38, 30, C.cream, 'center'); T('You sell gelato. Everyone thinks you are a spy.', 240, 66, 12, C.brass, 'center');
  const ch = mch(), su = CHS[ch].suit, sc = su % 2 ? C.red : C.ink, wait = chWait() >= 0;
  for (let i = 0; i < 6; i++) {
    const c = cardAt(i), j = i === 5, n = ch * 5 + i, ok = SAVE && (j ? SAVE[CHS[ch].flag] : nightOpen(n)), y = c.y + (ok && SAVE.cur === n && !j && !wait ? Math.round(Math.sin(NOW * 3) * 2) : 0); if (!ok) { cardBack(c.x, y, c.w, c.h); continue; }
    box(c.x, y, c.w, c.h, C.cream, '#fff');
    if (j) { T('Joker', c.x + 26, y + 12, 11, C.red, 'center'); if (ch === 3) suit(3, c.x + 26, y + 40, 3, C.red); else if (ch === 2) rose(c.x + 26, y + 50, 1); else if (ch) teapot(c.x + 26, y + 48, 0); else cat(c.x + 26, y + 48, 'sit'); T(CHS[ch].n, c.x + 26, y + 62, 9, C.dim, 'center'); }
    else { T(n ? n + 1 : 'A', c.x + (n > 8 ? 11 : 9), y + 11, 13, sc, 'center'); suit(su, c.x + 9, y + 23, 1, sc); suit(su, c.x + 28, y + 36, 3, sc); star(c.x + 20, y + 62, SAVE.stars[n] > 0); star(c.x + 34, y + 62, SAVE.stars[n] > 1); }
  }
  if (SAVE && SAVE.done) for (let k = 0; k < chOpen(); k++) { const b = chBtn(k), on = k === ch; box(b.x, b.y, b.w, b.h, on ? C.cream : C.ink, on ? C.red : C.cream); T('Chapter ' + (k + 1), b.x + b.w / 2, b.y + 11, 9, on ? C.ink : C.cream, 'center'); suit(CHS[k].suit, b.x + b.w / 2, b.y + 23, 1, C.red); }
  T(SAVE ? (confirmNew ? 'Tap "Erase save?" to start over from night 1.' : 'Chapter ' + (ch + 1) + '. Bank $' + SAVE.bank + '. Tap a card to replay that night.') : 'Twenty nights, some very odd customers and four locked doors.', 240, 173, 11, confirmNew ? '#ff8f9c' : C.cream, 'center');
  modeRow(194); if (SAVE) { button(112, 212, 120, 26, SAVE.done4 ? 'Play again' : 'Continue', 1); button(248, 212, 120, 26, confirmNew ? 'Erase save?' : 'New game'); } else button(180, 212, 120, 26, 'New game', 1); T(VER, 474, 262, 8, '#6a6a70', 'right'); box(6, 244, 76, 20, C.ink, C.cream); T('How to play', 44, 254.5, 10, C.cream, 'center');
}
const upNext = u => { const l = SAVE.up[u.k] | 0, n = u.lv[l]; return n && (n[2] || 0) <= G.d ? n : null; };
const itemAt = i => ({ x: 48 + i % 2 * 194, y: 42 + (i >> 1) * 42, w: 190, h: 38 });
function drawShop() {
  R(-OX, 0, VW, H, C.night); box(36, 8, 408, 240, C.cream, C.ink); T('Upgrade shop', 52, 26, 16, C.red); T('Bank $' + SAVE.bank, 428, 26, 13, C.ink, 'right');
  UPS.forEach((u, i) => { const b = itemAt(i), l = SAVE.up[u.k] | 0, max = !upNext(u), nx = upNext(u) || u.lv[l - 1], can = !max && SAVE.bank >= nx[0]; if (G.d < (u.from || 0)) { box(b.x, b.y, b.w, b.h, '#e6e0d4', '#c9c2b4'); T('Opens later', b.x + b.w / 2, b.y + 19, 10, '#9a9488', 'center'); return; }
    box(b.x, b.y, b.w, b.h, max ? '#dfeccb' : can ? '#fff' : '#e9e3d7', can ? C.red : '#9a9488'); T(u.n + (u.lv.length > 1 ? ' ' + ['I', 'II', 'III'][max ? l - 1 : l] : ''), b.x + 8, b.y + 12, 11, C.ink); T(nx[1], b.x + 8, b.y + 27, 9.5, C.dim); T(max ? 'Owned' : '$' + nx[0], b.x + b.w - 8, b.y + 12, 11, max ? '#2f7a2f' : can ? C.red : '#9a9488', 'right'); });
  button(170, 215, 140, 26, 'Start night ' + (G.d + 1), 1);
}
const AFTERS = ['Overheard at the door: "Fast, quiet, no questions. A professional."', 'Colonel Blackwood left his card on the counter. It is blank on both sides.', 'Overheard at the door: "Did you see the seal? Unbroken. Remarkable discipline."', 'Lady Blackwood left without a word. Her spoon had been polished.', 'The Colonel and the Lady left by different doors at exactly the same moment.',
  'Overheard at the door: "The Spade serves the Clubs now. Write that down."', 'Overheard at the door: "Three tubs, three flavours, no explanation. Admirable."', 'Professor Sage left a pressed flower on the counter. Nobody saw him do it.', 'The two Spades guarding the shelf have asked for chairs.', 'Professor Sage and Miss Clover left by the same door, a polite minute apart.',
  'Overheard at the door: "Red suits him. Do not tell him I said so."', 'Overheard at the door: "Pick me up, it says. But when? The suspense is unbearable."', 'Captain Valentine left a rose on the counter, then came back for it, then left it again.', 'Overheard at the door: "She ordered the same as me. It must mean something."', 'Captain Valentine and Madame Rose left together. Both looked very surprised.',
  'Overheard at the door: "It really is very good gelato." "Yes. That is all I said."', 'Overheard at the door: "No time. Wonderful. Goodbye." She meant all three.', 'Miss Sterling waved at the man behind the palm tree. He waved back, then looked horrified.', 'Overheard at the door: "One of each suit, at one table. Nothing bad happened."', 'The stranger left his tub on the counter. It was empty. He was smiling.'];
const SLOW = ['Overheard at the door: "Slow service. Clearly being watched."', 'Overheard at the door: "A long wait. Somebody is sending a message."', 'Overheard at the door: "The queue was a test. I do not think I passed."'];
function drawResults() {
  const l = [{ h: 'Night ' + (G.d + 1) + (G.pass ? ' complete' : ' failed') }, 'Earned $' + G.coins + ' (goal $' + G.goal + ', two stars $' + G.expert + '). ' + (G.coins >= G.expert ? 'Two stars!' : G.pass ? 'One star.' : 'Goal missed.'), 'Served ' + G.served + '. Left angry ' + G.angry + '.' + (G.walked ? ' Turned away by a full queue ' + G.walked + '.' : '')];
  l.push(G.lost ? 'Overheard at the door: "The Spade is having an off night. Or pretending to."' : G.angry && !G.D.guests.length ? SLOW[G.d % SLOW.length] : AFTERS[G.d]);
  if (G.pass) l.push('$' + G.coins + ' added to the bank. Bank: $' + SAVE.bank + '.'); else l.push('The hotel would like a word about the rent. Nothing is banked.', { lab: 'Difficulty for the retry' }, { mode: 1 });
  panel(l, G.pass ? 'Continue' : 'Retry night', 'Main menu');
}
function draw() {
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.fillStyle = C.night; ctx.fillRect(0, 0, cv.width, cv.height); g.setTransform(1, 0, 0, 1, OX, 0); texts = []; alpha(1); ABS = false; XF = null;
  if (SCENE === 'menu') { drawMenu(); flush(); return; } if (SCENE === 'shop') { drawShop(); flush(); return; } if (SCENE === 'cellar') { drawCellar(); flush(); return; } if (SCENE === 'tea') { drawTea(); flush(); return; } if (SCENE === 'garden') { drawGarden(); flush(); return; } if (SCENE === 'pent') { drawPent(); flush(); return; }
  drawBack(); flush(); drawPlayer(); flush(); drawFront(); flush();
  const cs = [...G.cust].sort((a, b) => a.y - b.y); cs.forEach(c => person(c.x, c.y, c.look, c.dir, c.mv ? c.bob : 0, { angry: c.p < 1.5 })); cs.forEach(drawBubble); flush(); cs.forEach(c => { if (c.say && c.sayT > 0) speech(c); });
  drawBadges(); G.fx.forEach(f => { alpha(Math.min(1, f.t / f.m * 2)); T(f.s, f.x + .8, f.y + .8, 10, '#000', 'center'); T(f.s, f.x, f.y, 10, f.c, 'center'); alpha(1); });
  drawHUD(); if (G.picker) { flush(); drawPicker(); } if (G.tut && SCENE === 'day' && !G.paused) { flush(); drawTut(); } if (G.banner) { flush(); box(110, 242, 260, 24, C.ink, C.cream); T(G.banner.s, 240, 254.5, 13, C.warn, 'center'); }
  if (SCENE === 'pages') panel(PAGES[PG], PG < PAGES.length - 1 ? 'Next' : 'Continue'); else if (SCENE === 'results') drawResults(); else if (G.paused) panel([{ h: 'Paused' }, 'Main menu abandons this night. Your saved progress and bank are kept, and you can change difficulty there.'], 'Resume', 'Main menu');
  flush();
}
/* ---------- the cellar: a wordless puzzle scene ---------- */
let K = null;
function openCellar() { const code = [ri(4), ri(4), ri(4)]; if (code[0] === code[1]) code[1] = (code[1] + 1) % 4; K = { code, dial: code.map(c => (c + 1 + ri(3)) % 4), lit: false, light: 0, lid: 0, lidOn: true, cat: 'sleep', cx: 118, cy: 172, coin: 'hidden', cxy: [118, 176], reel: null, spin: 0, open: 0, won: false, t: 0, idle: 0, hint: 0, wob: {}, fall: 0 }; SCENE = 'cellar'; }
function cat(x, y, st) { // base at x,y
  const f = '#c9833a', l = '#e6a860';
  if (st === 'sleep') { const b = Math.round(Math.sin(NOW * 1.8)); box(x - 14, y - 9 - (b > 0 ? 1 : 0), 27, 9 + (b > 0 ? 1 : 0), f); disc(x + 9, y - 6, 5, f); R(x + 5, y - 13, 3, 3, f); R(x + 11, y - 13, 3, 3, f); R(x + 7, y - 6, 2, 1, '#e8b08a'); R(x + 11, y - 6, 2, 1, '#e8b08a'); R(x - 14, y - 2, 20, 2, l); return; }
  const w = st === 'walk' ? Math.round(Math.sin(NOW * 12) * 2) : 0, e = st === 'eat' ? Math.round(Math.sin(NOW * 9)) + 2 : 0;
  if (st === 'sit') { R(x - 6, y - 14, 12, 14, f); disc(x, y - 18, 6, f); R(x - 6, y - 27, 3, 4, f); R(x + 4, y - 27, 3, 4, f); R(x - 3, y - 19, 2, 2, C.warn); R(x + 2, y - 19, 2, 2, C.warn); R(x - 9, y - 3, 4, 3, f); R(x - 1, y - 16, 2, 1, '#e8b08a'); return; }
  box(x - 12, y - 13, 22, 9, f); R(x - 10 + w, y - 5, 3, 5, f); R(x - 4 - w, y - 5, 3, 5, f); R(x + 3 + w, y - 5, 3, 5, f); R(x + 7 - w, y - 5, 3, 5, f); disc(x + 13, y - 14 + e, 5, f); R(x + 9, y - 21 + e, 3, 3, f); R(x + 15, y - 21 + e, 3, 3, f); R(x + 14, y - 15 + e, 2, 2, C.warn); line(x - 12, y - 11, x - 17, y - 20 + Math.round(Math.sin(NOW * 4) * 2), f, 2);
}
const HOT = { chain: [206, 40, 28, 66], cat: [98, 150, 40, 32], coin: [104, 160, 30, 22], lid: [160, 150, 52, 46], slot: [236, 118, 50, 104], pic: [28, 62, 46, 48], moon: [78, 34, 40, 34], bottles: [100, 90, 60, 36], door: [326, 66, 112, 156] };
const dialAt = i => ({ x: 352 + i * 30, y: 122 });
function nextHot() { if (!K.lit) return 'chain'; if (K.open > 0) return 'door'; if (K.lidOn) return 'lid'; if (K.coin === 'shown') return 'coin'; if (K.coin === 'pocket') return 'slot'; return K.reel ? 'dials' : null; }
function updCellar(dt) {
  K.t += dt; K.idle += dt; if (K.hint > 0) K.hint -= dt; for (const k in K.wob) if ((K.wob[k] -= dt) <= 0) delete K.wob[k];
  if (K.lit && K.light < 1) K.light = Math.min(1, K.light + dt * 2.5); if (!K.lidOn && K.lid < 1) K.lid = Math.min(1, K.lid + dt * 2);
  if (!K.lidOn && K.cat === 'sleep' && K.lid >= 1) { K.cat = 'wake'; K.ct = .9; }
  if (K.cat === 'wake' && (K.ct -= dt) <= 0) { K.cat = 'jump'; K.coin = 'shown'; }
  if (K.cat === 'jump') { K.cx += dt * 30; K.cy += dt * 80; if (K.cy >= 222) { K.cy = 222; K.cat = 'walk'; } } else if (K.cat === 'walk') { K.cx += dt * 26; if (K.cx >= 156) K.cat = 'eat'; }
  if (K.spin > 0 && (K.spin -= dt) <= 0) K.reel = K.code; if (K.won && K.open < 1) K.open = Math.min(1, K.open + dt * .5);
}
function tapCellar(x, y) {
  if (y < 30 && x > 440) { SCENE = 'menu'; return; } if (y > 236 && x > 440) { K.hint = 3; return; }
  const hit = (k, p = 4) => { const h = HOT[k]; return x > h[0] - p && x < h[0] + h[2] + p && y > h[1] - p && y < h[1] + h[3] + p; }; K.idle = 0; K.hint = 0;
  if (!K.lit) { if (hit('chain', 12)) { K.lit = true; K.wob.chain = .6; } else if (hit('cat')) K.wob.cat = .6; return; }
  if (K.open >= .9 && hit('door')) { finishCh(0); return; }
  if (!K.won) for (let i = 0; i < 3; i++) { const d = dialAt(i); if (Math.abs(x - d.x) < 15 && Math.abs(y - d.y) < 17) { K.dial[i] = (K.dial[i] + 1) % 4; K.wob['d' + i] = .25; if (K.dial.every((v, j) => v === K.code[j])) K.won = true; return; } }
  if (K.coin === 'shown' && hit('coin')) { K.coin = 'pocket'; return; }
  if (hit('lid', 2) && K.lidOn) { K.lidOn = false; return; }
  if (hit('slot')) { if (K.coin === 'pocket') { K.coin = 'spent'; K.spin = .5; } K.wob.slot = .5; return; }
  for (const k of ['cat', 'chain', 'bottles', 'pic', 'moon', 'door']) if (hit(k)) { K.wob[k] = k === 'chain' ? .6 : 1.2; return; }
}
function drawCellar() {
  R(-OX, 0, VW, H, '#231d33'); for (let y = 0; y < 222; y += 14) for (let x = -112; x < W + 112; x += 28) { const o = y / 14 % 2 ? 14 : 0; R(x + o, y, 27, 13, (x * 7 + y * 13) % 5 === 0 ? '#352c4a' : '#2d2540'); }
  R(-OX, 222, VW, 48, '#171222'); for (let x = -112; x < W + 112; x += 40) R(x, 222, 1, 48, '#251d35'); R(-OX, 222, VW, 2, '#40355a');
  // window
  box(80, 34, 38, 32, '#0d1428', '#57496f'); disc(99, 50, 9, '#f3ecc8'); R(94, 46, 2, 2, '#cfc59a'); R(101, 53, 3, 2, '#cfc59a'); if (K.wob.moon) { R(95, 48, 2, 1, C.ink); R(102, 48, 2, 1, C.ink); R(97, 53, 4, 1, C.ink); const b = 80 + (1.2 - K.wob.moon) * 30; R(b, 40, 2, 2, C.ink); R(b - 3, 39 + Math.round(Math.sin(NOW * 30)), 3, 1, C.ink); R(b + 2, 39 + Math.round(Math.sin(NOW * 30)), 3, 1, C.ink); } R(98, 34, 1, 32, '#57496f'); R(80, 50, 38, 1, '#57496f');
  painting(36, 66, K.wob.pic);
  // wine shelf
  R(100, 124, 60, 3, '#6b3a22'); for (let i = 0; i < 6; i++) { const w = K.wob.bottles ? Math.round(Math.sin(NOW * 20 + i * 1.3) * 1.5) : 0, c = ['#2f5a3a', '#6b1f33', '#2f5a3a', '#7a5a1f', '#6b1f33', '#2f5a3a'][i]; R(103 + i * 10 + w, 102, 3, 8, c); R(101 + i * 10 + w, 108, 7, 16, c); R(102 + i * 10 + w, 113, 5, 6, C.cream); }
  // barrel and cat
  box(98, 180, 40, 42, '#7a4a2a', '#3d2212'); R(98, 188, 40, 3, '#9aa0a8'); R(98, 210, 40, 3, '#9aa0a8'); for (let i = 1; i < 5; i++) R(98 + i * 8, 181, 1, 40, '#5d351b');
  if (K.coin === 'shown') { const b = Math.round(Math.abs(Math.sin(NOW * 4)) * 2); disc(118, 173 - b, 5, C.brassD); disc(118, 173 - b, 4, C.warn); }
  // trolley
  R(162, 194, 48, 3, C.brass); R(162, 212, 48, 2, C.brassD); R(164, 194, 2, 26, C.brassD); R(206, 194, 2, 26, C.brassD); disc(165, 220, 2, C.ink); disc(207, 220, 2, C.ink);
  tub(186, 193, K.cat === 'eat' ? [0] : [0, 4, 3], 1); const ly = 193 - Math.round(K.lid * 26); if (K.lid < 1 || K.lidOn) { alpha(1 - K.lid * .9); for (let i = 0; i < 22; i++) { const w = Math.sqrt(1 - Math.pow((21 - i) / 22, 2)) * 17 + 1; R(186 - w, ly - 22 + i, w * 2, 1, i < 6 ? '#e8edf2' : '#aab3bd'); } disc(186, ly - 24, 2, C.brass); alpha(1); }
  cat(K.cx, K.cy, { sleep: 'sleep', wake: 'sit', jump: 'sit', walk: 'walk', eat: 'eat' }[K.cat]);
  if (K.wob.cat) heart(K.cx + 8, K.cy - 30 - (1.2 - K.wob.cat) * 10, 1); else if (K.cat === 'sleep') { const t = (NOW * .5) % 1; alpha(1 - t); T('z', K.cx + 16 + t * 6, K.cy - 14 - t * 14, 9 + t * 4, '#cfc4e8', 'center'); alpha(1); }
  let later = null;
  // lockers: the coin opens one, and the card inside shows the door code
  const sx = 238 + (K.wob.slot ? Math.round(Math.sin(NOW * 40)) : 0), opened = K.coin === 'spent' && K.spin <= 0; box(sx, 122, 48, 100, '#59626c', C.ink);
  for (let i = 0; i < 6; i++) { const lx = sx + 3 + i % 2 * 22, ly = 126 + (i >> 1) * 32, me = i === 2; if (me && opened) { R(lx, ly, 20, 28, '#0d0d10'); later = [lx, ly]; } else { box(lx, ly, 20, 28, '#8d959d', '#3d444c'); R(lx + 3, ly + 4, 14, 1, '#aab3bd'); R(lx + 3, ly + 7, 14, 1, '#aab3bd'); disc(lx + 15, ly + 17, 1, '#3d444c'); if (me) { R(lx + 4, ly + 13, 6, 9, C.brass); R(lx + 6, ly + 15, 2, 5, K.wob.slot && K.coin !== 'spent' && Math.sin(NOW * 20) > 0 ? C.red : C.ink); } } }
  if (later) { box(sx + 3, later[1] + 6, 42, 17, C.cream, C.ink); for (let j = 0; j < 3; j++) suit(K.code[j], sx + 11.5 + j * 12.5, later[1] + 14.5, 1, suitCol(K.code[j])); }
  // door
  const o = K.open; box(326, 66, 112, 156, '#4a3f63', '#120d1c'); R(334, 74, 96, 148, '#120a08');
  if (o > 0) { R(334, 74, 96, 148, '#4a2414'); R(334, 74, 96, 148, 'rgba(255,190,90,.25)'); R(362, 186, 40, 4, C.cream); R(366, 190, 3, 32, C.cream); R(396, 190, 3, 32, C.cream); R(381, 174, 3, 12, '#fff'); disc(382, 170 + Math.round(Math.sin(NOW * 9) * .6), 2, C.warn); for (let i = 0; i < 5; i++) tub(364 + i * 9, 186, [], 1); }
  const dw = Math.round(96 * (1 - o * .86)); g.save(); g.beginPath(); g.rect(334, 74, dw, 148); g.clip(); g.translate(-Math.round(96 * o * .86) + (K.wob.door ? Math.round(Math.sin(NOW * 40)) : 0), 0);
  R(334, 74, 96, 148, '#6e3b20'); for (let i = 0; i < 6; i++) R(334 + i * 16, 74, 1, 148, '#4a2512'); R(334, 86, 96, 5, '#8d959d'); R(334, 200, 96, 5, '#8d959d'); box(338, 102, 88, 40, '#2a2430', C.brass);
  for (let i = 0; i < 3; i++) { const d = dialAt(i), w = K.wob['d' + i] ? 1 : 0; box(d.x - 11, d.y - 13 - w, 22, 26, C.cream, K.won ? C.good : C.ink); suit(K.dial[i], d.x, d.y - w, 2, suitCol(K.dial[i])); } disc(416, 160, 5, C.brass); disc(416, 160, 3, C.brassD); g.restore();
  // lamp
  const sw = K.wob.chain ? Math.round(Math.sin(NOW * 14) * 3) : 0; R(219, 0, 2, 26, C.ink); for (let i = 0; i < 12; i++) R(212 - i + 1, 26 + i, 16 + i * 2 - 2, 1, i < 3 ? '#4f8a6a' : '#2f6a4c'); R(214, 38, 12, 3, K.lit ? '#fff6c8' : '#6a6450'); for (let i = 0; i < 12; i++) R(231 - 12 + sw * i / 12, 42 + i * 4, 2, 2, C.brass); disc(220 + sw, 92, 3, C.red);
  if (K.lit) { alpha(.05 * K.light); for (let i = 0; i < 6; i++) { const w = 60 + i * 34; g.beginPath(); g.moveTo(212, 40); g.lineTo(228, 40); g.lineTo(220 + w, 270); g.lineTo(220 - w, 270); g.fillStyle = '#ffe9a0'; g.fill(); } alpha(1); }
  if (K.light < 1) { flush(); alpha(.86 * (1 - K.light)); R(-OX, 0, VW, 270, '#07050d'); alpha(1 - K.light); disc(220, 92, 5, '#7a1a28'); disc(220, 92, 3, '#ff5a70'); alpha(1); }
  if (K.coin === 'pocket') { box(4, 238, 28, 28, C.ink, C.brass); disc(18, 252, 6, C.brassD); disc(18, 252, 5, C.warn); }
  const h = nextHot(); if (h && (K.hint > 0 || K.idle > 40)) { const r = h === 'dials' ? [340, 104, 84, 36] : HOT[h], on = Math.sin(NOW * 8) > 0 ? C.warn : '#fff'; for (const [a, b, dx, dy] of [[r[0], r[1], 1, 1], [r[0] + r[2], r[1], -1, 1], [r[0], r[1] + r[3], 1, -1], [r[0] + r[2], r[1] + r[3], -1, -1]]) { R(dx > 0 ? a : a - 8, b, 8, 2, on); R(a, dy > 0 ? b : b - 8, 2, 8, on); } }
  box(448, 2, 28, 20, '#3a2430', '#6b4a55'); line(457, 7, 466, 16, C.cream, 2); line(466, 7, 457, 16, C.cream, 2); box(450, 244, 24, 22, '#3a2430', '#6b4a55'); T('?', 462, 255.5, 13, C.warn, 'center');
}
/* ---------- the tea room: the second wordless puzzle scene ---------- */
let Z = null;
function openTea() { const h = [1, 2, 4, 5, 7, 8, 10, 11][ri(8)], m = ri(4); Z = { code: [h, m], h: (h + 2 + ri(8)) % 12, m: (m + 1 + ri(3)) % 4, stove: 0, boil: 0, p1: 0, pot: 0, p2: 0, cup: 0, fog: 0, won: false, door: 0, key: 'hidden', open: 0, t: 0, idle: 0, hint: 0, wob: {} }; SCENE = 'tea'; }
// The room is drawn 1.28 times larger than these numbers. Each zone ends with how far its group is shifted sideways and down.
const ZS = 1.28, ZG = { main: [-95, 0], win: [82, 14], pic: [-154, 0], cab: [-88, 0] };
const zx = (d = ZG.main) => { XF = { s: ZS, x: 5, y: 222, ax: 20 - d[0], ay: 222 - d[1] }; };
const ZHOT = { stove: [116, 176, 60, 46], kettle: [126, 142, 42, 30], pot: [214, 160, 40, 30], cup: [272, 170, 28, 20], cl: [318, 56, 34, 166], cr: [352, 56, 34, 166], clock: [320, 58, 64, 164], key: [340, 148, 24, 36], cab: [396, 84, 72, 138, 'cab'], cat: [226, 204, 44, 20], pic: [176, 58, 46, 48, 'pic'], win: [30, 40, 70, 70, 'win'] };
function teaNext() { if (!Z.stove) return 'stove'; if (Z.boil < 1) return null; if (!Z.pot) return Z.p1 ? null : 'kettle'; if (!Z.cup) return Z.p2 ? null : 'pot'; if (!Z.won) return Z.fog < 1 ? null : 'clock'; if (Z.key === 'shown') return Z.door < 1 ? null : 'key'; return Z.key === 'pocket' || Z.open >= .9 ? 'cab' : null; }
function updTea(dt) {
  Z.t += dt; Z.idle += dt; if (Z.hint > 0) Z.hint -= dt; for (const k in Z.wob) if ((Z.wob[k] -= dt) <= 0) delete Z.wob[k];
  if (Z.stove && Z.boil < 1) Z.boil = Math.min(1, Z.boil + dt / 1.8);
  if (Z.p1 > 0 && (Z.p1 += dt / 1.6) >= 1) { Z.p1 = 0; Z.pot = 1; }
  if (Z.p2 > 0 && (Z.p2 += dt / 1.6) >= 1) { Z.p2 = 0; Z.cup = 1; }
  if (Z.cup && Z.fog < 1) Z.fog = Math.min(1, Z.fog + dt / 2.5);
  if (Z.won && Z.door < 1) { Z.door = Math.min(1, Z.door + dt); if (Z.key === 'hidden') Z.key = 'shown'; }
  if (Z.key === 'used' && Z.open < 1) Z.open = Math.min(1, Z.open + dt * .6);
}
function tapTea(X, Y) {
  if (Y < 30 && X > 440) { SCENE = 'menu'; return; } if (Y > 236 && X > 440) { Z.hint = 3; return; }
  const hit = (k, p = 3) => { const h = ZHOT[k], d = ZG[h[4] || 'main'], x = 20 + (X - 5) / ZS - d[0], y = 222 + (Y - 222) / ZS - d[1]; return x > h[0] - p && x < h[0] + h[2] + p && y > h[1] - p && y < h[1] + h[3] + p; }; Z.idle = 0; Z.hint = 0;
  if (Z.open >= .9 && hit('cab')) { finishCh(1); return; }
  if (hit('kettle')) { if (Z.boil >= 1 && !Z.pot && !Z.p1) Z.p1 = .01; else Z.wob.kettle = .5; return; }
  if (hit('stove')) { Z.stove = 1; Z.wob.stove = .4; return; }
  if (hit('pot')) { if (Z.pot && !Z.cup && !Z.p2) Z.p2 = .01; else Z.wob.pot = .5; return; }
  if (Z.key === 'shown' && Z.door >= 1 && hit('key')) { Z.key = 'pocket'; return; }
  if (!Z.won && (hit('cl', 0) || hit('cr', 0))) { if (hit('cl', 0)) { Z.h = (Z.h + 1) % 12; Z.wob.h = .15; } else { Z.m = (Z.m + 1) % 4; Z.wob.m = .15; } if (Z.h === Z.code[0] && Z.m === Z.code[1]) Z.won = true; return; }
  if (hit('cab')) { if (Z.key === 'pocket') Z.key = 'used'; else Z.wob.cab = .5; return; }
  for (const k of ['cup', 'cat', 'pic', 'win']) if (hit(k)) { Z.wob[k] = 1.2; return; }
}
function steam(x, y, n = 3) { for (let i = 0; i < n; i++) { const t = (NOW * .6 + i / n) % 1; alpha((1 - t) * .8); disc(Math.round(x + Math.sin(NOW * 2 + i * 2) * 3), Math.round(y - t * 20), Math.round(2 + t * 2), '#e8f0f2'); } alpha(1); }
function teapot(x, y, tilt) { // base at x,y
  const d = tilt ? 3 : 0; disc(x, y - 9 + d, 9, '#cdb878'); disc(x, y - 10 + d, 8, C.cream); R(x - 6, y - 2, 12, 2, '#cdb878'); R(x - 3, y - 20 + d, 6, 2, '#cdb878'); R(x - 1, y - 22 + d, 2, 2, C.red);
  line(x + 8, y - 10 + d, x + 15, y - 15 + d * 3, C.cream, 3); R(x - 14, y - 14 + d, 2, 9, '#cdb878'); R(x - 14, y - 15 + d, 5, 2, '#cdb878'); R(x - 14, y - 6 + d, 5, 2, '#cdb878'); suit(2, x, y - 9 + d, 1, C.ink);
}
function kettle(x, y, tilt) { const d = tilt ? 4 : 0; box(x - 13, y - 20 + d, 26, 20, '#aab3bd', '#59626c'); R(x - 11, y - 18 + d, 3, 14, '#dfe6ec'); R(x - 4, y - 23 + d, 8, 3, '#59626c'); line(x + 12, y - 12 + d, x + 20, y - 18 + d * 2.5, '#8d959d', 3); R(x - 9, y - 30 + d, 18, 2, C.ink); R(x - 10, y - 30 + d, 2, 9, C.ink); R(x + 8, y - 30 + d, 2, 9, C.ink); }
function hands(cx, cy, h, m, lh, lm, c, fat = 0) { const ah = h / 12 * Math.PI * 2 - Math.PI / 2, am = m / 4 * Math.PI * 2 - Math.PI / 2; line(cx - fat / 2, cy - fat / 2, cx + Math.cos(am) * lm - fat / 2, cy + Math.sin(am) * lm - fat / 2, c, 1 + fat); line(cx - .5 - fat / 2, cy - .5 - fat / 2, cx + Math.cos(ah) * lh - .5 - fat / 2, cy + Math.sin(ah) * lh - .5 - fat / 2, c, 2 + fat); }
function drawTea() {
  XF = null;
  R(-OX, 0, VW, H, '#1f3a2e'); for (let x = -96; x < W + 96; x += 26) for (let y = 14; y < 214; y += 22) suit(2, x + ((y - 14) / 22 % 2 ? 13 : 0), y, 1, '#27483a');
  R(-OX, 150, VW, 72, '#2c2118'); R(-OX, 150, VW, 3, C.brassD); for (let x = -96; x < W + 96; x += 30) R(x, 156, 1, 66, '#231a12');
  R(-OX, 222, VW, 48, '#3a2616'); for (let x = -112; x < W + 112; x += 44) R(x, 222, 1, 48, '#2c1c10'); R(-OX, 222, VW, 2, '#5a3d24');
  // window: the steam fogs it and shows a time
  zx(ZG.win);
  box(28, 38, 74, 74, '#6b5a3a', C.ink); R(32, 42, 66, 66, '#0d1428'); disc(84, 56, 7, '#f3ecc8'); R(40, 52, 1, 1, '#fff'); R(52, 70, 1, 1, '#fff'); R(70, 92, 1, 1, '#fff'); R(46, 96, 1, 1, '#fff');
  R(64, 42, 2, 66, '#6b5a3a'); R(32, 74, 66, 2, '#6b5a3a');
  if (Z.fog > 0) { alpha(Z.fog * .92); R(32, 42, 66, 66, '#c3d6dc'); alpha(Z.fog); for (let a = 0; a < 6.28; a += .12) R(65 + Math.cos(a) * 24, 75 + Math.sin(a) * 24, 2, 2, '#3f5d68'); for (let i = 0; i < 12; i++) { const a = i / 12 * 6.28; R(65 + Math.cos(a) * 20, 75 + Math.sin(a) * 20, 2, 2, '#6f8d98'); } hands(65, 75, Z.code[0], Z.code[1], 11, 18, '#16303a', 1); disc(65, 75, 1, '#24404a'); alpha(1); if (Z.wob.win) { alpha(.5); R(40, 100, 3, 6, '#3f5d68'); alpha(1); } }
  R(24, 112, 82, 4, '#6b5a3a');
  zx(ZG.pic); painting(184, 62, Z.wob.pic); zx();
  // stove and kettle
  box(116, 176, 60, 46, '#3d444c', C.ink); R(114, 172, 64, 5, '#59626c'); R(122, 184, 48, 20, '#23282e'); disc(146, 212, 4, C.brass); R(Z.stove ? 148 : 145, Z.stove ? 211 : 208, 2, 2, C.ink);
  if (Z.stove) for (let i = 0; i < 5; i++) R(136 + i * 5, 169 - Math.round(Math.abs(Math.sin(NOW * 12 + i * 1.7)) * 3), 3, 3 + Math.round(Math.abs(Math.sin(NOW * 12 + i * 1.7)) * 3), i % 2 ? C.warn : '#ff8a3a');
  // table, teapot, cup, cat
  R(196, 188, 118, 5, C.cream); R(196, 193, 118, 3, '#d8d0c0'); for (let i = 0; i < 118; i += 6) R(196 + i, 196, 3, 2, C.cream); R(204, 196, 4, 26, '#5d351b'); R(302, 196, 4, 26, '#5d351b');
  cat(248, 222, 'sleep'); if (Z.wob.cat) heart(256, 196 - (1.2 - Z.wob.cat) * 10, 1);
  const cupX = 286; R(cupX - 9, 186, 18, 2, '#d8d0c0'); box(cupX - 6, 177, 12, 9, C.cream, '#cdb878'); R(cupX + 6, 179, 3, 4, '#cdb878'); if (Z.cup) { R(cupX - 4, 178, 8, 2, '#a8563a'); steam(cupX, 174); } if (Z.wob.cup) R(cupX - 9, 186 + Math.round(Math.sin(NOW * 30)), 18, 2, '#d8d0c0');
  if (Z.p2 > 0) { const t = Z.p2, px = 234 + Math.min(1, t * 3) * 30, py = 188 - Math.min(1, t * 3) * 14; teapot(px, py, t > .3 && t < .85); if (t > .35 && t < .85) R(px + 16, py - 6, 2, 177 - (py - 6), '#a8563a'); }
  else { teapot(234 + (Z.wob.pot ? Math.round(Math.sin(NOW * 30)) : 0), 188, 0); if (Z.pot && !Z.cup) steam(249, 170, 2); }
  if (Z.p1 > 0) { const t = Z.p1, kx = 146 + Math.min(1, t * 3) * 62, ky = 172 - Math.min(1, t * 3) * 16; kettle(kx, ky, t > .3 && t < .85); if (t > .35 && t < .85) R(kx + 21, ky - 6, 2, 168 - (ky - 6), '#bfe4ff'); }
  else { kettle(146 + (Z.wob.kettle || (Z.boil >= 1 && !Z.pot) ? Math.round(Math.sin(NOW * 30)) : 0), 172, 0); if (Z.boil > .5 && !Z.pot) steam(167, 152, Z.boil >= 1 ? 4 : 2); }
  if (Z.cup && Z.fog < 1) for (let i = 0; i < 6; i++) { const t = Math.min(1, Z.fog * 1.3 - i * .05); if (t > 0 && t < 1) { alpha(.7); disc(Math.round(cupX + (242 - cupX) * t + Math.sin(t * 9) * 4), Math.round(172 + (112 - 172) * t), 3, '#e8f0f2'); alpha(1); } }
  // grandfather clock: two pulls set the hands; the right time opens the case
  box(320, 58, 64, 164, '#5d351b', C.ink); R(316, 54, 72, 6, '#7a4a2a'); R(316, 218, 72, 4, '#3d2212'); disc(352, 86, 24, C.brass); disc(352, 86, 22, C.cream); for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; R(352 + Math.cos(a) * 19 - (i % 3 ? 0 : 1), 86 + Math.sin(a) * 19 - (i % 3 ? 0 : 1), i % 3 ? 1 : 3, i % 3 ? 1 : 3, C.ink); }
  hands(352, 86, Z.h, Z.m, 10, 17, Z.won ? '#2f7a2f' : C.ink, 1); disc(352, 86, 1, C.red);
  R(326, 114, 52, 98, '#150d08'); const sw = Z.won ? 0 : Math.round(Math.sin(NOW * 3) * 5);
  if (Z.key !== 'hidden' && Z.key !== 'shown') { } else if (Z.won) { R(351, 116, 2, 38, C.brass); const b = Math.round(Math.abs(Math.sin(NOW * 4)) * 2); disc(352, 158 - b, 5, C.warn); disc(352, 158 - b, 2, '#150d08'); R(351, 162 - b, 3, 14, C.warn); R(354, 170 - b, 4, 2, C.warn); R(354, 174 - b, 3, 2, C.warn); }
  if (!Z.won) { line(352, 114, 352 + sw, 176, C.brassD, 1); disc(352 + sw, 180, 5, C.brass);
    for (const [px, long, k] of [[335, 0, 'h'], [369, 1, 'm']]) { const up = Z.wob[k] ? 4 : 0; R(px, 114, 1, 62 + up, '#9aa0a8'); box(px - 6, 176 + up, 13, 22, C.brass, C.brassD); R(px - 1, (long ? 180 : 187) + up, 2, long ? 14 : 7, C.ink); } }
  const dw = Math.round(52 * (1 - Z.door * .9)); if (dw > 3) { alpha(.22); R(326, 114, dw, 98, '#bfe4ff'); alpha(1); R(326 + dw - 2, 114, 2, 98, '#7a4a2a'); } R(326, 112, 52, 2, '#7a4a2a'); R(326, 212, 52, 2, '#7a4a2a');
  // tea cabinet
  zx(ZG.cab);
  const cw = Z.wob.cab ? Math.round(Math.sin(NOW * 40)) : 0, o = Z.open; box(396 + cw, 84, 72, 138, '#6e3b20', C.ink); R(392 + cw, 80, 80, 6, '#8a4a2a'); R(402, 92, 60, 122, '#120a08');
  if (o > 0) { R(402, 92, 60, 122, '#4a2414'); alpha(.25 + .1 * Math.sin(NOW * 5)); R(402, 92, 60, 122, '#ffbe5a'); alpha(1); R(402, 150, 60, 3, '#8a4a2a'); tub(424, 150, [], 1); const cx = 444; R(cx - 8, 148, 16, 2, '#d8d0c0'); box(cx - 5, 140, 10, 8, C.cream, '#cdb878'); steam(cx, 136, 2); box(417, 170, 14, 20, C.cream, C.ink); suit(3, 424, 180, 1, C.red); }
  const half = Math.round(30 * (1 - o * .85)); for (const s of [0, 1]) { const x0 = s ? 432 + (30 - half) : 402; box(x0 + cw, 92, half, 122, '#7a4a2a', '#3d2212'); if (half > 14) { R(x0 + 4 + cw, 98, half - 8, 50, '#22323a'); R(x0 + 4 + cw, 156, half - 8, 52, '#22323a'); for (let j = 0; j < 2; j++) box(x0 + 7 + cw, 128 + j * 60, half - 14, 8, '#5a6e78'); } }
  if (o <= 0) { disc(432 + cw, 152, 4, C.brass); R(431 + cw, 151, 2, 4, Z.wob.cab && Math.sin(NOW * 20) > 0 ? C.red : C.ink); }
  XF = null;
  if (Z.key === 'pocket') { box(4, 238, 28, 28, C.ink, C.brass); disc(13, 252, 4, C.warn); disc(13, 252, 1, C.ink); R(17, 251, 10, 3, C.warn); R(23, 254, 2, 3, C.warn); R(26, 254, 1, 2, C.warn); }
  const h = teaNext(); if (h && (Z.hint > 0 || Z.idle > 40)) { const r = ZHOT[h], on = Math.sin(NOW * 8) > 0 ? C.warn : '#fff'; zx(ZG[r[4] || 'main']); for (const [a, b, dx, dy] of [[r[0], r[1], 1, 1], [r[0] + r[2], r[1], -1, 1], [r[0], r[1] + r[3], 1, -1], [r[0] + r[2], r[1] + r[3], -1, -1]]) { R(dx > 0 ? a : a - 8, b, 8, 2, on); R(a, dy > 0 ? b : b - 8, 2, 8, on); } XF = null; }
  box(448, 2, 28, 20, '#2a3a30', '#4f6a5a'); line(457, 7, 466, 16, C.cream, 2); line(466, 7, 457, 16, C.cream, 2); box(450, 244, 24, 22, '#2a3a30', '#4f6a5a'); T('?', 462, 255.5, 13, C.warn, 'center');
}
/* ---------- the roof garden: the third wordless puzzle scene ---------- */
let Y = null;
function openGarden() { let c; do c = [1 + ri(4), 1 + ri(4), 1 + ri(4)]; while (c[0] === c[1] && c[1] === c[2]); Y = { code: c, dial: c.map(v => v % 4 + 1), valve: 0, fill: 0, can: 0, canT: 0, pour: -1, pt: 0, wet: [0, 0, 0], grow: [0, 0, 0], won: false, open: 0, t: 0, idle: 0, hint: 0, wob: {} }; SCENE = 'garden'; }
// every zone is large: the smallest is a dial, 30 by 40
const YHOT = { valve: [14, 128, 50, 62], fountain: [70, 110, 84, 112], can: [156, 176, 44, 46], pot0: [208, 120, 50, 102], pot1: [262, 120, 50, 102], pot2: [316, 120, 50, 102], d0: [378, 112, 30, 40], d1: [410, 112, 30, 40], d2: [442, 112, 30, 40], gate: [374, 66, 102, 156], moon: [226, 10, 40, 40] };
function gardenNext() { if (!Y.valve) return 'valve'; if (Y.fill < 1) return null; if (!Y.can) return Y.canT ? null : 'can'; const p = Y.wet.findIndex(w => !w); if (p >= 0) return Y.pour >= 0 ? null : 'pot' + p; if (!Y.won) { if (Y.grow.some(g => g < 1)) return null; const d = Y.dial.findIndex((v, i) => v !== Y.code[i]); return 'd' + d; } return Y.open >= .9 ? 'gate' : null; }
function updGarden(dt) {
  Y.t += dt; Y.idle += dt; if (Y.hint > 0) Y.hint -= dt; for (const k in Y.wob) if ((Y.wob[k] -= dt) <= 0) delete Y.wob[k];
  if (Y.valve && Y.fill < 1) Y.fill = Math.min(1, Y.fill + dt / 1.6);
  if (Y.canT > 0 && (Y.canT += dt / 1.4) >= 1) { Y.canT = 0; Y.can = 1; }
  if (Y.pour >= 0 && (Y.pt += dt / 1.5) >= 1) { Y.wet[Y.pour] = 1; Y.pour = -1; Y.pt = 0; }
  Y.wet.forEach((w, i) => { if (w && Y.grow[i] < 1) Y.grow[i] = Math.min(1, Y.grow[i] + dt / 1.8); });
  if (Y.won && Y.open < 1) Y.open = Math.min(1, Y.open + dt * .6);
}
function tapGarden(X, Yy) {
  if (Yy < 30 && X > 440) { SCENE = 'menu'; return; } if (Yy > 236 && X > 440) { Y.hint = 3; return; }
  const hit = (k, p = 2) => { const h = YHOT[k]; return X > h[0] - p && X < h[0] + h[2] + p && Yy > h[1] - p && Yy < h[1] + h[3] + p; }; Y.idle = 0; Y.hint = 0;
  if (Y.open >= .9 && hit('gate')) { finishCh(2); return; }
  if (hit('valve')) { Y.valve = 1; Y.wob.valve = .6; return; }
  if (hit('can')) { if (Y.fill >= 1 && !Y.can && !Y.canT) Y.canT = .01; else Y.wob.can = .5; return; }
  for (let i = 0; i < 3; i++) if (hit('pot' + i, 0)) { if (Y.can && !Y.wet[i] && Y.pour < 0) { Y.pour = i; Y.pt = 0; } else Y.wob['pot' + i] = .5; return; }
  if (!Y.won) for (let i = 0; i < 3; i++) if (hit('d' + i, 0)) { Y.dial[i] = Y.dial[i] % 4 + 1; Y.wob['d' + i] = .15; if (Y.dial.every((v, j) => v === Y.code[j])) Y.won = true; return; }
  for (const k of ['gate', 'fountain', 'moon']) if (hit(k)) { Y.wob[k] = k === 'moon' ? 1.2 : .5; return; }
}
function rose(x, y, k = 1, f = 1) { // flower head centred at x,y; f is how far it has opened
  if (f < .35) { R(x - k, y - k, 2 * k, 2 * k, '#8a1f26'); return; } const r = f < .7 ? 2 : 3;
  disc(x, y, r * k, C.red); if (r > 2) { R(x - k, y - k, 2 * k, 2 * k, '#8a1f26'); R(x - 2 * k, y - 3 * k, k, k, '#e8747a'); R(x + k, y + k, k, k, '#8a1f26'); }
}
function wcan(x, y, tilt, full) { // base at x,y
  const d = tilt ? 5 : 0; box(x - 11, y - 20 + d, 22, 20, '#7fa4b8', '#3f5d68'); R(x - 9, y - 18 + d, 3, 14, '#b6d2de'); line(x + 10, y - 8 + d, x + 22, y - 20 + d * 2.4, '#7fa4b8', 3); R(x + 20, y - 24 + d * 2.4, 6, 5, '#3f5d68');
  R(x - 16, y - 18 + d, 2, 12, '#3f5d68'); R(x - 16, y - 19 + d, 6, 2, '#3f5d68'); R(x - 16, y - 7 + d, 6, 2, '#3f5d68'); if (full) R(x - 9, y - 19 + d, 18, 2, '#bfe4ff');
}
function drawGarden() {
  XF = null;
  R(-OX, 0, VW, H, '#0d1428'); for (let i = 0; i < 46; i++) { const sx = -OX + (i * 97 % (VW | 0)), sy = 4 + (i * 53 % 96); R(sx, sy, 1, 1, (i + Math.floor(NOW * 2)) % 9 ? '#8fa2c8' : '#fff'); }
  const mw = Y.wob.moon ? Math.round(Math.sin(NOW * 20)) : 0; disc(246 + mw, 30, 15, '#f3ecc8'); disc(240 + mw, 26, 3, '#d8d0a8'); disc(251 + mw, 35, 2, '#d8d0a8'); if (Y.wob.moon) heart(246, 8 - (1.2 - Y.wob.moon) * 8, 1);
  // the city below, the parapet and the roof tiles
  for (let i = 0; i < 16; i++) { const bx = -OX + i * (VW / 16), bh = 30 + (i * 37 % 44); R(bx, 150 - bh, VW / 16 - 3, bh, '#141d38'); for (let j = 0; j < 4; j++) if ((i * 7 + j * 3) % 5 < 2) R(bx + 4 + (j % 2) * 9, 154 - bh + Math.floor(j / 2) * 12, 3, 4, '#f3d98a'); }
  R(-OX, 146, VW, 76, '#3a3f4c'); R(-OX, 142, VW, 5, '#59606e'); for (let x = -OX - (OX % 40 ? 0 : 0); x < W + OX; x += 40) R(x, 148, 1, 74, '#2f3440');
  R(-OX, 222, VW, 48, '#7a4a3a'); for (let x = -112; x < W + 112; x += 32) R(x, 222, 1, 48, '#5f372a'); R(-OX, 222, VW, 2, '#96604c'); R(-OX, 246, VW, 1, '#5f372a');
  // string lights
  for (let i = 0; i < 13; i++) { const lx = 20 + i * 28, ly = 58 + Math.round(Math.sin(i / 12 * Math.PI) * 10); R(lx, ly, 28, 1, '#2a2f3a'); disc(lx, ly + 3, 2, (i + Math.floor(NOW * 1.5)) % 3 ? '#f3d98a' : '#ff9aa8'); }
  // valve wheel on its pipe
  R(36, 150, 6, 72, '#59626c'); R(36, 196, 40, 6, '#59626c'); R(34, 218, 10, 4, '#3d444c');
  const va = Y.valve ? Math.min(1, (Y.wob.valve ? .6 - Y.wob.valve : .6) / .6) * 1.57 : (Y.wob.valve ? Math.sin(NOW * 30) * .1 : 0); disc(39, 154, 20, C.red); disc(39, 154, 15, '#3a3f4c'); for (let i = 0; i < 4; i++) { const a = va + i * 1.5708; line(39, 154, 39 + Math.cos(a) * 17, 154 + Math.sin(a) * 17, C.red, 3); } disc(39, 154, 4, '#7a1a20');
  // fountain
  const fw = Y.wob.fountain ? Math.round(Math.sin(NOW * 30)) : 0; box(74 + fw, 196, 76, 26, '#aab3bd', '#59626c'); R(78 + fw, 199, 68, 4, Y.fill > 0 ? '#6fb4dc' : '#23282e'); R(106 + fw, 150, 12, 46, '#aab3bd'); box(92 + fw, 142, 40, 10, '#aab3bd', '#59626c'); suit(1, 112 + fw, 172, 2, C.red);
  R(130 + fw, 146, 44, 4, '#8d959d'); R(170 + fw, 146, 4, 10, '#8d959d'); // spout over the can
  if (Y.fill > 0) { for (let i = 0; i < 3; i++) { const t = (NOW * 1.4 + i / 3) % 1; R(110 + fw + Math.round((i - 1) * 9 * t), 142 - Math.round(Math.sin(t * Math.PI) * 14 * Y.fill), 2, 3, '#bfe4ff'); } R(96 + fw, 152, 2, 44, '#bfe4ff'); R(126 + fw, 152, 2, 44, '#bfe4ff'); }
  if (Y.fill >= 1 && !Y.can && !Y.canT) { const t = (NOW * 2) % 1; R(171, 156 + Math.round(t * 12), 2, 3, '#bfe4ff'); } if (Y.canT > 0) R(171, 156, 2, 44, '#bfe4ff');
  // watering can
  if (Y.pour >= 0) { const px = YHOT['pot' + Y.pour][0] - 2, t = Y.pt, on = t > .2 && t < .9; wcan(px, 150, on, 1); if (on) for (let i = 0; i < 4; i++) { const d = (NOW * 3 + i / 4) % 1; R(px + 22 + i * 2, 142 + Math.round(d * 44), 1, 3, '#bfe4ff'); } }
  else wcan(178 + (Y.wob.can ? Math.round(Math.sin(NOW * 30)) : 0), 222, 0, Y.can || Y.canT > .5);
  // three rose pots: watered, each opens a different number of roses
  for (let i = 0; i < 3; i++) { const z = YHOT['pot' + i], cx = z[0] + 25 + (Y.wob['pot' + i] ? Math.round(Math.sin(NOW * 30)) : 0), g = Y.grow[i], n = Y.code[i];
    box(cx - 19, 190, 38, 32, '#b8643c', '#7a3d22'); R(cx - 22, 186, 44, 6, '#cf7a4e'); R(cx - 17, 192, 34, 3, Y.wet[i] ? '#2a1a10' : '#5a3d24'); suit(1, cx, 208, 1, '#7a3d22');
    R(cx - 1, 150, 2, 36, '#2f6a3a'); for (let j = 0; j < 4; j++) { const s = j % 2 ? 1 : -1, by = 178 - j * 9; line(cx, by, cx + s * 12, by - 8, '#2f6a3a', 2); R(cx + s * 6 - 2, by - 2, 5, 2, '#3f8a4a'); if (j < n && g > 0) rose(cx + s * 14, by - 11, 2, g); else R(cx + s * 12 - 1, by - 10, 3, 3, '#3f8a4a'); } R(cx - 2, 146, 4, 5, '#3f8a4a'); }
  // the gate in a hedge wall: three dials, each shows one to four roses
  const o = Y.open, gw = Y.wob.gate ? Math.round(Math.sin(NOW * 40)) : 0; R(368, 60, 112 + OX, 162, '#1f4a2e'); for (let i = 0; i < 40; i++) R(370 + (i * 29 % 108), 62 + (i * 47 % 156), 3, 2, i % 3 ? '#2f6a3a' : '#17381f');
  R(378, 70, 94, 152, '#0a0f1c'); 
  if (o > 0) { alpha(.3 + .1 * Math.sin(NOW * 5)); R(378, 70, 94, 152, '#ffbe5a'); alpha(1); R(396, 196, 58, 4, C.cream); R(400, 200, 4, 22, '#5d351b'); R(446, 200, 4, 22, '#5d351b'); R(423, 184, 2, 12, C.cream); R(422, 180 + Math.round(Math.sin(NOW * 9)), 4, 4, C.warn); R(404, 193, 14, 3, '#e8edf2'); box(432, 180, 12, 16, C.cream, C.ink); suit(1, 438, 188, 1, C.red); R(384, 190, 12, 4, '#5d351b'); R(384, 172, 3, 50, '#5d351b'); R(393, 194, 3, 28, '#5d351b'); }
  const half = Math.round(47 * (1 - o * .88)); for (const s of [0, 1]) { const x0 = (s ? 425 + (47 - half) : 378) + gw; if (half > 5) { R(x0, 70, half, 3, C.brass); R(x0, 160, half, 3, C.brass); R(x0, 219, half, 3, C.brass); for (let bx = 2; bx < half - 1; bx += 9) R(x0 + bx, 62 + (bx % 18 ? 8 : 4), 3, 160 - (bx % 18 ? 8 : 4), '#2a2f3a'); } else R(x0, 70, half, 152, '#2a2f3a'); }
  if (o < .3) { box(376 + gw, 108, 98, 48, C.brassD, C.ink); for (let i = 0; i < 3; i++) { const z = YHOT['d' + i], up = Y.wob['d' + i] ? 2 : 0, ok = Y.won; box(z[0] + 1 + gw, z[1] + 2 - up, 28, 36, ok ? '#dff2d6' : C.cream, C.ink); const n = Y.dial[i]; for (let j = 0; j < n; j++) rose(z[0] + 9 + (j % 2) * 12 + gw, z[1] + 12 + Math.floor(j / 2) * 14 - up + (n < 3 ? 7 : 0), 1, 1); } }
  // corners that show what to tap next
  const h = gardenNext(); if (h && (Y.hint > 0 || Y.idle > 40)) { const r = YHOT[h], on = Math.sin(NOW * 8) > 0 ? C.warn : '#fff'; for (const [a, b, dx, dy] of [[r[0], r[1], 1, 1], [r[0] + r[2], r[1], -1, 1], [r[0], r[1] + r[3], 1, -1], [r[0] + r[2], r[1] + r[3], -1, -1]]) { R(dx > 0 ? a : a - 8, b, 8, 2, on); R(a, dy > 0 ? b : b - 8, 2, 8, on); } }
  box(448, 2, 28, 20, '#1c2440', '#4f5a7a'); line(457, 7, 466, 16, C.cream, 2); line(466, 7, 457, 16, C.cream, 2); box(450, 244, 24, 22, '#1c2440', '#4f5a7a'); T('?', 462, 255.5, 13, C.warn, 'center');
}
/* ---------- the penthouse: the fourth wordless puzzle scene ---------- */
let V = null;
function openPent() { const c = [0, 1, 2, 3]; for (let i = 3; i > 0; i--) { const j = ri(i + 1);[c[i], c[j]] = [c[j], c[i]]; } if (c.join() === '0,1,2,3') c.reverse(); V = { code: c, lit: 0, cat: 0, rec: 'hidden', play: 0, n: 0, bad: 0, won: false, open: 0, t: 0, idle: 0, hint: 0, wob: {} }; SCENE = 'pent'; }
// four portraits, one per suit, in the order spade, club, heart, diamond
const VS = [0, 2, 1, 3], VHOT = { sw: [8, 104, 40, 56], f0: [62, 44, 62, 78], f1: [130, 44, 62, 78], f2: [198, 44, 62, 78], f3: [266, 44, 62, 78], chair: [66, 150, 76, 72], gram: [226, 138, 80, 84], door: [386, 62, 86, 160] };
function pentNext() { if (!V.lit) return 'sw'; if (!V.cat) return 'chair'; if (V.cat < 1) return null; if (V.rec === 'hidden') return 'chair'; if (V.rec === 'pocket') return 'gram'; if (!V.won) return 'f' + V.code[V.n]; return V.open >= .9 ? 'door' : null; }
function updPent(dt) {
  V.t += dt; V.idle += dt; if (V.hint > 0) V.hint -= dt; if (V.bad > 0) V.bad -= dt; for (const k in V.wob) if ((V.wob[k] -= dt) <= 0) delete V.wob[k];
  if (V.cat > 0 && V.cat < 1) V.cat = Math.min(1, V.cat + dt / .8);
  if (V.rec === 'on' && !V.won) V.play += dt;
  if (V.won && V.open < 1) V.open = Math.min(1, V.open + dt * .6);
}
// which portrait the music lights now: four beats, then a pause
const pentBeat = () => { if (!V || V.rec !== 'on' || V.won) return -1; const t = V.play % 4.6, i = Math.floor(t / .9); return i < 4 && t % .9 < .65 ? V.code[i] : -1; };
function tapPent(X, Yy) {
  if (Yy < 30 && X > 440) { SCENE = 'menu'; return; } if (Yy > 236 && X > 440) { V.hint = 3; return; }
  const hit = (k, p = 2) => { const h = VHOT[k]; return X > h[0] - p && X < h[0] + h[2] + p && Yy > h[1] - p && Yy < h[1] + h[3] + p; }; V.idle = 0; V.hint = 0;
  if (hit('sw')) { V.lit = 1; V.wob.sw = .3; return; } if (!V.lit) return;
  if (V.open >= .9 && hit('door')) { finishCh(3); return; }
  if (hit('chair')) { if (!V.cat) V.cat = .01; else if (V.cat >= 1 && V.rec === 'hidden') V.rec = 'pocket'; else V.wob.chair = .4; return; }
  if (hit('gram')) { if (V.rec === 'pocket') { V.rec = 'on'; V.play = 0; } else V.wob.gram = .5; return; }
  for (let i = 0; i < 4; i++) if (hit('f' + i, 0)) { if (V.rec !== 'on' || V.won) { V.wob['f' + i] = .4; return; } if (V.code[V.n] === i) { V.wob['ok' + i] = .5; if (++V.n > 3) V.won = true; } else { V.n = 0; V.bad = .6; V.wob['f' + i] = .5; } return; }
  if (hit('door')) V.wob.door = .5;
}
function drawPent() {
  XF = null;
  R(-OX, 0, VW, H, '#3a1f4a'); for (let x = -96; x < W + 96; x += 26) for (let y = 14; y < 214; y += 22) suit(3, x + ((y - 14) / 22 % 2 ? 13 : 0), y, 1, '#44265a');
  R(-OX, 150, VW, 72, '#2a1a30'); R(-OX, 150, VW, 3, C.brassD); for (let x = -96; x < W + 96; x += 30) R(x, 156, 1, 66, '#22142a');
  R(-OX, 222, VW, 48, '#5d351b'); for (let x = -112; x < W + 112; x += 44) R(x, 222, 1, 48, '#4a2812'); R(-OX, 222, VW, 2, '#7a4a2a');
  // chandelier
  R(239, 0, 2, 14, C.brassD); box(214, 14, 52, 6, C.brass, C.brassD); for (let i = 0; i < 4; i++) { R(219 + i * 14, 20, 2, 5, C.brassD); disc(220 + i * 14, 28, 3, V.lit ? '#fff3c0' : '#6a6a70'); }
  // light switch
  box(16, 116, 24, 34, C.cream, C.ink); R(24, V.lit ? 122 : 134, 8, 10, V.lit ? '#3f8a4a' : C.red);
  // four portraits: the music lights them in the order to tap
  const beat = pentBeat();
  for (let i = 0; i < 4; i++) { const z = VHOT['f' + i], w = V.wob['f' + i] ? Math.round(Math.sin(NOW * 40) * 2) : 0, s = VS[i], glow = beat === i || V.wob['ok' + i] || (V.won && Math.sin(NOW * 6 + i) > 0), done = !V.won && V.code.indexOf(i) < V.n;
    box(z[0] + 2 + w, z[1] + 2, z[2] - 4, z[3] - 4, C.brass, C.ink); R(z[0] + 7 + w, z[1] + 7, z[2] - 14, z[3] - 14, glow ? '#fff3c0' : done ? '#dff2d6' : C.cream); suit(s, z[0] + 31 + w, z[1] + 34, 4, s % 2 ? C.red : C.ink);
    if (done) R(z[0] + 14 + w, z[1] + z[3] - 16, z[2] - 28, 3, '#3f8a4a'); if (V.bad > 0 && V.wob['f' + i]) { alpha(.4); R(z[0] + 7 + w, z[1] + 7, z[2] - 14, z[3] - 14, C.red); alpha(1); } }
  // progress lamps under the portraits
  for (let i = 0; i < 4; i++) disc(170 + i * 16, 132, 4, V.won || i < V.n ? '#7ee07e' : V.bad > 0 ? C.red : '#22142a');
  // armchair, cat, record
  const cw = V.wob.chair ? Math.round(Math.sin(NOW * 30)) : 0; box(66 + cw, 160, 76, 56, '#8a2a3a', '#4a1420'); box(60 + cw, 178, 14, 40, '#a33646', '#4a1420'); box(134 + cw, 178, 14, 40, '#a33646', '#4a1420'); R(74 + cw, 196, 60, 6, '#a33646'); R(72, 216, 6, 6, '#3d2212'); R(130, 216, 6, 6, '#3d2212');
  if (V.rec === 'hidden' && V.cat > 0) { disc(104, 190, 12, C.ink); disc(104, 190, 4, C.red); disc(104, 190, 1, C.cream); }
  if (V.cat < 1) { const t = V.cat, hop = Math.round(Math.sin(t * Math.PI) * 14); cat(104 + Math.round(t * 62), 196 + Math.round(t * 26) - hop, t ? 'sit' : 'sleep'); } else { cat(166, 222, 'sit'); if (V.wob.chair) heart(170, 196, 1); }
  // gramophone on its table
  const gw = V.wob.gram ? Math.round(Math.sin(NOW * 30)) : 0; R(232, 196, 68, 5, '#7a4a2a'); R(238, 201, 5, 21, '#5d351b'); R(289, 201, 5, 21, '#5d351b'); box(244 + gw, 176, 44, 20, '#5d351b', C.ink);
  disc(266 + gw, 174, 15, V.rec === 'on' ? C.ink : '#3d2212'); if (V.rec === 'on') { disc(266 + gw, 174, 5, C.red); const a = NOW * 5; R(266 + gw + Math.round(Math.cos(a) * 10), 174 + Math.round(Math.sin(a) * 4), 2, 1, '#55555c'); }
  line(280 + gw, 170, 292 + gw, 150, C.brassD, 2); for (let j = 0; j < 7; j++) R(288 + gw - j * 2, 150 - j * 3, 8 + j * 4, 3, j % 2 ? C.brass : C.brassD);
  if (V.rec === 'on' && !V.won) for (let j = 0; j < 3; j++) { const t = (NOW * .7 + j / 3) % 1; alpha(1 - t); note(300 + j * 9, 128 - t * 26, C.warn); alpha(1); }
  // the door: four suit lamps over it
  const o = V.open, dw = V.wob.door ? Math.round(Math.sin(NOW * 40)) : 0; box(388 + dw, 64, 82, 158, '#2a1a12', C.ink); R(384, 60, 90, 6, C.brass);
  if (o > 0) { R(394, 72, 70, 150, '#4a2414'); alpha(.3 + .1 * Math.sin(NOW * 5)); R(394, 72, 70, 150, '#ffbe5a'); alpha(1); person(430, 220, { skin: '#f1c6a0', hair: '#f2ede3', fit: 'tux', col: '#5a2a6a' }, -1, 0); tub(446, 196, [], 1); }
  const dd = Math.round(70 * (1 - o * .88)); box(394 + dw, 72, dd, 150, '#6e3b20', '#3d2212'); if (dd > 30) { R(400 + dw, 80, dd - 12, 60, '#5a2f18'); R(400 + dw, 150, dd - 12, 64, '#5a2f18'); disc(394 + dw + dd - 8, 150, 3, C.brass); T('P', 394 + dw + dd / 2, 110, 16, C.brass, 'center'); }
  // darkness until the switch is on
  if (!V.lit) { alpha(.82); R(-OX, 0, VW, H, '#000'); alpha(1); box(16, 116, 24, 34, C.cream, C.ink); R(24, 134, 8, 10, C.red); if (Math.sin(NOW * 4) > 0) R(22, 110, 12, 2, C.warn); }
  if (V.rec === 'pocket') { box(4, 238, 28, 28, C.ink, C.brass); disc(18, 252, 9, '#2a2a30'); disc(18, 252, 3, C.red); }
  const h = pentNext(); if (h && (V.hint > 0 || V.idle > 40)) { const r = VHOT[h], on = Math.sin(NOW * 8) > 0 ? C.warn : '#fff'; for (const [a, b, dx, dy] of [[r[0], r[1], 1, 1], [r[0] + r[2], r[1], -1, 1], [r[0], r[1] + r[3], 1, -1], [r[0] + r[2], r[1] + r[3], -1, -1]]) { R(dx > 0 ? a : a - 8, b, 8, 2, on); R(a, dy > 0 ? b : b - 8, 2, 8, on); } }
  box(448, 2, 28, 20, '#2a1a30', '#6a4a7a'); line(457, 7, 466, 16, C.cream, 2); line(466, 7, 457, 16, C.cream, 2); box(450, 244, 24, 22, '#2a1a30', '#6a4a7a'); T('?', 462, 255.5, 13, C.warn, 'center');
}
/* ---------- input ---------- */
const inR = (x, y, r, p) => x >= r.x - p && x <= r.x + r.w + p && y >= r.y - p && y <= r.y + r.h + p;
function targetAt(x, y) {
  for (const k of ['cups', 'trash', 'freezer']) if (inR(x, y, L[k], 4)) return { k };
  for (let i = 0; i < G.nChill; i++) if (inR(x, y, L.chill[i], 3)) return { k: 'chill', i };
  if (G.D.seal && inR(x, y, L.seal, 3)) return { k: 'seal' };
  if (G.D.set && inR(x, y, L.set, 3)) return { k: 'set' };
  if (G.D.coll) for (let i = 0; i < 2; i++) if (inR(x, y, L.shelf[i], 0)) return { k: 'shelf', i };
  if (G.D.music && inR(x, y, L.music, 3)) return { k: 'music' };
  for (let i = 0; i < G.nf; i++) if (inR(x, y, L.pan[i], 1)) return { k: 'pan', i };
  for (let i = 0; i < 2; i++) if (Math.abs(x - L.spots[i].cx) < 28 && y > 108 && y < 238) return { k: 'spot', i };
  return null;
}
function tapMode(x, y) { if (y < 183 || y > 205) return false; const m = x >= 148 && x <= 238 ? 'relaxed' : x >= 242 && x <= 332 ? 'normal' : null; if (m) { MODE = m; if (SAVE) { SAVE.mode = m; store(); } } return !!m; }
function goNight(d) { mkDay(d); if (d) SCENE = 'shop'; else begin(0); }
function tap(x, y) {
  const btn = y >= 208 && y <= 243;
  if (SCENE === 'cellar') return tapCellar(x, y); if (SCENE === 'tea') return tapTea(x, y); if (SCENE === 'garden') return tapGarden(x, y); if (SCENE === 'pent') return tapPent(x, y);
  if (SCENE === 'menu') {
    if (tapMode(x, y)) return;
    if (x < 88 && y > 238) return startTut(() => { SCENE = 'menu'; });
    if (SAVE && SAVE.done) for (let k = 0; k < chOpen(); k++) if (inR(x, y, chBtn(k), 2)) { MCH = k; return; }
    if (SAVE) for (let i = 0; i < 6; i++) if (inR(x, y, cardAt(i), 2)) { const ch = mch(), n = ch * 5 + i; if (i === 5) { if (SAVE[CHS[ch].flag]) OPENERS()[ch](); } else if (nightOpen(n)) { confirmNew = false; SAVE.cur = n; SAVE.one = n < SAVE.day || (n === LAST && !!SAVE.pent); store(); goNight(n); } return; }
    if (!btn) return;
    if (!SAVE) { if (x > 176 && x < 304) { fresh(); begin(0); } return; }
    if (x > 108 && x < 236) { confirmNew = false; SAVE.one = false; if (chWait() >= 0) chGo(chWait()); else goNight(SAVE.done4 ? 0 : SAVE.cur); }
    else if (x > 244 && x < 372) { if (confirmNew) { confirmNew = false; fresh(); begin(0); } else confirmNew = true; }
    return;
  }
  if (SCENE === 'pages') { if (btn) { DEMO0 = NOW; if (PG < PAGES.length - 1) PG++; else AFTER(); } return; }
  if (SCENE === 'shop') {
    if (y > 211 && y < 246 && x > 166 && x < 314) return begin(G.d);
    UPS.forEach((u, i) => { const l = SAVE.up[u.k] | 0; if (G.d >= (u.from || 0) && inR(x, y, itemAt(i), 0) && upNext(u) && SAVE.bank >= u.lv[l][0]) { SAVE.bank -= u.lv[l][0]; SAVE.up[u.k] = l + 1; store(); mkDay(G.d); } }); return;
  }
  if (SCENE === 'results') {
    if (!G.pass && tapMode(x, y)) return; if (!btn) return; if (x >= 240) { SCENE = 'menu'; return; }
    if (!G.pass) { mkDay(G.d); SCENE = 'day'; } else if (G.d % 5 === 4 && !SAVE[CHS[(G.d - 4) / 5].done]) chGo((G.d - 4) / 5); else if (G.one || G.d % 5 === 4) SCENE = 'menu'; else goNight(G.d + 1); return;
  }
  if (G.tut && !G.paused) return tutTap(x, y);
  if (G.paused) { if (btn) { if (x >= 240) SCENE = 'menu'; G.paused = false; } return; }
  if (y < 28 && x > 440) { G.paused = true; return; }
  if (G.picker) { G.picker = false; for (let i = 0; i < G.ng; i++) if (inR(x, y, pickAt(i), 2)) { G.q.push({ k: 'freezer', f: i }); return; } if (x > 224 && y > 68 && y < 142) return; }
  const P = G.P; if (Math.abs(x - P.x) < 12 && y > 72 && y < 136 && (P.act || G.q.length)) { G.q = []; if (P.act && P.act.st === 'walk') P.act = null; fx(P.x, P.y - 50, 'Cancelled', C.cream); return; }
  const t = targetAt(x, y);
  if (t && t.k === 'freezer' && G.fz.st === 'idle' && !G.q.some(a => a.k === 'freezer' && a.f != null) && !(P.act && P.act.a.k === 'freezer' && P.act.a.f != null)) { G.picker = true; return; }
  const a = t || (y >= 88 && y <= 140 ? { k: 'walk', x: Math.max(16, Math.min(464, Math.round(x))) } : null);
  if (a) { if (G.q.length >= QMAX) fail('Queue full'); else G.q.push(a); }
}
cv.addEventListener('pointerdown', e => { e.preventDefault(); const r = cv.getBoundingClientRect(); tap((e.clientX - r.left) / r.width * VW - OX, (e.clientY - r.top) / r.height * H); });
['touchstart', 'touchmove', 'touchend', 'gesturestart', 'gesturechange', 'dblclick', 'wheel'].forEach(t => document.addEventListener(t, e => { if (e.cancelable) e.preventDefault(); }, { passive: false }));
const unscroll = () => { const d = document.scrollingElement; if (scrollX || scrollY) scrollTo(0, 0); if (d) d.scrollTop = d.scrollLeft = 0; };
addEventListener('scroll', unscroll, true); setInterval(unscroll, 500);
document.addEventListener('visibilitychange', () => { if (document.hidden && SCENE === 'day') G.paused = true; });
SAVE = load(); if (SAVE && MODES[SAVE.mode]) MODE = SAVE.mode; mkDay(0);
let last = performance.now();
function frame(now) {
  const dt = Math.min(.05, (now - last) / 1000); last = now; NOW = now / 1000; if (innerWidth !== RW || innerHeight !== RH) resize();
  if (innerWidth >= innerHeight) { if (SCENE === 'day' && !G.paused) update(dt); else if (SCENE === 'cellar') updCellar(dt); else if (SCENE === 'tea') updTea(dt); else if (SCENE === 'garden') updGarden(dt); else if (SCENE === 'pent') updPent(dt); }
  try { draw(); } catch (err) { window.__err = String(err.stack); console.error(err); } requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
}
