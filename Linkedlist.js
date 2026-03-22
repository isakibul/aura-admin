/**
 * 1. SINGLY LINKED LIST
 */

/**
 * Node for Singly Linked List
 */
class SLLNode {
  constructor(value) {
    this.value = value;
    this.next = null;
  }
}

/**
 * Singly Linked List Class
 */
class SinglyLinkedList {
  constructor() {
    this.head = null;
  }

  /** Insert at end */
  append(value) {
    const newNode = new SLLNode(value);

    if (!this.head) {
      this.head = newNode;
      return;
    }

    let temp = this.head;
    while (temp.next) {
      temp = temp.next;
    }

    temp.next = newNode;
  }

  /** Insert at beginning */
  prepend(value) {
    const newNode = new SLLNode(value);
    newNode.next = this.head;
    this.head = newNode;
  }

  /** Delete by value */
  delete(value) {
    if (!this.head) return;

    if (this.head.value === value) {
      this.head = this.head.next;
      return;
    }

    let temp = this.head;
    while (temp.next && temp.next.value !== value) {
      temp = temp.next;
    }

    if (temp.next) {
      temp.next = temp.next.next;
    }
  }

  /** Display list */
  print() {
    let temp = this.head;
    let result = "";

    while (temp) {
      result += temp.value + " -> ";
      temp = temp.next;
    }

    console.log(result + "null");
  }
}

/**
 * Usage - Singly Linked List
 */
const sll = new SinglyLinkedList();
sll.append(1);
sll.append(2);
sll.append(3);
sll.prepend(0);
sll.delete(2);
console.log("Singly Linked List:");
sll.print();

/**
 * 2. DOUBLY LINKED LIST
 */

class DLLNode {
  constructor(value) {
    this.value = value;
    this.next = null;
    this.prev = null;
  }
}

class DoublyLinkedList {
  constructor() {
    this.head = null;
  }

  /** Insert at end */
  append(value) {
    const newNode = new DLLNode(value);

    if (!this.head) {
      this.head = newNode;
      return;
    }

    let temp = this.head;
    while (temp.next) {
      temp = temp.next;
    }

    temp.next = newNode;
    newNode.prev = temp;
  }

  /** Insert at beginning */
  prepend(value) {
    const newNode = new DLLNode(value);

    if (this.head) {
      this.head.prev = newNode;
      newNode.next = this.head;
    }

    this.head = newNode;
  }

  /** Print forward */
  printForward() {
    let temp = this.head;
    let result = "";

    while (temp) {
      result += temp.value + " <-> ";
      temp = temp.next;
    }

    console.log(result + "null");
  }

  /** Print backward */
  printBackward() {
    let temp = this.head;

    while (temp && temp.next) {
      temp = temp.next;
    }

    let result = "";
    while (temp) {
      result += temp.value + " <-> ";
      temp = temp.prev;
    }

    console.log(result + "null");
  }
}

/**
 * Usage - Doubly Linked List
 */
const dll = new DoublyLinkedList();
dll.append(1);
dll.append(2);
dll.append(3);
dll.prepend(0);

console.log("\nDoubly Linked List (Forward):");
dll.printForward();

console.log("Doubly Linked List (Backward):");
dll.printBackward();

/**
 * 3. CIRCULAR LINKED LIST
 */

class CLLNode {
  constructor(value) {
    this.value = value;
    this.next = null;
  }
}

class CircularLinkedList {
  constructor() {
    this.head = null;
  }

  /** Insert at end */
  append(value) {
    const newNode = new CLLNode(value);

    if (!this.head) {
      this.head = newNode;
      newNode.next = this.head;
      return;
    }

    let temp = this.head;
    while (temp.next !== this.head) {
      temp = temp.next;
    }

    temp.next = newNode;
    newNode.next = this.head;
  }

  /** Print circular list (safe traversal) */
  print() {
    if (!this.head) return;

    let temp = this.head;
    let result = "";

    do {
      result += temp.value + " -> ";
      temp = temp.next;
    } while (temp !== this.head);

    console.log(result + "(back to head)");
  }
}

/**
 * Usage - Circular Linked List
 */
const cll = new CircularLinkedList();
cll.append(1);
cll.append(2);
cll.append(3);

console.log("\nCircular Linked List:");
cll.print();
