import { Container, DisplayObject } from "pixi.js";
import { vnew } from "../../lib/math/vector-type";
import { Force } from "../../lib/types/force";

export function mxnRespawnable(obj: DisplayObject, respawnObjFn: () => DisplayObject) {
    const position = vnew();
    let parentObj = Force<Container>();

    const api = {
        respawnObjFn() {
            return respawnObjFn()
                .at(position)
                .show(parentObj);
        },
    };

    return obj
        .merge({ mxnRespawnable: api })
        .coro(function* () {
            position.at(obj);
            parentObj = obj.parent!;
        })
        .track(mxnRespawnable);
}
