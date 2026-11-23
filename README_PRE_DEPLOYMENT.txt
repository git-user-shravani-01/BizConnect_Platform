BIZCONNECT PRE-DEPLOYMENT PATCH
================================

Purpose
-------
This patch consolidates the previously prepared manager-requested UI/API changes and the production API URL fixes.

Install
-------
1. Stop frontend and backend terminals (Ctrl+C).
2. Back up the existing client and server folders.
3. Extract this ZIP into a temporary folder.
4. Copy the ZIP's client folder contents into BizConnect_1\client and its server folder contents into BizConnect_1\server, preserving paths and allowing replacement.
5. From the BizConnect_1 root, run the CORS updater:
   powershell -ExecutionPolicy Bypass -File .\PREPARE_SERVER_CORS.ps1 -ProjectRoot .
6. Run the frontend production build: cd client; npm run build.
7. Do not push until the build succeeds and the functional checks pass.

Production environment variables
-------------------------------
Frontend (Vercel):
  NEXT_PUBLIC_API_URL=https://YOUR-RENDER-BACKEND.onrender.com/api
  NEXT_PUBLIC_API_ORIGIN=https://YOUR-RENDER-BACKEND.onrender.com

Backend (Render):
  CORS_ORIGINS=https://YOUR-VERCEL-PROJECT.vercel.app

For preview deployments, add each approved frontend origin as a comma-separated value in CORS_ORIGINS.
Do not place secrets in NEXT_PUBLIC_* variables. Do not upload .env or .env.local.

Important
---------
- This patch changes source files only; it does not deploy the app.
- The production build must be rerun after installation.
- Test business ownership with two separate business logins; a screenshot showing two service rows alone does not prove cross-business leakage.
