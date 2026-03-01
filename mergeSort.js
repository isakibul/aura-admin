function merge(arr, left, mid, right) {
  const n1 = mid - left + 1;
  const n2 = right - mid;

  const L = new Array(n1);
  const R = new Array(n2);

  for (let i = 0; i < n1; i++) {
    L[i] = arr[left + i];
  }

  for (let j = 0; j < n2; j++) {
    R[j] = arr[mid + 1 + j];
  }

  let i = 0,
    j = 0,
    k = left;

  while (i < n1 && j < n2) {
    if (L[i] <= R[j]) {
      arr[k++] = L[i++];
    } else {
      arr[k++] = R[j++];
    }
  }

  while (i < n1) {
    arr[k++] = L[i++];
  }

  while (j < n2) {
    arr[k++] = R[j++];
  }
}

function mergeSort(array, left, right) {
  if (left >= right) return;

  const mid = Math.floor(left + (right - left) / 2);

  mergeSort(array, left, mid);
  mergeSort(array, mid + 1, right);

  merge(array, left, mid, right);
}

const array = [8, 3, 5, 4, 7, 6, 1, 2];

console.log("Before sorting:", array);
mergeSort(array, 0, array.length - 1);
console.log("After sorting:", array);
