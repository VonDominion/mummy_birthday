# For Mummy ❤️

A one-page interactive birthday experience:

**Opening → photo thread → scroll-driven memories → fireworks → HAPPY BIRTHDAY MUMMY**

## Add the photos

Put your photos in:

`assets/photos/`

Rename them exactly:

```text
photo1.jpg
photo2.jpg
photo3.jpg
photo4.jpg
photo5.jpg
photo6.jpg
photo7.jpg
photo8.jpg
photo9.jpg
photo10.jpg
```

PNG/WebP also work if you change the extension in `index.html`.

## Run it

Because this is a static website, the easiest way is to open `index.html` in a browser. For the most reliable result, run a local server from this folder:

```bash
python -m http.server 5500
```

Then open:

`http://localhost:5500`

## Customization

- Change the number of photos in `photoCount` in `script.js`.
- Change the final message in `index.html`.
- Colors and typography are in `style.css`.
- Fireworks are generated in `script.js` using Canvas.
