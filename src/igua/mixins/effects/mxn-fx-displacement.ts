import { Container, DisplacementFilter, DisplayObject, Sprite } from "pixi.js";
import { NoAtlasTx } from "../../../assets/no-atlas-textures";
import { Rng } from "../../../lib/math/rng";
import { layers, scene } from "../../globals";

interface MxnFxDisplacementArgs {
    rate: number;
    scale: number;
    mode?: "boil" | "smooth" | "step";
}

export function mxnFxDisplacement(obj: DisplayObject, args: MxnFxDisplacementArgs = { rate: 0.03, scale: 10 }) {
    const mode = args.mode ?? "boil";

    return obj
        .merge({ mxnBoilDisplacement: args })
        .coro(function* (self) {
            const displacementObj = Sprite.from(NoAtlasTx.Effects.Displacement)
                .step(() => {
                    if (self.destroyed) {
                        displacementObj.destroy();
                        filter.destroy();
                    }
                })
                .show();
            const filter = new DisplacementFilter(displacementObj, args.scale);
            filter.padding = 10;

            self
                .filtered(filter)
                .step(() => {
                    filter.scale.set(args.scale);
                });

            if (mode === "boil") {
                self
                    .coro(function* (self) {
                        while (true) {
                            let x = 0;
                            yield () => (x += args.rate) >= 1;
                            displacementObj.position.at(0, 0).add(self, 1).add(Rng.float(256), Rng.float(256));
                        }
                    });
            }
            else {
                const seed = Rng.int(9999);
                self
                    .step(() => {
                        let time = seed + scene.ticker.ticks * args.rate;
                        if (args.mode === "step") {
                            time = Math.floor(time);
                        }
                        displacementObj.position.at(0, 0).add(self, 1).add(time * 16, time * 16);
                    });
            }
        });
}
