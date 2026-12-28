# pawnode-homepage

The site at pawnode.co, a Next.js app.

```
npm install
npm run dev
```

The services tab starts with the entries in `src/lib/manual-services.ts`. Below them is Kitsune's public service list, read on the server, with each service's description, or its name when it has none. It needs two variables, as in `.env.example`:

- `PANEL_URL`: where the panel is. Defaults to `https://kitsune.pawnode.co`.
- `PANEL_TOKEN`: an admin token from Kitsune's admin token screen. The kind for the public list only is enough.

Neither name starts with `KITSUNE_`, because Kitsune keeps those names for itself and refuses them on a service.

Without a token, or while Kitsune does not answer, the tab shows the manual entries only and says that the others are unavailable.

The Docker image listens on port 3000 (`PORT` changes it) and runs as any non-root user.
