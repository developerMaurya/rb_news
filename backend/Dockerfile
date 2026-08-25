FROM public.ecr.aws/docker/library/node:20-alpine
 
WORKDIR /app
 
COPY package*.json ./
RUN npm install
 
COPY . .
 
EXPOSE 7361
CMD ["npm", "start"]