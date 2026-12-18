// =====================================================================
//  ÉCHÉANCIER DU BUREAU — tiré du document Google « Checklist_saison_Judo_Club »
//  (lu le 18/12/2026). Saison sportive de septembre à août,
//  exercice comptable du 1er août au 31 juillet.
//
//  Champs :
//   id    identifiant unique (ne pas changer, il sert à mémoriser « fait »)
//   m     mois de l'échéance (1 = janvier … 12 = décembre)
//   j     jour limite dans le mois (sinon : fin du mois)
//   ij    pour la préparation de l'interclub : nombre de jours AVANT l'interclub
//         (utilisé si la date de l'interclub est renseignée dans l'échéancier)
//   qui   personne en charge (vide = bureau)
//   imp   true = échéance importante (aussi dans l'agenda Google « Bureau JCO »)
//   note  précision
// =====================================================================
const ECHEANCIER = [
  // ---- Septembre ----
  { id: "sep-sponsors", m: 9, titre: "Relancer les sponsors", qui: "Audric" },
  { id: "sep-forum", m: 9, titre: "Forum des associations (1er samedi de septembre)", qui: "Bureau", imp: true },
  { id: "sep-ceintures", m: 9, titre: "Mettre à jour l'historique des ceintures", qui: "" },
  { id: "sep-reprise", m: 9, titre: "Reprise des cours (mardi et jeudi) et permanences d'inscription", qui: "Bureau" },
  { id: "sep-licences", m: 9, titre: "Saisir les licences", qui: "Michael", imp: true },
  { id: "sep-calendrier", m: 9, titre: "Récupérer le calendrier officiel des compétitions", qui: "Fabien C." },
  { id: "sep-photos", m: 9, titre: "Photos des cours", qui: "" },

  // ---- Octobre ----
  { id: "oct-calendriers", m: 10, titre: "Commander les calendriers (initiative.fr)", qui: "" },
  { id: "oct-cheque1", m: 10, titre: "Encaisser les espèces et le 1er chèque", qui: "Michael" },
  { id: "oct-affiliation", m: 10, titre: "Affiliation à la fédération", qui: "", imp: true },
  { id: "oct-dossiers", m: 10, titre: "Relancer les dossiers d'inscription incomplets", qui: "" },
  { id: "oct-ag", m: 10, titre: "Envoyer les convocations à l'assemblée générale (AG avant la Toussaint)", qui: "Amandine", imp: true },
  { id: "oct-prefecture", m: 10, titre: "Déclaration en préfecture si le bureau change", qui: "Amandine", note: "Seulement en cas de changement du bureau." },

  { id: "nov-subvention-prep", m: 11, titre: "Préparer la demande de subvention à la mairie (pour l'année suivante)", qui: "", imp: true },
  { id: "dec-subvention", m: 12, j: 1, titre: "Envoyer le courrier de demande de subvention à la mairie", qui: "Audric", imp: true, note: "Date limite : 1er décembre (demande faite en N-1 pour l'année à venir)." },

  // ---- Préparation de l'interclub (novembre, calée sur la date de l'interclub si elle est connue) ----
  { id: "ic-benevoles", m: 11, ij: 35, titre: "Interclub : mail aux bénévoles et appel aux lots", qui: "" },
  { id: "ic-mairie", m: 11, ij: 30, titre: "Interclub : déposer en mairie la demande de gymnase et l'autorisation de buvette", qui: "", imp: true, note: "Au plus tard un mois avant l'interclub." },
  { id: "ic-invitations", m: 11, ij: 35, titre: "Interclub : invitations aux clubs (environ 100 clubs, 1 000 combattants maximum)", qui: "" },
  { id: "ic-sante", m: 11, ij: 28, titre: "Interclub : professionnel de santé, boulangerie, planning des bénévoles, lots", qui: "" },
  { id: "ic-tombola", m: 11, ij: 14, titre: "Interclub : tombola, crêpes, clôture des inscriptions, feuilles de poule", qui: "" },

  // ---- Décembre ----
  { id: "dec-interclub", m: 12, ij: 0, titre: "Interclub : installation, journée, rangement, bilan", qui: "Bureau", imp: true },
  { id: "dec-chocolats", m: 12, titre: "Opération chocolats Initiative et papillotes", qui: "" },

  // ---- Janvier ----
  { id: "jan-assurances", m: 1, titre: "Payer les assurances du club et du minibus", qui: "Michael", imp: true, note: "Date d'échéance des contrats à préciser." },
  { id: "jan-cheque2", m: 1, titre: "Encaisser le 2e chèque", qui: "Michael" },
  { id: "jan-galette", m: 1, titre: "Décider pour la galette", qui: "Bureau" },

  // ---- Février à avril ----
  { id: "fev-parents", m: 2, titre: "Semaine des cours parents-enfants", qui: "Fabien C." },
  { id: "fev-championnats", m: 2, titre: "Inscriptions aux championnats départementaux et régionaux", qui: "Fabien C.", imp: true },
  { id: "avr-cheque3", m: 4, titre: "Encaisser le 3e chèque", qui: "Michael" },
  { id: "avr-recompenses", m: 4, titre: "Commander les récompenses de fin de saison", qui: "" },

  { id: "mar-convention", m: 3, titre: "Décisions du bureau sur la convention de bénévolat défrayé du professeur (à partir de mai 2027)", qui: "Bureau", imp: true, note: "Décisions entre janvier et mars 2027." },

  // ---- Mai - juin ----
  { id: "mai-date-ic", m: 5, titre: "Demander à la mairie le samedi de l'interclub (1er ou 2e samedi de décembre)", qui: "Fabien C.", imp: true },
  { id: "mai-verif", m: 6, titre: "Vérifications avant l'été", qui: "Audric" },
  { id: "mai-cotisation", m: 6, titre: "Décider de la cotisation de la saison suivante", qui: "Bureau", imp: true },
  { id: "mai-kimonos", m: 6, titre: "Commander les kimonos", qui: "Michael" },
  { id: "jun-fete", m: 6, titre: "Fête de fin de saison (dernier mardi de juin), puis saisie des ceintures", qui: "Bureau" },
  { id: "jun-veterans", m: 6, titre: "Championnat de France vétérans", qui: "" },

  // ---- Juin - juillet ----
  { id: "jui-flyers", m: 7, titre: "Commander les flyers", qui: "" },
  { id: "jui-formulaire", m: 7, titre: "Mettre à jour le formulaire Google d'inscription", qui: "" },
  { id: "jui-cotisation", m: 7, titre: "Annoncer la cotisation de la saison suivante", qui: "" },

  // ---- Août ----
  { id: "aou-comptes", m: 8, titre: "Clôturer les comptes (exercice au 31 juillet)", qui: "Michael", imp: true },
  { id: "aou-flyers", m: 8, titre: "Autorisation puis distribution des flyers (école, collège)", qui: "" }
];

// Tâches de chaque mois
const ECHEANCIER_MENSUEL = [
  { id: "mens-salaire", titre: "Salaire du professeur (fin de mois)", qui: "Michael" }
];

// Tâches ponctuelles sans mois fixe
const ECHEANCIER_LIBRE = [
  { id: "libre-honorabilite", titre: "Contrôle d'honorabilité", qui: "Fabien M." }
];

// Les personnes du bureau (pour le filtre)
const BUREAU = ["Audric", "Michael", "Amandine", "Charlotte", "Fabien C.", "Fabien M.", "Julien", "Bureau"];
