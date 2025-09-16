import { Vector2 } from "./Vector2.js";

// we will never move in diagonal.
export const DISPLACEMENT_COST = 1;

export class PathNode {
    constructor() {
        this.position = new Vector2(0, 0);
        this.inClosedList = false;
        this.isObstacle = false;
        this.inOpenList = false;

        /**distance from starting node - calculated cost 1 up down left right & 1.4 in diagonal */
        this.gCost = 0;

        /**distance from end node - calculated with the manhattan/octile distance */
        this.hCost = 0;

        /**G cost + H cost */
        this.fCost = 0;

        /**@type {PathNode|null} */
        this.parent = null;
    }

    calculateCost(hCost) {
        if(this.parent == null) {
            throw new Error("Frick you, unable to calculate gCost, the parent is null");
        }
        this.hCost = hCost;
        this.gCost = this.parent.gCost + DISPLACEMENT_COST;
        this.fCost = this.hCost + this.gCost;
    }
}