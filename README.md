# 📋 Website Schedule — Dashboard & Task Manager

Dashboard aplikasi web untuk manajemen tugas, jadwal, dan file kode (mini-IDE) yang dibangun dengan **React 19** dan **Vite**.

![React](https://img.shields.io/badge/React-19.2-61DAFB?logo=react&logoColor=white)
![Vite](https://img.shields.io/badge/Vite-8.0-646CFF?logo=vite&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-4.2-06B6D4?logo=tailwindcss&logoColor=white)
![Firebase](https://img.shields.io/badge/Firebase-Auth-FFCA28?logo=firebase&logoColor=black)

## ✨ Fitur Utama

### 🏠 Dashboard
- Statistik ringkasan (total tugas, selesai, dalam proses, tertunda)
- Progress bar mingguan
- Aktivitas terbaru & quick actions
- Backup & restore data (JSON)

### 📅 Schedule (Manajemen Tugas)
- CRUD tugas dengan prioritas, kategori, dan deadline
- Kalender mini interaktif (date-fns + locale Indonesia)
- Filter berdasarkan tanggal, status, dan pencarian
- Widget upcoming tasks & task per tanggal
- Layout dua kolom responsif

### 📁 Files (Mini-IDE)
- File manager dengan folder tree (drag & drop)
- Monaco Editor (VS Code engine) dengan syntax highlighting
- Template Unity C# (MonoBehaviour, ScriptableObject, Editor, dll.)
- Auto-kategorisasi file berdasarkan ekstensi
- Resizable sidebar panel
- Status bar (baris/kolom kursor)

### 🔐 Autentikasi
- Google Sign-In (Firebase Auth)
- Protected routes
- Info user di Navbar & Sidebar

### 🎨 UI/UX
- Dark mode toggle
- Glassmorphism design
- Responsive (mobile-friendly)
- Design system: Card, Button, Badge, Input, Skeleton, EmptyState

## 🛠️ Tech Stack

| Kategori | Teknologi |
|----------|-----------|
| Framework | React 19.2 + Vite 8.0 |
| Styling | Tailwind CSS 4.2 |
| Routing | React Router DOM 7.13 |
| Editor | Monaco Editor (@monaco-editor/react) |
| Auth | Firebase Authentication (Google SSO) |
| Kalender | date-fns + locale ID |
| Syntax highlight | highlight.js |
| Font | Inter (Google Fonts) |

## 🚀 Memulai

### Prasyarat

- Node.js 18+
- npm atau yarn
- Proyek Firebase dengan Google Sign-In aktif

### Instalasi

```bash
# Clone repository
git clone https://github.com/renstwn/WebsiteSchedule.git
cd WebsiteSchedule

# Install dependencies
npm install
```

### Konfigurasi Environment

Buat file `.env` di root project:

```env
VITE_FIREBASE_API_KEY=your-api-key
VITE_FIREBASE_AUTH_DOMAIN=your-project.firebaseapp.com
VITE_FIREBASE_PROJECT_ID=your-project-id
VITE_FIREBASE_STORAGE_BUCKET=your-project.firebasestorage.app
VITE_FIREBASE_MESSAGING_SENDER_ID=your-sender-id
VITE_FIREBASE_APP_ID=your-app-id
```

### Menjalankan

```bash
# Development server
npm run dev

# Build untuk production
npm run build

# Preview build
npm run preview
```

## 📂 Struktur Proyek

```
src/
├── components/          # Komponen UI reusable
│   ├── Card.jsx         # Card container
│   ├── Button.jsx       # Button component
│   ├── Badge.jsx        # Status/priority badge
│   ├── Input.jsx        # Input field
│   ├── Skeleton.jsx     # Loading skeleton
│   ├── EmptyState.jsx   # Empty state placeholder
│   ├── MainLayout.jsx   # Layout utama (Navbar + Sidebar)
│   ├── Navbar.jsx       # Top navigation bar
│   ├── Sidebar.jsx      # Side navigation
│   ├── ProtectedRoute.jsx # Auth guard
│   ├── FileEditor.jsx   # Monaco Editor wrapper
│   ├── FolderTree.jsx   # Recursive folder tree
│   ├── TaskForm.jsx     # Form tambah/edit tugas
│   ├── TaskItem.jsx     # Item tugas individual
│   └── Icons.jsx        # Icon components
├── pages/
│   ├── Home.jsx         # Dashboard
│   ├── Schedule.jsx     # Manajemen tugas + kalender
│   ├── Files.jsx        # Mini-IDE / file manager
│   └── Login.jsx        # Halaman login
├── hooks/
│   ├── useAuth.jsx      # Firebase Auth context & hook
│   ├── useFiles.js      # File storage (localStorage)
│   └── useFolders.js    # Folder tree management
├── lib/
│   └── firebase.js      # Firebase configuration
├── utils/
│   ├── unityTemplates.js    # Template kode Unity C#
│   └── getFileCategory.js   # Auto-deteksi kategori file
├── App.jsx              # Route configuration
├── main.jsx             # Entry point
└── index.css            # Tailwind + custom styles
```

## 🔧 Firebase Setup

1. Buka [Firebase Console](https://console.firebase.google.com/)
2. Pilih/buat proyek
3. Aktifkan **Authentication** → **Sign-in method** → **Google**
4. Tambahkan domain di **Authorized domains** (localhost & domain produksi)
5. Salin konfigurasi ke file `.env`

## 📦 Deploy ke Production

```bash
# Build
npm run build

# Folder `dist/` siap di-upload ke hosting (cPanel, Netlify, Vercel, dll.)
```

Untuk **cPanel**:
1. Upload isi folder `dist/` ke `public_html`
2. Buat file `.htaccess` untuk SPA routing:
```apache
<IfModule mod_rewrite.c>
  RewriteEngine On
  RewriteBase /
  RewriteRule ^index\.html$ - [L]
  RewriteCond %{REQUEST_FILENAME} !-f
  RewriteCond %{REQUEST_FILENAME} !-d
  RewriteRule . /index.html [L]
</IfModule>
```

## 📄 Lisensi

MIT License
