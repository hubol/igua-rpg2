import { Graphics, Sprite } from "pixi.js";
import { Sfx } from "../../../assets/sounds";
import { Tx } from "../../../assets/textures";
import { blendColor } from "../../../lib/color/blend-color";
import { Coro } from "../../../lib/game-engine/routines/coro";
import { interp, interpc, interpv } from "../../../lib/game-engine/routines/interp";
import { sleep } from "../../../lib/game-engine/routines/sleep";
import { nlerp } from "../../../lib/math/number";
import { Integer, Unit } from "../../../lib/math/number-alias-types";
import { Rng } from "../../../lib/math/rng";
import { container } from "../../../lib/pixi/container";
import { mxnFxSpawnMany } from "../../mixins/effects/mxn-fx-spawn-many";
import { mxnDestroyOnStatusDeath } from "../../mixins/mxn-destroy-on-status-death";
import { mxnRpgAttack, MxnRpgAttackArgs } from "../../mixins/mxn-rpg-attack";
import { objFxBurstDusty } from "../effects/obj-fx-burst-dusty";
import { objFxPoisonCloud } from "../effects/obj-fx-poison-cloud";

const [txBody, txMouthUnder, txFace] = Tx.Effects.PoisonSprite.split({ width: 38 });

export function objProjectilePoisonSprite(args: objProjectilePoisonSprite.Args) {
    const characterObj = objCharacterPoisonSprite();
    return container(characterObj)
        .coro(function* (self) {
            self.alpha = 0;

            if (args.attacker) {
                self.mixin(mxnDestroyOnStatusDeath, args.attacker);
            }

            yield interp(self, "alpha").steps(3).to(1).over(500);

            for (let i = 0; i < args.pulsesCount; i++) {
                const f = i / (args.pulsesCount - 1);
                self.play(Sfx.Enemy.Chill.PoisonPulse.rate(1 + f + Rng.float(0.1)));
                if (f === 1) {
                    let vspeed = -3;
                    self.step(self => self.pivot.y = Math.max(0, self.pivot.y - (vspeed += 0.3)));
                    self.play(Sfx.Enemy.Chill.PoisonPulseFinal.rate(0.9, 1.1));
                }
                yield* Coro.all([
                    sleep(1000 / args.rate),
                    characterObj.objCharacterPoisonSprite.pulse(f),
                ]);
            }

            self.play(Sfx.Enemy.Chill.PoisonGas.rate(0.8, 1.2));

            objFxBurstDusty()
                .tinted(0x008000)
                .at(self)
                .show();

            new Graphics()
                .beginFill(0xff0000)
                .invisible()
                .drawRect(-1.5, -2, 3, 2)
                .coro(function* (self) {
                    yield interpv(self.scale).to(24, 24).over(1000);
                    yield* Coro.race([
                        sleep(3000 / args.rate),
                        args.isCancelled,
                    ]);
                    self.destroy();
                })
                .at(self.x, self.y + 17)
                .mixin(mxnRpgAttack, args)
                .mixin(mxnFxSpawnMany, { perFrame: 0.3, spawnObj: () => objFxPoisonCloud(4) })
                .show();

            self.destroy();
        });
}

namespace objProjectilePoisonSprite {
    export interface Args extends MxnRpgAttackArgs {
        rate: number;
        pulsesCount: Integer;
        isCancelled: () => boolean;
    }
}

function objCharacterPoisonSprite() {
    const bodyObj = Sprite.from(txBody)
        .pivoted(19, 17)
        .at(19, 17)
        .tinted(0x008000);

    const mouthObj = Sprite.from(txMouthUnder)
        .invisible();

    const api = {
        *pulse(intensity: Unit) {
            const durationMs = nlerp(400, 250, intensity);
            const startTint = blendColor(0x0080000, intensity === 1 ? 0x00ff00 : 0xffff00, nlerp(0.5, 1, intensity));
            const startScale = nlerp(1.1, 1.4, intensity);

            bodyObj
                .tinted(startTint)
                .scale.set(startScale);

            mouthObj.visible = true;
            yield* Coro.all([
                interpv(bodyObj.scale).steps(2).to(1, 1).over(durationMs),
                interpc(bodyObj, "tint").steps(3).to(0x008000).over(durationMs),
            ]);
            mouthObj.visible = false;
        },
    };

    return container(
        bodyObj,
        mouthObj,
        Sprite.from(txFace),
    )
        .pivoted(19, 17)
        .merge({ objCharacterPoisonSprite: api });
}
