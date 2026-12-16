// Archivo generado automáticamente desde sedes.xlsx.
// No edites este archivo a mano: ejecuta actualizar_sedes.py.
// Las sedes históricas son fijas hasta 2032; las candidatas se usan para el futuro de Carrera.

const SEDES_HISTORICAS = [
  {
    "anio": 1896,
    "ciudad": "Atenas",
    "pais": "Grecia",
    "codigoPais": "GRE",
    "continente": "Europa"
  },
  {
    "anio": 1900,
    "ciudad": "París",
    "pais": "Francia",
    "codigoPais": "FRA",
    "continente": "Europa"
  },
  {
    "anio": 1904,
    "ciudad": "San Luis",
    "pais": "Estados Unidos",
    "codigoPais": "USA",
    "continente": "América"
  },
  {
    "anio": 1908,
    "ciudad": "Londres",
    "pais": "Reino Unido",
    "codigoPais": "GBR",
    "continente": "Europa"
  },
  {
    "anio": 1912,
    "ciudad": "Estocolmo",
    "pais": "Suecia",
    "codigoPais": "SWE",
    "continente": "Europa"
  },
  {
    "anio": 1920,
    "ciudad": "Amberes",
    "pais": "Bélgica",
    "codigoPais": "BEL",
    "continente": "Europa"
  },
  {
    "anio": 1924,
    "ciudad": "París",
    "pais": "Francia",
    "codigoPais": "FRA",
    "continente": "Europa"
  },
  {
    "anio": 1928,
    "ciudad": "Ámsterdam",
    "pais": "Países Bajos",
    "codigoPais": "NED",
    "continente": "Europa"
  },
  {
    "anio": 1932,
    "ciudad": "Los Ángeles",
    "pais": "Estados Unidos",
    "codigoPais": "USA",
    "continente": "América"
  },
  {
    "anio": 1936,
    "ciudad": "Berlín",
    "pais": "Alemania",
    "codigoPais": "GER",
    "continente": "Europa"
  },
  {
    "anio": 1948,
    "ciudad": "Londres",
    "pais": "Reino Unido",
    "codigoPais": "GBR",
    "continente": "Europa"
  },
  {
    "anio": 1952,
    "ciudad": "Helsinki",
    "pais": "Finlandia",
    "codigoPais": "FIN",
    "continente": "Europa"
  },
  {
    "anio": 1956,
    "ciudad": "Melbourne",
    "pais": "Australia",
    "codigoPais": "AUS",
    "continente": "Oceanía"
  },
  {
    "anio": 1960,
    "ciudad": "Roma",
    "pais": "Italia",
    "codigoPais": "ITA",
    "continente": "Europa"
  },
  {
    "anio": 1964,
    "ciudad": "Tokio",
    "pais": "Japón",
    "codigoPais": "JPN",
    "continente": "Asia"
  },
  {
    "anio": 1968,
    "ciudad": "Ciudad de México",
    "pais": "México",
    "codigoPais": "MEX",
    "continente": "América"
  },
  {
    "anio": 1972,
    "ciudad": "Múnich",
    "pais": "Alemania",
    "codigoPais": "GER",
    "continente": "Europa"
  },
  {
    "anio": 1976,
    "ciudad": "Montreal",
    "pais": "Canadá",
    "codigoPais": "CAN",
    "continente": "América"
  },
  {
    "anio": 1980,
    "ciudad": "Moscú",
    "pais": "URSS",
    "codigoPais": "URS",
    "continente": "Europa"
  },
  {
    "anio": 1984,
    "ciudad": "Los Ángeles",
    "pais": "Estados Unidos",
    "codigoPais": "USA",
    "continente": "América"
  },
  {
    "anio": 1988,
    "ciudad": "Seúl",
    "pais": "Corea del Sur",
    "codigoPais": "KOR",
    "continente": "Asia"
  },
  {
    "anio": 1992,
    "ciudad": "Barcelona",
    "pais": "España",
    "codigoPais": "ESP",
    "continente": "Europa"
  },
  {
    "anio": 1996,
    "ciudad": "Atlanta",
    "pais": "Estados Unidos",
    "codigoPais": "USA",
    "continente": "América"
  },
  {
    "anio": 2000,
    "ciudad": "Sídney",
    "pais": "Australia",
    "codigoPais": "AUS",
    "continente": "Oceanía"
  },
  {
    "anio": 2004,
    "ciudad": "Atenas",
    "pais": "Grecia",
    "codigoPais": "GRE",
    "continente": "Europa"
  },
  {
    "anio": 2008,
    "ciudad": "Pekín",
    "pais": "China",
    "codigoPais": "CHN",
    "continente": "Asia"
  },
  {
    "anio": 2012,
    "ciudad": "Londres",
    "pais": "Reino Unido",
    "codigoPais": "GBR",
    "continente": "Europa"
  },
  {
    "anio": 2016,
    "ciudad": "Río de Janeiro",
    "pais": "Brasil",
    "codigoPais": "BRA",
    "continente": "América"
  },
  {
    "anio": 2020,
    "ciudad": "Tokio",
    "pais": "Japón",
    "codigoPais": "JPN",
    "continente": "Asia"
  },
  {
    "anio": 2024,
    "ciudad": "París",
    "pais": "Francia",
    "codigoPais": "FRA",
    "continente": "Europa"
  },
  {
    "anio": 2028,
    "ciudad": "Los Ángeles",
    "pais": "Estados Unidos",
    "codigoPais": "USA",
    "continente": "América"
  },
  {
    "anio": 2032,
    "ciudad": "Brisbane",
    "pais": "Australia",
    "codigoPais": "AUS",
    "continente": "Oceanía"
  }
];

const SEDES_CANDIDATAS = [
  {
    "ciudad": "Atenas",
    "pais": "Grecia",
    "codigoPais": "GRE",
    "continente": "Europa",
    "pesoBase": 4
  },
  {
    "ciudad": "París",
    "pais": "Francia",
    "codigoPais": "FRA",
    "continente": "Europa",
    "pesoBase": 5
  },
  {
    "ciudad": "San Luis",
    "pais": "Estados Unidos",
    "codigoPais": "USA",
    "continente": "América",
    "pesoBase": 2
  },
  {
    "ciudad": "Londres",
    "pais": "Reino Unido",
    "codigoPais": "GBR",
    "continente": "Europa",
    "pesoBase": 4
  },
  {
    "ciudad": "Estocolmo",
    "pais": "Suecia",
    "codigoPais": "SWE",
    "continente": "Europa",
    "pesoBase": 3
  },
  {
    "ciudad": "Amberes",
    "pais": "Bélgica",
    "codigoPais": "BEL",
    "continente": "Europa",
    "pesoBase": 2
  },
  {
    "ciudad": "Ámsterdam",
    "pais": "Países Bajos",
    "codigoPais": "NED",
    "continente": "Europa",
    "pesoBase": 3
  },
  {
    "ciudad": "Los Ángeles",
    "pais": "Estados Unidos",
    "codigoPais": "USA",
    "continente": "América",
    "pesoBase": 4
  },
  {
    "ciudad": "Berlín",
    "pais": "Alemania",
    "codigoPais": "GER",
    "continente": "Europa",
    "pesoBase": 4
  },
  {
    "ciudad": "Helsinki",
    "pais": "Finlandia",
    "codigoPais": "FIN",
    "continente": "Europa",
    "pesoBase": 3
  },
  {
    "ciudad": "Melbourne",
    "pais": "Australia",
    "codigoPais": "AUS",
    "continente": "Oceanía",
    "pesoBase": 3
  },
  {
    "ciudad": "Roma",
    "pais": "Italia",
    "codigoPais": "ITA",
    "continente": "Europa",
    "pesoBase": 4
  },
  {
    "ciudad": "Tokio",
    "pais": "Japón",
    "codigoPais": "JPN",
    "continente": "Asia",
    "pesoBase": 4
  },
  {
    "ciudad": "Ciudad de México",
    "pais": "México",
    "codigoPais": "MEX",
    "continente": "América",
    "pesoBase": 3
  },
  {
    "ciudad": "Múnich",
    "pais": "Alemania",
    "codigoPais": "GER",
    "continente": "Europa",
    "pesoBase": 3
  },
  {
    "ciudad": "Montreal",
    "pais": "Canadá",
    "codigoPais": "CAN",
    "continente": "América",
    "pesoBase": 4
  },
  {
    "ciudad": "Moscú",
    "pais": "Rusia",
    "codigoPais": "RUS",
    "continente": "Europa",
    "pesoBase": 3
  },
  {
    "ciudad": "Seúl",
    "pais": "Corea del Sur",
    "codigoPais": "KOR",
    "continente": "Asia",
    "pesoBase": 4
  },
  {
    "ciudad": "Barcelona",
    "pais": "España",
    "codigoPais": "ESP",
    "continente": "Europa",
    "pesoBase": 4
  },
  {
    "ciudad": "Atlanta",
    "pais": "Estados Unidos",
    "codigoPais": "USA",
    "continente": "América",
    "pesoBase": 3
  },
  {
    "ciudad": "Sídney",
    "pais": "Australia",
    "codigoPais": "AUS",
    "continente": "Oceanía",
    "pesoBase": 4
  },
  {
    "ciudad": "Pekín",
    "pais": "China",
    "codigoPais": "CHN",
    "continente": "Asia",
    "pesoBase": 4
  },
  {
    "ciudad": "Río de Janeiro",
    "pais": "Brasil",
    "codigoPais": "BRA",
    "continente": "América",
    "pesoBase": 3
  },
  {
    "ciudad": "Brisbane",
    "pais": "Australia",
    "codigoPais": "AUS",
    "continente": "Oceanía",
    "pesoBase": 3
  },
  {
    "ciudad": "Madrid",
    "pais": "España",
    "codigoPais": "ESP",
    "continente": "Europa",
    "pesoBase": 4
  },
  {
    "ciudad": "Sevilla",
    "pais": "España",
    "codigoPais": "ESP",
    "continente": "Europa",
    "pesoBase": 3
  },
  {
    "ciudad": "Valladolid",
    "pais": "España",
    "codigoPais": "ESP",
    "continente": "Europa",
    "pesoBase": 3
  },
  {
    "ciudad": "Valencia",
    "pais": "España",
    "codigoPais": "ESP",
    "continente": "Europa",
    "pesoBase": 2
  },
  {
    "ciudad": "Colmenar Viejo",
    "pais": "España",
    "codigoPais": "ESP",
    "continente": "Europa",
    "pesoBase": 1
  },
  {
    "ciudad": "Tenerife",
    "pais": "España",
    "codigoPais": "ESP",
    "continente": "Europa",
    "pesoBase": 1
  },
  {
    "ciudad": "Bilbao",
    "pais": "España",
    "codigoPais": "ESP",
    "continente": "Europa",
    "pesoBase": 2
  },
  {
    "ciudad": "Lyon",
    "pais": "Francia",
    "codigoPais": "FRA",
    "continente": "Europa",
    "pesoBase": 2
  },
  {
    "ciudad": "Nueva Delhi",
    "pais": "India",
    "codigoPais": "IND",
    "continente": "Asia",
    "pesoBase": 3
  },
  {
    "ciudad": "Chicago",
    "pais": "Estados Unidos",
    "codigoPais": "USA",
    "continente": "América",
    "pesoBase": 3
  },
  {
    "ciudad": "Milán",
    "pais": "Italia",
    "codigoPais": "ITA",
    "continente": "Europa",
    "pesoBase": 3
  },
  {
    "ciudad": "Alejandría",
    "pais": "Egipto",
    "codigoPais": "EGY",
    "continente": "África",
    "pesoBase": 2
  },
  {
    "ciudad": "Bruselas",
    "pais": "Bélgica",
    "codigoPais": "BEL",
    "continente": "Europa",
    "pesoBase": 3
  },
  {
    "ciudad": "Budapest",
    "pais": "Hungría",
    "codigoPais": "HUN",
    "continente": "Europa",
    "pesoBase": 4
  },
  {
    "ciudad": "Cleveland",
    "pais": "Estados Unidos",
    "codigoPais": "USA",
    "continente": "América",
    "pesoBase": 2
  },
  {
    "ciudad": "La Habana",
    "pais": "Cuba",
    "codigoPais": "CUB",
    "continente": "América",
    "pesoBase": 2
  },
  {
    "ciudad": "Philadelphia",
    "pais": "Estados Unidos",
    "codigoPais": "USA",
    "continente": "América",
    "pesoBase": 3
  },
  {
    "ciudad": "Praga",
    "pais": "República Checa",
    "codigoPais": "CZE",
    "continente": "Europa",
    "pesoBase": 3
  },
  {
    "ciudad": "Buenos Aires",
    "pais": "Argentina",
    "codigoPais": "ARG",
    "continente": "América",
    "pesoBase": 3
  },
  {
    "ciudad": "Colonia",
    "pais": "Alemania",
    "codigoPais": "GER",
    "continente": "Europa",
    "pesoBase": 2
  },
  {
    "ciudad": "Dublín",
    "pais": "Irlanda",
    "codigoPais": "IRL",
    "continente": "Europa",
    "pesoBase": 2
  },
  {
    "ciudad": "Frankfurt",
    "pais": "Alemania",
    "codigoPais": "GER",
    "continente": "Europa",
    "pesoBase": 2
  },
  {
    "ciudad": "Lausanne",
    "pais": "Suiza",
    "codigoPais": "SUI",
    "continente": "Europa",
    "pesoBase": 2
  },
  {
    "ciudad": "Montevideo",
    "pais": "Uruguay",
    "codigoPais": "URU",
    "continente": "América",
    "pesoBase": 2
  },
  {
    "ciudad": "Nuremberg",
    "pais": "Alemania",
    "codigoPais": "GER",
    "continente": "Europa",
    "pesoBase": 2
  },
  {
    "ciudad": "Detroit",
    "pais": "Estados Unidos",
    "codigoPais": "USA",
    "continente": "América",
    "pesoBase": 2
  },
  {
    "ciudad": "Minneapolis",
    "pais": "Estados Unidos",
    "codigoPais": "USA",
    "continente": "América",
    "pesoBase": 2
  },
  {
    "ciudad": "San Francisco",
    "pais": "Estados Unidos",
    "codigoPais": "USA",
    "continente": "América",
    "pesoBase": 2
  },
  {
    "ciudad": "Baltimore",
    "pais": "Estados Unidos",
    "codigoPais": "USA",
    "continente": "América",
    "pesoBase": 2
  },
  {
    "ciudad": "Viena",
    "pais": "Austria",
    "codigoPais": "AUT",
    "continente": "Europa",
    "pesoBase": 3
  },
  {
    "ciudad": "Teherán",
    "pais": "Irán",
    "codigoPais": "IRI",
    "continente": "Asia",
    "pesoBase": 2
  },
  {
    "ciudad": "Nagoya",
    "pais": "Japón",
    "codigoPais": "JPN",
    "continente": "Asia",
    "pesoBase": 2
  },
  {
    "ciudad": "Belgrado",
    "pais": "Serbia",
    "codigoPais": "SRB",
    "continente": "Europa",
    "pesoBase": 2
  },
  {
    "ciudad": "Birmingham",
    "pais": "Reino Unido",
    "codigoPais": "GBR",
    "continente": "Europa",
    "pesoBase": 2
  },
  {
    "ciudad": "Toronto",
    "pais": "Canadá",
    "codigoPais": "CAN",
    "continente": "América",
    "pesoBase": 3
  },
  {
    "ciudad": "Manchester",
    "pais": "Reino Unido",
    "codigoPais": "GBR",
    "continente": "Europa",
    "pesoBase": 2
  },
  {
    "ciudad": "Estambul",
    "pais": "Turquía",
    "codigoPais": "TUR",
    "continente": "Europa",
    "pesoBase": 3
  },
  {
    "ciudad": "Brasilia",
    "pais": "Brasil",
    "codigoPais": "BRA",
    "continente": "América",
    "pesoBase": 2
  },
  {
    "ciudad": "Tashkent",
    "pais": "Uzbekistán",
    "codigoPais": "UZB",
    "continente": "Asia",
    "pesoBase": 2
  },
  {
    "ciudad": "Ciudad del Cabo",
    "pais": "Sudáfrica",
    "codigoPais": "RSA",
    "continente": "África",
    "pesoBase": 3
  },
  {
    "ciudad": "Lille",
    "pais": "Francia",
    "codigoPais": "FRA",
    "continente": "Europa",
    "pesoBase": 2
  },
  {
    "ciudad": "San Petersburgo",
    "pais": "Rusia",
    "codigoPais": "RUS",
    "continente": "Europa",
    "pesoBase": 2
  },
  {
    "ciudad": "San Juan",
    "pais": "Puerto Rico",
    "codigoPais": "PUR",
    "continente": "América",
    "pesoBase": 2
  },
  {
    "ciudad": "Osaka",
    "pais": "Japón",
    "codigoPais": "JPN",
    "continente": "Asia",
    "pesoBase": 3
  },
  {
    "ciudad": "Bangkok",
    "pais": "Tailandia",
    "codigoPais": "THA",
    "continente": "Asia",
    "pesoBase": 3
  },
  {
    "ciudad": "El Cairo",
    "pais": "Egipto",
    "codigoPais": "EGY",
    "continente": "África",
    "pesoBase": 3
  },
  {
    "ciudad": "Kuala Lumpur",
    "pais": "Malasia",
    "codigoPais": "MAS",
    "continente": "Asia",
    "pesoBase": 2
  },
  {
    "ciudad": "Nueva York",
    "pais": "Estados Unidos",
    "codigoPais": "USA",
    "continente": "América",
    "pesoBase": 3
  },
  {
    "ciudad": "Leipzig",
    "pais": "Alemania",
    "codigoPais": "GER",
    "continente": "Europa",
    "pesoBase": 2
  },
  {
    "ciudad": "Baku",
    "pais": "Azerbaiyán",
    "codigoPais": "AZE",
    "continente": "Asia",
    "pesoBase": 2
  },
  {
    "ciudad": "Doha",
    "pais": "Catar",
    "codigoPais": "QAT",
    "continente": "Asia",
    "pesoBase": 3
  },
  {
    "ciudad": "Hamburgo",
    "pais": "Alemania",
    "codigoPais": "GER",
    "continente": "Europa",
    "pesoBase": 2
  },
  {
    "ciudad": "Ahmedabad",
    "pais": "India",
    "codigoPais": "IND",
    "continente": "Asia",
    "pesoBase": 3
  },
  {
    "ciudad": "Santiago",
    "pais": "Chile",
    "codigoPais": "CHI",
    "continente": "América",
    "pesoBase": 2
  },
  {
    "ciudad": "Johannesburgo",
    "pais": "Sudáfrica",
    "codigoPais": "RSA",
    "continente": "África",
    "pesoBase": 2
  },
  {
    "ciudad": "Nairobi",
    "pais": "Kenia",
    "codigoPais": "KEN",
    "continente": "África",
    "pesoBase": 2
  },
  {
    "ciudad": "Yakarta",
    "pais": "Indonesia",
    "codigoPais": "INA",
    "continente": "Asia",
    "pesoBase": 2
  },
  {
    "ciudad": "Sarajevo",
    "pais": "Bosnia y Herzegovina",
    "codigoPais": "BIH",
    "continente": "Europa",
    "pesoBase": 3
  },
  {
    "ciudad": "Mostar",
    "pais": "Bosnia y Herzegovina",
    "codigoPais": "BIH",
    "continente": "Europa",
    "pesoBase": 1
  },
  {
    "ciudad": "Casablanca",
    "pais": "Marruecos",
    "codigoPais": "MAR",
    "continente": "África",
    "pesoBase": 2
  },
  {
    "ciudad": "Split",
    "pais": "Croacia",
    "codigoPais": "CRO",
    "continente": "Europa",
    "pesoBase": 2
  },
  {
    "ciudad": "Singapur",
    "pais": "Singapur",
    "codigoPais": "SGP",
    "continente": "Asia",
    "pesoBase": 2
  },
  {
    "ciudad": "Almaty",
    "pais": "Kazajistán",
    "codigoPais": "KAZ",
    "continente": "Asia",
    "pesoBase": 2
  },
  {
    "ciudad": "Astana",
    "pais": "Kazajistán",
    "codigoPais": "KAZ",
    "continente": "Asia",
    "pesoBase": 2
  },
  {
    "ciudad": "Busan",
    "pais": "Corea del Sur",
    "codigoPais": "KOR",
    "continente": "Asia",
    "pesoBase": 2
  },
  {
    "ciudad": "Rabat",
    "pais": "Marruecos",
    "codigoPais": "MAR",
    "continente": "África",
    "pesoBase": 2
  },
  {
    "ciudad": "Auckland",
    "pais": "Nueva Zelanda",
    "codigoPais": "NZL",
    "continente": "Oceanía",
    "pesoBase": 3
  },
  {
    "ciudad": "Perth",
    "pais": "Australia",
    "codigoPais": "AUS",
    "continente": "Oceanía",
    "pesoBase": 3
  },
  {
    "ciudad": "Lima",
    "pais": "Perú",
    "codigoPais": "PER",
    "continente": "América",
    "pesoBase": 2
  },
  {
    "ciudad": "Bogotá",
    "pais": "Colombia",
    "codigoPais": "COL",
    "continente": "América",
    "pesoBase": 2
  },
  {
    "ciudad": "Guadalajara",
    "pais": "México",
    "codigoPais": "MEX",
    "continente": "América",
    "pesoBase": 2
  },
  {
    "ciudad": "Dakar",
    "pais": "Senegal",
    "codigoPais": "SEN",
    "continente": "África",
    "pesoBase": 2
  },
  {
    "ciudad": "Abuya",
    "pais": "Nigeria",
    "codigoPais": "NGR",
    "continente": "África",
    "pesoBase": 2
  },
  {
    "ciudad": "Luanda",
    "pais": "Angola",
    "codigoPais": "ANG",
    "continente": "África",
    "pesoBase": 1
  },
  {
    "ciudad": "Venecia",
    "pais": "Italia",
    "codigoPais": "ITA",
    "continente": "Europa",
    "pesoBase": 1
  },
  {
    "ciudad": "Guangzhou",
    "pais": "China",
    "codigoPais": "CHN",
    "continente": "Asia",
    "pesoBase": 2
  },
  {
    "ciudad": "Manila",
    "pais": "Filipinas",
    "codigoPais": "PHI",
    "continente": "Asia",
    "pesoBase": 1
  },
  {
    "ciudad": "Cracovia",
    "pais": "Polonia",
    "codigoPais": "POL",
    "continente": "Europa",
    "pesoBase": 2
  },
  {
    "ciudad": "Varsovia",
    "pais": "Polonia",
    "codigoPais": "POL",
    "continente": "Europa",
    "pesoBase": 1
  },
  {
    "ciudad": "Sofía",
    "pais": "Bulgaria",
    "codigoPais": "BUL",
    "continente": "Europa",
    "pesoBase": 2
  },
  {
    "ciudad": "Vratsa",
    "pais": "Bulgaria",
    "codigoPais": "BUL",
    "continente": "Europa",
    "pesoBase": 1
  },
  {
    "ciudad": "Minsk",
    "pais": "Bielorrusia",
    "codigoPais": "BLR",
    "continente": "Europa",
    "pesoBase": 2
  },
  {
    "ciudad": "Brujas",
    "pais": "Bélgica",
    "codigoPais": "BEL",
    "continente": "Europa",
    "pesoBase": 1
  },
  {
    "ciudad": "Kotor",
    "pais": "Montenegro",
    "codigoPais": "MNE",
    "continente": "Europa",
    "pesoBase": 1
  },
  {
    "ciudad": "Riga",
    "pais": "Letonia",
    "codigoPais": "LAT",
    "continente": "Europa",
    "pesoBase": 1
  },
  {
    "ciudad": "Rennes",
    "pais": "Francia",
    "codigoPais": "FRA",
    "continente": "Europa",
    "pesoBase": 1
  },
  {
    "ciudad": "Washington",
    "pais": "Estados Unidos",
    "codigoPais": "USA",
    "continente": "América",
    "pesoBase": 1
  },
  {
    "ciudad": "La Paz",
    "pais": "Bolivia",
    "codigoPais": "BOL",
    "continente": "América",
    "pesoBase": 1
  },
  {
    "ciudad": "Kingston",
    "pais": "Jamaica",
    "codigoPais": "JAM",
    "continente": "América",
    "pesoBase": 1
  },
  {
    "ciudad": "Lisboa",
    "pais": "Portugal",
    "codigoPais": "POR",
    "continente": "Europa",
    "pesoBase": 2
  },
  {
    "ciudad": "Porto",
    "pais": "Portugal",
    "codigoPais": "POR",
    "continente": "Europa",
    "pesoBase": 1
  },
  {
    "ciudad": "Braga",
    "pais": "Portugal",
    "codigoPais": "POR",
    "continente": "Europa",
    "pesoBase": 1
  },
  {
    "ciudad": "Oviedo",
    "pais": "España",
    "codigoPais": "ESP",
    "continente": "Europa",
    "pesoBase": 1
  },
  {
    "ciudad": "Liubliana",
    "pais": "Eslovenia",
    "codigoPais": "SLO",
    "continente": "Europa",
    "pesoBase": 1
  },
  {
    "ciudad": "Vallecas",
    "pais": "España",
    "codigoPais": "ESP",
    "continente": "Europa",
    "pesoBase": 2
  },
  {
    "ciudad": "Antananarivo",
    "pais": "Madagascar",
    "codigoPais": "MAD",
    "continente": "África",
    "pesoBase": 2
  },
  {
    "ciudad": "Villaverde Alto",
    "pais": "España",
    "codigoPais": "ESP",
    "continente": "Europa",
    "pesoBase": 1
  },
  {
    "ciudad": "Soria",
    "pais": "España",
    "codigoPais": "ESP",
    "continente": "Europa",
    "pesoBase": 2
  },
  {
    "ciudad": "Colombo",
    "pais": "Sri Lanka",
    "codigoPais": "SRI",
    "continente": "Asia",
    "pesoBase": 2
  },
  {
    "ciudad": "Mbabane",
    "pais": "Eswatini",
    "codigoPais": "SWZ",
    "continente": "África",
    "pesoBase": 3
  },
  {
    "ciudad": "Laponia",
    "pais": "Noruega",
    "codigoPais": "NOR",
    "continente": "Europa",
    "pesoBase": 4
  },
  {
    "ciudad": "Bergen",
    "pais": "Noruega",
    "codigoPais": "NOR",
    "continente": "Europa",
    "pesoBase": 5
  },
  {
    "ciudad": "Benidorm",
    "pais": "España",
    "codigoPais": "ESP",
    "continente": "Europa",
    "pesoBase": 3
  },
  {
    "ciudad": "Panem",
    "pais": "Estados Unidos",
    "codigoPais": "USA",
    "continente": "América",
    "pesoBase": 4
  },
  {
    "ciudad": "Hogwarts",
    "pais": "Escocia",
    "codigoPais": "SCO",
    "continente": "Europa",
    "pesoBase": 4
  },
  {
    "ciudad": "Adis Abeba",
    "pais": "Etiopía",
    "codigoPais": "ETH",
    "continente": "África",
    "pesoBase": 2
  },
  {
    "ciudad": "Serravalle",
    "pais": "San Marino",
    "codigoPais": "SMR",
    "continente": "Europa",
    "pesoBase": 1
  },
  {
    "ciudad": "Taipei",
    "pais": "Taipei",
    "codigoPais": "TPE",
    "continente": "Asia",
    "pesoBase": 2
  },
  {
    "ciudad": "Suva",
    "pais": "Fiji",
    "codigoPais": "FIJ",
    "continente": "Oceanía",
    "pesoBase": 1
  },
  {
    "ciudad": "Bucarest",
    "pais": "Rumanía",
    "codigoPais": "ROU",
    "continente": "Europa",
    "pesoBase": 3
  },
  {
    "ciudad": "Reikiavik",
    "pais": "Islandia",
    "codigoPais": "ISL",
    "continente": "Europa",
    "pesoBase": 1
  },
  {
    "ciudad": "Accra",
    "pais": "Ghana",
    "codigoPais": "GHA",
    "continente": "África",
    "pesoBase": 3
  },
  {
    "ciudad": "Nicosia",
    "pais": "Chipre",
    "codigoPais": "CYP",
    "continente": "Europa",
    "pesoBase": 2
  },
  {
    "ciudad": "Larnaca",
    "pais": "Chipre",
    "codigoPais": "CYP",
    "continente": "Europa",
    "pesoBase": 1
  }
];
