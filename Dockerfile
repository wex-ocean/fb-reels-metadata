# Specify the base Docker image. You can read more about
# the available images at https://crawlee.dev/docs/guides/docker-images
# You can also use any other image with Node.js 16 or higher.
FROM apify/actor-node-playwright-chrome:20

# Copy just package.json and package-lock.json
# to speed up the build using Docker layer cache.
COPY package*.json ./

# Install all dependencies. Don't audit to speed up the installation.
RUN npm install --include=dev --audit=false

# Next, copy the source files using the user set
# in the base image.
COPY . ./

# Install specific Playwright browser if strictly needed,
# but the base image usually has it.
# RUN npx playwright install chromium

# Build the project.
RUN npm run build

# Run the image.
CMD [ "npm", "run", "start:prod" ]
