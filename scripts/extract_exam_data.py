from __future__ import annotations

import json
import re
from collections import Counter, defaultdict
from pathlib import Path

from pypdf import PdfReader


PDF_DIR = Path("/Users/gabriel/Downloads/AIHL")
MARKSCHEME_DIR = PDF_DIR / "mark scheme"
OUT_PATH = Path("/Users/gabriel/Documents/Playground/ib-math-app/src/data/examArchive.json")

TOPIC_RULES = [
    (
        "Statistics & Probability",
        [
            "poisson",
            "normal distribution",
            "normal ",
            "hypothesis",
            "chi-squared",
            "confidence interval",
            "spearman",
            "binomial",
            "probability",
            "standard deviation",
            "mean",
        ],
    ),
    (
        "Calculus & Differential Equations",
        [
            "differential equation",
            "euler",
            "trapezoidal",
            "differentiate",
            "derivative",
            "integrate",
            "integration",
            "gradient",
            "rate of change",
            "velocity",
            "acceleration",
            "slope field",
            "area under",
        ],
    ),
    (
        "Matrices & Markov Chains",
        [
            "markov",
            "transition matrix",
            "steady state",
            "eigenvalue",
            "eigenvector",
            "diagonalization",
            "diagonalise",
            "matrix",
            "adjacency matrix",
        ],
    ),
    (
        "Vectors & 3D Geometry",
        [
            "vector",
            "cross product",
            "3d",
            "position vector",
            "velocity vector",
            "line l",
            "line m",
            "perpendicular",
            "parallel",
            "bearing",
        ],
    ),
    (
        "Complex Numbers",
        [
            "complex",
            "argand",
            "de moivre",
            "cis",
            "imaginary",
            "re^(i",
            "modulus",
            "argument",
        ],
    ),
    (
        "Graph Theory & Algorithms",
        [
            "voronoi",
            "prim",
            "kruskal",
            "chinese postman",
            "travelling salesman",
            "minimum spanning tree",
            "shortest path",
            "vertex",
            "edge",
            "network",
            "adjacency matrix",
            "walks",
        ],
    ),
    (
        "Sequences, Series & Finance",
        [
            "arithmetic sequence",
            "geometric sequence",
            "common difference",
            "common ratio",
            "annuity",
            "compound interest",
            "loan",
            "depreciation",
            "present value",
            "future value",
            "instalment",
            "series",
            "subsequent day",
        ],
    ),
    (
        "Functions & Modelling",
        [
            "function",
            "inverse",
            "domain",
            "range",
            "regression",
            "quadratic",
            "exponential model",
            "model",
            "profit",
            "revenue",
            "least squares",
        ],
    ),
    (
        "Trigonometry & Geometry",
        [
            "sine rule",
            "cosine rule",
            "sin ",
            "cos ",
            "triangle",
            "angle",
            "pyramid",
            "circle",
            "sector",
            "bearing",
        ],
    ),
]


def parse_filename(path: Path) -> dict[str, str]:
    parts = path.stem.split("_")
    year = parts[0]
    session = parts[1].title()
    match = re.search(r"_paper_(\d)", path.stem)
    paper = match.group(1) if match else "?"
    tz = ""
    for part in parts:
        if part.startswith("TZ"):
            tz = part
            break
    if not tz and session == "Nov":
        tz = "Global"
    return {"year": year, "session": session, "paper": paper, "tz": tz}


def extract_question_blocks(text: str) -> list[tuple[int, str]]:
    matches = list(re.finditer(r"(?m)^\s*(\d+)\.\s+\[Maximum mark:", text))
    blocks: list[tuple[int, str]] = []
    for index, match in enumerate(matches):
        start = match.start()
        end = matches[index + 1].start() if index + 1 < len(matches) else len(text)
        q_num = int(match.group(1))
        blocks.append((q_num, text[start:end].strip()))
    return blocks


def clean_block_text(block: str) -> str:
    text = block.replace("\u00ad", "")
    text = re.sub(r"\s+", " ", text).strip()
    return text


def paper_key(meta: dict[str, str]) -> str:
    return f"{meta['year']}-{meta['session']}-{meta['paper']}-{meta['tz']}"


def extract_markscheme_question_blocks(text: str) -> list[tuple[int, str]]:
    matches = list(re.finditer(r"(?m)^\s*(\d+)\.\s", text))
    blocks: list[tuple[int, str]] = []
    for index, match in enumerate(matches):
        start = match.start()
        end = matches[index + 1].start() if index + 1 < len(matches) else len(text)
        q_num = int(match.group(1))
        blocks.append((q_num, text[start:end].strip()))
    return blocks


def build_markscheme_map() -> dict[str, dict[int, dict[str, str]]]:
    markscheme_map: dict[str, dict[int, dict[str, str]]] = {}

    for pdf_path in sorted(MARKSCHEME_DIR.glob("*Mathematics_applications_and_interpretation_paper_*_HL_markscheme.pdf")):
        meta = parse_filename(Path(pdf_path.stem.replace("_markscheme", "")))
        reader = PdfReader(str(pdf_path))
        pages = [page.extract_text() or "" for page in reader.pages]

        start_index = 0
        for index, page_text in enumerate(pages):
            if re.search(r"(?m)^\s*1\.\s", page_text) and re.search(r"Total \[\d+ marks?\]", page_text):
                start_index = index
                break

        text = "\n".join(pages[start_index:])
        question_map: dict[int, dict[str, str]] = {}
        for q_num, block in extract_markscheme_question_blocks(text):
            cleaned = clean_block_text(block)
            question_map[q_num] = {
                "text": cleaned,
                "preview": cleaned[:220],
            }

        markscheme_map[paper_key(meta)] = question_map

    return markscheme_map


def score_topic(block: str) -> tuple[str, int]:
    normalized = " ".join(block.lower().split())
    best_topic = "Mixed / Other"
    best_score = 0
    for topic, terms in TOPIC_RULES:
        score = sum(normalized.count(term) for term in terms)
        if score > best_score:
            best_topic = topic
            best_score = score
    return best_topic, best_score


def build_dataset() -> dict:
    paper_rows = []
    yearly = defaultdict(lambda: {"papers": 0, "questions": 0, "topics": Counter(), "sessions": Counter()})
    global_topics = Counter()
    topic_presence = Counter()
    paper_types = Counter()
    markscheme_map = build_markscheme_map()

    for pdf_path in sorted(PDF_DIR.glob("*Mathematics_applications_and_interpretation_paper_*_HL.pdf")):
        meta = parse_filename(pdf_path)
        ms_questions = markscheme_map.get(paper_key(meta), {})
        reader = PdfReader(str(pdf_path))
        text = "\n".join((page.extract_text() or "") for page in reader.pages[2:])
        questions = []
        topic_counts = Counter()

        for q_num, block in extract_question_blocks(text):
            topic, score = score_topic(block)
            cleaned = clean_block_text(block)
            preview = cleaned[:180]
            questions.append(
                {
                    "id": f"{pdf_path.stem}-q{q_num}",
                    "number": q_num,
                    "topic": topic,
                    "confidence": score,
                    "preview": preview,
                    "text": cleaned,
                    "markscheme": ms_questions.get(q_num),
                }
            )
            topic_counts[topic] += 1
            global_topics[topic] += 1

        label = f"{meta['year']} {meta['session']} Paper {meta['paper']} {meta['tz']}".strip()
        paper_rows.append(
            {
                **meta,
                "label": label.replace("  ", " "),
                "fileName": pdf_path.name,
                "pageCount": len(reader.pages),
                "questionCount": len(questions),
                "hasMarkscheme": bool(ms_questions),
                "topTopics": [topic for topic, _ in topic_counts.most_common(3)],
                "questions": questions,
            }
        )

        yearly_row = yearly[meta["year"]]
        yearly_row["papers"] += 1
        yearly_row["questions"] += len(questions)
        yearly_row["topics"].update(topic_counts)
        yearly_row["sessions"][meta["session"]] += 1
        paper_types[f"Paper {meta['paper']}"] += 1
        for topic in topic_counts:
            topic_presence[topic] += 1

    years = []
    for year in sorted(yearly):
        row = yearly[year]
        years.append(
            {
                "year": year,
                "paperCount": row["papers"],
                "questionCount": row["questions"],
                "sessions": dict(sorted(row["sessions"].items())),
                "topTopics": [topic for topic, _ in row["topics"].most_common(4)],
            }
        )

    hotspot_topics = []
    for topic, question_count in global_topics.most_common():
        if topic == "Mixed / Other":
            continue
        hotspot_topics.append(
            {
                "topic": topic,
                "questionCount": question_count,
                "paperCount": topic_presence[topic],
            }
        )

    return {
        "sourceFolder": str(PDF_DIR),
        "markschemeFolder": str(MARKSCHEME_DIR),
        "paperCount": len(paper_rows),
        "years": years,
        "paperTypes": dict(sorted(paper_types.items())),
        "hotspotTopics": hotspot_topics[:8],
        "papers": paper_rows,
    }


def main() -> None:
    OUT_PATH.write_text(json.dumps(build_dataset(), indent=2), encoding="utf-8")
    print(f"Wrote {OUT_PATH}")


if __name__ == "__main__":
    main()
