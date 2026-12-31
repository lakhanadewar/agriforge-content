# AgriForge Content

Instructions to edit app content and publish it.

## 1. Run the backend (admin panel)

Open a terminal and run:

```
cd Project/backend
php74\php.exe artisan serve
```

Then open http://127.0.0.1:8000 in your browser and edit the content.

## 2. Push the content to GitHub

When you are done editing, open a terminal and run:

```
cd agriforge-content
node sync-content.mjs --base=https://content.agriengg.tech --push
```

This copies the content you edited into this repository, commits it, and pushes it to GitHub. The app picks up the new content the next time it is opened.
