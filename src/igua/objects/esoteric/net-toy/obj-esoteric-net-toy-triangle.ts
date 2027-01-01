import { Sprite } from "pixi.js";
import { Sfx } from "../../../../assets/sounds";
import { Tx } from "../../../../assets/textures";
import { factor, interp, interpvr } from "../../../../lib/game-engine/routines/interp";
import { onPrimitiveMutate } from "../../../../lib/game-engine/routines/on-primitive-mutate";
import { sleepf } from "../../../../lib/game-engine/routines/sleep";
import { container } from "../../../../lib/pixi/container";
import { mxnHasHead } from "../../../mixins/mxn-has-head";
import { mxnSparkling } from "../../../mixins/mxn-sparkling";
import { objFxBurst32 } from "../../effects/obj-fx-burst-32";
import { objNetToy } from "../../obj-net-toy";

const [txTriangle, txMallet] = Tx.Furniture.Net.Triangle.split({ count: 2, trimFrame: true });

export function objEsotericNetToyTriangle(provider: objNetToy.ToyStateProvider) {
    let humSteps = 0;

    const collisionObj = Sprite.from(txTriangle).invisible();

    return container(
        collisionObj,
        Sprite.from(txTriangle)
            .mixin(mxnSparkling)
            .step(self => self.sparklesPerFrame = Math.max(0, humSteps / 150))
            .coro(function* (self) {
                while (true) {
                    yield () => humSteps > 0;
                    humSteps -= 2;
                    self.x -= 1;
                    yield sleepf(1);
                    self.x += 1;
                    yield sleepf(1);
                }
            }),
    )
        .mixin(mxnHasHead, { obj: collisionObj })
        .coro(function* (self) {
            while (true) {
                yield onPrimitiveMutate(provider);
                const malletObj = Sprite.from(txMallet).at(0, -3).show(self);
                yield interpvr(malletObj).factor(factor.sine).to(0, 0).over(77);
                objFxBurst32()
                    .at(self)
                    .add(0, -5)
                    .show();
                self.play(Sfx.Esoteric.Net.Toy.Triangle.rate(0.99, 1.01));
                humSteps = 45;
                yield interpvr(malletObj).factor(factor.sine).to(0, -10).over(366);
                yield interp(malletObj, "alpha").steps(3).to(0).over(222);
                malletObj.destroy();
            }
        })
        .pivoted(23, 26);
}
