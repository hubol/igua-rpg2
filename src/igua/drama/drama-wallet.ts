import { Container } from "pixi.js";
import { objText } from "../../assets/fonts";
import { Coro } from "../../lib/game-engine/routines/coro";
import { factor, interpv, interpvr } from "../../lib/game-engine/routines/interp";
import { sleep } from "../../lib/game-engine/routines/sleep";
import { Rng } from "../../lib/math/rng";
import { VectorSimple } from "../../lib/math/vector-type";
import { container } from "../../lib/pixi/container";
import { range } from "../../lib/range";
import { Cutscene } from "../globals";
import { mxnDestroyAfterSteps } from "../mixins/mxn-destroy-after-steps";
import { mxnSpeaker } from "../mixins/mxn-speaker";
import { mxnYell } from "../mixins/mxn-yell";
import { objFigureValuable } from "../objects/figures/obj-figure-valuable";
import { playerObj } from "../objects/obj-player";
import { objValuable } from "../objects/obj-valuable";
import { Rpg } from "../rpg/rpg";
import { RpgEconomy } from "../rpg/rpg-economy";
import { RpgPlayerWallet } from "../rpg/rpg-player-wallet";
import { ValuableChangeMaker } from "../systems/valuable-change-maker";
import { DramaItem } from "./drama-item";
import { DramaLib } from "./drama-lib";
import { ask, show } from "./show";

function getCurrencyToSpawn(total: number) {
    const counts = ValuableChangeMaker.solveCounts(total);
    return Rng.shuffle(
        Object.entries(counts).flatMap(([currencyType, count]) =>
            range(count).map(() => currencyType as RpgEconomy.Valuables.Kind)
        ),
    );
}

function* rewardValuables(
    total: number,
    reason: RpgPlayerWallet.EarnReason = "default",
    transferConfig?: Partial<DramaItem.TransferConfig>,
) {
    const config = DramaItem.getTransferConfig(transferConfig);
    const currencyToSpawn = getCurrencyToSpawn(total);
    const msDelayGenerator = generateMsDelayBetweenValuables();

    for (const currency of currencyToSpawn) {
        objValuable(currency, undefined, reason)
            .at(DramaLib.Speaker.getWorldCenter(config.speakerObj))
            .mixin(mxnValuableMotion, config.playerObj)
            .handles("motion:ready", self => self.collectableOnlyIfPlayerHasControl = false)
            .show();
        yield sleep(config.speed === "default" ? msDelayGenerator.next().value! : 33);
    }
    yield sleep(config.speed === "default" ? 800 - (msDelayGenerator.next().value!) : 100);
}

const walletDummyObj = container().mixin(mxnSpeaker, {
    name: "Your Wallet",
    tintPrimary: 0x00ff00,
    tintSecondary: 0x000000,
});

const showEarningsDialogCurrencyIds = new Set<RpgEconomy.Currency.Id>(["rescue_credits", "homunculus_bucks"]);
const showEarningsOverPlayerHeadCurrencyIds = new Set<RpgEconomy.Currency.Id>(["casino_pity"]);

function* earn(
    id: RpgEconomy.Currency.Id,
    amount: number,
    reason: RpgPlayerWallet.EarnReason = "default",
    transferConfig?: Partial<DramaItem.TransferConfig>,
) {
    if (id === "valuables") {
        yield* rewardValuables(amount, reason, transferConfig);
        return;
    }

    Rpg.wallet.earn(id, amount, reason);

    if (showEarningsOverPlayerHeadCurrencyIds.has(id)) {
        const textObj = objText.MediumIrregular(`+${RpgEconomy.Offer.toString(amount, id)}`, { tint: 0x303030 })
            .anchored(0.5, 1)
            .step(self => self.y -= 1)
            .mixin(mxnDestroyAfterSteps, 280);

        mxnYell.applyOverheadPosition(playerObj, textObj);

        textObj.show();
    }

    if (showEarningsDialogCurrencyIds.has(id)) {
        yield* showWalletMessage(`Received ${RpgEconomy.Offer.toString(amount, id)}.`);
    }
}

function* showWalletMessage(message: string) {
    // TODO need to invent speaker push/pop?
    const previousSpeaker = DramaLib.Speaker.current;
    Cutscene.setCurrentSpeaker(walletDummyObj);
    yield sleep(500);
    yield* show(message);
    if (previousSpeaker) {
        Cutscene.setCurrentSpeaker(previousSpeaker);
    }
    yield sleep(500);
}

function* spend(
    offer: RpgEconomy.Offer,
    reason: RpgPlayerWallet.SpendReason = "default",
) {
    if (offer.currency === "valuables") {
        yield* spendValuables(offer.price, reason);
    }
    else {
        Rpg.wallet.spend(offer.currency, offer.price, reason);
        yield* showWalletMessage(`Spent ${RpgEconomy.Offer.toString(offer.price, offer.currency)}.`);
    }
}

/** Before calling this function, you must assert that the player has the demanded amount */
function* spendValuables(
    total: number,
    reason: RpgPlayerWallet.SpendReason = "default",
) {
    const valuableSpenderObj = objValuableSpender(
        total,
        (kind) => Rpg.wallet.spend("valuables", RpgEconomy.Valuables.Values[kind], reason),
    )
        .show();

    yield () => valuableSpenderObj.destroyed;
}

function* askSpendValuables(
    question: string,
    total: number,
    reason: RpgPlayerWallet.SpendReason = "default",
) {
    if (Rpg.wallet.count("valuables") < total) {
        yield* ask(question, "I can't afford it");
        return false;
    }

    if (yield* ask(question)) {
        yield* spendValuables(total, reason);
        return true;
    }

    return false;
}

function createSpentValuables(total: number) {
    return objValuableSpender(total, () => {}).show();
}

function createSpentCurrency(id: RpgEconomy.Currency.Id, total: number) {
    if (id === "valuables") {
        objValuableSpender(total, () => {}).show();
    }
    // TODO render non-valuables?
}

function objValuableSpender(total: number, onSpend: (valuablesKind: RpgEconomy.Valuables.Kind) => void) {
    const currentSpeaker = DramaLib.Speaker.current;
    const currencyToSpawn = getCurrencyToSpawn(total);
    const msDelayGenerator = generateMsDelayBetweenValuables();

    return container()
        .coro(function* (self) {
            for (const currency of currencyToSpawn) {
                objFigureValuable(currency)
                    .at(playerObj)
                    .mixin(mxnValuableMotion, DramaLib.Speaker.getWorldCenter(currentSpeaker))
                    .handles("motion:ready", self =>
                        self.coro(function* () {
                            yield* Coro.race([
                                sleep(300),
                                () => Boolean(currentSpeaker && self.collides(currentSpeaker)),
                            ]);

                            onSpend(currency);

                            self.objFigureValuable.methods.collectFx();
                            self.destroy();
                        }))
                    .show();
                yield sleep(msDelayGenerator.next().value!);
            }
            yield sleep(800 - (msDelayGenerator.next().value!));
            self.destroy();
        });
}

function* generateMsDelayBetweenValuables() {
    let ms = 250;
    let atThresholdCount = 0;

    while (true) {
        yield ms;

        if (atThresholdCount > 50) {
            ms = Math.max(70, ms - 1);
        }
        else if (ms === 100) {
            atThresholdCount++;
        }
        else {
            ms = Math.max(100, ms - 6);
        }
    }
}

function mxnValuableMotion(obj: Container, targetPosition: VectorSimple) {
    return obj
        .scaled(0, 0)
        .dispatches<"motion:ready">()
        .coro(function* (self) {
            let steps = Rng.int(0, 1000);
            const wiggle = container().step(() => obj.pivot.x = Math.round(Math.sin(steps++ * 0.2) * 4)).show(obj);

            yield* Coro.all([
                interpv(obj.scale).steps(3).to(1, 1).over(100),
                interpvr(obj).factor(factor.sine).translate(0, -100).over(500),
            ]);

            wiggle.destroy();

            self.dispatch("motion:ready");

            for (let ms = 300; ms >= 33; ms -= 50) {
                yield interpvr(obj).factor(factor.sine).to(targetPosition).over(ms);
            }
        });
}

export const DramaWallet = {
    askSpendValuables,
    createSpentCurrency,
    createSpentValuables,
    rewardValuables,
    spendValuables,
    spend,
    earn,
};
