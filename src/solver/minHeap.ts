/**
 * O(log V) binary min-heap priority queue for deterministic Dijkstra routing.
 */
export class MinHeap<T> {
  private readonly items: Array<{ key: number; value: T }> = [];

  get size(): number {
    return this.items.length;
  }

  push(key: number, value: T): void {
    this.items.push({ key, value });
    this.bubbleUp(this.items.length - 1);
  }

  pop(): { key: number; value: T } | undefined {
    if (this.items.length === 0) return undefined;
    const top = this.items[0];
    const last = this.items.pop();
    if (this.items.length > 0 && last) {
      this.items[0] = last;
      this.sinkDown(0);
    }
    return top;
  }

  private bubbleUp(index: number): void {
    let idx = index;
    while (idx > 0) {
      const parentIdx = (idx - 1) >> 1;
      const current = this.items[idx];
      const parent = this.items[parentIdx];
      if (!current || !parent || current.key >= parent.key) break;
      this.items[idx] = parent;
      this.items[parentIdx] = current;
      idx = parentIdx;
    }
  }

  private sinkDown(index: number): void {
    let idx = index;
    const len = this.items.length;
    while (true) {
      const left = idx * 2 + 1;
      const right = idx * 2 + 2;
      let smallest = idx;

      const smallestItem = this.items[smallest];
      const leftItem = left < len ? this.items[left] : undefined;
      const rightItem = right < len ? this.items[right] : undefined;

      if (leftItem && smallestItem && leftItem.key < smallestItem.key) {
        smallest = left;
      }
      const nextSmallestItem = this.items[smallest];
      if (rightItem && nextSmallestItem && rightItem.key < nextSmallestItem.key) {
        smallest = right;
      }
      if (smallest === idx) break;
      const swapTarget = this.items[smallest];
      const current = this.items[idx];
      if (swapTarget && current) {
        this.items[idx] = swapTarget;
        this.items[smallest] = current;
      }
      idx = smallest;
    }
  }
}
