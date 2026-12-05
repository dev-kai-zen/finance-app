import { DeviceEventEmitter } from "react-native";
import { invalidateExperiencePreferencesCache } from "@/modules/settings";
import { executeRawQuery } from "../repositories/monitor.repository";
import type {
  ExecuteMonitorQueryOptions,
  QueryResult,
} from "../types/monitor.types";

export const MONITOR_MUTATION_SOURCE_ID = "sqlite-monitor";

export function executeMonitorQuery(
  rawSql: string,
  options: ExecuteMonitorQueryOptions = {},
): QueryResult {
  const result = executeRawQuery(rawSql, options);

  if (result.isWrite) {
    try {
      if (typeof invalidateExperiencePreferencesCache === "function") {
        invalidateExperiencePreferencesCache();
      }
    } catch {
      // Best-effort cache invalidation after manual dev write.
    }
    try {
      DeviceEventEmitter.emit("FINANCE_APP_TRANSACTION_MUTATED", {
        sourceId: MONITOR_MUTATION_SOURCE_ID,
      });
    } catch {
      // Best-effort screen refresh signal after manual dev write.
    }
  }

  return result;
}
