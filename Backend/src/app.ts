import express from "express";
import cors from "cors";
import { APP_CONFIG } from "./configs/app.config.ts";
import { errorHandler } from "./middlewares/error.middleware.ts";
import routes from "./routes/index.ts";

const app = express();
app.use(express.json());
app.disable("x-powered-by");
app.use((_req, res, next) => {
    res.setHeader("X-Content-Type-Options", "nosniff");
    res.setHeader("X-Frame-Options", "SAMEORIGIN");
    res.setHeader("Referrer-Policy", "strict-origin-when-cross-origin");
    res.setHeader("Permissions-Policy", "geolocation=(), camera=(), microphone=()");
    next();
});

const configuredOrigins = (process.env.CLIENT_ORIGIN || "http://localhost:3000")
    .split(",")
    .map((origin) => origin.trim())
    .filter(Boolean);

const allowedOrigins = new Set([
    ...configuredOrigins,
    `http://localhost:${APP_CONFIG.port}`,
    `http://127.0.0.1:${APP_CONFIG.port}`,
]);

app.use(
    cors({
        origin: (origin, callback) => {
            if (!origin || allowedOrigins.has(origin)) {
                callback(null, true);
            } else {
                callback(null, false);
            }
        },
        credentials: true,
    }),
);

app.get("/health", (_req, res) => {
    res.status(200).json({
        status: "ok",
        version: APP_CONFIG.version,
        uptimeSeconds: Math.floor(process.uptime()),
        timestamp: new Date().toISOString(),
    });
});

app.get("/", (_req, res) => {
    res.status(200).json({
        message: "Mini Project Server is running",
        version: APP_CONFIG.version,
    });
});
app.use("/api/v1", routes);
app.use(errorHandler);

export default app;