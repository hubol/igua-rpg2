import { BLEND_MODES, DisplayObject, Sprite, Texture } from "pixi.js";
import { objText } from "../../assets/fonts";
import { Lvl, LvlType } from "../../assets/generated/levels/generated-level-data";
import { Mzk } from "../../assets/music";
import { Sfx } from "../../assets/sounds";
import { Tx } from "../../assets/textures";
import { interp, interpv, interpvr } from "../../lib/game-engine/routines/interp";
import { sleep, sleepf } from "../../lib/game-engine/routines/sleep";
import { nlerp } from "../../lib/math/number";
import { Rng } from "../../lib/math/rng";
import { vnew } from "../../lib/math/vector-type";
import { container } from "../../lib/pixi/container";
import { txt } from "../../lib/pixi/txt";
import { Jukebox } from "../core/igua-audio";
import { ZIndex } from "../core/scene/z-index";
import { DataPocketItem } from "../data/data-pocket-item";
import { DramaDonationBox } from "../drama/drama-donation-box";
import { DramaInventory } from "../drama/drama-inventory";
import { DramaQuests } from "../drama/drama-quests";
import { dramaQuizComputerScience } from "../drama/drama-quiz-computer-science";
import { DramaScene } from "../drama/drama-scene";
import { DramaWallet } from "../drama/drama-wallet";
import { ask, show } from "../drama/show";
import { scene } from "../globals";
import { mxnBoilPivot } from "../mixins/mxn-boil-pivot";
import { mxnCharacterCricket } from "../mixins/mxn-character-cricket";
import { mxnCutscene } from "../mixins/mxn-cutscene";
import { mxnIguanaShopkeeper } from "../mixins/mxn-iguana-shopkeeper";
import { mxnSinePivot } from "../mixins/mxn-sine-pivot";
import { mxnSpeaker } from "../mixins/mxn-speaker";
import { objFallenBot } from "../objects/characters/obj-character-fallen-bot";
import { objCharacterHardhat } from "../objects/characters/obj-character-hardhat";
import { objCharacterMrIndiana } from "../objects/characters/obj-character-mr-indiana";
import { objCharacterNutcase } from "../objects/characters/obj-character-nutcase";
import { objEsotericHotDogCondimentDispenser } from "../objects/esoteric/obj-esoteric-hot-dog-condiment-dispenser";
import { objFigurePocketItem } from "../objects/figures/obj-figure-pocket-item";
import { playerObj } from "../objects/obj-player";
import { objRegionCopy } from "../objects/utils/obj-region-copy";
import { Rpg } from "../rpg/rpg";
import { RpgLooseValuables } from "../rpg/rpg-loose-valuables";
import { RpgRegion } from "../rpg/rpg-region";
import { RpgSaveFiles } from "../rpg/rpg-save-files";
import { SceneChanger } from "../systems/scene-changer";
import { Search } from "../utils/search";

export function scnWorldMap() {
    RpgSaveFiles.Current.save();
    if (Jukebox.currentTrack === null) {
        Jukebox.play(Mzk.PoopPainter);
    }

    const lvl = Lvl.WorldMap();
    [
        ...Search.findDecals(Tx.WorldMap.Cloud0),
        ...Search.findDecals(Tx.WorldMap.Cloud1),
        ...Search.findDecals(Tx.WorldMap.Cloud2),
        ...Search.findDecals(Tx.WorldMap.Cloud3),
        ...Search.findDecals(Tx.WorldMap.Landmarks.ClearingClouds),
    ]
        .forEach(x => x.mixin(mxnSinePivot));
    Object.entries(lvl).flatMap(([key, value]) =>
        key.endsWith("Label") && value instanceof DisplayObject ? [value] : []
    ).forEach(x => x.mixin(mxnBoilPivot));

    objEsotericHotDogCondimentDispenser("relish")
        .at(lvl.RelishDispenserMarker)
        .show();

    enrichSimpleSecretValuables(lvl);
    enrichStrangeMarketGuardian(lvl);
    enrichFallenBot(lvl);
    objFxWaterShimmer().show();
    enrichBaldMike(lvl);
    enrichMrIndiana(lvl);
    maybePanicUpdatePlayerPosition(lvl);
    enrichStrengthShopkeeperNpcs(lvl);
    enrichCrickets(lvl);
    enrichHardhatJoes(lvl);
    enrichOhioClearing(lvl);
    enrichSearchlights(lvl);
}

function enrichSearchlights(lvl: LvlType.WorldMap) {
    Search.findDecals(Tx.Light.SearchLight)
        .forEach(obj => {
            const startingAngle = obj.angle;
            obj.coro(function* () {
                while (true) {
                    yield sleep(Rng.int(200, 300));
                    yield interp(obj, "angle").steps(3).to(startingAngle - 15).over(Rng.int(600, 800));
                    yield sleep(Rng.int(200, 300));
                    yield interp(obj, "angle").steps(3).to(startingAngle + 15).over(Rng.int(600, 800));
                    if (Rng.bool()) {
                        obj.scale.x *= -1;
                    }
                }
            });
        });

    lvl.FlameSearchLight.step(self => self.visible = Rpg.flags.homunculus.receivedStaff.Flame);
    lvl.LightSearchLight.step(self => self.visible = Rpg.flags.homunculus.receivedStaff.Light);
    lvl.WaterSearchLight.step(self => self.visible = Rpg.flags.homunculus.receivedStaff.Water);
    lvl.ForestSearchLight.step(self => self.visible = Rpg.flags.homunculus.receivedStaff.Forest);
}

function enrichOhioClearing(lvl: LvlType.WorldMap) {
    const maskObj = objRegionCopy(lvl.ClearingSculpture)
        .show();

    maskObj.visible = true;

    lvl.ClearingSculpture.masked(maskObj);

    const f = Math.min(1, Rpg.quest("Ohio.Lumberyard.Aidar.Sculpture").timesCompleted / 50);
    maskObj.pivot.y = Math.ceil(nlerp(-maskObj.height, 0, f));
}

function enrichHardhatJoes(lvl: LvlType.WorldMap) {
    const isOneHallCompleted = Rpg.quest("Ohio.HallOfDoors").everCompleted
        || Rpg.quest("Indiana.HallOfDoors").everCompleted;
    const libraryRepairQuest = Rpg.quest("LibraryOnTheBorder.Repaired");

    lvl.RepairedLibraryGroup.visible = libraryRepairQuest.everCompleted;

    if (!isOneHallCompleted || libraryRepairQuest.everCompleted || libraryRepairQuest.flags.purchasedResources) {
        return;
    }

    interface Config {
        obj: DisplayObject;
        gateObj: DisplayObject;
        resourceObj: DisplayObject;
    }

    const configs = [
        {
            obj: objCharacterHardhat("Hardhat Joe")
                .at(lvl.OhioHardhatJoeMarker),
            gateObj: lvl.LibraryOhioGate,
            resourceObj: lvl.OhioJoeResourceMarker,
        },
        {
            obj: objCharacterHardhat("Hardhat John")
                .at(lvl.IndianaHardhatJoeMarker),
            gateObj: lvl.LibraryIndianaGate,
            resourceObj: lvl.IndianaJoeResourceMarker,
        },
    ] satisfies Array<Config>;

    configs
        .forEach(({ obj, gateObj, resourceObj }) =>
            obj
                .mixin(mxnCutscene, function* () {
                    yield* show(
                        "My bro and I are taking over the library repair project.",
                        "But I gotta be honest with ya, we're totally clueless.",
                        "Yep. No way around it. We don't have the takstein nor lumber we need to fix this up.",
                        "And we can't ask the library for more valuables. That would be bad business.",
                        "So we need a donation.",
                    );

                    const contributeResult = yield* DramaDonationBox.askForContribution({
                        cosmDonationBox: Rpg.microcosms["Library.Repair.DonationBox"],
                        messageProvider: (offerText) => `We just need ${offerText}!\nAnything helps.`,
                        messageObj: Sprite.from(Tx.Characters.Hardhat.Portrait)
                            .anchored(0.5, 0.7),
                    });

                    if (contributeResult === "rejected") {
                        yield* show("Okay... Awkward...");
                    }
                    else if (contributeResult === "target_not_met") {
                        yield* show("Thanks for your help!!!");
                    }
                    else {
                        libraryRepairQuest.flags.purchasedResources = true;
                        yield* show("You did it!!! Excellent!!! Let me go grab the materials.");
                        const position = vnew(obj);
                        yield interpvr(obj).to(resourceObj).over(3000);
                        yield sleep(1000);
                        obj.play(Sfx.Cutscene.HardhatCollectItem, false);
                        yield sleep(4000);
                        obj.objCharacterHardhat.hasItemUnit = 1;
                        yield interpvr(obj).to(position).over(3000);
                        yield* ask("Ta-da!!!!", "Where did you get those?");
                        yield* show(
                            "Sorry, not at liberty to discuss this.",
                            "Let's do this thing, bro!!!!",
                        );
                        yield* DramaScene.change(gateObj.objWorldMapGate.sceneChanger);
                    }
                })
                .show()
        );
}

function enrichCrickets(lvl: LvlType.WorldMap) {
    const quest = Rpg.quest("Ohio.CricketFamily");
    lvl.CricketBoyfriend
        .mixin(mxnCharacterCricket)
        .mixin(mxnCutscene, function* () {
            if (quest.flags.deliveredLetter) {
                yield* show("Did he tell you about the leg stuff, wing stuff?");
            }
            else if (Rpg.inventory.has(quest.data.items.motherLetterKeyItem)) {
                yield* ask("Oh, hi!", "I have a letter for you!");
                yield* show("Oh, really?");
                yield* DramaInventory.removeAll(quest.data.items.motherLetterKeyItem);
                yield* show("Oh, no, this isn't for me. This is for my boyfriend.");
                yield* DramaInventory.receiveOne(quest.data.items.motherLetterKeyItem);
            }
            else {
                yield* show("Oh, hi!");
            }
        });

    lvl.CricketSon
        .mixin(mxnCharacterCricket)
        .mixin(mxnCutscene, function* () {
            if (quest.flags.deliveredLetter) {
                yield* show("Yeah, we'll go to the market for a visit soon.");
            }
            else if (Rpg.inventory.has(quest.data.items.motherLetterKeyItem)) {
                yield* ask("Hello!", "I have a letter for you!");
                yield* show("A letter? Let me guess, is it from my mom?");
                yield* DramaInventory.removeAll(quest.data.items.motherLetterKeyItem);
                yield* show(
                    "Haha, yeah, it is.",
                    "My mom is great. But I wanted to go on a chillaxing quest.",
                    "She's always showing me job postings.",
                    "I've done a million interviews for jobs I don't want that go nowhere.",
                    "So I came up here to relax by the sea.",
                    "Then I met this hot guy and we're up here doing leg stuff, wing stuff.",
                );

                yield sleep(500);

                yield* show(
                    "Just... tell her that I'm happy.",
                    "She will like that.",
                );

                quest.flags.deliveredLetter = true;
            }
            else {
                yield* show("Hello!");
            }
        });
}

function enrichStrengthShopkeeperNpcs(lvl: LvlType.WorldMap) {
    const startedInIndiana = Rpg.character.startingRegionId === "Indiana";

    lvl.IndianaClawPowdererNpc
        .mixin(mxnIguanaShopkeeper, {
            messages: [
                "I'm selling Claw Powder!",
            ],
            shopId: startedInIndiana ? "StrengthUp0" : "StrengthUp1",
        });

    lvl.OhioClawPowdererNpc
        .mixin(mxnIguanaShopkeeper, {
            messages: [
                "I'm selling Claw Powder!",
            ],
            shopId: startedInIndiana ? "StrengthUp1" : "StrengthUp0",
        });
}

function maybePanicUpdatePlayerPosition(lvl: LvlType.WorldMap) {
    if (playerObj.objPlayer.startedRoomAtCheckpointName) {
        return;
    }

    const panicCheckpoints: Record<RpgRegion.Id, keyof LvlType.WorldMap> = {
        Illinois: "__regionDefault__illinois",
        Indiana: "__regionDefault__indiana",
        Iowa: "__regionDefault__iowa",
        Ohio: "__regionDefault__ohio",
        get BetweenIndianaOhio() {
            return this[Rpg.character.startingRegionId];
        },
        get OuterSpace() {
            return this[Rpg.character.startingRegionId];
        },
    };

    const panicPosition = lvl[panicCheckpoints[Rpg.character.position.currentRegionId]];
    playerObj.at(panicPosition);
}

function enrichMrIndiana(lvl: LvlType.WorldMap) {
    const pocketItemIds: DataPocketItem.Id[] = [
        "BallFruitTypeA",
        "BallFruitTypeB",
        "Beet",
        "CactusFruitTypeA",
        "CactusFruitTypeB",
        "ComputerChip",
        "EmoBallistaBolt",
        "EssenceWind",
        "RobotHair",
        "Wheat",
        "PoopTypeA",
    ];

    const checkpointName: keyof typeof lvl = "fromIllinoisViaMrIndiana";
    const toIndianaSceneChanger = SceneChanger.create({ sceneName: scnWorldMap.name, checkpointName });

    objCharacterMrIndiana()
        .at(lvl.MrIndianaMarker)
        .mixin(mxnCutscene, function* () {
            yield* show(
                txt`${objText.Large("H")}ello.`,
                txt`I'm ${objText.Large("Mr. Indiana")}`,
                txt`Did ${objText.Large("Bald Mike")} charge you money?\n\nHe sucks.`,
            );

            const result = yield* ask("Shall I take you back? (FREE OF CHARGE)");

            if (result) {
                yield* show(
                    txt`One, two, ${objText.Large("Three")}`,
                    txt`If you follow ${objText.Large("Me")}`,
                    txt`You'll see many ${objText.Large("Items")}`,
                    txt`Such as ${objText.Large("These")}`,
                    txt(
                        [...pocketItemIds.map((_, i) => i % 2 === 0 ? " La " : " Dee "), ""],
                        ...pocketItemIds.map(id => objFigurePocketItem(id).scaled(0.67, 0.67).mixin(mxnSinePivot)),
                    ),
                );

                toIndianaSceneChanger.changeScene();
            }
        })
        .show();
}

function objFxWaterShimmer() {
    const decalObjs = [
        ...Search.findDecals(Tx.WorldMap.Wave0),
        ...Search.findDecals(Tx.WorldMap.Wave2),
        ...Search.findDecals(Tx.Shapes.Rectangle6).filter(obj => obj.tint === 0xbce3ff),
        ...Search.findDecals(Tx.Shapes.CircleIrregular72).filter(obj => obj.tint === 0x73779f),
    ];

    const waveObjs = [
        ...Search.findDecals(Tx.WorldMap.Wave1),
    ];

    const boiledTxs = new Map<Texture, Texture>();
    boiledTxs.set(Tx.WorldMap.Depths0, Tx.WorldMap.Depths0Boil);

    for (const key of boiledTxs.keys()) {
        boiledTxs.set(boiledTxs.get(key)!, key);
    }

    const toBoilTxs = new Set(boiledTxs.keys());

    const boilObjs = [
        ...Search.findDecals(...toBoilTxs),
    ];

    const v = vnew();

    return container()
        .step(() => {
            const decalObj = Rng.item(decalObjs);
            decalObj.pivoted(Rng.intc(-1, 1), Rng.intc(-1, 1));

            v.at(
                Math.round(Math.sin(scene.ticker.ticks / 15) * 3),
                Math.round(Math.sin(1 + scene.ticker.ticks / 22) * 3),
            );

            for (const waveObj of waveObjs) {
                waveObj.pivot.at(v);
            }
        })
        .coro(function* () {
            while (true) {
                for (const boilObj of Rng.shuffle(boilObjs)) {
                    const boiledTx = boiledTxs.get(boilObj.texture);
                    if (boiledTx) {
                        boilObj.texture = boiledTx;
                    }
                    yield sleep(Rng.int(100, 200));
                }
            }
        });
}

function enrichBaldMike(lvl: LvlType.WorldMap) {
    const checkpointName: keyof typeof lvl = "fromIndianaBaldMike";
    const toIllinoisSceneChanger = SceneChanger.create({ sceneName: scnWorldMap.name, checkpointName });

    objCharacterNutcase()
        .mixin(mxnSpeaker, { name: "Bald Mike", tintPrimary: 0x8438FF, tintSecondary: 0xC199FF })
        .mixin(mxnCutscene, function* () {
            while (true) {
                const result = yield* ask(
                    "What's up?? Wanna go to Illinois? It's a total wasteland! So there's no reason to go.",
                    "Take me there",
                    "Wasteland?!",
                    "Nothing is up, I'm leaving",
                );

                if (result === 0) {
                    yield* show(
                        "OK it also costs 50 valuables to go over there. I know that might seem weird, but I want to go buy some stuff.",
                    );
                    if (
                        yield* DramaWallet.askSpendValuables(
                            "Whaddaya say? Is 50 valuables cool?",
                            50,
                        )
                    ) {
                        toIllinoisSceneChanger.changeScene();
                    }
                }
                else if (result === 1) {
                    yield* show(
                        "Yep, total wasteland.",
                        "The wizard of emotion absorbed most of the entire world's and a portion of Illinois' energy to create his council of homunculi.",
                        "The rest of the world sunk into the sea, but Illinois is still there, like some proud vestigial toe bone or something-something.",
                        "I think somebody might live there still, and it is the only way to get to Iowa.",
                        "So I am kind of fibbing when I say that there is no reason to go.",
                        "Soooo...",
                    );
                }

                if (result !== 1) {
                    break;
                }
            }
        })
        .at(lvl.BaldMikeMarker)
        .zIndexed(ZIndex.CharacterEntities)
        .show();
}

function enrichStrangeMarketGuardian(lvl: LvlType.WorldMap) {
    if (!Rpg.flags.strangeMarket.guardian.defeated) {
        lvl.StrangeMarketGate.destroy();
    }
}

function enrichSimpleSecretValuables(lvl: LvlType.WorldMap) {
    lvl.RedSecretGroup.children.forEach(obj =>
        obj.step(self => {
            if (playerObj.collides(self)) {
                self.play(Sfx.Effect.BallonPop.rate(0.5, 2));
                self.destroy();
            }
        })
    );

    lvl.SimpleSecretValuablesGate.coro(function* (self) {
        yield () => lvl.RedSecretGroup.children.length === 0;
        self.interact.enabled = true;
    })
        .interact.enabled = false;
}

function enrichFallenBot(lvl: LvlType.WorldMap) {
    const { fallenBot: fallenBotFlag } = Rpg.flags.worldMap;
    const isSurfacedCosm = Rpg.microcosms["FallenBot.IsSurfaced"];

    if (!isSurfacedCosm.checkIsActive()) {
        objFallenBot.objImpactSite()
            .mixin(mxnSpeaker, { name: "Bottomless Pit", tintPrimary: 0x384C0E, tintSecondary: 0x648719 })
            .mixin(mxnCutscene, function* () {
                const lootDropsUntilActive = isSurfacedCosm.lootDropsUntilActive;

                if (Rpg.character.attributes.intelligence < 1) {
                    yield* show("It looks like something has repeatedly crawled out of this.");
                }
                else if (Rpg.character.attributes.intelligence < 2) {
                    if (lootDropsUntilActive < 5) {
                        yield* show("You hear the sound of metal scraping.");
                    }
                    else {
                        yield* show("It looks like something has repeatedly crawled out of this.");
                    }
                }
                else {
                    yield* show(`Defeat ${lootDropsUntilActive} more for a visitation.`);
                }
            })
            .at(lvl.FallenBotMarker)
            .zIndexed(ZIndex.Entities - 1)
            .show();
        return;
    }

    const botObj = objFallenBot();
    botObj
        .mixin(mxnSpeaker, { name: "Bot from the Bottom", tintPrimary: 0x5E45B7, tintSecondary: 0x4BDDEA })
        .mixin(mxnCutscene, function* () {
            const result = yield* ask("Oh please... Answer me, are there any good programmers left in this world?");
            if (!result) {
                botObj.objFallenBot.mouthObj.controls.frowning = true;
                yield* show("Oh... How it pains me to hear it.");
                yield sleep(333);
                botObj.objFallenBot.mouthObj.controls.frowning = false;
                return;
            }

            yield* show(
                "Is that so? Maybe you are a good programmer, then!",
                "I will show you three simple programs. You must guess their output.",
                "It won't be so bad. And your experience with computer will grow if you guess correctly!",
            );

            let correctAnswersCount = 0;

            for (let i = 0; i < 3; i++) {
                yield* show(`Program #${i + 1}...`);
                if (
                    yield* dramaQuizComputerScience({
                        difficulty: fallenBotFlag.perfectScoreTimes + i,
                        messageObj: Sprite.from(Tx.Characters.FallenBot.AskIntegerPortrait).pivoted(74, 44),
                    })
                ) {
                    Rpg.experience.reward.computer.onCorrectQuizAnswer(++correctAnswersCount);
                }
            }

            yield* show(`You got ${correctAnswersCount} of 3 correct.`);
            if (correctAnswersCount < 2) {
                yield* show("Study hard! Next time you will impress me!");
            }
            else if (correctAnswersCount < 3) {
                yield* show("Keep studying! You're almost there!");
            }
            else {
                yield* show("You've given me some hope.");
                yield* DramaQuests.complete("FallenBot.PerfectScore");
                fallenBotFlag.perfectScoreTimes++;
            }

            yield* show("I will see you later!");
            isSurfacedCosm.reset();
            enrichFallenBot(lvl);
            yield interpv(botObj.scale).steps(3).to(0, 0).over(500);
            botObj.destroy();
            yield sleepf(5);
        })
        .at(lvl.FallenBotMarker)
        .zIndexed(ZIndex.Entities)
        .show();
}
