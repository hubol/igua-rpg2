import { DataLib } from "./data-lib";

export namespace DataFact {
    export interface Model {
        heading: string;
        messages: string[];
    }

    export const { manifest, getById } = DataLib.create(
        "DataFact",
        {
            NewBalltownOlives: {
                heading: "About New Balltown Olives",
                messages: ["New Balltown olives are naturally salty from the mines."],
            },
            ZincLoads: {
                heading: "About Zinc",
                messages: ["Zinc is an element that makes your loads bigger."],
            },
            GeneratorFestivalAwesome: {
                heading: "About Generator festival",
                messages: ["The Generator festival is a time when things are awesome."],
            },
            FarmingGods: {
                heading: "About farming gods",
                messages: ["Beet and Wheat are farming gods created by the Homunculus of the Forest."],
            },
            Poison: {
                heading: "About poison",
                messages: ["Poison is not fatal. Also, it increases your running speed and bounciness."],
            },
            Gambling: {
                heading: "About gambling",
                messages: ["Gambling is a fun activity devoid of any risks."],
            },
            WindEnergy: {
                heading: "About wind",
                messages: ["Wind energy is a different kind of type of energy.", "Comes from the skies, you see?"],
            },
            GamblingTip: {
                heading: "Gambling tip",
                messages: ["When gambling, the best strategy is to make bets that are both safe yet risky."],
            },
            ForestSpirits: {
                heading: "About Forest Spirits",
                messages: ["The council of homunculi commands Forest Spirits to find Essence of the Forest."],
            },
            DungeonBonesHistory: {
                heading: "About Dungeon of Bones",
                messages: [
                    "The ecotplasm-rich ground in the Ohio cemetery reanimates the dead.",
                    "This has resulted in a mausoleum being named \"Dungeon of Bones\".",
                ],
            },
            FoodMetal: {
                heading: "About metal in food",
                messages: [
                    "Sometimes, food can contain metal. This is generally harmless and sometimes even exciting.",
                ],
            },
            PerfectHotDog: {
                heading: "About perfect hot dog",
                messages: ["The perfect hot dog requires ketchup, mustard, onion, and relish."],
            },
            Beef: {
                heading: "About beef",
                messages: ["Beef is a food made out of chemicals, mostly."],
            },
            "__Fallback__": {
                heading: "About a bug",
                messages: ["If you are reading this, it is a bug with the facts mechanic."],
            },
        } satisfies Record<string, Model>,
    );

    export type Id = DataLib.Id<typeof manifest>;
}
