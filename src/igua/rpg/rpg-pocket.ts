import { Logger } from "../../lib/game-engine/logger";
import { Integer } from "../../lib/math/number-alias-types";
import { Rng } from "../../lib/math/rng";
import { Force } from "../../lib/types/force";
import { DataPocketItem } from "../data/data-pocket-item";
import { RpgExperience } from "./rpg-experience";
import { RpgPlayerAggregatedBuffs } from "./rpg-player-aggregated-buffs";

export class RpgPocket {
    private readonly _slotObjects: RpgPocketSlot[] = [];

    constructor(
        private readonly _state: RpgPocket.State,
        private readonly _experience: RpgExperience,
        private readonly _buffs: RpgPlayerAggregatedBuffs,
    ) {
    }

    private get _slots() {
        const slotsCount = Math.max(1, 1 + this._buffs.getAggregatedBuffs().pocket.bonusSlotCount);

        while (this._slotObjects.length < slotsCount) {
            const index = this._slotObjects.length;
            if (!this._state.slots[index]) {
                this._state.slots[index] = RpgPocketSlot.createState();
            }
            this._slotObjects[index] = new RpgPocketSlot(this._state.slots[index]);
        }

        this._state.slots.length = slotsCount;
        this._slotObjects.length = slotsCount;

        return this._slotObjects;
    }

    get slots(): ReadonlyArray<RpgPocketSlot> {
        return this._slots;
    }

    empty(reason: RpgPocket.RemoveReason = "default") {
        let totalItems = 0;

        const items = DataPocketItem.ids
            .reduce((obj, pocketItemId) => {
                obj[pocketItemId] = 0;
                return obj;
            }, {} as Record<RpgPocket.Item, Integer>);

        for (const slot of this.slots) {
            const { item, count } = slot.empty();
            if (item !== null) {
                items[item] += count;
                totalItems += count;
            }
        }

        // TODO wonder if the calls to these should be in RpgPocketSlot
        this._experience.reward.pocket.onRemoveItems(totalItems, reason);

        return {
            items,
            totalItems,
        };
    }

    receive(item: RpgPocket.Item) {
        let result = Force<RpgPocketSlot.ReceiveResult>();
        const count = 1 + (Rng.float(100) <= this._buffs.getAggregatedBuffs().pocket.receiveBonusChance ? 1 : 0);

        for (let i = 0; i < count; i++) {
            const slot = this.findSlotThatCanReceive(item) ?? this.slots[0];
            result = slot.receive(item);

            this._experience.reward.pocket.onReceive(result);
        }

        return {
            ...result,
            bonusCount: count - 1,
        };
    }

    has(item: RpgPocket.Item, count: number) {
        for (const slot of this._slots) {
            if (slot.item === item) {
                count -= slot.count;
            }
        }

        return count <= 0;
    }

    count(item: RpgPocket.Item) {
        let count = 0;
        for (const slot of this._slots) {
            if (slot.item === item) {
                count += slot.count;
            }
        }

        return count;
    }

    get totalItemsCount() {
        let totalItemsCount = 0;

        for (const slot of this._slots) {
            if (slot.item !== null) {
                totalItemsCount += slot.count;
            }
        }

        return totalItemsCount;
    }

    get isEmpty() {
        return this.totalItemsCount < 1;
    }

    get uniqueItems(): Set<RpgPocket.Item> {
        return new Set(
            this._slots
                .filter(slot => slot.count > 0 && slot.item)
                .map(slot => slot.item!),
        );
    }

    remove(item: RpgPocket.Item, removedCount: number, reason: RpgPocket.RemoveReason = "default") {
        for (const slot of this._slots) {
            if (slot.item === item) {
                const slotRemovedCount = Math.min(removedCount, slot.count);
                slot.remove(slotRemovedCount);
                removedCount -= slotRemovedCount;
                this._experience.reward.pocket.onRemoveItems(slotRemovedCount, reason);
            }
            if (removedCount < 0) {
                Logger.logAssertError(
                    "RpgPocket.Methods.remove",
                    new Error(`removedCount should not be < 0, got ${removedCount}`),
                    { state: this._state, item, count: removedCount },
                );
            }
            else if (removedCount === 0) {
                return;
            }
        }
    }

    removeAll(item: RpgPocket.Item, reason: RpgPocket.RemoveReason = "default") {
        const count = this.count(item);
        this.remove(item, count, reason);
        return count;
    }

    findSlotThatCanReceive(item: RpgPocket.Item) {
        for (const slot of this.slots) {
            if (slot.isEmpty || slot.item === item) {
                return slot;
            }
        }

        return null;
    }

    tryRemoveItemFromRandomSlot() {
        const slot = Rng.item(this.slots);
        if (slot.count > 0) {
            slot.remove(1);
            // TODO might need a special reason, passed in
            this._experience.reward.pocket.onRemoveItems(1, "default");
        }
    }

    static createState(): RpgPocket.State {
        return {
            slots: [RpgPocketSlot.createState()],
        };
    }
}

export namespace RpgPocket {
    export type Item = DataPocketItem.Id;

    export interface State {
        slots: RpgPocketSlot.State[];
    }

    export type EmptyResult = ReturnType<RpgPocket["empty"]>;
    export type ReceiveResult = ReturnType<RpgPocket["receive"]>;

    export type RemoveReason = "default" | "death_tax" | "stash_deposit";
}

export class RpgPocketSlot {
    constructor(private readonly _state: RpgPocketSlot.State) {
    }

    get isEmpty() {
        return this._state.count === 0 || !this._state.item;
    }

    get count() {
        return this._state.count;
    }

    get item() {
        return this._state.item;
    }

    private _setState(item: RpgPocketSlot.State["item"], count: Integer) {
        if (!item && count !== 0) {
            Logger.logContractViolationError("RpgPocketSlot", new Error("item is falsy but count is not 0"), {
                item,
                count,
            });
            count = 0;
        }

        this._state.count = count;
        this._state.item = item;
    }

    empty(): RpgPocketSlot.EmptyResult {
        const result: RpgPocketSlot.EmptyResult = {
            count: this._state.count,
            item: this._state.item,
        };

        this._setState(null, 0);

        return result;
    }

    receive(item: RpgPocket.Item): RpgPocketSlot.ReceiveResult {
        const reset = this.item !== null && this.item !== item;

        if (this.item === null || reset) {
            this._setState(item, 1);
        }
        else {
            this._setState(item, this.count + 1);
        }

        return {
            reset,
            count: this.count,
        };
    }

    receiveCount(item: RpgPocket.Item, count: Integer) {
        for (let i = 0; i < count; i++) {
            this.receive(item);
        }
    }

    remove(removedCount: Integer) {
        const count = Math.max(0, this.count - removedCount);
        const item = count > 0 ? this.item : null;
        this._setState(item, count);
    }

    static createState(): RpgPocketSlot.State {
        return {
            count: 0,
            item: null,
        };
    }
}

export namespace RpgPocketSlot {
    export interface State {
        item: RpgPocket.Item | null;
        count: number;
    }

    export type EmptyResult = State;

    export interface ReceiveResult {
        reset: boolean;
        count: number;
    }
}
