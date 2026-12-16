import { Lvl } from "../../assets/generated/levels/generated-level-data";
import { Mzk } from "../../assets/music";
import { Sfx } from "../../assets/sounds";
import { holdf } from "../../lib/game-engine/routines/hold";
import { sleep } from "../../lib/game-engine/routines/sleep";
import { nlerp } from "../../lib/math/number";
import { Rng } from "../../lib/math/rng";
import { container } from "../../lib/pixi/container";
import { Jukebox } from "../core/igua-audio";
import { show } from "../drama/show";
import { Cutscene } from "../globals";
import { mxnSpeaker } from "../mixins/mxn-speaker";
import { objFxFormativeBurst } from "../objects/effects/obj-fx-formative-burst";
import { objEsotericBoneChest } from "../objects/esoteric/obj-esoteric-bone-chest";
import { Rpg } from "../rpg/rpg";
import { Search } from "../utils/search";
import { scnOhioCemetery } from "./scn-ohio-cemetery";

export function scnDungeonBonesTreasure() {
    Jukebox.play(Mzk.UndergroundRucksack);
    Lvl.DungeonBonesTreasure();

    const quest = Rpg.quest("DungeonBones.Treasure");

    const chestObjs = Search.findMarkers(0xffffff)
        .map((position, i) =>
            objEsotericBoneChest(i, quest)
                .at(position)
                .show()
        );

    container()
        .mixin(mxnSpeaker, { name: "Dungeon Master", tintPrimary: 0x1B0834, tintSecondary: 0x331C50 })
        .coro(function* (self) {
            while (true) {
                yield holdf(() => quest.flags.openedBoneChestUids.size >= 16, 10);
                yield Cutscene.play(function* () {
                    Sfx.Cutscene.OminousWhirr.play();
                    yield sleep(1000);

                    yield* show(
                        "You have done well to find so many keys...",
                        "My wards here do not suffer, but they are disturbed...",
                        "Their spirits have long been misplaced by the Wizard of Emotion...",
                        "So please forgive them.",
                        "I will reveal more chests presently.",
                    );

                    for (let i = 0; i < chestObjs.length; i++) {
                        const chestObj = chestObjs[i];
                        chestObj
                            .coro(function* () {
                                yield () => !chestObj.visible;
                                yield () => chestObj.visible;
                                const rate = nlerp(1, 2, i / (chestObjs.length - 1));
                                objFxFormativeBurst(() => Rng.item(scnOhioCemetery.headstoneSparkleTints))
                                    .at(chestObj)
                                    .show();
                                chestObj.play(Sfx.Effect.ChestAppear.rate(rate));
                            });
                    }

                    while (quest.flags.openedBoneChestUids.size > 0) {
                        quest.flags.openedBoneChestUids.delete(Rng.choose(...quest.flags.openedBoneChestUids));
                        yield sleep(100);
                    }

                    yield* show(
                        "Hey!",
                        "I'm proud of you.",
                    );
                }, { speaker: self })
                    .done;
            }
        })
        .show();
}
