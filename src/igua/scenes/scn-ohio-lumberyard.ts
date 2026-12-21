import { Lvl, LvlType } from "../../assets/generated/levels/generated-level-data";
import { Mzk } from "../../assets/music";
import { Sfx } from "../../assets/sounds";
import { Tx } from "../../assets/textures";
import { holdf } from "../../lib/game-engine/routines/hold";
import { onPrimitiveMutate } from "../../lib/game-engine/routines/on-primitive-mutate";
import { sleep } from "../../lib/game-engine/routines/sleep";
import { approachLinear, nlerp } from "../../lib/math/number";
import { Integer, Unit } from "../../lib/math/number-alias-types";
import { Rng } from "../../lib/math/rng";
import { TextureProcessing } from "../../lib/pixi/texture-processing";
import { Force } from "../../lib/types/force";
import { Jukebox } from "../core/igua-audio";
import { DataTemporaryEffect } from "../data/data-temporary-effect";
import { DramaGifts } from "../drama/drama-gifts";
import { DramaInventory } from "../drama/drama-inventory";
import { ask, show } from "../drama/show";
import { Cutscene } from "../globals";
import { mxnCutscene } from "../mixins/mxn-cutscene";
import { mxnInteract } from "../mixins/mxn-interact";
import { mxnSparkling } from "../mixins/mxn-sparkling";
import { mxnSpeakerSfx } from "../mixins/mxn-speaker-sfx";
import { objFxHeart } from "../objects/effects/obj-fx-heart";
import { playerObj } from "../objects/obj-player";
import { Rpg } from "../rpg/rpg";

export function scnOhioLumberyard() {
    Jukebox.play(Mzk.SomberToothpick);
    const lvl = Lvl.OhioLumberyard();

    lvl.LightGroup.alpha = 0.5;
    [lvl.ValuableUpper0, lvl.ValuableUpper1, lvl.ValuableUpper2]
        .forEach(obj => obj.angle = -90);

    enrichAidar(lvl);
}

function enrichAidar(lvl: LvlType.OhioLumberyard) {
    const introducedGift = Rpg.gift("Ohio.Lumberyard.Aidar.Introduced");
    const mishaBirthdayQuest = Rpg.quest("MishaHouse.Birthday");
    const sculptureQuest = Rpg.quest("Ohio.Lumberyard.Aidar.Sculpture");

    const sculptureApi = enrichSculpture(lvl);

    lvl.AidarNpc
        .mixin(mxnSpeakerSfx, Sfx.Character.AidarSpeak)
        .mixin(mxnCutscene, function* () {
            const canDeliverEssence = !introducedGift.isGiveable()
                && Object.values(sculptureQuest.data.items).some(item => Rpg.inventory.has(item));

            const result = yield* ask(
                "Hello",
                introducedGift.isGiveable() ? "What's going on?" : null,
                mishaBirthdayQuest.flags.spokeWithBaker && !mishaBirthdayQuest.flags.celebrated
                    ? "About Misha's age"
                    : null,
                canDeliverEssence ? "I have essence!" : null,
                "Bye",
            );
            if (result === 0) {
                yield* show(
                    "I just want to work on my sculpture.",
                    "But I've run out of essence.",
                    "Please, help me, wear this shoe.",
                );

                if (introducedGift.isGiveable()) {
                    yield* DramaGifts.give(introducedGift);
                }

                yield* show(
                    "The fairies will give you essence.",
                    "Bring it and I can make my sculpture.",
                    "Maybe it will make you happy too.",
                );
            }
            else if (result === 1) {
                yield* show(
                    "Misha's age? No, I don't know it.",
                    "His wife, Olga, will know.",
                    "She works at the second floor college.",
                );
                mishaBirthdayQuest.flags.spokeWithAidar = true;
            }
            else if (result === 2) {
                yield* show("You do? This will be great for my sculpture!");
                const wasSculptureSparkling = sculptureApi.isSculptureSparkling;
                let totalRemovedCount = 0;
                for (const item of Object.values(sculptureQuest.data.items)) {
                    totalRemovedCount += yield* DramaInventory.removeAll(item);
                }
                for (let i = 0; i < totalRemovedCount; i++) {
                    sculptureQuest.complete();
                }
                yield holdf(() => sculptureApi.isSculptureShowingCurrentMilestone, 3);
                if (!wasSculptureSparkling && sculptureApi.isSculptureSparkling) {
                    lvl.AidarNpc.speed.y = -2;
                    yield () => lvl.AidarNpc.speed.y >= 0 && lvl.AidarNpc.isOnGround;
                    yield sleep(500);
                    yield* show(
                        "Wow!!! It's finally done.",
                        "Thank you for your help.",
                        "If you bring me more essence, the sculpture will only improve.",
                        "Anyway...",
                        "Please enjoy my sculpture.",
                    );
                }
            }
        });
}

function enrichSculpture(lvl: LvlType.OhioLumberyard) {
    const quest = Rpg.quest("Ohio.Lumberyard.Aidar.Sculpture");
    const sparkleTints = [0xCB9878, 0xffffff];

    interface SculptureMilestone {
        essenceCount: Integer;
        vfx: {
            height: Integer;
            isSparkling: boolean;
        };
        rpg: {
            healsForMaxHealthPercentage: Integer;
            curesPoison: boolean;
            appliesTemporaryEffectId: DataTemporaryEffect.Id | null;
        };
    }

    const milestones: Array<SculptureMilestone> = [
        {
            essenceCount: 0,
            rpg: {
                curesPoison: false,
                healsForMaxHealthPercentage: 0,
                appliesTemporaryEffectId: null,
            },
            vfx: {
                height: 0,
                isSparkling: false,
            },
        },
        {
            essenceCount: 1,
            vfx: {
                height: 43,
                isSparkling: false,
            },
            rpg: {
                healsForMaxHealthPercentage: 100,
                curesPoison: false,
                appliesTemporaryEffectId: null,
            },
        },
        {
            essenceCount: 50,
            vfx: {
                height: 214,
                isSparkling: true,
            },
            rpg: {
                healsForMaxHealthPercentage: 150,
                curesPoison: true,
                appliesTemporaryEffectId: null, // TODO
            },
        },
    ]
        .sort((a, b) => a.essenceCount - b.essenceCount);

    function getEffectiveMilestone(): SculptureMilestone {
        const essenceContributedCount = quest.timesCompleted;

        let milestoneIndex = milestones.length - 1;

        for (let i = 0; i < milestones.length; i++) {
            if (milestones[i].essenceCount > essenceContributedCount) {
                milestoneIndex = i - 1;
                break;
            }
        }

        const milestone = milestones[milestoneIndex];
        const nextMilestone = milestones[milestoneIndex + 1];

        if (!nextMilestone) {
            return {
                ...milestone,
                essenceCount: essenceContributedCount,
                rpg: {
                    ...milestone.rpg,
                    healsForMaxHealthPercentage: milestone.rpg.healsForMaxHealthPercentage
                        + (essenceContributedCount - milestone.essenceCount),
                },
            };
        }

        const f = essenceContributedCount / (nextMilestone.essenceCount - milestone.essenceCount);

        return {
            vfx: {
                ...milestone.vfx,
                height: Math.floor(nlerp(milestone.vfx.height, nextMilestone.vfx.height, f)),
            },
            rpg: {
                ...milestone.rpg,
                healsForMaxHealthPercentage: Math.floor(
                    nlerp(milestone.rpg.healsForMaxHealthPercentage, nextMilestone.rpg.healsForMaxHealthPercentage, f),
                ),
            },
            essenceCount: essenceContributedCount,
        };
    }

    const aidarStartingState = {
        position: lvl.AidarNpc.position.vcpy(),
        facing: lvl.AidarNpc.facing,
    };

    let isSculptureShowingCurrentMilestone = false;
    let isSculptureSparkling = false;

    lvl.Sculpture
        .mixin(mxnSparkling)
        .masked(lvl.SculptureRegion)
        .step(self => self.sparklesTint = Rng.item(sparkleTints))
        .coro(function* (self) {
            let milestone = Force<SculptureMilestone>();

            const position = lvl.SculptureRegion.vcpy();

            const ranges = TextureProcessing.getOpaquePixelsHorizontalRanges(Tx.Furniture.GiantWoodSculpture);

            function getMaskTargetY() {
                return position.y + self.height - milestone.vfx.height;
            }

            function chooseAidarPositionX(f: Unit) {
                const textureY = Math.max(0, Math.min(ranges.length - 1, lvl.SculptureRegion.y - position.y));

                let start = 75;
                let end = 176;

                for (let y = textureY; y >= 0; y--) {
                    const range = ranges[y];
                    if (range) {
                        start = range[0];
                        end = range[1];
                        break;
                    }
                }

                return Math.round(nlerp(start, end, f));
            }

            lvl.SculptureRegion
                .coro(function* (self) {
                    self.y = getMaskTargetY();
                    while (true) {
                        if (self.y === getMaskTargetY()) {
                            lvl.AidarNpc.physicsEnabled = true;
                            lvl.AidarNpc.at(aidarStartingState.position);
                            lvl.AidarNpc.facing = aidarStartingState.facing;
                            lvl.AidarNpc.isDucking = false;
                        }
                        yield () => self.y !== getMaskTargetY();

                        const f = Rng.float();
                        lvl.AidarNpc.physicsEnabled = false;
                        lvl.AidarNpc.at(self.x + chooseAidarPositionX(f), self.y);
                        lvl.AidarNpc.facing = f > 0.5 ? -1 : 1;
                        lvl.AidarNpc.isDucking = Rng.bool();
                        lvl.AidarNpc.ducking = lvl.AidarNpc.isDucking ? 1 : 0;

                        self.play(Sfx.Effect.SculptureBuild.rate(0.5, 2));
                        self.y = approachLinear(self.y, getMaskTargetY(), 1);
                        yield sleep(50 * Rng.intc(1, 4));
                    }
                })
                .step(self => isSculptureShowingCurrentMilestone = self.y === getMaskTargetY());
            self.step(() => {
                isSculptureSparkling = milestone.vfx.isSparkling;
                self.sparklesPerFrame = isSculptureSparkling && isSculptureShowingCurrentMilestone ? 0.4 : 0;
            });

            self.mixin(mxnInteract, () => {
                const healthMin = Math.ceil(
                    Rpg.character.status.healthMax * (milestone.rpg.healsForMaxHealthPercentage / 100),
                );
                const healAmount = Math.max(healthMin - Rpg.character.status.health, 0);

                Cutscene.play(function* () {
                    yield () => playerObj.speed.isZero;

                    playerObj.heal(healAmount, "allow_overheal");
                    let score = healAmount;
                    if (milestone.rpg.curesPoison) {
                        score += Rpg.character.status.conditions.poison.level;
                        Rpg.character.status.conditions.poison.level = 0;
                    }
                    Sfx.Effect.SculptureInteract.rate(0.95, 1.05).play();

                    objFxHeart.objBurst(30, score, { tintStart: 0x0000ff, tintEnd: 0x000080 })
                        .at(playerObj.getWorldCenter())
                        .show();

                    for (let i = 8; i > 0; i--) {
                        Sfx.Effect.SculptureNoise
                            .rate(0.5, 2)
                            .pan(i % 2 === 0 ? 0.5 : -0.5)
                            .gain(i / 8)
                            .play();
                        yield sleep(125);
                    }

                    if (milestone.vfx.isSparkling) {
                        yield* show("Such a lovely sculpture...");
                    }
                    else {
                        yield* show("I hope one day he can finish it.");
                    }
                }, {
                    speaker: playerObj,
                });
            })
                .step(self => self.interact.enabled = milestone.vfx.height > 0);

            while (true) {
                milestone = getEffectiveMilestone();
                yield onPrimitiveMutate(() => quest.timesCompleted);
            }
        });

    return {
        get isSculptureShowingCurrentMilestone() {
            return isSculptureShowingCurrentMilestone;
        },
        get isSculptureSparkling() {
            return isSculptureSparkling;
        },
    };
}
