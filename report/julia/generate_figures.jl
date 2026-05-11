#=
generate_figures.jl  ·  v2 — dark mode + real data heatmaps & scatter

Builds every figure used in the project report from the actual alignment data
shipped with the platform. Outputs PDFs into report/figures/.
All plots are dark-mode by design, intended to look striking on a printed
page while still preserving readability.
=#

using CairoMakie
using ColorSchemes
using Statistics
using Random

const PROJECT_ROOT = "/Users/dorachan/Documents/bioinformatics-sequence-alignment-analysis-platform"
const DATA_DIR = joinpath(PROJECT_ROOT, "app", "data_files")
const FIG_DIR  = joinpath(PROJECT_ROOT, "report", "figures")
mkpath(FIG_DIR)

# ===================== Dark theme =====================
const BG       = colorant"#0d1117"   # GitHub dark
const PANEL    = colorant"#161b22"
const GRID     = colorant"#262d3a"
const TEXT     = colorant"#e6edf3"
const TEXT_DIM = colorant"#9ba1ad"
const BLUE     = colorant"#58a6ff"
const PURPLE   = colorant"#bc8cff"
const GREEN    = colorant"#3fb950"
const ORANGE   = colorant"#f0883e"
const RED      = colorant"#ff7b72"
const YELLOW   = colorant"#e3b341"
const TEAL     = colorant"#39c5cf"
const PINK     = colorant"#ff80b3"

function bsap_theme()
    Theme(
        backgroundcolor = BG,
        textcolor       = TEXT,
        fontsize        = 13,
        font            = "TeX Gyre Heros",
        Axis = (
            backgroundcolor = PANEL,
            xgridcolor      = (GRID, 0.55),
            ygridcolor      = (GRID, 0.55),
            xtickcolor      = TEXT_DIM,
            ytickcolor      = TEXT_DIM,
            xticklabelcolor = TEXT_DIM,
            yticklabelcolor = TEXT_DIM,
            xlabelcolor     = TEXT,
            ylabelcolor     = TEXT,
            titlecolor      = TEXT,
            titlefont       = :bold,
            spinewidth      = 0.8,
            bottomspinecolor= TEXT_DIM,
            topspinecolor   = TEXT_DIM,
            leftspinecolor  = TEXT_DIM,
            rightspinecolor = TEXT_DIM,
        ),
        Legend = (
            backgroundcolor = (PANEL, 0.85),
            framecolor      = (TEXT_DIM, 0.4),
            labelcolor      = TEXT,
            titlecolor      = TEXT,
        ),
        Colorbar = (
            tickcolor       = TEXT_DIM,
            ticklabelcolor  = TEXT_DIM,
            labelcolor      = TEXT,
            spinewidth      = 0.8,
        ),
    )
end
set_theme!(bsap_theme())

# ===================== FASTA + stats =====================
const GAP_CHARS = Set(['-', '.', '*'])

struct FastaRecord
    header::String
    seq::String
end

function parse_fasta(path::AbstractString)
    records = FastaRecord[]
    header = ""
    seq    = IOBuffer()
    for line in eachline(path)
        if startswith(line, ">")
            isempty(header) || push!(records, FastaRecord(header, String(take!(seq))))
            header = strip(line[2:end])
        else
            print(seq, strip(line))
        end
    end
    isempty(header) || push!(records, FastaRecord(header, String(take!(seq))))
    return records
end

function alignment_matrix(records::Vector{FastaRecord})
    L = maximum(length(r.seq) for r in records)
    mat = fill('-', length(records), L)
    for (i, r) in enumerate(records)
        for (j, c) in enumerate(r.seq)
            mat[i, j] = c
        end
    end
    return mat
end

function shannon_norm(col::AbstractVector{Char})
    nogap = [c for c in col if !(c in GAP_CHARS)]
    isempty(nogap) && return 0.0
    counts = Dict{Char,Int}()
    for c in nogap; counts[c] = get(counts, c, 0) + 1; end
    total = sum(values(counts))
    probs = [v/total for v in values(counts)]
    h = -sum(p * log2(p + 1e-12) for p in probs)
    max_h = length(counts) > 1 ? log2(min(20, length(counts))) : 1.0
    return max_h > 0 ? h / max_h : 0.0
end

gap_frac(col) = isempty(col) ? 0.0 : count(c -> c in GAP_CHARS, col) / length(col)

function compute_stats(records)
    M = alignment_matrix(records)
    n, L = size(M)
    cons = [1.0 - shannon_norm(M[:, j]) for j in 1:L]
    gaps = [gap_frac(M[:, j]) for j in 1:L]
    (matrix=M, n_seqs=n, n_cols=L, conservation=cons, gaps=gaps)
end

const AA_CLASSES = (
    Hydrophobic = Set(collect("AVILMFWYC")),
    Polar       = Set(collect("STNQ")),
    Acidic      = Set(collect("DE")),
    Basic       = Set(collect("KRH")),
    Special     = Set(collect("GP")),
)
const CLASS_NAMES = ["Hydrophobic", "Polar", "Acidic", "Basic", "Special"]
const CLASS_COL = Dict("Hydrophobic"=>BLUE, "Polar"=>GREEN, "Acidic"=>RED,
                       "Basic"=>PURPLE, "Special"=>ORANGE)

function aa_class(c::Char)
    cu = uppercase(c)
    for cls in CLASS_NAMES
        if cu in AA_CLASSES[Symbol(cls)]
            return cls
        end
    end
    return "Special"
end

function class_composition(M)
    counts = Dict(c => 0 for c in CLASS_NAMES)
    total = 0
    for c in M
        c in GAP_CHARS && continue
        total += 1
        counts[aa_class(c)] += 1
    end
    total == 0 && return Dict(c => 0.0 for c in CLASS_NAMES)
    return Dict(c => counts[c]/total for c in CLASS_NAMES)
end

function pairwise_identity(M)
    n, L = size(M)
    result = ones(Float64, n, n)
    for i in 1:n, j in 1:n
        i == j && continue
        matches = 0
        valid = 0
        for k in 1:L
            a, b = M[i, k], M[j, k]
            (a in GAP_CHARS) || (b in GAP_CHARS) || (valid += 1; matches += (a == b))
        end
        result[i, j] = valid > 0 ? matches / valid : 0.0
    end
    result
end

# ===================== Load data =====================
println("Loading datasets…")
p53_records = parse_fasta(joinpath(DATA_DIR, "p53_clustalo.fasta"))
fer_records = parse_fasta(joinpath(DATA_DIR, "ferredoxin.fasta"))
p53 = compute_stats(p53_records)
fer = compute_stats(fer_records)
@info "p53"  n=p53.n_seqs L=p53.n_cols mean_cons=mean(p53.conservation) mean_gap=mean(p53.gaps)
@info "ferredoxin" n=fer.n_seqs L=fer.n_cols

# Sequence labels for p53 (UniProt mnemonic suffix)
p53_labels = [split(split(r.header, '|')[3], '_')[2] for r in p53_records]

# ===================================================================
# FIGURE 1 — Conservation heatmap (alignment as colour matrix)
# ===================================================================
function fig_conservation_heatmap()
    M = p53.matrix
    n, L = size(M)
    # encode each cell as its biochemical class index, gap as 0
    code = zeros(Int, n, L)
    for i in 1:n, j in 1:L
        c = M[i, j]
        if c in GAP_CHARS
            code[i, j] = 0
        elseif uppercase(c) in AA_CLASSES.Hydrophobic; code[i, j] = 1
        elseif uppercase(c) in AA_CLASSES.Polar;       code[i, j] = 2
        elseif uppercase(c) in AA_CLASSES.Acidic;      code[i, j] = 3
        elseif uppercase(c) in AA_CLASSES.Basic;       code[i, j] = 4
        else;                                          code[i, j] = 5
        end
    end
    fig = Figure(size = (1500, 760))
    ax = Axis(fig[1, 1];
        xlabel = "Alignment column",
        ylabel = "Sequence",
        title  = "Multiple Sequence Alignment — p53 (Clustal Omega) coloured by biochemical class",
        yticks = (1:n, p53_labels),
        yticklabelsize = 8,
        xticks = 0:50:L,
    )
    palette = [colorant"#1c2230", BLUE, GREEN, RED, PURPLE, ORANGE]
    heatmap!(ax, 1:L, 1:n, code'; colormap = palette, colorrange = (0, 5),
             interpolate = false)
    # Conservation strip on top
    ax2 = Axis(fig[0, 1]; height = 60, ygridvisible = false,
               xticksvisible = false, xticklabelsvisible = false,
               yticks = ([0, 1], ["0", "1"]), ylabel = "Cons.")
    hidespines!(ax2, :t, :r, :b)
    barplot!(ax2, 1:L, p53.conservation;
             color = p53.conservation, colormap = :viridis,
             colorrange = (0, 1), strokewidth = 0)
    linkxaxes!(ax, ax2)
    xlims!(ax, 0.5, L + 0.5); xlims!(ax2, 0.5, L + 0.5)
    # Legend chips
    leg_entries = [PolyElement(color = palette[i+1]) for i in 1:5]
    Legend(fig[1, 2], leg_entries, CLASS_NAMES, "Class";
           framevisible = true, tellheight = false, tellwidth = true,
           halign = :left, valign = :top)
    rowgap!(fig.layout, 4)
    save(joinpath(FIG_DIR, "fig_alignment_heatmap.pdf"), fig; pt_per_unit = 1)
end
fig_conservation_heatmap();   println("✓ alignment heatmap")

# ===================================================================
# FIGURE 2 — Pairwise sequence-identity heatmap
# ===================================================================
function fig_identity_heatmap()
    P = pairwise_identity(p53.matrix)
    n = size(P, 1)
    fig = Figure(size = (920, 880))
    ax = Axis(fig[1, 1];
        xlabel = "", ylabel = "",
        title  = "Pairwise sequence identity — 34 vertebrate p53 proteins",
        xticks = (1:n, p53_labels), yticks = (1:n, p53_labels),
        xticklabelrotation = π/2,
        xticklabelsize = 8, yticklabelsize = 8,
        aspect = DataAspect(),
    )
    hm = heatmap!(ax, 1:n, 1:n, P;
                  colormap = :magma, colorrange = (0, 1))
    Colorbar(fig[1, 2], hm; label = "Fractional identity")
    save(joinpath(FIG_DIR, "fig_identity_heatmap.pdf"), fig; pt_per_unit = 1)
end
fig_identity_heatmap();   println("✓ identity heatmap")

# ===================================================================
# FIGURE 3 — Conservation vs Gap scatter, coloured by dominant residue class
# ===================================================================
function fig_cons_gap_scatter()
    M = p53.matrix
    n, L = size(M)
    classes = String[]
    for j in 1:L
        col = [M[i, j] for i in 1:n if !(M[i, j] in GAP_CHARS)]
        if isempty(col)
            push!(classes, "Special")
        else
            counts = Dict{Char,Int}()
            for c in col; counts[c] = get(counts, c, 0) + 1; end
            top = argmax(counts)
            push!(classes, aa_class(top))
        end
    end

    fig = Figure(size = (1300, 720))
    ax = Axis(fig[1, 1];
        xlabel = "Conservation score (1 − norm. Shannon entropy)",
        ylabel = "Gap fraction",
        title  = "Per-column conservation vs. gap fraction · p53 ClustalO (n = $(L) columns)",
    )
    for cls in CLASS_NAMES
        idx = findall(==(cls), classes)
        scatter!(ax, p53.conservation[idx], p53.gaps[idx];
            color = (CLASS_COL[cls], 0.85), markersize = 9,
            strokewidth = 0.5, strokecolor = (PANEL, 0.6),
            label = cls)
    end
    vlines!(ax, [0.9]; color = (RED, 0.7), linestyle = :dash, linewidth = 1.2)
    hlines!(ax, [0.5]; color = (YELLOW, 0.6), linestyle = :dot,  linewidth = 1.2)
    text!(ax, 0.91, 1.0; text = "≥ 0.90 conservation",
          color = RED, fontsize = 11, align = (:left, :top))
    text!(ax, 0.0, 0.51; text = "50 % gap line",
          color = YELLOW, fontsize = 11, align = (:left, :bottom))
    xlims!(ax, -0.02, 1.04); ylims!(ax, -0.04, 1.04)
    axislegend(ax; position = :rc, framevisible = true)
    save(joinpath(FIG_DIR, "fig_cons_gap_scatter.pdf"), fig; pt_per_unit = 1)
end
fig_cons_gap_scatter();   println("✓ conservation vs gap scatter")

# ===================================================================
# FIGURE 4 — Conservation profile (line + filled area)
# ===================================================================
function fig_conservation_profile()
    fig = Figure(size = (1500, 480))
    ax = Axis(fig[1, 1];
        xlabel = "Alignment column",
        ylabel = "Conservation",
        title  = "Per-column conservation profile · p53 ClustalO",
    )
    cs = p53.conservation
    band!(ax, 1:length(cs), zeros(length(cs)), cs; color = (BLUE, 0.25))
    lines!(ax, 1:length(cs), cs; color = BLUE, linewidth = 1.5)
    # Highlight high-conservation columns
    high = findall(>=(0.9), cs)
    scatter!(ax, high, cs[high]; color = YELLOW, markersize = 6,
             strokewidth = 0.5, strokecolor = BG,
             label = "≥ 0.90 ($(length(high)) cols)")
    hlines!(ax, [mean(cs)]; color = (PURPLE, 0.7), linestyle = :dash, linewidth = 1.0,
            label = "mean = $(round(mean(cs), digits = 3))")
    ylims!(ax, 0, 1.05); xlims!(ax, 0.5, length(cs) + 0.5)
    axislegend(ax; position = :rt)
    save(joinpath(FIG_DIR, "fig_conservation.pdf"), fig; pt_per_unit = 1)
end
fig_conservation_profile();   println("✓ conservation profile")

# ===================================================================
# FIGURE 5 — Gap profile, two datasets overlay
# ===================================================================
function fig_gaps_profile()
    fig = Figure(size = (1500, 480))
    ax = Axis(fig[1, 1];
        xlabel = "Alignment column (normalised position)",
        ylabel = "Gap fraction",
        title  = "Column-wise gap fraction across two curated datasets",
    )
    xs_p = range(0, 1, length = length(p53.gaps))
    xs_f = range(0, 1, length = length(fer.gaps))
    band!(ax, xs_p, zeros(length(p53.gaps)), p53.gaps; color = (BLUE, 0.20))
    lines!(ax, xs_p, p53.gaps; color = BLUE, linewidth = 1.6,
           label = "p53 ClustalO  ($(p53.n_seqs) seqs · $(p53.n_cols) cols)")
    lines!(ax, xs_f, fer.gaps; color = ORANGE, linewidth = 1.6,
           label = "Plant ferredoxin  ($(fer.n_seqs) seqs · $(fer.n_cols) cols)")
    ylims!(ax, 0, 1.05); xlims!(ax, 0, 1)
    axislegend(ax; position = :rt)
    save(joinpath(FIG_DIR, "fig_gaps.pdf"), fig; pt_per_unit = 1)
end
fig_gaps_profile();   println("✓ gap profile")

# ===================================================================
# FIGURE 6 — AA composition by class (grouped bars, dark mode)
# ===================================================================
function fig_composition()
    cp = class_composition(p53.matrix)
    cf = class_composition(fer.matrix)
    p_vals = [cp[c] for c in CLASS_NAMES]
    f_vals = [cf[c] for c in CLASS_NAMES]
    cols   = [CLASS_COL[c] for c in CLASS_NAMES]
    n = length(CLASS_NAMES)

    fig = Figure(size = (1300, 520))
    ax = Axis(fig[1, 1];
        xlabel = "Biochemical class",
        ylabel = "Fractional composition",
        title  = "Amino-acid composition by biochemical class",
        xticks = (1:n, CLASS_NAMES),
    )
    off = 0.18
    barplot!(ax, (1:n) .- off, p_vals; color = cols, width = 0.34, strokewidth = 0,
             label = "p53 ClustalO")
    barplot!(ax, (1:n) .+ off, f_vals; color = (TEXT_DIM, 0.85), width = 0.34, strokewidth = 0,
             label = "Plant ferredoxin")
    # value labels on top of bars
    for (i, v) in enumerate(p_vals)
        text!(ax, i - off, v + 0.005; text = string(round(v*100, digits=1), "%"),
              align = (:center, :bottom), color = TEXT, fontsize = 10)
    end
    for (i, v) in enumerate(f_vals)
        text!(ax, i + off, v + 0.005; text = string(round(v*100, digits=1), "%"),
              align = (:center, :bottom), color = TEXT_DIM, fontsize = 10)
    end
    ymax = max(maximum(p_vals), maximum(f_vals)) * 1.20
    ylims!(ax, 0, ymax)
    axislegend(ax; position = :rt)
    save(joinpath(FIG_DIR, "fig_composition.pdf"), fig; pt_per_unit = 1)
end
fig_composition();   println("✓ composition")

# ===================================================================
# FIGURE 7 — Sequence-length distribution (histogram + strip)
# ===================================================================
function fig_seqlen()
    p_lens = [length(replace(r.seq, r"[-.*]" => "")) for r in p53_records]
    f_lens = [length(replace(r.seq, r"[-.*]" => "")) for r in fer_records]

    fig = Figure(size = (1300, 460))
    ax = Axis(fig[1, 1];
        xlabel = "Ungapped sequence length (residues)",
        ylabel = "Count",
        title  = "Distribution of ungapped sequence lengths",
    )
    hist!(ax, p_lens; bins = 14, color = (BLUE, 0.7), strokecolor = BLUE,
          strokewidth = 1, label = "p53 ($(length(p_lens)))")
    hist!(ax, f_lens; bins = 14, color = (ORANGE, 0.7), strokecolor = ORANGE,
          strokewidth = 1, label = "ferredoxin ($(length(f_lens)))")
    axislegend(ax; position = :rt)
    save(joinpath(FIG_DIR, "fig_seqlen.pdf"), fig; pt_per_unit = 1)
end
fig_seqlen();   println("✓ sequence-length histogram")

# ===================================================================
# Diagram figures — dark mode, properly sized
# ===================================================================
function diagram_axis(fig; W=100, H=60)
    ax = Axis(fig[1, 1];
        backgroundcolor = BG,
        spinewidth = 0,
        xgridvisible = false, ygridvisible = false,
        xticksvisible = false, yticksvisible = false,
        xticklabelsvisible = false, yticklabelsvisible = false,
        limits = (0, W, 0, H),
        aspect = nothing,
    )
    hidespines!(ax)
    ax
end

# Bigger fontsizes for diagrams since they print scaled-down inside the report.
function box!(ax, x, y, w, h; fill=PANEL, label="", color=TEXT, fs=22, bold=false, border=BLUE)
    poly!(ax, Rect(x, y, w, h); color = fill, strokecolor = (border, 0.85), strokewidth = 1.6)
    text!(ax, x + w/2, y + h/2; text = label, align = (:center, :center),
          color = color, fontsize = fs, font = bold ? :bold : :regular)
end

function arrow!(ax, p1, p2; color=TEXT_DIM, lw=1.8)
    arrows2d!(ax, [Point2f(p1...)], [Point2f(p2...) - Point2f(p1...)];
              color = color, shaftwidth = lw, tipwidth = 12, tiplength = 12)
end

# ===================================================================
# FIGURE 8 — System architecture (dark mode, large)
# ===================================================================
function fig_architecture()
    fig = Figure(size = (920, 580), figure_padding = 6)
    ax = diagram_axis(fig; W=100, H=66)

    box!(ax, 2, 56, 18, 7; fill=colorant"#1f2a4a", label="Browser (User)", bold=true, border=BLUE, fs=20)
    box!(ax, 28, 56, 22, 7; fill=colorant"#1f2a4a", label="Dash 4.0 + dbc Darkly UI", bold=true, border=BLUE, fs=18)
    box!(ax, 28, 44, 22, 7; fill=PANEL, label="Dash callbacks", bold=true, fs=18)

    box!(ax, 58, 51, 24, 6; fill=PANEL, label="data.py · FASTA parser", fs=16, border=GREEN)
    box!(ax, 58, 43, 24, 6; fill=PANEL, label="stats.py · Shannon, MLE, gaps", fs=16, border=GREEN)
    box!(ax, 58, 35, 24, 6; fill=PANEL, label="wiki.py · Wikipedia REST", fs=16, border=GREEN)
    box!(ax, 58, 27, 24, 6; fill=PANEL, label="groq_client.py · LLaMA 3.1 8B", fs=16, border=GREEN)

    box!(ax, 86, 51, 12, 6; fill=colorant"#3b2a17", label="Wikipedia\nAPI", fs=15, border=ORANGE)
    box!(ax, 86, 27, 12, 6; fill=colorant"#3b2a17", label="Groq\nCloud", fs=15, border=ORANGE)

    box!(ax, 28, 30, 22, 8; fill=colorant"#13332a",
         label="Curated FASTA datasets\n(ferredoxin · p53 · p53 ClustalO)", fs=15, border=GREEN)
    box!(ax, 28, 12, 22, 8; fill=colorant"#1f2a4a",
         label="dash_bio.AlignmentChart\n+ Plotly graphs (WebGL)", bold=true, fs=16, border=BLUE)

    arrow!(ax, (20, 59.5), (28, 59.5))
    arrow!(ax, (39, 56), (39, 51))
    arrow!(ax, (50, 47), (58, 54))
    arrow!(ax, (50, 46), (58, 46))
    arrow!(ax, (50, 45), (58, 38))
    arrow!(ax, (50, 44), (58, 30))
    arrow!(ax, (82, 54), (86, 54))
    arrow!(ax, (82, 30), (86, 30))
    arrow!(ax, (39, 44), (39, 38))
    arrow!(ax, (39, 30), (39, 20))
    text!(ax, 50, 65; text="System Architecture", align=(:center,:center),
          color=TEXT, fontsize=22, font=:bold)
    save(joinpath(FIG_DIR, "fig_architecture.pdf"), fig; pt_per_unit = 1)
end
fig_architecture();   println("✓ architecture")

# ===================================================================
# FIGURE 9 — Use case diagram
# ===================================================================
function fig_usecase()
    fig = Figure(size = (920, 540), figure_padding = 6)
    ax = diagram_axis(fig; W=100, H=58)

    poly!(ax, Rect(20, 6, 60, 48); color = (PANEL, 0.6),
          strokecolor = BLUE, strokewidth = 1.5)
    text!(ax, 50, 51; text = "Sequence Alignment Analysis Platform",
          align = (:center, :center), color = TEXT, font = :bold, fontsize = 17)

    function actor!(x, y, lab)
        scatter!(ax, [x], [y+3.5]; color = TEXT, markersize = 26)
        lines!(ax, [x, x], [y+2, y-3]; color = TEXT, linewidth = 2)
        lines!(ax, [x-3, x+3], [y, y]; color = TEXT, linewidth = 2)
        lines!(ax, [x, x-2.5], [y-3, y-7]; color = TEXT, linewidth = 2)
        lines!(ax, [x, x+2.5], [y-3, y-7]; color = TEXT, linewidth = 2)
        text!(ax, x, y-10; text = lab, align = (:center, :center), color = TEXT, fontsize = 16)
    end
    actor!(8, 32, "Researcher /\nStudent")
    actor!(92, 32, "External APIs\n(Wikipedia · Groq)")

    function uc!(x, y, lab; w=22, h=7)
        poly!(ax, Rect(x-w/2, y-h/2, w, h); color = colorant"#1f2a4a",
              strokecolor = BLUE, strokewidth = 1.2)
        text!(ax, x, y; text = lab, align = (:center, :center), color = TEXT, fontsize = 16)
    end
    uc!(36, 45, "Select dataset")
    uc!(36, 35, "Upload FASTA")
    uc!(36, 25, "Visualise alignment")
    uc!(64, 45, "Inspect statistics")
    uc!(64, 35, "View species context")
    uc!(64, 25, "Chat with AI assistant")
    uc!(50, 14, "Persist API key in browser session"; w=36)

    for y in (45, 35, 25)
        lines!(ax, [12, 25], [32, y]; color = (TEXT_DIM, 0.7), linewidth = 1.2)
    end
    for y in (45, 35, 25)
        lines!(ax, [88, 75], [32, y]; color = (TEXT_DIM, 0.7), linewidth = 1.2, linestyle = :dot)
    end
    lines!(ax, [12, 33], [32, 14]; color = (TEXT_DIM, 0.7), linewidth = 1.2)
    save(joinpath(FIG_DIR, "fig_usecase.pdf"), fig; pt_per_unit = 1)
end
fig_usecase();   println("✓ use case")

# ===================================================================
# FIGURE 10 — DFD level 1
# ===================================================================
function fig_dfd()
    fig = Figure(size = (920, 540), figure_padding = 6)
    ax = diagram_axis(fig; W=100, H=56)

    function ext!(x, y, w, h, lab)
        poly!(ax, Rect(x, y, w, h); color = colorant"#3b2a17",
              strokecolor = ORANGE, strokewidth = 1.4)
        text!(ax, x+w/2, y+h/2; text = lab, align = (:center, :center),
              color = TEXT, font = :bold, fontsize = 16)
    end
    function process!(x, y, n, lab)
        poly!(ax, Circle(Point2f(x, y), 8); color = colorant"#1f2a4a",
              strokecolor = BLUE, strokewidth = 1.4)
        text!(ax, x, y+1.5; text = lab, align = (:center, :center),
              color = TEXT, fontsize = 15)
        text!(ax, x, y-3.5; text = "P$(n)", align = (:center, :center),
              color = TEXT_DIM, fontsize = 13)
    end
    function store!(x, y, w, lab)
        lines!(ax, [x, x+w], [y, y]; color = GREEN, linewidth = 2)
        lines!(ax, [x, x+w], [y-4, y-4]; color = GREEN, linewidth = 2)
        text!(ax, x+w/2, y-2; text = lab, align = (:center, :center),
              color = TEXT, fontsize = 15)
    end
    function flow!(p1, p2, lab="")
        arrows2d!(ax, [Point2f(p1...)], [Point2f(p2...) - Point2f(p1...)];
                  color = TEXT_DIM, shaftwidth = 1.6, tipwidth = 11, tiplength = 11)
        if !isempty(lab)
            text!(ax, (p1[1]+p2[1])/2, (p1[2]+p2[2])/2 + 1.6; text = lab,
                  align = (:center, :center), color = TEXT_DIM, fontsize = 13)
        end
    end

    ext!(2, 44, 14, 8, "User\n(Browser)")
    process!(34, 47, 1, "Parse\nFASTA")
    process!(34, 27, 2, "Compute\nstatistics")
    process!(60, 47, 3, "Render\nAlignment")
    process!(60, 27, 4, "Render\ncharts")
    process!(86, 47, 5, "AI chat\norchestrator")

    store!(20, 14, 22, "D1: Curated FASTA")
    store!(50, 14, 28, "D2: Stats cache (in-memory)")

    ext!(86, 30, 14, 8, "Groq Cloud")
    ext!(86, 14, 14, 8, "Wikipedia\nREST")

    flow!((16, 48), (27, 48), "FASTA / dropdown")
    flow!((34, 40), (34, 34), "matrix")
    flow!((41, 47), (53, 47), "alignment data")
    flow!((41, 27), (53, 27), "stats")
    flow!((34, 20), (38, 18), "")
    flow!((40, 18), (50, 18), "")
    flow!((67, 47), (79, 47), "chat ctx")
    flow!((86, 42), (90, 38), "prompt")
    flow!((90, 38), (86, 42), "response")
    flow!((67, 27), (74, 22), "")
    flow!((74, 18), (86, 18), "species")

    save(joinpath(FIG_DIR, "fig_dfd.pdf"), fig; pt_per_unit = 1)
end
fig_dfd();   println("✓ DFD")

# ===================================================================
# FIGURE 11 — Activity diagram (vertical, dark)
# ===================================================================
function fig_activity()
    fig = Figure(size = (560, 820), figure_padding = 6)
    ax = diagram_axis(fig; W=60, H=100)

    function rectstep!(x, y, lab; w=44, h=6, fill=PANEL, border=BLUE)
        poly!(ax, Rect(x, y, w, h); color = fill,
              strokecolor = border, strokewidth = 1.4)
        text!(ax, x+w/2, y+h/2; text = lab, align = (:center, :center),
              color = TEXT, fontsize = 16)
    end
    function decision!(cx, cy, lab; w=16, h=10)
        poly!(ax, [Point2f(cx, cy-h/2), Point2f(cx+w/2, cy),
                   Point2f(cx, cy+h/2), Point2f(cx-w/2, cy)];
              color = colorant"#3b2a17", strokecolor = ORANGE, strokewidth = 1.4)
        text!(ax, cx, cy; text = lab, align = (:center, :center),
              color = TEXT, fontsize = 14)
    end
    function flow!(p1, p2)
        arrows2d!(ax, [Point2f(p1...)], [Point2f(p2...) - Point2f(p1...)];
                  color = TEXT_DIM, shaftwidth = 1.8, tipwidth = 10, tiplength = 10)
    end

    poly!(ax, Circle(Point2f(30, 96), 1.6); color = TEXT)
    flow!((30, 94.5), (30, 92))

    rectstep!(9, 86, "Open BSAP in browser")
    flow!((30, 86), (30, 82))

    rectstep!(9, 76, "Pick preset dataset / upload FASTA")
    flow!((30, 76), (30, 70))
    decision!(30, 65, "Need\nupload?")
    flow!((30, 60), (30, 56))

    rectstep!(9, 50, "Inspect alignment (colorscale, tile width)")
    flow!((30, 50), (30, 46))

    rectstep!(9, 40, "Read quantitative analysis tab")
    flow!((30, 40), (30, 36))

    rectstep!(9, 30, "Browse species context")
    flow!((30, 30), (30, 22))

    decision!(30, 17, "Use AI\nassistant?")
    flow!((30, 12), (30, 9))

    rectstep!(9, 3, "End session")
    poly!(ax, Circle(Point2f(30, 1), 1.6); color = TEXT)
    poly!(ax, Circle(Point2f(30, 1), 2.3); color = (BG, 0),
          strokecolor = TEXT, strokewidth = 1.2)

    rectstep!(48, 64, "Drop file"; w=10, h=4, fill=colorant"#1f2a4a", border=BLUE)
    flow!((37, 65), (48, 66))
    save(joinpath(FIG_DIR, "fig_activity.pdf"), fig; pt_per_unit = 1)
end
fig_activity();   println("✓ activity")

# ===================================================================
# FIGURE 12 — Module dependency
# ===================================================================
function fig_modules()
    fig = Figure(size = (920, 540), figure_padding = 6)
    ax = diagram_axis(fig; W=100, H=56)

    function mod!(x, y, w, h, name, members; border=BLUE)
        poly!(ax, Rect(x, y, w, h); color = PANEL,
              strokecolor = border, strokewidth = 1.4)
        lines!(ax, [x, x+w], [y+h-4, y+h-4]; color = (border, 0.7), linewidth = 1.2)
        text!(ax, x+w/2, y+h-2; text = name, align = (:center, :center),
              color = TEXT, fontsize = 16, font = :bold)
        text!(ax, x+1.5, y+h-5.5; text = members, align = (:left, :top),
              color = TEXT_DIM, fontsize = 13)
    end
    function dep!(p1, p2)
        arrows2d!(ax, [Point2f(p1...)], [Point2f(p2...) - Point2f(p1...)];
                  color = (TEXT_DIM, 0.85), shaftwidth = 1.2, tipwidth = 9, tiplength = 9)
    end

    mod!(2, 32, 22, 20, "main.py",
         "create_app()\nDARKLY theme\nregister callbacks"; border=BLUE)
    mod!(2, 6,  22, 20, "layout.py",
         "build_layout()\n_header()\n_tab_overview\n_tab_alignment\n_tab_analysis\n_tab_species\n_tab_ai()"; border=BLUE)
    mod!(28, 32, 22, 20, "callbacks.py",
         "render_alignment\nrender_analysis\nrender_species\non_chat / on_upload"; border=PURPLE)
    mod!(28, 6, 22, 20, "data.py",
         "Dataset, Sequence\nload_all_datasets()\nparse_uploaded_fasta()"; border=GREEN)
    mod!(54, 32, 18, 20, "stats.py",
         "compute_stats()\nShannon, MLE\nAA composition"; border=GREEN)
    mod!(54, 6,  18, 20, "wiki.py",
         "fetch_species()\nin-memory cache"; border=ORANGE)
    mod!(76, 32, 22, 20, "groq_client.py",
         "build_system_prompt\nchat()"; border=ORANGE)
    mod!(76, 6,  22, 20, "assets/style.css",
         "Darkly overrides\nheader, cards,\nspecies grid, chat"; border=BLUE)

    dep!((24, 42), (28, 42)); dep!((24, 16), (28, 16))
    dep!((50, 42), (54, 42)); dep!((50, 16), (54, 16))
    dep!((72, 42), (76, 42)); dep!((24, 32), (28, 26))
    dep!((50, 32), (54, 26)); dep!((72, 32), (76, 26))
    save(joinpath(FIG_DIR, "fig_modules.pdf"), fig; pt_per_unit = 1)
end
fig_modules();   println("✓ modules")

println("\n=== All figures saved (dark mode, real data) ===")
println("Figures dir: ", FIG_DIR)
nothing
