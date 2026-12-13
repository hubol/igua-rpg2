import { DisplayObject } from "pixi.js";
import { distance } from "../../lib/math/vector";
import { vnew } from "../../lib/math/vector-type";

export function mxnPedometer(obj: DisplayObject) {
    const api = {
        value: 0,
    };

    return obj
        .merge({ mxnPedometer: api })
        .coro(function* (self) {
            const previousPosition = vnew(self.getWorldPosition());
            self.step(() => {
                const position = self.getWorldPosition();
                const d = distance(position, previousPosition);
                previousPosition.at(position);
                if (d < 0.01) {
                    api.value = 0;
                }
                else {
                    api.value += d;
                }
            });
        });
}
