import { Lvl } from "../../assets/generated/levels/generated-level-data";
import { Mzk } from "../../assets/music";
import { NoAtlasTx } from "../../assets/no-atlas-textures";
import { Jukebox } from "../core/igua-audio";
import { CtxTerrainPipe } from "../objects/obj-terrain";

export function scnOhioLoungeInterior() {
    Jukebox.play(Mzk.PoopPainter);
    CtxTerrainPipe.value.texture = NoAtlasTx.Terrain.Pipe.BrickFf;
    CtxTerrainPipe.value.tint = 0xFF6753;

    Lvl.OhioLoungeInterior();
}
