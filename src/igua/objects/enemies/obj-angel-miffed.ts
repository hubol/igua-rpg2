import { Graphics, Sprite } from "pixi.js";
import { Sfx } from "../../../assets/sounds";
import { Tx } from "../../../assets/textures";
import { blendColor } from "../../../lib/color/blend-color";
import { Coro } from "../../../lib/game-engine/routines/coro";
import { factor, interp, interpc, interpv, interpvr } from "../../../lib/game-engine/routines/interp";
import { sleep, sleepf } from "../../../lib/game-engine/routines/sleep";
import { vdeg, vrad } from "../../../lib/math/angle";
import { approachLinear, nlerp } from "../../../lib/math/number";
import { Integer, PolarInt } from "../../../lib/math/number-alias-types";
import { IRectangle } from "../../../lib/math/rectangle";
import { Rng } from "../../../lib/math/rng";
import { vnew } from "../../../lib/math/vector-type";
import { CollisionShape } from "../../../lib/pixi/collision";
import { container } from "../../../lib/pixi/container";
import { MapRgbFilter } from "../../../lib/pixi/filters/map-rgb-filter";
import { ValuesOf } from "../../../lib/types/values-of";
import { ZIndex } from "../../core/scene/z-index";
import { scene } from "../../globals";
import { mxnDestroyAfterSteps } from "../../mixins/mxn-destroy-after-steps";
import { MxnDetectPlayer, mxnDetectPlayer } from "../../mixins/mxn-detect-player";
import { mxnEnemy } from "../../mixins/mxn-enemy";
import { mxnEnemyDeathBurst } from "../../mixins/mxn-enemy-death-burst";
import { mxnFacingPivot } from "../../mixins/mxn-facing-pivot";
import { mxnIndexedCollisionShape } from "../../mixins/mxn-indexed-collision-shape";
import { mxnMotion } from "../../mixins/mxn-motion";
import { mxnPhysics, PhysicsFaction } from "../../mixins/mxn-physics";
import { mxnRespawnable } from "../../mixins/mxn-respawnable";
import { mxnRpgAttack } from "../../mixins/mxn-rpg-attack";
import { MxnRpgStatus } from "../../mixins/mxn-rpg-status";
import { mxnSparkling } from "../../mixins/mxn-sparkling";
import { RpgAttack } from "../../rpg/rpg-attack";
import { RpgEnemyRank } from "../../rpg/rpg-enemy-rank";
import { objFxBurst32 } from "../effects/obj-fx-burst-32";
import { objFxExpressSurprise } from "../effects/obj-fx-express-surprise";
import { objFxFormativeBurst } from "../effects/obj-fx-formative-burst";
import { objFxHeart } from "../effects/obj-fx-heart";
import { objFxSpiritualRelease } from "../effects/obj-fx-spiritual-release";
import { objFxStarburst54 } from "../effects/obj-fx-startburst-54";
import { objGroundSpawner } from "../obj-ground-spawner";
import { objProjectileArrow } from "../projectiles/obj-projectile-arrow";
import { objProjectileDefusableBomb } from "../projectiles/obj-projectile-defusable-bomb";
import { objProjectileFlameColumn } from "../projectiles/obj-projectile-flame-column";
import { objProjectileFlameOrb } from "../projectiles/obj-projectile-flame-orb";
import { objProjectileHellSnake } from "../projectiles/obj-projectile-hell-snake";
import { objProjectileIndicatedBox } from "../projectiles/obj-projectile-indicated-box";
import { objIndexedSprite } from "../utils/obj-indexed-sprite";
import { AngelThemeTemplate } from "./angel-theme-template";
import { objAngelEyes } from "./obj-angel-eyes";
import { objAngelMouth } from "./obj-angel-mouth";

const txsFistSlam = Tx.Enemy.Miffed.FistSlam.split({ count: 6 });

const themes = (function () {
    const template = AngelThemeTemplate.create({
        eyes: {
            defaultEyelidRestingPosition: 0,
            eyelidsTint: 0xc80000,
            gap: 11,
            pupilRestStyle: { kind: "cross_eyed", offsetFromCenter: 0 },
            pupilsTx: Tx.Enemy.Miffed.Pupil0,
            pupilsTint: 0x000000,
            pupilsMirrored: true,
            scleraTx: Tx.Enemy.Miffed.Sclera0,
            sclerasMirrored: true,
        },
        mouth: {
            negativeSpaceTint: 0x000000,
            teethCount: 2,
            toothGapWidth: 1,
            txs: objAngelMouth.txs.w14,
        },
        sprites: {
            faceAbove: Tx.Empty16,
            faceBehind: Tx.Empty16,
            leg: Tx.Enemy.Miffed.Leg,
            noggin: Tx.Enemy.Miffed.Noggin0,
            torso: Tx.Enemy.Miffed.Torso0,
            burstProjectile: Tx.Enemy.Miffed.ProjectileBone,
        },
        tints: {
            map: [0xFF77B0, 0x715EFF, 0xfffb0e] as MapRgbFilter.Map,
        },
    });

    return {
        common: template.createTheme(),
        freakish: template.createTheme(
            {
                eyes: {
                    gap: 20,
                    pupilsTx: Tx.Enemy.Miffed.Pupil1,
                    scleraTx: Tx.Enemy.Miffed.Sclera1,
                },
                mouth: {
                    txs: objAngelMouth.txs.rounded14,
                },
                sprites: {
                    noggin: Tx.Enemy.Miffed.Noggin1,
                },
                tints: {
                    map: [0x9052c4, 0xc22419, 0x1e803e],
                },
            },
            {
                sprites: {
                    noggin: (obj) => obj.pivoted(10, 4),
                },
            },
        ),
        moldyLemon: template.createTheme(
            {
                eyes: {
                    gap: 10,
                    pupilsTx: Tx.Enemy.Miffed.Pupil0,
                    scleraTx: Tx.Enemy.Miffed.Sclera0,
                },
                mouth: {
                    txs: objAngelMouth.txs.rounded14,
                    teethCount: 3,
                },
                sprites: {
                    leg: Tx.Enemy.Miffed.Leg1,
                    noggin: Tx.Enemy.Miffed.Noggin2,
                    torso: Tx.Enemy.Miffed.Torso1,
                },
                tints: {
                    map: [0xffc832, 0x77441a, 0x1e803e],
                },
            },
            {
                eyes: (obj) => obj.at(0, -6),
                mouth: (obj) => obj.at(0, -6),
                sprites: {
                    noggin: (obj) => obj.pivoted(6, 5),
                    torso: (obj) => obj.add(-5, -4),
                },
            },
        ),
        zombieNudist: template.createTheme(
            {
                eyes: {
                    gap: 15,
                    pupilsTx: Tx.Enemy.Miffed.Pupil1,
                    scleraTx: Tx.Enemy.Miffed.Sclera1,
                },
                mouth: {
                    txs: objAngelMouth.txs.rounded14,
                    teethCount: 2,
                },
                sprites: {
                    faceAbove: Tx.Enemy.Miffed.FaceAbove0,
                    faceBehind: Tx.Enemy.Miffed.FaceBehind0,
                    leg: Tx.Enemy.Miffed.Leg2,
                    noggin: Tx.Enemy.Miffed.Noggin3,
                    torso: Tx.Enemy.Miffed.Torso2,
                },
                tints: {
                    map: [0x1F962D, 0xac1111, 0xffc400],
                },
            },
            {
                eyes: (obj) => obj.at(0, -6),
                mouth: (obj) => obj.at(0, -1),
                sprites: {
                    faceAbove: (obj) => obj.add(-30, -16),
                    faceBehind: (obj) => obj.add(-30, -16),
                    noggin: (obj) => obj.pivoted(9, 2),
                    torso: (obj) => obj.add(-5, -4),
                },
            },
        ),
        dreamer: template.createTheme(
            {
                eyes: {
                    gap: 10,
                    pupilsTx: Tx.Enemy.Miffed.Pupil2,
                    scleraTx: Tx.Enemy.Miffed.Sclera2,
                },
                mouth: {
                    txs: objAngelMouth.txs.w18,
                },
                sprites: {
                    noggin: Tx.Enemy.Miffed.Noggin4,
                    torso: Tx.Enemy.Miffed.Torso3,
                    faceBehind: Tx.Enemy.Miffed.FaceAbove1,
                },
                tints: {
                    map: [0x34a570, 0x3824ce, 0xec5199],
                },
            },
            {
                eyes: obj => obj.add(0, -8),
                mouth: obj => obj.add(0, -3),
                sprites: {
                    faceBehind: obj => obj.add(-26, -38),
                    noggin: obj => obj.add(-10, 0),
                    torso: obj => obj.add(-10, 0),
                },
            },
        ),
        raptor: template.createTheme(
            {
                eyes: {
                    gap: 15,
                    pupilsTx: Tx.Enemy.Miffed.Pupil0,
                    scleraTx: Tx.Enemy.Miffed.Sclera0,
                    defaultEyelidRestingPosition: 5,
                    eyelidsTint: 0x0000c0,
                },
                mouth: {
                    txs: objAngelMouth.txs.rounded14b,
                    teethCount: 2,
                },
                sprites: {
                    leg: Tx.Enemy.Miffed.Leg2,
                    noggin: Tx.Enemy.Miffed.Noggin3,
                    torso: Tx.Enemy.Miffed.Torso4,
                },
                tints: {
                    map: [0xffc400, 0x17924a, 0xac1111],
                },
            },
            {
                eyes: (obj) => obj.at(0, 0),
                mouth: (obj) => obj.at(0, 3),
                sprites: {
                    faceAbove: (obj) => obj.add(-30, -16),
                    faceBehind: (obj) => obj.add(-30, -16),
                    noggin: (obj) => obj.pivoted(9, 2),
                    torso: (obj) => obj.add(-10, -4),
                },
            },
        ),
        skeleton: template.createTheme(
            {
                eyes: {
                    gap: 5,
                    pupilsTx: Tx.Enemy.Miffed.Pupil1,
                    scleraTx: Tx.Enemy.Miffed.Sclera0,
                    defaultEyelidRestingPosition: 0,
                    pupilRestStyle: {
                        kind: "cross_eyed",
                        offsetFromCenter: 5,
                    },
                    eyelidsTint: 0xB20000,
                },
                mouth: {
                    negativeSpaceTint: 0xB20000,
                    txs: objAngelMouth.txs.w14,
                    teethCount: 2,
                },
                sprites: {
                    faceAbove: Tx.Enemy.Miffed.FaceAbove2,
                    leg: Tx.Enemy.Miffed.Leg3,
                    noggin: Tx.Enemy.Miffed.Noggin5,
                    torso: Tx.Enemy.Miffed.Torso5,
                },
                tints: {
                    map: [0x5ffaff, 0xff0095, 0xac1111],
                },
            },
            {
                eyes: (obj) => obj.at(-4, 0),
                mouth: (obj) => obj.at(-3, 3),
                sprites: {
                    faceAbove: (obj) => obj.add(-36, -20),
                    faceBehind: (obj) => obj.add(-30, -16),
                    leg: (obj) => obj.add(-5, 10),
                    noggin: (obj) => obj.pivoted(13, 4),
                    torso: (obj) => obj.add(-12, -6),
                },
            },
        ),
        // TODO
        rainbowCave: template.createTheme(
            {
                eyes: {
                    pupilsTx: Tx.Enemy.Miffed.Pupil3,
                    scleraTx: Tx.Enemy.Miffed.Sclera3,
                    leftOnly: true,
                },
                mouth: {
                    txs: objAngelMouth.txs.rounded11,
                },
                sprites: {
                    noggin: Tx.Enemy.Miffed.Noggin6,
                    faceAbove: Tx.Enemy.Miffed.FaceAbove3,
                    torso: Tx.Enemy.Miffed.Torso6,
                    leg: Tx.Enemy.Miffed.Leg4,
                    burstProjectile: Tx.Enemy.Miffed.Pickaxe,
                },
                tints: {
                    map: [0x6ac5df, 0xff0055, 0xffd900],
                },
            },
            {
                sprites: {
                    noggin: obj => obj.pivoted(4, 0),
                    faceAbove: obj => {
                        Sprite.from(Tx.Enemy.Miffed.Headlamp)
                            .mixin(mxnFacingPivot, { left: -6, right: 6, up: -1, down: 1 })
                            .show(obj);
                        return obj.add(-8, -20);
                    },
                    faceBehind: obj => obj.add(-11, -7),
                    torso: obj => obj.add(-3, -3),
                    leg: obj => obj.add(4, 14),
                },
                eyes: obj => obj.add(18, -5),
                mouth: obj => obj.add(4, -5),
            },
        ),
    };
})();

type Theme = ValuesOf<typeof themes>;

const ranks = {
    level0: RpgEnemyRank.create({
        loot: {
            tier0: [
                { kind: "valuables", deltaPride: -3, max: 25, min: 5 },
            ],
            tier1: [
                { kind: "potion", id: "RestoreHealth", weight: 21 },
                { kind: "key_item", id: "SeedPurple", weight: 15 },
                { kind: "flop", min: 15, max: 19, weight: 10 },
                { kind: "equipment", id: "FactionDefenseMiner", weight: 10 },
                { kind: "flop", count: 2, min: 15, max: 19, weight: 5 },
                { kind: "valuables", deltaPride: -1, max: 25, min: 1, weight: 4 },
                { kind: "equipment", id: "FunCharm", weight: 1 },
                { kind: "nothing", weight: 34 },
            ],
        },
        status: {
            healthMax: 60,
            conditions: {
                overheat: {
                    max: 60,
                },
            },
        },
    }),
    level1: RpgEnemyRank.create({
        loot: {
            tier0: [
                { kind: "valuables", deltaPride: -5, max: 70, min: 15, weight: 90 },
                { kind: "equipment", id: "DefensePhysicalAndPerfectBonus", weight: 10 },
            ],
            tier1: [
                { kind: "potion", id: "Ballon", weight: 5 },
                { kind: "valuables", deltaPride: -10, max: 70, min: 30, weight: 5 },
                { kind: "key_item", id: "UninflatedBallon", count: 5, weight: 30 },
                { kind: "key_item", id: "UninflatedBallon", count: 8, weight: 5 },
                { kind: "flop", count: 2, min: 20, max: 24, weight: 15 },
                { kind: "equipment", id: "FunCharm", weight: 3 },
                { kind: "nothing", weight: 37 },
            ],
        },
        status: {
            healthMax: 250,
            conditions: {
                overheat: {
                    max: 999,
                },
            },
            defenses: {
                physical: 100,
            },
            quirks: {
                emotionalDamageIsFatal: true,
            },
        },
        level: 100,
    }),
    level2: RpgEnemyRank.create({
        loot: {
            tier0: [
                { kind: "valuables", deltaPride: -5, max: 70, min: 15, weight: 95 },
                { kind: "equipment", id: "NailFile", weight: 5 },
            ],
            tier1: [
                { kind: "valuables", deltaPride: -5, max: 70, min: 15, weight: 50 },
                { kind: "equipment", id: "FunCharm", weight: 3 },
                { kind: "nothing", weight: 47 },
            ],
        },
        status: {
            healthMax: 250,
            defenses: {
                physical: 25,
            },
        },
    }),
    level3: RpgEnemyRank.create({
        loot: {
            tier0: [
                { kind: "valuables", deltaPride: -5, max: 70, min: 15, weight: 90 },
                { kind: "equipment", id: "PoisonResistance", weight: 10 },
            ],
            tier1: [
                { kind: "valuables", deltaPride: -5, max: 70, min: 15, weight: 16 },
                { kind: "flop", count: 1, min: 20, max: 24, weight: 14 },
                { kind: "flop", count: 2, min: 20, max: 24, weight: 11 },
                { kind: "flop", count: 3, min: 20, max: 24, weight: 9 },
                { kind: "nothing", weight: 50 },
            ],
        },
        status: {
            healthMax: 150,
            conditions: {
                poison: {
                    levelMax: 1,
                    rateFactor: 50,
                    max: 300,
                },
            },
        },
    }),
    level4: RpgEnemyRank.create({
        loot: {
            tier0: [
                { kind: "key_item", id: "SeedPurple", weight: 50 },
                { kind: "equipment", id: "FishFood", weight: 50 },
            ],
            tier1: [
                { kind: "pocket_item", id: "FishFood", count: 1, weight: 25 },
                { kind: "pocket_item", id: "FishFood", count: 3, weight: 25 },
                { kind: "pocket_item", id: "FishFood", count: 5, weight: 25 },
                { kind: "pocket_item", id: "FishFood", count: 9, weight: 25 },
            ],
        },
        status: {
            healthMax: 150,
        },
    }),
    level5: RpgEnemyRank.create({
        loot: {
            tier0: [
                { kind: "valuables", max: 99, min: 66, deltaPride: -11 },
            ],
            tier1: [
                { kind: "valuables", max: 66, min: 33, deltaPride: -11, weight: 50 },
                { kind: "equipment", id: "FunCharm", weight: 20 },
                { kind: "nothing", weight: 30 },
            ],
        },
        status: {
            healthMax: 150,
        },
    }),
    level6: RpgEnemyRank.create({
        loot: {
            tier0: [
                { kind: "pocket_item", id: "BoneTypeA", count: 15, weight: 60 },
                { kind: "pocket_item", id: "BoneTypeA", count: 20, weight: 30 },
                { kind: "pocket_item", id: "BoneTypeA", count: 25, weight: 10 },
            ],
            tier1: [
                { kind: "key_item", id: "BoneKey", count: 2, weight: 60 },
                { kind: "key_item", id: "BoneKey", count: 3, weight: 30 },
                { kind: "key_item", id: "BoneKey", count: 4, weight: 10 },
            ],
        },
        status: {
            healthMax: 225,
        },
    }),
    level7: RpgEnemyRank.create({
        loot: {
            tier0: [
                { kind: "pocket_item", id: "OreRainbow", count: 1, weight: 50 },
                { kind: "pocket_item", id: "OreRainbow", count: 2, weight: 50 },
            ],
            tier1: [
                { kind: "pocket_item", id: "OreRainbow", count: 1, weight: 80 },
                { kind: "pocket_item", id: "OreRainbow", count: 2, weight: 10 },
                { kind: "pocket_item", id: "OreRainbow", count: 3, weight: 7 },
                { kind: "quest_complete", id: "Illinois.Slayer.0", weight: 3 },
            ],
        },
        status: {
            healthMax: 100,
        },
    }),
} satisfies Record<string, RpgEnemyRank.Model>;

type Feature =
    | "homing_magic_poison"
    | "homing_magic_flame"
    | "flame_spray"
    | "hell_snake"
    | "flee"
    | "fist_slam"
    | "dive"
    | "shoot_arrow"
    | "throw_bomb"
    | "rapid_burst"
    | "rapid_burst:mining_style";

const variants = {
    level0: {
        features: new Set<Feature>(["homing_magic_poison", "fist_slam", "dive"]),
        rank: ranks.level0,
        theme: themes.common,
    },
    level1: {
        features: new Set<Feature>(["homing_magic_poison", "flame_spray", "fist_slam", "dive"]),
        rank: ranks.level1,
        theme: themes.freakish,
    },
    level2: {
        features: new Set<Feature>(["homing_magic_poison", "fist_slam", "dive"]),
        rank: ranks.level2,
        theme: themes.moldyLemon,
    },
    level3: {
        features: new Set<Feature>(["homing_magic_flame", "flame_spray", "fist_slam", "dive"]),
        rank: ranks.level3,
        theme: themes.zombieNudist,
    },
    level4: {
        features: new Set<Feature>(["hell_snake", "fist_slam", "dive"]),
        rank: ranks.level4,
        theme: themes.dreamer,
    },
    level5: {
        features: new Set<Feature>(["flee", "homing_magic_flame", "homing_magic_poison", "shoot_arrow"]),
        rank: ranks.level5,
        theme: themes.raptor,
    },
    level6: {
        features: new Set<Feature>(["flee", "throw_bomb", "homing_magic_flame", "rapid_burst"]),
        rank: ranks.level6,
        theme: themes.skeleton,
    },
    level7: {
        features: new Set<Feature>([
            "flame_spray",
            "homing_magic_flame",
            "rapid_burst",
            "fist_slam",
            "rapid_burst:mining_style",
        ]),
        rank: ranks.level7,
        theme: themes.rainbowCave,
    },
};

type VariantId = keyof typeof variants;

export function objAngelMiffed(variantId: VariantId) {
    const { features, rank, theme } = variants[variantId];

    const hurtboxObjs = [
        new Graphics().beginFill(0).drawRect(4, 10, 40, 16).invisible(),
        new Graphics().beginFill(0).drawRect(11, 22, 24, 16).invisible(),
    ];

    const headObj = objAngelMiffedHead(theme);
    const wrappedHeadObj = container(headObj);
    const slammingFistRightObj = objSlammingFist("right");
    const slammingFistLeftObj = objSlammingFist("left");
    const raisedFistsObj = Sprite.from(Tx.Enemy.Miffed.FistsRaised)
        .pivoted(43, 23)
        .at(23, 32)
        .scaled(0, 0);
    const soulAnchorObj = new Graphics().beginFill(0).drawRect(0, 0, 1, 1).at(21, 18).invisible();

    const bodyObj = objAngelBody(theme);

    const puppetObj = container(
        bodyObj,
        raisedFistsObj,
        wrappedHeadObj,
        slammingFistRightObj,
        slammingFistLeftObj,
        ...hurtboxObjs,
        soulAnchorObj,
    )
        .filtered(new MapRgbFilter(...theme.tints.map))
        .pivoted(22, 41);

    const mouthObj = headObj.objects.faceObj.objects.mouthObj;

    const obj = container(puppetObj)
        .autoSorted()
        .mixin(mxnEnemy, {
            hurtboxes: hurtboxObjs,
            rank,
            soulAnchorObj,
        })
        .mixin(mxnEnemyDeathBurst, { map: theme.tints.map })
        .mixin(mxnPhysics, {
            gravity: 0.2,
            physicsRadius: 6,
            physicsOffset: [0, -7],
            physicsFaction: PhysicsFaction.Enemy,
        })
        .mixin(mxnSparkling)
        .mixin(mxnDetectPlayer)
        .step(self => {
            let bodyObjY = 0;
            if (!self.isOnGround) {
                bodyObjY = self.speed.y < 0 ? -4 : -2;
            }
            bodyObj.pivot.y = -bodyObjY;

            if (self.speed.x > 0) {
                bodyObj.flipH(-1);
            }
            else if (self.speed.x < 0) {
                bodyObj.flipH(1);
            }

            if (self.isOnGround) {
                self.speed.x = approachLinear(self.speed.x, 0, 0.1);
            }

            mouthObj.controls.agapeUnit = approachLinear(
                mouthObj.controls.agapeUnit,
                mouthObj.controls.teethExposedUnit === 0 ? (self.isOnGround ? 0 : 1) : 1,
                0.3,
            );

            mouthObj.pivot.y = mouthObj.controls.teethExposedUnit === 0 ? 0 : (scene.ticker.ticks % 30 < 15 ? -2 : -1);
        });

    for (const fistObj of [slammingFistLeftObj, slammingFistRightObj]) {
        fistObj.mixin(
            mxnRpgAttack,
            { attacker: obj.status, attack: atks.fistSwing },
        );
    }

    const moves = {
        *castHomingMagic(variant: objAngelMiffedHomingBox.Variant) {
            const vibrateObj = container()
                .step(() => obj.pivot.x = Math.round(Math.sin(scene.ticker.ticks / 15 * Math.PI)) * 2)
                .show(obj);

            yield sleep(125);

            mouthObj.controls.teethExposedUnit = 1;
            const eyeRollerObj = objAngelEyes.objEyeRoller(headObj.objects.faceObj.objects.eyesObj).show(obj);
            const poisonBoxObj = objAngelMiffedHomingBox(obj, variant).at(obj).show();

            yield () => poisonBoxObj.mxnDischargeable.isDischarged;

            mouthObj.controls.teethExposedUnit = 0;
            eyeRollerObj.destroy();
            obj.speed.y = -2;

            yield () => poisonBoxObj.destroyed;

            vibrateObj.destroy();
            obj.pivot.x = 0;
        },
        *slamFist(fistObj: ObjSlammingFist) {
            yield* Coro.all([
                interp(fistObj.controls, "exposedUnit").steps(3).to(1).over(300),
                Coro.chain([
                    sleep(150),
                    () => (objFxHeart.objBurst(10, 4)
                        .at(fistObj.getWorldPosition())
                        .coro(function* (self) {
                            self.play(Sfx.Enemy.Miffed.PunchArmAppear.rate(0.9, 1.1));
                        })
                        .show(),
                        true),
                ]),
            ]);
            yield interp(fistObj.controls, "slamUnit").to(1).over(500);
            objAngelMiffedStarburstAttack()
                .at(fistObj.state.slamFistWorldPosition)
                .mixin(
                    mxnRpgAttack,
                    { attacker: obj.status, attack: atks.slamStarburst },
                )
                .show()
                .play(Sfx.Enemy.Miffed.PunchLand.rate(0.9, 1.1));

            obj.speed.at(fistObj === slammingFistRightObj ? 1 : -1, -3);
            yield sleep(250);
            yield interp(fistObj.controls, "exposedUnit").steps(3).to(0).over(300);
            yield sleep(250);
            fistObj.controls.slamUnit = 0;
        },
        *dive(kind: "flame_column" | "default") {
            obj.play(Sfx.Enemy.Miffed.Jump.rate(0.9, 1.1));
            obj.speed.at(obj.mxnDetectPlayer.position.x < obj.x ? -2 : 2, -7);
            yield () => obj.speed.y >= 0;
            obj.play(Sfx.Enemy.Miffed.Pause.rate(0.9, 1.1));
            const attackObj = objAngelMiffedSlamAttack().mixin(
                mxnRpgAttack,
                { attacker: obj.status, attack: atks.bodySlamStarburst },
            ).zIndexed(-1).show(obj);
            obj.gravity = 0;
            obj.status.quirks.isImmuneToPlayerMeleeAttack = true;
            obj.speed.at(0, 0);
            obj.scale.y = -1;
            obj.pivot.y = -25;

            if (kind === "flame_column") {
                obj.play(Sfx.Enemy.Miffed.FlameDiveWarn.rate(0.9, 1.1));
                objFxFormativeBurst(0xf0f000)
                    .at(obj)
                    .mixin(mxnDestroyAfterSteps, 30)
                    .show();
                yield sleep(100);
            }

            yield sleep(250);
            obj.play(Sfx.Enemy.Miffed.Dive.rate(0.9, 1.1));
            obj.gravity = kind === "flame_column" ? 1.33 : 1;
            yield () => obj.speed.y === 0 && obj.isOnGround;

            if (kind === "flame_column") {
                obj.play(Sfx.Enemy.Miffed.FlameDive.rate(0.95, 1.05));
                objAngelMiffedFlameColumnTrail(obj, -1).at(obj).add(-20, 0).show();
                objAngelMiffedFlameColumnTrail(obj, 1).at(obj).add(20, 0).show();
            }

            obj.play(Sfx.Enemy.Miffed.DiveLand.rate(0.9, 1.1));
            obj.status.quirks.isImmuneToPlayerMeleeAttack = false;
            yield interpv(attackObj.scale).steps(4).to(0, 0).over(250);
            attackObj.destroy();
            obj.gravity = 0.2;
            obj.scale.y = 1;
            obj.pivot.y = 0;
        },
        *sprayFlamesAndBackstep() {
            obj.play(Sfx.Enemy.Miffed.SweepBegin);
            yield interpvr(wrappedHeadObj).factor(factor.sine).to(0, 15).over(200);
            for (let i = 0; i < 4; i++) {
                obj.x += i % 2 === 0 ? 1 : -1;
                yield sleepf(3);
            }
            yield interpvr(wrappedHeadObj).to(0, 0).over(70);
            const playerSignX = Math.sign(obj.mxnDetectPlayer.position.x - obj.x) || Rng.intp();
            obj.gravity = 0.0825;
            obj.speed.at(-playerSignX * 2, -4);
            const attackObj = objAngelMiffedFlameSprayAttack(obj, playerSignX).at(0, -32).show(obj);
            obj.isOnGround = false;
            yield* Coro.all([
                () => obj.isOnGround,
                () => attackObj.destroyed,
                interp(obj.speed, "x").to(0).over(1000),
            ]);
            obj.gravity = 0.2;
        },
        *expressSurprise() {
            objFxExpressSurprise().at(obj).add(5, -32).show();
            obj.speed.y = -2;
            yield () => obj.speed.y >= 0 && obj.isOnGround;
        },
        *summonHellSnake(firstTime: boolean) {
            obj.play(Sfx.Enemy.Miffed.Snake.rate(0.9, 1.1));
            obj.sparklesPerFrame = 0.3;
            obj.sparklesTint = 0x800000;
            const eyeRollerObj = objAngelEyes.objEyeRoller(headObj.objects.faceObj.objects.eyesObj).show(obj);
            obj.speed.y = -2;
            headObj.objects.faceObj.objects.mouthObj.controls.frowning = true;

            raisedFistsObj.scale.set(0.75, 0.75);
            yield* Coro.all([
                interpv(raisedFistsObj.scale).steps(2).to(1, 1).over(500),
                () => obj.speed.y >= 0 && obj.isOnGround,
            ]);
            const detectedPositionX = obj.mxnDetectPlayer.position.x;
            const snakeObj = objProjectileHellSnake(
                firstTime ? 1 : Math.max(Rng.float(0.5, 0.7), obj.status.health / obj.status.healthMax),
            )
                .at(detectedPositionX, Math.max(obj.mxnDetectPlayer.position.y, obj.y) + 104)
                .mixin(mxnRpgAttack, { attacker: obj.status, attack: atks.hellSnake })
                .show();

            objFxFormativeBurst(0xff0000)
                .at(snakeObj)
                .show();

            yield () => snakeObj.mxnDischargeable.isCharged;
            yield sleep(100);
            yield* Coro.race([
                sleep(900),
                () => Math.abs(obj.mxnDetectPlayer.position.x - detectedPositionX) > 20,
            ]);
            snakeObj.mxnDischargeable.discharge();
            obj.sparklesPerFrame = 0;
            yield interpv(raisedFistsObj.scale).steps(2).to(0.75, 0.75).over(500);
            raisedFistsObj.scale.set(0, 0);
            yield sleep(500);
            eyeRollerObj.destroy();
            headObj.objects.faceObj.objects.mouthObj.controls.frowning = false;
        },
        *flee() {
            const bounds = obj.mxnEnemy.getProjectileOkBounds();
            let direction = -Math.sign(obj.mxnDetectPlayer.relativePosition.x) || Rng.intp();
            const xDiff = Math.abs(obj.mxnDetectPlayer.relativePosition.x);
            const startHealth = obj.status.health;

            for (let i = 0; i < 5; i++) {
                const isSpecial = i === 4;
                const vspeed = isSpecial ? -3 : -2;
                const distance = isSpecial ? 77 : 60;

                if (bounds && ((obj.x - distance) < bounds.left || (obj.x + distance) > bounds.right)) {
                    direction *= -1;
                }
                if (
                    Math.abs(obj.mxnDetectPlayer.relativePosition.x) < xDiff / 2
                    || obj.status.health < startHealth - 10
                ) {
                    return;
                }

                obj.play(Sfx.Enemy.Miffed[isSpecial ? "FleeSpecial" : "Flee"].rate(0.95, 1.05));
                obj.speed.at(4 * direction, vspeed);
                const frictionObj = container()
                    .step(() => obj.speed.x = approachLinear(obj.speed.x, 0, 0.1))
                    .show(obj);
                yield () => obj.speed.y >= 0 && obj.isOnGround;
                frictionObj.destroy();
                obj.speed.x = 0;
                yield sleepf(1);
            }
        },
        *shootArrow(maximumShotsCount: Integer) {
            for (let i = 0; i < maximumShotsCount; i++) {
                const dx = Math.sign(obj.mxnDetectPlayer.relativePosition.x) || Rng.intp();
                objProjectileArrow({
                    rate: 2,
                    speed: vnew(dx * 10, 0),
                    facing: dx,
                    attack: atks.arrow,
                    attacker: obj.status,
                })
                    .at(obj)
                    .add(dx * 15, -20)
                    .show();

                yield sleep(500);

                obj.mxnEnemy.expressGeneralInjury();

                yield sleep(500);

                if (!conscience.isTargetInShootArrowRange()) {
                    break;
                }
            }
        },
        *throwBomb(pulsesCount: Integer) {
            obj.speed.y = -1.67;
            yield () => obj.speed.y >= 0;

            const analysis = obj.mxnEnemy.getProjectileOkAnalysis();
            let throwDirection = -Math.sign(obj.mxnDetectPlayer.relativePosition.x) || Rng.intp();
            if (analysis) {
                if (analysis.right < 64) {
                    throwDirection = -1;
                }
                else if (analysis.left < 64) {
                    throwDirection = 1;
                }
                else {
                    const right = analysis.right - obj.mxnDetectPlayer.relativePosition.x;
                    const left = analysis.left + obj.mxnDetectPlayer.relativePosition.x;

                    throwDirection = (right - left) > 0 ? 1 : -1;
                }
            }

            obj.play(Sfx.Enemy.Miffed.Bomb.Throw.rate(0.95, 1.05));

            objProjectileDefusableBomb({
                attack: atks.bomb,
                pulsesCount,
                radius: 750,
                attacker: obj.status,
                damageTargetsOnce: true,
            })
                .at(obj)
                .show()
                .speed.at(throwDirection * 6, -2);

            yield sleep(3000);
        },
        *burstRapidly() {
            const warningTints = [theme.tints.map[1]!, blendColor(theme.tints.map[1]!, 0xffffff, 0.5)];
            objFxFormativeBurst(() => Rng.item(warningTints), 1.3)
                .at(obj.getWorldCenter())
                .show();
            for (let i = 0; i < 10; i++) {
                obj.play(Sfx.Enemy.Miffed.RapidWarn.rate(1 + i / 10 + Rng.float(0.05)));
                obj.mxnEnemy.expressGeneralInjury();
                obj.x += i % 2 === 0 ? 2 : -2;
                yield sleep(66);
            }

            obj.speed.y = -1;

            const count = 8;
            const context = mxnRpgAttack.createDamageTargetsContext();

            obj.play(Sfx.Enemy.Miffed.RapidBurst.rate(0.99, 1.01));

            for (let i = 0; i < count; i++) {
                const v = vdeg(i * 360 / count);
                theme.createSprite("burstProjectile")
                    .anchored(0.5, 0.5)
                    .angled(i * 45)
                    .mixin(mxnRpgAttack, {
                        attacker: obj.status,
                        attack: features.has("rapid_burst:mining_style") ? atks.rapidBurstMining : atks.rapidBurst,
                        damageTargetsContext: context,
                        damageTargetsOnce: true,
                    })
                    .mixin(mxnMotion)
                    .coro(function* (self) {
                        self.speed.add(v, 8);
                        const dir = Math.sign(v.x) || Math.sign(v.y);

                        while (true) {
                            yield sleepf(6);
                            self.angle += dir * 45;
                        }
                    })
                    .coro(function* (self) {
                        yield sleepf(40 + i % 4);
                        self.play(Sfx.Enemy.Miffed.RapidBurstEnd.rate(0.5, 0.7));
                        objFxBurst32()
                            .at(self)
                            .tinted(Rng.item(warningTints))
                            .show();
                        self.destroy();
                    })
                    .step(self => self.speed.scale(0.92))
                    .at(obj.getWorldCenter())
                    .add(v, 16)
                    .show();
            }

            yield () => obj.speed.y >= 0 && obj.isOnGround;
        },
    };

    const conscience = {
        isTargetInShootArrowRange() {
            return Math.abs(obj.mxnDetectPlayer.relativePosition.x) > 70
                && !(obj.mxnDetectPlayer.relativePosition.y < -100 && obj.mxnDetectPlayer.speed.y < 0);
        },
        isTargetInRapidBurstRange() {
            return Math.abs(obj.x - obj.mxnDetectPlayer.position.x) < 100
                || Math.abs(obj.x - (obj.mxnDetectPlayer.position.x + obj.mxnDetectPlayer.speed.x * 5)) < 100;
        },
    };

    obj.mixin(mxnRespawnable, () => objAngelMiffed(variantId));

    return obj
        .zIndexed(ZIndex.CharacterEntities)
        .coro(function* (self) {
            const startPosition = self.vcpy();

            let minDetectionScore = 0;
            let iterationsCount = 0;
            let usedHellSnakeFeature = false;

            while (true) {
                if (self.mxnDetectPlayer.detectionScore <= minDetectionScore) {
                    yield () => self.mxnDetectPlayer.detectionScore > minDetectionScore;
                    yield* moves.expressSurprise();
                }

                yield* obj.mxnRpgStatusPotions.dramaUseAppropriatePotion();

                if (
                    iterationsCount > 0 && Rng.float() > 0.25
                    && (features.has("homing_magic_poison") || features.has("homing_magic_flame"))
                ) {
                    yield* moves.castHomingMagic(getHomingMagicVariant(features));
                }

                minDetectionScore = -120;

                if (features.has("flame_spray")) {
                    yield* moves.sprayFlamesAndBackstep();
                }

                if (features.has("fist_slam")) {
                    let fistObjs = [slammingFistLeftObj, slammingFistRightObj];

                    const distanceFromStartPosition = self.x - startPosition.x;
                    if (Math.abs(distanceFromStartPosition) > 100) {
                        fistObjs = distanceFromStartPosition > 0
                            ? [slammingFistLeftObj, slammingFistLeftObj]
                            : [slammingFistRightObj, slammingFistRightObj];
                    }

                    for (const fistObj of fistObjs) {
                        yield* moves.slamFist(fistObj);
                    }
                }

                if (
                    features.has("hell_snake")
                    && obj.status.health < obj.status.healthMax
                    && self.mxnDetectPlayer.isDetected
                ) {
                    yield* moves.summonHellSnake(!usedHellSnakeFeature);
                    usedHellSnakeFeature = true;
                }

                if (features.has("dive")) {
                    yield* moves.dive(obj.status.health / obj.status.healthMax < 0.67 ? "flame_column" : "default");
                }

                if (
                    features.has("shoot_arrow") && conscience.isTargetInShootArrowRange()
                ) {
                    const maximumShotsCount = Math.round(nlerp(3, 1, obj.status.health / obj.status.healthMax));
                    yield* moves.shootArrow(maximumShotsCount);
                }

                if (features.has("rapid_burst") && conscience.isTargetInRapidBurstRange()) {
                    yield* moves.burstRapidly();
                }

                if (features.has("flee")) {
                    yield* moves.flee();
                }

                if (features.has("throw_bomb")) {
                    yield* moves.throwBomb(obj.status.health / obj.status.healthMax < 0.5 ? 3 : 4);
                }

                iterationsCount++;
            }
        });
}

const fistRectangles: Record<number, IRectangle> = {
    2: { x: 79, y: 19, width: 9, height: 10 },
    3: { x: 146 - 90, y: 4, width: 11, height: 9 },
    4: { x: 194 - 180, y: 4, width: 15, height: 13 },
};

function getHomingMagicVariant(features: Set<Feature>): objAngelMiffedHomingBox.Variant {
    if (!features.has("homing_magic_poison")) {
        return "flame";
    }
    if (features.has("homing_magic_flame")) {
        return Rng.choose("flame", "poison");
    }
    return "poison";
}

function objSlammingFist(side: "right" | "left") {
    let slamUnit = 0;

    const indexedSpriteObj = objIndexedSprite(txsFistSlam);
    const fistPositionObj = new Graphics().beginFill(0).at(9, 48).drawRect(0, 0, 1, 1).invisible();

    const obj = container(indexedSpriteObj, fistPositionObj)
        .mixin(mxnIndexedCollisionShape, { indexedSpriteObj, rectangles: fistRectangles })
        .pivoted(59, 41);

    if (side === "right") {
        obj.at(33, 29);
    }
    else {
        obj.at(12, 29);
    }

    const controls = {
        get exposedUnit() {
            return obj.scale.y;
        },
        set exposedUnit(value) {
            obj.scale.x = side === "right" ? value : -value;
            obj.scale.y = value;
        },
        get slamUnit() {
            return slamUnit;
        },
        set slamUnit(value) {
            indexedSpriteObj.textureIndex = value * indexedSpriteObj.textures.length - 1;
            slamUnit = value;
        },
    };

    const state = {
        get slamFistWorldPosition() {
            return fistPositionObj.getWorldPosition();
        },
    };

    controls.exposedUnit = 0;

    return obj.merge({ controls, state });
}

type ObjSlammingFist = ReturnType<typeof objSlammingFist>;

function objAngelMiffedHead(theme: Theme) {
    const faceObj = objAngelMiffedFace(theme).pivoted(-22, -15).mixin(mxnFacingPivot, {
        down: 2,
        left: -3,
        right: 5,
        up: -2,
    });

    return container(
        theme.createSprite("noggin"),
        faceObj,
    )
        .merge({ objects: { faceObj } })
        .mixin(mxnFacingPivot, {
            down: 1,
            left: -2,
            right: 2,
            up: 0,
        });
}

function objAngelMiffedFace(theme: Theme) {
    const eyesObj = theme.createEyesObj();
    const mouthObj = theme.createMouthObj().add(0, 6);

    return container(
        theme.createSprite("faceBehind"),
        eyesObj,
        mouthObj,
        theme.createSprite("faceAbove"),
    ).merge({
        objects: { eyesObj, mouthObj },
    });
}

function objAngelBody(theme: Theme) {
    const leftLegObj = theme.createSprite("leg").add(-2, -1);
    const rightLegObj = theme.createSprite("leg").add(15, -1);
    const legsMaskObj = new Graphics().beginFill(0x000000).drawRect(-16, 8, 58, 12);
    const legsObj = container(leftLegObj, rightLegObj).masked(legsMaskObj);

    return container(legsObj, theme.createSprite("torso").add(-3, 3), legsMaskObj)
        .at(10, 24);
}

function objAngelMiffedStarburstAttack() {
    const shape = new Graphics().beginFill(0).drawRect(-12, -12, 25, 25).invisible();
    const obj = objFxStarburst54();
    shape.show(obj);
    return obj.collisionShape(CollisionShape.DisplayObjects, [shape]).angled(Rng.int(4) * 90);
}

const txsFlameAura = Tx.Enemy.Miffed.FlameAura.split({ width: 72 });

function objAngelMiffedSlamAttack() {
    const shape = new Graphics().beginFill(0).drawRect(-30, -42, 60, 44).invisible();

    return container(
        objIndexedSprite(txsFlameAura).anchored(0.5, 0.5).step(self =>
            self.textureIndex = (self.textureIndex + 0.15) % txsFlameAura.length
        ),
        shape,
    )
        .collisionShape(CollisionShape.DisplayObjects, [shape]);
}

const atks = {
    arrow: RpgAttack.create({
        physical: 55,
    }),
    bodySlamStarburst: RpgAttack.create({
        physical: 40,
    }),
    bomb: RpgAttack.create({
        physical: 125,
    }),
    fistSwing: RpgAttack.create({
        physical: 25,
    }),
    flameBox: RpgAttack.create({
        physical: 30,
    }),
    flameColumn: RpgAttack.create({
        physical: 30,
    }),
    hellSnake: RpgAttack.create({
        physical: 90,
    }),
    poisonBox: RpgAttack.create({
        conditions: {
            poison: {
                value: 5,
            },
        },
    }),
    rapidBurst: RpgAttack.create({
        physical: 30,
    }),
    rapidBurstMining: RpgAttack.create({
        physical: 50,
        styles: ["mining"],
    }),
    slamStarburst: RpgAttack.create({
        physical: 40,
    }),
    sweepOrb: RpgAttack.create({
        physical: 40,
    }),
};

const getPoisonBoxTargetPosition = function () {
    const v = vnew();

    return (detected: mxnDetectPlayer.Context) => v.at(detected.position).add(detected.speed);
}();

function objAngelMiffedHomingBox(attacker: MxnRpgStatus & MxnDetectPlayer, variant: objAngelMiffedHomingBox.Variant) {
    const tint = variant === "poison" ? 0x4A7825 : 0x690000;
    const bright0Tint = variant === "poison" ? 0xffffff : 0xffd92e;
    const bright1Tint = variant === "poison" ? 0x9ae95a : 0xff5e00;
    const burstTint = variant === "poison" ? 0x6DAF36 : 0xc20000;
    const attack = variant === "poison" ? atks.poisonBox : atks.flameBox;

    return objProjectileIndicatedBox(80, 64)
        .mixin(mxnRpgAttack, { attack, attacker: attacker.status })
        .tinted(tint)
        .coro(function* (self) {
            self.play(Sfx.Enemy.Miffed.PoisonAttackAppear.rate(0.95, 1.05));
            yield interpvr(self).factor(factor.sine).to(getPoisonBoxTargetPosition(attacker.mxnDetectPlayer)).over(700);
            const trackBehaviorObj = container()
                .step(() => self.moveTowards(getPoisonBoxTargetPosition(attacker.mxnDetectPlayer), 2).vround())
                .show(self);
            yield () => self.mxnDischargeable.isCharged;
            for (let i = 0; i < 3; i++) {
                self.play(Sfx.Enemy.Miffed.PoisonWarning.rate(1 + i * 0.15));
                self.tint = i === 2 ? bright0Tint : bright1Tint;
                yield sleep(67);
                yield interpc(self, "tint").to(tint).over(100);
            }
            trackBehaviorObj.destroy();
            yield sleep(150);
            self.play(Sfx.Enemy.Miffed.PoisonActive.rate(0.95, 1.05));
            objFxSpiritualRelease.objBurst({ halfWidth: 34, halfHeight: 26, tints: [burstTint] })
                .at(self)
                .show();
            self.mxnDischargeable.discharge();
        });
}

namespace objAngelMiffedHomingBox {
    export type Variant = "poison" | "flame";
}

function objAngelMiffedFlameColumnTrail(attacker: MxnRpgStatus, signX: PolarInt) {
    return objGroundSpawner({
        objFactory: () =>
            objProjectileFlameColumn().mixin(mxnRpgAttack, { attack: atks.flameColumn, attacker: attacker.status }),
        maxDistance: 100,
        speedX: 20 * signX,
    });
}

function objAngelMiffedFlameSprayAttack(attacker: MxnRpgStatus, signX: PolarInt) {
    const tintStart = 0xe05620;
    const tintEnd = 0xf0f000;

    const fizzleTintStart = 0x909090;
    const fizzleTintEnd = 0x505050;

    return container()
        .coro(function* (self) {
            for (let i = 0; i < 0.5; i += 0.05) {
                self.parent.play(Sfx.Enemy.Miffed.SweepOrb.rate(i + 0.5));
                const tintBlend = i * 2;
                const orbObj = objProjectileFlameOrb(
                    blendColor(tintStart, tintEnd, tintBlend),
                    blendColor(fizzleTintStart, fizzleTintEnd, tintBlend),
                )
                    .mixin(mxnRpgAttack, { attacker: attacker.status, attack: atks.sweepOrb })
                    .at(self.getWorldPosition())
                    .show();

                orbObj.speed.at(vrad((-0.5 + i * signX) * Math.PI)).scale(5);

                yield sleepf(4);
            }
            self.destroy();
        });
}
