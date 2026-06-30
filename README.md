# README

This is a repository to start new Nodejs projects for Redis Cloud. It comes ready to integrate with other cloud services.

## Contents

- [Prerequisites](#prerequisites)
- [Initialization: GitHub](#initialization-github)
- [Initialization: Manual](#initialization-manual)
- [Installing dependencies](#installing-dependencies)
- [Docker compose](#docker-compose)
- [Setting up GitHub repository](#setting-up-github-repository)
- [Setting up GitHub CI/CD](#setting-up-github-cicd)
- [Making Changes](#making-changes)
- [Linting and styling](#linting-and-styling)
- [Unit tests](#unit-tests)
- [Environment variables](#environment-variables)
- [Configuration secrets](#configuration-secrets)
- [Automatic API Documentation](#automatic-api-documentation)
- [PR Review](#pr-review)
- [Deployment](#deployment)
- [Building the Docker image](#building-the-docker-image)
- [Installing NGINX Ingress Controller on Kubernetes](#installing-nginx-ingress-controller-on-kubernetes)
- [Deploying to Kubernetes](#deploying-to-kubernetes)
- [Kubernetes Health Probes](#kubernetes-health-probes)


## Getting Started

### Prerequisites

This project requires `node` version 18 along with `pnpm` version greater than or equal to 7.20.0. For `node`, consider using [Node Version Manager (nvm)](https://github.com/nvm-sh/nvm) and [setting up a shell hook to set versions](https://github.com/nvm-sh/nvm#nvmrc) since this project contains an [.nvmrc](./.nvmrc) file. `pnpm` can be installed using your preferred method following their [documentation](https://pnpm.io/installation).

There are two ways to initialize your project from the seed: via GitHub or manually. Do one or the other before proceeding to the next section.

### Initialization: GitHub

`cloud-nodejs-seed` is configured as a [template repository](https://docs.github.com/en/repositories/creating-and-managing-repositories/creating-a-repository-from-a-template) in GitHub. That means at the main page of the repository you can click the "Use this template" button to clone a new repository. The new repository will have one initial commit and contain a copy of the same files as the seed project.

After cloning a new repository in GitHub, clone it to your local machine as usual:

```
$ git clone https://github.com/YOUR-USER-OR-ORG/YOUR-SERVICE-NAME.git
```

### Initialization: Manual

If you'd rather not use the GitHub method or are not able to create a repository on GitHub, you can initialize your new project manually on your local machine.

Clone and re-initialize the Git repository:
```
$ git clone https://github.com/redislabsdev/cloud-nodejs-seed.git YOUR-SERVICE-NAME
$ cd YOUR-SERVICE-NAME
$ rm -fr .git
$ git init
$ git add .
$ git commit -m "Initial commit"
```

### Installing dependencies

The project dependencies reference repositories available at [Artifactory](https://artifactory.dev.redislabs.com/ui/repos/tree/General). We will need to provide an authentication token to [`.npmrc`](.npmrc) in order to install them.

Log into the organization's [Artifactory UI](https://artifactory.dev.redislabs.com/) using the SSO method, which will authenticate with Okta. If you cannot log in, ask for permissions in [#ask_infradevops](https://redis.slack.com/archives/C01G753FT9C).

Click your user button at the top-right and click "Edit Profile". Generate an identity token and copy the value to an environment variable named `ARTIFACTORY_KEY`. This is the token read by [`.npmrc`](.npmrc).

Open `package.json` at the project root and change the `name` attribute to be your new service name (use lowercase and kebab case to match NPM package conventions).

Install dependencies and run with:
```
$ pnpm install
$ pnpm start
```

> `pnpm start` runs `docker compose` using the [concurrently](https://www.npmjs.com/package/concurrently) and [wait-on](https://www.npmjs.com/package/wait-on) packages.

### Docker compose

A [docker-compose.yml](./docker-compose.yml) has been provided for convenience to stand up external dependencies. The following are included:
 - [redis/redis-stack](https://hub.docker.com/r/redis/redis-stack)

If you wish to run `docker` and the app as separate commands:
```
$ pnpm dc:up
$ pnpm start:app
```

> When running Redis stack through docker, RedisInsight runs as well and is accessible at http://localhost:8001

### Setting up GitHub repository

In the initialization steps above, there should be some pending changes in `package.json` and `package-lock.json`. Commit them:
```
$ git add .
$ git commit -m "Rename project"
```

If you did the manual initialization steps, then create a new empty, private repository in GitHub for your new service (or ask DevOps teammates to make one under the `redislabsdev` organization). Add it as the new `origin` remote and push commits with:
```
# only if you did manual initialization
$ git remote add origin https://github.com/YOUR-USER-OR-ORGANIZATION/YOUR-REPOSITORY.git
```

Push commits with:
```
$ git push -u origin main
```

At this point your new service repository should have the initial commit as well as the new commit renaming the project. Your local `main` branch now has `origin/main` as its upstream branch.

### Setting up GitHub CI/CD

For CI/CD to work, GitHub Actions will also need an Artifactory token to install dependencies from the organization.

Ask in the #ask_infradevops Slack channel to provide the `ARTIFACTORY_KEY` secret to your repository representing the `artifactory_read` user. It is the same secret used by `cloud-nodejs-seed`.

Now the jobs in [`.github/workflows/integration.yml`](.github/workflows/integration.yml) should be able to pull dependencies.

## Making changes

Continuous integration is in place with [GitHub Actions](https://docs.github.com/en/actions). See [`.github/workflows/integration.yml`](.github/workflows/integration.yml) for implementation. Currently there are four jobs in place that changes to this repo must satisfy for linting, styling, unit testing, and building.

### Linting and styling

Linting is accomplished with [ESLint](https://eslint.org/), configured at [`.eslintrc.js`](.eslintrc.js). Code style enforcement is done with [Prettier](https://prettier.io/), configured at [`.prettierrc.json`](.prettierrc.json). These configurations do not conflict with each other by including the `prettier` plugin for ESLint, which disables lint rules that impact code styling.

> Note that the current Prettier configuration is empty. This is intentional. Since code style preferences can be a divisive issue, we've avoided it by not overriding default configuration. Adjust if it makes sense for your team and project, but our general recommendation is to keep the defaults.

It is highly recommended to configure your editor to respect lint rules and enforce styling conventions using whatever configuration and extensions necessary. A hook to format a file on save according to Prettier rules is especially convenient.

### Unit tests

Unit tests are written for the [Vitest framework](https://vitest.dev/).

We recommend the following convention for unit test files. Say you want to write unit tests for files at `src/deep-directory/` named `this-code.ts` and `that-code.ts`. You would locate its tests like this:

```
src/
├── deep-directory/
│   ├── __tests__/
│   │   ├── that-code.test.ts
│   │   └── this-code.test.ts
│   ├── that-code.ts
│   └── this-code.ts
```

That is, a `__tests__` directory is a sibling to `this-code.ts` and `that-code.ts`. The `__tests__` directory contains individual test files for each tested file a level above. This gets the benefit of colocating unit test code with the code that it's testing, but also allows the developer to collapse the `__tests__` directory to reduce noise and avoid doubling the length of the parent directory.

### Environment Variables
Environment variables can be automatically loaded from a `.envrc` file when running locally using a tool called `direnv`. See [direnv installation details](https://direnv.net/docs/installation.html) for more details on installing `direnv`.

After installation, follow these steps to finish setup:
1. Copy the `.envrc.sample` file to `.envrc`:
    ```
    cp .envrc.sample .envrc
    ```
2. Run the following command to enable automatic loading of the `.envrc` file:
    ```
   direnv allow
   ```

Environment variables from `.envrc` will now be automatically loaded into your shell when you change directories into this project.

Anytime you make a change to the `.envrc` file, you will be required to trust the updated file by running `direnv allow`.

### Configuration Secrets

[sops](https://github.com/mozilla/sops) should be used to safely store static application configuration secrets within the Git repository. The secrets stored in the repository should operate as the source of truth. Secret values like database password and 3rd party API keys are appropriate values to be stored using sops.

sops isn't very useful for local development since the .envrc, which should never be committed to source control, can contain any required secrets. For the sake of demonstration, refer to the [sops README](./sops/README.md).

> The maintainer should consider re-evaluating the need for this demonstration once sops has properly been integrated into the Kubernetes deployment process.


### Automatic API Documentation
API documentation is mostly automated using [Swagger](https://swagger.io/tools/swagger-ui/) and [swagger-autogen](https://www.npmjs.com/package/swagger-autogen). `swagger-autogen` uses code inspection to automatically generate a JSON file called `swagger.json` that is then used to serve the Swagger UI.

The Swagger UI runs by default when starting up the node service in non-production mode (`process.env.NODE_ENV == 'development'`).

Any time a route is modified, added, or deleted, the `swagger.json` file must be regenerated. This happens automatically when starting the application in `development` mode. A message appears in the console.
```
Swagger-autogen:  Success ✔
```

After regenerating the JSON file, start or restart the node service and navigate to [localhost:8081/doc](http://localhost:8081/doc) to view the Swagger UI.

There are two caveats to correctly generating the `swagger.json` that impact how the code must be written.

1. A call to `router.use` must only register one route.
```javascript
// not this
router.use(createUser, readUser);

// use this instead
router.use(createUser);
router.use(readUser);
```

2. Only query or body fields that are explicitly referenced will be generated.
```javascript
// not this
const { body: user } = req;

// use this instead
const { firstName, lastName } = req.body;

// or
const firstName = req.body.firstName;
const lastName = requ.body.lastName;
```

### PR Review

#### Template

When a PR is opened, a template will automatically be added to the description of the PR.

The point of the template is to make the review process as easy as possible for the reviewer by prompting the author to include all the relevant information regarding their changes.

The PR template also containers a checklist of important steps that should be completed before the PR is created that help ensure that the author doesn’t overlook crucial steps required for the code changes to be merged.

The PR template is located at [`./pull_request_template.md`](./pull_request_template.md).

#### Git Naming Conventions

When merging a PR, the PR title will be used as the commit message, therefore it is important that the PR title is descriptive and follows the [Git Naming Conventions](https://docs.google.com/document/d/1Af28g6Vi52Q4w_OmsEHSXf7NC8h1wzBnrYMnfdwMin4/edit?usp=sharing) document.
Additionally, we want to have alignment in branch names created by different developers and across the different teams.

We enforce this by using a GitHub Action that will fail the PR if the PR title or branch name does not follow the naming conventions.

## Deployment

> This section is expected to change significantly as we implement cloud infrastructure further. Currently the steps expect a local Kubernetes deployment. Maintainers, please continually verify that this section is accurate.

### Prerequisites

The following tools are required to perform the deployment steps:

- Docker Desktop with Kubernetes and BuildKit enabled
- Docker CLI (`docker`)
- `kubectl`

Please consult documentation for these technologies for up-to-date installation instructions.

> You may be able to use a different local Kubernetes cluster type than Docker Desktop. The reason it is specified here is because it can use local Docker images without additional configuration. However, if you have a preferred local Kubernetes type, you may attempt to use it and adjust the following steps accordingly, but you will need to figure out how to retrieve local Docker images.

### Building the Docker image

The [`Dockerfile`](./Dockerfile) at the project root builds and serves the API code. It uses a secret file for BuildKit-enabled Docker setups.

Somewhere on your machine (maybe not in the repository to avoid accidentally committing it), copy the value of the `ARTIFACTORY_KEY` variable you made when installing dependencies into some file.

With the project root as your current directory, build the image with the command below, providing the path to your secret file:

```
$ docker build --secret id=ARTIFACTORY_KEY,src=/path/to/your/secret/file -t redislabs/cloud-nodejs-seed .
```

This mounts the secret file to `/run/secrets/ARTIFACTORY_KEY` in the Docker image for the duration of the build. `Dockerfile` illustrates how it is used.

### Pushing the Docker image to Artifactory

This project includes a [`Github Actions workflow`](./.github/workflows/build-push-image.yml) that builds and pushes a Docker image to artifactory. The workflow is triggered when changes are pushed to the main branch. The Docker image is built using pnpm and Docker Buildx, and pushed to a specified Artifactory registry. The workflow uses secrets for authentication to the Artifactory registry.

#### Usage

To use this Github Actions workflow in your own project, you will need to make a few modifications to the workflow file. Specifically, you will need to:

- Change the `IMAGE_NAME` parameter in the env section to match the name of the Docker image you want to build and push.
- Ensure that the `ARTIFACTORY_KEY` and `ARTIFACTORY_USER` secrets are configured for your repository, as these are required for authentication with the Artifactory registry.

### Kubernetes Health Probes

This project includes API endpoints for [Kubernetes health probes](https://kubernetes.io/docs/tasks/configure-pod-container/configure-liveness-readiness-startup-probes/) under the `infrastructure` folder. These should be modified as necessary to suit the needs of the application.

The maintainer of this repository should update this area as the Kubernetes health probe configurations are added.
