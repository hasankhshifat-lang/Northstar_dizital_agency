"""Read ISMM fault notifications and technician messages."""
import re

FIELD_MAP = {
    "fault number": "fault_number",
    "site fault number": "site_fault_number",
    "trade": "trade",
    "category": "category",
    "type": "fault_type",
    "impact": "impact",
    "description": "description",
    "reported by": "reported_by",
    "created date": "created_date",
    "location": "location",
    "location remarks": "location_remarks",
    "end user name": "end_user_name",
    "end user priority": "priority_raw",
    "end user contact number": "end_user_contact",
}
_KV = re.compile(r"^\s*([A-Za-z][A-Za-z ]{1,40}?)\s+-\s?(.*)$")
_URL = re.compile(r"https?://\S+/fault/(\d+)\S*", re.I)


def parse_ismm_blocks(text: str) -> list[dict]:
    """Split a pasted/forwarded ISMM notification (one or many faults) into dicts."""
    blocks: list[dict] = []
    cur: dict | None = None
    last_key: str | None = None
    for raw in text.splitlines():
        line = raw.strip()
        if not line or set(line) <= {"-"}:
            last_key = None
            continue
        url = _URL.search(line)
        if url:
            if cur is not None:
                cur["ismm_url"] = url.group(0)
                cur["ismm_id"] = int(url.group(1))
            last_key = None
            continue
        m = _KV.match(line)
        key = FIELD_MAP.get(m.group(1).strip().lower()) if m else None
        if key:
            if key == "fault_number":
                cur = {}
                blocks.append(cur)
            if cur is None:
                continue
            cur[key] = m.group(2).strip()
            last_key = key
        elif cur is not None and last_key in ("description", "location_remarks", "fault_type"):
            cur[last_key] = (cur.get(last_key, "") + " " + line).strip()
    for b in blocks:
        fn = re.sub(r"\s+", "", b.get("fault_number", "")).upper()
        b["fault_number"] = fn
        if "ismm_id" not in b:
            digits = re.sub(r"\D", "", fn)
            b["ismm_id"] = int(digits) if digits else None
        if b.get("site_fault_number"):
            b["site_fault_number"] = re.sub(r"\s+", "", b["site_fault_number"]).upper()
    return [b for b in blocks if b.get("fault_number")]


def classify_priority(raw: str | None) -> tuple[str, bool]:
    """Return (URGENT|NORMAL, needs_review). Unknown -> URGENT (earlier reminders) + review flag."""
    t = (raw or "").lower()
    if "normal" in t or re.search(r"priority\s*[34]\b", t):
        return "NORMAL", False
    if any(w in t for w in ("urgent", "emergency", "critical", "high")) or re.search(r"priority\s*[12]\b", t):
        return "URGENT", False
    return "URGENT", True


# Fault references inside free text.
_SITE_REF = re.compile(r"\b([A-Z0-9]+(?:-[A-Z0-9]+)*-FID)\s*-?\s*(\d{3,7})\b", re.I)
_FID_REF = re.compile(r"(?<![A-Z0-9-])FID\s*[-:#]?\s*(\d{3,7})\b", re.I)


def extract_fault_refs(text: str) -> list[dict]:
    """Find fault references. Returns [{'site': 'MHA-ICA1-FID14524'} | {'fid_digits': '107678'}]."""
    refs, seen = [], set()
    spans = []
    for m in _SITE_REF.finditer(text):
        site = f"{m.group(1).upper()}{m.group(2)}"
        spans.append(m.span())
        if site not in seen:
            seen.add(site)
            refs.append({"site": site, "digits": m.group(2)})
    for m in _FID_REF.finditer(text):
        if any(a <= m.start() < b for a, b in spans):
            continue
        d = m.group(1)
        if d not in seen:
            seen.add(d)
            refs.append({"fid_digits": d})
    return refs


STATUS_RULES = [
    ("PENDING_MATERIAL", r"(?:pending|waiting|await\w*)\b[\w ]{0,30}?\b(?:materials?|parts?|spares?|stock|delivery)\b|spare (?:part )?(?:not available|unavailable)|need(?:s)? (?:to )?(?:order|replace(?:ment)?)"),
    ("PENDING_ACCESS", r"no access|unable to access|cannot access|can't access|access not (?:given|granted)"),
    ("EOT_NEEDED", r"\beot\b|extension of time"),
    ("COMPLETED", r"\b(?:completed?|done|rectified|fixed|resolved|replaced and tested|tested (?:ok|working|successfully)|working (?:normally|fine|ok)|job (?:done|completed?))\b"),
    ("IN_PROGRESS", r"\b(?:attended|responded|on site|checking|checked|inspect(?:ed|ion)?|in progress|troubleshoot\w*|work(?:ing)? on)\b"),
]
_STATUS_FIELD = re.compile(r"status\s*[:\-]\s*([A-Za-z _]+)", re.I)


def detect_status(text: str) -> tuple[str | None, str]:
    """Return (work_status, confidence 'high'|'low'|'none')."""
    m = _STATUS_FIELD.search(text)
    if m:
        v = m.group(1).strip().upper().replace(" ", "_")
        for st in ("PENDING_MATERIAL", "PENDING_ACCESS", "EOT_NEEDED", "COMPLETED", "IN_PROGRESS"):
            if v.startswith(st) or (st == "EOT_NEEDED" and "EOT" in v):
                return st, "high"
    t = text.lower()
    for status, pattern in STATUS_RULES:
        if re.search(pattern, t):
            return status, "low"
    return None, "none"
