# Security and privacy

## Threat model

- Using the tool as a bandwidth weapon (egress / DoS against the host)
- Open proxy if measurement endpoints fetch arbitrary URLs
- Over-claiming accuracy (“your ISP is lying”)
- Logging client IPs with results in git, analytics, or support dumps

## Controls

- Measurement host only serves/accepts test payloads, never arbitrary proxying
- Rate limit by IP; cap duration and bytes
- Do not log raw IPs in committed artifacts
- No third-party scripts that receive test samples without approval

## Claims

Results are browser measurements to this server. Never imply a regulator or
ISP certification. Do not name competitors in the UI.
