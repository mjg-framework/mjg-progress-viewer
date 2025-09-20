import { Analyzer } from "../components/analyzer";
import { HomeNoProgress } from "../components/home_no_progress";
import { useMigrationProgress } from "../contexts/migration_progress_provider";

export default function Home() {
    const { migrationProgress } = useMigrationProgress();

    return <>
        <h1>mjg Migration Progress Viewer</h1>

        {
            migrationProgress
            ? <Analyzer />
            : <HomeNoProgress />
        }
    </>;
}
