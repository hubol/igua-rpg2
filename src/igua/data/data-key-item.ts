import { Texture } from "pixi.js";
import { Tx } from "../../assets/textures";
import { DataLib } from "./data-lib";

export namespace DataKeyItem {
    export interface Model {
        name: string;
        description: string;
        texture: Texture | null;
    }

    export const { manifest, getById } = DataLib.create(
        "DataKeyItem",
        {
            BagOfSeeds: {
                name: "Seed Bag",
                description: "A magical bag with the power to annihilate the ballfruit economy.",
                texture: Tx.Collectibles.Key.SeedBag,
            },
            UpgradedPickaxe: {
                name: "MyPicaxe Version 2.0",
                description: "A miner would benefit from this",
                texture: Tx.Collectibles.Key.PickaxeUpgrade,
            },
            SeedYellow: {
                name: "Seed (Yellow)",
                description: "The seed of a lucrative idea.",
                texture: Tx.Collectibles.Key.SeedYellow,
            },
            SeedGreen: {
                name: "Seed (Green)",
                description: "The seed of a poisonous idea.",
                texture: Tx.Collectibles.Key.SeedGreen,
            },
            SeedBlue: {
                name: "Seed (Blue)",
                description: "The seed of a strong idea.",
                texture: Tx.Collectibles.Key.SeedBlue,
            },
            SeedPurple: {
                name: "Seed (Purple)",
                description: "The seed of a lucky idea.",
                texture: Tx.Collectibles.Key.SeedPurple,
            },
            FlopBlindBox: {
                name: "Blind Box (Flop Type A)",
                description: "Only a professional collector should open this.",
                texture: Tx.Collectibles.Key.FlopBlindBox,
            },
            FlopBlindBoxTypeB: {
                name: "Blind Box (Flop Type B)",
                description: "Only a professional collector should open this.",
                texture: Tx.Collectibles.Key.FlopBlindBoxB,
            },
            EquipmentGlue: {
                name: "Shoe Glue",
                description: "Used to combine two shoes, resulting in a shoe with increased power.",
                texture: Tx.Collectibles.Key.EquipmentGlue,
            },
            SuperEquipmentGlue: {
                name: "Perfected Shoe Glue",
                description: "A rare find. Used to increase the power of a shoe.",
                texture: Tx.Collectibles.Key.SuperEquipmentGlue,
            },
            UninflatedBallon: {
                name: "Uninflated Ballon",
                description: "In desperate need of helium.",
                texture: Tx.Collectibles.Key.UninflatedBallon,
            },
            TunnelGuyOrder: {
                name: "Sheeb's Order",
                description: "Delicious meal for Sheeb, the ancient tunnel maintainer.",
                texture: Tx.Collectibles.Key.SheebMeal,
            },
            RingerFish: {
                name: "Ding Ding Saudah's Fish",
                description: "Fish for Ding Ding Saudah, the eccentric in apartment 2.",
                texture: Tx.Collectibles.Key.DingDingFish,
            },
            HomunculusWaterFish: {
                name: "Homunculus of Water's Fish",
                description: "Fish for the Homunculus of Water.",
                texture: Tx.Collectibles.Key.HomunculusFish,
            },
            MagicKey: {
                name: "Magic Key",
                description: "Heavy, strong-smelling door key.",
                texture: Tx.Collectibles.Key.MagicKey,
            },
            TeenerBot: {
                name: "Teener Bot",
                description: "Tiny robot, a typical bauble of nerds.",
                texture: Tx.Collectibles.Key.Robot,
            },
            IllegalMovie: {
                name: "Low Quality Movie",
                description: "Illegitimately sourced, no one wants this.",
                texture: Tx.Collectibles.Key.VideoTape,
            },
            LotteryTicket: {
                name: "Lottery Ticket",
                description: "Ticket for the Ohio lottery. Are you feeling lucky?!",
                texture: null,
            },
            SoupBowl: {
                name: "Soup Bowl",
                description: "Bowl for holding soup",
                texture: Tx.Collectibles.Key.SoupBowl,
            },
            SoupBowlBroken: {
                name: "Broken Soup Bowl",
                description: "A bowl tragically unable to perform. Someone who works with glue might be able to help.",
                texture: Tx.Collectibles.Key.SoupBowlBroken,
            },
            EssenceForest: {
                name: "Essence of the Forest (Key Ver.)",
                description: "Essence of the Forest. Easily mistaken for lumber.",
                texture: Tx.Collectibles.Key.EssenceForest,
            },
            MedicineCyan: {
                name: "Prince's Medicine (Cyan)",
                description: "Prince Spino's cyan-colored medicine. The best doctor knows the best dosage.",
                texture: Tx.Collectibles.Key.MedicineCyan,
            },
            MedicineYellow: {
                name: "Prince's Medicine (Yellow)",
                description: "Prince Spino's yellow-colored medicine. The best doctor knows the best dosage.",
                texture: Tx.Collectibles.Key.MedicineYellow,
            },
            MedicineMagenta: {
                name: "Prince's Medicine (Magenta)",
                description: "Prince Spino's magenta-colored medicine. The best doctor knows the best dosage.",
                texture: Tx.Collectibles.Key.MedicineMagenta,
            },
            RescueRope: {
                name: "Rope (for Rescue)",
                description: "Rope that can be used to rescue lost souls in the Dark, Evil Hole.",
                texture: Tx.Collectibles.Key.Rope,
            },
            MishaCake: {
                name: "Misha's Birthday Cake",
                description: "A birthday cake with the exact number of candles for Misha's birthday.",
                texture: Tx.Collectibles.Key.MishaCake,
            },
            StaffFlame: {
                name: "Staff of Flame",
                description: "Staff enabling the Homunculus of Flame to conjure a facsimile of Flame magic.",
                texture: Tx.Collectibles.Key.StaffFlame,
            },
            StaffEarth: {
                name: "Staff of Earth",
                description: "Staff enabling the Homunculus of Earth to conjure a facsimile of Earth magic.",
                texture: Tx.Collectibles.Key.StaffEarth,
            },
            StaffForest: {
                name: "Staff of the Forest",
                description: "Staff enabling the Homunculus of the Forest to conjure a facsimile of the Forest magic.",
                texture: Tx.Collectibles.Key.StaffForest,
            },
            StaffWater: {
                name: "Staff of Water",
                description: "Staff enabling the Homunculus of Water to conjure a facsimile of Water magic.",
                texture: Tx.Collectibles.Key.StaffWater,
            },
            StaffLight: {
                name: "Staff of Light",
                description: "Staff enabling the Homunculus of Light to conjure a facsimile of Light magic.",
                texture: Tx.Collectibles.Key.StaffLight,
            },
            StaffSkies: {
                name: "Staff of the Skies",
                description: "Staff enabling the Homunculus of the Skies to conjure a facsimile of Sky magic.",
                texture: Tx.Collectibles.Key.StaffSkies,
            },
            BoneKey: {
                name: "Bone Key",
                description: "Key fashioned from bone. Allows opening Bone chests.",
                texture: Tx.Collectibles.Key.BoneKey,
            },
            SoftwareHighLow: {
                name: "Software Cartridge (High/Low)",
                description: "A cartridge labeled HIGHLOW.BAS",
                texture: Tx.Collectibles.Key.SoftwareHighLow,
            },
            JarOlives: {
                name: "Jar of Olives",
                description: "Lovely New Balltown olives",
                texture: Tx.Collectibles.Key.JarOlives,
            },
            CostcoCard: {
                name: "Costco Membership Card",
                description: "Membership card for an esteemed institution. Lasts for one year.",
                texture: Tx.Collectibles.Key.CostcoCard,
            },
            CricketLetterMother: {
                name: "Mama Cricket's Letter",
                description: "Letter from the mother cricket to her carefree son.",
                texture: Tx.Collectibles.Key.CricketLetter,
            },
            CostcoPaperTowels: {
                name: "Bulk Paper Towels",
                description: "It's a lot of paper towels. Is it even that good of a deal?",
                texture: Tx.Collectibles.Key.CostcoPaperTowels,
            },
            CostcoMango: {
                name: "Bulk Dried Mango",
                description: "It's a lot of dried mango. For your own safety, you should never own this.",
                texture: Tx.Collectibles.Key.CostcoMango,
            },
            CostcoWater: {
                name: "Bulk Bottled Water",
                description: "It's too much water. Carrying this is an enormous burden.",
                texture: Tx.Collectibles.Key.CostcoWater,
            },
            SoftwareHotDog: {
                name: "Software Cartridge (Hot Dog)",
                description: "A cartridge labeled HOTDOG.BAS",
                texture: Tx.Collectibles.Key.SoftwareHotDog,
            },
            OhioKey: {
                name: "Ohio Key",
                description: "Reddish, soft key.",
                texture: Tx.Collectibles.Key.OhioKey,
            },
            __Fallback__: { name: "???", description: "If you are reading this, this is a bug.", texture: null },
        } satisfies Record<string, Model>,
    );

    export type Id = DataLib.Id<typeof manifest>;
}
