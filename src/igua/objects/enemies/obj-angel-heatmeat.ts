import { Graphics, Sprite, Texture } from "pixi.js";
import { Sfx } from "../../../assets/sounds";
import { Tx } from "../../../assets/textures";
import { Sound } from "../../../lib/game-engine/audio/sound";
import { Instances } from "../../../lib/game-engine/instances";
import { interp } from "../../../lib/game-engine/routines/interp";
import { sleep, sleepf } from "../../../lib/game-engine/routines/sleep";
import { approachLinear, nlerp } from "../../../lib/math/number";
import { PolarInt } from "../../../lib/math/number-alias-types";
import { rnew } from "../../../lib/math/rectangle";
import { Rng } from "../../../lib/math/rng";
import { vnew } from "../../../lib/math/vector-type";
import { container } from "../../../lib/pixi/container";
import { ForceTintFilter } from "../../../lib/pixi/filters/force-tint-filter";
import { MapRgbFilter } from "../../../lib/pixi/filters/map-rgb-filter";
import { DataPotion } from "../../data/data-potion";
import { scene } from "../../globals";
import { mxnFxSpawnMany } from "../../mixins/effects/mxn-fx-spawn-many";
import { mxnDestroyAfterSteps } from "../../mixins/mxn-destroy-after-steps";
import { mxnDestroyOnEmpty } from "../../mixins/mxn-destroy-on-empty";
import { mxnDestroyOnStatusDeath } from "../../mixins/mxn-destroy-on-status-death";
import { mxnDetectPlayer } from "../../mixins/mxn-detect-player";
import { mxnEnemy } from "../../mixins/mxn-enemy";
import { mxnEnemyDeathBurst } from "../../mixins/mxn-enemy-death-burst";
import { mxnFacingPivot } from "../../mixins/mxn-facing-pivot";
import { mxnMotion } from "../../mixins/mxn-motion";
import { mxnPhysics } from "../../mixins/mxn-physics";
import { mxnRpgAttack } from "../../mixins/mxn-rpg-attack";
import { mxnRpgStatusBodyPart } from "../../mixins/mxn-rpg-status-body-part";
import { mxnSparkling } from "../../mixins/mxn-sparkling";
import { mxnVoiceActed } from "../../mixins/mxn-voice-acted";
import { RpgAttack } from "../../rpg/rpg-attack";
import { RpgEnemyRank } from "../../rpg/rpg-enemy-rank";
import { RpgHotDogs } from "../../rpg/rpg-hot-dogs";
import { RpgStatus } from "../../rpg/rpg-status";
import { CooldownSet } from "../../utils/cooldown-set";
import { PriorityList } from "../../utils/priority-list";
import { objCollectiblePotion } from "../collectibles/obj-collectible-potion";
import { objFxFlameSmall } from "../effects/obj-fx-flame-small";
import { objFxRipple } from "../effects/obj-fx-ripple";
import { objFxSmokeSmall } from "../effects/obj-fx-smoke-small";
import { objFxSteamCloud } from "../effects/obj-fx-steam-cloud";
import { objEphemeralSprite } from "../obj-ephemeral-sprite";
import { playerObj } from "../obj-player";
import { objProjectileFlameEmber } from "../projectiles/obj-projectile-flame-ember";
import { objProjectileSaw } from "../projectiles/obj-projectile-saw";
import { objRegionCopy } from "../utils/obj-region-copy";
import { AngelThemeTemplate } from "./angel-theme-template";
import { objAngelMouth } from "./obj-angel-mouth";

const [
    txNoggin,
    txUnicorn,
    txDuocorn,
    txEars,
    txHair,
    _,
    txNose,
    __,
] = Tx.Enemy.Heatmeat.Head.split({ width: 56 });

const [
    txTorso,
    txTorsoAirborne,
] = Tx.Enemy.Heatmeat.Torso.split({ width: 56 });

const txsArmsRaised = Tx.Enemy.Heatmeat.Arms.split({ width: 56 });

const themes = (() => {
    const heatTemplate = AngelThemeTemplate.create({
        // TODO not used yet
        eyes: {
            defaultEyelidRestingPosition: 0,
            eyelidsTint: 0xFFB5E3,
            gap: 9,
            pupilRestStyle: { kind: "cross_eyed", offsetFromCenter: 0 },
            pupilsTx: Tx.Enemy.Heatmeat.PupilSad,
            pupilsTint: 0x000000,
            pupilsMirrored: true,
            scleraTx: Tx.Enemy.Heatmeat.ScleraSad,
            sclerasMirrored: true,
        },
        // TODO not used yet
        mouth: {
            negativeSpaceTint: 0x000000,
            teethCount: 2,
            toothGapWidth: 1,
            txs: objAngelMouth.txs.rounded14b,
        },
        sprites: {
            hair: txHair,
            horn: txUnicorn,
        },
        tints: {
            burstMap: [0xFFB5E3, 0xCD4423, 0x305DFF] as MapRgbFilter.Map,
            map: [0xFFB5E3, 0xFF3D50, 0xCD4423] as MapRgbFilter.Map,
        },
    }, {
        sprites: {
            hair: obj => obj.tinted(0x305DFF),
        },
    });

    return {
        heat: heatTemplate.createTheme(),
        meat: heatTemplate.createTheme(
            {
                eyes: {
                    pupilsTx: Tx.Enemy.Heatmeat.PupilAngry,
                    scleraTx: Tx.Enemy.Heatmeat.ScleraAngry,
                },
                sprites: {
                    horn: txDuocorn,
                },
                tints: {
                    burstMap: [0xFFB5E3, 0x657823, 0x00DB19],
                    map: [0xFFB5E3, 0xFF3D50, 0x657823],
                },
            },
            {
                eyes: obj => obj.add(0, -1),
                sprites: {
                    hair: obj => obj.tinted(0x00DB19),
                },
            },
        ),
    };
})();

namespace themes {
    export type Type = typeof themes["heat"];
}

const ranks = {
    heat: RpgEnemyRank.create({
        status: {
            healthMax: 200,
        },
    }),
    meat: RpgEnemyRank.create({
        status: {
            healthMax: 200,
        },
    }),
};

export type Feature = "overheat_retaliation" | "overheat_aura" | "hot_dog_burial" | "trap_poison";

const variants = {
    heat: {
        rank: ranks.heat,
        theme: themes.heat,
        features: new Set<Feature>(["overheat_retaliation", "overheat_aura"]),
        aggressiveHorizontalDirection: 1,
    },
    meat: {
        rank: ranks.meat,
        theme: themes.meat,
        features: new Set<Feature>(["hot_dog_burial", "trap_poison"]),
        aggressiveHorizontalDirection: -1,
    },
};

const consts = {
    wallHitsUntilFallStart: 2,
};

const atks = {
    aura: RpgAttack.create({
        conditions: {
            overheat: {
                value: 1,
                damage: 50,
            },
        },
    }),
    saw: RpgAttack.create({
        physical: 75,
    }),
    retaliation: RpgAttack.create({
        conditions: {
            overheat: {
                value: 90,
                damage: 25,
            },
        },
    }),
    burialHotDog: RpgAttack.create({
        physical: 30,
    }),
};

export function objAngelHeatmeat(variantId: objAngelHeatmeat.VariantId) {
    const { rank, theme, features, aggressiveHorizontalDirection } = variants[variantId];

    const hurtboxObjs = [
        new Graphics().beginFill(0xff0000).drawRect(6, 17, 43, 25),
        new Graphics().beginFill(0xff0000).drawRect(15, 37, 25, 44)
            .mixin(mxnRpgStatusBodyPart, { defenses: { physical: 99, overheat: 0 } }),
    ]
        .map(obj => obj.invisible());

    const soulAnchorObj = new Graphics().beginFill(0xff0000).drawRect(26, 52, 1, 1).invisible();

    const puppetObj = objPuppetHeatmeat(theme);

    const api = {
        isActive: false,
        playMessage(messageId: objAngelHeatmeat.MessageId) {
            if (!puppetObj.objPuppetHeatmeat.mouthObj.destroyed) {
                if (messageId === "Lament" || messageId === "OwMyBack") {
                    puppetObj.objPuppetHeatmeat.mouthObj.controls.frowning = true;
                }
            }
            const sfx = messageSfxs[variantId][messageId];
            return puppetObj.objPuppetHeatmeat.mouthObj.mxnVoiceActed.play(sfx);
        },
    };

    const state = {
        isFlying: true,
        wallHitsUntilFall: consts.wallHitsUntilFallStart,
        canRetaliate: true,
    };

    return container(
        container(
            puppetObj,
            ...hurtboxObjs,
            soulAnchorObj,
        )
            .pivoted(27, 60),
    )
        .mixin(mxnSparkling)
        .mixin(mxnPhysics, { gravity: 0, physicsRadius: 15, debug: false })
        .mixin(mxnDetectPlayer)
        .mixin(mxnEnemy, { hurtboxes: hurtboxObjs, rank, soulAnchorObj })
        .mixin(mxnEnemyDeathBurst, { map: theme.tints.burstMap })
        .handles("moved", (self, event) => {
            if (event.hitWall && state.isFlying && Math.abs(event.previousSpeed.x) > 0.7) {
                self.mxnEnemy.expressGeneralInjury();
                api.playMessage("OwMyBack");
                state.wallHitsUntilFall--;

                const dx = Math.sign(event.previousSpeed.x);
                self.speed.x = -0.7 * event.previousSpeed.x;

                const poseRef = puppetObj.objPuppetHeatmeat.posePriorityList.add({
                    kind: "back_injury",
                    wallFacingPolar: dx,
                }, 5);

                objFxWallImpact()
                    .scaled(dx, 1)
                    .at(self)
                    .add(20 * dx, 0)
                    .show();

                self.coro(function* () {
                    yield sleep(500);
                    poseRef.remove();
                });

                if (state.wallHitsUntilFall <= 0) {
                    state.isFlying = false;
                }
            }
        })
        .handles("damaged", (self, event) => {
            // TODO I think it's time to invent a knockback mixin or something...
            if (!self.isOnGround && event.impactSpeed) {
                if (event.impactSpeed.y < 0) {
                    event.impactSpeed.y *= 0.9;
                }
                self.speed.add(event.impactSpeed);
            }
        })
        .coro(function* (self) {
            while (true) {
                let ticks = Rng.int(9999);
                const ghostlyObj = container()
                    .step(() => {
                        const bounds = self.mxnEnemy.getProjectileOkBounds();
                        let offset = 0;
                        if (bounds && self.y <= bounds.bottom - 96) {
                            offset = 1;
                        }
                        const targetSpeedY = Math.sin(ticks++ / 14) * 0.3 + offset;
                        self.speed.y = approachLinear(self.speed.y, targetSpeedY, 0.1);
                    })
                    .show(self);
                yield () => !state.isFlying;
                ghostlyObj.destroy();
                self.gravity = 0.3;
                yield () => state.isFlying;
                state.wallHitsUntilFall = consts.wallHitsUntilFallStart;
                self.gravity = 0;
                yield interp(self.speed, "y").to(-1).over(1000);
                yield sleep(500);
            }
        })
        .coro(function* (self) {
            while (true) {
                yield () => !state.isFlying && self.isOnGround;
                yield sleep(Rng.int(500, 1100));

                const position = vnew(0, -16);

                const rippleObj = objFxRipple(
                    {
                        radius: 0,
                        stroke: 1,
                        tint: 0x000000,
                    },
                    {
                        radius: 47,
                        stroke: 2,
                        tint: 0x000000,
                    },
                )
                    .mxnFxFactor
                    .play(666)
                    .at(position)
                    .show(self);

                self.play(Sfx.Enemy.Heatmeat.SawLoad);

                yield () => rippleObj.destroyed;
                self.play(Sfx.Enemy.Heatmeat.SawAppear.rate(0.95, 1.05));
                const sawObj = objProjectileSaw()
                    .mixin(mxnRpgAttack, { attack: atks.saw, attacker: self.status })
                    .at(position)
                    .show(self);
                self.status.quirks.isImmuneToPlayerMeleeAttack = true;
                yield sleep(1000);
                sawObj.destroy();
                self.status.quirks.isImmuneToPlayerMeleeAttack = false;
                state.isFlying = true;
            }
        })
        .track(objAngelHeatmeat)
        .coro(function* (self) {
            if (!features.has("overheat_retaliation")) {
                return;
            }

            let stepsSinceDamaged = 9999;

            for (const heatmeatObj of Instances(objAngelHeatmeat)) {
                heatmeatObj.handles("damaged", (_, event) => {
                    if (event.rejected || !state.canRetaliate || self.destroyed) {
                        return;
                    }

                    objAngelHeatmeatRetaliationAttack(self.status)
                        .at(puppetObj.objPuppetHeatmeat.flameObj.getWorldCenter())
                        .show();

                    stepsSinceDamaged = 0;
                    puppetObj.objPuppetHeatmeat.flameVisibleUnit = 1;
                });
            }

            self.step(() => {
                stepsSinceDamaged++;
                puppetObj.objPuppetHeatmeat.flameVisibleUnit = approachLinear(
                    puppetObj.objPuppetHeatmeat.flameVisibleUnit,
                    state.canRetaliate ? 1 : 0,
                    0.1,
                );
            });
        })
        .coro(function* (self) {
            if (!features.has("overheat_aura")) {
                return;
            }

            while (true) {
                state.canRetaliate = true;
                yield sleep(10_000);
                const bounds = self.mxnEnemy.getProjectileOkBounds();
                if (bounds) {
                    state.canRetaliate = false;
                    const auraObj = objRegionCopy(bounds)
                        .mixin(mxnRpgAttack, { attacker: self.status, attack: atks.aura })
                        .mixin(mxnFxSpawnMany, { perFrame: 1, spawnObj: objFxSteamCloud })
                        .show();
                    yield sleep(20_000);
                    auraObj.destroy();
                }
                yield sleep(5_000);
            }
        })
        .coro(function* (self) {
            const moveFeatures = ["hot_dog_burial", "trap_poison"] satisfies Array<Feature>;
            type MoveFeature = typeof moveFeatures[number];

            const thisMoveFeatures = moveFeatures.filter(feature => features.has(feature));

            if (thisMoveFeatures.length < 1) {
                return;
            }

            const movesCooldownSet = new CooldownSet<MoveFeature>(...thisMoveFeatures);
            movesCooldownSet.consume("trap_poison", 60 * 8);

            self.step(() => movesCooldownSet.tick());

            while (true) {
                yield () => movesCooldownSet.areAnyAvailable;
                for (const feature of Rng.shuffle(movesCooldownSet.availableValues)) {
                    yield () => self.mxnDetectPlayer.isDetected && api.isActive;
                    const okBounds = self.mxnEnemy.getProjectileOkBounds();
                    if (!okBounds) {
                        yield sleep(1000);
                        continue;
                    }

                    const bounds = rnew(okBounds);

                    if (feature === "hot_dog_burial") {
                        const pose = puppetObj.objPuppetHeatmeat.armPosePriorityList.add({ kind: "summon" }, 1);
                        yield sleepf(30);
                        const hotDogTxs = getIncrementalHotDogTxs();
                        const variant = Rng.choose("instant", "gradual");
                        const playerX = self.mxnDetectPlayer.position.x;

                        const hotDogsObj = container()
                            .mixin(mxnDestroyOnStatusDeath, self.status)
                            .mixin(mxnDestroyOnEmpty)
                            .at(playerX, bounds.bottom + 32)
                            .show();

                        for (let i = 0; i < hotDogTxs.length; i++) {
                            const sign = (variant === "gradual" ? 1 : -1) * aggressiveHorizontalDirection;
                            const dx = Math.round(nlerp(-64 * sign, 64 * sign, i / (hotDogTxs.length - 1)));
                            const filter = new ForceTintFilter(0x00ff00, 1);
                            const hotDogObj = Sprite.from(hotDogTxs[i])
                                .anchored(0.5, 0.5)
                                .at(dx, 0)
                                .filtered(filter)
                                .show(hotDogsObj);
                            hotDogObj.play(Sfx.Enemy.Heatmeat.SummonHotDog.rate(1 + i / 5));
                            yield interp(filter, "factor").steps(3).to(0).over(250);
                        }

                        if (variant === "instant") {
                            for (let i = 0; i < 4; i++) {
                                hotDogsObj.x += (i % 2) * 2 - 1;
                                hotDogsObj.play(Sfx.Enemy.Heatmeat.SummonHotDog.rate(2 + i / 4));
                                yield sleepf(5);
                            }
                        }

                        for (let i = 0; i < hotDogsObj.children.length; i++) {
                            const obj = hotDogsObj.children[i];

                            obj
                                .mixin(mxnMotion)
                                .mixin(mxnRpgAttack, { attack: atks.burialHotDog, attacker: self.status })
                                .mixin(mxnDestroyAfterSteps, 180)
                                .coro(function* (self) {
                                    while (true) {
                                        self.angle += 90;
                                        yield sleepf(5);
                                    }
                                })
                                .speed.y = variant === "instant" ? -6 : -8;

                            obj.play(Sfx.Enemy.Heatmeat.HotDogLaunch.rate(0.5 + i * 0.2));

                            if (variant === "gradual") {
                                yield sleep(166);
                            }
                        }
                        pose.remove();
                        movesCooldownSet.consume("hot_dog_burial", 60 * 5);
                        yield sleep(4000);
                    }
                    else if (feature === "trap_poison") {
                        if (
                            Instances(objCollectiblePotion).length > 0 || self.mxnDetectPlayer.isAirborneStepsCount > 60
                        ) {
                            yield sleep(250);
                            continue;
                        }

                        const pose = puppetObj.objPuppetHeatmeat.armPosePriorityList.add({ kind: "summon" }, 1);
                        const position = bounds.getCenter().vcpy();

                        Sfx.Enemy.Heatmeat.PoisonTrap.play();

                        const rippleObj = objFxRipple(
                            {
                                radius: 230,
                                stroke: 1,
                                tint: 0x00ff00,
                            },
                            {
                                radius: 20,
                                stroke: 3,
                                tint: 0x00ff00,
                            },
                        )
                            .mxnFxFactor
                            .play(3000)
                            .at(position)
                            .show();

                        yield () => rippleObj.destroyed;
                        pose.remove();

                        objCollectiblePotion("Poison")
                            .at(position)
                            .show();

                        movesCooldownSet.consume("trap_poison", 60 * 21);
                        yield sleep(4000);
                    }
                }
            }
        })
        .step(self => {
            // TODO I think it's time to invent a knockback mixin or something...
            self.speed.x = approachLinear(self.speed.x, 0, self.isOnGround ? 0.4 : 0.067);
            if (self.mxnDetectPlayer.isDetected && self.speed.x === 0 && !self.isOnGround && api.isActive) {
                self.speed.x =
                    Math.sign((self.mxnDetectPlayer.position.x + aggressiveHorizontalDirection * -64) - self.x) * 0.6;
            }
            const sparkleFactor = (state.wallHitsUntilFall - 1) / (consts.wallHitsUntilFallStart - 1);
            self.sparklesPerFrame = state.isFlying ? nlerp(0.2, 0.1, sparkleFactor) : 0;
            self.sparklesTint = state.wallHitsUntilFall === 1 ? 0x000000 : 0xffffff;
            puppetObj.objPuppetHeatmeat.armsRaisedUnit = approachLinear(
                puppetObj.objPuppetHeatmeat.armsRaisedUnit,
                (state.isFlying ? self.speed.y : Math.sin(scene.ticker.ticks / 30)) > 0 ? 2 : 0,
                0.02,
            );
            puppetObj.objPuppetHeatmeat.isOnGround = self.isOnGround;
        })
        .merge({ objAngelHeatmeat: api });
}

function getIncrementalHotDogTxs() {
    const condimentIds = Rng.shuffle(
        new Array<RpgHotDogs.CondimentId>("ketchup", "mustard", "onion", "relish"),
    );
    const hotDogTxs = new Array<Texture>(Tx.Collectibles.Potion.HotDog);
    let potionId: DataPotion.Id = "HotDog";
    for (const condimentId of condimentIds) {
        potionId = RpgHotDogs.getAppliedCondimentPotionId(potionId, condimentId);
        const tx = DataPotion.getById(potionId).texture;
        if (tx) {
            hotDogTxs.push(tx);
        }
    }

    return hotDogTxs;
}

const txsWallImpact = Tx.Enemy.Heatmeat.WallBurst.split({ count: 3 });

function objFxWallImpact() {
    return objEphemeralSprite(txsWallImpact, Rng.float(0.2, 0.3))
        .anchored(1, 0.5);
}

function objPuppetHeatmeat(theme: themes.Type) {
    const mouthObj = theme.createMouthObj()
        .mixin(mxnVoiceActed)
        .coro(function* (self) {
            while (true) {
                yield () => self.mxnVoiceActed.isPlaying;
                const manipulateObj = container()
                    .step(() => {
                        const target = nlerp(0.1, 1, (Math.sin(scene.ticker.ticks / 3) + 1) / 2);
                        self.controls.agapeUnit = approachLinear(self.controls.agapeUnit, target, 0.1);
                    })
                    .show(self);
                yield () => !self.mxnVoiceActed.isPlaying;
                manipulateObj.destroy();
                yield interp(self.controls, "agapeUnit").to(0).over(150);
                mouthObj.controls.frowning = false;
            }
        });

    let armsRaisedUnit = 0;
    const armsObj = Sprite.from(txsArmsRaised[0]);

    const flameObj = objFxFlameSmall()
        .at(27, 0)
        .step(self => {
            self.alpha = api.flameVisibleUnit >= 1 ? 1 : 0.5;
            self.visible = api.flameVisibleUnit > 0;
        });

    type BodyPose = { kind: "back_injury"; wallFacingPolar: PolarInt };
    type ArmPose = { kind: "summon" } | ArmPose_Raised;

    interface ArmPose_Raised {
        kind: "raised";
        unit: number;
    }

    const api = {
        mouthObj,
        get armsRaisedUnit() {
            return armsRaisedUnit;
        },
        set armsRaisedUnit(value) {
            armsRaisedUnit = value;
        },
        isOnGround: false,
        flameVisibleUnit: 0,
        flameObj,
        posePriorityList: new PriorityList<BodyPose, { kind: "none" }>({ kind: "none" }),
        armPosePriorityList: new PriorityList<ArmPose, ArmPose_Raised>({
            kind: "raised",
            get unit() {
                return armsRaisedUnit;
            },
        }),
    };

    return container(
        container(
            container(
                armsObj
                    .step(self => {
                        const pose = api.armPosePriorityList.value;
                        if (pose.kind === "raised") {
                            self.at(0, 0);
                            self.texture = txsArmsRaised[
                                Math.round(Math.max(0, Math.min(1, pose.unit)) * (txsArmsRaised.length - 1))
                            ];
                        }
                        else {
                            self.at(-10, 34);
                            self.texture = Tx.Enemy.Heatmeat.ArmsSummon;
                        }
                    }),
                Sprite.from(txTorsoAirborne).step(self => self.texture = api.isOnGround ? txTorso : txTorsoAirborne),
            )
                .step(self => self.visible = api.posePriorityList.value.kind === "none"),
            Sprite.from(Tx.Enemy.Heatmeat.BodyBackInjury)
                .at(22, 42)
                .pivoted(33, 0)
                .step(self => {
                    if (api.posePriorityList.value.kind === "back_injury") {
                        self.visible = true;
                        self.scale.x = api.posePriorityList.value.wallFacingPolar;
                    }
                    else {
                        self.visible = false;
                    }
                }),
            container(
                Sprite.from(txNoggin),
                Sprite.from(txEars),
            )
                .mixin(mxnFacingPivot, { up: -3, left: -3, down: 3, right: 3 }),
        )
            .filtered(new MapRgbFilter(...theme.tints.map)),
        container(
            theme.createSprite("horn"),
            theme.createSprite("hair"),
            flameObj,
            container(
                theme.createEyesObj()
                    .add(27, 27),
                Sprite.from(txNose),
                mouthObj
                    .add(27, 35),
            )
                .mixin(mxnFacingPivot, { up: -2, left: -2, down: 2, right: 2 }),
        )
            .mixin(mxnFacingPivot, { up: -1, left: -3, down: 3, right: 3 }),
    )
        .merge({ objPuppetHeatmeat: api });
}

export namespace objAngelHeatmeat {
    export type MessageId = "YouAreEvil" | "AndYouMustBeDestroyed" | "Lament" | "OwMyBack";
    export type VariantId = keyof typeof variants;
}

const messageSfxs: Record<objAngelHeatmeat.VariantId, Record<objAngelHeatmeat.MessageId, Sound>> = {
    heat: Sfx.Enemy.Heatmeat.Heat,
    meat: Sfx.Enemy.Heatmeat.Meat,
};

function objAngelHeatmeatRetaliationAttack(attacker: RpgStatus.Model) {
    const targetObj = playerObj;
    return objProjectileFlameEmber(targetObj)
        .mixin(mxnRpgAttack, { attack: atks.retaliation, damageTargetsOnce: true, attacker })
        .handles("mxnRpgAttack.hit", (self) => {
            self.play(Sfx.Enemy.Heatmeat.RetaliateLand.rate(0.8, 1.2));
            const position = targetObj.getWorldCenter();

            for (let i = 0; i < 2; i++) {
                objFxSmokeSmall()
                    .at(position)
                    .add(Rng.intc(-8, 8), Rng.intc(-8, 8))
                    .scaled(i === 0 ? 1 : -1, 1)
                    .show();
            }

            self.destroy();
        })
        .step(self => self.objProjectileFlameEmber.speed = approachLinear(self.objProjectileFlameEmber.speed, 12, 1))
        .coro(function* (self) {
            self.play(Sfx.Enemy.Heatmeat.Retaliate.rate(0.9, 1.1));
        });
}
