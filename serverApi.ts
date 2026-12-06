import fs from "fs";
import path from "path";
import { Plugin } from "vite";

const DATA_DIR = path.resolve(process.cwd(), "data");
const WORKERS_FILE = path.join(DATA_DIR, "workers.json");
const BOOKINGS_FILE = path.join(DATA_DIR, "bookings.json");

function ensureDataFiles() {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  if (!fs.existsSync(WORKERS_FILE)) {
    fs.writeFileSync(WORKERS_FILE, JSON.stringify([], null, 2), "utf-8");
  }
  if (!fs.existsSync(BOOKINGS_FILE)) {
    fs.writeFileSync(BOOKINGS_FILE, JSON.stringify([], null, 2), "utf-8");
  }
}

function readJsonFile(filePath: string): any[] {
  try {
    ensureDataFiles();
    const content = fs.readFileSync(filePath, "utf-8");
    return JSON.parse(content) || [];
  } catch (err) {
    console.error("Error reading file:", filePath, err);
    return [];
  }
}

function writeJsonFile(filePath: string, data: any[]) {
  try {
    ensureDataFiles();
    fs.writeFileSync(filePath, JSON.stringify(data, null, 2), "utf-8");
  } catch (err) {
    console.error("Error writing file:", filePath, err);
  }
}

function parseJsonBody(req: any): Promise<any> {
  return new Promise((resolve) => {
    let body = "";
    req.on("data", (chunk: any) => {
      body += chunk;
    });
    req.on("end", () => {
      try {
        resolve(body ? JSON.parse(body) : {});
      } catch {
        resolve({});
      }
    });
  });
}

function sendJson(res: any, data: any, statusCode = 200) {
  res.statusCode = statusCode;
  res.setHeader("Content-Type", "application/json");
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "GET, POST, OPTIONS, PUT, PATCH, DELETE");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type");
  res.end(JSON.stringify(data));
}

export function sharedBackendApiPlugin(): Plugin {
  const handler = async (req: any, res: any, next: any) => {
    const url = req.url?.split("?")[0] || "";

    if (req.method === "OPTIONS") {
      sendJson(res, { ok: true });
      return;
    }

    // Dedicated Mobile APK Download Landing Page
    if (url === "/download") {
      const html = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Download ServicePro Android App</title>
  <style>
    * { margin:0; padding:0; box-sizing:border-box; font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif; }
    body { background: #0f172a; color: #f8fafc; min-height: 100vh; display: flex; flex-direction: column; align-items: center; justify-content: center; padding: 20px; }
    .card { background: #1e293b; border: 1px solid #334155; border-radius: 28px; max-width: 420px; width: 100%; padding: 32px 24px; text-align: center; box-shadow: 0 25px 50px -12px rgba(0,0,0,0.5); }
    .icon { width: 96px; height: 96px; border-radius: 24px; margin: 0 auto 20px; box-shadow: 0 10px 25px -5px rgba(37,99,235,0.4); display: block; }
    h1 { font-size: 24px; font-weight: 800; margin-bottom: 6px; }
    .badge { display: inline-block; background: #065f46; color: #34d399; font-size: 11px; font-weight: 700; padding: 4px 12px; border-radius: 999px; margin-bottom: 16px; border: 1px solid #059669; }
    p { font-size: 14px; color: #94a3b8; line-height: 1.5; margin-bottom: 24px; }
    .btn-download { display: flex; align-items: center; justify-content: center; gap: 10px; width: 100%; background: linear-gradient(135deg, #10b981 0%, #059669 100%); color: #ffffff; text-decoration: none; font-size: 16px; font-weight: 800; padding: 16px 20px; border-radius: 18px; box-shadow: 0 10px 20px rgba(16,185,129,0.3); transition: transform 0.15s ease; }
    .btn-download:active { transform: scale(0.97); }
    .steps { text-align: left; background: #0f172a; border: 1px solid #334155; border-radius: 18px; padding: 16px; margin-top: 24px; }
    .step-item { display: flex; align-items: flex-start; gap: 10px; margin-bottom: 12px; font-size: 13px; color: #cbd5e1; }
    .step-item:last-child { margin-bottom: 0; }
    .step-num { background: #2563eb; color: #ffffff; width: 22px; height: 22px; border-radius: 50%; display: flex; align-items: center; justify-content: center; font-size: 11px; font-weight: 800; flex-shrink: 0; }
    .web-link { display: inline-block; margin-top: 20px; color: #60a5fa; text-decoration: none; font-size: 13px; font-weight: 600; }
  </style>
</head>
<body>
  <div class="card">
    <img src="/icon-192.png" alt="ServicePro" class="icon">
    <h1>ServicePro App</h1>
    <div class="badge">Official Android APK • v1.0</div>
    <p>Hyperlocal Daily Workers & Home Repairs in Ongole. Instant booking on your mobile.</p>
    
    <a href="/ServicePro.apk" class="btn-download" download="ServicePro.apk">
      <span>📲 Download ServicePro.apk</span>
    </a>

    <div class="steps">
      <div class="step-item">
        <div class="step-num">1</div>
        <div>Tap <strong>Download</strong> above. (If Chrome says <em>"File can't be downloaded securely"</em>, tap <strong>Keep</strong>).</div>
      </div>
      <div class="step-item">
        <div class="step-num">2</div>
        <div>Open your <strong>Downloads</strong> or tap the downloaded notification.</div>
      </div>
      <div class="step-item">
        <div class="step-num">3</div>
        <div>Tap <strong>Install</strong> to install the app on your mobile!</div>
      </div>
    </div>

    <a href="/" class="web-link">← Or Open Web Version</a>
  </div>
</body>
</html>`;
      res.statusCode = 200;
      res.setHeader("Content-Type", "text/html; charset=utf-8");
      res.end(html);
      return;
    }

    // Direct APK Download with correct Android MIME type (prevents .zip rename)
    if (url === "/ServicePro.apk") {
      const apkPath = path.resolve(process.cwd(), "public", "ServicePro.apk");
      if (fs.existsSync(apkPath)) {
        const stat = fs.statSync(apkPath);
        res.statusCode = 200;
        res.setHeader("Content-Type", "application/vnd.android.package-archive");
        res.setHeader("Content-Disposition", 'attachment; filename="ServicePro.apk"');
        res.setHeader("Content-Length", stat.size.toString());
        fs.createReadStream(apkPath).pipe(res);
        return;
      }
    }

    // 1. GET /api/state -> returns all workers and bookings
    if (url === "/api/state" && req.method === "GET") {
      const workers = readJsonFile(WORKERS_FILE);
      const bookings = readJsonFile(BOOKINGS_FILE);
      sendJson(res, { workers, bookings });
      return;
    }

    // 2. Workers API
    if (url === "/api/workers") {
      if (req.method === "GET") {
        const workers = readJsonFile(WORKERS_FILE);
        sendJson(res, workers);
        return;
      }

      if (req.method === "POST") {
        const body = await parseJsonBody(req);
        let workers = readJsonFile(WORKERS_FILE);

        // body can be a single worker or an array of workers
        const incomingWorkers = Array.isArray(body) ? body : [body];

        for (const newWorker of incomingWorkers) {
          if (!newWorker || !newWorker.name) continue;
          // Remove old worker with same id or phone
          workers = workers.filter(
            (w: any) =>
              w.id !== newWorker.id &&
              (!w.phone || !newWorker.phone || w.phone !== newWorker.phone)
          );
          workers.unshift(newWorker);
        }

        writeJsonFile(WORKERS_FILE, workers);
        sendJson(res, { success: true, workers });
        return;
      }
    }

    // 3. Bookings API
    if (url === "/api/bookings") {
      if (req.method === "GET") {
        const bookings = readJsonFile(BOOKINGS_FILE);
        sendJson(res, bookings);
        return;
      }

      if (req.method === "POST") {
        const newBooking = await parseJsonBody(req);
        let bookings = readJsonFile(BOOKINGS_FILE);

        if (newBooking && newBooking.id) {
          // Deduplicate if already present
          bookings = bookings.filter((b: any) => b.id !== newBooking.id);
          bookings.unshift(newBooking);
          writeJsonFile(BOOKINGS_FILE, bookings);
        }

        sendJson(res, { success: true, bookings });
        return;
      }
    }

    // 4. Update Booking (status, payment, etc.)
    if (url === "/api/bookings/update" && req.method === "POST") {
      const { id, updates } = await parseJsonBody(req);
      let bookings = readJsonFile(BOOKINGS_FILE);

      if (id && updates) {
        bookings = bookings.map((b: any) =>
          b.id === id ? { ...b, ...updates } : b
        );
        writeJsonFile(BOOKINGS_FILE, bookings);
      }

      sendJson(res, { success: true, bookings });
      return;
    }

    next();
  };

  return {
    name: "shared-backend-api-plugin",
    configureServer(server) {
      server.middlewares.use(handler);
    },
    configurePreviewServer(server) {
      server.middlewares.use(handler);
    },
  };
}
