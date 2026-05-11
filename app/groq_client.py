"""Groq LLM client wrapper for sequence-aware chat."""
from __future__ import annotations

from groq import Groq

DEFAULT_MODEL = "llama-3.1-8b-instant"

SYSTEM_TEMPLATE = """You are an expert bioinformatics tutor embedded inside a multiple-sequence-alignment analysis platform.
You help users interpret protein and DNA alignments at a level appropriate for an undergraduate AI/ML student.

Current context (treat as ground truth, do not invent contradictory facts):
- Dataset: {dataset_title}
- Description: {dataset_description}
- Sequences in alignment: {n_sequences}
- Alignment length (columns): {alignment_length}
- Aligned: {is_aligned}
- Overall gap fraction: {gap_pct:.1%}
- Mean conservation score (1 - normalised Shannon entropy): {mean_cons:.2f}
- High-conservation columns (>=90% identical): {n_high_cons}
- Top species in dataset: {species_sample}

Guidelines:
1. Be concise and concrete. Prefer 3-7 sentence answers unless the user asks for depth.
2. Ground answers in the data above when relevant. Quote specific numbers, not vague ranges.
3. When the user asks about a species, briefly describe the organism and why p53 / ferredoxin matters in it.
4. If the user asks about a method (e.g. Shannon entropy, ClustalW, MLE conservation), give the intuition first, then the formula.
5. Refuse only if the request is harmful or unrelated to biology / bioinformatics / this platform.
"""


def build_system_prompt(*, dataset_title: str, dataset_description: str,
                        n_sequences: int, alignment_length: int, is_aligned: bool,
                        gap_pct: float, mean_cons: float, n_high_cons: int,
                        species_sample: list[str]) -> str:
    return SYSTEM_TEMPLATE.format(
        dataset_title=dataset_title,
        dataset_description=dataset_description,
        n_sequences=n_sequences,
        alignment_length=alignment_length,
        is_aligned="yes" if is_aligned else "no",
        gap_pct=gap_pct,
        mean_cons=mean_cons,
        n_high_cons=n_high_cons,
        species_sample=", ".join(species_sample[:8]) or "(none parsed)",
    )


def chat(api_key: str, system_prompt: str, history: list[dict],
         user_message: str, model: str = DEFAULT_MODEL) -> str:
    client = Groq(api_key=api_key)
    messages = [{"role": "system", "content": system_prompt}]
    messages.extend(history[-20:])
    messages.append({"role": "user", "content": user_message})
    completion = client.chat.completions.create(
        model=model,
        messages=messages,
        temperature=0.4,
        max_tokens=600,
    )
    return completion.choices[0].message.content or ""
