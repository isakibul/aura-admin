function listNode(val, next = null) {
  this.val = val === undefined ? 0 : val;
  this.next = next === undefined ? null : next;
}

function createList(arr) {
  let dummy = new listNode(0);

  let current = dummy;

  for (let val of arr) {
    current.next = new listNode(val);
    current = current.next;
  }

  return dummy.next;
}

function insertAtHead(head, val) {
  return new listNode(val, head);
}

function printList(head) {
  let result = [];

  while (head) {
    result.push(head.val);
    head = head.next;
  }

  console.log(result.join(" -> ") + " -> null");
}

/**
 * Example usages
 */
let head = createList([2, 3, 4]);
head = insertAtHead(head, 1);
printList(head);
