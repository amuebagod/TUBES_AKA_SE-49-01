/**
 * Kontrak Strategy Pattern untuk algoritma sorting.
 * Semua strategi wajib mengimplementasikan sort(items, key, options).
 */
class SortStrategy {
  constructor(name, mode) {
    this.name = name;
    this.mode = mode; // 'iterative' | 'recursive'
  }

  sort(_items, _key = "Platform", _options = {}) {
    throw new Error("Method sort() harus diimplementasikan oleh subclass.");
  }
}

/**
 * Shell Sort (Iteratif) - Knuth gap sequence (1, 4, 13, 40, ...)
 * Kompleksitas waktu: best ~O(n log n), average ~O(n^(3/2)), worst O(n^2)
 */
class ShellSortStrategy extends SortStrategy {
  constructor() {
    super("Shell Sort", "iterative");
  }

  sort(items, key = "Platform", options = {}) {
    const order = options.order === "desc" ? -1 : 1;
    const arr = items.slice();
    const n = arr.length;

    let comparisons = 0;
    let operations = 0;

    let gap = 1;
    while (gap < Math.floor(n / 3)) {
      gap = gap * 3 + 1;
    }

    while (gap >= 1) {
      for (let i = gap; i < n; i++) {
        const temp = arr[i];
        const tempVal = String(temp[key] ?? "").toLowerCase();
        let j = i;

        while (j >= gap) {
          comparisons++;
          const currVal = String(arr[j - gap][key] ?? "").toLowerCase();
          const shouldMove = order === 1 ? currVal > tempVal : currVal < tempVal;
          if (!shouldMove) break;

          arr[j] = arr[j - gap];
          operations++;
          j -= gap;
        }

        arr[j] = temp;
        operations++;
      }
      gap = Math.floor(gap / 3);
    }

    return {
      sorted: arr,
      metrics: {
        algorithm: this.name,
        mode: this.mode,
        comparisons,
        operations
      }
    };
  }
}

/**
 * Quick Sort (Rekursif) - Lomuto/Hoare partition dengan median-of-three pivot
 * untuk mengurangi risiko worst-case O(n^2) pada data yang sudah/hampir terurut.
 */
class QuickSortStrategy extends SortStrategy {
  constructor() {
    super("Quick Sort", "recursive");
  }

  sort(items, key = "Platform", options = {}) {
    const order = options.order === "desc" ? -1 : 1;
    const arr = items.slice();

    const metrics = {
      algorithm: this.name,
      mode: this.mode,
      comparisons: 0,
      operations: 0,
      maxDepth: 0
    };

    const getVal = (obj) => String(obj[key] ?? "").toLowerCase();

    const compare = (aVal, bVal) => {
      metrics.comparisons++;
      if (aVal < bVal) return -1 * order;
      if (aVal > bVal) return 1 * order;
      return 0;
    };

    const swap = (i, j) => {
      if (i !== j) {
        const tmp = arr[i];
        arr[i] = arr[j];
        arr[j] = tmp;
        metrics.operations++;
      }
    };

    const partition = (low, high) => {
      const mid = low + Math.floor((high - low) / 2);
      // Median-of-three untuk memilih pivot
      if (compare(getVal(arr[mid]), getVal(arr[low])) < 0) swap(low, mid);
      if (compare(getVal(arr[high]), getVal(arr[low])) < 0) swap(low, high);
      if (compare(getVal(arr[high]), getVal(arr[mid])) < 0) swap(mid, high);

      swap(mid, high);
      const pivotVal = getVal(arr[high]);
      let i = low - 1;

      for (let j = low; j < high; j++) {
        if (compare(getVal(arr[j]), pivotVal) <= 0) {
          i++;
          swap(i, j);
        }
      }
      swap(i + 1, high);
      return i + 1;
    };

    const quickSortRec = (low, high, depth) => {
      if (depth > metrics.maxDepth) metrics.maxDepth = depth;
      if (low >= high) return;

      const pivotIndex = partition(low, high);
      quickSortRec(low, pivotIndex - 1, depth + 1);
      quickSortRec(pivotIndex + 1, high, depth + 1);
    };

    if (arr.length > 1) {
      quickSortRec(0, arr.length - 1, 1);
    }

    return {
      sorted: arr,
      metrics
    };
  }
}

/**
 * Context Strategy Pattern: pemanggil cukup berinteraksi dengan execute().
 */
class SortContext {
  constructor(strategy) {
    this.setStrategy(strategy);
  }

  setStrategy(strategy) {
    if (!(strategy instanceof SortStrategy)) {
      throw new Error("Strategy harus turunan dari SortStrategy.");
    }
    this.strategy = strategy;
  }

  execute(items, key = "Platform", options = {}) {
    const start = performance.now();
    const result = this.strategy.sort(items, key, options);
    const end = performance.now();

    return {
      ...result,
      executionTimeMs: end - start
    };
  }
}

window.TubesAlgo = {
  SortStrategy,
  ShellSortStrategy,
  QuickSortStrategy,
  SortContext
};