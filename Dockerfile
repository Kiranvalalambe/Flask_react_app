FROM python:3.12-slim
ARG DEBIAN_FRONTEND=noninteractive

WORKDIR /app

# Ensure UTF-8 locale for proper tool behavior
ENV LANG=C.UTF-8 LC_ALL=C.UTF-8

RUN apt-get update -y && \
  apt-get install -y --no-install-recommends \
    build-essential git curl jq ca-certificates \
    libgtk2.0-0 libgtk-3-0 libgbm-dev libnotify-dev \
    libnss3 libxss1 libasound2 libxtst6 \
    xauth xvfb tzdata && \
  rm -rf /var/lib/apt/lists/*

# Install Pipenv
RUN pip install --no-cache-dir pipenv

# Install Node.js 22 (NodeSource)
RUN curl -fsSL https://deb.nodesource.com/setup_22.x | bash - && \
  apt-get update -y && \
  apt-get install -y --no-install-recommends nodejs && \
  rm -rf /var/lib/apt/lists/* && \
  node --version && npm --version

COPY Pipfile /app/Pipfile
COPY Pipfile.lock /app/Pipfile.lock
# Use the Python 3.12 from the base image
RUN pipenv --python 3.12 install --dev
RUN cp -a /app/. /.project/

COPY package.json /.project/package.json
COPY package-lock.json /.project/package-lock.json
RUN cd /.project && npm ci
RUN mkdir -p /opt/app && cp -a /.project/. /opt/app/

WORKDIR /opt/app

RUN npm ci
# Ensure Pipenv uses Python 3.12 in the project layer too
RUN pipenv --python 3.12 install --dev

COPY . /opt/app

# build arguments
ARG APP_ENV

RUN npm run build

CMD [ "npm", "start" ]

