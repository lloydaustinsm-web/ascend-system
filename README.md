# Ascend System

Ascend is a small installable workout-tracking app. Your progress is saved in this browser; use **Settings → Export backup** to move it to another device.

## Download

On GitHub, choose **Code → Download ZIP** to download the app files.

## Install on your phone

The app must be served from HTTPS or localhost for installation and offline support. After deployment, open the site in your phone's browser and choose **Add to Home Screen**. On supported browsers, use the download icon in the header.

GitHub Pages deployment is configured in `.github/workflows/pages.yml`. Enable GitHub Pages with **Settings → Pages → Build and deployment → GitHub Actions**; the workflow deploys the app on pushes to `main`.
