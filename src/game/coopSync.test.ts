import test from 'node:test';
import assert from 'node:assert/strict';
import {
  clearCoopWorldSnapshotForRoom,
  computeCoopEnemySyncDiff,
  electAuthoritativeHostId,
  loadCoopWorldSnapshotForRoom,
  loadLatestCoopWorldSnapshot,
  resolveCoopResumeSpawnPosition,
  sanitizeCoopWorldSnapshot,
  saveCoopWorldSnapshotToStorage,
  shouldPauseSimulationOnOverlay,
  summarizeCoopSave,
  type CoopWorldSnapshot,
  type StorageLike,
} from './coopSync';

function createMockStorage(): StorageLike & { store: Map<string, string> } {
  const store = new Map<string, string>();
  return {
    store,
    getItem: (k: string) => store.get(k) ?? null,
    setItem: (k: string, v: string) => {
      store.set(k, v);
    },
    removeItem: (k: string) => {
      store.delete(k);
    },
  };
}

function makeSampleSnapshot(overrides: Partial<CoopWorldSnapshot> = {}): CoopWorldSnapshot {
  return {
    version: 1,
    savedAtMs: 1730000000000,
    roomCode: '42',
    hostProfileId: 'prof_dad',
    hostName: 'Архимаг',
    mapMode: 'labyrinth',
    labyrinthStage: 2,
    difficultyTier: 1,
    labyrinthMultiplayerMode: 'shared',
    enemies: [
      {
        id: 'lab_s2_e0',
        archetype: 'fire_archer',
        stage: 2,
        hp: 420,
        maxHp: 580,
        baseMaxHp: 220,
        x: 12.5,
        y: 0,
        z: -8.25,
        state: 'chase',
        killed: false,
        eliteAffix: 'vampiric',
        hasSplitWorm: false,
      },
      {
        id: 'lab_s2_e1',
        archetype: 'rat_swarmer',
        stage: 2,
        hp: 0,
        maxHp: 120,
        baseMaxHp: 120,
        x: 4,
        y: 0,
        z: -2,
        state: 'ko',
        killed: true,
        eliteAffix: null,
        hasSplitWorm: false,
      },
    ],
    killedEnemyIds: ['lab_s2_e1', 'lab_s2_e9'],
    campfires: [{ id: 'cf_1', x: 10, z: -6, isLit: true }],
    bed: { id: 'bed_1', x: 11.5, z: -6, rotY: 1.5 },
    builtWalls: [{ id: 'wall_1', x: 9, z: -5, rotY: 0, isBuilt: true }],
    openedChestIds: ['chest_s2_0'],
    activatedRuneButtonIds: ['rune_s2_1'],
    triggeredFloorTrapIds: ['trap_s2_0'],
    disabledLaserTrapIds: ['laser_s2_0'],
    harvestedNodes: [{ id: 'node_0', cooldown: 45.2 }],
    explodedBarrelIds: ['barrel_s2_0'],
    critters: [
      { id: 'critter_bird_0', kind: 'bird', alive: false, respawnTimer: 21.5 },
      { id: 'critter_scarab_1', kind: 'scarab', alive: true, respawnTimer: 0 },
    ],
    droppedLoot: [{ syncId: 'loot_bird_1', reagentId: 'rat_meat', amount: 1, x: 3.5, z: -4.1 }],
    ...overrides,
  };
}

test('sanitizeCoopWorldSnapshot validates fields, clamps values, and merges killed enemies', () => {
  assert.equal(sanitizeCoopWorldSnapshot(null), null);
  assert.equal(sanitizeCoopWorldSnapshot({ roomCode: '7' }), null);

  const raw = {
    ...makeSampleSnapshot(),
    roomCode: 'room-88',
    labyrinthStage: 99,
    enemies: [
      {
        id: 'e_elite',
        archetype: 'golem_tank',
        hp: 99999,
        maxHp: 500,
        baseMaxHp: 200,
        eliteAffix: 'swift',
        x: 1.23456,
        y: 0,
        z: -2.9876,
      },
      {
        id: 'e_bad_affix',
        archetype: 'rat_swarmer',
        hp: 0,
        maxHp: 80,
        eliteAffix: 'invalid_affix',
      },
    ],
    droppedLoot: [
      { syncId: 'valid', reagentId: 'rat_meat', amount: 2, x: 1, z: 2 },
      { syncId: 'invalid', reagentId: 'not_a_real_reagent', amount: 1, x: 0, z: 0 },
    ],
  };

  const clean = sanitizeCoopWorldSnapshot(raw);
  assert.ok(clean);
  assert.equal(clean.roomCode, '88');
  assert.equal(clean.labyrinthStage, 1);
  assert.equal(clean.enemies.length, 2);
  assert.equal(clean.enemies[0].hp, 500);
  assert.equal(clean.enemies[0].eliteAffix, 'swift');
  assert.equal(clean.enemies[1].eliteAffix, null);
  assert.equal(clean.enemies[1].killed, true);
  assert.ok(clean.killedEnemyIds.includes('e_bad_affix'));
  assert.equal(clean.droppedLoot.length, 1);
  assert.equal(clean.droppedLoot[0].syncId, 'valid');
});

test('save, load, latest, and clear co-op snapshots work reliably per room code', () => {
  const storage = createMockStorage();
  const snap42 = makeSampleSnapshot({ roomCode: '42', labyrinthStage: 3 });
  const snap77 = makeSampleSnapshot({ roomCode: '77', labyrinthStage: 4 });

  assert.equal(saveCoopWorldSnapshotToStorage(snap42, storage), true);
  assert.equal(saveCoopWorldSnapshotToStorage(snap77, storage), true);

  const loaded42 = loadCoopWorldSnapshotForRoom('42', storage);
  assert.ok(loaded42);
  assert.equal(loaded42.labyrinthStage, 3);
  assert.equal(loaded42.campfires[0].isLit, true);
  assert.equal(loaded42.critters[0].alive, false);

  const latest = loadLatestCoopWorldSnapshot(storage);
  assert.ok(latest);
  assert.equal(latest.roomCode, '77');

  const summary = summarizeCoopSave(loaded42);
  assert.equal(summary.roomCode, '42');
  assert.equal(summary.stage, 3);
  assert.equal(summary.aliveEnemiesCount, 1);
  assert.equal(summary.killedEnemiesCount, 2);
  assert.equal(summary.hasCampfire, true);
  assert.equal(summary.hasLitCampfire, true);

  clearCoopWorldSnapshotForRoom('77', storage);
  assert.equal(loadCoopWorldSnapshotForRoom('77', storage), null);
  assert.equal(loadLatestCoopWorldSnapshot(storage), null);
  assert.ok(loadCoopWorldSnapshotForRoom('42', storage));
});

test('resolveCoopResumeSpawnPosition spawns beside campfire when placed, or at level start otherwise', () => {
  const withCampfire = resolveCoopResumeSpawnPosition(
    { campfires: [{ id: 'cf_1', x: 10, z: -6, isLit: false }] },
    0,
    -20
  );
  assert.deepEqual(withCampfire, { x: 11.8, z: -4.2, atCampfire: true });

  const withoutCampfire = resolveCoopResumeSpawnPosition({ campfires: [] }, 2.5, -18.5);
  assert.deepEqual(withoutCampfire, { x: 2.5, z: -18.5, atCampfire: false });
});

test('shouldPauseSimulationOnOverlay disables pause only in shared co-op rooms', () => {
  assert.equal(
    shouldPauseSimulationOnOverlay({ isCoopRoomActive: true, labyrinthMultiplayerMode: 'shared' }),
    false
  );
  assert.equal(
    shouldPauseSimulationOnOverlay({ isCoopRoomActive: false, labyrinthMultiplayerMode: 'shared' }),
    true
  );
  assert.equal(
    shouldPauseSimulationOnOverlay({ isCoopRoomActive: true, labyrinthMultiplayerMode: 'parallel' }),
    true
  );
});

test('electAuthoritativeHostId strictly prioritizes room creator (isHost: true) over earlier joiners', () => {
  assert.equal(
    electAuthoritativeHostId([
      { id: 'guest_early', joinedAtMs: 1000, isHost: false },
      { id: 'creator_host', joinedAtMs: 9000, isHost: true },
    ]),
    'creator_host'
  );

  assert.equal(
    electAuthoritativeHostId([
      { id: 'peer_b', joinedAtMs: 2000 },
      { id: 'peer_a', joinedAtMs: 1500 },
    ]),
    'peer_a'
  );

  assert.equal(electAuthoritativeHostId([]), null);
});

test('computeCoopEnemySyncDiff reconciles elite affix, maxHp, vampiric heals, and KOs', () => {
  // Client spawned normal mob (maxHp 100, eliteAffix null), Host has elite mob (maxHp 260, vampiric)
  const eliteUpgrade = computeCoopEnemySyncDiff(
    { hp: 100, maxHp: 100, eliteAffix: null, isKo: false },
    { hp: 210, maxHp: 260, eliteAffix: 'vampiric', killed: false }
  );
  assert.equal(eliteUpgrade.shouldKill, false);
  assert.equal(eliteUpgrade.shouldRebuildEliteVisuals, true);
  assert.equal(eliteUpgrade.nextEliteAffix, 'vampiric');
  assert.equal(eliteUpgrade.nextMaxHp, 260);
  assert.equal(eliteUpgrade.nextHp, 210);
  assert.equal(eliteUpgrade.hpChanged, true);

  // Client spawned elite mob by mistake, Host has normal mob
  const eliteDowngrade = computeCoopEnemySyncDiff(
    { hp: 240, maxHp: 260, eliteAffix: 'swift', isKo: false },
    { hp: 100, maxHp: 100, eliteAffix: null, killed: false }
  );
  assert.equal(eliteDowngrade.shouldRebuildEliteVisuals, true);
  assert.equal(eliteDowngrade.nextEliteAffix, null);
  assert.equal(eliteDowngrade.nextMaxHp, 100);
  assert.equal(eliteDowngrade.nextHp, 100);

  // Host reports enemy dead even if client still had HP left
  const hostKill = computeCoopEnemySyncDiff(
    { hp: 50, maxHp: 100, eliteAffix: null, isKo: false },
    { hp: 0, maxHp: 100, eliteAffix: null, killed: true }
  );
  assert.equal(hostKill.shouldKill, true);
  assert.equal(hostKill.nextHp, 0);
  assert.equal(hostKill.shouldRebuildEliteVisuals, false);
});
