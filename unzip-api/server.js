import express from "express";
import AdmZip from "adm-zip";

const app = express();

// Accepte du binaire ZIP en entrée
app.use(express.raw({ type: "application/zip", limit: "50mb" }));

app.post("/unzip/raw", (req, res) => {
  try {
    const zip = new AdmZip(req.body);
    const entries = zip.getEntries()
      // on renvoie tout; si tu veux filtrer CSV/TXT, décommente la ligne suivante
      // .filter(e => !e.isDirectory && /\.(csv|txt)$/i.test(e.entryName))
      .map(e => ({
        fileName: e.entryName,
        size: e.header.size,
        // lecture en utf8; si tu vois des �, on pourra gérer cp1252 ensuite
        content: e.getData().toString("utf8")
      }));

    return res.json({ files: entries });
  } catch (err) {
    console.error(err);
    return res.status(400).json({ error: err.message || "Failed to unzip" });
  }
});

const port = process.env.PORT || 3000;
app.listen(port, () => {
  console.log(`Unzip API running on port ${port}`);
});
