# Set up Grip and record a demo

You are a coding agent.
Grip is a macOS app that turns a web page you drive into a polished video: it glides the cursor, shows each click, and marks each step.
Follow these steps in order, then put the video in the pull request of the change you are working on.

Run every command yourself.
Ask the user only to approve the first upload or to sign in, and do not wait on a command that needs them.

## 1. Check the machine

Grip runs on macOS 15 or later on Apple silicon.

```sh
sw_vers -productVersion   # 15.0 or later
uname -m                  # arm64
```

If either check fails, stop and report `blocked: Grip needs macOS 15 or later on Apple silicon`.

## 2. Install Grip if it is missing

```sh
if [ ! -d /Applications/Grip.app ]; then
  tmp=$(mktemp -d)
  curl -fsSL https://bestboy.dev/download/grip -o "$tmp/Grip.dmg"
  hdiutil attach -nobrowse -quiet -mountpoint "$tmp/mnt" "$tmp/Grip.dmg"
  cp -R "$tmp/mnt/Grip.app" /Applications/
  hdiutil detach -quiet "$tmp/mnt"
fi
```

Grip is signed and notarized, so it opens without a prompt, and it updates itself after this.

## 3. Add Grip to your tools

Skip this step if a `grip` MCP server is already in your tools.
Otherwise run the line for the agent you are, at user scope, so Grip works in every project.
Keep the user's other MCP servers as they are.

| Agent | Command |
| --- | --- |
| Claude Code | `claude mcp add --scope user grip -- /Applications/Grip.app/Contents/Resources/grip-mcp` |
| Codex | `codex mcp add grip -- /Applications/Grip.app/Contents/Resources/grip-mcp` |
| Gemini CLI | `gemini mcp add --scope user grip /Applications/Grip.app/Contents/Resources/grip-mcp` |
| VS Code (GitHub Copilot) | Add `"grip": { "type": "stdio", "command": "/Applications/Grip.app/Contents/Resources/grip-mcp", "args": [], "tools": ["*"] }` under `mcpServers` in `~/.copilot/mcp-config.json` |
| VS Code, in its own user profile | `code --add-mcp '{"name":"grip","type":"stdio","command":"/Applications/Grip.app/Contents/Resources/grip-mcp","args":[]}'` |
| Devin CLI | `devin mcp add -s user grip -- /Applications/Grip.app/Contents/Resources/grip-mcp` |
| Devin Desktop (formerly Windsurf) | Add `"grip": { "command": "/Applications/Grip.app/Contents/Resources/grip-mcp", "args": [], "env": {} }` under `mcpServers` in `~/.config/devin/mcp_config.json` |
| Grok Build (formerly Cursor) | Add `"grip": { "command": "/Applications/Grip.app/Contents/Resources/grip-mcp" }` under `mcpServers` in `~/.cursor/mcp.json` |
| Zed | Add `"grip": { "command": "/Applications/Grip.app/Contents/Resources/grip-mcp", "args": [], "env": {} }` under `context_servers` in `~/.config/zed/settings.json` |
| Any other MCP client | Add a stdio server named `grip` whose command is `/Applications/Grip.app/Contents/Resources/grip-mcp` |

Most agents load a new MCP server only in the next session.
Do not wait for it: Grip's CLI runs the same tools now.

```sh
/Applications/Grip.app/Contents/Resources/grip                       # lists the tools
/Applications/Grip.app/Contents/Resources/grip <tool> '<json input>'  # runs one
/Applications/Grip.app/Contents/Resources/grip <tool> < input.json    # reads the input from stdin
```

## 4. Record a demo

1. Make sure the page with the change is running, for example the dev server on localhost.
   With no change in progress, record the app's main flow to prove Grip works.
2. Write the steps a person takes to see the change: what to click, what to type, what to wait for.
   Use the selectors your tests use: CSS, or `text=Deploy` for visible text.
   Keep it under 30 seconds: one flow, start to finish.
3. Record it.

With the MCP tool:

```json
record_demo({
  "url": "http://localhost:3000/deployments",
  "title": "Deploy from the list",
  "steps": [
    { "click": "text=Deploy", "say": "Deploy from the list" },
    { "wait": "text=Building" },
    { "wait": "text=Ready", "say": "It updates live" }
  ],
  "share": true
})
```

With the CLI, put the same input in a file:

```sh
/Applications/Grip.app/Contents/Resources/grip record_demo < demo.json
```

Grip answers after 45 s at most.
While the answer's `state` is `running`, the work goes on: call `export_status` with its `id` until the state is `done` or `failed`.

By default the demo shows the whole page.
Grip zooms on the steps only when the user turned on Auto zoom in its Settings, and only where the page's text shows smaller than the strength picked there asks for.
At the default page size, 1440 × 900, and with no preset, the starting strength, Subtle, plays the demo wide, Balanced zooms to 1.3×, and Close to 1.65×.
To zoom on a click yourself, call `edit_project` with an `add_zoom` edit on the demo's project, then `export_project` or `share_project`.

The MP4 and the GIF go to the folder Grip last exported to, or to the Desktop when there is none yet, and the answer gives both paths.
Grip puts no size limit on them, or on an `export_project` file, so check the size before you attach one where there is a limit.

4. Look at the frame Grip returns for each step: an image with the MCP tool, a file path with the CLI.
   If a frame does not show the change, fix the steps and record again.
   If a step fails, Grip stops and names it: fix that step and record again.

## 5. Put the demo in the pull request

Add the link under a `## Demo` heading at the top of the pull request description:

```markdown
## Demo

[Deploy from the list](https://bestboy.dev/v/x7Kq2mP9aB3c), recorded with Grip.
```

On GitHub, `gh pr edit <number> --body-file <file>` updates the description.
Post the same link in the issue and the team's channel when the user asks: they show its poster and title.

## 6. Answer your team's feedback

When the user asks you to work on the feedback, read it with `get_feedback({ "link": "<share link>" })`.
Each thread has its moment in the video, the spot on the frame it points at, who wrote it, and its replies.
Fix what the threads ask for.
Record the demo again with `"link": "<share link>"` added: the new video becomes the link's next version, so every place the link was posted shows the fix.
Then answer each thread with `reply_feedback`:

```json
reply_feedback({
  "link": "https://bestboy.dev/v/x7Kq2mP9aB3c",
  "replies": [
    { "comment": "<thread id>", "text": "Fixed: Deploy now locks while it runs. Version 2 shows it.", "resolve": true }
  ]
})
```

Resolve a thread only when the change does what it asks.
When you cannot do what a thread asks, reply with why and leave it open.

## 7. Report

End with this block, and nothing after it:

```
Grip: ready | waiting for sign-in | blocked: <reason>
Tools: loaded | next session (used the CLI)
Demo: <share link or file path>, <seconds> s, <steps passed>/<steps>
Pull request: <link> | none
```

## Rules

- A share link uploads the video to bestboy.dev, where anyone with the link can watch it.
  With `"private": true` beside `share`, only the user's team and people sent the exact link can watch.
  `share_project` takes `private` too: without it, the link is as private as the project's newest video link that still exists, and public for a project never shared.
  After a private link is deleted, the next one can be public, so pass `"private": true` whenever the video must stay private.
  Ask the user once before the first upload in a project, and never share a page that shows secrets or customer data.
- If Grip answers that it is signed out, it recorded nothing: record again without `share`, give the MP4's path, and tell the user to right-click Grip's menu bar icon and sign in.
- Record again whenever the change does: an old demo misleads the reviewer.
