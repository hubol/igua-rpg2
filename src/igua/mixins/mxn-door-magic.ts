import { Tx } from "../../assets/textures";
import { Integer, RgbInt } from "../../lib/math/number-alias-types";
import { DataKeyItem } from "../data/data-key-item";
import { DramaInventory } from "../drama/drama-inventory";
import { show } from "../drama/show";
import { ObjDoor } from "../objects/obj-door";
import { Rpg } from "../rpg/rpg";
import { mxnDoorAutoUnlock } from "./mxn-door-auto-unlock";

interface Variant {
    name: string;
    tints: [primary: RgbInt, secondary: RgbInt];
    style: keyof typeof Tx["Door"];
    keyItemId: DataKeyItem.Id;
}

const variants = {
    crystal: {
        name: "Magic Door",
        keyItemId: "MagicKey",
        style: "Magic",
        tints: [0x202470, 0x4146A8],
    },
    ohio: {
        name: "Ohio Door",
        keyItemId: "OhioKey",
        style: "Ohio",
        tints: [0xE23C27, 0xFF6753],
    },
} satisfies Record<string, Variant>;

type VariantId = keyof typeof variants;

export function mxnDoorMagic(obj: ObjDoor, { uid, message, variantId }: mxnDoorMagic.Args) {
    const { keyItemId, name, style, tints: [tintPrimary, tintSecondary] } = variants[variantId] ?? variants.crystal;

    return obj
        .mixin(mxnDoorAutoUnlock, () => !Rpg.programmaticFlags.unlockedMagicDoorUids.has(uid))
        .coro(function* () {
            obj.speaker.name = name;
            obj.speaker.tintPrimary = tintPrimary;
            obj.speaker.tintSecondary = tintSecondary;
            obj.objDoor.style = style;
            obj.objDoor.lockedCutscene = function* () {
                yield* show(message + "\nSealed by magic.");
                const offer = yield* DramaInventory.askWhichAndRemoveOne(
                    [{ kind: "key_item", id: keyItemId }],
                    { message: "Open the seal?", noneMessage: "Don't open." },
                );
                if (offer) {
                    Rpg.programmaticFlags.unlockedMagicDoorUids.add(uid);
                }
            };
        });
}

namespace mxnDoorMagic {
    export interface Args {
        uid: Integer;
        variantId: VariantId;
        message: string;
    }
}
