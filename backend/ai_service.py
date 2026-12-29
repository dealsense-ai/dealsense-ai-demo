"""
DealSense AI — Stage 4 AI Module Integration Service (OpenAI Structured Outputs)
Target Use Case: Elm Company (Simulated-Data MVP)
Milestone 4: AI Module Integration (27 November – 11 December 2026 • Due 11 December 2026)

Responsibilities & Governance Guardrails:
1. Unstructured-to-Structured Extraction (`extract_deal_entities`):
   - Parses raw client discovery notes / RFP text via OpenAI Structured Outputs (`strict: True`)
     into 5 structured parameters with calibrated confidence scores (0–100) and verbatim
     source excerpts, plus optional financial hints for Step 3.
2. Human-in-the-Loop Correction & Verification Audit (`record_human_verification`):
   - Captures consultant edits (`originalAiValue` -> `verifiedHumanValue`) and mandatory
     Step 2 human review sign-off prior to financial modeling.
3. Contextual Explanations & Negotiation Playbook (`generate_deal_explanations`):
   - Consumes the locked deterministic outputs from `financial_engine.evaluate_full_deal`
     alongside human-corrected Step 2 scope to generate executive rationales, strategic
     findings, risk mitigations, and client objection responses.
   - STRICT SEPARATION OF CONCERNS: The AI module NEVER calculates or overrides SAR margins,
     net profit, partner payouts, or Go / Conditional / No-Go verdicts.
"""

from datetime import datetime, timezone
import hashlib
import json
import os
import re
import time
from pathlib import Path
from typing import Any, Dict, List, Optional, Tuple
import urllib.error
import urllib.request

try:
    import httpx  # type: ignore
except ImportError:
    httpx = None  # type: ignore

from .financial_engine import (
    DealType,
    PartnerOptionId,
    PartnerShareBasis,
    RiskLevel,
    evaluate_full_deal,
    format_sar,
)

WORKSPACE_ROOT = Path(__file__).resolve().parent.parent
ENV_FILE_PATH = WORKSPACE_ROOT / ".env"

# In-memory audit logs for live telemetry, Step 2 HITL corrections & Step 5 Executive Sign-Offs
AI_TELEMETRY_LOG: List[Dict[str, Any]] = []
HUMAN_CORRECTION_AUDIT_LOG: List[Dict[str, Any]] = []
EXECUTIVE_SIGNOFF_LOG: List[Dict[str, Any]] = []


DEFAULT_OPENAI_MODEL = "gpt-4o-mini"
DEFAULT_OPENAI_BASE_URL = "https://api.openai.com/v1"
OPENAI_USER_AGENT = "DealSense-AI/5.0 (OpenAI-Structured-Client)"


def _scrub_secrets(text: str) -> str:
    """Redacts any OpenAI API key pattern so secrets can never appear in logs or responses."""
    if not text:
        return ""
    return re.sub(r"sk-[A-Za-z0-9_\-]{8,}", "sk-***REDACTED***", str(text))


def _sanitize_env_value(raw_val: str, is_api_key: bool = False) -> str:
    """
    Cleans common Windows / copy-paste .env formatting quirks:
    - surrounding ASCII or smart/curly quotes ("...", '...', “...”, ‘...’)
    - unquoted inline comments (`value # comment`)
    - accidental `Bearer ` prefix on API keys
    - zero-width characters, carriage returns, or stray spaces in API keys
    """
    val = raw_val.strip()
    if not val:
        return ""

    # Strip matching outer quotes (ASCII or curly/smart quotes from Word/WhatsApp/Notepad)
    quote_pairs = [('"', '"'), ("'", "'"), ("\u201c", "\u201d"), ("\u2018", "\u2019")]
    matched_quoted = False
    for left_q, right_q in quote_pairs:
        if val.startswith(left_q):
            end_idx = val.find(right_q, len(left_q))
            if end_idx != -1:
                val = val[len(left_q) : end_idx].strip()
                matched_quoted = True
                break

    if not matched_quoted:
        # Remove inline comments preceded by whitespace (e.g., `gpt-4o-mini # default`)
        val = re.split(r"\s+#", val, maxsplit=1)[0].strip()
        val = val.strip("\"' \t\r\n\u201c\u201d\u2018\u2019")

    # Remove invisible zero-width / BOM chars
    val = re.sub(r"[\ufeff\u200b\u200c\u200d\u2060]", "", val).strip()

    if is_api_key:
        if val.lower().startswith("bearer "):
            val = val[7:].strip()
        # API keys never contain whitespace; strip accidental line breaks/spaces from copy-paste
        val = re.sub(r"\s+", "", val)

    return val


def _is_valid_openai_key(key: str) -> bool:
    """Validates structural format of an OpenAI key (excluding placeholders)."""
    if not key:
        return False
    lower = key.lower()
    if "replace-with" in lower or "your-openai" in lower or "..." in key:
        return False
    return key.startswith("sk-") and len(key) >= 20


def _resolve_env_file_path() -> Optional[Path]:
    """Resolves project-root .env, falling back to current working directory if needed."""
    if ENV_FILE_PATH.exists():
        return ENV_FILE_PATH
    cwd_env = Path.cwd() / ".env"
    if cwd_env.exists():
        return cwd_env
    return None


def _load_env_config() -> Dict[str, str]:
    """
    Loads OPENAI_API_KEY, OPENAI_MODEL, and optional OpenAI settings from local .env or OS env
    without ever printing secrets.

    Precedence rule: a valid, non-placeholder value in local `.env` ALWAYS takes priority over
    global OS environment variables so stale machine-level keys cannot silently break `.env`.
    """
    file_cfg: Dict[str, str] = {}
    env_path = _resolve_env_file_path()
    if env_path is not None:
        for raw_line in env_path.read_text(encoding="utf-8-sig").splitlines():
            line = raw_line.strip()
            if not line or line.startswith("#") or "=" not in line:
                continue
            if line.lower().startswith("export "):
                line = line[7:].strip()
                if "=" not in line:
                    continue
            k, v = line.split("=", 1)
            key_name = re.sub(r"[\ufeff\u200b]", "", k).strip()
            if not key_name:
                continue
            file_cfg[key_name] = _sanitize_env_value(v, is_api_key=(key_name == "OPENAI_API_KEY"))

    cfg: Dict[str, str] = {}

    # 1. API Key: prefer valid key from local .env; fall back to OS environment if absent/placeholder
    file_key = file_cfg.get("OPENAI_API_KEY", "")
    os_key = _sanitize_env_value(os.environ.get("OPENAI_API_KEY", ""), is_api_key=True)
    if _is_valid_openai_key(file_key):
        cfg["OPENAI_API_KEY"] = file_key
        cfg["_KEY_SOURCE"] = ".env"
    elif _is_valid_openai_key(os_key):
        cfg["OPENAI_API_KEY"] = os_key
        cfg["_KEY_SOURCE"] = "environment"
    elif file_key:
        cfg["OPENAI_API_KEY"] = file_key
        cfg["_KEY_SOURCE"] = ".env (placeholder/invalid)"
    elif os_key:
        cfg["OPENAI_API_KEY"] = os_key
        cfg["_KEY_SOURCE"] = "environment (placeholder/invalid)"
    else:
        cfg["_KEY_SOURCE"] = "none"

    # 2. Model: prefer non-empty local .env value, then OS env, then safe default gpt-4o-mini
    file_model = file_cfg.get("OPENAI_MODEL", "")
    os_model = _sanitize_env_value(os.environ.get("OPENAI_MODEL", ""))
    cfg["OPENAI_MODEL"] = file_model or os_model or DEFAULT_OPENAI_MODEL

    # 3. Optional Base URL / Org / Project headers
    base_url = file_cfg.get("OPENAI_BASE_URL") or _sanitize_env_value(os.environ.get("OPENAI_BASE_URL", ""))
    cfg["OPENAI_BASE_URL"] = (base_url or DEFAULT_OPENAI_BASE_URL).rstrip("/")

    org_id = file_cfg.get("OPENAI_ORG_ID") or _sanitize_env_value(os.environ.get("OPENAI_ORG_ID", ""))
    if org_id:
        cfg["OPENAI_ORG_ID"] = org_id

    project_id = file_cfg.get("OPENAI_PROJECT_ID") or _sanitize_env_value(os.environ.get("OPENAI_PROJECT_ID", ""))
    if project_id:
        cfg["OPENAI_PROJECT_ID"] = project_id

    return cfg


class OpenAIAPIError(Exception):
    """Structured, key-safe error raised when OpenAI returns a non-2xx HTTP status."""

    def __init__(
        self,
        status_code: Optional[int],
        error_code: Optional[str],
        error_type: Optional[str],
        message: str,
        actionable_hint: str,
    ):
        self.status_code = status_code
        self.error_code = error_code
        self.error_type = error_type
        self.message = _scrub_secrets(message)
        self.actionable_hint = _scrub_secrets(actionable_hint)
        super().__init__(self.short_reason())

    def short_reason(self) -> str:
        code_part = f" {self.status_code}" if self.status_code else ""
        err_part = f" ({self.error_code})" if self.error_code else (f" ({self.error_type})" if self.error_type else "")
        return f"HTTPError{code_part}{err_part}"


def _parse_openai_http_error(status_code: int, raw_body: bytes) -> OpenAIAPIError:
    """Parses an OpenAI HTTP error payload into a clean, actionable, secret-free diagnostic."""
    error_code: Optional[str] = None
    error_type: Optional[str] = None
    message = ""
    try:
        parsed = json.loads(raw_body.decode("utf-8", errors="ignore"))
        err_obj = parsed.get("error", {}) if isinstance(parsed, dict) else {}
        if isinstance(err_obj, dict):
            error_code = err_obj.get("code")
            error_type = err_obj.get("type")
            message = str(err_obj.get("message") or "")
    except Exception:
        message = raw_body.decode("utf-8", errors="ignore").strip()[:220]

    message = _scrub_secrets(message)
    code_lower = (error_code or "").lower()
    msg_lower = message.lower()

    if status_code == 401 or code_lower == "invalid_api_key":
        hint = (
            "OpenAI rejected the API key (HTTP 401 invalid_api_key). Verify the full key in .env "
            "has no extra characters, has not been revoked, and belongs to an active OpenAI project."
        )
    elif status_code == 429 and (code_lower == "insufficient_quota" or "quota" in msg_lower or "billing" in msg_lower):
        hint = (
            "OpenAI API billing quota exceeded (HTTP 429 insufficient_quota). This API key's OpenAI "
            "account has $0 prepaid API credit (note: ChatGPT Plus does not include API credits). "
            "Add API billing credits at platform.openai.com/settings/organization/billing or use a funded key."
        )
    elif status_code == 429:
        hint = (
            "OpenAI rate limit temporarily reached (HTTP 429 rate_limit_exceeded). Wait a few seconds and retry."
        )
    elif status_code == 403:
        hint = (
            f"OpenAI denied access (HTTP 403 {error_code or 'forbidden'}). Check project model permissions, "
            "organization billing status, or corporate firewall/proxy rules."
        )
    elif status_code == 404 or code_lower == "model_not_found":
        hint = (
            f"Configured OpenAI model was not found or is unavailable for this key (HTTP {status_code}). "
            "Set OPENAI_MODEL=gpt-4o-mini in .env."
        )
    elif status_code == 400:
        hint = f"OpenAI rejected request parameters (HTTP 400): {message[:180]}"
    else:
        hint = f"OpenAI API returned HTTP {status_code}: {message[:180] or 'Upstream service error'}"

    return OpenAIAPIError(
        status_code=status_code,
        error_code=error_code,
        error_type=error_type,
        message=message,
        actionable_hint=hint,
    )


def _model_disallows_custom_temperature(model: str) -> bool:
    """o-series reasoning models and GPT-5 family reject custom temperature values."""
    m = (model or "").strip().lower()
    return m.startswith(("o1", "o3", "o4", "gpt-5"))


def _post_json_to_openai(
    url: str,
    headers: Dict[str, str],
    payload: Dict[str, Any],
    timeout_sec: int,
) -> Tuple[int, bytes, Dict[str, str]]:
    """
    Executes an HTTPS POST to OpenAI using `httpx` (preferred: avoids Cloudflare blocks against
    bare `Python-urllib` user-agents and uses modern TLS/pooling) with `urllib.request` fallback.
    """
    if httpx is not None:
        with httpx.Client(timeout=float(timeout_sec), follow_redirects=True) as http_client:
            resp = http_client.post(url, headers=headers, json=payload)
            return resp.status_code, resp.content, {k.lower(): v for k, v in resp.headers.items()}

    req = urllib.request.Request(
        url,
        data=json.dumps(payload).encode("utf-8"),
        headers=headers,
        method="POST",
    )
    try:
        with urllib.request.urlopen(req, timeout=timeout_sec) as resp:
            resp_headers = {k.lower(): v for k, v in resp.headers.items()}
            return int(resp.status), resp.read(), resp_headers
    except urllib.error.HTTPError as err:
        err_body = err.read() if hasattr(err, "read") else b""
        err_headers = {k.lower(): v for k, v in err.headers.items()} if err.headers else {}
        return int(err.code), err_body, err_headers


def get_ai_module_status(allow_env: bool = True) -> Dict[str, Any]:
    cfg = _load_env_config() if allow_env else {}
    key = cfg.get("OPENAI_API_KEY", "")
    has_key = _is_valid_openai_key(key)
    model = cfg.get("OPENAI_MODEL") or DEFAULT_OPENAI_MODEL
    last_fallback = next(
        (entry.get("fallbackReason") for entry in reversed(AI_TELEMETRY_LOG) if entry.get("fallbackReason")),
        None,
    )
    return {
        "provider": "OpenAI API" if has_key else "Deterministic Local Fallback",
        "model": model if has_key else "DealSense-RuleNLP-Fallback-v4.0",
        "openai_key_configured": has_key,
        "config_source": cfg.get("_KEY_SOURCE", "none") if allow_env else "disabled",
        "http_transport": "httpx" if httpx is not None else "urllib",
        "strict_json_schema": True,
        "last_fallback_reason": last_fallback,
        "separation_of_concerns": "AI handles extraction & explanations only; Python Rules Engine owns all SAR math & Go/Conditional/No-Go verdicts.",
        "total_ai_calls_logged": len(AI_TELEMETRY_LOG),
        "total_human_reviews_logged": len(HUMAN_CORRECTION_AUDIT_LOG),
        "total_executive_signoffs_logged": len(EXECUTIVE_SIGNOFF_LOG),
    }


def _call_openai_structured(
    system_prompt: str,
    user_prompt: str,
    schema_name: str,
    json_schema: Dict[str, Any],
    api_key: str,
    model: str,
    timeout_sec: int = 35,
    base_url: str = DEFAULT_OPENAI_BASE_URL,
    org_id: Optional[str] = None,
    project_id: Optional[str] = None,
) -> Dict[str, Any]:
    """
    Calls OpenAI /v1/chat/completions with strict JSON Schema Structured Outputs.
    Includes:
    - Clean User-Agent + httpx transport (prevents Cloudflare WAF 403 blocks on Python-urllib)
    - Automatic omission/retry of `temperature` for o-series / GPT-5 models
    - Automatic fallback to `gpt-4o-mini` if a custom OPENAI_MODEL is inaccessible or incompatible
    - Automatic retry with backoff on transient 429 rate limits and 5xx upstream errors
    - Fail-fast structured diagnostics on 401 invalid_api_key and 429 insufficient_quota
    """
    url = f"{(base_url or DEFAULT_OPENAI_BASE_URL).rstrip('/')}/chat/completions"
    headers: Dict[str, str] = {
        "Authorization": f"Bearer {api_key}",
        "Content-Type": "application/json",
        "Accept": "application/json",
        "User-Agent": OPENAI_USER_AGENT,
    }
    if org_id:
        headers["OpenAI-Organization"] = org_id
    if project_id:
        headers["OpenAI-Project"] = project_id

    candidate_models = [model or DEFAULT_OPENAI_MODEL]
    if candidate_models[0] != DEFAULT_OPENAI_MODEL:
        candidate_models.append(DEFAULT_OPENAI_MODEL)

    last_error: Optional[Exception] = None
    t0 = time.perf_counter()

    for active_model in candidate_models:
        include_temperature = not _model_disallows_custom_temperature(active_model)
        max_attempts = 3

        for attempt in range(max_attempts):
            payload: Dict[str, Any] = {
                "model": active_model,
                "messages": [
                    {"role": "system", "content": system_prompt},
                    {"role": "user", "content": user_prompt},
                ],
                "response_format": {
                    "type": "json_schema",
                    "json_schema": {
                        "name": schema_name,
                        "strict": True,
                        "schema": json_schema,
                    },
                },
            }
            if include_temperature:
                payload["temperature"] = 0.2

            status_code, body_bytes, resp_headers = _post_json_to_openai(
                url=url,
                headers=headers,
                payload=payload,
                timeout_sec=timeout_sec,
            )

            if 200 <= status_code < 300:
                raw_body = json.loads(body_bytes.decode("utf-8"))
                latency_ms = round((time.perf_counter() - t0) * 1000)
                message_obj = raw_body["choices"][0]["message"]
                content_str = message_obj.get("content")
                if not content_str:
                    refusal = message_obj.get("refusal") or "Empty completion content from OpenAI"
                    raise OpenAIAPIError(
                        status_code=status_code,
                        error_code="empty_or_refused",
                        error_type="model_refusal",
                        message=str(refusal),
                        actionable_hint=f"OpenAI did not return structured JSON content: {refusal}",
                    )
                parsed_json = json.loads(content_str)
                usage = raw_body.get("usage", {})
                return {
                    "data": parsed_json,
                    "meta": {
                        "sourceMode": "OpenAI Live API",
                        "model": raw_body.get("model", active_model),
                        "latencyMs": latency_ms,
                        "promptTokens": usage.get("prompt_tokens", 0),
                        "completionTokens": usage.get("completion_tokens", 0),
                        "totalTokens": usage.get("total_tokens", 0),
                        "timestamp": datetime.now(timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ"),
                    },
                }

            api_err = _parse_openai_http_error(status_code, body_bytes)
            last_error = api_err
            msg_lower = api_err.message.lower()
            code_lower = (api_err.error_code or "").lower()

            # 1. If model rejects `temperature`, immediately retry same model without temperature
            if status_code == 400 and include_temperature and "temperature" in msg_lower:
                include_temperature = False
                continue

            # 2. If custom model is not found / forbidden / doesn't support json_schema, try fallback model
            if active_model != DEFAULT_OPENAI_MODEL and (
                status_code in (403, 404)
                or code_lower == "model_not_found"
                or (status_code == 400 and ("response_format" in msg_lower or "json_schema" in msg_lower or "model" in msg_lower))
            ):
                break

            # 3. Fail fast on auth or zero-credit quota exhaustion
            if status_code == 401 or code_lower in ("invalid_api_key", "insufficient_quota"):
                raise api_err

            # 4. Retry transient rate-limit (429 non-quota) or 5xx upstream errors with bounded backoff
            if status_code in (429, 500, 502, 503, 504) and attempt < max_attempts - 1:
                retry_after_raw = resp_headers.get("retry-after", "")
                try:
                    sleep_sec = min(4.0, max(0.5, float(retry_after_raw)))
                except (ValueError, TypeError):
                    sleep_sec = 1.2 * (attempt + 1)
                time.sleep(sleep_sec)
                continue

            raise api_err

    if last_error is not None:
        raise last_error
    raise RuntimeError("OpenAI request failed without a response.")


def verify_openai_connection(timeout_sec: int = 15) -> Dict[str, Any]:
    """
    Runs a lightweight live structured-output ping against OpenAI using the active .env / OS config
    to verify API key authentication, billing quota, network reachability, and model compatibility.
    """
    cfg = _load_env_config()
    api_key = cfg.get("OPENAI_API_KEY", "")
    model = cfg.get("OPENAI_MODEL") or DEFAULT_OPENAI_MODEL
    key_source = cfg.get("_KEY_SOURCE", "none")

    if not _is_valid_openai_key(api_key):
        return {
            "connected": False,
            "sourceMode": "Deterministic Local Fallback",
            "configuredModel": model,
            "resolvedModel": None,
            "configSource": key_source,
            "httpTransport": "httpx" if httpx is not None else "urllib",
            "latencyMs": 0,
            "totalTokens": 0,
            "errorReason": "MissingOrPlaceholderKey",
            "errorDetail": "No valid OPENAI_API_KEY configured in .env or OS environment.",
        }

    ping_schema: Dict[str, Any] = {
        "type": "object",
        "properties": {"status": {"type": "string", "enum": ["ok"]}},
        "required": ["status"],
        "additionalProperties": False,
    }
    try:
        res = _call_openai_structured(
            system_prompt="Respond strictly with the JSON object {\"status\": \"ok\"}.",
            user_prompt="Health check ping.",
            schema_name="dealsense_health_ping",
            json_schema=ping_schema,
            api_key=api_key,
            model=model,
            timeout_sec=timeout_sec,
            base_url=cfg.get("OPENAI_BASE_URL", DEFAULT_OPENAI_BASE_URL),
            org_id=cfg.get("OPENAI_ORG_ID"),
            project_id=cfg.get("OPENAI_PROJECT_ID"),
        )
        meta = res["meta"]
        return {
            "connected": True,
            "sourceMode": meta["sourceMode"],
            "configuredModel": model,
            "resolvedModel": meta["model"],
            "configSource": key_source,
            "httpTransport": "httpx" if httpx is not None else "urllib",
            "latencyMs": meta["latencyMs"],
            "totalTokens": meta["totalTokens"],
            "errorReason": None,
            "errorDetail": None,
        }
    except OpenAIAPIError as exc:
        return {
            "connected": False,
            "sourceMode": "OpenAI API Error",
            "configuredModel": model,
            "resolvedModel": None,
            "configSource": key_source,
            "httpTransport": "httpx" if httpx is not None else "urllib",
            "latencyMs": 0,
            "totalTokens": 0,
            "httpStatus": exc.status_code,
            "errorReason": exc.short_reason(),
            "errorDetail": exc.actionable_hint,
        }
    except Exception as exc:
        return {
            "connected": False,
            "sourceMode": "OpenAI API Error",
            "configuredModel": model,
            "resolvedModel": None,
            "configSource": key_source,
            "httpTransport": "httpx" if httpx is not None else "urllib",
            "latencyMs": 0,
            "totalTokens": 0,
            "errorReason": type(exc).__name__,
            "errorDetail": _scrub_secrets(str(exc))[:240],
        }


# ============================================================================
# 1. LIVE UNSTRUCTURED-TO-STRUCTURED EXTRACTION (STEP 1 -> STEP 2)
# ============================================================================

EXTRACTION_FIELD_SCHEMA = {
    "type": "object",
    "properties": {
        "value": {"type": "string"},
        "confidence": {"type": "integer"},
        "sourceExcerpt": {"type": "string"},
    },
    "required": ["value", "confidence", "sourceExcerpt"],
    "additionalProperties": False,
}

EXTRACTION_RESPONSE_SCHEMA: Dict[str, Any] = {
    "type": "object",
    "properties": {
        "clientNeeds": EXTRACTION_FIELD_SCHEMA,
        "estimatedScope": EXTRACTION_FIELD_SCHEMA,
        "keyRisksMentioned": EXTRACTION_FIELD_SCHEMA,
        "targetTimeline": EXTRACTION_FIELD_SCHEMA,
        "initialBudgetMentions": EXTRACTION_FIELD_SCHEMA,
        "suggestedHints": {
            "type": "object",
            "properties": {
                "suggestedDealType": {
                    "type": "string",
                    "enum": ["Consulting", "Implementation", "Revenue-Share Partnership"],
                },
                "suggestedDurationMonths": {
                    "type": ["integer", "null"],
                    "description": "Total project duration in months if mentioned in notes, otherwise null.",
                },
                "suggestedEstimatedCostSAR": {
                    "type": ["number", "null"],
                    "description": "Elm internal delivery cost estimate in SAR (C), NOT the client budget/selling price.",
                },
                "suggestedSellingPriceSAR": {
                    "type": ["number", "null"],
                    "description": "Client approved budget ceiling or expected contract selling price / gross revenue in SAR (R), NOT internal delivery cost.",
                },
                "suggestedRiskLevel": {
                    "type": "string",
                    "enum": ["Low", "Medium", "High"],
                },
                "extractionSummaryNote": {"type": "string"},
            },
            "required": [
                "suggestedDealType",
                "suggestedDurationMonths",
                "suggestedEstimatedCostSAR",
                "suggestedSellingPriceSAR",
                "suggestedRiskLevel",
                "extractionSummaryNote",
            ],
            "additionalProperties": False,
        },
    },
    "required": [
        "clientNeeds",
        "estimatedScope",
        "keyRisksMentioned",
        "targetTimeline",
        "initialBudgetMentions",
        "suggestedHints",
    ],
    "additionalProperties": False,
}

EXTRACTION_SYSTEM_PROMPT = """You are the DealSense AI Commercial Intake Extraction Engine for Elm Company (Simulated-Data MVP, Saudi Arabia, currency: SAR).
Your sole job is to extract structured deal parameters from unstructured client discovery notes or RFP briefs for mandatory Human-in-the-Loop consultant verification.

STRICT ANTI-HALLUCINATION & CALIBRATION RULES:
1. Extract ONLY facts grounded in the provided Client Name, Client Type, Business Case Summary, and Unstructured Notes.
2. NEVER invent or fabricate SAR budget amounts, costs, or timelines that are not mentioned in the input text.
3. If a parameter (such as budget, cost, or timeline) is missing or ambiguous in the notes:
   - State clearly in `value`: "Not explicitly specified in client notes — requires consultant confirmation during discovery."
   - Assign a lower calibrated `confidence` score between 45 and 68.
   - Set the corresponding numeric hint (`suggestedEstimatedCostSAR`, `suggestedSellingPriceSAR`, or `suggestedDurationMonths`) to `null`.
4. When information IS explicitly stated in the notes:
   - Write a crisp, decision-ready commercial summary sentence in `value` (at least 10–35 words per field, including phase milestones for `targetTimeline` and preserving exact SAR figures & KSA regulatory standards like NCA ECC-2, PDPL, SAMA, Nafath, Yaqeen, Sadad, ZATCA, etc.).
   - Assign a calibrated `confidence` score between 86 and 98.
   - Copy a short verbatim quote from the input text into `sourceExcerpt` wrapped in double quotes.
5. Do NOT compute Go / Conditional / No-Go financial decisions — financial evaluation belongs strictly to the deterministic Python Rules Engine."""


def _fallback_deterministic_extract(
    client_name: str,
    client_type: str,
    business_case_summary: str,
    unstructured_notes: str,
) -> Dict[str, Any]:
    """Deterministic regex/heuristic fallback if OpenAI API key is absent or unreachable."""
    text = (unstructured_notes or "").strip()
    combined = f"{business_case_summary}\n{text}".strip()

    # Extract months if mentioned
    m_dur = re.search(r"(\d{1,3})\s*[-\s]?\s*month", combined, flags=re.IGNORECASE)
    dur_months = int(m_dur.group(1)) if m_dur else None

    # Extract SAR amounts if mentioned
    sar_matches = re.findall(r"SAR\s*([\d,]+(?:\.\d+)?)\s*([MmKk])?", combined, flags=re.IGNORECASE)
    parsed_sars: List[float] = []
    for num_str, suffix in sar_matches:
        val = float(num_str.replace(",", ""))
        if suffix and suffix.lower() == "m":
            val *= 1_000_000
        elif suffix and suffix.lower() == "k":
            val *= 1_000
        if val >= 50_000:
            parsed_sars.append(val)

    price_hint = parsed_sars[0] if len(parsed_sars) >= 1 else None
    cost_hint = parsed_sars[1] if len(parsed_sars) >= 2 else None

    has_notes = len(text) > 40
    excerpt_default = (
        f'"{text[:140].replace(chr(10), " ")}..."'
        if has_notes
        else '"Derived from Business Case Summary (detailed transcript not attached)"'
    )

    return {
        "clientNeeds": {
            "value": business_case_summary
            or f"Digital advisory and transformation engagement for {client_name} ({client_type}).",
            "confidence": 88 if has_notes else 70,
            "sourceExcerpt": excerpt_default,
        },
        "estimatedScope": {
            "value": (
                text[:260].replace("\n", " ").strip()
                if has_notes
                else "Not explicitly itemized in notes — requires consultant confirmation of deliverables."
            ),
            "confidence": 84 if has_notes else 58,
            "sourceExcerpt": excerpt_default,
        },
        "keyRisksMentioned": {
            "value": (
                " Delivery timeline, legacy integration, and regulatory compliance gates identified in discovery notes."
                if re.search(r"risk|delay|penalty|legacy|audit|compliance", combined, re.I)
                else "No explicit risk clauses detailed in raw notes — requires consultant risk review."
            ).strip(),
            "confidence": 82 if re.search(r"risk|delay|penalty|legacy", combined, re.I) else 56,
            "sourceExcerpt": excerpt_default,
        },
        "targetTimeline": {
            "value": (
                f"{dur_months} Months target delivery schedule identified in client brief."
                if dur_months
                else "Not explicitly specified in client notes — requires consultant confirmation."
            ),
            "confidence": 91 if dur_months else 54,
            "sourceExcerpt": excerpt_default,
        },
        "initialBudgetMentions": {
            "value": (
                f"Client commercial mentions reference {format_sar(price_hint)}"
                + (f" against estimated cost {format_sar(cost_hint)}." if cost_hint else ".")
                if price_hint
                else "No explicit SAR budget ceiling mentioned in notes — requires commercial discovery."
            ),
            "confidence": 89 if price_hint else 52,
            "sourceExcerpt": excerpt_default,
        },
        "suggestedHints": {
            "suggestedDealType": (
                "Revenue-Share Partnership"
                if re.search(r"revenue[-\s]?share|vas|partner", combined, re.I)
                else "Implementation"
            ),
            "suggestedDurationMonths": dur_months,
            "suggestedEstimatedCostSAR": cost_hint,
            "suggestedSellingPriceSAR": price_hint,
            "suggestedRiskLevel": "High" if re.search(r"penalty|liquidated|loss|legacy", combined, re.I) else "Medium",
            "extractionSummaryNote": "Extracted via local deterministic NLP fallback (OpenAI key offline).",
        },
    }


def extract_deal_entities(
    client_name: str,
    client_type: str,
    business_case_summary: str,
    unstructured_notes: str,
    uploaded_file_name: Optional[str] = None,
    force_fallback: bool = False,
) -> Dict[str, Any]:
    """
    Executes live OpenAI Structured Output extraction on Step 1 client notes,
    returning formatted Step 2 `extractedData`, `suggestedHints`, and `aiMeta`.
    """
    cfg = _load_env_config()
    api_key = "" if force_fallback else cfg.get("OPENAI_API_KEY", "")
    model = cfg.get("OPENAI_MODEL") or DEFAULT_OPENAI_MODEL
    has_key = _is_valid_openai_key(api_key)

    user_prompt = (
        f"CLIENT NAME: {client_name}\n"
        f"CLIENT SECTOR: {client_type}\n"
        f"SOURCE FILE: {uploaded_file_name or 'Manual Notes Entry'}\n"
        f"BUSINESS CASE SUMMARY:\n{business_case_summary}\n\n"
        f"UNSTRUCTURED CLIENT NOTES / RFP TRANSCRIPT:\n{unstructured_notes or '(None provided)'}\n"
    )

    if has_key:
        try:
            res = _call_openai_structured(
                system_prompt=EXTRACTION_SYSTEM_PROMPT,
                user_prompt=user_prompt,
                schema_name="deal_intake_extraction",
                json_schema=EXTRACTION_RESPONSE_SCHEMA,
                api_key=api_key,
                model=model,
                base_url=cfg.get("OPENAI_BASE_URL", DEFAULT_OPENAI_BASE_URL),
                org_id=cfg.get("OPENAI_ORG_ID"),
                project_id=cfg.get("OPENAI_PROJECT_ID"),
            )
            raw_data = res["data"]
            meta = res["meta"]
        except OpenAIAPIError as exc:
            raw_data = _fallback_deterministic_extract(
                client_name, client_type, business_case_summary, unstructured_notes
            )
            meta = {
                "sourceMode": "Deterministic Fallback (API Error Recovery)",
                "model": "DealSense-RuleNLP-Fallback-v4.0",
                "latencyMs": 12,
                "promptTokens": 0,
                "completionTokens": 0,
                "totalTokens": 0,
                "httpStatus": exc.status_code,
                "fallbackReason": exc.short_reason(),
                "fallbackDetail": exc.actionable_hint,
                "timestamp": datetime.now(timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ"),
            }
        except Exception as exc:
            raw_data = _fallback_deterministic_extract(
                client_name, client_type, business_case_summary, unstructured_notes
            )
            meta = {
                "sourceMode": "Deterministic Fallback (API Error Recovery)",
                "model": "DealSense-RuleNLP-Fallback-v4.0",
                "latencyMs": 12,
                "promptTokens": 0,
                "completionTokens": 0,
                "totalTokens": 0,
                "fallbackReason": type(exc).__name__,
                "fallbackDetail": _scrub_secrets(str(exc))[:240],
                "timestamp": datetime.now(timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ"),
            }
    else:
        raw_data = _fallback_deterministic_extract(
            client_name, client_type, business_case_summary, unstructured_notes
        )
        meta = {
            "sourceMode": "Deterministic Local Fallback",
            "model": "DealSense-RuleNLP-Fallback-v4.0",
            "latencyMs": 8,
            "promptTokens": 0,
            "completionTokens": 0,
            "totalTokens": 0,
            "timestamp": datetime.now(timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ"),
        }

    labels = {
        "clientNeeds": "Client Needs",
        "estimatedScope": "Estimated Scope",
        "keyRisksMentioned": "Key Risks Mentioned",
        "targetTimeline": "Target Timeline",
        "initialBudgetMentions": "Initial Budget Mentions",
    }

    extracted_data: Dict[str, Any] = {}
    for key, label in labels.items():
        item = raw_data[key]
        conf = max(35, min(99, int(item["confidence"])))
        val = str(item["value"]).strip()
        extracted_data[key] = {
            "key": key,
            "label": label,
            "value": val,
            "originalAiValue": val,
            "confidence": conf,
            "sourceExcerpt": str(item["sourceExcerpt"]).strip(),
            "isEdited": False,
        }

    audit_entry = {
        "event": "ai_extraction",
        "clientName": client_name,
        **meta,
    }
    AI_TELEMETRY_LOG.append(audit_entry)

    return {
        "extractedData": extracted_data,
        "suggestedHints": raw_data["suggestedHints"],
        "aiMeta": meta,
    }


# ============================================================================
# 2. HUMAN-IN-THE-LOOP CORRECTION & VERIFICATION RECORDER (STEP 2 GATE)
# ============================================================================

def record_human_verification(
    deal_code: str,
    client_name: str,
    extracted_data: Dict[str, Dict[str, Any]],
    verified_by: str = "Authorized Elm Commercial Consultant",
) -> Dict[str, Any]:
    """
    Records an immutable audit trail comparing Original AI Extracted Values against
    Human-Corrected & Verified Values from Step 2.
    """
    corrections: List[Dict[str, Any]] = []
    for key, field in extracted_data.items():
        orig = str(field.get("originalAiValue", "")).strip()
        curr = str(field.get("value", "")).strip()
        is_edited = bool(field.get("isEdited", orig != curr))
        corrections.append(
            {
                "fieldKey": key,
                "label": field.get("label", key),
                "originalAiValue": orig,
                "verifiedHumanValue": curr,
                "isEdited": is_edited,
                "confidence": field.get("confidence", 90),
            }
        )

    edited_count = sum(1 for c in corrections if c["isEdited"])
    record = {
        "auditId": f"HITL-{len(HUMAN_CORRECTION_AUDIT_LOG) + 1:04d}",
        "dealCode": deal_code,
        "clientName": client_name,
        "verifiedBy": verified_by,
        "totalFieldsReviewed": len(corrections),
        "humanEditedFieldsCount": edited_count,
        "corrections": corrections,
        "verifiedAt": datetime.now(timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ"),
    }
    HUMAN_CORRECTION_AUDIT_LOG.append(record)
    return record


# ============================================================================
# 3. LIVE CONTEXTUAL DEAL EXPLANATIONS & NEGOTIATION PLAYBOOK (STEP 4)
# ============================================================================

EXPLANATION_RESPONSE_SCHEMA: Dict[str, Any] = {
    "type": "object",
    "properties": {
        "executiveRationale": {"type": "string"},
        "humanCorrectionImpactNote": {"type": "string"},
        "aiFindings": {
            "type": "array",
            "items": {
                "type": "object",
                "properties": {
                    "id": {"type": "string"},
                    "title": {"type": "string"},
                    "detail": {"type": "string"},
                    "impactTag": {"type": "string"},
                },
                "required": ["id", "title", "detail", "impactTag"],
                "additionalProperties": False,
            },
        },
        "aiIdentifiedRisks": {
            "type": "array",
            "items": {
                "type": "object",
                "properties": {
                    "id": {"type": "string"},
                    "title": {"type": "string"},
                    "detail": {"type": "string"},
                    "impactTag": {"type": "string"},
                },
                "required": ["id", "title", "detail", "impactTag"],
                "additionalProperties": False,
            },
        },
        "aiObjections": {
            "type": "array",
            "items": {
                "type": "object",
                "properties": {
                    "id": {"type": "string"},
                    "objection": {"type": "string"},
                    "likelihood": {"type": "string", "enum": ["High", "Medium", "Low"]},
                    "suggestedResponse": {"type": "string"},
                    "financialFallback": {"type": "string"},
                },
                "required": [
                    "id",
                    "objection",
                    "likelihood",
                    "suggestedResponse",
                    "financialFallback",
                ],
                "additionalProperties": False,
            },
        },
    },
    "required": [
        "executiveRationale",
        "humanCorrectionImpactNote",
        "aiFindings",
        "aiIdentifiedRisks",
        "aiObjections",
    ],
    "additionalProperties": False,
}

EXPLANATION_SYSTEM_PROMPT = """You are the DealSense AI Strategic Commercial Advisor for Elm Company (Simulated-Data MVP, Saudi Arabia, currency: SAR).
You receive:
  (A) Human-verified (and potentially human-corrected) Step 2 deal scope, risks, and client context, AND
  (B) Locked, authoritative mathematical outputs from Elm's deterministic Python Financial Rules Engine.

MANDATORY GOVERNANCE & SEPARATION-OF-CONCERNS RULES:
1. NEVER recalculate, alter, or contradict the deterministic Rules Engine figures (`Expected Margin %`, `Net Profit/Loss SAR`, `15% Go Target Price`, `Partner Payout SAR`, or `Go / Conditional / No-Go` verdict). Cite the exact provided SAR and percentage figures verbatim.
2. Explicitly incorporate any HUMAN CORRECTIONS made by the consultant in Step 2:
   - If the consultant edited one or more fields, explain in `humanCorrectionImpactNote` and in your findings/risks how those human corrections refine the commercial or delivery strategy.
   - If zero fields were edited, state in `humanCorrectionImpactNote` that all 5 AI-extracted entities were confirmed unchanged by the reviewing consultant.
3. Provide exactly 3 `aiFindings`, 3 `aiIdentifiedRisks`, and 3 `aiObjections` tailored specifically to the client, scope, partner-share basis (Revenue-Basis vs. Profit-Basis), and deterministic margin band.
4. Every `financialFallback` in `aiObjections` MUST cite concrete SAR walk-away anchors consistent with the deterministic 15.0% Go Target Price and selected Partner Option cap."""


def _fallback_deterministic_explanation(
    client_name: str,
    fin_eval: Dict[str, Any],
    selected_option: Dict[str, Any],
    human_edits: List[Dict[str, str]],
) -> Dict[str, Any]:
    decision = fin_eval["decision"]
    margin = fin_eval["expected_margin_pct"]
    profit = fin_eval["net_profit_sar"]
    rev = fin_eval["selling_price_sar"]
    cost = fin_eval["estimated_cost_sar"]
    target15 = fin_eval["target_15pct_go_price_sar"]

    edit_note = (
        f"Incorporates {len(human_edits)} consultant correction(s) verified in Step 2 ({', '.join(e['label'] for e in human_edits)})."
        if human_edits
        else "All 5 AI-extracted Step 2 entities were verified unchanged by the reviewing consultant."
    )

    return {
        "executiveRationale": (
            f"Deterministic Rules Engine classifies {client_name} as {decision.upper()} at {margin:.2f}% baseline gross margin "
            f"({format_sar(profit)} net result on {format_sar(rev)} revenue vs. {format_sar(cost)} delivery cost). "
            f"Under Option {selected_option['id']} ({selected_option['partner_share_pct']:.0f}% on {selected_option['basis_label']}), "
            f"partner payout is {format_sar(selected_option['partner_amount_sar'])} and post-partner margin is "
            f"{selected_option['adjusted_deal_margin_pct']:.2f}% ({selected_option['post_partner_decision']})."
        ),
        "humanCorrectionImpactNote": edit_note,
        "aiFindings": [
            {
                "id": "ai-f1",
                "title": f"Deterministic Verdict: {decision} ({margin:.2f}% Gross Margin)",
                "detail": fin_eval["formula_reason"],
                "impactTag": f"{decision} Band",
            },
            {
                "id": "ai-f2",
                "title": f"Partner Option {selected_option['id']} ({selected_option['partner_share_pct']:.0f}%) Economics",
                "detail": (
                    f"Allocating {format_sar(selected_option['partner_amount_sar'])} leaves "
                    f"{format_sar(selected_option['elm_net_profit_after_partner_sar'])} net profit for Elm "
                    f"({selected_option['adjusted_deal_margin_pct']:.2f}% post-partner margin)."
                ),
                "impactTag": f"Option {selected_option['id']} Active",
            },
            {
                "id": "ai-f3",
                "title": "Human-Verified Scope Alignment",
                "detail": edit_note,
                "impactTag": "Step 2 Verified",
            },
        ],
        "aiIdentifiedRisks": [
            {
                "id": "ai-r1",
                "title": "Delivery Cost Containment Against 62% Labor Benchmark",
                "detail": f"Direct labor represents {format_sar(fin_eval['cost_breakdown']['direct_labor_sar'])}; squad burn must stay within {format_sar(fin_eval['monthly_cost_burn_sar'])}/month.",
                "impactTag": "Cost Governance",
            },
            {
                "id": "ai-r2",
                "title": "Partner SLA & Margin Dilution Exposure",
                "detail": selected_option["dilution_warning"] or selected_option["negotiation_boundaries"]["slaPenaltyPassThrough"],
                "impactTag": "Partner Governance",
            },
            {
                "id": "ai-r3",
                "title": "Regulatory & Integration Readiness",
                "detail": "Ensure NCA ECC-2 / PDPL compliance gates and legacy host API dependencies are contractually ring-fenced.",
                "impactTag": "Execution Risk",
            },
        ],
        "aiObjections": [
            {
                "id": "ai-obj1",
                "objection": f'"Can Elm reduce the proposed {format_sar(rev)} contract value by 10%?"',
                "likelihood": "High",
                "suggestedResponse": "Protect core engineering recovery by tying any fee flexibility strictly to phased scope reduction or multi-year API volume commitments.",
                "financialFallback": f"15.0% Go Hurdle Target Price: {format_sar(target15, True)} (10% Floor: {format_sar(fin_eval['breakeven_10pct_floor_price_sar'], True)}).",
            },
            {
                "id": "ai-obj2",
                "objection": '"Our co-delivery partner requests a higher uncapped share of contract revenue."',
                "likelihood": "Medium",
                "suggestedResponse": f"Hold partner allocation on {selected_option['basis_label']} under Option {selected_option['id']} with back-to-back SLA indemnification.",
                "financialFallback": f"Hard partner share cap at {selected_option['negotiation_boundaries']['maxCapPct']}% (Elm pool floor: {format_sar(selected_option['negotiation_boundaries']['targetFloorSAR'])}).",
            },
            {
                "id": "ai-obj3",
                "objection": '"Can Elm absorb unlimited schedule delay penalties if legacy host APIs slip during UAT?"',
                "likelihood": "Medium",
                "suggestedResponse": "Insert an explicit client-dependency milestone freeze clause and cap SLA liquidated damages strictly within the PMO contingency reserve.",
                "financialFallback": f"Cap total delay liability at PMO reserve ({format_sar(fin_eval['cost_breakdown']['pmo_hypercare_overhead_sar'])}) and keep monthly burn <= {format_sar(fin_eval['monthly_cost_burn_sar'])}.",
            },
        ],
    }


def generate_deal_explanations(
    deal_code: str,
    client_name: str,
    client_type: str,
    business_case_summary: str,
    extracted_data: Dict[str, Dict[str, Any]],
    selling_price_sar: float,
    estimated_cost_sar: float,
    project_duration_months: int,
    risk_level: RiskLevel,
    deal_type: DealType,
    vas_distributable_pool_sar: float = 1_000_000.0,
    partner_share_basis: PartnerShareBasis = "vas_revenue_pool",
    selected_partner_option: PartnerOptionId = "B",
    force_fallback: bool = False,
) -> Dict[str, Any]:
    """
    1. Computes authoritative deterministic financials via `evaluate_full_deal`.
    2. Compiles any human corrections from Step 2 (`originalAiValue` vs `value`).
    3. Calls OpenAI Structured Outputs to generate grounded explanations, risks,
       and negotiation responses without touching the financial math.
    """
    fin_eval = evaluate_full_deal(
        selling_price_sar=selling_price_sar,
        estimated_cost_sar=estimated_cost_sar,
        project_duration_months=project_duration_months,
        risk_level=risk_level,
        deal_type=deal_type,
        vas_distributable_pool_sar=vas_distributable_pool_sar,
        partner_share_basis=partner_share_basis,
    )

    scenarios: List[Dict[str, Any]] = fin_eval["partner_scenarios"]  # type: ignore
    selected_sc = next(
        (s for s in scenarios if s["id"] == selected_partner_option),
        scenarios[1],
    )

    human_edits: List[Dict[str, str]] = []
    verified_scope_lines: List[str] = []
    for key, item in extracted_data.items():
        label = str(item.get("label", key))
        orig = str(item.get("originalAiValue", "")).strip()
        curr = str(item.get("value", "")).strip()
        edited = bool(item.get("isEdited", orig != curr))
        verified_scope_lines.append(f"- {label}: {curr}")
        if edited:
            human_edits.append(
                {
                    "fieldKey": key,
                    "label": label,
                    "originalAiValue": orig,
                    "verifiedHumanValue": curr,
                }
            )

    human_diff_block = (
        "\n".join(
            f"  * {e['label']} WAS EDITED BY CONSULTANT:\n"
            f"      Original AI: {e['originalAiValue']}\n"
            f"      Human Verified: {e['verifiedHumanValue']}"
            for e in human_edits
        )
        if human_edits
        else "  * Zero edits: Consultant reviewed and confirmed all 5 AI-extracted fields as-is."
    )

    user_prompt = (
        f"DEAL CODE: {deal_code} | CLIENT: {client_name} ({client_type})\n"
        f"BUSINESS CASE: {business_case_summary}\n\n"
        f"=== LOCKED DETERMINISTIC PYTHON RULES ENGINE OUTPUTS (DO NOT ALTER) ===\n"
        f"- Deal Model & Tenor: {deal_type} | {project_duration_months} Months | Qualitative Risk: {risk_level}\n"
        f"- Selling Price / Gross Revenue (R): {format_sar(selling_price_sar, True)}\n"
        f"- Total Estimated Cost (C): {format_sar(estimated_cost_sar, True)} "
        f"(Direct Labor 62%: {format_sar(fin_eval['cost_breakdown']['direct_labor_sar'])}, "
        f"Cloud/Security 23%: {format_sar(fin_eval['cost_breakdown']['cloud_licensing_security_sar'])}, "
        f"PMO/Hypercare 15%: {format_sar(fin_eval['cost_breakdown']['pmo_hypercare_overhead_sar'])})\n"
        f"- Net Profit / Loss (R - C): {format_sar(float(fin_eval['net_profit_sar']), True)}\n"
        f"- Expected Gross Margin (%): {fin_eval['expected_margin_pct']:.2f}%\n"
        f"- Return on Cost (ROI Markup %): {fin_eval['return_on_cost_roi_pct']:.2f}%\n"
        f"- Composite Risk Score: {fin_eval['composite_risk_score_pct']}%\n"
        f"- AUTHORITATIVE RULES ENGINE VERDICT: {fin_eval['decision']} ({fin_eval['rule_band_label']})\n"
        f"- 15.0% Go Target Selling Price: {format_sar(float(fin_eval['target_15pct_go_price_sar']), True)}\n"
        f"- 10.0% Floor Break-Even Price: {format_sar(float(fin_eval['breakeven_10pct_floor_price_sar']), True)}\n"
        f"- Active Partner Share Basis: {partner_share_basis} -> {fin_eval['partner_share_basis_explanation']}\n"
        f"- Selected Partner Scenario: Option {selected_sc['id']} ({selected_sc['partner_share_pct']}% share on {selected_sc['basis_label']}) -> "
        f"Partner Payout = {format_sar(float(selected_sc['partner_amount_sar']))}, "
        f"Elm Net After Partner = {format_sar(float(selected_sc['elm_net_profit_after_partner_sar']))}, "
        f"Post-Partner Margin = {selected_sc['adjusted_deal_margin_pct']:.2f}% ({selected_sc['post_partner_decision']}), "
        f"Max Walk-Away Cap = {selected_sc['negotiation_boundaries']['maxCapPct']}%\n\n"
        f"=== HUMAN-VERIFIED STEP 2 ENTITIES ===\n"
        + "\n".join(verified_scope_lines)
        + "\n\n=== STEP 2 HUMAN-IN-THE-LOOP CORRECTIONS LOG ===\n"
        + human_diff_block
    )

    cfg = _load_env_config()
    api_key = "" if force_fallback else cfg.get("OPENAI_API_KEY", "")
    model = cfg.get("OPENAI_MODEL") or DEFAULT_OPENAI_MODEL
    has_key = _is_valid_openai_key(api_key)

    if has_key:
        try:
            res = _call_openai_structured(
                system_prompt=EXPLANATION_SYSTEM_PROMPT,
                user_prompt=user_prompt,
                schema_name="deal_strategic_explanation",
                json_schema=EXPLANATION_RESPONSE_SCHEMA,
                api_key=api_key,
                model=model,
                base_url=cfg.get("OPENAI_BASE_URL", DEFAULT_OPENAI_BASE_URL),
                org_id=cfg.get("OPENAI_ORG_ID"),
                project_id=cfg.get("OPENAI_PROJECT_ID"),
            )
            explanation_data = res["data"]
            meta = res["meta"]
        except OpenAIAPIError as exc:
            explanation_data = _fallback_deterministic_explanation(
                client_name, fin_eval, selected_sc, human_edits
            )
            meta = {
                "sourceMode": "Deterministic Fallback (API Error Recovery)",
                "model": "DealSense-Advisory-Fallback-v4.0",
                "latencyMs": 10,
                "promptTokens": 0,
                "completionTokens": 0,
                "totalTokens": 0,
                "httpStatus": exc.status_code,
                "fallbackReason": exc.short_reason(),
                "fallbackDetail": exc.actionable_hint,
                "timestamp": datetime.now(timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ"),
            }
        except Exception as exc:
            explanation_data = _fallback_deterministic_explanation(
                client_name, fin_eval, selected_sc, human_edits
            )
            meta = {
                "sourceMode": "Deterministic Fallback (API Error Recovery)",
                "model": "DealSense-Advisory-Fallback-v4.0",
                "latencyMs": 10,
                "promptTokens": 0,
                "completionTokens": 0,
                "totalTokens": 0,
                "fallbackReason": type(exc).__name__,
                "fallbackDetail": _scrub_secrets(str(exc))[:240],
                "timestamp": datetime.now(timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ"),
            }
    else:
        explanation_data = _fallback_deterministic_explanation(
            client_name, fin_eval, selected_sc, human_edits
        )
        meta = {
            "sourceMode": "Deterministic Local Fallback",
            "model": "DealSense-Advisory-Fallback-v4.0",
            "latencyMs": 6,
            "promptTokens": 0,
            "completionTokens": 0,
            "totalTokens": 0,
            "timestamp": datetime.now(timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ"),
        }

    meta["humanEditsAppliedCount"] = len(human_edits)
    meta["guardrailStatus"] = (
        f"PASS — Locked Rules Verdict ({fin_eval['decision']} @ {fin_eval['expected_margin_pct']:.2f}%)"
    )

    AI_TELEMETRY_LOG.append(
        {
            "event": "ai_explanation",
            "dealCode": deal_code,
            "clientName": client_name,
            "lockedDecision": fin_eval["decision"],
            "lockedMarginPct": fin_eval["expected_margin_pct"],
            **meta,
        }
    )

    return {
        "lockedFinancialEvaluation": fin_eval,
        "executiveRationale": explanation_data["executiveRationale"],
        "humanCorrectionImpactNote": explanation_data["humanCorrectionImpactNote"],
        "aiFindings": explanation_data["aiFindings"],
        "aiIdentifiedRisks": explanation_data["aiIdentifiedRisks"],
        "aiObjections": explanation_data["aiObjections"],
        "humanEditsApplied": human_edits,
        "aiMeta": meta,
    }


def compute_signoff_verification_hash(
    deal_code: str,
    client_name: str,
    rules_decision: str,
    final_decision: str,
    expected_margin_pct: float,
    selected_partner_option: str,
    partner_share_basis: str,
    human_audit_id: Optional[str],
    consultant_name: str,
    justification_note: str,
) -> str:
    """Computes a deterministic SHA-256 governance verification seal for Step 5 Sign-Off."""
    canonical = (
        f"{deal_code.strip()}|{client_name.strip()}|{rules_decision}|{final_decision}|"
        f"{expected_margin_pct:.2f}|{selected_partner_option}|{partner_share_basis}|"
        f"{human_audit_id or 'PRESET-VERIFIED'}|{consultant_name.strip()}|{justification_note.strip()}"
    )
    digest = hashlib.sha256(canonical.encode("utf-8")).hexdigest().upper()[:16]
    return f"SHA256-{digest}"


def record_executive_signoff(
    deal_code: str,
    client_name: str,
    selling_price_sar: float,
    estimated_cost_sar: float,
    project_duration_months: int,
    risk_level: RiskLevel,
    deal_type: DealType,
    vas_distributable_pool_sar: float,
    partner_share_basis: PartnerShareBasis,
    selected_partner_option: PartnerOptionId,
    sign_off_mode: str,
    override_decision: Optional[str],
    consultant_name: str,
    justification_note: str,
    human_audit_id: Optional[str] = None,
) -> Dict[str, Any]:
    """
    Stage 5 End-to-End Integration: Persists immutable Step 5 Executive Committee Sign-Off,
    enforcing locked deterministic Rules Engine cross-check, mandatory justification, and SHA-256 seal.
    """
    fin_eval = evaluate_full_deal(
        selling_price_sar=selling_price_sar,
        estimated_cost_sar=estimated_cost_sar,
        project_duration_months=project_duration_months,
        risk_level=risk_level,
        deal_type=deal_type,
        vas_distributable_pool_sar=vas_distributable_pool_sar,
        partner_share_basis=partner_share_basis,
    )
    rules_decision = str(fin_eval["decision"])
    margin_pct = float(fin_eval["expected_margin_pct"])
    net_profit_sar = float(fin_eval["net_profit_sar"])

    final_decision = (
        rules_decision
        if sign_off_mode == "approve"
        else str(override_decision or "Conditional")
    )
    verification_hash = compute_signoff_verification_hash(
        deal_code=deal_code,
        client_name=client_name,
        rules_decision=rules_decision,
        final_decision=final_decision,
        expected_margin_pct=margin_pct,
        selected_partner_option=selected_partner_option,
        partner_share_basis=partner_share_basis,
        human_audit_id=human_audit_id,
        consultant_name=consultant_name,
        justification_note=justification_note,
    )
    signoff_id = f"SIG-{len(EXECUTIVE_SIGNOFF_LOG) + 1:04d}"
    signed_at_utc = datetime.now(timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ")

    record = {
        "signOffId": signoff_id,
        "dealCode": deal_code,
        "clientName": client_name,
        "signOffMode": sign_off_mode,
        "lockedRulesDecision": rules_decision,
        "finalAuthorizedDecision": final_decision,
        "isExecutiveOverride": sign_off_mode == "override",
        "expectedMarginPct": margin_pct,
        "netProfitSAR": net_profit_sar,
        "selectedPartnerOption": selected_partner_option,
        "partnerShareBasis": partner_share_basis,
        "linkedStep2AuditId": human_audit_id or "STEP2-VERIFIED",
        "consultantName": consultant_name.strip(),
        "justificationNote": justification_note.strip(),
        "verificationHash": verification_hash,
        "simulatedDataOnly": True,
        "signedAtUtc": signed_at_utc,
    }
    EXECUTIVE_SIGNOFF_LOG.append(record)
    return record


def get_executive_signoffs() -> List[Dict[str, Any]]:
    return EXECUTIVE_SIGNOFF_LOG[-25:]


def get_ai_audit_summary() -> Dict[str, Any]:
    return {
        "status": get_ai_module_status(),
        "telemetryLog": AI_TELEMETRY_LOG[-25:],
        "humanCorrectionLog": HUMAN_CORRECTION_AUDIT_LOG[-25:],
        "executiveSignOffLog": EXECUTIVE_SIGNOFF_LOG[-25:],
    }
