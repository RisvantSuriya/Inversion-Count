# Inversion Count — Web Visualizer

An interactive web app to visualize and compare two inversion-counting algorithms.

## Files

```
InversionCount-Web/
├── index.html      ← Page structure & three tabs
├── style.css       ← Dark terminal aesthetic
├── algorithms.js   ← Merge Sort O(n log n) + Brute Force O(n²)
├── app.js          ← UI logic, chart, results, test cases
└── README.md       ← This file
```

## How to Run

**No server or install needed — just open the file:**

```
Double-click index.html
```

Or via terminal:
```bash
# Mac
open index.html

# Linux
xdg-open index.html

# Windows
start index.html
```

## Features

- **Visualizer Tab** — Bar chart showing your array with inversion pairs highlighted
- **Analysis Tab** — Algorithm explanation, recurrence relation, Master Theorem proof
- **Test Cases Tab** — 10 pre-built examples; click any to load and run instantly

## Algorithms

| Algorithm | Time | Space |
|---|---|---|
| Merge Sort (Divide & Conquer) | O(n log n) | O(n) |
| Brute Force | O(n²) | O(1) |
