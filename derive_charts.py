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
user_like = ratings.groupby("user", observed=True).like.agg(["sum", "count"])
movie_like = ratings.groupby("movie", observed=True).like.agg(["sum", "count"])

# 1. Rating distribution (Fig 1)
r_vals = [0.5, 1.0, 1.5, 2.0, 2.5, 3.0, 3.5, 4.0, 4.5, 5.0]
r_counts = ratings.rating.value_counts().to_dict()
rating_dist = {
    "scores": r_vals,
    "counts": [int(r_counts.get(v, 0)) for v in r_vals],
    "like_share": round(float(ratings.like.mean()), 4),
}

# 2. Genre & Release Decade Like rates (Fig 5, Fig 6)
genre_acc = {}
decade_acc = {}
movie_primary_genre = {}
for mid, info in movies.items():
    if mid not in movie_like.index:
        continue
    s_val = int(movie_like.loc[mid, "sum"])
    c_val = int(movie_like.loc[mid, "count"])
    gs = info.get("genres", [])
    if gs:
        movie_primary_genre[mid] = gs[0]
    for g in gs:
        if g not in genre_acc:
            genre_acc[g] = [0, 0, 0]
        genre_acc[g][0] += s_val
        genre_acc[g][1] += c_val
        genre_acc[g][2] += 1
    rd = str(info.get("release", ""))
    if len(rd) >= 4 and rd[:4].isdigit():
        yr = int(rd[:4])
        if 1920 <= yr <= 2019:
            dec = (yr // 10) * 10
            if dec not in decade_acc:
                decade_acc[dec] = [0, 0]
            decade_acc[dec][0] += s_val
            decade_acc[dec][1] += c_val

genre_rates = [
    {"genre": g, "rate": round(v[0] / v[1], 4), "ratings": v[1], "movies": v[2]}
    for g, v in sorted(genre_acc.items(), key=lambda kv: -(kv[1][0] / kv[1][1]))
]
decade_rates = [
    {"decade": f"{dec}s", "rate": round(v[0] / v[1], 4), "ratings": v[1]}
    for dec, v in sorted(decade_acc.items())
]

# 3. User Like ratio distribution (Fig U1) & Like ratio by rating count (Fig U2)
u_rate = (user_like["sum"] / user_like["count"]).astype(float)
u_edges = np.linspace(0, 1, 21)
user_like_hist = {
    "user_n": int(len(u_rate)),
    "edges": u_edges.round(3).tolist(),
    "counts": np.histogram(u_rate, bins=u_edges)[0].astype(int).tolist(),
    "q25": round(float(u_rate.quantile(0.25)), 3),
    "median": round(float(u_rate.median()), 3),
    "q75": round(float(u_rate.quantile(0.75)), 3),
}
cnt_bins = [(0, 30, "~30"), (31, 50, "31~50"), (51, 100, "51~100"), (101, 200, "101~200"), (201, 500, "201~500"), (501, 10**9, "500~")]
user_count_like = []
for lo, hi, lbl in cnt_bins:
    mask = (user_like["count"] >= lo) & (user_like["count"] <= hi)
    user_count_like.append({
        "label": lbl,
        "rate": round(float(u_rate[mask].mean()), 4),
        "users": int(mask.sum()),
    })

# 4. Practice question popularity sampling (seed=0)
pool = ratings.loc[
    ratings.user.map(user_n).between(51, 88)
    & ratings.movie.map(movie_n).between(251, 3219)
    & ~ratings.user.isin(questions.user),
    ["user", "movie"],
].copy()
pool["movie_n"] = pool.movie.map(movie_n).astype("int32")
question_n = questions.movie.map(movie_n).astype("int32")

def make_practice(k):
    edges_k = [float(question_n.quantile(i / k)) for i in range(k + 1)]
    edges_k[0], edges_k[-1] = 250, 3220
    candidates = pool.copy()
    candidates["group"] = pd.cut(candidates.movie_n, edges_k, include_lowest=True)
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

# 5. Full horror reanalysis (separate from 200k exploratory sample)
horror_movies = {m for m, info in movies.items() if "Horror" in info.get("genres", [])}
horror = ratings.loc[ratings.movie.isin(horror_movies), ["user", "movie", "like"]].copy()
horror_like = horror.groupby("user", observed=True).like.agg(["sum", "count"])
u_h = user_like.join(horror_like, how="inner", lsuffix="_all", rsuffix="_horror")
u_h = u_h.loc[u_h.count_horror >= 5].copy()
u_h["all_rate"] = u_h.sum_all / u_h.count_all
u_h["horror_rate"] = u_h.sum_horror / u_h.count_horror
u_h["bucket"] = pd.cut(u_h.all_rate, np.linspace(0, 1, 11), include_lowest=True)
horror_bins = u_h.groupby("bucket", observed=True).agg(
    x=("all_rate", "median"),
    y=("horror_rate", "median"),
    q25=("horror_rate", lambda v: v.quantile(0.25)),
    q75=("horror_rate", lambda v: v.quantile(0.75)),
    n=("horror_rate", "size"),
)
horror_corr = float(u_h[["all_rate", "horror_rate"]].corr().iloc[0, 1])

horror["u_like"] = horror.user.map(user_like["sum"]).astype(int)
horror["u_n"] = horror.user.map(user_like["count"]).astype(int)
horror["h_like"] = horror.user.map(horror_like["sum"]).astype(int)
horror["h_n"] = horror.user.map(horror_like["count"]).astype(int)
horror = horror.loc[(horror.h_n >= 5) & (horror.u_n > 1)]
gap = (horror.h_like - horror.like) / (horror.h_n - 1) - (horror.u_like - horror.like) / (horror.u_n - 1)
gap_edges = np.linspace(-1, 1, 25)
gap_like = gap[horror.like == 1]
gap_dislike = gap[horror.like == 0]

# 6. Fig U8 4-panel separation on deterministic 200k sample (leave-one-out)
sample = ratings.sample(n=200_000, random_state=0).copy()
sample["u_sum"] = sample.user.map(user_like["sum"]).astype(int)
sample["u_cnt"] = sample.user.map(user_like["count"]).astype(int)
sample["m_sum"] = sample.movie.map(movie_like["sum"]).astype(int)
sample["m_cnt"] = sample.movie.map(movie_like["count"]).astype(int)
sample["u_ratio"] = (sample.u_sum - sample.like) / (sample.u_cnt - 1)
sample["m_ratio"] = (sample.m_sum - sample.like) / (sample.m_cnt - 1)

# Primary genre leave-one-out on 200k sample
ratings_g = ratings[["user", "movie", "like"]].copy()
ratings_g["pg"] = ratings_g.movie.astype(str).map(movie_primary_genre)
ug = ratings_g.dropna(subset=["pg"]).groupby(["user", "pg"], observed=True).like.agg(["sum", "count"])
sample["pg"] = sample.movie.astype(str).map(movie_primary_genre)
s_ug = sample.dropna(subset=["pg"]).join(ug, on=["user", "pg"], how="inner")
s_ug = s_ug.loc[s_ug["count"] >= 6].copy()
s_ug["g_ratio"] = (s_ug["sum"] - s_ug.like) / (s_ug["count"] - 1)
s_ug["g_diff"] = s_ug.g_ratio - s_ug.u_ratio

def dual_hist(df, col, lo, hi, nbins=20):
    e = np.linspace(lo, hi, nbins + 1)
    lk = df.loc[df.like == 1, col].to_numpy()
    dl = df.loc[df.like == 0, col].to_numpy()
    return {
        "like": np.histogram(lk, bins=e)[0].astype(int).tolist(),
        "dislike": np.histogram(dl, bins=e)[0].astype(int).tolist(),
        "gap": round(float(lk.mean() - dl.mean()), 3),
    }

clue_sep = {
    "movie_ratio": dual_hist(sample, "m_ratio", 0.0, 1.0, 20),
    "user_ratio": dual_hist(sample, "u_ratio", 0.0, 1.0, 20),
    "genre_ratio": dual_hist(s_ug, "g_ratio", 0.0, 1.0, 20),
    "genre_diff": dual_hist(s_ug, "g_diff", -0.5, 0.5, 20),
    "genre_user_corr": round(float(s_ug[["u_ratio", "g_ratio"]].corr().iloc[0, 1]), 3),
}

# 7. Movie reputation distribution (movies with >= 80 ratings)
rep = (movie_like["sum"] / movie_like["count"]).loc[movie_n >= 80].astype(float)
rep_edges = np.linspace(0, 1, 21)

# 8. Common movies between question users and movie raters (image1.png) - fast integer codes
from collections import defaultdict
u_codes = ratings.user.cat.codes.to_numpy()
m_codes = ratings.movie.cat.codes.to_numpy()
u_idx_map = {str(k): i for i, k in enumerate(ratings.user.cat.categories)}
m_idx_map = {str(k): i for i, k in enumerate(ratings.movie.cat.categories)}
q_u_codes = {u_idx_map[str(u)] for u in questions.user if str(u) in u_idx_map}
q_m_codes = {m_idx_map[str(m)] for m in questions.movie if str(m) in m_idx_map}

m_raters_map = defaultdict(list)
qm_mask = np.isin(m_codes, list(q_m_codes))
for uc, mc in zip(u_codes[qm_mask].tolist(), m_codes[qm_mask].tolist()):
    m_raters_map[mc].append(uc)

needed_u = set(q_u_codes)
for lst in m_raters_map.values():
    needed_u.update(lst)
nu_mask = np.isin(u_codes, list(needed_u))
user_mset = defaultdict(set)
for uc, mc in zip(u_codes[nu_mask].tolist(), m_codes[nu_mask].tolist()):
    user_mset[uc].add(mc)

ov_counts = []
for row in questions.itertuples(index=False):
    uc = u_idx_map.get(str(row.user))
    mc = m_idx_map.get(str(row.movie))
    if uc is None or mc is None:
        continue
    uset = user_mset[uc]
    for r_uc in m_raters_map[mc]:
        if r_uc == uc:
            continue
        ov_counts.append(len(uset & user_mset[r_uc]))
ov_arr = np.array(ov_counts, dtype=np.int32)
ov_edges = list(range(0, 62, 2))
ov_hist = np.histogram(np.clip(ov_arr, 0, 60), bins=ov_edges)[0].astype(int).tolist()

out = {
    "provenance": {
        "ratings": int(len(ratings)),
        "source": "movie/data_rating.csv + movie/data_movie.json + movie/question_movie.csv",
        "practice_seed": 0,
        "practice_target_n": 5000,
        "practice_eligibility": "user count 51-88; movie count 251-3219; question users excluded",
        "horror_reanalysis": "full ratings; users with >=5 horror ratings; separate from original 200k sample",
    },
    "rating_dist": rating_dist,
    "genres": genre_rates,
    "decades": decade_rates,
    "user_like_hist": user_like_hist,
    "user_count_like": user_count_like,
    "clue_sep": clue_sep,
    "common_movies": {
        "pairs": int(len(ov_arr)),
        "mean": round(float(ov_arr.mean()), 1),
        "median": round(float(np.median(ov_arr)), 1),
        "hist_0_40p": ov_hist,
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
print(json.dumps({
    "rating_like_share": rating_dist["like_share"],
    "clue_sep_gaps": {k: v["gap"] for k, v in clue_sep.items() if isinstance(v, dict)},
    "genre_user_corr": clue_sep["genre_user_corr"],
    "common_mean_med": [out["common_movies"]["mean"], out["common_movies"]["median"]],
    "user_like_q": [user_like_hist["q25"], user_like_hist["median"], user_like_hist["q75"]],
}, ensure_ascii=True))
