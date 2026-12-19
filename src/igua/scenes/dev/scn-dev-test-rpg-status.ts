import { Assert } from "../../../lib/assert";
import { container } from "../../../lib/pixi/container";
import { mxnDevTest } from "../../mixins/mxn-dev-test";
import { RpgAttack } from "../../rpg/rpg-attack";
import { RpgEnemyRank } from "../../rpg/rpg-enemy-rank";
import { RpgStatus } from "../../rpg/rpg-status";

export function scnDevTestRpgStatus() {
    container()
        .at(0, 128)
        .mixin(mxnDevTest, function* () {
            const status = RpgEnemyRank.create({
                status: {
                    health: 150,
                    healthMax: 100,
                },
            }).status;

            const effects: RpgStatus.Effects = {
                ballonCreated: () => {},
                ballonHealthDepleted: () => {},
                died: () => {},
                healed: () => {},
                tookDamage: () => {},
            };

            const attack = RpgAttack.create({
                physical: 50,
                versus: "anyone",
            });

            RpgStatus.Methods.damage(status, RpgStatus.BodyPart.defenseless, effects, attack);

            Assert(status.health).toStrictlyBe(100);
        })
        .show();
}
