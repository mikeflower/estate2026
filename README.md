# Estate 2026

**Torino – Gent e ritorno, in cabrio e in treno** · [guarda il viaggio](https://mikeflower.github.io/estate2026/)

![La cabrio rossa tra le montagne, lui con il berretto blu e lei rosa](anteprima.jpg)

Viaggio panoramico in 3D dell'estate 2026 su una cabrio sportiva: si parte da Torino,
l'auto esce dall'autostrada a ogni tappa, passa davanti ai monumenti e poi rientra.

**Percorso:** Torino → A5 Torino–Aosta → tunnel del Monte Bianco → Digione → Nancy → Lussemburgo (sosta per il pieno) →
Dinant → Ieper → Leuven → Bruxelles e ritorno a Leuven (in treno) → Bruges → Sluis (mulino a vento) → Cadzand (spiaggia) → Breskens (faro) → Bruges → Gent e ritorno a Bruges (in treno) → Torino

## Come si guarda

Apri `index.html` con un browser recente e premi **Parti**. Serve la connessione a internet,
perché la libreria 3D e il carattere delle scritte si caricano dalla rete.
Il viaggio parte a 6× con la grafica alta e tiene sempre la velocità scelta: dura circa 8 minuti
(di più a velocità più basse). Si parte da Torino di notte, dopo aver caricato le valigie nel cofano, e si arriva a Digione al mattino.
Ogni tappa ha la sua giornata: a Digione, Nancy, Dinant, Ieper e Bruges si arriva, si lascia l'auto, si visita la città a piedi fino al tramonto e il mattino dopo si riparte. L'entrata in hotel con le valigie si vede solo a Digione; nelle altre città la notte passa in pochi secondi, dal buio all'alba, sopra un monumento. Lui ha la barba corta, i capelli cortissimi e il berretto blu; lei i capelli lunghi castani, la maglia a righe e il berretto rosa.
A Digione si consulta la cartina davanti alla Porte Guillaume e ci si ferma per un brindisi con il Borgogna, a Nancy per due passi in Place Stanislas; a Dinant si passeggia tra i sassofoni del ponte e il lungofiume, si fa una gita in battello sulla Mosa sotto la Collegiata e la Cittadella, e la sera si cena all'aperto sulla Mosa, a lume di candela con una birra d'abbazia; a Ieper lui la fotografa davanti alla Lakenhalle e, al tramonto, si ascolta il Last Post sotto la Porta di Menin.
In Lussemburgo ci si ferma in un'area di servizio: lui fa il pieno, lei torna con due caffè.
In Borgogna il TGV sorpassa l'auto tra i vigneti. A Leuven si arriva di sera sotto la pioggia, con la capote chiusa: si lascia l'auto e si gira sotto l'ombrello; di notte smette di piovere, il mattino dopo c'è l'arcobaleno e si va in treno a Bruxelles:
l'Atomium, il Manneken Pis, la cioccolateria e, la sera, la Grand-Place illuminata a colori. Si torna in treno a dormire a Leuven, con il sacchetto delle praline sul tavolino, e al mattino si riparte in cabrio con la capote aperta.
A Bruges ci si ferma a mangiare un waffle con la panna sotto il Belfort e ci si riposa su una panchina del Burg. Il giorno dopo si va in gita in Olanda, senza autostrada: una provinciale tra canali, pioppi, mucche e piste ciclabili. A Sluis si scende a vedere il mulino, a Cadzand si cammina tra le dune fino alla spiaggia e a Breskens i gabbiani girano intorno al faro mentre passa il traghetto: lì ci scappa anche un selfie. La sera si torna a Bruges e si passeggia lungo i canali, con i cigni e i fuochi d'artificio, visti anche dalla barca.
Il mattino dopo si va in treno a Gent, si passeggia tra il castello e la chiesa di San Nicola, si fa un giro in barca lungo la Graslei, si guarda il tramonto sul canale e la sera si torna a Bruges.
Il mattino seguente si riprende l'auto, si passa tra i mulini, e via: rientro lampo a Torino, dove si scaricano le valigie piene di adesivi delle tappe, con i titoli di coda.
Alla fine si apre l'album: 12 polaroid scattate durante il viaggio si dispongono intorno alla cartina, e toccandole si ingrandiscono. Sul telefono lo schermo resta acceso finché il viaggio va.

Il link resta sempre lo stesso: all'apertura la pagina legge `versione.txt` e, se ne esiste una più nuova, si ricarica da sola. `build.py` scrive insieme `index.html` e `versione.txt`: vanno caricati tutti e due.
Un tocco sullo schermo (o la freccia destra) porta alla scena successiva; trascinando si gira la vista.
Sulla carrozzeria si riflette il paesaggio, a Leuven l'asfalto bagnato fa da specchio alle luci e di notte i fari illuminano la strada.
Tra Digione e Nancy, Dinant e Ieper, Ieper e Leuven, Leuven e Bruges si vola sopra una cartina in rilievo: la cabrio ci corre sopra, la strada si accende dietro di lei e si scende in picchiata verso la tappa dopo.
Prima di Leuven arriva un temporale, con saette e tuoni, e a Dinant si riparte all'alba nella nebbia sulla Mosa.
In quattro momenti il tempo si ferma per due secondi e la camera gira intorno alla scena: con il TGV in Borgogna, sotto l'ombrello a Leuven, al faro di Breskens e in barca a Bruges con i fuochi.
Le inquadrature cambiano a tempo di musica, con riprese basse accanto all'auto, dal drone e durante i sorpassi; nei tratti di strada senza niente da vedere uno stacco porta più avanti.
I cartelli stradali compaiono anche in grande sullo schermo, così si leggono a ogni velocità. I nomi in basso portano direttamente alle tappe.
Il bottone con i tre puntini apre le opzioni; la cartina mostra il percorso reale e i chilometri (circa 2.715 tra andata e ritorno, stimati).

La musica è originale e cambia con i luoghi: da Torino a Digione è notturna, con i tamburi che entrano all'uscita dal tunnel del Monte Bianco.
Quando si va a piedi si abbassa e si sentono i luoghi: i passi sul selciato, le campane, i campanelli delle bici in Olanda, le gocce sull'ombrello a Leuven, il brusio della cena, il motore delle barche e la sirena del battello. A Ieper la musica tace e restano solo le trombe: un breve frammento sintetizzato del Last Post.

## Come si modifica

La pagina è composta dai file in `src/`. Dopo una modifica, `python build.py` ricrea `index.html`.
`anteprima.jpg` è l'immagine che compare quando si condivide il link.

Realizzato con [three.js](https://threejs.org/).
