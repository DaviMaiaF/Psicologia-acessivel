// GERADO AUTOMATICAMENTE — não edite à mão.
// Refaça com: node scripts/coletar-equipes.js
//
// Contagem de profissionais por profissão, como cada clínica declarou ao
// CNES. Sem nomes e sem CNS: o script agrega e descarta os dados pessoais.
// null = clínica sem nenhum profissional de saúde no cadastro.

const META_EQUIPES = {
  "fonte": "CNES — quadro de profissionais da consulta pública de estabelecimentos",
  "geradoEm": "2026-08-06",
  "consultadas": 175,
  "comEquipe": 106,
  "comMulti": 38,
  "criterioMulti": "psicólogo no quadro mais ao menos um entre fonoaudiólogo, terapeuta ocupacional, psicopedagogo, neuropsicopedagogo, neurologista ou psiquiatra"
};

const PROFISSOES = [
  "Psicólogo clínico",
  "Médico psiquiatra",
  "Fonoaudiólogo",
  "Nutricionista",
  "Médico clínico",
  "Terapeuta ocupacional",
  "Fisioterapeuta",
  "Psicopedagogo",
  "Enfermeiro",
  "Neuropsicólogo",
  "Pedagogo",
  "Psicólogo social",
  "Assistente social",
  "Farmacêutico",
  "Médico neurologista",
  "Médico pediatra",
  "Neuropsicopedagogo",
  "Arteterapeuta",
  "Médico de família e comunidade",
  "Médico dermatologista",
  "Médico generalista",
  "Preparador físico",
  "Psicólogo hospitalar",
  "Avaliador físico",
  "Cirurgião-dentista",
  "Cirurgião-dentista (endodontia)",
  "Coordenador pedagógico",
  "Fonoaudiólogo (voz)",
  "Médico cardiologista",
  "Médico cirurgião geral",
  "Médico em medicina preventiva e social",
  "Médico endocrinologista",
  "Médico ginecologista e obstetra",
  "Médico homeopata",
  "Médico mastologista",
  "Médico nutrólogo",
  "Médico oftalmologista",
  "Médico otorrinolaringologista",
  "Médico patologista",
  "Musicoterapeuta",
  "Profissional de educação física",
  "Psicanalista"
];

const EQUIPES = {
  "56928": null,
  "198749": null,
  "295930": null,
  "405434": {
    "profissionais": [
      {
        "profissao": "Psicólogo clínico",
        "quantidade": 1
      },
      {
        "profissao": "Psicólogo social",
        "quantidade": 1
      },
      {
        "profissao": "Fonoaudiólogo",
        "quantidade": 1
      },
      {
        "profissao": "Psicopedagogo",
        "quantidade": 2
      }
    ],
    "total": 5,
    "neuropsicologo": false,
    "multi": true
  },
  "414727": null,
  "514829": null,
  "532134": {
    "profissionais": [
      {
        "profissao": "Psicólogo clínico",
        "quantidade": 2
      }
    ],
    "total": 2,
    "neuropsicologo": false,
    "multi": false
  },
  "735078": {
    "profissionais": [
      {
        "profissao": "Psicólogo clínico",
        "quantidade": 2
      },
      {
        "profissao": "Terapeuta ocupacional",
        "quantidade": 1
      },
      {
        "profissao": "Farmacêutico",
        "quantidade": 2
      }
    ],
    "total": 5,
    "neuropsicologo": false,
    "multi": true
  },
  "767875": null,
  "887382": {
    "profissionais": [
      {
        "profissao": "Psicólogo clínico",
        "quantidade": 6
      },
      {
        "profissao": "Médico psiquiatra",
        "quantidade": 1
      }
    ],
    "total": 7,
    "neuropsicologo": false,
    "multi": true
  },
  "942014": {
    "profissionais": [
      {
        "profissao": "Psicólogo clínico",
        "quantidade": 1
      }
    ],
    "total": 1,
    "neuropsicologo": false,
    "multi": false
  },
  "990035": {
    "profissionais": [
      {
        "profissao": "Psicólogo clínico",
        "quantidade": 19
      },
      {
        "profissao": "Fonoaudiólogo",
        "quantidade": 11
      },
      {
        "profissao": "Terapeuta ocupacional",
        "quantidade": 3
      },
      {
        "profissao": "Fisioterapeuta",
        "quantidade": 6
      }
    ],
    "total": 39,
    "neuropsicologo": false,
    "multi": true
  },
  "2828170": {
    "profissionais": [
      {
        "profissao": "Psicólogo clínico",
        "quantidade": 3
      },
      {
        "profissao": "Psicólogo social",
        "quantidade": 1
      },
      {
        "profissao": "Pedagogo",
        "quantidade": 1
      },
      {
        "profissao": "Coordenador pedagógico",
        "quantidade": 1
      }
    ],
    "total": 6,
    "neuropsicologo": false,
    "multi": false
  },
  "2871157": {
    "profissionais": [
      {
        "profissao": "Psicólogo clínico",
        "quantidade": 2
      }
    ],
    "total": 2,
    "neuropsicologo": false,
    "multi": false
  },
  "2941023": {
    "profissionais": [
      {
        "profissao": "Psicólogo clínico",
        "quantidade": 1
      },
      {
        "profissao": "Psicopedagogo",
        "quantidade": 1
      },
      {
        "profissao": "Fisioterapeuta",
        "quantidade": 1
      },
      {
        "profissao": "Enfermeiro",
        "quantidade": 1
      },
      {
        "profissao": "Médico clínico",
        "quantidade": 1
      }
    ],
    "total": 5,
    "neuropsicologo": false,
    "multi": true
  },
  "3043223": {
    "profissionais": [
      {
        "profissao": "Psicólogo clínico",
        "quantidade": 1
      }
    ],
    "total": 1,
    "neuropsicologo": false,
    "multi": false
  },
  "3056023": null,
  "3067378": {
    "profissionais": [
      {
        "profissao": "Psicólogo clínico",
        "quantidade": 58
      },
      {
        "profissao": "Médico psiquiatra",
        "quantidade": 7
      },
      {
        "profissao": "Fonoaudiólogo",
        "quantidade": 4
      },
      {
        "profissao": "Terapeuta ocupacional",
        "quantidade": 1
      },
      {
        "profissao": "Psicopedagogo",
        "quantidade": 1
      },
      {
        "profissao": "Pedagogo",
        "quantidade": 1
      },
      {
        "profissao": "Nutricionista",
        "quantidade": 2
      },
      {
        "profissao": "Fisioterapeuta",
        "quantidade": 2
      },
      {
        "profissao": "Médico clínico",
        "quantidade": 3
      },
      {
        "profissao": "Médico patologista",
        "quantidade": 1
      }
    ],
    "total": 80,
    "neuropsicologo": false,
    "multi": true
  },
  "3073920": {
    "profissionais": [
      {
        "profissao": "Psicólogo clínico",
        "quantidade": 1
      },
      {
        "profissao": "Cirurgião-dentista (endodontia)",
        "quantidade": 1
      }
    ],
    "total": 2,
    "neuropsicologo": false,
    "multi": false
  },
  "3077144": null,
  "3078833": null,
  "3079155": {
    "profissionais": [
      {
        "profissao": "Fonoaudiólogo",
        "quantidade": 1
      },
      {
        "profissao": "Cirurgião-dentista",
        "quantidade": 1
      }
    ],
    "total": 2,
    "neuropsicologo": false,
    "multi": false
  },
  "3083942": null,
  "3093883": {
    "profissionais": [
      {
        "profissao": "Médico de família e comunidade",
        "quantidade": 1
      },
      {
        "profissao": "Médico otorrinolaringologista",
        "quantidade": 1
      }
    ],
    "total": 2,
    "neuropsicologo": false,
    "multi": false
  },
  "3105083": {
    "profissionais": [
      {
        "profissao": "Psicólogo clínico",
        "quantidade": 1
      }
    ],
    "total": 1,
    "neuropsicologo": false,
    "multi": false
  },
  "3109658": null,
  "3115089": null,
  "3177475": {
    "profissionais": [
      {
        "profissao": "Psicólogo clínico",
        "quantidade": 1
      }
    ],
    "total": 1,
    "neuropsicologo": false,
    "multi": false
  },
  "3180735": {
    "profissionais": [
      {
        "profissao": "Psicólogo clínico",
        "quantidade": 4
      },
      {
        "profissao": "Médico psiquiatra",
        "quantidade": 3
      },
      {
        "profissao": "Médico neurologista",
        "quantidade": 1
      },
      {
        "profissao": "Médico cardiologista",
        "quantidade": 1
      },
      {
        "profissao": "Médico dermatologista",
        "quantidade": 1
      }
    ],
    "total": 10,
    "neuropsicologo": false,
    "multi": true
  },
  "3212785": null,
  "3215830": {
    "profissionais": [
      {
        "profissao": "Psicólogo clínico",
        "quantidade": 44
      },
      {
        "profissao": "Médico psiquiatra",
        "quantidade": 3
      }
    ],
    "total": 47,
    "neuropsicologo": false,
    "multi": true
  },
  "3217302": null,
  "3233545": {
    "profissionais": [
      {
        "profissao": "Psicólogo clínico",
        "quantidade": 2
      }
    ],
    "total": 2,
    "neuropsicologo": false,
    "multi": false
  },
  "3263266": null,
  "3264076": {
    "profissionais": [
      {
        "profissao": "Psicólogo clínico",
        "quantidade": 21
      },
      {
        "profissao": "Fonoaudiólogo",
        "quantidade": 6
      }
    ],
    "total": 27,
    "neuropsicologo": false,
    "multi": true
  },
  "3362159": {
    "profissionais": [
      {
        "profissao": "Psicólogo clínico",
        "quantidade": 14
      },
      {
        "profissao": "Médico psiquiatra",
        "quantidade": 2
      },
      {
        "profissao": "Fonoaudiólogo",
        "quantidade": 1
      },
      {
        "profissao": "Terapeuta ocupacional",
        "quantidade": 1
      },
      {
        "profissao": "Psicopedagogo",
        "quantidade": 1
      },
      {
        "profissao": "Nutricionista",
        "quantidade": 1
      },
      {
        "profissao": "Médico clínico",
        "quantidade": 3
      }
    ],
    "total": 23,
    "neuropsicologo": false,
    "multi": true
  },
  "3387461": null,
  "3401642": {
    "profissionais": [
      {
        "profissao": "Psicólogo clínico",
        "quantidade": 17
      },
      {
        "profissao": "Médico psiquiatra",
        "quantidade": 3
      },
      {
        "profissao": "Fonoaudiólogo",
        "quantidade": 7
      },
      {
        "profissao": "Psicopedagogo",
        "quantidade": 2
      },
      {
        "profissao": "Nutricionista",
        "quantidade": 1
      },
      {
        "profissao": "Fisioterapeuta",
        "quantidade": 3
      },
      {
        "profissao": "Médico clínico",
        "quantidade": 1
      },
      {
        "profissao": "Médico de família e comunidade",
        "quantidade": 1
      },
      {
        "profissao": "Médico em medicina preventiva e social",
        "quantidade": 9
      }
    ],
    "total": 44,
    "neuropsicologo": false,
    "multi": true
  },
  "3429512": null,
  "3449009": {
    "profissionais": [
      {
        "profissao": "Psicólogo clínico",
        "quantidade": 1
      }
    ],
    "total": 1,
    "neuropsicologo": false,
    "multi": false
  },
  "3452069": null,
  "3462323": {
    "profissionais": [
      {
        "profissao": "Fonoaudiólogo",
        "quantidade": 1
      }
    ],
    "total": 1,
    "neuropsicologo": false,
    "multi": false
  },
  "3462498": null,
  "3525503": null,
  "3535452": null,
  "3546314": {
    "profissionais": [
      {
        "profissao": "Psicólogo clínico",
        "quantidade": 1
      },
      {
        "profissao": "Médico dermatologista",
        "quantidade": 1
      },
      {
        "profissao": "Médico cirurgião geral",
        "quantidade": 1
      },
      {
        "profissao": "Médico ginecologista e obstetra",
        "quantidade": 1
      }
    ],
    "total": 4,
    "neuropsicologo": false,
    "multi": false
  },
  "3599655": {
    "profissionais": [
      {
        "profissao": "Psicólogo clínico",
        "quantidade": 2
      }
    ],
    "total": 2,
    "neuropsicologo": false,
    "multi": false
  },
  "3862666": {
    "profissionais": [
      {
        "profissao": "Psicólogo clínico",
        "quantidade": 6
      }
    ],
    "total": 6,
    "neuropsicologo": false,
    "multi": false
  },
  "3955257": {
    "profissionais": [
      {
        "profissao": "Psicólogo clínico",
        "quantidade": 1
      }
    ],
    "total": 1,
    "neuropsicologo": false,
    "multi": false
  },
  "3956776": null,
  "3975657": {
    "profissionais": [
      {
        "profissao": "Psicólogo clínico",
        "quantidade": 1
      }
    ],
    "total": 1,
    "neuropsicologo": false,
    "multi": false
  },
  "3983552": null,
  "3984494": {
    "profissionais": [
      {
        "profissao": "Psicólogo clínico",
        "quantidade": 2
      },
      {
        "profissao": "Médico psiquiatra",
        "quantidade": 2
      },
      {
        "profissao": "Enfermeiro",
        "quantidade": 1
      }
    ],
    "total": 5,
    "neuropsicologo": false,
    "multi": true
  },
  "4036344": {
    "profissionais": [
      {
        "profissao": "Psicólogo clínico",
        "quantidade": 5
      },
      {
        "profissao": "Médico psiquiatra",
        "quantidade": 1
      },
      {
        "profissao": "Nutricionista",
        "quantidade": 2
      }
    ],
    "total": 8,
    "neuropsicologo": false,
    "multi": true
  },
  "4091787": {
    "profissionais": [
      {
        "profissao": "Psicólogo clínico",
        "quantidade": 1
      }
    ],
    "total": 1,
    "neuropsicologo": false,
    "multi": false
  },
  "4140753": {
    "profissionais": [
      {
        "profissao": "Neuropsicólogo",
        "quantidade": 1
      },
      {
        "profissao": "Psicólogo clínico",
        "quantidade": 11
      },
      {
        "profissao": "Fonoaudiólogo",
        "quantidade": 2
      },
      {
        "profissao": "Terapeuta ocupacional",
        "quantidade": 1
      }
    ],
    "total": 15,
    "neuropsicologo": true,
    "multi": true
  },
  "4344774": {
    "profissionais": [
      {
        "profissao": "Psicólogo clínico",
        "quantidade": 3
      }
    ],
    "total": 3,
    "neuropsicologo": false,
    "multi": false
  },
  "4407741": {
    "profissionais": [
      {
        "profissao": "Psicólogo clínico",
        "quantidade": 2
      }
    ],
    "total": 2,
    "neuropsicologo": false,
    "multi": false
  },
  "4419065": {
    "profissionais": [
      {
        "profissao": "Psicólogo clínico",
        "quantidade": 21
      }
    ],
    "total": 21,
    "neuropsicologo": false,
    "multi": false
  },
  "4477588": {
    "profissionais": [
      {
        "profissao": "Psicólogo clínico",
        "quantidade": 14
      },
      {
        "profissao": "Médico psiquiatra",
        "quantidade": 1
      },
      {
        "profissao": "Fonoaudiólogo",
        "quantidade": 1
      },
      {
        "profissao": "Fonoaudiólogo (voz)",
        "quantidade": 1
      },
      {
        "profissao": "Neuropsicopedagogo",
        "quantidade": 1
      },
      {
        "profissao": "Enfermeiro",
        "quantidade": 1
      },
      {
        "profissao": "Médico clínico",
        "quantidade": 2
      }
    ],
    "total": 21,
    "neuropsicologo": false,
    "multi": true
  },
  "4483820": null,
  "4493680": {
    "profissionais": [
      {
        "profissao": "Psicólogo clínico",
        "quantidade": 1
      },
      {
        "profissao": "Fonoaudiólogo",
        "quantidade": 1
      },
      {
        "profissao": "Fisioterapeuta",
        "quantidade": 1
      }
    ],
    "total": 3,
    "neuropsicologo": false,
    "multi": true
  },
  "4519698": null,
  "4527933": {
    "profissionais": [
      {
        "profissao": "Psicólogo clínico",
        "quantidade": 1
      }
    ],
    "total": 1,
    "neuropsicologo": false,
    "multi": false
  },
  "4805348": {
    "profissionais": [
      {
        "profissao": "Neuropsicólogo",
        "quantidade": 1
      },
      {
        "profissao": "Psicólogo clínico",
        "quantidade": 3
      },
      {
        "profissao": "Psicanalista",
        "quantidade": 1
      }
    ],
    "total": 5,
    "neuropsicologo": true,
    "multi": false
  },
  "4805690": null,
  "4881958": {
    "profissionais": [
      {
        "profissao": "Psicólogo clínico",
        "quantidade": 1
      },
      {
        "profissao": "Nutricionista",
        "quantidade": 1
      }
    ],
    "total": 2,
    "neuropsicologo": false,
    "multi": false
  },
  "4969030": {
    "profissionais": [
      {
        "profissao": "Psicólogo clínico",
        "quantidade": 1
      }
    ],
    "total": 1,
    "neuropsicologo": false,
    "multi": false
  },
  "5009073": {
    "profissionais": [
      {
        "profissao": "Psicólogo clínico",
        "quantidade": 2
      }
    ],
    "total": 2,
    "neuropsicologo": false,
    "multi": false
  },
  "5027411": {
    "profissionais": [
      {
        "profissao": "Psicólogo clínico",
        "quantidade": 2
      },
      {
        "profissao": "Médico psiquiatra",
        "quantidade": 2
      }
    ],
    "total": 4,
    "neuropsicologo": false,
    "multi": true
  },
  "5065968": {
    "profissionais": [
      {
        "profissao": "Psicólogo clínico",
        "quantidade": 25
      },
      {
        "profissao": "Médico psiquiatra",
        "quantidade": 20
      }
    ],
    "total": 45,
    "neuropsicologo": false,
    "multi": true
  },
  "5078822": {
    "profissionais": [
      {
        "profissao": "Psicólogo clínico",
        "quantidade": 1
      }
    ],
    "total": 1,
    "neuropsicologo": false,
    "multi": false
  },
  "5167493": {
    "profissionais": [
      {
        "profissao": "Psicólogo clínico",
        "quantidade": 23
      }
    ],
    "total": 23,
    "neuropsicologo": false,
    "multi": false
  },
  "5252334": {
    "profissionais": [
      {
        "profissao": "Psicólogo clínico",
        "quantidade": 1
      }
    ],
    "total": 1,
    "neuropsicologo": false,
    "multi": false
  },
  "5252350": null,
  "5353106": {
    "profissionais": [
      {
        "profissao": "Psicólogo clínico",
        "quantidade": 9
      },
      {
        "profissao": "Fonoaudiólogo",
        "quantidade": 3
      },
      {
        "profissao": "Psicopedagogo",
        "quantidade": 1
      },
      {
        "profissao": "Nutricionista",
        "quantidade": 1
      }
    ],
    "total": 14,
    "neuropsicologo": false,
    "multi": true
  },
  "5437407": null,
  "5464560": {
    "profissionais": [
      {
        "profissao": "Psicólogo clínico",
        "quantidade": 2
      }
    ],
    "total": 2,
    "neuropsicologo": false,
    "multi": false
  },
  "5468256": {
    "profissionais": [
      {
        "profissao": "Psicólogo clínico",
        "quantidade": 2
      },
      {
        "profissao": "Médico psiquiatra",
        "quantidade": 1
      }
    ],
    "total": 3,
    "neuropsicologo": false,
    "multi": true
  },
  "5560942": {
    "profissionais": [
      {
        "profissao": "Psicólogo clínico",
        "quantidade": 2
      }
    ],
    "total": 2,
    "neuropsicologo": false,
    "multi": false
  },
  "5617022": {
    "profissionais": [
      {
        "profissao": "Psicólogo clínico",
        "quantidade": 2
      },
      {
        "profissao": "Fisioterapeuta",
        "quantidade": 1
      },
      {
        "profissao": "Médico clínico",
        "quantidade": 2
      }
    ],
    "total": 5,
    "neuropsicologo": false,
    "multi": false
  },
  "5627400": {
    "profissionais": [
      {
        "profissao": "Neuropsicólogo",
        "quantidade": 3
      },
      {
        "profissao": "Psicólogo clínico",
        "quantidade": 10
      },
      {
        "profissao": "Médico psiquiatra",
        "quantidade": 3
      },
      {
        "profissao": "Médico clínico",
        "quantidade": 1
      }
    ],
    "total": 17,
    "neuropsicologo": true,
    "multi": true
  },
  "5669537": {
    "profissionais": [
      {
        "profissao": "Psicólogo clínico",
        "quantidade": 3
      }
    ],
    "total": 3,
    "neuropsicologo": false,
    "multi": false
  },
  "5703972": null,
  "5796415": {
    "profissionais": [
      {
        "profissao": "Psicólogo clínico",
        "quantidade": 12
      },
      {
        "profissao": "Nutricionista",
        "quantidade": 1
      }
    ],
    "total": 13,
    "neuropsicologo": false,
    "multi": false
  },
  "5831628": null,
  "5926106": {
    "profissionais": [
      {
        "profissao": "Psicólogo clínico",
        "quantidade": 1
      }
    ],
    "total": 1,
    "neuropsicologo": false,
    "multi": false
  },
  "5935067": {
    "profissionais": [
      {
        "profissao": "Psicólogo clínico",
        "quantidade": 1
      }
    ],
    "total": 1,
    "neuropsicologo": false,
    "multi": false
  },
  "6065902": {
    "profissionais": [
      {
        "profissao": "Psicólogo clínico",
        "quantidade": 6
      }
    ],
    "total": 6,
    "neuropsicologo": false,
    "multi": false
  },
  "6065961": null,
  "6214231": null,
  "6226353": {
    "profissionais": [
      {
        "profissao": "Psicólogo clínico",
        "quantidade": 4
      },
      {
        "profissao": "Fonoaudiólogo",
        "quantidade": 3
      },
      {
        "profissao": "Terapeuta ocupacional",
        "quantidade": 1
      },
      {
        "profissao": "Pedagogo",
        "quantidade": 3
      },
      {
        "profissao": "Nutricionista",
        "quantidade": 1
      },
      {
        "profissao": "Fisioterapeuta",
        "quantidade": 5
      },
      {
        "profissao": "Avaliador físico",
        "quantidade": 1
      }
    ],
    "total": 18,
    "neuropsicologo": false,
    "multi": true
  },
  "6276113": {
    "profissionais": [
      {
        "profissao": "Psicólogo clínico",
        "quantidade": 23
      }
    ],
    "total": 23,
    "neuropsicologo": false,
    "multi": false
  },
  "6294448": {
    "profissionais": [
      {
        "profissao": "Neuropsicólogo",
        "quantidade": 4
      },
      {
        "profissao": "Psicólogo clínico",
        "quantidade": 29
      },
      {
        "profissao": "Médico psiquiatra",
        "quantidade": 1
      },
      {
        "profissao": "Fonoaudiólogo",
        "quantidade": 2
      },
      {
        "profissao": "Neuropsicopedagogo",
        "quantidade": 1
      },
      {
        "profissao": "Nutricionista",
        "quantidade": 1
      },
      {
        "profissao": "Médico clínico",
        "quantidade": 1
      },
      {
        "profissao": "Médico generalista",
        "quantidade": 2
      },
      {
        "profissao": "Médico pediatra",
        "quantidade": 1
      }
    ],
    "total": 42,
    "neuropsicologo": true,
    "multi": true
  },
  "6325017": {
    "profissionais": [
      {
        "profissao": "Psicólogo clínico",
        "quantidade": 4
      }
    ],
    "total": 4,
    "neuropsicologo": false,
    "multi": false
  },
  "6331696": null,
  "6437087": {
    "profissionais": [
      {
        "profissao": "Psicólogo clínico",
        "quantidade": 1
      }
    ],
    "total": 1,
    "neuropsicologo": false,
    "multi": false
  },
  "6517544": null,
  "6558615": {
    "profissionais": [
      {
        "profissao": "Psicólogo clínico",
        "quantidade": 1
      },
      {
        "profissao": "Pedagogo",
        "quantidade": 1
      }
    ],
    "total": 2,
    "neuropsicologo": false,
    "multi": false
  },
  "6651429": {
    "profissionais": [
      {
        "profissao": "Psicólogo clínico",
        "quantidade": 2
      }
    ],
    "total": 2,
    "neuropsicologo": false,
    "multi": false
  },
  "6662048": {
    "profissionais": [
      {
        "profissao": "Psicólogo clínico",
        "quantidade": 2
      }
    ],
    "total": 2,
    "neuropsicologo": false,
    "multi": false
  },
  "6710875": {
    "profissionais": [
      {
        "profissao": "Psicólogo clínico",
        "quantidade": 1
      },
      {
        "profissao": "Médico psiquiatra",
        "quantidade": 2
      }
    ],
    "total": 3,
    "neuropsicologo": false,
    "multi": true
  },
  "6715397": {
    "profissionais": [
      {
        "profissao": "Psicólogo clínico",
        "quantidade": 3
      }
    ],
    "total": 3,
    "neuropsicologo": false,
    "multi": false
  },
  "6730639": null,
  "6750125": {
    "profissionais": [
      {
        "profissao": "Psicólogo clínico",
        "quantidade": 7
      },
      {
        "profissao": "Psicopedagogo",
        "quantidade": 1
      }
    ],
    "total": 8,
    "neuropsicologo": false,
    "multi": true
  },
  "6798713": null,
  "6890180": {
    "profissionais": [
      {
        "profissao": "Psicólogo clínico",
        "quantidade": 3
      }
    ],
    "total": 3,
    "neuropsicologo": false,
    "multi": false
  },
  "6958850": null,
  "7017413": null,
  "7024959": null,
  "7035616": {
    "profissionais": [
      {
        "profissao": "Psicólogo clínico",
        "quantidade": 22
      }
    ],
    "total": 22,
    "neuropsicologo": false,
    "multi": false
  },
  "7046650": {
    "profissionais": [
      {
        "profissao": "Psicólogo clínico",
        "quantidade": 1
      }
    ],
    "total": 1,
    "neuropsicologo": false,
    "multi": false
  },
  "7083084": null,
  "7121830": {
    "profissionais": [
      {
        "profissao": "Psicólogo clínico",
        "quantidade": 14
      },
      {
        "profissao": "Fonoaudiólogo",
        "quantidade": 34
      },
      {
        "profissao": "Terapeuta ocupacional",
        "quantidade": 1
      }
    ],
    "total": 49,
    "neuropsicologo": false,
    "multi": true
  },
  "7146337": {
    "profissionais": [
      {
        "profissao": "Psicólogo clínico",
        "quantidade": 5
      }
    ],
    "total": 5,
    "neuropsicologo": false,
    "multi": false
  },
  "7261993": {
    "profissionais": [
      {
        "profissao": "Psicólogo clínico",
        "quantidade": 1
      }
    ],
    "total": 1,
    "neuropsicologo": false,
    "multi": false
  },
  "7282419": null,
  "7308558": {
    "profissionais": [
      {
        "profissao": "Psicólogo clínico",
        "quantidade": 13
      },
      {
        "profissao": "Médico psiquiatra",
        "quantidade": 4
      },
      {
        "profissao": "Terapeuta ocupacional",
        "quantidade": 2
      },
      {
        "profissao": "Médico clínico",
        "quantidade": 1
      }
    ],
    "total": 20,
    "neuropsicologo": false,
    "multi": true
  },
  "7344538": {
    "profissionais": [
      {
        "profissao": "Psicólogo clínico",
        "quantidade": 9
      },
      {
        "profissao": "Psicólogo hospitalar",
        "quantidade": 1
      },
      {
        "profissao": "Médico psiquiatra",
        "quantidade": 11
      },
      {
        "profissao": "Assistente social",
        "quantidade": 1
      },
      {
        "profissao": "Nutricionista",
        "quantidade": 1
      },
      {
        "profissao": "Enfermeiro",
        "quantidade": 6
      }
    ],
    "total": 29,
    "neuropsicologo": false,
    "multi": true
  },
  "7348509": null,
  "7359381": {
    "profissionais": [
      {
        "profissao": "Psicólogo clínico",
        "quantidade": 49
      },
      {
        "profissao": "Médico psiquiatra",
        "quantidade": 13
      },
      {
        "profissao": "Terapeuta ocupacional",
        "quantidade": 1
      },
      {
        "profissao": "Assistente social",
        "quantidade": 1
      },
      {
        "profissao": "Arteterapeuta",
        "quantidade": 1
      },
      {
        "profissao": "Musicoterapeuta",
        "quantidade": 1
      },
      {
        "profissao": "Nutricionista",
        "quantidade": 1
      },
      {
        "profissao": "Profissional de educação física",
        "quantidade": 1
      }
    ],
    "total": 68,
    "neuropsicologo": false,
    "multi": true
  },
  "7380151": null,
  "7380321": null,
  "7380348": null,
  "7416539": {
    "profissionais": [
      {
        "profissao": "Psicólogo clínico",
        "quantidade": 5
      }
    ],
    "total": 5,
    "neuropsicologo": false,
    "multi": false
  },
  "7434731": null,
  "7581246": {
    "profissionais": [
      {
        "profissao": "Psicólogo clínico",
        "quantidade": 2
      }
    ],
    "total": 2,
    "neuropsicologo": false,
    "multi": false
  },
  "7756291": null,
  "7756402": {
    "profissionais": [
      {
        "profissao": "Psicólogo clínico",
        "quantidade": 21
      },
      {
        "profissao": "Médico psiquiatra",
        "quantidade": 2
      },
      {
        "profissao": "Fonoaudiólogo",
        "quantidade": 3
      },
      {
        "profissao": "Terapeuta ocupacional",
        "quantidade": 1
      },
      {
        "profissao": "Psicopedagogo",
        "quantidade": 1
      },
      {
        "profissao": "Nutricionista",
        "quantidade": 2
      },
      {
        "profissao": "Médico clínico",
        "quantidade": 3
      }
    ],
    "total": 33,
    "neuropsicologo": false,
    "multi": true
  },
  "7757972": {
    "profissionais": [
      {
        "profissao": "Psicólogo clínico",
        "quantidade": 11
      },
      {
        "profissao": "Psicólogo social",
        "quantidade": 1
      }
    ],
    "total": 12,
    "neuropsicologo": false,
    "multi": false
  },
  "7775938": {
    "profissionais": [
      {
        "profissao": "Psicólogo clínico",
        "quantidade": 1
      },
      {
        "profissao": "Médico neurologista",
        "quantidade": 1
      },
      {
        "profissao": "Médico oftalmologista",
        "quantidade": 1
      }
    ],
    "total": 3,
    "neuropsicologo": false,
    "multi": true
  },
  "7775954": {
    "profissionais": [
      {
        "profissao": "Psicólogo clínico",
        "quantidade": 8
      },
      {
        "profissao": "Fonoaudiólogo",
        "quantidade": 1
      },
      {
        "profissao": "Nutricionista",
        "quantidade": 1
      },
      {
        "profissao": "Médico clínico",
        "quantidade": 3
      }
    ],
    "total": 13,
    "neuropsicologo": false,
    "multi": true
  },
  "7780567": {
    "profissionais": [
      {
        "profissao": "Psicólogo clínico",
        "quantidade": 2
      },
      {
        "profissao": "Médico psiquiatra",
        "quantidade": 3
      }
    ],
    "total": 5,
    "neuropsicologo": false,
    "multi": true
  },
  "7790392": {
    "profissionais": [
      {
        "profissao": "Psicólogo clínico",
        "quantidade": 10
      },
      {
        "profissao": "Nutricionista",
        "quantidade": 1
      }
    ],
    "total": 11,
    "neuropsicologo": false,
    "multi": false
  },
  "7859856": null,
  "7897634": null,
  "7907958": {
    "profissionais": [
      {
        "profissao": "Psicólogo clínico",
        "quantidade": 7
      },
      {
        "profissao": "Psicólogo hospitalar",
        "quantidade": 1
      },
      {
        "profissao": "Médico psiquiatra",
        "quantidade": 19
      },
      {
        "profissao": "Assistente social",
        "quantidade": 1
      },
      {
        "profissao": "Arteterapeuta",
        "quantidade": 1
      },
      {
        "profissao": "Fisioterapeuta",
        "quantidade": 1
      },
      {
        "profissao": "Enfermeiro",
        "quantidade": 7
      },
      {
        "profissao": "Farmacêutico",
        "quantidade": 1
      },
      {
        "profissao": "Preparador físico",
        "quantidade": 2
      }
    ],
    "total": 40,
    "neuropsicologo": false,
    "multi": true
  },
  "7936079": {
    "profissionais": [
      {
        "profissao": "Psicólogo clínico",
        "quantidade": 2
      }
    ],
    "total": 2,
    "neuropsicologo": false,
    "multi": false
  },
  "7982348": {
    "profissionais": [
      {
        "profissao": "Psicólogo clínico",
        "quantidade": 3
      }
    ],
    "total": 3,
    "neuropsicologo": false,
    "multi": false
  },
  "7987315": null,
  "9089756": null,
  "9151990": {
    "profissionais": [
      {
        "profissao": "Psicólogo clínico",
        "quantidade": 1
      }
    ],
    "total": 1,
    "neuropsicologo": false,
    "multi": false
  },
  "9186255": {
    "profissionais": [
      {
        "profissao": "Psicólogo clínico",
        "quantidade": 1
      }
    ],
    "total": 1,
    "neuropsicologo": false,
    "multi": false
  },
  "9222138": null,
  "9230785": {
    "profissionais": [
      {
        "profissao": "Psicólogo clínico",
        "quantidade": 1
      }
    ],
    "total": 1,
    "neuropsicologo": false,
    "multi": false
  },
  "9241701": {
    "profissionais": [
      {
        "profissao": "Neuropsicólogo",
        "quantidade": 5
      },
      {
        "profissao": "Psicólogo clínico",
        "quantidade": 33
      },
      {
        "profissao": "Fonoaudiólogo",
        "quantidade": 4
      },
      {
        "profissao": "Terapeuta ocupacional",
        "quantidade": 2
      },
      {
        "profissao": "Neuropsicopedagogo",
        "quantidade": 2
      },
      {
        "profissao": "Nutricionista",
        "quantidade": 1
      },
      {
        "profissao": "Médico generalista",
        "quantidade": 2
      },
      {
        "profissao": "Médico pediatra",
        "quantidade": 1
      }
    ],
    "total": 50,
    "neuropsicologo": true,
    "multi": true
  },
  "9257888": {
    "profissionais": [
      {
        "profissao": "Psicólogo clínico",
        "quantidade": 2
      }
    ],
    "total": 2,
    "neuropsicologo": false,
    "multi": false
  },
  "9307249": null,
  "9307524": {
    "profissionais": [
      {
        "profissao": "Psicólogo clínico",
        "quantidade": 9
      },
      {
        "profissao": "Médico psiquiatra",
        "quantidade": 6
      },
      {
        "profissao": "Nutricionista",
        "quantidade": 2
      },
      {
        "profissao": "Enfermeiro",
        "quantidade": 9
      },
      {
        "profissao": "Farmacêutico",
        "quantidade": 4
      },
      {
        "profissao": "Preparador físico",
        "quantidade": 2
      }
    ],
    "total": 32,
    "neuropsicologo": false,
    "multi": true
  },
  "9317791": null,
  "9319395": null,
  "9329129": null,
  "9331042": {
    "profissionais": [
      {
        "profissao": "Psicólogo clínico",
        "quantidade": 2
      }
    ],
    "total": 2,
    "neuropsicologo": false,
    "multi": false
  },
  "9404260": null,
  "9416994": null,
  "9420037": null,
  "9458077": {
    "profissionais": [
      {
        "profissao": "Psicólogo clínico",
        "quantidade": 1
      }
    ],
    "total": 1,
    "neuropsicologo": false,
    "multi": false
  },
  "9474374": null,
  "9511431": null,
  "9539433": null,
  "9560823": null,
  "9575243": {
    "profissionais": [
      {
        "profissao": "Psicólogo clínico",
        "quantidade": 1
      },
      {
        "profissao": "Psicólogo social",
        "quantidade": 1
      },
      {
        "profissao": "Médico psiquiatra",
        "quantidade": 1
      },
      {
        "profissao": "Fonoaudiólogo",
        "quantidade": 1
      },
      {
        "profissao": "Terapeuta ocupacional",
        "quantidade": 1
      },
      {
        "profissao": "Nutricionista",
        "quantidade": 1
      }
    ],
    "total": 6,
    "neuropsicologo": false,
    "multi": true
  },
  "9599991": {
    "profissionais": [
      {
        "profissao": "Psicólogo clínico",
        "quantidade": 2
      },
      {
        "profissao": "Nutricionista",
        "quantidade": 8
      },
      {
        "profissao": "Médico clínico",
        "quantidade": 2
      },
      {
        "profissao": "Médico pediatra",
        "quantidade": 1
      },
      {
        "profissao": "Médico nutrólogo",
        "quantidade": 1
      },
      {
        "profissao": "Médico endocrinologista",
        "quantidade": 2
      },
      {
        "profissao": "Médico homeopata",
        "quantidade": 2
      },
      {
        "profissao": "Médico mastologista",
        "quantidade": 1
      }
    ],
    "total": 19,
    "neuropsicologo": false,
    "multi": false
  },
  "9600450": {
    "profissionais": [
      {
        "profissao": "Psicólogo clínico",
        "quantidade": 1
      }
    ],
    "total": 1,
    "neuropsicologo": false,
    "multi": false
  },
  "9614710": null,
  "9648747": null,
  "9747141": null,
  "9828524": null,
  "9832017": {
    "profissionais": [
      {
        "profissao": "Neuropsicólogo",
        "quantidade": 1
      },
      {
        "profissao": "Médico neurologista",
        "quantidade": 2
      }
    ],
    "total": 3,
    "neuropsicologo": true,
    "multi": true
  },
  "9850325": {
    "profissionais": [
      {
        "profissao": "Psicólogo clínico",
        "quantidade": 2
      }
    ],
    "total": 2,
    "neuropsicologo": false,
    "multi": false
  },
  "9858172": {
    "profissionais": [
      {
        "profissao": "Psicólogo clínico",
        "quantidade": 1
      }
    ],
    "total": 1,
    "neuropsicologo": false,
    "multi": false
  },
  "9918167": {
    "profissionais": [
      {
        "profissao": "Médico psiquiatra",
        "quantidade": 2
      }
    ],
    "total": 2,
    "neuropsicologo": false,
    "multi": false
  },
  "9927204": null,
  "9974059": null,
  "9983015": {
    "profissionais": [
      {
        "profissao": "Médico psiquiatra",
        "quantidade": 1
      }
    ],
    "total": 1,
    "neuropsicologo": false,
    "multi": false
  }
};
