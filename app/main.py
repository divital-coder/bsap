"""Application entry point."""
from __future__ import annotations

import os

from dash import Dash
import dash_bootstrap_components as dbc

from .callbacks import register
from .layout import build_layout, PROJECT_TITLE


def create_app() -> Dash:
    app = Dash(
        __name__,
        external_stylesheets=[dbc.themes.DARKLY, dbc.icons.BOOTSTRAP],
        title=PROJECT_TITLE,
        update_title=None,
        suppress_callback_exceptions=True,
        assets_folder="assets",
    )
    app.layout = build_layout()
    register(app)
    return app


app = create_app()
server = app.server


if __name__ == "__main__":
    debug = os.environ.get("BSAP_DEBUG", "0") == "1"
    port = int(os.environ.get("BSAP_PORT", 8050))
    app.run(debug=debug, port=port, host="127.0.0.1")
