import { DisplayObject, Graphics, Sprite, Texture } from "pixi.js";
import { OgmoEntities } from "../../../assets/generated/levels/generated-ogmo-project-data";
import { Sfx } from "../../../assets/sounds";
import { Tx } from "../../../assets/textures";
import { Instances } from "../../../lib/game-engine/instances";
import { Coro } from "../../../lib/game-engine/routines/coro";
import { factor, interp, interpv, interpvr } from "../../../lib/game-engine/routines/interp";
import { sleep } from "../../../lib/game-engine/routines/sleep";
import { nlerp } from "../../../lib/math/number";
import { rnew } from "../../../lib/math/rectangle";
import { Rng } from "../../../lib/math/rng";
import { Vector, vnew } from "../../../lib/math/vector-type";
import { container } from "../../../lib/pixi/container";
import { MapRgbFilter } from "../../../lib/pixi/filters/map-rgb-filter";
import { Null } from "../../../lib/types/null";
import { ValuesOf } from "../../../lib/types/values-of";
import { ZIndex } from "../../core/scene/z-index";
import { scene } from "../../globals";
import { mxnFxEmo } from "../../mixins/effects/mxn-fx-emo";
import { mxnDestroyOnStatusDeath } from "../../mixins/mxn-destroy-on-status-death";
import { mxnDetectPlayer } from "../../mixins/mxn-detect-player";
import { mxnEnemy } from "../../mixins/mxn-enemy";
import { mxnEnemyDeathBurst } from "../../mixins/mxn-enemy-death-burst";
import { mxnFacingPivot } from "../../mixins/mxn-facing-pivot";
import { mxnRpgAttack } from "../../mixins/mxn-rpg-attack";
import { mxnSinePivot } from "../../mixins/mxn-sine-pivot";
import { mxnSparkling } from "../../mixins/mxn-sparkling";
import { RpgAttack } from "../../rpg/rpg-attack";
import { RpgEnemyRank } from "../../rpg/rpg-enemy-rank";
import { objFxEmoAura24px } from "../effects/obj-fx-emo-aura-24px";
import { playerObj } from "../obj-player";
import { objPipe } from "../obj-terrain";
import { objProjectileCircle } from "../projectiles/obj-projectile-circle";
import { objProjectileEvilSpirit } from "../projectiles/obj-projectile-evil-spirit";
import { objProjectilePoisonSprite } from "../projectiles/obj-projectile-poison-sprite";
import { objProjectileSadCloud } from "../projectiles/obj-projectile-sad-cloud";
import { StepOrder } from "../step-order";
import { objIndexedSprite } from "../utils/obj-indexed-sprite";
import { AngelThemeTemplate } from "./angel-theme-template";
import { objAngelMouth } from "./obj-angel-mouth";

const txsShieldPreview = Tx.Enemy.Chill.ShieldPreview.split({ width: 34 });

const themes = (function () {
    const [torsoTx0, legsTx0, armsTx0] = Tx.Enemy.Chill.Body.split({ count: 3 });
    const [torsoTx1, _, armsTx1] = Tx.Enemy.Chill.Body1.split({ count: 3 });

    const template = AngelThemeTemplate.create(
        {
            eyes: {
                defaultEyelidRestingPosition: 6,
                eyelidsTint: 0xE02020,
                gap: 20,
                pupilRestStyle: {
                    kind: "cross_eyed",
                    offsetFromCenter: 5,
                },
                pupilsTx: Tx.Enemy.Chill.Pupil0,
                pupilsTint: 0x000000,
                scleraTx: Tx.Enemy.Chill.Sclera0,
            },
            mouth: {
                negativeSpaceTint: 0x000000,
                teethCount: 3,
                toothGapWidth: 2,
                txs: objAngelMouth.txs.w36,
            },
            sprites: {
                torso: torsoTx0,
                legs: legsTx0,
                arms: armsTx0,
                armsRaised: Tx.Enemy.Chill.ArmsRaised,
                head: Tx.Enemy.Chill.Head0,
                face: Texture.EMPTY,
                eyebrow0: Texture.EMPTY,
                eyebrow1: Texture.EMPTY,
            },
            tints: {
                map: [0x990000, 0xff6600, 0xffd000] as MapRgbFilter.Map,
            },
        },
    );

    return {
        common: template.createTheme(),
        elderGay: template.createTheme(
            {
                eyes: {
                    eyelidsTint: 0xC20046,
                    pupilsTint: 0x0000ff,
                },
                mouth: {
                    txs: objAngelMouth.txs.rounded16weight3,
                    negativeSpaceTint: 0x0000ff,
                },
                sprites: {
                    torso: torsoTx1,
                    legs: Tx.Enemy.Chill.LegsHanging,
                    arms: armsTx1,
                    armsRaised: Tx.Enemy.Chill.ArmsRaised1,
                    face: Tx.Enemy.Chill.Face1,
                    eyebrow0: Tx.Enemy.Chill.Eyebrow0,
                    eyebrow1: Tx.Enemy.Chill.Eyebrow1,
                    head: Tx.Enemy.Chill.Head1,
                },
                tints: {
                    map: [0x947dcc, 0x4d150e, 0x150c68] as MapRgbFilter.Map,
                },
            },
            {
                eyes: obj => obj.add(0, 15),
                mouth: (obj) => obj.add(0, 10),
                sprites: {
                    legs: (obj) => obj.add(0, 38),
                },
            },
        ),
    };
})();

const ranks = {
    level0: RpgEnemyRank.create({
        status: {
            healthMax: 999,
        },
        loot: {
            tier0: [
                { kind: "valuables", min: 100, max: 150, deltaPride: -10, weight: 30 },
                { kind: "pocket_item", count: 3, id: "ComputerChip", weight: 30 },
                { kind: "pocket_item", count: 5, id: "ComputerChip", weight: 20 },
                { kind: "flop", min: 59, max: 68, count: 5, weight: 20 },
            ],
            tier1: [
                { kind: "equipment", id: "PoisonRing", weight: 10 },
                { kind: "equipment", id: "RichesRing", weight: 10 },
                { kind: "equipment", id: "YellowRichesRing", weight: 10 },
                { kind: "equipment", id: "PoisonBonusPhysicalAttack", weight: 10 },
                { kind: "potion", id: "RestoreHealth", count: 5, weight: 10 },
                { kind: "nothing", weight: 50 },
            ],
        },
    }),
    level1: RpgEnemyRank.create({
        status: {
            healthMax: 999,
        },
        loot: {
            tier0: [
                { kind: "valuables", min: 150, max: 255, deltaPride: -10 },
            ],
        },
    }),
};

type Feature = "shield" | "cry" | "vortex" | "evil_spirit" | "surround_poison";

type Theme = ValuesOf<typeof themes>;

const variants = {
    level0: {
        rank: ranks.level0,
        theme: themes.common,
        features: new Set<Feature>(["shield", "evil_spirit", "surround_poison"]),
    },
    level1: {
        rank: ranks.level1,
        theme: themes.elderGay,
        features: new Set<Feature>(["cry", "vortex", "evil_spirit"]),
    },
};

export function objAngelChill(entity: OgmoEntities.EnemyChill) {
    const { rank, theme, features } = variants[entity.values.variant] ?? variants.level0;

    const bodyObj = objAngelChillBody(theme);

    const hurtboxes = [
        new Graphics().beginFill(0xff0000).drawRect(-50, -32, 100, 42).invisible(),
        new Graphics().beginFill(0xffff00).drawRect(-32, 10, 64, 53).invisible(),
    ];

    let surroundPoisonsPerformed = 0;

    const moves = {
        *summonEvilSpirit() {
            enemyObj.play(Sfx.Enemy.Chill.EvilSpiritSummon.rate(0.9, 1.1));
            const auraObj = objFxEmoAura24px().at(0, -26).show(enemyObj);
            const evilSpiritObj = objProjectileEvilSpirit(playerObj)
                .mixin(mxnRpgAttack, { attack: atkAoe, attacker: enemyObj.status })
                .at(enemyObj)
                .add(0, -32)
                .show();
            yield* Coro.all([
                interp(headObj.objAngelChillHead.mouthObj.mxnSpeakingMouth, "agapeUnit").to(1).over(333),
                sleep(Rng.int(1250, 2000)),
            ]);
            auraObj.destroy();
            evilSpiritObj.mxnDischargeable.charge();
            yield () => evilSpiritObj.mxnDischargeable.isDischarged;
            yield interp(headObj.objAngelChillHead.mouthObj.mxnSpeakingMouth, "agapeUnit").to(0).over(333);
        },
        *cry() {
            const auraObj = objFxEmoAura24px()
                .at(0, -26)
                .mixin(mxnSparkling)
                .show(enemyObj);
            auraObj.sparklesTint = 0x404069;
            auraObj.sparklesPerFrame = 0.2;

            const dx = Rng.intp();

            const target = {
                position: vnew(enemyObj).add(dx * 250, -50),
            };

            target.position.y = Math.min(
                target.position.y,
                enemyObj.mxnDetectPlayer.position.y - 30,
            );

            enemyObj.play(Sfx.Enemy.Chill.CloudSummon.rate(0.9, 1.1));

            const cloudObj = objProjectileSadCloud({
                target,
                attack: atks.cryDrip,
                attacker: enemyObj.status,
            })
                .at(enemyObj)
                .show();

            headObj.objAngelChillHead.mouthObj.controls.frowning = true;

            yield () => cloudObj.mxnDischargeable.isCharged;
            cloudObj.mxnDischargeable.discharge();
            yield interpvr(target.position).translate(500 * -dx, 0).over(3000);

            headObj.objAngelChillHead.mouthObj.controls.frowning = false;
            cloudObj.destroy();
            auraObj.destroy();
        },
        *emoVortex() {
            bodyObj.objAngelChillBody.armsRaised = true;
            const vortexObj = objAngelChillEmoVortex()
                .mixin(mxnRpgAttack, { attack: atks.emoVortex, attacker: enemyObj.status })
                .at(enemyObj)
                .add(0, -430)
                .show();
            yield () => vortexObj.destroyed;
            bodyObj.objAngelChillBody.armsRaised = false;
        },
        _getPoisonPositions(): Vector[] {
            const okBounds = enemyObj.mxnEnemy.getProjectileOkBounds();

            if (!okBounds) {
                return [];
            }

            const bounds = rnew(okBounds);

            if (enemyObj.mxnDetectPlayer.position.y < bounds.bottom - 8) {
                return [
                    ...(enemyObj.mxnEnemy.getProjectileOkObj()?.collidesAll(Instances(objPipe)) ?? [])
                        .map(pipeObj => vnew(pipeObj).add(pipeObj.width / 2, -16).vround()),
                    enemyObj.vcpy().add(0, -140),
                ];
            }

            const result = new Array<Vector>();

            for (let x = enemyObj.x - 40; x >= bounds.x; x -= 80) {
                result.push(vnew(x, bounds.bottom - 16));
            }

            for (let x = enemyObj.x + 40; x <= bounds.right; x += 80) {
                result.push(vnew(x, bounds.bottom - 16));
            }

            return result;
        },
        *surroundPoison() {
            const poisonPositions = moves._getPoisonPositions();

            bodyObj.objAngelChillBody.armsRaised = true;

            let projectileObj = Null<DisplayObject>();

            const surroundPoisonId = ++surroundPoisonsPerformed;
            const isCancelled = () => surroundPoisonsPerformed !== surroundPoisonId;

            for (const position of poisonPositions) {
                const remainingHealthUnit = enemyObj.status.health / enemyObj.status.healthMax;
                const pulsesCount = Math.round(nlerp(2, 4, remainingHealthUnit));
                projectileObj = objProjectilePoisonSprite({
                    rate: 1.8,
                    pulsesCount,
                    attack: atks.poisonCloud,
                    attacker: enemyObj.status,
                    isCancelled,
                })
                    .at(position)
                    .show();
            }

            yield () => !projectileObj || projectileObj.destroyed;

            bodyObj.objAngelChillBody.armsRaised = false;

            yield sleep(500);
        },
        *shieldWithWeakpoint() {
            movesState.isShielding = true;
            const leftAoeObj = new Graphics()
                .beginFill(0xff0000)
                .drawRect(0, 0, 32, 134)
                .at(-90, -134)
                .mixin(mxnRpgAttack, { attack: atkAoe, attacker: enemyObj.status })
                .mixin(mxnShield)
                .merge({ initialScale: vnew(1, 0) });

            const topAoeObj = new Graphics()
                .beginFill(0xff0000)
                .drawRect(-90, -134, 166, 32)
                .pivoted(76, 0)
                .at(76, 0)
                .mixin(mxnRpgAttack, { attack: atkAoe, attacker: enemyObj.status })
                .mixin(mxnShield)
                .merge({ initialScale: vnew(0, 1) });

            const rightAoeObj = new Graphics()
                .beginFill(0xff0000)
                .drawRect(55, -134, 32, 134)
                .mixin(mxnRpgAttack, { attack: atkAoe, attacker: enemyObj.status })
                .mixin(mxnShield)
                .merge({ initialScale: vnew(1, 0) });

            const rootObj = container(leftAoeObj, topAoeObj, rightAoeObj)
                .mixin(mxnFxEmo)
                .at(enemyObj)
                .show();

            function flipShield() {
                rootObj.scale.x *= -1;
                rootObj.pivot.x = rootObj.scale.x < 0 ? -3 : 0;
            }

            const aoeObjs = [rightAoeObj, topAoeObj, leftAoeObj];
            const reversedAoeObjs = [...aoeObjs].reverse();

            for (const obj of aoeObjs) {
                obj.scale.at(obj.initialScale);
            }

            if (movesState.shieldsCount % 2 === 1) {
                flipShield();
            }

            for (const obj of aoeObjs) {
                enemyObj.play(Sfx.Enemy.Chill.Build.rate(0.95, 1.05));
                yield interpv(obj.scale).factor(factor.sine).to(1, 1).over(1000);
                yield sleep(1000);
            }

            flipShield();

            for (const obj of reversedAoeObjs) {
                enemyObj.play(Sfx.Enemy.Chill.Unbuild.rate(0.95, 1.05));
                yield interpv(obj.scale).to(obj.initialScale).over(1000);
            }

            rootObj.destroy();
            movesState.isShielding = false;
            movesState.shieldsCount++;
        },
    };

    const movesState = {
        isShielding: false,
        shieldsCount: 0,
    };

    const soulAnchorObj = new Graphics().beginFill(0).drawRect(0, 0, 1, 1).at(0, 10).invisible();

    const headObj = objAngelChillHead(theme)
        .at(-6, 8);
    const rgbObj = container(bodyObj, headObj, ...hurtboxes, soulAnchorObj)
        .pivoted(-6, 70)
        .filtered(new MapRgbFilter(...theme.tints.map));

    const enemyObj = container(rgbObj)
        .mixin(mxnDetectPlayer)
        .mixin(mxnEnemy, { hurtboxes, rank, soulAnchorObj })
        .mixin(mxnEnemyDeathBurst, { map: theme.tints.map })
        .coro(function* (self) {
            if (!features.has("shield")) {
                return;
            }

            while (true) {
                yield () => !movesState.isShielding;
                const dx = movesState.shieldsCount % 2 === 0 ? 1 : -1;

                const previewObj = objIndexedSprite(txsShieldPreview)
                    .coro(function* (self) {
                        while (true) {
                            yield interp(self, "textureUnit").to(1).over(333);
                            yield interp(self, "textureUnit").to(0).over(333);
                        }
                    })
                    .mixin(mxnDestroyOnStatusDeath, self.status)
                    .anchored(0.5, 0.5)
                    .at(self)
                    .add(dx < 0 ? -75 : 70, 2)
                    .zIndexed(ZIndex.TerrainDecals)
                    .show();

                yield () => movesState.isShielding;
                yield interp(previewObj, "alpha").steps(3).to(0).over(333);
                previewObj.destroy();
            }
        })
        .coro(function* (self) {
            let previousFeature = Null<Feature>();

            while (true) {
                const cycleFeaturesSet = new Set(features);
                const remainingHealthUnit = self.status.health / self.status.healthMax;
                if (remainingHealthUnit < 0.5) {
                    cycleFeaturesSet.delete("cry");
                }

                for (const feature of Rng.shuffle([...cycleFeaturesSet])) {
                    yield () => self.mxnDetectPlayer.isDetected;
                    if (remainingHealthUnit < 0.5 && feature === "vortex") {
                        yield* Coro.all([
                            moves.emoVortex(),
                            moves.cry(),
                        ]);
                    }
                    else if (feature === "vortex") {
                        yield* moves.emoVortex();
                    }
                    else if (feature === "cry" && previousFeature !== "cry") {
                        yield* moves.cry();
                    }
                    else if (feature === "evil_spirit") {
                        yield* moves.summonEvilSpirit();
                    }
                    else if (feature === "shield") {
                        yield* moves.shieldWithWeakpoint();
                    }
                    else if (feature === "surround_poison" && previousFeature !== "surround_poison") {
                        yield* moves.surroundPoison();
                        if (remainingHealthUnit < 0.8 && Rng.bool()) {
                            yield* moves.surroundPoison();
                        }
                    }
                    previousFeature = feature;
                }

                yield* enemyObj.mxnRpgStatusPotions.dramaUseAppropriatePotion();
            }
        }, -2);

    return enemyObj;
}

function objAngelChillBody(theme: Theme) {
    const api = {
        armsRaised: false,
    };

    return container(
        theme.createSprite("torso"),
        theme.createSprite("legs"),
        theme.createSprite("arms")
            .mixin(mxnFacingPivot, { down: 1, up: -3, right: 3, left: -3 })
            .step(self => self.visible = !api.armsRaised),
        theme.createSprite("armsRaised")
            .at(-27, -9)
            .step(self => self.visible = api.armsRaised),
    )
        .merge({ objAngelChillBody: api })
        .pivoted(50, -10);
}

function objAngelChillHead(theme: Theme) {
    const mouthObj = theme.createMouthObj();
    const eyesObj = theme.createEyesObj();
    return container(
        container(
            theme.createSprite("head").anchored(0.5, 0.8),
            container(
                theme.createSprite("face").anchored(0.5, 0.8),
                mouthObj.add(0, -8),
                eyesObj.add(0, -24),
                theme.createSprite("eyebrow0")
                    .add(-51, -48)
                    .mixin(mxnSinePivot),
                theme.createSprite("eyebrow1")
                    .add(-51, -48)
                    .mixin(mxnSinePivot),
            )
                .mixin(mxnFacingPivot, { down: 6, up: -6, right: 6, left: -6 }),
        ),
    )
        .mixin(mxnFacingPivot, { down: 3, up: 0, right: 5, left: -5 })
        .merge({ objAngelChillHead: { eyesObj, mouthObj } });
}

function objAngelChillEmoVortex() {
    return objProjectileCircle()
        .mixin(mxnFxEmo)
        .coro(function* (self) {
            Sfx.Enemy.Chill.VortexSummon.play();
            const auraObj = objAngelChillEmoVortexAura(self)
                .zIndexed(ZIndex.TerrainDecals - 1)
                .show();
            yield* Coro.all([
                interpv(self.scale).to(100, 100).over(4000),
                interpvr(self).factor(factor.sine).translate(0, 350).over(4000),
            ]);
            auraObj.objAngelChillEmoVortexAura.dying = true;
            self.play(Sfx.Enemy.Chill.VortexHold.rate(0.95, 1.05));
            yield sleep(333);
            self.play(Sfx.Enemy.Chill.VortexFinish.rate(0.95, 1.05));
            yield interpv(self.scale).factor(factor.sine).to(0, 0).over(200);
            self.destroy();
        })
        .zIndexed(ZIndex.TerrainDecals);
}

function objAngelChillEmoVortexAura(parentObj: DisplayObject) {
    const api = {
        dying: false,
    };

    return Sprite.from(Tx.Enemy.Chill.VortexAura)
        .merge({ objAngelChillEmoVortexAura: api })
        .anchored(0.5, 0.5)
        .scaled(600, 5)
        .step(self => {
            if (!parentObj.destroyed) {
                self.at(scene.camera.x + 250, Math.max(scene.camera.y - 40, parentObj.y));
            }
        }, StepOrder.BeforeCamera)
        .coro(function* (self) {
            self.alpha = 0;
            yield interp(self, "alpha").steps(4).to(0.5).over(500);
            yield () => parentObj.destroyed || api.dying;
            yield interp(self, "alpha").steps(4).to(0).over(500);
            self.destroy();
        });
}

function mxnShield(obj: DisplayObject) {
    return obj
        .mixin(mxnSparkling)
        .step((self) => {
            const hasScale = obj.scale.x !== 0 && obj.scale.y !== 0;
            self.sparklesPerFrame = hasScale ? 2 : 0;
            if (obj.is(mxnRpgAttack)) {
                obj.isAttackActive = hasScale;
            }
        }, -1);
}

const atkAoe = RpgAttack.create({
    emotional: 50,
});

const atks = {
    cryDrip: RpgAttack.create({
        emotional: 20,
        conditions: {
            wetness: {
                tint: 0xCECEE4,
                value: 10,
            },
        },
    }),
    emoVortex: RpgAttack.create({
        emotional: 90,
    }),
    poisonCloud: RpgAttack.create({
        conditions: {
            poison: {
                value: 3,
            },
        },
    }),
};
