# Skill dan MCP

Dicek 17 Desember 2026.

## Pasang dulu (jalankan di terminal, di folder proyek, sebelum buka Claude Code)

```bash
# 1. find-skills: nyari skill lain
npx skills add vercel-labs/skills --skill find-skills -a claude-code

# 2. antislop: aturan biar UI dan tulisan nggak berasa AI
npx skills add miqdadbadjuber/anti-slop -a claude-code

# 3. unslop: audit dan perbaikan UI yang sudah jadi
claude plugin install unslop --marketplace heydamir/unslop --scope local

# 4. codebase-memory: peta kode, berupa MCP server
npm install -g codebase-memory-mcp
codebase-memory-mcp install
```

Buka sesi Claude Code baru setelah itu. Cek dengan `/mcp` dan `/skills`.

`codebase-memory-mcp install` ikut nulis konfigurasi dan hooks ke agent yang terdeteksi di komputer. Kalau nggak mau hooks-nya: `codebase-memory-mcp install --no-hooks`.

## Kapan dipakai

| Nama | Kapan | Cara |
|---|---|---|
| find-skills | Awal Fase 0, dan tiap mentok di area khusus | Cari: OOXML/xlsx, React, Playwright, aksesibilitas, desain logo/SVG |
| antislop | Selama nulis UI dan copy | Mode **during** untuk seluruh proyek ini |
| unslop | Akhir Fase 1, Fase 3, dan Fase 6 | `/unslop` mode polish |
| codebase-memory | Index di akhir Fase 0, lalu tiap sesi | `index_repository`, `search_graph`, `trace_path`, `detect_changes`, `get_architecture` |

## Aturan

- Sebelum pasang skill baru dari find-skills: baca `SKILL.md` dan script-nya, cek pembuat dan jumlah pemakaiannya, lalu minta izin user. Maksimal 4 skill tambahan.
- Arah desain sudah diputuskan di `DESIGN.md`. Skill dipakai buat nemuin cacat, bukan buat ganti palet, font, atau layout.
- unslop suka nyaranin hero visual atau ilustrasi. Lewati, ini alat kerja tanpa landing page.
- Kalau ada skill yang nggak kepasang, bilang ke user dan lanjut kerja dengan `DESIGN.md`. Jangan pura-pura sudah memakainya.
