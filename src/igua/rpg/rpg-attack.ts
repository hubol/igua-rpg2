import { Integer, RgbInt } from "../../lib/math/number-alias-types";
import { merge } from "../../lib/object/merge";
import { DeepPartial } from "../../lib/types/deep-partial";
import { RpgFaction } from "./rpg-faction";

export namespace RpgAttack {
    export type Versus = RpgFaction | "anyone" | "opposing_faction";

    export type Style = "mining";

    export interface Model {
        physical: Integer;
        emotional: Integer;
        conditions: {
            helium: Integer;
            poison: {
                value: Integer;
                maxLevel: Integer;
            };
            wetness: {
                value: Integer;
                tint: RgbInt;
            };
            overheat: {
                value: Integer;
                damage: Integer;
            };
        };
        versus: Versus;
        quirks: {
            isPlayerMeleeAttack: boolean;
            isPlayerClawMeleeAttack: boolean;
            ignoreCutscenePlaying: boolean;
        };
        styles: ReadonlySet<Style>;
    }

    const emptyStylesSet = new Set<Style>();

    type PartialModel = Omit<DeepPartial<Model>, "styles"> & { styles?: Iterable<Style> };

    export function create(model: PartialModel): Model {
        return merge(
            {
                physical: model.physical ?? 0,
                emotional: model.emotional ?? 0,
                versus: model.versus ?? "player",
                quirks: {
                    isPlayerClawMeleeAttack: model.quirks?.isPlayerClawMeleeAttack ?? false,
                    isPlayerMeleeAttack: model.quirks?.isPlayerMeleeAttack ?? false,
                    ignoreCutscenePlaying: model.quirks?.ignoreCutscenePlaying ?? false,
                },
                styles: model.styles ? new Set(model.styles) : emptyStylesSet,
            },
            merge(model, {
                conditions: merge({
                    helium: model.conditions?.helium ?? 0,
                    poison: {
                        value: model.conditions?.poison?.value ?? 0,
                        maxLevel: model.conditions?.poison?.maxLevel ?? 999,
                    },
                    wetness: {
                        value: model.conditions?.wetness?.value ?? 0,
                        tint: model.conditions?.wetness?.tint ?? 0xffffff,
                    },
                    overheat: {
                        damage: model.conditions?.overheat?.damage ?? 20,
                        value: model.conditions?.overheat?.value ?? 0,
                    },
                }, model.conditions ?? {}),
            }),
        );
    }
}
