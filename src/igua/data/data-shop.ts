import { Integer } from "../../lib/math/number-alias-types";
import { RpgEconomy } from "../rpg/rpg-economy";
import { RpgInventory } from "../rpg/rpg-inventory";
import { DataLib } from "./data-lib";

export namespace DataShop {
    export interface Model {
        stocks: Stock[];
    }

    const defaultGluemaker: Model = {
        stocks: [
            {
                initialQuantity: 10,
                price: { currency: "combat", deltaSold: 100, initial: 150 },
                product: { kind: "key_item", id: "EquipmentGlue" },
            },
            {
                initialQuantity: 10,
                price: { currency: "valuables", deltaSold: 100, initial: 50 },
                product: { kind: "key_item", id: "EquipmentGlue" },
            },
            {
                initialQuantity: 10,
                price: { currency: "pocket", deltaSold: 50, initial: 50 },
                product: { kind: "key_item", id: "EquipmentGlue" },
            },
            {
                initialQuantity: 10,
                price: { currency: "jump", deltaSold: 400, initial: 100 },
                product: { kind: "key_item", id: "EquipmentGlue" },
            },
            {
                initialQuantity: 10,
                price: { currency: "gambling", deltaSold: 130, initial: 100 },
                product: { kind: "key_item", id: "EquipmentGlue" },
            },
        ],
    };

    export const { manifest, getById } = DataLib.create(
        "DataShop",
        {
            BalltownMechanicalIdol: {
                stocks: [
                    {
                        product: { kind: "key_item", id: "UpgradedPickaxe" },
                        initialQuantity: 999,
                        price: { currency: "mechanical_idol_credits", deltaSold: 0, initial: 10 },
                    },
                    {
                        product: { kind: "potion", id: "AttributeHealthUp" },
                        initialQuantity: 1,
                        price: { currency: "mechanical_idol_credits", deltaSold: 0, initial: 10 },
                    },
                    {
                        product: { kind: "potion", id: "AttributeStrengthUp" },
                        initialQuantity: 1,
                        price: { currency: "mechanical_idol_credits", deltaSold: 0, initial: 15 },
                    },
                    {
                        product: { kind: "key_item", id: "EquipmentGlue" },
                        initialQuantity: 10,
                        price: { currency: "mechanical_idol_credits", deltaSold: 0, initial: 10 },
                    },
                ],
            },
            BalltownOutskirtsSecret: {
                stocks: [
                    {
                        product: { kind: "equipment", id: "JumpAtSpecialSignsRing", level: 1 },
                        initialQuantity: 2,
                        price: { currency: "jump", initial: 250, deltaSold: 500 },
                    },
                    {
                        product: { kind: "equipment", id: "RichesRing", level: 1 },
                        initialQuantity: 2,
                        price: { currency: "valuables", deltaSold: 800, initial: 200 },
                    },
                    {
                        product: { kind: "equipment", id: "YellowRichesRing", level: 1 },
                        initialQuantity: 2,
                        price: { currency: "combat", deltaSold: 750, initial: 250 },
                    },
                ],
            },
            UnderneathHomeowner: {
                stocks: [
                    {
                        initialQuantity: 99,
                        price: { currency: "valuables", deltaSold: 1, initial: 5 },
                        product: { kind: "key_item", id: "SeedYellow" },
                    },
                    {
                        initialQuantity: 99,
                        price: { currency: "valuables", deltaSold: 1, initial: 5 },
                        product: { kind: "key_item", id: "SeedGreen" },
                    },
                    {
                        initialQuantity: 99,
                        price: { currency: "valuables", deltaSold: 1, initial: 5 },
                        product: { kind: "key_item", id: "SeedBlue" },
                    },
                    {
                        initialQuantity: 99,
                        price: { currency: "valuables", deltaSold: 1, initial: 5 },
                        product: { kind: "key_item", id: "SeedPurple" },
                    },
                    {
                        initialQuantity: 99,
                        price: { currency: "valuables", deltaSold: 5, initial: 15 },
                        product: { kind: "potion", id: "PoisonRestore" },
                    },
                    {
                        initialQuantity: 99,
                        price: { currency: "valuables", deltaSold: 1, initial: 25 },
                        product: { kind: "potion", id: "RestoreHealth" },
                    },
                ],
            },
            SuggestiveCavern: {
                stocks: [
                    {
                        initialQuantity: 1,
                        price: { currency: "valuables", deltaSold: 0, initial: 999 },
                        product: { kind: "key_item", id: "BagOfSeeds" },
                    },
                    {
                        initialQuantity: 3,
                        price: { currency: "jump", initial: 100, deltaSold: 300 },
                        product: { kind: "equipment", id: "IqIndicator", level: 1 },
                    },
                    {
                        initialQuantity: 3,
                        price: { currency: "valuables", deltaSold: 70, initial: 30 },
                        product: { kind: "potion", id: "TaxiWhistleCasino" },
                    },
                ],
            },
            SuggestiveSecret: {
                stocks: [
                    {
                        initialQuantity: 1,
                        price: { currency: "combat", deltaSold: 0, initial: 500 },
                        product: { kind: "equipment", id: "JumpAtSpecialSignsRing", level: 1 },
                    },
                    {
                        initialQuantity: 4,
                        price: { currency: "valuables", deltaSold: 0, initial: 10 },
                        product: { kind: "key_item", id: "FlopBlindBoxTypeB" },
                    },
                ],
            },
            GluemakerIndiana: defaultGluemaker,
            GluemakerOhio: defaultGluemaker,
            GreatTower: {
                stocks: [
                    {
                        initialQuantity: 99,
                        price: { currency: "valuables", deltaSold: 2, initial: 10 },
                        product: { kind: "key_item", id: "UninflatedBallon" },
                    },
                    {
                        initialQuantity: 2,
                        price: { currency: "jump", deltaSold: 500, initial: 500 },
                        product: { kind: "equipment", id: "BallonLastLonger", level: 1 },
                    },
                ],
            },
            DoctorSprite: {
                stocks: [
                    {
                        initialQuantity: 5,
                        price: { currency: "spirit", deltaSold: 50, initial: 100 },
                        product: { kind: "potion", id: "AttributeHealthUp" },
                    },
                    {
                        initialQuantity: 99,
                        price: { currency: "spirit", deltaSold: 5, initial: 5 },
                        product: { kind: "potion", id: "RestoreHealth" },
                    },
                    {
                        initialQuantity: 5,
                        price: { currency: "spirit", deltaSold: 30, initial: 40 },
                        product: { kind: "equipment", id: "HealthUp", level: 1 },
                    },
                    {
                        initialQuantity: 1,
                        price: { currency: "spirit", deltaSold: 0, initial: 666 },
                        product: { kind: "equipment", id: "PoisonResistance", level: 1 },
                    },
                ],
            },
            GrottoIndiana: {
                stocks: [
                    {
                        initialQuantity: 3,
                        price: { currency: "valuables", deltaSold: 500, initial: 250 },
                        product: { kind: "potion", id: "AttributeHealthUp" },
                    },
                    {
                        initialQuantity: 50,
                        price: { currency: "valuables", deltaSold: 0, initial: 10 },
                        product: { kind: "potion", id: "RestoreHealth" },
                    },
                    {
                        initialQuantity: 99,
                        price: { currency: "valuables", deltaSold: 0, initial: 5 },
                        product: { kind: "potion", id: "AnnoyIguanas" },
                    },
                ],
            },
            CasinoPity: {
                stocks: [
                    {
                        product: { kind: "equipment", id: "PoisonResistance", level: 1 },
                        initialQuantity: 1,
                        price: { currency: "casino_pity", deltaSold: 0, initial: 999 },
                    },
                    {
                        product: { kind: "equipment", id: "WetnessCapacityUp", level: 1 },
                        initialQuantity: 1,
                        price: { currency: "casino_pity", deltaSold: 0, initial: 999 },
                    },
                    {
                        product: { kind: "key_item", id: "MagicKey" },
                        initialQuantity: 1,
                        price: { currency: "casino_pity", deltaSold: 0, initial: 999 },
                    },
                    {
                        product: { kind: "key_item", id: "FlopBlindBoxTypeB" },
                        initialQuantity: 99,
                        price: { currency: "casino_pity", deltaSold: 0, initial: 20 },
                    },
                ],
            },
            CombatTeacher: {
                stocks: [
                    {
                        product: { kind: "potion", id: "AttributeHealthUp" },
                        initialQuantity: 2,
                        price: { currency: "combat", deltaSold: 500, initial: 499 },
                    },
                    {
                        product: { kind: "equipment", id: "StrengthUp", level: 1 },
                        initialQuantity: 1,
                        price: { currency: "combat", deltaSold: 0, initial: 999 },
                    },
                    {
                        product: { kind: "equipment", id: "PoisonRing", level: 1 },
                        initialQuantity: 3,
                        price: { currency: "combat", deltaSold: 50, initial: 150 },
                    },
                    {
                        product: { kind: "equipment", id: "PoisonResistance", level: 1 },
                        initialQuantity: 1,
                        price: { currency: "combat", deltaSold: 500, initial: 750 },
                    },
                ],
            },
            PocketTeacher: {
                stocks: [
                    {
                        product: { kind: "potion", id: "AttributeHealthUp" },
                        initialQuantity: 3,
                        price: { currency: "pocket", deltaSold: 50, initial: 50 },
                    },
                    {
                        product: { kind: "equipment", id: "PoisonResistance", level: 1 },
                        initialQuantity: 1,
                        price: { currency: "pocket", deltaSold: 0, initial: 50 },
                    },
                    {
                        product: { kind: "equipment", id: "NailFile", level: 1 },
                        initialQuantity: 1,
                        price: { currency: "pocket", deltaSold: 0, initial: 50 },
                    },
                ],
            },
            QuestTeacher: {
                stocks: [
                    {
                        product: { kind: "key_item", id: "MagicKey" },
                        initialQuantity: 1,
                        price: { currency: "quest", deltaSold: 0, initial: 300 },
                    },
                ],
            },
            ComputerNerd: {
                stocks: [
                    {
                        product: { kind: "potion", id: "AttributeHealthUp" },
                        initialQuantity: 5,
                        price: { currency: "computer", deltaSold: 200, initial: 100 },
                    },
                    {
                        product: { kind: "key_item", id: "FlopBlindBox" },
                        initialQuantity: 3,
                        price: { currency: "computer", deltaSold: 0, initial: 30 },
                    },
                    {
                        product: { kind: "key_item", id: "FlopBlindBoxTypeB" },
                        initialQuantity: 3,
                        price: { currency: "computer", deltaSold: 0, initial: 30 },
                    },
                    {
                        product: { kind: "equipment", id: "SceneChangeErrorChanceUp", level: 1 },
                        initialQuantity: 3,
                        price: { currency: "computer", deltaSold: 300, initial: 200 },
                    },
                ],
            },
            GamblingTeacher: {
                stocks: [
                    {
                        product: { kind: "equipment", id: "Cigarette", level: 1 },
                        initialQuantity: 4,
                        price: { currency: "gambling", deltaSold: -111, initial: 999 },
                    },
                    {
                        product: { kind: "potion", id: "AttributeHealthUp" },
                        initialQuantity: 5,
                        price: { currency: "gambling", deltaSold: 200, initial: 100 },
                    },
                    {
                        product: { kind: "potion", id: "ForgetLooseValuableCollection" },
                        initialQuantity: 99,
                        price: { currency: "gambling", deltaSold: 90, initial: 10 },
                    },
                ],
            },
            SocialTeacher: {
                stocks: [
                    {
                        product: { kind: "key_item", id: "MagicKey" },
                        initialQuantity: 1,
                        price: { currency: "social", deltaSold: 0, initial: 2500 },
                    },
                ],
            },
            OpenCombat: {
                stocks: [
                    {
                        product: { kind: "equipment", id: "OverheatResistance1", level: 1 },
                        initialQuantity: 1,
                        price: { currency: "valuables", deltaSold: 0, initial: 50 },
                    },
                    {
                        product: { kind: "equipment", id: "OverheatResistance2", level: 1 },
                        initialQuantity: 1,
                        price: { currency: "valuables", deltaSold: 0, initial: 100 },
                    },
                    {
                        product: { kind: "equipment", id: "OverheatResistance3", level: 1 },
                        initialQuantity: 1,
                        price: { currency: "valuables", deltaSold: 0, initial: 150 },
                    },
                    {
                        product: { kind: "equipment", id: "DefensePhysicalAndPerfectBonus", level: 1 },
                        initialQuantity: 1,
                        price: { currency: "valuables", deltaSold: 0, initial: 250 },
                    },
                    {
                        product: { kind: "equipment", id: "HealthUp", level: 1 },
                        initialQuantity: 3,
                        price: { currency: "valuables", deltaSold: 50, initial: 250 },
                    },
                    {
                        product: { kind: "equipment", id: "StrengthUp", level: 1 },
                        initialQuantity: 1,
                        price: { currency: "valuables", deltaSold: 0, initial: 777 },
                    },
                    {
                        product: { kind: "potion", id: "AttributeHealthUp" },
                        initialQuantity: 3,
                        price: { currency: "valuables", deltaSold: 100, initial: 300 },
                    },
                ],
            },
            OpenJump: {
                stocks: [
                    {
                        product: { kind: "equipment", id: "BallonDrainOnGround", level: 1 },
                        initialQuantity: 1,
                        price: { currency: "valuables", deltaSold: 0, initial: 250 },
                    },
                    {
                        product: { kind: "potion", id: "Ballon" },
                        initialQuantity: 99,
                        price: { currency: "valuables", deltaSold: 0, initial: 30 },
                    },
                ],
            },
            OpenFood: {
                stocks: [
                    {
                        product: { kind: "potion", id: "RestoreHealth" },
                        initialQuantity: 25,
                        price: { currency: "valuables", deltaSold: 3, initial: 10 },
                    },
                    {
                        product: { kind: "potion", id: "PoisonRestore" },
                        initialQuantity: 99,
                        price: { currency: "valuables", deltaSold: 20, initial: 10 },
                    },
                    {
                        product: { kind: "potion", id: "ThrowableBerry" },
                        initialQuantity: 9,
                        price: { currency: "valuables", deltaSold: 70, initial: 30 },
                    },
                    {
                        product: { kind: "key_item", id: "SoupBowlBroken" },
                        initialQuantity: 2,
                        price: { currency: "valuables", deltaSold: 0, initial: 1 },
                    },
                ],
            },
            OhioCasino: {
                stocks: [
                    {
                        product: { kind: "key_item", id: "SeedBlue" },
                        initialQuantity: 99,
                        price: { currency: "bone_dusts", deltaSold: 1, initial: 1 },
                    },
                    {
                        product: { kind: "key_item", id: "SeedPurple" },
                        initialQuantity: 99,
                        price: { currency: "bone_dusts", deltaSold: 1, initial: 1 },
                    },
                    {
                        product: { kind: "key_item", id: "SeedYellow" },
                        initialQuantity: 99,
                        price: { currency: "bone_dusts", deltaSold: 1, initial: 1 },
                    },
                    {
                        product: { kind: "potion", id: "AttributeHealthUp" },
                        initialQuantity: 5,
                        price: { currency: "bone_dusts", deltaSold: 150, initial: 100 },
                    },
                    {
                        product: { kind: "equipment", id: "StrengthUp", level: 1 },
                        initialQuantity: 1,
                        price: { currency: "bone_dusts", deltaSold: 0, initial: 300 },
                    },
                    {
                        product: { kind: "equipment", id: "JumpAtSpecialSignsRing", level: 1 },
                        initialQuantity: 2,
                        price: { currency: "bone_dusts", deltaSold: 50, initial: 100 },
                    },
                ],
            },
            TheOwl: {
                stocks: [
                    {
                        initialQuantity: 5,
                        price: { currency: "spirit", deltaSold: 100, initial: 100 },
                        product: { kind: "potion", id: "AttributeHealthUp" },
                    },
                    {
                        initialQuantity: 99,
                        price: { currency: "spirit", deltaSold: 5, initial: 10 },
                        product: { kind: "potion", id: "PoisonRestore" },
                    },
                ],
            },
            OpenBaker: {
                stocks: [
                    {
                        initialQuantity: 99,
                        price: { currency: "valuables", deltaSold: 0, initial: 10 },
                        product: { kind: "potion", id: "AnnoyIguanas" },
                    },
                    {
                        initialQuantity: 10,
                        price: { currency: "combat", deltaSold: 0, initial: 30 },
                        product: { kind: "potion", id: "CakeCombat" },
                    },
                    {
                        initialQuantity: 10,
                        price: { currency: "computer", deltaSold: 0, initial: 1 },
                        product: { kind: "potion", id: "CakeComputer" },
                    },
                    {
                        initialQuantity: 10,
                        price: { currency: "gambling", deltaSold: 0, initial: 20 },
                        product: { kind: "potion", id: "CakeGambling" },
                    },
                    {
                        initialQuantity: 10,
                        price: { currency: "jump", deltaSold: 0, initial: 30 },
                        product: { kind: "potion", id: "CakeJump" },
                    },
                    {
                        initialQuantity: 10,
                        price: { currency: "pocket", deltaSold: 0, initial: 30 },
                        product: { kind: "potion", id: "CakePocket" },
                    },
                    {
                        initialQuantity: 10,
                        price: { currency: "quest", deltaSold: 0, initial: 1 },
                        product: { kind: "potion", id: "CakeQuest" },
                    },
                    {
                        initialQuantity: 10,
                        price: { currency: "social", deltaSold: 0, initial: 10 },
                        product: { kind: "potion", id: "CakeSocial" },
                    },
                    {
                        initialQuantity: 10,
                        price: { currency: "spirit", deltaSold: 0, initial: 20 },
                        product: { kind: "potion", id: "CakeSpirit" },
                    },
                ],
            },
            OpenBakerOlives: {
                stocks: [
                    {
                        initialQuantity: 999,
                        price: { currency: "valuables", deltaSold: 0, initial: 5 },
                        product: { kind: "potion", id: "CakeOlives" },
                    },
                ],
            },
            JumpGoon: {
                stocks: [
                    {
                        initialQuantity: 3,
                        price: { currency: "valuables", deltaSold: 500, initial: 499 },
                        product: { kind: "equipment", id: "DestructiveAutoJump", level: 1 },
                    },
                ],
            },
            OhioPartyMedicineCyan: {
                stocks: [
                    {
                        initialQuantity: 9999,
                        price: { currency: "jump", deltaSold: 0, initial: 1 },
                        product: { kind: "key_item", id: "MedicineCyan" },
                    },
                ],
            },
            OhioPartyMedicineYellow: {
                stocks: [
                    {
                        initialQuantity: 9999,
                        price: { currency: "jump", deltaSold: 0, initial: 1 },
                        product: { kind: "key_item", id: "MedicineYellow" },
                    },
                ],
            },
            OhioPartyMedicineMagenta: {
                stocks: [
                    {
                        initialQuantity: 9999,
                        price: { currency: "jump", deltaSold: 0, initial: 1 },
                        product: { kind: "key_item", id: "MedicineMagenta" },
                    },
                ],
            },
            IndianaRescued: {
                stocks: [
                    {
                        initialQuantity: 44,
                        price: { currency: "rescue_credits", deltaSold: 0, initial: 1 },
                        product: { kind: "potion", id: "RestoreHealthFull0" },
                    },
                    {
                        initialQuantity: 44,
                        price: { currency: "rescue_credits", deltaSold: 0, initial: 1 },
                        product: { kind: "potion", id: "RestoreHealthFull1" },
                    },
                    {
                        initialQuantity: 3,
                        price: { currency: "rescue_credits", deltaSold: 1, initial: 1 },
                        product: { kind: "potion", id: "AttributeHealthUp" },
                    },
                    {
                        initialQuantity: 1,
                        price: { currency: "rescue_credits", deltaSold: 0, initial: 1 },
                        product: { kind: "equipment", id: "PoisonResistance", level: 1 },
                    },
                    {
                        initialQuantity: 1,
                        price: { currency: "rescue_credits", deltaSold: 0, initial: 1 },
                        product: { kind: "equipment", id: "DefensePhysicalAndPerfectBonus", level: 1 },
                    },
                    {
                        initialQuantity: 1,
                        price: { currency: "rescue_credits", deltaSold: 0, initial: 2 },
                        product: { kind: "equipment", id: "FaceAttack", level: 1 },
                    },
                ],
            },
            StrengthUp0: {
                stocks: [
                    {
                        initialQuantity: 1,
                        price: { currency: "valuables", deltaSold: 0, initial: 500 },
                        product: { kind: "potion", id: "AttributeStrengthUp" },
                    },
                    {
                        product: { kind: "potion", id: "AttributeStrengthUp" },
                        initialQuantity: 1,
                        price: { currency: "pocket", deltaSold: 0, initial: 300 },
                    },
                    {
                        product: { kind: "potion", id: "AttributeStrengthUp" },
                        initialQuantity: 1,
                        price: { currency: "quest", deltaSold: 0, initial: 600 },
                    },
                    {
                        product: { kind: "potion", id: "AttributeStrengthUp" },
                        initialQuantity: 1,
                        price: { currency: "gambling", deltaSold: 0, initial: 999 },
                    },
                ],
            },
            StrengthUp1: {
                stocks: [
                    {
                        initialQuantity: 1,
                        price: { currency: "valuables", deltaSold: 0, initial: 999 },
                        product: { kind: "potion", id: "AttributeStrengthUp" },
                    },
                    {
                        product: { kind: "potion", id: "AttributeStrengthUp" },
                        initialQuantity: 1,
                        price: { currency: "combat", deltaSold: 0, initial: 8999 },
                    },
                    {
                        product: { kind: "potion", id: "AttributeStrengthUp" },
                        initialQuantity: 1,
                        price: { currency: "pocket", deltaSold: 0, initial: 999 },
                    },
                    {
                        product: { kind: "potion", id: "AttributeStrengthUp" },
                        initialQuantity: 1,
                        price: { currency: "quest", deltaSold: 0, initial: 999 },
                    },
                    {
                        product: { kind: "potion", id: "AttributeStrengthUp" },
                        initialQuantity: 1,
                        price: { currency: "gambling", deltaSold: 0, initial: 1999 },
                    },
                ],
            },
            // TODO all these shops need cool stuff!
            HomunculusEarth: {
                stocks: [
                    {
                        product: { kind: "key_item", id: "SuperEquipmentGlue" },
                        initialQuantity: 1,
                        price: { currency: "homunculus_bucks", initial: 1, deltaSold: 0 },
                    },
                ],
            },
            HomunculusFlame: {
                stocks: [
                    {
                        product: { kind: "equipment", id: "MeleeOverheat", level: 1 },
                        initialQuantity: 2,
                        price: { currency: "homunculus_bucks", initial: 1, deltaSold: 0 },
                    },
                    {
                        product: { kind: "equipment", id: "SpellFairy", level: 1 },
                        initialQuantity: 2,
                        price: { currency: "homunculus_bucks", initial: 1, deltaSold: 0 },
                    },
                    {
                        product: { kind: "equipment", id: "SpellHotPineCone", level: 1 },
                        initialQuantity: 2,
                        price: { currency: "homunculus_bucks", initial: 1, deltaSold: 0 },
                    },
                    {
                        product: { kind: "key_item", id: "SuperEquipmentGlue" },
                        initialQuantity: 1,
                        price: { currency: "homunculus_bucks", initial: 1, deltaSold: 0 },
                    },
                ],
            },
            HomunculusForest: {
                stocks: [
                    {
                        product: { kind: "key_item", id: "SuperEquipmentGlue" },
                        initialQuantity: 1,
                        price: { currency: "homunculus_bucks", initial: 1, deltaSold: 0 },
                    },
                ],
            },
            HomunculusSkies: {
                stocks: [
                    {
                        product: { kind: "equipment", id: "DoubleJump", level: 1 },
                        initialQuantity: 2,
                        price: { currency: "homunculus_bucks", initial: 1, deltaSold: 0 },
                    },
                    {
                        product: { kind: "key_item", id: "SuperEquipmentGlue" },
                        initialQuantity: 1,
                        price: { currency: "homunculus_bucks", initial: 1, deltaSold: 0 },
                    },
                ],
            },
            HomunculusLight: {
                stocks: [
                    {
                        product: { kind: "equipment", id: "NightVision", level: 1 },
                        initialQuantity: 2,
                        price: { currency: "homunculus_bucks", initial: 1, deltaSold: 0 },
                    },
                    {
                        product: { kind: "key_item", id: "SuperEquipmentGlue" },
                        initialQuantity: 1,
                        price: { currency: "homunculus_bucks", initial: 1, deltaSold: 0 },
                    },
                ],
            },
            HomunculusWater: {
                stocks: [
                    {
                        product: { kind: "key_item", id: "SuperEquipmentGlue" },
                        initialQuantity: 1,
                        price: { currency: "homunculus_bucks", initial: 1, deltaSold: 0 },
                    },
                ],
            },
            DungeonExplorer: {
                stocks: [
                    {
                        product: { kind: "key_item", id: "MagicKey" },
                        initialQuantity: 1,
                        price: { currency: "valuables", initial: 100, deltaSold: 0 },
                    },
                    {
                        product: { kind: "equipment", id: "SpellMeow", level: 1 },
                        initialQuantity: 1,
                        price: { currency: "valuables", initial: 25, deltaSold: 0 },
                    },
                    {
                        product: { kind: "equipment", id: "FunCharm", level: 1 },
                        initialQuantity: 3,
                        price: { currency: "valuables", initial: 50, deltaSold: 25 },
                    },
                ],
            },
            OhioCostcoShelf0: {
                stocks: [
                    {
                        product: { kind: "key_item", id: "CostcoPaperTowels" },
                        initialQuantity: 999,
                        price: { currency: "valuables", initial: 20, deltaSold: 0 },
                    },
                ],
            },
            OhioCostcoShelf1: {
                stocks: [
                    {
                        product: { kind: "key_item", id: "MagicKey" },
                        initialQuantity: 1,
                        price: { currency: "valuables", initial: 9, deltaSold: 0 },
                    },
                    {
                        product: { kind: "key_item", id: "CostcoWater" },
                        initialQuantity: 999,
                        price: { currency: "valuables", initial: 20, deltaSold: 0 },
                    },
                ],
            },
            OhioCostcoShelf2: {
                stocks: [
                    {
                        product: { kind: "key_item", id: "CostcoMango" },
                        initialQuantity: 999,
                        price: { currency: "valuables", initial: 20, deltaSold: 0 },
                    },
                ],
            },
            Intelligencia0: {
                stocks: [
                    {
                        product: { kind: "equipment", id: "SpellHealSmall", level: 1 },
                        initialQuantity: 3,
                        price: { currency: "social", initial: 199, deltaSold: 29 },
                    },
                    {
                        product: { kind: "equipment", id: "MeleeEmoRedirect", level: 1 },
                        initialQuantity: 2,
                        price: { currency: "social", initial: 899, deltaSold: -300 },
                    },
                ],
            },
            Intelligencia1: {
                stocks: [
                    {
                        product: { kind: "equipment", id: "SpellMeowEmotionalAttack", level: 1 },
                        initialQuantity: 2,
                        price: { currency: "social", initial: 99, deltaSold: 29 },
                    },
                    {
                        product: { kind: "potion", id: "AttributeIntelligenceUp" },
                        initialQuantity: 1,
                        price: { currency: "social", initial: 999, deltaSold: 0 },
                    },
                    {
                        product: { kind: "key_item", id: "OhioKey" },
                        initialQuantity: 1,
                        price: { currency: "social", initial: 1, deltaSold: 0 },
                    },
                ],
            },
            __Fallback__: { stocks: [] },
        } satisfies Record<string, Model>,
    );

    export type Id = DataLib.Id<typeof manifest>;

    // TODO can you buy pocket items?
    // probably...?
    // TODO can you buy flops?
    // not sure...?
    export type Product = Product.Equipment | Product.KeyItem | Product.Potion;

    export namespace Product {
        export type Equipment = RpgInventory.Item.Equipment;
        export type KeyItem = RpgInventory.Item.KeyItem;
        export type Potion = RpgInventory.Item.Potion;
    }

    export interface Price {
        currency: RpgEconomy.Currency.Id;
        initial: Integer;
        deltaSold: Integer;
    }

    export interface Stock {
        product: Product;
        initialQuantity: Integer;
        price: Price;
    }
}
