import JsonFileUploader from "./json_file_uploader";
import { useMigrationProgress } from "../contexts/migration_progress_provider";
import { useState } from "react";
import { Modal } from "antd";
import TextArea from "antd/es/input/TextArea";
import JsonView from '@uiw/react-json-view';

export function HomeNoProgress() {
    const { setMigrationProgress } = useMigrationProgress();

    const [error, setError] = useState<string | null>(null);
    const [fullPayload, setFullPayload] = useState<any>(null);

    const handleJsonObject = (rawParsed: any) => {
        setError(null);
        setFullPayload(rawParsed);
        try {
            setMigrationProgress(rawParsed);
        } catch (e: any) {
            setError(e?.message ?? String(e));
            throw e;
        }
    };

    return <>
        <JsonFileUploader handleJsonObject={handleJsonObject} />

        <Modal
            title="Error"
            open={error !== null}
            onOk={() => setError(null)}
            onCancel={() => setError(null)}
            okText="OK"
            cancelButtonProps={{ style: { display: "none" } }} // hide Cancel button
        >
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1em', maxHeight: '70vh', overflowY: 'auto' }}>
                <label>{"Error(s) processing the JSON file:"}</label>
                <TextArea value={error ?? ''} autoSize readOnly style={{ minHeight: '15vh' }} />

                <label>Full JSON payload:</label>
                <div style={{ border: '1px solid #ccc', borderRadius: 4, padding: 8, backgroundColor: '#f9f9f9', height: '100%' }}>
                    <JsonView value={fullPayload} />
                </div>
            </div>
        </Modal>
    </>;
}
