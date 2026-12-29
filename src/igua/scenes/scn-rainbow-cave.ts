import { Lvl } from "../../assets/generated/levels/generated-level-data";
import { mxnRegionRespawnAll } from "../mixins/mxn-region-respawn-all";

export function scnRainbowCave() {
    const lvl = Lvl.RainbowCave();
    lvl.RespawnRegion0.mixin(mxnRegionRespawnAll);
}
