# Use the lightweight Nginx image to serve static files
FROM nginx:alpine

# Copy the static app files to Nginx's default HTML directory
COPY app_build/ /usr/share/nginx/html/

# Cloud Run expects the container to listen on port 8080
EXPOSE 8080

# Update the default Nginx configuration to listen on port 8080 instead of 80
RUN sed -i 's/listen  *80;/listen 8080;/g' /etc/nginx/conf.d/default.conf

# Start Nginx in the foreground
CMD ["nginx", "-g", "daemon off;"]
