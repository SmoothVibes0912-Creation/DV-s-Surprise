# Step 1: Lightweight Nginx Web Server ka use karenge
FROM nginx:alpine

# Step 2: Apne saare frontend code ko Nginx ke public folder mein copy karenge
COPY . /usr/share/nginx/html

# Step 3: Web traffic ke liye Port 80 open karenge
EXPOSE 80

# Step 4: Nginx server start karenge
CMD ["nginx", "-g", "daemon off;"]
