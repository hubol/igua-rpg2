import { Mzk } from "../../../../assets/music";
import { Tx } from "../../../../assets/textures";
import { sleepf } from "../../../../lib/game-engine/routines/sleep";
import { Rng } from "../../../../lib/math/rng";
import { AdjustColor } from "../../../../lib/pixi/adjust-color";
import { Jukebox } from "../../../core/igua-audio";
import { scene } from "../../../globals";
import { mxnBpm } from "../../../mixins/mxn-bpm";
import { mxnPhysics } from "../../../mixins/mxn-physics";
import { objFxEighthNote } from "../../effects/obj-fx-eighth-note";
import { objNetToy } from "../../obj-net-toy";
import { objIndexedSprite } from "../../utils/obj-indexed-sprite";

const txs = Tx.Furniture.Net.Boombox.split({ count: 2 });
const mzk = Mzk.PoopPainter;

export function objEsotericNetToyBoombox(provider: objNetToy.ToyStateProvider) {
    return objIndexedSprite(txs)
        .anchored(0.5, 1)
        .mixin(mxnPhysics, { gravity: 0.1, physicsRadius: 8, physicsOffset: [0, -8] })
        .mixin(mxnBpm, { mzk, bpm: 120, measureLength: 1 / 8 })
        .coro(function* (self) {
            let i = 0;
            while (true) {
                yield self.mxnBpm.onMeasureChange;
                if (Jukebox.currentGain > 0) {
                    objFxEighthNote()
                        .at(self)
                        .add(Rng.int(-15, 15), -20)
                        .step(self => {
                            if (scene.ticker.ticks % 6 !== 0) {
                                return;
                            }
                            if (Rng.bool()) {
                                self.y -= 6;
                            }
                            self.x += Rng.intc(-1, 1) * 6;
                        })
                        .tinted(AdjustColor.hsv(Rng.float(360), 50, 100).toPixi())
                        .show();
                    self.textureIndex = 1;
                    if (i++ % 2 === 0) {
                        self.speed.y = -1;
                    }
                }

                yield sleepf(15);
                self.textureIndex = 0;

                yield self.mxnBpm.onMeasureChange;
            }
        })
        .coro(function* () {
            while (true) {
                yield () => provider() % 2 === 1;
                // TODO sfx
                Jukebox.applyGainRamp(mzk, 0, 100);
                yield () => provider() % 2 === 0;
                // TODO sfx
                Jukebox.applyGainRamp(mzk, 1, 100);
            }
        });
}
