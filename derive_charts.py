"""Derive aggregate chart data from the original project CSV/JSON.

Run from this directory. No individual user, movie, or rating row is exported.
The original source files are read only.
"""
from pathlib import Path
import json
import numpy as np
import pandas as pd

HERE = Path(__file__).resolve().parent
SOURCE = HERE.parent / "movie"
ratings = pd.read_csv(
    SOURCE / "data_rating.csv",
    dtype={"user": "category", "movie": "category", "rating": "float32"},
)
questions = pd.read_csv(SOURCE / "question_movie.csv", usecols=["user", "movie"])
movies = json.loads((SOURCE / "data_movie.json").read_text(encoding="utf-8"))
ratings["like"] = (ratings.rating >= 4).astype("int8")
user_n = ratings.groupby("user", observed=True).size()
movie_n = ratings.groupby("movie", observed=True).size()
movie_like = ratings.groupby("movie", observed=True).like.mean()

# Same eligibility and seed as the project's practice_check.py.
pool = ratings.loc[
    ratings.user.map(user_n).between(51, 88)
    & ratings.movie.map(movie_n).between(251, 3219)
    & ~ratings.user.isin(questions.user),
    ["user", "movie"],
].copy()
pool["movie_n"] = pool.movie.map(movie_n).astype("int32")
question_n = questions.movie.map(movie_n).astype("int32")

def make_practice(k):
    edges = [float(question_n.quantile(i / k)) for i in range(k + 1)]
    edges[0], edges[-1] = 250, 3220
    candidates = pool.copy()
    candidates["group"] = pd.cut(candidates.movie_n, edges, include_lowest=True)
    candidates = candidates.sample(frac=1, random_state=0)
    used, parts = set(), []
    for _, group in candidates.groupby("group", observed=True):
        picked = group.loc[~group.user.isin(used)].drop_duplicates("user").head(5000 // k)
        used.update(picked.user.astype(str))
        parts.append(picked)
    return pd.concat(parts, ignore_index=True).movie_n.to_numpy(dtype=int)

random_n = make_practice(1)
strat5_n = make_practice(5)
stratified_n = make_practice(10)
strat20_n = make_practice(20)
edges = list(range(250, 3301, 150))
if edges[-1] < 3220:
    edges.append(3300)

def hist(values):
    counts, _ = np.histogram(values, bins=edges)
    return counts.astype(int).tolist()

# Genre-level Like rates across all ratings with matched movie metadata.
m_like_agg = ratings.groupby("movie", observed=True).like.agg(["sum", "count"])
genre_acc = {}
for mid, info in movies.items():
    if mid not in m_like_agg.index:
        continue
    s_val = int(m_like_agg.loc[mid, "sum"])
    c_val = int(m_like_agg.loc[mid, "count"])
    for g in info.get("genres", []):
        if g not in genre_acc:
            genre_acc[g] = [0, 0, 0]
        genre_acc[g][0] += s_val
        genre_acc[g][1] += c_val
        genre_acc[g][2] += 1
genre_rates = [
    {"genre": g, "rate": round(v[0] / v[1], 4), "ratings": v[1], "movies": v[2]}
    for g, v in sorted(genre_acc.items(), key=lambda kv: -(kv[1][0] / kv[1][1]))
]

# Reanalysis from all available ratings, separate from the team's earlier
# 200,000-rating exploratory sample and its reported r=0.955.
horror_movies = {m for m, info in movies.items() if "Horror" in info.get("genres", [])}
horror = ratings.loc[ratings.movie.isin(horror_movies), ["user", "movie", "like"]].copy()
user_like = ratings.groupby("user", observed=True).like.agg(["sum", "count"])
horror_like = horror.groupby("user", observed=True).like.agg(["sum", "count"])
u_h = user_like.join(horror_like, how="inner", lsuffix="_all", rsuffix="_horror")
u_h = u_h.loc[u_h.count_horror >= 5].copy()
u_h["all_rate"] = u_h.sum_all / u_h.count_all
u_h["horror_rate"] = u_h.sum_horror / u_h.count_horror
u_h["bucket"] = pd.cut(u_h.all_rate, np.linspace(0, 1, 11), include_lowest=True)
horror_bins = u_h.groupby("bucket", observed=True).agg(
    x=("all_rate", "median"),
    y=("horror_rate", "median"),
    q25=("horror_rate", lambda v: v.quantile(.25)),
    q75=("horror_rate", lambda v: v.quantile(.75)),
    n=("horror_rate", "size"),
)
horror_corr = float(u_h[["all_rate", "horror_rate"]].corr().iloc[0, 1])

# Exact leave-one-out horror preference residual on the original full data.
horror["u_like"] = horror.user.map(user_like["sum"]).astype(int)
horror["u_n"] = horror.user.map(user_like["count"]).astype(int)
horror["h_like"] = horror.user.map(horror_like["sum"]).astype(int)
horror["h_n"] = horror.user.map(horror_like["count"]).astype(int)
horror = horror.loc[(horror.h_n >= 5) & (horror.u_n > 1)]
gap = (horror.h_like - horror.like) / (horror.h_n - 1) - (horror.u_like - horror.like) / (horror.u_n - 1)
gap_edges = np.linspace(-1, 1, 25)
gap_like = gap[horror.like == 1]
gap_dislike = gap[horror.like == 0]

rep = movie_like.loc[movie_n >= 80].astype(float)
rep_edges = np.linspace(0, 1, 21)

out = {
    "provenance": {
        "ratings": int(len(ratings)),
        "source": "movie/data_rating.csv + movie/data_movie.json + movie/question_movie.csv",
        "practice_seed": 0,
        "practice_target_n": 5000,
        "practice_eligibility": "user count 51-88; movie count 251-3219; question users excluded",
        "horror_reanalysis": "full ratings; users with >=5 horror ratings; separate from original 200k sample",
    },
    "popularity": {
        "edges": edges,
        "question": hist(question_n),
        "random": hist(random_n),
        "stratified10": hist(stratified_n),
        "n": [len(question_n), len(random_n), len(stratified_n)],
        "means": [float(np.mean(question_n)), float(np.mean(random_n)), float(np.mean(stratified_n))],
        "strata_table": [
            {"label": "실제 문제지", "count": int(len(question_n)), "mean": round(float(np.mean(question_n)), 1), "median": round(float(np.median(question_n)), 1)},
            {"label": "무작위 (1구간)", "count": int(len(random_n)), "mean": round(float(np.mean(random_n)), 1), "median": round(float(np.median(random_n)), 1)},
            {"label": "5개 구간", "count": int(len(strat5_n)), "mean": round(float(np.mean(strat5_n)), 1), "median": round(float(np.median(strat5_n)), 1)},
            {"label": "10개 구간 (선택)", "count": int(len(stratified_n)), "mean": round(float(np.mean(stratified_n)), 1), "median": round(float(np.median(stratified_n)), 1)},
            {"label": "20개 구간", "count": int(len(strat20_n)), "mean": round(float(np.mean(strat20_n)), 1), "median": round(float(np.median(strat20_n)), 1)},
        ],
    },
    "genres": genre_rates,
    "horror": {
        "user_n": int(len(u_h)),
        "user_correlation": horror_corr,
        "bins": horror_bins.reset_index(drop=True).round(5).to_dict(orient="records"),
        "gap_edges": gap_edges.round(5).tolist(),
        "gap_like": np.histogram(gap_like, bins=gap_edges)[0].astype(int).tolist(),
        "gap_dislike": np.histogram(gap_dislike, bins=gap_edges)[0].astype(int).tolist(),
        "gap_n": [int(len(gap_like)), int(len(gap_dislike))],
        "gap_means": [float(gap_like.mean()), float(gap_dislike.mean())],
    },
    "reputation": {
        "movie_n": int(len(rep)),
        "edges": rep_edges.round(5).tolist(),
        "counts": np.histogram(rep, bins=rep_edges)[0].astype(int).tolist(),
        "median": float(rep.median()),
    },
}
(HERE / "chart-data.json").write_text(json.dumps(out, ensure_ascii=False, separators=(",", ":")), encoding="utf-8")
(HERE / "chart-data.js").write_text("window.chartData=" + json.dumps(out, ensure_ascii=False, separators=(",", ":")) + ";\n", encoding="utf-8")
print(json.dumps({"popularity_means": out["popularity"]["means"],
                  "practice_n": out["popularity"]["n"],
                  "horror_user_n": out["horror"]["user_n"],
                  "horror_correlation": out["horror"]["user_correlation"],
                  "gap_means": out["horror"]["gap_means"],
                  "reputation_movie_n": out["reputation"]["movie_n"]}, ensure_ascii=True))
