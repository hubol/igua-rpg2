import { Integer, PercentInt } from "../../lib/math/number-alias-types";
import { compileResetter } from "../../lib/object/compile-resetter";
import { DataSpell } from "../data/data-spell";
import { RpgExperience } from "./rpg-experience";

export namespace RpgPlayerBuffs {
    export function create() {
        return {
            approval: {
                // TODO support for booleans?
                indianaMerchants: <PercentInt> 0,
            },
            attributes: {
                health: 0,
                intelligence: 0,
                strength: 0,
            },
            audio: {
                musicTempoAdjustmentFactor: <PercentInt> 0,
            },
            combat: {
                defense: {
                    physical: <PercentInt> 0,
                    faction: {
                        miner: 0,
                    },
                },
                melee: {
                    faceAttack: {
                        physical: 0,
                    },
                    conditions: {
                        overheat: {
                            value: 0,
                            damage: 0,
                        },
                        poison: {
                            value: 0,
                            maxLevel: 0,
                        },
                    },
                    clawAttack: {
                        perfect: {
                            combatExperience: 0,
                        },
                        physical: 0,
                    },
                    modifiers: {
                        whilePoisonedPhysicalAttackBonusFactor: <PercentInt> 0,
                        physicalToEmotionalFactor: <PercentInt> 0,
                    },
                },
                spells: {
                    equipped: {
                        Fairy: 0,
                        Heal: 0,
                        HotPineCone: 0,
                        Meow: 0,
                        OpenFlopBlindBoxes: 0,
                    } satisfies Record<DataSpell.Id, Integer>,
                    esoteric: {
                        meowEmotionalAttack: 0,
                    },
                    requirements: {
                        minPocketItemsCount: 0,
                    },
                    cost: {
                        pocketItemChance: <PercentInt> 0,
                    },
                    maxPower: 0,
                },
            },
            conditions: {
                ballonDrainOnGround: <PercentInt> 0,
                ballonDrainReductionFactor: <PercentInt> 0,
                overheatMaxIncreaseFactor: <PercentInt> 0,
                poisonMaxIncreaseFactor: <PercentInt> 0,
                poisonRateReductionFactor: <PercentInt> 0,
                wetnessMaxIncreaseFactor: <PercentInt> 0,
            },
            cosmetic: {
                cigaretteSmoking: <PercentInt> 0,
                roboticism: <PercentInt> 0,
                sparkling: <PercentInt> 0,
            },
            esoteric: {
                bonusCemeteryEctoplasmStreak: 0,
                lgbtFactor: <PercentInt> 0,
                recognizeSongFactor: <PercentInt> 0,
                sceneChangeErrorChance: <PercentInt> 0,
                funHouseWinChance: <PercentInt> 0,
                nightVisionLevel: 0,
                fishFood: {
                    healingIncreaseFactor: <PercentInt> 0,
                    bonusClumpsCount: <Integer> 0,
                },
            },
            experience: {
                bonusFactorWhileWet: {
                    combat: 0,
                    computer: 0,
                    gambling: 0,
                    jump: 0,
                    pocket: 0,
                    quest: 0,
                    social: 0,
                    spirit: 0,
                } satisfies Record<RpgExperience.Id, PercentInt>,
            },
            loot: {
                pocket: {
                    bonusChance: <PercentInt> 0,
                },
                tiers: {
                    nothingRerollCount: 0,
                },
                valuables: {
                    bonus: 0,
                },
                specialEvents: {
                    replaceItemsWithForestSpritChance: <PercentInt> 0,
                },
            },
            motion: {
                jump: {
                    bonusAtSpecialSigns: 0,
                    midairCount: 0,
                    atMaxHealthMidairCount: 0,
                    automaticallyJump: <PercentInt> 0,
                    takeDamageChance: <PercentInt> 0,
                    takeDamageAmount: 0,
                },
                walk: {
                    topSpeedIncreaseFactor: <PercentInt> 0,
                },
            },
            pocket: {
                bonusSlotCount: 0,
                receiveBonusChance: <PercentInt> 0,
            },
            wallet: {
                bonusCasinoPity: <Integer> 0,
            },
        };
    }

    export const clear = compileResetter(create());

    export type Model = ReturnType<typeof create>;

    export type MutatorFn = (model: Model, bonus: Integer) => void;

    export const voidMutator: MutatorFn = () => {};
}
