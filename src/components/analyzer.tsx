import JsonView from "@uiw/react-json-view";
import { useMigrationProgress } from "../contexts/migration_progress_provider";
import { Button, Card, Checkbox, Collapse, Select, Spin, type CollapseProps } from "antd";
import { useState } from "react";
import { summarizeMigrationProgress } from "../utils/migration_progress_summary";
import TextArea from "antd/es/input/TextArea";
import type { FailedRecord } from "../types/migration_progress";
import _ from "lodash";

export function Analyzer() {
    return <div>
        <JSONContent />
        <MigrationProgressSummary />
        <MigrationReports />
    </div>;
}

function MigrationReports() {
    const { migrationProgress, setMigrationProgress, failedRecordActionChanges, hasAnyChange, resetFailedRecordActionChanges } = useMigrationProgress();

    const saveUpdatedJSON = () => {
        const mp = _.cloneDeep(migrationProgress);
        if (!mp) return;

        for (const [migrationFQCN, failedRecordDict] of Object.entries(failedRecordActionChanges)) {
            const migrationDetails = mp.migrationProgress[migrationFQCN];
            if (!migrationDetails) continue;

            for (const [failedRecordId, newAction] of Object.entries(failedRecordDict)) {
                const failedRecord = migrationDetails.failedRecords.find(fr => fr.id === failedRecordId);
                if (failedRecord) {
                    failedRecord.action = newAction;
                }
            }
        }

        const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(mp, null, 2));
        const downloadAnchorNode = document.createElement('a');
        downloadAnchorNode.setAttribute("href", dataStr);
        downloadAnchorNode.setAttribute("download", "migration_progress_updated.json");
        document.body.appendChild(downloadAnchorNode); // required for firefox
        downloadAnchorNode.click();
        downloadAnchorNode.remove();

        setMigrationProgress(mp);
        resetFailedRecordActionChanges();
    };

    const migrationFQCNs = Object.keys(
        migrationProgress?.migrationProgress ?? {}
    );

    for (const completedFQCN of migrationProgress?.metadata?.completedMigrationFQCNs ?? []) {
        if (!migrationFQCNs.includes(completedFQCN)) {
            migrationFQCNs.push(completedFQCN);
        }
    }
    for (const inProgressFQCN of migrationProgress?.metadata?.inProgressMigrationFQCNs ?? []) {
        if (!migrationFQCNs.includes(inProgressFQCN)) {
            migrationFQCNs.push(inProgressFQCN);
        }
    }

    const collapseItems: CollapseProps["items"] = migrationFQCNs
        .map((migrationFQCN, index) => {
            const migrationDetails = migrationProgress?.migrationProgress?.[migrationFQCN];
            const numSucceededRecords = migrationDetails?.succeededRecordIds?.length ?? 0;
            const numFailedRecords = migrationDetails?.failedRecords.length ?? 0;
            return {
                key: migrationFQCN,
                label: <>
                    <span>{index + 1}{". "}</span>
                    <b>{
                        migrationDetails?.failedRecords?.length
                            ? <span style={{ color: 'red' }}>{migrationFQCN}</span>
                            : <span style={{ color: 'green' }}>{migrationFQCN}</span>
                    }</b>
                </>,
                children: <div>
                    <p><strong>Succeeded Records:</strong> {numSucceededRecords}</p>
                    <p><strong>Failed Records:</strong> {numFailedRecords}</p>
                    {numFailedRecords ? (
                        <div>
                            <strong>Failed Records Details:</strong>
                            <ul>
                                {migrationDetails?.failedRecords?.map?.((failedRecord, index) => (
                                    <li key={index}>
                                        <p>{`Record ${index + 1}/${numFailedRecords}`}</p>
                                        <FailedRecordContainer migrationFQCN={migrationFQCN} failedRecord={failedRecord} />
                                    </li>
                                ))}
                            </ul>
                        </div>
                    ) : null}
                </div>,
            };
        });

    return <div>
        <h2>Reports per Migrations</h2>

        <div>
            <div style={{ fontStyle: 'italic', fontSize: '0.8em' }}>
                <p>
                    <span style={{ color: 'red' }}>Red-colored migrations are those having failed records.</span>
                    <span style={{ color: 'green', marginLeft: 8 }}>Green-colored migrations are those with no failed records.</span>
                </p>

                <p>When you change the action for some failed records, be sure to save the JSON file back so that mjg could pick it up the next run.</p>
            </div>
            <Button
                onClick={saveUpdatedJSON}
                disabled={!migrationProgress}
                type="primary"
            >
                Save updated JSON file
            </Button>
            {hasAnyChange ? <span style={{ color: 'orange' }}>{"(modified)"}</span> : <span style={{ color: 'gray' }}>{"(not modified)"}</span>}

            <Collapse style={{
                marginTop: '1em',
            }} items={collapseItems} />
        </div>
    </div>;
}

function FailedRecordContainer({
    migrationFQCN,
    failedRecord,
}: {
    migrationFQCN: string,
    failedRecord: FailedRecord,
}) {
    const { addFailedRecordActionChange } = useMigrationProgress();
    const [action, setAction] = useState(failedRecord.action);

    const dirty = action !== failedRecord.action;

    return <Card title={<span color="red">{`ID: ${failedRecord.id}`}</span>}>
        <p><strong>Description:</strong> <code>{failedRecord.description}</code></p>
        <p><strong>Timestamp:</strong> {new Date(failedRecord.timestamp).toLocaleString()}</p>
        <p><strong>Cause:</strong></p>
        <TextArea value={failedRecord.cause} readOnly style={{ maxHeight: '50vh', minHeight: '7em', fontFamily: 'monospace' }} />
        <p>
            <strong>Action:</strong>
            <Select
                options={[
                    { value: 'RETRY', label: 'RETRY' },
                    { value: 'IGNORE', label: 'IGNORE' },
                ]}
                value={action}
                onChange={newAction => {
                    addFailedRecordActionChange(migrationFQCN, failedRecord.id, failedRecord.action, newAction);
                    setAction(newAction);
                }}
            />
            {dirty ? <span style={{ color: 'orange', marginLeft: 8 }}>{"(modified)"}</span> : <span style={{ color: 'gray', marginLeft: 8 }}>{"(not modified)"}</span>}
        </p>
    </Card>;
}

function MigrationProgressSummary() {
    const { migrationProgress } = useMigrationProgress();

    if (!migrationProgress) {
        return <div>No migration progress data loaded.</div>;
    }

    const summary = summarizeMigrationProgress(migrationProgress);

    return <div>
        <h2>Migration Progress Summary</h2>

        <ul>
            <li><strong>Status:</strong> {summary.status}</li>
            <li><strong>Started at:</strong> {new Date(summary.startedAt).toLocaleString()}</li>
            <li><strong>Completed Migrations:</strong> {summary.numCompletedMigrations}</li>
            <li><strong>In-Progress Migrations:</strong> {summary.numInProgressMigrations}</li>
            <li><strong>Processed Records:</strong> {summary.numProcessedRecords}</li>
            <li><strong>Failed Records:</strong> {summary.numFailedRecords}</li>
            <li><strong>Global Fatal Errors:</strong> {summary.numGlobalFatalErrors}</li>
        </ul>
    </div>;
}

function JSONContent() {
    const { migrationProgress } = useMigrationProgress();
    const [viewJSONContent, setViewJSONContent] = useState(false);
    const [isJSONContentLoading, setIsJsonContentLoading] = useState(false);

    return <div>
        <h2>JSON Content</h2>
        <Checkbox value={viewJSONContent} onChange={e => {
            if (e.target.checked) {
                setIsJsonContentLoading(true);
            } else {
                setIsJsonContentLoading(false);
            }
            setTimeout(() => setViewJSONContent(e.target.checked), 100);
        }}>View full JSON content</Checkbox>
        {isJSONContentLoading && <Spin size="small" style={{ marginLeft: 8 }} />}

        {viewJSONContent &&
            <div style={{
                border: '1px solid #ccc', borderRadius: 4, padding: 8, backgroundColor: '#f9f9f9',
                maxHeight: '60vh',
                overflow: 'auto',
            }}>
                <JsonView value={migrationProgress ?? undefined} />
                <OnMount onMount={() => setIsJsonContentLoading(false)} />
            </div>
        }
    </div>;
}

function OnMount({ onMount }: { onMount: () => void }) {
    useState(() => {
        onMount();
        return;
    });
    return null;
}
