import { appendFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const HERE = (() => {
  try {
    return dirname(fileURLToPath(import.meta.url));
  } catch {
    const home = process.env.USERPROFILE || process.env.HOME || "";
    return join(home, ".config", "opencode", "plugins");
  }
})();

const SCRIPT = join(HERE, "notify.ps1");
const LOG_FILE = join(HERE, "notify.log");
const DEBUG = Boolean(process.env.OPENCODE_NOTIFY_DEBUG);

const log = (...parts) => {
  if (!DEBUG) return;
  try {
    appendFileSync(LOG_FILE, `[${new Date().toISOString()}] ${parts.join(" ")}\n`);
  } catch {}
};

const b64 = (value) => Buffer.from(value, "utf8").toString("base64");

const clean = (value) =>
  typeof value === "string" ? value.replace(/\s+/g, " ").trim() : "";

const clip = (value, max) => {
  const text = clean(value);
  if (text.length <= max) return text;
  return `${text.slice(0, Math.max(0, max - 1)).trimEnd()}…`;
};

const list = (value) => (Array.isArray(value) ? value : []);

const errorName = (error) => clean(error?.name);
const errorMessage = (error) =>
  clean(error?.data?.message) ||
  clean(error?.message) ||
  (typeof error?.data === "string" ? clean(error.data) : "");

export const NotifyPlugin = async ({ project, client, $ }, options = {}) => {
  const label =
    project?.name ||
    clean(project?.worktree).split(/[\\/]/).filter(Boolean).pop() ||
    "OpenCode";

  const maxOptions = Number(options.maxOptions) > 0 ? Number(options.maxOptions) : 4;
  const optionMax = Number(options.optionMax) > 0 ? Number(options.optionMax) : 26;
  const recent = new Map();
  const sessions = new Map();
  const errored = new Set();

  const firstTime = (key, windowMs) => {
    const now = Date.now();
    const previous = recent.get(key);
    if (previous !== undefined && now - previous < windowMs) return false;
    recent.set(key, now);
    if (recent.size > 200) {
      for (const [entry, at] of recent) {
        if (now - at > 300_000) recent.delete(entry);
      }
    }
    return true;
  };

  const forget = (key) => recent.delete(key);

  const run = (argv) => {
    try {
      if ($) return $`${argv}`.quiet().nothrow();
      const proc = globalThis.Bun?.spawn?.(argv, { stdout: "ignore", stderr: "ignore" });
      return proc ? proc.exited : Promise.resolve(0);
    } catch (error) {
      log("spawn-failed", String(error));
      return Promise.resolve(-1);
    }
  };

  const toast = (title, subtitle, body, sound = "default") => {
    const argv = [
      "powershell.exe",
      "-NoProfile",
      "-NonInteractive",
      "-ExecutionPolicy",
      "Bypass",
      "-File",
      SCRIPT,
      "-TitleB64",
      b64(title || "OpenCode"),
    ];
    if (subtitle) argv.push("-SubB64", b64(subtitle));
    if (body) argv.push("-BodyB64", b64(body));
    if (sound !== "default") argv.push("-Sound", sound);
    log("toast", argv.slice(6).join(" "));
    Promise.resolve(run(argv)).then(
      (result) => log("done", JSON.stringify(result && result.exitCode !== undefined ? result : {})),
      (error) => log("failed", String(error)),
    );
  };

  const getSession = async (sessionID) => {
    if (!sessionID || !client?.session?.get) return undefined;
    const calls = {
      pathID: () => client.session.get({ path: { id: sessionID } }),
      pathSessionID: () => client.session.get({ path: { sessionID } }),
      flatSessionID: () => client.session.get({ sessionID }),
      flatID: () => client.session.get({ id: sessionID }),
    };
    for (const name of Object.keys(calls)) {
      try {
        const response = await calls[name]();
        const session = response?.data ?? response;
        if (session?.id === sessionID) return session;
      } catch (error) {
        log("session-get-failed", name, String(error));
      }
    }
    try {
      const response = await client.session.list();
      const sessionsList = response?.data ?? response;
      if (Array.isArray(sessionsList)) {
        return sessionsList.find((session) => session?.id === sessionID);
      }
    } catch (error) {
      log("session-list-failed", String(error));
    }
    return undefined;
  };

  const isChild = async (sessionID) => {
    if (!sessionID) return false;
    const known = sessions.get(sessionID);
    if (known) return Boolean(known.parentID);
    const session = await getSession(sessionID);
    if (!session) return undefined;
    sessions.set(sessionID, session);
    return Boolean(session.parentID);
  };

  const remember = (info) => {
    if (!info?.id) return;
    sessions.set(info.id, { ...sessions.get(info.id), ...info });
  };

  const onIdle = async (sessionID) => {
    if (!sessionID) return;
    if (errored.has(sessionID)) return;
    if (!firstTime(`idle:${sessionID}`, 8000)) return;
    const child = await isChild(sessionID);
    if (child !== false) return;
    toast(`${label}`, "Tarea completada");
  };

  const markBusy = (sessionID) => {
    if (!sessionID) return;
    errored.delete(sessionID);
    forget(`idle:${sessionID}`);
  };

  const onQuestionAsked = (properties) => {
    const questions = list(properties?.questions);
    const first = questions[0] || {};
    if (!firstTime(`question:${properties?.id ?? "?"}`, 5000)) return;

    const question = clip(first.question, 170) || "Necesito tu decisión";
    const options = list(first.options)
      .map((option) => clip(option?.label, optionMax))
      .filter(Boolean);

    const shown = options.slice(0, maxOptions);
    const hidden = options.length - shown.length;
    const suffix = questions.length > 1 ? ` · pregunta 1/${questions.length}` : "";

    toast(
      `${label} · decisión`,
      `${question}${suffix}`,
      shown.length
        ? `Opciones: ${shown.join(" · ")}${hidden > 0 ? ` (+${hidden})` : ""}`
        : "Responder en el terminal",
    );
  };

  const onPermissionAsked = (properties) => {
    const permission = clean(properties?.permission) || clean(properties?.type) || "acción";
    const patterns = list(properties?.patterns).length
      ? list(properties?.patterns)
      : list(properties?.pattern);
    const [pattern] = patterns.map(clean).filter(Boolean);
    const [rule] = list(properties?.always).map(clean).filter(Boolean);
    if (!firstTime(`permission:${properties?.id ?? permission}`, 5000)) return;

    toast(
      `${label} · permiso`,
      `Permiso requerido: ${permission}`,
      pattern
        ? clip(pattern, 120)
        : rule
          ? `Regla permanente: ${clip(rule, 100)}`
          : clip(properties?.title, 120) || "Responder en el terminal",
    );
  };

  const onSessionError = (properties) => {
    const sessionID = clean(properties?.sessionID);
    const error = properties?.error;
    const name = errorName(error) || "Error";
    if (sessionID) errored.add(sessionID);
    if (name === "MessageAbortedError") return;

    const message = clip(errorMessage(error), 140);
    const details = message ? `${name}: ${message}` : name;

    void isChild(sessionID).then((child) => {
      if (child !== false) return;
      if (!firstTime(`error:${sessionID || "global"}:${details}`, 15_000)) return;
      toast(`${label} · error`, "Error en la sesión", details);
    });
  };

  return {
    event: async ({ event }) => {
      try {
        const properties = event?.properties ?? {};
        switch (event?.type) {
          case "session.created":
          case "session.updated":
            remember(properties?.info);
            break;
          case "session.deleted":
            if (properties?.info?.id ?? properties?.sessionID) {
              sessions.delete(properties?.info?.id ?? properties.sessionID);
            }
            break;
          case "session.status":
            if (properties?.status?.type === "busy" || properties?.status?.type === "retry") {
              markBusy(properties?.sessionID);
            } else if (properties?.status?.type === "idle") {
              void onIdle(properties?.sessionID);
            }
            break;
          case "message.updated":
            if (properties?.info?.role === "user") markBusy(properties?.sessionID ?? properties?.info?.sessionID);
            break;
          case "question.asked":
            onQuestionAsked(properties);
            break;
          case "question.replied":
          case "question.rejected":
            forget(`question:${properties?.requestID ?? properties?.id ?? "?"}`);
            break;
          case "permission.asked":
          case "permission.updated":
            onPermissionAsked(properties);
            break;
          case "permission.replied":
            forget(`permission:${properties?.requestID ?? properties?.permissionID ?? properties?.id ?? "?"}`);
            break;
          case "session.error":
            onSessionError(properties);
            break;
          case "session.idle":
            void onIdle(properties?.sessionID);
            break;
          default:
            return;
        }
        log("event", event?.type);
      } catch (error) {
        log("handler-failed", event?.type ?? "?", String(error));
      }
    },
  };
};
