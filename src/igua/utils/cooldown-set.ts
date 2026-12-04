import { Integer } from "../../lib/math/number-alias-types";

export class CooldownSet<T extends string> {
    private readonly _availableValues: Set<T>;
    private readonly _cooldownValues = new Array<{ value: T; remainingTicksCount: Integer }>();

    constructor(...availableValues: T[]) {
        this._availableValues = new Set<T>(availableValues);
    }

    tick() {
        for (let i = 0; i < this._cooldownValues.length;) {
            const cooldown = this._cooldownValues[i];
            if (--cooldown.remainingTicksCount <= 0) {
                this._availableValues.add(cooldown.value);
                this._cooldownValues.splice(i, 1);
            }
            else {
                i++;
            }
        }
    }

    isAvailable(value: T) {
        return this._availableValues.has(value);
    }

    get areAnyAvailable() {
        return this._availableValues.size > 0;
    }

    get availableValues() {
        return [...this._availableValues];
    }

    consume(value: T, forTicksCount: Integer) {
        this._availableValues.delete(value);
        this._cooldownValues.push({ value, remainingTicksCount: forTicksCount });
    }
}
