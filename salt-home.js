(() => {
  'use strict';
  // 图谱坐标是设计坐标，不是经纬度或测量数据。
  const svgNS = 'http://www.w3.org/2000/svg';
  const contours = document.getElementById('atlas-contour-lines');
  // 独立绘制的岸坡、凹谷、岬角和底部支脉；不通过等距复制生成。
  const contourPaths = [
    ['M-20 368 C30 374 18 412 63 423 S111 443 111 471 C109 496 148 491 149 531 S185 572 202 565 C243 550 241 610 234 641 S249 687 276 699 C301 711 271 747 305 769 S355 789 365 814', .95],
    ['M-14 384 C19 385 7 420 50 432 S97 452 96 478 C94 512 126 511 132 539 S167 586 193 582 C222 577 228 609 216 645 S239 697 253 708 C281 727 259 753 285 780 S323 802 345 808', .48],
    ['M-22 399 C12 402 3 433 39 442 S84 465 82 486 C79 521 113 526 111 555 C109 582 132 607 161 605 S189 618 184 651 C178 683 186 705 210 719 S205 769 240 792 C267 809 287 802 299 830 S326 861 357 871', .62],
    ['M-10 420 C7 452 60 442 67 478 S72 526 95 546 C106 565 84 583 111 608 S154 617 160 645 C168 673 146 700 167 720 S190 736 176 774 C161 822 225 831 242 853 S273 876 270 906 C269 930 305 941 326 950', .35],
    ['M-25 438 C20 443 17 475 45 485 C81 498 42 550 70 565 S84 610 106 624 C138 642 119 679 137 697 S140 733 131 757 C118 791 159 802 157 834 S217 858 222 893 C225 925 263 930 269 951 S305 972 334 981', .78],
    ['M-15 453 C35 457 3 495 24 517 C44 536 8 559 31 585 S11 615 30 639 C48 661 5 668 17 690', .52],
    ['M-20 470 C13 479 -7 514 8 534 S-6 580 12 594 C25 608 -4 627 -6 645', .30],
    ['M-20 721 C17 713 37 692 65 719 S95 742 107 767 C118 792 145 780 149 812 S179 847 200 849 C221 854 213 884 233 901 S259 926 267 950 C275 980 316 965 351 1008', .55],
    ['M-15 754 C21 742 37 722 59 744 S83 771 98 779 C124 797 111 820 136 838 S179 852 178 885 C179 913 220 909 230 941 S267 960 277 995', .40],
    ['M-10 789 C6 775 30 758 48 778 S61 809 92 822 C122 837 104 854 128 869 S159 891 168 913 C177 936 206 937 212 966 S246 990 258 1014', .79],
    ['M-14 850 C11 844 15 804 33 823 C44 835 31 846 62 858 S80 882 108 889 C148 902 118 928 150 940 S187 963 178 989', .95],
    ['M-18 879 C18 851 30 882 58 881 S76 913 104 919 C133 928 102 956 121 972 S146 986 144 1009', .38],
    ['M-12 922 C20 898 40 919 68 919 S120 948 105 973 C94 994 119 1004 127 1012', .68],
    ['M-12 952 C20 931 32 948 57 950 S91 975 76 991', .42],
    ['M105 656 C136 661 108 691 116 711 S97 746 110 762', .27],
    ['M252 779 C238 817 276 823 292 848 C309 874 341 870 346 894 S391 916 414 941 C437 965 489 955 507 985 S551 1001 576 1010', .66],
    ['M320 877 C334 893 367 884 381 906 S419 922 428 947 C443 975 480 968 489 997', .34],
    ['M364 942 C390 929 411 965 443 961 S477 990 510 992 C541 990 543 1027 582 1019', .72],
    ['M300 971 C334 967 351 996 379 987 S428 1017 466 1013', .38],
    ['M1608 576 C1552 604 1599 644 1571 674 S1592 718 1549 744 C1515 768 1545 804 1518 829 S1502 866 1478 881 C1451 902 1483 921 1448 937 S1384 954 1363 976 C1333 995 1272 980 1253 1018', .68],
    ['M1608 683 C1566 705 1598 730 1560 753 C1538 766 1571 805 1536 838 S1534 869 1496 903 C1478 920 1503 937 1467 953 S1415 957 1389 987', .40],
    ['M1607 794 C1579 800 1591 835 1564 853 S1571 886 1538 903 C1512 924 1546 945 1494 965 S1462 999 1421 1004', .84],
    ['M1603 846 C1563 866 1591 884 1570 910 S1578 948 1537 968 C1507 982 1523 1003 1486 1013', .32],
    ['M1412 962 C1388 947 1358 980 1334 978 S1294 1007 1260 1000 C1226 992 1212 1021 1194 1020', .34]
  ];
  const defs = document.createElementNS(svgNS, 'defs');
  const fade = document.createElementNS(svgNS, 'linearGradient');
  fade.id = 'atlas-line-fade';
  fade.setAttribute('x2', '80%'); fade.setAttribute('y2', '100%');
  for (const [offset, opacity] of [['0%', '.65'], ['28%', '1'], ['72%', '.8'], ['100%', '0']]) {
    const stop = document.createElementNS(svgNS, 'stop');
    stop.setAttribute('offset', offset); stop.setAttribute('stop-color', '#327a9b');
    stop.setAttribute('stop-opacity', opacity); fade.append(stop);
  }
  defs.append(fade); contours.before(defs);
  contourPaths.forEach(([d, opacity], index) => {
    const path = document.createElementNS(svgNS, 'path');
    path.setAttribute('d', d);
    path.setAttribute('opacity', opacity);
    path.setAttribute('stroke', 'url(#atlas-line-fade)');
    path.setAttribute('stroke-width', index % 5 === 0 ? '.85' : '.55');
    path.setAttribute('vector-effect', 'non-scaling-stroke');
    path.setAttribute('stroke-linecap', 'round');
    contours.append(path);
  });

  // 固定随机种子便于静态前后对比；环境图层完全独立于页面内容。
  const canvas = document.getElementById('atlas-water-details');
  const ctx = canvas.getContext('2d', { alpha: true });
  const page = document.querySelector('.atlas-page');
  // 集中调参：气泡/微粒保留上一版。以下像素单位均为 CSS 像素。
  const MOTION = {
    showJellyfish: false, // 首页水母开关：改为 true 即恢复显示与漂浮动画（素材与参数均保留）
    particleSpeed: .65, bubbleSpeed: 1.5, drift: 3.0,
    beamSpeed: .65,        // 空间噪声与细束缓慢流动，非全层呼吸
    beamRefraction: .0025,// 原图 UV 偏移上限，约 4px，仅限光束内部
    beamVariation: .48,   // 正负空间明暗调制，不累计曝光
    beamOuterShade: .10,  // 光束外的轻微压暗，数值固定
    jellyX: 3.5, jellyY: 11, jellyRotation: 1.1,
    jellyXSpeed: .31, jellyYSpeed: .48, jellyTiltSpeed: .27, // 上下周期约13秒；各轴不同步
    jellyOpacity: .28, jellyMobileOpacity: .18, jellyBlur: .35, jellyContrast: .82,
    contourAmount: .28, contourSpeed: .045, // 只修改三段曲线局部控制点；设 0 可完全静态
    cardPixels: 2.2,      // 最大局部折射位移；不修改封面的颜色/亮度
    cardRadius: 78,       // 鼠标影响半径
    cardWaveSpeed: 2.6,   // 局部水纹传播速度
    cardHighlight: .018, // 断续银白细纹，非鼠标光斑
    cardDecay: 2.8,       // 仅封面鼠标扰动；外部环境不采集鼠标输入
    cardPlaybackRate: .6, // 三张视频统一以原速 60% 播放；不改变鼠标水波响应
    desktopFPS: 30, mobileFPS: 20 };
  const driftingContours = [5,14,20].map(index => ({
    path: contours.children[index], original: contourPaths[index][0],
    count: contourPaths[index][0].match(/-?\d+(?:\.\d+)?/g).length, phase: index * .73
  }));
  const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)');
  const jellyfish = document.querySelector('.atlas-jellyfish');
  jellyfish.hidden = !MOTION.showJellyfish;
  jellyfish.style.setProperty('--atlas-jelly-blur', `${MOTION.jellyBlur}px`);
  jellyfish.style.setProperty('--atlas-jelly-contrast', MOTION.jellyContrast);
  // 暂停条件：系统减少动态效果，或详情层打开（阅读时环境静止）。
  let detailOpen = false, paused = reduceMotion.matches, frame = 0, last = 0, elapsed = 0, heroVisible = true;
  let width = 0, height = 0, particles = [], exclusions = [];
  let seed = 84321;
  function random() { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; }
  const smooth = value => { const t = Math.max(0, Math.min(1, value)); return t * t * (3 - 2 * t); };
  // 两个渲染器共用现有 tick；WebGL 不可用时原始图片仍可见且可点击。
  const vertexShader = `attribute vec2 position; varying vec2 uv;
    void main(){uv=vec2(position.x*.5+.5,.5-position.y*.5);gl_Position=vec4(position,0.,1.);}`;
  function makeRenderer(element, fragment) {
    const gl = element.getContext('webgl', { alpha: false, antialias: false, depth: false, powerPreference: 'low-power' });
    if (!gl) return null;
    const shaders = [];
    let program, texture, buffer;
    try {
      for (const [type, source] of [[gl.VERTEX_SHADER, vertexShader], [gl.FRAGMENT_SHADER, fragment]]) {
        const shader = gl.createShader(type); shaders.push(shader);
        gl.shaderSource(shader, source); gl.compileShader(shader);
        if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) throw new Error('Shader unavailable');
      }
      program = gl.createProgram(); shaders.forEach(shader => gl.attachShader(program, shader)); gl.linkProgram(program);
      if (!gl.getProgramParameter(program, gl.LINK_STATUS)) throw new Error('Program unavailable');
      shaders.forEach(shader => gl.deleteShader(shader));
      gl.useProgram(program);
      buffer = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1,-1,1,-1,-1,1,-1,1,1,-1,1,1]), gl.STATIC_DRAW);
      const p = gl.getAttribLocation(program, 'position'); gl.enableVertexAttribArray(p); gl.vertexAttribPointer(p,2,gl.FLOAT,false,0,0);
      texture = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, texture);
      gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
      const locations = new Map();
      return {
        gl,
        uniform(name, value) {
          if (!locations.has(name)) locations.set(name, gl.getUniformLocation(program, name));
          const location = locations.get(name);
          if (Array.isArray(value)) gl.uniform2fv(location, value); else gl.uniform1f(location, value);
        },
        image(image) { gl.bindTexture(gl.TEXTURE_2D,texture); gl.texImage2D(gl.TEXTURE_2D,0,gl.RGB,gl.RGB,gl.UNSIGNED_BYTE,image); },
        resize(w,h,dpr) { element.width=Math.max(1,Math.round(w*dpr)); element.height=Math.max(1,Math.round(h*dpr)); gl.viewport(0,0,element.width,element.height); },
        draw() { gl.drawArrays(gl.TRIANGLES,0,6); }
      };
    } catch {
      shaders.forEach(shader => gl.deleteShader(shader));
      if (program) gl.deleteProgram(program); if (buffer) gl.deleteBuffer(buffer); if (texture) gl.deleteTexture(texture);
      return null;
    }
  }
  // The single page-length light shaft is CSS/SVG; no second hero canvas or image texture.

  const finePointer = matchMedia('(hover: hover) and (pointer: fine)');
  let cardUnavailable = false, activeCard = null;
  // 单个共享 WebGL 画布只在鼠标水波存在时覆盖当前实时视频；视频本身承担全部自动动态。
  const cardFragment = `precision highp float; varying vec2 uv;
    uniform sampler2D image; uniform vec2 crop,offset,size,mouse,flow;
    uniform float time,energy,radius,caption,highlight;
    void main(){
      float edges=smoothstep(0.,.04,min(min(uv.x,1.-uv.x),min(uv.y,1.-uv.y)));
      float textMask=1.-smoothstep(caption-.045,caption,uv.y);
      float protect=edges*textMask;                       // 标题区与边缘不受影响
      vec2 delta=uv*size-mouse;
      float r=length(delta);
      float envelope=exp(-dot(delta,delta)/(radius*radius*.65));
      float wave=sin(r*.15-time)*.65+sin(dot(delta,vec2(.08,.055))+time*.71)*.35;
      vec2 direction=normalize(delta+vec2(.001))*.65+flow*.35;
      vec2 shift=direction*wave*envelope*energy;
      vec3 color=texture2D(image,clamp(offset+(uv+shift*protect/size)*crop,vec2(.001),vec2(.999))).rgb;
      float broken=smoothstep(.25,.85,sin(dot(delta,vec2(.071,-.093))+time*.37));
      float crest=pow(max(0.,wave),5.)*broken*smoothstep(5.,24.,r)*envelope*energy*highlight;
      float add=crest*protect;
      color=color*(1.+add*1.4)+vec3(.82,.9,1.)*add*.18;
      gl_FragColor=vec4(color,1.);
    }`;
  const cardCanvas = document.createElement('canvas');
  cardCanvas.className = 'atlas-card-refraction'; cardCanvas.setAttribute('aria-hidden', 'true');
  let cardRenderer = null;
  const cardPositions = [[.50,.48],[.49,.48],[.52,.46]];
  const cards = [...document.querySelectorAll('.atlas-card')].map((card, i) => {
    const video = card.querySelector('.atlas-card-video');
    return { card, img: card.querySelector('.atlas-cover'), video, position: cardPositions[i], visible: false,
      ready: false, failed: false, sourceAttached: false, energy: 0, mouse: [0, 0], flow: [1, 0], last: null, w: 1, h: 1 };
  });
  const cardMotionAllowed = c => !reduceMotion.matches && !detailOpen && !document.hidden && c.visible;
  function failVideo(c) {
    c.failed = true; c.ready = false; c.video.dataset.ready = 'false'; c.video.pause();
    if (activeCard === c) hideCards();
  }
  function playVideo(c) {
    if (!cardMotionAllowed(c) || c.failed) { c.video.pause(); return; }
    if (!c.sourceAttached) {
      c.sourceAttached = true;
      c.video.src = c.video.dataset.src;
      c.video.load();
    }
    c.video.defaultMuted = true; c.video.muted = true; c.video.playsInline = true;
    c.video.playbackRate = MOTION.cardPlaybackRate;
    const result = c.video.play();
    if (result) result.catch(error => { if (cardMotionAllowed(c) && error.name !== 'AbortError') failVideo(c); });
  }
  function syncVideos() {
    for (const c of cards) {
      if (cardMotionAllowed(c)) playVideo(c);
      else { c.video.pause(); c.energy = 0; c.last = null; }
    }
    if (reduceMotion.matches || detailOpen || document.hidden || (activeCard && !activeCard.visible)) hideCards();
  }
  for (const c of cards) {
    c.video.addEventListener('loadedmetadata', () => { c.video.playbackRate = MOTION.cardPlaybackRate; });
    c.video.addEventListener('playing', () => {
      if (!cardMotionAllowed(c)) { c.video.pause(); return; }
      c.video.playbackRate = MOTION.cardPlaybackRate; c.ready = true; c.video.dataset.ready = 'true';
    });
    c.video.addEventListener('error', () => failVideo(c));
    c.video.addEventListener('ratechange', () => {
      if (Math.abs(c.video.playbackRate - MOTION.cardPlaybackRate) > .001) c.video.playbackRate = MOTION.cardPlaybackRate;
    });
  }
  const cardObserver = new IntersectionObserver(entries => {
    for (const entry of entries) {
      const c = cards.find(item => item.card === entry.target);
      if (c) c.visible = entry.isIntersecting && entry.intersectionRatio > 0;
    }
    syncVideos();
  }, { threshold: [0, .01] });
  cards.forEach(c => cardObserver.observe(c.card));
  function setupCard(c) {
    if (cardUnavailable || !c.ready || c.video.readyState < HTMLMediaElement.HAVE_CURRENT_DATA) return false;
    if (!cardRenderer) {
      cardRenderer = makeRenderer(cardCanvas, cardFragment);
      if (!cardRenderer) { cardUnavailable = true; return false; }
      cardCanvas.addEventListener('webglcontextlost', event => {
        event.preventDefault(); cardUnavailable = true; cardRenderer = null; hideCards(); cardCanvas.remove();
      });
    }
    if (activeCard !== c) {
      cardCanvas.dataset.ready = 'false'; c.video.after(cardCanvas); activeCard = c; sizeCard(c);
    }
    return true;
  }
  function sizeCard(c) {
    c.w = c.card.clientWidth; c.h = c.card.clientHeight;
    const scale = Math.max(c.w / c.video.videoWidth, c.h / c.video.videoHeight);
    const crop = [c.w / (c.video.videoWidth * scale), c.h / (c.video.videoHeight * scale)];
    cardRenderer.resize(c.w, c.h, Math.min(devicePixelRatio || 1, 1.5));
    cardRenderer.uniform('crop', crop);
    cardRenderer.uniform('offset', [(1 - crop[0]) * c.position[0], (1 - crop[1]) * c.position[1]]);
    cardRenderer.uniform('size', [c.w, c.h]);
    cardRenderer.uniform('caption', c.card.querySelector('.atlas-card-caption').offsetTop / c.h);
    cardRenderer.uniform('radius', MOTION.cardRadius); cardRenderer.uniform('highlight', MOTION.cardHighlight);
  }
  function resizeCard() {
    if (activeCard && cardRenderer) { sizeCard(activeCard); drawCard(0); }
  }
  function hideCards() { cardCanvas.dataset.ready = 'false'; if (activeCard) activeCard.last = null; }
  function drawCard(delta) {
    const c = activeCard;
    if (!c || !cardMotionAllowed(c) || !c.ready || c.video.paused || !cardRenderer) { hideCards(); return; }
    c.energy *= Math.exp(-delta * MOTION.cardDecay);
    if (c.energy < .007) { c.energy = 0; hideCards(); return; }
    try { cardRenderer.image(c.video); } catch { hideCards(); return; }
    cardRenderer.uniform('mouse', c.mouse); cardRenderer.uniform('flow', c.flow);
    cardRenderer.uniform('time', elapsed * MOTION.cardWaveSpeed); cardRenderer.uniform('energy', c.energy * MOTION.cardPixels);
    cardRenderer.draw(); cardCanvas.dataset.ready = 'true';
  }
  for (const c of cards) {
    c.card.addEventListener('pointermove', event => {
      if (paused || !cardMotionAllowed(c) || !finePointer.matches || event.pointerType !== 'mouse' || !setupCard(c)) return;
      const bounds = c.card.getBoundingClientRect();
      const x = event.clientX - bounds.left - c.card.clientLeft, y = event.clientY - bounds.top - c.card.clientTop;
      if (y >= c.card.querySelector('.atlas-card-caption').offsetTop - 8) { c.last = null; return; }
      const now = performance.now();
      if (!c.last) c.energy = Math.max(c.energy, .16);
      else {
        const dx = x - c.last.x, dy = y - c.last.y, distance = Math.hypot(dx, dy);
        if (distance > .1) {
          const speed = distance / Math.max(.008, (now - c.last.time) / 1000);
          c.energy = Math.min(1, c.energy + Math.min(.45, speed / 1600));   // 逐步增强，不突然跳变
          c.flow = [dx / distance, dy / distance];
        }
      }
      c.last = { x, y, time: now }; c.mouse = [x, y];
    }, { passive: true });
    c.card.addEventListener('pointerleave', () => { c.last = null; });
  }
  function sprite(bubble, variant) {
    const tile = document.createElement('canvas'); tile.width = tile.height = 64;
    const c = tile.getContext('2d');
    if (!c) return tile; // Canvas 不可用时保留原有静态背景和内容。
    c.translate(32, 32);
    if (!bubble) {
      // 有方向感的细小颗粒，不画星芒，不用大光晕。
      c.rotate(variant * .7); c.fillStyle = '#7fb9d0';
      c.beginPath(); c.ellipse(0, 0, 18 + variant, 11, 0, 0, Math.PI * 2); c.fill();
      c.fillStyle = '#c7e5e9'; c.fillRect(-6, -5, 8, 5);
    } else {
      c.rotate(variant * .18 - .2);
      const fill = c.createRadialGradient(-8, -9, 1, 0, 0, 21);
      fill.addColorStop(0, 'rgba(111,174,194,.06)');
      fill.addColorStop(.65, 'rgba(0,8,16,.19)');
      fill.addColorStop(1, 'rgba(38,83,106,.08)');
      c.fillStyle = fill; c.beginPath();
      c.moveTo(-21, 0); c.bezierCurveTo(-23, -22, 5, -26, 18, -12);
      c.bezierCurveTo(29, 4, 13, 23, -3, 20); c.bezierCurveTo(-17, 21, -23, 11, -21, 0); c.fill();
      // 只有短弧边缘高光；上下不闭合，避免形成发光圆环。
      const rim = c.createLinearGradient(-22, -20, 18, 10);
      rim.addColorStop(0, 'rgba(182,226,235,.08)'); rim.addColorStop(.4, 'rgba(193,229,237,.95)'); rim.addColorStop(1, 'rgba(48,104,137,0)');
      c.strokeStyle = rim; c.lineWidth = 2.4; c.beginPath();
      c.moveTo(-21, 0); c.bezierCurveTo(-23, -20, 3, -26, 18, -12); c.stroke();
      c.strokeStyle = 'rgba(61,135,164,.40)'; c.lineWidth = .9;
      c.beginPath(); c.moveTo(20, 4); c.bezierCurveTo(21, 14, 11, 22, -2, 20); c.stroke();
      c.fillStyle = 'rgba(218,239,243,.95)'; c.beginPath(); c.ellipse(-10, -14, 3.6, 2.1, -.4, 0, Math.PI * 2); c.fill();
    }
    return tile;
  }
  const sprites = Array.from({ length: 8 }, (_, i) => sprite(i >= 4, i % 4));

  // 首屏以下的深海延续：视口大小的固定画布（z-index:-1，位于正文之下），只绘制当前可见范围。
  // 与首屏共用 tick、详情层暂停、减少动态偏好和页面隐藏逻辑；不采集鼠标输入。
  const reading = document.querySelector('.home-reading');
  const footer = document.querySelector('.site-footer');
  const depthCanvas = document.createElement('canvas');
  depthCanvas.className = 'depth-details'; depthCanvas.setAttribute('aria-hidden', 'true');
  reading?.before(depthCanvas);
  const depthCtx = reading ? depthCanvas.getContext('2d', { alpha: true }) : null;
  // 首屏以下的环境：同一光源延伸的局部波光、海雪、两群鱼与少量单鱼。
  // 可调参数全部集中在 DEPTH；坐标为文档坐标，只绘制当前视口范围。
  const FAUNA = 'images/ocean-atlas/fauna/web/';
  const DEPTH = {
    // 海雪：按单位面积密度生成（不是固定总数）。density 为每百万 px² 的小颗粒数，[About 起点, 页面最底部]，越深越丰富；
    // 近景柔焦颗粒数量少、偏浅处。sink 为下沉速度 px/s，flow 为随水流的侧向速度 px/s；deepDim 为最深处的透明度折减。
    snow: { density: [52, 72], mobileScale: .8, bokehDesktop: 16, bokehMobile: 5, sink: [7, 16], bokehSink: [12, 20], flow: 3.5, sway: 8,
            alpha: [.32, .78], size: [.8, 2.2], bokehAlpha: [.08, .18], bokehSize: [9, 20], deepDim: .06 },
    // 页面最底部的海雪沉积：thickness 为主体厚度范围（px），两侧偏厚；grains 为每 px 宽度的颗粒数；flocs 为絮状聚集数
    seabed: { thickness: [10, 44], loose: 1.6, grains: .55, patchy: .65, flocs: 26, silver: .05, alpha: [.1, .42],
              // 落定颗粒：固定容量，每个循环 = 下落减速 → 停留 → 侧滑/淡出；period 为单个循环时长（s）
              settle: { desktop: 24, mobile: 10, period: [14, 24], dropFrom: [60, 190] } },
    // Funding 矿物：宽度按视口取值并限制在 [min, max]；darken 为融入深水的轻度压暗；glints 为已有受光切面上的局部反光
    mineral: { show: false,   // 已由软珊瑚替代；素材与代码保留，改为 true 可恢复
               src: 'images/ocean-atlas/minerals/salt-mineral-cluster.webp', vw: .17, min: 200, max: 250, darken: .24, baseShade: .5,
               glints: 6, glintAlpha: .2, glintRadius: [5, 9], glintPeriod: [9, 15], minWidth: 700 },
    caustics: { desktop: 24, mobile: 9, alpha: .24, speed: [.05, .11] },
    // 学生区后方的折射光纹（复用上面的波光精灵）：沿右上光源方向斜向缓慢漂移并形变；mobile 时不漂移、更淡
    peopleLight: { desktop: 0, mobile: 0, alpha: .2, mobileAlpha: .07, drift: 13, dir: [-.78, .62], rx: [150, 260], ry: [26, 50], margin: 70 },
    // 学生头像共同缓浪：amp 为上下幅度（px），period 为周期（s）；colLag / rowLag 为同一行相邻列、下一行的相位延后（弧度）；
    // stopTime / resumeTime 为悬停或聚焦时停下、离开后融回的过渡时间常数（s）；minWidth 以下停用起伏
    bob: { amp: 0, period: 8.5, colLag: .85, rowLag: 1.7, stopTime: .35, resumeTime: .9, minWidth: 700 },
    // 鱼群：width 为显示宽度（px），实际宽度不超过留白带的 0.9；speed px/s；period 为一次往返周期（s），offset 错开两群
    schools: [
      // 左上外侧 → 右下外侧接续（与群落内的逆时针水流同向）；handoff 为后一群在前一群游到该比例时进入
      { src: 'fish-school-left.webp', band: 'about', dir: -1, width: 300, speed: 12, alpha: .85, arc: 22, rise: -.16, chain: 'people', order: 0 },
      // People 右下：螺旋下半部右侧（只避让同一高度的人物）向右游出视口
      { src: 'fish-school-right.webp', band: 'peopleLR', dir: 1, width: 280, speed: 12, alpha: .9, arc: 18, rise: .08, chain: 'people', order: 1 },
    ],
    // 单鱼：少量不同大小、深度（透明度/柔焦）、速度与相位；dy 为相对留白带中线的偏移
    singles: [
      { src: 'fish-single-left.webp', band: 'about', dir: -1, width: 58, speed: 17, alpha: .62, blur: 0, period: 64, offset: .22, dy: -70 },
      { src: 'fish-single-left.webp', band: 'about', dir: -1, width: 34, speed: 13, alpha: .34, blur: .7, period: 82, offset: .63, dy: 80 },
      { src: 'fish-single-right.webp', band: 'peopleUL', dir: -1, flip: true, width: 54, speed: 16, alpha: .58, blur: 0, period: 68, offset: .78, dy: -30 },
      { src: 'fish-single-right.webp', band: 'peopleLR', dir: 1, width: 56, speed: 17, alpha: .62, blur: 0, period: 60, offset: .35, dy: -50 },
      { src: 'fish-single-right.webp', band: 'peopleLR', dir: 1, width: 32, speed: 12, alpha: .34, blur: .7, period: 84, offset: .7, dy: 60 },
    ],
    minBand: 90,     // 留白带宽度不足时该处不出现鱼
    chain: { handoff: .75, rest: 10 },   // 两群接续：后一群在前一群游完 75% 时进入；一轮结束后停顿 rest 秒
    depthFade: .25 };
  // 仅在地址含 ?depth-debug 时记录每帧鱼的绘制范围（供本地检查避让），正常访问不记录。
  const depthDebug = new URLSearchParams(location.search).has('depth-debug');
  const faunaImages = {};
  for (const item of [...DEPTH.schools, ...DEPTH.singles]) if (!faunaImages[item.src]) {
    const img = new Image(); img.decoding = 'async'; img.src = FAUNA + item.src; faunaImages[item.src] = img;
    img.onload = () => { if (depthVisible) drawDepth(elapsed); };
  }
  const mineralImage = new Image(); mineralImage.decoding = 'async'; if (DEPTH.mineral.show) mineralImage.src = DEPTH.mineral.src;
  mineralImage.onload = () => { if (depthCtx) layoutDepth(); };
  let depthVisible = false, depthTop = 0, depthSpan = 1, lightEnd = 1, viewWidth = 0, viewHeight = 0, depthQueued = 0, docBottom = 1;
  let depthSnow = [], depthCaustics = [], depthFish = [], depthExclusions = [], flowAbout = 0, flowPeople = 1;
  let seabed = null, mineral = null, settlers = [];
  const glowSprite = (() => {
    const tile = document.createElement('canvas'); tile.width = tile.height = 128;
    const c = tile.getContext('2d'); if (!c) return tile;
    const fill = c.createRadialGradient(64, 64, 0, 64, 64, 64);
    fill.addColorStop(0, 'rgba(150,205,222,1)'); fill.addColorStop(.45, 'rgba(96,165,192,.42)'); fill.addColorStop(1, 'rgba(40,96,126,0)');
    c.fillStyle = fill; c.fillRect(0, 0, 128, 128); return tile;
  })();
  // 海雪颗粒：中心略实、边缘柔和，不是星形或雪花；灰青与银蓝两种低饱和色，避免纯白
  const snowTile = (core, mid, edge) => {
    const tile = document.createElement('canvas'); tile.width = tile.height = 32;
    const c = tile.getContext('2d'); if (!c) return tile;
    const fill = c.createRadialGradient(16, 16, 0, 16, 16, 16);
    fill.addColorStop(0, core); fill.addColorStop(.35, mid); fill.addColorStop(1, edge);
    c.fillStyle = fill; c.fillRect(0, 0, 32, 32); return tile;
  };
  // 背景已提亮为蓝青水色：颗粒改用更亮的银青 / 银白，保证正常尺寸下可辨（仍非纯白）
  const snowSprites = [snowTile('rgba(226,244,246,1)', 'rgba(196,230,236,.7)', 'rgba(150,206,218,0)'),
                       snowTile('rgba(236,244,240,1)', 'rgba(206,226,228,.68)', 'rgba(160,196,206,0)')];
  // 海雪的文字避让：比颗粒/鱼更宽的柔和过渡，避免出现明显的矩形空洞
  function softClear(x, y, list) {
    let v = 1;
    for (const r of list) {
      const d = Math.hypot(Math.max(r.x - x, 0, x - r.x - r.w), Math.max(r.y - y, 0, y - r.y - r.h));
      v = Math.min(v, smooth((d + 6) / 52)); if (!v) break;
    }
    return v;
  }
  const depthFade = y => 1 - DEPTH.depthFade * smooth((y - depthTop) / depthSpan);
  const range = (rnd, [a, b]) => a + rnd() * (b - a);
  // 水流方向场：About 一带向左、People 一带向右，中间平滑过渡；鱼群行进方向与之一致
  const flowDir = y => -1 + 2 * smooth((y - flowAbout) / Math.max(1, flowPeople - flowAbout));
  function resizeDepthCanvas() {
    if (!depthCtx) return;
    viewWidth = document.documentElement.clientWidth; viewHeight = window.innerHeight;
    const dpr = Math.min(devicePixelRatio || 1, viewWidth < 700 ? 1 : 1.5);
    depthCanvas.width = Math.round(viewWidth * dpr); depthCanvas.height = Math.round(viewHeight * dpr);
    depthCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  const docRect = (element, scroll) => { const r = element.getBoundingClientRect(); return { x: r.left, y: r.top + scroll, w: r.width, h: r.height, right: r.right, bottom: r.bottom + scroll }; };
  function layoutDepth() {
    if (!depthCtx) return;
    resizeDepthCanvas();
    // 独立固定种子：不影响首屏颗粒。
    let s = 51749; const rnd = () => (s = (s * 1664525 + 1013904223) >>> 0) / 4294967296;
    const scroll = window.scrollY, mobile = viewWidth < 700;
    depthTop = page.getBoundingClientRect().bottom + scroll;
    depthSpan = Math.max(1, document.documentElement.scrollHeight - depthTop);
    const about = document.getElementById('about'), people = document.getElementById('people');
    lightEnd = people ? docRect(people, scroll).bottom : depthTop + depthSpan * .5; // 波光到 People 下部减弱为零
    flowAbout = about ? docRect(about, scroll).y + docRect(about, scroll).h * .5 : depthTop;
    flowPeople = people ? docRect(people, scroll).y + 120 : depthTop + 1600;   // People 起全段统一向右下斜漂
    // 正文、照片、链接的实际范围；海雪与鱼靠近时渐隐，波光在其上方进一步减弱。
    depthExclusions = [...reading.querySelectorAll('.section-label > *, .section-copy > *, .people-actions > *, .person-photo, .person-name'), ...(footer ? footer.children : [])]
      .map(element => docRect(element, scroll)).filter(r => r.w && r.h);
    docBottom = document.documentElement.scrollHeight;
    // 海雪：按单位面积密度分布，越深越丰富（主要增加小颗粒）；一半偏向两侧边缘与留白
    const S = DEPTH.snow, scale = mobile ? S.mobileScale : 1;
    const density = d => S.density[0] + (S.density[1] - S.density[0]) * d ** .85;
    const total = Math.round((S.density[0] + S.density[1]) / 2 * viewWidth * depthSpan / 1e6 * scale);
    const xPick = () => rnd() < .5 ? (rnd() < .5 ? rnd() ** 1.5 * viewWidth * .22 : viewWidth - rnd() ** 1.5 * viewWidth * .22) : rnd() * viewWidth;
    depthSnow = [];
    for (let i = 0, tries = 0; depthSnow.length < total && tries < total * 4; tries++) {
      const y = depthTop - 40 + rnd() * depthSpan, d = Math.max(0, (y - depthTop) / depthSpan);
      if (rnd() > density(d) / S.density[1]) continue;
      depthSnow.push({ x: xPick(), baseY: y, travel: 300 + rnd() * 380, speed: range(rnd, S.sink), size: range(rnd, S.size) * (rnd() < .15 ? 1.4 : 1),
        alpha: range(rnd, S.alpha), phase: rnd(), sway: .5 + rnd(), wobble: .2 + rnd() * .3, sprite: snowSprites[rnd() < .35 ? 1 : 0], bokeh: false });
    }
    for (let i = 0, n = mobile ? S.bokehMobile : S.bokehDesktop; i < n; i++) {
      const y = depthTop - 40 + rnd() ** 1.6 * depthSpan;               // 近景大颗粒偏浅处，深处不大量增加
      depthSnow.push({ x: xPick(), baseY: y, travel: 420 + rnd() * 420, speed: range(rnd, S.bokehSink), size: range(rnd, S.bokehSize),
        alpha: range(rnd, S.bokehAlpha), phase: rnd(), sway: .8 + rnd() * .6, wobble: .12 + rnd() * .15, bokeh: true });
    }
    layoutSeabed(mobile, scroll);
    // 波光：沿首屏光束轴线（右上 → 左下）继续向下，越深越散、越淡。
    const slope = .88 * (viewWidth >= 700 ? 1 : .6), axis0 = viewWidth * .32;
    depthCaustics = [];
    for (let i = 0, n = mobile ? DEPTH.caustics.mobile : DEPTH.caustics.desktop; i < n; i++) {
      const depth = rnd() ** 1.3 * (lightEnd - depthTop), spread = viewWidth * .14 + depth * .45;
      const x = Math.max(viewWidth * .04, axis0 - depth * slope) + (rnd() - .35) * spread;
      depthCaustics.push({ x, y: depthTop - 60 + depth, rx: 90 + rnd() * 190, ry: 9 + rnd() * 16, angle: -.72 + (rnd() - .5) * .5,
        phase: rnd() * Math.PI * 2, speed: range(rnd, DEPTH.caustics.speed), sway: 6 + rnd() * 12, swayPhase: rnd() * 6.28 });
    }
    // 学生区后方：宽而柔和的折射光纹，在网格外扩 margin 的范围内斜向漂移（越出范围淡出后从另一端重新进入）
    const studentGrid = document.querySelector('.student-grid');
    if (studentGrid) {
      const P = DEPTH.peopleLight, g = docRect(studentGrid, scroll), box = { x0: g.x - P.margin, y0: g.y - P.margin, x1: g.right + P.margin, y1: g.bottom + P.margin };
      const span = Math.hypot(box.x1 - box.x0, box.y1 - box.y0);
      for (let i = 0, n = mobile ? P.mobile : P.desktop; i < n; i++)
        depthCaustics.push({ people: true, box, span, cx: box.x0 + rnd() * (box.x1 - box.x0), cy: box.y0 + rnd() * (box.y1 - box.y0), along: rnd() * span,
          x: g.x + g.w / 2, y: g.y + g.h / 2, rx: range(rnd, P.rx), ry: range(rnd, P.ry), angle: Math.atan2(P.dir[1], P.dir[0]) + (rnd() - .5) * .35,
          phase: rnd() * 6.28, phase2: rnd() * 6.28, speed: range(rnd, DEPTH.caustics.speed), sway: 0, swayPhase: 0, drift: mobile ? 0 : P.drift * (.75 + rnd() * .5) });
    }
    // 学生头像起伏：按实际网格位置确定行列（两列、三列都适用），并绑定悬停 / 聚焦状态
    // Portrait positions are fixed; no bob animation.
    // 鱼：About 左栏留白（向左游出视口）、People 群落右侧留白（向右游出视口）。入口在内容一侧淡入，出口为视口边缘。
    const bands = {};
    if (!mobile) {
      const label = about?.querySelector('.section-label'), heading = label?.querySelector('h2');
      if (label && heading) { const l = docRect(label, scroll), h = docRect(heading, scroll), a = docRect(about, scroll);
        bands.about = { x0: 0, x1: l.right, y0: h.bottom + 40, y1: a.bottom - 30 }; }
      // 学生网格三列时：左上外侧与右下外侧留白供两群鱼接续经过
      // People 螺旋：按节点（头像与姓名）的实际范围确定外侧留白，鱼不会穿过人物
      const grid = document.querySelector('.people-graph');
      if (grid && grid.dataset.map === 'true') {
        const parts = [...grid.querySelectorAll('.person-photo, .person-name')].map(e => docRect(e, scroll));
        const o = docRect(grid, scroll), L = Math.min(...parts.map(r => r.x)), R = Math.max(...parts.map(r => r.right));
        bands.people = { x0: Math.min(viewWidth, R + 30), x1: viewWidth, y0: o.y - 40, y1: o.y + o.h * .55 };
        bands.peopleUL = { x0: 0, x1: Math.max(0, L - 30), y0: o.y - 60, y1: o.y + o.h * .5 };
        // 右下：只按与该高度重叠的人物确定左边界（右上的人物不影响右下留白）
        const lrY0 = o.y + o.h * .6, lrY1 = o.bottom + 70;
        const lrR = Math.max(o.x + o.w * .5, ...parts.filter(r => r.y + r.h > lrY0 && r.y < lrY1).map(r => r.right));
        bands.peopleLR = { x0: Math.min(viewWidth, lrR + 40), x1: viewWidth, y0: lrY0, y1: lrY1 };
        bands.peopleLL = { x0: 0, x1: Math.max(0, L - 30), y0: o.y + o.h * .42, y1: o.bottom + 60 }; }
    }
    depthFish = [];
    for (const [kind, list] of [['school', DEPTH.schools], ['single', DEPTH.singles]]) for (const f of list) {
      const band = bands[f.band], img = faunaImages[f.src];
      if (!band || band.x1 - band.x0 < DEPTH.minBand) continue;
      const aspect = img.naturalWidth ? img.naturalHeight / img.naturalWidth : (kind === 'school' ? .5 : .27);
      const w = Math.min(f.width, (band.x1 - band.x0) * .9), h = w * aspect;
      depthFish.push({ ...f, kind, band, w, h, img });
    }
    // 接续的两群：共享一个周期，后一群在前一群游到 handoff 比例时进入
    const chain = depthFish.filter(f => f.chain).sort((a, b) => a.order - b.order);
    if (chain.length) {
      const swim = chain.map(f => ((f.band.x1 - f.band.x0) + 40) / f.speed);
      let start = 0; const starts = swim.map((t, i) => { const s0 = start; start += t * (i < swim.length - 1 ? DEPTH.chain.handoff : 1); return s0; });
      const period = start + DEPTH.chain.rest;
      chain.forEach((f, i) => { f.period = period; f.offset = ((-starts[i] / period) % 1 + 1) % 1; });
    }
    drawDepth(elapsed);
  }
  function drawPeopleLight(g, time, top, bottom, nearby) {
    const P = DEPTH.peopleLight, B = g.box, w = 6.2832 / DEPTH.bob.period;
    // 沿光源方向连续漂移；整段距离 span 循环，两端淡出，不会突然跳回
    const s = ((g.along + time * g.drift) % g.span + g.span) % g.span, off = s - g.span / 2;
    const x = g.cx + P.dir[0] * off, y = g.cy + P.dir[1] * off;
    if (y + g.rx < top || y - g.rx > bottom) return;
    const inBox = smooth((x - B.x0) / 90) * smooth((B.x1 - x) / 90) * smooth((y - B.y0) / 70) * smooth((B.y1 - y) / 70);
    const ends = g.drift ? smooth(s / 160) * smooth((g.span - s) / 160) : 1;
    // 形变与明暗跟随与头像相同的缓慢周期，但每条光纹相位不同（不会与某个头像升起同步闪光）
    const breathe = .6 + .4 * Math.sin(time * w * .9 + g.phase);
    const alpha = (viewWidth < 700 ? P.mobileAlpha : P.alpha) * inBox * ends * breathe * (.5 + .5 * clearOfText(x, y, nearby));
    if (alpha < .003) return;
    depthCtx.save();
    depthCtx.translate(x, y); depthCtx.rotate(g.angle + Math.sin(time * w * .6 + g.phase2) * .08);
    depthCtx.globalAlpha = alpha;
    const rx = g.rx * (1 + .22 * Math.sin(time * w * .7 + g.phase2)), ry = g.ry * (1 + .35 * Math.sin(time * w * 1.1 + g.phase));
    depthCtx.drawImage(glowSprite, -rx, -ry, rx * 2, ry * 2);
    depthCtx.restore();
  }
  function drawDepth(time) {
    if (!depthCtx) return;
    depthCtx.clearRect(0, 0, viewWidth, viewHeight);
    if (!depthVisible) return;
    const top = window.scrollY, bottom = top + viewHeight;
    const nearby = depthExclusions.filter(r => r.y + r.h > top - 80 && r.y < bottom + 80);
    depthCtx.save(); depthCtx.translate(0, -top);
    // 波光：各自独立明灭与轻微摆动，叠加为局部光纹；不整体呼吸、不整层平移。
    depthCtx.globalCompositeOperation = 'lighter';
    for (const g of depthCaustics) {
      if (g.people) { drawPeopleLight(g, time, top, bottom, nearby); continue; }
      if (g.y + g.rx < top || g.y - g.rx > bottom) continue;
      const fade = 1 - smooth((g.y - depthTop) / Math.max(1, lightEnd - depthTop));
      const pulse = Math.max(0, Math.sin(time * g.speed * 6.28 + g.phase)) ** 2;
      const alpha = DEPTH.caustics.alpha * fade * pulse * (.45 + .55 * clearOfText(g.x, g.y, nearby));
      if (alpha < .003) continue;
      const sway = Math.sin(time * g.speed * 2.1 + g.swayPhase) * g.sway;
      depthCtx.save();
      depthCtx.translate(g.x + sway * .6, g.y + sway * .4); depthCtx.rotate(g.angle + Math.sin(time * g.speed + g.phase) * .04);
      depthCtx.globalAlpha = alpha;
      depthCtx.drawImage(glowSprite, -g.rx, -g.ry, g.rx * 2, g.ry * 2);
      depthCtx.restore();
    }
    depthCtx.globalCompositeOperation = 'source-over';
    if (depthDebug) { window.__depthFish = []; window.__depthSnow = 0; }
    // 鱼：静态素材驱动的整体穿行（不含尾鳍/骨骼动画）。沿弧线前进并随路径轻微转向；入口淡入，游出视口后停留一段再重新进入。
    for (const f of depthFish) {
      if (!f.img.complete || !f.img.naturalWidth) continue;
      const b = f.band, distance = (b.x1 - b.x0) + 40, swimTime = distance / f.speed, period = Math.max(f.period, swimTime + 8);
      const t = ((time + f.offset * period) % period + period) % period;
      if (t > swimTime) continue;                                       // 已游出视口：等待下一次进入
      const k = t / swimTime, along = k * distance;
      const midY = (b.y0 + b.y1) / 2 + (f.dy || 0);
      // 图片左上角 x：向左游时右缘从留白带右边界开始，向右游时左缘从左边界开始；整幅图片始终不越过内容一侧
      const x = f.dir < 0 ? b.x1 - f.w - along : b.x0 + along;
      const yArc = midY + Math.sin(k * Math.PI) * -(f.arc || 10) + along * (f.rise || 0);
      const y = Math.min(b.y1 - f.h, Math.max(b.y0, yArc - f.h / 2));
      if (y + f.h < top || y > bottom) continue;
      const slopeNow = Math.cos(k * Math.PI) * Math.PI * -(f.arc || 10) / distance + (f.rise || 0);
      const enter = smooth((along - 10) / Math.min(160, f.w * .9)), alpha = (f.alpha) * enter * depthFade(y);
      if (alpha < .01) continue;
      if (depthDebug) window.__depthFish.push({ src: f.src, x, y, w: f.w, h: f.h, alpha: +alpha.toFixed(3), dir: f.dir });
      depthCtx.save();
      depthCtx.globalAlpha = alpha;
      if (f.blur) depthCtx.filter = `blur(${f.blur}px)`;
      depthCtx.translate(x + f.w / 2, y + f.h / 2);
      depthCtx.rotate(Math.atan(slopeNow) * f.dir * .5);                 // 沿路径轻微转向
      if (f.flip) depthCtx.scale(-1, 1);                                  // 镜像素材使朝向与运动方向一致
      if (f.kind === 'single') depthCtx.scale(1, 1 + Math.sin(time * 2.2 + f.offset * 9) * .025); // 很轻的身体起伏
      depthCtx.drawImage(f.img, -f.w / 2, -f.h / 2, f.w, f.h);
      depthCtx.restore();
    }
    // 海雪：缓慢下沉，侧向漂移跟随水流方向场；大小、速度、透明度与清晰度各不相同。
    for (const p of depthSnow) {
      const fall = (time * p.speed + p.phase * p.travel) % p.travel;
      const y = p.baseY + fall;
      if (y < top - 20 || y > bottom + 20) continue;
      const dir = flowDir(y);
      let x = p.x + dir * DEPTH.snow.flow * p.sway * (fall / p.speed) + Math.sin(time * p.wobble + p.phase * 6.28) * DEPTH.snow.sway * p.sway * .5, yy = y;
      const edgeFade = smooth(fall / 60) * smooth((p.travel - fall) / 70) * smooth((y - depthTop + 40) / 80);
      const alpha = p.alpha * (1 - DEPTH.snow.deepDim * Math.min(1, (y - depthTop) / depthSpan)) * softClear(x, yy, nearby) * edgeFade;
      if (alpha < .006) continue;
      if (depthDebug && alpha > .05) window.__depthSnow++;
      depthCtx.globalAlpha = alpha;
      const span = p.bokeh ? p.size : p.size * 2.6;
      depthCtx.drawImage(p.bokeh ? glowSprite : p.sprite, x - span / 2, yy - span / 2, span, span);
    }
    drawSeabed(time, top, bottom);
    depthCtx.restore();
  }
  // ---------- 底部沉积与 Funding 矿物（静态层预渲染缓存；动态层只有少量落定颗粒） ----------
  // 沉积颗粒：灰蓝 / 灰青为主，少量银色受光颗粒
  function grainColor(rnd, silverShare) {
    const silver = rnd() < silverShare;
    return silver ? [184 + rnd() * 20, 198 + rnd() * 16, 206 + rnd() * 14] : rnd() < .5 ? [104 + rnd() * 26, 136 + rnd() * 22, 150 + rnd() * 20] : [96 + rnd() * 22, 146 + rnd() * 24, 156 + rnd() * 18];
  }
  function paintGrains(g, list) {
    for (const q of list) {
      g.globalAlpha = q.a; g.fillStyle = `rgb(${q.c.map(Math.round).join(',')})`;
      g.beginPath(); g.ellipse(q.x, q.y, q.r * q.sx, q.r, q.rot, 0, Math.PI * 2); g.fill();
    }
    g.globalAlpha = 1;
  }
  function layoutSeabed(mobile, scroll) {
    const B = DEPTH.seabed, M = DEPTH.mineral, dpr = Math.min(devicePixelRatio || 1, mobile ? 1 : 1.5);
    let s = 90211; const rnd = () => (s = (s * 1664525 + 1013904223) >>> 0) / 4294967296; // 固定种子：每次布局结果相同
    const footerBox = footer ? [...footer.children].map(e => docRect(e, scroll)) : [];
    // 厚度轮廓：两侧稍厚、中间较薄，左右不对称，并有不规则起伏
    const phase1 = rnd() * 6.28, phase2 = rnd() * 6.28;
    const profile = x => { const u = x / viewWidth;
      const sides = Math.max(.85 * smooth((.32 - u) / .32), 1.05 * smooth((u - .64) / .36));
      return B.thickness[0] + (B.thickness[1] - B.thickness[0]) * (.12 + .88 * sides) * (.78 + .22 * Math.sin(u * 13 + phase1) + .14 * Math.sin(u * 37 + phase2)); };
    // 斑块：沿 x 的低频起伏决定局部颗粒多寡，避免均匀铺满成一条带
    const patch = x => { const u = x / viewWidth; return 1 - B.patchy * smooth(.5 + .5 * Math.sin(u * 29 + phase2) * Math.sin(u * 11 + phase1)); };
    const H = Math.ceil(B.thickness[1] * B.loose + 24);
    const grains = [];
    const add = (x, h, scaleR = 1) => {
      const y = docBottom - h, clear = clearOfText(x, y, footerBox);
      const fade = 1 - Math.min(1, h / (profile(x) * B.loose)) ** 1.4;    // 越高越稀、越淡：上缘破碎渐散
      if (clear * fade < .04) return;
      grains.push({ x, y: H - h, r: (.45 + rnd() ** 2.2 * 1.3) * scaleR, sx: .7 + rnd() * .8, rot: rnd() * 3.14, c: grainColor(rnd, B.silver), a: (B.alpha[0] + rnd() ** 1.6 * (B.alpha[1] - B.alpha[0])) * fade * clear });
    };
    const n = Math.round(viewWidth * B.grains * (mobile ? .8 : 1));
    for (let i = 0; i < n; i++) { const x = rnd() * viewWidth; if (rnd() > patch(x)) continue; const t = profile(x); add(x, (rnd() ** 1.9) * t * (rnd() < .12 ? B.loose : 1)); }
    for (let i = 0; i < B.flocs * (mobile ? .5 : 1); i++) {           // 絮状聚集：小范围内的松散颗粒团
      const cx = rnd() * viewWidth, ch = rnd() ** 1.5 * profile(cx) * .8, k = 5 + Math.floor(rnd() * 9), rad = 3 + rnd() * 6;
      for (let j = 0; j < k; j++) add(cx + (rnd() - .5) * rad * 2.2, Math.max(0, ch + (rnd() - .5) * rad), .8);
    }
    const cv = document.createElement('canvas'); cv.width = Math.ceil(viewWidth * dpr); cv.height = Math.ceil(H * dpr);
    const g = cv.getContext('2d'); g.scale(dpr, dpr);
    // 极淡的悬浮雾层，随厚度起伏；不是白色横带
    const haze = g.createLinearGradient(0, H, 0, H - 30); haze.addColorStop(0, 'rgba(110,146,160,.035)'); haze.addColorStop(1, 'rgba(110,146,160,0)');
    g.fillStyle = haze; g.fillRect(0, H - 30, viewWidth, 30);
    paintGrains(g, grains);
    seabed = { canvas: cv, top: docBottom - H, h: H, profile };
    // Funding 矿物：放在 Funding 左栏标题下方留白的底部；空间不足或手机时隐藏
    mineral = null;
    const label = document.querySelector('#funding .section-label'), heading = label?.querySelector('h2'), funding = document.getElementById('funding');
    if (M.show && !mobile && viewWidth >= M.minWidth && label && heading && funding && mineralImage.naturalWidth) {
      const l = docRect(label, scroll), hd = docRect(heading, scroll), f = docRect(funding, scroll);
      const w = Math.min(Math.max(M.min, viewWidth * M.vw), M.max, l.w - 24), h = w * mineralImage.naturalHeight / mineralImage.naturalWidth;
      const bottom = f.bottom - 14, x = l.x + 6, y = bottom - h;
      if (w >= M.min * .8 && y > hd.bottom + 36) {
        const mc = document.createElement('canvas'); mc.width = Math.ceil(w * dpr); mc.height = Math.ceil(h * dpr);
        const mg = mc.getContext('2d'); mg.scale(dpr, dpr); mg.drawImage(mineralImage, 0, 0, w, h);
        // 轻度压暗融入深水 + 底部更暗（落在环境里），只作用于矿物本身（source-atop），不改变切面与铜金反光的关系
        mg.globalCompositeOperation = 'source-atop';
        mg.fillStyle = `rgba(3,10,16,${M.darken})`; mg.fillRect(0, 0, w, h);
        const shade = mg.createLinearGradient(0, h * .55, 0, h); shade.addColorStop(0, 'rgba(2,7,12,0)'); shade.addColorStop(1, `rgba(2,7,12,${M.baseShade})`);
        mg.fillStyle = shade; mg.fillRect(0, 0, w, h);
        // 局部反光位置：取原图中最亮的受光切面像素（彼此分散）
        const probe = document.createElement('canvas'), pw = 160, ph = Math.round(pw * h / w); probe.width = pw; probe.height = ph;
        const pg = probe.getContext('2d', { willReadFrequently: true }); pg.drawImage(mineralImage, 0, 0, pw, ph);
        const data = pg.getImageData(0, 0, pw, ph).data, cand = [];
        for (let yy = 2; yy < ph * .8; yy++) for (let xx = 2; xx < pw - 2; xx++) { const i = (yy * pw + xx) * 4; if (data[i + 3] > 250) cand.push({ xx, yy, L: .2126 * data[i] + .7152 * data[i + 1] + .0722 * data[i + 2], warm: data[i] > data[i + 2] }); }
        cand.sort((a, b) => b.L - a.L);
        const glints = [];
        for (const c of cand) { if (glints.length >= M.glints) break; if (glints.every(g2 => Math.hypot(g2.xx - c.xx, g2.yy - c.yy) > pw * .12)) glints.push(c); }
        mineral = { canvas: mc, x, y, w, h, glints: glints.map(c => ({ x: x + c.xx / pw * w, y: y + c.yy / ph * h, r: range(rnd, M.glintRadius), warm: c.warm,
          period: range(rnd, M.glintPeriod), phase: rnd() * 6.28 })) };
        // 矿物脚边的少量聚集：覆盖底缘，使其落在沉积里
        // 矿物脚边：沿原图真实的底部轮廓（每列最低的不透明像素）撒少量颗粒，覆盖底缘；中段较厚、两端渐薄
        const contour = [];
        for (let xx = 0; xx < pw; xx++) { let low = -1; for (let yy = ph - 1; yy >= 0; yy--) if (data[(yy * pw + xx) * 4 + 3] > 200) { low = yy; break; } if (low >= 0) contour.push([xx, low]); }
        const left = contour[0][0], right = contour.at(-1)[0];
        const pad = w * .06, LW = w + pad * 2, top = h * .55, LH = h - top + 14;   // 局部画布覆盖矿物下半部
        const local = [];
        for (let i = 0; i < Math.round(w * 1.6); i++) {
          const c = contour[Math.floor(rnd() * contour.length)], u = (c[0] - left) / Math.max(1, right - left);
          const mound = Math.sin(Math.PI * u) ** .7;
          const gx = c[0] / pw * w + (rnd() - .5) * 4, edgeY = c[1] / ph * h;
          const lift = (rnd() ** 1.6) * (2 + 9 * mound) - rnd() * 3;              // 主要盖住底缘上方几 px，少量落在下方
          const a = (.18 + rnd() ** 1.4 * .42) * (.4 + .6 * mound) * (lift < 0 ? 1 + lift / 5 : 1 - lift / 14);
          if (a <= .03) continue;
          local.push({ x: gx + pad, y: edgeY - lift - top, r: .45 + rnd() ** 2.2 * 1.2, sx: .7 + rnd() * .8, rot: rnd() * 3.14, c: grainColor(rnd, B.silver * .6), a });
        }
        for (let i = 0; i < 26; i++) {                                         // 两端外侧零星颗粒，沿地面渐散
          const side = rnd() < .5 ? -1 : 1, d = rnd() ** 1.5 * pad * 1.6, cEnd = side < 0 ? contour[0] : contour.at(-1);
          local.push({ x: cEnd[0] / pw * w + pad + side * d, y: cEnd[1] / ph * h - top + (rnd() - .3) * 3, r: .45 + rnd() * .7, sx: 1, rot: 0, c: grainColor(rnd, 0), a: .12 + rnd() * .2 });
        }
        const lc = document.createElement('canvas'); lc.width = Math.ceil(LW * dpr); lc.height = Math.ceil(LH * dpr);
        const lg = lc.getContext('2d'); lg.scale(dpr, dpr);
        const cy = h - top + 1, contact = lg.createRadialGradient(LW / 2, cy, 0, LW / 2, cy, LW * .5);   // 很淡的扁平接触阴影
        contact.addColorStop(0, 'rgba(1,4,8,.4)'); contact.addColorStop(1, 'rgba(1,4,8,0)');
        lg.save(); lg.translate(0, cy); lg.scale(1, .1); lg.translate(0, -cy); lg.fillStyle = contact; lg.fillRect(0, cy - LW * .5, LW, LW); lg.restore();
        paintGrains(lg, local);
        mineral.local = { canvas: lc, x: x - pad, y: y + top, w: LW, h: LH };
      }
    }
    // 落定颗粒：固定容量；其中少数落在矿物脚边
    settlers = [];
    const cap = mobile ? B.settle.mobile : B.settle.desktop;
    for (let i = 0; i < cap; i++) settlers.push({ seed: rnd() * 1000, period: range(rnd, B.settle.period), phase: rnd(), atMineral: !!mineral && i < 3 });
  }
  const hash01 = n => { const v = Math.sin(n * 127.1 + 311.7) * 43758.5453; return v - Math.floor(v); };
  function drawSeabed(time, top, bottom) {
    if (mineral && mineral.y + mineral.h + 30 > top && mineral.y < bottom) {
      depthCtx.globalAlpha = 1; depthCtx.drawImage(mineral.canvas, mineral.x, mineral.y, mineral.w, mineral.h);
      // 受光切面上的局部反光：极轻、缓慢、彼此不同步；不加光晕或星芒
      depthCtx.globalCompositeOperation = 'lighter';
      for (const g of mineral.glints) {
        const a = DEPTH.mineral.glintAlpha * Math.max(0, Math.sin(time * 6.283 / g.period + g.phase)) ** 3;
        if (a < .004) continue;
        depthCtx.globalAlpha = a;
        const grad = depthCtx.createRadialGradient(g.x, g.y, 0, g.x, g.y, g.r);
        grad.addColorStop(0, g.warm ? 'rgba(232,206,170,1)' : 'rgba(214,232,240,1)'); grad.addColorStop(1, 'rgba(214,232,240,0)');
        depthCtx.fillStyle = grad; depthCtx.fillRect(g.x - g.r, g.y - g.r, g.r * 2, g.r * 2);
      }
      depthCtx.globalCompositeOperation = 'source-over';
      depthCtx.globalAlpha = 1; depthCtx.drawImage(mineral.local.canvas, mineral.local.x, mineral.local.y, mineral.local.w, mineral.local.h);
    }
    if (!seabed || seabed.top - 200 > bottom) return;
    depthCtx.globalAlpha = 1; depthCtx.drawImage(seabed.canvas, 0, seabed.top, viewWidth, seabed.h);
    // 少量海雪落定：减速落下 → 停留片刻（少数轻微侧滑）→ 缓慢淡出；每个循环换位置，总数固定，不会堆高
    const B = DEPTH.seabed;
    for (const p of settlers) {
      const cycle = Math.floor((time + p.phase * p.period) / p.period), t = ((time + p.phase * p.period) % p.period) / p.period;
      const r1 = hash01(p.seed + cycle), r2 = hash01(p.seed * 1.7 + cycle), r3 = hash01(p.seed * 2.3 + cycle);
      let x, rest;
      if (p.atMineral && mineral) { x = mineral.x + mineral.w * (.12 + r1 * .76); rest = mineral.y + mineral.h - 2 - r2 * 4; }
      else { x = r1 * viewWidth; rest = docBottom - seabed.profile(x) * (.35 + r2 * .7); }
      const from = rest - (B.settle.dropFrom[0] + r3 * (B.settle.dropFrom[1] - B.settle.dropFrom[0]));
      let y, alpha, slide = 0;
      if (t < .45) { const k = t / .45; y = from + (rest - from) * (1 - (1 - k) ** 2.4); alpha = smooth(k / .2); }   // 减速落下
      else if (t < .8) { y = rest; alpha = 1; if (r3 > .7) slide = (t - .45) / .35 * (r2 - .5) * 10; }              // 停留，少数侧滑
      else { y = rest; alpha = 1 - (t - .8) / .2; slide = r3 > .7 ? (r2 - .5) * 10 : 0; }                           // 淡出
      if (y < top - 10 || y > bottom + 10) continue;
      depthCtx.globalAlpha = alpha * (.32 + r2 * .3);
      const span = (1 + r1 * 1.3) * 2.6;
      depthCtx.drawImage(snowSprites[r1 < .3 ? 1 : 0], x + slide - span / 2, y - span / 2, span, span);
    }
  }
  // 滚动时只重绘一帧，使固定画布与正文同步；暂停时保持静止画面。
  function queueDepth() {
    if (depthVisible && !depthQueued) depthQueued = requestAnimationFrame(() => { depthQueued = 0; drawDepth(elapsed); });
  }
  function resizeEnvironment() {
    if (!ctx) return;
    width = page.clientWidth; height = page.clientHeight;
    const dpr = Math.min(devicePixelRatio || 1, width < 700 ? 1 : 1.5);
    canvas.width = Math.round(width * dpr); canvas.height = Math.round(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    seed = 84321; particles = [];
    const mobile = width < 700, scale = width / 1586;
    const planeHeight = mobile ? 820 : height;
    const count = mobile ? 150 : 480;
    for (let i = 0; i < count; i++) {
      const left = i > count * .80;
      const q = random();
      const y = left ? .47 + random() * .49 : q * .48;
      // 右上→中下的松散斜带；分团，不均匀铺满整页。
      const center = left ? .13 + .07 * Math.sin(y * 12) : .79 - y * .72 + .035 * Math.sin(y * 27);
      const spread = left ? .11 : .13;
      const x = center + (random() + random() + random() - 1.5) * spread;
      const bubble = i % 20 === 0 || (left && i % 31 === 0);
      const size = bubble ? 1.6 + random() * 4.9 : .5 + random() ** 2 * 1.6;
      particles.push({ x: x * width, y: y * planeHeight, baseY: y * planeHeight,
        size: size * Math.max(.7, scale), alpha: (bubble ? .50 : .20) + random() * (bubble ? .40 : .45),
        phase: random() * Math.PI * 2, speed: .8 + random() * 2.6, bubble,
        sprite: sprites[(bubble ? 4 : 0) + Math.floor(random() * 4)], left, planeHeight });
    }
    updateExclusions(); resizeCard(); drawEnvironment(elapsed); layoutDepth();
  }
  function updateExclusions() {
    const bounds = page.getBoundingClientRect(); exclusions = [];
    // 使用真实文字行的范围，不用占满整行的标题元素边界。
    page.querySelectorAll('.atlas-intro p, h1, .atlas-brand, .atlas-research h2').forEach(element => {
      const range = document.createRange(); range.selectNodeContents(element);
      for (const r of range.getClientRects()) exclusions.push({ x: r.left - bounds.left, y: r.top - bounds.top, w: r.width, h: r.height });
    });
    page.querySelectorAll('.atlas-card').forEach(element => {
      const r = element.getBoundingClientRect(); exclusions.push({ x: r.left - bounds.left, y: r.top - bounds.top, w: r.width, h: r.height });
    });
  }
  function clearOfText(x, y, list = exclusions) {
    let visibility = 1;
    for (const r of list) {
      const distance = Math.hypot(Math.max(r.x - x, 0, x - r.x - r.w), Math.max(r.y - y, 0, y - r.y - r.h));
      visibility = Math.min(visibility, smooth((distance - 9) / 24));
      if (!visibility) break;
    }
    return visibility;
  }
  function drawEnvironment(time) {
    if (!ctx) return;
    ctx.clearRect(0, 0, width, height);
    for (const p of particles) {
      const speed = p.speed * (p.bubble ? MOTION.bubbleSpeed : MOTION.particleSpeed);
      const top = p.left ? p.planeHeight * .45 : -24;
      const bottom = p.left ? p.planeHeight * .99 : p.planeHeight * .50;
      const travel = bottom - top;
      const y = top + ((p.baseY - top - time * speed) % travel + travel) % travel;
      const x = p.x + Math.sin(time * .17 + p.phase) * MOTION.drift
        + (p.left ? 0 : (p.baseY - y) * .72 * width / p.planeHeight);
      // 离开/重入边界均渐隐，补充气泡时不会突然出现。
      const edgeFade = smooth((y - top) / 22) * smooth((bottom - y) / 28);
      const shimmer = .87 + .13 * Math.sin(time * (.18 + p.speed * .04) + p.phase);
      const alpha = p.alpha * clearOfText(x, y) * edgeFade * shimmer;
      if (alpha < .005) continue;
      ctx.globalAlpha = alpha;
      const span = p.size * (p.bubble ? 3 : 2.4);
      ctx.drawImage(p.sprite, x - span / 2, y - span / 2, span, span);
    }
    ctx.globalAlpha = 1;
    // 伞部作为整张透明图片的支点；各方向使用不同长周期，未模拟独立触须。水母关闭时跳过这部分计算。
    if (MOTION.showJellyfish) {
      const x = Math.sin(time * MOTION.jellyXSpeed) * MOTION.jellyX;
      const y = Math.sin(time * MOTION.jellyYSpeed) * MOTION.jellyY;
      const rotation = Math.sin(time * MOTION.jellyTiltSpeed) * MOTION.jellyRotation;
      const mobileScale=width<700 ? .5 : 1;
      jellyfish.style.setProperty('--float-x',`${(x*mobileScale).toFixed(3)}px`);
      jellyfish.style.setProperty('--float-y',`${(y*mobileScale).toFixed(3)}px`);
      jellyfish.style.setProperty('--float-angle',`${rotation.toFixed(3)}deg`);
      jellyfish.style.transform='translate(var(--float-x), var(--float-y)) rotate(var(--float-angle))';
      // 仅跟随光束的慢相位作约 2% 的响应，不增加独立闪烁或外发光。
      jellyfish.style.opacity = ((width < 700 ? MOTION.jellyMobileOpacity : MOTION.jellyOpacity) *
        (1 + .02 * Math.sin(time * MOTION.beamSpeed * .43))).toFixed(4);
    }
    for (const contour of driftingContours) {
      let n=0;
      contour.path.setAttribute('d',contour.original.replace(/-?\d+(?:\.\d+)?/g, number => {
        const position=n++ / (contour.count-1);
        const local=Math.sin(Math.PI*position)**4; // 两端固定，仅中段控制点微调
        const offset=(Math.sin(time*MOTION.contourSpeed+contour.phase)-Math.sin(contour.phase))*MOTION.contourAmount*local;
        return (Number(number)+offset*(n%2 ? 1 : .5)).toFixed(3);
      }));
    }
  }
  function stopLoop() { cancelAnimationFrame(frame); frame = 0; last = 0; }
  function syncMotion() {
    stopLoop();
    const visible = heroVisible || depthVisible;
    page.dataset.motionState = paused ? 'paused' : document.hidden || !visible ? 'offscreen' : 'running';
    if (paused) hideCards();
    if (!paused && !document.hidden && visible && ctx) frame = requestAnimationFrame(tick);
  }
  function tick(now) {
    frame = 0;
    if (paused || document.hidden || !(heroVisible || depthVisible)) return;
    if (!last) last = now;
    const delta = (now - last) / 1000;
    if (delta >= 1 / (width < 700 ? MOTION.mobileFPS : MOTION.desktopFPS)) {
      elapsed += Math.min(delta, .25); last = now;
      if (heroVisible) { drawEnvironment(elapsed); drawCard(delta); }
      if (depthVisible) { drawDepth(elapsed); window.SALTPeopleGraph?.draw(elapsed); }
    }
    frame = requestAnimationFrame(tick);
  }
  if (ctx) {
    // 动画仅绑定首屏；离开视口停止同一个 rAF，正文长度不改变背景尺寸。
    new IntersectionObserver(entries => {
      heroVisible = entries[0].isIntersecting; syncMotion();
    }, {threshold:0}).observe(page);
    new ResizeObserver(resizeEnvironment).observe(page);
    if (depthCtx) {
      // 下方区域与首屏共用同一个 rAF：任一区域可见时运行，均不可见时停止。
      const seen = new Set();
      const depthObserver = new IntersectionObserver(entries => {
        entries.forEach(entry => entry.isIntersecting ? seen.add(entry.target) : seen.delete(entry.target));
        depthVisible = seen.size > 0; drawDepth(elapsed); syncMotion();
      }, { threshold: 0 });
      depthObserver.observe(reading); if (footer) depthObserver.observe(footer);
      new ResizeObserver(layoutDepth).observe(reading);
      window.addEventListener('scroll', queueDepth, { passive: true });
      window.addEventListener('resize', () => { resizeDepthCanvas(); drawDepth(elapsed); });
    }
    document.fonts.ready.then(resizeEnvironment);
    // 环境动画始终开启，不提供页面开关；仅在系统减少动态效果或详情层打开时暂停。
    const updatePaused = () => {
      paused = reduceMotion.matches || detailOpen;
      syncVideos(); syncMotion();
    };
    reduceMotion.addEventListener('change', updatePaused);
    document.addEventListener('salt:detail', event => { detailOpen = event.detail.open; updatePaused(); });
    updatePaused();
    document.addEventListener('visibilitychange', () => { syncVideos(); syncMotion(); });
    window.addEventListener('pagehide', () => { cards.forEach(c => c.video.pause()); stopLoop(); });
    window.addEventListener('pageshow', () => { syncVideos(); syncMotion(); });
    syncMotion();
  }
})();
(() => {
  'use strict';
  // 整页连续下潜：把首屏底边与各栏目在文档中的实际位置（px）写入 body 的 --d-*，供背景渐变与光场定位。
  const body = document.body, page = document.querySelector('.atlas-page');
  const anchors = [['--d-people', '#people'], ['--d-pubs', '#publications'], ['--d-funding', '#funding']];
  const top = el => `${Math.round(el.getBoundingClientRect().top + window.scrollY)}px`;
  // 首屏水下丁达尔光：一整束光从右上方同一个光源、同一个角度射入（.hero-beams 定位在光源处并整体旋转）。
  // 只有外层柔光和同一角度的亮核，不再分出细光条。光源处叠一层缓慢流动的焦散纹理（纹理用代码生成一次）。
  const BEAMS = [ // [偏角 deg, 底部宽 px, 强度, 周期 s, 模糊 px, 长度 px]；第一项为整束外轮廓，第二项为亮核
    [0, 1320, .5, 16, 52, 1800],
    [0, 520, .72, 13, 20, 1700] ];
  const beams = document.querySelector('.hero-beams');
  if (beams && !beams.children.length) {
    beams.append(...BEAMS.map(([o, w, k, d, bl, len], i) => {
      const el = document.createElement('span'); el.className = i === 0 ? 'hero-beam hero-beam-body' : 'hero-beam';
      el.style.cssText = `width:${w}px;height:${len}px;margin-left:${-w / 2}px;--o:${o}deg;--k:${k};--d:${d}s;--blur:${bl}px;--delay:${(-Math.random() * d).toFixed(2)}s`;
      return el;
    }));
    const glow = document.createElement('span'); glow.className = 'hero-beam-source'; beams.append(glow);   // 光源处的辉光
  }
  const caustics = document.querySelector('.hero-caustics');
  if (caustics) {
    // 可平铺的焦散纹理：周期性 Voronoi 的 F2−F1 距离，细亮网线（256px，一次性生成）
    const N = 256, pts = [], c = document.createElement('canvas'); c.width = c.height = N;
    let sd = 4242; const rnd = () => (sd = (sd * 1664525 + 1013904223) >>> 0) / 4294967296;
    for (let i = 0; i < 18; i++) pts.push([rnd() * N, rnd() * N]);
    const g = c.getContext('2d'), img = g.createImageData(N, N);
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
      let f1 = 1e9, f2 = 1e9;
      for (const [px, py] of pts) for (let ox = -N; ox <= N; ox += N) for (let oy = -N; oy <= N; oy += N) {
        const d = Math.hypot(x - px - ox, y - py - oy); if (d < f1) { f2 = f1; f1 = d; } else if (d < f2) f2 = d; }
      const v = Math.max(0, 1 - (f2 - f1) / 9) ** 2.2, i = (y * N + x) * 4;
      img.data[i] = 205; img.data[i + 1] = 242; img.data[i + 2] = 244; img.data[i + 3] = Math.round(v * 255);
    }
    g.putImageData(img, 0, 0);
    caustics.style.setProperty('--caustic', `url(${c.toDataURL()})`);
  }
  function update() {
    if (page) body.style.setProperty('--d-about', `${Math.round(page.getBoundingClientRect().bottom + window.scrollY)}px`);
    for (const [name, selector] of anchors) { const el = document.querySelector(selector); if (el) body.style.setProperty(name, top(el)); }
  }
  update();
  new ResizeObserver(update).observe(document.querySelector('.home-reading') || body);
  window.addEventListener('load', update);
  window.addEventListener('resize', update);
  document.fonts?.ready.then(update);
})();
