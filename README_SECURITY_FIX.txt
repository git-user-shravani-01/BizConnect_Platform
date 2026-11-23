BIZCONNECT PUBLIC BUSINESS API SECURITY PATCH
=============================================

Why this is urgent
------------------
The public GET /api/businesses endpoint returned private Business model fields, including password hashes, email, owner name, tax identifiers, and OTP fields. This patch sanitizes business objects returned by public/business controller responses.

Install
-------
1. Back up: server/controllers/business.controller.js
2. Replace it with: server/controllers/business.controller.js from this ZIP.
3. Run from project root: node --check server/controllers/business.controller.js
4. Run frontend build only if you also changed frontend files; this patch only changes backend controller source.
5. Commit and push the changed controller. Render will redeploy from main.

After deployment
----------------
Run: curl.exe -s "https://bizconnect-platform.onrender.com/api/businesses"
Verify the JSON has NO keys named password, email, ownerName, gstNumber, panNumber, registrationNumber, alternateMobile, mobileOtp, mobileOtpExpiry, isMobileVerified, or role. Do not paste the full business response in chat. Share only whether these keys are absent.

CORS diagnosis
--------------
Your first OPTIONS test returned HTTP 500. The GET test you ran did not include an Origin header, so its lack of Access-Control-Allow-Origin did not test CORS. In Render Environment, set these values exactly (no trailing slash):
CLIENT_URL=https://biz-connect-platform-jade.vercel.app
CORS_ORIGINS=https://biz-connect-platform-jade.vercel.app
Then Save Changes and wait for Render to redeploy.

Then test with Origin on GET:
curl.exe -i "https://bizconnect-platform.onrender.com/api/businesses" -H "Origin: https://biz-connect-platform-jade.vercel.app"
Expected response header: Access-Control-Allow-Origin: https://biz-connect-platform-jade.vercel.app

Also test preflight:
curl.exe -i -X OPTIONS "https://bizconnect-platform.onrender.com/api/businesses" -H "Origin: https://biz-connect-platform-jade.vercel.app" -H "Access-Control-Request-Method: GET" -H "Access-Control-Request-Headers: authorization,content-type"
Expected: a successful 2xx preflight and matching Access-Control-Allow-Origin header.

Security follow-up
------------------
Because password hashes were returned from an unauthenticated endpoint, treat business account passwords as potentially compromised. After removing the exposure, arrange password resets for affected business accounts. Review any other public endpoints that serialize User or Business models without field filtering. Do not expose .env files, JWT secrets, or Atlas credentials.
