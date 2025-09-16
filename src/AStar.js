import { CELL_COUNT, CELL_DIMENSION } from "./Grid.js";
import { MinBinaryHeap } from "./MinBinaryHeap.js";
import { DISPLACEMENT_COST, PathNode } from "./PathNode.js";
import { Vector2 } from "./Vector2.js";

export class AStar {

    constructor() {
        /** @type {Vector2[]} */
        this.resolvedPath = [];

        /** @type {PathNode[][]} */
        this.pathNodes = null;

        this.offsets = [
            new Vector2(0, -1), // up
            new Vector2(-1, 0), // left
            new Vector2(0, 1),  // down
            new Vector2(1, 0),  // right
        ];

        this.hasFoundTarget = false;
        this.openList = new MinBinaryHeap();
        this.targetPosition = new Vector2(10, 10);
        this.startPosition = new Vector2(0, 0);

        /** @type {PathNode | null} */
        this.currentNode = null;
    }

    reset() {
        // empty arrays
        this.openList.heap.length = 0;
        this.resolvedPath.length = 0;

        this.hasFoundTarget = false;

        //reset every nodes
        for (let y = 0; y < this.pathNodes.length; y++) {
            for (let x = 0; x < this.pathNodes[y].length; x++) {
                const pathNode = this.pathNodes[y][x];
                pathNode.inClosedList = false;
                pathNode.inOpenList = false;
                pathNode.parent = null;
                pathNode.fCost = 0;
                pathNode.gCost = 0;
                pathNode.hCost = 0;
            }
        }

        const startNode = this.pathNodes[this.startPosition.y][this.startPosition.x];

        startNode.inOpenList = true;
        this.openList.push(startNode);

    }

    /**
     * @param {Vector2} start 
     * @param {Vector2} target 
     * @returns 
     */
    scan(start, target) {
        this.startPosition.copy(start);
        this.targetPosition.copy(target);
        this.reset();
        
        // without this condition if ever the target is already at the start or vice versa - we will enter in a fricking
        // infinite loop and causing a FRICKING MEMORY LEAK
        if (this.targetPosition.equals(this.startPosition)) {
            return false;
        }

        // count iterator if somehow we are in a weird ass edge case there is this guard
        const maxCountCell = CELL_COUNT.x * CELL_COUNT.y;
        let count = 0;
        while (!this.hasFoundTarget && count < maxCountCell) {

            const lowestfCostNode = this.openList.pop();
            // no more node found - probably unable to reach target
            if (!lowestfCostNode) {
                return false;
            }

            // track the current node being processed to trace back the path if the target is reached
            this.currentNode = lowestfCostNode;
            this.currentNode.inClosedList = true;

            const tempPosition = new Vector2(0, 0);
            for (const offset of this.offsets) {
                tempPosition.copy(lowestfCostNode.position);
                tempPosition.x += offset.x;
                tempPosition.y += offset.y;

                // found target update the currentNode and parent to have a complete path until the target
                if (tempPosition.equals(this.targetPosition)) {
                    const neighborNode = this.pathNodes[tempPosition.y][tempPosition.x];
                    neighborNode.parent = lowestfCostNode;
                    this.currentNode = neighborNode;
                    this.hasFoundTarget = true;
                    this.traceBackPath();
                    return true;
                }

                if (!this.positionInBounds(tempPosition))
                    continue;


                const neighborNode = this.pathNodes[tempPosition.y][tempPosition.x];

                // obstacle or already visited
                if (neighborNode.isObstacle || neighborNode.inClosedList)
                    continue;

                if (neighborNode.inOpenList) {
                    if (lowestfCostNode.gCost + DISPLACEMENT_COST < neighborNode.gCost) {
                        neighborNode.parent = lowestfCostNode;
                        const hCost = this.manhattanDistance(neighborNode.position, this.targetPosition)
                        neighborNode.calculateCost(hCost);
                    }
                } else {
                    neighborNode.parent = lowestfCostNode;
                    const hCost = this.manhattanDistance(neighborNode.position, this.targetPosition)
                    neighborNode.calculateCost(hCost);
                    neighborNode.inOpenList = true;
                    this.openList.push(neighborNode)
                }

            }

            count++;
        }
        
        
        
        return false;
    }

    /**
     * @param {Vector2} position 
     */
    positionInBounds(position) {
        return position.x >= 0 && position.x < CELL_COUNT.x && position.y >= 0 && position.y < CELL_COUNT.y;
    }

    /**
     * @param {Vector2} a 
     * @param {Vector2} b 
     */
    manhattanDistance(a, b) {
        return Math.abs(a.x - b.x) + Math.abs(a.y - b.y);
    }

    traceBackPath() {
        let node = this.currentNode;

        //will convert the index/node position to "real" coordinate position
        const halfCellDimension = CELL_DIMENSION * 0.5;
        const v = new Vector2(halfCellDimension, halfCellDimension);
        while (node != null) {
            const clone = node.position.clone();
            clone.mult(CELL_DIMENSION);
            clone.add(v);
            this.resolvedPath.push(clone);
            node = node.parent;
        }
    }


}