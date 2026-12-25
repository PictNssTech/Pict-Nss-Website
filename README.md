# PICT NSS Unit Website

Website of the National Service Scheme (NSS) unit at PICT: activities, camps, school teaching, blogs, magazines, photos
and the team. Content is managed from an admin panel.

| Part | Folder | Built with |
|---|---|---|
| Website and admin panel | `src/` | React 18, React Router 6, Tailwind CSS 3 |
| API | `backend/` | Node.js, Express, MongoDB, Cloudinary |

## Run it locally

You need [Node.js](https://nodejs.org/) 20.19 or newer and Git.

```
git clone https://github.com/PictNssTech/Pict-Nss-Website.git
cd Pict-Nss-Website
npm install
npm start
```

The website opens at `http://localhost:3000`. Without the backend it shows the content bundled in `src/data`.
To use the admin panel, also set up the backend: see [backend/README.md](backend/README.md).

| Command | Purpose |
|---|---|
| `npm start` | Run the website while developing |
| `npm run build` | Create the files to put online, in `build/` |
| `npm test` (inside `backend/`) | Test the API |

The web host must send unknown paths to `index.html`, or refreshing a page such as `/team` will fail.

## Where things are

```
public/            Logo and photos that ship with the website
src/
  App.jsx          All page addresses
  pages/           One file per page; the admin panel is in pages/admin
  components/      Parts shared by the pages, such as cards, headings and the photo viewer
  services/        Reads content from the API, with the bundled content as a fallback
  data/            Menu, and the bundled content
  styles/          Shared styles
backend/           The API
tailwind.config.js Colours and fonts
```

## Change the website

- **Content:** use the admin panel at `/admin/login`. Editing `src/data` only changes the fallback.
- **A new page:** add a file in `src/pages`, its address in `src/App.jsx`, and its menu entry in `src/data/navigation.js`.
  The menu and the footer both use that list.
- **Colours and fonts:** `tailwind.config.js`. Navy leads, and red is only for small highlights.
