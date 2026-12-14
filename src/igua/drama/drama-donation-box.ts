import { DisplayObject } from "pixi.js";
import { Coro } from "../../lib/game-engine/routines/coro";
import { MicrocosmDonationBox } from "../rpg/microcosms/microcosm-donation-box";
import { Rpg } from "../rpg/rpg";
import { RpgEconomy } from "../rpg/rpg-economy";
import { DramaMisc } from "./drama-misc";
import { DramaWallet } from "./drama-wallet";

function* askForContribution(
    args: DramaDonationBox.AskForContribution.Args,
): Coro.Type<DramaDonationBox.AskForContribution.Result> {
    const offer = args.cosmDonationBox.maximumContribution;

    if (!offer) {
        return "target_met";
    }

    const offerText = RpgEconomy.Offer.toString(offer.price, offer.currency);
    const message = args.messageProvider(offerText);

    const held = Rpg.wallet.count(offer.currency);
    const disabledMessage = held < 1 ? "Can't afford" : null;
    const max = Math.max(1, Math.min(held, offer.price));

    const count = yield* DramaMisc.askNullableInteger(message, {
        max,
        disabledMessage,
        min: 1,
        rejectMessage: "Sorry, can't contribute",
        messageObj: args.messageObj,
    });

    if (!count) {
        return "rejected";
    }

    yield* DramaWallet.spend({ currency: offer.currency, price: count });

    args.cosmDonationBox.contribute(count);
    return args.cosmDonationBox.isTargetContributionMet ? "target_met" : "target_not_met";
}

export const DramaDonationBox = {
    askForContribution,
};

namespace DramaDonationBox {
    export namespace AskForContribution {
        export interface Args {
            cosmDonationBox: MicrocosmDonationBox;
            messageProvider: (offerText: string) => string;
            messageObj?: DisplayObject | undefined;
        }

        export type Result = "target_met" | "rejected" | "target_not_met";
    }
}
