import * as fs from 'fs';
import * as path from 'path';

// The schemas in content/schemas/ are committed source, owned by this repo.
// This script only writes the sample submissions in content/templates/.
const TEMPLATE_OUTPUT_DIR = path.resolve(__dirname, '../content/templates');

const GSB_TEMPLATE_PATH = path.join(TEMPLATE_OUTPUT_DIR, 'gsb-submission.json');
const BENCHMARK_TEMPLATE_PATH = path.join(TEMPLATE_OUTPUT_DIR, 'benchmark-submission.json');

function main() {
  try {
    // Ensure the output directory exists
    if (!fs.existsSync(TEMPLATE_OUTPUT_DIR)) {
      fs.mkdirSync(TEMPLATE_OUTPUT_DIR, { recursive: true });
    }

    // 1. Generate gsb-submission.json template
    const gsbTemplate = {
      "benchmark": "Gaia Skill Bench",
      "version": "1.0",
      "model": {
        "name": "Gaia-Agent-v1",
        "creator": "Gaia Research"
      },
      "pillars": {
        "performance": {
          "score": 85.0,
          "weight": 0.4
        },
        "reliability": {
          "score": 90.0,
          "weight": 0.3
        },
        "triggering": {
          "score": 75.0,
          "weight": 0.2
        },
        "efficiency": {
          "score": 95.0,
          "weight": 0.1
        },
        "overallScore": 85.5
      },
      "runManifest": {
        "seeds": [42, 1337, 9000],
        "modelRevision": "git:8fa3b2c",
        "containerSha": "sha256:d554a9382103f6fdf3e2b2f6efd4206e053f3e2b10166e40938f3210166e4f3a",
        "envHash": "sha256:1f1a5b8a5d3f2a1b9c8d7e6f0a9b8c7d6e5f4a3b2c1d0e9f8a7b6c5d4e3f2a1b",
        "rawScores": {
          "task_001": 1.0,
          "task_002": 0.0,
          "task_003": 1.0
        },
        "signature": "sig:ed25519:abcdef1234567890abcdef1234567890"
      }
    };
    fs.writeFileSync(GSB_TEMPLATE_PATH, JSON.stringify(gsbTemplate, null, 2), 'utf-8');
    console.log(`Generated template: ${GSB_TEMPLATE_PATH}`);

    // 2. Generate benchmark-submission.json template
    const benchmarkTemplate = {
      "benchmark": "GAIA",
      "version": "1.0.1",
      "model": {
        "name": "Gaia-Agent-v1",
        "revision": "git:8fa3b2c",
        "provider": "Gaia Research"
      },
      "metrics": {
        "primary": {
          "name": "accuracy",
          "value": 42.5
        },
        "level_1_accuracy": 68.2,
        "level_2_accuracy": 40.1,
        "level_3_accuracy": 19.2
      },
      "reproducibleManifest": {
        "seeds": [42],
        "containerSha": "sha256:d554a9382103f6fdf3e2b2f6efd4206e053f3e2b10166e40938f3210166e4f3a",
        "envHash": "sha256:1f1a5b8a5d3f2a1b9c8d7e6f0a9b8c7d6e5f4a3b2c1d0e9f8a7b6c5d4e3f2a1b",
        "signature": "sig:ed25519:abcdef1234567890abcdef1234567890"
      }
    };
    fs.writeFileSync(BENCHMARK_TEMPLATE_PATH, JSON.stringify(benchmarkTemplate, null, 2), 'utf-8');
    console.log(`Generated template: ${BENCHMARK_TEMPLATE_PATH}`);

  } catch (error) {
    console.error('Error generating templates:', error);
    process.exit(1);
  }
}

main();
