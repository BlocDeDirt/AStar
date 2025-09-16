import { AStar } from "./AStar.js";
import { Hunter } from "./Hunter.js";
import { CANVAS, CTX, TICK } from "./main.js";
import { PathNode } from "./PathNode.js";
import { Vector2 } from "./Vector2.js"
export const CELL_DIMENSION = 20;
export const CELL_COUNT = {
    x: 25,
    y: 25
};

export class Grid {
    constructor() {
        this.aStar = new AStar();
        this.hunter = new Hunter(this.aStar);

        this.elapsed = 0;

        /** @type {PathNode[][]} */
        this.pathNodes = null;

        this.mouseIndexPosition = new Vector2(0, 0);
        this.prevMouseIndexPosition = new Vector2(0, 0);

        this.loop = this.mainLoop.bind(this);

        this.isMouseDown = false;

        this.blinkT = 0;

    }

    init() {
        //will create a matrix to pathNodes
        this.createMatrix();

        CANVAS.width = CELL_COUNT.x * CELL_DIMENSION;
        CANVAS.height = CELL_COUNT.y * CELL_DIMENSION;

        CANVAS.addEventListener("mousemove", this.onMouseMove.bind(this));
        CANVAS.addEventListener("mousedown", this.onMouseDown.bind(this));

        document.addEventListener("mousedown", () => this.isMouseDown = true);
        document.addEventListener("mouseup", () => this.isMouseDown = false);

        this.aStar.pathNodes = this.pathNodes;
    }

    /**
     * @param {MouseEvent} e 
     */
    onMouseMove(e) {
        this.mouseIndexPosition.set(Math.floor(e.offsetX / CELL_DIMENSION), Math.floor(e.offsetY / CELL_DIMENSION));

        // clamp to grid bound
        if (this.mouseIndexPosition.x < 0)
            this.mouseIndexPosition.x = 0;
        else if (this.mouseIndexPosition.x >= CELL_COUNT.x)
            this.mouseIndexPosition.x = CELL_COUNT.x - 1;

        if (this.mouseIndexPosition.y < 0)
            this.mouseIndexPosition.y = 0;
        else if (this.mouseIndexPosition.y >= CELL_COUNT.y)
            this.mouseIndexPosition.y = CELL_COUNT.y - 1;

        if (this.isMouseDown) {

            if (!this.prevMouseIndexPosition.equals(this.mouseIndexPosition)) {
                this.pathNodes[this.mouseIndexPosition.y][this.mouseIndexPosition.x].isObstacle = !this.pathNodes[this.mouseIndexPosition.y][this.mouseIndexPosition.x].isObstacle;
            }

        }

        if(!this.prevMouseIndexPosition.equals(this.mouseIndexPosition)) {
            this.hunter.targetIndexPosition.copy(this.mouseIndexPosition);
            this.hunter.recalculatePath = true;
            
        }
        
        this.prevMouseIndexPosition.copy(this.mouseIndexPosition);
    }

    onMouseDown(e) {
        this.mouseIndexPosition.set(Math.floor(e.offsetX / CELL_DIMENSION), Math.floor(e.offsetY / CELL_DIMENSION));
        this.pathNodes[this.mouseIndexPosition.y][this.mouseIndexPosition.x].isObstacle = !this.pathNodes[this.mouseIndexPosition.y][this.mouseIndexPosition.x].isObstacle;
        this.prevMouseIndexPosition.copy(this.mouseIndexPosition);
        
        this.hunter.recalculatePath = true;
    }

    mainLoop(now) {
        this.startTick = now;
        this.elapsed = this.startTick - this.endTick;
        this.endTick = this.startTick;


        this.update();
        this.render();

        requestAnimationFrame(this.loop)
    }

    update(dT) {
        this.blinkT += 100 * dT;
        this.blinkT = this.blinkT % (2 * Math.PI * 100);

        this.hunter.update(dT);
    }

    render() {
        CTX.clearRect(0, 0, CANVAS.width, CANVAS.height);

        for (let y = 0; y < this.pathNodes.length; y++) {
            for (let x = 0; x < this.pathNodes[y].length; x++) {
                const pathNode = this.pathNodes[y][x];

                if (pathNode.isObstacle) {
                    CTX.fillStyle = "black";
                    CTX.fillRect(
                        pathNode.position.x * CELL_DIMENSION,
                        pathNode.position.y * CELL_DIMENSION,
                        CELL_DIMENSION,
                        CELL_DIMENSION
                    );
                }
            }
        }

        this.hunter.render();
        this.renderTarget();
        // this.renderGridLines();
    }

    renderGridLines() {
        const from = new Vector2(0, 0);
        const to = new Vector2(0, 0);

        for (let i = 1; i <= CELL_COUNT.x; i++) {
            const offset = i * CELL_DIMENSION + 0.5;
            from.set(offset, 0);
            to.set(offset, CANVAS.height);
            this.renderLine(from, to, "black");
        }

        for (let i = 1; i <= CELL_COUNT.y; i++) {
            const offset = i * CELL_DIMENSION + 0.5;
            from.set(0, offset);
            to.set(CANVAS.width, offset);
            this.renderLine(from, to, "black");
        }
    }

    renderTarget() {
        const blinkSpeed = 0.05
        const opacity = 0.3 + 0.7 * (Math.sin(this.blinkT * blinkSpeed) + 1) / 2;

        CTX.fillStyle = `rgba(255, 100, 100, ${opacity})`;

        CTX.fillRect(this.mouseIndexPosition.x * CELL_DIMENSION, this.mouseIndexPosition.y * CELL_DIMENSION, CELL_DIMENSION, CELL_DIMENSION);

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

    renderResolvedPath() {
        for (let i = 0; i < this.aStar.resolvedPath.length - 1; i++) {
            const current = this.aStar.resolvedPath[i];
            const next = this.aStar.resolvedPath[i + 1];


            this.renderLine(current, next, "red");
        }
    }

    createMatrix() {
        this.pathNodes = new Array(CELL_COUNT.y);
        for (let y = 0; y < this.pathNodes.length; y++) {
            this.pathNodes[y] = new Array(CELL_COUNT.x);

            for (let x = 0; x < this.pathNodes[y].length; x++) {
                this.pathNodes[y][x] = new PathNode();
                this.pathNodes[y][x].position.set(x, y);

                if(y == 0 || x == 0 || y == CELL_COUNT.y - 1 || x == CELL_COUNT.x - 1)
                    continue;

                if(y % 2 == 0 && x % 2 == 0) {
                    this.pathNodes[y][x].isObstacle = true;
                }
            }
        }
    }
}