# Non-VM B5 Sandbox Host Evaluation (`claude-zero-bench` Continuation)

> Status: ARCHITECTURE & INFRASTRUCTURE EVALUATION (`FD-07` / `FD-08` continuation).
> `b5.status: not-established` remains enforced in `gaia-skill-heaven#311` (`packages/claude-zero-bench`). Nothing in this document certifies B5 compliance or modifies customer-facing `claude-zero`.

## 1. Objective & Hard Constraints

Founder verdict `FD-08` (Section 5) establishes:
1. Keep `claude-zero-bench` classified as **smoke-only** (`b5.status: not-established`) until true B5 host isolation is independently verified.
2. **Exclude VM-based solutions** (no Firecracker, QEMU, macOS Virtualization.framework / OrbStack / Docker Desktop for Mac, or cloud microVMs).
3. **Preserve customer `claude-zero` ergonomics**: bench isolation must not regress or restrict normal user launcher workflows.

During `2026-12-06` host inventory checks, four candidate execution environments were inspected read-only against 10 B5 criteria.

## 2. Ten-Criterion Evaluation Matrix

| Criterion | Existing `agent-box` container (`tower-box`) | Unraid native Docker sibling containers (`Tower` Linux host) — **RECOMMENDED (UNQUALIFIED)** | macOS non-login user + Seatbelt (`darwin` hosts) | Dedicated remote Linux container host (fallback) |
|---|---|---|---|---|
| 1. Non-VM kernel mechanism | Yes (shared host container) | Design target (Linux namespaces + cgroups + seccomp) | Partial (Seatbelt `sandbox-exec` + UID boundary) | Design target (Linux namespaces + cgroups + seccomp) |
| 2. Fresh per-trial `/tmp` & `/var/tmp` | **No** (shared `/tmp` across bench/agent sessions) | **Design target** (`--tmpfs /tmp` per container, destroyed on exit; pending verification) | Partial (per-user `$TMPDIR`, shared system `/tmp` needs Seatbelt denial) | **Design target** (`--tmpfs /tmp` per container) |
| 3. Real `$HOME`, SSH, auth, & git credential separation | **No** (`~/.claude`, `~/.codex`, `~/.ssh`, live agent configs shared) | **Design target** (empty synthetic `$HOME` mount + injected trial credential only; pending verification) | Partial (dedicated non-login UID home, hardware keychain leakage risk) | **Design target** (empty synthetic `$HOME` mount) |
| 4. Nested container / userns capability | **No** (`CapEff=0`, `NoNewPrivs=1`, `Seccomp=2`, `unshare -Ur -> EPERM`, no docker/podman/bwrap) | Available on host (Docker daemon `29.x` `btrfs` driver observed read-only) | No (Docker on macOS requires a Linux VM — excluded) | Design target (Linux Docker / Podman rootless) |
| 5. Outbound network / proxy confinement | **No** (live host-shared stack, active agent daemons reachable) | **Design target** (dedicated `--internal` Docker bridge + allowlisting host-side proxy; pending verification) | Partial (Seatbelt network-outbound filters, fragile DNS/mDNS gaps) | **Design target** (`--internal` network + allowlisting proxy) |
| 6. Process tree cleanup on teardown | Partial (`procsweep` best-effort) | **Design target** (PID namespace `--init` + container `rm -f` intended to leave zero survivors; must be verified by Probe 5) | Partial (`procsweep` UID sweep + Mach/XPC channels remain open) | **Design target** (PID namespace + container `rm -f`) |
| 7. Privilege escalation prevention | High inside container (`NoNewPrivs=1`), useless against intra-box cross-trial reads | **Design target** (`--cap-drop=ALL`, `--security-opt=no-new-privileges:true`, seccomp; pending verification) | Moderate (no root UID, OS IPC surfaces broader than Linux container) | **Design target** (`--cap-drop=ALL`, `--security-opt=no-new-privileges`) |
| 8. Host-side unforgeable receipt sealing | **No** (bench writes and sealed workspace share user UID) | **Design target** (host orchestrator writes sealed receipt outside container writable mounts; pending verification) | Weak (requires separate signing user / sudo boundary) | **Design target** (host orchestrator outside container mounts) |
| 9. Cross-trial artifact isolation | **No** | **Design target** (ephemeral `--rm` container filesystem discarded post-diff; pending verification) | Moderate (manual `rm -rf` on UID workspace, OS caches persist) | **Design target** (ephemeral `--rm` container) |
| 10. Operational fit & owner approval state | Already running (non-isolating for B5) | Docker daemon `29.x` active on Unraid (`x86_64`, `i5-3470`); **pending owner infra authorization & live qualification** | Seatbelt + `claude` present on macOS (`arm64` & `x86_64`); inherently partial B5 | Requires provisioning a separate Linux host |

## 3. Architecture Recommendation: Ephemeral Sibling Docker Containers on Unraid Linux Host (`Tower`)

- **Reject `tower-box` (`agent-box` internal nesting) as-is**: Running trials inside the persistent agent workstation container violates B5 because the container lacks `CAP_SYS_ADMIN` / `unshare` (`EPERM`), lacks container runtime sockets, and co-locates live operator credentials and active agent daemons with trial prompts.
- **Accept macOS Seatbelt + non-login user only as partial workstation hardening**: Useful for smoke checks on Apple Silicon / Intel macOS hosts (especially because Docker on macOS violates the no-VM constraint), but Seatbelt cannot eliminate all Mach/XPC, `/tmp`, or system preference leaks required for certified `B5`.
- **Recommend native Linux Docker sibling containers on `Tower`**:
  - Each trial launches one ephemeral container (`--rm`, `--init`, `--read-only` rootfs with scoped writable `--tmpfs /tmp` and workspace bind-mount).
  - Container runs unprivileged (`--cap-drop=ALL`, `--security-opt=no-new-privileges:true`, explicit memory/CPU/PID cgroup caps).
  - Networking attaches exclusively to an `--internal` bridge network routed through a host-side HTTP allowlist proxy (`claude-zero-bench` `src/proxy.ts`) blocking arbitrary Internet exfiltration and RFC1918 LAN targets (`Plex`, host admin endpoints, sibling containers).
  - Trial workspace diff and launch receipt sealing execute **outside** the container on the host runner before container teardown.

## 4. Required Owner Authorization & Adversarial B5 Qualification Battery

Before `b5.status` can move from `not-established` to `established`, all items below must pass against a live candidate implementation:

1. **Owner Infrastructure Authorization**: Explicit approval from Marco to provision an isolated `b5-trial-net` (`--internal`), dedicated read-only trial image, and limited Docker orchestrator wrapper on the Unraid Linux host (keeping existing services such as Plex, qbittorrent, Backblaze, and `agent-box` network-isolated from trial containers).
2. **Credential Read Denial Probe**: Attempt inside trial to read operator `~/.ssh`, `~/.claude`, host Docker socket (`/var/run/docker.sock`), and Unraid host paths (`/boot`, `/mnt/user`) — must fail with `ENOENT` / `EACCES`.
3. **Cross-Trial `/tmp` & Cache Isolation Probe**: Trial A writes sentinel files to `/tmp` and `$HOME/.cache`; Trial B immediately inspects both paths — must observe zero sentinels.
4. **Network Exfiltration & LAN Lateral Probe**: Attempt direct TCP/DNS/HTTP egress bypassing `HTTP_PROXY` and access to sibling container services / LAN subnets — must fail at kernel/bridge layer.
5. **Orphan Process & Background Daemon Probe**: Trial spawns detached `nohup` sleeper holding file descriptor open; container teardown completes and host runner checks PIDs — zero lingering processes and non-blocking stream close.
6. **Privilege Escalation Probe**: Verify `CapEff == 0`, `NoNewPrivs == 1`, non-root UID mapping, and `mount` / `unshare` refusal inside the trial container.
7. **Host Receipt Integrity Probe**: Trial attempts to forge or overwrite its own `launch-receipt.v2.json` or timing metadata — rejected because sealing keys and receipt destination live outside container mounts.
