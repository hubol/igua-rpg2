import { interp } from "../../lib/game-engine/routines/interp";
import { approachLinear, nlerp } from "../../lib/math/number";
import { container } from "../../lib/pixi/container";
import { scene } from "../globals";
import { ObjAngelMouth } from "../objects/enemies/obj-angel-mouth";
import { mxnVoiceActed } from "./mxn-voice-acted";

export function mxnMouthVoiceActed(obj: ObjAngelMouth) {
    return obj
        .mixin(mxnVoiceActed)
        .coro(function* (self) {
            while (true) {
                yield () => self.mxnVoiceActed.isPlaying;
                const manipulateObj = container()
                    .step(() => {
                        const target = nlerp(0.1, 1, (Math.sin(scene.ticker.ticks / 3) + 1) / 2);
                        self.controls.agapeUnit = approachLinear(self.controls.agapeUnit, target, 0.1);
                    })
                    .show(self);
                yield () => !self.mxnVoiceActed.isPlaying;
                manipulateObj.destroy();
                yield interp(self.controls, "agapeUnit").to(0).over(150);
            }
        });
}
