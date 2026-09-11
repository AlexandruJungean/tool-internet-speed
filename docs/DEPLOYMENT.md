# Deployment

| Env | URL |
|---|---|
| Local | `http://localhost:3000` |
| Preview | Netlify Deploy Preview |
| Production | `https://speed.alexjungean.com` |

Link this repo as its own Netlify site. Node 22 unless Next requires a
documented change. Secrets only in Netlify, never git.

DNS: Cloudflare CNAME `speed` → Netlify hostname after the site exists.
Measurement host DNS is separate and needs its own approval.

```text
git@github.com:AlexandruJungean/tool-internet-speed.git
```

Unlock the WSL SSH key before git operations:

```bash
eval "$(ssh-agent -s)"
ssh-add ~/.ssh/id_ed25519
```
