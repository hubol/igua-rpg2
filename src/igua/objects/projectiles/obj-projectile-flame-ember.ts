import { DisplayObject, Graphics } from "pixi.js";
import { blendColor } from "../../../lib/color/blend-color";
import { Rng } from "../../../lib/math/rng";
import { vnew } from "../../../lib/math/vector-type";
import { CollisionShape } from "../../../lib/pixi/collision";
import { container } from "../../../lib/pixi/container";
import { scene } from "../../globals";
import { mxnRpgStatus } from "../../mixins/mxn-rpg-status";
import { mxnSparkling } from "../../mixins/mxn-sparkling";

const v = vnew();

export function objProjectileFlameEmber(targetObj: DisplayObject) {
    const collisionObj = new Graphics()
        .lineStyle(1, 0x800000)
        .drawRect(-4, -4, 8, 8);

    const api = {
        speed: 0,
    };

    return container(
        collisionObj,
    )
        .merge({ objProjectileFlameEmber: api })
        .collisionShape(CollisionShape.DisplayObjects, [collisionObj])
        .mixin(mxnSparkling)
        .step(self => {
            collisionObj.angle = Rng.int(2) * 45;
            self.sparklesPerFrame = 1;
            self.sparklesTint = blendColor(0xa31b1b, 0xffd900, Rng.float());

            if (targetObj.destroyed || (targetObj.is(mxnRpgStatus) && targetObj.status.health <= 0)) {
                self.destroy();
                return;
            }

            v.at(targetObj);
            v.add(
                Math.round(Math.sin(scene.ticker.ticks / 15) * 15),
                Math.round(Math.cos(scene.ticker.ticks / 12) * 15),
            );
            self.moveTowards(v, api.speed);
        });
}
