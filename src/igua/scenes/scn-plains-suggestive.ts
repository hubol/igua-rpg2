import { Lvl, LvlType } from "../../assets/generated/levels/generated-level-data";
import { Mzk } from "../../assets/music";
import { Jukebox } from "../core/igua-audio";
import { dramaShop } from "../drama/drama-shop";
import { show } from "../drama/show";
import { mxnFxDisplacement } from "../mixins/effects/mxn-fx-displacement";
import { mxnBoilPivot } from "../mixins/mxn-boil-pivot";
import { mxnCutscene } from "../mixins/mxn-cutscene";
import { mxnSpeaker } from "../mixins/mxn-speaker";
import { mxnWeightedPedestalMask } from "../mixins/mxn-weighted-pedestal-mask";

export function scnPlainsSuggestive() {
    Jukebox.play(Mzk.HomeFine);
    const lvl = Lvl.PlainsSuggestive();

    enrichDevilBoneMan(lvl);
    enrichWeightedPedestal(lvl);
    enrichFlags(lvl);
}

function enrichFlags(lvl: LvlType.PlainsSuggestive) {
    const flagObjs = [lvl.FlagLeft, lvl.FlagRight];
    flagObjs.forEach(obj => obj.mixin(mxnFxDisplacement, { mode: "step", rate: 0.2, scale: 9 }));
}

function enrichWeightedPedestal(lvl: LvlType.PlainsSuggestive) {
    lvl.WeightedPedestal.mixin(mxnWeightedPedestalMask, {
        interactObjs: [lvl.PedestalSign],
        terrainObjs: [lvl.PedestalBlock0],
        decalObjs: [lvl.PedestalTerrainGroup],
    });
}

function enrichDevilBoneMan(lvl: LvlType.PlainsSuggestive) {
    lvl.DevilBoneManHead.mixin(mxnBoilPivot);

    lvl.DevilBoneManGroup
        .mixin(mxnSpeaker, { name: "DevilBoneMan", tintPrimary: 0x1ACC1D, tintSecondary: 0xB396CC })
        .mixin(mxnCutscene, function* () {
            yield* show(
                "You must be smart.",
                "I don't need very much money to get by.",
                "Maybe you want something.",
            );

            // TODO at least the names should match speaker...
            yield* dramaShop("SuggestiveSecret", { tintPrimary: 0x783289, tintSecondary: 0xB396CC });
        });
}
