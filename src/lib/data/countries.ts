export interface CountryGroup {
  label: string;
  countries: string[];
}

export const COUNTRY_GROUPS: CountryGroup[] = [
  {
    label: "Zone UEMOA (FCFA XOF)",
    countries: [
      "Côte d'Ivoire",
      "Sénégal",
      "Burkina Faso",
      "Mali",
      "Bénin",
      "Togo",
      "Niger",
      "Guinée-Bissau",
    ],
  },
  {
    label: "Zone CEMAC (FCFA XAF)",
    countries: [
      "Cameroun",
      "Gabon",
      "Congo",
      "Tchad",
      "République centrafricaine",
      "Guinée équatoriale",
    ],
  },
  {
    label: "Autres Pays d'Afrique",
    countries: [
      "Afrique du Sud",
      "Algérie",
      "Angola",
      "Botswana",
      "Burundi",
      "Cap-Vert",
      "Comores",
      "Djibouti",
      "Égypte",
      "Éthiopie",
      "Gambie",
      "Ghana",
      "Guinée",
      "Kenya",
      "Madagascar",
      "Maroc",
      "Maurice",
      "Mauritanie",
      "Mozambique",
      "Namibie",
      "Nigéria",
      "Ouganda",
      "République démocratique du Congo",
      "Rwanda",
      "Seychelles",
      "Sierra Leone",
      "Tanzanie",
      "Tunisie",
      "Zambie",
      "Zimbabwe",
    ],
  },
  {
    label: "International",
    countries: [
      "France",
      "Belgique",
      "Suisse",
      "Luxembourg",
      "Canada",
      "États-Unis",
      "Royaume-Uni",
      "Allemagne",
      "Espagne",
      "Italie",
      "Émirats arabes unis",
      "Autre",
    ],
  },
];

export const ALL_COUNTRIES: string[] = COUNTRY_GROUPS.flatMap(
  (group) => group.countries
);
