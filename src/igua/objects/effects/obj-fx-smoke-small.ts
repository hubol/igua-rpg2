import { Tx } from "../../../assets/textures";
import { blendColor } from "../../../lib/color/blend-color";
import { Rng } from "../../../lib/math/rng";
import { objEphemeralSprite } from "../obj-ephemeral-sprite";

const txsCandleSmoke = Tx.Esoteric.MishaCandleSmoke.split({ width: 22 });

export function objFxSmokeSmall() {
    return objEphemeralSprite(txsCandleSmoke, Rng.float(13, 16) / 60)
        .tinted(blendColor(0x505050, 0xa0a0a0, Rng.float()))
        .pivoted(1, 30);
}
