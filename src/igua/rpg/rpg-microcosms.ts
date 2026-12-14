import { Integer } from "../../lib/math/number-alias-types";
import { Rng } from "../../lib/math/rng";
import { MicrocosmCactusEquipmentMaker } from "./microcosms/microcosm-cactus-equipment-maker";
import { MicrocosmDonationBox } from "./microcosms/microcosm-donation-box";
import { MicrocosmDownloadData } from "./microcosms/microcosm-download-data";
import { MicrocosmHallOfDoors } from "./microcosms/microcosm-hall-of-doors";
import { MicrocosmLottery } from "./microcosms/microcosm-lottery";
import { MicrocosmPersonalComputer } from "./microcosms/microcosm-personal-computer";
import { MicrocosmSimpleBot } from "./microcosms/microcosm-simple-bot";
import { MicrocosmTamago } from "./microcosms/microcosm-tamago";
import { MicrocosmTimeDroppedLoot } from "./microcosms/microcosm-time-dropped-loot";
import { MicrocosmWetnessReceptacle } from "./microcosms/microcosm-wetness-receptacle";
import { RpgMicrocosm, RpgMicrocosmUnsafeBase } from "./rpg-microcosm";

const manifest = {
    "VaseInhabitant.CactusEquipment": configure(MicrocosmCactusEquipmentMaker, {}),
    "VaseInhabitant.Vase": configure(MicrocosmWetnessReceptacle, { maxWetnessUnits: 1000 }),
    "NewBalltown.Armorer.AquariumWater": configure(MicrocosmWetnessReceptacle, {
        maxWetnessUnits: 300,
        requirePurity: 150,
    }),
    "GreatTower.EfficientHome.Nerd.DownloadData": configure(MicrocosmDownloadData, {}),
    "FallenBot.IsSurfaced": configure(MicrocosmTimeDroppedLoot, {
        regionId: "Indiana",
        replenishFn: (previous: Integer | null) => previous === null ? 10 : Rng.intc(10, 20),
    }),
    "Ohio.Lottery": configure(MicrocosmLottery, {
        normalNumbersCount: 2,
        normalNumbersMax: 7,
        luckyNumberMax: 3,
        price: 25,
        prizeFn: (() => {
            const prizeLists = {
                lucky: [50, 120, 500],
                default: [0, 40, 200],
            };

            return (win: MicrocosmLottery.WinCheck) => {
                const prizeList = win.isLuckyNumberCorrect ? prizeLists.lucky : prizeLists.default;
                return prizeList[win.normalNumbersCorrectCount] ?? prizeList.last;
            };
        })(),
        regionId: "Ohio",
    }),
    "SuggestiveCavern.SimpleBot": configure(MicrocosmSimpleBot, {
        questIds: { RobotHair: "SuggestiveCavern.SimpleBot.Hair" },
    }),
    "Indiana.HallOfDoors": configure(MicrocosmHallOfDoors, {
        doorGiftIds: ["Indiana.MagicDoor.0", "Indiana.MagicDoor.1", "Indiana.MagicDoor.2", "Indiana.MagicDoor.3"],
        homeSceneName: "scnIndianaHallOfDoors",
        emptySceneName: "scnIndianaHallEmpty",
        questId: "Indiana.HallOfDoors",
    }),
    "Indiana.MagicDoor.Tamago": configure(MicrocosmTamago, {}),
    "Ohio.HallOfDoors": configure(MicrocosmHallOfDoors, {
        doorGiftIds: ["Ohio.MagicDoor.0", "Ohio.MagicDoor.1", "Ohio.MagicDoor.2", "Ohio.MagicDoor.3"],
        homeSceneName: "scnOhioHallOfDoors",
        emptySceneName: "scnOhioHallEmpty",
        questId: "Ohio.HallOfDoors",
    }),
    "Ohio.GhostTown.PersonalComputer": configure(MicrocosmPersonalComputer, {}),
    "Library.Repair.DonationBox": configure(MicrocosmDonationBox, { currencyId: "valuables", targetContribution: 999 }),
};

interface RpgMicrocosmClasslike<T> {
    new(config: T): RpgMicrocosm<unknown>;
}

type ExtractConfig<T> = T extends RpgMicrocosmClasslike<infer TConfig> ? TConfig : never;

function configure<TClass>(
    microcosmClass: TClass,
    config: ExtractConfig<TClass>,
) {
    return [microcosmClass, config] as const;
}

export namespace RpgMicrocosms {
    export function create(state: State): Instance {
        return Object.fromEntries(
            Object.entries(manifest).map(([key, [microcosmClass, config]]) => {
                const instance = new (microcosmClass as RpgMicrocosmClasslike<unknown>)(config);
                const unsafeInstance = instance as unknown as RpgMicrocosmUnsafeBase;
                if (!state[key]) {
                    state[key] = unsafeInstance.createState();
                }
                unsafeInstance._state = state[key];
                return [key, instance];
            }),
        ) as unknown as Instance;
    }

    export function createState(): State {
        return {};
    }

    type State = Record<string, any>;

    type ManifestType = typeof manifest;

    type Instance = {
        [k in keyof ManifestType]: InstanceType<ManifestType[k][0]>;
    };
}
