import { Sprite } from "pixi.js";
import { Sfx } from "../../../assets/sounds";
import { Tx } from "../../../assets/textures";
import { vnew } from "../../../lib/math/vector-type";
import { container } from "../../../lib/pixi/container";
import { ZIndex } from "../../core/scene/z-index";
import { mxnDetectPlayer } from "../../mixins/mxn-detect-player";
import { mxnFacingPivot } from "../../mixins/mxn-facing-pivot";
import { mxnMouthVoiceActed } from "../../mixins/mxn-mouth-voice-acted";
import { mxnPedometer } from "../../mixins/mxn-pedometer";
import { mxnShadowFloor } from "../../mixins/mxn-shadow-floor";
import { mxnSpeaker } from "../../mixins/mxn-speaker";
import { objAngelEyes } from "../enemies/obj-angel-eyes";
import { objAngelMouth } from "../enemies/obj-angel-mouth";

const [txFeet, txTorso, txNoggin, txNose, txFaceDemo, txArm] = Tx.Characters.Hardhat.Layers.split({ width: 62 });

export function objCharacterHardhat(name: string) {
    const mouthObj = objAngelMouth({
        txs: objAngelMouth.txs.rounded11weight2,
        negativeSpaceTint: 0x000000,
        teethCount: 1,
        toothGapWidth: 1,
    })
        .mixin(mxnMouthVoiceActed);

    const api = {
        hasItemUnit: 0,
        mouthObj,
    };

    let previousStepSfxAngle = 0;

    return container(
        Sprite.from(txFeet)
            .pivoted(41, 53)
            .at(41, 53)
            .mixin(mxnPedometer)
            .step(self => {
                if (self.mxnPedometer.value === 0) {
                    self.angle = 0;
                }
                else {
                    self.angle = 15 * Math.sin(Math.ceil(self.mxnPedometer.value / 10));
                }

                if (
                    (Math.abs(self.angle - previousStepSfxAngle) > 13
                        && Math.sign(self.angle) !== Math.sign(previousStepSfxAngle))
                    || (self.angle === 0 && Math.sign(previousStepSfxAngle) !== 0)
                ) {
                    self.play(Sfx.Character.HardhatStep.rate(0.5, 1.2));
                    previousStepSfxAngle = self.angle;
                }
            }),
        Sprite.from(txTorso)
            .mixin(mxnFacingPivot, { left: -1, right: 1, down: 0, up: 0 }),
        container(
            Sprite.from(txNoggin),
            container()
                .coro(function* (self) {
                    while (true) {
                        yield () => api.hasItemUnit > 0;

                        Sprite.from(Tx.Characters.Hardhat.Item)
                            .pivoted(27, 62)
                            .at(15 + 27, -53 + 62)
                            .step(self => self.scale.set(api.hasItemUnit))
                            .show(self);

                        yield () => api.hasItemUnit <= 0;

                        self.removeAllChildren();
                    }
                }),
            container(
                mouthObj
                    .at(36, 33),
                objAngelEyes({
                    eyelidsTint: 0x2BAE8D,
                    defaultEyelidRestingPosition: 0,
                    gap: 0,
                    pupilRestStyle: {
                        kind: "cross_eyed",
                        offsetFromCenter: 0,
                    },
                    pupilsTint: 0xffffff,
                    pupilsTx: Tx.Characters.Hardhat.Pupil,
                    scleraTx: Tx.Characters.Hardhat.Sclera,
                    sclerasMirrored: true,
                })
                    .at(37, 26),
                Sprite.from(txNose),
            )
                .mixin(mxnFacingPivot, { left: -2, right: 2, down: 2, up: -2 }),
        )
            .mixin(mxnFacingPivot, { left: -3, right: 3, down: 2, up: 0 }),
        Sprite.from(txArm)
            .pivoted(30, 44)
            .at(30, 44),
    )
        .merge({ objCharacterHardhat: api })
        .pivoted(40, 52)
        .mixin(mxnShadowFloor, { offset: vnew(0, 3) })
        .mixin(mxnSpeaker, { name, tintPrimary: 0xFFD900, tintSecondary: 0x2BCE8D })
        .mixin(mxnDetectPlayer)
        .zIndexed(ZIndex.CharacterEntities);
}

export namespace objCharacterHardhat {
    export type Type = ReturnType<typeof objCharacterHardhat>;
}
