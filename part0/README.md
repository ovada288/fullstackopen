# Part 0

| Soal | File | Status |
|---|---|---|
| 0.4 New note diagram | [0.4.md](0.4.md) | selesai |
| 0.5 Single page app diagram | [0.5.md](0.5.md) | selesai |
| 0.6 New note in single page app diagram | [0.6.md](0.6.md) | selesai |

Soal 0.1-0.3 adalah bahan bacaan (HTML, CSS, form), tidak ada file yang dikumpulkan.

## Cara menulis diagram (Mermaid)

Contoh dengan kasus lain, yaitu mencari barang di toko online:

```mermaid
sequenceDiagram
    participant browser
    participant server

    Note right of browser: User mengetik "sepatu" lalu menekan Enter

    browser->>server: GET https://toko.example/cari?q=sepatu
    activate server
    server-->>browser: Dokumen HTML
    deactivate server

    browser->>server: GET https://toko.example/style.css
    activate server
    server-->>browser: File CSS
    deactivate server
```

- `browser->>server: ...` : browser mengirim request
- `server-->>browser: ...` : server membalas
- `Note right of browser: ...` : catatan kejadian di browser
