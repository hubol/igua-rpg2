import { DataRespawnConfiguration } from "../data/data-respawn-configuration";

export class RpgPlayerRespawnConfigurations {
    constructor(private readonly _state: RpgPlayerRespawnConfigurations.State) {
    }

    unlock(id: DataRespawnConfiguration.Id) {
        this._state.availableIds.add(id);
    }

    isUnlocked(id: DataRespawnConfiguration.Id) {
        return this._state.availableIds.has(id);
    }

    unlockAndSet(id: DataRespawnConfiguration.Id) {
        this.unlock(id);
        this.currentId = id;
    }

    get currentId() {
        return this._state.currentId;
    }

    set currentId(id) {
        this._state.currentId = id;
    }

    static createState(): RpgPlayerRespawnConfigurations.State {
        return {
            availableIds: new Set<DataRespawnConfiguration.Id>(),
            currentId: "Indiana.University.Nurse",
        };
    }
}

export namespace RpgPlayerRespawnConfigurations {
    export interface State {
        availableIds: Set<DataRespawnConfiguration.Id>;
        currentId: DataRespawnConfiguration.Id;
    }
}
