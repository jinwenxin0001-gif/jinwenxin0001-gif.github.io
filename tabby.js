// Jinwen's desktop cat. All distances are in logical pixels on a 192 × 128 desk.
(() => {
  const scene = document.querySelector('.scene');
  const canvas = scene.querySelector('.sprite');
  const cat = scene.querySelector('.cat');
  const toggle = scene.querySelector('.motion');
  const screen = canvas.getContext('2d');
  if (!screen || !window.Path2D) return;

  // Sample the articulated drawing on a fixed pixel grid, even on high-DPI screens.
  const sheet = document.createElement('canvas');
  const scale = 4;
  sheet.width = canvas.width * scale;
  sheet.height = canvas.height * scale;
  const pen = sheet.getContext('2d');
  if (!pen) return;
  pen.scale(scale, scale);
  pen.translate(0, 22);
  pen.lineCap = pen.lineJoin = 'round';
  screen.imageSmoothingEnabled = false;

  const ink = '#071132', orange = '#ff892a', light = '#ffab45', shade = '#ee6427';
  const stripe = '#bd440f', milk = '#fff0c8', peach = '#ffbb88', pink = '#fa7472';
  const {sin, cos, PI} = Math;
  const turn = 2 * PI;
  const clamp = x => Math.min(1, Math.max(0, x));
  const ease = x => { const t = clamp(x); return t*t*(3-2*t); };
  const pulse = (t, a, b, c, d) => ease((t-a)/(b-a)) * ease((d-t)/(d-c));

  function paint(path, fill, line, width = 1.55) {
    if (fill) { pen.fillStyle = fill; pen.fill(path); }
    if (line) { pen.strokeStyle = line; pen.lineWidth = width; pen.stroke(path); }
  }
  const path = (d, ...style) => paint(new Path2D(d), ...style);
  function oval(x, y, rx, ry, ...style) {
    const p = new Path2D();
    p.ellipse(x, y, rx, ry, 0, 0, turn);
    paint(p, ...style);
  }
  function rect(x, y, w, h, color) {
    pen.fillStyle = color;
    pen.fillRect(x, y, w, h);
  }

  // Complete the top and right edge of the monitor behind the moving paws and tail.
  function monitor() {
    rect(55, 25.5, 73, 8.5, ink);
    path('M128 25.5H133L143 32V57H128Z', ink);
    path('M128 27H132L141.5 33V57H128Z', '#daaaa8');
    rect(55, 27, 68, 7, '#fee0af');
    path('M120 27H124L127 30V34H120Z', '#fee0af');
    rect(55, 27, 68, 1, '#fff4cb');
    path('M122 27H125L128 30V34H124V30Z', '#fcd4a7');
    path('M121 27H123L125 30V34H123V30Z', '#bd94aa');
    path('M124 27H126L128 29V34H126V30Z', '#69518b');
    path('M128 27H131L137 31H130Z', '#f8c39d');
    for (let i = 0; i < 4; i++) {
      for (let j = 0; j < 5; j++) {
        if ((i+j)%2 && i+j>2) rect(137+i, 52+j, 1, 1, '#b28cb1');
      }
    }
    rect(63, 27, 58, 2, '#e4a289');
    rect(77, 27, 34, 1, '#bb8095');
  }

  // Integrate a chain of fixed-length segments. A flick travels from base to tip.
  function drawTail(t, energy, lift) {
    const left = [], right = [];
    let x = 125, y = 13 - lift * .35;
    for (let i = 0; i <= 40; i++) {
      const u = i / 40;
      const swing = .45 * sin(2.1*t - 2.4*u) + .14 * sin(3.7*t - 3*u);
      const flick = energy * (.64 * sin(7*t - 3.8*u) - .32);
      const a = .37 + u * 2.05 + u * (swing + flick);
      const r = 5.5 - u*.5 + .4*sin(PI*u);
      left.push([x - r*sin(a), y + r*cos(a)]);
      right.push([x + r*sin(a), y - r*cos(a)]);
      if (i < 40) { x += cos(a); y += sin(a); }
    }
    const band = (a, b) => {
      const p = new Path2D();
      p.moveTo(...left[a]);
      for (let i=a+1; i<=b; i++) p.lineTo(...left[i]);
      for (let i=b; i>=a; i--) p.lineTo(...right[i]);
      return p;
    };
    const tail = band(0,40);
    const tip = new Path2D();
    tip.arc(x,y,5,0,turn);
    paint(tail, null, ink, 3.2);
    paint(tip, null, ink, 3.2);
    paint(tail, orange);
    paint(tip, milk);
    paint(band(34,40), milk);
    for (const i of [5, 14, 23, 31]) paint(band(i,i+3), stripe);
    const rim = new Path2D();
    rim.moveTo(...right[0]);
    for (let i=1; i<=40; i++) rim.lineTo(...right[i]);
    pen.save();
    pen.clip(tail);
    paint(rim, null, '#c4422288', 4.5);
    pen.restore();
    oval(x-1,y+1.3,2.5,1.5,'#fff6d8');
  }

  function torso(breath, lift, stretch) {
    // Rib cage rises on each breath. Back paws stay planted on the monitor.
    const back = 4 - breath*2 - 2.8*stretch;
    const shoulder = 9 - 6*lift - breath;
    const body = new Path2D('M76 24Q72 '+shoulder+' 92 '+shoulder+
      'C101 '+shoulder+' 103 '+back+' 114 '+back+
      'Q131 '+back+' 133 17Q134 26 124 26H84Q78 26 76 24Z');
    paint(body, orange);
    pen.save();
    pen.clip(body);
    path('M75 22Q92 19 116 23L132 16V32H75Z', shade);
    path('M93 8Q109 -2 127 6L131 11Q113 3 99 12Z', light);
    for (const [x, y, dx, len] of [[92,shoulder,6,8],[99,shoulder-1,6,7],[107,back+1,3,10],[116,back,-1,8],[125,back+2,-6,6]]) {
      pen.save();
      pen.translate(x,y);
      path('M-3 -3 Q'+(dx-1)+' 2 '+dx+' '+len+'L'+(dx+2)+' '+(len-1)+'Q4 1 2 -3Z',stripe);
      pen.restore();
    }
    pen.restore();
    paint(body, null, ink);
    path('M119 14Q113 13 111 18L108 21Q103 22 103 26H122Q127 26 128 22',orange);
    path('M119 14Q114 13 111 18L107 22',null,stripe,1.65);
    path('M120 22Q112 20 109 21Q106 21 105 24Q103 27 108 27H121L125 26',milk);
    path('M109 21Q105 21 104 25Q104 28 108 27L121 26',null,ink);
    path('M109 26L111 24M114 26L115 25',null,peach,1.25);
  }

  function ear(side, twitch) {
    pen.save();
    pen.scale(side,1);
    pen.translate(10,-5.5);
    pen.rotate(twitch * .62);
    path('M-6 -1Q-2 -9 3 -11Q6 -11 6 -2L5 4Z', orange, ink);
    path('M-2 -3L3 -9L4 0Z', milk);
    path('M0 -3L3 -7L3 -1Z', peach);
    pen.restore();
  }

  function eye(side, open, joy, gaze) {
    pen.save();
    pen.translate(side*7,2.5);
    if (open > .23) {
      pen.scale(1, open);
      oval(0,0,2.55,3.35,ink);
      path('M-1.8 1.2Q0 3.5 1.8 1.2L1 2.9H-1Z','#71d7ab');
      oval(.7*gaze-.7,-1.45,.86,1,'#fff9e6');
    } else {
      path(joy ? 'M-3 0Q0 -4 3 0' : 'M-3 0Q0 2.1 3 0',null,ink,1.8);
    }
    pen.restore();
  }

  function face({x, y, angle, twitch, open, smile, gaze, mouth, yawn}) {
    pen.save();
    pen.translate(x,y);
    pen.rotate(angle);
    ear(-1,twitch[0]);
    ear(1,twitch[1]);
    path('M-15 -3Q-10 -8.5 0 -8.5Q11 -8.5 15 -4Q19 0 17 5Q14 11 0 11Q-15 11 -17 5Q-18 1 -15 -3Z',orange);
    path('M-14 -4Q-9 -9 0 -9Q11 -9 14 -4L8 -5L4 -4L-7 -5Z',light);
    path('M-17 4Q-11 9 0 8Q12 9 17 3Q15 12 0 11Q-15 10 -17 4',shade);
    // Broken outline at the roots lets each ear turn independently.
    path('M-8 -8Q0 -10 8 -8M-15 -4Q-19 1 -17 5Q-14 11 0 11Q15 11 17 5Q19 1 15 -4',null,ink);
    path('M-8 -7L-6 -8L-3 -3L-5 -3ZM-2 -8H2L1 -1H-1ZM6 -8L8 -7L5 -3H3Z',stripe);
    for (const side of [-1,1]) {
      pen.save();
      pen.scale(side,1);
      path('M16 -2L17 1L12 .5ZM17 3L16 5L12 4Z',stripe);
      pen.restore();
    }
    path('M-10 8Q-9 5 -5 5L-2 2H2L5 5Q9 5 10 8Q7 10 0 10Q-7 10 -10 8Z',milk);
    eye(-1,open,smile,gaze);
    eye(1,open,smile,gaze);
    if (smile || open>.5) {
      oval(-10,5.5,2.6,1.1,'#ff6660');
      oval(10,5.5,2.6,1.1,'#ff6660');
    }
    path('M-2 4H2L1 5.6H-1Z',pink);
    if (mouth>.16) {
      const h = mouth * (yawn ? 4.3 : 2.5);
      oval(0,6+h*.57,1.7+mouth,h,'#702441',ink,1);
      oval(0,6+h*1.01,1.65*mouth,h*.46,'#ff8084');
    } else if (smile || open>.35) {
      path('M-3 6.5Q-1 8.5 0 6Q1 8.5 3 6.5',null,'#7d3b37',1.25);
    } else {
      rect(-.65,5.5,1.3,1.3,'#d57c64');
    }
    pen.restore();
  }

  function paw(x, y, high, side) {
    pen.save();
    pen.translate(x,y);
    pen.scale(side,1);
    if (high > .45) {
      // The waving paw turns outwards to show its pink toe beans.
      pen.rotate(-.38);
      oval(0,0,5.7,5.9,milk,ink);
      oval(0,1.1,2.65,2.15,pink);
      for (const n of [-1,0,1]) oval(2.9*n,Math.abs(n)-3,1.05,1.2,pink);
    } else {
      path('M-5.6 0Q-5 -4.3 .3 -4Q5 -4 5.5 -.6Q6.5 3.8 1 3.8H-2Q-5 3.5 -5.6 0Z',milk,ink);
      path('M-4 1Q0 3 4 0L3 2.5H-3Z',peach);
      path('M-1.5 3L-2 1M1.6 3L1.5 1',null,'#df9067',1);
    }
    pen.restore();
  }

  const motifs = {
    heart: ['0110110','1221221','1322221','1222221','0122210','0012100','0001000'],
    star: ['00100','01210','12221','01210','00100'],
    z: ['11111','00011','00110','01100','11111']
  };
  function pixelArt(name, x, y, size) {
    const rows = motifs[name];
    const colors = {
      heart: [null,ink,'#ff5a60','#fff6d8'],
      star: [null,'#e98b22','#ffdc65'],
      z: [null,document.documentElement.dataset.theme==='dark' ? '#e0cffc' : '#605480']
    }[name];
    rows.forEach((row,j) => {
      for (let i=0; i<row.length; i++) {
        if (row[i]!=='0') rect(x+i*size,y+j*size,size+.05,size+.05,colors[row[i]]);
      }
    });
  }

  let reaction = -1, started = -10, seconds = 0;
  let looking = false, attention = 0, target = 0, gaze = 0, hoverUntil = 0;
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  let paused = motion.matches;

  function render(t) {
    const age = t - started;
    const active = age < 2.6;
    const cycle = t % 17;
    const wave = reaction===0 ? pulse(age,0,.33,1.5,2.03) : 0;
    const knead = reaction===1 ? pulse(age,0,.4,1.75,2.3) : 0;
    const yawn = reaction===2 ? pulse(age,0,.48,1.1,1.95) : 0;
    const curious = Math.max(attention, active ? 0 : pulse(cycle,10.8,11.45,13.4,14.1));
    const hello = Math.max(wave, curious);
    const lift = Math.max(hello, yawn*.9, knead*.65);
    const blink = 1 - pulse(active ? age : cycle, ...(active ? [.94,1.03,1.1,1.2] : [12.3,12.4,12.51,12.65]));
    const breathing = .5 + .5*sin(t*1.95);
    const beat = sin(age*10.5);
    const nod = knead*sin(age*7);
    const look = gaze*curious;
    const flick = t % 6.8;
    const twitch = [
      pulse(flick,1.9,2.03,2.1,2.32)+pulse(flick,2.38,2.5,2.52,2.74)*.66,
      pulse(flick,4.5,4.7,4.74,4.91) + knead*(.25+.24*beat)
    ];

    pen.clearRect(0,-22,192,80);
    monitor();
    torso(breathing,lift,yawn);
    drawTail(t, Math.max(knead,wave,.4*curious),lift);

    const x = 77 + look*2 - yawn*2 - .7*wave;
    const y = 17.4 - lift*8.5 - breathing*.6 + nod;
    const high = wave*(.91+.09*beat);
    const leftX = 67-high*(10+2.3*sin(age*12)) - 5*yawn;
    const leftY = 27.5-high*12 + 2.9*knead*beat + 4*yawn;
    const rightX = 89+4*yawn;
    const rightY = 27.5-2.9*knead*beat + 4*yawn;
    // Forelegs reach from the moving shoulders to the paws, even during a stretch.
    for (const [ax, ay, bx, by] of [[x-3, y+6, leftX, leftY],[94,18-4*lift,rightX,rightY]]) {
      const arm = new Path2D();
      arm.moveTo(ax,ay);
      arm.quadraticCurveTo(ax+1-10*high,by+5*high,bx,by);
      paint(arm,null,ink,10.2);
      paint(arm,null,orange,7.2);
    }
    face({x, y, angle: -.18+.16*lift+look*.13+.1*wave+.07*nod,
      twitch, gaze:look, open:hello*blink, smile:knead>.16,
      mouth: Math.max(yawn, wave * pulse(age,.3,.45,.68,.86)), yawn:yawn>.1});
    paw(leftX,leftY,high,1);
    paw(rightX,rightY,0,-1);

    if (wave>.1 || knead>.1) {
      for (let i=0; i<3; i++) {
        const u = (age-.18-i*.31)/1.26;
        if (u<0 || u>1) continue;
        const dx = i===1 ? 98 : 49-5*i;
        pixelArt(knead && i===1 ? 'star' : 'heart',
          dx+2*sin(u*turn+i), -1-u*19, (.85+.52*sin(PI*u))*(i===2?.74:1));
      }
    } else if (lift<.15 && !paused && (!active || reaction===2)) {
      const u = ((t+.9)%3.4)/3.4;
      if (u<.88) pixelArt('z',53-u*9,3-19*u,.7+u*.8);
      if (u>.22 && u<.85) pixelArt('z',55-(u-.22)*8,5-17*(u-.22),.65+u*.32);
    }
    screen.clearRect(0,0,canvas.width,canvas.height);
    screen.drawImage(sheet,0,0,canvas.width,canvas.height);
  }

  // Low frame rate suits the artwork. Suspend all timers offscreen or in a hidden tab.
  let onScreen = true, timer = 0, lastTime = 0;
  function frame() {
    const now = performance.now();
    const dt = Math.min(.1, (now-lastTime)/1000);
    lastTime = now;
    seconds += dt;
    const watch = looking && seconds<hoverUntil && seconds-started>2.6;
    attention = clamp(attention + (watch ? 3.5 : -2.7)*dt);
    gaze += (target-gaze)*Math.min(1,dt*7);
    render(seconds);
    timer = setTimeout(frame, 1000 / 15);
  }
  function updatePlayback() {
    clearTimeout(timer);
    if (paused || !onScreen || document.hidden) return;
    lastTime = performance.now();
    frame();
  }
  function label() {
    const en = document.documentElement.lang==='en';
    const text = paused ? (en ? 'Play cat animation' : '播放小猫动画')
      : (en ? 'Pause cat animation' : '暂停小猫动画');
    toggle.classList.toggle('paused',paused);
    toggle.title = text;
    toggle.setAttribute('aria-label',text);
  }
  function setPaused(value) {
    paused = value;
    label();
    updatePlayback();
  }
  function glance(event) {
    if (event.pointerType==='touch' || paused) return;
    const box = cat.getBoundingClientRect();
    target = 2*clamp((event.clientX-box.left)/box.width)-1;
    looking = true;
    hoverUntil = seconds+2.8;
  }
  cat.addEventListener('pointerenter', glance);
  cat.addEventListener('pointermove', glance);
  cat.addEventListener('pointerleave', () => { looking=false; });
  cat.addEventListener('pet', event => {
    if (paused) return;
    reaction = event.detail;
    started = seconds;
    looking = false;
  });
  toggle.addEventListener('click', () => setPaused(!paused));
  motion.addEventListener('change', () => setPaused(motion.matches));
  document.addEventListener('visibilitychange',updatePlayback);
  new MutationObserver(label).observe(document.documentElement,{attributes:true,attributeFilter:['lang']});
  if (window.IntersectionObserver) {
    new IntersectionObserver(([entry]) => {
      onScreen = entry.isIntersecting;
      updatePlayback();
    }).observe(canvas);
  }
  render(0);
  scene.classList.add('animated');
  canvas.hidden = toggle.hidden = false;
  label();
  updatePlayback();
})();
