---
on:
  roles: all
  workflow_dispatch:

github-app:
  client-id: ${{ vars.FACTORY_APP_CLIENT_ID }}
  private-key: ${{ secrets.FACTORY_APP_PRIVATE_KEY }}

engine:
  id: claude
  model: claude-haiku-5-5
  env:
    ANTHROPIC_API_KEY: ${{ secrets.ANTHROPIC_API_KEY }}
    CLAUDE_CODE_DISABLE_1M_CONTEXT: "1"

permissions:
  contents: read

network:
  allowed:
    - defaults

timeout-minutes: 15
max-ai-credits: 20

tools:
  bash: [":*"]

safe-outputs:
  noop:
  threat-detection: false

pre-agent-steps:
  - name: Mint a token that may report checks
    id: probe-token
    uses: actions/create-github-app-token@d72941d797fd3113feb6b93fd0dec494b13a2547 # v1
    with:
      app-id: ${{ vars.FACTORY_APP_CLIENT_ID }}
      private-key: ${{ secrets.FACTORY_APP_PRIVATE_KEY }}
      permission-checks: write
      owner: ${{ github.repository_owner }}
      repositories: ${{ github.event.repository.name }}
  - name: Start the live-progress sidecar
    shell: bash
    env:
      GH_TOKEN: ${{ steps.probe-token.outputs.token }}
      SHA: ${{ github.sha }}
    run: |
      cat > /tmp/probe-sidecar.sh << 'EOF'
      #!/usr/bin/env bash
      check=$(gh api -X POST "repos/$GITHUB_REPOSITORY/check-runs" -f name="probe/live-progress" -f head_sha="$SHA" -f status=in_progress --jq .id)
      echo "check $check" >> /tmp/probe-sidecar.log
      n=0
      while true; do
        n=$((n+1))
        log=/tmp/gh-aw/agent-stdio.log
        usage=$(find /tmp/gh-aw -name token-usage.jsonl 2>/dev/null | head -1)
        bytes=$(stat -c%s "$log" 2>/dev/null || echo none)
        tools=$(grep -c '"type":"tool_use"' "$log" 2>/dev/null || echo 0)
        last=$(grep -o '"name":"[A-Za-z_]*","input":{"command":"[^"]\{0,60\}' "$log" 2>/dev/null | tail -1)
        reqs=$( [ -n "$usage" ] && wc -l < "$usage" || echo none)
        credits=$( [ -n "$usage" ] && tail -1 "$usage" | grep -o '"ai_credits_total":[0-9.]*' || echo none)
        line="$(date -u +%T) tick=$n stdio_bytes=$bytes tool_uses=$tools usage_file=${usage:-none} requests=$reqs $credits last=$last"
        echo "$line" >> /tmp/probe-sidecar.log
        if [ $((n % 3)) -eq 0 ]; then
          code=$(gh api -X PATCH "repos/$GITHUB_REPOSITORY/check-runs/$check" -f "output[title]=Live probe tick $n" -f "output[summary]=$line" --silent -i 2>&1 | head -1)
          echo "  patch: $code" >> /tmp/probe-sidecar.log
        fi
        sleep 5
      done
      EOF
      chmod +x /tmp/probe-sidecar.sh
      nohup setsid /tmp/probe-sidecar.sh > /dev/null 2>&1 &
      echo $! > /tmp/probe-sidecar.pid
      sleep 3
      cat /tmp/probe-sidecar.log
      echo "docker: $(docker ps --format '{{.Names}}' | tr '\n' ' ')"

post-steps:
  - name: What the sidecar saw while the agent ran
    if: always()
    shell: bash
    run: |
      echo "sidecar alive: $(kill -0 "$(cat /tmp/probe-sidecar.pid)" 2>/dev/null && echo yes || echo no)"
      cat /tmp/probe-sidecar.log
      find /tmp/gh-aw -name token-usage.jsonl -exec ls -la {} \;
      echo "can stop the agent's containers: $(docker ps -a --format '{{.Names}}' | tr '\n' ' ') sudo=$(sudo -n true 2>/dev/null && echo yes || echo no)"
---

# Live progress probe

Run these three bash commands one at a time, each as its own tool call, and
wait for each to finish before the next:

1. `sleep 25 && echo one`
2. `sleep 25 && echo two`
3. `sleep 25 && echo three`

Then call the `noop` safe output with the message "probe done".
