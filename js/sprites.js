/*
  Fun page runners.
  To redraw a character, edit its frames below: each string is one row of pixels,
  each letter is one pixel, and "." is transparent. Letters map to PALETTE colors.
  Every frame must be the same width and height. Frames play in order while running.
*/
const PALETTE = {
  K: '#14161b', // outline
  B: '#0a58a8', // blue
  L: '#5aa0e6', // light blue
  R: '#c8102e', // red
  W: '#ffffff', // white
  G: '#9aa0ad', // gray
  Y: '#ffd23f', // yellow
  H: '#9a5f2e', // brown
  D: '#4a2a12', // dark brown
  S: '#e8e2d0', // cream
};

const CHARACTERS = [
  {
    name: 'bot',
    scale: 3,          // screen pixels per sprite pixel
    lap: 13,           // seconds to cross the screen
    hopEvery: 3.2,     // seconds between jumps
    start: 0,          // seconds into the lap at page load
    frames: [
      [
        '......YY........',
        '.......K........',
        '...KKKKKKKKKK...',
        '...KBBBBBBBBK...',
        '...KBWWBBWWBK...',
        '...KBWKBBWKBK...',
        '...KBLLLLLLBK...',
        '...KKKKKKKKKK...',
        '....KRRRRRRK....',
        '..KKKRRWWRRKKK..',
        '..KGKRRRRRRKGK..',
        '....KRRRRRRK....',
        '....KKKKKKKK....',
        '....KK....KK....',
        '...KK......KK...',
        '..KKK......KKK..',
      ],
      [
        '......YY........',
        '.......K........',
        '...KKKKKKKKKK...',
        '...KBBBBBBBBK...',
        '...KBWWBBWWBK...',
        '...KBWKBBWKBK...',
        '...KBLLLLLLBK...',
        '...KKKKKKKKKK...',
        '....KRRRRRRK....',
        '..KKKRRWWRRKKK..',
        '..KGKRRRRRRKGK..',
        '....KRRRRRRK....',
        '....KKKKKKKK....',
        '.....KK..KK.....',
        '.....KK..KK.....',
        '....KKK..KKK....',
      ],
    ],
  },
  {
    name: 'pony',
    scale: 3.5,
    lap: 10,
    hopEvery: 4.1,
    start: 5,
    frames: [
      [
        '................',
        '...........DD...',
        '..........DHHH..',
        '.........DHHKH..',
        '........DHHHHHS.',
        '.......DHHHHHHH.',
        '..D...DHHH......',
        '.DDHHRRRHH......',
        'D.HHHRRRHH......',
        '..HHHHHHHH......',
        '..HHHHHHHH......',
        '..H.H....H.H....',
        '..H..H..H...H...',
        '.H...H..H....H..',
        '.D...D..D....D..',
        '................',
      ],
      [
        '................',
        '...........DD...',
        '..........DHHH..',
        '.........DHHKH..',
        '........DHHHHHS.',
        '.......DHHHHHHH.',
        '..D...DHHH......',
        '.DDHHRRRHH......',
        'D.HHHRRRHH......',
        '..HHHHHHHH......',
        '..HHHHHHHH......',
        '...HH...HH......',
        '...HH...HH......',
        '...HH...HH......',
        '...DD...DD......',
        '................',
      ],
    ],
  },
];

(function () {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  function sheet(frames) {
    const h = frames[0].length, w = frames[0][0].length;
    const c = document.createElement('canvas');
    c.width = w * frames.length;
    c.height = h;
    const ctx = c.getContext('2d');
    frames.forEach(function (frame, i) {
      frame.forEach(function (row, y) {
        for (let x = 0; x < row.length; x++) {
          const color = PALETTE[row[x]];
          if (!color) continue;
          ctx.fillStyle = color;
          ctx.fillRect(i * w + x, y, 1, 1);
        }
      });
    });
    return { url: c.toDataURL(), w: w, h: h };
  }

  const lane = document.createElement('div');
  lane.className = 'runner-lane';
  lane.setAttribute('aria-hidden', 'true');

  CHARACTERS.forEach(function (ch) {
    const s = sheet(ch.frames);
    const fw = Math.round(s.w * ch.scale), fh = Math.round(s.h * ch.scale);
    const runner = document.createElement('div');
    runner.className = 'runner runner-' + ch.name;
    runner.style.animationDuration = ch.lap + 's';
    runner.style.animationDelay = (-ch.start) + 's';
    const sprite = document.createElement('div');
    sprite.className = 'sprite';
    sprite.style.width = fw + 'px';
    sprite.style.height = fh + 'px';
    sprite.style.backgroundImage = 'url(' + s.url + ')';
    sprite.style.backgroundSize = (fw * ch.frames.length) + 'px ' + fh + 'px';
    sprite.style.setProperty('--frames', ch.frames.length);
    sprite.style.setProperty('--sheet-w', (fw * ch.frames.length) + 'px');
    sprite.style.animationDuration = (0.15 * ch.frames.length) + 's, ' + ch.hopEvery + 's';
    runner.appendChild(sprite);
    lane.appendChild(runner);
  });

  document.body.appendChild(lane);
})();
