import { Lvl } from "../../assets/generated/levels/generated-level-data";
import { Mzk } from "../../assets/music";
import { NoAtlasTx } from "../../assets/no-atlas-textures";
import { Jukebox } from "../core/igua-audio";
import { dramaShop } from "../drama/drama-shop";
import { show } from "../drama/show";
import { mxnCutscene } from "../mixins/mxn-cutscene";
import { CtxTerrainPipe } from "../objects/obj-terrain";

export function scnIntelligenceTowerUpper() {
    Jukebox.play(Mzk.RochesterDetour);
    CtxTerrainPipe.value.texture = NoAtlasTx.Terrain.Pipe.BrickGray;
    const lvl = Lvl.IntelligenceTowerUpper();

    lvl.IntelligenciaNpc0
        .mixin(mxnCutscene, function* () {
            yield* show("You want to join our club? You'll need some social credit!");
            yield* dramaShop("Intelligencia0", lvl.IntelligenciaNpc0.speaker);
        });

    lvl.IntelligenciaNpc1
        .mixin(mxnCutscene, function* () {
            yield* show("You want to join our club? You'll need some social credit!");
            yield* dramaShop("Intelligencia1", lvl.IntelligenciaNpc1.speaker);
        });
}
