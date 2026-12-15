const { app, core } = require("photoshop");

const statusEl = document.getElementById("status");
function setStatus(msg) {
  if (statusEl) statusEl.textContent = msg;
}

function hexToRgb(hex) {
  const clean = hex.replace("#", "");
  return {
    red: parseInt(clean.slice(0, 2), 16),
    green: parseInt(clean.slice(2, 4), 16),
    blue: parseInt(clean.slice(4, 6), 16),
  };
}

document.querySelectorAll(".swatch").forEach((btn) => {
  btn.addEventListener("click", async () => {
    const hex = btn.getAttribute("data-hex");
    if (!hex) return;
    try {
      await core.executeAsModal(
        async () => {
          const rgb = hexToRgb(hex);
          const color = new app.SolidColor();
          color.rgb.red = rgb.red;
          color.rgb.green = rgb.green;
          color.rgb.blue = rgb.blue;
          app.foregroundColor = color;
        },
        { commandName: `Set Foreground Color ${hex}` },
      );
      setStatus(`Foreground set to ${hex}`);
    } catch (err) {
      setStatus(`Color error: ${err?.message || err}`);
    }
  });
});

document.querySelectorAll("[data-doc]").forEach((btn) => {
  btn.addEventListener("click", async () => {
    const raw = btn.getAttribute("data-doc") || "";
    const [w, h, name] = raw.split(",");
    const width = Number(w);
    const height = Number(h);
    try {
      await core.executeAsModal(
        async () => {
          await app.documents.add({
            name: `CrestonHill-${name}`,
            width,
            height,
            resolution: 72,
            mode: "RGBColorMode",
            fill: "white",
          });
        },
        { commandName: `Create ${name} Canvas` },
      );
      setStatus(`Created ${width} × ${height} px canvas`);
    } catch (err) {
      setStatus(`Canvas error: ${err?.message || err}`);
    }
  });
});
