import { Sprite } from "pixi.js";
import { Tx } from "../../../assets/textures";
import { vnew } from "../../../lib/math/vector-type";
import { container } from "../../../lib/pixi/container";
import { ZIndex } from "../../core/scene/z-index";
import { mxnDetectPlayer } from "../../mixins/mxn-detect-player";
import { mxnFacingPivot } from "../../mixins/mxn-facing-pivot";
import { mxnShadowFloor } from "../../mixins/mxn-shadow-floor";
import { mxnSpeaker } from "../../mixins/mxn-speaker";
import { objAngelEyes } from "../enemies/obj-angel-eyes";
import { objAngelMouth } from "../enemies/obj-angel-mouth";

const [txFeet, txTorso, txNoggin, txNose, txFaceDemo, txArm] = Tx.Characters.Hardhat.Layers.split({ width: 62 });

export function objCharacterHardhat(name: string) {
    return container(
        Sprite.from(txFeet),
        Sprite.from(txTorso)
            .mixin(mxnFacingPivot, { left: -1, right: 1, down: 0, up: 0 }),
        container(
            Sprite.from(txNoggin),
            container(
                objAngelMouth({
                    txs: objAngelMouth.txs.rounded11weight2,
                    negativeSpaceTint: 0x000000,
                    teethCount: 1,
                    toothGapWidth: 1,
                })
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
        .pivoted(40, 52)
        .mixin(mxnShadowFloor, { offset: vnew(0, 3) })
        .mixin(mxnSpeaker, { name, tintPrimary: 0xFFD900, tintSecondary: 0x2BCE8D })
        .mixin(mxnDetectPlayer)
        .zIndexed(ZIndex.CharacterEntities);
}
