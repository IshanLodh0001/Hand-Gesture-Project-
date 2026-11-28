# Indian Sign Language Translator

```
isl-translator/
├── frontend/          static site (HTML/CSS/JS) -> Netlify, Vercel, GitHub Pages, any host
│   ├── index.html  text-to-sign.html  sign-to-text.html
│   ├── css/style.css
│   └── js/  config.js  common.js  text2sign.js  sign2text.js
├── backend/           Flask API -> Render, Railway, a VM, Docker
│   ├── app.py  text2sign_service.py  Dockerfile  Procfile  requirements-extra.txt
│   ├── sign2text/     (your existing folder, unchanged)
│   ├── text2sign/     (your existing folder; signlang.png is used as the chart)
│   ├── static/        (your existing ISL_Gifs/, letters/, images/)
│   └── requirements.txt   (your existing file + flask-cors + gunicorn)
└── docker-compose.yml
```

## 1. Move your existing repo files into `backend/`
Copy these from your repo into `backend/`, keeping their contents unchanged:

| From repo            | To                          |
|----------------------|-----------------------------|
| `sign2text/`         | `backend/sign2text/`        |
| `text2sign/`         | `backend/text2sign/`        |
| `static/`            | `backend/static/`           |
| `requirements.txt`   | `backend/requirements.txt` (then add the two lines from `requirements-extra.txt`) |

Do NOT copy: `app.py` (replaced), `templates/` (replaced by `frontend/`), and `word_level_Sign_language/` (feature removed; safe to delete).

## 2. Run locally
```bash
cd backend && pip install -r requirements.txt && python app.py      # http://localhost:5000
cd frontend && python -m http.server 8080                           # http://localhost:8080
```
Use `localhost` (not a LAN IP) so the browser allows the microphone.

## 3. Deploy
1. Deploy `backend/` (Docker, or Render/Railway with start command from `Procfile`). Set env var `FRONTEND_ORIGIN` to your frontend URL.
2. Edit `frontend/js/config.js` -> set `API_BASE` to your backend URL.
3. Deploy `frontend/` as a static site. It must be served over HTTPS for voice input to work.

## Important: sign-to-text needs a webcam on the server
`/video_feed` reads the webcam of the machine running the backend (unchanged from your original). That works locally, but a cloud server has no camera, so Sign to text will not work once deployed. Text to sign works everywhere. To make Sign to text work online, the browser must capture the camera and send frames to the backend; that needs a change in `sign2text/camera_stream.py`, which I could not see.
