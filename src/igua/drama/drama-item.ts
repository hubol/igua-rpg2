import { Container, DisplayObject, Graphics, LINE_CAP, LINE_JOIN, Sprite } from "pixi.js";
import { objText } from "../../assets/fonts";
import { Sfx } from "../../assets/sounds";
import { Tx } from "../../assets/textures";
import { Logger } from "../../lib/game-engine/logger";
import { Coro } from "../../lib/game-engine/routines/coro";
import { factor, interpv, interpvr } from "../../lib/game-engine/routines/interp";
import { sleep, sleepf } from "../../lib/game-engine/routines/sleep";
import { Integer } from "../../lib/math/number-alias-types";
import { Rng } from "../../lib/math/rng";
import { vnew } from "../../lib/math/vector-type";
import { AsshatText } from "../../lib/pixi/asshat-text";
import { container } from "../../lib/pixi/container";
import { renderer } from "../current-pixi-renderer";
import { DataItem } from "../data/data-item";
import { Input, layers, scene } from "../globals";
import { mxnFxFigureTransfer } from "../mixins/effects/mxn-fx-figure-transfer";
import { mxnBoilRotate } from "../mixins/mxn-boil-rotate";
import { mxnHudModifiers } from "../mixins/mxn-hud-modifiers";
import { mxnMotion } from "../mixins/mxn-motion";
import { objFxBurst32 } from "../objects/effects/obj-fx-burst-32";
import { objFxCollectEquipmentNotification } from "../objects/effects/obj-fx-collect-equipment-notification";
import { objFxCollectKeyItemNotification } from "../objects/effects/obj-fx-collect-key-item-notification";
import { objFxCollectPocketItemNotification } from "../objects/effects/obj-fx-collect-pocket-item-notification";
import { objFxCollectPotionNotification } from "../objects/effects/obj-fx-collect-potion-notification";
import { playerObj } from "../objects/obj-player";
import { Rpg } from "../rpg/rpg";
import { RpgInventory } from "../rpg/rpg-inventory";
import { RpgPocket } from "../rpg/rpg-pocket";
import { objUiPage } from "../ui/framework/obj-ui-page";
import { DramaLib } from "./drama-lib";

interface Option<TItem extends RpgInventory.Item> {
    item: TItem;
    message: string;
    // TODO maybe accept an additional messageObj or something?
}

interface ChooseArgs<TItem extends RpgInventory.Item> {
    options: Option<TItem>[];
    message: string;
    noneMessage: string;
}

function choose<TItem extends RpgInventory.Item>(args: ChooseArgs<TItem>): Coro.Type<TItem | null>;
function choose<TItem extends RpgInventory.Item>(args: Omit<ChooseArgs<TItem>, "noneMessage">): Coro.Type<TItem>;
function* choose({ message = "", options = [], noneMessage }: Partial<ChooseArgs<RpgInventory.Item>>) {
    if (!options.length && !noneMessage) {
        Logger.logContractViolationError(
            "DramaItem.choose",
            new Error("items must not be empty when noneMessage is empty"),
        );
        options.push({ item: { kind: "potion", id: "Poison" }, message: "This is a bug" });
    }

    let value = options[0] ? options[0].item : null;

    const colors = DramaLib.Speaker.getColors();

    const obj = container()
        .mixin(mxnHudModifiers.mxnHideStatus)
        .autoSorted()
        .show(layers.overlay.messages);

    const messageObj = objMessage(objText.MediumIrregular(message, { tint: colors.textPrimary }))
        .at(renderer.width / 2, 12)
        .show(obj);

    const submessageObj = objMessage(objText.Medium("", { tint: colors.textPrimary }))
        .at(renderer.width / 2, 220)
        .zIndexed(1)
        .show(obj);

    const elementObjs = options.map(({ item, message }) =>
        container(DataItem.getFigureObj(item).pivotedUnit(0.5, 0.5).scaled(2, 2))
            .mixin(mxnSelect)
            .step(self => {
                if (self.selected) {
                    submessageObj.text = message;
                    value = item;
                }
            })
    );

    if (noneMessage) {
        elementObjs.unshift(
            container(Sprite.from(Tx.Ui.EmptyLarge).anchored(0.5, 0.5))
                .mixin(mxnSelect)
                .step(self => {
                    if (self.selected) {
                        submessageObj.text = noneMessage;
                        value = null;
                    }
                }),
        );
    }

    for (let i = 0; i < elementObjs.length; i++) {
        elementObjs[i].at(80 + (i % 5) * 83, 44 + Math.floor(i / 5) * 90);
    }

    const pageObj = objUiPage(elementObjs, {
        selectionIndex: 0,
        startTicking: true,
        maxHeight: 220,
        scrollbarX: 460,
        scrollbarHeight: 170,
        scrollbarBgTint: colors.secondary,
        scrollbarFgTint: colors.primary,
        scrollCatchUpSpeed: 8,
        scrollSelectedMinY: 0,
        scrollSelectedMaxY: 80,
        scrollBeyond: true,
    })
        .at(0, 40)
        .show(obj);

    obj.at(0, -200);

    pageObj.navigation = false;

    Sfx.Cutscene.Inventory.ChooseShow.rate(0.95, 1.05).play();
    yield interpvr(obj).factor(factor.sine).to(0, 0).over(500);

    pageObj.navigation = true;

    yield () => Input.justWentDown("Confirm");
    Sfx.Cutscene.Inventory.ChooseConfirm.rate(0.95, 1.05).play();

    // TODO very crude way to kill scrollbar
    pageObj.maxHeight = undefined;
    pageObj.navigation = false;

    pageObj.selected?.coro(function* (self) {
        const target = vnew(renderer.width / 2, renderer.height / 2)
            .add(vnew(self.getWorldCenter()).add(scene.camera, -1), -1);
        yield interpvr(self).factor(factor.sine).translate(target).over(1000);
    });

    if (elementObjs.length > 1) {
        elementObjs
            .filter(obj => !obj.selected)
            .forEach(obj => {
                let angle = 0;

                obj
                    .mixin(mxnMotion)
                    .step(self => {
                        self.angle = Math.round((angle += self.speed.x) / 45) * 45;
                        self.speed.y += 0.3;
                    })
                    .speed.at(Rng.int(-10, 10), Rng.int(-3, -6));
            });

        yield sleep(700);
    }
    else {
        yield sleep(400);
    }

    Sfx.Cutscene.Inventory.ChooseHide.rate(0.95, 1.05).play();

    yield* Coro.all([
        interpvr(messageObj).factor(factor.sine).translate(-renderer.width, 0).over(500),
        interpvr(submessageObj).factor(factor.sine).translate(renderer.width, 0).over(500),
    ]);

    obj.alpha = 0.5;
    yield sleep(200);

    obj.destroy();

    return value;
}

function objMessage(textObj: AsshatText) {
    const colors = DramaLib.Speaker.getColors();

    return container(
        new Graphics()
            .beginFill(colors.primary)
            .lineStyle({
                alignment: 1,
                color: colors.primary,
                alpha: 1,
                cap: LINE_CAP.ROUND,
                join: LINE_JOIN.ROUND,
                width: 8,
            })
            .drawRect(-150, 0, 300, 20)
            .pivoted(0, 10)
            .at(0, 10)
            .mixin(mxnBoilRotate),
        textObj
            .at(0, 12)
            .anchored(0.5, 0.5),
    )
        .merge({
            set text(value: string) {
                textObj.text = value;
            },
        });
}

function mxnSelect(obj: Container) {
    const colors = DramaLib.Speaker.getColors();

    const indicatorObj = new Graphics()
        .merge({ appear: false })
        .coro(function* (self) {
            while (true) {
                yield () => self.appear;
                self.scale.at(0.5, 0.5);
                self.clear()
                    .beginFill(colors.primary).drawCircle(Rng.intp(), Rng.intp(), 8)
                    .beginFill(colors.secondary).drawCircle(Rng.intp(), Rng.intp(), 5);
                yield interpv(self.scale).factor(factor.sine).to(5, 5).over(100);
                self.scale.at(1, 1);
                self.clear()
                    .beginFill(colors.secondary).drawCircle(Rng.int(-2, 2), Rng.int(-2, 2), 44)
                    .beginFill(colors.primary).drawCircle(Rng.int(-2, 2), Rng.int(-2, 2), 34);
                while (self.appear) {
                    if (Rng.float() < 0.3) {
                        self.angle = Rng.int(4) * 90;
                    }
                    yield sleep(100);
                }

                yield interpv(self.scale).steps(4).to(0, 0).over(200);
            }
        })
        .zIndexed(-200)
        .show(obj);

    return obj
        .autoSorted()
        .merge({ selected: false })
        .step(self => {
            indicatorObj.appear = self.selected;
        })
        .coro(function* (self) {
            while (true) {
                self.angle = 0;
                yield () => self.selected;
                self.angle = 4;
                self.pivot.at(Rng.int(-1, 1), Rng.int(-1, 1));
                yield sleep(Rng.int(100, 300));
            }
        });
}

function createRemovedItemFigureObjAtPlayer(
    item: RpgInventory.Item,
    partialConfig?: Partial<DramaItem.TransferConfig>,
) {
    const config = getTransferConfig(partialConfig);
    return objItemFigureWithTarget(item, config.speakerObj, config.speed)
        .handles("mxnFigureTransfer:transfered", (self) => {
            objFxBurst32().at(self).show();
            self.play(Sfx.Cutscene.Inventory.ItemDeliver.rate(0.9, 1.1));
            self.destroy();
        })
        .at(config.playerObj)
        .add(Rng.float(-8, 8), Rng.float(-32, -40))
        .show();
}

function createReceivedItemFigureObjAtSpeaker(
    item: RpgInventory.ReceivableItem,
    pocketReceiveResult?: RpgPocket.ReceiveResult,
    partialConfig?: DramaItem.TransferConfig,
) {
    const config = getTransferConfig(partialConfig);

    return objItemFigureWithTarget(item, config.playerObj, config.speed)
        .handles("mxnFigureTransfer:transfered", (self) => {
            if (item.kind === "equipment") {
                objFxCollectEquipmentNotification().at(self).show();
            }
            else if (item.kind === "key_item") {
                objFxCollectKeyItemNotification(item.id).at(self).show();
            }
            else if (item.kind === "potion") {
                self.play(Sfx.Collect.Potion.rate(0.9, 1.1));
                objFxCollectPotionNotification().at(self).show();
            }
            else if (item.kind === "pocket_item") {
                pocketReceiveResult ??= { count: Rpg.inventory.pocket.count(item.id), reset: false, bonusCount: 0 };
                objFxCollectPocketItemNotification(pocketReceiveResult).at(self).show();
            }
            else if (item.kind === "flop") {
                self.play(Sfx.Collect.Flop.rate(0.9, 1.1));
            }
            self.destroy();
        })
        .at(DramaLib.Speaker.getWorldCenter(config.speakerObj))
        .add(Rng.float(-8, 8), Rng.float(-32, -40))
        .show();
}

function sleepAfterRemoveIteration(index: Integer) {
    return sleepf(Math.max(1, 10 - index * 0.1));
}

function objItemFigureWithTarget(
    item: RpgInventory.ReceivableItem,
    targetObj: DisplayObject | null,
    speed: "default" | "fast",
) {
    return DataItem.getFigureObj(item)
        .mixin(mxnFxFigureTransfer, { targetObj, rate: speed === "default" ? 1 : 2 })
        .coro(function* (self) {
            yield sleepf(2);
            self.play(Sfx.Cutscene.Inventory.ItemSummon.rate(0.9, 1.1));
        });
}

function getTransferConfig(config: Partial<DramaItem.TransferConfig> | undefined): DramaItem.TransferConfig {
    return {
        playerObj: config?.playerObj ?? playerObj,
        speakerObj: config?.speakerObj ?? DramaLib.Speaker.current,
        speed: config?.speed ?? "default",
    };
}

export const DramaItem = {
    choose,
    createReceivedItemFigureObjAtSpeaker,
    createRemovedItemFigureObjAtPlayer,
    getTransferConfig,
    sleepAfterRemoveIteration,
};

export namespace DramaItem {
    export interface TransferConfig {
        // TODO this probably makes more sense in terms of provider/recipient?
        speakerObj: DisplayObject | null;
        playerObj: DisplayObject;
        speed: "default" | "fast";
    }
}
