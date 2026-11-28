import { container } from "../../../lib/pixi/container";
import { dramaEsotericConstellation } from "../../drama/esoteric/drama-esoteric-constellation";

export function scnDevConstellation() {
    container()
        .coro(function* () {
            yield* dramaEsotericConstellation();
        })
        .show();
}
