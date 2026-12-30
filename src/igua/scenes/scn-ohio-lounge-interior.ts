import { Lvl } from "../../assets/generated/levels/generated-level-data";
import { Mzk } from "../../assets/music";
import { NoAtlasTx } from "../../assets/no-atlas-textures";
import { Tx } from "../../assets/textures";
import { Jukebox } from "../core/igua-audio";
import { ZIndex } from "../core/scene/z-index";
import { mxnBoilTextureIndex } from "../mixins/mxn-boil-texture-index";
import { mxnSinePivot } from "../mixins/mxn-sine-pivot";
import { CtxTerrainPipe } from "../objects/obj-terrain";
import { objIndexedSprite } from "../objects/utils/obj-indexed-sprite";

export function scnOhioLoungeInterior() {
    Jukebox.play(Mzk.PoopPainter);
    CtxTerrainPipe.value.texture = NoAtlasTx.Terrain.Pipe.BrickFf;
    CtxTerrainPipe.value.tint = 0xFF6753;

    const lvl = Lvl.OhioLoungeInterior();

    objIndexedSprite(Tx.Town.Signage.LoungeAnimated.split({ count: 3 }))
        .mixin(mxnBoilTextureIndex)
        .at(lvl.SignRegion)
        .zIndexed(ZIndex.BackgroundDecals - 1)
        .tinted(0xAD1C00)
        .flipH()
        .show();

    [lvl.WaterDecal, lvl.WaterDecal_1, lvl.WaterDecal_2, ...lvl.WaveGroup.children]
        .forEach(obj => obj.mixin(mxnSinePivot));
}
