FROM node:20-alpine

WORKDIR /app

COPY package.json ./
RUN npm install

COPY . .

# Default: compile contracts
CMD ["npx", "hardhat", "compile"]
