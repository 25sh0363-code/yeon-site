import * as T from "three";
export async function start(el, button) {
  const scene = new T.Scene(),
    camera = new T.PerspectiveCamera(36, 1, 0.1, 300),
    body = new T.Group();
  camera.position.z = 124;
  scene.add(body, new T.HemisphereLight(0xfff6eb, 0xf4ba99, 1.65));
  for (let [x, y, z, power] of [
    [-4, 6, 3, 2],
    [4, 2, -3, 4],
    [2, -2, 1, 0.6],
  ]) {
    let l = new T.DirectionalLight(0xffefdd, power);
    l.position.set(x, y, z);
    scene.add(l);
  }
  function mesh(g, color, x, y, z) {
    let m = new T.Mesh(
      g,
      typeof color === "object"
        ? color
        : new T.MeshStandardMaterial({
            color,
            metalness: 0.34,
            roughness: 0.34,
          }),
    );
    m.position.set(x, y, z);
    body.add(m);
    return m;
  }
  function slab(w, h, d, r, color, z, x = 0, y = 0, bevel = 0.14) {
    let s = new T.Shape(),
      a = w / 2 - bevel,
      b = h / 2 - bevel;
    s.moveTo(-a + r, -b);
    s.lineTo(a - r, -b);
    s.quadraticCurveTo(a, -b, a, -b + r);
    s.lineTo(a, b - r);
    s.quadraticCurveTo(a, b, a - r, b);
    s.lineTo(-a + r, b);
    s.quadraticCurveTo(-a, b, -a, b - r);
    s.lineTo(-a, -b + r);
    s.quadraticCurveTo(-a, -b, -a + r, -b);
    let g = new T.ExtrudeGeometry(s, {
      depth: d - bevel * 2,
      bevelThickness: bevel,
      bevelSize: bevel,
      bevelSegments: 5,
    });
    g.center();
    return mesh(g, color, x, y, z);
  }
  slab(45, 45, 3, 5, 0x373537, -4.24, 0, 0, 0.65);
  slab(45.19, 45.19, 7.25, 5, 0x514f4e, 0.92, 0, 0, 0.55);
  slab(45, 45, 1.2, 5, 0x161519, 5.14, 0, 0, 0.3);
  slab(44.4, 44.4, 0.18, 4.8, 0x08080a, 5.72, 0, 0, 0.06);
  for (let side of [-1, 1]) {
    mesh(new T.BoxGeometry(0.35, 26, 4.7), 0x161515, side * 22.55, 0, 0.6);
    for (let i = -6; i <= 6; i++)
      for (let j of [-1, 1]) {
        mesh(
          new T.BoxGeometry(0.4, 1.25, 1.3),
          0xb6894b,
          side * 22.6,
          i * 1.95,
          0.6 + j,
        );
        mesh(
          new T.BoxGeometry(0.45, 0.92, 0.9),
          0x080708,
          side * 22.62,
          i * 1.95,
          0.6 + j,
        );
      }
  }
  for (let [w, h, color, y] of [
    [10, 4, 0x99918b, -22.56],
    [9, 3.3, 0x09090a, -22.74],
    [6, 0.55, 0x64574e, -22.91],
  ]) {
    slab(w, h, 0.35, h * 0.44, color, 0.3, 0, y, 0.05).rotation.x = Math.PI / 2;
  }
  slab(17, 44, 10, 1.5, 0x222024, 0, -31, 0, 0.5);
  for (let [r, z, col] of [
    [6.7, 1, 0xe33114],
    [5.1, 1.4, 0x0d0c10],
    [2.45, 1.8, 0x383844],
    [1.9, 2, 0x11121f],
    [1, 2.2, 0x25354b],
  ]) {
    mesh(
      new T.CylinderGeometry(r, r, 0.55, 48),
      col,
      -31,
      0,
      z + 4.3,
    ).rotation.x = Math.PI / 2;
  }
  mesh(new T.SphereGeometry(0.36), 0xffffff, -31.75, 0.8, 6.76);
  let [room, orb] = await Promise.all(
    ["day", "neutral"].map(async (name) => {
      let i = new Image();
      i.src = "./" + name + ".png";
      await i.decode();
      return i;
    }),
  );
  let cv = document.createElement("canvas");
  cv.width = cv.height = 480;
  let ctx = cv.getContext("2d");
  ctx.beginPath();
  ctx.roundRect(0, 0, 480, 480, 35);
  ctx.clip();
  ctx.drawImage(room, 0, 0);
  ctx.fillStyle = "#28192688";
  ctx.beginPath();
  ctx.ellipse(244, 417, 72, 12, 0, 0, 7);
  ctx.fill();
  ctx.fillStyle = "#fa8072";
  ctx.beginPath();
  ctx.ellipse(244, 323, 89, 81, 0, 0, 7);
  ctx.fill();
  ctx.fillStyle = "#211b22";
  ctx.beginPath();
  ctx.ellipse(244, 331, 70, 72, 0, 0, 7);
  ctx.fill();
  ctx.drawImage(orb, 143, 214, 202, 202);
  ctx.fillStyle = "#fffaf1";
  ctx.beginPath();
  for (let x of [214, 259]) ctx.roundRect(x, 298, 15, 39, 8);
  ctx.roundRect(239, 349, 10, 4, 2);
  ctx.fill();
  let texture = new T.CanvasTexture(cv);
  texture.colorSpace = T.SRGBColorSpace;
  texture.anisotropy = 4;
  mesh(
    new T.PlaneGeometry(39.7, 39.7),
    new T.MeshBasicMaterial({ map: texture, transparent: true }),
    0,
    0,
    5.84,
  );
  let renderer = new T.WebGLRenderer({ alpha: true, antialias: true });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  let yaw = 0,
    pitch = 0,
    drag,
    frame;
  function draw() {
    frame = 0;
    let t = Math.min(1, scrollY / innerHeight);
    body.rotation.set(
      0.24 + pitch + t * 0.38,
      -0.38 + yaw + 1.45 * t,
      -0.13 + t * 0.2,
      "YXZ",
    );
    body.scale.setScalar(1 + t * 0.1);
    body.position.x = 8 * Math.cos(body.rotation.y);
    renderer.render(scene, camera);
  }
  function update() {
    if (!frame) frame = requestAnimationFrame(draw);
  }
  new ResizeObserver(() => {
    renderer.setSize(el.clientWidth, el.clientWidth, false);
    update();
  }).observe(el);
  el.onpointerdown = (e) => {
    el.setPointerCapture(e.pointerId);
    drag = e;
  };
  el.onlostpointercapture = () => (drag = null);
  el.onpointermove = (e) => {
    if (drag) {
      yaw += (e.clientX - drag.clientX) * 0.012;
      pitch += (e.clientY - drag.clientY) * 0.012;
      drag = e;
      update();
    }
  };
  button.onclick = () => {
    yaw += Math.PI / 2;
    update();
  };
  addEventListener("scroll", update, { passive: true });
  el.append(renderer.domElement);
  el.firstElementChild.hidden = true;
  el.firstElementChild.style.display = "none";
}
