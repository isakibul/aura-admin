class Stack {
  constructor() {
    this.items = [];
  }

  push(item) {
    this.items.push(item);
  }

  pop() {
    return this.items.pop();
  }

  top() {
    if (this.items.length === 0) {
      return;
    }

    return this.items[this.items.length - 1];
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
const stack = new Stack();

stack.push(1);
stack.push(2);
stack.push(3);

console.log("Stack after pushes:");
stack.view();

console.log("Top:", stack.top());

console.log("Popped:", stack.pop());

console.log("After pop:");
stack.view();

console.log("Is Empty?", stack.isEmpty());

stack.pop();
stack.pop();

console.log("After clearing:");
stack.view();

console.log("Is Empty Now?", stack.isEmpty());
console.log("Top when empty:", stack.top());
