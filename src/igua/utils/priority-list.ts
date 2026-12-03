export class PriorityList<TValue, TNone = null> {
    constructor(private readonly _none: TNone) {
        this._currentValue = _none;
    }

    private _valuesByPriority: Record<number, TValue[]> = {};
    private _priorities = new Array<number>();
    private _currentValue: TValue | TNone;

    add(value: TValue, priority: number): PriorityList.Entry {
        if (!this._priorities.includes(priority)) {
            this._priorities.push(priority);
        }
        this._valuesByPriority[priority] ??= [];
        this._valuesByPriority[priority].push(value);
        this._updateCurrentValue();

        const remove = () => {
            const values = this._valuesByPriority[priority];
            if (!values) {
                return;
            }
            values.removeFirst(value);
            this._updateCurrentValue();
        };

        return {
            remove,
        };
    }

    clear() {
        this._valuesByPriority = {};
        this._updateCurrentValue();
    }

    get value() {
        return this._currentValue;
    }

    private _updateCurrentValue() {
        this._priorities.sort((a, b) => b - a);
        for (const priority of this._priorities) {
            const values = this._valuesByPriority[priority];
            if (values?.length) {
                this._currentValue = values.last;
                return;
            }
        }

        this._currentValue = this._none;
        return;
    }
}

export namespace PriorityList {
    export interface Entry {
        remove(): void;
    }
}
