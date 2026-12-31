import { Lvl } from "../../assets/generated/levels/generated-level-data";
import { Mzk } from "../../assets/music";
import { NoAtlasTx } from "../../assets/no-atlas-textures";
import { Tx } from "../../assets/textures";
import { Jukebox } from "../core/igua-audio";
import { ZIndex } from "../core/scene/z-index";
import { mxnBoilTextureIndex } from "../mixins/mxn-boil-texture-index";
import { mxnSinePivot } from "../mixins/mxn-sine-pivot";
import { IguaClient } from "../net/igua-client";
import { objNetRoom } from "../objects/obj-net-room";
import { objNetToy } from "../objects/obj-net-toy";
import { CtxTerrainPipe } from "../objects/obj-terrain";
import { objIndexedSprite } from "../objects/utils/obj-indexed-sprite";
import { SceneChanger } from "../systems/scene-changer";
import { scnOhioLoungeExterior } from "./scn-ohio-lounge-exterior";

export function scnOhioLoungeInterior(client?: IguaClient) {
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

    if (!client) {
        return;
    }

    objNetToy(9)
        .at(lvl.SignRegion)
        .show();

    const offlineSceneChanger = SceneChanger.create({
        sceneName: scnOhioLoungeExterior.name,
        checkpointName: "fromLoungeOffline",
    });
    objNetRoom(client, offlineSceneChanger).show();
}
