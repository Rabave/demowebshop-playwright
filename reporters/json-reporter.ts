import fs from 'fs';
import path from 'path';
import type { FullConfig, FullResult, Reporter, Suite, TestCase, TestError, TestResult } from '@playwright/test/reporter';

type JsonReporterOptions = {
  outputFile?: string;
};

type SerializableError = {
  message?: string;
  stack?: string;
  value?: string;
};

type SerializableAttachment = {
  name: string;
  contentType?: string;
  path?: string;
};

type SerializableTestResult = {
  status: TestResult['status'];
  duration: number;
  errors: SerializableError[];
  attachments: SerializableAttachment[];
};

type SerializableTestCase = {
  id: string;
  title: string;
  location?: { file: string; line: number; column: number };
  projectName?: string;
  results: SerializableTestResult[];
};

type SerializableSuite = {
  title: string;
  file?: string;
  tests: SerializableTestCase[];
  suites: SerializableSuite[];
};

type SerializableReport = {
  startedAt: string;
  finishedAt?: string;
  status?: FullResult['status'];
  totalTests: number;
  stats: {
    passed: number;
    failed: number;
    skipped: number;
    timedOut: number;
    interrupted: number;
  };
  root: SerializableSuite;
};

export default class JsonReporter implements Reporter {
  private options: Required<JsonReporterOptions>;
  private report: SerializableReport;

  constructor(options?: JsonReporterOptions) {
    this.options = {
      outputFile: options?.outputFile ?? 'test-results/custom-report.json',
    };
    this.report = {
      startedAt: new Date().toISOString(),
      totalTests: 0,
      stats: { passed: 0, failed: 0, skipped: 0, timedOut: 0, interrupted: 0 },
      root: { title: 'root', tests: [], suites: [] },
    };
  }

  onBegin(config: FullConfig, suite: Suite) {
    const walk = (s: Suite): SerializableSuite => {
      return {
        title: s.title,
        file: s.location?.file,
        tests: [],
        suites: s.suites.map(walk),
      };
    };
    this.report.root = walk(suite);
  }

  onTestBegin(test: TestCase) {
    this.report.totalTests += 1;
  }

  onTestEnd(test: TestCase, result: TestResult) {
    const attachErrors = (errors: TestError[] | undefined): SerializableError[] =>
      (errors ?? []).map(e => ({ message: e.message, stack: e.stack, value: e.value }));

    const attachments: SerializableAttachment[] = (result.attachments ?? []).map(a => ({
      name: a.name,
      contentType: a.contentType,
      path: a.path,
    }));

    const entry: SerializableTestResult = {
      status: result.status,
      duration: result.duration,
      errors: attachErrors(result.errors),
      attachments,
    };

    // Find or create the serializable test under the appropriate suite
    const placeTest = (s: SerializableSuite): boolean => {
      if (s.file === test.location.file || s.title === 'root') {
        if (!s.tests.find(t => t.id === test.id)) {
          s.tests.push({
            id: test.id,
            title: test.title,
            location: { file: test.location.file, line: test.location.line, column: test.location.column },
            projectName: test.parent.project()?.name,
            results: [],
          });
        }
        const target = s.tests.find(t => t.id === test.id)!;
        target.results.push(entry);
        return true;
      }
      for (const child of s.suites) {
        if (placeTest(child)) return true;
      }
      return false;
    };
    placeTest(this.report.root);

    // Update stats
    if (result.status === 'passed') this.report.stats.passed += 1;
    else if (result.status === 'failed') this.report.stats.failed += 1;
    else if (result.status === 'skipped') this.report.stats.skipped += 1;
    else if (result.status === 'timedOut') this.report.stats.timedOut += 1;
    else if (result.status === 'interrupted') this.report.stats.interrupted += 1;
  }

  async onEnd(result: FullResult) {
    this.report.finishedAt = new Date().toISOString();
    this.report.status = result.status;
    await this.writeReport();
  }

  private async writeReport() {
    const outPath = path.resolve(this.options.outputFile);
    await fs.promises.mkdir(path.dirname(outPath), { recursive: true });
    await fs.promises.writeFile(outPath, JSON.stringify(this.report, null, 2), 'utf-8');
    // eslint-disable-next-line no-console
    console.log(`[custom-json-reporter] Wrote report to: ${outPath}`);
  }
}



