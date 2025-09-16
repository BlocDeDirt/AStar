import { PathNode } from "./PathNode.js";

export class MinBinaryHeap {
    constructor() {
        /** @type {PathNode[]} */
        this.heap = [];
    }

    /** @private */
    getLeftChildIndex(i) {
        return 2 * i + 1;
    }

    /** @private */
    getRightChildIndex(i) {
        return 2 * i + 2;
    }

    /** @private */
    getParentIndex(i) {
        return i > 0 ? Math.floor((i - 1) / 2) : -1;
    }

    /** @private */
    swap(i, j) {
        const temp = this.heap[i];
        this.heap[i] = this.heap[j];
        this.heap[j] = temp;
    }

    push(element) {
        this.heap.push(element);
        this.bubbleUp(this.heap.length - 1);
    }

    pop() {
        if (this.heap.length == 0) return null;
        if (this.heap.length == 1) return this.heap.pop();

        const root = this.heap[0];
        this.heap[0] = this.heap.pop();
        this.bubbleDown(0);
        return root;
    }

    /** @private */
    bubbleUp(index) {
        let parent = this.getParentIndex(index);

        while (parent >= 0 && this.heap[index].fCost < this.heap[parent].fCost) {
            this.swap(index, parent);
            index = parent;
            parent = this.getParentIndex(index);
        }
    }

    /** @private */
    bubbleDown(index = 0) {
        const n = this.heap.length;

        while (true) {
            let smallest = index;
            const left = this.getLeftChildIndex(index);
            const right = this.getRightChildIndex(index);

            if (left < n && this.heap[left].fCost < this.heap[smallest].fCost) {
                smallest = left;
            }
            if (right < n && this.heap[right].fCost < this.heap[smallest].fCost) {
                smallest = right;
            }
            if (smallest == index) break;

            this.swap(index, smallest);
            index = smallest;
        }
    }
}
