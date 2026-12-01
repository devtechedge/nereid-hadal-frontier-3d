# Contributing

Contributions are welcome. Keep the experience fully procedural: do not add downloaded models, remote image URLs or network calls to the core scene.

Before opening a pull request:

```bash
npm run verify
```

Use conventional commit messages. Keep new scene objects in their own component under `src/components/scene`, and keep pure helpers in `src/lib` with unit tests where behaviour is testable.

Do not add analytics, tracking or required environment variables.
