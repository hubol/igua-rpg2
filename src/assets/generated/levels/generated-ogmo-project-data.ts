// This file is generated.

import { OgmoFactory } from "../../../igua/ogmo/factory";

export namespace OgmoEntities {
  export type Door = OgmoFactory.EntityBase<{ sceneName: string; checkpointName: string; name: string; depth: number }>;
  export type Player = OgmoFactory.EntityBase<{ name: string; depth: number }>;
  export type Block = OgmoFactory.EntityBase<{ name: string; depth: number; visible: boolean }>;
  export type Slope = OgmoFactory.EntityBase<{ name: string; depth: number; visible: boolean }>;
  export type Pipe = OgmoFactory.EntityBase<{ name: string; visible: boolean; depth: number }>;
  export type PipeSlope = OgmoFactory.EntityBase<{ name: string; depth: number; visible: boolean }>;
  export type Checkpoint = OgmoFactory.EntityBase<{ name: string; depth: number; overrideFlipX: "none" | "retainFromPreviousScene" }>;
  export type WaterDripSource = OgmoFactory.EntityBase<{ delayMin: number; delayMax: number; name: string; depth: number }>;
  export type Sign = OgmoFactory.EntityBase<{ title: string; message: string; name: string; depth: number; isSpecial: boolean }>;
  export type IntelligenceBackground = OgmoFactory.EntityBase<{ initialTint: string; targetTint: string; min: number; max: number; name: string; depth: number }>;
  export type IguanaNpc = OgmoFactory.EntityBase<{ personaName: string; name: string; depth: number }>;
  export type ValuableGreen = OgmoFactory.EntityBase<{ name: string; depth: number }> & { uid: number };
  export type ValuableOrange = OgmoFactory.EntityBase<{ name: string; depth: number }> & { uid: number };
  export type ValuableBlue = OgmoFactory.EntityBase<{ name: string; depth: number }> & { uid: number };
  export type Puddle = OgmoFactory.EntityBase<{ name: string; depth: number }>;
  export type Marker = OgmoFactory.EntityBase<{ name: string; depth: number }>;
  export type Region = OgmoFactory.EntityBase<{ name: string; depth: number }>;
  export type GateHorizontal = OgmoFactory.EntityBase<{ sceneName: string; checkpointName: string; name: string; depth: number }>;
  export type PocketableItemA = OgmoFactory.EntityBase<{ name: string; depth: number; startsSpawned: boolean }>;
  export type PocketableItemB = OgmoFactory.EntityBase<{ name: string; depth: number; startsSpawned: boolean }>;
  export type GateVertical = OgmoFactory.EntityBase<{ sceneName: string; checkpointName: string; name: string; depth: number }>;
  export type GateMap = OgmoFactory.EntityBase<{ sceneName: string; checkpointName: string; name: string; depth: number; visible: boolean }> & { uid: number };
  export type EnemySuggestive = OgmoFactory.EntityBase<{ name: string; depth: number; variant: "level0" | "level1" | "level2" | "level3" | "level4"; safeTint: string }> & { uid: number };
  export type EnvironmentSparkleMarker = OgmoFactory.EntityBase<{ name: string; depth: number }>;
  export type Idol = OgmoFactory.EntityBase<{ name: string; depth: number }> & { uid: number };
  export type StashPocket = OgmoFactory.EntityBase<{ name: string; depth: number }> & { uid: number };
  export type PlayerDev = OgmoFactory.EntityBase<{ name: string; depth: number }>;
  export type EnemyMiffed = OgmoFactory.EntityBase<{ name: string; depth: number; variant: "level0" | "level1" | "level2" | "level3" | "level4" | "level5" | "level6" | "level7" }> & { uid: number };
  export type EnemyCactus = OgmoFactory.EntityBase<{ variant: "level0" | "level1" | "level2"; name: string; depth: number }>;
  export type WeightedPedestal = OgmoFactory.EntityBase<{ requiredFlopsCount: number; name: string; depth: number }> & { uid: number };
  export type IntelligenceSign = OgmoFactory.EntityBase<{ title: string; message: string; min: number; max: number; name: string; depth: number }>;
  export type MagicDoor = OgmoFactory.EntityBase<{ sceneName: string; checkpointName: string; name: string; depth: number; variantId: "crystal" | "ohio"; message: string }> & { uid: number };
  export type EnemySnail = OgmoFactory.EntityBase<{ variant: "level0"; name: string; depth: number }>;
  export type EnemyBrick = OgmoFactory.EntityBase<{ variant: "level0" | "level1"; name: string; depth: number }> & { uid: number };
  export type GamblingExpertNpc = OgmoFactory.EntityBase<{ name: string; depth: number }>;
  export type Darkness = OgmoFactory.EntityBase<{ exitSceneName: string; exitCheckpointName: string; level: number; name: string; depth: number }>;
  export type EnemySpikeBall = OgmoFactory.EntityBase<{ variant: "level0"; name: string; depth: number }>;
  export type OverheatRegion = OgmoFactory.EntityBase<{ name: string; depth: number }>;
  export type EnemyChill = OgmoFactory.EntityBase<{ variant: "level0" | "level1"; name: string; depth: number }>;
  export type Clock = OgmoFactory.EntityBase<{ hours: number; minutes: number; name: string; depth: number }>;
  export type Dial = OgmoFactory.EntityBase<{ maxTicks: number; name: string; depth: number }>;
  export type EnemyBallon = OgmoFactory.EntityBase<{ variant: "level0"; name: string; depth: number }>;
  export type EnemySkeliguana = OgmoFactory.EntityBase<{ variant: "level0" | "level1" | "level2"; name: string; depth: number }>;
  export type SafeMarker = OgmoFactory.EntityBase<{ name: string; depth: number }>;
  export type BinocularViewer = OgmoFactory.EntityBase<{ name: string; depth: number }>;
  export type IguanaNpcPatrolMarker = OgmoFactory.EntityBase<{ speed: number; delayMin: number; delayMax: number; name: string; depth: number }>;
  export type OutOfOrderSign = OgmoFactory.EntityBase<{ name: string; depth: number }>;
  export type EnvironmentBallons = OgmoFactory.EntityBase<{ count: number; seed: number; name: string; depth: number }>;
  export type EnvironmentSpeakerRegion = OgmoFactory.EntityBase<{ speakerName: string; speakerTintSecondary: string; name: string; depth: number; messages: string }>;
  export type EnvironmentSpeakerPlayerRegion = OgmoFactory.EntityBase<{ messages: string; name: string; depth: number }>;
  export type ProjectileOkRegion = OgmoFactory.EntityBase<{ name: string; depth: number }>;
  export type AnyObject = OgmoFactory.EntityBase<{
    objId:
      | "objAngelBallon"
      | "objAngelBouncing"
      | "objAngelSnail"
      | "objAngelSnow"
      | "objCasinoLewdFinger"
      | "objCasinoLewdJo"
      | "objCasinoLewdSlap"
      | "objCharacterBattleMaster"
      | "objCharacterBomb"
      | "objCharacterBoxer"
      | "objCharacterComputerIbm"
      | "objCharacterDandelion"
      | "objCharacterDoctorSprite"
      | "objCharacterEmoBallista"
      | "objCharacterFirefly"
      | "objCharacterFlopQuizMaster"
      | "objCharacterFlower"
      | "objCharacterForestSpirit"
      | "objCharacterGamblingExpert"
      | "objCharacterKingSpino"
      | "objCharacterLamp"
      | "objCharacterMrIndiana"
      | "objCharacterNutcase"
      | "objCharacterPrinceSpino"
      | "objCharacterSimpleBot"
      | "objCharacterTheOwl"
      | "objCharacterWindTurbine"
      | "objCirclebox"
      | "objDevPlayer"
      | "objDevPotions"
      | "objDieOnEmpty"
      | "objEnemyHealthBars"
      | "objEnvironmentFxSparkle"
      | "objEnvironmentProjectileOkRegion"
      | "objEsotericBakerCakeChecker"
      | "objEsotericBinocularViewer"
      | "objEsotericBoneDusts"
      | "objEsotericDecorationCampfire"
      | "objEsotericGhostFace"
      | "objEsotericHotPineConeTree"
      | "objEsotericInProgressOrder"
      | "objEsotericOutOfOrderSign"
      | "objEsotericRemovedShoes"
      | "objEsotericSpiritExperienceGraph"
      | "objEsotericWizardOfLightStatue"
      | "objEsotericWizardOfTheSkiesStatue"
      | "objFallenBot"
      | "objFlopCollectionIndicator"
      | "objFloppyDisk"
      | "objFxAsterisk16Px"
      | "objFxBallonPop"
      | "objFxBubble4"
      | "objFxBurst32"
      | "objFxBurstDusty"
      | "objFxBurstRound24"
      | "objFxCigarette"
      | "objFxCollectEquipmentNotification"
      | "objFxCollectPotionNotification"
      | "objFxEighthNote"
      | "objFxEmoAura24px"
      | "objFxExpressSurprise"
      | "objFxFactCantFit"
      | "objFxFactNew"
      | "objFxFieryBurst170px"
      | "objFxFizzle"
      | "objFxFlameSmall"
      | "objFxFormativeBlob"
      | "objFxFormativeBurst"
      | "objFxHeart"
      | "objFxHelium"
      | "objFxOverheated"
      | "objFxOwnerDefeat"
      | "objFxPlayerJumpComboDust"
      | "objFxPoisonCloud"
      | "objFxRerollNotification"
      | "objFxSmoke66Px"
      | "objFxSmokeSmall"
      | "objFxSparkle24Px"
      | "objFxSparkle40Px"
      | "objFxSparkleMany"
      | "objFxSpiritualRelease"
      | "objFxStarburst54"
      | "objFxSteamCloud"
      | "objFxSuperDust"
      | "objHeliumExhaust"
      | "objHud"
      | "objItemAngelCommon"
      | "objItemAngelDropperQueue"
      | "objLootForestSpirit"
      | "objMarker"
      | "objMusician"
      | "objOverlay"
      | "objOverlayDarkness"
      | "objPipe"
      | "objPipeSlope"
      | "objProjectileCircle"
      | "objProjectileFlameColumn"
      | "objProjectileHellSnake"
      | "objProjectileHotPineCone"
      | "objProjectileSaw"
      | "objRegion"
      | "objSolidBlock"
      | "objSolidSlope"
      | "objSpikedCanonball"
      | "objSystemMessage"
      | "objUiInventory"
      | "objUiSpellsPower"
      | "objValuableSparkle";
    name: string;
    depth: number;
  }>;
  export type EnemyStupid = OgmoFactory.EntityBase<{ variant: "level0" | "level1"; name: string; depth: number }>;
  export type HomunculusNpc = OgmoFactory.EntityBase<{ variantId: "Flame" | "Earth" | "Forest" | "Water" | "Light" | "Skies"; name: string; depth: number }>;
  export type EnemyPuller = OgmoFactory.EntityBase<{ variant: "level0"; name: string; depth: number }>;
  export type NetToy = OgmoFactory.EntityBase<{ variantId: number; name: string; depth: number }>;
}

export interface OgmoEntityResolverBase {
  Door: (entity: OgmoEntities.Door) => unknown;
  Player: (entity: OgmoEntities.Player) => unknown;
  Block: (entity: OgmoEntities.Block) => unknown;
  Slope: (entity: OgmoEntities.Slope) => unknown;
  Pipe: (entity: OgmoEntities.Pipe) => unknown;
  PipeSlope: (entity: OgmoEntities.PipeSlope) => unknown;
  Checkpoint: (entity: OgmoEntities.Checkpoint) => unknown;
  WaterDripSource: (entity: OgmoEntities.WaterDripSource) => unknown;
  Sign: (entity: OgmoEntities.Sign) => unknown;
  IntelligenceBackground: (entity: OgmoEntities.IntelligenceBackground) => unknown;
  IguanaNpc: (entity: OgmoEntities.IguanaNpc) => unknown;
  ValuableGreen: (entity: OgmoEntities.ValuableGreen) => unknown;
  ValuableOrange: (entity: OgmoEntities.ValuableOrange) => unknown;
  ValuableBlue: (entity: OgmoEntities.ValuableBlue) => unknown;
  Puddle: (entity: OgmoEntities.Puddle) => unknown;
  Marker: (entity: OgmoEntities.Marker) => unknown;
  Region: (entity: OgmoEntities.Region) => unknown;
  GateHorizontal: (entity: OgmoEntities.GateHorizontal) => unknown;
  PocketableItemA: (entity: OgmoEntities.PocketableItemA) => unknown;
  PocketableItemB: (entity: OgmoEntities.PocketableItemB) => unknown;
  GateVertical: (entity: OgmoEntities.GateVertical) => unknown;
  GateMap: (entity: OgmoEntities.GateMap) => unknown;
  EnemySuggestive: (entity: OgmoEntities.EnemySuggestive) => unknown;
  EnvironmentSparkleMarker: (entity: OgmoEntities.EnvironmentSparkleMarker) => unknown;
  Idol: (entity: OgmoEntities.Idol) => unknown;
  StashPocket: (entity: OgmoEntities.StashPocket) => unknown;
  PlayerDev: (entity: OgmoEntities.PlayerDev) => unknown;
  EnemyMiffed: (entity: OgmoEntities.EnemyMiffed) => unknown;
  EnemyCactus: (entity: OgmoEntities.EnemyCactus) => unknown;
  WeightedPedestal: (entity: OgmoEntities.WeightedPedestal) => unknown;
  IntelligenceSign: (entity: OgmoEntities.IntelligenceSign) => unknown;
  MagicDoor: (entity: OgmoEntities.MagicDoor) => unknown;
  EnemySnail: (entity: OgmoEntities.EnemySnail) => unknown;
  EnemyBrick: (entity: OgmoEntities.EnemyBrick) => unknown;
  GamblingExpertNpc: (entity: OgmoEntities.GamblingExpertNpc) => unknown;
  Darkness: (entity: OgmoEntities.Darkness) => unknown;
  EnemySpikeBall: (entity: OgmoEntities.EnemySpikeBall) => unknown;
  OverheatRegion: (entity: OgmoEntities.OverheatRegion) => unknown;
  EnemyChill: (entity: OgmoEntities.EnemyChill) => unknown;
  Clock: (entity: OgmoEntities.Clock) => unknown;
  Dial: (entity: OgmoEntities.Dial) => unknown;
  EnemyBallon: (entity: OgmoEntities.EnemyBallon) => unknown;
  EnemySkeliguana: (entity: OgmoEntities.EnemySkeliguana) => unknown;
  SafeMarker: (entity: OgmoEntities.SafeMarker) => unknown;
  BinocularViewer: (entity: OgmoEntities.BinocularViewer) => unknown;
  IguanaNpcPatrolMarker: (entity: OgmoEntities.IguanaNpcPatrolMarker) => unknown;
  OutOfOrderSign: (entity: OgmoEntities.OutOfOrderSign) => unknown;
  EnvironmentBallons: (entity: OgmoEntities.EnvironmentBallons) => unknown;
  EnvironmentSpeakerRegion: (entity: OgmoEntities.EnvironmentSpeakerRegion) => unknown;
  EnvironmentSpeakerPlayerRegion: (entity: OgmoEntities.EnvironmentSpeakerPlayerRegion) => unknown;
  ProjectileOkRegion: (entity: OgmoEntities.ProjectileOkRegion) => unknown;
  AnyObject: (entity: OgmoEntities.AnyObject) => unknown;
  EnemyStupid: (entity: OgmoEntities.EnemyStupid) => unknown;
  HomunculusNpc: (entity: OgmoEntities.HomunculusNpc) => unknown;
  EnemyPuller: (entity: OgmoEntities.EnemyPuller) => unknown;
  NetToy: (entity: OgmoEntities.NetToy) => unknown;
}
