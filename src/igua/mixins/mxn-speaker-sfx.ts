import { Sound, SoundInstance } from "../../lib/game-engine/audio/sound";
import { Null } from "../../lib/types/null";
import { MxnSpeaker } from "./mxn-speaker";

export function mxnSpeakerSfx(obj: MxnSpeaker, maybeSfx: Sound | (() => Sound)) {
    const sfxProvider = typeof maybeSfx === "function" ? maybeSfx : () => maybeSfx;
    let previousSfxInstance = Null<SoundInstance>();

    return obj
        .handles("mxnSpeaker.speakingStarted", (self) => {
            previousSfxInstance?.linearRamp("gain", 0, 0.05);
            previousSfxInstance = self.playInstance(sfxProvider());
        });
}
