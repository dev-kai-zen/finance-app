export { db, sqliteDatabase } from './client';
export type { AppDatabase, DbContext, DatabaseTransaction } from './client';
export { DatabaseProvider } from './database-provider';
export { runSafeMigrations, useAppMigrations } from './migrator';
export type { MigrationsConfig, MigrationState } from './migrator';
export {
  announceDatabaseReplacement,
  getDatabaseReplacementGeneration,
  subscribeToDatabaseReplacement,
} from './database-replacement';
export {
  createDatabaseSnapshot,
  withSnapshotDatabase,
  isDatabaseReplacing,
  isDatabaseRollbackError,
  replaceDatabaseFromSnapshot,
  setDatabaseReplacing,
  withDatabaseSnapshotLock,
} from './snapshot';
export type { ReplaceDatabaseResult } from './snapshot';
export {
  APP_RESET_USER_DATA_TABLE_NAMES,
  QUICK_SYNC_WATCHED_TABLE_NAME_SET,
  QUICK_SYNC_WATCHED_TABLE_NAMES,
  USER_DATA_TABLE_NAME_SET,
  USER_DATA_TABLE_NAMES,
} from './user-data-tables';
export * from './schema';
