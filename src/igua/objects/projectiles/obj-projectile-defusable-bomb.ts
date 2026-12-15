import { Coro } from "../../../lib/game-engine/routines/coro";
import { factor, interp, interpv } from "../../../lib/game-engine/routines/interp";
import { sleep } from "../../../lib/game-engine/routines/sleep";
import { Integer } from "../../../lib/math/number-alias-types";
import { container } from "../../../lib/pixi/container";
import { ZIndex } from "../../core/scene/z-index";
import { mxnDestroyOnStatusDeath } from "../../mixins/mxn-destroy-on-status-death";
import { mxnInteract } from "../../mixins/mxn-interact";
import { mxnPhysics } from "../../mixins/mxn-physics";
import { mxnRpgAttack, MxnRpgAttackArgs } from "../../mixins/mxn-rpg-attack";
import { mxnYell } from "../../mixins/mxn-yell";
import { Rpg } from "../../rpg/rpg";
import { objCharacterBomb } from "../characters/obj-character-bomb";
import { objFxRipple } from "../effects/obj-fx-ripple";
import { objProjectileCircle } from "./obj-projectile-circle";

export function objProjectileDefusableBomb(args: objProjectileDefusableBomb.Args) {
    return objCharacterBomb()
        .mixin(mxnPhysics, { physicsRadius: 8, physicsOffset: [0, -8], gravity: 0.05 })
        .handles("moved", (self, event) => {
            if (event.hitGround) {
                self.speed.x = 0;
            }
        })
        .mixin(mxnDestroyOnStatusDeath, args.attacker)
        .mixin(mxnYell)
        .coro(function* (self) {
            self.objCharacterBomb.isDefused = true;
            yield () => self.speed.y >= 0;
            yield () => self.isOnGround;
            self.objCharacterBomb.isDefused = false;
            const detonateObj = container()
                .coro(function* () {
                    for (let i = 0; i < args.pulsesCount; i++) {
                        self.mxnYell.yell((args.pulsesCount - i) + "...");
                        const radius = (i + 1) / args.pulsesCount * args.radius;
                        const rippleObj = objFxRipple(
                            {
                                radius: 0,
                                stroke: 15,
                                tint: 0xffffff,
                            },
                            {
                                radius: radius * 1,
                                stroke: 1,
                                tint: 0xffffff,
                            },
                        )
                            .mxnFxFactor.play(900, factor.sine)
                            .at(self)
                            .show();
                        yield () => rippleObj.destroyed;
                        yield sleep(100);
                    }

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
                        .show();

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
