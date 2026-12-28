// Pressing the portrait turns it into a cloud, with how this site runs inside.
import { onPage } from "./page";

onPage("#portrait", () => {
  const box = document.getElementById("portrait")!;
  const place = box.querySelector<HTMLElement>("[data-figure]")!;
  const flip = box.querySelector<HTMLButtonElement>(".flip")!;
  const back = box.querySelector<HTMLElement>(".back")!;
  flip.addEventListener("click", () => {
    const flipped = box.classList.toggle("flipped");
    back.hidden = !flipped;
    place.dataset.figure = flipped ? "cloud" : "face";
    flip.setAttribute("aria-expanded", String(flipped));
    flip.title = (flipped ? flip.dataset.back : flip.dataset.flip) ?? "";
    flip.setAttribute("aria-label", flip.title);
    document.dispatchEvent(new Event("recast"));
  });
});
