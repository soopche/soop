import React, { memo, useEffect, useMemo, useRef, useState, useCallback } from 'react';
import {
  advanceQuestProgress,
  AimSurfaceTarget,
  BED_WOOD_COST,
  CAMPFIRE_WOOD_COST,
  DASH_COOLDOWN_SEC,
  KIDS_DASH_COOLDOWN_SEC,
  CampfireRecipeId,
  CookedBatFoodItem,
  CookedBearFoodItem,
  CookedBoarFoodItem,
  CookedRatFoodItem,
  CraftedPotionItem,
  calculateCookedBatFoodStats,
  calculateCookedBearFoodStats,
  calculateCookedBoarFoodStats,
  calculateCookedRatFoodStats,
  calculateCraftedPotionStats,
  calculateSpellCastStats,
  computePlayerVitalsAfterXpGain,
  claimQuestReward,
  craftEquipmentItem,
  EquipmentId,
  EQUIPMENT_CATALOG,
  evaluateArcaneSwordSpellControl,
  evaluateContextualGesture,
  evaluateGestureAccuracy,
  getActiveSpellGestureInfo,
  INITIAL_QUESTS,
  PET_CATALOG,
  Point2D,
  QuestDef,
  QuestEventType,
  ReagentId,
  REAGENTS,
  REAGENT_CATALOG,
  CastInputMode,
  SpellId,
  SPELLS,
  SPELL_ORDER,
  TameableSpeciesId,
  matchVoiceSpell,
  resolveSwordVoiceInfusionElement,
  getSpellUpgradeRequirements,
  canUpgradeSpell,
  spendUpgradeRequirements,
  consumeHealthPotionIngredients,
  getHealthPotionCraftStatus,
  canAffordPetTrainingStep,
  consumePetTrainingStepCost,
  getPetTrainingStepCost,
  getSpellCooldownForLevel,
  getSpellHotkeyLabel,
  KeybindActionId,
  KeybindMap,
  KEYBINDS_STORAGE_KEY,
  ALT_AIM_OPTS_STORAGE_KEY,
  ESC_FULLSCREEN_EXIT_MS,
  DEFAULT_KEYBINDS_WIN,
  DEFAULT_KEYBINDS_MAC,
  KEYBIND_ACTION_META,
  formatKeyCodeLabel,
  sanitizeKeybinds,
  AltAimOptions,
  DEFAULT_ALT_AIM_OPTIONS,
  sanitizeAltAimOptions,
  detectMobileTouchDevice,
  migrateControlScheme,
  LABYRINTH_MULTIPLAYER_MODES,
  LabyrinthMultiplayerMode,
  LabyrinthStageId,
  MAX_SPELL_LEVEL,
  SPELL_LEVEL_6_EFFECTS,
  ArtifactId,
  ArtifactSlot,
  ARTIFACT_CATALOG,
  ARTIFACT_SLOT_LABELS,
  collectChestArtifact,
  craftArtifactItem,
  getArtifactOwnedCount,
  salvageArtifactItem,
  CharacterProfileData,
  createDefaultCharacterProfile,
  DIFFICULTY_CATALOG,
  DifficultyTier,
  getDiabloDifficultyMultipliers,
  getUnlockedStageForDifficulty,
  resolveDefaultStartStage,
  unlockDifficultyOnWormBossKill,
  unlockStageForCharacter,
  WALL_WOOD_COST,
  WALL_BUILD_DURATION_SEC,
  MAX_BUILT_WALLS,
  WALL_DISMANTLE_WOOD_REFUND,
  canBuildWoodenWall,
  calculatePracticeGestureXp,
  upgradeAllSpellsByOneLevel,
  ControlSchemeId,
  resolveControlSchemeCastParams,
  cycleSpellByWheel,
  getLabyrinthStageLayout,
  projectRadarPoint,
  RADAR_CANVAS_SIZE,
  RADAR_PX_PER_METER,
  ARENA_TOTAL_PROGRESSION_WAVES,
} from './game/spells';
import { audioEngine, VoiceSpellRecognizer } from './game/audio';
import {
  ArcaneWorldEngine,
  GameMapMode,
  GraphicsQuality,
  HudSnapshot,
  RemotePlayerState,
} from './game/world3d';
import { GrimoireModal, GrimoireTab, ItemBadgeIcon } from './components/GrimoireModal';
import {
  connectMqttRoom,
  decodeCharacterCode,
  encodeCharacterCode,
  generateTwoDigitRoomCode,
  getActiveCharacterIdFromStorage,
  getOrCreateGuestDeviceId,
  getOrCreateSessionPlayerId,
  loadLocalCharacters,
  normalizePlayerProfileKey,
  parseTwoDigitRoomCode,
  sanitizeCharacterProfile,
  saveLocalCharacters,
  setActiveCharacterIdInStorage,
  type MqttRoomController,
} from './game/mqttRoom';
import {
  clearCoopWorldSnapshotForRoom,
  loadCoopWorldSnapshotForRoom,
  loadLatestCoopWorldSnapshot,
  saveCoopWorldSnapshotToStorage,
  shouldPauseSimulationOnOverlay,
  summarizeCoopSave,
  type CoopWorldSnapshot,
} from './game/coopSync';

const GAMEPLAY_YOUTUBE_URL = 'https://www.youtube.com/';
const GAMEPLAY_YOUTUBE_THUMB_URL = '';

const INITIAL_COOLDOWNS: Record<SpellId, number> = {
  incendio: 0,
  wingardium: 0,
  expelliarmus: 0,
  stupefy: 0,
  glacius: 0,
  engorgio: 0,
  vera_verto: 0,
  arcane_sword: 0,
  teleport: 0,
  campfire_teleport: 0,
  cooldown_reset: 0,
};

function buildEquippedGearMap(
  staffId: EquipmentId,
  artifacts: Partial<Record<ArtifactSlot, ArtifactId>>
): Record<string, string | null> {
  return {
    staff: staffId,
    robe: artifacts.robe ?? null,
    gloves: artifacts.gloves ?? null,
    ring: artifacts.ring ?? null,
    boots: artifacts.boots ?? null,
  };
}

function resolveValidatedProfileEquipment(profile: CharacterProfileData): {
  ownedEquipment: EquipmentId[];
  equippedStaffId: EquipmentId;
  ownedArtifacts: ArtifactId[];
  equippedArtifacts: Partial<Record<ArtifactSlot, ArtifactId>>;
} {
  const validOwnedEquipment = profile.ownedEquipment.filter((id): id is EquipmentId =>
    Object.prototype.hasOwnProperty.call(EQUIPMENT_CATALOG, id)
  );
  if (!validOwnedEquipment.includes('wand_ollivander')) {
    validOwnedEquipment.unshift('wand_ollivander');
  }

  let validStaffId: EquipmentId = 'wand_ollivander';
  if (
    Object.prototype.hasOwnProperty.call(EQUIPMENT_CATALOG, profile.equippedStaffId)
  ) {
    validStaffId = profile.equippedStaffId;
    if (!validOwnedEquipment.includes(validStaffId)) {
      validOwnedEquipment.push(validStaffId);
    }
  }

  const validOwnedArtifacts = profile.ownedArtifacts.filter((id): id is ArtifactId =>
    Object.prototype.hasOwnProperty.call(ARTIFACT_CATALOG, id)
  );

  const validEquippedArtifacts: Partial<Record<ArtifactSlot, ArtifactId>> = {};
  for (const slot of ['robe', 'gloves', 'ring', 'boots'] as ArtifactSlot[]) {
    const candidate = profile.equippedArtifacts?.[slot];
    if (
      candidate &&
      Object.prototype.hasOwnProperty.call(ARTIFACT_CATALOG, candidate) &&
      ARTIFACT_CATALOG[candidate].slot === slot
    ) {
      validEquippedArtifacts[slot] = candidate;
      if (!validOwnedArtifacts.includes(candidate)) {
        validOwnedArtifacts.push(candidate);
      }
    }
  }

  return {
    ownedEquipment: validOwnedEquipment,
    equippedStaffId: validStaffId,
    ownedArtifacts: validOwnedArtifacts,
    equippedArtifacts: validEquippedArtifacts,
  };
}

function loadInitialLocalSession(): {
  characters: CharacterProfileData[];
  activeCharacter: CharacterProfileData;
} {
  const owner = 'local_guest';
  let list = loadLocalCharacters(owner);
  if (list.length === 0) {
    const starterId = getOrCreateGuestDeviceId();
    const starter = createDefaultCharacterProfile(owner, 'Магистр Арканума', starterId);
    saveLocalCharacters(owner, [starter]);
    list = [starter];
  }
  const storedId = getActiveCharacterIdFromStorage(owner);
  const chosen = (storedId && list.find((c) => c.id === storedId)) || list[0];
  return { characters: list, activeCharacter: chosen };
}

const INITIAL_SPELL_LEVELS: Record<SpellId, number> = {
  incendio: 1,
  wingardium: 1,
  expelliarmus: 1,
  stupefy: 1,
  glacius: 1,
  engorgio: 1,
  vera_verto: 1,
  arcane_sword: 1,
  teleport: 1,
  campfire_teleport: 1,
  cooldown_reset: 1,
};

const MOBILE_BOTTOM_SPELLS: SpellId[] = [
  'incendio',
  'glacius',
  'expelliarmus',
  'stupefy',
  'wingardium',
  'teleport',
  'vera_verto',
  'arcane_sword',
  'cooldown_reset',
];

const MOBILE_CAST_SIDE_SPELLS: SpellId[] = ['campfire_teleport', 'engorgio'];

function SpellRuneGlyphSvg({
  spellId,
  color,
  svgPoints,
  className,
}: {
  spellId: SpellId;
  color: string;
  svgPoints: string;
  className: string;
}) {
  return (
    <svg viewBox="0 0 36 36" className={className} aria-hidden="true">
      {spellId === 'arcane_sword' ? (
        <g>
          <polygon
            points="15.8,31.5 15.8,23 14.8,10 18,2.8 21.2,10 20.2,23 20.2,31.5"
            fill="rgba(251, 191, 36, 0.28)"
            stroke={color}
            strokeWidth="2.3"
            strokeLinejoin="round"
          />
          <line
            x1="15.8"
            y1="23"
            x2="20.2"
            y2="23"
            stroke="rgba(245, 158, 11, 0.55)"
            strokeWidth="1.4"
            strokeDasharray="1.5 1.5"
          />
        </g>
      ) : spellId === 'cooldown_reset' ? (
        <g>
          <polyline
            points={svgPoints}
            fill="rgba(45, 212, 191, 0.18)"
            stroke={color}
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <circle cx="7" cy="5" r="2.2" fill="#fde047" />
        </g>
      ) : (
        <polyline
          points={svgPoints}
          fill="none"
          stroke={color}
          strokeWidth="3"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      )}
    </svg>
  );
}

interface SpellDockGridProps {
  selectedSpellId: SpellId;
  spellLevels: Record<SpellId, number>;
  aimSurfaceTarget: AimSurfaceTarget;
  spellCooldowns: Record<SpellId, number>;
  onSelectSpell: (spellId: SpellId) => void;
  compactMobile?: boolean;
  spellOrder?: readonly SpellId[];
  isMobileTouch?: boolean;
  keybinds?: KeybindMap;
  difficultyTier?: DifficultyTier;
}

const SpellDockGrid = memo(
  function SpellDockGrid({
    selectedSpellId,
    spellLevels,
    aimSurfaceTarget,
    spellCooldowns,
    onSelectSpell,
    compactMobile = false,
    spellOrder = SPELL_ORDER,
    isMobileTouch = false,
    keybinds,
    difficultyTier = 1,
  }: SpellDockGridProps) {
    const svgPointsBySpell = useMemo(() => {
      const map = {} as Record<SpellId, string>;
      for (const spId of SPELL_ORDER) {
        const dockGesture = getActiveSpellGestureInfo(spId, aimSurfaceTarget);
        map[spId] = dockGesture.templatePoints
          .map((p) => `${Math.round(p.x * 36)},${Math.round(p.y * 36)}`)
          .join(' ');
      }
      return map;
    }, [aimSurfaceTarget]);

    const useDirectPointerDown = compactMobile || isMobileTouch;

    const renderSpellButton = (spId: SpellId) => {
      const sp = SPELLS[spId];
      const isSelected = selectedSpellId === spId;
      const cd = spellCooldowns?.[spId] || 0;
      const maxCd = getSpellCooldownForLevel(spId, spellLevels[spId] || 1, difficultyTier);
      const onCooldown = cd > 0.05;
      const svgPoints = svgPointsBySpell[spId];
      const hotkeyLabel = getSpellHotkeyLabel(spId, keybinds);

      return (
        <button
          key={sp.id}
          type="button"
          data-testid={`spell-dock-btn-${sp.id}`}
          onPointerDown={
            useDirectPointerDown
              ? (e) => {
                  e.stopPropagation();
                  e.preventDefault();
                  onSelectSpell(sp.id);
                }
              : undefined
          }
          onClick={useDirectPointerDown ? undefined : () => onSelectSpell(sp.id)}
          className={`relative overflow-hidden rounded-lg border flex flex-col items-center justify-center transition-all cursor-pointer ${
            isMobileTouch
              ? 'min-w-0 py-1 px-0.5 gap-0.5'
              : compactMobile
                ? 'shrink-0 min-w-[54px] py-1.5 px-1.5 gap-0.5'
                : 'py-2 px-1.5 gap-1'
          } ${
            isSelected
              ? 'bg-[#261f3d]'
              : 'bg-[#161321] border-[#2a233d] hover:border-[#4c3d75]'
          }`}
          style={isSelected ? { borderColor: sp.color } : undefined}
        >
          {onCooldown && (
            <div
              className="absolute bottom-0 left-0 right-0 bg-[#09080d]/85 pointer-events-none transition-all duration-100 flex items-center justify-center"
              style={{
                height: `${Math.min(100, (cd / maxCd) * 100)}%`,
              }}
            />
          )}

          {!compactMobile && !isMobileTouch && (
            <span className="relative text-[11px] font-bold font-mono-num text-[#fde047] leading-none">
              [{hotkeyLabel}]
            </span>
          )}

          <SpellRuneGlyphSvg
            spellId={sp.id}
            color={sp.color}
            svgPoints={svgPoints}
            className={`relative overflow-visible ${
              isMobileTouch ? 'w-4 h-4 sm:w-5 sm:h-5' : compactMobile ? 'w-5 h-5' : 'w-7 h-7'
            }`}
          />

          <span
            className={`relative font-bold leading-none whitespace-nowrap ${
              isMobileTouch
                ? 'text-[8px] sm:text-[9px] tracking-tighter max-w-full truncate px-0.5'
                : compactMobile
                  ? 'text-[9.5px] tracking-tighter'
                  : sp.shortWord.length > 8
                    ? 'text-[9.5px] tracking-tighter'
                    : 'text-xs'
            }`}
            style={{ color: sp.color }}
          >
            {sp.shortWord}
          </span>

          {onCooldown && (
            <span className="absolute inset-0 flex items-center justify-center text-[10px] sm:text-xs font-bold font-mono-num text-white hud-stroke">
              {Math.ceil(cd)}с
            </span>
          )}
        </button>
      );
    };

    if (isMobileTouch) {
      return (
        <div
          data-testid="spell-dock-grid"
          onPointerDown={(e) => e.stopPropagation()}
          className="w-full max-w-none grid grid-cols-9 gap-0.5 sm:gap-1 p-1 rounded-xl border border-[#3b3154] shadow-2xl touch-none"
          style={{ backgroundColor: 'rgba(14, 12, 22, 0.9)' }}
        >
          {MOBILE_BOTTOM_SPELLS.map(renderSpellButton)}
        </div>
      );
    }

    if (compactMobile) {
      return (
        <div
          data-testid="spell-dock-grid"
          onPointerDown={(e) => e.stopPropagation()}
          className="max-w-[92vw] sm:max-w-[54vw] p-1.5 rounded-xl border border-[#3b3154] shadow-2xl flex items-center gap-1.5 overflow-x-auto no-scrollbar touch-pan-x"
          style={{ backgroundColor: 'rgba(14, 12, 22, 0.9)' }}
        >
          {spellOrder.map(renderSpellButton)}
        </div>
      );
    }

    const combatSpells = spellOrder.slice(0, 4);
    const tacticalSpells = spellOrder.slice(4, 8);
    const utilitySpells = spellOrder.slice(8, 11);

    return (
      <div
        data-testid="spell-dock-grid"
        className="w-full p-2 rounded-xl border border-[#3b3154] shadow-2xl flex items-stretch gap-2"
        style={{ backgroundColor: 'rgba(14, 12, 22, 0.92)' }}
      >
        <div
          data-testid="spell-dock-cluster-combat"
          className="flex-[4] grid grid-cols-4 gap-[6px]"
        >
          {combatSpells.map(renderSpellButton)}
        </div>
        <div className="w-px self-stretch my-1 bg-[#3b3154]/85 shrink-0" aria-hidden="true" />
        <div
          data-testid="spell-dock-cluster-tactical"
          className="flex-[4] grid grid-cols-4 gap-[6px]"
        >
          {tacticalSpells.map(renderSpellButton)}
        </div>
        <div className="w-px self-stretch my-1 bg-[#3b3154]/85 shrink-0" aria-hidden="true" />
        <div
          data-testid="spell-dock-cluster-utility"
          className="flex-[3] grid grid-cols-3 gap-[6px]"
        >
          {utilitySpells.map(renderSpellButton)}
        </div>
      </div>
    );
  },
  (prev, next) => {
    if (
      prev.selectedSpellId !== next.selectedSpellId ||
      prev.spellLevels !== next.spellLevels ||
      prev.aimSurfaceTarget !== next.aimSurfaceTarget ||
      prev.onSelectSpell !== next.onSelectSpell ||
      prev.compactMobile !== next.compactMobile ||
      prev.spellOrder !== next.spellOrder ||
      prev.isMobileTouch !== next.isMobileTouch
    ) {
      return false;
    }
    for (const spId of SPELL_ORDER) {
      const a = prev.spellCooldowns?.[spId] || 0;
      const b = next.spellCooldowns?.[spId] || 0;
      if ((a > 0.05) !== (b > 0.05) || Math.round(a * 10) !== Math.round(b * 10)) {
        return false;
      }
    }
    return true;
  }
);

export default function App() {
  const canvasMountRef = useRef<HTMLDivElement | null>(null);
  const worldRef = useRef<ArcaneWorldEngine | null>(null);
  const voiceRef = useRef<VoiceSpellRecognizer | null>(null);
  const roomSessionRef = useRef<MqttRoomController | null>(null);

  const initialAutoStart =
    typeof window !== 'undefined' &&
    new URLSearchParams(window.location.search).get('autostart') === '1';

  const initialModeParam =
    typeof window !== 'undefined' &&
    new URLSearchParams(window.location.search).get('mode') === 'arena'
      ? 'arena'
      : 'labyrinth';

  const initialLabyrinthMpMode: LabyrinthMultiplayerMode =
    typeof window !== 'undefined' &&
    new URLSearchParams(window.location.search).get('coop') === 'parallel'
      ? 'parallel'
      : 'shared';

  const [gameState, setGameState] = useState<'title' | 'playing' | 'paused' | 'gameover'>(
    initialAutoStart ? 'playing' : 'title'
  );
  const [mapMode, setMapMode] = useState<GameMapMode>(initialModeParam);
  const [labyrinthMultiplayerMode, setLabyrinthMultiplayerMode] =
    useState<LabyrinthMultiplayerMode>(initialLabyrinthMpMode);
  const [grimoireOpen, setGrimoireOpen] = useState(false);
  const [grimoireTab, setGrimoireTab] = useState<GrimoireTab>('craft');
  const [buildMenuOpen, setBuildMenuOpen] = useState(false);
  const [hudHideStep, setHudHideStep] = useState<0 | 1 | 2 | 3 | 4>(0);
  const [pauseSubmenu, setPauseSubmenu] = useState<'main' | 'sound' | 'graphics' | 'controls' | 'coop'>('main');
  const [radarVisible, setRadarVisible] = useState(true);
  const radarCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const [isFullscreen, setIsFullscreen] = useState<boolean>(() =>
    typeof document !== 'undefined' ? Boolean(document.fullscreenElement) : false
  );
  const [showControlsHelp, setShowControlsHelp] = useState(
    initialAutoStart && initialModeParam === 'labyrinth'
  );
  const [muted, setMuted] = useState<boolean>(() => audioEngine.muted);
  const [masterVolume, setMasterVolume] = useState<number>(() =>
    Math.round(audioEngine.getMasterVolume() * 100)
  );
  const isTouchDevice = detectMobileTouchDevice();
  const [isNarrowViewport, setIsNarrowViewport] = useState<boolean>(() =>
    typeof window !== 'undefined' ? window.innerWidth < 768 : false
  );
  const [graphicsQuality, setGraphicsQuality] = useState<GraphicsQuality>('high');
  const isMacPlatform =
    typeof navigator !== 'undefined' &&
    /mac|iphone|ipad|ipod/i.test(navigator.platform || navigator.userAgent || '');
  const [controlScheme, setControlScheme] = useState<ControlSchemeId>(() => {
    try {
      const saved = localStorage.getItem('vox_arcanum_control_scheme_v3');
      return migrateControlScheme(saved, isTouchDevice);
    } catch {
      return isTouchDevice ? 'mobile' : 'alt_aim';
    }
  });
  const [keybinds, setKeybinds] = useState<KeybindMap>(() => {
    try {
      const raw = localStorage.getItem(KEYBINDS_STORAGE_KEY);
      if (raw) {
        const parsedRaw = JSON.parse(raw) as Record<string, unknown>;
        const sanitized = sanitizeKeybinds(parsedRaw, DEFAULT_KEYBINDS_WIN);
        const needsMigration =
          'eatFood' in parsedRaw ||
          !parsedRaw.interact ||
          !parsedRaw.buildMenu ||
          !parsedRaw.buildBed ||
          !parsedRaw.toggleHud ||
          !parsedRaw.controlsHelp ||
          parsedRaw.buildBed === parsedRaw.radar;
        if (needsMigration) {
          localStorage.setItem(KEYBINDS_STORAGE_KEY, JSON.stringify(sanitized));
        }
        return sanitized;
      }
    } catch {
      // Ignore storage errors
    }
    return { ...DEFAULT_KEYBINDS_WIN };
  });
  const [keybindPreset, setKeybindPreset] = useState<'win' | 'mac' | 'custom'>(() => {
    try {
      const raw = localStorage.getItem(KEYBINDS_STORAGE_KEY);
      if (raw) {
        const parsed = sanitizeKeybinds(JSON.parse(raw), DEFAULT_KEYBINDS_WIN);
        if (
          parsed.arcane_sword === DEFAULT_KEYBINDS_MAC.arcane_sword &&
          parsed.vera_verto === DEFAULT_KEYBINDS_MAC.vera_verto
        ) {
          return 'mac';
        }
      }
    } catch {
      // Ignore
    }
    return 'win';
  });
  const [listeningKeybindAction, setListeningKeybindAction] = useState<KeybindActionId | null>(null);
  const [altAimOpts, setAltAimOpts] = useState<AltAimOptions>(() => {
    try {
      const raw = localStorage.getItem(ALT_AIM_OPTS_STORAGE_KEY);
      if (raw) {
        return sanitizeAltAimOptions(JSON.parse(raw));
      }
    } catch {
      // Ignore storage errors
    }
    return { ...DEFAULT_ALT_AIM_OPTIONS };
  });
  const altAimHeldRef = useRef(false);
  const escHoldStartMsRef = useRef<number | null>(null);
  const escHoldIntervalRef = useRef<number | null>(null);
  const escHoldCompletedRef = useRef(false);
  const [escHoldProgress, setEscHoldProgress] = useState(0);
  const [joyKnobOffset, setJoyKnobOffset] = useState<{ x: number; y: number }>({ x: 0, y: 0 });
  const [roomInputCode, setRoomInputCode] = useState('');

  // Resolve saved local character profile synchronously on first render so saved gear is never wiped or missed on mount
  const initialSessionRef = useRef<{
    characters: CharacterProfileData[];
    activeCharacter: CharacterProfileData;
    validatedEquip: ReturnType<typeof resolveValidatedProfileEquipment>;
  } | null>(null);
  if (!initialSessionRef.current) {
    const loaded = loadInitialLocalSession();
    initialSessionRef.current = {
      characters: loaded.characters,
      activeCharacter: loaded.activeCharacter,
      validatedEquip: resolveValidatedProfileEquipment(loaded.activeCharacter),
    };
  }
  const initialProfile = initialSessionRef.current.activeCharacter;
  const initialEquip = initialSessionRef.current.validatedEquip;

  // Player Progression, Inventory & Customization State
  const [playerLevel, setPlayerLevel] = useState(initialProfile.playerLevel);
  const [playerXp, setPlayerXp] = useState(initialProfile.playerXp);
  const [gestureMasteryLevel, setGestureMasteryLevel] = useState(
    initialProfile.gestureMasteryLevel
  );
  const [selectedSpellId, setSelectedSpellId] = useState<SpellId>('incendio');
  const [spellLevels, setSpellLevels] = useState<Record<SpellId, number>>(() => ({
    ...INITIAL_SPELL_LEVELS,
    ...initialProfile.spellLevels,
  }));
  const [reagentInventory, setReagentInventory] = useState<Record<ReagentId, number>>(() => ({
    ...createDefaultCharacterProfile(
      initialProfile.ownerId,
      initialProfile.name,
      initialProfile.id
    ).reagentInventory,
    ...initialProfile.reagentInventory,
  }));
  const [craftedPotions, setCraftedPotions] = useState<CraftedPotionItem[]>(
    () => initialProfile.craftedPotions || []
  );
  const [cookedFoods, setCookedFoods] = useState<
    Array<CookedRatFoodItem | CookedBoarFoodItem | CookedBearFoodItem>
  >(() => initialProfile.cookedFoods || []);
  const [cookedBatFoods, setCookedBatFoods] = useState<CookedBatFoodItem[]>(
    () => initialProfile.cookedBatFoods || []
  );
  const [ownedEquipment, setOwnedEquipment] = useState<EquipmentId[]>(
    () => initialEquip.ownedEquipment
  );
  const [equippedStaffId, setEquippedStaffId] = useState<EquipmentId>(
    initialEquip.equippedStaffId
  );
  const [ownedArtifacts, setOwnedArtifacts] = useState<ArtifactId[]>(
    () => initialEquip.ownedArtifacts
  );
  const [equippedArtifacts, setEquippedArtifacts] = useState<
    Partial<Record<ArtifactSlot, ArtifactId>>
  >(() => initialEquip.equippedArtifacts);
  const [quests, setQuests] = useState<QuestDef[]>(() =>
    INITIAL_QUESTS.map((q) =>
      initialProfile.claimedQuestIds.includes(q.id)
        ? { ...q, currentCount: q.targetCount, completed: true, claimed: true }
        : { ...q }
    )
  );
  const [questCompletedBanner, setQuestCompletedBanner] = useState<string | null>(null);

  // Multi-Character & Diablo Difficulty State
  const [accountModalOpen, setAccountModalOpen] = useState(false);
  const [coopModalOpen, setCoopModalOpen] = useState(false);
  const [isRoomHost, setIsRoomHost] = useState(true);
  const [savedCoopSnapshot, setSavedCoopSnapshot] = useState<CoopWorldSnapshot | null>(() =>
    loadLatestCoopWorldSnapshot()
  );
  const lastCoopSaveAtRef = useRef(0);
  const pendingResumeBroadcastRef = useRef(false);
  const [newCharNameInput, setNewCharNameInput] = useState('');
  const [characters, setCharacters] = useState<CharacterProfileData[]>(
    () => initialSessionRef.current!.characters
  );
  const [activeCharacterId, setActiveCharacterId] = useState<string>(initialProfile.id);
  const [selectedDifficulty, setSelectedDifficulty] = useState<DifficultyTier>(
    initialProfile.selectedDifficulty
  );
  const [highestUnlockedDifficulty, setHighestUnlockedDifficulty] = useState<DifficultyTier>(
    initialProfile.highestUnlockedDifficulty
  );
  const [unlockedStageD1, setUnlockedStageD1] = useState<1 | 2 | 3 | 4 | 5>(
    initialProfile.unlockedStageD1
  );
  const [unlockedStageD2, setUnlockedStageD2] = useState<1 | 2 | 3 | 4 | 5>(
    initialProfile.unlockedStageD2
  );
  const [selectedStartStage, setSelectedStartStage] = useState<LabyrinthStageId>(() =>
    resolveDefaultStartStage(initialProfile)
  );
  const isApplyingCharacterRef = useRef(false);

  // Push-To-Talk Voice Recognition State ([R] key)
  const [micListening, setMicListening] = useState(false);
  const micListeningRef = useRef(false);
  const micStartedByKeyRef = useRef(false);
  const [voiceSpellMatched, setVoiceSpellMatched] = useState(false);
  const voiceMatchTimerRef = useRef<number | null>(null);
  const [hitMarkerActive, setHitMarkerActive] = useState(false);
  const hitMarkerTimerRef = useRef<number | null>(null);
  const pendingVoiceSpellRef = useRef<{
    spellId: SpellId;
    quality: number;
    timestamp: number;
  } | null>(null);

  // Live HUD State (throttled ~10Hz from 3D engine + immediate sync on Settings actions)
  const [hud, setHud] = useState<HudSnapshot>({
    mapMode: initialModeParam,
    labyrinthMultiplayerMode: initialLabyrinthMpMode,
    labyrinthStage: 1,
    difficultyTier: 1,
    hp: 100,
    maxHp: 100,
    mp: 100,
    maxMp: 100,
    score: 0,
    bestScore: 0,
    wave: 1,
    enemiesAlive: 15,
    labyrinthProgressPercent: 0,
    distanceToGoal: 192,
    bossInfo: null,
    heldObjectName: null,
    tamedPet: null,
    transfiguredPetName: null,
    nearbyInteractPrompt: null,
    openChestPreview: null,
    campfireTeleportCast: null,
    campfireStatus: 'none',
    activeFoodBuff: null,
    activeBatFoodBuff: null,
    aimSurfaceTarget: 'none',
    activeElementalAlly: null,
    activeArcaneSword: null,
    playerFearTimeLeft: 0,
    respawnWeaknessTimeLeft: 0,
    dashCooldown: 0,
    healFeedback: null,
    hasBed: false,
    hasCampfire: false,
    isSleepingOnBed: false,
    downedState: null,
    reviveProgress: null,
    spellCooldowns: INITIAL_COOLDOWNS,
    arenaState: null,
    lastCastBanner: null,
    radar: null,
  });

  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [lastDrawnCastInfo, setLastDrawnCastInfo] = useState<{
    spellName: string;
    color: string;
    accuracy: number;
    valueLabel: string;
    id: number;
  } | null>(null);
  const lastDrawnCastTimerRef = useRef<number | null>(null);
  const lastDrawnCastSeqRef = useRef(0);

  // End-of-run frozen snapshot for Victory / Game Over modal
  const [endStats, setEndStats] = useState<{
    victory: boolean;
    score: number;
    best: number;
    wave: number;
    enemiesDefeated: number;
  } | null>(null);

  // Multiplayer MQTT (WebSockets) State
  const [selfPlayerId] = useState(() => getOrCreateSessionPlayerId());
  const [pvpRoom, setPvpRoom] = useState('');
  const [pvpPlayerName, setPvpPlayerName] = useState(initialProfile.name);
  const [pvpConnected, setPvpConnected] = useState(false);
  const [remotePlayers, setRemotePlayers] = useState<RemotePlayerState[]>([]);
  const shieldActiveRef = useRef(false);

  // In-World Gesture Drawing Overlay State (Right-Click or Shift+Left-Click)
  const gestureOverlayCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const isDrawingGestureRef = useRef(false);
  const isSwordSlashDragRef = useRef(false);
  const swordSlashStartXRef = useRef(0);
  const swordSlashFiredDuringDragRef = useRef(false);
  const isLookingDragRef = useRef(false);
  const altSwordNextHandRef = useRef<1 | -1>(1);
  const hasFreeLookInitRef = useRef(false);
  const lastPointerPosRef = useRef({ x: 0, y: 0 });
  const gesturePointsRef = useRef<Point2D[]>([]);
  const altVirtualPenRef = useRef<Point2D>({ x: 110, y: 44 });
  const altEdgeTurnRef = useRef<{ yawRate: number; pitchRate: number }>({
    yawRate: 0,
    pitchRate: 0,
  });
  const exitingPointerLockProgrammaticallyRef = useRef(false);
  const [isTracingRune, setIsTracingRune] = useState(false);
  const activeLookPointerIdRef = useRef<number | null>(null);
  const lastLookPointerPosRef = useRef<{ x: number; y: number }>({ x: 0, y: 0 });
  const activeDrawPointerIdRef = useRef<number | null>(null);
  const lastDrawTouchPosRef = useRef<{ x: number; y: number }>({ x: 0, y: 0 });
  const mobileSwordDragAccXRef = useRef(0);
  const activeJoyPointerIdRef = useRef<number | null>(null);
  const joyBaseRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const onResize = () => {
      setIsNarrowViewport(window.innerWidth < 768);
    };
    window.addEventListener('resize', onResize);
    return () => {
      window.removeEventListener('resize', onResize);
      if (lastDrawnCastTimerRef.current !== null) {
        window.clearTimeout(lastDrawnCastTimerRef.current);
        lastDrawnCastTimerRef.current = null;
      }
    };
  }, []);

  useEffect(() => {
    if (gameState !== 'playing' || grimoireOpen) {
      setJoyKnobOffset({ x: 0, y: 0 });
      activeJoyPointerIdRef.current = null;
      activeLookPointerIdRef.current = null;
      activeDrawPointerIdRef.current = null;
      isDrawingGestureRef.current = false;
      isSwordSlashDragRef.current = false;
      setIsTracingRune(false);
      worldRef.current?.setTouchMoveVector(0, 0);
    }
  }, [gameState, grimoireOpen]);

  // Refs to access current React state inside 3D engine / Firestore callbacks without re-mounting
  const stateRef = useRef({
    gameState,
    mapMode,
    labyrinthMultiplayerMode,
    selectedDifficulty,
    grimoireOpen,
    activeCharacterId,
    playerLevel,
    playerXp,
    gestureMasteryLevel,
    selectedSpellId,
    spellLevels,
    equippedStaffId,
    ownedArtifacts,
    equippedArtifacts,
    selfPlayerId,
    pvpPlayerName,
    pvpRoom,
    isRoomHost,
    controlScheme,
    keybinds,
    altAimOpts,
    reagentInventory,
    craftedPotions,
    cookedFoods,
    cookedBatFoods,
  });
  useEffect(() => {
    stateRef.current = {
      gameState,
      mapMode,
      labyrinthMultiplayerMode,
      selectedDifficulty,
      grimoireOpen,
      activeCharacterId,
      playerLevel,
      playerXp,
      gestureMasteryLevel,
      selectedSpellId,
      spellLevels,
      equippedStaffId,
      ownedArtifacts,
      equippedArtifacts,
      selfPlayerId,
      pvpPlayerName,
      pvpRoom,
      isRoomHost,
      controlScheme,
      keybinds,
      altAimOpts,
      reagentInventory,
      craftedPotions,
      cookedFoods,
      cookedBatFoods,
    };
  }, [
    gameState,
    mapMode,
    labyrinthMultiplayerMode,
    selectedDifficulty,
    grimoireOpen,
    activeCharacterId,
    playerLevel,
    playerXp,
    gestureMasteryLevel,
    selectedSpellId,
    spellLevels,
    equippedStaffId,
    ownedArtifacts,
    equippedArtifacts,
    selfPlayerId,
    pvpPlayerName,
    pvpRoom,
    isRoomHost,
    controlScheme,
    keybinds,
    altAimOpts,
    reagentInventory,
    craftedPotions,
    cookedFoods,
    cookedBatFoods,
  ]);

  useEffect(() => {
    document.body.dataset.state = gameState;
  }, [gameState]);

  const showToast = useCallback((msg: string) => {
    setToastMessage(msg);
  }, []);

  const isDesktopMouseLook = (scheme: ControlSchemeId) => scheme === 'alt_aim';

  const isAltAimModifierCode = (code: string, mod: 'alt' | 'shift') =>
    mod === 'shift'
      ? code === 'ShiftLeft' || code === 'ShiftRight'
      : code === 'AltLeft' || code === 'AltRight';

  const lockEscapeKeyForFullscreen = useCallback(() => {
    try {
      const nav = navigator as unknown as {
        keyboard?: { lock?: (keys?: string[]) => Promise<void> };
      };
      nav.keyboard?.lock?.(['Escape'])?.catch?.(() => {});
    } catch {
      // Ignore browsers without Keyboard Lock API
    }
  }, []);

  const unlockKeyboardForFullscreen = useCallback(() => {
    try {
      const nav = navigator as unknown as {
        keyboard?: { unlock?: () => void };
      };
      nav.keyboard?.unlock?.();
    } catch {
      // Ignore
    }
  }, []);

  const persistKeybinds = useCallback((next: KeybindMap) => {
    stateRef.current.keybinds = next;
    setKeybinds(next);
    worldRef.current?.setInteractKeyCode(next.interact);
    try {
      localStorage.setItem(KEYBINDS_STORAGE_KEY, JSON.stringify(next));
    } catch {
      // Ignore storage errors
    }
  }, []);

  const applyKeybindPreset = useCallback(
    (preset: 'win' | 'mac') => {
      const next = preset === 'mac' ? { ...DEFAULT_KEYBINDS_MAC } : { ...DEFAULT_KEYBINDS_WIN };
      setKeybindPreset(preset);
      setListeningKeybindAction(null);
      persistKeybinds(next);
      showToast(
        preset === 'mac'
          ? '🍎 Применён пресет клавиш macOS (Меч: [8], Лечение: [7], Пауза: [P])'
          : '🪟 Применён стандартный пресет клавиш Windows'
      );
    },
    [persistKeybinds, showToast]
  );

  const rebindKeyAction = useCallback(
    (actionId: KeybindActionId, nextCode: string) => {
      const current = stateRef.current.keybinds;
      const prevCode = current[actionId];
      const next: KeybindMap = { ...current, [actionId]: nextCode };
      // If another action already uses this physical key, swap cleanly so no action becomes unbound
      for (const otherId of Object.keys(current) as KeybindActionId[]) {
        if (otherId !== actionId && current[otherId] === nextCode) {
          next[otherId] = prevCode;
          break;
        }
      }
      setKeybindPreset('custom');
      setListeningKeybindAction(null);
      persistKeybinds(next);
      showToast(`⌨️ Назначена клавиша [${formatKeyCodeLabel(nextCode)}]`);
    },
    [persistKeybinds, showToast]
  );

  const updateAltAimOpts = useCallback((patch: Partial<AltAimOptions>) => {
    setAltAimOpts((prev) => {
      const next = sanitizeAltAimOptions({ ...prev, ...patch });
      stateRef.current.altAimOpts = next;
      try {
        localStorage.setItem(ALT_AIM_OPTS_STORAGE_KEY, JSON.stringify(next));
      } catch {
        // Ignore storage errors
      }
      return next;
    });
  }, []);

  const handleSelectControlScheme = useCallback(
    (scheme: ControlSchemeId) => {
      setControlScheme(scheme);
      stateRef.current.controlScheme = scheme;
      altAimHeldRef.current = false;
      setJoyKnobOffset({ x: 0, y: 0 });
      activeJoyPointerIdRef.current = null;
      activeLookPointerIdRef.current = null;
      activeDrawPointerIdRef.current = null;
      isDrawingGestureRef.current = false;
      isSwordSlashDragRef.current = false;
      setIsTracingRune(false);
      worldRef.current?.setTouchMoveVector(0, 0);
      worldRef.current?.setControlScheme(scheme);
      try {
        localStorage.setItem('vox_arcanum_control_scheme_v3', scheme);
      } catch {
        // Ignore storage errors
      }
      showToast(
        scheme === 'mobile'
          ? '📱 Включено управление: Андроид / Телефон (Сенсор)'
          : '💻 Включено управление: Компьютер (Мышь + Клавиатура)'
      );
    },
    [showToast]
  );

  const toggleRadar = useCallback(() => {
    setRadarVisible((prev) => {
      const next = !prev;
      worldRef.current?.setRadarEnabled(next);
      return next;
    });
  }, []);

  const tryEngageAlternativePointerLock = useCallback(() => {
    if (
      !isDesktopMouseLook(stateRef.current.controlScheme) ||
      stateRef.current.gameState !== 'playing' ||
      stateRef.current.grimoireOpen
    ) {
      return;
    }
    if (
      typeof document !== 'undefined' &&
      !document.pointerLockElement &&
      canvasMountRef.current?.requestPointerLock
    ) {
      try {
        const lockPromise = canvasMountRef.current.requestPointerLock() as unknown as
          | Promise<void>
          | undefined;
        if (lockPromise && typeof lockPromise.catch === 'function') {
          lockPromise.catch(() => {});
        }
      } catch {
        // Ignore pointer lock rejection in headless/automated environments
      }
    }
  }, []);

  // Continuous edge-turn fallback in desktop mouse-look modes when Pointer Lock is not active so the mouse NEVER hits a dead stop at the screen edge!
  useEffect(() => {
    let rafId = 0;
    let lastTs = performance.now();
    const step = (now: number) => {
      const dt = Math.min(0.05, Math.max(0.001, (now - lastTs) / 1000));
      lastTs = now;
      const isLocked = typeof document !== 'undefined' && document.pointerLockElement !== null;
      const scheme = stateRef.current.controlScheme;
      if (
        isDesktopMouseLook(scheme) &&
        stateRef.current.gameState === 'playing' &&
        !stateRef.current.grimoireOpen &&
        !isDrawingGestureRef.current &&
        !isSwordSlashDragRef.current &&
        !isLocked
      ) {
        const { yawRate, pitchRate } = altEdgeTurnRef.current;
        if (yawRate !== 0 || pitchRate !== 0) {
          const sens = scheme === 'alt_aim' ? stateRef.current.altAimOpts.sensitivity : 1.0;
          worldRef.current?.rotateCamera(yawRate * dt * sens, pitchRate * dt * sens);
        }
      } else {
        altEdgeTurnRef.current.yawRate = 0;
        altEdgeTurnRef.current.pitchRate = 0;
      }
      rafId = requestAnimationFrame(step);
    };
    rafId = requestAnimationFrame(step);
    return () => cancelAnimationFrame(rafId);
  }, []);

  // Release Pointer Lock automatically when menus/modals open or when switching to Mobile controls
  useEffect(() => {
    const shouldReleaseLock =
      !isDesktopMouseLook(controlScheme) ||
      gameState !== 'playing' ||
      grimoireOpen ||
      buildMenuOpen ||
      accountModalOpen;
    if (shouldReleaseLock) {
      altEdgeTurnRef.current.yawRate = 0;
      altEdgeTurnRef.current.pitchRate = 0;
      altAimHeldRef.current = false;
    }
    if (
      shouldReleaseLock &&
      typeof document !== 'undefined' &&
      document.pointerLockElement
    ) {
      exitingPointerLockProgrammaticallyRef.current = true;
      try {
        document.exitPointerLock();
      } catch {
        // Ignore pointer lock exit errors
      }
    }
  }, [accountModalOpen, buildMenuOpen, controlScheme, gameState, grimoireOpen]);

  // Apply a CharacterProfileData snapshot into live React & 3D Engine state
  const applyCharacterProfileToState = useCallback((rawProfile: CharacterProfileData) => {
    const profile = sanitizeCharacterProfile(rawProfile, rawProfile.ownerId || 'local_guest');
    const validatedEquip = resolveValidatedProfileEquipment(profile);
    const isSameCharWhilePlaying =
      stateRef.current.gameState === 'playing' &&
      stateRef.current.activeCharacterId === profile.id;

    isApplyingCharacterRef.current = true;
    stateRef.current.activeCharacterId = profile.id;
    stateRef.current.playerLevel = profile.playerLevel;
    stateRef.current.playerXp = profile.playerXp;
    stateRef.current.equippedStaffId = validatedEquip.equippedStaffId;
    stateRef.current.ownedArtifacts = validatedEquip.ownedArtifacts;
    stateRef.current.equippedArtifacts = validatedEquip.equippedArtifacts;
    setActiveCharacterId(profile.id);
    setPvpPlayerName(profile.name);
    setPlayerLevel(profile.playerLevel);
    setPlayerXp(profile.playerXp);
    setGestureMasteryLevel(profile.gestureMasteryLevel);
    stateRef.current.selectedDifficulty = profile.selectedDifficulty;
    setSelectedDifficulty(profile.selectedDifficulty);
    setHighestUnlockedDifficulty(profile.highestUnlockedDifficulty);
    setUnlockedStageD1(profile.unlockedStageD1);
    setUnlockedStageD2(profile.unlockedStageD2);
    setSelectedStartStage(resolveDefaultStartStage(profile));
    setEquippedStaffId(validatedEquip.equippedStaffId);
    setOwnedEquipment(validatedEquip.ownedEquipment);
    setOwnedArtifacts(validatedEquip.ownedArtifacts);
    setEquippedArtifacts(validatedEquip.equippedArtifacts);
    setSpellLevels({ ...INITIAL_SPELL_LEVELS, ...profile.spellLevels });
    setReagentInventory({
      ...createDefaultCharacterProfile(profile.ownerId, profile.name, profile.id).reagentInventory,
      ...profile.reagentInventory,
    });
    setCraftedPotions(profile.craftedPotions || []);
    setCookedFoods(profile.cookedFoods || []);
    setCookedBatFoods(profile.cookedBatFoods || []);
    setQuests((prevQuests) =>
      INITIAL_QUESTS.map((q) => {
        if (profile.claimedQuestIds.includes(q.id)) {
          return { ...q, currentCount: q.targetCount, completed: true, claimed: true };
        }
        const existing = isSameCharWhilePlaying
          ? prevQuests.find((pq) => pq.id === q.id)
          : undefined;
        return existing ? { ...existing } : { ...q };
      })
    );

    if (worldRef.current) {
      worldRef.current.setDifficultyTier(profile.selectedDifficulty);
      worldRef.current.restoreCharacterPet(
        profile.tamedPetSpecies,
        profile.tamedPetLevel,
        profile.tamedPetTrainingStep,
        profile.tamedPetXp
      );
      // Never overwrite current HP/MP if already playing the same character
      worldRef.current.setPlayerBaseLevel(profile.playerLevel, !isSameCharWhilePlaying);
      worldRef.current.applyEquippedGear(
        buildEquippedGearMap(
          validatedEquip.equippedStaffId,
          validatedEquip.equippedArtifacts
        ),
        { refillVitals: !isSameCharWhilePlaying }
      );
    }

    window.setTimeout(() => {
      isApplyingCharacterRef.current = false;
    }, 60);
  }, []);

  // Automatically keep 3D engine and MQTT co-op state synced whenever equipped staff or artifacts change
  useEffect(() => {
    stateRef.current.equippedStaffId = equippedStaffId;
    stateRef.current.equippedArtifacts = equippedArtifacts;
    const world = worldRef.current;
    if (world) {
      world.applyEquippedGear(
        buildEquippedGearMap(equippedStaffId, equippedArtifacts),
        { refillVitals: false }
      );
      roomSessionRef.current?.sendMove({
        x: world.playerPos.x,
        y: world.playerPos.y,
        z: world.playerPos.z,
        rotY: world.yaw,
        hp: world.hp,
        maxHp: world.maxHp,
        shieldActive: shieldActiveRef.current,
        name: stateRef.current.pvpPlayerName,
        staffId: equippedStaffId,
        level: stateRef.current.playerLevel,
      });
    }
  }, [equippedStaffId, equippedArtifacts]);

  const charactersRef = useRef<CharacterProfileData[]>(characters);
  charactersRef.current = characters;
  const tamedPetRef = useRef(hud.tamedPet);
  tamedPetRef.current = hud.tamedPet;

  // Build current active character profile snapshot & auto-persist to localStorage
  const buildCurrentCharacterSnapshot = useCallback((): CharacterProfileData => {
    const owner = 'local_guest';
    const currentHighestStage = getUnlockedStageForDifficulty(
      { unlockedStageD1, unlockedStageD2 },
      selectedDifficulty
    );
    const claimedIds = quests.filter((q) => q.claimed).map((q) => q.id);
    const existingChar = charactersRef.current.find((c) => c.id === activeCharacterId);
    const livePet = tamedPetRef.current;
    const petSpecies = livePet?.species || existingChar?.tamedPetSpecies || 'none';
    const petLevel = livePet?.level || existingChar?.tamedPetLevel || 1;
    const petTrainingStep =
      livePet?.trainingStep ?? existingChar?.tamedPetTrainingStep ?? 0;
    const petXp = livePet?.petXp ?? existingChar?.tamedPetXp ?? 0;

    return sanitizeCharacterProfile(
      {
        id: activeCharacterId || 'char_1',
        ownerId: owner,
        name: pvpPlayerName || 'Магистр Арканума',
        playerLevel,
        playerXp,
        gestureMasteryLevel,
        highestUnlockedStage: currentHighestStage,
        highestUnlockedDifficulty,
        selectedDifficulty,
        unlockedStageD1,
        unlockedStageD2,
        equippedStaffId,
        ownedEquipment,
        ownedArtifacts,
        equippedArtifacts,
        spellLevels,
        reagentInventory,
        craftedPotions,
        cookedFoods,
        cookedBatFoods,
        tamedPetSpecies: petSpecies,
        tamedPetLevel: petLevel,
        tamedPetTrainingStep: petTrainingStep,
        tamedPetXp: petXp,
        claimedQuestIds: claimedIds,
        updatedAtMs: Date.now(),
      },
      owner
    );
  }, [
    unlockedStageD1,
    unlockedStageD2,
    selectedDifficulty,
    quests,
    activeCharacterId,
    pvpPlayerName,
    playerLevel,
    playerXp,
    gestureMasteryLevel,
    highestUnlockedDifficulty,
    equippedStaffId,
    ownedEquipment,
    ownedArtifacts,
    equippedArtifacts,
    spellLevels,
    reagentInventory,
    craftedPotions,
    cookedFoods,
    cookedBatFoods,
  ]);

  useEffect(() => {
    if (isApplyingCharacterRef.current) return;
    const timerId = window.setTimeout(() => {
      if (isApplyingCharacterRef.current) return;
      const owner = 'local_guest';
      const updatedSnap = buildCurrentCharacterSnapshot();
      setCharacters((prev) => {
        const exists = prev.some((c) => c.id === updatedSnap.id);
        const nextList = exists
          ? prev.map((c) => (c.id === updatedSnap.id ? updatedSnap : c))
          : [updatedSnap, ...prev];
        saveLocalCharacters(owner, nextList);
        setActiveCharacterIdInStorage(owner, updatedSnap.id);
        return nextList;
      });
    }, 600);
    return () => {
      window.clearTimeout(timerId);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [
    activeCharacterId,
    pvpPlayerName,
    playerLevel,
    playerXp,
    gestureMasteryLevel,
    selectedDifficulty,
    highestUnlockedDifficulty,
    unlockedStageD1,
    unlockedStageD2,
    equippedStaffId,
    ownedEquipment,
    ownedArtifacts,
    equippedArtifacts,
    spellLevels,
    reagentInventory,
    craftedPotions,
    cookedFoods,
    cookedBatFoods,
  ]);

  const handleManualSaveCharacter = useCallback(() => {
    const owner = 'local_guest';
    const snap = buildCurrentCharacterSnapshot();
    setCharacters((prev) => {
      const exists = prev.some((c) => c.id === snap.id);
      const next = exists
        ? prev.map((c) => (c.id === snap.id ? snap : c))
        : [snap, ...prev];
      saveLocalCharacters(owner, next);
      return next;
    });
    showToast(`💾 Персонаж «${snap.name}» сохранён локально!`);
  }, [buildCurrentCharacterSnapshot, showToast]);

  const handleCreateNewCharacter = useCallback(
    (customName?: string) => {
      const owner = 'local_guest';
      const cleanName =
        (customName ?? newCharNameInput).trim().slice(0, 40) ||
        `Маг Арканума #${characters.length + 1}`;
      const baseKey = normalizePlayerProfileKey(cleanName);
      const existsLocally = characters.some((c) => c.id === baseKey);
      const targetId = existsLocally
        ? `${baseKey}_${Math.random().toString(36).slice(2, 6)}`.slice(0, 64)
        : baseKey;

      const created = createDefaultCharacterProfile(owner, cleanName, targetId);
      const nextList = [created, ...characters];
      setCharacters(nextList);
      saveLocalCharacters(owner, nextList);
      setActiveCharacterIdInStorage(owner, created.id);
      setNewCharNameInput('');
      applyCharacterProfileToState(created);
      showToast(`✨ Создан новый персонаж: «${created.name}» (Ур. 1)!`);
    },
    [newCharNameInput, characters, applyCharacterProfileToState, showToast]
  );

  const handleLoadCharacterByNameOrCode = useCallback(
    (customNameOrCode?: string) => {
      const owner = 'local_guest';
      const queryInput = (customNameOrCode ?? newCharNameInput).trim();
      if (!queryInput) {
        showToast('Введите имя или код персонажа.');
        return;
      }
      const normalizedKey = normalizePlayerProfileKey(queryInput);
      const found = characters.find(
        (c) =>
          c.id === queryInput ||
          c.id === normalizedKey ||
          c.name.trim().toLowerCase() === queryInput.toLowerCase()
      );
      if (!found) {
        showToast(`Профиль «${queryInput}» не найден — нажмите «+ Добавить персонажа».`);
        return;
      }
      setActiveCharacterIdInStorage(owner, found.id);
      setNewCharNameInput('');
      applyCharacterProfileToState(found);
      showToast(`🧙 Профиль «${found.name}» (Ур. ${found.playerLevel}) загружен!`);
    },
    [newCharNameInput, characters, applyCharacterProfileToState, showToast]
  );

  const handleExportCharacterCode = useCallback(() => {
    const snap = buildCurrentCharacterSnapshot();
    const encoded = encodeCharacterCode(snap);
    if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
      navigator.clipboard
        .writeText(encoded)
        .then(() => {
          showToast(`📋 Код мага «${snap.name}» скопирован в буфер обмена!`);
        })
        .catch(() => {
          setNewCharNameInput(encoded);
          showToast(`📋 Код мага «${snap.name}» вставлен в поле — скопируйте его вручную.`);
        });
    } else {
      setNewCharNameInput(encoded);
      showToast(`📋 Код мага «${snap.name}» вставлен в поле — скопируйте его вручную.`);
    }
  }, [buildCurrentCharacterSnapshot, showToast]);

  const handleImportCharacterCode = useCallback(
    (rawOverride?: string) => {
      const owner = 'local_guest';
      const raw = (rawOverride ?? newCharNameInput).trim();
      if (!raw) {
        showToast('Вставьте код мага в поле выше и нажмите «📥 Импорт кода».');
        return;
      }
      const decoded = decodeCharacterCode(raw, owner);
      if (!decoded) {
        showToast('❌ Неверный код мага! Проверьте, что скопировали строку полностью.');
        return;
      }
      const nextList = characters.some((c) => c.id === decoded.id)
        ? characters.map((c) => (c.id === decoded.id ? decoded : c))
        : [decoded, ...characters];
      setCharacters(nextList);
      saveLocalCharacters(owner, nextList);
      setActiveCharacterIdInStorage(owner, decoded.id);
      setNewCharNameInput('');
      applyCharacterProfileToState(decoded);
      showToast(`📥 Импортирован маг «${decoded.name}» (Ур. ${decoded.playerLevel})!`);
    },
    [newCharNameInput, characters, applyCharacterProfileToState, showToast]
  );

  const handleSwitchCharacter = useCallback(
    (charId: string) => {
      const owner = 'local_guest';
      const target = characters.find((c) => c.id === charId);
      if (!target) return;
      setActiveCharacterIdInStorage(owner, target.id);
      applyCharacterProfileToState(target);
      showToast(
        `🧙 Выбран персонаж: «${target.name}» (Ур. ${target.playerLevel}, открыт Этап ${getUnlockedStageForDifficulty(
          target,
          target.selectedDifficulty
        )}/5)`
      );
    },
    [characters, applyCharacterProfileToState, showToast]
  );

  const handleDeleteCharacter = useCallback(
    (charId: string) => {
      const owner = 'local_guest';
      const target = characters.find((c) => c.id === charId);
      const remaining = characters.filter((c) => c.id !== charId);
      let nextList = remaining;
      if (nextList.length === 0) {
        const fresh = createDefaultCharacterProfile(
          owner,
          'Магистр Арканума',
          getOrCreateGuestDeviceId()
        );
        nextList = [fresh];
      }
      setCharacters(nextList);
      saveLocalCharacters(owner, nextList);
      if (activeCharacterId === charId) {
        setActiveCharacterIdInStorage(owner, nextList[0].id);
        applyCharacterProfileToState(nextList[0]);
      }
      showToast(`🗑️ Персонаж «${target?.name || charId}» удалён!`);
    },
    [characters, activeCharacterId, applyCharacterProfileToState, showToast]
  );

  const handleSelectDifficultyTier = useCallback(
    (tier: DifficultyTier) => {
      if (tier === 2 && highestUnlockedDifficulty < 2) {
        showToast(
          '🔒 Сложность II «Кошмар» откроется после победы над финальным Боссом-Червём 5-го уровня!'
        );
        return;
      }
      stateRef.current.selectedDifficulty = tier;
      setSelectedDifficulty(tier);
      const nextMaxUnlocked = getUnlockedStageForDifficulty(
        { unlockedStageD1, unlockedStageD2 },
        tier
      );
      setSelectedStartStage((prev) =>
        prev === 0 ? 0 : (Math.min(prev, nextMaxUnlocked) as LabyrinthStageId)
      );
      worldRef.current?.setDifficultyTier(tier);
      const def = DIFFICULTY_CATALOG[tier];
      showToast(`⚔️ Выбран режим: ${def.name}!`);
    },
    [highestUnlockedDifficulty, showToast, unlockedStageD1, unlockedStageD2]
  );

  // Selecting a different spell while Arcane Sword is active immediately dismisses the sword!
  // ("Если меняешь заклинание или рисуешь заклинание, меч сразу исчезает")
  const handleSelectSpell = useCallback((nextSpellId: SpellId) => {
    if (
      nextSpellId !== stateRef.current.selectedSpellId &&
      worldRef.current?.hasActiveArcaneSword()
    ) {
      worldRef.current.dismissArcaneSword('⚔️ Меч исчез при смене заклинания');
    }
    setSelectedSpellId(nextSpellId);
  }, []);

  useEffect(() => {
    if (!toastMessage) return;
    const timer = window.setTimeout(() => setToastMessage(null), 2400);
    return () => clearTimeout(timer);
  }, [toastMessage]);

  useEffect(() => {
    if (!questCompletedBanner) return;
    const timer = window.setTimeout(() => setQuestCompletedBanner(null), 4500);
    return () => clearTimeout(timer);
  }, [questCompletedBanner]);

  // Auto-hide Controls Help overlay after 15 seconds
  useEffect(() => {
    if (!showControlsHelp || gameState !== 'playing') return;
    const timer = window.setTimeout(() => setShowControlsHelp(false), 15000);
    return () => clearTimeout(timer);
  }, [showControlsHelp, gameState]);

  const recordQuestEvents = useCallback(
    (events: Array<{ type: QuestEventType; amount?: number }>) => {
      setQuests((prevQuests) => {
        const { updatedQuests, newlyCompleted } = advanceQuestProgress(prevQuests, events);
        if (newlyCompleted.length > 0) {
          audioEngine.playPickupChime();
          const latest = newlyCompleted[newlyCompleted.length - 1];
          setQuestCompletedBanner(
            `✨ Квест выполнен: «${latest.title}»! Заберите награду в Квестах [G]`
          );
        }
        return updatedQuests;
      });
    },
    []
  );

  // Slower player progression: 500 XP * level required per level up.
  // Crucially, killing a monster and gaining XP/leveling up NEVER restores missing HP or MP!
  const grantXp = useCallback((amount: number) => {
    const world = worldRef.current;
    const res = computePlayerVitalsAfterXpGain({
      currentLevel: stateRef.current.playerLevel,
      currentXp: stateRef.current.playerXp,
      gainedXp: amount,
      currentHp: world ? world.hp : 100,
      maxHp: world ? world.maxHp : 100,
      currentMp: world ? world.mp : 100,
      maxMp: world ? world.maxMp : 100,
    });
    stateRef.current.playerXp = res.nextXp;
    setPlayerXp(res.nextXp);
    if (res.levelsGained > 0) {
      stateRef.current.playerLevel = res.nextLevel;
      setPlayerLevel(res.nextLevel);
      if (world) {
        world.setPlayerBaseLevel(res.nextLevel, false);
      }
      audioEngine.playVictoryFanfare();
    }
  }, []);

  /**
   * Executes a spell cast using the updated balance and spell upgrade level (1..6).
   */
  const triggerSpellCast = useCallback(
    (opts: {
      spellId: SpellId;
      castMode: CastInputMode;
      gestureAccuracy: number;
      voiceMatched: boolean;
      voiceQuality?: number;
      spokenLabel?: string;
    }) => {
      const world = worldRef.current;
      if (!world) return;

      const st = stateRef.current;

      // Lv.4+ Arcane Sword Elemental Voice Infusion: saying Fire/Frost/Lightning infuses the active sword without switching spell or firing a projectile!
      if (
        world.hasActiveArcaneSword() &&
        (st.spellLevels.arcane_sword || 1) >= 4 &&
        opts.castMode === 'voice'
      ) {
        const infusionEl = resolveSwordVoiceInfusionElement(opts.spellId);
        if (infusionEl) {
          world.infuseArcaneSwordElement(infusionEl);
          world.notifyStage0VoiceCast();
          recordQuestEvents([{ type: 'cast_voice', amount: 1 }]);
          showToast(
            infusionEl === 'fire'
              ? '🔥 Меч усилен Огнём!'
              : infusionEl === 'frost'
              ? '❄️ Меч усилен Морозом!'
              : '⚡ Меч усилен Молнией!'
          );
          return;
        }
      }

      // Enforce Arcane Sword spell control rules:
      // - Only VOICE [R] can cast spells while keeping the Arcane Sword active, except Wingardium («Лети»).
      // - Drawing or quick-casting another spell dismisses the Arcane Sword immediately!
      if (world.hasActiveArcaneSword() && opts.spellId !== 'arcane_sword') {
        const swordCtrl = evaluateArcaneSwordSpellControl(
          true,
          opts.spellId,
          opts.castMode,
          false
        );
        if (!swordCtrl.canCast) {
          showToast(swordCtrl.reason);
          return;
        }
        if (!swordCtrl.keepSwordActive) {
          world.dismissArcaneSword(swordCtrl.reason);
        }
      }

      const spell = SPELLS[opts.spellId];
      const isUnlocked =
        st.playerLevel >= spell.unlockLevel || st.equippedStaffId === 'staff_frost_dragon';

      if (!isUnlocked) {
        showToast(`Требуется Ур. ${spell.unlockLevel}`);
        return;
      }

      if (opts.spellId === 'campfire_teleport' && world.campfires.length === 0) {
        showToast('🔥 Поставьте костёр, чтобы вернуться домой!');
        return;
      }

      const spellLevel = st.spellLevels[opts.spellId] || 1;
      const resolvedCast = resolveControlSchemeCastParams({
        controlScheme: st.controlScheme,
        rawCastMode: opts.castMode,
        rawGestureAccuracy: opts.gestureAccuracy,
      });

      const calc = calculateSpellCastStats({
        spellId: opts.spellId,
        castMode: resolvedCast.effectiveCastMode,
        gestureAccuracy: resolvedCast.effectiveGestureAccuracy,
        voiceMatched: opts.voiceMatched,
        voiceQuality: opts.voiceQuality,
        playerLevel: st.playerLevel,
        staffId: st.equippedStaffId,
        infusedReagent: null,
        gestureMasteryLevel: st.gestureMasteryLevel,
        spellLevel,
        equippedArtifacts: st.equippedArtifacts,
        difficultyTier: st.selectedDifficulty,
      });

      const castVector = world.castSpellInWorld({
        spellId: opts.spellId,
        spellLevel,
        finalDamage: calc.finalDamage,
        healAmount: calc.healAmount,
        manaCost: calc.manaCost,
        cooldownSec: calc.cooldownSec,
        castQualityPercent: calc.castQualityPercent,
        animalScaleMultiplier: calc.animalScaleMultiplier,
        petDamageMultiplier: calc.petDamageMultiplier,
        petDurationSec: calc.petDurationSec,
        projectileCount: calc.projectileCount,
        teleportRange: calc.teleportRange,
        castDurationSec: calc.castDurationSec,
        swordDurationSec: calc.swordDurationSec,
        cooldownReductionPercent: calc.cooldownReductionPercent,
        spellLevels: st.spellLevels,
        detailText: '',
      });

      if (castVector) {
        const castEvents: Array<{ type: QuestEventType; amount?: number }> = [
          { type: 'cast_any', amount: 1 },
        ];
        const isVoice =
          opts.castMode === 'voice' ||
          opts.castMode === 'voice_and_drawn' ||
          Boolean(opts.voiceMatched);
        const isDrawn =
          opts.castMode === 'drawn' ||
          opts.castMode === 'voice_and_drawn' ||
          opts.gestureAccuracy > 0;

        if (isVoice) {
          world.notifyStage0VoiceCast();
          castEvents.push({ type: 'cast_voice', amount: 1 });
        }
        if (isDrawn) {
          castEvents.push({ type: 'cast_drawn', amount: 1 });
          if (opts.gestureAccuracy >= 85) {
            castEvents.push({ type: 'cast_perfect_drawn', amount: 1 });
          }
        }
        if (opts.castMode === 'drawn' || opts.castMode === 'voice_and_drawn') {
          const valueLabel =
            opts.spellId === 'vera_verto'
              ? `+${calc.healAmount} ОЗ`
              : opts.spellId === 'cooldown_reset'
                ? `-${calc.cooldownReductionPercent}% КД`
                : `${calc.finalDamage} ур.`;
          if (lastDrawnCastTimerRef.current !== null) {
            window.clearTimeout(lastDrawnCastTimerRef.current);
          }
          lastDrawnCastSeqRef.current += 1;
          setLastDrawnCastInfo({
            spellName: spell.shortWord,
            color: spell.color,
            accuracy: Math.round(opts.gestureAccuracy),
            valueLabel,
            id: lastDrawnCastSeqRef.current,
          });
          lastDrawnCastTimerRef.current = window.setTimeout(() => {
            setLastDrawnCastInfo(null);
            lastDrawnCastTimerRef.current = null;
          }, 3000);
        }

        if (opts.spellId === 'incendio') castEvents.push({ type: 'cast_incendio', amount: 1 });
        else if (opts.spellId === 'glacius') castEvents.push({ type: 'cast_glacius', amount: 1 });
        else if (opts.spellId === 'expelliarmus')
          castEvents.push({ type: 'cast_expelliarmus', amount: 1 });
        else if (opts.spellId === 'stupefy') castEvents.push({ type: 'cast_stupefy', amount: 1 });
        else if (opts.spellId === 'wingardium')
          castEvents.push({ type: 'cast_wingardium', amount: 1 });
        else if (opts.spellId === 'vera_verto') castEvents.push({ type: 'cast_heal', amount: 1 });
        else if (opts.spellId === 'engorgio')
          castEvents.push({ type: 'cast_engorgio', amount: 1 });
        else if (opts.spellId === 'teleport' || opts.spellId === 'campfire_teleport')
          castEvents.push({ type: 'cast_teleport', amount: 1 });

        recordQuestEvents(castEvents);
      }

      if (castVector && roomSessionRef.current) {
        roomSessionRef.current.sendSpellCast({
          casterName: st.pvpPlayerName,
          spellId: opts.spellId,
          spellName: spell.name,
          power: calc.finalDamage,
          accuracy: calc.castQualityPercent,
          origin: castVector.origin,
          direction: castVector.direction,
          color: spell.color,
        });
      }
    },
    [recordQuestEvents, showToast]
  );

  const persistHostCoopSnapshot = useCallback((force = false) => {
    const world = worldRef.current;
    const roomCode = parseTwoDigitRoomCode(stateRef.current.pvpRoom);
    if (!world || !roomCode) return;
    if (
      world.mapMode !== 'labyrinth' ||
      world.labyrinthMultiplayerMode !== 'shared' ||
      !stateRef.current.isRoomHost
    ) {
      return;
    }
    if (stateRef.current.gameState === 'title' || stateRef.current.gameState === 'gameover') {
      return;
    }
    const now = Date.now();
    if (!force && now - lastCoopSaveAtRef.current < 2500) return;
    lastCoopSaveAtRef.current = now;
    const snap = world.exportCoopWorldSnapshot({
      roomCode,
      hostProfileId: stateRef.current.activeCharacterId,
      hostName: stateRef.current.pvpPlayerName,
    });
    if (saveCoopWorldSnapshotToStorage(snap)) {
      setSavedCoopSnapshot(snap);
    }
  }, []);

  // Periodic Host Co-op Auto-Save (every 10s + on browser reload/close)
  useEffect(() => {
    if (!pvpRoom || !isRoomHost || labyrinthMultiplayerMode !== 'shared') return;
    const interval = window.setInterval(() => {
      persistHostCoopSnapshot(false);
    }, 10000);
    const onBeforeUnload = () => {
      persistHostCoopSnapshot(true);
    };
    window.addEventListener('beforeunload', onBeforeUnload);
    return () => {
      window.clearInterval(interval);
      window.removeEventListener('beforeunload', onBeforeUnload);
    };
  }, [pvpRoom, isRoomHost, labyrinthMultiplayerMode, persistHostCoopSnapshot]);

  // Refresh displayed saved co-op run whenever the Co-op modal opens or room code changes
  useEffect(() => {
    if (!coopModalOpen) return;
    const targetCode = parseTwoDigitRoomCode(roomInputCode) || parseTwoDigitRoomCode(pvpRoom);
    if (targetCode) {
      const forRoom = loadCoopWorldSnapshotForRoom(targetCode);
      setSavedCoopSnapshot(forRoom ?? loadLatestCoopWorldSnapshot());
    } else {
      setSavedCoopSnapshot(loadLatestCoopWorldSnapshot());
    }
  }, [coopModalOpen, roomInputCode, pvpRoom]);

  const enterOverlaySimulationState = useCallback(() => {
    const shouldPause = shouldPauseSimulationOnOverlay({
      isCoopRoomActive: Boolean(stateRef.current.pvpRoom),
      labyrinthMultiplayerMode: stateRef.current.labyrinthMultiplayerMode,
    });
    if (shouldPause) {
      worldRef.current?.setMode('paused');
    } else {
      // Co-op mode: NEVER pause simulation — mobs, healing, timers keep running!
      worldRef.current?.setCoopLiveOverlayOpen(true);
    }
  }, []);

  const exitOverlaySimulationState = useCallback(() => {
    const shouldPause = shouldPauseSimulationOnOverlay({
      isCoopRoomActive: Boolean(stateRef.current.pvpRoom),
      labyrinthMultiplayerMode: stateRef.current.labyrinthMultiplayerMode,
    });
    if (shouldPause) {
      worldRef.current?.setMode('playing');
    } else {
      worldRef.current?.setCoopLiveOverlayOpen(false);
      if (stateRef.current.gameState === 'playing' || stateRef.current.gameState === 'paused') {
        worldRef.current?.setMode('playing');
      }
    }
  }, []);

  // Connect to MQTT over WebSockets Room for cross-device Multiplayer Co-op & PvP Duels
  const connectMultiplayerRoom = useCallback(
    (roomCode: string, wizardName: string, isRoomCreator = false) => {
      if (typeof window === 'undefined') return;
      const parsedCode = parseTwoDigitRoomCode(roomCode);
      if (!parsedCode) {
        showToast('Введите 2 цифры кода комнаты (10–99)');
        return;
      }

      if (roomSessionRef.current) {
        roomSessionRef.current.dispose();
        roomSessionRef.current = null;
      }

      setPvpRoom(parsedCode);
      setIsRoomHost(isRoomCreator);
      worldRef.current?.setMultiplayerHost(isRoomCreator);
      setRemotePlayers([]);
      setPvpConnected(false);

      const controller = connectMqttRoom({
        roomCode: parsedCode,
        playerId: stateRef.current.selfPlayerId,
        playerName: wizardName,
        maxHp: worldRef.current?.maxHp || 100,
        level: stateRef.current.playerLevel,
        staffId: stateRef.current.equippedStaffId,
        labyrinthMode: stateRef.current.labyrinthMultiplayerMode,
        stage: worldRef.current?.labyrinthStage || 1,
        isRoomCreator,
        getAuthoritativeWorldSnapshot: () => {
          const world = worldRef.current;
          if (!world || world.mapMode !== 'labyrinth') return null;
          return world.exportCoopWorldSnapshot({
            roomCode: parsedCode,
            hostProfileId: stateRef.current.activeCharacterId,
            hostName: stateRef.current.pvpPlayerName,
          });
        },
        onAuthoritativeWorldSnapshot: (snapshot, _senderId, spawnAtCampfire) => {
          const world = worldRef.current;
          if (!world) return;
          const alreadyPlayingSameStage =
            stateRef.current.gameState === 'playing' &&
            world.mapMode === snapshot.mapMode &&
            world.labyrinthStage === snapshot.labyrinthStage;

          setLabyrinthMultiplayerMode(snapshot.labyrinthMultiplayerMode);
          setSelectedDifficulty(snapshot.difficultyTier);
          setMapMode(snapshot.mapMode);
          setCoopModalOpen(false);
          setGrimoireOpen(false);
          setAccountModalOpen(false);
          setEndStats(null);
          document.body.dataset.state = 'playing';
          setGameState('playing');

          const res = world.importCoopWorldSnapshot(snapshot, {
            spawnAtCampfireIfPresent: spawnAtCampfire && !alreadyPlayingSameStage,
            preserveLocalPositionIfSameStage: alreadyPlayingSameStage,
          });
          world.setMode('playing');
          world.applyEquippedGear(
            buildEquippedGearMap(
              stateRef.current.equippedStaffId,
              stateRef.current.equippedArtifacts
            ),
            { refillVitals: !alreadyPlayingSameStage }
          );

          if (!alreadyPlayingSameStage) {
            showToast(
              res.spawnedAtCampfire
                ? `🔥 Мир синхронизирован с хостом (Этап ${snapshot.labyrinthStage}) — вы появились у костра!`
                : `🤝 Мир синхронизирован с хостом (Этап ${snapshot.labyrinthStage})!`
            );
          }
        },
        resolveAuthoritativeEnemyHit: (hitPayload) => {
          return worldRef.current?.applyAuthoritativeHitFromClient(hitPayload) ?? null;
        },
        onHostChanged: (nextIsHost) => {
          setIsRoomHost(nextIsHost);
          worldRef.current?.setMultiplayerHost(nextIsHost);
        },
        onConnectedChange: (connected) => {
          setPvpConnected(connected);
          if (connected && pendingResumeBroadcastRef.current) {
            pendingResumeBroadcastRef.current = false;
            window.setTimeout(() => {
              roomSessionRef.current?.broadcastWorldSnapshot(true);
            }, 350);
          }
        },
        onConnectionError: (msg) => {
          showToast(msg);
        },
        onPlayersSync: (list) => {
          const others = list.filter((p) => p.id !== stateRef.current.selfPlayerId);
          setRemotePlayers(others);
          worldRef.current?.syncRemotePlayers(list, stateRef.current.selfPlayerId);
        },
        onModeChanged: (nextMode) => {
          setLabyrinthMultiplayerMode(nextMode);
          worldRef.current?.setLabyrinthMultiplayerMode(nextMode);
          showToast(`Режим комнаты: ${LABYRINTH_MULTIPLAYER_MODES[nextMode].title}`);
        },
        onGameStarted: (data) => {
          setLabyrinthMultiplayerMode('shared');
          worldRef.current?.setLabyrinthMultiplayerMode('shared');
          document.body.dataset.state = 'playing';
          setCoopModalOpen(false);
          setGrimoireOpen(false);
          setAccountModalOpen(false);
          setEndStats(null);
          setGameState('playing');
          worldRef.current?.resetRun('labyrinth', data.labyrinthStage, false);
          worldRef.current?.applyEquippedGear(
            buildEquippedGearMap(
              stateRef.current.equippedStaffId,
              stateRef.current.equippedArtifacts
            ),
            { refillVitals: true }
          );
          // Immediately request Host's authoritative world snapshot so elites match 100% from second 0!
          window.setTimeout(() => {
            roomSessionRef.current?.requestWorldSnapshot();
          }, 250);
          showToast(
            `🤝 Совместная игра в комнате «${data.room}» началась (Этап ${data.labyrinthStage})!`
          );
        },
        onAllDeadReset: (resetStage) => {
          document.body.dataset.state = 'playing';
          setEndStats(null);
          setGameState('playing');
          worldRef.current?.resetRun('labyrinth', resetStage, false);
          if (roomSessionRef.current?.isHost()) {
            window.setTimeout(() => {
              roomSessionRef.current?.broadcastWorldSnapshot(false);
              persistHostCoopSnapshot(true);
            }, 150);
          }
          showToast('💀 Все маги в комнате погибли — враги этапа восстановились!');
        },
        onPlayerDowned: (playerId) => {
          if (playerId !== stateRef.current.selfPlayerId) {
            showToast(
              `⚠️ Союзник пал в бою! Вы ещё живы — враги не восстанавливаются, пока вы держитесь!`
            );
          }
        },
        onSpellSpawned: (data) => {
          if (data.casterId !== stateRef.current.selfPlayerId && worldRef.current) {
            const origin = worldRef.current.playerPos
              .clone()
              .set(data.origin.x, data.origin.y, data.origin.z);
            const dir = worldRef.current.playerPos
              .clone()
              .set(data.direction.x, data.direction.y, data.direction.z);
            worldRef.current.spawnSpellProjectile({
              spellId: (data.spellId as SpellId) || 'incendio',
              casterId: data.casterId,
              origin,
              direction: dir,
              damage: data.power,
              qualityPercent: data.accuracy,
              colorHex: data.color || '#f97316',
            });
          }
        },
        onEnemyDamaged: (data) => {
          if (stateRef.current.labyrinthMultiplayerMode === 'shared') {
            worldRef.current?.applyRemoteEnemyDamage({
              enemyId: data.enemyId,
              stage: data.stage || worldRef.current?.labyrinthStage || 1,
              damage: data.damage,
              hp: data.hp,
              maxHp: data.maxHp,
              baseMaxHp: data.baseMaxHp,
              eliteAffix: data.eliteAffix,
              archetype: data.archetype,
              spellId: data.spellId,
              freezeSec: data.freezeSec,
              stunSec: data.stunSec,
              killed: data.killed,
              x: data.x,
              z: data.z,
            });
          }
        },
        onEnemySynced: (data) => {
          if (
            data.senderId !== stateRef.current.selfPlayerId &&
            stateRef.current.labyrinthMultiplayerMode === 'shared' &&
            Array.isArray(data.enemies)
          ) {
            worldRef.current?.applyRemoteEnemySync(
              data.stage || worldRef.current?.labyrinthStage || 1,
              data.enemies
            );
          }
        },
        onWorldEvent: (ev) => {
          if (stateRef.current.labyrinthMultiplayerMode === 'shared') {
            worldRef.current?.applyRemoteWorldEvent(ev);
          }
        },
        onLootDrop: (data) => {
          if (stateRef.current.labyrinthMultiplayerMode === 'shared') {
            worldRef.current?.spawnRemoteDroppedLoot(data);
          }
        },
        onLootPickup: (data) => {
          if (stateRef.current.labyrinthMultiplayerMode === 'shared') {
            worldRef.current?.removeLootBySyncId(data.syncId);
          }
        },
        onStageAdvanced: (data) => {
          if (
            data.senderId !== stateRef.current.selfPlayerId &&
            stateRef.current.labyrinthMultiplayerMode === 'shared' &&
            worldRef.current
          ) {
            if (data.victory) {
              worldRef.current.score += 1200;
              worldRef.current.bestScore = Math.max(
                worldRef.current.bestScore,
                worldRef.current.score
              );
              setEndStats({
                victory: true,
                score: worldRef.current.score,
                best: worldRef.current.bestScore,
                wave: 5,
                enemiesDefeated: worldRef.current.enemiesDefeated,
              });
              worldRef.current.setMode('gameover');
              setGameState('gameover');
            } else if (
              data.stage === 2 ||
              data.stage === 3 ||
              data.stage === 4 ||
              data.stage === 5
            ) {
              if (worldRef.current.labyrinthStage < data.stage) {
                worldRef.current.loadMapMode('labyrinth', data.stage, true);
                if (roomSessionRef.current?.isHost()) {
                  window.setTimeout(() => {
                    roomSessionRef.current?.broadcastWorldSnapshot(false);
                    persistHostCoopSnapshot(true);
                  }, 150);
                } else {
                  window.setTimeout(() => {
                    roomSessionRef.current?.requestWorldSnapshot();
                  }, 250);
                }
                showToast(`Союзник открыл портал: Этап ${data.stage}/5!`);
              }
            }
          }
        },
        onPlayerDamaged: (data) => {
          if (data.targetId === stateRef.current.selfPlayerId && worldRef.current) {
            const blocked = shieldActiveRef.current;
            const finalDmg = blocked
              ? Math.round(data.damage * 0.5)
              : Math.round(data.damage);
            worldRef.current.applyRemoteDamageToSelf(finalDmg, blocked, data.attackerName);
            roomSessionRef.current?.sendMove({
              x: Number(worldRef.current.playerPos.x.toFixed(2)),
              y: 0,
              z: Number(worldRef.current.playerPos.z.toFixed(2)),
              rotY: Number(worldRef.current.yaw.toFixed(2)),
              hp: Math.round(worldRef.current.hp),
              maxHp: Math.round(worldRef.current.maxHp),
              shieldActive: blocked,
              name: stateRef.current.pvpPlayerName,
              staffId: stateRef.current.equippedStaffId,
              level: stateRef.current.playerLevel,
            });
          }
        },
        onPlayerHealed: (data) => {
          if (data.targetId === stateRef.current.selfPlayerId && worldRef.current) {
            worldRef.current.applyRemoteHealToSelf(data.healAmount, data.healerName);
            roomSessionRef.current?.sendMove({
              x: Number(worldRef.current.playerPos.x.toFixed(2)),
              y: 0,
              z: Number(worldRef.current.playerPos.z.toFixed(2)),
              rotY: Number(worldRef.current.yaw.toFixed(2)),
              hp: Math.round(worldRef.current.hp),
              maxHp: Math.round(worldRef.current.maxHp),
              shieldActive: shieldActiveRef.current,
              name: stateRef.current.pvpPlayerName,
              staffId: stateRef.current.equippedStaffId,
              level: stateRef.current.playerLevel,
            });
            showToast(`💚 ${data.healerName || 'Союзник'} исцелил вас (+${data.healAmount} ОЗ)!`);
          }
        },
        onPlayerRevived: (data) => {
          if (data.targetId === stateRef.current.selfPlayerId && worldRef.current) {
            worldRef.current.applyRemoteReviveFromAlly(data.reviverName);
            showToast(`💚 ${data.reviverName || 'Союзник'} поднял вас в бой (40% ОЗ/МП)!`);
          }
        },
        onDuelReset: () => {
          if (worldRef.current) {
            worldRef.current.hp = worldRef.current.maxHp;
            worldRef.current.pushHudSnapshot();
            showToast('🔄 Раунд дуэли сброшен!');
          }
        },
      });

      roomSessionRef.current = controller;
    },
    [showToast, persistHostCoopSnapshot]
  );

  const handleResumeSavedCoopRun = useCallback(
    (snapshot: CoopWorldSnapshot) => {
      const world = worldRef.current;
      if (!world) return;
      if (document.activeElement instanceof HTMLElement) {
        document.activeElement.blur();
      }
      setCoopModalOpen(false);
      setGrimoireOpen(false);
      setAccountModalOpen(false);
      setEndStats(null);
      setHudHideStep(0);
      setLabyrinthMultiplayerMode(snapshot.labyrinthMultiplayerMode);
      setSelectedDifficulty(snapshot.difficultyTier);
      setMapMode(snapshot.mapMode);
      setShowControlsHelp(snapshot.mapMode === 'labyrinth' && snapshot.labyrinthStage !== 0);
      document.body.dataset.state = 'playing';
      setGameState('playing');

      // Restore Host's saved world state & spawn at campfire (or level start if no campfire)
      const { spawnedAtCampfire } = world.importCoopWorldSnapshot(snapshot, {
        spawnAtCampfireIfPresent: true,
      });
      world.setMultiplayerHost(true);
      world.setMode('playing');
      world.applyEquippedGear(
        buildEquippedGearMap(
          stateRef.current.equippedStaffId,
          stateRef.current.equippedArtifacts
        ),
        { refillVitals: true }
      );

      // Ensure we are connected as authoritative Host of this room and broadcast the restored world!
      if (!roomSessionRef.current || roomSessionRef.current.roomCode !== snapshot.roomCode) {
        pendingResumeBroadcastRef.current = true;
        connectMultiplayerRoom(snapshot.roomCode, stateRef.current.pvpPlayerName, true);
      } else {
        roomSessionRef.current.setAsHost(true);
        roomSessionRef.current.broadcastWorldSnapshot(true);
      }
      persistHostCoopSnapshot(true);
      showToast(
        spawnedAtCampfire
          ? `🔥 Продолжено с того же места (Комната ${snapshot.roomCode} · Этап ${snapshot.labyrinthStage} · у костра)!`
          : `▶ Продолжено с того же места (Комната ${snapshot.roomCode} · Этап ${snapshot.labyrinthStage} · от входа)!`
      );
    },
    [connectMultiplayerRoom, persistHostCoopSnapshot, showToast]
  );

  // Mount Three.js World Engine once
  useEffect(() => {
    if (!canvasMountRef.current) return;

    const engine = new ArcaneWorldEngine(canvasMountRef.current, {
      onHudUpdate: (snapshot) => {
        shieldActiveRef.current = Boolean(snapshot.heldObjectName);
        setHud(snapshot);
      },
      onLootCollected: (reagentId, count, reason) => {
        if (count > 0) {
          setReagentInventory((prev) => ({
            ...prev,
            [reagentId]: (prev[reagentId] || 0) + count,
          }));
        }
        showToast(reason);
      },
      onQuestEvent: (eventType, amount = 1) => {
        recordQuestEvents([{ type: eventType, amount }]);
      },
      onXpGain: (xp) => {
        grantXp(xp);
      },
      onPetTamedOrUpgraded: (species, level) => {
        const def = PET_CATALOG[species];
        showToast(`${def.name} (Ур. ${level})`);
      },
      onOpenCampfireCraft: () => {
        setGrimoireTab('inventory');
        setGrimoireOpen(true);
        enterOverlaySimulationState();
        engine.pushHudSnapshot();
      },
      onStageUnlocked: (nextStage) => {
        setSelectedDifficulty((currDiff) => {
          if (currDiff === 2) {
            setUnlockedStageD2((prev) =>
              (Math.max(prev, nextStage) as 1 | 2 | 3 | 4 | 5)
            );
          } else {
            setUnlockedStageD1((prev) =>
              (Math.max(prev, nextStage) as 1 | 2 | 3 | 4 | 5)
            );
          }
          return currDiff;
        });
      },
      onWormBossDefeated: () => {
        setUnlockedStageD1(5);
        if (stateRef.current.selectedDifficulty === 0) {
          setQuestCompletedBanner(
            '🎉 Победа в Детском режиме! Пройдите Обычную сложность, чтобы открыть Кошмар II.'
          );
          return;
        }
        setHighestUnlockedDifficulty((prevDiff) => {
          if (prevDiff < 2) {
            setQuestCompletedBanner(
              '🔥 БОСС-ЧЕРВЬ ПОВЕРЖЕН! Открыта Сложность II: «КОШМАР» (Diablo Nightmare)! Все мобы сильнее 5-го уровня!'
            );
          }
          return 2;
        });
      },
      onChestLooted: (chestSpec, contents) => {
        setReagentInventory((prev) => {
          const next = { ...prev };
          for (const item of contents.reagents) {
            next[item.id] = (next[item.id] || 0) + item.count;
          }
          return next;
        });

        grantXp(30 * chestSpec.stage);

        if (contents.artifactId) {
          const foundArt = ARTIFACT_CATALOG[contents.artifactId];
          const prevOwned = stateRef.current.ownedArtifacts;
          const collected = collectChestArtifact(foundArt.id, prevOwned);
          setOwnedArtifacts(collected.updatedOwned);
          setEquippedArtifacts((prev) => {
            const currentInSlot = prev[foundArt.slot];
            const shouldAutoEquip =
              !currentInSlot || ARTIFACT_CATALOG[currentInSlot].tier < foundArt.tier;
            if (shouldAutoEquip) {
              const nextEq = { ...prev, [foundArt.slot]: foundArt.id };
              engine.setEquippedArtifacts(nextEq);
              return nextEq;
            }
            return prev;
          });
          if (collected.isDuplicate) {
            showToast(
              `🧰 Взято из «${chestSpec.label}»: 2-й одинаковый артефакт «${foundArt.name}» (в наличии ×${collected.newCount} — дубликат можно разобрать на 50% ресурсов!)`
            );
          } else {
            showToast(
              `🧰 Взято из «${chestSpec.label}»: Ресурсы + Артефакт «${foundArt.name}» (Ур. ${foundArt.tier})!`
            );
          }
        } else {
          showToast(`🧰 Взято из «${chestSpec.label}»: ресурсы добавлены в сумку!`);
        }
      },
      onEliteArtifactDrop: (artifactId, enemyName) => {
        const foundArt = ARTIFACT_CATALOG[artifactId];
        if (!foundArt) return;
        const prevOwned = stateRef.current.ownedArtifacts;
        const collected = collectChestArtifact(foundArt.id, prevOwned);
        setOwnedArtifacts(collected.updatedOwned);
        setEquippedArtifacts((prev) => {
          const currentInSlot = prev[foundArt.slot];
          const shouldAutoEquip =
            !currentInSlot || ARTIFACT_CATALOG[currentInSlot].tier < foundArt.tier;
          if (shouldAutoEquip) {
            const nextEq = { ...prev, [foundArt.slot]: foundArt.id };
            engine.setEquippedArtifacts(nextEq);
            return nextEq;
          }
          return prev;
        });
        audioEngine.playVictoryFanfare();
        if (collected.isDuplicate) {
          showToast(
            `👑 Трофей с ${enemyName}: «${foundArt.name}» (в наличии ×${collected.newCount} — дубликат можно разобрать!)`
          );
        } else {
          showToast(
            `👑 Трофей с ${enemyName}: Артефакт «${foundArt.name}» (Ур. ${foundArt.tier})!`
          );
        }
      },
      onGameOver: (victory, stats) => {
        setEndStats({
          victory,
          score: stats.score,
          best: Math.max(stats.score, engine.bestScore),
          wave: stats.wave,
          enemiesDefeated: stats.enemiesDefeated,
        });
        setGameState('gameover');
        if (
          !victory &&
          stateRef.current.mapMode === 'labyrinth' &&
          stateRef.current.labyrinthMultiplayerMode === 'shared'
        ) {
          roomSessionRef.current?.sendPlayerDied(engine.labyrinthStage);
        }
      },
      onMultiplayerMove: (pos) => {
        roomSessionRef.current?.sendMove({
          ...pos,
          name: stateRef.current.pvpPlayerName,
          staffId: stateRef.current.equippedStaffId,
          level: stateRef.current.playerLevel,
        });
      },
      onMultiplayerHit: (targetId, damage) => {
        roomSessionRef.current?.sendPlayerHit(
          targetId,
          damage,
          stateRef.current.pvpPlayerName
        );
      },
      onMultiplayerHeal: (targetId, healAmount) => {
        roomSessionRef.current?.sendPlayerHeal(
          targetId,
          healAmount,
          stateRef.current.pvpPlayerName
        );
        showToast(`💚 Вы исцелили союзника (+${healAmount} ОЗ)!`);
      },
      onMultiplayerRevive: (targetId) => {
        roomSessionRef.current?.sendPlayerRevive(targetId, stateRef.current.pvpPlayerName);
        showToast('💚 Союзник поднят в бой! (-15 МП, Лечение на перезарядке)');
      },
      onReviveBlockedToast: (msg) => {
        showToast(`⚠️ ${msg}`);
      },
      getSpellLevel: (spellId) => stateRef.current.spellLevels[spellId] || 1,
      onMultiplayerEnemyHit: (payload) => {
        roomSessionRef.current?.sendEnemyHit(payload);
      },
      onMultiplayerEnemySync: (payload) => {
        roomSessionRef.current?.sendEnemySync(payload);
      },
      onMultiplayerStageAdvance: (payload) => {
        roomSessionRef.current?.sendStageAdvance(payload);
        if (!payload.victory && roomSessionRef.current?.isHost()) {
          window.setTimeout(() => {
            roomSessionRef.current?.broadcastWorldSnapshot(false);
            persistHostCoopSnapshot(true);
          }, 150);
        }
      },
      onPlayerEnemyHit: () => {
        setHitMarkerActive(true);
        if (hitMarkerTimerRef.current !== null) {
          window.clearTimeout(hitMarkerTimerRef.current);
        }
        hitMarkerTimerRef.current = window.setTimeout(() => {
          setHitMarkerActive(false);
          hitMarkerTimerRef.current = null;
        }, 120);
      },
      onMultiplayerWorldEvent: (payload) => {
        roomSessionRef.current?.sendWorldEvent(payload);
      },
      onCoopProgressMutated: () => {
        persistHostCoopSnapshot(false);
      },
      getReagentInventory: () => stateRef.current.reagentInventory,
      onConsumeReagent: (reagentId, amount) => {
        const qty = Math.max(1, Math.round(amount));
        const cur = stateRef.current.reagentInventory[reagentId] || 0;
        if (cur < qty) return false;
        const nextInv: Record<ReagentId, number> = {
          ...stateRef.current.reagentInventory,
          [reagentId]: cur - qty,
        };
        stateRef.current.reagentInventory = nextInv;
        setReagentInventory(nextInv);
        return true;
      },
      onMultiplayerLootDrop: (payload) => {
        roomSessionRef.current?.sendLootDrop(payload);
      },
      onMultiplayerLootPickup: (payload) => {
        roomSessionRef.current?.sendLootPickup(payload.syncId);
      },
    });

    worldRef.current = engine;
    engine.setLabyrinthMultiplayerMode(initialLabyrinthMpMode);
    engine.setControlScheme(stateRef.current.controlScheme);
    engine.setInteractKeyCode(stateRef.current.keybinds.interact);
    engine.setRadarEnabled(true);
    (window as unknown as { __voxWorld?: ArcaneWorldEngine }).__voxWorld = engine;

    const activeInitProfile =
      charactersRef.current.find((c) => c.id === stateRef.current.activeCharacterId) ||
      charactersRef.current[0];
    if (activeInitProfile) {
      engine.setDifficultyTier(activeInitProfile.selectedDifficulty);
      engine.restoreCharacterPet(
        activeInitProfile.tamedPetSpecies,
        activeInitProfile.tamedPetLevel,
        activeInitProfile.tamedPetTrainingStep,
        activeInitProfile.tamedPetXp
      );
    }
    engine.setPlayerBaseLevel(stateRef.current.playerLevel, true);
    const loadedEquipped = buildEquippedGearMap(
      stateRef.current.equippedStaffId,
      stateRef.current.equippedArtifacts
    );
    engine.applyEquippedGear(loadedEquipped, { refillVitals: true });
    if (initialModeParam !== 'arena') {
      engine.loadMapMode(initialModeParam);
      engine.applyEquippedGear(loadedEquipped, { refillVitals: true });
    }
    if (initialAutoStart) {
      engine.setMode('playing');
    }

    const triggerVoiceMatchFlash = () => {
      setVoiceSpellMatched(true);
      if (voiceMatchTimerRef.current !== null) {
        window.clearTimeout(voiceMatchTimerRef.current);
      }
      voiceMatchTimerRef.current = window.setTimeout(() => {
        setVoiceSpellMatched(false);
        voiceMatchTimerRef.current = null;
      }, 500);
    };

    // Initialize Push-To-Talk Voice Spell Recognizer ([R] key)
    const handleRecognizedVoiceSpell = (
      spellId: SpellId,
      _transcript: string,
      quality: number
    ) => {
      triggerVoiceMatchFlash();
      const isSwordActive = Boolean(worldRef.current?.hasActiveArcaneSword());
      const swordLvl = stateRef.current.spellLevels.arcane_sword || 1;
      if (
        isSwordActive &&
        swordLvl >= 4 &&
        (spellId === 'incendio' || spellId === 'glacius' || spellId === 'expelliarmus')
      ) {
        const infusionEl =
          spellId === 'incendio' ? 'fire' : spellId === 'glacius' ? 'frost' : 'lightning';
        if (stateRef.current.gameState === 'playing' && !stateRef.current.grimoireOpen) {
          worldRef.current?.infuseArcaneSwordElement(infusionEl);
          worldRef.current?.notifyStage0VoiceCast();
          recordQuestEvents([{ type: 'cast_voice', amount: 1 }]);
          showToast(
            infusionEl === 'fire'
              ? '🔥 Меч усилен Огнём!'
              : infusionEl === 'frost'
              ? '❄️ Меч усилен Морозом!'
              : '⚡ Меч усилен Молнией!'
          );
        }
        return;
      }

      setSelectedSpellId(spellId);
      pendingVoiceSpellRef.current = {
        spellId,
        quality,
        timestamp: performance.now(),
      };

      if (stateRef.current.gameState === 'playing' && !stateRef.current.grimoireOpen) {
        triggerSpellCast({
          spellId,
          castMode: 'voice',
          gestureAccuracy: 0,
          voiceMatched: true,
          voiceQuality: quality,
          spokenLabel: SPELLS[spellId].shortWord,
        });
        worldRef.current?.notifyStage0VoiceCast();
      }
    };

    const recognizer = new VoiceSpellRecognizer({
      onSpellRecognized: handleRecognizedVoiceSpell,
      onTranscriptUpdate: () => {},
      onStatusChange: (listening, _supported, error) => {
        micListeningRef.current = listening;
        if (!listening) {
          micStartedByKeyRef.current = false;
        }
        setMicListening(listening);
        if (error) {
          showToast(error);
        }
      },
    });
    voiceRef.current = recognizer;

    (
      window as unknown as {
        __voxVoiceTest?: (transcript: string) => boolean;
        __voxSetSpellLevel?: (spellId: SpellId, level: number) => void;
      }
    ).__voxVoiceTest = (transcript: string) => {
      const matched = matchVoiceSpell(transcript);
      if (!matched.spellId) return false;
      handleRecognizedVoiceSpell(matched.spellId, transcript, matched.voiceQuality);
      return true;
    };
    (
      window as unknown as {
        __voxSetSpellLevel?: (spellId: SpellId, level: number) => void;
      }
    ).__voxSetSpellLevel = (spellId: SpellId, level: number) => {
      stateRef.current.spellLevels = { ...stateRef.current.spellLevels, [spellId]: level };
      setSpellLevels((prev) => ({ ...prev, [spellId]: level }));
    };

    const handleBeforeUnload = () => {
      roomSessionRef.current?.dispose();
    };
    window.addEventListener('beforeunload', handleBeforeUnload);
    window.addEventListener('pagehide', handleBeforeUnload);

    return () => {
      window.removeEventListener('beforeunload', handleBeforeUnload);
      window.removeEventListener('pagehide', handleBeforeUnload);
      if (voiceMatchTimerRef.current !== null) {
        window.clearTimeout(voiceMatchTimerRef.current);
        voiceMatchTimerRef.current = null;
      }
      if (hitMarkerTimerRef.current !== null) {
        window.clearTimeout(hitMarkerTimerRef.current);
        hitMarkerTimerRef.current = null;
      }
      recognizer.stop();
      roomSessionRef.current?.dispose();
      roomSessionRef.current = null;
      engine.dispose();
    };
  }, [
    connectMultiplayerRoom,
    grantXp,
    initialAutoStart,
    initialLabyrinthMpMode,
    initialModeParam,
    recordQuestEvents,
    showToast,
    triggerSpellCast,
  ]);

  const handleSelectLabyrinthMultiplayerMode = useCallback(
    (nextMode: LabyrinthMultiplayerMode) => {
      setLabyrinthMultiplayerMode(nextMode);
      worldRef.current?.setLabyrinthMultiplayerMode(nextMode);
      roomSessionRef.current?.sendSetMode(
        nextMode,
        worldRef.current?.labyrinthStage || 1
      );
      showToast(`Выбран режим: ${LABYRINTH_MULTIPLAYER_MODES[nextMode].title}`);
    },
    [showToast]
  );

  const toggleFullscreen = useCallback(() => {
    if (typeof document === 'undefined') return;
    if (!document.fullscreenElement) {
      document.documentElement
        .requestFullscreen?.()
        .then(() => {
          lockEscapeKeyForFullscreen();
        })
        .catch(() => {});
      lockEscapeKeyForFullscreen();
    } else {
      unlockKeyboardForFullscreen();
      document.exitFullscreen?.().catch(() => {});
    }
  }, [lockEscapeKeyForFullscreen, unlockKeyboardForFullscreen]);

  useEffect(() => {
    const onFsChange = () => {
      const active = Boolean(document.fullscreenElement);
      setIsFullscreen(active);
      if (active) {
        lockEscapeKeyForFullscreen();
      } else {
        unlockKeyboardForFullscreen();
        if (escHoldIntervalRef.current !== null) {
          window.clearInterval(escHoldIntervalRef.current);
          escHoldIntervalRef.current = null;
        }
        escHoldStartMsRef.current = null;
        escHoldCompletedRef.current = false;
        setEscHoldProgress(0);
      }
    };
    document.addEventListener('fullscreenchange', onFsChange);
    return () => document.removeEventListener('fullscreenchange', onFsChange);
  }, [lockEscapeKeyForFullscreen, unlockKeyboardForFullscreen]);

  useEffect(() => {
    if (gameState !== 'title') return;
    const onTitleFullscreenGesture = (e: Event) => {
      if (document.fullscreenElement) return;
      const target = e.target instanceof HTMLElement ? e.target : null;
      if (target?.closest('[data-testid="title-fullscreen-btn"]')) return;
      document.documentElement
        .requestFullscreen?.()
        .then(() => {
          lockEscapeKeyForFullscreen();
        })
        .catch(() => {});
    };
    const onTitleF11 = (e: KeyboardEvent) => {
      if (e.code === 'F11') {
        e.preventDefault();
        toggleFullscreen();
      }
    };
    window.addEventListener('pointerdown', onTitleFullscreenGesture, { capture: true });
    window.addEventListener('click', onTitleFullscreenGesture, { capture: true });
    window.addEventListener('keydown', onTitleF11);
    return () => {
      window.removeEventListener('pointerdown', onTitleFullscreenGesture, { capture: true });
      window.removeEventListener('click', onTitleFullscreenGesture, { capture: true });
      window.removeEventListener('keydown', onTitleF11);
    };
  }, [gameState, lockEscapeKeyForFullscreen, toggleFullscreen]);

  const handleStartGameWithMode = useCallback(
    (
      targetMode: GameMapMode,
      customLabyrinthMpMode?: LabyrinthMultiplayerMode,
      initialStage: LabyrinthStageId = 1
    ) => {
      if (document.activeElement instanceof HTMLElement) {
        document.activeElement.blur();
      }
      if (!document.fullscreenElement) {
        document.documentElement
          .requestFullscreen?.()
          .then(() => {
            lockEscapeKeyForFullscreen();
          })
          .catch(() => {});
        lockEscapeKeyForFullscreen();
      } else {
        lockEscapeKeyForFullscreen();
      }
      if (customLabyrinthMpMode) {
        setLabyrinthMultiplayerMode(customLabyrinthMpMode);
        worldRef.current?.setLabyrinthMultiplayerMode(customLabyrinthMpMode);
        roomSessionRef.current?.sendSetMode(customLabyrinthMpMode, initialStage);
      }
      setMapMode(targetMode);
      document.body.dataset.state = 'playing';
      setGrimoireOpen(false);
      setEndStats(null);
      setHudHideStep(0);
      setShowControlsHelp(targetMode === 'labyrinth' && initialStage !== 0);
      setGameState('playing');
      if (worldRef.current) {
        // Avoid double-emitting stage_advance when starting a room via sendStartGame
        const emitReset = !(targetMode === 'labyrinth' && Boolean(roomSessionRef.current));
        worldRef.current.resetRun(targetMode, initialStage, emitReset);
        worldRef.current.applyEquippedGear(
          buildEquippedGearMap(
            stateRef.current.equippedStaffId,
            stateRef.current.equippedArtifacts
          ),
          { refillVitals: true }
        );
        if (
          targetMode === 'labyrinth' &&
          stateRef.current.pvpRoom &&
          (customLabyrinthMpMode ?? stateRef.current.labyrinthMultiplayerMode) === 'shared' &&
          roomSessionRef.current?.isHost()
        ) {
          window.setTimeout(() => {
            roomSessionRef.current?.broadcastWorldSnapshot(false);
            persistHostCoopSnapshot(true);
          }, 120);
        }
      }
    },
    [lockEscapeKeyForFullscreen, persistHostCoopSnapshot]
  );

  const handleRespawnCheckpoint = useCallback(() => {
    if (document.activeElement instanceof HTMLElement) {
      document.activeElement.blur();
    }
    document.body.dataset.state = 'playing';
    setGrimoireOpen(false);
    setEndStats(null);
    setHudHideStep(0);
    setShowControlsHelp(stateRef.current.mapMode === 'labyrinth');
    setGameState('playing');
    if (worldRef.current) {
      const res = worldRef.current.respawnInPlaceWithoutReset();
      if (
        stateRef.current.mapMode === 'labyrinth' &&
        stateRef.current.labyrinthMultiplayerMode === 'shared'
      ) {
        roomSessionRef.current?.sendPlayerRespawn(Math.max(1, Math.round(worldRef.current.hp)));
      }
      showToast(
        stateRef.current.selectedDifficulty === 0
          ? `✨ Вы воскресли ${res.locationLabel} (${res.percentRestored}% ОЗ/МП · без дебаффа)!`
          : `✨ Вы воскресли ${res.locationLabel} (${res.percentRestored}% ОЗ/МП)! Слабость: −30% скорости на 2 мин (сон на кровати снимет за 30с).`
      );
    }
  }, [showToast]);

  const handleFullStageRestart = useCallback(() => {
    if (document.activeElement instanceof HTMLElement) {
      document.activeElement.blur();
    }
    document.body.dataset.state = 'playing';
    setGrimoireOpen(false);
    setEndStats(null);
    setHudHideStep(0);
    setShowControlsHelp(stateRef.current.mapMode === 'labyrinth');
    setGameState('playing');
    if (worldRef.current) {
      const stageToReset =
        stateRef.current.mapMode === 'labyrinth' ? worldRef.current.labyrinthStage : 1;
      worldRef.current.resetRun(stateRef.current.mapMode, stageToReset);
      if (
        stateRef.current.mapMode === 'labyrinth' &&
        stateRef.current.labyrinthMultiplayerMode === 'shared'
      ) {
        roomSessionRef.current?.sendPlayerRespawn(worldRef.current.maxHp);
      }
      showToast('🔄 Карта начата сначала (100% ОЗ/МП)!');
    }
  }, [showToast]);

  const handleRestartGame = useCallback(() => {
    if (document.activeElement instanceof HTMLElement) {
      document.activeElement.blur();
    }
    document.body.dataset.state = 'playing';
    setGrimoireOpen(false);
    const wasVictory = Boolean(endStats?.victory);
    setEndStats(null);
    setHudHideStep(0);
    setShowControlsHelp(stateRef.current.mapMode === 'labyrinth');
    setGameState('playing');
    if (!wasVictory && worldRef.current) {
      const res = worldRef.current.respawnInPlaceWithoutReset();
      if (
        stateRef.current.mapMode === 'labyrinth' &&
        stateRef.current.labyrinthMultiplayerMode === 'shared'
      ) {
        roomSessionRef.current?.sendPlayerRespawn(Math.max(1, Math.round(worldRef.current.hp)));
      }
      showToast(
        stateRef.current.selectedDifficulty === 0
          ? `✨ Вы воскресли ${res.locationLabel} (${res.percentRestored}% ОЗ/МП · без дебаффа)!`
          : `✨ Вы воскресли ${res.locationLabel} (${res.percentRestored}% ОЗ/МП)! Слабость: −30% скорости на 2 мин (сон на кровати снимет за 30с).`
      );
    } else {
      worldRef.current?.resetRun(stateRef.current.mapMode);
    }
  }, [endStats, showToast]);

  useEffect(() => {
    if (gameState !== 'paused') {
      setPauseSubmenu('main');
    }
  }, [gameState]);

  const handleTogglePause = useCallback(() => {
    setPauseSubmenu('main');
    setGameState((prev) => {
      if (prev === 'playing') {
        enterOverlaySimulationState();
        return 'paused';
      }
      if (prev === 'paused') {
        exitOverlaySimulationState();
        return 'playing';
      }
      return prev;
    });
  }, [enterOverlaySimulationState, exitOverlaySimulationState]);

  // Push-To-Talk Microphone Handler ([R] key or HUD button)
  const handlePushToTalkTrigger = useCallback(
    (startedByKey = false) => {
      if (!voiceRef.current) return;
      if (micListeningRef.current) {
        micStartedByKeyRef.current = false;
        voiceRef.current.stop();
      } else if (voiceRef.current.isSupported()) {
        micStartedByKeyRef.current = startedByKey;
        voiceRef.current.startPushToTalk();
      } else {
        // Fallback in browsers without Web Speech API: cast active spell by voice word
        const sp = SPELLS[stateRef.current.selectedSpellId];
        triggerSpellCast({
          spellId: sp.id,
          castMode: 'voice',
          gestureAccuracy: 0,
          voiceMatched: true,
          voiceQuality: 100,
          spokenLabel: sp.shortWord,
        });
      }
    },
    [triggerSpellCast]
  );

  // Build unlit campfire from 3 Firewood (`ancient_wood`); only 1 campfire can exist at a time (new one replaces old)
  const handlePlaceCampfire = useCallback(() => {
    const woodCount = stateRef.current.reagentInventory.ancient_wood || 0;
    if (woodCount < CAMPFIRE_WOOD_COST) {
      showToast(`Нужно ${CAMPFIRE_WOOD_COST} дрова (сейчас: ${woodCount}). Срубите тис [E]!`);
      return;
    }
    const res = worldRef.current?.placeCampfire();
    if (res) {
      setReagentInventory((prev) => {
        const next = {
          ...prev,
          ancient_wood: Math.max(0, (prev.ancient_wood || 0) - CAMPFIRE_WOOD_COST),
        };
        stateRef.current.reagentInventory = next;
        return next;
      });
      showToast(
        '🪵 Костёр сложен! Зажгите Огнём [1] · Окружите 3 стенами [B] для регена ×2 · Заклинание «Домой» — [F]!'
      );
    }
  }, [showToast]);

  // Build a low-poly Wooden Bed (`Кровать`) from 2 Firewood (`ancient_wood`); max 1 bed at a time
  const handlePlaceBed = useCallback(() => {
    const woodCount = stateRef.current.reagentInventory.ancient_wood || 0;
    const interactLbl = formatKeyCodeLabel(stateRef.current.keybinds.interact);
    if (woodCount < BED_WOOD_COST) {
      showToast(`Нужно ${BED_WOOD_COST} дрова (сейчас: ${woodCount}). Срубите тис [${interactLbl}]!`);
      return;
    }
    const bed = worldRef.current?.placeBed();
    if (bed) {
      setReagentInventory((prev) => {
        const next = {
          ...prev,
          ancient_wood: Math.max(0, (prev.ancient_wood || 0) - BED_WOOD_COST),
        };
        stateRef.current.reagentInventory = next;
        return next;
      });
      setBuildMenuOpen(false);
      showToast(
        `🛏️ Кровать поставлена! Нажмите [${interactLbl}] рядом, чтобы поспать (+50% реген ОЗ/МП) и воскресать с 80% ОЗ/МП!`
      );
    }
  }, [showToast]);

  // Build a Wooden Palisade Wall (`Стена` [B]) from 2 Firewood (`ancient_wood`); builds in 2.0s, max 12 walls on map
  const handlePlaceWall = useCallback(() => {
    const woodCount = stateRef.current.reagentInventory.ancient_wood || 0;
    const currentWalls = worldRef.current?.builtWalls.length ?? 0;
    const check = canBuildWoodenWall(woodCount, currentWalls);
    if (!check.allowed) {
      showToast(check.reason || 'Невозможно построить стену');
      return;
    }
    const wall = worldRef.current?.placeWoodenWall();
    if (wall) {
      setReagentInventory((prev) => {
        const next = {
          ...prev,
          ancient_wood: Math.max(0, (prev.ancient_wood || 0) - WALL_WOOD_COST),
        };
        stateRef.current.reagentInventory = next;
        return next;
      });
      showToast(
        `🧱 Строительство стены (${WALL_BUILD_DURATION_SEC} сек)... Стены: ${
          currentWalls + 1
        }/${MAX_BUILT_WALLS} (сломать и вернуть +${WALL_DISMANTLE_WOOD_REFUND} дрова — [N])`
      );
    }
  }, [showToast]);

  // Dismantle / break player-built Wooden Wall aimed at by crosshair (`Сломать стену по наведению` [N]) and refund +1 Firewood (`ancient_wood`)
  const handleDismantleWall = useCallback(() => {
    const totalBuilt = worldRef.current?.builtWalls.length ?? 0;
    if (totalBuilt === 0) {
      showToast('На карте нет построенных стен для разбора!');
      return;
    }
    const removed = worldRef.current?.dismantleNearestWoodenWall();
    if (!removed) {
      showToast('🎯 Наведите прицел на построенную стену, чтобы сломать её [N]!');
      return;
    }
    setReagentInventory((prev) => {
      const next = {
        ...prev,
        ancient_wood: (prev.ancient_wood || 0) + WALL_DISMANTLE_WOOD_REFUND,
      };
      stateRef.current.reagentInventory = next;
      return next;
    });
    const remaining = worldRef.current?.builtWalls.length ?? 0;
    showToast(
      `🔨 Стена разобрана! Возвращено +${WALL_DISMANTLE_WOOD_REFUND} Дрова (осталось стен: ${remaining}/${MAX_BUILT_WALLS})`
    );
  }, [showToast]);

  const handleUsePotion = useCallback(
    (potionId: string) => {
      const pot = stateRef.current.craftedPotions.find((p) => p.id === potionId);
      if (!pot) return;
      setCraftedPotions((prev) => {
        const next = prev.filter((p) => p.id !== potionId);
        stateRef.current.craftedPotions = next;
        return next;
      });
      worldRef.current?.applyCraftedPotion(pot);
      showToast(
        `Выпито: ${pot.name} (+${pot.restoreAmount} ${
          pot.kind === 'health' ? 'ОЗ' : 'МП'
        })`
      );
    },
    [showToast]
  );

  const handleEatFood = useCallback(
    (foodId: string) => {
      const food = stateRef.current.cookedFoods.find((f) => f.id === foodId);
      if (!food) return;
      setCookedFoods((prev) => {
        const next = prev.filter((f) => f.id !== foodId);
        stateRef.current.cookedFoods = next;
        return next;
      });
      worldRef.current?.applyCookedFoodBuff(food);
      showToast(
        `Съедено: ${food.name} (+${food.bonusMaxHp} Макс. ОЗ и +${food.hpRegenPerSec} ОЗ/с на ${Math.round(
          food.durationSec / 60
        )} мин)`
      );
    },
    [showToast]
  );

  const handleEatBatFood = useCallback(
    (foodId: string) => {
      const batFood = stateRef.current.cookedBatFoods.find((f) => f.id === foodId);
      if (!batFood) return;
      setCookedBatFoods((prev) => {
        const next = prev.filter((f) => f.id !== foodId);
        stateRef.current.cookedBatFoods = next;
        return next;
      });
      worldRef.current?.applyCookedBatFoodBuff(batFood);
      showToast(
        `Съедено: ${batFood.name} (+${batFood.bonusMaxMp} Макс. МП и +${batFood.mpRegenPerSec} МП/с на ${Math.round(
          batFood.durationSec / 60
        )} мин)`
      );
    },
    [showToast]
  );

  // Global Keyboard Shortcuts
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (
        document.activeElement &&
        (document.activeElement.tagName === 'INPUT' ||
          document.activeElement.tagName === 'TEXTAREA')
      ) {
        return;
      }

      // Interactive Keybind Rebinding capture in Pause -> Controls
      if (listeningKeybindAction) {
        e.preventDefault();
        e.stopPropagation();
        if (e.code === 'Escape') {
          setListeningKeybindAction(null);
          return;
        }
        if (!e.repeat && e.code) {
          rebindKeyAction(listeningKeybindAction, e.code);
        }
        return;
      }

      const performShortEscapeAction = () => {
        if (buildMenuOpen) {
          setBuildMenuOpen(false);
          return;
        }
        if (coopModalOpen) {
          setCoopModalOpen(false);
          return;
        }
        if (accountModalOpen) {
          setAccountModalOpen(false);
          return;
        }
        if (grimoireOpen) {
          setGrimoireOpen(false);
          exitOverlaySimulationState();
          return;
        }
        handleTogglePause();
      };

      const clearEscHold = () => {
        if (escHoldIntervalRef.current !== null) {
          window.clearInterval(escHoldIntervalRef.current);
          escHoldIntervalRef.current = null;
        }
        escHoldStartMsRef.current = null;
        setEscHoldProgress(0);
      };

      if (
        gameState === 'title' &&
        !coopModalOpen &&
        !accountModalOpen &&
        (e.code === 'Enter' || e.code === 'Space')
      ) {
        e.preventDefault();
        handleStartGameWithMode('labyrinth', labyrinthMultiplayerMode, selectedStartStage);
        return;
      }

      if (
        gameState === 'playing' &&
        !grimoireOpen &&
        !accountModalOpen &&
        mapMode === 'arena' &&
        e.code === 'Enter' &&
        (hud.arenaState?.phase === 'waiting_start' || hud.arenaState?.phase === 'intermission')
      ) {
        e.preventDefault();
        worldRef.current?.startNextArenaWave();
        return;
      }

      if (e.code === 'Escape') {
        if (typeof document !== 'undefined' && document.fullscreenElement) {
          e.preventDefault();
          if (e.repeat || escHoldStartMsRef.current !== null) {
            return;
          }
          const startMs = performance.now();
          escHoldStartMsRef.current = startMs;
          escHoldCompletedRef.current = false;
          escHoldIntervalRef.current = window.setInterval(() => {
            if (escHoldStartMsRef.current === null) return;
            const elapsed = performance.now() - escHoldStartMsRef.current;
            if (elapsed >= ESC_FULLSCREEN_EXIT_MS) {
              clearEscHold();
              escHoldCompletedRef.current = true;
              unlockKeyboardForFullscreen();
              document.exitFullscreen?.().catch(() => {});
            } else if (elapsed >= 250) {
              setEscHoldProgress(Math.min(1, elapsed / ESC_FULLSCREEN_EXIT_MS));
            }
          }, 30);
          return;
        }
        if (!e.repeat) {
          performShortEscapeAction();
        }
        return;
      }

      const kb = stateRef.current.keybinds;

      // Alt-Aim modifier tracking (Alt or Shift) while playing
      if (
        stateRef.current.controlScheme === 'alt_aim' &&
        gameState === 'playing' &&
        !grimoireOpen &&
        isAltAimModifierCode(e.code, stateRef.current.altAimOpts.modifierKey)
      ) {
        e.preventDefault();
        altAimHeldRef.current = true;
        return;
      }

      // Dedicated Pause hotkey (default [P], always works alongside Escape; vital on macOS fullscreen)
      if (e.code === kb.pause && !grimoireOpen && gameState !== 'title' && !e.repeat) {
        e.preventDefault();
        if (buildMenuOpen) {
          setBuildMenuOpen(false);
          return;
        }
        if (accountModalOpen) {
          setAccountModalOpen(false);
          return;
        }
        handleTogglePause();
        return;
      }

      if (
        (e.code === kb.radar ||
          (kb.radar === 'KeyM' && (e.key === 'ь' || e.key === 'Ь'))) &&
        !e.repeat
      ) {
        if (e.shiftKey && e.code === 'KeyM') {
          e.preventDefault();
          setMuted((prev) => {
            const next = !prev;
            audioEngine.setMuted(next);
            showToast(next ? '🔇 Звук выключен' : '🔊 Звук включён');
            return next;
          });
          return;
        }
        if (gameState === 'playing' && !grimoireOpen && !accountModalOpen) {
          e.preventDefault();
          toggleRadar();
          return;
        }
      }

      // 5-state progressive HUD visibility cycle (default [H]):
      if (e.code === kb.toggleHud && gameState === 'playing' && !e.repeat) {
        e.preventDefault();
        setHudHideStep((prev) => ((prev + 1) % 5) as 0 | 1 | 2 | 3 | 4);
        return;
      }

      // Grimoire Tab Hotkeys (default [I], [U], [Y])
      if ((gameState === 'playing' || grimoireOpen) && !e.repeat) {
        if (e.code === kb.inventory) {
          e.preventDefault();
          setBuildMenuOpen(false);
          setShowControlsHelp(false);
          if (grimoireOpen && grimoireTab === 'inventory') {
            setGrimoireOpen(false);
            exitOverlaySimulationState();
          } else {
            setGrimoireTab('inventory');
            setGrimoireOpen(true);
            enterOverlaySimulationState();
            worldRef.current?.pushHudSnapshot();
          }
          return;
        }
        if (e.code === kb.spellsTab) {
          e.preventDefault();
          setBuildMenuOpen(false);
          setShowControlsHelp(false);
          if (grimoireOpen && grimoireTab === 'spells') {
            setGrimoireOpen(false);
            exitOverlaySimulationState();
          } else {
            setGrimoireTab('spells');
            setGrimoireOpen(true);
            enterOverlaySimulationState();
            worldRef.current?.pushHudSnapshot();
          }
          return;
        }
        if (e.code === kb.questsTab) {
          e.preventDefault();
          setBuildMenuOpen(false);
          setShowControlsHelp(false);
          if (grimoireOpen && grimoireTab === 'quests') {
            setGrimoireOpen(false);
            exitOverlaySimulationState();
          } else {
            setGrimoireTab('quests');
            setGrimoireOpen(true);
            enterOverlaySimulationState();
            worldRef.current?.pushHudSnapshot();
          }
          return;
        }
      }

      const allowSpellHotkeysInTraining = grimoireOpen && grimoireTab === 'training';
      if ((gameState === 'playing' && !grimoireOpen) || allowSpellHotkeysInTraining) {
        if (gameState === 'playing' && !grimoireOpen) {
          // Controls Help overlay toggle (default [.] Period key)
          if (
            (e.code === kb.controlsHelp ||
              (kb.controlsHelp === 'Period' &&
                (e.code === 'NumpadDecimal' ||
                  e.key === '.' ||
                  e.key === 'ю' ||
                  e.key === 'Ю'))) &&
            !e.repeat
          ) {
            e.preventDefault();
            setShowControlsHelp((prev) => !prev);
            return;
          }

          // Construction Menu toggle (default [K])
          if (e.code === kb.buildMenu && !e.repeat) {
            e.preventDefault();
            if (showControlsHelp) {
              setShowControlsHelp(false);
            }
            setBuildMenuOpen((prev) => {
              const nextOpen = !prev;
              if (nextOpen && typeof document !== 'undefined' && document.pointerLockElement) {
                exitingPointerLockProgrammaticallyRef.current = true;
                document.exitPointerLock?.();
              }
              return nextOpen;
            });
            return;
          }

          // Pressing any movement or bound action key dismisses Controls Help and engages Pointer Lock in desktop mouse-look modes
          const isBoundActionKey =
            Object.values(kb).includes(e.code) ||
            e.code === 'KeyW' ||
            e.code === 'KeyA' ||
            e.code === 'KeyS' ||
            e.code === 'KeyD' ||
            e.code === 'ArrowUp' ||
            e.code === 'ArrowDown' ||
            e.code === 'ArrowLeft' ||
            e.code === 'ArrowRight';
          if (isBoundActionKey) {
            if (showControlsHelp) {
              setShowControlsHelp(false);
            }
            tryEngageAlternativePointerLock();
          }
        }

        // Check all 11 bound Spell selection keys (physical e.code, layout-independent)
        for (const spId of SPELL_ORDER) {
          if (e.code === kb[spId]) {
            e.preventDefault();
            if (!e.repeat) {
              handleSelectSpell(spId);
            }
            return;
          }
        }
      }

      if (gameState === 'playing' && !grimoireOpen) {
        // Push-To-Talk Microphone (default [R])
        if (e.code === kb.voice && !e.repeat) {
          e.preventDefault();
          handlePushToTalkTrigger(true);
          return;
        }

        // Quick Cast without drawing (default [Space])
        if (e.code === kb.quickCast && !e.repeat) {
          e.preventDefault();
          if (
            isDesktopMouseLook(stateRef.current.controlScheme) &&
            worldRef.current?.hasActiveArcaneSword() &&
            stateRef.current.selectedSpellId === 'arcane_sword'
          ) {
            const dir = altSwordNextHandRef.current;
            altSwordNextHandRef.current = dir === 1 ? -1 : 1;
            worldRef.current.swingArcaneSword(dir);
            return;
          }
          const sp = SPELLS[stateRef.current.selectedSpellId];
          triggerSpellCast({
            spellId: sp.id,
            castMode: 'quick',
            gestureAccuracy: 0,
            voiceMatched: false,
          });
          return;
        }

        // Build Campfire (default [C])
        // Magic Dash / Dodge (default [Q])
        if (e.code === kb.dash && !e.repeat) {
          e.preventDefault();
          worldRef.current?.triggerPlayerDash();
          return;
        }

        // Build Campfire (default [C])
        if (e.code === kb.campfire && !e.repeat) {
          e.preventDefault();
          handlePlaceCampfire();
          return;
        }

        // Build Wooden Bed (default [V])
        if (e.code === kb.buildBed && !e.repeat) {
          e.preventDefault();
          handlePlaceBed();
          return;
        }

        // Build Wooden Palisade Wall (default [B])
        if (e.code === kb.wall && !e.repeat) {
          e.preventDefault();
          handlePlaceWall();
          return;
        }

        // Break / Dismantle Nearest Wooden Wall (default [N])
        if (e.code === kb.dismantleWall && !e.repeat) {
          e.preventDefault();
          handleDismantleWall();
          return;
        }

        // Drink Health Potion (default [Z])
        if (e.code === kb.healPotion && !e.repeat) {
          e.preventDefault();
          const hpPot = stateRef.current.craftedPotions.find((p) => p.kind === 'health');
          if (hpPot) {
            handleUsePotion(hpPot.id);
          } else {
            showToast(
              `Нет готового Зелья Здоровья (сварите у костра [${formatKeyCodeLabel(kb.inventory)}])`
            );
          }
          return;
        }

        // [Shift+X] Upgrade all spells by +1 level (testing helper)
        if (
          e.shiftKey &&
          (e.code === 'KeyX' ||
            e.code === 'BracketLeft' ||
            e.key === 'x' ||
            e.key === 'X' ||
            e.key === 'х' ||
            e.key === 'Х') &&
          !e.repeat
        ) {
          e.preventDefault();
          setSpellLevels((prev) => {
            const next = upgradeAllSpellsByOneLevel(prev);
            const sampleLvl = next.incendio || 1;
            audioEngine.playPickupChime();
            showToast(
              sampleLvl >= MAX_SPELL_LEVEL
                ? `⚡ Все способности прокачаны на максимум (Ур. ${MAX_SPELL_LEVEL}/${MAX_SPELL_LEVEL}) [Shift+X]!`
                : `⬆️ Все способности +1 уровень (теперь Ур. ${sampleLvl}/${MAX_SPELL_LEVEL}) [Shift+X]!`
            );
            return next;
          });
          return;
        }

        // Drink Mana Potion (default [X])
        if (e.code === kb.manaPotion && !e.shiftKey && !e.repeat) {
          e.preventDefault();
          const mpPot = stateRef.current.craftedPotions.find((p) => p.kind === 'mana');
          if (mpPot) {
            handleUsePotion(mpPot.id);
          } else {
            showToast(
              `Нет готового Зелья Маны (сварите у костра [${formatKeyCodeLabel(kb.inventory)}])`
            );
          }
          return;
        }

        // [O / Щ] Toggle Temporary Test Invulnerability
        if (
          (e.code === 'KeyO' ||
            e.key === 'o' ||
            e.key === 'O' ||
            e.key === 'щ' ||
            e.key === 'Щ') &&
          !e.repeat
        ) {
          e.preventDefault();
          const active = worldRef.current?.toggleTestInvulnerability();
          showToast(
            active
              ? '🛡️ Режим полной неуязвимости ВКЛЮЧЕН [O / Щ]'
              : '🛡️ Режим полной неуязвимости ВЫКЛЮЧЕН [O / Щ]'
          );
          return;
        }
      }
    };

    const onKeyUp = (e: KeyboardEvent) => {
      if (e.code === 'Escape') {
        if (escHoldStartMsRef.current !== null) {
          if (escHoldIntervalRef.current !== null) {
            window.clearInterval(escHoldIntervalRef.current);
            escHoldIntervalRef.current = null;
          }
          escHoldStartMsRef.current = null;
          setEscHoldProgress(0);
          if (!escHoldCompletedRef.current) {
            if (buildMenuOpen) {
              setBuildMenuOpen(false);
            } else if (accountModalOpen) {
              setAccountModalOpen(false);
            } else if (grimoireOpen) {
              setGrimoireOpen(false);
              worldRef.current?.setMode('playing');
            } else {
              handleTogglePause();
            }
          }
        }
        escHoldCompletedRef.current = false;
        return;
      }

      if (
        e.code === 'AltLeft' ||
        e.code === 'AltRight' ||
        e.code === 'ShiftLeft' ||
        e.code === 'ShiftRight'
      ) {
        if (isAltAimModifierCode(e.code, stateRef.current.altAimOpts.modifierKey)) {
          altAimHeldRef.current = false;
        }
      }

      if (e.code === stateRef.current.keybinds.voice && micStartedByKeyRef.current) {
        micStartedByKeyRef.current = false;
        voiceRef.current?.stop();
      }
    };

    const onWindowBlur = () => {
      altAimHeldRef.current = false;
      if (escHoldIntervalRef.current !== null) {
        window.clearInterval(escHoldIntervalRef.current);
        escHoldIntervalRef.current = null;
      }
      escHoldStartMsRef.current = null;
      escHoldCompletedRef.current = false;
      setEscHoldProgress(0);
    };

    const onPointerLockChange = () => {
      hasFreeLookInitRef.current = false;
      if (typeof document !== 'undefined' && !document.pointerLockElement) {
        if (exitingPointerLockProgrammaticallyRef.current) {
          exitingPointerLockProgrammaticallyRef.current = false;
          return;
        }
        if (
          isDesktopMouseLook(stateRef.current.controlScheme) &&
          stateRef.current.gameState === 'playing' &&
          !stateRef.current.grimoireOpen &&
          !buildMenuOpen &&
          !accountModalOpen
        ) {
          handleTogglePause();
        }
      }
    };

    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    window.addEventListener('blur', onWindowBlur);
    document.addEventListener('pointerlockchange', onPointerLockChange);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      window.removeEventListener('blur', onWindowBlur);
      document.removeEventListener('pointerlockchange', onPointerLockChange);
    };
  }, [
    accountModalOpen,
    buildMenuOpen,
    coopModalOpen,
    gameState,
    grimoireOpen,
    grimoireTab,
    handleDismantleWall,
    handlePlaceBed,
    handlePlaceCampfire,
    handlePlaceWall,
    handlePushToTalkTrigger,
    handleSelectSpell,
    handleStartGameWithMode,
    handleTogglePause,
    handleUsePotion,
    labyrinthMultiplayerMode,
    listeningKeybindAction,
    mapMode,
    rebindKeyAction,
    selectedStartStage,
    showControlsHelp,
    showToast,
    toggleRadar,
    triggerSpellCast,
    tryEngageAlternativePointerLock,
    unlockKeyboardForFullscreen,
  ]);

  // 10Hz 2D Top-Down Radar Canvas Renderer (only draws while visible and playing)
  useEffect(() => {
    if (!radarVisible || gameState !== 'playing' || hudHideStep >= 2) return;
    const radar = hud.radar;
    const canvas = radarCanvasRef.current;
    if (!radar || !canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const size = RADAR_CANVAS_SIZE;
    const half = size / 2;
    const scale = RADAR_PX_PER_METER;
    ctx.clearRect(0, 0, size, size);

    // Background + perimeter ring
    ctx.fillStyle = 'rgba(10, 12, 20, 0.92)';
    ctx.fillRect(0, 0, size, size);
    ctx.strokeStyle = 'rgba(148, 163, 184, 0.2)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.arc(half, half, half - 4, 0, Math.PI * 2);
    ctx.stroke();

    // Nearby labyrinth walls
    if (radar.mapMode === 'labyrinth') {
      const layout = getLabyrinthStageLayout(radar.stage);
      ctx.fillStyle = 'rgba(148, 163, 184, 0.55)';
      for (const wb of layout.wallBoxes) {
        const x0 = half + (wb.minX - radar.playerX) * scale;
        const x1 = half + (wb.maxX - radar.playerX) * scale;
        const y0 = half + (wb.minZ - radar.playerZ) * scale;
        const y1 = half + (wb.maxZ - radar.playerZ) * scale;
        if (x1 < 0 || x0 > size || y1 < 0 || y0 > size) continue;
        const rx = Math.max(0, x0);
        const ry = Math.max(0, y0);
        const rw = Math.min(size, x1) - rx;
        const rh = Math.min(size, y1) - ry;
        if (rw > 0.4 && rh > 0.4) {
          ctx.fillRect(rx, ry, Math.max(1.2, rw), Math.max(1.2, rh));
        }
      }
    }

    // Unopened chests (gold)
    ctx.fillStyle = '#facc15';
    for (const ch of radar.unopenedChests) {
      const pt = projectRadarPoint(ch.x, ch.z, radar.playerX, radar.playerZ);
      if (pt.cx >= 2 && pt.cx <= size - 2 && pt.cy >= 2 && pt.cy <= size - 2) {
        ctx.fillRect(pt.cx - 2.5, pt.cy - 2.5, 5, 5);
      }
    }

    // Unactivated rune gate buttons (elemental color dots)
    for (const btn of radar.unactivatedButtons) {
      const pt = projectRadarPoint(btn.x, btn.z, radar.playerX, radar.playerZ);
      if (pt.cx >= 2 && pt.cx <= size - 2 && pt.cy >= 2 && pt.cy <= size - 2) {
        ctx.fillStyle = btn.color;
        ctx.beginPath();
        ctx.arc(pt.cx, pt.cy, 2.8, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // Lit campfire (orange)
    if (radar.litCampfire) {
      const pt = projectRadarPoint(
        radar.litCampfire.x,
        radar.litCampfire.z,
        radar.playerX,
        radar.playerZ
      );
      if (pt.cx >= 2 && pt.cx <= size - 2 && pt.cy >= 2 && pt.cy <= size - 2) {
        ctx.fillStyle = '#fb923c';
        ctx.beginPath();
        ctx.arc(pt.cx, pt.cy, 3.5, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // Finish portal (cyan, clamped to radar edge if far away)
    if (radar.goalPortal) {
      const pt = projectRadarPoint(
        radar.goalPortal.x,
        radar.goalPortal.z,
        radar.playerX,
        radar.playerZ
      );
      let gx = pt.cx;
      let gy = pt.cy;
      const dx = gx - half;
      const dy = gy - half;
      const rPx = Math.hypot(dx, dy);
      if (rPx > half - 6) {
        const k = (half - 6) / rPx;
        gx = half + dx * k;
        gy = half + dy * k;
      }
      ctx.fillStyle = '#22d3ee';
      ctx.beginPath();
      ctx.arc(gx, gy, 3.8, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 1;
      ctx.stroke();
    }

    // Remote co-op players (green)
    ctx.fillStyle = '#4ade80';
    for (const rp of radar.remotePlayers) {
      const pt = projectRadarPoint(rp.x, rp.z, radar.playerX, radar.playerZ);
      if (pt.cx >= 2 && pt.cx <= size - 2 && pt.cy >= 2 && pt.cy <= size - 2) {
        ctx.beginPath();
        ctx.arc(pt.cx, pt.cy, 3.3, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // Player view cone + white dot at center
    const lookAngle = Math.atan2(-Math.cos(radar.playerYaw), -Math.sin(radar.playerYaw));
    ctx.fillStyle = 'rgba(255, 255, 255, 0.28)';
    ctx.beginPath();
    ctx.moveTo(half, half);
    ctx.arc(half, half, 17, lookAngle - 0.42, lookAngle + 0.42);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(half, half, 3, 0, Math.PI * 2);
    ctx.fill();
  }, [gameState, hud.radar, hudHideStep, radarVisible]);

  // Draw live rune guide & player mouse stroke on the center HUD overlay canvas
  const renderHudRuneOverlay = useCallback(
    (points: Point2D[], showGuide: boolean) => {
      const canvas = gestureOverlayCanvasRef.current;
      if (!canvas) return;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      const w = canvas.width;
      const h = canvas.height;
      ctx.clearRect(0, 0, w, h);

      const spell = SPELLS[selectedSpellId];
      const gestureInfo = getActiveSpellGestureInfo(selectedSpellId, hud.aimSurfaceTarget);

      ctx.save();
      ctx.strokeStyle = gestureInfo.isContextual
        ? showGuide
          ? 'rgba(56, 189, 248, 0.45)'
          : 'rgba(56, 189, 248, 0.3)'
        : showGuide
        ? 'rgba(245, 158, 11, 0.38)'
        : 'rgba(245, 158, 11, 0.22)';
      ctx.lineWidth = showGuide ? 3.2 : 2.6;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.setLineDash([7, 6]);
      ctx.beginPath();
      gestureInfo.templatePoints.forEach((pt, i) => {
        const px = pt.x * w;
        const py = pt.y * h;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      });
      ctx.stroke();

      const first = gestureInfo.templatePoints[0];
      ctx.fillStyle = gestureInfo.isContextual
        ? showGuide
          ? 'rgba(56, 189, 248, 0.65)'
          : 'rgba(56, 189, 248, 0.5)'
        : showGuide
        ? 'rgba(253, 224, 71, 0.62)'
        : 'rgba(253, 224, 71, 0.45)';
      ctx.beginPath();
      ctx.arc(first.x * w, first.y * h, showGuide ? 4.5 : 3.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      if (points.length > 1) {
        ctx.save();
        ctx.strokeStyle = spell.color;
        ctx.lineWidth = 5;
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';
        ctx.beginPath();
        points.forEach((pt, i) => {
          if (i === 0) ctx.moveTo(pt.x, pt.y);
          else ctx.lineTo(pt.x, pt.y);
        });
        ctx.stroke();
        ctx.restore();
      }

      if (showGuide && points.length > 0) {
        const tip = points[points.length - 1];
        ctx.save();
        ctx.fillStyle = '#ffffff';
        ctx.strokeStyle = spell.color;
        ctx.lineWidth = 2.8;
        ctx.beginPath();
        ctx.arc(tip.x, tip.y, 6, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.strokeStyle = 'rgba(253, 224, 71, 0.85)';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.arc(tip.x, tip.y, 10, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }
    },
    [hud.aimSurfaceTarget, selectedSpellId]
  );

  useEffect(() => {
    if (gameState === 'playing') {
      renderHudRuneOverlay(gesturePointsRef.current, isTracingRune);
    }
  }, [gameState, hud.aimSurfaceTarget, isTracingRune, renderHudRuneOverlay, selectedSpellId]);

  const handleViewportWheel = (e: React.WheelEvent<HTMLDivElement>) => {
    if (gameState !== 'playing' || grimoireOpen) return;
    if (e.deltaY !== 0) {
      const nextSpell = cycleSpellByWheel(stateRef.current.selectedSpellId, e.deltaY);
      handleSelectSpell(nextSpell);
    }
  };

  const handleViewportPointerLeave = () => {
    isLookingDragRef.current = false;
    hasFreeLookInitRef.current = false;
    altEdgeTurnRef.current.yawRate = 0;
    altEdgeTurnRef.current.pitchRate = 0;
  };

  const updateJoystickFromClientPos = (clientX: number, clientY: number) => {
    const baseEl = joyBaseRef.current;
    if (!baseEl) return;
    const rect = baseEl.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    const dx = clientX - cx;
    const dy = clientY - cy;
    const maxRadius = 50;
    const dist = Math.hypot(dx, dy);
    const scale = dist > maxRadius && dist > 0 ? maxRadius / dist : 1;
    const clampedX = dx * scale;
    const clampedY = dy * scale;
    setJoyKnobOffset({ x: clampedX, y: clampedY });
    worldRef.current?.setTouchMoveVector(clampedX / maxRadius, -(clampedY / maxRadius));
  };

  const handleJoystickPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    e.stopPropagation();
    e.preventDefault();
    if (gameState !== 'playing' || grimoireOpen) return;
    if (activeJoyPointerIdRef.current !== null) return;
    activeJoyPointerIdRef.current = e.pointerId;
    try {
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch {
      // Ignore capture errors in synthetic test environments
    }
    updateJoystickFromClientPos(e.clientX, e.clientY);
  };

  const handleJoystickPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    e.stopPropagation();
    if (activeJoyPointerIdRef.current !== e.pointerId) return;
    updateJoystickFromClientPos(e.clientX, e.clientY);
  };

  const handleJoystickPointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    e.stopPropagation();
    if (activeJoyPointerIdRef.current !== e.pointerId) return;
    activeJoyPointerIdRef.current = null;
    setJoyKnobOffset({ x: 0, y: 0 });
    worldRef.current?.setTouchMoveVector(0, 0);
  };

  const handleMobileCastTap = () => {
    if (gameState !== 'playing' || grimoireOpen) return;
    if (hud.activeArcaneSword && selectedSpellId === 'arcane_sword') {
      const dir = altSwordNextHandRef.current;
      altSwordNextHandRef.current = dir === 1 ? -1 : 1;
      worldRef.current?.swingArcaneSword(dir);
      return;
    }
    triggerSpellCast({
      spellId: selectedSpellId,
      castMode: 'quick',
      gestureAccuracy: 0,
      voiceMatched: false,
    });
  };

  const handleMobileVoiceToggle = () => {
    micStartedByKeyRef.current = false;
    if (micListeningRef.current) {
      voiceRef.current?.stop();
    } else {
      voiceRef.current?.startPushToTalk(true);
    }
  };

  // 1-Touch Press-and-Drag Rune Drawing anchored directly on the 3D wand crystal tip (works simultaneously with left joystick!)
  const handleWandDrawPointerDown = (e: React.PointerEvent<HTMLButtonElement>) => {
    e.stopPropagation();
    e.preventDefault();
    if (gameState !== 'playing' || grimoireOpen) return;
    if (e.pointerId === activeJoyPointerIdRef.current) return;
    if (activeDrawPointerIdRef.current !== null) return;

    activeDrawPointerIdRef.current = e.pointerId;
    lastDrawTouchPosRef.current = { x: e.clientX, y: e.clientY };
    try {
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch {
      // Ignore capture errors in synthetic test environments
    }

    // If Arcane Sword is active and selected, dragging left/right swings the sword
    if (
      worldRef.current?.hasActiveArcaneSword() &&
      stateRef.current.selectedSpellId === 'arcane_sword'
    ) {
      isSwordSlashDragRef.current = true;
      mobileSwordDragAccXRef.current = 0;
      swordSlashFiredDuringDragRef.current = false;
      return;
    }

    isDrawingGestureRef.current = true;
    setIsTracingRune(true);
    const canvas = gestureOverlayCanvasRef.current;
    if (canvas) {
      const gestureInfo = getActiveSpellGestureInfo(
        stateRef.current.selectedSpellId,
        hud.aimSurfaceTarget
      );
      const first = gestureInfo.templatePoints[0] || { x: 0.5, y: 0.2 };
      const startPt: Point2D = {
        x: first.x * canvas.width,
        y: first.y * canvas.height,
      };
      altVirtualPenRef.current = { ...startPt };
      gesturePointsRef.current = [{ ...startPt }];
      renderHudRuneOverlay(gesturePointsRef.current, true);
      worldRef.current?.setWandGestureTraceOffset(first.x, first.y);
    }
  };

  const handleWandDrawPointerMove = (e: React.PointerEvent<HTMLButtonElement>) => {
    e.stopPropagation();
    if (e.pointerId !== activeDrawPointerIdRef.current) return;

    const dx = e.clientX - lastDrawTouchPosRef.current.x;
    const dy = e.clientY - lastDrawTouchPosRef.current.y;
    lastDrawTouchPosRef.current = { x: e.clientX, y: e.clientY };

    if (
      isSwordSlashDragRef.current ||
      (worldRef.current?.hasActiveArcaneSword() &&
        stateRef.current.selectedSpellId === 'arcane_sword')
    ) {
      mobileSwordDragAccXRef.current += dx;
      if (Math.abs(mobileSwordDragAccXRef.current) >= 16) {
        const dir: 1 | -1 = mobileSwordDragAccXRef.current >= 0 ? 1 : -1;
        mobileSwordDragAccXRef.current = 0;
        swordSlashFiredDuringDragRef.current = true;
        worldRef.current?.swingArcaneSword(dir);
      }
      return;
    }

    if (!isDrawingGestureRef.current) return;
    const canvas = gestureOverlayCanvasRef.current;
    if (canvas) {
      altVirtualPenRef.current.x = Math.max(
        -16,
        Math.min(canvas.width + 16, altVirtualPenRef.current.x + dx * 1.15)
      );
      altVirtualPenRef.current.y = Math.max(
        -16,
        Math.min(canvas.height + 16, altVirtualPenRef.current.y + dy * 1.15)
      );
      const x = altVirtualPenRef.current.x;
      const y = altVirtualPenRef.current.y;
      gesturePointsRef.current.push({ x, y });
      renderHudRuneOverlay(gesturePointsRef.current, true);
      worldRef.current?.setWandGestureTraceOffset(x / canvas.width, y / canvas.height);
    }
  };

  const handleWandDrawPointerUp = (e: React.PointerEvent<HTMLButtonElement>) => {
    e.stopPropagation();
    if (e.pointerId !== activeDrawPointerIdRef.current) return;

    try {
      if (e.currentTarget.hasPointerCapture?.(e.pointerId)) {
        e.currentTarget.releasePointerCapture(e.pointerId);
      }
    } catch {
      // Ignore release errors
    }

    activeDrawPointerIdRef.current = null;

    if (isSwordSlashDragRef.current) {
      isSwordSlashDragRef.current = false;
      if (!swordSlashFiredDuringDragRef.current) {
        const dir = altSwordNextHandRef.current;
        altSwordNextHandRef.current = dir === 1 ? -1 : 1;
        worldRef.current?.swingArcaneSword(dir);
      }
      swordSlashFiredDuringDragRef.current = false;
      return;
    }

    isDrawingGestureRef.current = false;
    setIsTracingRune(false);
    worldRef.current?.setWandGestureTraceOffset(0.5, 0.5);

    const pts = gesturePointsRef.current;
    gesturePointsRef.current = [];
    renderHudRuneOverlay([], false);

    let strokeLenPx = 0;
    for (let i = 1; i < pts.length; i++) {
      strokeLenPx += Math.hypot(pts[i].x - pts[i - 1].x, pts[i].y - pts[i - 1].y);
    }

    if (pts.length >= 2 && strokeLenPx >= 16) {
      const equip = EQUIPMENT_CATALOG[equippedStaffId];
      const recentVoice =
        pendingVoiceSpellRef.current &&
        performance.now() - pendingVoiceSpellRef.current.timestamp < 4000
          ? pendingVoiceSpellRef.current
          : null;

      const targetSpellId = recentVoice ? recentVoice.spellId : selectedSpellId;
      const gestureInfo = getActiveSpellGestureInfo(targetSpellId, hud.aimSurfaceTarget);
      const evalRes =
        gestureInfo.isContextual && gestureInfo.contextId
          ? evaluateContextualGesture(
              pts,
              gestureInfo.contextId,
              gestureMasteryLevel * 3 + equip.gestureForgiveness
            )
          : evaluateGestureAccuracy(
              pts,
              targetSpellId,
              gestureMasteryLevel * 3,
              equip.gestureForgiveness
            );

      triggerSpellCast({
        spellId: targetSpellId,
        castMode: recentVoice ? 'voice_and_drawn' : 'drawn',
        gestureAccuracy: evalRes.accuracy,
        voiceMatched: Boolean(recentVoice),
        voiceQuality: recentVoice?.quality ?? 95,
        spokenLabel: SPELLS[targetSpellId].shortWord,
      });
      pendingVoiceSpellRef.current = null;
    }
  };

  const handleViewportPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (
      (activeJoyPointerIdRef.current !== null && e.pointerId === activeJoyPointerIdRef.current) ||
      (activeDrawPointerIdRef.current !== null && e.pointerId === activeDrawPointerIdRef.current)
    ) {
      return;
    }
    if (gameState !== 'playing' || grimoireOpen) return;

    // Mobile Touch Control Scheme: separate pointer ID for multi-touch camera look (rune drawing is handled 1-touch on the wand crystal button)
    if (stateRef.current.controlScheme === 'mobile') {
      e.preventDefault();
      if (showControlsHelp) setShowControlsHelp(false);

      if (activeLookPointerIdRef.current === null) {
        activeLookPointerIdRef.current = e.pointerId;
        lastLookPointerPosRef.current = { x: e.clientX, y: e.clientY };
        try {
          e.currentTarget.setPointerCapture(e.pointerId);
        } catch {
          // Ignore capture errors
        }
      }
      return;
    }

    if (e.button === 2) {
      e.preventDefault();
      if (showControlsHelp) setShowControlsHelp(false);
      isLookingDragRef.current = false;
      altEdgeTurnRef.current.yawRate = 0;
      altEdgeTurnRef.current.pitchRate = 0;
      lastPointerPosRef.current = { x: e.clientX, y: e.clientY };
      hasFreeLookInitRef.current = true;
      tryEngageAlternativePointerLock();

      // If Arcane Sword is active in hand and `arcane_sword` is selected, RMB performs directional sword slashes!
      if (
        worldRef.current?.hasActiveArcaneSword() &&
        stateRef.current.selectedSpellId === 'arcane_sword'
      ) {
        isSwordSlashDragRef.current = true;
        swordSlashStartXRef.current = 0;
        swordSlashFiredDuringDragRef.current = false;
        return;
      }

      isDrawingGestureRef.current = true;
      setIsTracingRune(true);
      const canvas = gestureOverlayCanvasRef.current;
      if (canvas) {
        // Camera rotation pauses while RMB is held, and the virtual wand pen starts directly on the yellow dot of the center rune stencil!
        const gestureInfo = getActiveSpellGestureInfo(
          stateRef.current.selectedSpellId,
          hud.aimSurfaceTarget
        );
        const first = gestureInfo.templatePoints[0] || { x: 0.5, y: 0.2 };
        const startPt = {
          x: first.x * canvas.width,
          y: first.y * canvas.height,
        };
        altVirtualPenRef.current = { ...startPt };
        gesturePointsRef.current = [startPt];
        renderHudRuneOverlay(gesturePointsRef.current, true);
        worldRef.current?.setWandGestureTraceOffset(first.x, first.y);
      }
    } else if (e.button === 0) {
      if (showControlsHelp) setShowControlsHelp(false);
      lastPointerPosRef.current = { x: e.clientX, y: e.clientY };
      hasFreeLookInitRef.current = true;
      tryEngageAlternativePointerLock();

      // In Alt-Aim mode, if LMB is configured as look-only (cast on Space), do not quick-cast on LMB click.
      if (
        stateRef.current.controlScheme === 'alt_aim' &&
        !stateRef.current.altAimOpts.lmbQuickCast
      ) {
        return;
      }

      // LMB click immediately casts the selected spell at 20% power (or swings the Arcane Sword)!
      if (
        worldRef.current?.hasActiveArcaneSword() &&
        stateRef.current.selectedSpellId === 'arcane_sword'
      ) {
        worldRef.current.swingArcaneSword(1);
        return;
      }
      triggerSpellCast({
        spellId: stateRef.current.selectedSpellId,
        castMode: 'quick',
        gestureAccuracy: 0,
        voiceMatched: false,
      });
    }
  };

  const handleViewportPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (
      (activeJoyPointerIdRef.current !== null && e.pointerId === activeJoyPointerIdRef.current) ||
      (activeDrawPointerIdRef.current !== null && e.pointerId === activeDrawPointerIdRef.current)
    ) {
      return;
    }
    if (gameState !== 'playing' || grimoireOpen) return;

    if (stateRef.current.controlScheme === 'mobile') {
      if (activeLookPointerIdRef.current === e.pointerId) {
        const dx = e.clientX - lastLookPointerPosRef.current.x;
        const dy = e.clientY - lastLookPointerPosRef.current.y;
        lastLookPointerPosRef.current = { x: e.clientX, y: e.clientY };
        if (dx !== 0 || dy !== 0) {
          worldRef.current?.rotateCamera(dx * 0.0055, dy * 0.0045);
        }
      }
      return;
    }

    // Safety guard: if RMB was released outside the window/iframe (so `e.buttons` no longer has bit 2 set),
    // immediately clear any stuck drawing or sword-slash drag state so the mouse NEVER gets stuck!
    if (
      (isDrawingGestureRef.current || isSwordSlashDragRef.current) &&
      typeof e.buttons === 'number' &&
      (e.buttons & 2) === 0
    ) {
      isSwordSlashDragRef.current = false;
      swordSlashFiredDuringDragRef.current = false;
      if (isDrawingGestureRef.current) {
        isDrawingGestureRef.current = false;
        setIsTracingRune(false);
        gesturePointsRef.current = [];
        renderHudRuneOverlay([], false);
        worldRef.current?.setWandGestureTraceOffset(0.5, 0.5);
      }
    }

    const isPointerLocked =
      typeof document !== 'undefined' && document.pointerLockElement !== null;
    const rawDx = isPointerLocked
      ? e.nativeEvent.movementX || 0
      : hasFreeLookInitRef.current
      ? e.clientX - lastPointerPosRef.current.x
      : 0;
    const rawDy = isPointerLocked
      ? e.nativeEvent.movementY || 0
      : hasFreeLookInitRef.current
      ? e.clientY - lastPointerPosRef.current.y
      : 0;
    lastPointerPosRef.current = { x: e.clientX, y: e.clientY };
    hasFreeLookInitRef.current = true;

    const aimSens =
      stateRef.current.controlScheme === 'alt_aim'
        ? stateRef.current.altAimOpts.sensitivity
        : 1.0;

    if (isSwordSlashDragRef.current) {
      swordSlashStartXRef.current += rawDx;
      if (Math.abs(swordSlashStartXRef.current) >= 14) {
        const dir: 1 | -1 = swordSlashStartXRef.current >= 0 ? 1 : -1;
        swordSlashStartXRef.current = 0;
        swordSlashFiredDuringDragRef.current = true;
        worldRef.current?.swingArcaneSword(dir);
      }
      return;
    }

    if (isDrawingGestureRef.current) {
      const opts = stateRef.current.altAimOpts;
      const isAltAimModifierActive =
        stateRef.current.controlScheme === 'alt_aim' &&
        (altAimHeldRef.current || (opts.modifierKey === 'alt' ? e.altKey : e.shiftKey));

      if (isAltAimModifierActive) {
        // Alt-Aim: while aim modifier is held during RMB drawing, PAUSE rune drawing (freeze pen & points)
        // and route mouse movement to camera yaw & pitch so the player can re-aim mid-cast!
        const lookDx = Math.max(-90, Math.min(90, rawDx));
        const lookDy = Math.max(-90, Math.min(90, rawDy));
        if (lookDx !== 0 || lookDy !== 0) {
          worldRef.current?.rotateCamera(
            lookDx * 0.0042 * aimSens,
            lookDy * 0.0034 * aimSens
          );
        }
        return;
      }

      const canvas = gestureOverlayCanvasRef.current;
      if (canvas) {
        const clampedDx = Math.max(-220, Math.min(220, rawDx));
        const clampedDy = Math.max(-220, Math.min(220, rawDy));
        // Move the virtual wand pen from its saved position along the center rune stencil while camera stays locked!
        altVirtualPenRef.current.x = Math.max(
          -16,
          Math.min(canvas.width + 16, altVirtualPenRef.current.x + clampedDx)
        );
        altVirtualPenRef.current.y = Math.max(
          -16,
          Math.min(canvas.height + 16, altVirtualPenRef.current.y + clampedDy)
        );
        const x = altVirtualPenRef.current.x;
        const y = altVirtualPenRef.current.y;
        gesturePointsRef.current.push({ x, y });
        renderHudRuneOverlay(gesturePointsRef.current, true);
        worldRef.current?.setWandGestureTraceOffset(x / canvas.width, y / canvas.height);
      }
    } else if (isDesktopMouseLook(stateRef.current.controlScheme)) {
      if (!isPointerLocked && (buildMenuOpen || accountModalOpen)) {
        altEdgeTurnRef.current.yawRate = 0;
        altEdgeTurnRef.current.pitchRate = 0;
        return;
      }
      // Desktop mouse-look: moving the mouse rotates the camera smoothly without needing to hold LMB!
      const lookDx = Math.max(-90, Math.min(90, rawDx));
      const lookDy = Math.max(-90, Math.min(90, rawDy));
      if (lookDx !== 0 || lookDy !== 0) {
        worldRef.current?.rotateCamera(
          lookDx * 0.0042 * aimSens,
          lookDy * 0.0034 * aimSens
        );
      }
      // When Pointer Lock is not yet active, also update edge-turn rates near the viewport edges so the camera never hits a dead stop!
      if (!isPointerLocked && typeof window !== 'undefined') {
        const edgeMargin = 42;
        const w = Math.max(320, window.innerWidth);
        const h = Math.max(240, window.innerHeight);
        let yawRate = 0;
        let pitchRate = 0;
        if (e.clientX <= edgeMargin) {
          yawRate = -((edgeMargin - e.clientX) / edgeMargin) * 2.1;
        } else if (e.clientX >= w - edgeMargin) {
          yawRate = ((e.clientX - (w - edgeMargin)) / edgeMargin) * 2.1;
        }
        if (e.clientY <= edgeMargin) {
          pitchRate = -((edgeMargin - e.clientY) / edgeMargin) * 1.1;
        } else if (e.clientY >= h - edgeMargin) {
          pitchRate = ((e.clientY - (h - edgeMargin)) / edgeMargin) * 1.1;
        }
        altEdgeTurnRef.current.yawRate = yawRate;
        altEdgeTurnRef.current.pitchRate = pitchRate;
      } else {
        altEdgeTurnRef.current.yawRate = 0;
        altEdgeTurnRef.current.pitchRate = 0;
      }
    }
  };

  const handleViewportPointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (
      (activeJoyPointerIdRef.current !== null && e.pointerId === activeJoyPointerIdRef.current) ||
      (activeDrawPointerIdRef.current !== null && e.pointerId === activeDrawPointerIdRef.current)
    ) {
      return;
    }
    if (stateRef.current.controlScheme === 'mobile') {
      if (e.pointerId === activeLookPointerIdRef.current) {
        activeLookPointerIdRef.current = null;
      }
      return;
    }

    isLookingDragRef.current = false;

    if (isSwordSlashDragRef.current) {
      isSwordSlashDragRef.current = false;
      if (!swordSlashFiredDuringDragRef.current) {
        worldRef.current?.swingArcaneSword(-1);
      }
      swordSlashFiredDuringDragRef.current = false;
      return;
    }

    if (isDrawingGestureRef.current) {
      isDrawingGestureRef.current = false;
      setIsTracingRune(false);
      worldRef.current?.setWandGestureTraceOffset(0.5, 0.5);

      const pts = gesturePointsRef.current;
      gesturePointsRef.current = [];
      renderHudRuneOverlay([], false);

      let strokeLenPx = 0;
      for (let i = 1; i < pts.length; i++) {
        strokeLenPx += Math.hypot(pts[i].x - pts[i - 1].x, pts[i].y - pts[i - 1].y);
      }

      const isActualDrawing = pts.length >= 3 && strokeLenPx >= 22;

      if (isActualDrawing) {
        const equip = EQUIPMENT_CATALOG[equippedStaffId];
        const recentVoice =
          pendingVoiceSpellRef.current &&
          performance.now() - pendingVoiceSpellRef.current.timestamp < 4000
            ? pendingVoiceSpellRef.current
            : null;

        const targetSpellId = recentVoice ? recentVoice.spellId : selectedSpellId;
        const gestureInfo = getActiveSpellGestureInfo(targetSpellId, hud.aimSurfaceTarget);
        const evalRes =
          gestureInfo.isContextual && gestureInfo.contextId
            ? evaluateContextualGesture(
                pts,
                gestureInfo.contextId,
                gestureMasteryLevel * 3 + equip.gestureForgiveness
              )
            : evaluateGestureAccuracy(
                pts,
                targetSpellId,
                gestureMasteryLevel * 3,
                equip.gestureForgiveness
              );

        triggerSpellCast({
          spellId: targetSpellId,
          castMode: recentVoice ? 'voice_and_drawn' : 'drawn',
          gestureAccuracy: evalRes.accuracy,
          voiceMatched: Boolean(recentVoice),
          voiceQuality: recentVoice?.quality ?? 95,
          spokenLabel: SPELLS[targetSpellId].shortWord,
        });
        pendingVoiceSpellRef.current = null;
      } else {
        // A short RMB click without drawing fires the spell at 20% power!
        triggerSpellCast({
          spellId: selectedSpellId,
          castMode: 'quick',
          gestureAccuracy: 0,
          voiceMatched: false,
        });
      }
    }
  };

  // Progressive Spell Upgrade (Level 1..6: Tier 1 Common [1->3], Tier 2 Rare+Trophies+Specialization [4->6])
  const handleUpgradeSpell = (spellId: SpellId) => {
    const currentLvl = spellLevels[spellId] || 1;
    const req = getSpellUpgradeRequirements(spellId, currentLvl, spellLevels);
    if (req.isMaxLevel) return;

    if (!canUpgradeSpell(spellId, currentLvl, reagentInventory, spellLevels)) {
      showToast(`Нужно: ${req.label}`);
      return;
    }

    const updatedInv = spendUpgradeRequirements(reagentInventory, req);
    setReagentInventory(updatedInv);
    const nextLvl = currentLvl + 1;
    setSpellLevels((prev) => ({
      ...prev,
      [spellId]: nextLvl,
    }));
    if (nextLvl === 6) {
      recordQuestEvents([{ type: 'upgrade_spell_lv6', amount: 1 }]);
    }
    audioEngine.playPickupChime();
    showToast(
      nextLvl === 6
        ? `⚡ «${SPELLS[spellId].shortWord}» Ур. 6: ${SPELL_LEVEL_6_EFFECTS[spellId]}`
        : nextLvl === 4 &&
          (spellId === 'incendio' ||
            spellId === 'glacius' ||
            spellId === 'expelliarmus' ||
            spellId === 'stupefy')
        ? `«${SPELLS[spellId].shortWord}» Ур. 4: теперь вылетают 2 снаряда!`
        : nextLvl === 4 && spellId === 'arcane_sword'
        ? `🔥❄️⚡ «Магический Меч» Ур. 4: теперь можно усилить меч голосом [R] — Огонь, Мороз или Молния!`
        : `Заклинание «${SPELLS[spellId].shortWord}» улучшено до Ур. ${nextLvl}!`
    );
  };

  const handleCraftOrEquip = (equipmentId: EquipmentId) => {
    if (ownedEquipment.includes(equipmentId)) {
      setEquippedStaffId(equipmentId);
      worldRef.current?.setEquippedStaff(equipmentId);
      audioEngine.playPickupChime();
      showToast(`В руках: ${EQUIPMENT_CATALOG[equipmentId].name}`);
      return;
    }

    const res = craftEquipmentItem(equipmentId, reagentInventory, ownedEquipment);
    if (res.success) {
      setReagentInventory(res.updatedInventory);
      setOwnedEquipment(res.updatedOwned);
      setEquippedStaffId(equipmentId);
      worldRef.current?.setEquippedStaff(equipmentId);
      audioEngine.playVictoryFanfare();
      showToast(`Создано: ${EQUIPMENT_CATALOG[equipmentId].name}!`);
    }
  };

  const handleCraftOrEquipArtifact = (artifactId: ArtifactId) => {
    const art = ARTIFACT_CATALOG[artifactId];
    if (!art) return;

    if (ownedArtifacts.includes(artifactId)) {
      setEquippedArtifacts((prev) => {
        const isAlreadyEquipped = prev[art.slot] === artifactId;
        const next = { ...prev };
        if (isAlreadyEquipped) {
          delete next[art.slot];
          showToast(`Снято: ${art.name}`);
        } else {
          next[art.slot] = artifactId;
          showToast(`Надето: ${art.name} (Ур. ${art.tier})`);
        }
        worldRef.current?.setEquippedArtifacts(next);
        return next;
      });
      audioEngine.playPickupChime();
      return;
    }

    const res = craftArtifactItem(artifactId, reagentInventory, ownedArtifacts);
    if (res.success) {
      setReagentInventory(res.updatedInventory);
      setOwnedArtifacts(res.updatedOwned);
      setEquippedArtifacts((prev) => {
        const next = { ...prev, [art.slot]: artifactId };
        worldRef.current?.setEquippedArtifacts(next);
        return next;
      });
      audioEngine.playVictoryFanfare();
      showToast(`👑 Создано и надето: ${art.name} (Ур. ${art.tier})!`);
    }
  };

  const handleSalvageArtifact = (artifactId: ArtifactId) => {
    const art = ARTIFACT_CATALOG[artifactId];
    if (!art) return;

    const res = salvageArtifactItem(
      artifactId,
      reagentInventory,
      ownedArtifacts,
      equippedArtifacts
    );
    if (res.success) {
      setReagentInventory(res.updatedInventory);
      setOwnedArtifacts(res.updatedOwned);
      setEquippedArtifacts(res.updatedEquipped);
      worldRef.current?.setEquippedArtifacts(res.updatedEquipped);
      audioEngine.playPickupChime();
      const refundList = Object.entries(res.refunded)
        .map(([rId, q]) => `${REAGENTS[rId as ReagentId].name} +${q}`)
        .join(', ');
      if (res.remainingCopies > 0) {
        showToast(
          `♻️ Разобран дубликат «${art.name}» (осталось ×${res.remainingCopies}, +50% рес.): ${refundList}`
        );
      } else {
        showToast(`♻️ Разобрано «${art.name}» (50% ресурсов): ${refundList}`);
      }
    }
  };

  const handleSelectTamedPet = (species: TameableSpeciesId) => {
    worldRef.current?.selectAndTamePet(species);
  };

  const handleUpgradeTamedPet = () => {
    const petLvl = hud.tamedPet?.level || 1;
    const cost = getPetTrainingStepCost(petLvl);
    const canAffordResources = canAffordPetTrainingStep(petLvl, reagentInventory);

    if (!canAffordResources) {
      showToast(`Нужно: ${cost.label}`);
      return;
    }

    const res = worldRef.current?.upgradeActiveTamedPet();
    if (res && res.success) {
      setReagentInventory((prev) => consumePetTrainingStepCost(petLvl, prev));
      if (res.trainingStep === 0) {
        showToast(`${res.petName}: Уровень ${res.newLevel}!`);
      } else {
        showToast(`${res.petName}: Шаг ${res.trainingStep}/3`);
      }
    }
  };

  const handleClaimQuest = (questId: string) => {
    const res = claimQuestReward(quests, questId, reagentInventory);
    if (!res.claimedQuest) return;

    setQuests(res.updatedQuests);
    setReagentInventory(res.updatedInventory);
    if (res.rewardXp > 0) {
      grantXp(res.rewardXp);
    }
    if (worldRef.current) {
      if (res.rewardMaxHp > 0) {
        worldRef.current.maxHp += res.rewardMaxHp;
        worldRef.current.hp = Math.min(
          worldRef.current.maxHp,
          worldRef.current.hp + res.rewardMaxHp
        );
      }
      if (res.rewardMaxMp > 0) {
        worldRef.current.maxMp += res.rewardMaxMp;
        worldRef.current.mp = Math.min(
          worldRef.current.maxMp,
          worldRef.current.mp + res.rewardMaxMp
        );
      }
      worldRef.current.pushHudSnapshot();
    }
    audioEngine.playVictoryFanfare();
    showToast(`Награда получена: +${res.rewardXp} XP · ${res.claimedQuest.rewardStat}`);
  };

  // Craft Potion or Cook Rat/Boar/Bear/Bat Meat at a lit campfire based on drawing accuracy
  const handleCraftAtCampfire = (recipeId: CampfireRecipeId, accuracy: number) => {
    if (hud.campfireStatus !== 'lit_in_aura') {
      showToast('Подойдите вплотную к горящему костру!');
      return;
    }

    if (recipeId === 'rat_food') {
      if ((reagentInventory.rat_meat || 0) < 2) {
        showToast('Нужно 2 тушки крысы для жаркого!');
        return;
      }
      setReagentInventory((prev) => ({
        ...prev,
        rat_meat: Math.max(0, (prev.rat_meat || 0) - 2),
      }));
      const food = calculateCookedRatFoodStats(accuracy);
      setCookedFoods((prev) => [food, ...prev]);
      const qEvents: Array<{ type: QuestEventType; amount?: number }> = [
        { type: 'cook_rat_food', amount: 1 },
      ];
      if (food.accuracyPercent >= 70) {
        qEvents.push({ type: 'cook_high_rat_food', amount: 1 });
      }
      recordQuestEvents(qEvents);
      worldRef.current?.notifyStage0PrepAction('food');
      audioEngine.playPickupChime();
      showToast(
        `🍖 Приготовлено: ${food.name} (+${food.bonusMaxHp} ОЗ, +${food.hpRegenPerSec}/с на ${Math.round(
          food.durationSec / 60
        )} мин)`
      );
      return;
    }

    if (recipeId === 'boar_food') {
      if ((reagentInventory.boar_meat || 0) < 2) {
        showToast('Нужно 2 куска мяса кабана (с 3-4 ур.) для жаркого!');
        return;
      }
      setReagentInventory((prev) => ({
        ...prev,
        boar_meat: Math.max(0, (prev.boar_meat || 0) - 2),
      }));
      const boarFood = calculateCookedBoarFoodStats(accuracy);
      setCookedFoods((prev) => [boarFood, ...prev]);
      const qEvents: Array<{ type: QuestEventType; amount?: number }> = [
        { type: 'cook_rat_food', amount: 1 },
        { type: 'cook_boar_food', amount: 1 },
      ];
      if (boarFood.accuracyPercent >= 70) {
        qEvents.push({ type: 'cook_high_rat_food', amount: 1 });
      }
      recordQuestEvents(qEvents);
      worldRef.current?.notifyStage0PrepAction('food');
      audioEngine.playPickupChime();
      showToast(
        `🐗 Приготовлено: ${boarFood.name} (+${boarFood.bonusMaxHp} ОЗ, +${boarFood.hpRegenPerSec}/с на ${Math.round(
          boarFood.durationSec / 60
        )} мин)`
      );
      return;
    }

    if (recipeId === 'bear_food') {
      if ((reagentInventory.bear_meat || 0) < 2) {
        showToast('Нужно 2 куска Медвежатины (с Пещерного Медведя на 5 ур.)!');
        return;
      }
      setReagentInventory((prev) => ({
        ...prev,
        bear_meat: Math.max(0, (prev.bear_meat || 0) - 2),
      }));
      const bearFood = calculateCookedBearFoodStats(accuracy);
      setCookedFoods((prev) => [bearFood, ...prev]);
      const qEvents: Array<{ type: QuestEventType; amount?: number }> = [
        { type: 'cook_rat_food', amount: 1 },
        { type: 'cook_boar_food', amount: 1 },
      ];
      if (bearFood.accuracyPercent >= 70) {
        qEvents.push({ type: 'cook_high_rat_food', amount: 1 });
      }
      recordQuestEvents(qEvents);
      worldRef.current?.notifyStage0PrepAction('food');
      audioEngine.playPickupChime();
      showToast(
        `🐻 Приготовлено: ${bearFood.name} (+${bearFood.bonusMaxHp} ОЗ, +${bearFood.hpRegenPerSec}/с на ${Math.round(
          bearFood.durationSec / 60
        )} мин)`
      );
      return;
    }

    if (recipeId === 'bat_food') {
      const hasWaterCombo =
        (reagentInventory.bat_meat || 0) >= 1 && (reagentInventory.water_essence || 0) >= 1;
      if (!hasWaterCombo && (reagentInventory.bat_meat || 0) < 2) {
        showToast('Нужно 1 мясо мыши + 1 Вода (с 4 ур.) ИЛИ 2 тушки летучей мыши!');
        return;
      }
      setReagentInventory((prev) => ({
        ...prev,
        bat_meat: Math.max(0, (prev.bat_meat || 0) - (hasWaterCombo ? 1 : 2)),
        water_essence: hasWaterCombo
          ? Math.max(0, (prev.water_essence || 0) - 1)
          : prev.water_essence,
      }));
      const batFood = calculateCookedBatFoodStats(accuracy, hasWaterCombo);
      setCookedBatFoods((prev) => [batFood, ...prev]);
      const qEvents: Array<{ type: QuestEventType; amount?: number }> = [
        { type: 'cook_rat_food', amount: 1 },
      ];
      if (hasWaterCombo) {
        qEvents.push({ type: 'cook_bat_water_food', amount: 1 });
      }
      if (batFood.accuracyPercent >= 70) {
        qEvents.push({ type: 'cook_high_rat_food', amount: 1 });
      }
      recordQuestEvents(qEvents);
      worldRef.current?.notifyStage0PrepAction('food');
      audioEngine.playPickupChime();
      showToast(
        `🦇${hasWaterCombo ? '💧' : ''} Приготовлено: ${batFood.name} (+${batFood.bonusMaxMp} МП, +${batFood.mpRegenPerSec}/с на ${Math.round(
          batFood.durationSec / 60
        )} мин)`
      );
      return;
    }

    // Health or Mana Potion
    if (recipeId === 'health_potion') {
      const status = getHealthPotionCraftStatus(reagentInventory);
      if (!status.canCraft || !status.chosenSecondIngredient) {
        showToast('Нужно 1 Дерево + 1 (Мандрагора, Мясо птицы или Скарабей)!');
        return;
      }
      setReagentInventory((prev) => consumeHealthPotionIngredients(prev).updatedInventory);
    } else {
      const useMandrake = (reagentInventory.mandrake_root || 0) >= 1;
      const useRatHair = !useMandrake && (reagentInventory.rat_hair || 0) >= 1;
      const useWood = !useMandrake && !useRatHair && (reagentInventory.ancient_wood || 0) >= 1;

      if (!useMandrake && !useRatHair && !useWood) {
        showToast('Недостаточно реагентов для варки зелья маны!');
        return;
      }

      setReagentInventory((prev) => ({
        ...prev,
        mandrake_root: useMandrake ? Math.max(0, (prev.mandrake_root || 0) - 1) : prev.mandrake_root,
        rat_hair: useRatHair ? Math.max(0, (prev.rat_hair || 0) - 1) : prev.rat_hair,
        ancient_wood: useWood ? Math.max(0, (prev.ancient_wood || 0) - 1) : prev.ancient_wood,
      }));
    }

    const kind = recipeId === 'health_potion' ? 'health' : 'mana';
    const potion = calculateCraftedPotionStats(kind, accuracy);
    setCraftedPotions((prev) => [potion, ...prev]);
    const qEvents: Array<{ type: QuestEventType; amount?: number }> = [
      { type: 'brew_potion', amount: 1 },
    ];
    if (potion.accuracyPercent >= 75) {
      qEvents.push({ type: 'brew_high_potion', amount: 1 });
    }
    recordQuestEvents(qEvents);
    worldRef.current?.notifyStage0PrepAction('potion');
    audioEngine.playPickupChime();
    showToast(
      `🧪 Сварено: ${potion.name} (+${potion.restoreAmount} ${
        kind === 'health' ? 'ОЗ' : 'МП'
      })`
    );
  };

  const readyToClaimQuestsCount = quests.filter((q) => q.completed && !q.claimed).length;

  const nextLevelXp = playerLevel * 500;
  const lowHpWarning = gameState === 'playing' && hud.hp <= hud.maxHp * 0.28;

  return (
    <main
      className="relative w-screen h-[100dvh] overflow-hidden bg-[#09080d] select-none touch-none overscroll-none"
      onContextMenu={(e) => e.preventDefault()}
      onPointerMove={handleViewportPointerMove}
      onPointerUp={handleViewportPointerUp}
      onPointerCancel={handleViewportPointerUp}
      onWheel={handleViewportWheel}
    >
      {/* Isolated Three.js WebGL Viewport Container */}
      <div
        ref={canvasMountRef}
        data-testid="webgl-viewport"
        onPointerDown={handleViewportPointerDown}
        onPointerLeave={handleViewportPointerLeave}
        className={`absolute inset-0 w-full h-full touch-none ${
          isDesktopMouseLook(controlScheme) && gameState === 'playing' && !grimoireOpen
            ? 'cursor-none'
            : 'cursor-crosshair'
        }`}
      />

      {/* Peripheral Critical Low-HP Vignette */}
      {lowHpWarning && (
        <div
          className="fixed inset-0 pointer-events-none z-10"
          style={{
            boxShadow: 'inset 0 0 110px 32px rgba(220, 38, 38, 0.45)',
          }}
        />
      )}

      {/* =====================================================================
          1. TITLE SCREEN OVERLAY (Clean Release-Ready Left Obsidian Sidebar)
         ===================================================================== */}
      {gameState === 'title' && (() => {
        const titleMaxUnlocked = getUnlockedStageForDifficulty(
          { unlockedStageD1, unlockedStageD2 },
          selectedDifficulty
        );
        return (
          <div
            data-testid="title-screen-overlay"
            className="fixed inset-0 z-30 pointer-events-none overflow-y-auto"
            style={{
              background:
                'linear-gradient(90deg, rgba(8, 7, 14, 0.78) 0%, rgba(8, 7, 14, 0.34) 36%, rgba(8, 7, 14, 0.04) 68%, rgba(8, 7, 14, 0.16) 100%)',
            }}
          >
            <div className="relative min-h-full w-full flex flex-col justify-between p-4 sm:p-6 md:p-8 gap-4">
              {/* TOP-RIGHT CORNER: Compact Profile Pill + Square Fullscreen Icon Button */}
              <div className="flex items-center justify-end gap-2 pointer-events-auto sm:fixed sm:top-5 sm:right-6 sm:z-40">
                <button
                  type="button"
                  data-testid="open-account-modal-btn"
                  onClick={() => setAccountModalOpen(true)}
                  className="h-10 px-3.5 rounded-full border border-[#c8a252]/50 hover:border-[#f3c65f] bg-[#0c0a14]/88 backdrop-blur-md text-xs sm:text-[13px] font-semibold text-[#f3df9e] hover:text-white shadow-lg transition-colors cursor-pointer whitespace-nowrap flex items-center gap-1.5"
                >
                  <span aria-hidden="true">🧙</span>
                  <span className="max-w-[160px] truncate">{pvpPlayerName}</span>
                  <span className="text-[#c8a252]" aria-hidden="true">•</span>
                  <span className="font-mono-num text-[#fde047]">{titleMaxUnlocked}/5</span>
                </button>
                <button
                  type="button"
                  data-testid="title-fullscreen-btn"
                  onClick={toggleFullscreen}
                  title={isFullscreen ? 'Выйти из полного экрана [F11]' : 'Нажмите куда угодно на экран или [F11] для полного экрана'}
                  aria-label={isFullscreen ? 'Свернуть F11' : 'Полный экран F11'}
                  className={`h-10 px-3 rounded-xl border bg-[#0c0a14]/88 backdrop-blur-md text-xs font-semibold text-[#f3df9e] hover:text-white shadow-lg transition-colors cursor-pointer flex items-center justify-center gap-1.5 shrink-0 whitespace-nowrap ${
                    isFullscreen
                      ? 'border-[#c8a252]/50 hover:border-[#f3c65f]'
                      : 'border-[#f3c65f] shadow-[0_0_16px_rgba(243,198,95,0.4)] hover:border-[#fef08a]'
                  }`}
                >
                  <svg
                    viewBox="0 0 24 24"
                    className="w-4 h-4 shrink-0"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                  >
                    {isFullscreen ? (
                      <>
                        <path d="M8 3v3a2 2 0 0 1-2 2H3" />
                        <path d="M21 8h-3a2 2 0 0 1-2-2V3" />
                        <path d="M3 16h3a2 2 0 0 1 2 2v3" />
                        <path d="M16 21v-3a2 2 0 0 1 2-2h3" />
                      </>
                    ) : (
                      <>
                        <path d="M4 9V4h5" />
                        <path d="M20 9V4h-5" />
                        <path d="M4 15v5h5" />
                        <path d="M20 15v5h-5" />
                      </>
                    )}
                  </svg>
                  <span>{isFullscreen ? 'Свернуть' : 'Полный экран'}</span>
                  <span
                    data-testid="title-fullscreen-f11-hint"
                    className="px-1.5 py-0.5 rounded bg-[#f3c65f]/20 border border-[#f3c65f]/75 text-[10px] font-mono-num font-bold text-[#fef08a] leading-none animate-pulse"
                  >
                    F11
                  </span>
                </button>
              </div>

              {/* LEFT DARK OBSIDIAN TRANSLUCENT SIDEBAR */}
              <div className="my-auto flex flex-col items-center sm:items-start pointer-events-none">
                <aside
                  data-testid="title-left-sidebar"
                  className="w-full max-w-[330px] sm:max-w-[360px] rounded-2xl border border-[#c8a252]/45 bg-[#0c0a14]/88 backdrop-blur-md p-5 flex flex-col gap-3.5 shadow-[0_24px_64px_rgba(0,0,0,0.68)] pointer-events-auto"
                >
                  {/* 1. Compact Golden Emblem + VOX ARCANUM Header */}
                  <div className="flex items-center gap-3 pb-1">
                    <svg
                      viewBox="0 0 64 64"
                      className="w-12 h-12 shrink-0"
                      role="img"
                      aria-label="Эмблема Vox Arcanum"
                    >
                      <defs>
                        <linearGradient id="titleArcaneGold" x1="0%" y1="0%" x2="100%" y2="100%">
                          <stop offset="0%" stopColor="#fef08a" />
                          <stop offset="55%" stopColor="#e6b043" />
                          <stop offset="100%" stopColor="#a16207" />
                        </linearGradient>
                      </defs>
                      <circle
                        cx="32"
                        cy="32"
                        r="28"
                        fill="#0e0c18"
                        stroke="url(#titleArcaneGold)"
                        strokeWidth="2.4"
                      />
                      <polygon
                        points="32,10 51,43 13,43"
                        fill="none"
                        stroke="#38bdf8"
                        strokeWidth="2"
                      />
                      <polygon
                        points="32,54 51,21 13,21"
                        fill="none"
                        stroke="url(#titleArcaneGold)"
                        strokeWidth="1.8"
                      />
                      <circle cx="32" cy="32" r="5" fill="#38bdf8" />
                    </svg>
                    <div className="min-w-0 flex-1">
                      <h1
                        className="text-[22px] sm:text-[25px] font-bold tracking-[0.11em] leading-none whitespace-nowrap"
                        style={{
                          fontFamily: 'Cinzel, Georgia, serif',
                          backgroundImage:
                            'linear-gradient(180deg, #fef08a 0%, #e5ae47 58%, #b3761d 100%)',
                          WebkitBackgroundClip: 'text',
                          color: 'transparent',
                        }}
                      >
                        VOX ARCANUM
                      </h1>
                      <div className="mt-2 h-[1px] w-full bg-gradient-to-r from-[#c8a252]/75 via-[#c8a252]/35 to-transparent" />
                    </div>
                  </div>

                  {/* 2. Primary Glowing Golden PLAY Button */}
                  <button
                    type="button"
                    data-start="true"
                    data-testid="title-play-btn"
                    onClick={() =>
                      handleStartGameWithMode(
                        'labyrinth',
                        labyrinthMultiplayerMode,
                        selectedStartStage
                      )
                    }
                    className="w-full py-3.5 px-5 rounded-xl border-2 border-[#f3c65f] bg-gradient-to-b from-[#6e4c17]/95 via-[#49310c]/95 to-[#2c1c06]/95 hover:from-[#855c1d] hover:via-[#5a3d10] hover:to-[#382409] text-[#fef08a] hover:text-white text-xl sm:text-2xl font-extrabold tracking-[0.12em] uppercase shadow-[0_0_24px_rgba(245,180,66,0.38),inset_0_1px_0_rgba(255,244,198,0.45)] transition-all active:scale-[0.98] cursor-pointer flex items-center justify-center gap-2 whitespace-nowrap"
                  >
                    <span className="text-base sm:text-lg" aria-hidden="true">▶</span>
                    <span>ИГРАТЬ</span>
                  </button>

                  {/* 3. Quick Stage Selector Row (0..5) */}
                  <div
                    data-testid="title-stage-selector"
                    className="grid grid-cols-6 gap-1.5"
                  >
                    {([0, 1, 2, 3, 4, 5] as const).map((stageNum) => {
                      const isStageUnlocked = stageNum === 0 || stageNum <= titleMaxUnlocked;
                      const isSelected = selectedStartStage === stageNum;
                      return (
                        <button
                          key={stageNum}
                          type="button"
                          data-testid={`start-stage-${stageNum}`}
                          title={
                            stageNum === 0
                              ? 'Обучение (Уровень 0)'
                              : isStageUnlocked
                              ? `Уровень ${stageNum}`
                              : `Сначала пройдите Уровень ${stageNum - 1}`
                          }
                          aria-pressed={isSelected}
                          onClick={() => {
                            if (!isStageUnlocked) {
                              showToast(`🔒 Сначала пройдите Уровень ${stageNum - 1}`);
                              return;
                            }
                            setSelectedStartStage(stageNum);
                          }}
                          className={`relative h-11 rounded-xl font-mono-num font-bold text-base transition-all cursor-pointer flex items-center justify-center ${
                            stageNum === 0
                              ? isSelected
                                ? 'bg-[#0f4c3a] border-2 border-[#f3c65f] text-[#fef08a] shadow-[0_0_14px_rgba(243,198,95,0.5)]'
                                : 'bg-[#0b3529]/90 hover:bg-[#104737] border border-[#22c55e]/60 text-[#6ee7b7]'
                              : isSelected && isStageUnlocked
                              ? 'bg-gradient-to-b from-[#6e4e1c] to-[#3c280b] border-2 border-[#f3c65f] text-[#fef08a] shadow-[0_0_16px_rgba(243,198,95,0.55)]'
                              : isStageUnlocked
                              ? 'bg-[#171425]/95 hover:bg-[#221d36] border border-[#3f355c] text-[#d4cde3] hover:text-white hover:border-[#c8a252]/70'
                              : 'bg-[#120f1c]/80 border border-[#29223b] text-[#64748b] hover:border-[#3b3154]'
                          }`}
                        >
                          <span>{stageNum}</span>
                          {!isStageUnlocked && (
                            <span
                              className="absolute top-0.5 right-0.5 text-[9px] leading-none opacity-80"
                              aria-hidden="true"
                            >
                              🔒
                            </span>
                          )}
                        </button>
                      );
                    })}
                  </div>

                  {/* 4. 3-Segment Difficulty Pill Toggle (Детский / Обычная / Кошмар) */}
                  <div
                    data-testid="title-difficulty-toggle"
                    className="grid grid-cols-3 p-1 rounded-full bg-[#110e1c]/95 border border-[#3b3154]/85 gap-1"
                  >
                    <button
                      type="button"
                      data-testid="select-difficulty-0"
                      aria-pressed={selectedDifficulty === 0}
                      onClick={() => handleSelectDifficultyTier(0)}
                      className={`py-1.5 px-2 rounded-full text-xs font-bold transition-all cursor-pointer whitespace-nowrap text-center ${
                        selectedDifficulty === 0
                          ? 'bg-[#0f3d2e] border border-[#34d399] text-[#d1fae5] shadow-[0_0_10px_rgba(16,185,129,0.35)]'
                          : 'border border-transparent text-[#6ee7b7]/80 hover:text-[#a7f3d0]'
                      }`}
                    >
                      Детский
                    </button>
                    <button
                      type="button"
                      data-testid="select-difficulty-1"
                      aria-pressed={selectedDifficulty === 1}
                      onClick={() => handleSelectDifficultyTier(1)}
                      className={`py-1.5 px-2 rounded-full text-xs font-bold transition-all cursor-pointer whitespace-nowrap text-center ${
                        selectedDifficulty === 1
                          ? 'bg-[#252038] border border-[#e6be6a] text-[#fff8e7] shadow-[0_0_10px_rgba(230,190,106,0.32)]'
                          : 'border border-transparent text-[#cbd5e1]/80 hover:text-white'
                      }`}
                    >
                      Обычная
                    </button>
                    <button
                      type="button"
                      data-testid="select-difficulty-2"
                      aria-pressed={selectedDifficulty === 2}
                      onClick={() => handleSelectDifficultyTier(2)}
                      className={`py-1.5 px-2 rounded-full text-xs font-bold transition-all cursor-pointer whitespace-nowrap text-center flex items-center justify-center gap-1 ${
                        selectedDifficulty === 2
                          ? 'bg-[#4a141c] border border-[#f87171] text-[#fee2e2] shadow-[0_0_10px_rgba(239,68,68,0.4)]'
                          : highestUnlockedDifficulty >= 2
                          ? 'border border-transparent text-[#fca5a5]/85 hover:text-[#fecaca]'
                          : 'border border-transparent text-[#85525d] opacity-80'
                      }`}
                    >
                      <span>Кошмар</span>
                      {highestUnlockedDifficulty < 2 && (
                        <span className="text-[10px]" aria-hidden="true">🔒</span>
                      )}
                    </button>
                  </div>

                  {/* 5. Three Full-Width Dark Obsidian Buttons (Co-op + Arena/Polygon + Characters) */}
                  <div className="flex flex-col gap-2 pt-0.5">
                    <button
                      type="button"
                      data-testid="open-coop-modal-btn"
                      onClick={() => setCoopModalOpen(true)}
                      className="w-full py-3 px-4 rounded-xl bg-gradient-to-b from-[#151a26]/95 to-[#0b0e16]/95 hover:from-[#1c2333] hover:to-[#101521] border border-[#475569]/55 hover:border-[#c8a252]/75 text-[#f3cf7a] hover:text-[#fef08a] text-sm sm:text-[15px] font-bold tracking-[0.06em] uppercase shadow-[inset_0_1px_0_rgba(255,255,255,0.08)] transition-all active:scale-[0.99] cursor-pointer flex items-center justify-center gap-2 whitespace-nowrap"
                    >
                      <span aria-hidden="true">🤝</span>
                      <span>ИГРА С ДРУГОМ</span>
                      {pvpRoom && (
                        <span
                          data-testid="title-coop-active-badge"
                          className="ml-1 px-2 py-0.5 rounded-full bg-[#0f3d2e] border border-[#34d399]/70 text-[10px] font-mono-num tracking-normal normal-case text-[#a7f3d0]"
                        >
                          Код {pvpRoom} · {remotePlayers.length + 1}
                        </span>
                      )}
                    </button>

                    <button
                      type="button"
                      data-testid="title-arena-btn"
                      onClick={() => handleStartGameWithMode('arena')}
                      className="w-full py-3 px-4 rounded-xl bg-gradient-to-b from-[#151a26]/95 to-[#0b0e16]/95 hover:from-[#1c2333] hover:to-[#101521] border border-[#475569]/55 hover:border-[#c8a252]/75 text-[#f3cf7a] hover:text-[#fef08a] text-sm sm:text-[15px] font-bold tracking-[0.06em] uppercase shadow-[inset_0_1px_0_rgba(255,255,255,0.08)] transition-all active:scale-[0.99] cursor-pointer flex items-center justify-center gap-2 whitespace-nowrap"
                    >
                      <span aria-hidden="true">⚔️</span>
                      <span>ПОЛИГОН / АРЕНА</span>
                    </button>

                    <button
                      type="button"
                      data-testid="title-characters-btn"
                      onClick={() => setAccountModalOpen(true)}
                      className="w-full py-3 px-4 rounded-xl bg-gradient-to-b from-[#151a26]/95 to-[#0b0e16]/95 hover:from-[#1c2333] hover:to-[#101521] border border-[#475569]/55 hover:border-[#c8a252]/75 text-[#f3cf7a] hover:text-[#fef08a] text-sm sm:text-[15px] font-bold tracking-[0.06em] uppercase shadow-[inset_0_1px_0_rgba(255,255,255,0.08)] transition-all active:scale-[0.99] cursor-pointer flex items-center justify-center gap-2 whitespace-nowrap"
                    >
                      <span aria-hidden="true">🧙</span>
                      <span>ПЕРСОНАЖИ</span>
                    </button>
                  </div>
                </aside>
              </div>

              {/* BOTTOM-RIGHT CORNER: Compact 16:9 YouTube Gameplay Card (Desktop/Tablet) + Tiny Pill (Mobile) */}
              <div className="pointer-events-auto self-center sm:self-auto sm:fixed sm:bottom-6 sm:right-6 sm:z-30">
                <a
                  href={GAMEPLAY_YOUTUBE_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  data-testid="title-youtube-card"
                  className="hidden sm:block w-[210px] sm:w-[240px] rounded-2xl border border-[#c8a252]/45 hover:border-[#f3c65f] bg-[#0c0a14]/90 backdrop-blur-md p-2 shadow-[0_18px_42px_rgba(0,0,0,0.65)] transition-all group"
                >
                  <div className="relative w-full aspect-video rounded-xl overflow-hidden border border-[#2f2745] bg-[#130d1d]">
                    {GAMEPLAY_YOUTUBE_THUMB_URL ? (
                      <img
                        src={GAMEPLAY_YOUTUBE_THUMB_URL}
                        alt="Геймплей Vox Arcanum на YouTube"
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <div
                        className="w-full h-full relative"
                        style={{
                          background:
                            'radial-gradient(circle at 68% 42%, rgba(251, 146, 60, 0.55) 0%, rgba(180, 83, 9, 0.25) 32%, rgba(24, 18, 38, 0.96) 76%), linear-gradient(180deg, #1b152b 0%, #0d0a16 100%)',
                        }}
                      >
                        {/* Subtle dark-fantasy stone dungeon & mage silhouette SVG */}
                        <svg
                          viewBox="0 0 240 135"
                          className="w-full h-full opacity-90"
                          aria-hidden="true"
                        >
                          <rect x="0" y="96" width="240" height="39" fill="#0d0a14" />
                          <path
                            d="M16 96 V34 L34 24 H66 V96 M172 96 V28 H212 V96"
                            fill="#191426"
                            stroke="#2e2545"
                            strokeWidth="1.5"
                          />
                          {/* Wizard silhouette */}
                          <path
                            d="M78 44 L92 18 L103 44 Z M72 44 H108 L104 49 H76 Z M80 50 L72 98 H108 L98 50 Z"
                            fill="#231c38"
                            stroke="#4c3d75"
                            strokeWidth="1.2"
                          />
                          {/* Cast flame sparks */}
                          <circle cx="158" cy="54" r="18" fill="#f97316" fillOpacity="0.28" />
                          <circle cx="164" cy="52" r="9" fill="#fde047" fillOpacity="0.45" />
                          <circle cx="144" cy="40" r="2" fill="#fde047" />
                          <circle cx="182" cy="46" r="2.2" fill="#fb923c" />
                          <circle cx="174" cy="70" r="1.8" fill="#fde047" />
                          <circle cx="148" cy="68" r="1.6" fill="#fb923c" />
                        </svg>
                      </div>
                    )}
                    <div className="absolute inset-0 flex items-center justify-center bg-black/15 group-hover:bg-black/5 transition-colors">
                      <svg
                        viewBox="0 0 68 48"
                        className="w-12 h-8 drop-shadow-[0_4px_12px_rgba(0,0,0,0.65)] group-hover:scale-105 transition-transform"
                        aria-hidden="true"
                      >
                        <path
                          d="M66.52 7.74c-.78-2.93-2.49-5.41-5.42-6.19C55.79.13 34 0 34 0S12.21.13 6.9 1.55C3.97 2.33 2.27 4.81 1.48 7.74.06 13.05 0 24 0 24s.06 10.95 1.48 16.26c.78 2.93 2.49 5.41 5.42 6.19C12.21 47.87 34 48 34 48s21.79-.13 27.1-1.55c2.93-.78 4.64-3.26 5.42-6.19C67.94 34.95 68 24 68 24s-.06-10.95-1.48-16.26z"
                          fill="#dc2626"
                        />
                        <path d="M45 24L27 14v20" fill="#ffffff" />
                      </svg>
                    </div>
                  </div>
                  <div className="mt-1.5 text-center text-xs font-medium text-[#e2d9f3] group-hover:text-[#fde047] transition-colors">
                    Геймплей на YouTube
                  </div>
                </a>

                <a
                  href={GAMEPLAY_YOUTUBE_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  data-testid="title-youtube-mobile-pill"
                  className="sm:hidden inline-flex items-center gap-2 px-3 py-1.5 rounded-full border border-[#c8a252]/45 bg-[#0c0a14]/88 backdrop-blur-md text-xs font-medium text-[#e2d9f3]"
                >
                  <svg viewBox="0 0 68 48" className="w-5 h-3.5 shrink-0" aria-hidden="true">
                    <path
                      d="M66.52 7.74c-.78-2.93-2.49-5.41-5.42-6.19C55.79.13 34 0 34 0S12.21.13 6.9 1.55C3.97 2.33 2.27 4.81 1.48 7.74.06 13.05 0 24 0 24s.06 10.95 1.48 16.26c.78 2.93 2.49 5.41 5.42 6.19C12.21 47.87 34 48 34 48s21.79-.13 27.1-1.55c2.93-.78 4.64-3.26 5.42-6.19C67.94 34.95 68 24 68 24s-.06-10.95-1.48-16.26z"
                      fill="#dc2626"
                    />
                    <path d="M45 24L27 14v20" fill="#ffffff" />
                  </svg>
                  <span>Геймплей на YouTube</span>
                </a>
              </div>

              {/* VERY BOTTOM CENTER EDGE: Tiny Low-Opacity Dev/Test Strip */}
              <div
                data-testid="title-dev-test-bar"
                className="self-center sm:fixed sm:bottom-3 sm:left-1/2 sm:-translate-x-1/2 sm:z-30 text-[10px] text-[#94a3b8] opacity-40 hover:opacity-95 focus-within:opacity-95 transition-opacity bg-[#0b0912]/70 px-3 py-1 rounded-full border border-[#2a233d]/60 flex items-center gap-2 pointer-events-auto whitespace-nowrap"
              >
                <span>Тест:</span>
                <button
                  type="button"
                  data-testid="unlock-all-test-btn"
                  onClick={() => {
                    setUnlockedStageD1(5);
                    setUnlockedStageD2(5);
                    setHighestUnlockedDifficulty(2);
                    showToast(
                      '🔓 Открыты все 5 уровней Лабиринта и Сложность II «Кошмар» (Diablo)!'
                    );
                  }}
                  className="hover:text-[#fde047] transition-colors cursor-pointer"
                >
                  Открыть всё
                </button>
                <span aria-hidden="true" className="opacity-50">|</span>
                <button
                  type="button"
                  data-testid="start-labyrinth-stage4"
                  onClick={() => handleStartGameWithMode('labyrinth', labyrinthMultiplayerMode, 4)}
                  className="hover:text-[#fde047] transition-colors cursor-pointer"
                >
                  Ур.4
                </button>
                <span aria-hidden="true" className="opacity-50">|</span>
                <button
                  type="button"
                  data-testid="start-labyrinth-stage5"
                  onClick={() => handleStartGameWithMode('labyrinth', labyrinthMultiplayerMode, 5)}
                  className="hover:text-[#fde047] transition-colors cursor-pointer"
                >
                  Ур.5
                </button>
                <span aria-hidden="true" className="opacity-50">|</span>
                <button
                  type="button"
                  data-testid="start-arena-test-btn"
                  onClick={() => handleStartGameWithMode('arena')}
                  className="hover:text-[#fde047] transition-colors cursor-pointer"
                >
                  Арена
                </button>
              </div>
            </div>

            {toastMessage && (
              <div
                data-testid="title-toast-banner"
                className="fixed top-5 left-1/2 -translate-x-1/2 z-50 pointer-events-none px-4 py-2 rounded-xl border border-[#f3c65f]/70 bg-[#0e0c18]/95 backdrop-blur-md text-xs sm:text-sm font-semibold text-[#fef08a] shadow-2xl max-w-[90vw] text-center"
              >
                {toastMessage}
              </div>
            )}
          </div>
        );
      })()}

      {/* =====================================================================
          2. PLAYING HUD OVERLAY (Clean, Decluttered Combat Interface with 5-State [H] Toggle)
         ===================================================================== */}
      {gameState === 'playing' && (
        <div className="fixed inset-0 z-20 pointer-events-none">
          {/* TOP-LEFT PERIMETER CLUSTER (Hidden at hudHideStep >= 2) */}
          {hudHideStep < 2 && (
            <div
              data-testid="hud-top-left-panel"
              className={`absolute w-[155px] sm:w-[215px] p-1.5 sm:p-2 rounded-xl border border-[#3b3154] space-y-1 pointer-events-auto ${
                controlScheme === 'mobile'
                  ? 'top-[44px] sm:top-3 left-2.5 sm:left-3'
                  : 'top-3 left-3'
              }`}
              style={{ backgroundColor: 'rgba(14, 12, 22, 0.88)' }}
            >
              {/* Slim Red Health Bar with Heart, inline Level, HP Number, and 3s Green Heal Feedback */}
              <div className="relative flex items-center">
                <div className="relative flex-1 h-4 sm:h-5 bg-[#241219] rounded overflow-hidden border border-[#7f1d1d] flex items-center">
                  <div
                    className="h-full bg-[#dc2626] transition-all duration-150"
                    style={{ width: `${Math.max(0, Math.min(100, (hud.hp / hud.maxHp) * 100))}%` }}
                  />
                  {hud.healFeedback && (() => {
                    const curPct = Math.max(0, Math.min(100, (hud.hp / Math.max(1, hud.maxHp)) * 100));
                    const prevPct = Math.max(0, Math.min(curPct, hud.healFeedback.prevHpRatio * 100));
                    const gainPct = Math.max(0, curPct - prevPct);
                    if (gainPct <= 0.1) return null;
                    return (
                      <div
                        data-testid="hud-hp-heal-segment"
                        className="absolute top-0 bottom-0 bg-[#22c55e] pointer-events-none"
                        style={{
                          left: `${prevPct}%`,
                          width: `${gainPct}%`,
                          boxShadow: '0 0 8px rgba(34, 197, 94, 0.85)',
                        }}
                      />
                    );
                  })()}
                  <div className="absolute inset-0 px-1.5 flex items-center justify-between text-[10px] sm:text-xs font-bold font-mono-num text-white hud-stroke leading-none">
                    <span className="flex items-center gap-1">
                      <svg viewBox="0 0 24 24" className="w-3 h-3 sm:w-3.5 sm:h-3.5 shrink-0" aria-hidden="true">
                        <path
                          d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"
                          fill="#fca5a5"
                        />
                      </svg>
                      <span className="text-[#fde047] text-[9px] sm:text-[10px]">Ур.{playerLevel}</span>
                    </span>
                    <span>
                      {hud.hp}/{hud.maxHp}
                    </span>
                  </div>
                </div>
                {hud.healFeedback && (
                  <span
                    data-testid="hud-hp-heal-badge"
                    className="absolute left-full ml-1.5 top-1/2 -translate-y-1/2 px-1.5 py-0.5 rounded bg-[#14532d] border border-[#4ade80] text-[#86efac] text-[10px] sm:text-xs font-extrabold font-mono-num whitespace-nowrap shadow-md pointer-events-none"
                  >
                    +{hud.healFeedback.amount}
                  </span>
                )}
              </div>

              {/* Slim Blue Mana Bar with Crystal & MP Number */}
              <div className="relative h-4 sm:h-5 bg-[#0f1d2e] rounded overflow-hidden border border-[#0369a1] flex items-center">
                <div
                  className="h-full bg-[#0284c7] transition-all duration-150"
                  style={{ width: `${Math.max(0, Math.min(100, (hud.mp / hud.maxMp) * 100))}%` }}
                />
                <div className="absolute inset-0 px-1.5 flex items-center justify-between text-[10px] sm:text-xs font-bold font-mono-num text-white hud-stroke leading-none">
                  <span className="flex items-center gap-1">
                    <svg viewBox="0 0 24 24" className="w-3 h-3 sm:w-3.5 sm:h-3.5 shrink-0" aria-hidden="true">
                      <polygon points="12,2 20,10 12,22 4,10" fill="#7dd3fc" />
                    </svg>
                  </span>
                  <span>
                    {Math.round(hud.mp)}/{hud.maxMp}
                  </span>
                </div>
              </div>

              {/* Minimal Thin XP Progress Strip (Zero text inside) */}
              <div
                data-testid="hud-xp-level-bar"
                className="h-1.5 w-full rounded-full bg-[#1b1429] overflow-hidden"
              >
                <div
                  className="h-full bg-gradient-to-r from-[#7e22ce] via-[#a855f7] to-[#f59e0b] transition-all duration-200"
                  style={{
                    width: `${Math.max(
                      0,
                      Math.min(100, (playerXp / Math.max(1, nextLevelXp)) * 100)
                    )}%`,
                  }}
                />
              </div>

              {/* Compact Magic Dash Status / Cooldown Badge on PC */}
              {controlScheme !== 'mobile' && (
                <button
                  type="button"
                  tabIndex={-1}
                  data-testid="hud-dash-badge"
                  onPointerDown={(e) => {
                    e.stopPropagation();
                    e.preventDefault();
                    worldRef.current?.triggerPlayerDash();
                  }}
                  className={`w-full px-1.5 py-0.5 rounded border flex items-center justify-between text-[10px] font-mono-num leading-none transition-colors cursor-pointer ${
                    hud.dashCooldown > 0.05
                      ? 'bg-[#161321] border-[#334155] text-[#94a3b8]'
                      : 'bg-[#0c2438] border-[#38bdf8]/70 text-[#7dd3fc] hover:border-[#7dd3fc]'
                  }`}
                >
                  <span>💨 Рывок [{formatKeyCodeLabel(keybinds.dash)}]</span>
                  <span className="font-bold">
                    {hud.dashCooldown > 0.05 ? `${hud.dashCooldown.toFixed(1)}с` : 'Готов'}
                  </span>
                </button>
              )}

              {/* Compact 2D Top-Down Radar ([M] toggles visibility; zero-space pill when collapsed) */}
              {radarVisible ? (
                <div
                  data-testid="hud-radar-container"
                  className="flex items-start justify-between gap-1.5 pt-0.5"
                >
                  <div className="relative w-[76px] h-[76px] sm:w-[112px] sm:h-[112px] rounded-lg overflow-hidden border border-[#3b3154] bg-[#0a0c14] shrink-0">
                    <canvas
                      ref={radarCanvasRef}
                      width={RADAR_CANVAS_SIZE}
                      height={RADAR_CANVAS_SIZE}
                      data-testid="hud-radar-canvas"
                      className="block w-full h-full"
                    />
                  </div>
                  <div className="flex flex-col gap-0.5 text-[9px] sm:text-[10px] font-mono-num text-[#cbd5e1] leading-tight min-w-0">
                    <button
                      type="button"
                      tabIndex={-1}
                      data-testid="hud-radar-toggle-btn"
                      onPointerDown={(e) => {
                        e.stopPropagation();
                        e.preventDefault();
                        e.currentTarget.blur();
                        toggleRadar();
                      }}
                      className="px-1 sm:px-1.5 py-0.5 rounded bg-[#181426] hover:bg-[#26203b] border border-[#3b3154] text-[#fde047] font-bold text-left cursor-pointer whitespace-nowrap text-[8.5px] sm:text-[10px]"
                    >
                      [{formatKeyCodeLabel(keybinds.radar)}] Скрыть
                    </button>
                    <span className="text-[#22d3ee] truncate">● Портал</span>
                    <span className="text-[#facc15] truncate">■ Сундук</span>
                    <span className="text-[#fb923c] truncate">● Костёр</span>
                    <span className="text-[#4ade80] truncate">● Союзник</span>
                  </div>
                </div>
              ) : (
                <div className="flex items-center">
                  <button
                    type="button"
                    tabIndex={-1}
                    data-testid="hud-radar-restore-btn"
                    onPointerDown={(e) => {
                      e.stopPropagation();
                      e.preventDefault();
                      e.currentTarget.blur();
                      toggleRadar();
                    }}
                    className="px-2 py-0.5 rounded border border-[#3b3154] bg-[#14111f] hover:bg-[#211c33] text-[10px] leading-tight font-mono-num font-bold text-[#cbd5e1] hover:text-[#fde047] cursor-pointer whitespace-nowrap"
                  >
                    [{formatKeyCodeLabel(keybinds.radar)}] Радар
                  </button>
                </div>
              )}

              {/* Compact Inline Buff Pills Row (Icon + Short Timer/Value) */}
              {(hud.campfireStatus === 'lit_in_aura' ||
                hud.campfireStatus === 'unlit_nearby' ||
                hud.activeFoodBuff ||
                hud.activeBatFoodBuff ||
                hud.activeElementalAlly ||
                hud.activeArcaneSword ||
                hud.playerFearTimeLeft > 0.05 ||
                (hud.respawnWeaknessTimeLeft || 0) > 0.05) && (
                <div
                  data-testid="hud-buff-pills"
                  className="flex flex-wrap gap-1 pt-0.5"
                >
                  {hud.campfireStatus === 'lit_in_aura' && (
                    <span
                      data-testid="hud-campfire-aura-badge"
                      className={`px-1.5 py-0.5 rounded border text-[10px] leading-none font-mono-num whitespace-nowrap ${
                        hud.campfireSheltered
                          ? 'bg-[#102a1d] border-[#4ade80] text-[#bbf7d0]'
                          : 'bg-[#2a160d] border-[#f97316] text-[#fed7aa]'
                      }`}
                    >
                      {hud.campfireSheltered ? '🔥 ×2' : '🔥 +ОЗ'}
                    </span>
                  )}

                  {hud.campfireStatus === 'unlit_nearby' && (
                    <span className="px-1.5 py-0.5 rounded border bg-[#241f10] border-[#f59e0b] text-[10px] leading-none font-mono-num text-[#fde047] whitespace-nowrap">
                      🪵 [1]
                    </span>
                  )}

                  {hud.activeFoodBuff && (
                    <span className="px-1.5 py-0.5 rounded border bg-[#132a1f] border-[#22c55e] text-[10px] leading-none font-mono-num text-[#bbf7d0] whitespace-nowrap">
                      🍖 {Math.ceil(hud.activeFoodBuff.remainingSec)}с
                    </span>
                  )}

                  {hud.activeBatFoodBuff && (
                    <span className="px-1.5 py-0.5 rounded border bg-[#131d31] border-[#38bdf8] text-[10px] leading-none font-mono-num text-[#bae6fd] whitespace-nowrap">
                      🦇 {Math.ceil(hud.activeBatFoodBuff.remainingSec)}с
                    </span>
                  )}

                  {hud.activeElementalAlly && (
                    <span className="px-1.5 py-0.5 rounded border bg-[#162336] border-[#38bdf8] text-[10px] leading-none font-mono-num text-[#bae6fd] whitespace-nowrap">
                      {hud.activeElementalAlly.kind === 'water_spirit' ? '💧' : '⛄'}{' '}
                      {Math.ceil(hud.activeElementalAlly.remainingSec)}с
                    </span>
                  )}

                  {hud.activeArcaneSword && (
                    <span
                      data-testid="hud-arcane-sword-badge"
                      className={`px-1.5 py-0.5 rounded border text-[10px] leading-none font-mono-num whitespace-nowrap ${
                        hud.activeArcaneSword.element === 'fire'
                          ? 'bg-[#2b1409] border-[#f97316] text-[#fde047]'
                          : hud.activeArcaneSword.element === 'frost'
                          ? 'bg-[#0b2233] border-[#38bdf8] text-[#e0f2fe]'
                          : hud.activeArcaneSword.element === 'lightning'
                          ? 'bg-[#1c1638] border-[#facc15] text-[#fef08a]'
                          : 'bg-[#271c0c] border-[#fbbf24] text-[#fde047]'
                      }`}
                    >
                      ⚔️
                      {hud.activeArcaneSword.element === 'fire'
                        ? ' 🔥'
                        : hud.activeArcaneSword.element === 'frost'
                        ? ' ❄️'
                        : hud.activeArcaneSword.element === 'lightning'
                        ? ' ⚡'
                        : ''}{' '}
                      {Math.ceil(hud.activeArcaneSword.remainingSec)}с
                    </span>
                  )}

                  {hud.playerFearTimeLeft > 0.05 && (
                    <span
                      data-testid="hud-fear-badge"
                      className="px-1.5 py-0.5 rounded border bg-[#31101b] border-[#f43f5e] text-[10px] leading-none font-mono-num text-[#fda4af] whitespace-nowrap animate-pulse"
                    >
                      🐻 {Math.ceil(hud.playerFearTimeLeft)}с
                    </span>
                  )}

                  {(hud.respawnWeaknessTimeLeft || 0) > 0.05 && (() => {
                    const totalSec = Math.ceil(hud.respawnWeaknessTimeLeft || 0);
                    const mins = Math.floor(totalSec / 60);
                    const secs = String(totalSec % 60).padStart(2, '0');
                    return (
                      <span
                        data-testid="hud-respawn-weakness-badge"
                        className={`px-1.5 py-0.5 rounded border text-[10px] leading-none font-mono-num whitespace-nowrap ${
                          hud.isSleepingOnBed
                            ? 'bg-[#2e1e0f] border-[#fbbf24] text-[#fde68a]'
                            : 'bg-[#2f1219] border-[#fb7185] text-[#fecdd3]'
                        }`}
                      >
                        💀 -30% {mins}:{secs}
                        {hud.isSleepingOnBed ? ' ×4' : ''}
                      </span>
                    );
                  })()}
                </div>
              )}
            </div>
          )}

          {/* TOP-CENTER ARENA WAVE CONTROLLER BAR */}
          {hudHideStep < 2 && hud.arenaState && (
            <div
              data-testid="hud-arena-wave-bar"
              className="fixed top-3 left-[41%] -translate-x-1/2 z-20 flex items-center gap-2.5 px-3 py-1.5 rounded-xl border border-[#f59e0b]/70 shadow-xl pointer-events-auto"
              style={{ backgroundColor: 'rgba(14, 12, 22, 0.92)' }}
            >
              {hud.arenaState.phase === 'waiting_start' && (
                <>
                  <div className="flex flex-col">
                    <span className="text-[11px] font-extrabold text-[#fde047] tracking-wide">
                      🏟️ АРЕНА · 20 ВОЛН (ЭТАПЫ 1–5 + КОШМАР)
                    </span>
                    <span className="text-[10px] text-[#cbd5e1]">
                      Поставьте костёр / кровать или сразу начните бой
                    </span>
                  </div>
                  <button
                    type="button"
                    data-testid="btn-start-arena-wave"
                    onClick={() => worldRef.current?.startNextArenaWave()}
                    className="px-2.5 py-1 rounded-lg bg-gradient-to-r from-[#f59e0b] to-[#ea580c] hover:from-[#fbbf24] hover:to-[#f97316] text-[11px] font-extrabold text-black shadow cursor-pointer shrink-0"
                  >
                    ⚔️ Начать Волну 1 [Enter]
                  </button>
                </>
              )}
              {hud.arenaState.phase === 'intermission' && (
                <>
                  <div className="flex flex-col">
                    <span className="text-[11px] font-extrabold text-[#4ade80]">
                      ⏳ Передышка: {hud.arenaState.intermissionSec}с · След. Волна{' '}
                      {hud.arenaState.nextWave}: {hud.arenaState.nextWaveTitle}
                      {hud.arenaState.effectiveDifficulty === 2 ? ' 🔥' : ''}
                    </span>
                  </div>
                  <button
                    type="button"
                    data-testid="btn-start-arena-wave"
                    onClick={() => worldRef.current?.startNextArenaWave()}
                    className="px-2.5 py-1 rounded-lg bg-gradient-to-r from-[#22c55e] to-[#16a34a] hover:from-[#4ade80] hover:to-[#22c55e] text-[11px] font-extrabold text-black shadow cursor-pointer shrink-0"
                  >
                    ⚔️ Вызвать сейчас [Enter]
                  </button>
                </>
              )}
              {hud.arenaState.phase === 'combat' && (
                <div className="flex items-center gap-2 text-[11px] font-bold font-mono-num">
                  <span className="text-[#fde047]">
                    ⚔️ Волна {hud.arenaState.currentWave}/{ARENA_TOTAL_PROGRESSION_WAVES}
                  </span>
                  <span className="text-[#cbd5e1]">· {hud.arenaState.nextWaveTitle}</span>
                  {hud.arenaState.effectiveDifficulty === 2 && (
                    <span className="px-1.5 py-0.5 rounded bg-[#7f1d1d] text-[#fecaca] text-[10px] font-extrabold">
                      🔥 КОШМАР
                    </span>
                  )}
                  <span className="text-[#94a3b8]">· Врагов: {hud.enemiesAlive}</span>
                </div>
              )}
            </div>
          )}

          {/* TOP-CENTER BOSS HP BAR (Stage Bosses 1..4 & Stage 5 Splitting Worm Boss Phases 1/2/3) */}
          {hudHideStep < 2 && hud.bossInfo && (
            <div
              data-testid="hud-boss-bar"
              className={`fixed ${hud.arenaState ? 'top-14' : 'top-4'} left-[41%] -translate-x-1/2 z-20 w-[280px] sm:w-[330px] p-2 rounded-xl border-2 border-[#ef4444] shadow-2xl pointer-events-none`}
              style={{ backgroundColor: 'rgba(18, 10, 18, 0.92)' }}
            >
              <div className="flex items-center justify-between text-xs font-bold font-mono-num text-[#fecaca] mb-1">
                <span className="truncate">{hud.bossInfo.name}</span>
                <span className="text-[#fde047] shrink-0 ml-2">
                  {hud.bossInfo.hp} / {hud.bossInfo.maxHp}
                  {hud.bossInfo.enraged ? ' 🔥' : ''}
                </span>
              </div>
              <div className="w-full h-3 bg-[#09080d] rounded-full overflow-hidden border border-[#7f1d1d]">
                <div
                  className="h-full bg-gradient-to-r from-[#dc2626] via-[#f97316] to-[#fde047] transition-all duration-150"
                  style={{
                    width: `${Math.max(
                      0,
                      Math.min(100, (hud.bossInfo.hp / Math.max(1, hud.bossInfo.maxHp)) * 100)
                    )}%`,
                  }}
                />
              </div>
            </div>
          )}

          {/* TOP-CENTER STAGE 0 TUTORIAL & PREPARATION CHECKLIST BANNER */}
          {hudHideStep < 2 && hud.stage0Tutorial && (
            <div
              data-testid="hud-stage0-tutorial-banner"
              className="fixed top-4 left-[40%] -translate-x-1/2 z-20 w-[320px] sm:w-[430px] p-2.5 rounded-xl border-2 border-[#38bdf8] shadow-2xl pointer-events-auto"
              style={{ backgroundColor: 'rgba(15, 13, 26, 0.94)' }}
            >
              <div className="flex items-center justify-between text-xs font-bold font-mono-num text-[#fde047] mb-1">
                <span>🎓 УРОВЕНЬ 0: ПОДГОТОВИТЕЛЬНЫЙ ЗАЛ</span>
                <span className="text-[#38bdf8]">
                  {hud.stage0Tutorial.completed
                    ? hud.stage0Tutorial.voiceCastDone
                      ? `${hud.stage0Tutorial.totalSteps}/${hud.stage0Tutorial.totalSteps} · Портал открыт!`
                      : `${hud.stage0Tutorial.totalSteps}/${hud.stage0Tutorial.totalSteps} · Нужен голос [R]!`
                    : `Этап ${hud.stage0Tutorial.phase}/4 · Враг ${Math.min(
                        hud.stage0Tutorial.totalSteps,
                        hud.stage0Tutorial.stepIndex + 1
                      )}/${hud.stage0Tutorial.totalSteps}`}
                </span>
              </div>
              <div className="text-xs font-semibold text-[#f5efe6] leading-snug">
                {hud.stage0Tutorial.activeBanner}
              </div>
              <div className="mt-1.5 flex items-center gap-1.5">
                <span
                  data-testid="hud-stage0-voice-gate-badge"
                  className={`inline-flex items-center px-2 py-0.5 rounded border text-[11px] font-bold font-mono-num ${
                    hud.stage0Tutorial.voiceCastDone
                      ? 'bg-[#0b2919] border-[#22c55e] text-[#4ade80]'
                      : 'bg-[#2a1d08] border-[#f59e0b] text-[#fde047]'
                  }`}
                >
                  {hud.stage0Tutorial.voiceCastDone
                    ? '✓ Голос [R]'
                    : '○ Скажите 1 заклинание голосом [R]'}
                </span>
              </div>

              {hud.stage0Tutorial.waitingForPrep && (
                <div
                  data-testid="hud-stage0-prep-checklist"
                  className="mt-2.5 p-2.5 rounded-lg bg-[#181429] border border-[#f59e0b] space-y-1.5 text-[11px] font-mono-num"
                >
                  <div className="font-bold text-[#fde047]">
                    📋 Задание перед 4-й волной (выполните все 4 пункта, чтобы вышли враги):
                  </div>
                  <div className="grid grid-cols-2 gap-1.5 text-[#e2e8f0]">
                    <div
                      className={
                        hud.stage0Tutorial.prepState.campfireBuilt
                          ? 'text-[#4ade80] font-bold'
                          : 'text-[#cbd5e1]'
                      }
                    >
                      {hud.stage0Tutorial.prepState.campfireBuilt ? '✓' : '○'} 1. Костёр [C]
                    </div>
                    <div
                      className={
                        hud.stage0Tutorial.prepState.wallBuilt
                          ? 'text-[#4ade80] font-bold'
                          : 'text-[#cbd5e1]'
                      }
                    >
                      {hud.stage0Tutorial.prepState.wallBuilt ? '✓' : '○'} 2. Стена [B]
                    </div>
                    <div
                      className={
                        hud.stage0Tutorial.prepState.potionCrafted
                          ? 'text-[#4ade80] font-bold'
                          : 'text-[#cbd5e1]'
                      }
                    >
                      {hud.stage0Tutorial.prepState.potionCrafted ? '✓' : '○'} 3. Зелье у костра [I]
                    </div>
                    <div
                      className={
                        hud.stage0Tutorial.prepState.foodCooked
                          ? 'text-[#4ade80] font-bold'
                          : 'text-[#cbd5e1]'
                      }
                    >
                      {hud.stage0Tutorial.prepState.foodCooked ? '✓' : '○'} 4. Еда у костра [I]
                    </div>
                  </div>
                  <div className="text-[10px] text-[#94a3b8]">
                    Как рисовать лечилки и еду: постройте Костёр [C], подойдите к нему и нажмите [I] → в блоке «Костёр и Стены» выберите «Зелье Здоровья» и «Жареная Крыса» и обведите контур мышкой!
                  </div>
                </div>
              )}
            </div>
          )}

          {/* TOP-RIGHT PERIMETER CLUSTER: Push-To-Talk Mic [R] + Construction Dropdown (Костёр / Стена / Сломать) + Inventory [I] + Unified Pause/Settings [Esc] (Hidden at hudHideStep >= 1) */}
          {hudHideStep < 1 && (
            <div
              data-testid="hud-top-right-panel"
              className="absolute top-2.5 right-2.5 sm:top-3 sm:right-3 flex items-center gap-1.5 sm:gap-2 pointer-events-auto"
            >
              {controlScheme !== 'mobile' && (
                <button
                  type="button"
                  tabIndex={-1}
                  onClick={(e) => {
                    e.currentTarget.blur();
                    handlePushToTalkTrigger();
                  }}
                  aria-label={`Сказать заклинание в микрофон [${formatKeyCodeLabel(keybinds.voice)}]`}
                  className={`h-8 sm:h-9 px-2 sm:px-2.5 rounded-xl border text-[11px] font-bold transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                    micListening
                      ? 'bg-[#ef4444] border-[#fca5a5] text-white animate-pulse'
                      : 'bg-[#14111f] hover:bg-[#231e36] border-[#f59e0b] text-[#fde047]'
                  }`}
                >
                  {micListening
                    ? `● Слушаю [${formatKeyCodeLabel(keybinds.voice)}]...`
                    : `🎤 Голос [${formatKeyCodeLabel(keybinds.voice)}]`}
                </button>
              )}

              {/* Minimal Construction Tab (`🏗️ Строить`) with Dropdown for Campfire [C], Wall [B], and Aim-Based Dismantle [N] */}
              <div className="relative">
                <button
                  type="button"
                  tabIndex={-1}
                  data-testid="hud-construction-tab-btn"
                  onClick={(e) => {
                    e.currentTarget.blur();
                    setBuildMenuOpen((prev) => !prev);
                  }}
                  aria-label="Открыть вкладку Строить (Костёр, Стена, Сломать)"
                  className={`h-8 sm:h-9 px-2 sm:px-2.5 rounded-xl border text-[11px] font-bold transition-colors cursor-pointer whitespace-nowrap shrink-0 flex items-center gap-1 ${
                    buildMenuOpen
                      ? 'bg-[#f59e0b] border-[#fde047] text-[#09080d] shadow-lg'
                      : 'border-[#fbbf24] bg-[#21180d] hover:bg-[#332514] text-[#fde68a]'
                  }`}
                >
                  <span>
                    {controlScheme === 'mobile'
                      ? '🏗️ Строить'
                      : `🏗️ Строить [${formatKeyCodeLabel(keybinds.buildMenu)}]`}
                  </span>
                </button>

                {buildMenuOpen && (
                  <div
                    data-testid="hud-construction-menu"
                    className="absolute right-0 mt-2 w-[265px] p-3 rounded-xl border border-[#f59e0b] bg-[#14111f]/95 shadow-2xl space-y-2 z-30"
                  >
                    <div className="flex items-center justify-between text-[11px] font-mono-num text-[#cbd5e1] pb-1.5 border-b border-[#2a233d]">
                      <span className="flex items-center gap-1.5 font-bold text-[#fde047]">
                        <ItemBadgeIcon kind="reagent" reagentId="ancient_wood" size={20} />
                        <span>Дрова в сумке:</span>
                      </span>
                      <span className="font-bold text-white">
                        {reagentInventory.ancient_wood || 0} шт.
                      </span>
                    </div>

                    <button
                      type="button"
                      data-testid="hud-place-campfire-btn"
                      onClick={() => {
                        handlePlaceCampfire();
                      }}
                      className="w-full px-3 py-2 rounded-lg border border-[#f97316] bg-[#1c1310] hover:bg-[#2b1c16] text-[#fed7aa] text-xs font-bold transition-colors cursor-pointer flex items-center justify-between"
                    >
                      <span className="flex items-center gap-2">
                        <ItemBadgeIcon kind="campfire" size={22} />
                        <span>Костёр [{formatKeyCodeLabel(keybinds.campfire)}]</span>
                      </span>
                      <span className="font-mono-num text-[11px] text-[#fdba74]">
                        -{CAMPFIRE_WOOD_COST} Дрова
                      </span>
                    </button>

                    <button
                      type="button"
                      data-testid="hud-place-bed-btn"
                      onClick={(e) => {
                        e.currentTarget.blur();
                        handlePlaceBed();
                      }}
                      className="w-full px-3 py-2 rounded-lg border border-[#3b82f6] bg-[#10182b] hover:bg-[#172542] text-[#bfdbfe] text-xs font-bold transition-colors cursor-pointer flex items-center justify-between"
                    >
                      <span>
                        🛏️ Кровать{hud.hasBed ? ' (есть ✓)' : ''} [
                        {formatKeyCodeLabel(keybinds.buildBed)}]
                      </span>
                      <span className="font-mono-num text-[11px] text-[#93c5fd]">
                        -{BED_WOOD_COST} Дрова
                      </span>
                    </button>

                    <button
                      type="button"
                      data-testid="hud-place-wall-btn"
                      onClick={() => {
                        handlePlaceWall();
                      }}
                      className="w-full px-3 py-2 rounded-lg border border-[#fbbf24] bg-[#21180d] hover:bg-[#332514] text-[#fde68a] text-xs font-bold transition-colors cursor-pointer flex items-center justify-between"
                    >
                      <span>
                        🧱 Стена ({hud.builtWallsCount || 0}/{MAX_BUILT_WALLS}) [
                        {formatKeyCodeLabel(keybinds.wall)}]
                      </span>
                      <span className="font-mono-num text-[11px] text-[#fde047]">
                        -{WALL_WOOD_COST} Дрова
                      </span>
                    </button>

                    <button
                      type="button"
                      data-testid="hud-dismantle-wall-btn"
                      onClick={() => {
                        handleDismantleWall();
                      }}
                      className={`w-full px-3 py-2 rounded-lg border text-xs font-bold transition-colors cursor-pointer flex items-center justify-between ${
                        hud.aimedWallId
                          ? 'border-[#4ade80] bg-[#132a1f] hover:bg-[#1a3a2b] text-[#bbf7d0]'
                          : 'border-[#f87171] bg-[#2a1215] hover:bg-[#3d1a1e] text-[#fecaca]'
                      }`}
                    >
                      <span>
                        🔨 Сломать [{formatKeyCodeLabel(keybinds.dismantleWall)}]{' '}
                        <span className="text-[10px] font-normal opacity-90">
                          ({hud.aimedWallId ? 'в прицеле ✓' : 'по прицелу'})
                        </span>
                      </span>
                      <span className="font-mono-num text-[11px]">
                        +{WALL_DISMANTLE_WOOD_REFUND} Дрова
                      </span>
                    </button>
                  </div>
                )}
              </div>

              {/* Inventory [I] Button (opens Inventory tab directly!) */}
              <button
                type="button"
                tabIndex={-1}
                data-testid="hud-inventory-btn"
                onClick={(e) => {
                  e.currentTarget.blur();
                  setGrimoireTab('inventory');
                  setGrimoireOpen(true);
                  enterOverlaySimulationState();
                  worldRef.current?.pushHudSnapshot();
                }}
                className="h-8 sm:h-9 px-2 sm:px-2.5 rounded-xl border border-[#38bdf8] bg-[#101c29] hover:bg-[#16283b] text-[#bae6fd] text-[11px] font-bold transition-colors cursor-pointer whitespace-nowrap shrink-0 flex items-center gap-1"
              >
                <span>
                  {controlScheme === 'mobile'
                    ? '🎒 Инвентарь'
                    : `🎒 Инвентарь [${formatKeyCodeLabel(keybinds.inventory)}]`}
                </span>
                {readyToClaimQuestsCount > 0 && (
                  <span className="px-1 py-0.5 text-[9px] font-bold rounded bg-[#22c55e] text-[#09080d] animate-pulse">
                    +{readyToClaimQuestsCount}
                  </span>
                )}
              </button>

              {/* Unified Settings & Pause Icon Button [Esc] (Sound + Graphics + Pause combined in 1 icon!) */}
              <button
                type="button"
                tabIndex={-1}
                data-testid="hud-pause-settings-btn"
                aria-label="Настройки и Пауза [Esc]"
                title="Настройки и Пауза [Esc]"
                onClick={(e) => {
                  e.currentTarget.blur();
                  handleTogglePause();
                }}
                className="w-8 h-8 sm:w-9 sm:h-9 rounded-xl border border-[#3b3154] bg-[#14111f] hover:bg-[#231e36] flex items-center justify-center text-[#fde047] cursor-pointer shrink-0"
              >
                <svg viewBox="0 0 24 24" className="w-4 h-4 sm:w-5 sm:h-5" fill="none" stroke="currentColor" strokeWidth="2">
                  <circle cx="12" cy="12" r="8.5" stroke="#c4b5fd" strokeWidth="1.6" />
                  <rect x="9" y="8" width="2.2" height="8" rx="0.8" fill="#fde047" stroke="none" />
                  <rect x="12.8" y="8" width="2.2" height="8" rx="0.8" fill="#fde047" stroke="none" />
                </svg>
              </button>
            </div>
          )}

          {/* STRICTLY FIXED-POSITION CENTER RETICLE & RUNE GESTURE CANVAS */}
          <div className="fixed left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-[220px] h-[220px] flex items-center justify-center pointer-events-none">
            <canvas
              ref={gestureOverlayCanvasRef}
              width={220}
              height={220}
              data-testid="gesture-overlay-canvas"
              className={`w-[220px] h-[220px] pointer-events-none ${
                hudHideStep >= 4 ? 'opacity-0' : 'opacity-100'
              }`}
            />
            <svg
              viewBox="0 0 32 32"
              data-testid="center-reticle-svg"
              className={`absolute w-7 h-7 transition-transform duration-75 ${
                hitMarkerActive ? 'scale-135 opacity-100' : 'scale-100 opacity-80'
              }`}
              aria-hidden="true"
            >
              <circle
                cx="16"
                cy="16"
                r="9"
                fill="none"
                stroke={hitMarkerActive ? '#ef4444' : '#f59e0b'}
                strokeWidth={hitMarkerActive ? '2.2' : '1.5'}
              />
              {hitMarkerActive && (
                <g stroke="#fde047" strokeWidth="2" strokeLinecap="round">
                  <line x1="5" y1="5" x2="9.5" y2="9.5" />
                  <line x1="27" y1="5" x2="22.5" y2="9.5" />
                  <line x1="5" y1="27" x2="9.5" y2="22.5" />
                  <line x1="27" y1="27" x2="22.5" y2="22.5" />
                </g>
              )}
              <circle
                cx="16"
                cy="16"
                r={hitMarkerActive ? '2.6' : '2'}
                fill={hitMarkerActive ? '#fde047' : '#38bdf8'}
              />
            </svg>
            {(micListening || voiceSpellMatched) && (
              <div
                data-testid="voice-mic-badge"
                aria-hidden="true"
                className={`absolute left-[120px] top-[76px] w-6 h-6 rounded-full border flex items-center justify-center shadow-md pointer-events-none ${
                  voiceSpellMatched
                    ? 'bg-[#16a34a]/90 border-[#4ade80] text-white'
                    : 'bg-[#dc2626]/90 border-[#f87171] text-white animate-pulse'
                }`}
              >
                <svg viewBox="0 0 24 24" className="w-3.5 h-3.5" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M12 2a3 3 0 0 0-3 3v7a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3Z" />
                  <path d="M19 10v2a7 7 0 0 1-14 0v-2" />
                  <line x1="12" y1="19" x2="12" y2="22" />
                </svg>
              </div>
            )}
          </div>

          {/* SEPARATE STATUS BANNERS CONTAINER BELOW THE CENTER CANVAS (Raised above bottom spell dock on mobile!) */}
          {hudHideStep < 4 && (
            <div
              data-testid="hud-status-banners"
              className={
                controlScheme === 'mobile'
                  ? 'fixed left-1/2 bottom-[224px] sm:bottom-[84px] -translate-x-1/2 z-30 max-w-[90vw] sm:max-w-[calc(100vw-316px)] flex flex-col items-center pointer-events-none'
                  : 'fixed left-1/2 top-[calc(50%+114px)] -translate-x-1/2 flex flex-col items-center pointer-events-none'
              }
            >

              {/* Contextual Water / Snow Gesture Indicator */}
              {hud.aimSurfaceTarget !== 'none' && (
                <div
                  className={`mt-1 px-3 py-1 rounded-lg border border-[#38bdf8] text-[11px] font-bold text-[#bae6fd] ${
                    controlScheme === 'mobile' ? 'max-w-full text-center' : 'whitespace-nowrap'
                  }`}
                  style={{ backgroundColor: 'rgba(12, 22, 36, 0.92)' }}
                >
                  {hud.aimSurfaceTarget === 'water'
                    ? selectedSpellId === 'glacius'
                      ? '❄ На воде + Мороз [2]: нарисуйте Снежинку → Снег!'
                      : selectedSpellId === 'engorgio'
                      ? '💧 На воде + Рост [6]: нарисуйте 2 шарика → Водяной помощник!'
                      : '💧 Вы смотрите на воду: выберите Мороз [2] (Снег) или Рост [6] (Водяной)'
                    : selectedSpellId === 'engorgio'
                    ? '⛄ На снегу + Рост [6]: нарисуйте 3 кружка → Снеговик!'
                    : '❄ Вы смотрите на снег: выберите Рост [6], чтобы слепить Снеговика'}
                </div>
              )}

              {/* Home Teleport ('Домой' [F]) Channeling Progress Bar (3.0s Quick / 2.0s Voice / 2.2..1.5s Drawn) */}
              {hud.campfireTeleportCast?.active && (
                <div
                  data-testid="campfire-teleport-channel"
                  className="mt-1.5 w-[240px] p-2 rounded-xl border border-[#fb923c] shadow-xl pointer-events-none"
                  style={{ backgroundColor: 'rgba(26, 15, 10, 0.95)' }}
                >
                  <div className="flex items-center justify-between text-[11px] font-bold font-mono-num text-[#fed7aa] mb-1">
                    <span>🏠 Домой (к костру)...</span>
                    <span>{Math.max(0, hud.campfireTeleportCast.remainingSec).toFixed(1)}с</span>
                  </div>
                  <div className="w-full h-2.5 bg-[#09080d] rounded-full overflow-hidden border border-[#7c2d12]">
                    <div
                      className="h-full bg-gradient-to-r from-[#f97316] to-[#fde047] transition-all duration-75"
                      style={{
                        width: `${Math.min(
                          100,
                          ((hud.campfireTeleportCast.totalSec -
                            hud.campfireTeleportCast.remainingSec) /
                            Math.max(0.1, hud.campfireTeleportCast.totalSec)) *
                            100
                        )}%`,
                      }}
                    />
                  </div>
                </div>
              )}

              {/* 2.0s Wooden Wall Construction Progress Bar */}
              {hud.activeWallBuildCast && (
                <div
                  data-testid="wall-build-channel"
                  className="mt-1.5 w-[240px] p-2 rounded-xl border border-[#fbbf24] shadow-xl pointer-events-none"
                  style={{ backgroundColor: 'rgba(28, 20, 10, 0.95)' }}
                >
                  <div className="flex items-center justify-between text-[11px] font-bold font-mono-num text-[#fde68a] mb-1">
                    <span>🧱 Постройка стены...</span>
                    <span>{Math.max(0, hud.activeWallBuildCast.remainingSec).toFixed(1)}с</span>
                  </div>
                  <div className="w-full h-2.5 bg-[#09080d] rounded-full overflow-hidden border border-[#78350f]">
                    <div
                      className="h-full bg-gradient-to-r from-[#d97706] to-[#fde047] transition-all duration-75"
                      style={{
                        width: `${Math.min(
                          100,
                          ((hud.activeWallBuildCast.totalSec -
                            hud.activeWallBuildCast.remainingSec) /
                            Math.max(0.1, hud.activeWallBuildCast.totalSec)) *
                            100
                        )}%`,
                      }}
                    />
                  </div>
                </div>
              )}

              {/* Sleeping on Craftable Bed HUD Indicator (+50% HP & MP Regen) */}
              {hud.isSleepingOnBed && !hud.downedState && (
                <div
                  data-testid="hud-sleep-banner"
                  className="mt-1.5 px-3.5 py-2 rounded-xl border border-[#60a5fa] shadow-xl pointer-events-none text-xs font-bold text-[#dbeafe] text-center"
                  style={{ backgroundColor: 'rgba(15, 23, 42, 0.94)' }}
                >
                  🛏️ Сон: реген ОЗ и МП +50%
                  {(hud.respawnWeaknessTimeLeft || 0) > 0.05 ? ' · Снятие слабости ×4' : ''} ·
                  Движение/Каст прервёт сон
                </div>
              )}

              {/* Co-op Ally Revive Hold Progress Bar (2.5s) */}
              {hud.reviveProgress && (
                <div
                  data-testid="hud-revive-progress"
                  className="mt-1.5 w-[260px] p-2.5 rounded-xl border-2 border-[#4ade80] shadow-xl pointer-events-none"
                  style={{ backgroundColor: 'rgba(10, 26, 18, 0.95)' }}
                >
                  <div className="flex items-center justify-between text-[11px] font-bold font-mono-num text-[#bbf7d0] mb-1">
                    <span>💚 Поднятие «{hud.reviveProgress.targetName}»...</span>
                    <span>
                      {hud.reviveProgress.progress.toFixed(1)}/{hud.reviveProgress.total.toFixed(1)}с
                    </span>
                  </div>
                  <div className="w-full h-2.5 bg-[#09080d] rounded-full overflow-hidden border border-[#166534]">
                    <div
                      className="h-full bg-gradient-to-r from-[#22c55e] to-[#86efac] transition-all duration-75"
                      style={{
                        width: `${Math.min(
                          100,
                          (hud.reviveProgress.progress / Math.max(0.1, hud.reviveProgress.total)) *
                            100
                        )}%`,
                      }}
                    />
                  </div>
                </div>
              )}

              {/* 2-STEP TREASURE CHEST CONTENTS PREVIEW WINDOW (1st [E] opens & shows contents; 2nd [E] takes items!) */}
              {hud.openChestPreview && (
                <div
                  data-testid="chest-preview-modal"
                  className="fixed left-[calc(50%+130px)] top-1/2 -translate-y-1/2 z-30 w-[300px] p-3.5 rounded-xl border-2 border-[#f59e0b] shadow-2xl pointer-events-auto space-y-2.5"
                  style={{ backgroundColor: 'rgba(14, 12, 22, 0.96)' }}
                >
                  <div className="flex items-center justify-between border-b border-[#3b3154] pb-1.5">
                    <div className="flex items-center gap-1.5">
                      <span className="text-base">🧰</span>
                      <div>
                        <div className="text-xs font-bold text-[#fde047]">
                          {hud.openChestPreview.label}
                        </div>
                        <div className="text-[10px] text-[#94a3b8] font-mono-num">
                          Содержимое сундука (Этап {hud.labyrinthStage})
                        </div>
                      </div>
                    </div>
                    <span className="px-2 py-0.5 text-[10px] font-bold font-mono-num rounded bg-[#2a1f10] text-[#fde047] border border-[#f59e0b]/40">
                      Открыт
                    </span>
                  </div>

                  <div className="space-y-1.5 max-h-[190px] overflow-y-auto pr-0.5">
                    {/* Wearable Artifact inside Chest (if any) */}
                    {hud.openChestPreview.artifactId &&
                      ARTIFACT_CATALOG[hud.openChestPreview.artifactId] &&
                      (() => {
                        const previewArt = ARTIFACT_CATALOG[hud.openChestPreview.artifactId!];
                        const alreadyOwnedCopies = getArtifactOwnedCount(
                          previewArt.id,
                          ownedArtifacts
                        );
                        return (
                          <div
                            data-testid="chest-preview-artifact"
                            className="p-2 rounded-lg bg-[#231934] border border-[#c084fc] flex items-center gap-2.5"
                          >
                            <ItemBadgeIcon
                              kind={previewArt.slot}
                              tier={previewArt.tier}
                              size={34}
                            />
                            <div className="min-w-0 flex-1">
                              <div className="flex items-center justify-between gap-1">
                                <span className="text-xs font-bold text-[#f3e8ff] truncate">
                                  {previewArt.name}
                                </span>
                                {alreadyOwnedCopies >= 1 && (
                                  <span className="px-1.5 py-0.5 rounded bg-[#f59e0b] text-[#09080d] text-[9px] font-extrabold uppercase shrink-0">
                                    Дубликат (×{alreadyOwnedCopies + 1})
                                  </span>
                                )}
                              </div>
                              <div className="text-[10px] font-mono-num text-[#d8b4fe]">
                                {ARTIFACT_SLOT_LABELS[previewArt.slot]} · Ур. {previewArt.tier}
                                {alreadyOwnedCopies >= 1
                                  ? ' · Можно разобрать на 50% рес.!'
                                  : ''}
                              </div>
                            </div>
                          </div>
                        );
                      })()}

                    {/* Reagents inside Chest */}
                    {hud.openChestPreview.reagents.map(({ id: rId, count: qty }) => {
                      const r = REAGENTS[rId];
                      if (!r || !qty) return null;
                      return (
                        <div
                          key={rId}
                          data-testid={`chest-preview-reagent-${rId}`}
                          className="p-1.5 rounded-lg bg-[#161321] border border-[#2a233d] flex items-center justify-between gap-2"
                        >
                          <div className="flex items-center gap-2 min-w-0">
                            <ItemBadgeIcon kind="reagent" reagentId={rId} size={28} />
                            <span className="text-xs font-semibold text-[#e2d9f3] truncate">
                              {r.name}
                            </span>
                          </div>
                          <span className="px-2 py-0.5 rounded bg-[#231e36] text-xs font-bold font-mono-num text-[#fde047] shrink-0">
                            ×{qty}
                          </span>
                        </div>
                      );
                    })}
                  </div>

                  <button
                    type="button"
                    data-testid="chest-take-btn"
                    onClick={() => worldRef.current?.collectActivePreviewChest()}
                    className="w-full py-2 px-3 rounded-lg bg-[#22c55e] hover:bg-[#4ade80] text-[#09080d] text-xs font-extrabold uppercase tracking-wider shadow-lg transition-colors cursor-pointer flex items-center justify-center gap-1.5"
                  >
                    <span>[{formatKeyCodeLabel(keybinds.interact)}] Взять всё из сундука</span>
                  </button>
                </div>
              )}

              {/* Nearby Tame / Harvest / Loot Prompt ([E]) */}
              {hud.nearbyInteractPrompt && !hud.openChestPreview && (
                <div
                  data-testid="hud-nearby-interact-prompt"
                  className={`mt-1.5 px-3.5 py-1.5 rounded-lg border border-[#f59e0b] text-xs font-bold text-[#fde047] pointer-events-auto cursor-pointer ${
                    controlScheme === 'mobile' ? 'max-w-full text-center' : 'whitespace-nowrap'
                  }`}
                  style={{ backgroundColor: 'rgba(14, 12, 22, 0.92)' }}
                  onPointerDown={
                    controlScheme === 'mobile'
                      ? (e) => {
                          e.stopPropagation();
                          e.preventDefault();
                          worldRef.current?.tryHarvestOrInteract();
                        }
                      : undefined
                  }
                  onClick={
                    controlScheme === 'mobile'
                      ? undefined
                      : () => worldRef.current?.tryHarvestOrInteract()
                  }
                >
                  {hud.nearbyInteractPrompt}
                </div>
              )}

              {/* Celebratory Quest Completed Banner (Click to open Quests tab & claim reward!) */}
              {questCompletedBanner && (
                <div
                  className={`mt-1.5 px-4 py-1.5 rounded-lg border-2 border-[#22c55e] text-xs font-bold text-[#bbf7d0] shadow-lg pointer-events-auto cursor-pointer animate-pulse ${
                    controlScheme === 'mobile' ? 'max-w-full text-center' : 'whitespace-nowrap'
                  }`}
                  style={{ backgroundColor: 'rgba(15, 38, 26, 0.95)' }}
                  onClick={() => {
                    setQuestCompletedBanner(null);
                    setGrimoireTab('quests');
                    setGrimoireOpen(true);
                    enterOverlaySimulationState();
                    worldRef.current?.pushHudSnapshot();
                  }}
                >
                  {questCompletedBanner}
                </div>
              )}

              {/* Toast Notification */}
              {toastMessage && (
                <div
                  data-testid="hud-toast-banner"
                  className={`mt-1.5 px-3.5 py-1 rounded-lg border border-[#22c55e] text-xs font-semibold text-[#bbf7d0] ${
                    controlScheme === 'mobile' ? 'max-w-full text-center' : 'whitespace-nowrap'
                  }`}
                  style={{ backgroundColor: 'rgba(14, 12, 22, 0.92)' }}
                >
                  {toastMessage}
                </div>
              )}
            </div>
          )}

          {/* Co-op Downed 25s Bleedout Overlay (viewport-centered, always visible regardless of hudHideStep) */}
          {hud.downedState && (
            <div
              data-testid="hud-downed-overlay"
              className="fixed inset-x-0 top-1/2 -translate-y-1/2 z-30 flex justify-center px-4 pointer-events-none"
            >
              <div
                className="w-full max-w-sm p-4 rounded-xl border-2 border-[#ef4444] shadow-2xl pointer-events-auto text-center space-y-3"
                style={{ backgroundColor: 'rgba(20, 10, 14, 0.94)' }}
              >
                <div className="text-sm font-bold text-[#fca5a5] font-mono-num">
                  ⏳ Вы повержены: {Math.ceil(hud.downedState.remainingSec)}с · Ждите союзника [
                  {formatKeyCodeLabel(keybinds.interact)}]
                </div>
                <div className="w-full h-2.5 bg-[#09080d] rounded-full overflow-hidden border border-[#7f1d1d]">
                  <div
                    className="h-full bg-gradient-to-r from-[#ef4444] to-[#f97316] transition-all duration-100"
                    style={{
                      width: `${Math.min(
                        100,
                        Math.max(
                          0,
                          (hud.downedState.remainingSec /
                            Math.max(1, hud.downedState.totalSec)) *
                            100
                        )
                      )}%`,
                    }}
                  />
                </div>
                <button
                  type="button"
                  data-testid="downed-give-up-btn"
                  onClick={() => worldRef.current?.giveUpDowned()}
                  className="w-full py-2.5 px-3 rounded-lg border border-[#ef4444] bg-[#7f1d1d] hover:bg-[#991b1b] text-white text-xs font-bold transition-colors cursor-pointer"
                >
                  💀 Не ждать (К выбору возрождения)
                </button>
              </div>
            </div>
          )}

          {/* =====================================================================
              CONTROLS HELP OVERLAY (Shown at Labyrinth start & toggled via [.] Period key;
              auto-closes after 15s or on any action key!)
             ===================================================================== */}
          {showControlsHelp && hudHideStep < 3 && controlScheme !== 'mobile' && (
            <div
              data-testid="controls-help-overlay"
              className={`fixed ${
                hud.labyrinthStage === 0 && hud.stage0Tutorial ? 'top-44' : 'top-20'
              } left-1/2 -translate-x-1/2 z-30 w-full max-w-[660px] px-4 pointer-events-none`}
            >
              <div
                className="p-4 rounded-xl border border-[#f59e0b] shadow-2xl space-y-3"
                style={{ backgroundColor: 'rgba(14, 12, 22, 0.94)' }}
              >
                <div className="flex items-center justify-between border-b border-[#2a233d] pb-2 gap-2 flex-wrap">
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-bold text-[#fde047] font-display">
                      ⌨️ Управление (💻 Компьютер)
                    </span>
                  </div>
                  <div className="flex items-center gap-1.5 pointer-events-auto">
                    <button
                      type="button"
                      onClick={() => setShowControlsHelp(false)}
                      className="px-2 py-0.5 text-[11px] font-bold rounded bg-[#231e36] hover:bg-[#322b4d] text-[#cbd5e1] cursor-pointer"
                    >
                      Закрыть [ {formatKeyCodeLabel(keybinds.controlsHelp)} ]
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-4 gap-y-1.5 text-xs font-mono-num text-[#e2d9f3]">
                  <div className="flex items-center justify-between py-0.5">
                    <span className="text-[#94a3b8]">Движение:</span>
                    <strong className="text-[#fde047]">[W A S D] / Стрелки</strong>
                  </div>
                  <div className="flex items-center justify-between py-0.5">
                    <span className="text-[#94a3b8]">Поворот камеры:</span>
                    <strong className="text-[#fde047]">
                      Просто движение мыши (без [ЛКМ]!)
                    </strong>
                  </div>
                  <div className="flex items-center justify-between py-0.5">
                    <span className="text-[#94a3b8]">Рисовать / Удар мечом:</span>
                    <strong className="text-[#4ade80]">
                      {controlScheme === 'alt_aim'
                        ? `Зажать [ПКМ] (перо на ●); + [${
                            altAimOpts.modifierKey === 'alt' ? 'Alt' : 'Shift'
                          }] пауза и прицел!`
                        : 'Зажать [ПКМ] (камера фиксируется, перо сразу на ●!)'}
                    </strong>
                  </div>
                  <div className="flex items-center justify-between py-0.5">
                    <span className="text-[#94a3b8]">Сказать голосом:</span>
                    <strong className="text-[#38bdf8]">
                      Зажать [{formatKeyCodeLabel(keybinds.voice)}] (работает с Мечом!)
                    </strong>
                  </div>
                  <div className="flex items-center justify-between py-0.5">
                    <span className="text-[#94a3b8]">Выбор заклинаний:</span>
                    <strong className="text-[#fde047]">
                      Колесо мыши / [1–6], [{formatKeyCodeLabel(keybinds.vera_verto)}] Лечение, [
                      {formatKeyCodeLabel(keybinds.arcane_sword)}] Меч, [
                      {formatKeyCodeLabel(keybinds.teleport)}], [
                      {formatKeyCodeLabel(keybinds.campfire_teleport)}], [
                      {formatKeyCodeLabel(keybinds.cooldown_reset)}]
                    </strong>
                  </div>
                  <div className="flex items-center justify-between py-0.5">
                    <span className="text-[#94a3b8]">Каст по нажатию:</span>
                    <strong className="text-[#fde047]">
                      {controlScheme === 'alt_aim' && !altAimOpts.lmbQuickCast
                        ? `[${formatKeyCodeLabel(keybinds.quickCast)}] / Клик [ПКМ] (20% силы!)`
                        : `Клик [ЛКМ] / [${formatKeyCodeLabel(keybinds.quickCast)}] / Клик [ПКМ] (20% силы!)`}
                    </strong>
                  </div>
                  <div className="flex items-center justify-between py-0.5">
                    <span className="text-[#94a3b8]">Магический рывок (уворот):</span>
                    <strong className="text-[#38bdf8]">
                      [{formatKeyCodeLabel(keybinds.dash)}] (4м · неуязвимость 0.2с · КД{' '}
                      {selectedDifficulty === 0 ? KIDS_DASH_COOLDOWN_SEC : DASH_COOLDOWN_SEC}с)
                    </strong>
                  </div>
                  <div className="flex items-center justify-between py-0.5">
                    <span className="text-[#94a3b8]">Сундук / Сбор / Сон / Поднять:</span>
                    <strong className="text-[#4ade80]">
                      [{formatKeyCodeLabel(keybinds.interact)}] (2 нажатия для сундука)
                    </strong>
                  </div>
                  <div className="flex items-center justify-between py-0.5">
                    <span className="text-[#94a3b8]">Меню «Строить» / Кровать:</span>
                    <strong className="text-[#93c5fd]">
                      [{formatKeyCodeLabel(keybinds.buildMenu)}] / [
                      {formatKeyCodeLabel(keybinds.buildBed)}] (-2🪵)
                    </strong>
                  </div>
                  <div className="flex items-center justify-between py-0.5">
                    <span className="text-[#94a3b8]">Сложить костёр (макс. 1):</span>
                    <strong className="text-[#fb923c]">
                      [{formatKeyCodeLabel(keybinds.campfire)}] (зажечь Огнём [
                      {formatKeyCodeLabel(keybinds.incendio)}])
                    </strong>
                  </div>
                  <div className="flex items-center justify-between py-0.5">
                    <span className="text-[#94a3b8]">Стена / Сломать по прицелу:</span>
                    <strong className="text-[#fde047]">
                      [{formatKeyCodeLabel(keybinds.wall)}] (-2🪵) / [
                      {formatKeyCodeLabel(keybinds.dismantleWall)}] (+1🪵)
                    </strong>
                  </div>
                  <div className="flex items-center justify-between py-0.5">
                    <span className="text-[#94a3b8]">Артефакты / Заклинания / Квесты:</span>
                    <strong className="text-[#38bdf8]">
                      [{formatKeyCodeLabel(keybinds.inventory)}] / [
                      {formatKeyCodeLabel(keybinds.spellsTab)}] / [
                      {formatKeyCodeLabel(keybinds.questsTab)}]
                    </strong>
                  </div>
                  <div className="flex items-center justify-between py-0.5">
                    <span className="text-[#94a3b8]">Пауза и Настройки (Звук / Управление):</span>
                    <strong className="text-[#fde047]">
                      [Esc] / [{formatKeyCodeLabel(keybinds.pause)}]
                    </strong>
                  </div>
                  <div className="flex items-center justify-between py-0.5">
                    <span className="text-[#94a3b8]">Зелье ОЗ / Зелье МП:</span>
                    <strong className="text-[#4ade80]">
                      [{formatKeyCodeLabel(keybinds.healPotion)}] / [
                      {formatKeyCodeLabel(keybinds.manaPotion)}]
                    </strong>
                  </div>
                  <div className="flex items-center justify-between py-0.5">
                    <span className="text-[#94a3b8]">Скрыть интерфейс по шагам:</span>
                    <strong className="text-[#fde047]">
                      [{formatKeyCodeLabel(keybinds.toggleHud)}] (5 нажатий)
                    </strong>
                  </div>
                  <div className="flex items-center justify-between py-0.5">
                    <span className="text-[#94a3b8]">Мини-радар (вкл / выкл для FPS):</span>
                    <strong className="text-[#38bdf8]">
                      [{formatKeyCodeLabel(keybinds.radar)}]
                    </strong>
                  </div>
                </div>

                <div className="text-[11px] text-center text-[#a39bb5] pt-1 border-t border-[#2a233d]">
                  Нажмите <strong>[ {formatKeyCodeLabel(keybinds.controlsHelp)} ]</strong> в любой момент, чтобы снова открыть подсказку · Клавиши и управление настраиваются в Паузе <strong>[Esc]</strong>
                </div>
              </div>
            </div>
          )}

          {/* =====================================================================
              MINIMAL BOTTOM SPELL DOCK + 5-STATE PROGRESSIVE [H] HIDE
              - Step 0: Full interface
              - Step 1: Hide top-right panel
              - Step 2: Also hide top-left panel
              - Step 3: Also hide bottom dock & [ . ] button
              - Step 4: Also hide rune contour canvas (keep crosshair SVG!)
             ===================================================================== */}
          {/* MOBILE TOUCH CONTROLS OVERLAY (Rendered ONLY when controlScheme === 'mobile') */}
          {controlScheme === 'mobile' && (
            <>
              {/* Compact Mobile HUD-Hide Toggle (Always accessible even at hudHideStep === 4 at low opacity) */}
              <button
                type="button"
                tabIndex={-1}
                data-testid="mobile-hud-visibility-toggle"
                aria-label={hudHideStep < 4 ? 'Скрыть интерфейс' : 'Вернуть интерфейс'}
                onPointerDown={(e) => {
                  e.stopPropagation();
                  e.preventDefault();
                  setHudHideStep((prev) => ((prev + 1) % 5) as 0 | 1 | 2 | 3 | 4);
                }}
                className={`fixed z-30 h-7 px-2 rounded-lg border border-[#3b3154] bg-[#14111f]/85 text-[10px] font-mono-num font-bold text-[#cbd5e1] pointer-events-auto touch-none select-none cursor-pointer transition-opacity whitespace-nowrap ${
                  hudHideStep < 2
                    ? 'top-2.5 left-2.5 sm:top-3 sm:left-[234px]'
                    : 'top-2.5 left-2.5 sm:top-3 sm:left-3'
                } ${hudHideStep === 4 ? 'opacity-45 hover:opacity-90' : 'opacity-90'}`}
              >
                {hudHideStep < 4 ? '👁️ Скрыть' : '👁️ Вернуть'}
              </button>

              {/* 1-Touch Rune Drawing Trigger anchored directly on the glowing 3D wand crystal tip */}
              {hudHideStep < 4 && (
                <button
                  type="button"
                  tabIndex={-1}
                  data-testid="mobile-wand-draw-btn"
                  aria-label="Рисовать руну одним нажатием и ведением"
                  onPointerDown={handleWandDrawPointerDown}
                  onPointerMove={handleWandDrawPointerMove}
                  onPointerUp={handleWandDrawPointerUp}
                  onPointerCancel={handleWandDrawPointerUp}
                  className={`fixed left-[61%] top-[44%] -translate-x-1/2 -translate-y-1/2 z-[25] w-11 h-11 rounded-full border-2 flex items-center justify-center text-lg pointer-events-auto touch-none select-none cursor-pointer transition-all ${
                    isTracingRune
                      ? 'bg-[#422006]/85 border-[#fde047] text-[#fde047] scale-110 shadow-[0_0_22px_rgba(250,204,21,0.85)] opacity-90'
                      : 'bg-[#09080d]/25 border-white/25 text-white/75 opacity-40 backdrop-blur-[2px]'
                  }`}
                >
                  ✍️
                </button>
              )}

              {/* Mobile Microphone Button anchored directly over the right hand fist gripping the wand */}
              <button
                type="button"
                tabIndex={-1}
                data-testid="mobile-voice-btn"
                aria-label="Голосовой режим"
                onPointerDown={(e) => {
                  e.stopPropagation();
                  e.preventDefault();
                  handleMobileVoiceToggle();
                }}
                className={`fixed left-[72%] bottom-[26%] -translate-x-1/2 z-[25] w-11 h-11 rounded-full border-2 active:scale-95 text-lg flex items-center justify-center pointer-events-auto touch-none select-none transition-all cursor-pointer ${
                  micListening
                    ? 'bg-[#dc2626]/90 border-[#f87171] text-white shadow-[0_0_18px_rgba(239,68,68,0.8)] animate-pulse opacity-90'
                    : 'bg-[#09080d]/25 border-white/25 text-white/75 opacity-40 backdrop-blur-[2px]'
                }`}
              >
                🎤
              </button>

              {/* Virtual Joystick placed higher above the bottom spell bar (136x136px base + 54x54px thumb knob) */}
              <div
                ref={joyBaseRef}
                data-testid="mobile-virtual-joystick"
                onPointerDown={handleJoystickPointerDown}
                onPointerMove={handleJoystickPointerMove}
                onPointerUp={handleJoystickPointerUp}
                onPointerCancel={handleJoystickPointerUp}
                className="fixed bottom-[78px] left-3 z-20 w-[136px] h-[136px] rounded-full border-2 border-[#38bdf8]/45 bg-[#0e0c16]/55 backdrop-blur-sm flex items-center justify-center pointer-events-auto touch-none select-none shadow-[0_0_24px_rgba(0,0,0,0.45)]"
              >
                <div className="absolute top-2 w-1.5 h-1.5 rounded-full bg-[#38bdf8]/45 pointer-events-none" />
                <div className="absolute bottom-2 w-1.5 h-1.5 rounded-full bg-[#38bdf8]/45 pointer-events-none" />
                <div className="absolute left-2 w-1.5 h-1.5 rounded-full bg-[#38bdf8]/45 pointer-events-none" />
                <div className="absolute right-2 w-1.5 h-1.5 rounded-full bg-[#38bdf8]/45 pointer-events-none" />
                <div
                  data-testid="mobile-joystick-knob"
                  className="w-[54px] h-[54px] rounded-full bg-gradient-to-br from-[#38bdf8]/90 to-[#1d4ed8]/90 border-2 border-[#bae6fd] shadow-[0_0_16px_rgba(56,189,248,0.6)] pointer-events-none"
                  style={{
                    transform: `translate(${joyKnobOffset.x}px, ${joyKnobOffset.y}px)`,
                  }}
                />
              </div>

              {/* Bottom-Right Cast Cluster: Dynamic [E] + 2 Side Spells (Домой & Рост) Above ⚡ КАСТ */}
              <div
                data-testid="mobile-action-cluster"
                onPointerDown={(e) => e.stopPropagation()}
                className="fixed bottom-2 right-2 z-20 flex flex-col items-end gap-1.5 pointer-events-auto touch-none select-none"
              >
                {(hud.nearbyInteractPrompt || hud.openChestPreview) && (
                  <button
                    type="button"
                    data-testid="mobile-interact-btn"
                    onPointerDown={(e) => {
                      e.stopPropagation();
                      e.preventDefault();
                      worldRef.current?.setMobileHoldInteract(true);
                      worldRef.current?.tryHarvestOrInteract();
                    }}
                    onPointerUp={(e) => {
                      e.stopPropagation();
                      worldRef.current?.setMobileHoldInteract(false);
                    }}
                    onPointerCancel={() => {
                      worldRef.current?.setMobileHoldInteract(false);
                    }}
                    onPointerLeave={() => {
                      worldRef.current?.setMobileHoldInteract(false);
                    }}
                    className="w-[48px] h-[48px] rounded-full border-2 border-[#4ade80] bg-[#16a34a]/90 active:scale-95 text-white font-bold text-xs flex flex-col items-center justify-center leading-tight shadow-[0_0_16px_rgba(34,197,94,0.6)] cursor-pointer"
                  >
                    <span className="text-sm leading-none">🖐️</span>
                    <span className="text-[9px]">E</span>
                  </button>
                )}

                {hudHideStep < 3 && (
                  <div
                    data-testid="mobile-cast-side-spells"
                    className="flex items-center gap-1"
                  >
                    {MOBILE_CAST_SIDE_SPELLS.map((spId) => {
                      const sp = SPELLS[spId];
                      const isSelected = selectedSpellId === spId;
                      const cd = hud.spellCooldowns?.[spId] || 0;
                      const maxCd = getSpellCooldownForLevel(
                        spId,
                        spellLevels[spId] || 1,
                        selectedDifficulty
                      );
                      const onCooldown = cd > 0.05;
                      const gesturePts = getActiveSpellGestureInfo(spId, hud.aimSurfaceTarget)
                        .templatePoints.map((p) => `${Math.round(p.x * 36)},${Math.round(p.y * 36)}`)
                        .join(' ');
                      return (
                        <button
                          key={sp.id}
                          type="button"
                          data-testid={`spell-dock-btn-${sp.id}`}
                          onPointerDown={(e) => {
                            e.stopPropagation();
                            e.preventDefault();
                            handleSelectSpell(sp.id);
                          }}
                          className={`relative overflow-hidden w-[44px] py-1 px-0.5 rounded-lg border flex flex-col items-center justify-center gap-0.5 transition-all cursor-pointer ${
                            isSelected
                              ? 'bg-[#261f3d]'
                              : 'bg-[#161321]/92 border-[#2a233d] hover:border-[#4c3d75]'
                          }`}
                          style={isSelected ? { borderColor: sp.color } : undefined}
                        >
                          {onCooldown && (
                            <div
                              className="absolute bottom-0 left-0 right-0 bg-[#09080d]/85 pointer-events-none transition-all duration-100"
                              style={{ height: `${Math.min(100, (cd / maxCd) * 100)}%` }}
                            />
                          )}
                          <SpellRuneGlyphSvg
                            spellId={sp.id}
                            color={sp.color}
                            svgPoints={gesturePts}
                            className="relative w-4 h-4 overflow-visible"
                          />
                          <span
                            className="relative text-[8.5px] font-bold leading-none whitespace-nowrap tracking-tighter"
                            style={{ color: sp.color }}
                          >
                            {sp.shortWord}
                          </span>
                          {onCooldown && (
                            <span className="absolute inset-0 flex items-center justify-center text-[10px] font-bold font-mono-num text-white hud-stroke">
                              {Math.ceil(cd)}с
                            </span>
                          )}
                        </button>
                      );
                    })}
                  </div>
                )}

                <div className="flex items-end gap-1.5">
                  <button
                    type="button"
                    data-testid="mobile-dash-btn"
                    onPointerDown={(e) => {
                      e.stopPropagation();
                      e.preventDefault();
                      worldRef.current?.triggerPlayerDash();
                    }}
                    className={`relative overflow-hidden w-[44px] h-[44px] rounded-full border-2 font-bold text-xs flex flex-col items-center justify-center leading-none active:scale-95 cursor-pointer ${
                      hud.dashCooldown > 0.05
                        ? 'border-[#475569] bg-[#161321]/90 text-[#94a3b8]'
                        : 'border-[#38bdf8] bg-[#0c2438]/92 text-[#e0f2fe] shadow-[0_0_14px_rgba(56,189,248,0.5)]'
                    }`}
                  >
                    <span className="text-base leading-none">💨</span>
                    {hud.dashCooldown > 0.05 && (
                      <span className="text-[9px] font-mono-num text-white hud-stroke">
                        {Math.ceil(hud.dashCooldown)}с
                      </span>
                    )}
                  </button>

                  <button
                    type="button"
                    data-testid="mobile-cast-btn"
                    onPointerDown={(e) => {
                      e.stopPropagation();
                      e.preventDefault();
                      handleMobileCastTap();
                    }}
                    className="w-[62px] h-[62px] rounded-full border-2 border-[#fde047] bg-gradient-to-br from-[#f59e0b] to-[#ea580c] active:scale-95 text-white font-extrabold flex flex-col items-center justify-center leading-tight shadow-[0_0_22px_rgba(245,158,11,0.6)] cursor-pointer"
                  >
                    <span className="text-lg leading-none">⚡</span>
                    <span className="text-[10px] tracking-tight">КАСТ</span>
                  </button>
                </div>
              </div>
            </>
          )}

          {/* Last Drawn Spell Readout (Bottom-Right, 3s, single replaceable line, zero backdrop-blur) */}
          {lastDrawnCastInfo && hudHideStep < 3 && (
            <div
              key={lastDrawnCastInfo.id}
              data-testid="hud-last-drawn-cast"
              className={`fixed z-20 pointer-events-none px-2.5 py-1 rounded-lg border text-xs font-mono-num font-bold whitespace-nowrap shadow-lg ${
                controlScheme === 'mobile' ? 'bottom-[190px] right-2' : 'bottom-3 right-3'
              }`}
              style={{
                backgroundColor: 'rgba(14, 12, 22, 0.92)',
                borderColor: lastDrawnCastInfo.color,
                color: '#f8fafc',
              }}
            >
              <span style={{ color: lastDrawnCastInfo.color }}>{lastDrawnCastInfo.spellName}</span>
              <span className="text-[#94a3b8]"> · </span>
              <span className="text-[#fde047]">{lastDrawnCastInfo.accuracy}%</span>
              <span className="text-[#94a3b8]"> · </span>
              <span className="text-white">{lastDrawnCastInfo.valueLabel}</span>
            </div>
          )}

          <div
            className={`fixed flex flex-col items-center gap-1.5 pointer-events-auto ${
              controlScheme === 'mobile'
                ? 'left-2 right-[88px] bottom-2 max-w-none px-0'
                : isNarrowViewport
                  ? 'left-1/2 -translate-x-1/2 bottom-3 w-auto max-w-[94vw] px-1'
                  : 'left-1/2 -translate-x-1/2 bottom-3 w-full max-w-[890px] px-4'
            }`}
          >
            {/* [H] Visibility Hint Badge (PC mode full controls; mobile uses dedicated top-left 👁️ button) */}
            {controlScheme !== 'mobile' && (
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  tabIndex={-1}
                  data-testid="hud-visibility-toggle"
                  onClick={(e) => {
                    e.currentTarget.blur();
                    setHudHideStep((prev) => ((prev + 1) % 5) as 0 | 1 | 2 | 3 | 4);
                  }}
                  className="px-3 py-1 rounded-lg border border-[#3b3154] bg-[#14111f]/90 hover:bg-[#231e36] text-[11px] font-mono-num text-[#cbd5e1] transition-colors cursor-pointer"
                >
                  {hudHideStep < 4
                    ? `[${formatKeyCodeLabel(keybinds.toggleHud)}] Скрыть интерфейс`
                    : `[${formatKeyCodeLabel(keybinds.toggleHud)}] Вернуть интерфейс`}
                </button>

                {hudHideStep < 3 && (
                  <button
                    type="button"
                    tabIndex={-1}
                    data-testid="controls-help-toggle-btn"
                    onClick={(e) => {
                      e.currentTarget.blur();
                      setShowControlsHelp((prev) => !prev);
                    }}
                    className="px-2.5 py-1 rounded-lg border border-[#3b3154] bg-[#14111f]/90 hover:bg-[#231e36] text-[11px] font-mono-num text-[#fde047] transition-colors cursor-pointer"
                  >
                    [ {formatKeyCodeLabel(keybinds.controlsHelp)} ] Подсказка кнопок
                  </button>
                )}
              </div>
            )}

            {hudHideStep < 3 && (
              <SpellDockGrid
                selectedSpellId={selectedSpellId}
                spellLevels={spellLevels}
                aimSurfaceTarget={hud.aimSurfaceTarget}
                spellCooldowns={hud.spellCooldowns}
                onSelectSpell={handleSelectSpell}
                compactMobile={controlScheme === 'mobile' || isNarrowViewport}
                spellOrder={SPELL_ORDER}
                isMobileTouch={controlScheme === 'mobile'}
                keybinds={keybinds}
                difficultyTier={selectedDifficulty}
              />
            )}
          </div>
        </div>
      )}

      {/* =====================================================================
          3. GRIMOIRE / SETTINGS MODAL
         ===================================================================== */}
      {grimoireOpen && (
        <GrimoireModal
          activeTab={grimoireTab}
          onSelectTab={setGrimoireTab}
          onClose={() => {
            setGrimoireOpen(false);
            if (gameState === 'playing') {
              exitOverlaySimulationState();
            }
          }}
          playerLevel={playerLevel}
          playerXp={playerXp}
          nextLevelXp={nextLevelXp}
          gestureMasteryLevel={gestureMasteryLevel}
          selectedSpellId={selectedSpellId}
          onSelectSpell={handleSelectSpell}
          spellLevels={spellLevels}
          onUpgradeSpell={handleUpgradeSpell}
          reagentInventory={reagentInventory}
          onDropReagent={(reagentId) => {
            const ok = worldRef.current?.dropReagentToGround(reagentId, 1);
            if (ok) {
              const label = REAGENT_CATALOG[reagentId]?.name ?? reagentId;
              showToast(`📦 Выброшено на пол: ${label}`);
            }
          }}
          ownedEquipment={ownedEquipment}
          equippedStaffId={equippedStaffId}
          onCraftOrEquip={handleCraftOrEquip}
          ownedArtifacts={ownedArtifacts}
          equippedArtifacts={equippedArtifacts}
          onCraftOrEquipArtifact={handleCraftOrEquipArtifact}
          onSalvageArtifact={handleSalvageArtifact}
          quests={quests}
          onClaimQuest={handleClaimQuest}
          tamedPet={hud.tamedPet}
          onSelectTamedPet={handleSelectTamedPet}
          onUpgradeTamedPet={handleUpgradeTamedPet}
          campfireStatus={hud.campfireStatus}
          campfireWallsCount={hud.campfireWallsCount || 0}
          campfireSheltered={Boolean(hud.campfireSheltered)}
          builtWallsCount={hud.builtWallsCount || 0}
          activeFoodBuff={hud.activeFoodBuff}
          activeBatFoodBuff={hud.activeBatFoodBuff}
          craftedPotions={craftedPotions}
          cookedFoods={cookedFoods}
          cookedBatFoods={cookedBatFoods}
          onPlaceCampfire={handlePlaceCampfire}
          onPlaceWall={handlePlaceWall}
          onDismantleWall={handleDismantleWall}
          onCraftAtCampfire={handleCraftAtCampfire}
          onUsePotion={handleUsePotion}
          onEatFood={handleEatFood}
          onEatBatFood={handleEatBatFood}
          onPracticeGestureComplete={(acc, complete, xpMultiplier = 1) => {
            const mult = Math.max(1, Math.round(xpMultiplier ?? 1));
            const earnedXp = calculatePracticeGestureXp(acc) * mult;
            if (earnedXp > 0) {
              grantXp(earnedXp);
              if (complete || acc >= 75) {
                setGestureMasteryLevel((lvl) => Math.min(10, lvl + 1));
              }
              audioEngine.playPickupChime();
            }
          }}
          pvpConnected={pvpConnected}
          pvpRoom={pvpRoom}
          pvpPlayerName={pvpPlayerName}
          labyrinthMultiplayerMode={labyrinthMultiplayerMode}
          onSelectLabyrinthMultiplayerMode={handleSelectLabyrinthMultiplayerMode}
          remotePlayers={remotePlayers}
          onJoinPvpRoom={(room, name) => {
            const parsed = parseTwoDigitRoomCode(room);
            if (!parsed) {
              showToast('Введите 2 цифры кода комнаты (10–99)');
              return;
            }
            setPvpRoom(parsed);
            setPvpPlayerName(name);
            connectMultiplayerRoom(parsed, name);
          }}
          onResetPvpDuel={() => {
            roomSessionRef.current?.sendDuelReset();
          }}
        />
      )}

      {/* =====================================================================
          4. COMPACT STEP-BY-STEP PAUSE & SETTINGS MODAL ('paused')
         ===================================================================== */}
      {gameState === 'paused' && !grimoireOpen && !accountModalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Настройки и Пауза"
          className="fixed inset-0 z-40 flex items-center justify-center p-4 pointer-events-auto"
          style={{ backgroundColor: 'rgba(9, 8, 13, 0.84)' }}
        >
          <div
            className={`w-full ${
              pauseSubmenu === 'controls' ? 'max-w-md' : 'max-w-sm'
            } max-h-[88dvh] overflow-y-auto bg-[#14111f] border border-[#3b3154] rounded-xl p-5 space-y-2.5 text-center shadow-2xl`}
          >
            <h2 className="font-display text-xl font-bold text-[#fde047] pb-1">
              {pauseSubmenu === 'main'
                ? !shouldPauseSimulationOnOverlay({
                    isCoopRoomActive: Boolean(pvpRoom),
                    labyrinthMultiplayerMode,
                  })
                  ? '⚙️ Меню (Кооп — без паузы)'
                  : 'Настройки и Пауза'
                : pauseSubmenu === 'sound'
                ? '🔊 Звук'
                : pauseSubmenu === 'graphics'
                ? '🖥️ Графика'
                : pauseSubmenu === 'controls'
                ? '🎮 Управление'
                : '🌐 Кооп и Режим'}
            </h2>

            {pauseSubmenu === 'main' &&
              !shouldPauseSimulationOnOverlay({
                isCoopRoomActive: Boolean(pvpRoom),
                labyrinthMultiplayerMode,
              }) && (
                <div
                  data-testid="coop-nopause-notice"
                  className="px-3 py-2 rounded-lg bg-[#271b0c] border border-[#f59e0b]/60 text-[11px] text-[#fde68a] leading-snug text-left"
                >
                  🌐 Кооператив: мир <span className="font-bold text-white">не ставится на паузу</span>! Чтобы передохнуть, телепортируйтесь к костру [F] или выйдите в меню — прогресс хоста сохраняется автоматически.
                </div>
              )}

            {pauseSubmenu === 'main' ? (
              <div className="flex flex-col gap-2">
                <button
                  type="button"
                  onClick={handleTogglePause}
                  className="w-full py-2.5 text-sm font-bold bg-[#f59e0b] hover:bg-[#fbbf24] text-[#09080d] rounded-lg transition-colors cursor-pointer"
                >
                  ▶ Продолжить [Esc]
                </button>
                <button
                  type="button"
                  data-testid="pause-menu-sound-btn"
                  onClick={() => setPauseSubmenu('sound')}
                  className="w-full py-2 px-3 text-xs font-semibold bg-[#1b1729] hover:bg-[#251f38] border border-[#2a233d] text-[#e2d9f3] rounded-lg flex items-center justify-between transition-colors cursor-pointer"
                >
                  <span>🔊 Звук ({muted ? 'ВЫКЛ' : `${masterVolume}%`})</span>
                  <span>→</span>
                </button>
                <button
                  type="button"
                  data-testid="pause-menu-graphics-btn"
                  onClick={() => setPauseSubmenu('graphics')}
                  className="w-full py-2 px-3 text-xs font-semibold bg-[#1b1729] hover:bg-[#251f38] border border-[#2a233d] text-[#e2d9f3] rounded-lg flex items-center justify-between transition-colors cursor-pointer"
                >
                  <span>
                    🖥️ Графика (
                    {graphicsQuality === 'high'
                      ? 'Высокая'
                      : graphicsQuality === 'medium'
                      ? 'Средняя'
                      : 'Мин.'}
                    )
                  </span>
                  <span>→</span>
                </button>
                <button
                  type="button"
                  data-testid="pause-menu-controls-btn"
                  onClick={() => setPauseSubmenu('controls')}
                  className="w-full py-2 px-3 text-xs font-semibold bg-[#1b1729] hover:bg-[#251f38] border border-[#2a233d] text-[#e2d9f3] rounded-lg flex items-center justify-between transition-colors cursor-pointer"
                >
                  <span>🎮 Управление</span>
                  <span>→</span>
                </button>
                <button
                  type="button"
                  data-testid="pause-menu-coop-btn"
                  onClick={() => setPauseSubmenu('coop')}
                  className="w-full py-2 px-3 text-xs font-semibold bg-[#1b1729] hover:bg-[#251f38] border border-[#2a233d] text-[#e2d9f3] rounded-lg flex items-center justify-between transition-colors cursor-pointer"
                >
                  <span>🌐 Кооп и Режим</span>
                  <span>→</span>
                </button>
                <button
                  type="button"
                  data-testid="pause-account-btn"
                  onClick={() => setAccountModalOpen(true)}
                  className="w-full py-2 px-3 text-xs font-bold bg-[#251f38] hover:bg-[#332a4d] border border-[#a855f7] text-[#e9d5ff] rounded-lg transition-colors cursor-pointer"
                >
                  👤 Персонаж и Уровни
                </button>
                <button
                  type="button"
                  data-testid="pause-fullscreen-btn"
                  onClick={toggleFullscreen}
                  className={`w-full py-2 px-3 text-xs font-bold rounded-lg border transition-colors cursor-pointer ${
                    isFullscreen
                      ? 'bg-[#132a1f] border-[#22c55e] text-[#bbf7d0] hover:bg-[#173628]'
                      : 'bg-[#132638] border-[#38bdf8] text-[#bae6fd] hover:bg-[#1a344c]'
                  }`}
                >
                  {isFullscreen
                    ? '⛶ Полный экран [F11]: ВКЛ'
                    : '⛶ Полный экран [F11]'}
                </button>
                <div className="grid grid-cols-2 gap-2 pt-0.5">
                  <button
                    type="button"
                    onClick={handleRestartGame}
                    className="py-2 text-xs font-semibold bg-[#231e36] hover:bg-[#312a4a] text-white rounded-lg transition-colors cursor-pointer"
                  >
                    🔄 Заново
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      persistHostCoopSnapshot(true);
                      setPauseSubmenu('main');
                      worldRef.current?.setCoopLiveOverlayOpen(false);
                      worldRef.current?.setMode('title');
                      setGameState('title');
                    }}
                    className="py-2 text-xs font-semibold bg-[#181524] hover:bg-[#231e36] text-[#cbd5e1] rounded-lg transition-colors cursor-pointer"
                  >
                    {pvpRoom && isRoomHost && labyrinthMultiplayerMode === 'shared'
                      ? '💾 Сохранить и выйти'
                      : '🏠 В меню'}
                  </button>
                </div>
              </div>
            ) : (
              <div className="space-y-3">
                {pauseSubmenu === 'sound' && (
                  <div
                    data-testid="pause-sound-settings"
                    className="p-3.5 rounded-xl bg-[#1b1729] border border-[#2a233d] space-y-3"
                  >
                    <button
                      type="button"
                      data-testid="pause-mute-toggle-btn"
                      onClick={() => {
                        setMuted((prev) => {
                          const next = !prev;
                          audioEngine.setMuted(next);
                          return next;
                        });
                      }}
                      className={`w-full py-2 px-3 rounded-lg border text-xs font-bold transition-colors cursor-pointer ${
                        muted
                          ? 'bg-[#3b151c] border-[#ef4444] text-[#fecaca]'
                          : 'bg-[#132a1f] border-[#22c55e] text-[#bbf7d0]'
                      }`}
                    >
                      {muted ? '🔇 Мут: ВКЛ' : '🔊 Звук: ВКЛ'}
                    </button>
                    <div className="flex items-center gap-3">
                      <input
                        type="range"
                        min={0}
                        max={100}
                        value={muted ? 0 : masterVolume}
                        data-testid="pause-volume-slider"
                        onChange={(e) => {
                          const val = Number(e.target.value);
                          setMasterVolume(val);
                          if (val > 0 && muted) {
                            setMuted(false);
                            audioEngine.setMuted(false);
                          }
                          audioEngine.setMasterVolume(val / 100);
                        }}
                        className="w-full accent-[#f59e0b] cursor-pointer"
                      />
                      <span className="text-xs font-mono-num font-bold text-[#fde047] w-11 text-right">
                        {muted ? '0%' : `${masterVolume}%`}
                      </span>
                    </div>
                  </div>
                )}

                {pauseSubmenu === 'graphics' && (
                  <div
                    data-testid="pause-graphics-settings"
                    className="p-3 rounded-xl bg-[#1b1729] border border-[#2a233d] grid grid-cols-1 gap-2"
                  >
                    <button
                      type="button"
                      data-testid="graphics-standard-btn"
                      onClick={() => {
                        setGraphicsQuality('high');
                        worldRef.current?.setGraphicsQuality('high');
                      }}
                      className={`py-2.5 px-3 rounded-lg border text-xs font-bold transition-colors cursor-pointer ${
                        graphicsQuality === 'high'
                          ? 'bg-[#1e293b] border-[#38bdf8] text-[#bae6fd]'
                          : 'bg-[#12101b] border-[#2a233d] text-[#94a3b8] hover:text-white'
                      }`}
                    >
                      ✨ Высокая
                    </button>
                    <button
                      type="button"
                      data-testid="graphics-simplified-btn"
                      onClick={() => {
                        setGraphicsQuality('medium');
                        worldRef.current?.setGraphicsQuality('medium');
                      }}
                      className={`py-2.5 px-3 rounded-lg border text-xs font-bold transition-colors cursor-pointer ${
                        graphicsQuality === 'medium'
                          ? 'bg-[#2a1f10] border-[#f59e0b] text-[#fde047]'
                          : 'bg-[#12101b] border-[#2a233d] text-[#94a3b8] hover:text-white'
                      }`}
                    >
                      ⚡ Средняя (FPS+)
                    </button>
                    <button
                      type="button"
                      data-testid="graphics-ultralow-btn"
                      onClick={() => {
                        setGraphicsQuality('ultralow');
                        worldRef.current?.setGraphicsQuality('ultralow');
                      }}
                      className={`py-2.5 px-3 rounded-lg border text-xs font-bold transition-colors cursor-pointer ${
                        graphicsQuality === 'ultralow'
                          ? 'bg-[#132a1f] border-[#22c55e] text-[#bbf7d0]'
                          : 'bg-[#12101b] border-[#2a233d] text-[#94a3b8] hover:text-white'
                      }`}
                    >
                      🚀 Мин. (Макс FPS)
                    </button>
                  </div>
                )}

                {pauseSubmenu === 'controls' && (
                  <div
                    data-testid="pause-control-scheme-settings"
                    className="space-y-2.5 text-left"
                  >
                    {/* Control Scheme Buttons: PC (Alt-Aim) & Android / Phone (Touch) */}
                    <div className="p-2.5 rounded-xl bg-[#1b1729] border border-[#2a233d] grid grid-cols-1 gap-1.5">
                      <button
                        type="button"
                        data-testid="control-scheme-alt-aim-btn"
                        onClick={() => handleSelectControlScheme('alt_aim')}
                        className={`py-2.5 px-3 rounded-lg border text-xs font-bold transition-colors cursor-pointer text-left flex items-center justify-between ${
                          controlScheme === 'alt_aim'
                            ? 'bg-[#132a1f] border-[#22c55e] text-[#bbf7d0]'
                            : 'bg-[#12101b] border-[#2a233d] text-[#94a3b8] hover:text-white'
                        }`}
                      >
                        <span>💻 Компьютер (Мышь + Клавиатура)</span>
                        {controlScheme === 'alt_aim' && (
                          <span className="text-[10px] text-[#4ade80]">АКТИВНО</span>
                        )}
                      </button>
                      <button
                        type="button"
                        data-testid="control-scheme-mobile-btn"
                        onClick={() => handleSelectControlScheme('mobile')}
                        className={`py-2.5 px-3 rounded-lg border text-xs font-bold transition-colors cursor-pointer text-left flex items-center justify-between ${
                          controlScheme === 'mobile'
                            ? 'bg-[#132638] border-[#38bdf8] text-[#bae6fd]'
                            : 'bg-[#12101b] border-[#2a233d] text-[#94a3b8] hover:text-white'
                        }`}
                      >
                        <span>📱 Андроид / Телефон (Сенсор)</span>
                        {controlScheme === 'mobile' && (
                          <span className="text-[10px] text-[#38bdf8]">АКТИВНО</span>
                        )}
                      </button>
                    </div>

                    {/* Compact Test Options for Alt-Aim */}
                    {controlScheme === 'alt_aim' && (
                      <div
                        data-testid="alt-aim-options-panel"
                        className="p-2.5 rounded-xl bg-[#161c22] border border-[#22c55e]/40 space-y-2 text-[11px]"
                      >
                        <div className="font-bold text-[#4ade80] flex items-center justify-between">
                          <span>🎯 Настройки Alt-Aim</span>
                          <span className="text-[10px] text-[#94a3b8] font-normal">
                            ПКМ + клавиша = прицел
                          </span>
                        </div>
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-[#cbd5e1] shrink-0">Клавиша:</span>
                          <div className="grid grid-cols-2 gap-1 flex-1">
                            <button
                              type="button"
                              data-testid="alt-aim-mod-alt"
                              onClick={() => updateAltAimOpts({ modifierKey: 'alt' })}
                              className={`py-1 px-2 rounded border font-bold cursor-pointer ${
                                altAimOpts.modifierKey === 'alt'
                                  ? 'bg-[#132a1f] border-[#22c55e] text-[#bbf7d0]'
                                  : 'bg-[#12101b] border-[#2a233d] text-[#94a3b8]'
                              }`}
                            >
                              Alt (Option)
                            </button>
                            <button
                              type="button"
                              data-testid="alt-aim-mod-shift"
                              onClick={() => updateAltAimOpts({ modifierKey: 'shift' })}
                              className={`py-1 px-2 rounded border font-bold cursor-pointer ${
                                altAimOpts.modifierKey === 'shift'
                                  ? 'bg-[#132a1f] border-[#22c55e] text-[#bbf7d0]'
                                  : 'bg-[#12101b] border-[#2a233d] text-[#94a3b8]'
                              }`}
                            >
                              Shift
                            </button>
                          </div>
                        </div>
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-[#cbd5e1] shrink-0">ЛКМ:</span>
                          <div className="grid grid-cols-1 gap-1 flex-1">
                            <button
                              type="button"
                              data-testid="alt-aim-lmb-cast"
                              onClick={() => updateAltAimOpts({ lmbQuickCast: true })}
                              className={`py-1 px-2 rounded border font-bold text-left cursor-pointer ${
                                altAimOpts.lmbQuickCast
                                  ? 'bg-[#132a1f] border-[#22c55e] text-[#bbf7d0]'
                                  : 'bg-[#12101b] border-[#2a233d] text-[#94a3b8]'
                              }`}
                            >
                              ЛКМ = Каст 20%
                            </button>
                            <button
                              type="button"
                              data-testid="alt-aim-lmb-look"
                              onClick={() => updateAltAimOpts({ lmbQuickCast: false })}
                              className={`py-1 px-2 rounded border font-bold text-left cursor-pointer ${
                                !altAimOpts.lmbQuickCast
                                  ? 'bg-[#132a1f] border-[#22c55e] text-[#bbf7d0]'
                                  : 'bg-[#12101b] border-[#2a233d] text-[#94a3b8]'
                              }`}
                            >
                              ЛКМ = Только обзор (каст на Пробел)
                            </button>
                          </div>
                        </div>
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-[#cbd5e1] shrink-0">Чувств.:</span>
                          <div className="grid grid-cols-3 gap-1 flex-1">
                            {([0.7, 1.0, 1.4] as const).map((s) => (
                              <button
                                key={s}
                                type="button"
                                data-testid={`alt-aim-sens-${s}`}
                                onClick={() => updateAltAimOpts({ sensitivity: s })}
                                className={`py-1 px-1.5 rounded border font-mono-num font-bold cursor-pointer ${
                                  altAimOpts.sensitivity === s
                                    ? 'bg-[#132a1f] border-[#22c55e] text-[#bbf7d0]'
                                    : 'bg-[#12101b] border-[#2a233d] text-[#94a3b8]'
                                }`}
                              >
                                {s.toFixed(1)}x
                              </button>
                            ))}
                          </div>
                        </div>
                      </div>
                    )}

                    {/* Custom Physical Keybinds Panel (Layout-Independent e.code) */}
                    {controlScheme !== 'mobile' && (
                      <div
                        data-testid="keybinds-settings-panel"
                        className="p-2.5 rounded-xl bg-[#1b1729] border border-[#2a233d] space-y-2"
                      >
                        <div className="flex items-center justify-between gap-1.5 flex-wrap">
                          <span className="text-[11px] font-bold text-[#fde047]">
                            ⌨️ Клавиши (RU/EN)
                          </span>
                          <div className="flex items-center gap-1">
                            <button
                              type="button"
                              data-testid="keybind-preset-win-btn"
                              onClick={() => applyKeybindPreset('win')}
                              className={`px-2 py-0.5 rounded border text-[10px] font-bold cursor-pointer ${
                                keybindPreset === 'win'
                                  ? 'bg-[#1e293b] border-[#38bdf8] text-[#bae6fd]'
                                  : 'bg-[#12101b] border-[#2a233d] text-[#94a3b8] hover:text-white'
                              }`}
                            >
                              Windows
                            </button>
                            <button
                              type="button"
                              data-testid="keybind-preset-mac-btn"
                              onClick={() => applyKeybindPreset('mac')}
                              className={`px-2 py-0.5 rounded border text-[10px] font-bold cursor-pointer ${
                                keybindPreset === 'mac'
                                  ? 'bg-[#1e293b] border-[#38bdf8] text-[#bae6fd]'
                                  : 'bg-[#12101b] border-[#2a233d] text-[#94a3b8] hover:text-white'
                              }`}
                            >
                              macOS
                            </button>
                            <button
                              type="button"
                              data-testid="keybind-reset-btn"
                              onClick={() => applyKeybindPreset(isMacPlatform ? 'mac' : 'win')}
                              className="px-2 py-0.5 rounded border border-[#f59e0b]/60 bg-[#2a1f10] hover:bg-[#3b2b16] text-[10px] font-bold text-[#fde047] cursor-pointer"
                            >
                              Сбросить
                            </button>
                          </div>
                        </div>

                        {(keybindPreset === 'mac' || isMacPlatform) && (
                          <div
                            data-testid="macos-pause-tip"
                            className="text-[10px] text-[#bae6fd] bg-[#0f1c2b] border border-[#38bdf8]/40 rounded-lg px-2 py-1"
                          >
                            На macOS используйте [{formatKeyCodeLabel(keybinds.pause)}] для паузы без выхода из полного экрана
                          </div>
                        )}

                        <div className="max-h-44 overflow-y-auto pr-1 space-y-1">
                          {KEYBIND_ACTION_META.map((item) => {
                            const isListening = listeningKeybindAction === item.id;
                            return (
                              <div
                                key={item.id}
                                className="flex items-center justify-between gap-2 px-2 py-1 rounded-lg bg-[#12101b] border border-[#2a233d]/80 text-[11px]"
                              >
                                <span className="text-[#e2d9f3] truncate">{item.label}</span>
                                <button
                                  type="button"
                                  data-testid={`keybind-btn-${item.id}`}
                                  onClick={() =>
                                    setListeningKeybindAction((prev) =>
                                      prev === item.id ? null : item.id
                                    )
                                  }
                                  className={`px-2 py-0.5 rounded border font-mono-num text-[10px] font-bold shrink-0 cursor-pointer transition-colors ${
                                    isListening
                                      ? 'bg-[#f59e0b] border-[#fde047] text-[#09080d] animate-pulse'
                                      : 'bg-[#231e36] hover:bg-[#312a4a] border-[#3b3154] text-[#fde047]'
                                  }`}
                                >
                                  {isListening
                                    ? 'Нажмите клавишу...'
                                    : formatKeyCodeLabel(keybinds[item.id])}
                                </button>
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    )}
                  </div>
                )}

                {pauseSubmenu === 'coop' && (
                  <div
                    data-testid="pause-coop-settings"
                    className="p-3.5 rounded-xl bg-[#1b1729] border border-[#2a233d] space-y-2.5 text-left"
                  >
                    <div className="flex items-center justify-between text-xs font-mono-num text-[#4ade80] font-bold">
                      <span>{pvpRoom ? `Код комнаты: ${pvpRoom}` : 'Одиночная игра'}</span>
                      <span>Игроков: {remotePlayers.length + 1}</span>
                    </div>
                    <button
                      type="button"
                      data-testid="pause-coop-mode-toggle-btn"
                      onClick={() => {
                        const nextMode: LabyrinthMultiplayerMode =
                          labyrinthMultiplayerMode === 'shared' ? 'parallel' : 'shared';
                        handleSelectLabyrinthMultiplayerMode(nextMode);
                      }}
                      className={`w-full px-3 py-2.5 rounded-lg border text-xs font-mono-num flex items-center justify-between transition-colors cursor-pointer ${
                        labyrinthMultiplayerMode === 'shared'
                          ? 'bg-[#132a1f] border-[#22c55e] text-[#bbf7d0]'
                          : 'bg-[#1f1633] border-[#a855f7] text-[#e9d5ff]'
                      }`}
                    >
                      <span className="font-bold">
                        {labyrinthMultiplayerMode === 'shared'
                          ? '🤝 Общие враги'
                          : '🌀 Свои миры'}
                      </span>
                      <span className="text-[11px] opacity-90">⇄</span>
                    </button>
                  </div>
                )}

                <button
                  type="button"
                  data-testid="pause-submenu-back-btn"
                  onClick={() => setPauseSubmenu('main')}
                  className="w-full py-2.5 text-xs font-bold bg-[#231e36] hover:bg-[#312a4a] text-[#fde047] rounded-lg transition-colors cursor-pointer"
                >
                  ← Назад
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {/* =====================================================================
          5. GAME OVER / LABYRINTH VICTORY MODAL ('gameover')
         ===================================================================== */}
      {gameState === 'gameover' && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Итоги Сражения"
          className="fixed inset-0 z-40 flex items-center justify-center p-4 pointer-events-auto"
          style={{ backgroundColor: 'rgba(9, 8, 13, 0.86)' }}
        >
          <div className="w-full max-w-md bg-[#14111f] border border-[#3b3154] rounded-xl p-6 space-y-5 text-center shadow-2xl">
            <h2
              className={`font-display text-2xl font-bold ${
                endStats?.victory ? 'text-[#22c55e]' : 'text-[#ef4444]'
              }`}
            >
              {endStats?.victory
                ? 'Все 5 Уровней Лабиринта Пройдены!'
                : 'Магический Щит Пробит'}
            </h2>

            {endStats?.victory &&
              (selectedDifficulty === 0 ? (
                <div
                  data-testid="victory-kids-note"
                  className="p-3 rounded-lg bg-[#0d241b] border border-[#22c55e] text-xs text-[#bbf7d0]"
                >
                  🎉 <strong>Победа в Детском режиме!</strong> Пройдите Обычную сложность, чтобы открыть Кошмар II.
                </div>
              ) : (
                <div className="p-3 rounded-lg bg-[#291016] border border-[#ef4444] text-xs text-[#fecaca]">
                  🔥 <strong>Открыта Сложность II: «КОШМАР» (Diablo Nightmare)!</strong> Теперь на вашем аккаунте доступна повышенная сложность, где все мобы сильнее 5-го уровня, быстрее бегают и стремительнее метают снаряды!
                </div>
              ))}

            <div className="grid grid-cols-3 gap-3 text-center font-mono-num">
              <div className="p-3 rounded-lg bg-[#1b1729] border border-[#2a233d]">
                <div className="text-[10px] uppercase text-[#a39bb5]">СЧЕТ</div>
                <div className="text-base font-bold text-[#fde047] mt-0.5">
                  {endStats?.score ?? hud.score}
                </div>
              </div>
              <div className="p-3 rounded-lg bg-[#1b1729] border border-[#2a233d]">
                <div className="text-[10px] uppercase text-[#a39bb5]">ЭТАП</div>
                <div className="text-base font-bold text-[#38bdf8] mt-0.5">
                  {hud.mapMode === 'labyrinth'
                    ? `${hud.labyrinthStage}/5`
                    : `Волна ${endStats?.wave ?? hud.wave}`}
                </div>
              </div>
              <div className="p-3 rounded-lg bg-[#1b1729] border border-[#2a233d]">
                <div className="text-[10px] uppercase text-[#a39bb5]">ПОБЕЖДЕНО</div>
                <div className="text-base font-bold text-[#22c55e] mt-0.5">
                  {endStats?.enemiesDefeated ?? 0}
                </div>
              </div>
            </div>

            <div className="flex flex-col gap-2.5">
              {endStats?.victory ? (
                <>
                  {highestUnlockedDifficulty >= 2 && selectedDifficulty !== 0 && (
                    <button
                      type="button"
                      data-testid="victory-start-nightmare-btn"
                      onClick={() => {
                        stateRef.current.selectedDifficulty = 2;
                        setSelectedDifficulty(2);
                        worldRef.current?.setDifficultyTier(2);
                        handleStartGameWithMode('labyrinth', labyrinthMultiplayerMode, 1);
                      }}
                      className="w-full py-3.5 text-sm font-bold uppercase tracking-wider bg-[#dc2626] hover:bg-[#ef4444] text-white rounded-lg transition-colors cursor-pointer shadow-lg"
                    >
                      🔥 Начать Сложность II: Кошмар (Этап 1)
                    </button>
                  )}
                  <button
                    type="button"
                    data-start="true"
                    onClick={handleRestartGame}
                    className="w-full py-3.5 text-sm font-bold uppercase tracking-wider bg-[#f59e0b] hover:bg-[#fbbf24] text-[#09080d] rounded-lg transition-colors cursor-pointer"
                  >
                    Сыграть Снова
                  </button>
                </>
              ) : (
                <>
                  <button
                    type="button"
                    data-start="true"
                    data-testid="death-respawn-checkpoint-btn"
                    onClick={handleRespawnCheckpoint}
                    className="w-full py-3 px-3 text-sm font-bold bg-[#16a34a] hover:bg-[#22c55e] text-white rounded-lg transition-colors cursor-pointer shadow-lg flex flex-col items-center gap-0.5"
                  >
                    <span>
                      {hud.hasBed
                        ? '🛏️ Воскреснуть у кровати (80% ОЗ/МП)'
                        : hud.hasCampfire
                        ? '🔥 Воскреснуть у костра (40% ОЗ/МП)'
                        : '📍 Воскреснуть в начале карты (40% ОЗ/МП)'}
                    </span>
                    <span className="text-[11px] font-medium text-[#dcfce7]/95">
                      {selectedDifficulty === 0
                        ? '(без дебаффа)'
                        : '−30% скорости на 2 мин (сон снимает за 30с)'}
                    </span>
                  </button>
                  <button
                    type="button"
                    data-testid="death-restart-stage-btn"
                    onClick={handleFullStageRestart}
                    className="w-full py-3 px-3 text-sm font-bold bg-[#f59e0b] hover:bg-[#fbbf24] text-[#09080d] rounded-lg transition-colors cursor-pointer"
                  >
                    🔄 Начать карту сначала (100% ОЗ/МП · без дебаффа)
                  </button>
                </>
              )}
              <button
                type="button"
                onClick={() =>
                  handleStartGameWithMode(hud.mapMode === 'labyrinth' ? 'arena' : 'labyrinth')
                }
                className="w-full py-2.5 text-xs font-semibold bg-[#231e36] hover:bg-[#312a4a] text-[#fde047] rounded-lg transition-colors cursor-pointer"
              >
                {hud.mapMode === 'labyrinth'
                  ? 'На Полигон / PvP Арену'
                  : 'В Лабиринт (5 Уровней)'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* =====================================================================
          6. ACCOUNT, MULTI-CHARACTER, STAGES (1..5) & DIABLO DIFFICULTY MODAL
         ===================================================================== */}
      {accountModalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Аккаунт и Персонажи"
          data-testid="account-characters-modal"
          className="fixed inset-0 z-50 flex items-center justify-center p-4 pointer-events-auto"
          style={{ backgroundColor: 'rgba(9, 8, 13, 0.88)' }}
        >
          <div className="w-full max-w-2xl max-h-[90vh] overflow-y-auto bg-[#14111f] border border-[#4c3d75] rounded-2xl p-6 space-y-5 shadow-2xl text-[#e2d9f3]">
            <div className="flex items-center justify-between border-b border-[#2a233d] pb-3">
              <div>
                <h2 className="font-display text-xl font-bold text-[#fde047]">
                  👤 Аккаунт, Персонажи и Сложность (Diablo)
                </h2>
                <p className="text-xs text-[#a39bb5]">
                  Сохраняйте прокачку, создавайте или удаляйте персонажей в любой момент и заходите сразу на открытые уровни (1–5)
                </p>
              </div>
              <button
                type="button"
                data-testid="close-account-modal-btn"
                onClick={() => {
                  setAccountModalOpen(false);
                  if (gameState === 'playing') {
                    worldRef.current?.setMode('playing');
                  }
                }}
                className="px-3 py-1.5 rounded-lg bg-[#231e36] hover:bg-[#312a4a] text-xs font-bold text-white cursor-pointer"
              >
                Закрыть ✕
              </button>
            </div>

            {/* Local Profile Persistence Section */}
            <div className="p-4 rounded-xl bg-[#1b1729] border border-[#3b3154] flex flex-wrap items-center justify-between gap-3">
              <div className="space-y-1">
                <div className="text-sm font-bold text-white">
                  💾 Локальное сохранение профилей
                </div>
                <div className="text-xs text-[#a39bb5]">
                  Прогресс привязан к имени/коду персонажа и сохраняется автоматически в вашем браузере.
                </div>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={handleManualSaveCharacter}
                  className="px-3 py-2 rounded-lg bg-[#132a1f] hover:bg-[#1a3a2b] border border-[#22c55e] text-xs font-bold text-[#bbf7d0] cursor-pointer"
                >
                  💾 Сохранить прокачку
                </button>
                <button
                  type="button"
                  data-testid="export-char-code-btn"
                  onClick={handleExportCharacterCode}
                  className="px-3 py-2 rounded-lg bg-[#1e293b] hover:bg-[#334155] border border-[#38bdf8] text-xs font-bold text-[#bae6fd] cursor-pointer"
                >
                  📋 Экспорт кода мага
                </button>
              </div>
            </div>

            {/* Create New Character & Import Bar */}
            <div className="p-4 rounded-xl bg-[#1b1729] border border-[#3b3154] space-y-3">
              <div className="text-xs font-bold uppercase tracking-wider text-[#fde047]">
                ✨ Создать нового персонажа или импортировать код
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <input
                  type="text"
                  value={newCharNameInput}
                  onChange={(e) => setNewCharNameInput(e.target.value)}
                  placeholder="Имя мага или вставьте код экспорта..."
                  maxLength={16000}
                  data-testid="new-char-name-input"
                  className="flex-1 min-w-[200px] px-3 py-2 rounded-lg bg-[#0f0c18] border border-[#3b3154] text-xs text-white focus:outline-none focus:border-[#f59e0b]"
                />
                <button
                  type="button"
                  data-testid="create-char-btn"
                  onClick={() => handleCreateNewCharacter()}
                  className="px-4 py-2 rounded-lg bg-[#f59e0b] hover:bg-[#fbbf24] text-[#09080d] text-xs font-bold cursor-pointer"
                >
                  + Добавить персонажа
                </button>
                <button
                  type="button"
                  data-testid="load-char-by-code-btn"
                  onClick={() => handleLoadCharacterByNameOrCode()}
                  className="px-3 py-2 rounded-lg bg-[#1e293b] hover:bg-[#334155] border border-[#38bdf8] text-[#bae6fd] text-xs font-bold cursor-pointer"
                >
                  🔎 Найти по имени/коду
                </button>
                <button
                  type="button"
                  data-testid="import-char-code-btn"
                  onClick={() => handleImportCharacterCode()}
                  className="px-3 py-2 rounded-lg bg-[#251f38] hover:bg-[#332a4d] border border-[#a855f7] text-[#e9d5ff] text-xs font-bold cursor-pointer"
                >
                  📥 Импорт кода
                </button>
              </div>

              {/* Compact Character List (Only Character Name & Unlocked Stages!) */}
              <div className="space-y-1.5 pt-2">
                {characters.map((ch) => {
                  const isCurrent = ch.id === activeCharacterId;
                  const stD1 = ch.unlockedStageD1 || 1;
                  return (
                    <div
                      key={ch.id}
                      data-testid={`char-row-${ch.id}`}
                      className={`px-3 py-2 rounded-lg border flex items-center justify-between gap-2 ${
                        isCurrent
                          ? 'bg-[#261e14] border-[#f59e0b]'
                          : 'bg-[#120f1d] border-[#2a233d]'
                      }`}
                    >
                      <div className="flex items-center gap-2 text-xs font-bold text-white">
                        <span>🧙 {ch.name}</span>
                        <span className="text-[#fde047] font-mono-num">
                          · Пройдено ур.: {stD1}/5
                        </span>
                      </div>

                      <div className="flex items-center gap-1.5">
                        {!isCurrent && (
                          <button
                            type="button"
                            data-testid={`select-char-btn-${ch.id}`}
                            onClick={() => handleSwitchCharacter(ch.id)}
                            className="px-2.5 py-1 rounded bg-[#1e293b] hover:bg-[#334155] border border-[#38bdf8] text-[11px] font-bold text-[#bae6fd] cursor-pointer"
                          >
                            Выбрать
                          </button>
                        )}
                        <button
                          type="button"
                          data-testid={`delete-char-btn-${ch.id}`}
                          onClick={() => handleDeleteCharacter(ch.id)}
                          className="px-2.5 py-1 rounded bg-[#2a1219] hover:bg-[#3d1a24] border border-[#ef4444] text-[11px] font-bold text-[#fca5a5] cursor-pointer"
                        >
                          🗑️
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Diablo Difficulty & Unlocked Stages (1..5) */}
            <div className="p-4 rounded-xl bg-[#1b1729] border border-[#3b3154] space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="text-xs font-bold uppercase tracking-wider text-[#fde047]">
                  🔥 Сложность (Diablo) и Быстрый Вход на Этапы (1–5)
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setUnlockedStageD1(5);
                    setUnlockedStageD2(5);
                    setHighestUnlockedDifficulty(2);
                    showToast('🔓 Открыты все уровни (1–5) и Сложность II «Кошмар»!');
                  }}
                  className="px-2.5 py-1 rounded-lg bg-[#231e36] hover:bg-[#312a4a] border border-[#f59e0b] text-[11px] font-bold text-[#fde047] cursor-pointer"
                >
                  🔓 Разблокировать Ур. 1–5 и Кошмар II (Тест)
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {([1, 2] as const).map((tier) => {
                  const def = DIFFICULTY_CATALOG[tier];
                  const unlocked = tier <= highestUnlockedDifficulty;
                  const active = selectedDifficulty === tier;
                  const mult = getDiabloDifficultyMultipliers(tier, 1);
                  return (
                    <button
                      key={tier}
                      type="button"
                      data-testid={`modal-difficulty-${tier}`}
                      onClick={() => handleSelectDifficultyTier(tier)}
                      className={`p-3 rounded-xl border text-left transition-all cursor-pointer ${
                        active
                          ? tier === 2
                            ? 'bg-[#3b151c] border-[#ef4444] text-white'
                            : 'bg-[#1b283d] border-[#38bdf8] text-white'
                          : unlocked
                          ? 'bg-[#120f1d] border-[#3b3154] text-[#cbd5e1]'
                          : 'bg-[#120f1d] border-[#241e33] text-[#64748b]'
                      }`}
                    >
                      <div className="text-xs font-bold flex items-center justify-between">
                        <span>{def.name}</span>
                        <span>{active ? '✓ Выбрана' : unlocked ? 'Доступна' : '🔒 Закрыта'}</span>
                      </div>
                      <p className="text-[11px] opacity-85 mt-1 leading-snug">{def.description}</p>
                      {tier === 2 && (
                        <div className="mt-1.5 text-[10px] font-mono-num text-[#fca5a5]">
                          На 1 карте Кошмара: ОЗ мобов ×{mult.hpMultiplier} от 5 ур. · Урон ×
                          {mult.damageMultiplier} · Бег ×{mult.moveSpeedMultiplier} · Снаряды ×
                          {mult.projectileSpeedMultiplier}
                        </div>
                      )}
                    </button>
                  );
                })}
              </div>

              <div className="grid grid-cols-5 gap-2 pt-1">
                {([1, 2, 3, 4, 5] as const).map((stNum) => {
                  const maxSt = getUnlockedStageForDifficulty(
                    { unlockedStageD1, unlockedStageD2 },
                    selectedDifficulty
                  );
                  const isOpen = stNum <= maxSt;
                  return (
                    <button
                      key={stNum}
                      type="button"
                      data-testid={`modal-start-stage-${stNum}`}
                      onClick={() => {
                        if (!isOpen) {
                          showToast(`🔒 Сначала пройдите Этап ${stNum - 1}!`);
                          return;
                        }
                        setAccountModalOpen(false);
                        handleStartGameWithMode('labyrinth', labyrinthMultiplayerMode, stNum);
                      }}
                      className={`py-2.5 px-2 rounded-lg border text-xs font-bold font-mono-num cursor-pointer ${
                        isOpen
                          ? 'bg-[#f59e0b] hover:bg-[#fbbf24] border-[#fde047] text-[#09080d]'
                          : 'bg-[#120f1d] border-[#2a233d] text-[#64748b]'
                      }`}
                    >
                      {isOpen ? `▶ Этап ${stNum}` : `🔒 Этап ${stNum}`}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* COMPACT CO-OP MODAL (Create Room, 2-Digit Join, Status, Mode Toggle, Launch) */}
      {coopModalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Игра с другом"
          data-testid="title-coop-modal"
          className="fixed inset-0 z-50 flex items-center justify-center p-4 pointer-events-auto"
          style={{ backgroundColor: 'rgba(9, 8, 13, 0.84)' }}
        >
          <div className="w-full max-w-md rounded-2xl border border-[#c8a252]/50 bg-[#0e0c18]/95 backdrop-blur-md p-5 space-y-4 shadow-2xl text-[#e2d9f3]">
            <div className="flex items-center justify-between border-b border-[#2a233d] pb-3">
              <h2 className="text-base font-bold text-[#fde047] flex items-center gap-2">
                <span aria-hidden="true">🤝</span>
                <span>Игра с другом</span>
              </h2>
              <button
                type="button"
                data-testid="close-coop-modal-btn"
                onClick={() => setCoopModalOpen(false)}
                className="px-2.5 py-1 rounded-lg bg-[#1d182d] hover:bg-[#2b2442] text-xs font-bold text-[#e2d9f3] cursor-pointer"
              >
                Закрыть ✕
              </button>
            </div>

            {pvpRoom && (
              <div
                data-testid="title-room-status"
                className="px-3.5 py-2.5 rounded-xl border border-[#22c55e]/60 bg-[#0d241b] flex items-center justify-between gap-2 text-xs sm:text-sm font-bold font-mono-num text-[#6ee7b7]"
              >
                <span>Код: {pvpRoom}</span>
                <span className="text-[11px] px-2 py-0.5 rounded bg-[#143a29] text-[#a7f3d0]">
                  {isRoomHost ? '👑 Хост' : '🤝 Союзник'}
                </span>
                <span>Игроков: {remotePlayers.length + 1}</span>
              </div>
            )}

            <div className="space-y-2.5">
              <button
                type="button"
                data-testid="title-create-room-btn"
                onClick={() => {
                  const code = generateTwoDigitRoomCode();
                  setPvpRoom(code);
                  connectMultiplayerRoom(code, pvpPlayerName, true);
                }}
                className="w-full py-2.5 px-4 rounded-xl bg-[#15803d] hover:bg-[#16a34a] text-white text-sm font-bold transition-colors cursor-pointer"
              >
                👑 Создать комнату (Вы — Хост)
              </button>

              <div className="flex items-center gap-2">
                <input
                  type="text"
                  inputMode="numeric"
                  value={roomInputCode}
                  onChange={(e) =>
                    setRoomInputCode(e.target.value.replace(/\D/g, '').slice(0, 2))
                  }
                  placeholder="Код (2 цифры, напр. 42)"
                  maxLength={2}
                  aria-label="Код комнаты (2 цифры)"
                  data-testid="title-room-code-input"
                  className="flex-1 px-3 py-2 rounded-xl bg-[#090d0b] border border-[#3b3154] text-sm font-bold text-white font-mono-num focus:outline-none focus:border-[#f3c65f]"
                />
                <button
                  type="button"
                  data-testid="title-join-room-btn"
                  onClick={() => {
                    const parsed = parseTwoDigitRoomCode(roomInputCode);
                    if (!parsed) {
                      showToast('Введите 2 цифры кода комнаты (10–99)');
                      return;
                    }
                    setPvpRoom(parsed);
                    connectMultiplayerRoom(parsed, pvpPlayerName, false);
                  }}
                  className="px-4 py-2 rounded-xl bg-[#1e293b] hover:bg-[#334155] border border-[#38bdf8] text-[#bae6fd] text-sm font-bold cursor-pointer shrink-0"
                >
                  Войти
                </button>
              </div>
            </div>

            <div className="space-y-1.5">
              <div className="text-xs font-semibold text-[#a39bb5]">Режим совместной игры</div>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  data-testid="coop-mode-shared-btn"
                  aria-pressed={labyrinthMultiplayerMode === 'shared'}
                  onClick={() => {
                    setLabyrinthMultiplayerMode('shared');
                    worldRef.current?.setLabyrinthMultiplayerMode('shared');
                  }}
                  className={`py-2 px-3 rounded-xl border text-xs font-bold transition-colors cursor-pointer ${
                    labyrinthMultiplayerMode === 'shared'
                      ? 'bg-[#122d22] border-[#34d399] text-[#a7f3d0]'
                      : 'bg-[#141122] border-[#3b3154] text-[#94a3b8] hover:text-white'
                  }`}
                >
                  🤝 Общий мир (100%)
                </button>
                <button
                  type="button"
                  data-testid="coop-mode-parallel-btn"
                  aria-pressed={labyrinthMultiplayerMode === 'parallel'}
                  onClick={() => {
                    setLabyrinthMultiplayerMode('parallel');
                    worldRef.current?.setLabyrinthMultiplayerMode('parallel');
                  }}
                  className={`py-2 px-3 rounded-xl border text-xs font-bold transition-colors cursor-pointer ${
                    labyrinthMultiplayerMode === 'parallel'
                      ? 'bg-[#281b42] border-[#a855f7] text-[#e9d5ff]'
                      : 'bg-[#141122] border-[#3b3154] text-[#94a3b8] hover:text-white'
                  }`}
                >
                  🌀 Свои миры
                </button>
              </div>
            </div>

            {savedCoopSnapshot &&
              (() => {
                const summary = summarizeCoopSave(savedCoopSnapshot);
                return (
                  <div
                    data-testid="coop-saved-run-card"
                    className="p-3 rounded-xl border border-[#22c55e]/60 bg-[#0d2219] space-y-2.5"
                  >
                    <div className="flex items-center justify-between gap-2 text-xs">
                      <span className="font-bold text-[#86efac]">
                        💾 Сохранение · Комната {summary.roomCode}
                      </span>
                      <span className="font-mono-num text-[#cbd5e1]">
                        Этап {summary.stage}/5
                      </span>
                    </div>
                    <div className="text-[11px] text-[#bbf7d0]/90 flex flex-wrap items-center justify-between gap-1">
                      <span>Врагов осталось: {summary.aliveEnemiesCount}</span>
                      <span>
                        {summary.hasCampfire
                          ? summary.hasLitCampfire
                            ? '🔥 Точка входа: у костра'
                            : '🪵 Точка входа: у костра'
                          : '🚪 Точка входа: начало уровня'}
                      </span>
                    </div>
                    <button
                      type="button"
                      data-testid="coop-resume-saved-btn"
                      onClick={() => handleResumeSavedCoopRun(savedCoopSnapshot)}
                      className="w-full py-2.5 px-4 rounded-xl border border-[#4ade80] bg-gradient-to-b from-[#166534] to-[#0f3d21] hover:from-[#15803d] hover:to-[#14532d] text-white text-xs sm:text-sm font-extrabold tracking-wide cursor-pointer"
                    >
                      ▶ Продолжить с того же места (Комната {summary.roomCode})
                    </button>
                  </div>
                );
              })()}

            <button
              type="button"
              data-testid="title-launch-room-btn"
              onClick={() => {
                const launchStage: LabyrinthStageId =
                  selectedStartStage === 0 ? 1 : selectedStartStage;
                const activeCode = parseTwoDigitRoomCode(pvpRoom) || parseTwoDigitRoomCode(roomInputCode);
                if (activeCode) {
                  clearCoopWorldSnapshotForRoom(activeCode);
                  setSavedCoopSnapshot(null);
                }
                if (roomSessionRef.current) {
                  roomSessionRef.current.setAsHost(true);
                  setIsRoomHost(true);
                  worldRef.current?.setMultiplayerHost(true);
                  roomSessionRef.current.sendStartGame(launchStage);
                }
                setCoopModalOpen(false);
                handleStartGameWithMode('labyrinth', labyrinthMultiplayerMode, launchStage);
              }}
              className="w-full py-3 px-4 rounded-xl border border-[#f3c65f] bg-gradient-to-b from-[#6e4c17] to-[#3a2508] hover:from-[#855c1d] hover:to-[#4c320d] text-[#fef08a] text-sm font-extrabold tracking-wide uppercase cursor-pointer"
            >
              {savedCoopSnapshot
                ? `🔄 С начала уровня (Ур. ${selectedStartStage === 0 ? 1 : selectedStartStage})`
                : `▶ Запустить кооператив (Ур. ${selectedStartStage === 0 ? 1 : selectedStartStage})`}
            </button>

            <div className="pt-2 border-t border-[#2a233d]">
              <button
                type="button"
                data-testid="coop-start-arena-btn"
                onClick={() => {
                  setCoopModalOpen(false);
                  handleStartGameWithMode('arena');
                }}
                className="w-full py-2.5 px-4 rounded-xl border border-[#c8a252]/55 bg-[#171324] hover:bg-[#231c38] hover:border-[#f3c65f] text-[#fde047] text-xs sm:text-sm font-bold transition-colors cursor-pointer flex items-center justify-center gap-2"
              >
                <span aria-hidden="true">⚔️</span>
                <span>Полигон / PvP Арена</span>
              </button>
            </div>
          </div>
        </div>
      )}
      {/* 2-Second Escape Hold Progress Bar in Fullscreen */}
      {escHoldProgress > 0 && (
        <div
          data-testid="esc-fullscreen-hold-bar"
          className="fixed top-4 left-1/2 -translate-x-1/2 z-50 pointer-events-none w-[340px] max-w-[92vw] px-3.5 py-2.5 rounded-xl border border-[#f59e0b] bg-[#120f1d]/95 shadow-2xl space-y-1.5 text-center"
        >
          <div className="text-xs font-bold text-[#fde047] font-mono-num">
            Удерживайте [Esc] 2с для выхода из полного экрана
          </div>
          <div className="w-full h-2 rounded-full bg-[#241e38] overflow-hidden border border-[#3b3154]">
            <div
              data-testid="esc-fullscreen-hold-fill"
              className="h-full bg-gradient-to-r from-[#f59e0b] to-[#fde047] transition-[width] duration-75"
              style={{ width: `${Math.min(100, Math.round(escHoldProgress * 100))}%` }}
            />
          </div>
        </div>
      )}
    </main>
  );
}
