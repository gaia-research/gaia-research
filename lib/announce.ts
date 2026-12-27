/** Say something to assistive technology through the shell's polite status region (app/layout.tsx). */
export function announce(text: string) {
  const region = document.getElementById("shell-status");
  if (!region) return;
  region.textContent = ""; // so the same words are read out again
  setTimeout(() => { region.textContent = text; }, 40);
}
