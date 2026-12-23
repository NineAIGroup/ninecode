FROM alpine AS base

ARG BUN_RUNTIME_TRANSPILER_CACHE_PATH=0
ENV BUN_RUNTIME_TRANSPILER_CACHE_PATH=${BUN_RUNTIME_TRANSPILER_CACHE_PATH}
RUN apk add --no-cache libgcc libstdc++

FROM base AS build-amd64
COPY dist/cli-linux-x64-baseline-musl/bin/ninecode /usr/local/bin/ninecode

FROM base AS build-arm64
COPY dist/cli-linux-arm64-musl/bin/ninecode /usr/local/bin/ninecode

ARG TARGETARCH
FROM build-${TARGETARCH}
RUN ln -s ninecode /usr/local/bin/ninecode2 && ninecode --version && ninecode2 --version
ENTRYPOINT ["ninecode"]
