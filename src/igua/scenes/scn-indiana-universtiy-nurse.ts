import { Lvl, LvlType } from "../../assets/generated/levels/generated-level-data";
import { Mzk } from "../../assets/music";
import { Sfx } from "../../assets/sounds";
import { interp } from "../../lib/game-engine/routines/interp";
import { sleep } from "../../lib/game-engine/routines/sleep";
import { Jukebox } from "../core/igua-audio";
import { ZIndex } from "../core/scene/z-index";
import { DramaPlayerAttributes } from "../drama/drama-player-attributes";
import { dramaShop } from "../drama/drama-shop";
import { DramaWallet } from "../drama/drama-wallet";
import { ask, show } from "../drama/show";
import { Cutscene } from "../globals";
import { mxnCutscene } from "../mixins/mxn-cutscene";
import { mxnNudgeAppear } from "../mixins/mxn-nudge-appear";
import { mxnSpeaker } from "../mixins/mxn-speaker";
import { objCharacterDoctorSprite } from "../objects/characters/obj-character-doctor-sprite";
import { objFxHeart } from "../objects/effects/obj-fx-heart";
import { playerObj } from "../objects/obj-player";
import { Rpg } from "../rpg/rpg";

export function scnIndianaUniversityNurse() {
    Jukebox.play(Mzk.DespicableMessage);
    const lvl = Lvl.IndianaUniversityNurse();
    enrichNurseNpc(lvl);
    enrichDoctorNpc(lvl);
    enrichDoor(lvl);
}

function enrichDoor(lvl: LvlType.IndianaUniversityNurse) {
    if (!Rpg.character.isRecentlyRevived) {
        return;
    }

    lvl.Door.objDoor.locked = true;

    lvl.Door
        .coro(function* (self) {
            for (let i = 5; i >= 1; i--) {
                lvl.Door.objDoor.lockedMessage = `Let's get ready!
Please perform ${i} pushup(s) to unlock.`;
                yield () => playerObj.ducking >= 1;
                yield () => playerObj.ducking <= 0;
                self.mixin(mxnNudgeAppear);
                self.play(Sfx.Cutscene.DoorPushup.rate((5 - i) * 0.1 + 1));
            }

            lvl.Door.objDoor.unlock();
        });
}

function enrichDoctorNpc(lvl: LvlType.IndianaUniversityNurse) {
    const obj = objCharacterDoctorSprite();

    obj
        .mixin(mxnSpeaker, { name: "Doctor Sprite", tintPrimary: 0x21AA0D, tintSecondary: 0xEAEA1E })
        .mixin(mxnCutscene, function* () {
            const result = yield* ask(
                "Can I help you?",
                "About this",
                "Trade",
                Rpg.character.attributes.respawnConfigurations.currentId === "Indiana" ? null : "Respawn location",
            );
            if (result === 0) {
                yield* show(
                    "Sorry, I'm not particularly good at talking with patients.",
                    "Please feel free to ask the nurse any questions.",
                );
            }
            else if (result === 1) {
                yield* dramaShop("DoctorSprite", { tintPrimary: 0x21AA0D, tintSecondary: 0xEAEA1E });
            }
            else if (result === 2) {
                const isChangeRequested = Rpg.character.attributes.respawnConfigurations.isUnlocked("Indiana")
                    ? yield* ask("You want to change where we bandage you up? We can do it in the field, if you want.")
                    : yield* DramaWallet.askSpendValuables(
                        "You want to change where we bandage you up? We can do it in the field, if you want. There is a one-time fee of 999 valuables.",
                        999,
                    );

                if (isChangeRequested) {
                    yield* show("Wow great!", "Nurse!");
                    lvl.NurseNpc.auto.facing = 1;
                    yield sleep(400);
                    yield* show(
                        "Nurse, please update this fucka's file to indicate a preference of being patched up in the field.",
                    );
                    Cutscene.setCurrentSpeaker(lvl.NurseNpc);
                    yield* show("Otay");
                    yield sleep(400);
                    lvl.NurseNpc.play(Sfx.Cutscene.OminousWhirr);
                    objFxHeart.objBurst(10, 8).at(lvl.NurseNpc).add(20, -20).show();
                    yield sleep(400);
                    yield* show("All done.");
                    Cutscene.setCurrentSpeaker(obj);
                    Rpg.character.attributes.respawnConfigurations.unlockAndSet("Indiana");
                    yield* DramaPlayerAttributes.callName("Fucka");
                }
            }
            yield interp(obj.objCharacterDoctorSprite.controls, "armUnit").to(1).over(500);
            yield* show("Drink responsibly!");
            yield interp(obj.objCharacterDoctorSprite.controls, "armUnit").to(0).over(500);
        })
        .at(lvl.DoctorSpriteMarker)
        .add(0, 3)
        .zIndexed(ZIndex.Entities)
        .show();
}

function enrichNurseNpc(lvl: LvlType.IndianaUniversityNurse) {
    lvl.NurseNpc.mixin(mxnCutscene, function* () {
        const result = yield* ask(
            "Hello.",
            Rpg.character.status.conditions.poison.level ? "I'm poisoned" : null,
            "About death",
        );
        if (result === 0) {
            if (Rpg.character.status.conditions.poison.level > 1) {
                yield* show("Yes, let me help!");
                playerObj.isBeingPiloted = true;
                playerObj.isDucking = true;
                yield sleep(1000);
                while (Rpg.character.status.conditions.poison.level > 1) {
                    // TODO sfx
                    Rpg.character.status.conditions.poison.level -= 1;
                    yield sleep(500);
                }
                yield* show("Ah, this is a pretty severe case.");
                playerObj.isBeingPiloted = false;
                yield sleep(1000);
            }

            yield* show(
                "I'm sorry. There's only so much I can do.",
                "The healer underneath New Balltown has powerful medicine to cure poison.",
            );
        }
        else if (result === 1) {
            yield* show(
                "When you are fatally injured, you become a spirit.",
                "Your valuables and pocket items are permanently lost and turned into spirit experience.",
                "The sprite doctor can dispense useful items in return for this experience.",
            );
        }
    });
}
