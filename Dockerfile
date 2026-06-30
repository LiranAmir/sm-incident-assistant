FROM node:18-alpine AS base
RUN npm i -g pnpm

FROM base as dependencies

WORKDIR /app
COPY package.json .npmrc pnpm-lock.yaml ./
RUN --mount=type=secret,id=ARTIFACTORY_KEY ARTIFACTORY_KEY=$(cat /run/secrets/ARTIFACTORY_KEY) pnpm install --frozen-lockfile

FROM base as build

WORKDIR /app
COPY . .
COPY --from=dependencies /app/node_modules ./node_modules
RUN pnpm build
RUN --mount=type=secret,id=ARTIFACTORY_KEY ARTIFACTORY_KEY=$(cat /run/secrets/ARTIFACTORY_KEY) pnpm prune --prod

FROM base as release

WORKDIR /app
COPY --from=build /app/package.json ./
COPY --from=build /app/build ./build/
COPY --from=build /app/node_modules ./node_modules

EXPOSE 8081

CMD ["pnpm", "serve"]
