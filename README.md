Project Name: 3D Model Viewer

Description:
This project allows users to upload and view 3D .glb models. Users can also save camera positions and reload them later.

Tech Stack:
- Frontend: React, Three.js
- Backend: Node.js, Express
- Database: MongoDB Atlas

Features:
- User Authentication (JWT)
- Upload .glb models
- View models in 3D
- Save and load camera positions
- Delete models

How to Run:

Backend:
cd server
npm install
node index.js

Frontend:
cd client
npm install
npm start

Deployment Plan:
The backend can be hosted on AWS EC2, files stored in S3, and CloudFront used for fast delivery.