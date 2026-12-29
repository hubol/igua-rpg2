import { DisplayObject } from "pixi.js";
import { Instances } from "../../lib/game-engine/instances";
import { interp } from "../../lib/game-engine/routines/interp";
import { mxnRespawnable } from "./mxn-respawnable";
import { mxnSparkling } from "./mxn-sparkling";

export function mxnRegionRespawnAll(obj: DisplayObject) {
    return obj
        .mixin(mxnSparkling)
        .coro(function* (self) {
            while (true) {
                yield () => Boolean(obj.collidesOne(Instances(mxnRespawnable)));
                const respawnableObjs = [...obj.collidesAll(Instances(mxnRespawnable))];
                yield () => respawnableObjs.every(obj => obj.destroyed);
                // TODO SFX
                yield interp(self, "sparklesPerFrame").to(1).over(5000);
                self.sparklesPerFrame = 0;
                for (const obj of respawnableObjs) {
                    obj.mxnRespawnable.respawnObjFn();
                }
            }
        });
}
