import { deploymentDatabase } from "./lib/deployment";
import { runLocalBinary } from "./lib/run-command";
import { createDatabaseClient } from "../src/server/database-client";
import { seedDemoCatalog } from "../src/modules/catalog/server/demo-data";
import { listDemonstrationPerfumes } from "../src/modules/catalog/server/queries";

async function deploy() {
  const target = deploymentDatabase(process.env);
  if (!target) {
    console.info("Podgląd pomija migracje i import katalogu.");
    return;
  }

  await runLocalBinary(
    "node_modules/prisma/build/index.js",
    ["migrate", "deploy", "--config", "prisma.config.ts"],
    { ...process.env, DATABASE_URL: target.direct },
  );

  const database = createDatabaseClient(target.pooled);
  try {
    const { added, preserved } = await seedDemoCatalog(database);
    const profiles = await listDemonstrationPerfumes(database);
    console.info(
      `Dodano ${added} profili. Zachowano ${preserved}. Widocznych w katalogu: ${profiles.length}.`,
    );
  } finally {
    await database.$disconnect();
  }
}

deploy().catch(() => {
  console.error("Wdrożenie bazy nie powiodło się. Sprawdź cel, połączenia Neon i migracje.");
  process.exitCode = 1;
});
