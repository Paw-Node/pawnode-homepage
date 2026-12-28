# Deploy to Kitsune

A GitHub Action that deploys an image to a Kitsune panel. It gives a pull request a preview of its own, removes the preview when the pull request closes, and releases to production.

This folder is the whole action. It goes into the repository that uses it.

## Before the first run

1. Commit this folder to your repository as `.github/actions/kitsune-deploy`. To update it, download it again from the page Downloads of your panel and commit what changed.
2. Create an API token in the panel. The level Deploy for the one service is all a workflow needs.
3. Save the token in the repository as a secret with the name `KITSUNE_TOKEN`. On GitHub that is under Settings, Secrets and variables, Actions.
4. If the image is private, save the login for its registry in the panel under Registry logins, and choose it in the settings of the service.

In the examples, change `https://panel.example.com` to the address of your panel, `shop` to the name of your service and `ghcr.io/acme/shop` to the place of your image.

## Previews for pull requests

The first job builds the image, deploys it to the environment `pr-<number>` and posts the address on the pull request. A new commit goes to the same preview, at the same address. When the pull request closes, the second job deletes the preview.

```yaml
name: Preview

on:
  pull_request:
    types: [opened, reopened, synchronize, closed]

# A new commit takes the place of a run in progress, and so does closing.
concurrency:
  group: preview-${{ github.event.pull_request.number }}
  cancel-in-progress: true

permissions: {}

jobs:
  deploy:
    # GitHub gives no secrets to a pull request from a fork, so it has no preview.
    if: github.event.action != 'closed' && github.event.pull_request.head.repo.full_name == github.repository
    runs-on: ubuntu-latest
    permissions:
      contents: read
      packages: write
      pull-requests: write
    env:
      IMAGE: ghcr.io/acme/shop:${{ github.event.pull_request.head.sha }}
    steps:
      - uses: actions/checkout@v7
      - uses: docker/login-action@v4
        with:
          registry: ghcr.io
          username: ${{ github.actor }}
          password: ${{ secrets.GITHUB_TOKEN }}
      - uses: docker/build-push-action@v7
        with:
          context: .
          push: true
          tags: ${{ env.IMAGE }}

      - id: preview
        uses: $/.github/actions/kitsune-deploy
        with:
          url: https://panel.example.com
          token: ${{ secrets.KITSUNE_TOKEN }}
          service: shop
          image: ${{ env.IMAGE }}

      - name: Post the address, once
        run: |
          gh pr view "$PULL_REQUEST" --json comments --jq '.comments[].body' | grep -qF "$PREVIEW" ||
            gh pr comment "$PULL_REQUEST" --body "The preview is at $PREVIEW"
        env:
          GH_TOKEN: ${{ secrets.GITHUB_TOKEN }}
          GH_REPO: ${{ github.repository }}
          PULL_REQUEST: ${{ github.event.pull_request.number }}
          PREVIEW: ${{ steps.preview.outputs.url }}

  delete:
    if: github.event.action == 'closed' && github.event.pull_request.head.repo.full_name == github.repository
    runs-on: ubuntu-latest
    permissions:
      contents: read
    steps:
      - uses: $/.github/actions/kitsune-deploy
        with:
          url: https://panel.example.com
          token: ${{ secrets.KITSUNE_TOKEN }}
          service: shop
          command: delete
```

Do not use `pull_request_target` to give forks a preview. It would build their code with your secrets at hand.

A preview that nobody deploys to is removed after a while too, so one that is left behind does not stay.

## Releases

Publishing a release deploys its image to `production` and waits until it runs. The job fails when the deployment does, and production then stays on what it ran before.

```yaml
name: Release

on:
  release:
    types: [published]

concurrency: production

permissions: {}

jobs:
  deploy:
    runs-on: ubuntu-latest
    permissions:
      contents: read
      packages: write
    env:
      IMAGE: ghcr.io/acme/shop:${{ github.event.release.tag_name }}
    steps:
      - uses: actions/checkout@v7
      - uses: docker/login-action@v4
        with:
          registry: ghcr.io
          username: ${{ github.actor }}
          password: ${{ secrets.GITHUB_TOKEN }}
      - uses: docker/build-push-action@v7
        with:
          context: .
          push: true
          tags: ${{ env.IMAGE }}

      - uses: $/.github/actions/kitsune-deploy
        with:
          url: https://panel.example.com
          token: ${{ secrets.KITSUNE_TOKEN }}
          service: shop
          environment: production
          image: ${{ env.IMAGE }}
```

## Where the action is found

`$/` stands for the repository of the workflow, at the commit it runs for. GitHub Enterprise Server does not know it, and a runner of your own has to be version 2.336.0 or newer. Otherwise write `./.github/actions/kitsune-deploy`, and in every job that uses it check out the repository first, with `actions/checkout`.

## Inputs

| Input | Is |
| --- | --- |
| `url` | The panel's address. Without it, the variable `KITSUNE_URL` |
| `token` | An API token, from a secret. Without it, the variable `KITSUNE_TOKEN` |
| `service` | The service, by its name or its id. Always needed |
| `environment` | The environment, by its name or its id. In a workflow that runs for a pull request it can be left out, and is then `pr-<number>` |
| `command` | `deploy`, or `delete` to remove a preview. Without it, `deploy` |
| `image` | The image to deploy. Needed to deploy |
| `env` | Variables to set on the environment first, one `NAME=value` on each line. They stay set for later deployments |
| `expires-in-seconds` | Removes a preview this long after its last deployment. Without it, the panel's default |
| `wait` | `true` or `false`: whether to wait until the deployment has gone live. Without it, `true` |
| `timeout` | How many seconds to wait at most. Without it, 600 |

A line of `env` that is only a name takes the value from the `env` of the step. That is the way to pass a secret, or a value of several lines:

```yaml
      - uses: $/.github/actions/kitsune-deploy
        with:
          url: https://panel.example.com
          token: ${{ secrets.KITSUNE_TOKEN }}
          service: shop
          image: ${{ env.IMAGE }}
          env: |
            LOG_LEVEL=debug
            API_KEY
        env:
          API_KEY: ${{ secrets.API_KEY }}
```

## Outputs

| Output | Is |
| --- | --- |
| `url` | The environment's address. Empty when it has none |
| `environment` | The environment's name, such as `pr-123` |
| `created` | `true` when this deployment created the environment |
| `deployment-id` | The deployment's id, for the CLI |
| `deployment-number` | The deployment's number in its environment |
| `status` | The deployment's status when the step ended: `active` when it went live, or `superseded` when a newer one has already replaced it since |
| `deleted` | After `delete`: `true` when there was an environment to delete, and `false` when it was gone already |

A step that fails because its deployment did still gives the outputs, for a later step with `if: failure()`.

For anything else, such as a rollback, a workflow can use the Kitsune CLI. It is on the same page of the panel.
