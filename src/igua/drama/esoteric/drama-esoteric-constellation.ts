import { Graphics } from "pixi.js";
import { objText } from "../../../assets/fonts";
import { Rng } from "../../../lib/math/rng";
import { distance } from "../../../lib/math/vector";
import { VectorSimple, vnew } from "../../../lib/math/vector-type";
import { container } from "../../../lib/pixi/container";
import { Input, scene } from "../../globals";

const consts = {};

const constellations = {
    dummy: {
        points: [[0, 0], [32, 0], [32, 32], [0, 32]],
    },
};

export function* dramaEsotericConstellation() {
    const points = constellations.dummy.points;
    const drawnPoints = new Array<VectorSimple>();

    const targetGfx = new Graphics();
    const drawnGfx = new Graphics();

    const obj = container(targetGfx, drawnGfx)
        .at(50, 50)
        .show();

    function drawPoint(p: VectorSimple) {
        drawnPoints.push(p);
        drawnGfx.clear();
        drawnGfx.lineStyle(1, 0xffffff);
        drawnGfx.moveTo(drawnPoints[0].x, drawnPoints[0].y);
        for (let i = 1; i < drawnPoints.length; i++) {
            drawnGfx.lineTo(drawnPoints[i].x, drawnPoints[i].y);
        }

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
        targetGfx.clear().beginFill(0xb0b0b0).drawCircle(point.x, point.y, 2);

        const offset = vnew(point).add(drawnPoints.last, -1);

        const reticleObj = new Graphics().beginFill(0xf0f0f0).drawCircle(offset.x, offset.y, 2);
        const f = Rng.float(0.5, 1.5);
        const aimObj = container(
            new Graphics().lineStyle(1, 0xb0b0b0).lineTo(offset.x, offset.y),
            reticleObj,
        )
            .step(self => self.angle = Math.sin(scene.ticker.ticks / 30 * f) * 45)
            .at(drawnPoints.last)
            .show(obj);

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

    const score = Math.max(0, 100 - Math.ceil(penalty / (points.length / 2)));

    objText.Large("Ye score was: " + score)
        .show();
}
