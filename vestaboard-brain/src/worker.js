// ==========================================
// VESTABOARD BRAIN — v1
//
// Sources submit events. The Brain decides what
// owns the board. It does not scrape, poll, or
// know about any specific integration.
//
// Routes (public worker):
//   POST /events        submit a normalised event
//   GET  /status         current board owner + queue summary
//   GET  /preview         render the current display as text (no physical write)
//   GET  /diagnostics    recent accepted/rejected/queued/expired log
//
// State lives in a single Durable Object instance
// ("singleton") so arbitration is strictly ordered —
// no two requests can race to decide what's on the board.
// ==========================================

const MAX_LOG_ENTRIES = 50;
const MAX_QUEUE_ENTRIES = 20;
const DEFAULT_MIN_DISPLAY_SECONDS = 8;

export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    if (url.pathname === "/") {
      return textResponse(
        [
          "Vestaboard Brain v1 is running.",
          "",
          "POST /events",
          "GET  /status",
          "GET  /preview",
          "GET  /diagnostics"
        ].join("\n")
      );
    }

    const routes = {
      "/events": "/submit",
      "/status": "/status",
      "/preview": "/preview",
      "/diagnostics": "/diagnostics"
    };

    const doPath = routes[url.pathname];

    if (!doPath) {
      return textResponse("Not found", 404);
    }

    if (doPath === "/submit" && request.method !== "POST") {
      return jsonResponse({ ok: false, error: "Use POST for /events" }, 405);
    }

    const id = env.BRAIN.idFromName("singleton");
    const stub = env.BRAIN.get(id);

    const forwarded = new Request(
      new URL(doPath, "https://brain.internal"),
      request
    );

    const doResponse = await stub.fetch(forwarded);

    if (doPath === "/submit" && env.VESTABOARD_TOKEN) {
      const submitResult = await doResponse.clone().json().catch(() => null);

      if (submitResult && submitResult.accepted && submitResult.willDisplay) {
        await writeCurrentDisplay(stub, env);
      }
    }

    return doResponse;
  }
};

// ==========================================
// WRITE-THROUGH TO PHYSICAL VESTABOARD
//
// Only runs once VESTABOARD_TOKEN is configured, and only when
// the submit that just happened actually became the current
// display (per willDisplay in its own response) — never fires
// off unrelated /status or /preview calls.
// ==========================================

async function writeCurrentDisplay(stub, env) {
  try {
    const statusResponse = await stub.fetch(
      new Request("https://brain.internal/status")
    );

    const status = await statusResponse.json();

    if (!status.current) {
      return;
    }

    const board = boardFromLines(status.current.payload.lines || []);

    await setCurtainTransition(env.VESTABOARD_TOKEN);
    await sendToVestaboard(board, env.VESTABOARD_TOKEN);

  } catch (error) {
    console.error("Brain write-through failed:", error);
  }
}

// ==========================================
// DURABLE OBJECT — single authority over board state
// ==========================================

export class BrainState {
  constructor(state, env) {
    this.state = state;
    this.env = env;
    this.ready = this.state.blockConcurrencyWhile(async () => {
      const stored = await this.state.storage.get("brain");

      this.data = stored || {
        current: null,
        currentSince: null,
        queue: [],
        dedupe: {},
        log: []
      };
    });
  }

  async fetch(request) {
    await this.ready;

    const url = new URL(request.url);

    this.sweepExpired();

    if (url.pathname === "/submit" && request.method === "POST") {
      return this.handleSubmit(request);
    }

    if (url.pathname === "/status") {
      return this.handleStatus();
    }

    if (url.pathname === "/preview") {
      return this.handlePreview();
    }

    if (url.pathname === "/diagnostics") {
      return this.handleDiagnostics();
    }

    return jsonResponse({ ok: false, error: "Unknown internal route" }, 404);
  }

  // ----------------------------------------
  // SUBMIT
  // ----------------------------------------

  async handleSubmit(request) {
    let body;

    try {
      body = await request.json();
    } catch {
      return jsonResponse({ ok: false, error: "Invalid JSON body" }, 400);
    }

    const validation = validateEvent(body);

    if (!validation.ok) {
      this.recordLog("rejected", body, validation.error);
      await this.persist();
      return jsonResponse({ ok: false, accepted: false, reason: validation.error }, 400);
    }

    const event = validation.event;
    const now = Date.now();

    if (new Date(event.expiresAt).getTime() <= now) {
      this.recordLog("rejected", event, "already expired");
      await this.persist();
      return jsonResponse({ ok: false, accepted: false, reason: "already expired" });
    }

    if (event.dedupeKey) {
      const lastSeen = this.data.dedupe[event.dedupeKey];

      if (lastSeen && lastSeen.expiresAt > now) {
        this.recordLog("deduplicated", event, `duplicate of dedupeKey "${event.dedupeKey}"`);
        await this.persist();
        return jsonResponse({
          ok: true,
          accepted: false,
          reason: "duplicate — suppressed",
          currentOwner: this.data.current ? this.data.current.source : null
        });
      }
    }

    const current = this.data.current;
    const canDisplayNow = this.canDisplay(event, current, now);

    if (canDisplayNow) {
      if (current) {
        this.enqueue(current);
      }

      this.data.current = event;
      this.data.currentSince = now;
      this.recordLog("displayed", event, "became current display");

    } else {
      this.enqueue(event);
      this.recordLog("queued", event, current
        ? `priority ${event.priority} did not beat current priority ${current.priority}`
        : "queued");
    }

    if (event.dedupeKey) {
      this.data.dedupe[event.dedupeKey] = { expiresAt: new Date(event.expiresAt).getTime() };
    }

    await this.persist();

    return jsonResponse({
      ok: true,
      accepted: true,
      willDisplay: canDisplayNow,
      currentOwner: this.data.current.source
    });
  }

  canDisplay(event, current, now) {
    if (!current) {
      return true;
    }

    if (new Date(current.expiresAt).getTime() <= now) {
      return true;
    }

    if (event.priority <= current.priority) {
      return false;
    }

    if (current.interruptible === false) {
      return false;
    }

    const minDisplayMs = (current.minDisplaySeconds ?? DEFAULT_MIN_DISPLAY_SECONDS) * 1000;
    const elapsed = now - this.data.currentSince;

    if (elapsed < minDisplayMs) {
      return false;
    }

    return true;
  }

  enqueue(event) {
    this.data.queue.push(event);

    this.data.queue.sort((a, b) => b.priority - a.priority);

    if (this.data.queue.length > MAX_QUEUE_ENTRIES) {
      this.data.queue = this.data.queue.slice(0, MAX_QUEUE_ENTRIES);
    }
  }

  sweepExpired() {
    const now = Date.now();
    let changed = false;

    if (this.data.current && new Date(this.data.current.expiresAt).getTime() <= now) {
      this.recordLog("expired", this.data.current, "current display expired");
      this.data.current = null;
      this.data.currentSince = null;
      changed = true;
    }

    const before = this.data.queue.length;

    this.data.queue = this.data.queue.filter(event => {
      const alive = new Date(event.expiresAt).getTime() > now;

      if (!alive) {
        this.recordLog("expired", event, "expired while queued");
      }

      return alive;
    });

    if (this.data.queue.length !== before) {
      changed = true;
    }

    if (!this.data.current && this.data.queue.length) {
      this.data.current = this.data.queue.shift();
      this.data.currentSince = now;
      this.recordLog("displayed", this.data.current, "promoted from queue");
      changed = true;
    }

    for (const key of Object.keys(this.data.dedupe)) {
      if (this.data.dedupe[key].expiresAt <= now) {
        delete this.data.dedupe[key];
      }
    }

    this._changed = changed;
  }

  // ----------------------------------------
  // STATUS
  // ----------------------------------------

  async handleStatus() {
    if (this._changed) {
      await this.persist();
    }

    const current = this.data.current;

    return jsonResponse({
      ok: true,
      current: current
        ? {
            source: current.source,
            type: current.type,
            priority: current.priority,
            since: new Date(this.data.currentSince).toISOString(),
            expiresAt: current.expiresAt,
            interruptible: current.interruptible,
            payload: current.payload
          }
        : null,
      queue: this.data.queue.map(event => ({
        source: event.source,
        type: event.type,
        priority: event.priority,
        expiresAt: event.expiresAt
      }))
    });
  }

  // ----------------------------------------
  // PREVIEW — render as text, no physical write
  // ----------------------------------------

  async handlePreview() {
    if (this._changed) {
      await this.persist();
    }

    if (!this.data.current) {
      return textResponse("VESTABOARD BRAIN\n\nNothing currently owns the board.");
    }

    const lines = this.data.current.payload.lines || [];
    const grid = boardFromLines(lines);

    const rendered = grid
      .map(row => row.map(code => codeToPreviewChar(code)).join(""))
      .join("\n");

    return textResponse(
      [
        `SOURCE: ${this.data.current.source} / ${this.data.current.type}`,
        `PRIORITY: ${this.data.current.priority}`,
        "",
        rendered
      ].join("\n")
    );
  }

  // ----------------------------------------
  // DIAGNOSTICS
  // ----------------------------------------

  async handleDiagnostics() {
    if (this._changed) {
      await this.persist();
    }

    return jsonResponse({
      ok: true,
      current: this.data.current
        ? { source: this.data.current.source, type: this.data.current.type, priority: this.data.current.priority }
        : null,
      queueDepth: this.data.queue.length,
      log: this.data.log
    });
  }

  // ----------------------------------------
  // LOG + PERSIST
  // ----------------------------------------

  recordLog(outcome, event, reason) {
    this.data.log.unshift({
      at: new Date().toISOString(),
      outcome,
      source: event?.source ?? null,
      type: event?.type ?? null,
      priority: event?.priority ?? null,
      reason
    });

    if (this.data.log.length > MAX_LOG_ENTRIES) {
      this.data.log = this.data.log.slice(0, MAX_LOG_ENTRIES);
    }
  }

  async persist() {
    await this.state.storage.put("brain", this.data);
  }
}

// ==========================================
// EVENT VALIDATION
// ==========================================

function validateEvent(body) {
  if (!body || typeof body !== "object") {
    return { ok: false, error: "Body must be a JSON object" };
  }

  if (typeof body.source !== "string" || !body.source) {
    return { ok: false, error: "\"source\" is required" };
  }

  if (typeof body.type !== "string" || !body.type) {
    return { ok: false, error: "\"type\" is required" };
  }

  if (typeof body.priority !== "number" || Number.isNaN(body.priority)) {
    return { ok: false, error: "\"priority\" must be a number" };
  }

  if (typeof body.expiresAt !== "string" || Number.isNaN(new Date(body.expiresAt).getTime())) {
    return { ok: false, error: "\"expiresAt\" must be an ISO 8601 timestamp" };
  }

  if (!body.payload || !Array.isArray(body.payload.lines)) {
    return { ok: false, error: "\"payload.lines\" must be an array of strings" };
  }

  if (body.payload.lines.some(line => typeof line !== "string")) {
    return { ok: false, error: "\"payload.lines\" must all be strings" };
  }

  return {
    ok: true,
    event: {
      source: body.source,
      type: body.type,
      priority: body.priority,
      createdAt: body.createdAt || new Date().toISOString(),
      expiresAt: body.expiresAt,
      interruptible: body.interruptible !== false,
      minDisplaySeconds: typeof body.minDisplaySeconds === "number" ? body.minDisplaySeconds : undefined,
      dedupeKey: typeof body.dedupeKey === "string" ? body.dedupeKey : undefined,
      payload: { lines: body.payload.lines.slice(0, 6) }
    }
  };
}

// ==========================================
// PRESENTATION — shared Vestaboard rendering helpers
// ==========================================

function boardFromLines(lines) {
  const board = Array.from({ length: 6 }, () => Array(22).fill(0));

  lines.slice(0, 6).forEach((line, rowIndex) => {
    placeCentered(board[rowIndex], line);
  });

  return board;
}

function placeCentered(row, text) {
  const cleaned = String(text || "").toUpperCase().slice(0, 22);
  const codes = [...cleaned].map(characterCode);
  const start = Math.max(0, Math.floor((22 - codes.length) / 2));

  for (let i = 0; i < codes.length && start + i < 22; i++) {
    row[start + i] = codes[i];
  }
}

function characterCode(char) {
  if (char === " ") return 0;

  if (char >= "A" && char <= "Z") {
    return char.charCodeAt(0) - 64;
  }

  const numbers = { "1": 27, "2": 28, "3": 29, "4": 30, "5": 31, "6": 32, "7": 33, "8": 34, "9": 35, "0": 36 };

  if (numbers[char]) return numbers[char];

  const punctuation = { "!": 37, "-": 44, "&": 47, ":": 50, "'": 52, ",": 55, ".": 56, "/": 59, "?": 60 };

  return punctuation[char] || 0;
}

function codeToPreviewChar(code) {
  if (code === 0) return " ";
  if (code >= 1 && code <= 26) return String.fromCharCode(64 + code);

  const numbers = { 27: "1", 28: "2", 29: "3", 30: "4", 31: "5", 32: "6", 33: "7", 34: "8", 35: "9", 36: "0" };

  if (numbers[code]) return numbers[code];

  return "#";
}

// ==========================================
// PHYSICAL VESTABOARD WRITE (only used once VESTABOARD_TOKEN exists)
// ==========================================

async function setCurtainTransition(token) {
  const response = await fetch("https://cloud.vestaboard.com/transition", {
    method: "PUT",
    headers: {
      "X-Vestaboard-Token": token,
      "Content-Type": "application/json"
    },
    body: JSON.stringify({ transition: "curtain", transitionSpeed: "fast" })
  });

  if (!response.ok) {
    throw new Error(`Transition API returned HTTP ${response.status}`);
  }
}

async function sendToVestaboard(board, token) {
  const response = await fetch("https://cloud.vestaboard.com/", {
    method: "POST",
    headers: {
      "X-Vestaboard-Token": token,
      "Content-Type": "application/json"
    },
    body: JSON.stringify({ characters: board })
  });

  if (!response.ok && response.status !== 409) {
    const text = await response.text();
    throw new Error(`Vestaboard returned HTTP ${response.status}: ${text}`);
  }
}

// ==========================================
// RESPONSE HELPERS
// ==========================================

function jsonResponse(data, status = 200) {
  return new Response(JSON.stringify(data, null, 2), {
    status,
    headers: { "Content-Type": "application/json; charset=utf-8" }
  });
}

function textResponse(text, status = 200) {
  return new Response(text, {
    status,
    headers: { "Content-Type": "text/plain; charset=utf-8" }
  });
}
