import { Lvl } from "../../assets/generated/levels/generated-level-data";
import { Mzk } from "../../assets/music";
import { Sfx } from "../../assets/sounds";
import { Tx } from "../../assets/textures";
import { sleepf } from "../../lib/game-engine/routines/sleep";
import { Rng } from "../../lib/math/rng";
import { Jukebox } from "../core/igua-audio";
import { ZIndex } from "../core/scene/z-index";
import { renderer } from "../current-pixi-renderer";
import { DataSlotMachines } from "../data/data-slot-machines";
import { DramaInventory } from "../drama/drama-inventory";
import { dramaShop } from "../drama/drama-shop";
import { ask, show } from "../drama/show";
import { scene } from "../globals";
import { mxnCutscene } from "../mixins/mxn-cutscene";
import { mxnSlotMachineBetButton } from "../mixins/mxn-slot-machine-bet-button";
import { mxnSlotMachineSecondaryDisplay } from "../mixins/mxn-slot-machine-secondary-display";
import { mxnSparkling } from "../mixins/mxn-sparkling";
import { mxnSpeaker } from "../mixins/mxn-speaker";
import { objCharacterGuardianCat } from "../objects/characters/obj-character-guardian-cat";
import { objEsotericBoneDusts } from "../objects/esoteric/obj-esoteric-bone-dusts";
import { objSlotMachine } from "../objects/obj-slot-machine";
import { StepOrder } from "../objects/step-order";
import { Rpg } from "../rpg/rpg";
import { RpgEconomy } from "../rpg/rpg-economy";

// TODO this is all copy-paste from indiana casino
const slotTxs = {
    evil: Tx.Casino.Slots.Evil.split({ count: 4 }),
    someMaterials: Tx.Casino.Slots.SomeMaterials.split({ width: 50 }),
};

export function scnOhioCasino() {
    const lvl = Lvl.OhioCasino();
    Jukebox.play(Mzk.BogusWorld);
    const currencyId: RpgEconomy.Currency.Id = "bone_dusts";

    {
        const { rules, sym } = DataSlotMachines.SingleLineThreeReel;

        const slotMachineObj = objSlotMachine(
            rules,
            {
                mask: { y: -1, height: 67 },
                reel: { gap: 57 },
                slot: { gap: 55 },
                sym,
                symbolTxs: {
                    cherry: slotTxs.evil[1],
                    bar: slotTxs.evil[2],
                    seven: slotTxs.evil[3],
                    wild: slotTxs.evil[0],
                },
                lineHighlightTint: 0x000000,
            },
            {
                tone: Sfx.Interact.SlotMachine.Tone1,
                win: Sfx.Interact.SlotMachine.Win1,
            },
            currencyId,
        )
            .mixin(mxnSpeaker, {
                name: "The Evil, Evil Skeleton who came from Hell",
                tintPrimary: 0xCD0004,
                tintSecondary: 0x000000,
            })
            .at(lvl.SlotMachineDisplay0)
            .zIndexed(ZIndex.Entities)
            .show();

        lvl.SlotMachineSecondaryDisplay0
            .mixin(mxnSlotMachineSecondaryDisplay, slotMachineObj);

        lvl.SlotMachineBetButton0
            .mixin(mxnSlotMachineBetButton, slotMachineObj);
    }

    {
        const { rules, sym } = DataSlotMachines.SingleReelMaterial;

        const slotMachineObj = objSlotMachine(
            rules,
            {
                mask: { y: -4, height: 41 },
                reel: { gap: 54 },
                slot: { gap: 36 },
                sym,
                symbolTxs: {
                    heal: slotTxs.someMaterials[0],
                    flop: slotTxs.someMaterials[1],
                    patheticRefund: slotTxs.someMaterials[2],
                    flopMany: slotTxs.someMaterials[3],
                    cure: slotTxs.someMaterials[4],
                },
                lineHighlightTint: 0xFF5E42,
            },
            {
                tone: Sfx.Interact.SlotMachine.Tone2,
                win: Sfx.Interact.SlotMachine.Win2,
            },
            currencyId,
        )
            .mixin(mxnSpeaker, {
                name: "Damn! That guy is lucky",
                tintPrimary: 0x191760,
                tintSecondary: 0xCE58BE,
            })
            .at(lvl.SlotDisplay1)
            .zIndexed(ZIndex.Entities)
            .show();

        lvl.SlotMessage1
            .mixin(mxnSlotMachineSecondaryDisplay, slotMachineObj, 5);

        lvl.SlotBetButton1
            .mixin(mxnSlotMachineBetButton, slotMachineObj);
    }

    {
        lvl.CurtainsGroup
            .step(self => {
                self.x = Math.round(scene.camera.x * -0.2);
            }, StepOrder.Camera);

        lvl.FarSlotMachineGroup
            .step(self => {
                self.x = Math.round(scene.camera.x * 0.2);
            }, StepOrder.Camera);
    }

    const boneDustsObj = objEsotericBoneDusts()
        .mixin(mxnSparkling)
        .at(renderer.width, 10)
        .show();

    objCharacterGuardianCat([0xffffff, 0x000000])
        .coro(function* (self) {
            self
                .mixin(mxnCutscene, function* () {
                    yield* show("I'll take your bones and turn them into dust.");

                    const count = Rpg.inventory.pocket.count("BoneTypeA");

                    if (count === 0) {
                        yield* show("But you don't have any right now.");
                        return;
                    }

                    if (!(yield* ask("Do you want that? Dust?"))) {
                        yield* show("Ok.");
                        return;
                    }

                    const removedBonesCount = yield* DramaInventory.removeAll({ kind: "pocket_item", id: "BoneTypeA" });
                    const dustsGained = removedBonesCount * 3;

                    self.objChararcterGuardianCat.frontLegsRaised = true;

                    const sfxs = Object.values(Sfx.Cutscene.BoneDust);

                    for (let i = 0; i < dustsGained;) {
                        Rng.item(sfxs).rate(0.5, 1).play();
                        for (let j = 0; j < 1 + Math.floor(i / 12) && i < dustsGained; j++, i++) {
                            Rpg.wallet.earn("bone_dusts", 1);
                        }

                        yield sleepf(Math.max(3, 15 - i * 0.5));
                    }

                    self.objChararcterGuardianCat.frontLegsRaised = false;

                    yield* show(`Gained ${RpgEconomy.Offer.toString(dustsGained, currencyId)}.`);

                    boneDustsObj.sparklesTint = 0xffff00;
                    boneDustsObj.sparklesPerFrame = 0.4;
                    yield* show("Look up there to see how many you have in total.");
                    boneDustsObj.sparklesPerFrame = 0;
                });
        })
        .at(lvl.GuardianCatMarker)
        .show();

    objCharacterGuardianCat([0x91B7FF, 0x1B56C4])
        .coro(function* (self) {
            self.mixin(mxnCutscene, function* () {
                yield* dramaShop("OhioCasino", self.speaker);
            });
        })
        .at(lvl.ShopKeeperMarker)
        .show();

    lvl.GamblerNpc
        .mixin(mxnCutscene, function* () {
            yield* show(
                "The games here are very high-quality.",
                "The only trouble is you need bone dust to play.",
                "And the Dungeon of Bones is a bit treacherous for me...",
            );
        });
}
