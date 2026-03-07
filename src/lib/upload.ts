import { createClient } from "@/lib/supabase/client";

const ALLOWED_TYPES = ["image/jpeg", "image/png", "image/webp"];
const MAX_SIZE_BYTES = 5 * 1024 * 1024; // 5 MB

const MIME_TO_EXT: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
};

export async function uploadImage(
  file: File,
  bucket: string,
  path: string
): Promise<string> {
  if (!ALLOWED_TYPES.includes(file.type)) {
    throw new Error("Formato inválido. Use JPG, PNG ou WebP.");
  }

  if (file.size > MAX_SIZE_BYTES) {
    throw new Error("A imagem deve ter no máximo 5 MB.");
  }

  const ext = MIME_TO_EXT[file.type] ?? "jpg";
  const fileName = `${path}/${crypto.randomUUID()}.${ext}`;

  const supabase = createClient();

  const { error } = await supabase.storage
    .from(bucket)
    .upload(fileName, file, { upsert: false, contentType: file.type });

  if (error) {
    throw new Error(`Erro ao fazer upload: ${error.message}`);
  }

  const { data } = supabase.storage.from(bucket).getPublicUrl(fileName);

  return data.publicUrl;
}
