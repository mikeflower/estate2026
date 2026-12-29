# Torino – Gent in cabrio

Viaggio panoramico in 3D dell'estate 2026 su una cabrio sportiva: si parte da Torino,
l'auto esce dall'autostrada a ogni tappa, passa davanti ai monumenti e poi rientra.

**Percorso:** Torino → A5 Torino–Aosta → tunnel del Frejus → Digione → Nancy → Lussemburgo (di passaggio) →
Dinant → Ieper → Leuven → Bruxelles → Bruges → Sluis (mulino a vento) → Breskens (faro) → Bruges → Gent

## Come si guarda

Apri `index.html` con un browser recente e premi **Parti**. Serve la connessione a internet,
perché la libreria 3D e il carattere delle scritte si caricano dalla rete.
A velocità 1× il viaggio dura circa 27 minuti; i nomi in basso portano direttamente alle tappe.

## Come si modifica

La pagina è composta dai file in `src/`. Dopo una modifica, `python build.py` ricrea `index.html`.

Realizzato con [three.js](https://threejs.org/).
