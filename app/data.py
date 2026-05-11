"""Dataset loading and species metadata."""
from __future__ import annotations

import re
from dataclasses import dataclass
from pathlib import Path

DATA_DIR = Path(__file__).parent / "data_files"

UNIPROT_MNEMONIC_TO_SPECIES = {
    "CAPAN": ("Capsicum annuum", "Bell pepper"),
    "CAPAA": ("Capsicum annuum var. glabriusculum", "Chiltepin pepper"),
    "SOLLC": ("Solanum lycopersicum", "Tomato"),
    "SOLTU": ("Solanum tuberosum", "Potato"),
    "MESCR": ("Mesembryanthemum crystallinum", "Common ice plant"),
    "SPIOL": ("Spinacia oleracea", "Spinach"),
    "ARATH": ("Arabidopsis thaliana", "Thale cress"),
    "PEA":   ("Pisum sativum", "Garden pea"),
    "TRIPR": ("Trifolium pratense", "Red clover"),
    "MAIZE": ("Zea mays", "Maize / Corn"),
    "RAPSA": ("Raphanus sativus", "Radish"),
    "BRANA": ("Brassica napus", "Rapeseed"),
}


@dataclass
class Sequence:
    raw_header: str
    accession: str
    species_latin: str
    species_common: str
    sequence: str

    @property
    def display_label(self) -> str:
        if self.species_common and self.species_common != self.species_latin:
            return f"{self.species_common} ({self.species_latin})"
        return self.species_latin or self.accession


@dataclass
class Dataset:
    key: str
    title: str
    description: str
    is_aligned: bool
    sequences: list[Sequence]
    raw_fasta: str

    @property
    def n_sequences(self) -> int:
        return len(self.sequences)

    @property
    def alignment_length(self) -> int:
        return max((len(s.sequence) for s in self.sequences), default=0)


def _parse_p53_header(header: str) -> tuple[str, str, str]:
    accession_match = re.match(r"^sp\|([^|]+)\|", header)
    accession = accession_match.group(1) if accession_match else header.split()[0]
    os_match = re.search(r"OS=([A-Za-z]+(?:\s+[a-z]+)*)", header)
    species_latin = os_match.group(1) if os_match else ""
    return accession, species_latin, ""


def _parse_ferredoxin_header(header: str) -> tuple[str, str, str]:
    accession = header.strip()
    suffix = accession.split("_")[-1]
    species_latin, species_common = UNIPROT_MNEMONIC_TO_SPECIES.get(
        suffix, (suffix.title(), "")
    )
    return accession, species_latin, species_common


def _parse_fasta(raw: str, is_p53: bool) -> list[Sequence]:
    sequences: list[Sequence] = []
    current_header: str | None = None
    current_seq: list[str] = []

    def flush():
        nonlocal current_header, current_seq
        if current_header is None:
            return
        seq_str = "".join(current_seq)
        if is_p53:
            acc, latin, common = _parse_p53_header(current_header)
        else:
            acc, latin, common = _parse_ferredoxin_header(current_header)
        sequences.append(
            Sequence(
                raw_header=current_header,
                accession=acc,
                species_latin=latin,
                species_common=common,
                sequence=seq_str,
            )
        )
        current_header = None
        current_seq = []

    for line in raw.splitlines():
        if line.startswith(">"):
            flush()
            current_header = line[1:].strip()
        elif current_header is not None:
            current_seq.append(line.strip())
    flush()
    return sequences


def _load(filename: str, *, key: str, title: str, description: str,
          is_aligned: bool, is_p53: bool) -> Dataset:
    path = DATA_DIR / filename
    raw = path.read_text(encoding="utf-8")
    seqs = _parse_fasta(raw, is_p53=is_p53)
    return Dataset(
        key=key,
        title=title,
        description=description,
        is_aligned=is_aligned,
        sequences=seqs,
        raw_fasta=raw,
    )


def load_all_datasets() -> dict[str, Dataset]:
    return {
        "ferredoxin": _load(
            "ferredoxin.fasta",
            key="ferredoxin",
            title="Plant Ferredoxin (15 species, aligned)",
            description=(
                "Iron-sulphur proteins mediating electron transfer in photosynthesis. "
                "Pre-aligned subset across 15 plant species."
            ),
            is_aligned=True,
            is_p53=False,
        ),
        "p53_unaligned": _load(
            "p53_unaligned.fasta",
            key="p53_unaligned",
            title="p53 Tumor Suppressor (34 species, unaligned)",
            description=(
                "Cellular tumour antigen p53 from 34 vertebrates in raw, unaligned form. "
                "Useful for showing the difference an alignment makes."
            ),
            is_aligned=False,
            is_p53=True,
        ),
        "p53_clustalo": _load(
            "p53_clustalo.fasta",
            key="p53_clustalo",
            title="p53 Tumor Suppressor (34 species, Clustal Omega)",
            description=(
                "The same 34 vertebrate p53 sequences aligned with Clustal Omega. "
                "Conserved DNA-binding domain becomes clearly visible."
            ),
            is_aligned=True,
            is_p53=True,
        ),
    }


def parse_uploaded_fasta(raw: str) -> Dataset:
    """Best-effort parse of an uploaded FASTA (treats headers as p53-style if OS= present)."""
    is_p53 = "OS=" in raw
    seqs = _parse_fasta(raw, is_p53=is_p53)
    aligned = len({len(s.sequence) for s in seqs}) == 1 if seqs else False
    return Dataset(
        key="uploaded",
        title="Uploaded dataset",
        description=f"User-supplied FASTA with {len(seqs)} sequences.",
        is_aligned=aligned,
        sequences=seqs,
        raw_fasta=raw,
    )


DATASETS = load_all_datasets()
