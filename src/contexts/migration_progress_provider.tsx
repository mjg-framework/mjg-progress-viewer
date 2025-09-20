import { createContext, useContext, useState } from "react";
import { readMigrationProgress, type MigrationProgress } from "../types/migration_progress";
import { useBeforeUnload } from "../hooks/use_before_unload";

// migrationFQCN -> inputRecordId -> action
export type FailedRecordActionChange = Record<string, Record<any, "IGNORE" | "RETRY">>;

type MigrationProgressContextData = {
    migrationProgress: MigrationProgress | null;
    setMigrationProgress: (data: any) => void;
    failedRecordActionChanges: FailedRecordActionChange;
    addFailedRecordActionChange: (migrationFQCN: string, inputRecordId: string | number, previousAction: "IGNORE" | "RETRY", newAction: "IGNORE" | "RETRY") => void;
    resetFailedRecordActionChanges: () => void;
    hasAnyChange: boolean;
}

const MigrationProgressContext = createContext<MigrationProgressContextData>({
    migrationProgress: null,
    setMigrationProgress: _ignored => {},
    failedRecordActionChanges: {},
    addFailedRecordActionChange: (_ignored1, _ignored2, _ignored3, _ignored4) => {},
    resetFailedRecordActionChanges: () => {},
    hasAnyChange: false,
});

export function MigrationProgressProvider({ children }: { children: React.ReactNode }) {
    const [migrationProgress, realSetMigrationProgress] = useState<MigrationProgress | null>(null);

    function setMigrationProgress(rawData: any) {
        const data = readMigrationProgress(rawData);
        realSetMigrationProgress(data);
    }

    const [failedRecordActionChanges, setFailedRecordActionChanges] = useState<FailedRecordActionChange>({});

    function addFailedRecordActionChange(migrationFQCN: string, inputRecordId: string | number, previousAction: "IGNORE" | "RETRY", newAction: "IGNORE" | "RETRY") {
        setFailedRecordActionChanges(prev => {
            const updated = { ...prev };
            if (!updated[migrationFQCN]) {
                updated[migrationFQCN] = {};
            }
            if (previousAction !== newAction) {
                updated[migrationFQCN][inputRecordId] = newAction;
            } else {
                delete updated[migrationFQCN][inputRecordId];
                if (Object.keys(updated[migrationFQCN]).length === 0) {
                    delete updated[migrationFQCN];
                }
            }
            return updated;
        });
    }

    function resetFailedRecordActionChanges() {
        setFailedRecordActionChanges({});
    }

    const hasAnyChange = Object.keys(failedRecordActionChanges).length > 0;

    useBeforeUnload(hasAnyChange);

    return (
        <MigrationProgressContext.Provider value={{
            migrationProgress,
            setMigrationProgress,
            failedRecordActionChanges,
            addFailedRecordActionChange,
            resetFailedRecordActionChanges,
            hasAnyChange,
        }}>
            {children}
        </MigrationProgressContext.Provider>
    );
}

export const useMigrationProgress = () => useContext(MigrationProgressContext);
