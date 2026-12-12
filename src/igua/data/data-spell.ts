import { Integer } from "../../lib/math/number-alias-types";
import { RpgAttack } from "../rpg/rpg-attack";
import { RpgPlayerAggregatedBuffs } from "../rpg/rpg-player-aggregated-buffs";
import { DataLib } from "./data-lib";

export namespace DataSpell {
    export type LevelRef = { level: Integer };

    export interface Model {
        name: string;
        attackProvider: (levelRef: LevelRef, buffs: RpgPlayerAggregatedBuffs) => RpgAttack.Model;
    }

    export type Id = "HotPineCone" | "OpenFlopBlindBoxes" | "Meow" | "Fairy" | "Heal";

    export const { manifest, getById, ids: Ids } = DataLib.create(
        "DataSpell",
        {
            HotPineCone: {
                name: "Hot Pine Cone",
                attackProvider: (() => {
                    const values = [0, 1, 1, 2, 2, 2, 3];
                    const damage = [0, 30, 50, 50];

                    return (ref) =>
                        RpgAttack.create({
                            versus: "anyone",
                            conditions: {
                                overheat: {
                                    get value() {
                                        return values[ref.level] ?? values.last;
                                    },
                                    get damage() {
                                        return damage[ref.level]
                                            ?? (damage.last + 5 * (ref.level - (damage.length - 1)));
                                    },
                                },
                            },
                        });
                })(),
            },
            OpenFlopBlindBoxes: {
                name: "Open Blind Boxes",
                attackProvider: (ref) =>
                    RpgAttack.create({
                        versus: "enemy",
                        get emotional() {
                            return 10 + ref.level;
                        },
                    }),
            },
            Meow: {
                name: "Meow",
                attackProvider: (_, buffs) =>
                    RpgAttack.create({
                        versus: "enemy",
                        get emotional() {
                            return buffs.getAggregatedBuffs().combat.spells.esoteric.meowEmotionalAttack;
                        },
                    }),
            },
            Fairy: {
                name: "Summon Firefly",
                attackProvider: () => RpgAttack.create({}),
            },
            Heal: {
                name: "Heal",
                attackProvider: () => RpgAttack.create({}),
            },
            __Fallback__: {
                name: "???",
                attackProvider: () => RpgAttack.create({}),
            },
        } satisfies Record<Id | "__Fallback__", Model>,
    );
}
