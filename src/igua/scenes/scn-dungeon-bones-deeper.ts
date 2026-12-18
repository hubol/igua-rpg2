import { Lvl, LvlType } from "../../assets/generated/levels/generated-level-data";
import { Mzk } from "../../assets/music";
import { interpvr } from "../../lib/game-engine/routines/interp";
import { Jukebox } from "../core/igua-audio";
import { dramaShop } from "../drama/drama-shop";
import { ask, show } from "../drama/show";
import { mxnCutscene } from "../mixins/mxn-cutscene";
import { objBossMusicPlayer } from "../objects/obj-boss-music-player";

const mzkPeace = Mzk.UndergroundRucksack;
const mzkBattle = Mzk.FuckerLand;

export function scnDungeonBonesDeeper() {
    const lvl = Lvl.DungeonBonesDeeper();
    enrichExplorerNpc(lvl);
    enrichMiniboss(lvl);
}

function enrichMiniboss(lvl: LvlType.DungeonBonesDeeper) {
    objBossMusicPlayer({
        bossObjs: [lvl.BottomEnemy],
        mzkBattle,
        mzkPeace,
    })
        .show();

    lvl.WizardStatue
        .coro(function* (self) {
            yield () => lvl.BottomEnemy.mxnDetectPlayer.isDetected;
            const position = self.vcpy();
            yield interpvr(self).to(lvl.WizardStatueHiddenMarker).over(3000);
            yield () => lvl.BottomEnemy.destroyed;
            yield interpvr(self).to(position).over(3000);
        });
}

function enrichExplorerNpc(lvl: LvlType.DungeonBonesDeeper) {
    lvl.ExplorerNpc
        .mixin(mxnCutscene, function* () {
            yield* show(
                "Hello, I'm Professor Draiser. I'm leading the exploration into the dungeon.",
            );

            const result = yield* ask(
                "I'm holding a fundraiser to continue my research, so I have some stuff to trade. Or maybe you need something else...?",
                "Trade",
                "Advice",
                "Nothing",
            );

            if (result === 0) {
                yield* dramaShop("DungeonExplorer", lvl.ExplorerNpc.speaker);
            }
            else if (result === 1) {
                yield* show(
                    "I barely got back to this point in the dungeon...",
                    "There are pretty intense traps being operated by reanimated skeletons.",
                    "Awkward!!!",
                );
            }
            else {
                yield* show("Ok! I'll be here.");
            }
        });
}
