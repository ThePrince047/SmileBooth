# SmileBooth

A browser photo booth built with React, Vite, the Canvas API and MediaRecorder.

## Local development

Use Node.js 22.12+ or 24. Run these commands inside `vite-project`.

```sh
npm ci
npm run dev
npm run lint
npm run build
npm run preview
```

Netlify uses the repository's root `netlify.toml` to publish `vite-project/dist`. Use HTTPS or localhost for camera and microphone access.

## Taking photos

- Pick Single, 3-strip, 4-strip or Grid. Open the camera or load images from your device. You can combine camera shots with existing photos.
- Choose a filter and countdown. Cancel a sequence to try again. Use Mirror to change orientation or Flip to request the opposite camera if available.
- Choose a numbered photo to move, replace, retake, zoom or adjust the crop. Horizontal and vertical adjustments move the crop where there is room. Zoom in for more room.
- Customize the frame, caption, symbol and optional date. A four-photo set can switch between a strip and a grid without losing edits. Download a JPG or PNG, or share on supported devices.

## Browser support and privacy

- Photos are held in memory. Refreshing or leaving the page clears the session. Only the theme preference is stored locally. The app serves its own fonts and artwork and does not send media to a server.
- Uploads accept up to 25 MB per image in JPEG, PNG, WebP, AVIF and GIF formats supported by the browser. Animated images become stills.
- Filters require Canvas 2D filter support. Recording needs MediaRecorder and canvas stream capture. Clips stop automatically after 60 seconds. The browser selects WebM or MP4. The microphone starts off.
- Use the browser's file share dialog where available. A download is always available for a complete print or recording.

## Manual checks

1. Confirm no camera prompt on arrival, theme persistence after reload and a usable interface at narrow and short window sizes.
2. Deny permission and try importing a file instead. Check a partial strip, complete it, then replace one image.
3. Allow the camera, cancel a countdown, capture a strip, retake one slot, and check other shots and the caption stay intact.
4. Adjust crops, switch Grid to 4-strip and back, and compare the saved JPG and PNG with the preview.
5. Record a short clip with sound enabled, stop and play it, then download it. Verify the browser releases the camera after capture.

