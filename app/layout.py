"""UI layout: header, sticky control bar, and the five content tabs."""
from __future__ import annotations

from dash import dcc, html
import dash_bootstrap_components as dbc
import dash_bio

from .data import DATASETS

PROJECT_TITLE = "Bioinformatics Sequence Alignment Analysis Platform"
PROJECT_SUBTITLE = "Visualise · Quantify · Interpret · with AI assistance"

COLORSCALES = [
    {"value": "buried",      "label": "Buried"},
    {"value": "cinema",      "label": "Cinema"},
    {"value": "clustal",     "label": "Clustal"},
    {"value": "clustal2",    "label": "Clustal2"},
    {"value": "helix",       "label": "Helix"},
    {"value": "hydro",       "label": "Hydrophobicity"},
    {"value": "lesk",        "label": "Lesk"},
    {"value": "mae",         "label": "Mae"},
    {"value": "nucleotide",  "label": "Nucleotide"},
    {"value": "purine",      "label": "Purine"},
    {"value": "strand",      "label": "Strand"},
    {"value": "taylor",      "label": "Taylor"},
    {"value": "turn",        "label": "Turn"},
    {"value": "zappo",       "label": "Zappo"},
]


def _header() -> html.Div:
    return html.Div(
        className="bsap-header",
        children=[
            html.Div(className="bsap-header-glow"),
            html.Div(
                className="bsap-header-inner",
                children=[
                    html.Div(
                        className="bsap-header-mark",
                        children=[
                            html.Span("BSAP", className="bsap-mark-text"),
                            html.Span(className="bsap-mark-pulse"),
                        ],
                    ),
                    html.Div(
                        className="bsap-header-titles",
                        children=[
                            html.H1(PROJECT_TITLE, className="bsap-title"),
                            html.Div(PROJECT_SUBTITLE, className="bsap-subtitle"),
                        ],
                    ),
                    html.Div(
                        className="bsap-header-meta",
                        children=[
                            html.Div("Final Year B.Tech Project", className="bsap-chip"),
                            html.Div("AI & ML · Dr. Akhilesh Das Gupta Institute", className="bsap-chip-faint"),
                        ],
                    ),
                ],
            ),
        ],
    )


def _control_bar() -> dbc.Card:
    options = [
        {"label": d.title, "value": d.key} for d in DATASETS.values()
    ]
    return dbc.Card(
        className="bsap-controlbar",
        body=True,
        children=[
            dbc.Row(
                align="center",
                className="g-3",
                children=[
                    dbc.Col(
                        md=7,
                        children=[
                            html.Div("Active dataset", className="bsap-control-label"),
                            dcc.Dropdown(
                                id="dataset-dropdown",
                                options=options,
                                value="p53_clustalo",
                                clearable=False,
                                className="bsap-dropdown",
                            ),
                        ],
                    ),
                    dbc.Col(
                        md=5,
                        children=[
                            html.Div("Quick stats", className="bsap-control-label"),
                            html.Div(id="quick-stats-row", className="bsap-quickstats"),
                        ],
                    ),
                ],
            )
        ],
    )


def _tab_overview() -> dbc.Card:
    return dbc.Card(
        body=True,
        className="bsap-tab-card",
        children=[
            html.H3("About this platform", className="bsap-section-title"),
            html.P(
                "An interactive web platform for analysing multiple sequence alignments (MSAs) "
                "of genomic and proteomic sequences. It unifies high-performance visualisation, "
                "real-time statistical analysis, and AI-assisted interpretation in a single dashboard.",
                className="bsap-lede",
            ),
            dbc.Row(
                className="g-3 mt-2",
                children=[
                    dbc.Col(md=4, children=_feature_card(
                        "WebGL alignment viewer",
                        "GPU-accelerated rendering keeps long alignments scrollable at 60 fps "
                        "across 14 industry-standard colorscales.",
                        "🧬",
                    )),
                    dbc.Col(md=4, children=_feature_card(
                        "Quantitative engine",
                        "Real-time Shannon-entropy conservation, MLE conservation, gap profile, "
                        "and amino-acid composition by biochemical class.",
                        "📈",
                    )),
                    dbc.Col(md=4, children=_feature_card(
                        "AI assistant",
                        "A Groq-hosted LLaMA 3.1 model interprets alignment features in plain "
                        "language, grounded in the live dataset metrics.",
                        "🤖",
                    )),
                ],
            ),
            html.Hr(className="bsap-hr"),
            html.H4("Upload your own FASTA", className="bsap-section-title"),
            html.P(
                "Drop a FASTA file below to analyse a custom alignment. Files stay in your browser "
                "session — nothing is persisted on the server.",
                className="bsap-muted",
            ),
            dcc.Upload(
                id="fasta-upload",
                className="bsap-upload",
                children=html.Div([
                    html.Div("⬆", className="bsap-upload-icon"),
                    html.Div("Drag & drop a .fasta file or click to browse"),
                ]),
                multiple=False,
            ),
            html.Div(id="upload-feedback", className="bsap-upload-feedback"),
        ],
    )


def _feature_card(title: str, body: str, glyph: str) -> dbc.Card:
    return dbc.Card(
        className="bsap-feature",
        body=True,
        children=[
            html.Div(glyph, className="bsap-feature-glyph"),
            html.H5(title, className="bsap-feature-title"),
            html.P(body, className="bsap-feature-body"),
        ],
    )


def _tab_alignment() -> dbc.Card:
    yes_no = [{"label": "Yes", "value": True}, {"label": "No", "value": False}]
    show_hide = [{"label": "Show", "value": True}, {"label": "Hide", "value": False}]
    return dbc.Card(
        body=True,
        className="bsap-tab-card",
        children=[
            html.H3("Alignment viewer", className="bsap-section-title"),
            html.P(
                "Hover residues to inspect; drag the heatmap to scroll long alignments. "
                "If the alignment is wider than the screen, the chart scrolls horizontally inside its panel.",
                className="bsap-muted",
            ),
            dbc.Card(
                body=True,
                className="bsap-toolbar",
                children=[
                    dbc.Row(
                        className="g-3 align-items-end",
                        children=[
                            dbc.Col(md=3, children=_control_block("Colorscale", dcc.Dropdown(
                                id="opt-colorscale", options=COLORSCALES, value="clustal2", clearable=False,
                            ))),
                            dbc.Col(md=2, children=_control_block("Overview", dcc.Dropdown(
                                id="opt-overview",
                                options=[
                                    {"label": "Heatmap", "value": "heatmap"},
                                    {"label": "Slider",  "value": "slider"},
                                    {"label": "None",    "value": "none"},
                                ],
                                value="heatmap", clearable=False,
                            ))),
                            dbc.Col(md=2, children=_control_block("Tile width (px)", dcc.Slider(
                                id="opt-tilewidth", min=8, max=32, step=1, value=16,
                                marks={8: "8", 16: "16", 24: "24", 32: "32"},
                                tooltip={"placement": "bottom", "always_visible": False},
                            ))),
                            dbc.Col(md=5, children=[
                                dbc.Row(className="g-2", children=[
                                    dbc.Col(_control_block("Conservation", dbc.RadioItems(
                                        id="opt-show-conservation", options=show_hide, value=True, inline=True))),
                                    dbc.Col(_control_block("Gap bars", dbc.RadioItems(
                                        id="opt-show-gap", options=show_hide, value=True, inline=True))),
                                    dbc.Col(_control_block("Group bars", dbc.RadioItems(
                                        id="opt-group-bars", options=yes_no, value=False, inline=True))),
                                    dbc.Col(_control_block("Labels", dbc.RadioItems(
                                        id="opt-show-label", options=show_hide, value=True, inline=True))),
                                ]),
                            ]),
                        ],
                    ),
                ],
            ),
            html.Div(id="alignment-chart-host", className="bsap-chart-host"),
        ],
    )


def _control_block(label: str, control) -> html.Div:
    return html.Div(
        className="bsap-controlblock",
        children=[
            html.Div(label, className="bsap-control-label"),
            control,
        ],
    )


def _tab_analysis() -> dbc.Card:
    return dbc.Card(
        body=True,
        className="bsap-tab-card",
        children=[
            html.H3("Quantitative analysis", className="bsap-section-title"),
            html.Div(id="stat-cards", className="bsap-stat-cards"),
            html.Hr(className="bsap-hr"),
            dbc.Row(
                className="g-3",
                children=[
                    dbc.Col(md=8, children=[
                        html.H5("Per-column conservation (1 - normalised Shannon entropy)",
                                className="bsap-section-subtitle"),
                        dcc.Graph(id="conservation-graph", config={"displaylogo": False}),
                    ]),
                    dbc.Col(md=4, children=[
                        html.H5("Amino-acid composition by biochemical class",
                                className="bsap-section-subtitle"),
                        dcc.Graph(id="composition-graph", config={"displaylogo": False}),
                    ]),
                ],
            ),
            dbc.Row(
                className="g-3 mt-2",
                children=[
                    dbc.Col(md=12, children=[
                        html.H5("Column-wise gap fraction", className="bsap-section-subtitle"),
                        dcc.Graph(id="gap-graph", config={"displaylogo": False}),
                    ]),
                ],
            ),
        ],
    )


def _tab_species() -> dbc.Card:
    return dbc.Card(
        body=True,
        className="bsap-tab-card",
        children=[
            html.H3("Species in this alignment", className="bsap-section-title"),
            html.P(
                "Each card pulls a thumbnail and short summary from Wikipedia for the organism "
                "the sequence was isolated from. Useful for grounding alignment biology back in "
                "the actual creature.",
                className="bsap-muted",
            ),
            html.Div(id="species-grid", className="bsap-species-grid"),
        ],
    )


def _tab_ai() -> dbc.Card:
    return dbc.Card(
        body=True,
        className="bsap-tab-card",
        children=[
            html.H3("AI assistant — Groq · LLaMA 3.1 8B Instant",
                    className="bsap-section-title"),
            html.P(
                "Ask questions about the alignment, conservation, gaps, biology of the species, "
                "or the algorithms involved. The model receives live alignment statistics as "
                "context. Your API key is stored only in your browser session — never on the server.",
                className="bsap-muted",
            ),
            dbc.Row(
                className="g-3",
                children=[
                    dbc.Col(md=4, children=[
                        html.Div("Groq API key", className="bsap-control-label"),
                        dbc.Input(
                            id="groq-api-key",
                            type="password",
                            placeholder="gsk_...",
                            persistence=True,
                            persistence_type="session",
                        ),
                        html.Div(
                            "Get a free key at console.groq.com",
                            className="bsap-muted small mt-1",
                        ),
                    ]),
                    dbc.Col(md=8, children=[
                        html.Div("Suggested prompts", className="bsap-control-label"),
                        html.Div(
                            className="bsap-suggestions",
                            children=[
                                dbc.Button("Explain conservation", id="sug-1", size="sm",
                                           color="secondary", outline=True, className="me-2 mb-2"),
                                dbc.Button("Why are there gaps?", id="sug-2", size="sm",
                                           color="secondary", outline=True, className="me-2 mb-2"),
                                dbc.Button("Most conserved column?", id="sug-3", size="sm",
                                           color="secondary", outline=True, className="me-2 mb-2"),
                                dbc.Button("What does ClustalW do?", id="sug-4", size="sm",
                                           color="secondary", outline=True, className="me-2 mb-2"),
                                dbc.Button("Biology of p53", id="sug-5", size="sm",
                                           color="secondary", outline=True, className="me-2 mb-2"),
                            ],
                        ),
                    ]),
                ],
            ),
            html.Hr(className="bsap-hr"),
            html.Div(id="chat-log", className="bsap-chatlog"),
            dbc.InputGroup(
                className="mt-3",
                children=[
                    dbc.Input(
                        id="chat-input",
                        placeholder="Ask the assistant…",
                        debounce=False,
                        type="text",
                    ),
                    dbc.Button("Send", id="chat-send", color="primary"),
                    dbc.Button("Clear", id="chat-clear", color="secondary", outline=True),
                ],
            ),
            dcc.Store(id="chat-history", data=[], storage_type="session"),
            html.Div(id="chat-error", className="bsap-error mt-2"),
        ],
    )


def build_layout() -> html.Div:
    return html.Div(
        className="bsap-shell",
        children=[
            _header(),
            dbc.Container(
                fluid=True,
                className="bsap-main",
                children=[
                    _control_bar(),
                    dbc.Tabs(
                        id="main-tabs",
                        active_tab="tab-overview",
                        className="bsap-tabs mt-3",
                        children=[
                            dbc.Tab(_tab_overview(),  label="Overview",        tab_id="tab-overview"),
                            dbc.Tab(_tab_alignment(), label="Alignment",       tab_id="tab-alignment"),
                            dbc.Tab(_tab_analysis(),  label="Analysis",        tab_id="tab-analysis"),
                            dbc.Tab(_tab_species(),   label="Species context", tab_id="tab-species"),
                            dbc.Tab(_tab_ai(),        label="AI assistant",    tab_id="tab-ai"),
                        ],
                    ),
                    html.Footer(
                        className="bsap-footer",
                        children=[
                            html.Span("Submitted by Divyansh Goyal · 03315611622"),
                            html.Span(" · ", className="bsap-dot"),
                            html.Span("Supervised by Ms. Shuchi Sharma & Mr. Rishabh Jain"),
                        ],
                    ),
                ],
            ),
            dcc.Store(id="active-dataset-key", storage_type="memory"),
            dcc.Store(id="uploaded-dataset", storage_type="memory"),
        ],
    )
