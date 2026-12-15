import { Sfx } from "../../../assets/sounds";
import { Coro } from "../../../lib/game-engine/routines/coro";
import { interp, interpv } from "../../../lib/game-engine/routines/interp";
import { sleep } from "../../../lib/game-engine/routines/sleep";
import { Integer } from "../../../lib/math/number-alias-types";
import { Rng } from "../../../lib/math/rng";
import { container } from "../../../lib/pixi/container";
import { ZIndex } from "../../core/scene/z-index";
import { mxnDestroyOnStatusDeath } from "../../mixins/mxn-destroy-on-status-death";
import { mxnInteract } from "../../mixins/mxn-interact";
import { mxnPhysics } from "../../mixins/mxn-physics";
import { mxnRpgAttack, MxnRpgAttackArgs } from "../../mixins/mxn-rpg-attack";
import { mxnSparkling } from "../../mixins/mxn-sparkling";
import { mxnYell } from "../../mixins/mxn-yell";
import { Rpg } from "../../rpg/rpg";
import { objCharacterBomb } from "../characters/obj-character-bomb";
import { objFxRipple } from "../effects/obj-fx-ripple";
import { objProjectileCircle } from "./obj-projectile-circle";

const countdownSfxs = [
    null,
    Sfx.Enemy.Miffed.Bomb.One,
    Sfx.Enemy.Miffed.Bomb.Two,
    Sfx.Enemy.Miffed.Bomb.Three,
    Sfx.Enemy.Miffed.Bomb.Four,
    Sfx.Enemy.Miffed.Bomb.Five,
];

export function objProjectileDefusableBomb(args: objProjectileDefusableBomb.Args) {
    return objCharacterBomb(true)
        .mixin(mxnPhysics, { physicsRadius: 8, physicsOffset: [0, -8], gravity: 0.05 })
        .handles("moved", (self, event) => {
            if (event.hitGround) {
                self.speed.x = 0;
            }
        })
        .mixin(mxnDestroyOnStatusDeath, args.attacker)
        .mixin(mxnYell)
        .coro(function* (self) {
            yield () => self.speed.y >= 0;
            yield () => self.isOnGround;
            self.objCharacterBomb.isDefused = false;
            const detonateObj = container()
                .coro(function* () {
                    for (let i = 0; i < args.pulsesCount; i++) {
                        const count = args.pulsesCount - i;
                        const sfx = countdownSfxs[count];
                        if (sfx) {
                            self.play(sfx.rate(0.99, 1.01), false);
                        }
                        self.mxnYell.yell(count + "...");
                        const radius = (i + 1) / args.pulsesCount * args.radius;
                        const rippleObj = objFxRipple(
                            {
                                radius: 0,
                                stroke: 15,
                                tint: 0x5FFAFF,
                            },
                            {
                                radius: radius * 1,
                                stroke: 1,
                                tint: 0xB5FDFF,
                            },
                        )
                            .mxnFxFactor.play(950)
                            .mixin(mxnSparkling)
                            .at(self)
                            .step(self => {
                                self.sparklesTint = Rng.bool() ? 0xFF57EE : 0xFF0095;
                                self.sparklesPerFrame = 1;
                            })
                            .show();

                        rippleObj.alpha = 0.5;
                        yield () => rippleObj.destroyed;
                        yield sleep(50);
                    }

                    self.play(Sfx.Interact.BombExplode.rate(0.98, 1.02));

                    objProjectileCircle()
                        .mixin(mxnRpgAttack, args)
                        .at(self)
                        .coro(function* (self) {
                            yield* Coro.all([
                                interpv(self.scale).to(args.radius, args.radius).over(1000),
                                interp(self, "alpha").to(0.5).over(1000),
                            ]);

                            self.isAttackActive = false;
                            yield interp(self, "alpha").to(0).over(250);
                            self.destroy();
                        })
                        .show()
                        .objProjectileCircle.tint = 0x5FFAFF;

                    self.destroy();
                })
                .show(self);

            const interactObj = self.mixin(mxnInteract, () => {
                self.mxnYell.yell("Defused!");
                Rpg.experience.reward.computer.onInteract("small_task");
                self.objCharacterBomb.isDefused = true;
                interactObj.interact.enabled = false;
                detonateObj.destroy();
            });

            interactObj.interact.priority = 1;

            yield () => detonateObj.destroyed;
            yield interpv(self.scale).steps(3).to(0, 0).over(500);
            self.destroy();
        })
        .zIndexed(ZIndex.CharacterEntities);
}

namespace objProjectileDefusableBomb {
    export interface Args extends MxnRpgAttackArgs {
        pulsesCount: Integer;
        radius: number;
    }
}
