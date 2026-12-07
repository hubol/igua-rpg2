import { Integer } from "../../lib/math/number-alias-types";
import { DataRespawnConfiguration } from "../data/data-respawn-configuration";
import { Rpg } from "../rpg/rpg";
import { RpgEconomy } from "../rpg/rpg-economy";
import { DramaWallet } from "./drama-wallet";
import { ask, show } from "./show";

function* askToPurchaseAndSetRespawnConfiguration(message: string, args: askToPurchaseAndSetRespawnConfiguration.Args) {
    if (Rpg.character.attributes.respawnConfigurations.isUnlocked(args.respawnConfigurationId)) {
        if (yield* ask(message)) {
            Rpg.character.attributes.respawnConfigurations.currentId = args.respawnConfigurationId;
            return {
                purchased: false,
                set: true,
            };
        }
    }
    else {
        yield* show(message);
        const purchased = yield* DramaWallet.askSpendValuables(
            `There is a one-time fee of ${RpgEconomy.Offer.toString(args.price, "valuables")}.`,
            args.price,
        );

        if (purchased) {
            Rpg.character.attributes.respawnConfigurations.unlockAndSet(args.respawnConfigurationId);

            return {
                purchased: true,
                set: true,
            };
        }
    }

    return {
        purchased: false,
        set: false,
    };
}

namespace askToPurchaseAndSetRespawnConfiguration {
    export interface Args {
        respawnConfigurationId: DataRespawnConfiguration.Id;
        price: Integer;
    }
}

export const DramaRespawnConfigurations = {
    askToPurchaseAndSetRespawnConfiguration,
};
