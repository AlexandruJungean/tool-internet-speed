# Deployment

| Env | URL |
|---|---|
| Local | `http://localhost:3000` |
| Preview | Netlify Deploy Preview |
| Production | `https://speed.alexjungean.com` |

Link this repo as its own Netlify site. Node 22 unless Next requires a
documented change. Secrets only in Netlify, never git.

DNS: Cloudflare CNAME `speed` → Netlify hostname after the site exists.
Measurement host DNS is separate: planned Worker custom domain
`speed-measure.alexjungean.com`. Needs its own approval. See
[MEASUREMENT-CONTRACT.md](MEASUREMENT-CONTRACT.md).

```text
https://github.com/AlexandruJungean/tool-internet-speed.git
```

Remote is HTTPS. Use GitHub CLI (`gh auth login` / `gh auth setup-git`) if
push asks for credentials.
