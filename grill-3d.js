(function initFrghali3D() {
  const stage = document.getElementById("hero3dStage");
  const canvas = document.getElementById("grill3dCanvas");
  if (!stage || !canvas) return;

  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

  // Graceful fallback if Three.js failed to load or WebGL is unavailable
  if (typeof window.THREE === "undefined") {
    stage.dataset.webglReason = "three-undefined";
    stage.classList.add("is-webgl-fallback");
    return;
  }

  const THREE = window.THREE;
  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({
      canvas,
      antialias: true,
      alpha: true,
      powerPreference: "high-performance",
    });
  } catch (err) {
    stage.dataset.webglReason = err && err.message ? err.message : "webgl-init-error";
    stage.classList.add("is-webgl-fallback");
    return;
  }

  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.outputEncoding = THREE.sRGBEncoding;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.18;

  const scene = new THREE.Scene();

  const camera = new THREE.PerspectiveCamera(38, 1, 0.1, 60);
  const DEFAULT_YAW = -0.52;
  const DEFAULT_PITCH = 0.44;
  const DEFAULT_DISTANCE = 6.85;

  const orbit = {
    yaw: DEFAULT_YAW,
    pitch: DEFAULT_PITCH,
    targetYaw: DEFAULT_YAW,
    targetPitch: DEFAULT_PITCH,
    distance: DEFAULT_DISTANCE,
    pointerX: 0,
    pointerY: 0,
    dragging: false,
    lastX: 0,
    lastY: 0,
    hasInteracted: false,
  };

  function updateCameraPosition() {
    const parallaxYaw = orbit.dragging ? 0 : orbit.pointerX * 0.12;
    const parallaxPitch = orbit.dragging ? 0 : orbit.pointerY * 0.07;
    const finalYaw = orbit.yaw + parallaxYaw;
    const finalPitch = THREE.MathUtils.clamp(orbit.pitch + parallaxPitch, 0.18, 1.12);

    const cosP = Math.cos(finalPitch);
    camera.position.set(
      orbit.distance * cosP * Math.sin(finalYaw),
      orbit.distance * Math.sin(finalPitch) + 0.1,
      orbit.distance * cosP * Math.cos(finalYaw)
    );
    camera.lookAt(0, 0.04, 0);
  }

  // Lighting
  const hemiLight = new THREE.HemisphereLight(0x98d86b, 0x1a0d06, 0.65);
  scene.add(hemiLight);

  const keyLight = new THREE.DirectionalLight(0xffeed4, 1.15);
  keyLight.position.set(4.2, 6.8, 3.8);
  keyLight.castShadow = true;
  keyLight.shadow.mapSize.set(1024, 1024);
  keyLight.shadow.camera.near = 1;
  keyLight.shadow.camera.far = 16;
  const d = 3.6;
  keyLight.shadow.camera.left = -d;
  keyLight.shadow.camera.right = d;
  keyLight.shadow.camera.top = d;
  keyLight.shadow.camera.bottom = -d;
  keyLight.shadow.bias = -0.001;
  scene.add(keyLight);

  const greenRimLight = new THREE.DirectionalLight(0x6bd64e, 0.78);
  greenRimLight.position.set(-4.8, 3.0, -3.8);
  scene.add(greenRimLight);

  const emberLight = new THREE.PointLight(0xff6014, 3.2, 6.5, 1.5);
  emberLight.position.set(0, 0.36, 0);
  scene.add(emberLight);

  const underGlowLight = new THREE.PointLight(0xff3800, 1.25, 4.5, 1.8);
  underGlowLight.position.set(0, -0.25, 0);
  scene.add(underGlowLight);

  // Root Diorama Group
  const diorama = new THREE.Group();
  diorama.position.y = -0.06;
  scene.add(diorama);

  // Compact Dark Basalt Pedestal
  const pedestalGeo = new THREE.CylinderGeometry(2.05, 2.22, 0.14, 48);
  const pedestalMat = new THREE.MeshStandardMaterial({
    color: 0x0e1810,
    roughness: 0.92,
    metalness: 0.06,
  });
  const pedestal = new THREE.Mesh(pedestalGeo, pedestalMat);
  pedestal.position.y = -1.2;
  pedestal.receiveShadow = true;
  diorama.add(pedestal);

  // Subtle glowing rim ring around pedestal
  const ringGeo = new THREE.TorusGeometry(2.08, 0.022, 12, 64);
  const ringMat = new THREE.MeshStandardMaterial({
    color: 0x469e38,
    emissive: 0x22662c,
    emissiveIntensity: 0.7,
    roughness: 0.4,
    metalness: 0.45,
  });
  const pedestalRing = new THREE.Mesh(ringGeo, ringMat);
  pedestalRing.rotation.x = Math.PI / 2;
  pedestalRing.position.y = -1.13;
  diorama.add(pedestalRing);

  // Mangal (Charcoal Grill Body)
  const grillGroup = new THREE.Group();
  diorama.add(grillGroup);

  const ironMat = new THREE.MeshStandardMaterial({
    color: 0x1f2421,
    roughness: 0.55,
    metalness: 0.72,
  });

  const trimIronMat = new THREE.MeshStandardMaterial({
    color: 0x313834,
    roughness: 0.4,
    metalness: 0.85,
  });

  const steelMat = new THREE.MeshStandardMaterial({
    color: 0xd6ded9,
    roughness: 0.24,
    metalness: 0.9,
  });

  // Grill floor pan
  const panFloor = new THREE.Mesh(new THREE.BoxGeometry(2.96, 0.1, 1.66), ironMat);
  panFloor.position.y = -0.25;
  panFloor.castShadow = true;
  panFloor.receiveShadow = true;
  grillGroup.add(panFloor);

  // 4 grill walls
  const frontWall = new THREE.Mesh(new THREE.BoxGeometry(3.04, 0.56, 0.1), ironMat);
  frontWall.position.set(0, 0.02, 0.83);
  frontWall.castShadow = true;
  frontWall.receiveShadow = true;
  grillGroup.add(frontWall);

  const backWall = frontWall.clone();
  backWall.position.z = -0.83;
  grillGroup.add(backWall);

  const leftWall = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.56, 1.76), ironMat);
  leftWall.position.set(-1.47, 0.02, 0);
  leftWall.castShadow = true;
  leftWall.receiveShadow = true;
  grillGroup.add(leftWall);

  const rightWall = leftWall.clone();
  rightWall.position.x = 1.47;
  grillGroup.add(rightWall);

  // Top rim flange
  const rimFront = new THREE.Mesh(new THREE.BoxGeometry(3.18, 0.07, 0.16), trimIronMat);
  rimFront.position.set(0, 0.31, 0.84);
  rimFront.castShadow = true;
  grillGroup.add(rimFront);

  const rimBack = rimFront.clone();
  rimBack.position.z = -0.84;
  grillGroup.add(rimBack);

  const rimLeft = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.07, 1.84), trimIronMat);
  rimLeft.position.set(-1.48, 0.31, 0);
  rimLeft.castShadow = true;
  grillGroup.add(rimLeft);

  const rimRight = rimLeft.clone();
  rimRight.position.x = 1.48;
  grillGroup.add(rimRight);

  // Glowing side air vents
  const ventEmissiveMat = new THREE.MeshStandardMaterial({
    color: 0xff5a12,
    emissive: 0xff4500,
    emissiveIntensity: 1.4,
    roughness: 0.4,
  });
  for (let i = -2; i <= 2; i++) {
    const vent = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.06, 0.12), ventEmissiveMat);
    vent.position.set(i * 0.48, -0.08, 0.83);
    grillGroup.add(vent);
    const ventBack = vent.clone();
    ventBack.position.z = -0.83;
    grillGroup.add(ventBack);
  }

  // 4 Sturdy Angled Grill Legs + Side Wooden Handles
  const legGeo = new THREE.CylinderGeometry(0.065, 0.048, 0.98, 10);
  const legOffsets = [
    [-1.32, -0.7, 0.68, 0.12, 0.1],
    [1.32, -0.7, 0.68, 0.12, -0.1],
    [-1.32, -0.7, -0.68, -0.12, 0.1],
    [1.32, -0.7, -0.68, -0.12, -0.1],
  ];
  legOffsets.forEach(([x, y, z, rx, rz]) => {
    const leg = new THREE.Mesh(legGeo, trimIronMat);
    leg.position.set(x, y, z);
    leg.rotation.set(rx, 0, rz);
    leg.castShadow = true;
    grillGroup.add(leg);
  });

  // Side Cedar Wood Prep Shelf & Handles
  const woodMat = new THREE.MeshStandardMaterial({
    color: 0x7c4a26,
    roughness: 0.68,
    metalness: 0.05,
  });

  [-1, 1].forEach((dir) => {
    const bracket1 = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.04, 0.06), trimIronMat);
    bracket1.position.set(dir * 1.64, 0.16, 0.42);
    grillGroup.add(bracket1);

    const bracket2 = bracket1.clone();
    bracket2.position.z = -0.42;
    grillGroup.add(bracket2);

    const handle = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, 1.05, 12), woodMat);
    handle.rotation.x = Math.PI / 2;
    handle.position.set(dir * 1.76, 0.16, 0);
    handle.castShadow = true;
    grillGroup.add(handle);
  });

  // Glowing Charcoal Bed
  const coals = [];
  const coalBaseGeo = new THREE.IcosahedronGeometry(0.165, 0);
  for (let i = 0; i < 54; i++) {
    const heat = Math.random();
    const coalMat = new THREE.MeshStandardMaterial({
      color: 0x1d1412,
      emissive: new THREE.Color().setHSL(0.025 + heat * 0.055, 0.98, 0.48),
      emissiveIntensity: 0.9 + heat * 1.6,
      roughness: 0.88,
      metalness: 0.05,
    });
    const coal = new THREE.Mesh(coalBaseGeo, coalMat);
    const gx = (Math.random() - 0.5) * 2.58;
    const gz = (Math.random() - 0.5) * 1.34;
    coal.position.set(gx, 0.0 + Math.random() * 0.15, gz);
    coal.scale.set(0.85 + Math.random() * 0.85, 0.58 + Math.random() * 0.5, 0.8 + Math.random() * 0.75);
    coal.rotation.set(Math.random() * 3, Math.random() * 3, Math.random() * 3);
    grillGroup.add(coal);
    coals.push({
      mesh: coal,
      baseIntensity: coalMat.emissiveIntensity,
      phase: Math.random() * Math.PI * 2,
      speed: 1.8 + Math.random() * 2.5,
    });
  }

  // Steel Grill Grate Bars
  const grateBarGeo = new THREE.CylinderGeometry(0.018, 0.018, 1.62, 8);
  for (let x = -1.36; x <= 1.38; x += 0.16) {
    const bar = new THREE.Mesh(grateBarGeo, steelMat);
    bar.rotation.x = Math.PI / 2;
    bar.position.set(x, 0.34, 0);
    bar.castShadow = true;
    grillGroup.add(bar);
  }

  // Helper: Sculpt a tapered curved 3D Green Pepper along a CatmullRomCurve3
  function createGreenPepper(options) {
    const {
      length = 1.05,
      maxRadius = 0.14,
      bend = 0.28,
      charred = false,
      vibrant = 0x43b838,
    } = options || {};

    const group = new THREE.Group();

    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, 0, 0),
      new THREE.Vector3(bend * 0.25, 0.04, length * 0.32),
      new THREE.Vector3(bend * 0.72, -0.02, length * 0.68),
      new THREE.Vector3(bend * 1.15, 0.07, length),
    ]);

    const tubularSegments = 26;
    const radialSegments = 14;
    const frames = curve.computeFrenetFrames(tubularSegments, false);
    const positions = [];
    const indices = [];

    for (let i = 0; i <= tubularSegments; i++) {
      const t = i / tubularSegments;
      const center = curve.getPointAt(t);
      const N = frames.normals[i];
      const B = frames.binormals[i];

      // Plump shoulder near t=0.2, graceful taper to sharp tip at t=1
      let radius = 0;
      if (t > 0 && t < 1) {
        const profile = Math.sin(Math.pow(t, 0.48) * Math.PI);
        const taper = 1 - 0.38 * t;
        radius = maxRadius * profile * taper;
      }

      for (let j = 0; j <= radialSegments; j++) {
        const v = (j / radialSegments) * Math.PI * 2;
        const lobe = 1 + 0.07 * Math.cos(v * 3); // subtle natural pepper ribs
        const r = radius * lobe;
        const sin = Math.sin(v);
        const cos = -Math.cos(v);

        const vx = center.x + r * (cos * N.x + sin * B.x);
        const vy = center.y + r * (cos * N.y + sin * B.y);
        const vz = center.z + r * (cos * N.z + sin * B.z);
        positions.push(vx, vy, vz);
      }
    }

    for (let i = 0; i < tubularSegments; i++) {
      for (let j = 0; j < radialSegments; j++) {
        const a = i * (radialSegments + 1) + j;
        const b = (i + 1) * (radialSegments + 1) + j;
        const c = (i + 1) * (radialSegments + 1) + (j + 1);
        const dIdx = i * (radialSegments + 1) + (j + 1);
        indices.push(a, b, dIdx);
        indices.push(b, c, dIdx);
      }
    }

    const bodyGeo = new THREE.BufferGeometry();
    bodyGeo.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
    bodyGeo.setIndex(indices);
    bodyGeo.computeVertexNormals();

    const bodyMat = new THREE.MeshStandardMaterial({
      color: charred ? 0x2d7d28 : vibrant,
      roughness: charred ? 0.34 : 0.2,
      metalness: 0.06,
      emissive: charred ? 0x162908 : 0x0b2909,
      emissiveIntensity: 0.25,
    });

    const bodyMesh = new THREE.Mesh(bodyGeo, bodyMat);
    bodyMesh.castShadow = true;
    bodyMesh.receiveShadow = true;
    group.add(bodyMesh);

    // Calyx & curved stem
    const stemMat = new THREE.MeshStandardMaterial({
      color: 0x235c1e,
      roughness: 0.6,
      metalness: 0.05,
    });

    const calyx = new THREE.Mesh(
      new THREE.CylinderGeometry(maxRadius * 0.56, maxRadius * 0.72, 0.07, 10),
      stemMat
    );
    calyx.rotation.x = Math.PI / 2;
    calyx.position.set(0, 0.01, -0.01);
    group.add(calyx);

    const stemCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, 0.01, -0.02),
      new THREE.Vector3(-0.03, 0.04, -0.14),
      new THREE.Vector3(-0.08, 0.1, -0.23),
    ]);
    const stemGeo = new THREE.TubeGeometry(stemCurve, 10, maxRadius * 0.2, 8, false);
    const stemMesh = new THREE.Mesh(stemGeo, stemMat);
    stemMesh.castShadow = true;
    group.add(stemMesh);

    return group;
  }

  // Materials for Skewers (Kebab, Kofta, Shish Tawook)
  const kebabMat = new THREE.MeshStandardMaterial({
    color: 0x5c2614,
    roughness: 0.55,
    metalness: 0.05,
  });
  const koftaMat = new THREE.MeshStandardMaterial({
    color: 0x703418,
    roughness: 0.58,
    metalness: 0.04,
  });
  const chickenMat = new THREE.MeshStandardMaterial({
    color: 0xd98026,
    roughness: 0.45,
    metalness: 0.04,
  });
  const pepperChunkMat = new THREE.MeshStandardMaterial({
    color: 0x3ea639,
    roughness: 0.25,
  });
  const tomatoMat = new THREE.MeshStandardMaterial({
    color: 0xc82b1d,
    roughness: 0.3,
  });

  function createSkewer(type, xPos, yPos, yRot) {
    const skewer = new THREE.Group();
    skewer.position.set(xPos, yPos, 0);
    skewer.rotation.y = yRot;

    // Steel blade
    const rod = new THREE.Mesh(new THREE.BoxGeometry(0.025, 0.01, 2.25), steelMat);
    rod.castShadow = true;
    skewer.add(rod);

    // Handle loop/grip
    const grip = new THREE.Mesh(new THREE.CylinderGeometry(0.038, 0.032, 0.28, 10), woodMat);
    grip.rotation.x = Math.PI / 2;
    grip.position.z = 1.15;
    grip.castShadow = true;
    skewer.add(grip);

    if (type === "kebab") {
      for (let z = -0.62; z <= 0.65; z += 0.25) {
        const piece = new THREE.Mesh(new THREE.DodecahedronGeometry(0.115, 1), kebabMat);
        piece.scale.set(1.05, 0.85, 0.95);
        piece.position.set((Math.random() - 0.5) * 0.02, 0, z);
        piece.rotation.set(Math.random(), Math.random(), Math.random());
        piece.castShadow = true;
        skewer.add(piece);
      }
    } else if (type === "kofta") {
      const koftaBody = new THREE.Mesh(new THREE.CylinderGeometry(0.095, 0.09, 1.32, 14), koftaMat);
      koftaBody.rotation.x = Math.PI / 2;
      koftaBody.castShadow = true;
      skewer.add(koftaBody);

      // Characteristic finger-rib rings on Egyptian kofta
      for (let z = -0.52; z <= 0.52; z += 0.17) {
        const rib = new THREE.Mesh(new THREE.TorusGeometry(0.088, 0.018, 8, 16), koftaMat);
        rib.position.z = z;
        skewer.add(rib);
      }
    } else {
      // Shish tawook alternating with green pepper & tomato
      for (let i = 0; i < 6; i++) {
        const z = -0.6 + i * 0.24;
        if (i % 2 === 0) {
          const ch = new THREE.Mesh(new THREE.BoxGeometry(0.19, 0.16, 0.18), chickenMat);
          ch.position.z = z;
          ch.rotation.set(0.15, i * 0.4, 0.1);
          ch.castShadow = true;
          skewer.add(ch);
        } else if (i === 3) {
          const tom = new THREE.Mesh(new THREE.SphereGeometry(0.09, 10, 10), tomatoMat);
          tom.scale.set(1, 0.85, 0.8);
          tom.position.z = z;
          tom.castShadow = true;
          skewer.add(tom);
        } else {
          const gp = new THREE.Mesh(new THREE.BoxGeometry(0.17, 0.14, 0.06), pepperChunkMat);
          gp.position.z = z;
          gp.rotation.z = 0.4;
          gp.castShadow = true;
          skewer.add(gp);
        }
      }
    }

    return skewer;
  }

  const kebabSkewer = createSkewer("kebab", -0.96, 0.48, 0.06);
  const koftaSkewer = createSkewer("kofta", -0.35, 0.47, -0.04);
  const shishSkewer = createSkewer("shish", 0.28, 0.48, 0.03);
  grillGroup.add(kebabSkewer, koftaSkewer, shishSkewer);

  // Grilled Green Peppers on the right side of the grate
  const grilledPepper1 = createGreenPepper({
    length: 1.05,
    maxRadius: 0.125,
    bend: 0.25,
    charred: true,
  });
  grilledPepper1.position.set(0.75, 0.44, -0.52);
  grilledPepper1.rotation.set(0.06, 0.25, 0.15);
  grillGroup.add(grilledPepper1);

  const grilledPepper2 = createGreenPepper({
    length: 0.92,
    maxRadius: 0.115,
    bend: -0.22,
    charred: true,
  });
  grilledPepper2.position.set(1.06, 0.43, -0.4);
  grilledPepper2.rotation.set(-0.04, -0.18, -0.12);
  grillGroup.add(grilledPepper2);

  // Floating Hero Signature Green Peppers hovering cleanly above the grill corner
  const heroPepperGroup = new THREE.Group();
  heroPepperGroup.position.set(0.95, 0.86, 0.32);
  diorama.add(heroPepperGroup);

  const heroPepperMain = createGreenPepper({
    length: 1.18,
    maxRadius: 0.155,
    bend: 0.32,
    charred: false,
    vibrant: 0x52c443,
  });
  heroPepperMain.position.set(-0.12, 0, -0.45);
  heroPepperMain.rotation.set(-0.22, 0.5, 0.35);
  heroPepperGroup.add(heroPepperMain);

  const heroPepperTwin = createGreenPepper({
    length: 0.88,
    maxRadius: 0.115,
    bend: -0.24,
    charred: false,
    vibrant: 0x78cc58,
  });
  heroPepperTwin.position.set(0.24, -0.1, -0.25);
  heroPepperTwin.rotation.set(0.18, -0.4, -0.28);
  heroPepperGroup.add(heroPepperTwin);

  // Rising 3D Ember Sparks (Points)
  const sparkCount = 90;
  const sparkPositions = new Float32Array(sparkCount * 3);
  const sparkMeta = [];
  for (let i = 0; i < sparkCount; i++) {
    const x = (Math.random() - 0.5) * 2.4;
    const y = 0.05 + Math.random() * 2.2;
    const z = (Math.random() - 0.5) * 1.25;
    sparkPositions[i * 3] = x;
    sparkPositions[i * 3 + 1] = y;
    sparkPositions[i * 3 + 2] = z;
    sparkMeta.push({
      baseX: x,
      baseZ: z,
      speed: 0.45 + Math.random() * 0.75,
      sway: 0.08 + Math.random() * 0.16,
      phase: Math.random() * Math.PI * 2,
    });
  }

  function createSoftSpriteTexture(innerColor, midColor, outerColor) {
    const c = document.createElement("canvas");
    c.width = 64;
    c.height = 64;
    const ctx = c.getContext("2d");
    const grad = ctx.createRadialGradient(32, 32, 2, 32, 32, 30);
    grad.addColorStop(0, innerColor);
    grad.addColorStop(0.45, midColor);
    grad.addColorStop(1, outerColor);
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 64, 64);
    const tex = new THREE.CanvasTexture(c);
    tex.encoding = THREE.sRGBEncoding;
    return tex;
  }

  const sparkGeo = new THREE.BufferGeometry();
  sparkGeo.setAttribute("position", new THREE.BufferAttribute(sparkPositions, 3));
  const sparkMat = new THREE.PointsMaterial({
    size: 0.11,
    map: createSoftSpriteTexture(
      "rgba(255, 244, 184, 1)",
      "rgba(255, 130, 20, 0.85)",
      "rgba(255, 60, 0, 0)"
    ),
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    opacity: 0.92,
  });
  const sparks = new THREE.Points(sparkGeo, sparkMat);
  diorama.add(sparks);

  // Soft Charcoal Smoke Puffs
  const smokeTexture = createSoftSpriteTexture(
    "rgba(235, 245, 232, 0.26)",
    "rgba(200, 225, 198, 0.12)",
    "rgba(200, 225, 198, 0)"
  );
  const smokePuffs = [];
  for (let i = 0; i < 14; i++) {
    const sMat = new THREE.SpriteMaterial({
      map: smokeTexture,
      transparent: true,
      depthWrite: false,
      opacity: 0.2,
    });
    const sprite = new THREE.Sprite(sMat);
    const x = (Math.random() - 0.5) * 2.1;
    const z = (Math.random() - 0.5) * 1.05;
    const life = Math.random();
    sprite.position.set(x, 0.55 + life * 1.9, z);
    const scale = 0.55 + life * 0.9;
    sprite.scale.set(scale, scale, 1);
    diorama.add(sprite);
    smokePuffs.push({
      sprite,
      baseX: x,
      baseZ: z,
      life,
      speed: 0.18 + Math.random() * 0.14,
      phase: Math.random() * Math.PI * 2,
    });
  }

  // Interactive State (Stoked Charcoal Mode)
  let isStoked = false;
  let boostFactor = 0;

  const stokeBtn = document.getElementById("stokeGrillBtn");
  const resetBtn = document.getElementById("resetGrillBtn");
  const discoverBtn = document.getElementById("discoverBtn");
  const dragHint = document.getElementById("grillDragHint");

  function setStokedState(nextState) {
    isStoked = nextState;
    if (stokeBtn) {
      stokeBtn.setAttribute("aria-pressed", String(isStoked));
      const label = stokeBtn.querySelector(".btn-label");
      if (label) {
        label.textContent = isStoked ? "هدّئ الجمر" : "أشعل الفحم";
      }
      stokeBtn.classList.toggle("is-active", isStoked);
    }
  }

  if (stokeBtn) {
    stokeBtn.addEventListener("click", () => {
      setStokedState(!isStoked);
    });
  }

  if (resetBtn) {
    resetBtn.addEventListener("click", () => {
      orbit.targetYaw = DEFAULT_YAW;
      orbit.targetPitch = DEFAULT_PITCH;
    });
  }

  if (discoverBtn) {
    discoverBtn.addEventListener("click", () => {
      setStokedState(true);
      orbit.targetYaw += 0.35;
    });
  }

  // Pointer Drag Orbit + Smooth Hover Parallax
  canvas.addEventListener("pointerdown", (e) => {
    orbit.dragging = true;
    orbit.lastX = e.clientX;
    orbit.lastY = e.clientY;
    canvas.setPointerCapture(e.pointerId);
    stage.classList.add("is-dragging");
    if (!orbit.hasInteracted && dragHint) {
      orbit.hasInteracted = true;
      dragHint.classList.add("is-hidden");
    }
  });

  canvas.addEventListener("pointermove", (e) => {
    const rect = canvas.getBoundingClientRect();
    if (rect.width > 0 && rect.height > 0) {
      orbit.pointerX = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
      orbit.pointerY = ((e.clientY - rect.top) / rect.height - 0.5) * 2;
    }

    if (!orbit.dragging) return;
    const dx = e.clientX - orbit.lastX;
    const dy = e.clientY - orbit.lastY;
    orbit.lastX = e.clientX;
    orbit.lastY = e.clientY;

    orbit.targetYaw -= dx * 0.0085;
    orbit.targetPitch = THREE.MathUtils.clamp(orbit.targetPitch + dy * 0.006, 0.16, 1.15);
  });

  function endDrag(e) {
    if (!orbit.dragging) return;
    orbit.dragging = false;
    stage.classList.remove("is-dragging");
    if (e && e.pointerId !== undefined && canvas.hasPointerCapture(e.pointerId)) {
      canvas.releasePointerCapture(e.pointerId);
    }
  }

  canvas.addEventListener("pointerup", endDrag);
  canvas.addEventListener("pointercancel", endDrag);
  canvas.addEventListener("pointerleave", () => {
    orbit.pointerX = 0;
    orbit.pointerY = 0;
  });

  // Resize Handling
  function resize() {
    const width = stage.clientWidth;
    const height = stage.clientHeight;
    if (!width || !height) return;
    orbit.distance = width < 440 ? 7.5 : DEFAULT_DISTANCE;
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
    renderer.setSize(width, height, false);
  }
  resize();

  const resizeObserver = new ResizeObserver(resize);
  resizeObserver.observe(stage);

  // Visibility & Offscreen Performance Guard
  let isVisible = true;
  let rafId = null;

  const intersectionObserver = new IntersectionObserver(
    (entries) => {
      isVisible = entries[0] ? entries[0].isIntersecting : true;
      if (isVisible) {
        startLoop();
      } else {
        stopLoop();
      }
    },
    { threshold: 0.05 }
  );
  intersectionObserver.observe(stage);

  document.addEventListener("visibilitychange", () => {
    if (document.hidden) {
      stopLoop();
    } else if (isVisible) {
      startLoop();
    }
  });

  const clock = new THREE.Clock();
  let firstFrameRendered = false;

  function renderFrame() {
    const dt = Math.min(clock.getDelta(), 0.05);
    const t = clock.elapsedTime;
    const reduced = prefersReducedMotion.matches;

    // Smooth stoked transition
    const targetBoost = isStoked ? 1 : 0;
    boostFactor += (targetBoost - boostFactor) * Math.min(1, dt * 4.5);

    // Gentle idle rotation when not dragging & not reduced-motion
    if (!orbit.dragging && !reduced) {
      orbit.targetYaw += dt * (0.14 + boostFactor * 0.08);
    }

    orbit.yaw += (orbit.targetYaw - orbit.yaw) * Math.min(1, dt * 8);
    orbit.pitch += (orbit.targetPitch - orbit.pitch) * Math.min(1, dt * 8);
    updateCameraPosition();

    // Flickering Charcoal & Ember Light
    const flicker = reduced
      ? 1
      : 0.88 + Math.sin(t * 7.2) * 0.08 + Math.cos(t * 13.4) * 0.06;
    emberLight.intensity = (2.7 + boostFactor * 2.4) * flicker;
    emberLight.color.setHSL(0.055 - boostFactor * 0.015, 0.98, 0.52 + boostFactor * 0.05);
    underGlowLight.intensity = (1.0 + boostFactor * 1.1) * flicker;

    coals.forEach((coal) => {
      const wave = reduced ? 0 : Math.sin(t * coal.speed + coal.phase) * 0.3;
      coal.mesh.material.emissiveIntensity =
        (coal.baseIntensity + wave) * (1 + boostFactor * 0.9);
    });

    // Subtle Pepper & Skewer Animation
    if (!reduced) {
      heroPepperGroup.position.y = 0.86 + Math.sin(t * 1.9) * 0.06;
      heroPepperGroup.rotation.y = Math.sin(t * 0.9) * 0.16;

      kebabSkewer.position.y = 0.48 + Math.sin(t * 3.1) * 0.008;
      koftaSkewer.position.y = 0.47 + Math.cos(t * 2.8) * 0.008;
      shishSkewer.position.y = 0.48 + Math.sin(t * 3.4 + 1) * 0.008;

      // Update Sparks
      const posAttr = sparkGeo.getAttribute("position");
      const speedMult = 1 + boostFactor * 1.15;
      for (let i = 0; i < sparkCount; i++) {
        const meta = sparkMeta[i];
        let y = posAttr.getY(i) + dt * meta.speed * speedMult;
        if (y > 2.35) {
          y = 0.05;
        }
        const x = meta.baseX + Math.sin(t * 2.4 + meta.phase + y * 2) * meta.sway;
        const z = meta.baseZ + Math.cos(t * 2.0 + meta.phase + y * 2) * meta.sway;
        posAttr.setXYZ(i, x, y, z);
      }
      posAttr.needsUpdate = true;
      sparkMat.size = 0.1 + boostFactor * 0.05;

      // Update Smoke
      smokePuffs.forEach((puff) => {
        puff.life += dt * puff.speed * (1 + boostFactor * 0.5);
        if (puff.life > 1) {
          puff.life = 0;
        }
        const y = 0.52 + puff.life * 2.1;
        const driftX = puff.baseX + Math.sin(t * 0.9 + puff.phase) * 0.22;
        const driftZ = puff.baseZ + Math.cos(t * 0.7 + puff.phase) * 0.15;
        puff.sprite.position.set(driftX, y, driftZ);
        const s = 0.45 + puff.life * 1.05;
        puff.sprite.scale.set(s, s, 1);
        const fade = Math.sin(puff.life * Math.PI);
        puff.sprite.material.opacity = fade * (0.18 + boostFactor * 0.1);
      });
    }

    renderer.render(scene, camera);

    if (!firstFrameRendered) {
      firstFrameRendered = true;
      stage.classList.add("is-webgl-ready");
    }
  }

  function animate() {
    rafId = window.requestAnimationFrame(animate);
    renderFrame();
  }

  function startLoop() {
    if (rafId !== null) return;
    clock.getDelta();
    animate();
  }

  function stopLoop() {
    if (rafId !== null) {
      window.cancelAnimationFrame(rafId);
      rafId = null;
    }
  }

  // If reduced motion is toggled, render once cleanly and allow drag interactions
  prefersReducedMotion.addEventListener("change", () => {
    renderFrame();
  });

  startLoop();
})();
