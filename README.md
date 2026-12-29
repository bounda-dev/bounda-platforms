# Bounda on each platform

One small [Bounda](https://bounda.dev) app per platform, deployed for real. Every Monday
[a workflow](.github/workflows/platforms.yml) updates each to the latest published Bounda, the platform
deploys it from the push, and [one check](check/check.mjs) runs against every one of them.

| Platform | App |
| --- | --- |
| Cloudflare Workers | [`cloudflare`](cloudflare), at [bounda-platforms.benatespina.workers.dev](https://bounda-platforms.benatespina.workers.dev/release) |

It is connected with Workers Builds: root directory `cloudflare`, build command `npm run build`, deploy command
`npx wrangler deploy`, and no preview builds.

## What is checked

1. The platform built and deployed the new release.
2. An order can be read as soon as it is placed, and placing it twice changes nothing.
3. An order nobody pays is cancelled after 15 seconds, on time, while nobody calls the app.

Run it by hand against any of them, deployed or local:

```bash
node check/check.mjs https://the-app.example
```

## What every app answers

| Request | Answer |
| --- | --- |
| `GET /release` | The id the workflow wrote in the app's `release.json` |
| `PUT /orders/<uuid>` | Places the order, and answers as `GET` does |
| `GET /orders/<uuid>` | `{ orderId, status, changedAt }`, or `null` when there is none |

They hold no personal data, and nothing in them is worth keeping. To start an app of your own, use
`npm create bounda@latest`: these leave out what a real one needs, authentication first.

## Adding a platform

Write its app in a folder of its own with those three answers, connect the folder to the platform's Git
integration, and add it to the workflow, with its address.
