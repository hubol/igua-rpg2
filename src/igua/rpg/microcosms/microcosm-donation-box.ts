import { Integer } from "../../../lib/math/number-alias-types";
import { RpgEconomy } from "../rpg-economy";
import { RpgMicrocosm } from "../rpg-microcosm";

export class MicrocosmDonationBox extends RpgMicrocosm<MicrocosmDonationBox.State> {
    constructor(private readonly _config: MicrocosmDonationBox.Config) {
        super();
    }

    private get _remainingContributionAmount() {
        return Math.max(0, this._config.targetContribution - this._state.contribution);
    }

    get maximumContribution(): RpgEconomy.Offer | null {
        const remainingContribution = this._remainingContributionAmount;

        if (remainingContribution === 0) {
            return null;
        }

        return {
            currency: this._config.currencyId,
            price: remainingContribution,
        };
    }

    contribute(count: Integer) {
        this._state.contribution += count;
    }

    get isTargetContributionMet() {
        return this._remainingContributionAmount <= 0;
    }

    protected createState(): MicrocosmDonationBox.State {
        return {
            contribution: 0,
        };
    }
}

namespace MicrocosmDonationBox {
    export interface State {
        contribution: Integer;
    }

    export interface Config {
        currencyId: RpgEconomy.Currency.Id;
        targetContribution: Integer;
    }
}
