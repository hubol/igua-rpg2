import { DisplayObject, Rectangle, Sprite } from "pixi.js";
import { Tx } from "../../../assets/textures";
import { interpc } from "../../../lib/game-engine/routines/interp";
import { onPrimitiveMutate } from "../../../lib/game-engine/routines/on-primitive-mutate";
import { sleepf } from "../../../lib/game-engine/routines/sleep";
import { vnew } from "../../../lib/math/vector-type";
import { container } from "../../../lib/pixi/container";
import { Undefined } from "../../../lib/types/undefined";
import { scene } from "../../globals";
import { mxnOnSceneChange } from "../../mixins/mxn-on-scene-change";
import { RpgStatus } from "../../rpg/rpg-status";
import { playerObj } from "../obj-player";
import { objBuildUpBar } from "./obj-build-up-bar";
import { objHealthBar } from "./obj-health-bar";

export function objEnemyHealthBars() {
    const getRpgStatusEffects = (
        obj: DisplayObject,
        status: RpgStatus.Model,
    ): Pick<RpgStatus.Effects, "healed" | "tookDamage"> => {
        let healthBarObj = Undefined<ObjEnemyHealthBar>();

        const ensureHealthBarObj = (healthVisible = true) => {
            if (!healthBarObj || healthBarObj.destroyed) {
                healthBarObj = objEnemyHealthBar(obj, status, healthVisible).show(c);
            }
            return healthBarObj;
        };

        c.coro(function* () {
            yield () =>
                status.conditions.overheat.value > 0
                || status.conditions.poison.value > 0
                || obj.destroyed;
            if (!obj.destroyed) {
                ensureHealthBarObj(false);
            }
        });

        return {
            healed(value, delta) {
                ensureHealthBarObj().effects.healed(value, delta);
            },
            tookDamage(
                remainingHealth,
                physicalDamage,
                emotionalDamage,
                poisonDamage,
                overheatDamage,
            ) {
                ensureHealthBarObj().effects.tookDamage(
                    remainingHealth,
                    physicalDamage,
                    emotionalDamage,
                    poisonDamage,
                    overheatDamage,
                );
            },
        };
    };

    const c = container().named("EnemyHealthBars")
        .merge({
            getRpgStatusEffects,
        });

    return c;
}

const r = new Rectangle();
const v = vnew();

function objEnemyHealthBar(obj: DisplayObject, status: RpgStatus.Model, healthVisible: boolean) {
    const vworld = vnew();

    const healthBarObj = objHealthBar(32, 9, status.health, status.healthMax);

    if (!healthVisible) {
        healthBarObj.stepsSinceChange = 60;
    }

    const overheatBarObj = objEnemyBuildUpBar(status, "overheat", objBuildUpBar.tints.Overheat);
    const poisonBarObj = objEnemyPoisionBuildUpBar(status);

    const buildUpBarObjs = [
        poisonBarObj,
        overheatBarObj,
    ];

    function updateEnemyWorldPosition() {
        if (!obj.destroyed) {
            obj.getBounds(false, r);
            vworld.at(r).add(Math.round(r.width / 2), 0).add(scene.camera);
        }
    }

    updateEnemyWorldPosition();

    return container(healthBarObj, ...buildUpBarObjs)
        .step(self => {
            let buildUpBarY = -3;

            for (let i = 0; i < buildUpBarObjs.length; i++) {
                const barObj = buildUpBarObjs[i];
                if (barObj.visible) {
                    barObj.y = buildUpBarY;
                    buildUpBarY -= barObj.objEnemyBuildUpBar.height + 1;
                }
            }

            // TODO should be a cuter in/out animation
            healthBarObj.visible = healthBarObj.stepsSinceChange < 60;
            if (!healthBarObj.visible && obj.destroyed) {
                return self.destroy();
            }

            updateEnemyWorldPosition();

            self.at(vworld).add(scene.camera, -1).add(-Math.round(self.width / 2), -healthBarObj.height - 1);
        })
        .mixin(mxnOnSceneChange, (self) => self.destroy())
        .coro(function* (self) {
            while (true) {
                yield () => healthBarObj.stepsSinceChange < 2;
                v.at(vworld).add(playerObj, -1).normalize();
                const pivotProperty = Math.abs(v.x) > Math.abs(v.y) ? "x" : "y";
                self.pivot[pivotProperty] = -3;
                yield sleepf(1);
                self.pivot[pivotProperty] = 2;
                yield sleepf(4);
                self.pivot[pivotProperty] = -1;
                yield sleepf(5);
                self.pivot[pivotProperty] = 0;
            }
        })
        .merge({ effects: healthBarObj.effects });
}

const [txPoison1, txPoison4, txPoison9, txPoison16] = Tx.Ui.PoisonLevelIndicator.split({ count: 4, trimFrame: true });

const poisonLevelCurrencies = [
    {
        value: 1,
        tx: txPoison1,
    },
    {
        value: 4,
        tx: txPoison4,
    },
    {
        value: 9,
        tx: txPoison9,
    },
    {
        value: 16,
        tx: txPoison16,
    },
]
    .sort((a, b) => b.value - a.value);

function objEnemyPoisionBuildUpBar(status: RpgStatus.Model) {
    const levelIndicatorObj = container();

    return objEnemyBuildUpBar(status, "poison", objBuildUpBar.tints.Poison)
        .coro(function* (self) {
            levelIndicatorObj
                .at(0, -1)
                .show(self);
            while (true) {
                levelIndicatorObj.removeAllChildren();
                let remainingLevel = status.conditions.poison.level;
                let x = 0;
                while (remainingLevel > 0) {
                    for (let i = 0; i < poisonLevelCurrencies.length; i++) {
                        const currency = poisonLevelCurrencies[i];
                        if (currency.value <= remainingLevel || currency === poisonLevelCurrencies.last) {
                            Sprite.from(currency.tx)
                                .anchored(0, 1)
                                .at(x, 0)
                                .tinted(objBuildUpBar.tints.Poison.tintIncrease)
                                .coro(function* (self) {
                                    yield interpc(self, "tint")
                                        .steps(3)
                                        .to(objBuildUpBar.tints.Poison.tintFront)
                                        .over(360);
                                })
                                .show(levelIndicatorObj);
                            x += currency.tx.width + 1;
                            remainingLevel -= currency.value;
                            break;
                        }
                    }
                }
                self.objEnemyBuildUpBar.height = levelIndicatorObj.children.length > 0
                    ? 3 + levelIndicatorObj.height
                    : 2;
                yield onPrimitiveMutate(() => status.conditions.poison.level);
            }
        });
}

type ObjEnemyHealthBar = ReturnType<typeof objEnemyHealthBar>;
export type ObjEnemyHealthBars = ReturnType<typeof objEnemyHealthBars>;

function objEnemyBuildUpBar(
    status: RpgStatus.Model,
    conditionId: RpgStatus.ConditionId,
    tints: objBuildUpBar.Tints,
) {
    return objBuildUpBar({
        width: 32,
        height: 2,
        get max() {
            return status.conditions[conditionId].max;
        },
        get value() {
            return status.conditions[conditionId].value;
        },
        tints,
    })
        .merge({ objEnemyBuildUpBar: { height: 2 } });
}
