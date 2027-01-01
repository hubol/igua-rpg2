import { DisplayObject, Sprite, Texture } from "pixi.js";
import { Sfx } from "../../assets/sounds";
import { Tx } from "../../assets/textures";
import { Sound } from "../../lib/game-engine/audio/sound";
import { Logger } from "../../lib/game-engine/logger";
import { onPrimitiveMutate } from "../../lib/game-engine/routines/on-primitive-mutate";
import { sleepf } from "../../lib/game-engine/routines/sleep";
import { SceneLocal } from "../../lib/game-engine/scene-local";
import { cyclic } from "../../lib/math/number";
import { Integer } from "../../lib/math/number-alias-types";
import { Null } from "../../lib/types/null";
import { mxnInteract } from "../mixins/mxn-interact";
import { mxnYell } from "../mixins/mxn-yell";
import { IguaClient } from "../net/igua-client";
import { objEsotericNetToyBoombox } from "./esoteric/net-toy/obj-esoteric-net-toy-boombox";
import { objEsotericNetToyFlower } from "./esoteric/net-toy/obj-esoteric-net-toy-flower";
import { objEsotericNetToyLetter } from "./esoteric/net-toy/obj-esoteric-net-toy-letter";
import { objEsotericNetToyTriangle } from "./esoteric/net-toy/obj-esoteric-net-toy-triangle";
import { StepOrder } from "./step-order";

type NetToyVariantFactory = (provider: objNetToy.ToyStateProvider) => DisplayObject;
const variantFactories: Array<NetToyVariantFactory> = [
    createObjNetToyNoisemaker({
        message: "Happy!",
        sfx: Sfx.Esoteric.Net.Toy.Happy,
        tx: Tx.Furniture.Net.Happy,
    }),
    createObjNetToyNoisemaker({
        message: "Sad!",
        sfx: Sfx.Esoteric.Net.Toy.Sad,
        tx: Tx.Furniture.Net.Sad,
    }),
    createObjNetToyNoisemaker({
        message: "Shake!",
        sfx: Sfx.Esoteric.Net.Toy.Maraca,
        tx: Tx.Furniture.Net.Maraca,
    }),
    createObjNetToyNoisemaker({
        message: "Bang!",
        sfx: Sfx.Esoteric.Net.Toy.Snare,
        tx: Tx.Furniture.Net.SnareDrum,
    }),
    objEsotericNetToyBoombox,
    objEsotericNetToyFlower,
    objEsotericNetToyLetter,
    objEsotericNetToyTriangle,
];

const CtxNetToyIdCounter = new SceneLocal(() => ({ nextId: 0 }), "CtxNetToyIdCounter");

export function objNetToy(variantId: Integer) {
    const netToyId = CtxNetToyIdCounter.value.nextId++;
    let state = 0;

    let isNetToyIdOk = netToyId < IguaClient.consts.toyStatesCount;

    if (!isNetToyIdOk) {
        Logger.logMisconfigurationError("objNetToy", new Error("netToyId exceeds range"), { netToyId, variantId });
    }

    const api = {
        client: Null<IguaClient>(),
    };

    function isClientOk(value: IguaClient | null): value is IguaClient {
        return Boolean(isNetToyIdOk && value?.isOnline);
    }

    function playWithToy() {
        if (isClientOk(api.client)) {
            state = api.client.room.toyStates[netToyId];
            api.client.playWithToy(netToyId);
        }

        state += 1;
    }

    const factory = variantFactories[cyclic(Math.round(variantId), 0, variantFactories.length)];

    return factory(() => Math.max(isClientOk(api.client) ? api.client.room.toyStates[netToyId] : 0, state))
        .merge({ objNetToy: api })
        .mixin(mxnInteract, playWithToy)
        .track(objNetToy);
}

export namespace objNetToy {
    export type ToyStateProvider = () => Integer;
}

function createObjNetToyNoisemaker(args: mxnNetToyNoisemaker.Args) {
    return (provider: objNetToy.ToyStateProvider) =>
        Sprite.from(args.tx)
            .anchored(0.5, 1)
            .mixin(mxnYell)
            .coro(function* (self) {
                while (true) {
                    yield onPrimitiveMutate(provider);
                    self.play(args.sfx);
                    self.mxnYell.yell(args.message);
                    for (let i = 0; i < 4; i++) {
                        self.x += i % 2 === 0 ? 1 : -1;
                        yield sleepf(3);
                    }
                }
            }, StepOrder.BeforeCamera);
}

namespace mxnNetToyNoisemaker {
    export interface Args {
        tx: Texture;
        sfx: Sound;
        message: string;
    }
}
