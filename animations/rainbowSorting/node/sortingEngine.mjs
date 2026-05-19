// c2v/animations/rainbowSorting/node/sortingEngine.mjs
export class SortingEngine {
    constructor(totalElements) {
        this.totalElements = totalElements;
        this.snapshots = [];
        this.quickTotalSteps = 0;
        this.heapTotalSteps = 0;
    }

    precalculateTraces() {
        let arr = Array.from({ length: this.totalElements }, (_, i) => i);
        for (let i = arr.length - 1; i > 0; i--) {
            let j = Math.floor(Math.random() * (i + 1));
            [arr[i], arr[j]] = [arr[j], arr[i]];
        }
        
        const arrQuick = [...arr], arrHeap = [...arr];
        const quickStates = [], heapStates = [];

        const quickSort = (a, l, h) => {
            if (l < h) {
                let p = partition(a, l, h);
                quickSort(a, l, p - 1);
                quickSort(a, p + 1, h);
            }
        };
        const partition = (a, l, h) => {
            let pivot = a[h], i = l - 1;
            for (let j = l; j < h; j++) {
                if (a[j] < pivot) {
                    i++;
                    [a[i], a[j]] = [a[j], a[i]];
                    quickStates.push([...a]);
                }
            }
            [a[i + 1], a[h]] = [a[h], a[i + 1]];
            quickStates.push([...a]);
            return i + 1;
        };
        quickSort(arrQuick, 0, arrQuick.length - 1);
        
        const heapSort = (a) => {
            let n = a.length;
            const heapify = (a, n, i) => {
                let l = i, left = 2*i+1, right = 2*i+2;
                if(left < n && a[left] > a[l]) l = left;
                if(right < n && a[right] > a[l]) l = right;
                if(l !== i) { [a[i], a[l]] = [a[l], a[i]]; heapStates.push([...a]); heapify(a, n, l); }
            };
            for(let i = Math.floor(n/2)-1; i >= 0; i--) heapify(a, n, i);
            for(let i = n-1; i > 0; i--) { [a[0], a[i]] = [a[i], a[0]]; heapStates.push([...a]); heapify(a, i, 0); }
        };
        heapSort(arrHeap);
        
        this.quickTotalSteps = quickStates.length;
        this.heapTotalSteps = heapStates.length;
        const total = Math.max(quickStates.length, heapStates.length);
        for (let i = 0; i < total; i++) {
            this.snapshots.push({ 
                left: quickStates[i] || quickStates[quickStates.length - 1], 
                right: heapStates[i] || heapStates[heapStates.length - 1] 
            });
        }
    }
}

