"""Statistical analysis engine for multiple sequence alignments."""
from __future__ import annotations

import math
from collections import Counter
from dataclasses import dataclass

import numpy as np

from .data import Dataset

GAP_CHARS = {"-", ".", "*"}

AA_CLASSES = {
    "Hydrophobic": set("AVILMFWYC"),
    "Polar":       set("STNQ"),
    "Acidic":      set("DE"),
    "Basic":       set("KRH"),
    "Special":     set("GP"),
}

AA_CLASS_COLORS = {
    "Hydrophobic": "#4FC3F7",
    "Polar":       "#81C784",
    "Acidic":      "#EF5350",
    "Basic":       "#7E57C2",
    "Special":     "#FFB74D",
}


@dataclass
class AlignmentStats:
    n_sequences: int
    alignment_length: int
    total_residues: int
    gap_fraction_per_column: list[float]
    overall_gap_fraction: float
    shannon_entropy: list[float]
    conservation_score: list[float]   # 1 - normalised entropy
    mle_conservation: list[float]
    high_conservation_columns: list[int]
    aa_composition: dict[str, float]  # letter -> fraction
    class_composition: dict[str, float]


def _column_matrix(dataset: Dataset) -> np.ndarray | None:
    if not dataset.sequences:
        return None
    length = max(len(s.sequence) for s in dataset.sequences)
    if length == 0:
        return None
    rows = []
    for s in dataset.sequences:
        seq = s.sequence.ljust(length, "-")
        rows.append(list(seq))
    return np.array(rows, dtype="<U1")


def compute_stats(dataset: Dataset, conservation_threshold: float = 0.9) -> AlignmentStats:
    matrix = _column_matrix(dataset)
    if matrix is None or matrix.size == 0:
        return AlignmentStats(0, 0, 0, [], 0.0, [], [], [], [], {}, {})

    n_rows, n_cols = matrix.shape

    gap_mask = np.isin(matrix, list(GAP_CHARS))
    gap_per_col = gap_mask.sum(axis=0) / n_rows
    overall_gap = float(gap_mask.sum() / matrix.size)

    entropy = np.zeros(n_cols)
    mle = np.zeros(n_cols)
    high_cons_cols: list[int] = []

    for j in range(n_cols):
        col = matrix[:, j]
        col = col[~np.isin(col, list(GAP_CHARS))]
        if col.size == 0:
            entropy[j] = 0.0
            mle[j] = 0.0
            continue
        counts = Counter(col.tolist())
        total = sum(counts.values())
        probs = np.array([c / total for c in counts.values()])
        h = float(-(probs * np.log2(probs + 1e-12)).sum())
        max_h = math.log2(min(20, len(counts))) if len(counts) > 1 else 1.0
        entropy[j] = h / max_h if max_h > 0 else 0.0
        top = max(counts.values()) / total
        mle[j] = top
        if top >= conservation_threshold:
            high_cons_cols.append(j)

    conservation = (1.0 - entropy).tolist()

    flat = matrix.flatten()
    flat = flat[~np.isin(flat, list(GAP_CHARS))]
    total_res = int(flat.size)
    aa_counter = Counter(flat.tolist())
    aa_comp = {aa: cnt / total_res for aa, cnt in aa_counter.items()} if total_res else {}

    class_comp: dict[str, float] = {cls: 0.0 for cls in AA_CLASSES}
    for aa, frac in aa_comp.items():
        for cls, members in AA_CLASSES.items():
            if aa.upper() in members:
                class_comp[cls] += frac
                break

    return AlignmentStats(
        n_sequences=n_rows,
        alignment_length=n_cols,
        total_residues=total_res,
        gap_fraction_per_column=gap_per_col.tolist(),
        overall_gap_fraction=overall_gap,
        shannon_entropy=entropy.tolist(),
        conservation_score=conservation,
        mle_conservation=mle.tolist(),
        high_conservation_columns=high_cons_cols,
        aa_composition=aa_comp,
        class_composition=class_comp,
    )
