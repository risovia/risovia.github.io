document.querySelectorAll("[data-demo-prompts] article").forEach((card) => {
  if (!navigator.clipboard?.writeText) return;

  const prompt = card.querySelector("[data-prompt]");
  const button = card.querySelector("[data-copy]");
  const status = card.querySelector("[role='status']");

  button.hidden = false;
  button.addEventListener("click", async () => {
    try {
      await navigator.clipboard.writeText(prompt.textContent.trim());
      status.textContent = button.dataset.copied;
    } catch {
      const selection = window.getSelection();
      const range = document.createRange();
      range.selectNodeContents(prompt);
      selection?.removeAllRanges();
      selection?.addRange(range);
      status.textContent = button.dataset.failed;
    }
  });
});
