import { Graphics, Sprite, Texture } from "pixi.js";
import { Tx } from "../../../assets/textures";
import { interp } from "../../../lib/game-engine/routines/interp";
import { sleep } from "../../../lib/game-engine/routines/sleep";
import { Rng } from "../../../lib/math/rng";
import { distance } from "../../../lib/math/vector";
import { VectorSimple, vnew } from "../../../lib/math/vector-type";
import { container } from "../../../lib/pixi/container";
import { Input, layers, scene } from "../../globals";
import { show } from "../show";

const constellations = {
    hotDog: {
        points: [
            [6, 5],
            [21, 3],
            [29, 2],
            [39, 0],
            [53, 7],
            [65, 13],
            [77, 18],
            [92, 22],
            [101, 27],
            [102, 33],
            [110, 38],
            [113, 48],
            [108, 57],
            [103, 61],
            [99, 68],
            [89, 72],
            [73, 74],
            [56, 72],
            [38, 68],
            [24, 62],
            [13, 56],
            [6, 49],
            [2, 43],
            [2, 32],
            [0, 23],
            [0, 11],
        ],
        tx: Tx.Esoteric.PersonalComputer.Constellation.HotDog,
    },
} satisfies Record<string, Constellation>;

interface Constellation {
    points: ReadonlyArray<VectorSimple>;
    tx: Texture;
}

export function* dramaEsotericConstellation() {
    const { points, tx } = constellations.hotDog;
    const drawnPoints = new Array<VectorSimple>();

    const targetGfx = new Graphics()
        .tinted(0x00ff00);
    const drawnGfx = new Graphics()
        .tinted(0x00ff00);

    const screenObj = container(
        new Graphics()
            .beginFill(0x303030)
            .drawRoundedRect(0, 0, 250, 144, 10),
    )
        .at(125, 32)
        .show(layers.overlay.messages);

    const tracingObj = container(targetGfx, drawnGfx)
        .pivoted(tx.width / 2, tx.height / 2)
        .at(125, 72)
        .show(screenObj);

    function drawLines(gfx: Graphics) {
        gfx.moveTo(drawnPoints[0].x, drawnPoints[0].y);
        for (let i = 1; i < drawnPoints.length; i++) {
            gfx.lineTo(drawnPoints[i].x, drawnPoints[i].y);
        }
    }

    function drawPoint(p: VectorSimple) {
        drawnPoints.push(p);
        drawnGfx.clear();
        drawnGfx.lineStyle(1, 0xffffff);
        drawLines(drawnGfx);

        drawnGfx.lineStyle(0).beginFill(0xffffff);
        for (const point of drawnPoints) {
            drawnGfx.drawCircle(point.x, point.y, 2);
        }
    }

    let penalty = 0;

    drawPoint(points[0]);
    for (let i = 1; i <= points.length; i++) {
        yield () => Input.isUp("Confirm");
        const point = points[i % points.length];
        targetGfx.clear().lineStyle(1, 0xffffff, 0.75, 0).drawCircle(point.x, point.y, 2);

        const offset = vnew(point).add(drawnPoints.last, -1);

        const reticleObj = new Graphics()
            .tinted(0x00ff00)
            .beginFill(0xffffff, 0.9)
            .drawCircle(offset.x, offset.y, 2);
        const f = Rng.float(1.3, 3);
        const aimObj = container(
            new Graphics()
                .tinted(0x00ff00)
                .lineStyle(1, 0xffffff, 0.5)
                .lineTo(offset.x, offset.y),
            reticleObj,
        )
            .step(self => {
                const nextAngle = Math.sin(scene.ticker.ticks / 30 * f) * 45;
                const currentSign = Math.sign(self.angle);
                // Crudely ensure 1 frame of 0
                if (currentSign !== 0 && Math.sign(nextAngle) !== currentSign) {
                    self.angle = 0;
                }
                else {
                    self.angle = nextAngle;
                }
            })
            .at(drawnPoints.last)
            .show(tracingObj);

        yield () => Input.justWentDown("Confirm");
        const position = aimObj.localTransform.apply(vnew(offset))
            .add(aimObj, -1)
            .add(drawnPoints.last);
        const distanceFromTarget = distance(position, point);
        if (distanceFromTarget < 1.5) {
            position.at(point);
        }
        else {
            penalty += Math.ceil(Math.pow(distanceFromTarget, 1.3)) - 1;
        }
        drawPoint(position);
        aimObj.destroy();
    }

    const sprite = Sprite.from(tx).tinted(0x00ff00);
    sprite.alpha = 0;

    sprite.show(tracingObj);

    yield interp(sprite, "alpha").steps(4).to(0.5).over(1000);

    const score = Math.max(0, 100 - Math.ceil(penalty / Math.sqrt(points.length)));

    yield sleep(1000);

    yield* show("YOUR SCORE: " + score);

    screenObj.destroy();

    return score;
}
