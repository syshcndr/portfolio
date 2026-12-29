FROM alpine:3.21 AS meta

ARG APP_VERSION=""
ARG GIT_SHA=""
ARG GIT_BRANCH=""

COPY version.json /tmp/version.json
COPY index.html /tmp/index.html
COPY .git /tmp/.git

RUN set -eu; \
    mkdir -p /out; \
    VER="${APP_VERSION}"; \
    if [ -z "$VER" ]; then \
      VER="$(sed -n 's/.*"version"[[:space:]]*:[[:space:]]*"\([^"]*\)".*/\1/p' /tmp/version.json | head -n 1)"; \
    fi; \
    VER="${VER:-1.0.0}"; \
    SHA="${GIT_SHA}"; \
    BRANCH="${GIT_BRANCH}"; \
    if [ -f /tmp/.git/HEAD ]; then \
      HEAD_VAL="$(cat /tmp/.git/HEAD)"; \
      case "$HEAD_VAL" in \
        ref:*) \
          REF_PATH="${HEAD_VAL#ref: }"; \
          BRANCH="${BRANCH:-${REF_PATH#refs/heads/}}"; \
          if [ -z "$SHA" ] && [ -f "/tmp/.git/${REF_PATH}" ]; then \
            SHA="$(cat "/tmp/.git/${REF_PATH}")"; \
          elif [ -z "$SHA" ] && [ -f /tmp/.git/packed-refs ]; then \
            SHA="$(awk -v r="$REF_PATH" '$2 == r {print $1; exit}' /tmp/.git/packed-refs)"; \
          fi ;; \
        *) \
          SHA="${SHA:-$HEAD_VAL}" ;; \
      esac; \
    fi; \
    SHORT_SHA="$(printf '%s' "${SHA:-unknown}" | cut -c1-7)"; \
    BRANCH="${BRANCH:-unknown}"; \
    BUILT_AT="$(date -u +%Y-%m-%dT%H:%M:%SZ)"; \
    printf '{"app":"portfolio","version":"%s","commit":"%s","branch":"%s","builtAt":"%s"}\n' \
      "$VER" "$SHORT_SHA" "$BRANCH" "$BUILT_AT" > /out/version.json; \
    sed -e "s|href=\"./styles.css\"|href=\"./styles.css?v=${SHORT_SHA}\"|g" \
        -e "s|src=\"./app.js\"|src=\"./app.js?v=${SHORT_SHA}\"|g" \
        /tmp/index.html > /out/index.html

FROM nginx:alpine
COPY nginx.conf /etc/nginx/conf.d/default.conf
COPY styles.css app.js arena.js epic-fight.js data.js favicon.svg /usr/share/nginx/html/
COPY --from=meta /out/index.html /usr/share/nginx/html/index.html
COPY --from=meta /out/version.json /usr/share/nginx/html/api/version.json
EXPOSE 80
