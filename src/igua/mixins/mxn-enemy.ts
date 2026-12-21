import { Container, DisplayObject, Rectangle } from "pixi.js";
import { Sfx } from "../../assets/sounds";
import { Instances } from "../../lib/game-engine/instances";
import { Coro } from "../../lib/game-engine/routines/coro";
import { Integer, Unit } from "../../lib/math/number-alias-types";
import { Rng } from "../../lib/math/rng";
import { clone } from "../../lib/object/clone";
import { layers } from "../globals";
import { objEnvironmentProjectileOkRegion } from "../objects/effects/environment/obj-environment-projectile-ok-region";
import { objFxOverheated } from "../objects/effects/obj-fx-overheated";
import { objAngelEyes } from "../objects/enemies/obj-angel-eyes";
import { objLootDrop } from "../objects/obj-loot-drop";
import { playerObj } from "../objects/obj-player";
import { Rpg } from "../rpg/rpg";
import { RpgEnemyRank } from "../rpg/rpg-enemy-rank";
import { RpgStatus } from "../rpg/rpg-status";
import { mxnCollectDroppedItems } from "./mxn-collect-dropped-items";
import { mxnRpgStatus } from "./mxn-rpg-status";
import { mxnRpgStatusBerry } from "./mxn-rpg-status-berry";
import { mxnRpgStatusPotions } from "./mxn-rpg-status-potions";

interface MxnEnemyArgs {
    hurtboxes: DisplayObject[];
    rank: RpgEnemyRank.Model;
    healthbarAnchorObj?: DisplayObject;
    soulAnchorObj?: DisplayObject;
}

export function mxnEnemy(obj: Container, args: MxnEnemyArgs) {
    obj.cullable = true;
    const { difficultyScaling, status: unscaledStatus, loot } = clone(args.rank);
    const status = RpgEnemyRank.DifficultyScaling.getRpgStatus(difficultyScaling, unscaledStatus, Rpg.difficulty.level);

    const died = (attacker: RpgStatus.Model | null) => {
        if (attacker?.quirks.successfulAttacksRewardExperience) {
            Rpg.experience.reward.combat.onEnemyDefeat(args.rank.level);
        }
        const drop = Rpg.loot.drop(loot, status, Rpg.character.buffs.loot);
        objLootDrop(drop).at(enemyObj.mxnEnemy.soulAnchorObj.getWorldCenter()).show();
        enemyObj.dispatch("mxnEnemy.died");
        obj.destroy();
    };

    const { healed, tookDamage: healthBarTookDamage } = layers.overlay.enemyHealthBars.getRpgStatusEffects(
        args.healthbarAnchorObj ?? obj,
        status,
    );
    // TODO it might be time to rethink the effects approach
    const effects: RpgStatus.Effects = {
        died,
        ballonHealthDepleted() {},
        ballonCreated() {},
        healed,
        tookDamage(
            remainingHealth,
            physicalDamage,
            emotionalDamage,
            poisonDamage,
            overheatDamage,
            attacker,
            attack,
        ) {
            const damage = physicalDamage + emotionalDamage + poisonDamage + overheatDamage;

            if (attacker?.quirks?.successfulAttacksRewardExperience && attack && damage > 0) {
                Rpg.experience.reward.combat.onAttackDamage(attack, damage);
            }

            if (overheatDamage) {
                objFxOverheated.createBurstForObject(obj);
            }

            healthBarTookDamage(
                remainingHealth,
                physicalDamage,
                emotionalDamage,
                poisonDamage,
                overheatDamage,
                attacker,
                attack,
            );
        },
    };

    function* dramaStagger(coro: mxnEnemy.StaggerableMoveCoro, staggerHealthPercentage = 0) {
        const staggerHealth = Math.max(1, status.health - Math.floor(staggerHealthPercentage * status.healthMax));
        const initialDamagedEventsCount = damagedEventsCount;
        let staggered = false;
        yield* coro(() => {
            if (!staggered) {
                staggered = status.health < staggerHealth && damagedEventsCount > initialDamagedEventsCount;
            }
            return staggered;
        });

        return staggered;
    }

    function expressGeneralInjury() {
        rightEyeInjuredStepsCount = Rng.intc(12, 20);
        leftEyeInjuredStepsCount = Rng.intc(12, 20);
    }

    // TODO I wonder if it should return a dummy
    function getProjectileOkObj(): DisplayObject | null {
        return Instances(
            objEnvironmentProjectileOkRegion,
            (regionObj) => regionObj.collides(obj),
        )[0] ?? null;
    }

    function getProjectileOkBounds(): Rectangle | null {
        return getProjectileOkObj()?.getWorldBounds() ?? null;
    }

    interface ProjectileOkAnalysis {
        left: number;
        right: number;
        width: number;
    }

    function getProjectileOkAnalysis(): ProjectileOkAnalysis | null {
        const bounds = getProjectileOkBounds();
        if (!bounds) {
            return null;
        }
        const left = obj.x - bounds.x;
        const right = bounds.width - left;
        return {
            left,
            right,
            width: bounds.width,
        };
    }

    let leftEyeInjuredStepsCount = -1;
    let rightEyeInjuredStepsCount = -1;

    let damagedEventsCount = 0;

    const enemyObj = obj
        .mixin(mxnRpgStatus, { status, effects, hurtboxes: args.hurtboxes })
        .mixin(mxnRpgStatusPotions, { heldPotionIds: [] })
        .mixin(mxnCollectDroppedItems)
        .mixin(mxnRpgStatusBerry)
        .dispatches<"mxnEnemy.died">()
        .handles("damaged", (self, result) => {
            if (result.rejected) {
                return;
            }
            if (result.damaged) {
                damagedEventsCount++;
                self.play(Rng.choose(
                    Sfx.Impact.VsEnemyPhysical0,
                    Sfx.Impact.VsEnemyPhysical1,
                    Sfx.Impact.VsEnemyPhysical2,
                ));

                // TODO rather arbitrary positions
                if (playerObj.x > self.x + 22) {
                    rightEyeInjuredStepsCount = 20;
                }
                else if (playerObj.x < self.x - 22) {
                    leftEyeInjuredStepsCount = 20;
                }
                else {
                    expressGeneralInjury();
                }
            }
            else if (!result.ambient) {
                self.play(Sfx.Impact.VsEnemyBlocked);
            }
        })
        .merge({
            mxnEnemy: {
                dramaStagger,
                getProjectileOkBounds,
                getProjectileOkObj,
                getProjectileOkAnalysis,
                soulAnchorObj: args.soulAnchorObj ?? obj,
                expressGeneralInjury,
            },
        })
        .track(mxnEnemy);

    const angelEyesObj = enemyObj.findIs(objAngelEyes).last;

    if (angelEyesObj) {
        enemyObj.step(() => {
            if (leftEyeInjuredStepsCount > 0) {
                leftEyeInjuredStepsCount--;
            }

            if (rightEyeInjuredStepsCount > 0) {
                rightEyeInjuredStepsCount--;
            }

            angelEyesObj.injuredLeft = leftEyeInjuredStepsCount > 0;
            angelEyesObj.injuredRight = rightEyeInjuredStepsCount > 0;
        });
    }

    return enemyObj;
}

export namespace mxnEnemy {
    export type StaggerableMoveCoro = (isStaggered: StaggeredPredicate) => Coro.Type;
    export type StaggeredPredicate = () => boolean;
}

export type MxnEnemy = ReturnType<typeof mxnEnemy>;
