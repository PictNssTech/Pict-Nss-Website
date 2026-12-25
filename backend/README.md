# PICT NSS backend

API for the website and its admin panel. Built with Node.js (20.19 or newer), Express, MongoDB and Cloudinary.

## Run it locally

1. Start MongoDB.
2. In `backend/`, run `npm install`.
3. Copy `.env.example` to `.env` and fill in the values in `<...>`.
   Create each secret with `node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"`.
4. Run `npm run seed` to import the content that was bundled with the website. It only fills sections that are empty.
5. Run `npm run dev`. The API is at `http://localhost:5000/api/v1`.
6. In the project folder, run `npm start` and open `http://localhost:3000/admin/login`.

With `NODE_ENV=development`, two services are optional:

| Not set up | What happens |
|---|---|
| Email (`SMTP_*`) | The login code is shown on the page and in the backend window |
| Cloudinary | Uploads are saved in `backend/uploads` |

In production both are required.

## Admin accounts

The first login with `ADMIN_BOOTSTRAP_EMAIL` and `ADMIN_BOOTSTRAP_PASSWORD` creates the super admin. After that,
changing the password in `.env` has no effect; use the command below.

```
npm run admin -- list
npm run admin -- create <email> [editor|super_admin]
npm run admin -- password <email>
npm run admin -- deactivate <email>
npm run admin -- activate <email>
```

An email must also be listed in `ADMIN_ALLOWED_EMAILS`. Restart the backend after changing `.env`.
Both roles can manage content; only super admins see the activity log.

## Tests

`npm test` needs a running MongoDB. It uses its own temporary database, and never sends email or uses Cloudinary.

## API

Public: `GET /public/<section>` (`?year=`, `?search=`, `?page=`, `?limit=`), `GET /public/<section>/years`, `GET /public/<section>/:id`

Admin (needs `Authorization: Bearer <token>`):

| Request | Purpose |
|---|---|
| `GET`, `POST /admin/<section>` | List, create |
| `GET`, `PATCH`, `DELETE /admin/<section>/:id` | Read, update, delete |
| `DELETE /admin/<section>/by-title-date` | Delete by `{ title, date }`. Several matches return 409 unless `?force=true` |
| `POST /admin/uploads/<section>` | Upload files (form field `files`) |
| `POST /admin/gallery/bulk` | Add several photos at once |
| `GET /admin/audit-logs` | Activity log |

Sections: `activities`, `camps`, `school-teaching`, `gallery`, `magazines`, `blogs`, `team`. Each is defined in one file under `src/modules`.

## Put it online

1. **Database:** create a MongoDB Atlas cluster and a database user, and allow the backend host to connect.
2. **Files:** create a Cloudinary account and copy the cloud name, API key and API secret.
   For magazine PDFs, also allow PDF delivery in Cloudinary's security settings.
3. **Email:** for Gmail, turn on 2-step verification and create an app password for `SMTP_PASS`.
4. **Backend:** deploy the `backend` folder to a Node.js host with `npm ci --omit=dev` and `npm start`.
   Enter the settings from `.env.example` in the host's own settings page, with these changes:
   - `NODE_ENV=production`
   - new secrets and a new admin password, not the ones used locally
   - `CORS_ORIGIN` = the website address, without a slash at the end
   - `TRUST_PROXY=1` if the host puts one proxy in front of the app (most do)
5. **Content:** run `npm run seed` once with `MONGODB_URI` set to the online database.
6. **Website:** build it with `REACT_APP_API_BASE_URL=https://<backend address>/api/v1`. Without it, the website shows only
   the bundled content and the admin panel cannot log in. The website host must send unknown paths to `index.html`.
7. **Check:** open `<backend address>/api/v1/health`, log in, then add and delete a test record with a photo.

If the backend is down, the public pages show the content bundled with the website.
