/**
 * Tempobreak Service Worker - Background Timer Engine
 * Handles cross-tab timer persistence and background processing
 */

class TimerDatabase {
  constructor() {
    this.dbName = "TempobreakTimers";
    this.dbVersion = 1;
    this.storeName = "timers";
  }

  async init() {
    return new Promise((resolve, reject) => {
      const request = indexedDB.open(this.dbName, this.dbVersion);

      request.onerror = () => reject(request.error);
      request.onsuccess = () => resolve(request.result);

      request.onupgradeneeded = (event) => {
        const db = event.target.result;

        if (!db.objectStoreNames.contains(this.storeName)) {
          const store = db.createObjectStore(this.storeName, { keyPath: "id" });
          store.createIndex("state", "state", { unique: false });
          store.createIndex("endTime", "endTime", { unique: false });
        }
      };
    });
  }

  async getAllTimers() {
    const db = await this.init();
    const transaction = db.transaction([this.storeName], "readonly");
    const store = transaction.objectStore(this.storeName);

    return new Promise((resolve, reject) => {
      const request = store.getAll();
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
    });
  }

  async saveTimer(timer) {
    const db = await this.init();
    const transaction = db.transaction([this.storeName], "readwrite");
    const store = transaction.objectStore(this.storeName);

    return new Promise((resolve, reject) => {
      const request = store.put(timer);
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
    });
  }

  async deleteTimer(id) {
    const db = await this.init();
    const transaction = db.transaction([this.storeName], "readwrite");
    const store = transaction.objectStore(this.storeName);

    return new Promise((resolve, reject) => {
      const request = store.delete(id);
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
    });
  }
}

class TimerEngine {
  constructor() {
    this.timers = new Map();
    this.interval = null;
    this.database = new TimerDatabase();
    this.isRunning = false;
  }

  async init() {
    try {
      // Load existing timers from IndexedDB
      const savedTimers = await this.database.getAllTimers();
      savedTimers.forEach((timer) => {
        this.timers.set(timer.id, timer);
      });

      console.log(`[SW] Loaded ${savedTimers.length} timers from storage`);
      this.startEngine();
    } catch (error) {
      console.error("[SW] Failed to initialize timer engine:", error);
    }
  }

  startEngine() {
    if (this.isRunning) return;

    this.isRunning = true;
    this.interval = setInterval(() => {
      this.processTimers();
    }, 1000); // Process every second

    console.log("[SW] Timer engine started");
  }

  stopEngine() {
    if (!this.interval) return;
    clearInterval(this.interval);
    this.interval = null;
    this.isRunning = false;
    console.log("[SW] Timer engine stopped");
  }

  async processTimers() {
    const now = Date.now();
    let hasUpdates = false;

    for (const [id, timer] of this.timers.entries()) {
      if (timer.state === "PLAYING" && timer.endTime) {
        const remaining = Math.max(0, Math.ceil((timer.endTime - now) / 1000));

        if (remaining !== timer.remainingSeconds) {
          timer.remainingSeconds = remaining;
          hasUpdates = true;

          // Broadcast update to all tabs
          this.broadcastToAllTabs({
            type: "TIMER_UPDATE",
            timer: { ...timer },
          });
        }

        // Check if timer completed
        if (remaining === 0 && timer.state === "PLAYING") {
          await this.completeTimer(id);
          hasUpdates = true;
        }
      } else if (timer.state === "COOLDOWN" && timer.cooldownEndTime) {
        const cooldownRemaining = Math.max(
          0,
          Math.ceil((timer.cooldownEndTime - now) / 1000),
        );

        if (cooldownRemaining !== timer.cooldownRemainingSeconds) {
          timer.cooldownRemainingSeconds = cooldownRemaining;
          hasUpdates = true;

          this.broadcastToAllTabs({
            type: "TIMER_UPDATE",
            timer: { ...timer },
          });
        }

        // Check if cooldown completed
        if (cooldownRemaining === 0 && timer.state === "COOLDOWN") {
          await this.restartTimer(id);
          hasUpdates = true;
        }
      }
    }

    // Save to database if there were updates
    if (hasUpdates) {
      this.saveAllTimers();
    }
  }

  async completeTimer(id) {
    const timer = this.timers.get(id);
    if (!timer) return;

    console.log(`[SW] Timer ${id} completed`);

    // Start cooldown period
    timer.state = "COOLDOWN";
    timer.remainingSeconds = 0;
    timer.cooldownEndTime = Date.now() + timer.interval * 60 * 1000; // interval in minutes
    timer.cooldownRemainingSeconds = timer.interval * 60; // in seconds

    // Save to database
    await this.database.saveTimer(timer);

    // Broadcast completion to all tabs
    this.broadcastToAllTabs({
      type: "TIMER_COMPLETE",
      timer: { ...timer },
    });
  }

  async restartTimer(id) {
    const timer = this.timers.get(id);
    if (!timer) return;

    console.log(`[SW] Timer ${id} cooldown completed, restarting`);

    // Restart timer
    timer.state = "PLAYING";
    timer.startTime = Date.now();
    timer.endTime = Date.now() + timer.timeout * 60 * 1000; // timeout in minutes
    timer.remainingSeconds = timer.timeout * 60; // in seconds
    timer.cooldownEndTime = null;
    timer.cooldownRemainingSeconds = 0;

    // Save to database
    await this.database.saveTimer(timer);

    // Broadcast restart to all tabs
    this.broadcastToAllTabs({
      type: "TIMER_RESTART",
      timer: { ...timer },
    });
  }

  async createTimer(timerData) {
    const timer = {
      ...timerData,
      createdAt: Date.now(),
      startTime: null,
      endTime: null,
      remainingSeconds: timerData.timeout * 60, // Convert minutes to seconds
      cooldownEndTime: null,
      cooldownRemainingSeconds: 0,
    };

    this.timers.set(timer.id, timer);
    await this.database.saveTimer(timer);

    console.log(`[SW] Timer created: ${timer.id}`);

    // Broadcast to all tabs
    this.broadcastToAllTabs({
      type: "TIMER_CREATED",
      timer: { ...timer },
    });

    return timer;
  }

  async startTimer(id) {
    const timer = this.timers.get(id);
    if (!timer || timer.state !== "PENDING") return;

    const now = Date.now();
    timer.state = "PLAYING";
    timer.startTime = now;
    timer.endTime = now + timer.timeout * 60 * 1000;
    timer.remainingSeconds = timer.timeout * 60;

    await this.database.saveTimer(timer);

    console.log(`[SW] Timer started: ${id}`);

    this.broadcastToAllTabs({
      type: "TIMER_STARTED",
      timer: { ...timer },
    });
  }

  async pauseTimer(id) {
    const timer = this.timers.get(id);
    if (!timer || timer.state !== "PLAYING") return;

    timer.state = "PENDING";
    timer.startTime = null;
    timer.endTime = null;
    // Keep remainingSeconds as is

    await this.database.saveTimer(timer);

    console.log(`[SW] Timer paused: ${id}`);

    this.broadcastToAllTabs({
      type: "TIMER_PAUSED",
      timer: { ...timer },
    });
  }

  async deleteTimer(id) {
    if (this.timers.has(id)) {
      this.timers.delete(id);
      await this.database.deleteTimer(id);

      console.log(`[SW] Timer deleted: ${id}`);

      this.broadcastToAllTabs({
        type: "TIMER_DELETED",
        timerId: id,
      });
    }
  }

  async updateTimer(id, updates) {
    const timer = this.timers.get(id);
    if (!timer) return;

    // Update timer properties
    Object.assign(timer, updates);

    // If timer is pending and timeout/interval changed, update remaining seconds
    if (timer.state === "PENDING") {
      timer.remainingSeconds = timer.timeout * 60;
    }

    await this.database.saveTimer(timer);

    this.broadcastToAllTabs({
      type: "TIMER_UPDATED",
      timer: { ...timer },
    });
  }

  async saveAllTimers() {
    try {
      for (const timer of this.timers.values()) {
        await this.database.saveTimer(timer);
      }
    } catch (error) {
      console.error("[SW] Failed to save timers:", error);
    }
  }

  broadcastToAllTabs(message) {
    self.clients
      .matchAll()
      .then((clients) => {
        clients.forEach((client) => {
          client.postMessage(message);
        });
      })
      .catch((error) => {
        console.error("[SW] Failed to broadcast message:", error);
      });
  }

  getAllTimers() {
    return Array.from(this.timers.values());
  }
}

// Global timer engine instance
const timerEngine = new TimerEngine();

// Service Worker event listeners
self.addEventListener("install", () => {
  console.log("[SW] Installing service worker");
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  console.log("[SW] Activating service worker");
  event.waitUntil(
    self.clients.claim().then(() => {
      return timerEngine.init();
    }),
  );
});

// Handle messages from React app
self.addEventListener("message", async (event) => {
  const { type, data } = event.data;

  try {
    switch (type) {
      case "CREATE_TIMER":
        await timerEngine.createTimer(data);
        break;

      case "START_TIMER":
        await timerEngine.startTimer(data.id);
        break;

      case "PAUSE_TIMER":
        await timerEngine.pauseTimer(data.id);
        break;

      case "DELETE_TIMER":
        await timerEngine.deleteTimer(data.id);
        break;

      case "UPDATE_TIMER":
        await timerEngine.updateTimer(data.id, data.updates);
        break;

      case "GET_ALL_TIMERS":
        // Send current timers back to the requesting tab
        if (event.ports[0]) {
          event.ports[0].postMessage({
            type: "ALL_TIMERS",
            timers: timerEngine.getAllTimers(),
          });
        }
        break;

      default:
        console.warn("[SW] Unknown message type:", type);
    }
  } catch (error) {
    console.error("[SW] Error handling message:", error);
    event.ports[0]?.postMessage({
      type: "ERROR",
      error: error.message,
    });
  }
});

// Keep service worker alive
self.addEventListener("fetch", () => {
  // We don't actually handle any fetch events, but this prevents
  // the service worker from being killed when idle
});

console.log("[SW] Service worker script loaded");

