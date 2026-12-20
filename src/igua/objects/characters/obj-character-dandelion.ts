import { Sprite } from "pixi.js";
import { Sfx } from "../../../assets/sounds";
import { Tx } from "../../../assets/textures";
import { blendColor } from "../../../lib/color/blend-color";
import { interp } from "../../../lib/game-engine/routines/interp";
import { Rng } from "../../../lib/math/rng";
import { container } from "../../../lib/pixi/container";
import { playerObj } from "../obj-player";
import { objIndexedSprite } from "../utils/obj-indexed-sprite";

const [txStem, txHead, txFluff, ...txsFluff] = Tx.Characters.Dandelion.split({ width: 28, trimFrame: true });

export function objCharacterDandelion() {
    const fluffObj = Sprite.from(txFluff);
    const stemObj = Sprite.from(txStem);

    return container(
        stemObj,
        Sprite.from(txHead),
        fluffObj,
    )
        .coro(function* (self) {
            stemObj.tint = blendColor(0x99c962, 0x578863, (Math.sin(self.x / 8) + 1) / 2);
            yield () => !playerObj.speed.isZero && fluffObj.collides(playerObj);
            self.play(Sfx.Effect.Dandelion.rate(0.9, 1.1));
            fluffObj.destroy();
            const fluffsObj = objIndexedSprite(txsFluff)
                .step(self => self.anchor.at(self.texture.defaultAnchor))
                .show(self);
            const ms = Rng.int(500, 1000);
            const speed = playerObj.speed.vcpy();
            speed.y = -Rng.float(0.5, 0.7);
            fluffsObj.step(self => {
                self.add(speed);
                speed.x *= 0.9;
                speed.y += 0.01;
            });
            yield interp(fluffsObj, "textureUnit").to(1).over(ms);
            yield interp(fluffsObj, "alpha").steps(3).to(0).over(250);
            fluffsObj.destroy();
        })
        .pivoted(13, 40);
}
