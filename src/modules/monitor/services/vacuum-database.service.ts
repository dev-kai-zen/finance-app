import {
  isDatabaseReplacing,
  withDatabaseSnapshotLock,
} from "@/infrastructure/database";
import { isDevModeAllowed } from "@/utils/dev-mode";
import { vacuumDatabase as runVacuumDatabase } from "../repositories/monitor.repository";

const REPLACING_ERROR_MESSAGE =
  "Database restore or reset is in progress. Try VACUUM again after it completes.";

export async function vacuumMonitorDatabase(): Promise<void> {
  if (!isDevModeAllowed()) {
    throw new Error("SQLite Monitor is not available in this build.");
  }

  if (isDatabaseReplacing()) {
    throw new Error(REPLACING_ERROR_MESSAGE);
  }

  await withDatabaseSnapshotLock(async () => {
    if (isDatabaseReplacing()) {
      throw new Error(REPLACING_ERROR_MESSAGE);
    }
    await runVacuumDatabase();
  });
}
