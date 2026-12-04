import { Container, Graphics } from "pixi.js";
import { Coro } from "../../lib/game-engine/routines/coro";
import { sleepf } from "../../lib/game-engine/routines/sleep";
import { approachLinear } from "../../lib/math/number";
import { Integer, Polar } from "../../lib/math/number-alias-types";
import { distance } from "../../lib/math/vector";
import { VectorSimple, vnew } from "../../lib/math/vector-type";
import { Force } from "../../lib/types/force";
import { ObjAngelEyes, objAngelEyes } from "../objects/enemies/obj-angel-eyes";
import { playerObj } from "../objects/obj-player";
import { Rpg } from "../rpg/rpg";
import { mxnEnemy } from "./mxn-enemy";
import { MxnFacingPivot, mxnFacingPivot } from "./mxn-facing-pivot";
import { force, mxnPhysics } from "./mxn-physics";

const v = vnew();

export function mxnDetectPlayer(obj: Container) {
    const mxnDetectPlayer = {
        debug: false,
        defaultRayDistance: 200,
        detectionScore: -999,
        minDetectionScore: 0,
        get isDetected() {
            return this.detectionScore > this.minDetectionScore;
        },
        facing: 0,
        position: vnew(),
        relativePosition: vnew(),
        speed: vnew(),
        isOnGroundStepsCount: 0,
        isAirborneStepsCount: 0,
    } satisfies mxnDetectPlayer.Context;

    const polarOffset = vnew();

    let facingPivotObjs = Force<MxnFacingPivot[]>();
    let angelEyesObjs = Force<ObjAngelEyes[]>();

    let maxRayDistance = mxnDetectPlayer.defaultRayDistance;

    return obj
        .merge({ mxnDetectPlayer })
        .coro(function* () {
            facingPivotObjs = obj.findIs(mxnFacingPivot);
            angelEyesObjs = obj.findIs(objAngelEyes);
        })
        .step(() => {
            if (!Rpg.character.status.isAlive) {
                mxnDetectPlayer.isOnGroundStepsCount = 0;
                mxnDetectPlayer.isAirborneStepsCount = 0;
                mxnDetectPlayer.detectionScore = Math.min(-200, mxnDetectPlayer.detectionScore);
                mxnDetectPlayer.facing = 0;
                mxnDetectPlayer.speed.at(0, 0);
            }

            mxnDetectPlayer.detectionScore--;

            if (mxnDetectPlayer.detectionScore > 0) {
                polarOffset.at(mxnDetectPlayer.position).add(obj, -1).scale(1 / 120);
                if (polarOffset.vlength > 1) {
                    polarOffset.normalize();
                }
            }

            if (mxnDetectPlayer.detectionScore < -240) {
                polarOffset.moveTowards(v.at(0, 0), 0.05);
            }

            for (let i = 0; i < angelEyesObjs.length; i++) {
                angelEyesObjs[i].pupilPolarOffsets[0] = polarOffset;
            }

            for (let i = 0; i < facingPivotObjs.length; i++) {
                facingPivotObjs[i].polarOffsets[0] = polarOffset;
            }

            maxRayDistance = approachLinear(maxRayDistance, mxnDetectPlayer.defaultRayDistance, 1);
        })
        .coro(function* (self) {
            const rayObj = objDetectRay().invisible()
                .step(self => {
                    if (!Rpg.character.status.isAlive) {
                        return;
                    }

                    if (self.collides(playerObj)) {
                        mxnDetectPlayer.detectionScore = 60;
                        self.speed.at(playerObj.speed);
                        self.at(playerObj).add(0, -self.physicsRadius);
                        playerTrackerObj.at(playerObj);

                        if (playerObj.isOnGround) {
                            mxnDetectPlayer.isOnGroundStepsCount++;
                            mxnDetectPlayer.isAirborneStepsCount = 0;
                        }
                        else {
                            mxnDetectPlayer.isOnGroundStepsCount = 0;
                            mxnDetectPlayer.isAirborneStepsCount++;
                        }
                    }

                    if (mxnDetectPlayer.debug) {
                        self.visible = true;
                        self.tint = mxnDetectPlayer.detectionScore > 0 ? 0x00ff00 : 0xffffff;
                    }
                })
                .show();

            if (self.is(mxnEnemy)) {
                self.handles("damaged", (_, result) => {
                    if (!result.rejected && result.damaged && result.attacker === Rpg.character.status) {
                        rayObj.at(playerObj).add(0, -rayObj.physicsRadius);
                        rayObj.speed.at(playerObj.speed);
                        maxRayDistance = 600;
                    }
                });
            }

            const playerTrackerObj = new Graphics().beginFill(0xffffff).drawCircle(0, 0, 12).invisible()
                .mixin(mxnPhysics, {
                    physicsRadius: 10,
                    physicsOffset: [0, -13],
                    gravity: 0,
                })
                .step(self => {
                    if (mxnDetectPlayer.detectionScore > 15) {
                        self.moveTowards(playerObj, 5);
                        self.y -= 16;
                        force(self, v.at(0, 16));
                        mxnDetectPlayer.position.at(self);
                        mxnDetectPlayer.relativePosition.at(self).add(obj, -1);
                        mxnDetectPlayer.facing = playerObj.facing;
                        mxnDetectPlayer.speed.at(playerObj.speed);
                    }

                    if (mxnDetectPlayer.debug) {
                        self.visible = true;
                        self.tint = mxnDetectPlayer.detectionScore > 0 ? 0xffff00 : 0xffffff;
                    }
                })
                .show();

            // Crude, but can't seem to rely on `.destroyed`...
            self.on("removed", () => {
                if (rayObj.parent) {
                    rayObj.destroy();
                }
                if (playerTrackerObj.parent) {
                    playerTrackerObj.destroy();
                }
            });

            const startPos = vnew();

            while (true) {
                // TODO very arbitrary value, should probably be configurable per enemy
                // Or detect a head position
                rayObj.at(obj.getWorldPosition()).add(0, -30);
                force(rayObj, v.at(0, 16));
                rayObj.speed.at(v.at(playerObj).add(rayObj, -1).normalize().scale(32));
                startPos.at(rayObj);
                yield* Coro.race([
                    sleepf(120),
                    () => distance(rayObj, startPos) > maxRayDistance,
                ]);
            }
        });
}

export namespace mxnDetectPlayer {
    export type Type = ReturnType<typeof mxnDetectPlayer>;
    export interface Context {
        debug: boolean;
        defaultRayDistance: Integer;
        detectionScore: Integer;
        minDetectionScore: Integer;
        readonly isDetected: boolean;
        facing: Polar;
        position: VectorSimple;
        relativePosition: VectorSimple;
        speed: VectorSimple;
        isOnGroundStepsCount: Integer;
        isAirborneStepsCount: Integer;
    }
}

export type MxnDetectPlayer = ReturnType<typeof mxnDetectPlayer>;

function objDetectRay() {
    return new Graphics().beginFill(0xffffff).drawRect(-16, -16, 32, 32)
        .mixin(mxnPhysics, {
            physicsRadius: 16,
            gravity: 0,
        });
}
