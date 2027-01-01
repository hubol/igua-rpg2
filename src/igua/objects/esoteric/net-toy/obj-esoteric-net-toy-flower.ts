import { Sprite } from "pixi.js";
import { Sfx } from "../../../../assets/sounds";
import { Tx } from "../../../../assets/textures";
import { onPrimitiveMutate } from "../../../../lib/game-engine/routines/on-primitive-mutate";
import { cyclic } from "../../../../lib/math/number";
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
                self.play(Sfx.Esoteric.Net.Toy.FlowerChange.rate(0.5, 1.5));
            }
        });
}
