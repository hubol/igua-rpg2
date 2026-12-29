import { Texture } from "pixi.js";
import { Tx } from "../../assets/textures";
import { DataLib } from "./data-lib";

export namespace DataPocketItem {
    export interface Model {
        name: string;
        texture: Texture;
    }

    export const { manifest, filter, getById, ids } = DataLib.create(
        "DataPocketItem",
        {
            BallFruitTypeA: { name: "Ball Fruit (Type A)", texture: Tx.Collectibles.BallFruitTypeA },
            BallFruitTypeB: { name: "Ball Fruit (Type B)", texture: Tx.Collectibles.BallFruitTypeB },
            ComputerChip: { name: "Computer Chip (V1.0)", texture: Tx.Collectibles.ComputerChip },
            Wheat: { name: "Wizened Wheat", texture: Tx.Collectibles.Pocket.Wheat },
            Beet: { name: "Bittered Beet", texture: Tx.Collectibles.Pocket.Beet },
            EmoBallistaBolt: { name: "Emo Ballista Bolt", texture: Tx.Collectibles.Pocket.EmoBallistaBolt },
            EssenceForest: {
                name: "Essence of the Forest (Pocket Ver.)",
                texture: Tx.Collectibles.Pocket.EssenceForest,
            },
            EssenceWind: { name: "Essence of the Skies", texture: Tx.Collectibles.Pocket.EssenceWind },
            CactusFruitTypeA: { name: "Cactus Fruit (Type A)", texture: Tx.Collectibles.Pocket.CactusFruitA },
            CactusFruitTypeB: { name: "Cactus Fruit (Type B)", texture: Tx.Collectibles.Pocket.CactusFruitB },
            RobotHair: { name: "Robot Hair Clump Chakra", texture: Tx.Collectibles.Pocket.RobotHair },
            BoneTypeA: { name: "Boner (Femur Ver.)", texture: Tx.Collectibles.Pocket.BoneA },
            FishFood: { name: "Ethereal Fish Food", texture: Tx.Collectibles.Pocket.FishFood },
            EctoplasmTypeA: { name: "Ectoplaz (Type A)", texture: Tx.Collectibles.Pocket.EctoplasmA },
            EctoplasmTypeB: { name: "Ectoplaz (Type B)", texture: Tx.Collectibles.Pocket.EctoplasmB },
            PoopTypeA: { name: "Poop (Guano Ver.)", texture: Tx.Collectibles.Pocket.PoopBat },
            OreRainbow: { name: "Ore (Rainbow)", texture: Tx.Collectibles.Pocket.PoopBat }, // TODO texture
            __Fallback__: { name: "???", texture: Tx.Collectibles.ComputerChip },
        } satisfies Record<string, Model>,
    );

    export type Id = DataLib.Id<typeof manifest>;
}
