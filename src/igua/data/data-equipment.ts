import { Texture } from "pixi.js";
import { Tx } from "../../assets/textures";
import { Integer } from "../../lib/math/number-alias-types";
import { PseudoRng } from "../../lib/math/rng";
import { RpgPlayerBuffs } from "../rpg/rpg-player-buffs";
import { DataLib } from "./data-lib";

export namespace DataEquipment {
    export type Flag = "is_statically_enchanted";

    function flags(...flags: Flag[]) {
        return new Set(flags);
    }

    export interface Model {
        name: string;
        description: string;
        buffs: RpgPlayerBuffs.MutatorFn;
        texture: Texture | null;
        flags: Set<Flag>;
    }

    export const { manifest, ids, getById } = DataLib
        .create(
            "DataEquipment",
            {
                JumpAtSpecialSignsRing: {
                    name: "Special Jump God Icon",
                    texture: Tx.Collectibles.Equipment.JumpSpecialSigns,
                    description: "Increase jump height at special signs",
                    buffs: (model, bonus) => model.motion.jump.bonusAtSpecialSigns += 2 * (1 + bonus),
                    flags: flags(),
                },
                PoisonRing: {
                    name: "Green Drip",
                    texture: Tx.Collectibles.Equipment.Poison0,
                    description: "Melee attacks apply poison to enemy",
                    buffs: (model, bonus) => {
                        model.combat.melee.conditions.poison.value += Math.round(((2 + 1 * bonus) / 3) * 100);
                        model.combat.melee.conditions.poison.maxLevel += 2 + Math.round(bonus * 1.5);
                    },
                    flags: flags(),
                },
                RichesRing: {
                    name: "Luck Coin",
                    texture: Tx.Collectibles.Equipment.Wealth0,
                    description: "Reduced chance of looting nothing, bonus valuables",
                    buffs: (model, bonus) => {
                        model.loot.tiers.nothingRerollCount += 1 + bonus;
                        model.loot.valuables.bonus += 6 + 4 * bonus;
                    },
                    flags: flags(),
                },
                YellowRichesRing: {
                    name: "Luck Coin (Oxidized)",
                    texture: Tx.Collectibles.Equipment.Wealth1,
                    description: "Increased chance of doubled pocket item loot, bonus valuables",
                    buffs: (model, bonus) => {
                        model.loot.pocket.bonusChance += Math.round((0.2 + Math.sqrt(bonus / 5) * 0.8) * 100);
                        model.loot.valuables.bonus += 1 + 2 * bonus;
                    },
                    flags: flags(),
                },
                BoneCoin: {
                    name: "Bone Coin",
                    texture: Tx.Collectibles.Equipment.Wealth2,
                    description: "A retirement gift from the council. Loot yields a modest amount of bonus valuables.",
                    buffs: (model, bonus) => {
                        model.loot.valuables.bonus += 1 + 1 * bonus;
                        model.combat.defense.physical += 1 + bonus;
                    },
                    flags: flags(),
                },
                NailFile: {
                    name: "Vicious Cleat",
                    texture: Tx.Collectibles.Equipment.Melee1,
                    description: "Bonus claw physical attack",
                    // TODO would be cool if stats could be based on player attributes here...
                    buffs: (model, bonus) => model.combat.melee.clawAttack.physical += 5 + bonus * 2,
                    flags: flags(),
                },
                PatheticCage: {
                    name: "Foolish Little Cactus",
                    texture: Tx.Collectibles.Equipment.Melee0,
                    description: "Modest bonus to physical attack",
                    // TODO would be cool if stats could be based on player attributes here...
                    buffs: (model, bonus) => {
                        bonus += Math.floor((bonus + 1) / 3) * 5;
                        model.combat.melee.faceAttack.physical += 1 + bonus;
                        model.combat.melee.clawAttack.physical += 1 + bonus;
                    },
                    flags: flags(),
                },
                IqIndicator: {
                    name: "IQ Indicator",
                    texture: Tx.Collectibles.Equipment.Intelligence0,
                    description: "Raises intelligence while worn",
                    buffs: (model, bonus) => {
                        model.attributes.intelligence += 1 + bonus;
                    },
                    flags: flags(),
                },
                FactionDefenseMiner: {
                    name: "Commemorative Pillow (Generator Festival)",
                    texture: Tx.Collectibles.Equipment.DefenseMiner,
                    description: "Defends from attacks from miners",
                    buffs: (model, bonus) => {
                        model.combat.defense.faction.miner += Math.min(100, 99 + bonus);
                        if (bonus > 1) {
                            model.loot.valuables.bonus += bonus - 1;
                        }
                    },
                    flags: flags(),
                },
                BallonLastLonger: {
                    name: "Float Kernel",
                    texture: Tx.Collectibles.Equipment.Bubbles,
                    description: "Ballons drain slower",
                    buffs: (() => {
                        const values = [50, 67, 75, 80, 85, 90, 93, 95, 97, 98, 99];

                        return (model, bonus) => {
                            const value = values[bonus] ?? values.last;
                            model.conditions.ballonDrainReductionFactor += value;
                            const additionalBonuses = bonus - values.length + 1;
                            if (additionalBonuses > 0) {
                                model.loot.pocket.bonusChance += additionalBonuses;
                                model.loot.valuables.bonus += Math.round(additionalBonuses / 2);
                                model.loot.tiers.nothingRerollCount += Math.round(additionalBonuses / 3);
                            }
                        };
                    })(),
                    flags: flags(),
                },
                DefensePhysicalAndPerfectBonus: {
                    name: "Def. Charm",
                    texture: Tx.Collectibles.Equipment.Brick,
                    description: "Increases physical defense, increases combat XP on perfect claw attack",
                    buffs: (() => {
                        const values = [20, 25, 30, 32, 34, 36, 38, 40, 41, 42, 43, 44, 45, 46, 47, 48, 49, 50];

                        return (model, bonus) => {
                            model.combat.defense.physical += values[bonus] ?? values.last;
                            model.combat.melee.clawAttack.perfect.combatExperience += 15 + bonus * 5;
                        };
                    })(),
                    flags: flags(),
                },
                StrengthUp: {
                    name: "Strong Icon",
                    texture: Tx.Collectibles.Equipment.Dumbell,
                    description: "Increases strength",
                    buffs: (model, bonus) => model.attributes.strength += 1 + bonus,
                    flags: flags(),
                },
                HealthUp: {
                    name: "Healthy Icon",
                    texture: Tx.Collectibles.Equipment.Heart,
                    description: "Increases health",
                    buffs: (model, bonus) => model.attributes.health += 5 + bonus * 2,
                    flags: flags(),
                },
                WetnessCapacityUp: {
                    name: "Sponge",
                    texture: Tx.Collectibles.Equipment.Sponge,
                    description: "Increases maximum wetness",
                    buffs: (model, bonus) => {
                        model.conditions.wetnessMaxIncreaseFactor += (1 + bonus) * 100;
                        model.experience.bonusFactorWhileWet.combat += (1 + bonus) * 50;
                        model.experience.bonusFactorWhileWet.jump += (1 + bonus) * 50;
                    },
                    flags: flags(),
                },
                PoisonResistance: {
                    name: "Vaccine Shoe",
                    texture: Tx.Collectibles.Equipment.VaccinatedShoe,
                    description: "Increases resistance to poison, poison damage is applied more slowly",
                    buffs: (() => {
                        const maxValues = [50, 75, 95, 110, 120, 129, 137, 144, 150];

                        const rateValues = [25, 40, 50, 60, 70, 75, 77, 79, 80];
                        for (let i = 81; i <= 99; i++) {
                            rateValues.push(i);
                        }

                        return (model, bonus) => {
                            model.conditions.poisonMaxIncreaseFactor += maxValues[bonus] ?? maxValues.last;
                            model.conditions.poisonRateReductionFactor += rateValues[bonus] ?? rateValues.last;
                            model.loot.pocket.bonusChance += bonus > 5 ? (10 + (bonus - 6) * 3) : 0;
                        };
                    })(),
                    flags: flags(),
                },
                MusicTempoUp: {
                    name: "Artifact of Allegro",
                    texture: Tx.Collectibles.Equipment.Spedometer,
                    description: "World feels faster",
                    buffs: (model, bonus) => model.audio.musicTempoAdjustmentFactor += 10 * (bonus + 1),
                    flags: flags(),
                },
                WalkTopSpeedAndMusicTempoDown: {
                    name: "Anvilled Shoe",
                    texture: Tx.Collectibles.Equipment.Anvil,
                    description: "World feels slower, also move slower",
                    buffs: (model, bonus) => {
                        model.audio.musicTempoAdjustmentFactor -= 10 * (bonus + 1);
                        model.motion.walk.topSpeedIncreaseFactor -= 20 * (bonus + 1);
                    },
                    flags: flags(),
                },
                ApprovalIndianaMerchants: {
                    name: "Heel of Indiana Merchants",
                    texture: Tx.Collectibles.Equipment.IndianaShoe,
                    description: "Indiana merchants recognize you as worthy",
                    buffs: (model, bonus) => {
                        model.approval.indianaMerchants = 100 + bonus * 100;
                    },
                    flags: flags(),
                },
                SceneChangeErrorChanceUp: {
                    name: "Error Sandal",
                    texture: Tx.Collectibles.Equipment.ErrorSandal,
                    description: "Increased chance of error while using doors",
                    buffs: (model, bonus) => {
                        model.esoteric.sceneChangeErrorChance += 1 + bonus;
                    },
                    flags: flags(),
                },
                RecognizeSong: {
                    name: "Audiophile's Shoe",
                    texture: Tx.Collectibles.Equipment.RecognizeSong,
                    description: "Wearer can recall song titles",
                    buffs: (model, bonus) => {
                        model.esoteric.recognizeSongFactor += 100 + bonus * 100;
                    },
                    flags: flags(),
                },
                DoubleJump: {
                    name: "Angel's Charm",
                    texture: Tx.Collectibles.Equipment.Angel,
                    description: "Enable midair jumps, but at a cost",
                    buffs: (model, bonus) => {
                        model.esoteric.lgbtFactor += 50 + bonus * 25;
                        model.attributes.strength -= 5 + bonus;

                        if (bonus === 0) {
                            model.motion.jump.atMaxHealthMidairCount += 1;
                            return;
                        }

                        const jumpBonus = Math.min(3, bonus);

                        model.motion.jump.midairCount += jumpBonus;
                        model.attributes.health -= jumpBonus * 5;
                    },
                    flags: flags(),
                },
                Cigarette: {
                    name: "Smoky Charm",
                    texture: Tx.Collectibles.Equipment.Cigarette,
                    description: "Increased elegance and pity at the casino",
                    buffs: (model, bonus) => {
                        model.cosmetic.cigaretteSmoking += 100;
                        model.wallet.bonusCasinoPity += 1 + bonus;
                    },
                    flags: flags(),
                },
                HackerRemnant: {
                    name: "Hacker's Remnant",
                    texture: Tx.Collectibles.Equipment.Stupid,
                    description: "Trace of online cheating, bizarre effects",
                    buffs: (() => {
                        const rng = new PseudoRng();
                        return (model, bonus) => {
                            rng.seed = 77777777777 + bonus * 696969;
                            model.audio.musicTempoAdjustmentFactor += rng.intc(-10, 10);
                            model.attributes.health += rng.intc(-1, 1);
                            model.attributes.intelligence += rng.intc(-1, 1);
                            model.attributes.strength += rng.intc(-1, 1);
                            model.motion.walk.topSpeedIncreaseFactor += rng.intc(-20, 3);
                            model.esoteric.funHouseWinChance += rng.intc(4);
                        };
                    })(),
                    flags: flags(),
                },
                Sparkle: {
                    name: "Legendary Charm",
                    texture: Tx.Collectibles.Equipment.Hubol,
                    description: "Charm given to the devoted",
                    buffs: (model) => {
                        model.cosmetic.sparkling += 100;
                    },
                    flags: flags(),
                },
                NightVision: {
                    name: "Night Vision Shoe",
                    texture: Tx.Collectibles.Equipment.NightVision,
                    description: "Improves vision in dark spaces",
                    buffs: (model, bonus) => {
                        model.esoteric.nightVisionLevel += 1 + bonus;
                    },
                    flags: flags(),
                },
                Robotic: {
                    name: "Nerd's True Charm",
                    texture: Tx.Collectibles.Equipment.RobotHead,
                    description: "Finally! Become a robot",
                    buffs: (model, bonus) => {
                        model.cosmetic.roboticism += 100;
                    },
                    flags: flags(),
                },
                PocketSlot: {
                    name: "Convenient Shoe",
                    texture: Tx.Collectibles.Equipment.PocketShoe,
                    description:
                        "Grants a convenient extra pocket for items. If you take it off, your items will be lost!",
                    buffs: (model, bonus) => {
                        model.pocket.bonusSlotCount += 1 + bonus;
                    },
                    flags: flags(),
                },
                BlueCrystalSock: {
                    name: "Crystal Sock (Blue)",
                    texture: Tx.Collectibles.Equipment.BlueCrystalSock,
                    description: "Significantly increased health, at the cost of strength.",
                    buffs: (() => {
                        const healthValues = [10, 15, 18, 20];
                        const strengthValues = [-2, -1];

                        return (model, bonus) => {
                            model.attributes.health += (healthValues[bonus] ?? healthValues.last)
                                + Math.max(0, bonus - healthValues.length + 1) * 2;
                            model.attributes.strength += strengthValues[bonus] ?? strengthValues.last;
                        };
                    })(),
                    flags: flags(),
                },
                SpellHotPineCone: {
                    name: "Hot Pine Seed Pack",
                    texture: Tx.Collectibles.Equipment.HotPineConePack,
                    description: "Chuck hot, hot pine cones onto flat surfaces.",
                    buffs: (model, bonus) => {
                        model.combat.spells.equipped.HotPineCone += 1 + bonus;
                        model.combat.spells.maxPower += 20;
                        model.combat.spells.requirements.minPocketItemsCount += 1;
                        model.combat.spells.cost.pocketItemChance += Math.max(10, 60 - bonus * 20);
                    },
                    flags: flags(),
                },
                MeleeOverheat: {
                    name: "Hot Sock",
                    texture: Tx.Collectibles.Equipment.HotSock,
                    description: "Warming sock. Melee attacks cause enemies to overheat.",
                    buffs: (() => {
                        const values = [35, 40, 45, 50];
                        const damages = [10, 25, 40, 60];

                        return (model, bonus) => {
                            model.combat.melee.conditions.overheat.value += (values[bonus] ?? values.last)
                                + Math.max(0, bonus - values.length + 1) * 3;
                            model.combat.melee.conditions.overheat.damage += (damages[bonus] ?? damages.last)
                                + Math.max(0, bonus - damages.length + 1) * 10;
                        };
                    })(),
                    flags: flags(),
                },
                OverheatResistance0: {
                    name: "Ice Cube",
                    texture: Tx.Collectibles.Equipment.IceCube,
                    description: "A cool, cool cube. Increases resistance to overheat.",
                    buffs: (model, bonus) => {
                        model.conditions.overheatMaxIncreaseFactor += 200 + bonus * 100;
                    },
                    flags: flags(),
                },
                OverheatResistance1: {
                    name: "Aloe Drops",
                    texture: Tx.Collectibles.Equipment.AloeDrop,
                    description: "Cooling, heavenly drops. Increases resistance to overheat.",
                    buffs: (model, bonus) => {
                        model.conditions.overheatMaxIncreaseFactor += 200 + bonus * 100;
                    },
                    flags: flags(),
                },
                OverheatResistance2: {
                    name: "Fishnets",
                    texture: Tx.Collectibles.Equipment.Fishnets,
                    description: "Breezy legwear. Increases resistance to overheat.",
                    buffs: (model, bonus) => {
                        model.conditions.overheatMaxIncreaseFactor += 200 + bonus * 100;
                    },
                    flags: flags(),
                },
                OverheatResistance3: {
                    name: "Cooling Bandage",
                    texture: Tx.Collectibles.Equipment.Bandage,
                    description: "Medical cooling product. Increases resistance to overheat.",
                    buffs: (model, bonus) => {
                        model.conditions.overheatMaxIncreaseFactor += 200 + bonus * 100;
                    },
                    flags: flags(),
                },
                SpellOpenFlopBlindBoxes: {
                    name: "Buzzsaw",
                    texture: Tx.Collectibles.Equipment.Buzzsaw,
                    description: "Professionally open your Flop blind boxes.",
                    buffs: (model, bonus) => {
                        model.combat.spells.equipped.OpenFlopBlindBoxes += 1 + bonus;
                        model.combat.spells.maxPower += Math.max(1, Math.round(60 * Math.pow(0.5, bonus)));
                    },
                    flags: flags(),
                },
                BallonDrainOnGround: {
                    name: "Dark Magnet",
                    texture: Tx.Collectibles.Equipment.MagnetSad,
                    description: "Unique object. Causes ballon health to drain while grounded instead of airborne.",
                    buffs: (model, bonus) => {
                        model.conditions.ballonDrainOnGround += 100;
                        model.combat.defense.physical += bonus;
                    },
                    flags: flags(),
                },
                FishFood: {
                    name: "Starfish Sock",
                    texture: Tx.Collectibles.Equipment.FishFood,
                    description:
                        "Adorable sock coveted by marine biologists and aquarium owners. Increases fish food quality.",
                    buffs: (() => {
                        const healthIncreaseFactor = [200, 900, 2400];

                        return (model, bonus) => {
                            model.esoteric.fishFood.healingIncreaseFactor += healthIncreaseFactor[bonus]
                                ?? healthIncreaseFactor.last;
                            model.esoteric.fishFood.bonusClumpsCount += 1 + bonus;
                        };
                    })(),
                    flags: flags(),
                },
                EctoplasmStreak: {
                    name: "Aura Absorber",
                    texture: Tx.Collectibles.Equipment.Ectoplasm,
                    description: "Mysterious object. Increases potential for ectoplasm while headstone-hopping.",
                    buffs: (model, bonus) => {
                        model.esoteric.bonusCemeteryEctoplasmStreak += 1 + bonus;
                    },
                    flags: flags(),
                },
                ForestSpiritChance: {
                    name: "Charged Clog",
                    texture: Tx.Collectibles.Equipment.ClogForest,
                    description: "Lovingly-crafted wooden shoe. Worn to attract Forest Spirits at the cost of vanity.",
                    buffs: (model, bonus) => {
                        model.loot.specialEvents.replaceItemsWithForestSpritChance += 2 + bonus;
                    },
                    flags: flags(),
                },
                DestructiveAutoJump: {
                    name: "Dangerous Spring",
                    texture: Tx.Collectibles.Equipment.Spring,
                    description: "Perpetually jump, but inflict damage to wearer.",
                    buffs: (model, bonus) => {
                        model.motion.jump.automaticallyJump += 100;
                        model.motion.jump.takeDamageChance += Math.max(1, 95 - bonus * 5);
                        model.motion.jump.takeDamageAmount += Math.max(1, 2 - bonus);
                    },
                    flags: flags(),
                },
                FaceAttack: {
                    name: "Face Charm",
                    texture: Tx.Collectibles.Equipment.IguanaFace,
                    description: "Unusual charm. Increases face attack damage.",
                    buffs: (model, bonus) => {
                        model.combat.melee.faceAttack.physical += 4 + bonus;
                    },
                    flags: flags(),
                },
                WeakeningPoisonRing: {
                    name: "\"Disgusting!\" Medal",
                    texture: Tx.Collectibles.Equipment.Poison1,
                    description: "Ceremoniously reduces strength, but adds poison to melee attacks.",
                    buffs: (model, bonus) => {
                        model.attributes.strength -= 999;
                        model.combat.melee.conditions.poison.maxLevel += 1 + bonus;
                        model.combat.melee.conditions.poison.value += 33;
                    },
                    flags: flags("is_statically_enchanted"),
                },
                SpellMeow: {
                    name: "Faux Paw",
                    texture: Tx.Collectibles.Equipment.Paw,
                    description: "Cutie! Enables deeper interspecies communication.",
                    buffs: (model, bonus) => {
                        model.attributes.health += bonus;
                        model.combat.spells.equipped.Meow += 1;
                        model.combat.spells.maxPower += Math.max(5, 30 - bonus * 5);
                    },
                    flags: flags(),
                },
                SpellFairy: {
                    name: "Hot Honey Shoe",
                    texture: Tx.Collectibles.Equipment.SpellFairy,
                    description: "Shoe filled with beloved substance. Enables summoning a familiar.",
                    buffs: (model, bonus) => {
                        model.attributes.health += bonus;
                        model.combat.spells.maxPower += Math.max(600, 1200 - bonus * 60);
                        model.combat.spells.equipped.Fairy += Math.min(3, 1 + Math.floor(bonus / 2));
                    },
                    flags: flags(),
                },
                SpellHealSmall: {
                    name: "Snail",
                    texture: Tx.Collectibles.Equipment.Snail,
                    description: "Hello, snail! Enables extremely meager healing.",
                    buffs: (model, bonus) => {
                        model.combat.spells.equipped.Heal += 1;
                        model.combat.spells.maxPower += Math.max(60, 240 - bonus * 20);
                    },
                    flags: flags(),
                },
                MeleeEmoRedirect: {
                    name: "Lovely Sock",
                    texture: Tx.Collectibles.Equipment.EmoSock,
                    description: "Converts melee physical damage into increased non-fatal emotional damage.",
                    buffs: (() => {
                        const factors = [110, 117, 122, 125, 127, 129];

                        return (model, bonus) => {
                            model.combat.melee.modifiers.physicalToEmotionalFactor += (factors[bonus] ?? factors.last)
                                + Math.max(0, bonus - factors.length + 1);
                        };
                    })(),
                    flags: flags(),
                },
                SpellMeowEmotionalAttack: {
                    name: "Kitten's Amplifier",
                    texture: Tx.Collectibles.Equipment.CatBell,
                    description: "Precious! Adds emotional attack power to iguana meows.",
                    buffs: (model, bonus) => {
                        model.combat.spells.esoteric.meowEmotionalAttack += 5 + bonus * 3;
                    },
                    flags: flags(),
                },
                FunCharm: {
                    name: "Pleasant Charm",
                    texture: Tx.Collectibles.Equipment.FlowerCharm,
                    description: "Improves odds at the fun house. Whatever that means.",
                    buffs: (model, bonus) => {
                        model.esoteric.funHouseWinChance += Math.min(95, Math.pow(2, bonus));
                    },
                    flags: flags(),
                },
                PoisonBonusPhysicalAttack: {
                    name: "Stinky Ankle Brace",
                    texture: Tx.Collectibles.Equipment.AnkleBrace,
                    description: "That's a powerful smell! Increases physical attack while wearer is poisoned.",
                    buffs: (model, bonus) => {
                        // TODO different scaling?
                        model.combat.melee.modifiers.whilePoisonedPhysicalAttackBonusFactor += 20 + bonus;
                    },
                    flags: flags(),
                },
                BonusPocketItemChance: {
                    name: "Pocket's Charm",
                    texture: Tx.Collectibles.Equipment.PocketChest,
                    description: "Increases the chance of collecting bonus pocket items from most sources.",
                    buffs: (() => {
                        const factors = [18, 25, 30, 33, 37, 40, 42, 45, 47, 50];

                        return (model, bonus) => {
                            model.pocket.receiveBonusChance += (factors[bonus] ?? factors.last)
                                + Math.max(0, bonus - factors.length + 1);
                        };
                    })(),
                    flags: flags(),
                },
                __Fallback__: {
                    name: "???",
                    texture: null,
                    description: "If you are reading this, it is an error",
                    buffs: RpgPlayerBuffs.voidMutator,
                    flags: flags(),
                },
            } satisfies Record<string, Model>,
        );

    export type Id = DataLib.Id<typeof manifest>;

    export const getName = (id: Id, level: Integer) =>
        DataEquipment.getById(id).name + (level < 2 ? "" : (" Lvl." + level));
}
