import { Container, DisplayObject } from "pixi.js";
import { Sfx } from "../../assets/sounds";
import { approachLinear } from "../../lib/math/number";
import { VectorSimple } from "../../lib/math/vector-type";
import { objRpgStatusFirefly } from "../objects/obj-rpg-status-firefly";
import { StepOrder } from "../objects/step-order";
import { RpgAttack } from "../rpg/rpg-attack";
import { RpgStatus } from "../rpg/rpg-status";
import { mxnDripping } from "./mxn-dripping";

interface MxnRpgStatusArgs {
    status: RpgStatus.Model;
    effects?: RpgStatus.Effects;
    hurtboxes: DisplayObject[];
}

const dummyEffects: RpgStatus.Effects = {
    ballonCreated() {},
    ballonHealthDepleted() {},
    died() {},
    healed() {},
    tookDamage() {},
};

export function mxnRpgStatus(obj: Container, rawArgs: MxnRpgStatusArgs) {
    let tickCount = 0;

    rawArgs.effects ??= dummyEffects;
    const args = rawArgs as Required<MxnRpgStatusArgs>;

    const rpgStatusObj = obj
        .track(mxnRpgStatus)
        .dispatchesValue<"damaged", MxnRpgStatus.DamagedEventValue>()
        .mixin(mxnDripping)
        .merge(args)
        .merge({
            damage(
                attack: RpgAttack.Model,
                { bodyPart = RpgStatus.BodyPart.defenseless, attacker, impactSpeed }: MxnRpgStatus.DamageAttributes =
                    {},
            ) {
                const result: MxnRpgStatus.DamagedEventValue = RpgStatus.Methods.damage(
                    args.status,
                    bodyPart,
                    args.effects,
                    attack,
                    attacker,
                );
                result.impactSpeed = impactSpeed;
                rpgStatusObj.dispatch("damaged", result);
                return result;
            },
            heal(amount: number, mode: "prevent_overheal" | "allow_overheal" = "prevent_overheal") {
                RpgStatus.Methods.heal(args.status, args.effects, amount, mode);
            },
        })
        .step(self => {
            RpgStatus.Methods.tick(args.status, args.effects, tickCount = (tickCount + 1) % 120);
            obj.visible = args.status.invulnerable > 0 ? !obj.visible : true;
            self.dripsTint = args.status.conditions.wetness.tint;
            self.dripsPerFrame = approachLinear(
                self.dripsPerFrame,
                getTargetDripsPerFrame(args.status.conditions.wetness.value),
                0.025,
            );
        }, StepOrder.RpgStatusTick)
        .coro(function* () {
            const fairyObjs = new Array<objRpgStatusFirefly.Type>();
            while (true) {
                while (fairyObjs.length > args.status.conditions.fairy.count) {
                    const fairyObj = fairyObjs.shift()!;
                    fairyObj.play(Sfx.Effect.FairyFlee.rate(0.9, 1.05));
                    fairyObj.objRpgStatusFirefly.isFleeing = true;
                }
                while (fairyObjs.length < args.status.conditions.fairy.count) {
                    // TODO appear SFX
                    fairyObjs.push(objRpgStatusFirefly(obj, fairyObjs.length).show());
                }
                for (let i = 0; i < fairyObjs.length; i++) {
                    fairyObjs[i].objRpgStatusFirefly.index = i;
                }
                yield () => fairyObjs.length !== Math.floor(args.status.conditions.fairy.count);
            }
        });

    return rpgStatusObj;
}

export type MxnRpgStatus = ReturnType<typeof mxnRpgStatus>;

namespace MxnRpgStatus {
    export interface DamageAttributes {
        bodyPart?: RpgStatus.BodyPart.Model;
        attacker?: RpgStatus.Model;
        impactSpeed?: VectorSimple;
    }

    export type DamagedEventValue = RpgStatus.DamageResult & { impactSpeed?: VectorSimple };
}

function getTargetDripsPerFrame(wetness: number) {
    if (wetness > 300) {
        return 0.5;
    }
    if (wetness > 250) {
        return 0.45;
    }
    if (wetness > 150) {
        return 0.4;
    }
    if (wetness > 90) {
        return 0.25;
    }
    if (wetness > 75) {
        return 0.5;
    }
    if (wetness > 50) {
        return 0.3;
    }
    if (wetness > 25) {
        return 0.1;
    }
    if (wetness > 10) {
        return 0.05;
    }
    return 0;
}
