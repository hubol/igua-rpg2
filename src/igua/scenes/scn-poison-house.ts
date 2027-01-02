import { Lvl } from "../../assets/generated/levels/generated-level-data";
import { Mzk } from "../../assets/music";
import { NoAtlasTx } from "../../assets/no-atlas-textures";
import { Tx } from "../../assets/textures";
import { PseudoRng } from "../../lib/math/rng";
import { Jukebox } from "../core/igua-audio";
import { DramaInventory } from "../drama/drama-inventory";
import { DramaPotions } from "../drama/drama-potions";
import { DramaQuests } from "../drama/drama-quests";
import { DramaWallet } from "../drama/drama-wallet";
import { show } from "../drama/show";
import { mxnFxDisplacement } from "../mixins/effects/mxn-fx-displacement";
import { mxnCutscene } from "../mixins/mxn-cutscene";
import { mxnSinePivot } from "../mixins/mxn-sine-pivot";
import { ObjIguanaNpc } from "../objects/obj-iguana-npc";
import { playerObj } from "../objects/obj-player";
import { CtxTerrainPipe } from "../objects/obj-terrain";
import { Rpg } from "../rpg/rpg";
import { RpgEconomy } from "../rpg/rpg-economy";
import { TerrainAttributes } from "../systems/terrain-attributes";
import { Search } from "../utils/search";

export function scnPoisonHouse() {
    Jukebox.play(Mzk.DealsFantastico);
    CtxTerrainPipe.value.texture = NoAtlasTx.Terrain.Pipe.Cloud0;
    CtxTerrainPipe.value.tint = 0x269715;
    const lvl = Lvl.PoisonHouse();

    const prng = new PseudoRng(Math.round(Rpg.records.globalTimesDroppedLoot * 999.331));
    prng.bool();

    [lvl.PoisonUserNpc0, lvl.PoisonUserNpc1, lvl.PoisonUserNpc2]
        .forEach(obj => obj.mixin(mxnIguanaNpcPoisonUser, prng));

    Search.findDecals(Tx.Shapes.CircleIrregular72, Tx.Shapes.CircleIrregular26)
        .forEach(obj => obj.mixin(mxnSinePivot));

    lvl.LightStage8.mixin(mxnFxDisplacement, { rate: 0.02, scale: 16, mode: "smooth" });

    [lvl.TrickySlope0, lvl.TrickySlope1, lvl.TrickySlope2, lvl.TrickySlope3]
        .forEach(obj => obj.attributes = TerrainAttributes.Decorative);
}

function mxnIguanaNpcPoisonUser(obj: ObjIguanaNpc, prng: PseudoRng) {
    const quest = Rpg.quest("StrangeMarket.PoisonHouse.SoldPoison");
    const pricePerPoison = prng.intc(5, 30);

    return obj
        .mixin(mxnCutscene, function* () {
            yield () => obj.speed.x === 0;
            obj.auto.facing = -Math.sign(obj.x - playerObj.x) || obj.auto.facing;
            yield* show(
                "Hey! Hey! Hey!",
                "Got any poison? Got any poison? I'll pay ya good for it!",
                `${RpgEconomy.Offer.toString(pricePerPoison, "valuables")} each!!!`,
            );

            const count = yield* DramaInventory.askRemoveCount("Got any poison?!", quest.data.items.poisonPotion);

            if (!count) {
                yield* show("Hmph!!!");
                return;
            }

            yield* DramaQuests.complete(quest);
            yield* DramaWallet.rewardValuables(count * pricePerPoison);
            yield* show("Hey thanks!!!");

            obj.auto.facing = Math.sign(obj.x - playerObj.x) || obj.auto.facing;
            yield () => obj.facing === obj.auto.facing;
            yield* DramaPotions.useOnTarget("Poison", obj);

            obj.auto.facing *= -1;
        });
}
