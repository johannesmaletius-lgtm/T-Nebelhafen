/** Undo for unfinished puzzle drafts, independent of campaign progress. */
export class MoveHistory<T> {
  private entries: T[] = [];
  constructor(private readonly limit = 100) {}
  push(value: T): void {
    this.entries.push(structuredClone(value));
    if (this.entries.length > this.limit) this.entries.shift();
  }
  pop(): T | undefined { return this.entries.pop(); }
  clear(): void { this.entries.length = 0; }
  get size(): number { return this.entries.length; }
}
