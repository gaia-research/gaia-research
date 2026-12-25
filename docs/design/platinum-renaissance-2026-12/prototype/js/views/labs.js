// Labs index ( /labs ). The two pencil tests loop in CSS; this holds them still.
export default async function init(root) {
  const hold = root.querySelector('[data-el="hold"]');
  const pair = root.querySelector('[data-el="pair"]');
  hold.addEventListener("click", () => {
    const held = hold.getAttribute("aria-pressed") !== "true";
    hold.setAttribute("aria-pressed", String(held));
    pair.dataset.held = String(held);
  });
}
