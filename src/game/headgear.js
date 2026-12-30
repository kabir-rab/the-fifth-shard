// Headgear the packs don't have, as plain data: a hood, a cap, horns and a crown gem.
// Positions are from the head bone, in the model's own units, so they can be drawn and checked anywhere.
// Each piece: [shape, arguments, position, turn, stretch]. The shapes take the same arguments as in three.js.
// Knight, Mage and Reaver also have a helmet or hat on their model, which the rarity colours.
export const HEAD_Y=1.241; // height of the head bone on every hero model
export const HEADGEAR={
  ranger:[ // a hood: pointed, drawn forward over the brow, with a cowl round the neck
    ["sphere",[0.66,18,14,2.3,4.82,0,2.15],[0,0.53,-0.02],[0,0,0],[1,1.04,1.04]],
    ["sphere",[0.66,14,8,0.6,1.94,0,1.0],[0,0.53,-0.02],[0,0,0],[1,1.04,1.1]],
    ["cone",[0.4,0.78,10],[0,1.16,-0.34],[-0.85,0,0],[1,1,0.8]],
    ["cylinder",[0.48,0.72,0.28,16,1,true],[0,-0.09,-0.04],[0,0,0],[1,1,0.9]]],
  rogue:[ // a peaked cap with two tails
    ["sphere",[0.66,14,8,0,6.29,0,1.58],[0,0.68,-0.02],[-0.14,0,0],[1,0.68,1]],
    ["cylinder",[0.68,0.68,0.13,14,1,true],[0,0.69,-0.02],[-0.14,0,0],[1,1,1]],
    ["box",[0.66,0.07,0.42],[0,0.77,0.74],[0.14,0,0],[1,1,1]],
    ["cone",[0.16,0.55,6],[0.14,0.48,-0.72],[-2.2,0,0.3],[1,1,1]],
    ["cone",[0.13,0.45,6],[-0.14,0.46,-0.7],[-2.3,0,-0.3],[1,1,1]]],
  reaver:[ // horns through the bear hat
    ["cone",[0.17,0.62,8],[0.66,0.98,0.1],[0,0,-0.95],[1,1,1]],
    ["cone",[0.17,0.62,8],[-0.66,0.98,0.1],[0,0,0.95],[1,1,1]],
    ["cylinder",[0.19,0.19,0.12,10,1,true],[0.48,0.85,0.1],[0,0,-0.95],[1,1,1]],
    ["cylinder",[0.19,0.19,0.12,10,1,true],[-0.48,0.85,0.1],[0,0,0.95],[1,1,1]]],
  showoff:[ // a fifth stone floating over the crown it already wears
    ["sphere",[0.17,4,2,0,6.29,0,3.15],[0,1.6,0.4],[0,0,0],[1,1.35,1]]]
};
// A crown on its own, for the Quintessence's helmet in the bag
export const CROWN=[["cylinder",[0.55,0.55,0.2,18,1,true],[0,0.8,0],[0,0,0],[1,1,1]],
  ["cone",[0.13,0.42,6],[0,1.1,0.52],[0,0,0],[1,1,1]],["cone",[0.11,0.34,6],[0.42,1.06,0.34],[0,0,-0.15],[1,1,1]],["cone",[0.11,0.34,6],[-0.42,1.06,0.34],[0,0,0.15],[1,1,1]],
  ["cone",[0.1,0.3,6],[0.52,1.04,-0.14],[0,0,-0.2],[1,1,1]],["cone",[0.1,0.3,6],[-0.52,1.04,-0.14],[0,0,0.2],[1,1,1]]];
