import { Sprite } from "pixi.js";
import { Sfx } from "../../../../assets/sounds";
import { Tx } from "../../../../assets/textures";
import { blendColor } from "../../../../lib/color/blend-color";
import { onPrimitiveMutate } from "../../../../lib/game-engine/routines/on-primitive-mutate";
import { cyclic } from "../../../../lib/math/number";
import { objFxHeart } from "../../effects/obj-fx-heart";
import { objNetToy } from "../../obj-net-toy";

const tints = [
    0xffffff,
    0xffb800,
    0x8417cc,
];

export function objEsotericNetToyFlower(provider: objNetToy.ToyStateProvider) {
    return Sprite.from(Tx.Foliage.Flower22)
        .anchored(0.5, 1)
        .coro(function* (self) {
            const seed = Math.round(self.x / 99);
            const getTint = () => tints[cyclic(provider() + seed, 0, tints.length)];
            while (true) {
                self.tint = getTint();
                yield onPrimitiveMutate(getTint);
                const tint = getTint();
                objFxHeart({ tintEnd: blendColor(tint, 0xffffff, 0.5), tintStart: tint })
                    .at(self.getWorldCenter())
                    .add(0, -22)
                    .show();
                self.play(Sfx.Esoteric.Net.Toy.FlowerChange.rate(0.5, 1.5));
            }
        });
}
