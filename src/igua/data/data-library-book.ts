import { Integer } from "../../lib/math/number-alias-types";
import { txt } from "../../lib/pixi/txt";
import { objFigureInputActionControl } from "../objects/figures/obj-figure-action-control";

export namespace DataLibraryBook {
    export type SubjectId = "combat" | "spirit" | "spells";

    export interface Catalog {
        locationSeed: Integer;
        books: Book[];
    }

    export interface Book {
        title: string;
        pages: (string | (() => string))[];
    }

    export const catalogs: Record<SubjectId, Catalog> = {
        combat: {
            locationSeed: 222222692,
            books: [
                {
                    title: "On Defending Oneself",
                    pages: [
                        "Has this ever happened to you: An angel is hurling a big attack at you and there is no chance you'll get away?",
                        "Consider this: Ducking",
                        "By default, ducking will reduce incoming physical damage by 20%.",
                        "Emotional, Overheat, Poison, and Wetness attacks do not receive this reduction.",
                        "However! Successfully ducking to defend against an attack will ALWAYS leave you with 1HP if you are above 1HP.",
                        "I hope you enjoyed this lesson on ducking.",
                    ],
                },
                {
                    title: "Executing Claw Attacks... Perfectly!",
                    pages: [
                        "Perfect Claw Attacks, you've heard of them, but what are they?",
                        "You may first wish to educate yourself on what a Claw Attack is first.",
                        "Please refer to the book \"Distinguishing Claw and Face Attacks\".",
                        () =>
                            txt`Perfect Claw Attacks are performed by pressing ${
                                objFigureInputActionControl("Jump")
                            } right as you are about to land on your enemy.`,
                        "A Perfect Claw Attack will deal approximately 30% more damage to an enemy.",
                        "You can even practice Perfect Claw Attacks without enemies around!",
                        () =>
                            txt`Try maintaining forward momentum and pressing ${
                                objFigureInputActionControl("Jump")
                            } just before landing on the ground.`,
                        "When performed correctly, you will kick up special dust and gain some forward momentum!",
                    ],
                },
                {
                    title: "Helium, Overheat, Poison, Wetness... Oh My!",
                    pages: [
                        "Helium, Overheat, Poison, and Wetness are conditions to which iguanas and many angels are susceptible.",
                        "These conditions can build up gradually due to exposure.",
                        "Helium: When Helium builds up, iguanas gain a ballon.",
                        "Ballons alter the effect of gravity on iguanas.",
                        "Overheat: When Overheat builds up, angels and iguanas will suffer instantaneous Overheat damage.",
                        "There are several brands of Shoe that will slow Overheat build up and reduce Overheat damage.",
                        "Poison: When Poison builds up, angels and iguanas will suffer gradual Poison damage.",
                        "Poison damage is non-fatal, never reducing the afflicted's health below 5HP.",
                        "Iguanas move and bounce faster while afflicted with Poison.",
                        "Poison may be cured with medicine available at certain shops.",
                        "Poison may have different severity levels, resulting in faster Poison damage and increased iguana speed.",
                        "Wetness: When Wetness builds up, angels and iguanas will drip with fluid.",
                        "This has no apparent impact on fighting ability of angels nor iguanas.",
                    ],
                },
                {
                    title: "Distinguishing Claw and Face Attacks",
                    pages: [
                        "Your claws are powerful weapons.",
                        "However, it is important that you use them properly.",
                        "To deal maximum damage to an enemy with melee attacks, you must stomp on enemies from above.",
                        "If your claws are the first to touch an enemy, you will deal a Claw Attack.",
                        "Otherwise, you will deal a Face Attack.",
                        "Face Attacks can deal less than 50% of Claw Attack physical damage.",
                    ],
                },
            ],
        },
        spirit: {
            locationSeed: 33333333999,
            books: [
                {
                    title: "What Happens When I Die? A Practical Perspective",
                    pages: [
                        "In the reformed world that the Wizard of Emotion has carved out for us, dying is a routine thing.",
                        "You run around, smiling as big as day, having a great time, etc...",
                        "But then you hit a couple spikes, or get burned or something, and your spirit is ejected from your frigging body!!!",
                        "Don't worry. This is normal. In fact, it may be desireable.",
                        "When you die, your valuables and all pocket items will be lost and converted into spirit experience.",
                        "Spirit experience can be traded for useful items at the Indiana University and Ohio Cemetery.",
                        "Finally, your spirit reunites with your body at its respawn location.",
                        "Once reunited, your HP will be replenished to maximum and your Poison level, if it was greater than 1, will be reduced to 1.",
                    ],
                },
                {
                    title: "Respawn Locations for Travelers",
                    pages: [
                        "Planning a trip? You may want to update your respawn location in case of emergencies.",
                        "Below are a list of agents certified to modify your respawn location. Last updated 20XX",
                        "1. Doctor Sprite - Indiana University Infirmary",
                        "2. The Owl - Ohio Cemetery",
                        "Please note that agents are entitled to charge a fee to modify respawn locations.",
                    ],
                },
            ],
        },
        spells: {
            locationSeed: 11111111111111,
            books: [
                {
                    title: "What is EmoP?",
                    pages: [
                        "EmoP is short for \"Emotional Power\".",
                        "Spells require your EmoP to be at your Max EmoP in order to be cast.",
                        "When you cast a spell, your EmoP will be reduced to zero.",
                        "Thankfully, EmoP is replenished gradually.",
                    ],
                },
                {
                    title: "The Costs and Requirements of Spells",
                    pages: [
                        "Some spells require that you have a certain number of pocket items.",
                        "Other spells might require that you have a key, such as a Flop Blind Box.",
                        "Certain spells may consume these required items on each cast.",
                    ],
                },
            ],
        },
    };
}
