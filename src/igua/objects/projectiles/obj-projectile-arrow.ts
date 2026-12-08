import { Graphics, Sprite } from "pixi.js";
import { Tx } from "../../../assets/textures";
import { interpv } from "../../../lib/game-engine/routines/interp";
import { sleepf } from "../../../lib/game-engine/routines/sleep";
import { PolarInt } from "../../../lib/math/number-alias-types";
import { Vector } from "../../../lib/math/vector-type";
import { CollisionShape } from "../../../lib/pixi/collision";
import { container } from "../../../lib/pixi/container";
import { mxnMotion } from "../../mixins/mxn-motion";

export function objProjectileArrow(args: objProjectileArrow.Args) {
    const shaftObj = new Graphics()
        .beginFill(0x000000)
        .drawRect(0, 0, 1, 3)
        .pivoted(1, 0)
        .at(14, 17);

    const headObj = Sprite.from(Tx.Enemy.Miffed.ArrowHead);

    return container(
        shaftObj,
        headObj,
        Sprite.from(Tx.Enemy.Miffed.ArrowTail)
            .at(14, 0),
    )
        .coro(function* (self) {
            // TODO passing rate, timeScale, and using mxnDischargeable...
            // Need to come up with unified API!
            yield interpv(shaftObj.scale).to(32, 1).over(1000 / args.rate);
            self.mixin(mxnMotion).speed.at(args.speed);
            yield sleepf(750 / args.speed.vlength);
            self.destroy();
        })
        .step(() => {
            headObj.x = -shaftObj.scale.x;
        })
        .pivoted(14, 9)
        .collisionShape(CollisionShape.DisplayObjects, [shaftObj, headObj]);
}

namespace objProjectileArrow {
    export interface Args {
        rate: number;
        facing: PolarInt;
        speed: Vector;
    }
}
