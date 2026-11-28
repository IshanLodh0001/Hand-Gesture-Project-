# 🤟 Indian Sign Language Translator (ISL Translator)

### 🌐 Bridging Communication Through Technology

The **Indian Sign Language Translator (ISL Translator)** is a web-based application developed to make communication more accessible by reducing the communication gap between individuals who use Indian Sign Language (ISL) and those who may not understand it.

The platform provides **two-way translation functionality**, allowing users to convert written text into sign language representations and interpret sign language gestures into readable text.

Our goal is to promote **inclusivity, accessibility, and effective communication** through technology.

---

## ✨ Key Features

### 📝 1. Text-to-Sign Translation
- Converts user-entered text into corresponding Indian Sign Language representations.
- Displays relevant sign images and GIF animations.
- Provides an accessible way to understand and communicate through ISL.

### 📸 2. Sign-to-Text Translation
- Uses webcam-based sign recognition.
- Captures and processes sign language gestures.
- Converts recognized gestures into readable text.
- Supports real-time camera-based interaction in a locally hosted environment.

### 💻 3. Interactive Web Interface
- Simple and user-friendly interface.
- Separate sections for both translation functionalities.
- Frontend and backend architecture for independent deployment.
- Browser-based accessibility across supported devices.

---

## 🛠️ Technology Stack

| Category | Technologies |
|---|---|
| 🎨 Frontend | HTML5, CSS3, JavaScript |
| ⚙️ Backend | Python, Flask |
| 🔗 API | REST API |
| 🌍 Communication | Flask-CORS |
| 🤟 Sign Resources | Images, GIFs |
| 🖥️ Server | Gunicorn |
| 📦 Containerization | Docker, Docker Compose |
| 🚀 Frontend Hosting | Netlify, Vercel, GitHub Pages |
| ☁️ Backend Hosting | Render, Railway, Virtual Machine |

---

## 📁 Project Structure

The application follows a modular architecture, separating the frontend interface from backend processing and translation services.

```text
isl-translator/
│
├── frontend/
│   ├── index.html
│   ├── text-to-sign.html
│   ├── sign-to-text.html
│   │
│   ├── css/
│   │   └── style.css
│   │
│   └── js/
│       ├── config.js
│       ├── common.js
│       ├── text2sign.js
│       └── sign2text.js
│
├── backend/
│   ├── app.py
│   ├── text2sign_service.py
│   ├── Dockerfile
│   ├── Procfile
│   ├── requirements.txt
│   ├── requirements-extra.txt
│   │
│   ├── sign2text/
│   │
│   ├── text2sign/
│   │
│   └── static/
│       ├── ISL_Gifs/
│       ├── letters/
│       └── images/
│
└── docker-compose.yml
```

### 📌 Directory Description

| Directory/File | Description |
|---|---|
| `frontend/` | Contains the application's user interface. |
| `frontend/css/` | Contains website styling and layouts. |
| `frontend/js/` | Handles frontend functionality and API communication. |
| `backend/` | Contains the Flask application and backend services. |
| `backend/sign2text/` | Handles sign-to-text recognition functionality. |
| `backend/text2sign/` | Contains text-to-sign resources and functionality. |
| `backend/static/` | Stores images, GIFs, and other static resources. |
| `app.py` | Main Flask application and API endpoints. |
| `text2sign_service.py` | Handles text-to-sign processing. |
| `Dockerfile` | Defines the backend container environment. |
| `Procfile` | Specifies the backend startup command. |
| `docker-compose.yml` | Supports container-based application deployment. |

---

## 🚀 Installation and Setup

Follow the steps below to configure and run the application locally.

### 📋 Prerequisites

Ensure that the following tools are installed:

- Python 3.x
- pip (Python package manager)
- Git
- Modern web browser
- Webcam for Sign-to-Text functionality

### ⚙️ Step 1: Install Backend Dependencies

Navigate to the backend directory:

```bash
cd backend
```

Install the required Python packages:

```bash
pip install -r requirements.txt
```

Ensure that the following additional dependencies are included in `requirements.txt`:

```text
flask-cors
gunicorn
```

These packages support cross-origin resource sharing and production server deployment.

### 🖥️ Step 2: Start the Backend

Run the Flask application:

```bash
python app.py
```

The backend server will be available at:

```text
http://localhost:5000
```

### 🌐 Step 3: Start the Frontend

Open a new terminal and navigate to the frontend directory:

```bash
cd frontend
```

Start the local development server:

```bash
python -m http.server 8080
```

Open your browser and visit:

```text
http://localhost:8080
```

<sub>✅ The application is now ready for local testing.</sub>

**💡 Note:** Use `localhost` instead of a LAN IP address during local development. Browsers permit camera and microphone access on localhost as a secure context.

---

## 🔧 Configuration

The frontend communicates with the backend through API requests.

Before running the application, configure the backend URL in:

```text
frontend/js/config.js
```

### 🏠 Local Configuration

```javascript
const API_BASE = "http://localhost:5000";
```

### ☁️ Production Configuration

```javascript
const API_BASE = "https://your-backend-url";
```

Replace the placeholder with the actual deployed backend URL.

### 🔐 CORS Configuration

The backend uses the `FRONTEND_ORIGIN` environment variable to specify the permitted frontend origin.

**Example:**

```text
FRONTEND_ORIGIN=https://your-frontend-url
```

Ensure that the configured origin matches the deployed frontend URL.

---

## 🚀 Deployment

The project supports independent deployment of its frontend and backend components.

### ⚙️ 1. Backend Deployment

The Flask backend can be deployed using:

- Render
- Railway
- Docker
- Virtual Machines

**For Render or Railway:**

1. Configure `backend/` as the deployment root directory.
2. Install dependencies using `requirements.txt`.
3. Configure the startup command specified in the `Procfile`.
4. Set the `FRONTEND_ORIGIN` environment variable.
5. Deploy the backend and obtain its public URL.

For Docker deployment, use the provided `Dockerfile` and `docker-compose.yml`.

### 🌍 2. Frontend Deployment

The frontend is a static website and can be deployed using:

- Netlify
- Vercel
- GitHub Pages
- Other static hosting providers

**Deployment Steps:**

1. Open `frontend/js/config.js`.
2. Update `API_BASE` with the deployed backend URL.
3. Deploy the complete `frontend/` directory.
4. Ensure that the deployed website uses HTTPS.

---

## ⚠️ Important Deployment Limitation

### 📸 Webcam Access in Cloud Environments

The current Sign-to-Text functionality uses the `/video_feed` endpoint, which accesses the webcam of the machine running the Flask backend.

This works during local development because the backend and webcam are available on the same machine.

However, cloud hosting platforms such as Render and Railway generally do not provide access to a physical webcam.

**Therefore, the following limitations apply:**

| Functionality | Local Deployment | Cloud Deployment |
|---|---|---|
| 📝 Text-to-Sign | ✅ Supported | ✅ Supported |
| 📸 Sign-to-Text | ✅ Supported with webcam access | ❌ Not supported with the current server-side webcam implementation |

### 💡 Proposed Improvement

To enable online Sign-to-Text translation, webcam access should be handled directly by the user's browser.

**Proposed Workflow:**

1. Capture webcam frames using browser camera APIs.
2. Send captured frames to the Flask backend.
3. Process the incoming frames through the sign recognition system.
4. Return the recognized text to the frontend.
5. Display the translated text to the user.

This requires modifications to:

```text
backend/sign2text/camera_stream.py
```

<sub>📌 Browser-based camera streaming is a planned improvement and is not part of the current implementation.</sub>

---

## 🔮 Future Scope

The project can be further enhanced through the following improvements:

- 📸 Browser-based webcam integration for cloud deployment.
- 🎯 Improved gesture recognition accuracy.
- 🤟 Expanded Indian Sign Language vocabulary.
- 💬 Sentence-level sign language translation.
- ⚡ Real-time gesture processing and response optimization.
- ♿ Improved user experience and accessibility.
- 📱 Mobile-responsive interface.
- 🌐 Support for additional sign language expressions.

---

## 📜 License

This project is licensed under the **MIT License**.

You are free to use, modify, distribute, and contribute to this project under the terms and conditions of the MIT License.

Refer to the [`LICENSE`](LICENSE) file for complete licensing information.

---

## ❤️ Our Objective

We believe technology should make communication accessible to everyone.

By developing accessible sign language translation tools, this project seeks to make everyday communication easier and encourage greater awareness and understanding of the Indian Sign Language community.

### 🤟 Indian Sign Language Translator
**Making Communication Accessible to Everyone.**
