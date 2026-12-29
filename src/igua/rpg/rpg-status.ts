import { blendColorDelta } from "../../lib/color/blend-color";
import { Integer, PercentInt, RgbInt } from "../../lib/math/number-alias-types";
import { Rng } from "../../lib/math/rng";
import { Force } from "../../lib/types/force";
import { PropertiesLike } from "../../lib/types/properties-like";
import { RpgAttack } from "./rpg-attack";
import { RpgCutscene } from "./rpg-cutscene";
import { RpgFaction } from "./rpg-faction";

export namespace RpgStatus {
    const Consts = {
        FullyPoisonedHealth: 5,
    };

    export interface Defenses {
        physical: PercentInt;
        overheat: PercentInt;
    }

    export namespace BodyPart {
        export interface Model {
            defenses: Defenses;
        }

        export const defenseless: Model = {
            defenses: {
                physical: 0,
                overheat: 0,
            },
        };
    }

    export interface Model {
        faction: RpgFaction;
        health: number;
        healthMax: number;
        invulnerable: number;
        invulnerableMax: number;
        pride: number;
        conditions: {
            fairy: {
                count: Integer;
            };
            helium: {
                ballonDrainFactor: PercentInt;
                ballons: Ballon[];
                value: Integer;
                max: Integer;
            };
            poison: {
                damageScale: Integer;
                rateFactor: PercentInt;
                immune: boolean;
                level: number;
                levelMax: number;
                ticksCount: Integer;
                value: number;
                max: number;
            };
            wetness: {
                tint: RgbInt;
                value: Integer;
                max: Integer;
            };
            overheat: {
                value: Integer;
                max: Integer;
            };
        };
        damageFactor: PercentInt;
        guardingDefenses: Defenses;
        defenses: Defenses;
        styleDefenses: Record<RpgAttack.Style, PercentInt>;
        recoveries: {
            wetness: Integer;
        };
        quirks: {
            ailmentsRecoverWhileCutsceneIsPlaying: boolean;
            receivesDamageWhileCutsceneIsPlaying: boolean;
            incrementsAttackerPrideOnDamage: boolean;
            emotionalDamageIsFatal: boolean;
            roundReceivedDamageUp: boolean;
            guardedDamageIsFatal: boolean;
            isImmuneToPlayerMeleeAttack: boolean;
            // Feels weird that this quirk is not handled by any of the "methods" in RpgStatus
            // But maybe it is OK.
            successfulAttacksRewardExperience: boolean;
        };
        // TODO name is kind of strange
        // In reality, these are kind of like quirks that
        // can change very frequently
        state: {
            overheatValueThisTick: Integer;
            ballonHealthMayDrain: boolean;
            isGuarding: boolean;
        };
    }

    export type ConditionId = keyof PropertiesLike<Model["conditions"], { value: Integer; max: Integer }>;

    export interface Ballon {
        health: Integer;
        healthMax: Integer;
        seed: Integer;
    }

    export function createBallon(): Ballon {
        return {
            health: 100 * 800,
            healthMax: 100 * 800,
            seed: Rng.intc(8_000_000, 24_000_000),
        };
    }

    export enum DamageKind {
        Physical,
        Poison,
        Emotional,
        Overheat,
    }

    export interface Effects {
        ballonHealthDepleted(ballon: Ballon): void;
        ballonCreated(ballon: Ballon): void;
        healed(value: number, delta: number): void;
        tookDamage(
            remainingHealth: Integer,
            physicalDamage: Integer,
            emotionalDamage: Integer,
            poisonDamage: Integer,
            overheatDamage: Integer,
            attacker: Model | null,
            attack: RpgAttack.Model | null,
        ): void;
        died(attacker: Model | null): void;
    }

    interface DamageAccepted {
        rejected: false;
        attacker: RpgStatus.Model | null;
        ambient?: boolean;
        damaged?: boolean;
    }

    interface DamageRejected {
        rejected: true;
        wrongFaction?: boolean;
        invulnerable?: boolean;
        doesntReceiveDamageWhileCutsceneIsPlaying?: boolean;
    }

    export type DamageResult = DamageAccepted | DamageRejected;

    export const Methods = {
        tick(model: Model, effects: Effects, count: number) {
            model.invulnerable = Math.max(0, model.invulnerable - 1);
            model.state.overheatValueThisTick = 0;

            if (RpgCutscene.isPlaying && !model.quirks.ailmentsRecoverWhileCutsceneIsPlaying) {
                return;
            }

            if (model.conditions.poison.level > 0) {
                if (model.health > Consts.FullyPoisonedHealth) {
                    const previous = model.health;
                    const factor = 1 / (Math.max(1, model.conditions.poison.rateFactor) / 100);
                    const maxTick = Math.max(1, Math.round(120 * factor));
                    const secondDamageTick = Math.min(maxTick - 1, Math.round(40 * factor));
                    const rawDamagePerTick = (model.conditions.poison.level / 2) * model.conditions.poison.damageScale;

                    if (model.conditions.poison.ticksCount % maxTick === 0) {
                        model.health = Math.max(
                            Consts.FullyPoisonedHealth,
                            model.health
                                - Math.ceil(rawDamagePerTick),
                        );
                    }
                    if (model.conditions.poison.ticksCount % maxTick === secondDamageTick) {
                        model.health = Math.max(
                            Consts.FullyPoisonedHealth,
                            model.health
                                - Math.floor(rawDamagePerTick),
                        );
                    }

                    const diff = previous - model.health;

                    if (diff > 0) {
                        effects.tookDamage(
                            model.health,
                            0,
                            0,
                            diff,
                            0,
                            null,
                            null,
                        );
                    }
                }

                model.conditions.poison.ticksCount++;
            }
            else {
                model.conditions.poison.ticksCount = -1;
            }

            if (count % 20 === 0) {
                model.conditions.helium.value = Math.max(
                    0,
                    Math.min(model.conditions.helium.max, model.conditions.helium.value) - 1,
                );
            }
            if (count % 15 === 0) {
                model.conditions.poison.value = Math.max(
                    0,
                    Math.min(model.conditions.poison.max, model.conditions.poison.value) - 1,
                );
            }
            if (count % 4 === 0) {
                model.conditions.wetness.value = Math.max(
                    0,
                    Math.min(model.conditions.wetness.max, model.conditions.wetness.value) - model.recoveries.wetness,
                );
                model.conditions.overheat.value = Math.max(
                    0,
                    Math.min(model.conditions.overheat.max, model.conditions.overheat.value) - 1,
                );
            }
            if (model.state.ballonHealthMayDrain) {
                const healthDelta = -Math.max(1, model.conditions.helium.ballonDrainFactor);

                let i = 0;
                while (i < model.conditions.helium.ballons.length) {
                    const ballon = model.conditions.helium.ballons[i];
                    ballon.health = Math.max(0, ballon.health + healthDelta);
                    if (ballon.health === 0) {
                        model.conditions.helium.ballons.splice(i, 1);
                        effects.ballonHealthDepleted(ballon);
                    }
                    else {
                        i++;
                    }
                }
            }
        },

        damage(
            target: Model,
            targetBodyPart: BodyPart.Model,
            targetEffects: Effects,
            attack: RpgAttack.Model,
            attacker: RpgStatus.Model | null = null,
        ): DamageResult {
            if (
                RpgCutscene.isPlaying
                && !target.quirks.receivesDamageWhileCutsceneIsPlaying
                && !attack.quirks.ignoreCutscenePlaying
            ) {
                return { rejected: true, doesntReceiveDamageWhileCutsceneIsPlaying: true };
            }

            if (!isTargetFactionOkForAttack(attacker, target, attack)) {
                return { rejected: true, wrongFaction: true };
            }

            if (attack.quirks.isPlayerMeleeAttack && target.quirks.isImmuneToPlayerMeleeAttack) {
                return { rejected: true, invulnerable: true };
            }

            const ambient = !attack.quirks.isPlayerClawMeleeAttack && !attack.quirks.isPlayerMeleeAttack
                && attack.physical === 0 && attack.emotional === 0;

            const conditions = target.invulnerable === 0
                && (attack.conditions.helium > 0
                    || attack.conditions.poison.value > 0
                    || attack.conditions.wetness.value > 0
                    || attack.conditions.overheat.value > 0);

            let overheatAttack = 0;

            if (conditions) {
                target.conditions.helium.value += attack.conditions.helium;
                if (target.conditions.helium.value >= target.conditions.helium.max) {
                    target.conditions.helium.value = 0;
                    RpgStatus.Methods.createBallon(target, targetEffects);
                }

                if (attack.conditions.wetness.value > 0) {
                    target.conditions.overheat.value = Math.max(
                        0,
                        target.conditions.overheat.value - attack.conditions.wetness.value,
                    );
                    if (target.conditions.wetness.value === 0) {
                        target.conditions.wetness.tint = attack.conditions.wetness.tint;
                    }
                    else {
                        target.conditions.wetness.tint = blendColorDelta(
                            target.conditions.wetness.tint,
                            attack.conditions.wetness.tint,
                            Math.min(255, 4 + Math.max(attack.conditions.wetness.value - 30, 0)),
                        );
                    }
                }
                target.conditions.wetness.value = Math.min(
                    target.conditions.wetness.value + attack.conditions.wetness.value,
                    target.conditions.wetness.max,
                );

                const overheatValue = Math.max(
                    0,
                    attack.conditions.overheat.value - target.state.overheatValueThisTick,
                );

                target.state.overheatValueThisTick += overheatValue;

                target.conditions.overheat.value = Math.min(
                    target.conditions.overheat.value + overheatValue,
                    target.conditions.overheat.max - (target.invulnerable > 0 ? 1 : 0),
                );

                if (target.conditions.overheat.value >= target.conditions.overheat.max) {
                    target.conditions.overheat.value = 0;
                    overheatAttack = attack.conditions.overheat.damage;
                }

                if (!target.conditions.poison.immune) {
                    target.conditions.poison.value += attack.conditions.poison.value;
                    const max = Math.max(1, target.conditions.poison.max);

                    while (target.conditions.poison.value >= max) {
                        if (target.conditions.poison.level >= attack.conditions.poison.maxLevel) {
                            target.conditions.poison.value = max - 1;
                            break;
                        }

                        target.conditions.poison.value = Math.max(
                            0,
                            target.conditions.poison.value - target.conditions.poison.max,
                        );
                        target.conditions.poison.level = Math.min(
                            target.conditions.poison.levelMax,
                            target.conditions.poison.level + 1,
                        );
                    }
                }
            }

            // TODO warn when amount is not an integer

            if (attack.physical === 0 && attack.emotional === 0 && overheatAttack === 0) {
                return { rejected: false, ambient, attacker };
            }

            if (target.invulnerable > 0) {
                return { rejected: true, invulnerable: true };
            }

            const styleDefense = getStyleDefense(attack.styles, target.styleDefenses);

            const canBeFatal = !target.state.isGuarding || target.quirks.guardedDamageIsFatal || target.health <= 1;

            const damageFactor = attacker?.damageFactor ?? 100;

            const takeDamageContext = TakeDamageContext.get(target);

            const tookEmotionalDamage = takeDamage(
                attack.emotional,
                damageFactor,
                canBeFatal && target.quirks.emotionalDamageIsFatal,
                // TODO emotional defense
                0,
                0,
                styleDefense,
                takeDamageContext,
            );

            const tookPhysicalDamage = takeDamage(
                attack.physical,
                damageFactor,
                canBeFatal,
                sumDefense(target.defenses.physical, targetBodyPart.defenses.physical, 0),
                sumDefense(target.guardingDefenses.physical, targetBodyPart.defenses.physical, 0),
                styleDefense,
                takeDamageContext,
            );

            // TODO copy-paste feels bad
            const tookOverheatDamage = takeDamage(
                overheatAttack,
                damageFactor,
                canBeFatal,
                sumDefense(target.defenses.overheat, targetBodyPart.defenses.overheat, 0),
                sumDefense(target.guardingDefenses.overheat, targetBodyPart.defenses.overheat, 0),
                styleDefense,
                takeDamageContext,
            );

            const totalDamageTaken = tookEmotionalDamage + tookPhysicalDamage + tookOverheatDamage;

            if (takeDamageContext.protectedByFairy) {
                // TODO should this have an "effect"?
                target.conditions.fairy.count = Math.max(0, target.conditions.fairy.count - 1);
            }

            const damaged = totalDamageTaken > 0;
            target.invulnerable = target.invulnerableMax;

            if (totalDamageTaken <= -1) {
                targetEffects.healed(target.health, -totalDamageTaken);
            }
            else {
                targetEffects.tookDamage(
                    target.health,
                    tookPhysicalDamage,
                    tookEmotionalDamage,
                    0,
                    tookOverheatDamage,
                    attacker,
                    attack,
                );
            }

            if (damaged && target.health <= 0) {
                targetEffects.died(attacker);
            }

            if (damaged && attacker && target.quirks.incrementsAttackerPrideOnDamage) {
                attacker.pride++;
            }

            return { rejected: false, ambient, damaged, attacker };
        },

        heal(
            model: Model,
            effects: Effects,
            amount: number,
            mode: "prevent_overheal" | "allow_overheal",
        ) {
            // TODO warn when amount is not an integer

            const previous = model.health;
            model.health = Math.min(
                Math.max(model.health, mode === "prevent_overheal" ? model.healthMax : Number.MAX_SAFE_INTEGER),
                model.health + amount,
            );
            const diff = model.health - previous;

            effects.healed(model.health, diff);
        },

        createBallon(model: Model, effects: Effects) {
            const ballon = createBallon();
            model.conditions.helium.ballons.push(ballon);
            effects.ballonCreated(ballon);
        },
    };

    function getStyleDefense(
        attackStyles: ReadonlySet<RpgAttack.Style>,
        styleDefenses: RpgStatus.Model["styleDefenses"],
    ): PercentInt {
        if (attackStyles.size < 1) {
            return 0;
        }

        let max = 0;
        let sum = 0;

        for (const style of attackStyles) {
            const defense = styleDefenses[style] ?? 0;
            max = Math.max(max, defense);
            sum += defense;
        }

        return Math.min(sum, max >= 100 ? 100 : 99);
    }

    function sumDefense(a: Integer, b: Integer, c: Integer) {
        return Math.min(a + b + c, Math.max(a, b, c) >= 100 ? 100 : 99);
    }

    function takeDamage(
        rawAmount: Integer,
        amountFactor: PercentInt,
        canBeFatal: boolean,
        defense: PercentInt,
        guardingDefense: PercentInt,
        styleDefense: PercentInt,
        context: TakeDamageContext,
    ) {
        const target = context.target;

        const amount = Math.round(rawAmount * (amountFactor / 100));
        const totalDefense: PercentInt = sumDefense(
            defense,
            target.state.isGuarding ? guardingDefense : 0,
            styleDefense,
        );

        const minimumDamage = totalDefense >= 100 ? 0 : Math.sign(amount);
        const defenseNumerator = totalDefense >= 0 ? 100 - totalDefense : totalDefense;

        const damage = Math.max(
            defenseNumerator < 0 ? Number.MIN_SAFE_INTEGER : minimumDamage,
            Math[target.quirks.roundReceivedDamageUp ? "ceil" : "floor"](
                amount * (defenseNumerator / 100),
            ),
        );

        const minimumHealthAfterDamage = Math.min(canBeFatal ? 0 : 1, target.health);

        const next = Math.min(
            Math.max(target.health, target.healthMax),
            Math.max(minimumHealthAfterDamage, target.health - damage),
        );
        let damageTaken = target.health - next;

        if (damageTaken > 0) {
            if (target.conditions.fairy.count >= 1) {
                context.protectedByFairy = true;
                damageTaken = 0;
            }
            else {
                target.health = next;
            }
        }

        return damageTaken;
    }

    interface TakeDamageContext {
        target: Model;
        protectedByFairy: boolean;
    }

    namespace TakeDamageContext {
        const context: TakeDamageContext = { target: Force<Model>(), protectedByFairy: false };

        export function get(target: Model) {
            context.target = target;
            context.protectedByFairy = false;
            return context;
        }
    }
}

function isTargetFactionOkForAttack(
    attacker: RpgStatus.Model | null,
    target: RpgStatus.Model,
    attack: RpgAttack.Model,
) {
    if (attack.versus === "anyone") {
        return true;
    }

    if (attack.versus === target.faction) {
        return true;
    }

    return attacker
        && attack.versus === "opposing_faction"
        && RpgFaction.getOpposingFaction(attacker.faction) === target.faction;
}
