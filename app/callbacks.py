"""All Dash callbacks wired in one place."""
from __future__ import annotations

import base64
from concurrent.futures import ThreadPoolExecutor

from dash import Input, Output, State, ALL, ctx, dcc, html, no_update
import dash_bootstrap_components as dbc
import dash_bio
import plotly.graph_objects as go

from .data import DATASETS, Dataset, parse_uploaded_fasta
from .stats import compute_stats, AA_CLASS_COLORS, AA_CLASSES
from .wiki import fetch_species
from .groq_client import build_system_prompt, chat as groq_chat


def _resolve_dataset(key: str, uploaded_raw: str | None) -> Dataset:
    if key == "uploaded" and uploaded_raw:
        return parse_uploaded_fasta(uploaded_raw)
    return DATASETS.get(key, DATASETS["p53_clustalo"])


def _quick_stats_chips(dataset: Dataset, mean_cons: float, gap_pct: float) -> list:
    return [
        _chip("Sequences", str(dataset.n_sequences)),
        _chip("Length", f"{dataset.alignment_length} cols"),
        _chip("Aligned", "yes" if dataset.is_aligned else "no"),
        _chip("Gaps", f"{gap_pct:.1%}"),
        _chip("Mean cons.", f"{mean_cons:.2f}"),
    ]


def _chip(label: str, value: str) -> html.Span:
    return html.Span(
        className="bsap-chip-stat",
        children=[html.Span(label, className="bsap-chip-stat-label"),
                  html.Span(value, className="bsap-chip-stat-value")],
    )


def _stat_card(title: str, value: str, sub: str = "") -> dbc.Card:
    return dbc.Card(
        className="bsap-statcard",
        body=True,
        children=[
            html.Div(title, className="bsap-statcard-title"),
            html.Div(value, className="bsap-statcard-value"),
            html.Div(sub, className="bsap-statcard-sub") if sub else html.Div(),
        ],
    )


def register(app):
    @app.callback(
        Output("dataset-dropdown", "options"),
        Output("dataset-dropdown", "value"),
        Output("uploaded-dataset", "data"),
        Output("upload-feedback", "children"),
        Input("fasta-upload", "contents"),
        State("fasta-upload", "filename"),
        State("dataset-dropdown", "options"),
        prevent_initial_call=True,
    )
    def on_upload(contents, filename, current_options):
        if not contents:
            return no_update, no_update, no_update, no_update
        try:
            _, b64 = contents.split(",", 1)
            raw = base64.b64decode(b64).decode("utf-8", errors="replace")
        except Exception as exc:
            return no_update, no_update, no_update, dbc.Alert(
                f"Could not decode upload: {exc}", color="danger")
        try:
            ds = parse_uploaded_fasta(raw)
        except Exception as exc:
            return no_update, no_update, no_update, dbc.Alert(
                f"Could not parse FASTA: {exc}", color="danger")
        if not ds.sequences:
            return no_update, no_update, no_update, dbc.Alert(
                "No sequences found in file.", color="warning")
        opts = [o for o in current_options if o["value"] != "uploaded"]
        opts.append({"label": f"📎 Uploaded · {filename} ({ds.n_sequences} seqs)",
                     "value": "uploaded"})
        feedback = dbc.Alert(
            f"Loaded {ds.n_sequences} sequences from {filename}.",
            color="success",
        )
        return opts, "uploaded", raw, feedback

    @app.callback(
        Output("alignment-chart-host", "children"),
        Output("quick-stats-row", "children"),
        Input("dataset-dropdown", "value"),
        Input("opt-colorscale", "value"),
        Input("opt-overview", "value"),
        Input("opt-show-conservation", "value"),
        Input("opt-show-gap", "value"),
        Input("opt-group-bars", "value"),
        Input("opt-show-label", "value"),
        Input("opt-tilewidth", "value"),
        State("uploaded-dataset", "data"),
    )
    def render_alignment(key, colorscale, overview, show_cons, show_gap,
                         group_bars, show_label, tilewidth, uploaded):
        dataset = _resolve_dataset(key, uploaded)
        stats = compute_stats(dataset)
        mean_cons = (
            sum(stats.conservation_score) / len(stats.conservation_score)
            if stats.conservation_score else 0.0
        )
        # AlignmentChart measures container width at mount; inside dbc.Tabs the
        # initial width is 0 (display:none), so we MUST pass an explicit width.
        # Heatmap-navigator stays in proportion because it's bound to chart width.
        chart_height = max(720, 260 + dataset.n_sequences * 18)
        chart_width = 1500
        chart = dash_bio.AlignmentChart(
            id="alignment-chart",
            data=dataset.raw_fasta,
            colorscale=colorscale,
            overview=overview,
            showconservation=show_cons,
            showgap=show_gap,
            groupbars=group_bars,
            showlabel=show_label,
            showid=show_label,
            height=chart_height,
            width=chart_width,
            tilewidth=int(tilewidth or 16),
        )
        return chart, _quick_stats_chips(dataset, mean_cons, stats.overall_gap_fraction)

    @app.callback(
        Output("stat-cards", "children"),
        Output("conservation-graph", "figure"),
        Output("composition-graph", "figure"),
        Output("gap-graph", "figure"),
        Input("dataset-dropdown", "value"),
        State("uploaded-dataset", "data"),
    )
    def render_analysis(key, uploaded):
        dataset = _resolve_dataset(key, uploaded)
        stats = compute_stats(dataset)
        mean_cons = (
            sum(stats.conservation_score) / len(stats.conservation_score)
            if stats.conservation_score else 0.0
        )

        cards = [
            _stat_card("Sequences", str(stats.n_sequences),
                       f"{stats.total_residues:,} residues"),
            _stat_card("Alignment length", f"{stats.alignment_length}",
                       "columns"),
            _stat_card("Mean conservation", f"{mean_cons:.3f}",
                       "(1 − normalised Shannon entropy)"),
            _stat_card("Highly conserved cols", str(len(stats.high_conservation_columns)),
                       f"≥ 90% identical of {stats.alignment_length}"),
            _stat_card("Overall gap fraction", f"{stats.overall_gap_fraction:.1%}",
                       "across whole alignment"),
            _stat_card("Aligned?", "Yes" if dataset.is_aligned else "No",
                       dataset.title.split("(")[0].strip()),
        ]

        cons_fig = go.Figure(go.Bar(
            x=list(range(1, len(stats.conservation_score) + 1)),
            y=stats.conservation_score,
            marker_color=stats.conservation_score,
            marker_colorscale="Viridis",
            hovertemplate="Column %{x}<br>Conservation %{y:.2f}<extra></extra>",
        ))
        cons_fig.update_layout(
            template="plotly_dark",
            margin=dict(l=40, r=10, t=10, b=40),
            xaxis_title="Column", yaxis_title="Conservation",
            yaxis_range=[0, 1.05],
            paper_bgcolor="rgba(0,0,0,0)", plot_bgcolor="rgba(0,0,0,0)",
            height=320,
        )

        labels = list(stats.class_composition.keys())
        values = [stats.class_composition[k] for k in labels]
        comp_fig = go.Figure(go.Pie(
            labels=labels, values=values, hole=0.55,
            marker=dict(colors=[AA_CLASS_COLORS[k] for k in labels]),
            textinfo="label+percent",
        ))
        comp_fig.update_layout(
            template="plotly_dark",
            margin=dict(l=10, r=10, t=10, b=10),
            paper_bgcolor="rgba(0,0,0,0)", plot_bgcolor="rgba(0,0,0,0)",
            showlegend=False, height=320,
        )

        gap_fig = go.Figure(go.Bar(
            x=list(range(1, len(stats.gap_fraction_per_column) + 1)),
            y=stats.gap_fraction_per_column,
            marker_color="#EF5350",
            hovertemplate="Column %{x}<br>Gap fraction %{y:.2f}<extra></extra>",
        ))
        gap_fig.update_layout(
            template="plotly_dark",
            margin=dict(l=40, r=10, t=10, b=40),
            xaxis_title="Column", yaxis_title="Gap fraction",
            yaxis_range=[0, 1.05],
            paper_bgcolor="rgba(0,0,0,0)", plot_bgcolor="rgba(0,0,0,0)",
            height=260,
        )

        return cards, cons_fig, comp_fig, gap_fig

    @app.callback(
        Output("species-grid", "children"),
        Input("dataset-dropdown", "value"),
        State("uploaded-dataset", "data"),
    )
    def render_species(key, uploaded):
        dataset = _resolve_dataset(key, uploaded)
        species_to_seq = {}
        for s in dataset.sequences:
            if s.species_latin and s.species_latin not in species_to_seq:
                species_to_seq[s.species_latin] = s

        if not species_to_seq:
            return [html.Div("No species metadata available for this dataset.",
                             className="bsap-muted")]

        species_list = list(species_to_seq.keys())[:24]
        with ThreadPoolExecutor(max_workers=8) as pool:
            infos = list(pool.map(fetch_species, species_list))

        cards = []
        for species_name, info in zip(species_list, infos):
            seq = species_to_seq[species_name]
            cards.append(_species_card(species_name, seq.species_common, seq.accession, info))
        return cards

    def _species_card(latin: str, common: str, accession: str, info) -> dbc.Card:
        thumb_node = (
            html.Img(src=info.thumbnail_url, className="bsap-species-thumb")
            if info.thumbnail_url else
            html.Div("🧬", className="bsap-species-thumb-empty")
        )
        title_label = common if common else latin
        sub = latin if common else accession
        extract = (info.extract or "No Wikipedia summary available.")[:280]
        if len(info.extract or "") > 280:
            extract += "…"
        return dbc.Card(
            className="bsap-species-card",
            children=[
                thumb_node,
                dbc.CardBody([
                    html.H5(title_label, className="bsap-species-title"),
                    html.Div(sub, className="bsap-species-sub"),
                    html.P(extract, className="bsap-species-extract"),
                    html.Div(
                        f"Accession: {accession}",
                        className="bsap-species-acc",
                    ),
                ]),
            ],
        )

    @app.callback(
        Output("chat-input", "value"),
        Input("sug-1", "n_clicks"),
        Input("sug-2", "n_clicks"),
        Input("sug-3", "n_clicks"),
        Input("sug-4", "n_clicks"),
        Input("sug-5", "n_clicks"),
        prevent_initial_call=True,
    )
    def fill_suggestion(*_):
        mapping = {
            "sug-1": "Explain the conservation pattern in this alignment.",
            "sug-2": "Why are there gaps in some columns and what do they mean biologically?",
            "sug-3": "Which columns are most conserved and why does that matter?",
            "sug-4": "What does ClustalW / Clustal Omega actually do under the hood?",
            "sug-5": "Give me a brief summary of p53's role in cellular biology.",
        }
        return mapping.get(ctx.triggered_id, no_update)

    @app.callback(
        Output("chat-history", "data"),
        Output("chat-input", "value", allow_duplicate=True),
        Output("chat-error", "children"),
        Input("chat-send", "n_clicks"),
        Input("chat-clear", "n_clicks"),
        State("chat-input", "value"),
        State("chat-history", "data"),
        State("groq-api-key", "value"),
        State("dataset-dropdown", "value"),
        State("uploaded-dataset", "data"),
        prevent_initial_call=True,
    )
    def on_chat(send_clicks, clear_clicks, message, history, api_key, key, uploaded):
        trigger = ctx.triggered_id
        history = history or []
        if trigger == "chat-clear":
            return [], "", ""
        if not message or not message.strip():
            return no_update, no_update, no_update
        if not api_key or not api_key.strip():
            return no_update, no_update, dbc.Alert(
                "Add your Groq API key on the left to enable the assistant.",
                color="warning",
            )

        dataset = _resolve_dataset(key, uploaded)
        stats = compute_stats(dataset)
        mean_cons = (
            sum(stats.conservation_score) / len(stats.conservation_score)
            if stats.conservation_score else 0.0
        )
        species_sample = []
        seen = set()
        for s in dataset.sequences:
            name = s.species_common or s.species_latin
            if name and name not in seen:
                seen.add(name)
                species_sample.append(name)

        system_prompt = build_system_prompt(
            dataset_title=dataset.title,
            dataset_description=dataset.description,
            n_sequences=stats.n_sequences,
            alignment_length=stats.alignment_length,
            is_aligned=dataset.is_aligned,
            gap_pct=stats.overall_gap_fraction,
            mean_cons=mean_cons,
            n_high_cons=len(stats.high_conservation_columns),
            species_sample=species_sample,
        )

        try:
            reply = groq_chat(
                api_key=api_key.strip(),
                system_prompt=system_prompt,
                history=history,
                user_message=message,
            )
        except Exception as exc:
            return no_update, no_update, dbc.Alert(f"Groq error: {exc}", color="danger")

        new_history = history + [
            {"role": "user", "content": message},
            {"role": "assistant", "content": reply},
        ]
        return new_history, "", ""

    @app.callback(
        Output("chat-log", "children"),
        Input("chat-history", "data"),
    )
    def render_chat(history):
        history = history or []
        if not history:
            return html.Div(
                "No messages yet. Add your Groq API key, then ask a question — "
                "or click one of the suggested prompts above.",
                className="bsap-muted bsap-chat-empty",
            )
        rendered = []
        for msg in history:
            role = msg.get("role", "")
            content = msg.get("content", "")
            cls = "bsap-msg-user" if role == "user" else "bsap-msg-assistant"
            label = "You" if role == "user" else "Assistant"
            rendered.append(html.Div(
                className=f"bsap-msg {cls}",
                children=[
                    html.Div(label, className="bsap-msg-role"),
                    dcc.Markdown(content, className="bsap-msg-body"),
                ],
            ))
        return rendered
