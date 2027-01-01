import { objText } from "../../../../assets/fonts";
import { Sfx } from "../../../../assets/sounds";
import { onPrimitiveMutate } from "../../../../lib/game-engine/routines/on-primitive-mutate";
import { cyclic } from "../../../../lib/math/number";
import { container } from "../../../../lib/pixi/container";
import { range } from "../../../../lib/range";
import { objNetToy } from "../../obj-net-toy";

const letters = range(26).map((i) => String.fromCharCode(65 + i));

export function objEsotericNetToyLetter(provider: objNetToy.ToyStateProvider) {
    const textObjs = range(3).map(() => objText.Large("").anchored(0.5, 1));

    const backLettersObj = container(
        textObjs[1].at(1, 0),
        textObjs[2].at(0, 1),
    );

    for (const obj of backLettersObj.children) {
        obj.alpha = 0.5;
    }

    const api = {
        backLettersObj,
    };

    return container(
        backLettersObj,
        textObjs[0],
    )
        .merge({ objEsotericNetToyLetter: api })
        .coro(function* (self) {
            const seed = Math.round(self.x / 5);
            const getText = () => letters[cyclic(seed + provider(), 0, letters.length)];
            while (true) {
                for (const obj of textObjs) {
                    obj.text = getText();
                }
                yield onPrimitiveMutate(getText);
                self.play(Sfx.Esoteric.Net.Toy.Chalkboard.rate(0.5, 1.5));
            }
        })
        .track(objEsotericNetToyLetter);
}
