import { useState } from "react";
import { Upload, Button, Typography, message } from "antd";
import { UploadOutlined } from "@ant-design/icons";

const { Text } = Typography;

/**
 * JsonFileUploader
 * - Uses antd's Upload component to let the user pick a single .json file
 * - DOES NOT upload the file anywhere (beforeUpload returns Upload.LIST_IGNORE)
 * - Reads the file client-side and parses it as JSON
 * - Calls handleJsonObject(parsed) as a placeholder for your custom logic
 *
 * Usage: import JsonFileUploader from './JsonFileUploader';
 * <JsonFileUploader />
 */

export default function JsonFileUploader({
  handleJsonObject,
} : {
  handleJsonObject: (parsed: any) => void
}) {
  const [fileName, setFileName] = useState<string | null>(null);

  // Called when a file is selected. We'll read it, parse JSON, and call the placeholder.
  function beforeUpload(file: File) {
    // Basic type check (some browsers set type empty, so we also check the extension)
    const isJsonMime = file.type === "application/json" || file.name.toLowerCase().endsWith(".json");
    if (!isJsonMime) {
      message.error("Please select a .json file");
      return Upload.LIST_IGNORE; // ignore the file (do not add to upload list)
    }

    const reader = new FileReader();
    reader.onload = () => {
      try {
        const text = String(reader.result ?? "");
        const parsed = JSON.parse(text);
        handleJsonObject(parsed);
        setFileName(file.name);
      } catch (err) {
        console.error("Failed to parse JSON file:", err);
        message.error("Invalid JSON file — failed to parse");
        setFileName(null);
      }
    };
    reader.onerror = (e) => {
      console.error("File read error:", e);
      message.error("Failed to read file");
    };

    reader.readAsText(file);

    // Return LIST_IGNORE to prevent antd from trying to upload the file.
    return Upload.LIST_IGNORE;
  }

  return (
    <div className="p-4 rounded-lg shadow-sm bg-white" style={{ maxWidth: 520 }}>
      <Text strong>Please open the Migration Progress JSON file</Text>
      <div className="mt-3">
        <Upload
          accept=".json,application/json"
          beforeUpload={beforeUpload}
          maxCount={1}
          showUploadList={false}
        >
          <Button icon={<UploadOutlined />}>Select JSON file</Button>
        </Upload>
      </div>

      <div className="mt-3">
        {fileName ? (
          <Text type="secondary">Selected file: {fileName}</Text>
        ) : (
          <Text type="secondary">No file selected</Text>
        )}
      </div>

      <div className="mt-4 text-sm text-gray-500">
        <Text>Note: the file is read and parsed in the browser — it is not uploaded anywhere.</Text>
      </div>
    </div>
  );
}
