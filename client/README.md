# Clinic Management Client

The client uses React, Vite, Tailwind CSS 4, and React Router.

## Design tokens

`src/index.css` is the source of truth for visual tokens. Edit the `--app-*` CSS
variables in `:root` to adjust the light theme, and override those same
variables under `[data-theme="dark"]` for dark mode. Tailwind's `@theme inline`
maps utilities such as `bg-primary`, `text-foreground`, and `border-border` to
the variables; keep component styles on these semantic utilities rather than
hard-coded palette values.

The `dark:` variant targets `[data-theme="dark"]`. Dark variables are prepared,
but the app does not set a theme or expose a theme switch yet.

The font stack is local/system-based so the interface does not require network
access.

## Development

```sh
npm run dev
npm run build
npm run lint
```

Set `VITE_API_BASE_URL` when the API is served from a different origin. An empty
value uses same-origin requests.
