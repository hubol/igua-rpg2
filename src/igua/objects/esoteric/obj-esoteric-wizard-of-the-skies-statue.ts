import { Graphics, Sprite } from "pixi.js";
import { Sfx } from "../../../assets/sounds";
import { Tx } from "../../../assets/textures";
import { CollisionShape } from "../../../lib/pixi/collision";
import { container } from "../../../lib/pixi/container";
import { ZIndex } from "../../core/scene/z-index";
import { DataTemporaryEffect } from "../../data/data-temporary-effect";
import { mxnHasHead } from "../../mixins/mxn-has-head";
import { mxnInteract } from "../../mixins/mxn-interact";
import { Rpg } from "../../rpg/rpg";

const [txStatue, txBirds] = Tx.Esoteric.WizardOfTheSkiesStatue.split({ count: 2 });

export function objEsotericWizardOfTheSkiesStatue() {
    const effectId: DataTemporaryEffect.Id = "MidairJumpFromWizardStatue";
    const collisionObj = new Graphics().beginFill(0xff0000).drawRect(14, 18, 62, 80).invisible();

    return container(
        Sprite.from(txStatue),
        Sprite.from(txBirds).step(self =>
            self.alpha = Math.ceil(Rpg.character.temporaryEffects.getRemainingUnit(effectId) * 10) / 10
        ),
        collisionObj,
    )
        .collisionShape(CollisionShape.DisplayObjects, [collisionObj])
        .mixin(mxnInteract, () => {
            // TODO sfx?
            Sfx.Esoteric.WizardOfLightStatue.rate(0.95, 1.05).play();
            Rpg.character.temporaryEffects.add(effectId, 3 * 60);
        })
        .mixin(mxnHasHead, { obj: collisionObj })
        .pivoted(45, 95)
        .zIndexed(ZIndex.CharacterEntities);
}
