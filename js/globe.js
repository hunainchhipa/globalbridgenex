/* The 3D globe. It follows whichever .spot is nearest the middle of the screen, and its mode changes with data-m */
try {
  const T = THREE,
    cv = document.getElementById('gl'),
    calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
  const R = new T.WebGLRenderer({ canvas: cv, alpha: true, antialias: true });
  R.setPixelRatio(Math.min(devicePixelRatio, 1.75));
  const scene = new T.Scene(),
    cam = new T.PerspectiveCamera(16, 1, 10, 20000),
    root = new T.Group(),
    ball = new T.Group();
  scene.add(root);
  root.add(ball);
  let W = 0,
    H = 0;
  const size = () => {
    W = cv.clientWidth || innerWidth;
    H = cv.clientHeight || innerHeight;
    R.setSize(W, H, false);
    cam.aspect = W / H;
    cam.position.z = H / 2 / Math.tan((cam.fov * Math.PI) / 360);
    cam.updateProjectionMatrix();
  };
  size();
  addEventListener('resize', size);
  const col = (h) => new T.Color(h),
    V = (la, lo, r = 1) => {
      la *= Math.PI / 180;
      lo *= Math.PI / 180;
      return new T.Vector3(
        Math.cos(la) * Math.sin(lo) * r,
        Math.sin(la) * r,
        Math.cos(la) * Math.cos(lo) * r
      );
    };
  // Continents: simplified hand-drawn outlines, longitude then latitude
  const LAND = [
    '-168,66,-156,71,-141,70,-128,70,-115,68,-108,68,-95,72,-85,69,-82,67,-87,64,-94,61,-94,58,-88,57,-82,55,-82,52,-79,52,-79,55,-77,57,-78,62,-72,62,-69,59,-65,60,-61,56,-56,53,-58,51,-65,50,-64,48,-60,46,-66,44,-70,43,-70,41,-74,40,-76,37,-76,35,-81,32,-80,27,-81,25,-83,29,-85,30,-90,29,-94,29.5,-97,27,-98,22,-96,19,-91,18.5,-90,21,-87,21,-88,16,-83,15,-83,10,-79,9,-77,8,-80,7.5,-84,9,-88,13,-94,16,-102,18,-106,21,-109,26,-113,31,-114.5,31,-110,23,-113,26,-117,33,-121,35,-124,40,-124,47,-128,51,-134,57,-140,60,-148,60,-152,59,-158,56,-163,55,-157,59,-162,60,-166,62,-161,64',
    '-73,78,-60,82,-35,83.5,-20,80,-20,74,-25,70,-40,65,-43,60,-49,61,-53,67,-55,70,-60,76',
    '-80,73,-72,71,-62,66,-66,62,-73,65,-78,70,-88,73',
    '-90,77,-75,79,-62,82,-75,83,-92,81',
    '-117,70,-105,69,-102,72,-110,73,-118,72',
    '-84,22,-80,23,-74,20,-78,20',
    '-74,18,-72,20,-68,18.5',
    '-77,8,-72,12,-62,10.5,-52,5,-50,0,-44,-2.5,-37,-5,-35,-8,-39,-13,-39,-18,-42,-23,-48,-26,-49,-29,-53,-33,-58,-34.5,-57,-38,-62,-39,-65,-42,-66,-46,-69,-50,-68,-53,-72,-54,-75,-50,-74,-42,-73,-37,-71,-30,-70,-18,-76,-14,-81,-6,-80,-2,-80,1,-77,4',
    '-6,35.5,10,37,11,33.5,20,31,22,33,32,31,35,27.5,37,21,39,16,43,11.5,51,12,48,5,42,-1,39,-6,40.5,-11,40,-16,35,-20,35,-24,32,-28,27,-33.5,19,-34.5,17,-29,14,-22,12,-15,13.5,-9,9,-1,9,4,4,6.5,-4,5,-8,4.5,-13,8,-17,14.5,-16,21,-13,27.5,-9,32',
    '49,-12,50,-16,47,-25,44,-24,44,-17',
    '-9,37,-9,43,-1.5,43.5,-1.5,46,-4.5,48.5,2,51,8,54,8,57,10.5,57.5,11,54,19,54.5,21,57,24,59,30,60,22,60,22,63,25,65,22,66,17,61,19,60,16,56.5,13,55.5,11,59,5,59,5,62,14,68,25,71,31,70,41,67,33,66.5,38,64,44,66,44,68.5,54,68.5,60,69,68,68,68,72,73,73,80,73,88,75,104,77.5,113,74,130,71,140,72.5,160,70,180,69,180,65,178,62.5,170,60,163,59,162,55,157,51,156,57,163,61,155,59.5,142,59,135,54.5,141,52,140,48,135,43.5,130,42,128,39,129.5,36,126,34.5,126,38,122,40,118,39,122,37,119,35,122,31,120,26,114,22,108,21.5,106,18,109,13,105,9,100,13,100,9,104,2,101,3,98,9,98,16,94,16,91,22.5,87,21,80,15,80,11,77.5,8,73,16,72.5,21,69,22,66,25,57,26,56,27,51,28,48,30,50,27,51,25,56,26,59,22.5,55,17,45,13,43,13,39,21,35,28,35,32,36,36.5,30,36,27,37.5,26,40,29,41,35,42,41,41.5,38,45,39,47,34,46,31,46.5,28,43,28,41,24,40.5,24,38,22,36.5,19.5,41,13.5,45.5,12.5,44,18,40,16,38,12,42,8,44,3,43,0,39,-2,37,-5,36',
    '-5,50,1,51,0,53.5,-2,56,-2,57.5,-5,58.5,-6,56,-3,54,-5,52',
    '-10,52,-6,52,-6,55,-9,54.5',
    '-24,65.5,-14,65,-19,63.3',
    '52,71,56,71,68,77,60,76',
    '130,31,132,34,136,33.5,141,35.5,142,39.5,145,43.5,142,45.5,140,42,140,38,136,36,130,34',
    '142,46,144,49,143,54,142,53',
    '120,23,121,25,122,25,121,22',
    '120,18,122,18,124,13,126,7,122,7,122,11,120,14',
    '80,6,82,7,80,9.5',
    '95,5.5,98,4,106,-3,105.5,-6,101,-2',
    '105,-6.5,114,-7,115,-8.5,106,-7.7',
    '109,1,117,7,119,5,117,0,116,-4,110,-3',
    '119,-5,120,1,125,1.5,121,-1,123,-5,121,-3',
    '131,-1,141,-2.5,147,-6,151,-10,143,-9,138,-8,133,-4',
    '114,-22,122,-18,129,-15,136,-12,136,-15,140,-17.5,142,-11,146,-19,153,-26,153,-31,150,-37.5,144,-38.5,138,-35,135,-34.5,131,-31.5,124,-33,115,-34.5',
    '145,-41,148,-41,147,-43.5',
    '173,-35,178,-38,175,-41.5,173,-39',
    '172,-41,174,-42,169,-46.5,167,-45.5',
  ].map((s) => {
    const a = s.split(',').map(Number),
      p = [];
    for (let i = 0; i < a.length; i += 2) p.push([a[i], a[i + 1]]);
    return p;
  });
  const SEA = [
    [47, 45],
    [53, 46],
    [54, 41],
    [54, 37],
    [49, 37.5],
    [50, 41],
  ];
  const inside = (p, x, y) => {
    let c = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++)
      if (
        p[i][1] > y !== p[j][1] > y &&
        x < ((p[j][0] - p[i][0]) * (y - p[i][1])) / (p[j][1] - p[i][1]) + p[i][0]
      )
        c = !c;
    return c;
  };
  const land = [];
  for (let la = -84; la < 84; la += 1.45) {
    const n = Math.round(248 * Math.cos((la * Math.PI) / 180));
    for (let i = 0; i < n; i++) {
      const lo = -180 + (360 * i) / n;
      if (la < -73 || (LAND.some((p) => inside(p, lo, la)) && !inside(SEA, lo, la))) land.push([la, lo]);
    }
  }

  const u = { t: { value: 0 } },
    w = { arcs: 0, bars: 0, fly: 0, wave: 0, orbit: 0, net: 0, bridge: 0 },
    U = {};
  for (const k in w) U[k] = { value: 0 };
  const add = { transparent: true, depthWrite: false, blending: T.AdditiveBlending };
  // Shader glows carry their own alpha, so the page shows through where they are dark
  const glow = {
      transparent: true,
      depthWrite: false,
      blending: T.CustomBlending,
      blendSrc: T.OneFactor,
      blendDst: T.OneMinusSrcAlphaFactor,
    },
    fs = (head, main) =>
      `${head}void main(){vec3 o;${main}o=clamp(o,0.,1.);gl_FragColor=vec4(o,max(o.r,max(o.g,o.b)));}`;
  // Body, lit by a dawn from below
  ball.add(
    new T.Mesh(
      new T.SphereGeometry(0.992, 64, 48),
      new T.ShaderMaterial({
        vertexShader:
          'varying vec3 n;void main(){n=normalize(normalMatrix*normal);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
        fragmentShader:
          'varying vec3 n;void main(){float f=1.-n.z;float d=clamp(-n.y*.75+.32+n.x*.12,0.,1.);vec3 c=mix(vec3(.045,.04,.085),vec3(.80,.22,.25),d*d*.85);c+=vec3(1.,.55,.42)*pow(f,3.)*(.25+d);c+=vec3(.47,.9,.88)*pow(f,4.)*clamp(n.y,0.,1.)*.75;gl_FragColor=vec4(c,1.);}',
      })
    )
  );
  root.add(
    new T.Mesh(
      new T.SphereGeometry(1.2, 64, 48),
      new T.ShaderMaterial({
        ...glow,
        side: T.BackSide,
        vertexShader:
          'varying vec3 n;void main(){n=normalize(normalMatrix*normal);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
        fragmentShader: fs(
          'varying vec3 n;',
          'float a=pow(clamp(-n.z*1.55,0.,1.),4.5);o=mix(vec3(1.,.42,.33),vec3(.45,.75,.85),clamp(.5+n.y*.0+(-n.y)*-.6,0.,1.))*a*.8;'
        ),
      })
    )
  );
  // Land dots
  {
    const g = new T.BufferGeometry(),
      p = [],
      s = [];
    land.forEach(([a, o]) => {
      const v = V(a, o);
      p.push(v.x, v.y, v.z);
      s.push(Math.random());
    });
    g.setAttribute('position', new T.Float32BufferAttribute(p, 3));
    g.setAttribute('s', new T.Float32BufferAttribute(s, 1));
    ball.add(
      new T.Points(
        g,
        new T.ShaderMaterial({
          ...glow,
          uniforms: { t: u.t, w: U.wave, px: (u.px = { value: 3 }) },
          vertexShader:
            'attribute float s;uniform float t,w,px;varying vec3 c;void main(){float v=sin(position.x*7.+position.y*5.+t*1.7)*.5+.5;vec3 p=position*(1.+w*.13*v*v);vec4 m=modelViewMatrix*vec4(p,1.);gl_Position=projectionMatrix*m;gl_PointSize=px*(1.+w*v*.7);vec3 k=v<.33?vec3(1.,.42,.33):v<.66?vec3(1.,.56,.75):vec3(1.,.82,.4);c=mix(vec3(1.,.86,.78)*(.55+.45*sin(s*40.+t*(1.+s))*.5+.2),k,w);}',
          fragmentShader: fs(
            'varying vec3 c;',
            'float d=length(gl_PointCoord-.5);if(d>.5)discard;o=c*smoothstep(.5,.3,d);'
          ),
        })
      )
    );
  }
  // Light routes between regions
  const hubs = [
    [19, 73],
    [51, 0],
    [25, 55],
    [-1, 37],
    [1, 104],
    [40, -74],
    [-23, -46],
    [35, 139],
    [-26, 28],
    [30, 31],
    [-33, 151],
    [19, -99],
  ];
  const flow = (curve, c, r, seed, k, n = 90) =>
    new T.Mesh(
      new T.TubeGeometry(curve, n, r, 6),
      new T.ShaderMaterial({
        ...glow,
        uniforms: { t: u.t, w: U[k], c: { value: col(c) }, s: { value: seed } },
        vertexShader:
          'varying float x;void main(){x=uv.x;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
        fragmentShader: fs(
          'uniform float t,w,s;uniform vec3 c;varying float x;',
          'float p=fract(x-t*.22+s);o=c*(.3+1.5*smoothstep(.72,1.,p))*w;'
        ),
      })
    );
  const arc = (a, b) => {
    const A = V(...a),
      B = V(...b),
      d = A.angleTo(B),
      m = A.clone().add(B).normalize(),
      h = 1 + d * 0.42;
    return new T.CubicBezierCurve3(
      A,
      A.clone().lerp(m, 0.45).normalize().multiplyScalar(h),
      B.clone().lerp(m, 0.45).normalize().multiplyScalar(h),
      B
    );
  };
  [
    [0, 1],
    [0, 2],
    [0, 4],
    [2, 1],
    [2, 3],
    [1, 5],
    [5, 6],
    [4, 7],
    [3, 8],
    [9, 1],
    [0, 3],
    [4, 10],
    [7, 5],
    [8, 6],
    [11, 5],
    [2, 7],
  ].forEach(([a, b], i) =>
    ball.add(flow(arc(hubs[a], hubs[b]), i % 3 ? '#79e6e0' : '#ffb199', 0.0055, i * 0.37, 'arcs'))
  );
  // Investment: towers of light
  {
    const m = new T.InstancedMesh(
        new T.BoxGeometry(0.022, 0.022, 1).translate(0, 0, 0.5),
        new T.ShaderMaterial({
          ...glow,
          uniforms: { w: U.bars, t: u.t },
          vertexShader:
            'uniform float w,t;varying float z;void main(){z=position.z;vec4 q=instanceMatrix*vec4(position.xy,position.z*w*(.85+.15*sin(t*1.5+instanceMatrix[3].x*20.)),1.);gl_Position=projectionMatrix*modelViewMatrix*q;}',
          fragmentShader: fs(
            'uniform float w;varying float z;',
            'o=mix(vec3(1.,.42,.33),vec3(1.,.87,.5),z)*(.35+z)*w;'
          ),
        }),
        110
      ),
      o = new T.Object3D();
    for (let i = 0; i < 110; i++) {
      const [a, b] = land[Math.floor((i * 7919 + 311) % land.length)],
        v = a < -60 ? V(20, 78 + (i % 9)) : V(a, b);
      o.position.copy(v);
      o.lookAt(v.clone().multiplyScalar(2));
      o.scale.set(1, 1, 0.08 + 0.38 * (((i * 37) % 100) / 100) ** 2);
      o.updateMatrix();
      m.setMatrixAt(i, o.matrix);
    }
    m.frustumCulled = false;
    ball.add(m);
  }
  // Tourism: beacons and aircraft
  {
    const m = new T.InstancedMesh(
        new T.PlaneGeometry(0.24, 0.24),
        new T.ShaderMaterial({
          ...glow,
          side: T.DoubleSide,
          uniforms: { w: U.fly, t: u.t },
          vertexShader:
            'varying vec2 v;varying float s;void main(){v=uv-.5;s=instanceMatrix[3].x*9.;gl_Position=projectionMatrix*modelViewMatrix*instanceMatrix*vec4(position,1.);}',
          fragmentShader: fs(
            'uniform float w,t;varying vec2 v;varying float s;',
            'float d=length(v)*2.,p=fract(t*.45+s);float a=smoothstep(.09,.0,abs(d-p))*(1.-p)+smoothstep(.16,.1,d);o=vec3(1.,.62,.46)*a*w;'
          ),
        }),
        18
      ),
      o = new T.Object3D();
    [
      [27, 78],
      [30, 31],
      [48, 2],
      [41, 12],
      [36, 138],
      [-13, -72],
      [14, 100],
      [-34, 18],
      [21, -88],
      [37, 23],
      [-8, 115],
      [25, 55],
      [-22, -43],
      [64, -19],
      [36, -112],
      [-2, 35],
      [13, 104],
      [-25, 131],
    ].forEach((h, i) => {
      const v = V(h[0], h[1], 1.012);
      o.position.copy(v);
      o.lookAt(v.clone().multiplyScalar(2));
      o.updateMatrix();
      m.setMatrixAt(i, o.matrix);
    });
    ball.add(m);
  }
  const sh = new T.Shape(
    [
      [0, 0.09],
      [0.014, 0.03],
      [0.085, -0.022],
      [0.085, -0.04],
      [0.013, -0.018],
      [0.01, -0.06],
      [0.034, -0.08],
      [0.034, -0.09],
      [0, -0.082],
      [-0.034, -0.09],
      [-0.034, -0.08],
      [-0.01, -0.06],
      [-0.013, -0.018],
      [-0.085, -0.04],
      [-0.085, -0.022],
      [-0.014, 0.03],
    ].map((p) => new T.Vector2(...p))
  );
  const planes = [0, 1, 2, 3].map((i) => {
    const g = new T.Group(),
      q = new T.Group(),
      m = new T.Mesh(
        new T.ShapeGeometry(sh),
        new T.MeshBasicMaterial({ color: '#fff', side: T.DoubleSide, transparent: true })
      );
    q.add(m);
    m.position.z = 1.16;
    m.scale.setScalar(1.25);
    g.add(q);
    g.rotation.set(0.3 + i * 0.8, i * 1.4, 0.5 * i);
    const c = new T.EllipseCurve(0, 0, 1.16, 1.16);
    const pts = c.getPoints(120).map((p) => new T.Vector3(0, p.x, p.y));
    const l = new T.Line(
      new T.BufferGeometry().setFromPoints(pts),
      new T.LineBasicMaterial({ color: '#ff9a76', ...add })
    );
    g.add(l);
    ball.add(g);
    return { q, m, l, i };
  });
  // Sports: running lanes round the world
  const lanes = new T.Group(),
    laneM = [];
  root.add(lanes);
  lanes.rotation.set(1.18, 0.32, 0);
  [1.2, 1.29, 1.38, 1.47].forEach((r, i) => {
    const m = new T.MeshBasicMaterial({ color: '#86e3a4', ...add });
    laneM.push(m);
    lanes.add(new T.Mesh(new T.TorusGeometry(r, 0.004, 6, 160), m));
    const b = new T.MeshBasicMaterial({
        color: ['#fff', '#ffd166', '#79e6e0', '#ff8f7d'][i],
        transparent: true,
      }),
      s = new T.Mesh(new T.SphereGeometry(0.034, 20, 14), b);
    s.userData = { r: r + 0.045, v: 0.75 - 0.08 * i, o: i * 1.3 };
    laneM.push(b);
    if (i < 3) lanes.add(s);
  });
  // Youth: a network that surrounds the globe
  const net = new T.Group();
  root.add(net);
  const netM = [
    new T.PointsMaterial({ color: '#cfe0ff', size: 9, sizeAttenuation: false, ...add }),
    new T.LineBasicMaterial({ color: '#9cc0ff', ...add }),
  ];
  {
    const N = [];
    for (let i = 0; i < 80; i++) {
      const y = 1 - (2 * (i + 0.5)) / 80,
        a = i * 2.39996,
        r = Math.sqrt(1 - y * y),
        k = 1.18 + 0.24 * (((i * 53) % 100) / 100);
      N.push(new T.Vector3(r * Math.cos(a) * k, y * k, r * Math.sin(a) * k));
    }
    const L = [];
    N.forEach((a, i) =>
      N.map((b, j) => [a.distanceTo(b), j])
        .sort((x, y) => x[0] - y[0])
        .slice(1, 4)
        .forEach(([, j]) => {
          if (j > i) L.push(a, N[j]);
        })
    );
    const dot = document.createElement('canvas');
    dot.width = dot.height = 32;
    const x = dot.getContext('2d');
    x.fillStyle = '#fff';
    x.beginPath();
    x.arc(16, 16, 14, 0, 7);
    x.fill();
    netM[0].map = new T.CanvasTexture(dot);
    net.add(
      new T.Points(new T.BufferGeometry().setFromPoints(N), netM[0]),
      new T.LineSegments(new T.BufferGeometry().setFromPoints(L), netM[1])
    );
  }
  // The bridge of light
  const bridge = new T.Group();
  root.add(bridge);
  const BX = 2.45,
    BY = 1.16,
    by = (x) => BY * (1 - (x / BX) ** 2),
    cu = new T.CatmullRomCurve3(
      [...Array(41)].map((_, i) => {
        const x = -BX + (BX * i) / 20;
        return new T.Vector3(x, by(x), 0);
      })
    );
  bridge.add(
    flow(cu, '#ffb199', 0.011, 0, 'bridge', 160),
    flow(
      new T.LineCurve3(new T.Vector3(-2.9, 0, 0), new T.Vector3(2.9, 0, 0)),
      '#79e6e0',
      0.009,
      0.4,
      'bridge',
      40
    )
  );
  const hang = new T.LineBasicMaterial({ color: '#ffc3a1', ...add });
  {
    const L = [];
    for (let i = -15; i <= 15; i++) {
      const x = i * 0.155;
      L.push(new T.Vector3(x, 0, 0), new T.Vector3(x, by(x), 0));
    }
    bridge.add(new T.LineSegments(new T.BufferGeometry().setFromPoints(L), hang));
  }
  // Stars
  const stars = new T.Points(
    new T.BufferGeometry().setAttribute(
      'position',
      new T.Float32BufferAttribute(
        [...Array(420)].flatMap(() => [(Math.random() - 0.5) * 4200, (Math.random() - 0.35) * 2200, -1500]),
        3
      )
    ),
    new T.PointsMaterial({
      color: '#fff',
      size: 1.6,
      sizeAttenuation: false,
      transparent: true,
      opacity: 0.55,
    })
  );
  scene.add(stars);

  let cur = null,
    off = { x: 0, y: 0, r: 0 },
    pos = { x: W / 2, y: H, r: 100 },
    mx = 0,
    my = 0,
    sx = 0,
    sy = 0,
    last = 0,
    spin = 0,
    shown = false;
  addEventListener('pointermove', (e) => {
    if (e.pointerType === 'mouse') {
      mx = e.clientX / W - 0.5;
      my = e.clientY / H - 0.5;
    }
  });
  const near = (l, m) => {
    let b = null,
      d = 1e9;
    for (const e of l) {
      const r = e.getBoundingClientRect();
      if (!r.width) continue;
      const q = Math.abs(r.top + r.height / 2 - H * m);
      if (q < d) {
        d = q;
        b = e;
      }
    }
    return b;
  };
  const spots = [...document.querySelectorAll('.spot')],
    cards = [...document.querySelectorAll('.track [data-m]')];
  const frame = (ms) => {
    requestAnimationFrame(frame);
    const dt = Math.min(0.05, (ms - last) / 1000 || 0.016);
    last = ms;
    // Phones can resize the canvas without a resize event
    if (cv.clientWidth !== W || cv.clientHeight !== H) size();
    const s = near(spots, 0.5);
    if (!s) {
      if (shown) {
        R.clear();
        shown = false;
      }
      cur = null;
      return;
    }
    const b = s.getBoundingClientRect(),
      q = { x: b.left + b.width / 2, y: b.top + b.height / 2, r: b.width / 2 };
    if (s !== cur) {
      if (cur) off = { x: pos.x - q.x, y: pos.y - q.y, r: pos.r - q.r };
      else off = { x: 0, y: H * 0.35, r: -q.r * 0.3 };
      if (calm) off = { x: 0, y: 0, r: 0 };
      cur = s;
    }
    const k = Math.exp(-dt * 3.4);
    off.x *= k;
    off.y *= k;
    off.r *= k;
    pos = { x: q.x + off.x, y: q.y + off.y, r: Math.max(10, q.r + off.r) };
    const m = s.dataset.m || near(cards, 0.52)?.dataset.m || 'arcs',
      e = calm ? 1 : 1 - Math.exp(-dt * 3);
    for (const n in w) {
      w[n] += ((n === m || (n === 'bridge' && s.dataset.bridge) ? 1 : 0) - w[n]) * e;
      U[n].value = w[n];
    }
    if (pos.y + pos.r * 1.6 < 0 || pos.y - pos.r * 1.6 > H) {
      if (shown) {
        R.clear();
        shown = false;
      }
      return;
    }
    shown = true;
    if (!calm) {
      u.t.value += dt;
      spin += dt * 0.075;
    }
    const t = u.t.value;
    sx += (mx - sx) * 0.05;
    sy += (my - sy) * 0.05;
    root.position.set(pos.x - W / 2, H / 2 - pos.y, 0);
    root.scale.setScalar(pos.r);
    ball.rotation.set(0.32 + sy * 0.25, -0.75 - Math.sin(spin + 0.3) * 1.25 + sx * 0.5, 0);
    u.px.value = Math.max(1.5, pos.r * 0.0125) * R.getPixelRatio();
    planes.forEach((p) => {
      const v = w.fly;
      p.q.rotation.x = -(t * (0.32 + 0.05 * p.i) + p.i * 2);
      p.m.material.opacity = v;
      p.l.material.opacity = v * 0.35;
      p.q.visible = p.l.visible = v > 0.02;
    });
    lanes.visible = w.orbit > 0.02;
    laneM.forEach((x, i) => (x.opacity = w.orbit * (i % 2 ? 1 : 0.75)));
    lanes.children.forEach((c) => {
      const d = c.userData;
      if (d.r) {
        const a = t * d.v + d.o;
        c.position.set(Math.cos(a) * d.r, Math.sin(a) * d.r, 0);
      }
    });
    net.visible = w.net > 0.02;
    netM[0].opacity = w.net;
    netM[1].opacity = w.net * 0.42;
    net.rotation.set(0.2, -t * 0.12, 0);
    net.scale.setScalar(0.8 + 0.2 * w.net);
    bridge.visible = w.bridge > 0.02;
    if (s.dataset.bridge) bridge.scale.x = +s.dataset.bridge;
    hang.opacity = w.bridge * 0.3;
    stars.position.y = (scrollY * 0.06) % 200;
    R.render(scene, cam);
  };
  requestAnimationFrame(frame);
  const live = (on) => document.documentElement.classList.toggle('gl', on);
  live(true);
  // Show the still version if the graphics card drops the canvas
  cv.addEventListener('webglcontextlost', () => live(false));
  cv.addEventListener('webglcontextrestored', () => live(true));
} catch (e) {
  console.error('Globe unavailable, using the still version', e);
}
