FROM node:20-alpine

WORKDIR /app

# Copy package files
COPY package*.json ./

# Install dependencies
RUN npm install --omit=dev

# Copy application code
COPY . .

# Create data directories
RUN mkdir -p data/inbox data/processed data/deadletter

# Set environment variables
ENV NODE_ENV=production

# Expose port
EXPOSE 8080

# One Idealista pass, then exit. Render Cron starts this image on a schedule.
# Fly keeps the long-running loop via fly.toml: node src/jobs/schedule.js
CMD ["node", "-r", "dotenv/config", "src/jobs/runOnce.js"]
