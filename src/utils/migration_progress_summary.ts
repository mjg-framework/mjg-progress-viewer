import type { MigrationProgress } from "../types/migration_progress";

export type MigrationProgressSummary = {
    status: string;
    startedAt: string;
    numCompletedMigrations: number;
    numInProgressMigrations: number;
    numProcessedRecords: number;
    numFailedRecords: number;
    numGlobalFatalErrors: number;
};

export function summarizeMigrationProgress(
    migrationProgress: MigrationProgress,
): MigrationProgressSummary {
    const summary: MigrationProgressSummary = {
        status: "",
        startedAt: migrationProgress.metadata.timestamp,
        numCompletedMigrations: migrationProgress.metadata.completedMigrationFQCNs.length,
        numInProgressMigrations: migrationProgress.metadata.inProgressMigrationFQCNs.length,
        numGlobalFatalErrors: migrationProgress.fatalErrors.length,

        numProcessedRecords: 0,
        numFailedRecords: 0,
    }

    const errorStatuses: string[] = [];

    for (const migrationFQCN of Object.keys(migrationProgress.migrationProgress)) {
        const migrationDetails = migrationProgress.migrationProgress[migrationFQCN];
        summary.numProcessedRecords += migrationDetails.succeededRecordIds.length;
        summary.numFailedRecords += migrationDetails.failedRecords.length;
    }

    if (summary.numGlobalFatalErrors > 0) {
        errorStatuses.push("HAS FATAL ERRORS");
    }
    if (summary.numFailedRecords > 0) {
        errorStatuses.push("HAS FAILED RECORDS");
    }

    const errorStatus = errorStatuses.join(" ; ");
    if (errorStatus.length > 0) {
        summary.status = errorStatus;
    } else {
        summary.status = "OK";
    }

    return summary;
}
