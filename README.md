# Pixel Seas — First Sea

A 2D Action RPG set across the 16 islands of the First Sea, split into clean modular files for GitHub Pages with optional **Firebase Accounts, Cloud Saves, and Real-Time Multiplayer**.

## Project Structure

- `index.html` — Main page, HUD, modals, and script loader
- `css/styles.css` — Game UI, HUD, and account/chat styling
- `js/firebase-config.js` — Your Firebase Web App keys
- `js/firebase-online.js` — Firebase Auth, Firestore Cloud Saves, RTDB Multiplayer & World Chat
- `js/data.js` — Fruits, Swords, Guns, Fighting Styles, Boats, Islands, Bosses, Quests
- `js/state.js` — SaveManager (localStorage + Cloud sync), AudioManager, Fruit Dealer & Gacha
- `js/world.js` — World generation, Secret Rooms, Boss Rush Arena, Player stats
- `js/combat.js` — Skills, VFX, Boss Rush waves, Input, Tutorial, NPC dialogs
- `js/ui.js` — Menus, HUD updates, World Map, Collection
- `js/loop.js` — Physics, AI, projectile & AoE updates
- `js/render.js` — R6 Avatar & 2.5D island/architecture/weather rendering
- `js/bootstrap.js` — Mobile controls and game loop startup

## Firebase Setup (5 Minutes)

1. Go to [Firebase Console](https://console.firebase.google.com/) and click **Create a project**.
2. Click the **Web (`</>`)** icon to register a Web App, then copy the `firebaseConfig` object into `js/firebase-config.js`.
3. **Authentication**: Go to *Build → Authentication → Sign-in method* and enable **Email/Password**.
4. **Cloud Saves (Firestore)**: Go to *Build → Firestore Database → Create database* (Production mode), then set these Rules:
   ```
   rules_version = '2';
   service cloud.firestore {
     match /databases/{database}/documents {
       match /saves/{userId} {
         allow read, write: if request.auth != null && request.auth.uid == userId;
       }
     }
   }
   ```
5. **Multiplayer & Chat (Realtime Database)**: Go to *Build → Realtime Database → Create database*, then set these Rules:
   ```json
   {
     "rules": {
       "rooms": {
         "sea1": {
           "players": {
             ".read": "auth != null",
             "$uid": {
               ".write": "auth != null && auth.uid === $uid"
             }
           },
           "chat": {
             ".read": "auth != null",
             ".write": "auth != null"
           }
         }
       }
     }
   }
   ```
6. **GitHub Pages**: Push this folder to a GitHub repo, go to *Settings → Pages → Deploy from branch (`main` / `/ (root)`)*. Also add your `<username>.github.io` domain under *Firebase Authentication → Settings → Authorized domains*.
