---
summary: A Spanish to Braille transcriber whose output can go on a screen, on a printed sign, or under a hand punch.
images:
  - src: ../../../assets/braillescript.png
    alt: The text "Hola Mundo 123" shown as Unicode Braille and as individual cells with raised dots
    caption: “Hola Mundo 123” as Unicode Braille and as labelled cells. The extra cells are the capital and number signs.
---
## The problem

Making a Braille label or a piece of teaching material usually means looking up each character by hand. BrailleScript takes ordinary Spanish text and produces Braille that's ready to show, print or punch.

## My part

This was team coursework. I designed and built the API, the interface and the container setup.

## How it works

A FastAPI backend turns text into a list of cells, each with its character, its raised dots and its type. The React interface draws those cells as SVG, and the same list feeds the PNG and PDF exports. In Docker, nginx serves the interface and passes API requests to the backend.

## Decisions worth explaining

### Braille isn't one symbol per letter

A capital letter needs a sign in front of it, and a word in all capitals needs two. A run of digits starts with a number sign, because digits reuse the shapes of the first letters. After a decimal separator the number sign has to appear again. The encoder tracks whether it's inside a word or a number, so all of this happens without the user thinking about it.

### One encoder for every output

The screen, the PNG and the PDF all read the same list of cells. A fix to a Braille rule reaches all three at once, and an export can't disagree with the preview.

### A mirrored export for writing by hand

With a slate and stylus you punch from the back of the page, so everything has to be reversed. The mirrored export flips the order of the cells in each row and swaps the dots inside each cell, but keeps the printed labels readable.
