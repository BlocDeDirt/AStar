import { AStar } from "./AStar.js";
import { CELL_DIMENSION } from "./Grid.js";
import { CTX, TICK } from "./main.js";
import { PathNode } from "./PathNode.js";
import { Vector2 } from "./Vector2.js";

/**
 * When the hunter can not reach/find a path to connect to the target
 * it will start a timeout and every <TIMEOUT_PATHFINDING> ms, it will rescan to try to find da wae
 * better than to run it every fricking frames BOI
 */
const TIMEOUT_PATHFINDING = 150;

/**
 * Speed of the linear interpolation between 2 nodes
 */
const SPEED = 8;
export class Hunter {

    /**
     * @param {AStar} aStar 
     */
    constructor(aStar) {
        this.startIndexPosition = new Vector2(0, 0);
        this.targetIndexPosition = new Vector2(20, 24);
        this.aStar = aStar;

        /**@type {PathNode[]} */
        this.resolvedPath = [];
        this.resolvedPathStartIndex = 0;
        this.resolvedPathEndIndex = 0;

        //start at the top - left cell
        this.position = new Vector2(Math.floor(CELL_DIMENSION * 0.5), Math.floor(CELL_DIMENSION * 0.5));

        /** @type {HTMLInputElement} */
        this.startChaseInput = document.getElementById("start_chase");

        this.shouldChase = false;
        this.startChaseInput.addEventListener("change", () => this.shouldChase = this.startChaseInput.checked);

        this.positionStart = this.position.clone();
        this.positionEnd = this.position.clone();

        this.lastTimePathfinding = 0;

        this.recalculatePath = false;
        this.t = 0;

        this.startTimeout = true;
    }

    update(dT) {
        if (!this.shouldChase) {
            return;
        }

        if (this.startTimeout) {
            this.handlePathfindingTimeout();
            return;
        }

        this.moveAlongPath(dT);
    }

    handlePathfindingTimeout() {
        if (TICK.start - this.lastTimePathfinding <= TIMEOUT_PATHFINDING) {
            return;
        }

        const foundPath = this.findPath(this.startIndexPosition, this.targetIndexPosition);
        if (foundPath) {
            this.initializeNewPath();
            this.startTimeout = false;
        }
    }

    moveAlongPath(dT) {
        if (this.positionStart.equals(this.positionEnd)) {
            return;
        }

        this.updateMovementProgress(dT);

        if (this.t == 1) {
            this.handleMovementComplete();
        }
    }

    updateMovementProgress(dT) {
        this.t = Math.min(this.t + dT * SPEED, 1);
        this.position.lerp(this.positionStart, this.positionEnd, this.t);
    }

    handleMovementComplete() {
        this.t = 0;

        if (this.recalculatePath) {
            this.handlePathRecalculation();
            return;
        }

        this.advanceToNextPathSegment();
    }

    handlePathRecalculation() {
        this.updateStartPositionFromCurrent();
        this.recalculatePath = false;

        const foundPath = this.findPath(this.startIndexPosition, this.targetIndexPosition);
        if (foundPath) {
            this.initializeNewPath();
        } else {
            this.startTimeout = true;
        }
    }

    advanceToNextPathSegment() {
        this.resolvedPathStartIndex--;

        //clamp to 0
        this.resolvedPathEndIndex = Math.max(this.resolvedPathEndIndex - 1, 0);

        this.updatePathPositions();

        if (this.isPathComplete()) {
            this.handlePathCompletion();
        }
    }

    handlePathCompletion() {
        this.startTimeout = true;
        this.updateStartPositionFromCurrent();
    }

    findPath(start, target) {
        const foundPath = this.aStar.scan(start, target);
        this.lastTimePathfinding = TICK.start;
        return foundPath;
    }

    initializeNewPath() {
        this.resolvedPath = this.aStar.resolvedPath;
        this.resolvedPathStartIndex = this.resolvedPath.length - 1;
        this.resolvedPathEndIndex = Math.max(this.resolvedPath.length - 2, 0);
        this.updatePathPositions();
    }

    updatePathPositions() {
        this.positionStart.copy(this.resolvedPath[this.resolvedPathStartIndex]);
        this.positionEnd.copy(this.resolvedPath[this.resolvedPathEndIndex]);
    }

    updateStartPositionFromCurrent() {
        this.startIndexPosition.set(
            Math.floor(this.position.x / CELL_DIMENSION),
            Math.floor(this.position.y / CELL_DIMENSION)
        );
    }

    isPathComplete() {
        return this.resolvedPathEndIndex == this.resolvedPathStartIndex;
    }


    render() {
        if (this.shouldChase)
            this.renderResolvedPath();

        CTX.beginPath();
        CTX.fillStyle = "#037ffc";
        CTX.arc(this.position.x, this.position.y, (CELL_DIMENSION * 0.4), 0, 2 * Math.PI);
        CTX.fill();

    }


    renderResolvedPath() {
        for (let i = 0; i < this.aStar.resolvedPath.length - 1; i++) {
            const current = this.aStar.resolvedPath[i];
            const next = this.aStar.resolvedPath[i + 1];


            this.renderLine(current, next, "red");
        }
    }

    /**
     * @param {Vector2} a 
     * @param {Vector2} b 
     * @param {string} color 
     */
    renderLine(a, b, color) {
        CTX.beginPath();
        CTX.strokeStyle = color;
        CTX.moveTo(a.x, a.y);
        CTX.lineTo(b.x, b.y);
        CTX.stroke();
    }
}