(() => {
  const canvas = document.querySelector('#cake-canvas');
  const stage = document.querySelector('.cake-stage');
  const fallback = document.querySelector('#cake-fallback');
  const makeWishButton = document.querySelector('#make-wish');
  const cutCakeButton = document.querySelector('#cut-cake');
  const message = document.querySelector('#wish-message');
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const flames = [];
  const smokePuffs = [];
  let renderer;
  let scene;
  let camera;
  let cake;
  let slice;
  let active = false;
  let wished = false;
  let sliced = false;
  let pointerX = null;
  let animationFrame = 0;
  let cakeInView = true;

  function material(color, roughness = 0.58, extra = {}) {
    return new THREE.MeshStandardMaterial({ color, roughness, ...extra });
  }

  function addCylinder(parent, radiusTop, radiusBottom, height, color, y, radialSegments = 64) {
    const mesh = new THREE.Mesh(
      new THREE.CylinderGeometry(radiusTop, radiusBottom, height, radialSegments),
      material(color),
    );
    mesh.position.y = y;
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    parent.add(mesh);
    return mesh;
  }

  function addPearlRing(parent, radius, count, y, size, color) {
    const pearlMaterial = material(color, 0.38, { metalness: 0.04 });
    for (let index = 0; index < count; index += 1) {
      const angle = (index / count) * Math.PI * 2;
      const pearl = new THREE.Mesh(new THREE.SphereGeometry(size, 12, 10), pearlMaterial);
      pearl.position.set(Math.cos(angle) * radius, y, Math.sin(angle) * radius);
      pearl.castShadow = true;
      parent.add(pearl);
    }
  }

  function addHeart(parent, position, size, color) {
    const shape = new THREE.Shape();
    shape.moveTo(0, -0.3);
    shape.bezierCurveTo(-0.2, -0.08, -0.42, 0.12, -0.28, 0.29);
    shape.bezierCurveTo(-0.15, 0.44, 0, 0.31, 0, 0.22);
    shape.bezierCurveTo(0.06, 0.36, 0.22, 0.43, 0.34, 0.28);
    shape.bezierCurveTo(0.48, 0.1, 0.2, -0.12, 0, -0.3);
    const geometry = new THREE.ExtrudeGeometry(shape, { depth: 0.08, bevelEnabled: true, bevelSegments: 2, steps: 1, bevelSize: 0.025, bevelThickness: 0.025 });
    const heart = new THREE.Mesh(geometry, material(color, 0.4));
    heart.scale.setScalar(size);
    heart.position.copy(position);
    heart.rotation.x = -0.15;
    heart.castShadow = true;
    parent.add(heart);
    return heart;
  }

  function addStrawberry(parent, x, y, z, scale) {
    const fruit = new THREE.Group();
    const berry = new THREE.Mesh(new THREE.SphereGeometry(0.21, 20, 16), material('#D96C86', 0.36));
    berry.scale.set(0.8, 1.18, 0.82);
    berry.position.y = 0.02;
    berry.castShadow = true;
    fruit.add(berry);

    const leafMaterial = material('#A7BBA4', 0.6);
    for (let leaf = 0; leaf < 5; leaf += 1) {
      const angle = (leaf / 5) * Math.PI * 2;
      const leafMesh = new THREE.Mesh(new THREE.ConeGeometry(0.065, 0.17, 7), leafMaterial);
      leafMesh.position.set(Math.cos(angle) * 0.07, 0.23, Math.sin(angle) * 0.07);
      leafMesh.rotation.z = Math.cos(angle) * 0.5;
      leafMesh.rotation.x = Math.sin(angle) * 0.5;
      fruit.add(leafMesh);
    }
    fruit.position.set(x, y, z);
    fruit.scale.setScalar(scale);
    parent.add(fruit);
    return fruit;
  }

  function createCandle(parent, x, z, index) {
    const candle = new THREE.Group();
    const colors = ['#FFF9F0', '#F7A8B8', '#FFF9F0', '#D96C86', '#FFF9F0'];
    const body = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.06, 0.56, 14), material(colors[index], 0.42));
    body.position.y = 0.28;
    body.castShadow = true;
    candle.add(body);

    const wick = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.08, 8), material('#704653'));
    wick.position.y = 0.6;
    candle.add(wick);

    const flame = new THREE.Group();
    const inner = new THREE.Mesh(new THREE.SphereGeometry(0.065, 14, 12), new THREE.MeshBasicMaterial({ color: '#FFE29A' }));
    inner.scale.set(0.7, 1.25, 0.7);
    inner.position.y = 0.68;
    const tip = new THREE.Mesh(new THREE.ConeGeometry(0.055, 0.15, 12), new THREE.MeshBasicMaterial({ color: '#F6AE56' }));
    tip.position.y = 0.78;
    flame.add(inner, tip);
    candle.add(flame);
    flames.push(flame);

    const smokeMaterial = new THREE.MeshStandardMaterial({ color: '#d8b8ba', transparent: true, opacity: 0, roughness: 1 });
    const smoke = new THREE.Mesh(new THREE.SphereGeometry(0.07, 12, 10), smokeMaterial);
    smoke.position.set(x, 2.95, z);
    smoke.visible = false;
    smokePuffs.push(smoke);
    parent.add(smoke);

    candle.position.set(x, 2.34, z);
    parent.add(candle);
  }

  function buildCake() {
    cake = new THREE.Group();
    scene.add(cake);

    const base = new THREE.Group();
    cake.add(base);
    addCylinder(base, 2.05, 2.12, 0.88, '#E994A8', 0.48, 80);
    addCylinder(base, 2.11, 2.13, 0.16, '#FFF3E7', 0.92, 80);
    addCylinder(base, 1.52, 1.58, 0.78, '#F1A2B3', 1.34, 72);
    addCylinder(base, 1.6, 1.6, 0.15, '#FFF9F0', 1.72, 72);
    addCylinder(base, 1.06, 1.1, 0.72, '#F7B1BE', 2.12, 64);
    addCylinder(base, 1.12, 1.12, 0.13, '#FFF5E9', 2.49, 64);

    addPearlRing(base, 2.11, 36, 0.91, 0.055, '#FFF9F0');
    addPearlRing(base, 1.59, 30, 1.71, 0.048, '#D96C86');
    addPearlRing(base, 1.12, 24, 2.51, 0.045, '#D96C86');

    addHeart(base, new THREE.Vector3(-0.53, 2.59, 0.48), 0.48, '#D96C86');
    addHeart(base, new THREE.Vector3(0.53, 2.58, 0.34), 0.4, '#F7A8B8');
    addStrawberry(base, -0.22, 2.63, -0.48, 0.8);
    addStrawberry(base, 0.22, 2.63, -0.5, 0.72);
    addStrawberry(base, 0, 2.63, -0.78, 0.68);

    const candlePositions = [-0.77, -0.39, 0, 0.39, 0.77];
    candlePositions.forEach((x, index) => createCandle(base, x, 0.05, index));

    const sliceGeometry = new THREE.CylinderGeometry(1.52, 1.58, 0.76, 24, 1, false, Math.PI * 1.35, Math.PI * 0.28);
    slice = new THREE.Mesh(sliceGeometry, material('#F1A2B3'));
    slice.position.set(1.3, 1.33, 0.05);
    slice.castShadow = true;
    slice.receiveShadow = true;
    cake.add(slice);

    const sliceCream = new THREE.Mesh(new THREE.CylinderGeometry(1.58, 1.6, 0.13, 24, 1, false, Math.PI * 1.35, Math.PI * 0.28), material('#FFF9F0'));
    sliceCream.position.set(1.3, 1.77, 0.05);
    sliceCream.userData.isSliceCream = true;
    sliceCream.castShadow = true;
    cake.add(sliceCream);
    slice.userData.cream = sliceCream;
    slice.userData.startPosition = slice.position.clone();

    const plate = new THREE.Mesh(
      new THREE.CylinderGeometry(2.36, 2.5, 0.12, 80),
      material('#FFF5E9', 0.32, { metalness: 0.08 }),
    );
    plate.position.y = 0.08;
    plate.receiveShadow = true;
    cake.add(plate);
  }

  function showFallback() {
    stage.classList.add('cake-stage--fallback');
    canvas.setAttribute('aria-hidden', 'true');
    canvas.hidden = true;
  }

  function init() {
    makeWishButton.addEventListener('click', makeWish);
    cutCakeButton.addEventListener('click', cutCake);
    if (!window.THREE) {
      showFallback();
      return;
    }

    try {
      scene = new THREE.Scene();
      camera = new THREE.PerspectiveCamera(33, 1, 0.1, 100);
      camera.position.set(0, 4.3, 8.6);
      camera.lookAt(0, 1.45, 0);

      renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: 'low-power' });
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75));
      renderer.shadowMap.enabled = true;
      renderer.shadowMap.type = THREE.PCFSoftShadowMap;
      renderer.outputColorSpace = THREE.SRGBColorSpace;
      renderer.toneMapping = THREE.NoToneMapping;
      renderer.toneMappingExposure = 1;

      scene.add(new THREE.HemisphereLight('#FFF9F0', '#D99DA8', 1.08));
      const keyLight = new THREE.DirectionalLight('#FFF3E7', 1.55);
      keyLight.position.set(-4, 8, 5);
      keyLight.castShadow = true;
      keyLight.shadow.mapSize.set(1024, 1024);
      scene.add(keyLight);
      const fillLight = new THREE.DirectionalLight('#F7A8B8', 0.28);
      fillLight.position.set(5, 4, -4);
      scene.add(fillLight);

      const ground = new THREE.Mesh(new THREE.CircleGeometry(2.72, 72), new THREE.MeshBasicMaterial({ color: '#FFF9F0', transparent: true, opacity: 0.10 }));
      ground.rotation.x = -Math.PI / 2;
      ground.position.y = 0.02;
      scene.add(ground);
      buildCake();
      resize();
      stage.classList.add('is-ready');
      active = true;
      animate();
      canvas.addEventListener('pointerdown', handlePointerDown);
      canvas.addEventListener('pointermove', handlePointerMove);
      canvas.addEventListener('pointerup', handlePointerUp);
      canvas.addEventListener('pointercancel', handlePointerUp);
      window.addEventListener('resize', resize);
    } catch {
      showFallback();
    }
  }

  function resize() {
    if (!renderer || !camera) return;
    const bounds = canvas.getBoundingClientRect();
    const width = Math.max(1, Math.round(bounds.width));
    const height = Math.max(1, Math.round(bounds.height));
    renderer.setSize(width, height, false);
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
  }

  function animate() {
    if (!renderer || !scene || !camera) return;
    requestAnimationFrame(animate);
    if (!active) return;
    if (!reduceMotion && cake && pointerX === null) cake.rotation.y += 0.0014;
    renderer.render(scene, camera);
  }

  function animateOptimized() {
    if (!renderer || !scene || !camera) return;
    if (!active || !cakeInView || document.hidden) {
      animationFrame = 0;
      return;
    }
    animationFrame = requestAnimationFrame(animateOptimized);
    if (!reduceMotion && cake && pointerX === null) cake.rotation.y += 0.0014;
    renderer.render(scene, camera);
  }

  function setActiveOptimized(isActive) {
    active = isActive;
    if (active && cakeInView && !document.hidden) {
      if (!animationFrame) animateOptimized();
      resize();
    } else if (!active && animationFrame) {
      cancelAnimationFrame(animationFrame);
      animationFrame = 0;
    }
  }

  const cakeObserver = 'IntersectionObserver' in window
    ? new IntersectionObserver((entries) => {
        cakeInView = entries[0]?.isIntersecting ?? true;
        if (cakeInView) setActiveOptimized(active);
        else if (animationFrame) {
          cancelAnimationFrame(animationFrame);
          animationFrame = 0;
        }
      }, { rootMargin: '100px', threshold: 0.01 })
    : null;

  if (cakeObserver) cakeObserver.observe(stage);
  document.addEventListener('visibilitychange', () => {
    setActiveOptimized(active);
  });

  animate = animateOptimized;
  setActive = setActiveOptimized;

  window.BirthdayCake = { init, reset, setActive: setActiveOptimized };

  function makeWish() {
    if (wished) return;
    wished = true;
    flames.forEach((flame) => { flame.visible = false; });
    smokePuffs.forEach((puff, index) => {
      puff.visible = true;
      puff.position.y = 2.95 + (index % 2) * 0.03;
      puff.material.opacity = 0.54;
      if (window.gsap && !reduceMotion) {
        window.gsap.to(puff.position, { y: 3.5 + (index % 3) * 0.12, duration: 1.35, delay: index * 0.08, ease: 'power1.out' });
        window.gsap.to(puff.material, { opacity: 0, duration: 1.25, delay: index * 0.08, onComplete: () => { puff.visible = false; } });
      } else {
        puff.visible = false;
      }
    });
    message.textContent = 'Your wish is on its way to the stars. Happy Birthday, Ayshu!';
    makeWishButton.setAttribute('aria-pressed', 'true');
    makeWishButton.querySelector('.button__heart').textContent = '♥';
    cutCakeButton.hidden = false;
    if (window.BirthdayEffects) window.BirthdayEffects.celebrate({ x: 0.5, y: 0.62 });
  }

  function cutCake() {
    if (!wished || sliced) return;
    sliced = true;
    if (!slice) {
      stage.classList.add('cake-stage--cut');
      message.textContent = 'A little slice of birthday happiness, just for you.';
      if (window.BirthdayEffects) window.BirthdayEffects.celebrate({ x: 0.58, y: 0.58 });
      return;
    }
    const cream = slice.userData.cream;
    const target = slice.userData.startPosition.clone();
    target.x += 1.35;
    target.z += 0.2;
    if (window.gsap && !reduceMotion) {
      window.gsap.to(slice.position, { x: target.x, z: target.z, y: 1.58, duration: 0.9, ease: 'back.out(1.5)' });
      window.gsap.to(slice.rotation, { y: 0.24, duration: 0.8, ease: 'power2.out' });
      if (cream) window.gsap.to(cream.position, { x: target.x, z: target.z, y: 2.02, duration: 0.9, ease: 'back.out(1.5)' });
    } else {
      slice.position.copy(target);
      if (cream) cream.position.set(target.x, 2.02, target.z);
    }
    message.textContent = 'A little slice of birthday happiness, just for you.';
    if (window.BirthdayEffects) window.BirthdayEffects.celebrate({ x: 0.58, y: 0.58 });
  }

  function reset() {
    wished = false;
    sliced = false;
    flames.forEach((flame) => { flame.visible = true; });
    smokePuffs.forEach((puff) => { puff.visible = false; puff.material.opacity = 0; });
    if (cake) cake.rotation.set(0, 0, 0);
    stage.classList.remove('cake-stage--cut');
    stage.classList.remove('is-ready');
    void stage.offsetWidth;
    stage.classList.add('is-ready');
    if (slice) {
      slice.position.copy(slice.userData.startPosition);
      slice.rotation.set(0, 0, 0);
      if (slice.userData.cream) slice.userData.cream.position.set(1.3, 1.77, 0.05);
    }
    message.textContent = 'Make a wish, Ayshu. The stars are listening.';
    makeWishButton.removeAttribute('aria-pressed');
    makeWishButton.querySelector('.button__heart').textContent = '♡';
    cutCakeButton.hidden = true;
  }

  function setActive(isActive) {
    setActiveOptimized(isActive);
  }

  function handlePointerDown(event) {
    pointerX = event.clientX;
    if (canvas.setPointerCapture) canvas.setPointerCapture(event.pointerId);
  }

  function handlePointerMove(event) {
    if (pointerX === null || !cake) return;
    const delta = event.clientX - pointerX;
    cake.rotation.y += delta * 0.008;
    pointerX = event.clientX;
  }

  function handlePointerUp() {
    pointerX = null;
  }
})();
