# 🧬 gene-nucleotide-explorer

A web-based tool that gives access to gene information and nucleotide sequences from NCBI databases through a single interface, without requiring technical knowledge.

**Live demo:** [gne.berkantkazangirler.tech](https://gne.berkantkazangirler.tech/?lang=en)

This project is carried out at Karabük University under the **TÜBİTAK 2209-A University Students Research Projects Support Program**.

---

## 👥 Team

- Project Lead: **Berkant Kazangirler**
- Project Partner: **Emir Kaan Özler**
- Advisor: **Asst. Prof. Dr. Mesut Özdağ**

---

## 🚀 Getting Started

You need two terminals: one for the Flask back end and one for the React front end.

**Back end** (run from the `backend/` folder):

```bash
cd backend
python -m venv venv-win            # Linux/macOS: python3 -m venv .venv
venv-win\Scripts\activate          # Linux/macOS: source .venv/bin/activate
pip install -r requirements.txt
python app.py                      # http://127.0.0.1:5000
```

Optional environment variables:

- `NCBI_API_KEY`: raises the NCBI rate limit from 3 to 10 requests per second.
- `NCBI_EMAIL`: the contact address NCBI asks to be sent with each request.
- `CORS_ORIGINS`: comma-separated origins allowed to call the API from a browser (e.g. `https://gne.berkantkazangirler.tech`). Defaults to `*` (any origin).

**Front end:**

```bash
cd frontend
npm install
npm run dev                        # http://localhost:5173
```

The API address is read from the `VITE_API_URL` variable:

- Development: `frontend/.env` (see `frontend/.env.example`, `http://127.0.0.1:5000`)
- Production build: `frontend/.env.production` (`https://gne-api.berkantkazangirler.tech`)

The variable is embedded in the code at build time, so the front end must be rebuilt if the address changes.

**Tests** (no internet connection required):

```bash
cd backend
python -m unittest discover tests
```

---

## 🔌 API

The back end returns JSON data only; the whole user interface is the React application in the `frontend/` folder. Errors are also returned as JSON in the form `{"error": "...", "code": "...", "params": {...}}`: `error` is a Turkish description, while `code` and `params` let the interface show the error in the selected language. `http://127.0.0.1:5000/` lists the available endpoints.

All gene coordinates are in the gene's own reading direction (5′→3′), start at 1 and lie in the range `1..length`. Genes on the reverse strand are flipped automatically.

| Endpoint | Description |
|---|---|
| `GET /api/search?q=MEFV&organism=Homo sapiens` | Search by gene symbol or Gene ID |
| `GET /api/genes/4210` | Gene summary and normalized coordinates |
| `GET /api/genes/4210/structure` | Transcripts, exons and coding regions (CDS) |
| `GET /api/genes/4210/sequence?start=1&end=500` | Sequence of a window within the gene (up to 5,000 bases) |
| `GET /api/genes/4210/sites?start=1&end=2000&enzymes=EcoRI,BamHI` | Restriction enzyme cut sites in the window |
| `GET /api/enzymes?q=Eco` | Enzymes with known cut sites (REBASE) |

---

## 🌐 Language Support (TR / EN)

The interface is available in Turkish and English. Switch the language with the **TR | EN** toggle in the top bar; the choice is saved in the browser. On the first visit, the site opens in Turkish if the browser language is Turkish and in English otherwise. Add `?lang=en` or `?lang=tr` to the address to choose a language directly (for example, `https://gne.berkantkazangirler.tech/?lang=en`).

The texts live in `frontend/src/i18n/locales/` (`tr.ts`, `en.ts`). When you add a new text, add its key to both files; a missing key causes a TypeScript error during `npm run build`.

---

## 📝 Citation

Citation information will be added once the accompanying paper is published.

---

## 📄 License

This project is licensed under the [MIT License](LICENSE).

The file `backend/database/emboss_e.dat` contains data from [REBASE](http://rebase.neb.com) (The Restriction Enzyme Database, Dr. Richard J. Roberts). It is not covered by the MIT License and is subject to its own terms of use.
