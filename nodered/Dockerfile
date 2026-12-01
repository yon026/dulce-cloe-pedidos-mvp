FROM nodered/node-red:4.1.0

USER root

RUN mkdir -p /opt/mvp-deps \
    && chown node-red:node-red /opt/mvp-deps

USER node-red

WORKDIR /opt/mvp-deps

COPY --chown=node-red:node-red data/package.json ./
COPY --chown=node-red:node-red data/package-lock.json ./

RUN npm ci --omit=dev

COPY --chown=node-red:node-red --chmod=755 start.sh /opt/mvp-deps/start.sh

WORKDIR /usr/src/node-red

ENTRYPOINT ["/opt/mvp-deps/start.sh"]
