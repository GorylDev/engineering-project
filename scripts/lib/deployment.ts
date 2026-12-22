import { databaseUrlSchema } from "../../src/config/environment";

function connection(value: string | undefined) {
  const validated = databaseUrlSchema.safeParse(value);
  if (!validated.success) throw new Error("Brak poprawnego adresu PostgreSQL na Vercelu.");
  const url = new URL(validated.data);
  if (
    !["require", "verify-full"].includes(url.searchParams.get("sslmode") ?? "") ||
    !url.hostname.endsWith(".neon.tech") ||
    url.searchParams.has("host")
  ) {
    throw new Error("Oczekiwano połączenia TLS z bazą Neon.");
  }
  return url;
}

export function deploymentDatabase(env: Record<string, string | undefined>) {
  if (env.VERCEL !== "1") throw new Error("Operacja dostępna tylko na Vercelu.");
  if (env.VERCEL_ENV === "preview") return null;
  if (
    env.VERCEL_ENV !== "production" ||
    env.VERCEL_PROJECT_NAME !== "olfunara" ||
    env.VERCEL_GIT_COMMIT_REF !== "main"
  ) {
    throw new Error("Migracje wymagają produkcyjnego wdrożenia Olfunary z gałęzi main.");
  }

  const pooled = connection(env.DATABASE_URL);
  const direct = connection(env.DATABASE_URL_UNPOOLED);
  if (
    pooled.hostname !== direct.hostname.replace(".", "-pooler.") ||
    pooled.pathname !== direct.pathname ||
    pooled.username !== direct.username
  ) {
    throw new Error("Połączenia aplikacji i migracji muszą wskazywać tę samą bazę.");
  }

  return { direct: direct.href, pooled: pooled.href };
}
