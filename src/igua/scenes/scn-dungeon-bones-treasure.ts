import { Lvl } from "../../assets/generated/levels/generated-level-data";
import { Mzk } from "../../assets/music";
import { holdf } from "../../lib/game-engine/routines/hold";
import { container } from "../../lib/pixi/container";
import { Jukebox } from "../core/igua-audio";
import { show } from "../drama/show";
import { Cutscene } from "../globals";
import { mxnSpeaker } from "../mixins/mxn-speaker";
import { objEsotericBoneChest } from "../objects/esoteric/obj-esoteric-bone-chest";
import { Rpg } from "../rpg/rpg";
import { Search } from "../utils/search";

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
        .mixin(mxnSpeaker, { name: "Dungeon's Spirit", tintPrimary: 0x1B0834, tintSecondary: 0x331C50 })
        .coro(function* (self) {
            while (true) {
                yield holdf(() => quest.flags.openedBoneChestUids.size >= 16, 10);
                yield Cutscene.play(function* () {
                    yield* show(
                        "You have done well to find so many keys...",
                        "My wards here do not suffer, but they are disturbed...",
                        "Please forgive them.",
                        "I will reveal more chests presently.",
                    );
                }, { speaker: self })
                    .done;

                // TODO SFX/VFX
                quest.flags.openedBoneChestUids.clear();
            }
        })
        .show();
}
