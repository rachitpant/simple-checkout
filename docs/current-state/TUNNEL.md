# Cloudflare Tunnel

Exposes the local dev server at `https://dev.growdaddy.app` via a named Cloudflare Tunnel.

## Start Tunnel

```bash
cloudflared tunnel --url https://local.growdaddy.app:3000 run dev-server
```

## Stop Tunnel

```bash
pkill cloudflared
```