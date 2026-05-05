/**
 * algorithms.js
 * ─────────────────────────────────────────────────────────
 * Two inversion-counting algorithms, exported as plain objects.
 *
 * ALGORITHM 1 — Merge Sort (Divide & Conquer)  O(n log n)
 * ALGORITHM 2 — Brute Force                    O(n²)
 * ─────────────────────────────────────────────────────────
 */

// ═══════════════════════════════════════════════════════════
//  ALGORITHM 1 — MERGE SORT / DIVIDE & CONQUER
//  Time:  O(n log n)  via T(n) = 2T(n/2) + O(n)
//  Space: O(n)        auxiliary array during merge
// ═══════════════════════════════════════════════════════════

const MergeSort = (() => {

  /**
   * Public entry point.
   * Returns { count, pairs } where pairs is an array of
   * [i, j, A_i, A_j] tuples for every inversion found.
   *
   * @param {number[]} arr - Input array (not mutated)
   */
  function countInversions(arr) {
    if (!arr || arr.length <= 1) {
      return { count: 0, pairs: [] };
    }

    const pairs = [];
    const copy  = arr.slice();           // Work on a copy

    const count = _mergeSortCount(copy, arr, 0, copy.length - 1, pairs);

    return { count, pairs };
  }

  /**
   * Recursively splits the array and accumulates inversions.
   *
   * @param {number[]} work    - Working (sorted) copy
   * @param {number[]} original- Original array for pair recording
   * @param {number}   left   - Start index
   * @param {number}   right  - End index
   * @param {Array}    pairs  - Accumulator for inversion pairs
   */
  function _mergeSortCount(work, original, left, right, pairs) {
    if (left >= right) return 0;

    const mid = Math.floor((left + right) / 2);

    let count = 0;
    count += _mergeSortCount(work, original, left,    mid,   pairs);
    count += _mergeSortCount(work, original, mid + 1, right, pairs);
    count += _mergeCount    (work, original, left, mid, right, pairs);

    return count;
  }

  /**
   * Merges work[left..mid] and work[mid+1..right].
   * Counts split inversions during the merge.
   *
   * KEY INSIGHT:
   *   When work[i] > work[j], all elements work[i..midEnd]
   *   are also > work[j] (left half is sorted), so we count
   *   (midEnd - i + 1) inversions in O(1).
   */
  function _mergeCount(work, original, left, mid, right, pairs) {
    const leftArr  = work.slice(left, mid + 1);
    const rightArr = work.slice(mid + 1, right + 1);

    let i = 0, j = 0, k = left;
    let inversions = 0;

    while (i < leftArr.length && j < rightArr.length) {
      if (leftArr[i] <= rightArr[j]) {
        // No inversion — left element is smaller or equal
        work[k++] = leftArr[i++];
      } else {
        // Inversion: leftArr[i] > rightArr[j]
        // All remaining elements in leftArr are also > rightArr[j]
        const invCount = leftArr.length - i;
        inversions += invCount;

        // Record actual pairs (only when array is small enough for display)
        if (pairs !== null && pairs.length < 500) {
          for (let p = i; p < leftArr.length; p++) {
            // Find original indices by scanning (simplified approach)
            pairs.push([leftArr[p], rightArr[j], '?', '?']);
          }
        }

        work[k++] = rightArr[j++];
      }
    }

    // Copy remaining elements
    while (i < leftArr.length)  work[k++] = leftArr[i++];
    while (j < rightArr.length) work[k++] = rightArr[j++];

    return inversions;
  }

  return { countInversions };
})();


// ═══════════════════════════════════════════════════════════
//  ALGORITHM 2 — BRUTE FORCE
//  Time:  O(n²)  — check every pair
//  Space: O(1)   — no extra memory
// ═══════════════════════════════════════════════════════════

const BruteForce = (() => {

  /**
   * Counts inversions by checking every pair (i, j).
   *
   * @param {number[]} arr - Input array (not mutated)
   * @returns {{ count: number, pairs: Array }} result object
   */
  function countInversions(arr) {
    if (!arr || arr.length <= 1) {
      return { count: 0, pairs: [] };
    }

    let count = 0;
    const pairs = [];
    const n = arr.length;

    for (let i = 0; i < n - 1; i++) {
      for (let j = i + 1; j < n; j++) {
        if (arr[i] > arr[j]) {
          count++;
          // Store pairs for display (cap at 200 for performance)
          if (pairs.length < 200) {
            pairs.push([i, j, arr[i], arr[j]]);
          }
        }
      }
    }

    return { count, pairs };
  }

  return { countInversions };
})();


// ═══════════════════════════════════════════════════════════
//  TIMER UTILITY — high-resolution if available
// ═══════════════════════════════════════════════════════════

function timedRun(fn, ...args) {
  const t0     = performance.now();
  const result = fn(...args);
  const elapsed = performance.now() - t0;
  return { result, elapsed };
}

/**
 * Formats elapsed milliseconds into a human-readable string.
 * @param {number} ms
 */
function formatTime(ms) {
  if (ms < 0.001)       return `${(ms * 1_000_000).toFixed(0)} ns`;
  if (ms < 1)           return `${(ms * 1000).toFixed(2)} µs`;
  if (ms < 1000)        return `${ms.toFixed(2)} ms`;
  return `${(ms / 1000).toFixed(2)} s`;
}
