#! /usr/bin/env node
import { Command } from "commander";
import { Downloader, DOWNLOAD_BASE_URL, DEFAULT_FALLBACK_MIRRORS } from "./downloader.js";
import * as pkg from '../package.json';
const program = new Command();
interface CliOptions {
    project: string;
    dir: string;
    concurrency: number;
    timeout: number;
    mirror: string;
    fallback: string[];
    paths: string[];
}
program
    .name(pkg.name)
    .description(pkg.description)
    .version(pkg.version)
    .requiredOption('-p, --project <project>', 'SourceForge project name')
    .option('-d, --dir [dir]', 'Directory to save downloaded files', './files')
    .option('-c, --concurrency [number]', 'Number of concurrent downloads', (value) => parseInt(value, 10), 4)
    .option('-t, --timeout [ms]', 'Request timeout in milliseconds', (value) => parseInt(value, 10), 10000)
    .option('--mirror [url]', 'Download mirror base URL, e.g. https://nchc.dl.sourceforge.net', DOWNLOAD_BASE_URL)
    .option('--fallback [urls]', 'Fallback mirrors (comma-separated), tried in order on failure', (value) => value.split(',').map((s: string) => s.trim()).filter(Boolean), DEFAULT_FALLBACK_MIRRORS)
    .requiredOption('-P, --paths <paths...>', 'Paths to download, e.g., /os/Recalbox_-_Pi0-1')
    .action(async (options: CliOptions) => {
        const downloader = new Downloader({
            paths: options.paths,
            project: options.project,
            saveDir: options.dir,
            concurrency: options.concurrency,
            reqTimeoutMs: options.timeout,
            baseUrl: options.mirror,
            fallbackMirrors: options.fallback,
        });
        try {
            await downloader.download();
            console.log('All downloads completed.');
        } catch (error) {
            console.error('Download failed:', error);
            process.exit(1);
        }
        process.exit(0);
    });
program.parse(process.argv);
// If no arguments are provided, display help
if (process.argv.length <= 2) {
    program.outputHelp();
    process.exit(0);
}
