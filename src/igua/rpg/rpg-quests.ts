import { Integer } from "../../lib/math/number-alias-types";
import { PseudoRng, Rng } from "../../lib/math/rng";
import { CacheMap } from "../../lib/object/cache-map";
import { clone } from "../../lib/object/clone";
import { DataQuest } from "../data/data-quest";
import { RpgExperienceRewarder } from "./rpg-experience-rewarder";

export class RpgQuests {
    private readonly _cacheMap = new CacheMap((questId: DataQuest.Id) => {
        const data = DataQuest.getById(questId);
        const flags = data.flags ? clone(data.flags) : null;
        const state = this._state[questId] ?? (this._state[questId] = RpgQuest.createState(flags));
        // @ts-expect-error
        return new RpgQuest(state, data, this._reward);
    });

    constructor(
        private readonly _state: RpgQuests.State,
        private readonly _reward: RpgExperienceRewarder,
    ) {
    }

    getById<TId extends DataQuest.Id>(id: TId): RpgQuest<TId> {
        return this._cacheMap.get(id) as RpgQuest<TId>;
    }

    static createState(): RpgQuests.State {
        return {};
    }
}

namespace RpgQuests {
    export type State = Partial<Record<DataQuest.Id, RpgQuest.State<unknown>>>;
}

const prng = new PseudoRng();

export class RpgQuest<TId extends DataQuest.Id | unknown = unknown> {
    constructor(
        private readonly _state: RpgQuest.State<DataQuest.Flags<TId>>,
        private readonly _data: DataQuest.Model<DataQuest.Flags<TId>, DataQuest.Items<TId>>,
        private readonly _reward: RpgExperienceRewarder,
    ) {
    }

    readonly data = (() => {
        const self = this;
        return ({
            items: self._data.items,
        });
    })();

    get flags(): DataQuest.Flags<TId> {
        return this._state.flags;
    }

    peekCompletionReward(): RpgQuest.Reward {
        const reward = this._data.reward;
        const isFirstCompletion = this._state.timesCompleted === 0;

        if (reward.kind === "nothing") {
            return isFirstCompletion || reward.countCompletions === "always"
                ? { drops: [], isExtended: false }
                : null;
        }

        if (reward.kind === "single") {
            return isFirstCompletion || reward.countCompletions === "always"
                ? {
                    drops: isFirstCompletion ? DataQuest.Reward.Drop.flatten(reward.drop) : [],
                    isExtended: false,
                }
                : null;
        }

        if (reward.kind === "repeat") {
            // TODO not sure semantics of isExtended for repeat rewards
            return { drops: DataQuest.Reward.Drop.flatten(reward.drop), isExtended: false };
        }

        if (reward.kind === "shuffle") {
            const seriesCount = Math.floor(this._state.timesCompleted / reward.drops.length);
            prng.seed = this._state.seed + 999 * seriesCount;
            const shuffled = prng.shuffle([...reward.drops]);
            const drop = shuffled[this._state.timesCompleted % reward.drops.length];
            return { drops: DataQuest.Reward.Drop.flatten(drop), isExtended: seriesCount >= 1 };
        }

        let drop = reward.drops[this._state.timesCompleted] ?? null;
        let isExtended = false;

        if (!drop && reward.extend) {
            drop = reward.extend.drop;
            isExtended = true;
        }

        if (!drop) {
            return null;
        }

        return {
            drops: DataQuest.Reward.Drop.flatten(drop),
            isExtended,
        };
    }

    complete(): RpgQuest.Reward {
        const reward = this.peekCompletionReward();
        if (reward) {
            this._state.timesCompleted += 1;
            this._reward.quest.onComplete(this._state.timesCompleted, reward?.isExtended ?? false);
        }

        return reward;
    }

    get timesCompleted() {
        return this._state.timesCompleted;
    }

    get everCompleted() {
        return Boolean(this.timesCompleted);
    }

    get isCompletable() {
        return !this.everCompleted || this.peekCompletionReward() !== null;
    }

    static createState<TFlags>(initialFlags: TFlags): RpgQuest.State<TFlags> {
        return {
            timesCompleted: 0,
            flags: initialFlags,
            seed: Rng.int(214748364, 2147483647),
        };
    }
}

export namespace RpgQuest {
    export interface State<TFlags> {
        timesCompleted: Integer;
        flags: TFlags;
        seed: Integer;
    }

    export type Reward = { drops: DataQuest.Reward.Drop.Type.Flattened; isExtended: boolean } | null;
}
