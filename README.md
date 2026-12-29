# Torino – Gent in cabrio

Viaggio panoramico in 3D dell'estate 2026 su una cabrio sportiva: si parte da Torino,
l'auto esce dall'autostrada a ogni tappa, passa davanti ai monumenti e poi rientra.

**Percorso:** Torino → A5 Torino–Aosta → tunnel del Monte Bianco → Digione → Nancy → Lussemburgo (di passaggio) →
Dinant → Ieper → Leuven → Bruxelles → Bruges → Sluis (mulino a vento) → Breskens (faro) → Bruges → Gent

## Come si guarda

Apri `index.html` con un browser recente e premi **Parti**. Serve la connessione a internet,
perché la libreria 3D e il carattere delle scritte si caricano dalla rete.
Il viaggio parte a 4× e tiene sempre la velocità scelta: dura circa 7 minuti (circa 27 a 1×).
I cartelli stradali compaiono anche in grande sullo schermo, così si leggono a ogni velocità. I nomi in basso portano direttamente alle tappe.
Il bottone con i tre puntini apre le opzioni; la cartina mostra il percorso reale e i chilometri (circa 1.520, stimati).

## Come si modifica

La pagina è composta dai file in `src/`. Dopo una modifica, `python build.py` ricrea `index.html`.

Realizzato con [three.js](https://threejs.org/).
