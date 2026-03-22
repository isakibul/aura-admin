export default class Queue {
  constructor() {
    this.items = [];
  }

  enqueue(item) {
    this.items.push(item);
  }

  dequeue() {
    if (this.isEmpty()) {
      return;
    }
    return this.items.shift();
  }

  front() {
    if (this.isEmpty()) {
      return;
    }
    return this.items[0];
  }

  isEmpty() {
    return this.items.length === 0;
  }

  view() {
    console.log(this.items);
  }
}

/**
 * Example Usages
 */
const queue = new Queue();

queue.enqueue(10);
queue.enqueue(20);
queue.enqueue(30);

console.log("Queue after enqueue:");
queue.view();

console.log("Front:", queue.front());

console.log("Dequeued:", queue.dequeue());

console.log("After dequeue:");
queue.view();

console.log("Is Empty?", queue.isEmpty());

queue.dequeue();
queue.dequeue();

console.log("After clearing:");
queue.view();

console.log("Is Empty Now?", queue.isEmpty());
console.log("Front when empty:", queue.front());
