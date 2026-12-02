import { Tx } from "../../../assets/textures";
import { interp } from "../../../lib/game-engine/routines/interp";
import { onPrimitiveMutate } from "../../../lib/game-engine/routines/on-primitive-mutate";
import { sleep } from "../../../lib/game-engine/routines/sleep";
import { Rng } from "../../../lib/math/rng";
import { mxnSinePivot } from "../../mixins/mxn-sine-pivot";
import { objIndexedSprite } from "../utils/obj-indexed-sprite";

const txs = Tx.Effects.FormativeBlob.split({ width: 70 }).reverse();

export function objFxFormativeBlob(rate = 1) {
    return objIndexedSprite(txs)
        .anchored(0.5, 0.5)
        .coro(function* (self) {
            yield interp(self, "textureIndex").to(txs.length).over(Rng.int(400, 500) / rate);
            yield sleep(100 / rate);
            yield interp(self, "textureIndex").to(0).over(Rng.int(200, 300) / rate);
            self.destroy();
        })
        .mixin(mxnSinePivot)
        .coro(function* (self) {
            while (true) {
                yield onPrimitiveMutate(() => self.effectiveTextureIndex);
                if (Rng.bool()) {
                    self.angle += 90;
                }
            }
        });
}
