// Static roadside vegetation. Scale, crown width, model and autumn tint are supplied by the map builder (tree-kinds.js).
// The far textures are orthographic views of the same two meshes used up close.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { seeded } from './geom.js';
import { flowUniforms, makeTex, SWAY_GLSL } from './world-kit.js';

const up = new THREE.Vector3(0, 1, 0);
const vec = (x, y, z) => new THREE.Vector3(x, y, z);
const offset = (p, angle, reach, rise) => p.clone().add(vec(reach * Math.cos(angle), rise, reach * Math.sin(angle)));
const species = ['broadleaf', 'fir'];
const tileSize = 96;
const extent = { broadleaf: [10, 9.5], fir: [7, 9.5] };
const TWIGS = [2.1, 0.72, 0.4], AUTUMN = [[3.6, 1.45, 0.3], [3.9, 1.05, 0.3], [2.9, 1.5, 0.4], [3.2, 1.6, 0.35]]; // tints on the bough texture: grey-brown twigs; yellow, rust, ochre, some still green
// a bare crown from afar brings its own colours (bareSilhouette), whatever the tint of its leaves
const BARE = 'diffuseColor.rgb = texture2D(map, vMapUv).rgb;\n';

export function treeGeometry(kind) {
  const fir = kind === 'fir', bare = kind === 'bare',
    rand = seeded(fir ? 9043 : 609);
  const limbs = [],
    pos = [],
    normals = [],
    uv = [],
    colors = [],
    indices = [];
  function limb(a, b, r0, r1, sides = 5) {
    const axis = b.clone().sub(a);
    const g = new THREE.CylinderGeometry(r1, r0, axis.length(), sides, 1, true);
    g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(up, axis.normalize()));
    g.translate((a.x + b.x) / 2, (a.y + b.y) / 2, (a.z + b.z) / 2);
    limbs.push(g);
  }
  // What is left of a spray in November: a bent shoot with smaller ones along it.
  function twigs(root, angle, length, rise) {
    let at = root, way = angle;
    for (let i = 0; i < 3; i++) {
      way += 0.7 * (rand() - 0.5);
      const next = offset(at, way, length * 0.4, rise * 0.36 + 0.13 * i);
      limb(at, next, 0.017 - 0.004 * i, 0.013 - 0.004 * i, 3);
      for (const s of i ? [-1, 1] : [1]) limb(at.clone().lerp(next, 0.4 + 0.5 * rand()), offset(next, way + s * (0.6 + 0.5 * rand()), length * 0.3, 0.05 + 0.3 * rand()), 0.008, 0.004, 3);
      at = next;
    }
  }
  // A bowed spray of leaves: each side turns away from its rib and the
  // leaf normals follow the crown volume so neighbouring sprays shade together.
  function spray(root, angle, length, width, rise, roll, bow = 0.18) {
    if (bare) return twigs(root, angle, length, rise);
    const forward = vec(Math.cos(angle), 0, Math.sin(angle));
    const side = vec(-forward.z * Math.cos(roll), Math.sin(roll), forward.x * Math.cos(roll));
    const first = pos.length / 3;
    // Keep each spray a single shade, with warmer new growth at the tips.
    const tone = Math.sin(root.x * 37 + root.z * 17 + angle * 5);
    for (const t of [0, 0.5, 1])
      for (const across of [-1, 0, 1]) {
        const p = root
          .clone()
          .addScaledVector(forward, t * length)
          .addScaledVector(side, (across * width) / 2);
        p.y += rise * t + Math.sin(Math.PI * t) * bow - Math.abs(across) * 0.2;
        pos.push(p.x, p.y, p.z);
        uv.push((across + 1) / 2, t);
        const normal = vec(p.x * 0.43, 0.85 + (p.y - 4.4) * 0.18, p.z * 0.43).normalize();
        normals.push(normal.x, normal.y, normal.z);
        const shade = THREE.MathUtils.clamp(0.6 + 0.045 * p.y + 0.032 * Math.hypot(p.x, p.z), 0.66, 1);
        colors.push(shade * (0.83 + 0.36 * t + 0.16 * tone), shade * (0.91 + 0.18 * t + 0.09 * tone), shade * (1.0 - 0.14 * t));
      }
    for (const j of [0, 1, 3, 4]) {
      const a = first + j;
      indices.push(a, a + 1, a + 3, a + 3, a + 1, a + 4);
    }
  }

  if (fir) {
    limb(vec(0, -0.08, 0), vec(0.06, 7.8, 0), 0.2, 0.025, 8);
    for (let tier = 0; tier < 8; tier++) {
      const y = 1.48 + tier * 0.8,
        radius = 2.26 - tier * 0.245;
      const count = tier < 5 ? 7 : 5;
      for (let i = 0; i < count; i++) {
        const a = tier * 2.4 + ((i + rand() * 0.33) * 2 * Math.PI) / count;
        const root = vec(0, y + (rand() - 0.5) * 0.63, 0),
          len = radius * (0.87 + rand() * 0.2);
        const fork = offset(root, a, len * 0.43, -0.17);
        limb(root, fork, 0.075 * (1 - tier * 0.095), 0.021);
        for (const s of [-1, 1]) spray(fork, a + s * 0.34, len * 0.76, len * 0.68, -0.18 + (rand() - 0.5) * 0.5, s * 0.72, 0.09);
        spray(root, a, len * 1.1, len * 0.91, -0.18, rand() - 0.5, 0.22);
      }
    }
    for (let i = 0; i < 6; i++) spray(vec(0.05, 7.18, 0), i * 2.4, 0.25, 0.47, 0.89, 0.7);
  } else {
    const foot = vec(0, -0.08, 0),
      fork = vec(0.07, 2.1, -0.09);
    limb(foot, fork, 0.225, 0.165, 9);
    const leader = vec(-0.17, 4.75, 0.26);
    limb(fork, leader, 0.155, 0.067, 8);
    // Unequal scaffold limbs leave openings through the middle of the tree.
    for (let i = 0; i < 8; i++) {
      const a = i * 2.4 + rand() * 0.54,
        high = i >= 5;
      const root = fork.clone().lerp(leader, i / 8);
      const elbow = offset(root, a, high ? 0.34 : 0.77, 0.55 + rand() * 0.39);
      const joint = offset(elbow, a + 0.22, high ? 0.61 : 0.9, high ? 1.53 : 0.82);
      limb(root, elbow, high ? 0.082 : 0.106, 0.088, 7);
      limb(elbow, joint, 0.091, 0.054, 6);
      for (const s of [-1, 0, 1]) {
        const dir = a + s * (0.64 + rand() * 0.48),
          end = offset(joint, dir, 0.41 + rand() * 0.44, 0.34 + rand() * 0.62);
        limb(joint, end, 0.051, 0.018);
        for (const k of [-1, 0, 1]) {
          spray(
            end,
            dir + k * 0.92,
            0.94 + rand() * 0.67,
            1.42 + rand() * 0.7,
            0.16 + rand() * 0.88,
            (rand() - 0.5) * 1.92,
            0.35,
          );
        }
        spray(joint, dir, 1.22, 1.55, 0.72, (rand() - 0.5) * 1.5);
        spray(end, dir + 0.35, 1.1, 1.3, -0.24, -0.8, 0.25);
      }
    }
  }
  // Buttress roots taper into the ground close to the trunk. Keep the toes
  // short enough to fit the soil opening in a pavement grate.
  for (let k = 0; k < 6; k++) {
    const angle = k * Math.PI / 3 + rand() * 0.32;
    limb(offset(vec(0, 0, 0), angle, 0.10, 0.48 + rand() * 0.36),
      offset(vec(0, 0, 0), angle, 0.315 + rand() * 0.052, -0.055), 0.092, 0.078, 5);
  }
  const bark = mergeGeometries(limbs);
  limbs.forEach((g) => g.dispose());
  if (bare) return { bark };
  const leaves = new THREE.BufferGeometry();
  leaves.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  leaves.setAttribute('normal', new THREE.Float32BufferAttribute(normals, 3));
  leaves.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
  leaves.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  leaves.setIndex(indices);
  return { bark, leaves };
}

function farGeometry(kind, [width, height] = extent[kind]) {
  const planes = [0, Math.PI / 2].map((angle, i) => {
    const g = new THREE.PlaneGeometry(width, height, 2, 2).translate(0, height / 2, 0);
    const uv = g.attributes.uv,
      n = g.attributes.normal,
      p = g.attributes.position;
    for (let k = 0; k < uv.count; k++) {
      uv.setX(k, (uv.getX(k) + i) * 0.5);
      // (a bare crown and a spruce catch less snow and light from above)
      const v = vec(p.getX(k) / width, kind === 'broadleaf' ? 0.82 : 0.4, 0.4).normalize();
      n.setXYZ(k, v.x, v.y, v.z);
    }
    return g.rotateY(angle);
  });
  return mergeGeometries(planes);
}

// The bare tree as it is up close, drawn once from the front and once from the side. Its twigs are thinner than a pixel from afar, so they are blended and not cut out.
function bareSilhouette({ bark, leaves }, tones) {
  bark.computeBoundingBox();
  const { min, max } = bark.boundingBox, half = Math.max(-min.x, max.x, -min.z, max.z), height = max.y, S = 512;
  const map = makeTex(2 * S, S, (c) => {
    const draw = (g, side, step, colour) => {
      const p = g.attributes.position, order = g.index?.array, n = order?.length ?? p.count, at = (i) => (order ? order[i] : i);
      const flat = (i) => [S * (side + 0.5 + (0.5 * (side ? -p.getZ(at(i)) : p.getX(at(i)))) / half), S * (1 - p.getY(at(i)) / height)];
      for (let i = 0; i + 2 < n; i += step) {
        const [a, b, d] = [flat(i), flat(i + 1), flat(i + 2)], y = (p.getY(at(i)) + p.getY(at(i + 1)) + p.getY(at(i + 2))) / 3;
        c.fillStyle = c.strokeStyle = colour(y, i); c.beginPath(); c.moveTo(...a); c.lineTo(...b); c.lineTo(...d); c.closePath(); c.fill(); c.stroke();
      }
    };
    c.lineWidth = 0.5;
    for (const side of [0, 1]) {
      c.save(); c.beginPath(); c.rect(side * S, 0, S, S); c.clip();
      // Limewashed below, as up close.
      draw(bark, side, 3, (y, i) => y < 0.8 ? '#98948a' : tones[(i / 3) % 3]);
      c.globalAlpha = 0.5; draw(leaves, side, 12, (y, i) => ['#6b4a26', '#7d5a2c', '#5a4024'][(i / 12) % 3]); c.restore();
    }
  });
  return { map, extent: [2 * half, height] };
}

export function treeTexture(file) {
  const texture = new THREE.TextureLoader().load(new URL('../textures/' + file, import.meta.url).href);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 4;
  return texture;
}

// the tree sways in the wind (world-kit.js SWAY_GLSL), after whatever else the material does to its shader
export function swaying(mat) {
  const before = mat.onBeforeCompile, key = 'sway:' + before.toString();
  mat.customProgramCacheKey = () => key; // (bark and leaves share this wrapper's code, so the default key wouldn't tell them apart)
  mat.onBeforeCompile = (shader, renderer) => {
    before.call(mat, shader, renderer); Object.assign(shader.uniforms, flowUniforms);
    shader.vertexShader = shader.vertexShader.replace('#include <common>', '#include <common>\nuniform float flowTime, flowWind;').replace('#include <begin_vertex>', '#include <begin_vertex>' + SWAY_GLSL);
  };
  return mat;
}

export function renderRoadsideTrees(scene, trees, height, wear, detailDistance, barkMap = treeTexture('tree-bark.jpg'), tones = ['#4b4138', '#574c42', '#40372f']) {
  if (!trees.length) return () => {};
  const trunk = new THREE.MeshStandardMaterial({ map: barkMap, roughness: 0.97 });
  // Trunks are limewashed to about chest height every spring, with a brushed upper edge.
  trunk.onBeforeCompile = (shader) => {
    shader.vertexShader = 'varying vec3 vTrunk;\n' + shader.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n vTrunk = (instanceMatrix * vec4(transformed, 1.0)).xyz;');
    shader.fragmentShader = 'varying vec3 vTrunk;\n' + shader.fragmentShader.replace('#include <map_fragment>', `#include <map_fragment>
      float brush = 1.12 + 0.05 * sin(vTrunk.x * 41.0 + vTrunk.z * 33.0) + 0.03 * sin(vTrunk.x * 97.0 - vTrunk.z * 71.0);
      float lime = smoothstep(brush + 0.03, brush - 0.03, vTrunk.y) * smoothstep(0.0, 0.22, vTrunk.y);
      diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.62, 0.6, 0.55) * (0.72 + 0.9 * dot(diffuseColor.rgb, vec3(0.33))), 0.86 * lime);`);
  };
  const bark = swaying(trunk);
  function foliage(file, vertexColors, cutoff) {
    const bare = typeof file !== 'string';
    const mat = wear(
      new THREE.MeshStandardMaterial({
        map: bare ? file : treeTexture(file),
        vertexColors,
        side: THREE.DoubleSide,
        roughness: 0.9,
        alphaTest: cutoff,
        transparent: bare,
        depthWrite: !bare,
      }),
      vertexColors ? 'tree' : 'far',
    );
    // The normals describe the volume of a leaf cluster. Keep them facing
    // outwards on both sides as the camera moves around an individual spray.
    const weatherShader = mat.onBeforeCompile;
    mat.onBeforeCompile = (shader) => {
      weatherShader(shader);
      shader.fragmentShader = shader.fragmentShader.replace(
        '#include <normal_fragment_begin>',
        '#include <normal_fragment_begin>\nnormal *= faceDirection;',
      );
      // A small amount of light travels through a backlit leaf. Shade and
      // cloud soften the effect, and the bare winter branches stay opaque.
      if (!bare) shader.fragmentShader = shader.fragmentShader.replace('#include <opaque_fragment>', `#if NUM_DIR_LIGHTS > 0
        vec3 toSun = directionalLights[0].direction;
        float rim = pow(max(0.0, dot(-normalize(vViewPosition), toSun)), 3.0);
        float thin = 1.0 - smoothstep(0.10, 0.60, dot(normal, toSun));
        outgoingLight += diffuseColor.rgb * directionalLights[0].color * vec3(0.23, 0.19, 0.075) * thin * (0.14 + rim);
      #endif
      #include <opaque_fragment>`);
      if (bare) shader.fragmentShader = shader.fragmentShader.replace('#include <alphatest_fragment>', BARE + '#include <alphatest_fragment>');
    };
    const m = swaying(mat), key = m.customProgramCacheKey();
    if (bare) m.customProgramCacheKey = () => key + ':bare'; // (the code above is the same text either way)
    return m;
  }
  const models = species.map((kind) => ({
    ...treeGeometry(kind),
    far: farGeometry(kind),
    leafMaterial: foliage(kind + '-bough.webp', true, 0.26),
    farMaterial: foliage(kind + '-distant.webp', false, 0.23),
  }));
  // 2: a broadleaf in November: bare twigs, and every ninth spray still holding a few brown leaves
  const last = models[0].leaves.clone(), sprays = [];
  for (let i = 0; i < last.index.count; i += 24) if ((i / 24) % 9 === 4) sprays.push(...last.index.array.slice(i, i + 24));
  last.setIndex(sprays);
  const { bark: limbs } = treeGeometry('bare'), silhouette = bareSilhouette({ bark: limbs, leaves: last }, tones);
  models.push({ bark: limbs, leaves: last, far: farGeometry('bare', silhouette.extent), leafMaterial: foliage('broadleaf-bough.webp', true, 0.62), farMaterial: foliage(silhouette.map, false, 0.02) });
  // Trees with a name of their own at the end of the list are kept apart, those called `far` always as silhouettes.
  const cells = new Map();
  for (const t of trees) {
    const ix = Math.floor(t[0] / tileSize),
      iz = Math.floor(t[1] / tileSize),
      group = t[7] ?? '',
      key = ix + ',' + iz + group;
    if (!cells.has(key))
      cells.set(key, { x: ix * tileSize, z: iz * tileSize, group, sets: [[], [], []], near: new THREE.Group(), far: new THREE.Group() });
    cells.get(key).sets[t[3]].push(t);
  }
  const matrix = new THREE.Matrix4(),
    quat = new THREE.Quaternion(),
    tilt = new THREE.Quaternion(),
    ahead = vec(0, 0, 1),
    scale = vec(1, 1, 1),
    p = vec(0, 0, 0),
    tint = new THREE.Color();
  for (const cell of cells.values()) {
    cell.near.name = 'roadside_tree_branches' + cell.group;
    cell.far.name = 'roadside_tree_silhouettes' + cell.group;
    scene.add(cell.near, cell.far);
    cell.sets.forEach((list, k) => {
      if (!list.length) return;
      const m = models[k];
      function batch(group, g, mat) {
        const mesh = new THREE.InstancedMesh(g, mat, list.length);
        mesh.castShadow = mesh.receiveShadow = true;
        group.add(mesh);
        return mesh;
      }
      const wood = batch(cell.near, m.bark, bark),
        leaves = batch(cell.near, m.leaves, m.leafMaterial),
        far = batch(cell.far, m.far, m.farMaterial);
      // All three batches use one immutable placement buffer.
      leaves.instanceMatrix = far.instanceMatrix = wood.instanceMatrix;
      list.forEach(([x, z, size, , wide = 1, autumn, lean = 0], i) => {
        const rand = seeded(Math.floor(x * 97) * 7001 + Math.floor(z * 149));
        quat.setFromAxisAngle(up, rand() * Math.PI * 2).premultiply(tilt.setFromAxisAngle(ahead, lean));
        scale.set(size * wide * (0.86 + 0.25 * rand()), size * (0.88 + 0.27 * rand()), size * wide);
        wood.setMatrixAt(i, matrix.compose(p.set(x, height(x, z), z), quat, scale));
        if (k === 2) tint.setRGB(TWIGS[0] * (0.85 + rand() * 0.3), TWIGS[1] * (0.85 + rand() * 0.3), TWIGS[2] * (0.85 + rand() * 0.3));
        else if (autumn) { const a = AUTUMN[Math.floor(rand() * AUTUMN.length)]; tint.setRGB(a[0], a[1], a[2]); } // (past 1: the bough's green turned yellow and rust)
        else {
          const warm = rand();
          tint.setRGB(0.62 + warm * 0.3, 0.56 + rand() * 0.14, 0.7 - 0.2 * warm);
        }
        leaves.setColorAt(i, tint);
      });
      far.instanceColor = leaves.instanceColor;
      for (const batch of [wood, leaves, far]) batch.computeBoundingSphere();
    });
  }
  let lastX = Infinity,
    lastZ = Infinity;
  function update(x, z) {
    if (Math.abs(x - lastX) < 6 && Math.abs(z - lastZ) < 6) return;
    lastX = x;
    lastZ = z;
    for (const cell of cells.values()) {
      const dx = Math.max(cell.x - x, 0, x - cell.x - tileSize),
        dz = Math.max(cell.z - z, 0, z - cell.z - tileSize);
      const range = detailDistance + (cell.near.visible ? 12 : 0);
      cell.near.visible = cell.group !== 'far' && dx * dx + dz * dz < range * range;
      cell.far.visible = !cell.near.visible;
    }
  }
  update(0, 0);
  return update;
}
