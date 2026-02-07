# MERN File Share (minimal)

This project is a minimal MERN application that allows users to upload a file which is saved on the server and recorded in MongoDB. After upload the user is redirected to a page where the file can be viewed or downloaded.

Quick start

1. Ensure MongoDB is running locally or provide a `MONGO_URI`.

2. Install and run the server:

```powershell
cd "c:\Users\ranja\MERN mini Project\server"
npm install
cp .env.example .env
# edit .env if needed
npm run dev
```

3. Install and run the client (development):

```powershell
cd "c:\Users\ranja\MERN mini Project\client"
npm install
npm run dev
```

Notes
- Uploaded files are stored in `server/uploads` and metadata in MongoDB.
- The server exposes `POST /api/upload` and a view page at `/view/:id`.
