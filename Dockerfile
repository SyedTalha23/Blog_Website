# Use Node.js 22 on Debian
FROM node:22-bookworm-slim

# Set the application directory
WORKDIR /app

# Copy dependency manifests first for better build caching
COPY package*.json ./

# Install production dependencies only
RUN npm ci --omit=dev

# Copy application source code
COPY . .

# Application port
EXPOSE 5000

# Start the application
CMD ["npm", "start"]