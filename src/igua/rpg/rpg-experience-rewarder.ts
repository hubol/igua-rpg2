import { Integer } from "../../lib/math/number-alias-types";
import { Rng } from "../../lib/math/rng";
import { RpgAttack } from "./rpg-attack";
import { RpgExperience } from "./rpg-experience";
import { RpgPlayerAggregatedBuffs } from "./rpg-player-aggregated-buffs";
import { RpgPlayerStatus } from "./rpg-player-status";
import { RpgPocket, RpgPocketSlot } from "./rpg-pocket";

const computerInteractionsToExperience = {
    noop: 1,
    "small_task": 7,
    "medium_task": 14,
    "large_task": 30,
    "xlarge_task": 67,
} satisfies Record<RpgExperienceRewarder.ComputerInteractionKind, Integer>;

const computerCorrectQuizAnswerCountsToExperience = [25, 25, 50, 75];

type SpeakKind = "first_ever" | "first_in_cutscene" | "default";

const speaksToExperience = {
    first_ever: 25,
    first_in_cutscene: 2,
    default: 1,
} satisfies Record<SpeakKind, Integer>;

const rerollCountToExperience = [0, 3, 9, 15, 25, 50, 99];

type IncreaseFn = (amount: Integer) => void;

export class RpgExperienceRewarder {
    constructor(
        private readonly _state: RpgExperience.State,
        private readonly _buffs: RpgPlayerAggregatedBuffs,
        private readonly _status: RpgPlayerStatus,
    ) {
    }

    readonly combat = this._expose("combat", (increase) => ({
        onAttackDamage(attack: RpgAttack.Model, damageDealtToEnemy: Integer) {
            if (attack.quirks.isPlayerClawMeleeAttack) {
                increase(4);
            }
            else if (attack.quirks.isPlayerMeleeAttack) {
                increase(1);
            }
            else {
                // TODO not sure if player should receive XP equal to damage dealt for non-melee attacks. But could be interesting!
                increase(damageDealtToEnemy);
            }
        },
        onEnemyDefeat(enemyLevel: Integer) {
            increase(enemyLevel);
        },
        onPerfectClawAttack(attackExperience: Integer) {
            if (attackExperience) {
                increase(attackExperience);
            }
        },
    }));

    readonly computer = this._expose("computer", (increase) => ({
        onDepositComputerChips(count: Integer) {
            increase(count * 2);
        },
        onInteract(kind: RpgExperienceRewarder.ComputerInteractionKind) {
            increase(computerInteractionsToExperience[kind]);
        },
        onCorrectQuizAnswer(count: Integer) {
            increase(
                computerCorrectQuizAnswerCountsToExperience[count] ?? computerCorrectQuizAnswerCountsToExperience.last,
            );
        },
        onCorrectPracticeQuizAnswer() {
            increase(1);
        },
    }));

    readonly gambling = this._expose("gambling", (increase) => ({
        onOpenBlindBoxes(count: Integer) {
            increase(count * 5);
        },
        onPlaceBet(bet: Integer) {
            increase(bet);
        },
        onWinPrize(prize: Integer) {
            increase(prize);
        },
        onRerollLoot(rerollLootCounts: Integer[]) {
            const count = rerollLootCounts.reduce((sum, next) => sum + next, 0);

            if (count === 0) {
                return;
            }

            const rawExperience = rerollCountToExperience[count];

            const experience = rawExperience
                ? rawExperience
                : (100 + (count - rerollCountToExperience.length) * 25);
            increase(experience);
        },
    }));

    readonly jump = this._expose("jump", (increase) => ({
        onJump(ballonsCount: Integer, specialBonus: Integer) {
            increase(1 + specialBonus + ballonsCount);
        },
    }));

    readonly pocket = this._expose("pocket", (increase) => ({
        onDiscoverStash() {
            increase(20);
        },
        onReceive(result: RpgPocketSlot.ReceiveResult) {
            if (result.count > 0 && result.count % 10 === 0) {
                increase(10);
            }
            else {
                increase(result.reset ? 2 : 1);
            }
        },
        onRemoveItems(count: Integer, reason: RpgPocket.RemoveReason) {
            if (reason === "default") {
                increase(count * 2);
            }
        },
    }));

    readonly quest = this._expose("quest", (increase) => ({
        onComplete(rewardsReceivedCount: Integer, isExtended: boolean) {
            if (isExtended) {
                increase(1);
                return;
            }
            increase(Math.ceil(50 * (1 / Math.pow(2, rewardsReceivedCount - 1))));
        },
    }));

    readonly social = this._expose("social", (increase) => ({
        onNpcSpeak(kind: SpeakKind) {
            increase(speaksToExperience[kind]);
        },
        onTeachFactToClassroom() {
            increase(300);
        },
    }));

    readonly spirit = this._expose("spirit", (increase) => ({
        compute: {
            taxPocketItems(ectoplasmCount: Integer, nonEctoplasmCount: Integer) {
                return nonEctoplasmCount + computeEctoplasmSpiritExperienceValue(ectoplasmCount);
            },
        },
        onTaxPocketItemsCount(emptied: RpgPocket.EmptyResult) {
            const ectoplasmCount = emptied.items["EctoplasmTypeA"] + emptied.items["EctoplasmTypeB"];
            const nonEctoplasmCount = emptied.totalItems - ectoplasmCount;
            increase(this.compute.taxPocketItems(ectoplasmCount, nonEctoplasmCount));
        },
        onTaxValuables(valuablesCount: Integer) {
            increase(valuablesCount);
        },
    }));

    private _getIncreaseAmount(id: RpgExperience.Id, amount: Integer) {
        const isWet = this._status.conditions.wetness.value >= 1;
        const bonus = isWet ? this._buffs.getAggregatedBuffs().experience.bonusFactorWhileWet[id] : 0;
        if (bonus === 0) {
            return amount;
        }

        const raw = amount * (100 + bonus) / 100;
        const asInteger = Math.floor(raw);
        const fraction = raw - asInteger;

        return asInteger + (Rng.float() < fraction ? 1 : 0);
    }

    private _expose<T>(id: RpgExperience.Id, impl: (increase: IncreaseFn) => T) {
        return impl(amount => this._state[id] += this._getIncreaseAmount(id, amount));
    }
}

export namespace RpgExperienceRewarder {
    export type ComputerInteractionKind = "noop" | "small_task" | "medium_task" | "large_task" | "xlarge_task";
}

function computeEctoplasmSpiritExperienceValue(ectoplasmCount: Integer) {
    let experience = 0;
    while (ectoplasmCount >= 100) {
        ectoplasmCount -= 100;
        experience += 399;
    }
    while (ectoplasmCount >= 50) {
        ectoplasmCount -= 50;
        experience += 180;
    }
    while (ectoplasmCount >= 10) {
        ectoplasmCount -= 10;
        experience += 30;
    }
    while (ectoplasmCount >= 5) {
        ectoplasmCount -= 5;
        experience += 13;
    }
    if (ectoplasmCount > 0) {
        experience += ectoplasmCount + 1;
    }
    return experience;
}
