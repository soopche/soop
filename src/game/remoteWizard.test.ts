import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {
  buildRemoteWizardMesh,
  buildRollingBoulderMesh,
  buildSkeletonShieldBarrierMesh,
  buildEarthquakeLineVisual,
  isPointInsideEarthquakeStrip,
  resolveEquippedGearSnapshot,
  isMobileTouchDevice,
  computeRendererGraphicsConfig,
  LOOT_WALKOVER_PICKUP_RADIUS,
  LOOT_HOVER_AMPLITUDE,
  resolveLootVisualKind,
  getLootVisualConfig,
  createLootAssetCache,
  buildLowPolyLootMesh,
  disposeLootAssetCache,
  type LootVisualKind,
  isDaytimeStage,
  AMBIENT_CRITTER_XP_REWARD,
  AMBIENT_CRITTER_RESPAWN_SEC,
  AMBIENT_BIRD_HIT_RADIUS,
  AMBIENT_SCARAB_HIT_RADIUS,
  AMBIENT_BIRD_ZONE_COUNT,
  AMBIENT_SCARAB_ZONE_COUNT,
  createCritterAssetCache,
  buildForestBirdMesh,
  buildDungeonScarabMesh,
  disposeCritterAssetCache,
  DROP_TARGET_DISTANCE_M,
  DROP_WALL_BUFFER_M,
  DROP_FLOOR_Y,
  DROP_LOCAL_PICKUP_LOCK_SEC,
  computeSafeGroundDropPosition,
} from './world3d';
import { EQUIPMENT_CATALOG, STONE_CRUSHER_BOULDER_RADIUS } from './spells';

function countGroupTriangles(root: THREE.Object3D): { meshes: number; triangles: number } {
  let meshes = 0;
  let triangles = 0;
  root.traverse((child) => {
    if (child instanceof THREE.Mesh && child.geometry) {
      meshes += 1;
      const idx = child.geometry.getIndex();
      if (idx) {
        triangles += idx.count / 3;
      } else {
        const pos = child.geometry.getAttribute('position');
        if (pos) triangles += pos.count / 3;
      }
    }
  });
  return { meshes, triangles };
}

test('buildRemoteWizardMesh lightweight mode builds 5-mesh silhouette for medium/ultralow graphics', () => {
  const light = buildRemoteWizardMesh('wand_ollivander', false);
  const stats = countGroupTriangles(light);
  assert.equal(stats.meshes, 5);
  assert.ok(stats.triangles > 0 && stats.triangles < 400);
});

test('buildRemoteWizardMesh detailed mode builds <800-tri faceted Heroic Wizard grounded at y=0 with staff gem color', () => {
  const detailedYew = buildRemoteWizardMesh('wand_ancient_yew', true);
  detailedYew.updateMatrixWorld(true);

  const stats = countGroupTriangles(detailedYew);
  assert.ok(stats.meshes >= 20, `expected articulated wizard meshes, got ${stats.meshes}`);
  assert.ok(
    stats.triangles < 800,
    `expected detailed remote wizard under 800 triangles, got ${stats.triangles}`
  );

  // Every mesh material uses flatShading: true
  detailedYew.traverse((child) => {
    if (child instanceof THREE.Mesh) {
      const mat = child.material as THREE.MeshStandardMaterial;
      assert.equal(mat.flatShading, true);
    }
  });

  // Grounded flush at y=0 and fits cleanly below overhead HP bar (y=3.35)
  const box = new THREE.Box3().setFromObject(detailedYew);
  assert.ok(Math.abs(box.min.y) < 0.02, `expected boots grounded near y=0, got min.y=${box.min.y}`);
  assert.ok(box.max.y > 2.5 && box.max.y < 3.15, `expected height ~2.85m, got max.y=${box.max.y}`);

  // Staff crystal gem reflects EQUIPMENT_CATALOG[staffId].gemColor
  const yewGem = detailedYew.getObjectByName('staff_crystal_gem') as THREE.Mesh | undefined;
  assert.ok(yewGem, 'staff_crystal_gem must exist');
  const yewGemMat = yewGem.material as THREE.MeshStandardMaterial;
  assert.equal(
    `#${yewGemMat.color.getHexString()}`,
    EQUIPMENT_CATALOG.wand_ancient_yew.gemColor.toLowerCase()
  );

  // Unknown staffId falls back to '#38bdf8'
  const fallbackWizard = buildRemoteWizardMesh('unknown_staff_id', true);
  const fallbackGem = fallbackWizard.getObjectByName('staff_crystal_gem') as THREE.Mesh | undefined;
  assert.ok(fallbackGem);
  const fallbackGemMat = fallbackGem.material as THREE.MeshStandardMaterial;
  assert.equal(`#${fallbackGemMat.color.getHexString()}`, '#38bdf8');
});

test('buildRollingBoulderMesh creates giant ~1.45m radius granite boulder with glowing orange crack crystals inside rollPivot', () => {
  const { group, rollPivot } = buildRollingBoulderMesh();
  group.updateMatrixWorld(true);
  assert.equal(group.children.includes(rollPivot), true);

  const core = rollPivot.getObjectByName('boulder_granite_core') as THREE.Mesh | undefined;
  assert.ok(core, 'granite core mesh must exist');

  const coreBox = new THREE.Box3().setFromObject(core);
  const halfHeight = (coreBox.max.y - coreBox.min.y) / 2;
  assert.ok(
    Math.abs(halfHeight - STONE_CRUSHER_BOULDER_RADIUS) < 0.2,
    `expected boulder core radius ~${STONE_CRUSHER_BOULDER_RADIUS}, got ${halfHeight}`
  );

  const stats = countGroupTriangles(group);
  assert.ok(stats.meshes >= 7, 'boulder should include granite core plus crack crystals');
});

test('buildSkeletonShieldBarrierMesh creates curved translucent cyan-gold barrier strictly in front (+Z) and hidden by default', () => {
  const barrier = buildSkeletonShieldBarrierMesh();
  assert.equal(barrier.visible, false, 'shield barrier must start hidden');
  const mat = barrier.material as THREE.MeshStandardMaterial;
  assert.equal(mat.transparent, true);
  assert.equal(mat.opacity, 0.42);
  assert.equal(mat.emissive.getHex(), 0x38bdf8);

  barrier.visible = true;
  barrier.updateMatrixWorld(true);
  const box = new THREE.Box3().setFromObject(barrier);
  assert.ok(box.min.z > 0, `curved shield arc must stay in front (+Z) of skeleton, got min.z=${box.min.z}`);
  assert.ok(box.max.z > 1.1, `curved shield arc must protrude forward along +Z, got max.z=${box.max.z}`);
});

test('buildEarthquakeLineVisual places warning strip and hidden rock spikes strictly FORWARD along +Z and isPointInsideEarthquakeStrip covers entire rotated strip with zero gaps', () => {
  const length = 14.5;
  const width = 2.4;
  const { group, stripMesh, spikesGroup } = buildEarthquakeLineVisual(length, width);
  group.updateMatrixWorld(true);

  assert.equal(spikesGroup.visible, false, 'earthquake rock spikes must start hidden during telegraph');
  assert.equal(stripMesh.position.x, 0);
  assert.equal(stripMesh.position.y, 0.04);
  assert.equal(stripMesh.position.z, length / 2);

  const stripBox = new THREE.Box3().setFromObject(stripMesh);
  assert.ok(
    stripBox.min.z >= -0.01 && stripBox.max.z >= length - 0.05,
    `earthquake floor strip must extend strictly forward along +Z [0, ${length}], got [${stripBox.min.z}, ${stripBox.max.z}]`
  );
  assert.ok(
    Math.abs(stripBox.min.x + width / 2) < 0.01 && Math.abs(stripBox.max.x - width / 2) < 0.01,
    `earthquake floor strip width must span [-${width / 2}, +${width / 2}], got [${stripBox.min.x}, ${stripBox.max.x}]`
  );

  spikesGroup.visible = true;
  group.updateMatrixWorld(true);
  assert.ok(spikesGroup.children.length >= 30, 'spikesGroup must densely fill the strip with staggered rows');
  const spikesBox = new THREE.Box3().setFromObject(spikesGroup);
  assert.ok(
    spikesBox.min.z > 0 && spikesBox.max.z <= length,
    `earthquake rock spikes must align strictly forward along +Z, got [${spikesBox.min.z}, ${spikesBox.max.z}]`
  );

  // Rotate and translate group in world space, then test continuous hitbox via worldToLocal()
  const dir = new THREE.Vector3(0.6, 0, -0.8).normalize();
  const origin = new THREE.Vector3(12, 0.06, -5);
  group.position.copy(origin);
  group.rotation.y = Math.atan2(dir.x, dir.z);
  group.updateMatrixWorld(true);

  const right = new THREE.Vector3(dir.z, 0, -dir.x);
  const scratch = new THREE.Vector3();

  // Every 0.25m along the entire length (including gaps between spike rows) and on both edges must hit
  for (let d = 0; d <= length; d += 0.25) {
    for (const lat of [-width * 0.5, 0, width * 0.5]) {
      const worldPoint = origin
        .clone()
        .addScaledVector(dir, d)
        .addScaledVector(right, lat);
      worldPoint.y = 0.0;
      assert.equal(
        isPointInsideEarthquakeStrip(group, worldPoint, length, width, scratch),
        true,
        `expected hit at forward=${d}, lateral=${lat}`
      );
    }
  }

  // Outside lateral margin (> width/2 + 0.55) must NOT hit
  const outsideSide = origin
    .clone()
    .addScaledVector(dir, length * 0.5)
    .addScaledVector(right, width * 0.5 + 0.75);
  outsideSide.y = 0;
  assert.equal(isPointInsideEarthquakeStrip(group, outsideSide, length, width, scratch), false);

  // Far behind origin (< -0.45) must NOT hit
  const behind = origin.clone().addScaledVector(dir, -1.0);
  behind.y = 0;
  assert.equal(isPointInsideEarthquakeStrip(group, behind, length, width, scratch), false);

  // Airborne player (y >= 3.2) must NOT hit
  const airborne = origin.clone().addScaledVector(dir, length * 0.5);
  airborne.y = 3.5;
  assert.equal(isPointInsideEarthquakeStrip(group, airborne, length, width, scratch), false);
});

test('computeRendererGraphicsConfig caps mobile high DPR at 1.35 and disables shadows while preserving desktop settings', () => {
  const mobileHigh = computeRendererGraphicsConfig('high', 3, false, true);
  assert.equal(mobileHigh.pixelRatio, 1.35);
  assert.equal(mobileHigh.shadowsEnabled, false);
  assert.equal(mobileHigh.cameraFar, 160);

  const mobileLowDpr = computeRendererGraphicsConfig('high', 1.0, false, true);
  assert.equal(mobileLowDpr.pixelRatio, 1.0);
  assert.equal(mobileLowDpr.shadowsEnabled, false);

  const desktopHigh = computeRendererGraphicsConfig('high', 3, false, false);
  assert.equal(desktopHigh.pixelRatio, 2);
  assert.equal(desktopHigh.shadowsEnabled, true);

  const swGlHigh = computeRendererGraphicsConfig('high', 2, true, false);
  assert.equal(swGlHigh.pixelRatio, 1);
  assert.equal(swGlHigh.shadowsEnabled, false);

  const med = computeRendererGraphicsConfig('medium', 2, false, true);
  assert.equal(med.pixelRatio, 0.85);
  assert.equal(med.shadowsEnabled, false);

  const ultra = computeRendererGraphicsConfig('ultralow', 2, false, true);
  assert.equal(ultra.pixelRatio, 0.5);
  assert.equal(ultra.shadowsEnabled, false);
  assert.equal(ultra.imageRendering, 'pixelated');
});

test('isMobileTouchDevice detects coarse pointer and touch points safely', () => {
  const g = globalThis as unknown as {
    window?: Record<string, unknown>;
    navigator?: Record<string, unknown>;
  };
  const prevWindow = g.window;
  const prevNavigator = g.navigator;
  const navDesc = Object.getOwnPropertyDescriptor(globalThis, 'navigator');

  try {
    g.window = { matchMedia: () => ({ matches: false }) };
    Object.defineProperty(globalThis, 'navigator', {
      value: { maxTouchPoints: 0 },
      configurable: true,
      writable: true,
    });
    assert.equal(isMobileTouchDevice(), false);

    g.window = { matchMedia: () => ({ matches: true }) };
    assert.equal(isMobileTouchDevice(), true);

    g.window = { matchMedia: () => ({ matches: false }) };
    Object.defineProperty(globalThis, 'navigator', {
      value: { maxTouchPoints: 5 },
      configurable: true,
      writable: true,
    });
    assert.equal(isMobileTouchDevice(), true);
  } finally {
    g.window = prevWindow;
    if (navDesc) {
      Object.defineProperty(globalThis, 'navigator', navDesc);
    } else {
      g.navigator = prevNavigator;
    }
  }
});

test('Low-poly loot drop cache builds all 9 resource types + gem fallback with flatShading, no shadows, no PointLights, and shared GPU buffers', () => {
  assert.equal(LOOT_WALKOVER_PICKUP_RADIUS, 1.45);
  assert.equal(LOOT_HOVER_AMPLITUDE, 0.04);

  // Mapping checks
  assert.equal(resolveLootVisualKind('ancient_wood'), 'ancient_wood');
  assert.equal(resolveLootVisualKind('mandrake_root'), 'mandrake_root');
  assert.equal(resolveLootVisualKind('bone'), 'bone');
  assert.equal(resolveLootVisualKind('dark_core_shard', 'skeleton_archer'), 'bone');
  assert.equal(resolveLootVisualKind('earth_essence', 'skeleton_hammer_shield'), 'bone');
  assert.equal(resolveLootVisualKind('ore'), 'ore');
  assert.equal(resolveLootVisualKind('earth_essence'), 'ore');
  assert.equal(resolveLootVisualKind('gargoyle_heart'), 'ore');
  assert.equal(resolveLootVisualKind('crystal_shards'), 'crystal_shards');
  assert.equal(resolveLootVisualKind('dark_core_shard'), 'crystal_shards');
  assert.equal(resolveLootVisualKind('ice_dragon_scale'), 'crystal_shards');
  assert.equal(resolveLootVisualKind('wolf_fur'), 'wolf_fur');
  assert.equal(resolveLootVisualKind('bear_hide'), 'wolf_fur');
  assert.equal(resolveLootVisualKind('rat_hair'), 'wolf_fur');
  assert.equal(resolveLootVisualKind('beast_claw'), 'beast_claw');
  assert.equal(resolveLootVisualKind('tusk'), 'beast_claw');
  assert.equal(resolveLootVisualKind('boar_tusk'), 'beast_claw');
  assert.equal(resolveLootVisualKind('beast_meat'), 'beast_meat');
  assert.equal(resolveLootVisualKind('rat_meat'), 'beast_meat');
  assert.equal(resolveLootVisualKind('boar_meat'), 'beast_meat');
  assert.equal(resolveLootVisualKind('bear_meat'), 'beast_meat');
  assert.equal(resolveLootVisualKind('bat_meat'), 'beast_meat');
  assert.equal(resolveLootVisualKind('health_potion'), 'potion_red');
  assert.equal(resolveLootVisualKind('mana_potion'), 'potion_blue');
  assert.equal(resolveLootVisualKind('buff_potion'), 'potion_green');
  assert.equal(resolveLootVisualKind('bird_meat'), 'bird_meat');
  assert.equal(resolveLootVisualKind('scarab_meat'), 'scarab_meat');
  assert.equal(resolveLootVisualKind('unknown_relic'), 'gem');

  const cache = createLootAssetCache();
  const allKinds: LootVisualKind[] = [
    'ancient_wood',
    'mandrake_root',
    'bone',
    'ore',
    'crystal_shards',
    'wolf_fur',
    'beast_claw',
    'beast_meat',
    'bird_meat',
    'scarab_meat',
    'potion_red',
    'potion_blue',
    'potion_green',
    'gem',
  ];

  for (const kind of allKinds) {
    const cfg = getLootVisualConfig(kind);
    assert.ok(cfg.scale >= 0.8 && cfg.scale <= 1.15, `${kind} scale ${cfg.scale} out of 0.8..1.15`);
    assert.ok(cfg.groundY >= 0.08 && cfg.groundY <= 0.2, `${kind} groundY ${cfg.groundY} not resting near floor`);

    const a = buildLowPolyLootMesh(cache, kind, '#f59e0b');
    const b = buildLowPolyLootMesh(cache, kind, '#f59e0b');
    const stats = countGroupTriangles(a);
    assert.ok(stats.meshes >= 1, `${kind} should build at least 1 mesh`);
    assert.ok(stats.triangles > 0 && stats.triangles <= 220, `${kind} should stay ultra low-poly (${stats.triangles} tris)`);

    const meshesA: THREE.Mesh[] = [];
    const meshesB: THREE.Mesh[] = [];
    a.traverse((child) => {
      assert.equal(child instanceof THREE.PointLight, false, `${kind} must have zero PointLights`);
      if (child instanceof THREE.Mesh) {
        meshesA.push(child);
        assert.equal(child.castShadow, false, `${kind} mesh castShadow must be false`);
        assert.equal(child.receiveShadow, false, `${kind} mesh receiveShadow must be false`);
        assert.equal(child.userData.sharedLootAsset, true, `${kind} mesh must be tagged as sharedLootAsset`);
        if (child.material instanceof THREE.MeshStandardMaterial) {
          assert.equal(child.material.flatShading, true, `${kind} standard material must use flatShading`);
        }
      }
    });
    b.traverse((child) => {
      if (child instanceof THREE.Mesh) meshesB.push(child);
    });
    assert.equal(meshesA.length, meshesB.length);
    for (let i = 0; i < meshesA.length; i++) {
      assert.strictEqual(meshesA[i].geometry, meshesB[i].geometry, `${kind} mesh ${i} must share cached geometry`);
      assert.strictEqual(meshesA[i].material, meshesB[i].material, `${kind} mesh ${i} must share cached material`);
    }
  }

  disposeLootAssetCache(cache);
  assert.equal(cache.gemMaterials.size, 0);
});

test('Day/Night stage predicate and ultra-low-poly ambient critters (forest bird & dungeon scarab)', () => {
  // Levels 0, 1, 2 are Daytime; Levels 3+ are Nighttime
  assert.equal(isDaytimeStage(0), true);
  assert.equal(isDaytimeStage(1), true);
  assert.equal(isDaytimeStage(2), true);
  assert.equal(isDaytimeStage(3), false);
  assert.equal(isDaytimeStage(4), false);
  assert.equal(isDaytimeStage(5), false);

  // Critter gameplay constants
  assert.equal(AMBIENT_CRITTER_XP_REWARD, 18);
  assert.equal(AMBIENT_CRITTER_RESPAWN_SEC, 40.0);
  assert.equal(AMBIENT_BIRD_HIT_RADIUS, 0.8);
  assert.equal(AMBIENT_SCARAB_HIT_RADIUS, 0.75);
  assert.equal(AMBIENT_BIRD_ZONE_COUNT, 3);
  assert.equal(AMBIENT_SCARAB_ZONE_COUNT, 4);

  const cache = createCritterAssetCache();
  const birdA = buildForestBirdMesh(cache);
  const birdB = buildForestBirdMesh(cache);
  const scarabA = buildDungeonScarabMesh(cache);
  const scarabB = buildDungeonScarabMesh(cache);

  // Bird has animated left/right wing pivots, stays ultra-low-poly, shares geometries/materials, zero shadows/PointLights
  assert.ok(birdA.leftWingPivot && birdA.rightWingPivot);
  const birdStats = countGroupTriangles(birdA.group);
  assert.ok(birdStats.meshes >= 10 && birdStats.triangles <= 260, `bird tris=${birdStats.triangles}`);

  const birdMeshesA: THREE.Mesh[] = [];
  const birdMeshesB: THREE.Mesh[] = [];
  birdA.group.traverse((child) => {
    assert.equal(child instanceof THREE.PointLight, false, 'bird must have zero PointLights');
    if (child instanceof THREE.Mesh) {
      birdMeshesA.push(child);
      assert.equal(child.castShadow, false);
      assert.equal(child.receiveShadow, false);
      assert.equal(child.userData.sharedCritterAsset, true);
      if (child.material instanceof THREE.MeshStandardMaterial) {
        assert.equal(child.material.flatShading, true);
      }
    }
  });
  birdB.group.traverse((child) => {
    if (child instanceof THREE.Mesh) birdMeshesB.push(child);
  });
  assert.equal(birdMeshesA.length, birdMeshesB.length);
  for (let i = 0; i < birdMeshesA.length; i++) {
    assert.strictEqual(birdMeshesA[i].geometry, birdMeshesB[i].geometry);
    assert.strictEqual(birdMeshesA[i].material, birdMeshesB[i].material);
  }

  // Scarab has 6 leg pivots, glowing cyan-emerald eyes/runes, shares geometries/materials, zero shadows/PointLights
  assert.equal(scarabA.legPivots.length, 6);
  const scarabStats = countGroupTriangles(scarabA.group);
  assert.ok(scarabStats.meshes >= 14 && scarabStats.triangles <= 300, `scarab tris=${scarabStats.triangles}`);

  const scarabMeshesA: THREE.Mesh[] = [];
  const scarabMeshesB: THREE.Mesh[] = [];
  scarabA.group.traverse((child) => {
    assert.equal(child instanceof THREE.PointLight, false, 'scarab must have zero PointLights');
    if (child instanceof THREE.Mesh) {
      scarabMeshesA.push(child);
      assert.equal(child.castShadow, false);
      assert.equal(child.receiveShadow, false);
      assert.equal(child.userData.sharedCritterAsset, true);
      if (child.material instanceof THREE.MeshStandardMaterial) {
        assert.equal(child.material.flatShading, true);
      }
    }
  });
  scarabB.group.traverse((child) => {
    if (child instanceof THREE.Mesh) scarabMeshesB.push(child);
  });
  assert.equal(scarabMeshesA.length, scarabMeshesB.length);
  for (let i = 0; i < scarabMeshesA.length; i++) {
    assert.strictEqual(scarabMeshesA[i].geometry, scarabMeshesB[i].geometry);
    assert.strictEqual(scarabMeshesA[i].material, scarabMeshesB[i].material);
  }

  disposeCritterAssetCache(cache);
});

test('computeSafeGroundDropPosition places dropped items 2.4m ahead on floor y=0.12 and stops 0.55m before walls without clipping', () => {
  assert.equal(DROP_TARGET_DISTANCE_M, 2.4);
  assert.equal(DROP_WALL_BUFFER_M, 0.55);
  assert.equal(DROP_FLOOR_Y, 0.12);
  assert.equal(DROP_LOCAL_PICKUP_LOCK_SEC, 2.5);

  // 1. Open space -> exact 2.4m forward along normalized XZ look direction, y = 0.12
  const openPos = computeSafeGroundDropPosition(10, 20, 0, -5, []);
  assert.ok(Math.abs(openPos.x - 10) < 0.01);
  assert.ok(Math.abs(openPos.z - (20 - 2.4)) < 0.01);
  assert.equal(openPos.y, 0.12);

  // 2. Wall blocking 1.5m ahead (z in [-1.5, -3.5]) -> stops >= 0.55m in front of wall face (z >= -1.5 + 0.55 = -0.95)
  const frontWall = [{ minX: -5, maxX: 5, minZ: -3.5, maxZ: -1.5 }];
  const wallBlocked = computeSafeGroundDropPosition(0, 0, 0, -1, frontWall);
  assert.equal(wallBlocked.y, 0.12);
  assert.ok(
    wallBlocked.z >= -1.5 + 0.54,
    `Expected drop z >= -0.96 (0.55m buffer from wall maxZ=-1.5), got ${wallBlocked.z}`
  );
  assert.ok(wallBlocked.z <= 0.01, `Expected drop ahead of player (z <= 0), got ${wallBlocked.z}`);

  // 3. Player hugging wall at 0.35m -> never clips inside wall, safely stays outside with buffer
  const closeWall = [{ minX: 0.35, maxX: 2.35, minZ: -5, maxZ: 5 }];
  const closeDrop = computeSafeGroundDropPosition(0, 0, 1, 0, closeWall);
  assert.equal(closeDrop.y, 0.12);
  assert.ok(
    closeDrop.x <= 0.35 - 0.54,
    `Expected drop x <= -0.19 (pushed out by 0.55m wall buffer), got ${closeDrop.x}`
  );

  // 4. Arena boundary clamp keeps drop inside arena floor
  const arenaDrop = computeSafeGroundDropPosition(21.5, 0, 1, 0, [], 22.5);
  assert.equal(arenaDrop.y, 0.12);
  assert.ok(Math.hypot(arenaDrop.x, arenaDrop.z) <= 22.51);
});

test('resolveEquippedGearSnapshot validates equipment IDs against catalogs and computes all derived bonuses', () => {
  const valid = resolveEquippedGearSnapshot({
    staff: 'staff_frost_dragon',
    robe: 'robe_3',
    gloves: 'gloves_3',
    ring: 'ring_2',
    boots: 'boots_2',
  });
  assert.equal(valid.cleanEquipped.staff, 'staff_frost_dragon');
  assert.equal(valid.cleanEquipped.robe, 'robe_3');
  assert.equal(valid.cleanEquipped.gloves, 'gloves_3');
  assert.equal(valid.cleanEquipped.ring, 'ring_2');
  assert.equal(valid.cleanEquipped.boots, 'boots_2');
  assert.equal(valid.bonuses.staffId, 'staff_frost_dragon');
  assert.equal(valid.bonuses.gemColor, EQUIPMENT_CATALOG.staff_frost_dragon.gemColor);
  assert.ok(valid.bonuses.bonusMaxHp > 0);
  assert.ok(valid.bonuses.bonusMaxMp > 0);
  assert.ok(valid.bonuses.mpRegenBonus > 0);
  assert.ok(valid.bonuses.moveSpeedBonusPercent > 0);
  assert.ok(valid.bonuses.damageReductionPercent > 0);
  assert.ok(valid.bonuses.spellDamageMultiplier > EQUIPMENT_CATALOG.staff_frost_dragon.powerBonus);

  // Invalid IDs and slot mismatches safely fall back without throwing
  const sanitized = resolveEquippedGearSnapshot({
    staff: 'nonexistent_staff',
    robe: 'boots_1', // wrong slot
    gloves: 'invalid_item',
    ring: null,
    boots: 'boots_1',
  });
  assert.equal(sanitized.cleanEquipped.staff, 'wand_ollivander');
  assert.equal(sanitized.cleanEquipped.robe, null);
  assert.equal(sanitized.cleanEquipped.gloves, null);
  assert.equal(sanitized.cleanEquipped.ring, null);
  assert.equal(sanitized.cleanEquipped.boots, 'boots_1');
  assert.equal(sanitized.bonuses.gemColor, EQUIPMENT_CATALOG.wand_ollivander.gemColor);
});






