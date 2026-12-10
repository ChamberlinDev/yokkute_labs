import "server-only";
import { randomUUID } from "node:crypto";
import {
  CreateBucketCommand,
  DeleteObjectCommand,
  GetObjectCommand,
  HeadBucketCommand,
  PutObjectCommand,
  S3Client,
} from "@aws-sdk/client-s3";

/**
 * Stockage des fichiers dans MinIO (API compatible S3).
 * - bucket public  : images du site (logos partenaires, photos équipe, visuels services)
 * - bucket privé   : CV des candidats, jamais exposés sans authentification admin
 * MinIO n'est pas exposé publiquement : les fichiers publics sont servis par la route /media/[...key].
 */

export type BucketKind = "public" | "private";

const s3 = new S3Client({
  endpoint: process.env.S3_ENDPOINT,
  region: process.env.S3_REGION ?? "us-east-1",
  forcePathStyle: true,
  credentials: {
    accessKeyId: process.env.S3_ACCESS_KEY ?? "",
    secretAccessKey: process.env.S3_SECRET_KEY ?? "",
  },
});

const buckets: Record<BucketKind, string> = {
  public: process.env.S3_BUCKET_PUBLIC ?? "yokkute-public",
  private: process.env.S3_BUCKET_PRIVATE ?? "yokkute-private",
};

let bucketsReady: Promise<void> | null = null;

async function ensureBuckets() {
  bucketsReady ??= (async () => {
    for (const name of Object.values(buckets)) {
      try {
        await s3.send(new HeadBucketCommand({ Bucket: name }));
      } catch {
        await s3.send(new CreateBucketCommand({ Bucket: name }));
      }
    }
  })().catch((error) => {
    bucketsReady = null;
    throw error;
  });
  return bucketsReady;
}

// ── Détection du type réel par signature binaire (on ne fait pas confiance au navigateur)

const SIGNATURES: { mime: string; ext: string; test: (b: Uint8Array) => boolean }[] = [
  { mime: "image/png", ext: "png", test: (b) => b[0] === 0x89 && b[1] === 0x50 && b[2] === 0x4e && b[3] === 0x47 },
  { mime: "image/jpeg", ext: "jpg", test: (b) => b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff },
  { mime: "image/gif", ext: "gif", test: (b) => b[0] === 0x47 && b[1] === 0x49 && b[2] === 0x46 },
  {
    mime: "image/webp",
    ext: "webp",
    test: (b) => b[0] === 0x52 && b[1] === 0x49 && b[2] === 0x46 && b[3] === 0x46 && b[8] === 0x57 && b[9] === 0x45,
  },
  { mime: "application/pdf", ext: "pdf", test: (b) => b[0] === 0x25 && b[1] === 0x50 && b[2] === 0x44 && b[3] === 0x46 },
];

function sniff(bytes: Uint8Array, declaredType: string) {
  const match = SIGNATURES.find((s) => s.test(bytes));
  if (match) return match;
  if (declaredType === "image/svg+xml") {
    const head = new TextDecoder().decode(bytes.slice(0, 512)).toLowerCase();
    if (head.includes("<svg")) return { mime: "image/svg+xml", ext: "svg" };
  }
  return null;
}

export class UploadError extends Error {}

export const IMAGE_TYPES = ["image/png", "image/jpeg", "image/webp", "image/gif", "image/svg+xml"];
export const PDF_TYPES = ["application/pdf"];

export async function uploadFile(
  file: File,
  options: { bucket: BucketKind; folder: string; allowed: string[]; maxBytes: number },
) {
  if (file.size === 0) throw new UploadError("Fichier vide.");
  if (file.size > options.maxBytes) {
    throw new UploadError(`Fichier trop volumineux (max ${Math.round(options.maxBytes / 1024 / 1024)} Mo).`);
  }
  const bytes = new Uint8Array(await file.arrayBuffer());
  const detected = sniff(bytes, file.type);
  if (!detected || !options.allowed.includes(detected.mime)) {
    throw new UploadError("Format de fichier non autorisé.");
  }

  await ensureBuckets();
  const key = `${options.folder}/${randomUUID()}.${detected.ext}`;
  await s3.send(
    new PutObjectCommand({
      Bucket: buckets[options.bucket],
      Key: key,
      Body: bytes,
      ContentType: detected.mime,
      CacheControl: options.bucket === "public" ? "public, max-age=31536000, immutable" : "private, no-store",
    }),
  );
  return { key, size: file.size, mime: detected.mime };
}

/** Upload depuis un buffer (scripts d'import / seed). */
export async function uploadBuffer(bucket: BucketKind, key: string, body: Uint8Array, contentType: string) {
  await ensureBuckets();
  await s3.send(new PutObjectCommand({ Bucket: buckets[bucket], Key: key, Body: body, ContentType: contentType }));
  return key;
}

export async function getFile(bucket: BucketKind, key: string) {
  await ensureBuckets();
  return s3.send(new GetObjectCommand({ Bucket: buckets[bucket], Key: key }));
}

export async function deleteFile(bucket: BucketKind, key: string | null | undefined) {
  if (!key) return;
  try {
    await s3.send(new DeleteObjectCommand({ Bucket: buckets[bucket], Key: key }));
  } catch (error) {
    console.error("[storage] suppression impossible", key, error);
  }
}

/** URL publique d'un fichier du bucket public (servi via /media). */
export function mediaUrl(key: string | null | undefined) {
  if (!key) return null;
  if (key.startsWith("/") || key.startsWith("http")) return key;
  return `/media/${key}`;
}
