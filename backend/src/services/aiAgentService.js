const fs = require('fs');
const path = require('path');
const { execFile } = require('child_process');

const repoRoot = path.resolve(__dirname, '..', '..', '..');
const agentRoot = process.env.AI_AGENT_ROOT
    ? path.resolve(process.env.AI_AGENT_ROOT)
    : path.join(repoRoot, 'civicsense-ai-agent');

const bridgeScript = process.env.AI_AGENT_BRIDGE
    ? path.resolve(process.env.AI_AGENT_BRIDGE)
    : path.join(agentRoot, 'bridge.py');

const defaultPythonPath = process.platform === 'win32'
    ? path.join(agentRoot, '.venv', 'Scripts', 'python.exe')
    : path.join(agentRoot, '.venv', 'bin', 'python');

const pythonExecutable = process.env.AI_AGENT_PYTHON
    ? path.resolve(process.env.AI_AGENT_PYTHON)
    : defaultPythonPath;

const AI_AGENT_TIMEOUT_MS = Number(process.env.AI_AGENT_TIMEOUT_MS || 180000);

const execFileAsync = (command, args, options, stdinPayload) =>
    new Promise((resolve, reject) => {
        const child = execFile(command, args, options, (error, stdout, stderr) => {
            if (error) {
                error.stdout = stdout;
                error.stderr = stderr;
                reject(error);
                return;
            }

            resolve({ stdout, stderr });
        });

        if (stdinPayload) {
            child.stdin.write(stdinPayload);
        }

        child.stdin.end();
    });

const ensureAgentRuntime = () => {
    if (!fs.existsSync(agentRoot)) {
        throw new Error(`AI agent directory not found: ${agentRoot}`);
    }

    if (!fs.existsSync(bridgeScript)) {
        throw new Error(`AI agent bridge not found: ${bridgeScript}`);
    }

    if (!fs.existsSync(pythonExecutable)) {
        throw new Error(`AI agent Python executable not found: ${pythonExecutable}`);
    }
};

const extractJsonPayload = (stdout) => {
    const trimmed = (stdout || '').trim();
    if (!trimmed) {
        throw new Error('AI agent returned an empty response.');
    }

    const lines = trimmed
        .split(/\r?\n/)
        .map((line) => line.trim())
        .filter(Boolean);

    for (let index = lines.length - 1; index >= 0; index -= 1) {
        try {
            return JSON.parse(lines[index]);
        } catch (error) {
            // Keep scanning upward for the final JSON payload.
        }
    }

    throw new Error(`Unable to parse AI agent response: ${trimmed.slice(0, 500)}`);
};

const analyzeComplaint = async (rawPost) => {
    ensureAgentRuntime();

    const payload = {
        id: rawPost._id.toString(),
        text: rawPost.text,
        imageUrl: rawPost.imageUrl || null,
        location: rawPost.location || null,
        source: rawPost.source,
    };

    const { stdout, stderr } = await execFileAsync(
        pythonExecutable,
        [bridgeScript],
        {
            cwd: agentRoot,
            timeout: AI_AGENT_TIMEOUT_MS,
            maxBuffer: 10 * 1024 * 1024,
        },
        JSON.stringify(payload)
    );

    if (stderr && stderr.trim()) {
        console.warn('[AI-Agent] stderr:', stderr.trim());
    }

    const parsed = extractJsonPayload(stdout);
    if (parsed.error) {
        throw new Error(parsed.error);
    }

    return parsed;
};

module.exports = {
    analyzeComplaint,
};
