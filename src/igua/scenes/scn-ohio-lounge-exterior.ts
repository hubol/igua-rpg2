import { Lvl } from "../../assets/generated/levels/generated-level-data";
import { Mzk } from "../../assets/music";
import { NoAtlasTx } from "../../assets/no-atlas-textures";
import { Tx } from "../../assets/textures";
import { Instances } from "../../lib/game-engine/instances";
import { Jukebox } from "../core/igua-audio";
import { ZIndex } from "../core/scene/z-index";
import { scene } from "../globals";
import { mxnBoilTextureIndex } from "../mixins/mxn-boil-texture-index";
import { mxnDoorNet } from "../mixins/mxn-door-net";
import { mxnSinePivot } from "../mixins/mxn-sine-pivot";
import { objDoor } from "../objects/obj-door";
import { CtxTerrainPipe } from "../objects/obj-terrain";
import { objIndexedSprite } from "../objects/utils/obj-indexed-sprite";

export function scnOhioLoungeExterior() {
    Jukebox.play(Mzk.PoopPainter);
    CtxTerrainPipe.value.texture = NoAtlasTx.Terrain.Pipe.BrickFf;
    CtxTerrainPipe.value.tint = 0xFF6753;
    const lvl = Lvl.OhioLoungeExterior();

    objIndexedSprite(Tx.Town.Signage.LoungeAnimated.split({ count: 3 }))
        .mixin(mxnBoilTextureIndex)
        .at(lvl.SignRegion)
        .zIndexed(ZIndex.TerrainDecals)
        .tinted(0xAD1C00)
        .show();

    Instances(objDoor)
        .forEach(obj => obj.mixin(mxnDoorNet));

    lvl.WavesFar
        .step(self =>
            self.pivot.set(
                Math.round(Math.sin(scene.ticker.ticks / 80) * 3),
                Math.round(Math.cos(scene.ticker.ticks / 120 + 1)),
            )
        );

    lvl.WavesNear
        .mixin(mxnSinePivot);
}
