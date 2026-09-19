# Security and privacy

## Threat model

- Using the tool as a bandwidth weapon (egress / DoS against the host)
- Open proxy if measurement endpoints fetch arbitrary URLs
- Over-claiming accuracy (“your ISP is lying”)
- Logging client IPs with results in git, analytics, or support dumps

## Controls

- Measurement host only serves/accepts test payloads, never arbitrary proxying
- `/down` and `/up` require a session. Direct `GET /payload.bin` is 404
- Rate limit by hashed IP (`HMAC-SHA256` + salt); cap duration and bytes
- Daily count lives in Workers KV as the hash, never the raw IP
- Do not log raw IPs in committed artifacts, analytics, or next to results
- No third-party scripts that receive test samples without approval
- Numbers and limits: [MEASUREMENT-CONTRACT.md](MEASUREMENT-CONTRACT.md)
  (Free-only revision: 25 MiB static download, 1 MiB `/up`, 48 MiB or 8 s)

## Claims

Results are browser measurements to this server. Never imply a regulator or
ISP certification. Do not name competitors in the UI.
