// Class sets (pure rules). The gear work fills in the data; these signatures are the contract.
export const SET_CHANCE={boss:.025,mob:.001}; // chance of a set piece from one kill
export const rollSet=(boss,v)=>v<(boss?SET_CHANCE.boss:SET_CHANCE.mob); // v: a random number from 0 to 1
export const setPiece=(cls,slot)=>null; // TODO gear: {slot:'w'|'a'|'t'|'h', r:3, v, set:cls}
export const setCount=hero=>0; // TODO gear: set pieces of its own class a hero wears, 0 to 4
