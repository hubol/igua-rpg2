import { DisplayObject, Sprite, Texture } from "pixi.js";
import { Lvl, LvlType } from "../../assets/generated/levels/generated-level-data";
import { Mzk } from "../../assets/music";
import { Sfx } from "../../assets/sounds";
import { Tx } from "../../assets/textures";
import { blendColor } from "../../lib/color/blend-color";
import { Coro } from "../../lib/game-engine/routines/coro";
import { interpvr } from "../../lib/game-engine/routines/interp";
import { sleep } from "../../lib/game-engine/routines/sleep";
import { Integer, RgbInt } from "../../lib/math/number-alias-types";
import { PseudoRng, Rng } from "../../lib/math/rng";
import { container } from "../../lib/pixi/container";
import { Null } from "../../lib/types/null";
import { Jukebox } from "../core/igua-audio";
import { DataLibraryBook } from "../data/data-library-book";
import { DramaQuests } from "../drama/drama-quests";
import { DramaScene } from "../drama/drama-scene";
import { ask, show } from "../drama/show";
import { Cutscene, scene } from "../globals";
import { mxnCutscene } from "../mixins/mxn-cutscene";
import { mxnSinePivot } from "../mixins/mxn-sine-pivot";
import { mxnSparkling } from "../mixins/mxn-sparkling";
import { mxnSpeaker } from "../mixins/mxn-speaker";
import { objCharacterHardhat } from "../objects/characters/obj-character-hardhat";
import { objFxHeart } from "../objects/effects/obj-fx-heart";
import { playerObj } from "../objects/obj-player";
import { Rpg } from "../rpg/rpg";
import { SceneChanger } from "../systems/scene-changer";
import { Search } from "../utils/search";

const prng = new PseudoRng();

export function scnLibraryOnTheBorder() {
    Jukebox.play(Mzk.RedBoots);
    const lvl = Lvl.LibraryOnTheBorder();

    [
        ...lvl.WaterGroup.children,
        ...lvl.BehindWaterGroup.children,
    ]
        .forEach(obj => obj.mixin(mxnSinePivot));

    const playerCameFromIndiana = playerObj.x < scene.level.width / 2;
    const patrollerNpc = playerCameFromIndiana ? lvl.BouncerNpc0 : lvl.BouncerNpc1;

    interface LibrarianConfig {
        npcObj: DisplayObject;
        bookObjs: mxnLibraryBook.Type[];
    }

    const librarianConfigs = [
        {
            npcObj: lvl.IndianaLibrarianNpc,
            bookObjs: lvl.SpecialBookIndianaGroup
                .children
                .map(obj => obj.mixin(mxnLibraryBook)),
        },
        {
            npcObj: lvl.OhioLibrarianNpc,
            bookObjs: lvl.SpecialBookOhioGroup
                .children
                .map(obj => obj.mixin(mxnLibraryBook)),
        },
    ] satisfies Array<LibrarianConfig>;

    function* dramaHighlightBooksOnSubject(config: LibrarianConfig, subject: DataLibraryBook.SubjectId) {
        for (const book of config.bookObjs) {
            book.mxnLibraryBook.clear();
        }

        const catalog = DataLibraryBook.catalogs[subject];
        prng.seed = catalog.locationSeed;
        const shuffledBookObjs = prng.shuffle([...config.bookObjs]);
        const baseSfxRate = prng.float(0.5, 1);

        for (let i = 0; i < Math.min(shuffledBookObjs.length, catalog.books.length); i++) {
            Sfx.Effect.LibraryBookReveal.rate(baseSfxRate + i * 0.1).play();
            shuffledBookObjs[i].mxnLibraryBook.setContents(catalog.books[i]);
            yield sleep(200);
        }
    }

    lvl.EnemyBrick
        .coro(function* (self) {
            while (true) {
                yield () => self.mxnRpgStatusPotions.heldPotionIds.length === 0;
                self.mxnRpgStatusPotions.heldPotionIds.push("HotDogKetchupMustardOnionRelish");
            }
        });

    patrollerNpc
        .coro(function* (self) {
            while (true) {
                yield () =>
                    (self.collides(playerObj) || playerObj.collides(lvl.RejectPlayerRegion))
                    && playerObj.y <= self.y + 3;
                yield Cutscene.play(function* () {
                    yield () => self.isOnGround;
                    self.auto.facing = Math.sign(playerObj.x - self.x);
                    yield* show("You are not supposed to be up here!");
                    Sfx.Esoteric.DarkEvilHoleEscape.rate(2, 2.1).play();
                    playerObj.speed.x = 16 * (self === lvl.BouncerNpc0 ? -1 : 1);
                    if (playerObj.isOnGround) {
                        playerObj.speed.y = -5;
                    }
                }, { speaker: self })
                    .done;
                yield () => playerObj.speed.y >= 0 && playerObj.isOnGround;
            }
        });

    const repairState = enrichRepairs(lvl);

    for (const config of librarianConfigs) {
        config.npcObj
            .mixin(mxnCutscene, function* () {
                yield* show(
                    "Welcome to the library on the border!",
                    "Please have a look around.",
                );

                const result = yield* ask(
                    "Is there anything I can help you with?",
                    "What is going on here?",
                    "I want to learn about fighting",
                    "I want to learn about my spirit",
                    Rpg.character.receivedSpellEducation ? "I want to learn about spells" : null,
                    // TODO these are unimplemented
                    // "I want to learn about angels",
                    // "I want to learn about shoes",
                );

                interface BookSubjectResponse {
                    result: Integer;
                    interestedInText: string;
                    bookSubjectId: DataLibraryBook.SubjectId;
                }

                const responses = new Array<BookSubjectResponse>(
                    { result: 1, interestedInText: "combat", bookSubjectId: "combat" },
                    { result: 2, interestedInText: "your spirit", bookSubjectId: "spirit" },
                    { result: 3, interestedInText: "spells", bookSubjectId: "spells" },
                );

                if (result === 0) {
                    yield* show(
                        "This is the library between Indiana and Ohio.",
                    );

                    if (repairState !== "repaired") {
                        yield* show(
                            "Right now there is a leak on the roof and we are attempting to make repairs.",
                            "Please leave the guys up there alone. It is not an easy job.",
                        );
                    }
                }

                for (const response of responses) {
                    if (result === response.result) {
                        yield* show(
                            `OK, give me one moment and I will highlight the books you should check out if you are interested in ${response.interestedInText}.`,
                        );
                        config.npcObj.auto.facing = -config.npcObj.facing;
                        yield sleep(1000);
                        yield* dramaHighlightBooksOnSubject(config, response.bookSubjectId);
                        config.npcObj.auto.facing = -config.npcObj.facing;
                        yield* show("OK, that should be all of them. Enjoy!");
                    }
                }
            });
    }
}

function enrichRepairs(lvl: LvlType.LibraryOnTheBorder) {
    const libraryRepairQuest = Rpg.quest("LibraryOnTheBorder.Repaired");
    type State = "not_repaired" | "repairing" | "repaired";

    let state: State = "not_repaired";

    if (libraryRepairQuest.everCompleted) {
        state = "repaired";
    }
    else if (libraryRepairQuest.flags.purchasedResources) {
        state = "repairing";
    }

    const repairOperations: Repair.Operation[] = [
        {
            kind: "destroy",
            objs: [
                lvl.BouncerNpc0,
                lvl.BouncerNpc1,
                lvl.PuddleUpper,
                lvl.WaterDripSource,
                lvl.WaterDripSource_1,
                lvl.WaterDripSource_2,
                lvl.Puddle,
            ],
        },
        {
            kind: "make_visible",
            objs: lvl.BuildingRepairsGroup.children,
        },
        {
            kind: "destroy",
            objs: [
                lvl.InvisibleBlock,
                lvl.ColumnBlock,
                lvl.EnemyBrick,
            ],
        },
    ];

    container()
        .coro(function* () {
            if (state === "repaired") {
                yield* Repair.coroApply(repairOperations, { kind: "immediate" });
            }
            else if (state === "repairing") {
                yield* Repair.coroApply(repairOperations, { kind: "immediate_inverse" });
                lvl.BouncerNpc0.destroy();
                lvl.BouncerNpc1.destroy();
                yield sleep(1000);
                scene.camera.mode = "controlled";
                yield interpvr(scene.camera).to(lvl.RepairCameraRegion).over(2000);
                Jukebox.applyGainRamp(Mzk.RedBoots, 0, 3000);
                const repairmanObjs = [
                    lvl.OhioHandymanMarker,
                    lvl.IndianaHandymanMarker,
                ]
                    .map(pos =>
                        objCharacterHardhat("Hardhat Joe")
                            .coro(function* (self) {
                                self.objCharacterHardhat.hasItemUnit = 1;
                            })
                            .at(pos)
                            .show()
                    );

                lvl.InvisibleBlock.destroy();

                yield* Coro.all([
                    interpvr(repairmanObjs[0]).to(lvl.OhioHandymanEndMarker).over(3000),
                    interpvr(repairmanObjs[1]).to(lvl.IndianaHandymanEndMarker).over(3000),
                ]);
                yield* Repair.coroApply(repairOperations, { kind: "gradual", repairmanObjs });
                for (const obj of repairmanObjs) {
                    obj.objCharacterHardhat.hasItemUnit = 0;
                }
                Sfx.Cutscene.OminousWhirr.play();
                yield sleep(2000);
                yield* DramaQuests.complete(libraryRepairQuest);
                yield* DramaScene.change(SceneChanger.create(Rpg.character.position));
            }
            else {
                yield* Repair.coroApply(repairOperations, { kind: "immediate_inverse" });
            }
        })
        .show();

    return state;
}

namespace Repair {
    export interface Operation {
        kind: "destroy" | "make_visible";
        objs: DisplayObject[];
    }

    export type Config = Config.Immediate | Config.ImmediateInverse | Config.Gradual;

    namespace Config {
        export interface Immediate {
            kind: "immediate";
        }

        export interface ImmediateInverse {
            kind: "immediate_inverse";
        }

        export interface Gradual {
            kind: "gradual";
            repairmanObjs: objCharacterHardhat.Type[];
        }
    }

    const moogSfxs = Object.values(Sfx.Character.Hardhat.Moog);

    const voxSfxs = [
        Sfx.Character.Hardhat.Vox.Lets,
        Sfx.Character.Hardhat.Vox.Fix,
        Sfx.Character.Hardhat.Vox.Library,
    ];

    export function* coroApply(
        operations: Operation[],
        config: Config,
    ): Coro.Type<void> {
        const isRepair = config.kind !== "immediate_inverse";

        let mzkIndex = 0;
        let voxIndex = 0;

        for (const { kind, objs } of operations) {
            for (const obj of objs) {
                const wasVisible = obj.visible;

                if (!obj.destroyed && config.kind === "gradual") {
                    const closestRepairmanObj = Search.findClosest(obj.getWorldPosition(), config.repairmanObjs)!;
                    closestRepairmanObj.objCharacterHardhat.hasItemUnit *= 0.975;

                    const step8 = mzkIndex % 8;
                    if (step8 === 0) {
                        Sfx.Character.Hardhat.Drum.Kick.rate(0.8, 1.1).play();
                    }
                    if (step8 === 2) {
                        Sfx.Character.Hardhat.Drum.Stick.rate(0.8, 1.1).play();
                    }
                    if (step8 === 4) {
                        Sfx.Character.Hardhat.Drum.Snare.rate(0.8, 1.1).play();
                    }
                    if (step8 === 6) {
                        Sfx.Character.Hardhat.Drum.Stick.rate(0.8, 1.1).play();
                    }

                    if (step8 % 2 === 1 && Rng.float() > 0.8) {
                        Sfx.Character.Hardhat.Drum.Stick.rate(0.5, 2).play();
                    }

                    if (step8 % 4 === 0 && Rng.float() > 0.3) {
                        Rng.item(moogSfxs).rate(0.5, 1).play();
                    }

                    if (step8 % 3 === 0 && Rng.float() > 0.8) {
                        Rng.item(moogSfxs).rate(0.25, 0.5).play();
                    }

                    if (mzkIndex % 8 === 0 && mzkIndex > 0 && voxIndex < 3) {
                        const characterObj = config.repairmanObjs[voxIndex % config.repairmanObjs.length];
                        characterObj.objCharacterHardhat.mouthObj
                            .mxnVoiceActed
                            .play(voxSfxs[voxIndex++ % voxSfxs.length].rate(0.95, 1.05));
                    }

                    yield interpvr(closestRepairmanObj).to(obj.getWorldCenter().x, closestRepairmanObj.y).over(125);
                    objFxHeart()
                        .at(obj.getWorldCenter())
                        .show();
                    mzkIndex++;
                }

                if (kind === "destroy") {
                    if (isRepair && !obj.destroyed) {
                        obj.destroy();
                    }
                    if (!wasVisible) {
                        continue;
                    }
                }
                else {
                    obj.visible = isRepair;
                }
            }
        }
    }
}

const bookTints = new Map<Texture, [RgbInt, RgbInt]>([
    [Tx.Furniture.Library.Book0, [0x404040, 0x7F7F7F]],
    [Tx.Furniture.Library.Book1, [0xE0210F, 0xE07C0F]],
    [Tx.Furniture.Library.Book2, [0xE0590F, 0xF0AA0F]],
    [Tx.Furniture.Library.Book3, [0xEFBF13, 0xEFD500]],
    [Tx.Furniture.Library.Book4, [0x74C900, 0x74E800]],
    [Tx.Furniture.Library.Book5, [0x432ECC, 0x43A3CC]],
    [Tx.Furniture.Library.Book6, [0x722FCC, 0xA369E0]],
]);

function mxnLibraryBook(obj: Sprite) {
    const [tintPrimary, tintSecondary] = bookTints.get(obj.texture) ?? [0xf0f0f0, 0x202020];

    const mixedObj = obj
        .mixin(mxnSparkling)
        .mixin(mxnSpeaker, { name: "Tome", tintPrimary, tintSecondary });

    let currentBook = Null<DataLibraryBook.Book>();

    const api = {
        clear() {
            currentBook = null;
        },
        setContents(book: DataLibraryBook.Book) {
            mixedObj.speaker.name = book.title;
            currentBook = book;
        },
    };

    const sparkleTint = blendColor(tintSecondary, 0xffffff, 0.5);

    return mixedObj
        .merge({ mxnLibraryBook: api })
        .mixin(mxnCutscene, function* () {
            if (yield* ask(`Read the ${currentBook!.pages.length}-page book?`)) {
                for (const page of currentBook!.pages) {
                    yield* show(typeof page === "string" ? page : page());
                }
                yield sleep(500);
                Rpg.character.temporaryEffects.add("IntelligenceFromLibraryBook", 60);
            }
        })
        .step(self => {
            self.interact.enabled = Boolean(currentBook);
            self.sparklesTint = Rng.bool() ? sparkleTint : 0xffffff;
            self.sparklesPerFrame = self.interact.enabled ? 0.075 : 0;
        });
}

namespace mxnLibraryBook {
    export type Type = ReturnType<typeof mxnLibraryBook>;
}
