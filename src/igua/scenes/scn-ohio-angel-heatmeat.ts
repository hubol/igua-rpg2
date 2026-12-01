import { Lvl, LvlType } from "../../assets/generated/levels/generated-level-data";
import { Mzk } from "../../assets/music";
import { factor, interpvr } from "../../lib/game-engine/routines/interp";
import { sleep } from "../../lib/game-engine/routines/sleep";
import { Rng } from "../../lib/math/rng";
import { container } from "../../lib/pixi/container";
import { Jukebox } from "../core/igua-audio";
import { DramaQuests } from "../drama/drama-quests";
import { Cutscene } from "../globals";
import { objFxFormativeBlob } from "../objects/effects/obj-fx-formative-blob";
import { objAngelHeatmeat } from "../objects/enemies/obj-angel-heatmeat";
import { Rpg } from "../rpg/rpg";
import { RpgQuest } from "../rpg/rpg-quests";

export function scnOhioAngelHeatmeat() {
    Jukebox.play(Mzk.PenultimateRainbow).warm(Mzk.FuckerLand);
    const lvl = Lvl.OhioAngelHeatmeat();

    const heatmeatQuest = Rpg.quest("Ohio.Costco.Heatmeat");
    if (!heatmeatQuest.isCompletable) {
        return;
    }

    container()
        .coro(function* () {
            // TODO mutes music if you return to costco before fight starts...
            Jukebox.applyGainRamp(Mzk.PenultimateRainbow, 0, 500);
            yield sleep(250);
            objFxFormativeBlob()
                .at(100, 100)
                .show();

            objFxFormativeBlob()
                .at(400, 100)
                .show();

            yield sleep(500);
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
            yield () => heatObj.mxnDetectPlayer.isDetected || meatObj.mxnDetectPlayer.isDetected;
            const objs = Rng.shuffle([heatObj, meatObj]);
            yield objs[0].objAngelHeatmeat.playMessage("YouAreEvil");
            yield sleep(333);
            yield objs[1].objAngelHeatmeat.playMessage("AndYouMustBeDestroyed");
            Jukebox.play(Mzk.FuckerLand, 0);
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
