/* Umfrage LB_Stammbaumanalyse – gemeinsame Fragen für Umfrage und Auswertung.
   ENDPOINT: URL der Google-Apps-Script-Web-App (siehe auswertung.html → Einrichtung).
   Solange ENDPOINT leer ist, kann die Umfrage ausgefüllt, aber nicht abgeschickt werden. */
const ENDPOINT = "";

const SKALA_ZUSTIMMUNG = ["trifft gar nicht zu", "trifft eher nicht zu", "teils, teils", "trifft eher zu", "trifft voll zu"];
const SKALA_VERGLEICH = ["Lehrbuch + Aufgaben deutlich besser", "Lehrbuch + Aufgaben eher besser", "beides gleich", "Lernmodul eher besser", "Lernmodul deutlich besser"];
const SKALA_KOENNEN = ["kann ich nicht", "kann ich kaum", "kann ich eher", "kann ich sicher"];

const MODULE = [
  "1 Symbole und Aufbau eines Stammbaums",
  "2 Genetische Grundbegriffe",
  "3 So gehst du bei der Analyse vor",
  "4 Autosomal-dominanter Erbgang",
  "5 Autosomal-rezessiver Erbgang",
  "6 X-chromosomal-rezessiver Erbgang",
  "7 X-chromosomal-dominanter Erbgang",
  "8 Schlüsselstellen und Ausschlussverfahren",
  "9 Genotypen und Wahrscheinlichkeiten",
  "10 Genetische Beratung: ein Fall"
];

/* Typen: likert (1..5), vergleich (-2..+2), koennen (1..4), wahl (ein Wert), mehrfach (Liste), text */
const TEILE = [
  {
    id: "A", titel: "Zu dir", intro: "Die Umfrage ist anonym. Schreib bitte nirgends deinen Namen hin.",
    fragen: [
      { id: "a_klasse", typ: "wahl", text: "Deine Klasse", optionen: ["10a", "10b", "10c", "10d", "andere"], pflicht: false },
      { id: "a_geraet", typ: "wahl", text: "Womit hast du das Lernmodul bearbeitet?", optionen: ["Tablet", "Laptop/PC", "Handy"], pflicht: false },
      { id: "a_fertig", typ: "wahl", text: "Wie weit bist du im Lernmodul gekommen?", optionen: ["alle Module und das Quiz", "alle Module, aber kein Quiz", "etwa die Hälfte", "weniger als die Hälfte"], pflicht: true },
      { id: "a_note", typ: "wahl", text: "Welche Note hat dir das Lernmodul am Ende angezeigt?", optionen: ["1", "2", "3", "4", "5", "6", "weiß nicht / kein Quiz"], pflicht: false }
    ]
  },
  {
    id: "B", titel: "Das Lernmodul", intro: "Wie sehr treffen die Aussagen auf dich zu?",
    fragen: [
      { id: "b_verstaendlich", typ: "likert", text: "Die Erklärungen im Lernmodul waren verständlich.", kurz: "Erklärungen verständlich" },
      { id: "b_niveau", typ: "likert", text: "Die Aufgaben waren nicht zu leicht und nicht zu schwer.", kurz: "Schwierigkeit passend" },
      { id: "b_feedback", typ: "likert", text: "Die direkte Rückmeldung zu meinen Antworten hat mir geholfen.", kurz: "Rückmeldung hilfreich" },
      { id: "b_punkte", typ: "likert", text: "Das Punktesystem hat mich motiviert.", kurz: "Punkte motivieren" },
      { id: "b_tempo", typ: "likert", text: "Ich konnte in meinem eigenen Tempo arbeiten.", kurz: "eigenes Tempo" },
      { id: "b_quiz", typ: "likert", text: "Das Abschlussquiz hat mir gezeigt, was ich schon kann und was noch nicht.", kurz: "Quiz zeigt Stand" },
      { id: "b_bedienung", typ: "likert", text: "Die Bedienung war einfach.", kurz: "Bedienung einfach" },
      { id: "b_konzentration", typ: "likert", text: "Ich war die meiste Zeit konzentriert bei der Sache.", kurz: "konzentriert" },
      { id: "b_gelernt", typ: "likert", text: "Ich habe mit dem Lernmodul viel gelernt.", kurz: "viel gelernt" },
      { id: "b_oefter", typ: "likert", text: "Ich würde gern öfter mit solchen Lernmodulen arbeiten.", kurz: "öfter so arbeiten" },
      { id: "b_hilfreich", typ: "mehrfach", text: "Welche Module haben dir beim Verstehen am meisten geholfen? (höchstens 3)", optionen: MODULE, max: 3, pflicht: false },
      { id: "b_schwer", typ: "mehrfach", text: "Welche Module fandest du am schwierigsten? (höchstens 3)", optionen: MODULE, max: 3, pflicht: false }
    ]
  },
  {
    id: "C", titel: "Lernmodul oder Lehrbuch?",
    intro: "Denk an Stunden, in denen ihr mit dem Lehrbuch gearbeitet und danach Anwendungsaufgaben gelöst habt. Womit gelingt dir das Folgende besser?",
    fragen: [
      { id: "c_verstehen", typ: "vergleich", text: "den Stoff verstehen", kurz: "Stoff verstehen" },
      { id: "c_motivation", typ: "vergleich", text: "Lust haben, mich mit dem Thema zu beschäftigen", kurz: "Motivation" },
      { id: "c_konzentration", typ: "vergleich", text: "konzentriert bleiben", kurz: "Konzentration" },
      { id: "c_kontrolle", typ: "vergleich", text: "merken, ob ich etwas richtig verstanden habe", kurz: "Selbstkontrolle" },
      { id: "c_tempo", typ: "vergleich", text: "in meinem eigenen Tempo arbeiten", kurz: "eigenes Tempo" },
      { id: "c_begriffe", typ: "vergleich", text: "Fachbegriffe richtig verwenden", kurz: "Fachbegriffe" },
      { id: "c_merken", typ: "vergleich", text: "mir den Stoff lange merken", kurz: "langfristig merken" },
      { id: "c_lk", typ: "vergleich", text: "mich auf eine Leistungskontrolle vorbereiten", kurz: "LK-Vorbereitung" },
      { id: "c_hilfe", typ: "vergleich", text: "Hilfe bekommen, wenn ich nicht weiterkomme", kurz: "Hilfe bekommen" },
      { id: "c_spass", typ: "vergleich", text: "Spaß beim Lernen haben", kurz: "Spaß" },
      { id: "c_zukunft", typ: "wahl", text: "Wie möchtest du ein neues Thema künftig am liebsten lernen?", pflicht: true,
        optionen: ["nur mit Lernmodul", "überwiegend Lernmodul, etwas Lehrbuch", "halb und halb", "überwiegend Lehrbuch + Aufgaben, etwas Lernmodul", "nur mit Lehrbuch + Aufgaben"] }
    ]
  },
  {
    id: "D", titel: "Was kannst du jetzt?", intro: "Schätze ehrlich ein, wie sicher du nach dem Lernmodul bist.",
    fragen: [
      { id: "d_symbole", typ: "koennen", text: "Ich kann die Symbole eines Stammbaums lesen.", kurz: "Symbole lesen" },
      { id: "d_erbgang", typ: "koennen", text: "Ich kann den Erbgang mit Schlüsselstellen begründet bestimmen.", kurz: "Erbgang begründen" },
      { id: "d_ausschluss", typ: "koennen", text: "Ich kann Erbgänge mit dem Ausschlussverfahren ausschließen.", kurz: "Ausschlussverfahren" },
      { id: "d_xauto", typ: "koennen", text: "Ich kann X-chromosomale und autosomale Erbgänge unterscheiden.", kurz: "X vs. autosomal" },
      { id: "d_genotyp", typ: "koennen", text: "Ich kann die Genotypen von Personen im Stammbaum ermitteln.", kurz: "Genotypen ermitteln" },
      { id: "d_wkeit", typ: "koennen", text: "Ich kann Wahrscheinlichkeiten für Nachkommen berechnen.", kurz: "Wahrscheinlichkeiten" }
    ]
  },
  {
    id: "E", titel: "Deine Meinung in Worten", intro: "Diese Fragen sind freiwillig, helfen aber sehr.",
    fragen: [
      { id: "e_gut", typ: "text", text: "Was hat dir am Lernmodul besonders gut gefallen?", pflicht: false },
      { id: "e_besser", typ: "text", text: "Was sollte am Lernmodul verbessert werden?", pflicht: false },
      { id: "e_lehrbuch", typ: "text", text: "Was ist am Lernen mit Lehrbuch + Aufgaben besser als am Lernmodul?", pflicht: false },
      { id: "e_sonst", typ: "text", text: "Möchtest du sonst noch etwas sagen?", pflicht: false }
    ]
  }
];
