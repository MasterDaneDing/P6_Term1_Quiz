import 'dotenv/config';
import express from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI } from '@google/genai';
import {
  ASSET_MAP,
  ILLUSTRATION_CATALOG,
  type ReferenceKey,
} from './src/data/assetCatalog.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT || 3000);
const GENERATED_DIR = path.resolve(__dirname, 'public/assets/generated');

fs.mkdirSync(GENERATED_DIR, { recursive: true });

const REFERENCE_PATHS: Record<ReferenceKey, { paths: string[]; mimeType: string }> = {
  happily: {
    paths: [
      path.resolve(__dirname, 'public/assets/aistudio/part_c_happily_7e9a12e2.png'),
      path.resolve(__dirname, 'dist/assets/aistudio/part_c_happily_7e9a12e2.png'),
    ],
    mimeType: 'image/png',
  },
  shyly: {
    paths: [
      path.resolve(__dirname, 'public/assets/aistudio/part_c_shyly_d1c07ee2.png'),
      path.resolve(__dirname, 'dist/assets/aistudio/part_c_shyly_d1c07ee2.png'),
    ],
    mimeType: 'image/png',
  },
  loudly: {
    paths: [
      path.resolve(__dirname, 'public/assets/aistudio/part_c_loudly_a1a7d488.png'),
      path.resolve(__dirname, 'dist/assets/aistudio/part_c_loudly_a1a7d488.png'),
    ],
    mimeType: 'image/png',
  },
  flooby: {
    paths: [
      path.resolve(__dirname, 'src/assets/images/part_a_p2_flooby_1796026977690.jpg'),
      path.resolve(__dirname, 'dist/src/assets/images/part_a_p2_flooby_1796026977690.jpg'),
    ],
    mimeType: 'image/jpeg',
  },
};

function loadReferencePart(key: ReferenceKey) {
  const entry = REFERENCE_PATHS[key];
  if (!entry) return null;
  for (const candidate of entry.paths) {
    if (fs.existsSync(candidate)) {
      const data = fs.readFileSync(candidate).toString('base64');
      return {
        inlineData: {
          mimeType: entry.mimeType,
          data,
        },
      };
    }
  }
  return null;
}

function findGeneratedFile(assetId: string): { filePath: string; ext: string; mtimeMs: number } | null {
  for (const ext of ['png', 'jpg', 'webp']) {
    const filePath = path.join(GENERATED_DIR, `${assetId}.${ext}`);
    if (fs.existsSync(filePath)) {
      const stat = fs.statSync(filePath);
      return { filePath, ext, mtimeMs: Math.floor(stat.mtimeMs) };
    }
  }
  return null;
}

// builtinUrl is root-relative ("/assets/..." -> public/ or dist/, "/src/assets/..." -> repo root).
// Only report a builtin as ready if the file really exists, otherwise the client
// should use its SVG fallback instead of a broken image.
function builtinFileExists(url: string): boolean {
  const clean = url.split('?')[0].replace(/^\/+/, '');
  const candidates = [
    path.resolve(__dirname, 'public', clean),
    path.resolve(__dirname, 'dist', clean),
    path.resolve(__dirname, clean),
  ];
  return candidates.some((c) => c.startsWith(__dirname) && fs.existsSync(c));
}

function createGenAIClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error(
      'GEMINI_API_KEY is not configured. Please select a billing-enabled API key in Settings > Secrets.'
    );
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '4mb' }));

  // Serve generated Nano Banana 2.1 illustrations with instant refresh
  app.use(
    '/assets/generated',
    express.static(GENERATED_DIR, {
      setHeaders: (res) => {
        res.setHeader('Cache-Control', 'no-cache');
      },
    })
  );

  // List status of all 34 storybook plates
  app.get('/api/assets/status', (_req, res) => {
    const assets: Record<
      string,
      {
        id: string;
        url: string | null;
        source: 'generated' | 'builtin' | 'svg-fallback';
        updatedAt?: number;
      }
    > = {};

    let readyCount = 0;

    for (const spec of ILLUSTRATION_CATALOG) {
      const generated = findGeneratedFile(spec.id);
      if (generated) {
        readyCount += 1;
        assets[spec.id] = {
          id: spec.id,
          url: `/assets/generated/${spec.id}.${generated.ext}?v=${generated.mtimeMs}`,
          source: 'generated',
          updatedAt: generated.mtimeMs,
        };
      } else if (spec.builtinUrl && builtinFileExists(spec.builtinUrl)) {
        readyCount += 1;
        assets[spec.id] = {
          id: spec.id,
          url: spec.builtinUrl,
          source: 'builtin',
        };
      } else {
        assets[spec.id] = {
          id: spec.id,
          url: null,
          source: 'svg-fallback',
        };
      }
    }

    res.json({
      total: ILLUSTRATION_CATALOG.length,
      readyCount,
      assets,
    });
  });

  // Generate or regenerate a plate using Nano Banana 2.1 (gemini-nano-banana-2.1)
  app.post('/api/assets/generate', async (req, res) => {
    try {
      const { assetId, customNote } = req.body as {
        assetId?: string;
        customNote?: string;
      };

      if (!assetId || typeof assetId !== 'string' || !ASSET_MAP[assetId]) {
        res.status(400).json({ error: 'Unknown illustration assetId.' });
        return;
      }

      const spec = ASSET_MAP[assetId];
      const ai = createGenAIClient();

      const parts: Array<
        { inlineData: { mimeType: string; data: string } } | { text: string }
      > = [];

      for (const refKey of spec.referenceKeys.slice(0, 3)) {
        const refPart = loadReferencePart(refKey);
        if (refPart) parts.push(refPart);
      }

      const trimmedNote =
        typeof customNote === 'string' && customNote.trim().length > 0
          ? ` Additional art direction: ${customNote.trim().slice(0, 260)}`
          : '';

      parts.push({
        text: `${spec.prompt}${trimmedNote}`,
      });

      const response = await ai.models.generateContent({
        model: 'gemini-nano-banana-2.1',
        contents: { parts },
        config: {
          imageConfig: {
            aspectRatio: '1:1',
            imageSize: '1K',
          },
        },
      });

      let imageBase64: string | null = null;
      let imageMime = 'image/png';

      for (const part of response.candidates?.[0]?.content?.parts ?? []) {
        if (part.inlineData?.data) {
          imageBase64 = part.inlineData.data;
          imageMime = part.inlineData.mimeType ?? 'image/png';
          break;
        }
      }

      if (!imageBase64) {
        res.status(502).json({
          error:
            'Nano Banana 2.1 did not return an image for this prompt. Please try again.',
        });
        return;
      }

      const ext = imageMime.includes('jpeg') || imageMime.includes('jpg') ? 'jpg' : 'png';

      // Clean up any alternate extension file for this assetId
      for (const oldExt of ['png', 'jpg', 'webp']) {
        const oldPath = path.join(GENERATED_DIR, `${assetId}.${oldExt}`);
        if (fs.existsSync(oldPath)) {
          fs.unlinkSync(oldPath);
        }
      }

      const targetFile = path.join(GENERATED_DIR, `${assetId}.${ext}`);
      const buffer = Buffer.from(imageBase64, 'base64');
      fs.writeFileSync(targetFile, buffer);

      const version = Date.now();
      res.json({
        ok: true,
        assetId,
        source: 'generated',
        url: `/assets/generated/${assetId}.${ext}?v=${version}`,
        updatedAt: version,
      });
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : String(err);
      const isQuota =
        message.includes('RESOURCE_EXHAUSTED') || message.includes('429');
      const isAuth =
        message.includes('API_KEY_INVALID') ||
        message.includes('PERMISSION_DENIED') ||
        message.includes('403');
      const statusCode = isQuota ? 429 : isAuth ? 403 : 500;
      res.status(statusCode).json({
        error: isQuota
          ? 'Rate limit or quota reached on your Gemini API key. Wait a moment or verify billing in Settings > Secrets.'
          : isAuth
            ? 'API key permission error. Please verify your billing-enabled API key in Settings > Secrets.'
            : message,
      });
    }
  });

  const isProd = process.env.NODE_ENV === 'production';

  if (!isProd) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    // Missing static files (images, scripts) must 404 rather than fall through
    // to index.html, so <img onError> fallbacks fire correctly.
    app.get(/^\/(assets|src)\//, (_req, res) => {
      res.status(404).end();
    });
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Mr. Emoji Storybook Quiz server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
