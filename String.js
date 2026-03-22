/**
 *
 * STRING ALL METHODS IN ONE
 *
 */

/**
 * Main string
 * @type {string}
 */
let str = "Hello World";

console.log("Original:", str);

/**
 *
 * 1. LENGTH & ACCESS
 *
 */

/** Length of string */
console.log("Length:", str.length);

/** Access character */
console.log("CharAt:", str.charAt(1));

/** Access using index */
console.log("Index access:", str[0]);

/** ASCII/Unicode value */
console.log("CharCodeAt:", str.charCodeAt(0));

/**
 *
 * 2. SEARCH METHODS
 *
 */

/** Find index of substring */
console.log("IndexOf:", str.indexOf("o"));

/** Last occurrence */
console.log("LastIndexOf:", str.lastIndexOf("o"));

/** Check existence */
console.log("Includes:", str.includes("World"));

/** Starts with */
console.log("StartsWith:", str.startsWith("Hello"));

/** Ends with */
console.log("EndsWith:", str.endsWith("World"));

/**
 *
 * 3. EXTRACTION METHODS
 *
 */

/** Slice (supports negative index) */
console.log("Slice:", str.slice(0, 5));

/** Substring (no negative index) */
console.log("Substring:", str.substring(0, 5));

/** Substr (deprecated but still used) */
console.log("Substr:", str.substr(0, 5));

/**
 *
 * 4. MODIFYING STRINGS
 *
 */

/** Replace first match */
console.log("Replace:", str.replace("World", "JS"));

/** Replace all matches */
console.log("ReplaceAll:", str.replaceAll("l", "*"));

/** Uppercase */
console.log("UpperCase:", str.toUpperCase());

/** Lowercase */
console.log("LowerCase:", str.toLowerCase());

/**
 *
 * 5. TRIM & CLEANING
 *
 */

let spaced = "   Hello JS   ";

/** Remove both sides spaces */
console.log("Trim:", spaced.trim());

/** Left trim */
console.log("TrimStart:", spaced.trimStart());

/** Right trim */
console.log("TrimEnd:", spaced.trimEnd());

/**
 *
 * 6. SPLIT & JOIN
 *
 */

/** Convert string to array */
let words = str.split(" ");
console.log("Split:", words);

/** Join array back to string */
console.log("Join:", words.join("-"));

/**
 *
 * 7. CONCATENATION
 *
 */

let a = "Hello";
let b = "JS";

/** Using concat */
console.log("Concat:", a.concat(" ", b));

/** Using + operator */
console.log("Plus:", a + " " + b);

/**
 *
 * 8. PADDING
 *
 */

let pad = "5";

/** Pad start */
console.log("PadStart:", pad.padStart(3, "0"));

/** Pad end */
console.log("PadEnd:", pad.padEnd(3, "0"));

/**
 *
 * 9. REPEAT
 *
 */

/** Repeat string */
console.log("Repeat:", "Hi ".repeat(3));

/**
 *
 * 10. MATCHING (REGEX)
 *
 */

let text = "abc123abc";

/** Match regex */
console.log("Match:", text.match(/[a-z]+/g));

/** Match all */
console.log("MatchAll:", [...text.matchAll(/abc/g)]);

/**
 *
 * 11. MODERN METHODS
 *
 */

/** Check if string contains at position */
console.log("Includes at position:", str.includes("o", 5));
