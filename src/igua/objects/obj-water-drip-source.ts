import { Sprite } from "pixi.js";
import { Tx } from "../../assets/textures";
import { Coro } from "../../lib/game-engine/routines/coro";
import { onPrimitiveMutate } from "../../lib/game-engine/routines/on-primitive-mutate";
import { sleep } from "../../lib/game-engine/routines/sleep";
import { Rng } from "../../lib/math/rng";
import { container } from "../../lib/pixi/container";
import { scene } from "../globals";
import { mxnPhysics } from "../mixins/mxn-physics";
import { mxnRpgAttack } from "../mixins/mxn-rpg-attack";
import { RpgAttack } from "../rpg/rpg-attack";
import { RpgFaction } from "../rpg/rpg-faction";

interface ObjWaterDripSourceArgs {
    delayMin: number;
    delayMax: number;
}

export function objWaterDripSource({ delayMin, delayMax }: ObjWaterDripSourceArgs) {
    return container()
        .track(objWaterDripSource)
        .merge({ objWaterDripSource: { delayMin, delayMax } })
        .merge({ poison: false, atkDrip })
        .coro(function* (self) {
            while (true) {
                yield* Coro.race([
                    onPrimitiveMutate(() =>
                        self.objWaterDripSource.delayMax * 0.67 + self.objWaterDripSource.delayMin * 0.2
                    ),
                    sleep(Rng.intc(self.objWaterDripSource.delayMin, self.objWaterDripSource.delayMax)),
                ]);
                objWaterDrip(self.poison ? atkPoisonDrip : self.atkDrip)
                    .at(self)
                    .zIndexed(self.zIndex)
                    .show(self.parent);
            }
        });
}

const atkPoisonDrip = RpgAttack.create({
    conditions: {
        wetness: {
            tint: 0x80B020,
            value: 5,
        },
        poison: {
            value: 5,
        },
    },
    versus: "anyone",
});

const atkDrip = RpgAttack.create({
    conditions: {
        wetness: {
            tint: 0x68A8D0,
            value: 5,
        },
    },
    versus: "anyone",
});

function getTx(attack: RpgAttack.Model | null) {
    return attack == null ? Tx.Effects.WaterDripXsmall : Tx.Effects.WaterDripSmall;
}

export function objWaterDrip(attack: RpgAttack.Model | null) {
    const obj = Sprite.from(getTx(attack))
        .tinted(attack?.conditions?.wetness?.tint ?? 0x68A8D0)
        .mixin(mxnPhysics, {
            gravity: 0.05,
            physicsRadius: 4,
            physicsOffset: [0, -4],
        })
        .handles("moved", (self, ev) => {
            if (ev.hitGround || self.y > scene.level.height) {
                obj.destroy();
                // TODO drip sfx
            }
        });

    if (attack) {
        obj.mixin(mxnRpgAttack, { attack })
            .handles("mxnRpgAttack.hit", self => self.destroy());
    }

    return obj;
}
