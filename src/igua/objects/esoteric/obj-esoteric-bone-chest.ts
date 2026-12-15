import { Sprite } from "pixi.js";
import { Sfx } from "../../../assets/sounds";
import { Tx } from "../../../assets/textures";
import { Integer } from "../../../lib/math/number-alias-types";
import { ZIndex } from "../../core/scene/z-index";
import { DramaInventory } from "../../drama/drama-inventory";
import { DramaQuests } from "../../drama/drama-quests";
import { mxnInteract } from "../../mixins/mxn-interact";
import { Rpg } from "../../rpg/rpg";
import { RpgQuest } from "../../rpg/rpg-quests";
import { objFxBurstDusty } from "../effects/obj-fx-burst-dusty";

export function objEsotericBoneChest(uid: Integer, quest: RpgQuest<"DungeonBones.Treasure">) {
    const obj = Sprite.from(Tx.Esoteric.Dungeon.BoneChest)
        .dispatches<"objEsotericBoneChest.fail">();

    let isOpening = false;

    return obj
        .anchored(0.5, 1)
        .mixin(mxnInteract, () => {
            if (isOpening) {
                return;
            }

            if (!Rpg.inventory.has(quest.data.items.keyItem)) {
                obj.dispatch("objEsotericBoneChest.fail");
                Sfx.Interact.Error.play();
                return;
            }

            isOpening = true;
            obj.coro(function* (self) {
                yield* DramaInventory.removeCount(quest.data.items.keyItem, 1);
                quest.flags.openedBoneChestUids.add(uid);
                objFxBurstDusty()
                    .at(self)
                    .show();
                yield* DramaQuests.complete(quest);
                isOpening = false;
            });
        })
        .step(self => {
            const isOpened = quest.flags.openedBoneChestUids.has(uid);
            self.interact.enabled = !isOpened && !isOpening;
            self.visible = !isOpened;
        })
        .track(objEsotericBoneChest)
        .zIndexed(ZIndex.BackgroundEntities);
}
