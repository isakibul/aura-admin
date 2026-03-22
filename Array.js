/**
 *
 * ARRAY ALL METHODS IN ONE
 *
 */

/**
 * Main array for operations
 * @type {number[]}
 */
let arr = [1, 2, 3, 4, 5];

console.log("Original:", arr);

/**
 *
 * 1. ADD / REMOVE OPERATIONS
 *
 */

/** Adds element at the end of array */
arr.push(6);

/** Adds element at the beginning */
arr.unshift(0);

/** Removes last element */
arr.pop();

/** Removes first element */
arr.shift();

/**
 * Removes 1 element at index 2
 * splice(startIndex, deleteCount)
 */
arr.splice(2, 1);

/**
 * Inserts 99 at index 2 without removing elements
 * splice(startIndex, deleteCount, item)
 */
arr.splice(2, 0, 99);

console.log("After Add/Remove:", arr);

/**
 *
 * 2. ACCESS / SEARCH METHODS
 *
 */

/** Returns first index of value */
console.log("IndexOf 3:", arr.indexOf(3));

/** Returns last index of value */
console.log("LastIndexOf 3:", arr.lastIndexOf(3));

/** Checks if value exists */
console.log("Includes 4:", arr.includes(4));

/** Finds first element greater than 2 */
console.log(
  "Find > 2:",
  arr.find((x) => x > 2),
);

/** Finds index of first element greater than 2 */
console.log(
  "FindIndex > 2:",
  arr.findIndex((x) => x > 2),
);

/**
 *
 * 3. ITERATION METHODS
 *
 */

/** Executes function for each element */
arr.forEach((x) => console.log("ForEach:", x));

/** Creates new array by transforming elements */
let mapped = arr.map((x) => x * 2);
console.log("Map:", mapped);

/** Filters elements based on condition */
let filtered = arr.filter((x) => x % 2 === 0);
console.log("Filter:", filtered);

/** Reduces array to single value */
let reduced = arr.reduce((acc, x) => acc + x, 0);
console.log("Reduce (sum):", reduced);

/**
 *
 * 4. SORT / REVERSE
 *
 */

/** Sort numbers in ascending order */
let nums = [3, 1, 4, 2];
nums.sort((a, b) => a - b);
console.log("Sorted:", nums);

/** Reverse array */
nums.reverse();
console.log("Reversed:", nums);

/**
 *
 * 5. COPY / MERGE
 *
 */

let a = [1, 2];
let b = [3, 4];

/** Merge arrays */
let merged = a.concat(b);
console.log("Concat:", merged);

/** Copy array using spread operator */
let spreadCopy = [...a];
console.log("Spread Copy:", spreadCopy);

/**
 *
 * 6. SLICE (NON-MUTATING)
 *
 */

/** Extract portion of array */
let sliced = arr.slice(1, 4);
console.log("Slice:", sliced);

/**
 *
 * 7. STRING CONVERSION
 *
 */

/** Convert array to string with separator */
console.log("Join:", arr.join("-"));

/** Convert array to string */
console.log("ToString:", arr.toString());

/**
 *
 * 8. CONDITION CHECKS
 *
 */

/** Checks if any element satisfies condition */
console.log(
  "Some > 3:",
  arr.some((x) => x > 3),
);

/** Checks if all elements satisfy condition */
console.log(
  "Every > 0:",
  arr.every((x) => x > 0),
);

/**
 *
 * 9. FLATTEN / ADVANCED
 *
 */

let nested = [1, [2, [3, 4]]];

/** Flattens array by 1 level */
console.log("Flat(1):", nested.flat());

/** Flattens array by 2 levels */
console.log("Flat(2):", nested.flat(2));

/** Map + flatten combined */
console.log(
  "FlatMap:",
  [1, 2, 3].flatMap((x) => [x * 2]),
);

/**
 *
 * 10. CREATE / FILL
 *
 */

/** Creates array filled with 0 */
let filled = new Array(5).fill(0);
console.log("Fill:", filled);

/** Creates array from iterable */
console.log("Array.from:", Array.from("hello"));

/**
 *
 * 11. MODERN METHODS (ES2022+)
 *
 */

let modern = [5, 2, 8, 1];

/** Returns sorted copy (no mutation) */
console.log("toSorted:", modern.toSorted());

/** Returns reversed copy (no mutation) */
console.log("toReversed:", modern.toReversed());

/** Returns spliced copy (no mutation) */
console.log("toSpliced:", modern.toSpliced(1, 2));

/** Access last element safely */
console.log("at(-1):", modern.at(-1));
