"""
ISL Translator - backend API.

Endpoints
  GET  /api/health       liveness check
  GET  /api/chart        ISL reference chart image
  GET  /api/vocabulary   words that have a dedicated sign
  POST /api/text2sign    {"text": "..."} -> ordered list of sign media
  GET  /video_feed       MJPEG webcam stream with detected sign (sign -> text)
  GET  /static/...       sign GIFs / letter images
"""
import os

from flask import Flask, Response, jsonify, request, send_from_directory
from flask_cors import CORS

from text2sign_service import TextToSign

try:  # heavy imports (OpenCV / TensorFlow / MediaPipe) - keep text2sign usable if they fail
    from sign2text.camera_stream import generate_frames
except Exception as exc:  # pragma: no cover
    generate_frames = None
    SIGN2TEXT_ERROR = str(exc)

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
FRONTEND_DIR = os.path.abspath(os.path.join(BASE_DIR, "..", "frontend"))
STATIC_DIR = os.path.join(BASE_DIR, "static")

app = Flask(__name__, static_folder=STATIC_DIR, static_url_path="/static")

# Set FRONTEND_ORIGIN to your deployed site, e.g. https://isl-translator.netlify.app
# Several origins: comma-separated. Default "*" is fine for development.
origins = [o.strip() for o in os.environ.get("FRONTEND_ORIGIN", "*").split(",") if o.strip()]
CORS(app, resources={r"/api/*": {"origins": origins}})

translator = TextToSign(STATIC_DIR)


@app.get("/api/health")
def health():
    return jsonify(status="ok", words=len(translator.words), letters=len(translator.letters))


@app.get("/api/chart")
def chart():
    path = os.path.join(BASE_DIR, "text2sign")
    if not os.path.exists(os.path.join(path, "signlang.png")):
        return jsonify(error="Chart image not found"), 404
    return send_from_directory(path, "signlang.png")


@app.get("/api/vocabulary")
def vocabulary():
    return jsonify(words=translator.vocabulary())


@app.post("/api/text2sign")
def text2sign():
    data = request.get_json(silent=True) or {}
    text = (data.get("text") or "").strip()
    if not text:
        return jsonify(error="Enter some text to translate."), 400
    if len(text) > 300:
        return jsonify(error="Text is too long. Keep it under 300 characters."), 400
    return jsonify(translator.convert(text))


@app.get("/video_feed")
def video_feed():
    if generate_frames is None:
        return jsonify(error="Sign-to-text is unavailable: " + SIGN2TEXT_ERROR), 503
    return Response(generate_frames(), mimetype="multipart/x-mixed-replace; boundary=frame")

@app.get("/")
def frontend_home():
    return send_from_directory(FRONTEND_DIR, "index.html")


@app.get("/<path:path>")
def frontend_files(path):
    return send_from_directory(FRONTEND_DIR, path)

if __name__ == "__main__":
    app.run(host="0.0.0.0", port=int(os.environ.get("PORT", 5000)),
            debug=os.environ.get("FLASK_DEBUG") == "1", threaded=True)
