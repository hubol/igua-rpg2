import { Integer, PolarInt } from "../../lib/math/number-alias-types";
import { DataRespawnConfiguration } from "../data/data-respawn-configuration";
import { getDefaultLooks } from "../iguana/get-default-looks";
import { IguanaLooks } from "../iguana/looks";
import { RpgAttack } from "./rpg-attack";
import { RpgExperienceRewarder } from "./rpg-experience-rewarder";
import { RpgFaction } from "./rpg-faction";
import { RpgFacts } from "./rpg-facts";
import { RpgLooseValuables } from "./rpg-loose-valuables";
import { RpgPlayerAggregatedBuffs } from "./rpg-player-aggregated-buffs";
import { RpgPlayerAttributes } from "./rpg-player-attributes";
import { RpgPlayerSpells } from "./rpg-player-spells";
import { RpgPlayerStatus } from "./rpg-player-status";
import { RpgPlayerTemporaryEffects } from "./rpg-player-temporary-effects";
import { RpgPlayerWallet } from "./rpg-player-wallet";
import { RpgPocket } from "./rpg-pocket";
import { RpgRegion } from "./rpg-region";

export class RpgPlayer {
    constructor(
        private readonly _state: RpgPlayer.State,
        readonly attributes: RpgPlayerAttributes,
        private readonly _buffs: RpgPlayerAggregatedBuffs,
        readonly status: RpgPlayerStatus,
        readonly facts: RpgFacts,
        private readonly _reward: RpgExperienceRewarder,
        private readonly _wallet: RpgPlayerWallet,
        private readonly _pocket: RpgPocket,
        private readonly _looseValuables: RpgLooseValuables,
        readonly spells: RpgPlayerSpells,
        readonly temporaryEffects: RpgPlayerTemporaryEffects,
    ) {
    }

    get buffs() {
        return this._buffs.getAggregatedBuffs();
    }

    readonly motion = (() => {
        const player = this;

        return {
            // TODO some of these "motion" modifications are computed in objPlayer. Pick a place!
            get bouncingMinSpeed() {
                return Math.min(4, 2.5 + player.status.conditions.poison.level * 0.25);
            },
        };
    })();

    private _createMeleeDamageProvider(args: {
        physicalDamageProvider: () => Integer;
    }) {
        return (type: "physical" | "emotional") => {
            const convertToEmotional = this.buffs.combat.melee.modifiers.physicalToEmotionalFactor > 0;

            const base = args.physicalDamageProvider();
            let bonusFactor = 0;
            if (
                this.status.conditions.poison.level > 0
                && this.buffs.combat.melee.modifiers.whilePoisonedPhysicalAttackBonusFactor
            ) {
                bonusFactor += this.buffs.combat.melee.modifiers.whilePoisonedPhysicalAttackBonusFactor;
            }
            if (convertToEmotional && type === "emotional") {
                bonusFactor += this.buffs.combat.melee.modifiers.physicalToEmotionalFactor - 100;
            }

            const value = base + Math.max(bonusFactor > 0 ? 1 : 0, Math.ceil(base * (bonusFactor / 100)));

            if (type === "physical") {
                return convertToEmotional ? 0 : value;
            }
            return convertToEmotional ? value : 0;
        };
    }

    readonly meleeFaceAttack = (() => {
        const player = this;
        const damageProvider = this._createMeleeDamageProvider({
            physicalDamageProvider: () =>
                Math.max(
                    1,
                    Math.max(0, 3 + player.attributes.strength * 2)
                        + player.buffs.combat.melee.faceAttack.physical,
                ),
        });

        return RpgAttack.create({
            conditions: {
                get overheat() {
                    return player.buffs.combat.melee.conditions.overheat;
                },
                get poison() {
                    return player.buffs.combat.melee.conditions.poison;
                },
            },
            get emotional() {
                return damageProvider("emotional");
            },
            get physical() {
                return damageProvider("physical");
            },
            versus: "enemy",
            quirks: {
                isPlayerMeleeAttack: true,
            },
        });
    })();

    private _meleeClawAttackPhysicalDamageProvider = () =>
        Math.max(
            1,
            Math.max(0, 5 + this.attributes.strength * 5)
                + this.buffs.combat.melee.clawAttack.physical,
        );

    readonly meleeClawAttack = (() => {
        const player = this;
        const damageProvider = this._createMeleeDamageProvider({
            physicalDamageProvider: this._meleeClawAttackPhysicalDamageProvider,
        });

        return RpgAttack.create({
            conditions: {
                get overheat() {
                    return player.buffs.combat.melee.conditions.overheat;
                },
                get poison() {
                    return player.buffs.combat.melee.conditions.poison;
                },
            },
            get emotional() {
                return damageProvider("emotional");
            },
            get physical() {
                return damageProvider("physical");
            },
            versus: "enemy",
            quirks: {
                // TODO should it have both player melee quirks?
                isPlayerClawMeleeAttack: true,
            },
        });
    })();

    readonly meleeClawWellTimedAttack = (() => {
        const player = this;
        const damageProvider = this._createMeleeDamageProvider({
            physicalDamageProvider: () => {
                const base = this._meleeClawAttackPhysicalDamageProvider();
                const bonus = Math.max(3, Math.ceil(base * 0.3));
                return Math.max(2, base + bonus);
            },
        });

        return RpgAttack.create({
            conditions: {
                get overheat() {
                    return player.buffs.combat.melee.conditions.overheat;
                },
                get poison() {
                    return player.meleeClawAttack.conditions.poison;
                },
            },
            get emotional() {
                return damageProvider("emotional");
            },
            get physical() {
                return damageProvider("physical");
            },
            versus: "enemy",
            quirks: {
                // TODO should it have both player melee quirks?
                isPlayerClawMeleeAttack: true,
            },
        });
    })();

    readonly selfInflictedJumpAttack = (() => {
        const player = this;

        return RpgAttack.create({
            get physical() {
                return player.buffs.motion.jump.takeDamageAmount;
            },
        });
    })();

    get looks() {
        return this._state.looks;
    }

    set looks(value) {
        this._state.looks = value;
    }

    get position() {
        return this._state.position;
    }

    get previousAdventuresCount() {
        return this._state.previousAdventuresCount;
    }

    get startingRegionId() {
        return this._state.startingRegionId;
    }

    get receivedSpellEducation() {
        return this._state.receivedSpellEducation;
    }

    get isRecentlyRevived() {
        const respawnConfigurationData = DataRespawnConfiguration
            .getById(this.attributes.respawnConfigurations.currentId);
        return this.position.sceneName === respawnConfigurationData.sceneName
            && this.position.checkpointName === respawnConfigurationData.checkpointName;
    }

    die() {
        this.temporaryEffects.clear();

        const valuablesCount = this._wallet.count("valuables");
        this._wallet.spend("valuables", valuablesCount);
        const emptied = this._pocket.empty("death_tax");

        this._reward.spirit.onTaxPocketItemsCount(emptied);
        this._reward.spirit.onTaxValuables(valuablesCount);
    }

    revive() {
        this.status.health = this.status.healthMax;
        this.status.conditions.poison.level = Math.min(1, this.status.conditions.poison.level);
        this.status.conditions.poison.value = 0;
        this._looseValuables.nextLifetime();
    }

    setStartingRegion(regionId: RpgRegion.StartingId) {
        const respawnConfigurations = {
            Indiana: "Indiana.University.Nurse",
            Ohio: "Ohio.Cemetery",
        } satisfies Partial<Record<RpgRegion.Id, DataRespawnConfiguration.Id>>;

        this._state.startingRegionId = regionId;
        const configurationid = respawnConfigurations[regionId];
        this.attributes.respawnConfigurations.unlockAndSet(configurationid);
    }

    receiveSpellEducation() {
        this._state.receivedSpellEducation = true;
    }

    static createState(): RpgPlayer.State {
        return {
            receivedSpellEducation: false,
            looks: getDefaultLooks(),
            position: {
                currentRegionId: "OuterSpace",
                facing: 1,
                checkpointName: "",
                sceneName: "",
            },
            previousAdventuresCount: 0,
            startingRegionId: "Indiana",
        };
    }
}

export namespace RpgPlayer {
    export interface State {
        receivedSpellEducation: boolean;
        looks: IguanaLooks.Serializable;
        position: Position;
        previousAdventuresCount: Integer;
        startingRegionId: RpgRegion.StartingId;
    }

    interface Position {
        currentRegionId: RpgRegion.Id;
        facing: PolarInt;
        sceneName: string;
        checkpointName: string;
    }
}
