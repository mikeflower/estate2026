# Estate 2026

**Torino – Gent e ritorno, in cabrio e in treno** · [guarda il viaggio](https://mikeflower.github.io/estate2026/)

![La cabrio rossa davanti al Monte Bianco](anteprima.jpg)

Viaggio panoramico in 3D dell'estate 2026 su una cabrio sportiva: si parte da Torino,
l'auto esce dall'autostrada a ogni tappa, passa davanti ai monumenti e poi rientra.

**Percorso:** Torino → A5 Torino–Aosta → tunnel del Monte Bianco → Digione → Nancy → Lussemburgo (di passaggio) →
Dinant → Ieper → Leuven → Bruxelles → Bruges → Sluis (mulino a vento) → Cadzand (spiaggia) → Breskens (faro) → Bruges → Gent → Bruges (in treno) → Torino

## Come si guarda

Apri `index.html` con un browser recente e premi **Parti**. Serve la connessione a internet,
perché la libreria 3D e il carattere delle scritte si caricano dalla rete.
Il viaggio parte a 6× con la grafica alta e tiene sempre la velocità scelta: dura circa 7 minuti
(circa 9 e mezzo a 4×, poco più di mezz'ora a 1×). Si parte da Torino di notte, dopo aver caricato le valigie nel cofano, e si arriva a Gent all'alba.
A Digione ci si ferma per un brindisi con il Borgogna, a Nancy per due passi in Place Stanislas; Dinant si vede dalla Mosa, accanto a un battello.
Quando piove, a Leuven, la capote si chiude; poi si riapre davanti all'arcobaleno. In Borgogna il TGV sorpassa l'auto tra i vigneti. A Bruxelles la Grand-Place si accende di luci colorate,
a Bruges ci si ferma a mangiare un waffle con la panna sotto il Belfort, a Cadzand si cammina tra le dune fino alla spiaggia e a Breskens i gabbiani girano intorno al faro mentre passa il traghetto: lì ci scappa anche un selfie. Di notte, sui canali di Bruges, ci sono i cigni e i fuochi d'artificio.
A Bruges la cabrio resta davanti alla stazione: a Gent si va e si torna in treno, si passeggia tra il castello e la chiesa di San Nicola e si aspetta l'alba sul canale.
Poi si riprende l'auto a Bruges, si passa tra i mulini, e via: rientro lampo a Torino, dove si scaricano le valigie piene di adesivi delle tappe, con i titoli di coda. Sul telefono lo schermo resta acceso finché il viaggio va.

Il link resta sempre lo stesso: all'apertura la pagina legge `versione.txt` e, se ne esiste una più nuova, si ricarica da sola. `build.py` scrive insieme `index.html` e `versione.txt`: vanno caricati tutti e due.
I cartelli stradali compaiono anche in grande sullo schermo, così si leggono a ogni velocità. I nomi in basso portano direttamente alle tappe.
Il bottone con i tre puntini apre le opzioni; la cartina mostra il percorso reale e i chilometri (circa 2.660 tra andata e ritorno, stimati).

## Come si modifica

La pagina è composta dai file in `src/`. Dopo una modifica, `python build.py` ricrea `index.html`.
`anteprima.jpg` è l'immagine che compare quando si condivide il link.

Realizzato con [three.js](https://threejs.org/).
