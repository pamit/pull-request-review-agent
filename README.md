# GitHub pull request review agent

A pull request code review agent using Google AI, Ollama, and Anthropic.

## Setup

```bash
# 1. Install deps
npm install

# 2. Set your tokens
export GITHUB_TOKEN=ghp_xxx
# Google AI: https://aistudio.google.com
export GOOGLE_AI_API_KEY=AIxxx
# Anthropic
# export ANTHROPIC_API_KEY=sk-ant-xxx

# 3. Run it
node server.js

# 4. Expose it publicly (for GitHub webhooks)
npx ngrok http 3000

# 5. Add the webhook in GitHub:
# Repo → Settings → Webhooks → Add webhook
# URL: https://your-ngrok-url/webhook
# Events: Pull requests
```

## Logs

```bash
Acknowledging pull request XX to GitHub...
Processing pull request XX for OWNER/REPO in background...
Getting pull diff for OWNER/REPO#XX
Pull diff response: OK
Calling local Ollama for pull request review...
AI response received
Formatting review...
Posting review for OWNER/REPO#XX
Review response: OK
Successfully posted review for pull request XX
```

## Sample review

https://github.com/pamit/rails-graphql-react-blog/pull/54

