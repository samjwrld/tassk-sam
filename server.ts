import express from "express";
import { createServer as createViteServer } from "vite";
import path from "path";
import fs from "fs";
import {
  applyAllowedCorsHeaders,
  createLosslessImageService,
} from "./server/losslessImages";

async function startServer() {
  const app = express();
  const PORT = 3000;

  const publicImagesDir = path.join(process.cwd(), "public", "images");
  const distImagesDir = path.join(process.cwd(), "dist", "images");
  const imagesDir =
    process.env.NODE_ENV === "production" && fs.existsSync(distImagesDir)
      ? distImagesDir
      : publicImagesDir;

  const imageService = createLosslessImageService(imagesDir);

  // Allow boldblank.com to pull live API & media data cross-origin
  app.use("/api", (req, res, next) => {
    const allowed = applyAllowedCorsHeaders(req, res);
    if (req.method === "OPTIONS") {
      res.status(allowed ? 204 : 403).end();
      return;
    }
    next();
  });

  // Lossless high-res image compression, format negotiation, and manifest (both paths for static & server parity)
  app.get("/api/images/manifest", imageService.manifestHandler);
  app.get("/images-manifest.json", imageService.manifestHandler);
  app.use("/images", imageService.imageMiddleware);

  // API routes
  app.get("/api/footer", (req, res) => {
    res.json({
      text: "Hand Crafted by BoldBlank",
      url: "https://boldblank.com",
    });
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.use((_req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
    // Pre-warm lossless image cache in the background after listening
    imageService.warmUp();
  });
}

startServer();
