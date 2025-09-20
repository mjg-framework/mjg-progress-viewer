// export type MigrationProgress_ObjectSchema = {
//     "metadata": {
//         "timestamp": string /*e.g. "2025-08-29T00:33:51.600238326"*/,
//         "completedMigrationFQCNs": Array<string>, /*array of migration FQCNs*/
//         "inProgressMigrationFQCNs": Array<string>, /*array of migration FQCNs*/
//     },
    
//     "migrationProgress": {
//         [fqcn: string]: {
//             "fqcn": string,
//             "succeededRecordIds": Array<string | number /* int, long */>,
//             "failedRecords": Array<{
//                 "id": string | number /* int, long */,
//                 "description": string,
//                 "cause": string,
//                 "action": "IGNORE" | "RETRY",
//                 "timestamp": string,
//             }>,
//         },
//     },
    
//     "fatalErrors": Array<string>,
// }

import { z } from "zod";

// Failed record entry
const FailedRecordSchema = z.object({
  id: z.union([z.string(), z.number()]),
  description: z.string(),
  cause: z.string(),
  action: z.enum(["IGNORE", "RETRY"]),
  timestamp: z.string(), // optionally refine to ISO format
});
export type FailedRecord = z.infer<typeof FailedRecordSchema>;

// Migration details for a single FQCN
const MigrationDetailsSchema = z.object({
  fqcn: z.string(),
  succeededRecordIds: z.array(z.union([z.string(), z.number()])),
  failedRecords: z.array(FailedRecordSchema),
});

// Metadata section
const MetadataSchema = z.object({
  timestamp: z.string(),
  completedMigrationFQCNs: z.array(z.string()),
  inProgressMigrationFQCNs: z.array(z.string()),
});

// Whole object
export const MigrationProgressSchema = z.object({
  metadata: MetadataSchema,
  migrationProgress: z.record(z.string(), MigrationDetailsSchema),
  fatalErrors: z.array(z.string()),
});

// TypeScript type inferred from schema
export type MigrationProgress = z.infer<typeof MigrationProgressSchema>;






export function readMigrationProgress(obj: unknown): MigrationProgress {
  const result = MigrationProgressSchema.safeParse(obj);

  if (!result.success) {
    const prettifiedErrorMessage = z.prettifyError(result.error);
    throw new Error(prettifiedErrorMessage);
  }

  return result.data;
}
