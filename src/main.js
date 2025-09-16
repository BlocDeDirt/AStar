import { Grid } from "./Grid.js";


export const TICK = {
    start: 0,
    end: 0,
    elapsed : 0,
}

export const CANVAS = document.querySelector("canvas");
export const CTX = CANVAS.getContext("2d");

const grid = new Grid();
grid.init();

TICK.start = performance.now();
TICK.end = TICK.start;

requestAnimationFrame(loop);

function loop(now) {
    TICK.start = now;
    TICK.elapsed = TICK.start - TICK.end;
    const dT = TICK.elapsed / 1000;


    grid.update(dT);
    grid.render();
    
    TICK.end = TICK.start
    requestAnimationFrame(loop);
}


// const grid = new Grid()
// grid.init();