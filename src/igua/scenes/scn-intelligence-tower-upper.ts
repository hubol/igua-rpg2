import { Lvl } from "../../assets/generated/levels/generated-level-data";
import { Mzk } from "../../assets/music";
import { NoAtlasTx } from "../../assets/no-atlas-textures";
import { Jukebox } from "../core/igua-audio";
import { CtxTerrainPipe } from "../objects/obj-terrain";

export function scnIntelligenceTowerUpper() {
    Jukebox.play(Mzk.RochesterDetour);
    CtxTerrainPipe.value.texture = NoAtlasTx.Terrain.Pipe.BrickGray;
    Lvl.IntelligenceTowerUpper();
}
