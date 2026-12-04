import { Lvl, LvlType } from "../../assets/generated/levels/generated-level-data";
import { Mzk } from "../../assets/music";
import { Sfx } from "../../assets/sounds";
import { factor, interpvr } from "../../lib/game-engine/routines/interp";
import { sleep } from "../../lib/game-engine/routines/sleep";
import { Rng } from "../../lib/math/rng";
import { container } from "../../lib/pixi/container";
import { Jukebox } from "../core/igua-audio";
import { DramaQuests } from "../drama/drama-quests";
import { Cutscene } from "../globals";
import { objFxFormativeBlob } from "../objects/effects/obj-fx-formative-blob";
import { objAngelHeatmeat } from "../objects/enemies/obj-angel-heatmeat";
import { objBossMusicPlayer } from "../objects/obj-boss-music-player";
import { Rpg } from "../rpg/rpg";
import { RpgQuest } from "../rpg/rpg-quests";

const mzkPeace = Mzk.PenultimateRainbow;
const mzkBattle = Mzk.FuckerLand;

export function scnOhioAngelHeatmeat() {
    Jukebox.warm(mzkBattle);
    const lvl = Lvl.OhioAngelHeatmeat();

    const heatmeatQuest = Rpg.quest("Ohio.Costco.Heatmeat");
    if (!heatmeatQuest.isCompletable) {
        Jukebox.play(mzkPeace);
        return;
    }

    container()
        .coro(function* () {
            // Jukebox.applyGainRamp(mzkPeace, 0, 2000);
            // yield sleep(2000);
            // objFxFormativeBlob(0.75)
            //     .tinted(0x305DFF)
            //     .at(100, 100)
            //     .show()
            //     .play(Sfx.Enemy.Heatmeat.Appear.rate(1.3));

            // yield sleep(200);

            // objFxFormativeBlob(0.825)
            //     .tinted(0x00DB19)
            //     .at(400, 100)
            //     .show()
            //     .play(Sfx.Enemy.Heatmeat.Appear);

            // yield sleep(500);
            startBattle(lvl, heatmeatQuest);
        })
        .show();
}

function startBattle(lvl: LvlType.OhioAngelHeatmeat, quest: RpgQuest<"Ohio.Costco.Heatmeat">) {
    const heatObj = objAngelHeatmeat("heat")
        .at(100, 100)
        .show();

    const meatObj = objAngelHeatmeat("meat")
        .at(400, 100)
        .show();

    heatObj
        .handles("mxnEnemy.died", () => meatObj.objAngelHeatmeat.playMessage("Lament"));

    meatObj
        .handles("mxnEnemy.died", () => heatObj.objAngelHeatmeat.playMessage("Lament"));

    container()
        .coro(function* () {
            // yield () => heatObj.mxnDetectPlayer.isDetected || meatObj.mxnDetectPlayer.isDetected;
            const objs = Rng.shuffle([heatObj, meatObj]);
            // yield objs[0].objAngelHeatmeat.playMessage("YouAreEvil");
            // yield sleep(333);
            // yield objs[1].objAngelHeatmeat.playMessage("AndYouMustBeDestroyed");
            for (const obj of objs) {
                obj.objAngelHeatmeat.isActive = true;
            }
            objBossMusicPlayer({
                bossObjs: [heatObj, meatObj],
                mzkBattle,
                mzkPeace,
            })
                .show();
            lvl.Door.objDoor.lock();
            yield interpvr(lvl.Door).factor(factor.sine).translate(0, 150).over(1000);
        })
        .coro(function* () {
            yield () => heatObj.mxnDetectPlayer.isDetected || meatObj.mxnDetectPlayer.isDetected;
            yield () => heatObj.destroyed && meatObj.destroyed;
            yield Cutscene.play(function* () {
                yield* DramaQuests.complete(quest);
            }).done;
            yield interpvr(lvl.Door).factor(factor.sine).translate(0, -150).over(1000);
            lvl.Door.objDoor.unlock();
        })
        .show();
}
