# syntax=docker/dockerfile:1
ARG RUBY_VERSION=4.0.5

FROM node:22-slim AS node

FROM ruby:${RUBY_VERSION}-slim AS build
RUN apt-get update -qq && \
    apt-get install --no-install-recommends -y build-essential git libssl-dev libyaml-dev pkg-config && \
    rm -rf /var/lib/apt/lists/*
COPY --from=node /usr/local/bin/node /usr/local/bin/node
COPY --from=node /usr/local/lib/node_modules /usr/local/lib/node_modules
RUN ln -s /usr/local/lib/node_modules/npm/bin/npm-cli.js /usr/local/bin/npm
WORKDIR /site
COPY Gemfile Gemfile.lock ./
RUN bundle config set --local without development && bundle install
COPY package.json package-lock.json ./
RUN npm ci
COPY . .
RUN BRIDGETOWN_ENV=production bin/bridgetown deploy

FROM nginx:1.27-alpine
COPY config/nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=build /site/output /usr/share/nginx/html
