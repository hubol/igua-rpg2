import { Sfx } from "../../../assets/sounds";
import { Tx } from "../../../assets/textures";
import { ZIndex } from "../../core/scene/z-index";
import { objIndexedSprite } from "../utils/obj-indexed-sprite";

const txsFishmongerBomb = Tx.Town.Ball.FishmongerBomb.split({ count: 2 });
const txsFishmongerBombDefused = Tx.Town.Ball.FishmongerBombDefused.split({ count: 2 });

export function objCharacterBomb() {
    let isDefused = false;

    const api = {
        get isDefused() {
            return isDefused;
        },
        set isDefused(value) {
            if (value === isDefused) {
                return;
            }

            isDefused = value;
            obj.play(
                (value ? Sfx.Interact.BombDefuse : Sfx.Interact.BombArmed).rate(0.95, 1.05),
            );
        },
    };

    const obj = objIndexedSprite(txsFishmongerBomb);

    return obj
        .anchored(0.5, 0.9)
        .merge({ objCharacterBomb: api })
        .step(self => {
            self.textures = api.isDefused ? txsFishmongerBombDefused : txsFishmongerBomb;
            self.textureIndex = (self.textureIndex + 0.1) % 2;
        })
        .zIndexed(ZIndex.Entities);
}
