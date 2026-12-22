import * as CookieConsent from 'vanilla-cookieconsent';

CookieConsent.run({
  revision: 1,
  cookie: { name: 'bublacom_consent', path: import.meta.env.BASE_URL },
  guiOptions: {
    consentModal: {
      layout: 'box wide',
      position: 'middle center',
      equalWeightButtons: false,
      flipButtons: true,
    },
    preferencesModal: {
      layout: 'bar',
      position: 'right',
      equalWeightButtons: false,
      flipButtons: false,
    }
  },

  categories: {
    necessary: {
      enabled: true,
      readOnly: true
    },
    analytics: {
      services: {
        analytics_storage: {
          label: 'Umožňuje ukládání (jako jsou soubory cookie) související s analýzou, např. trvání návštěvy.',
        }
      }
    },
    advertising: {
      services: {
        ad_storage: {
          label: 'Umožňuje ukládání (jako jsou soubory cookie) související s reklamou.',
        },
        ad_user_data: {
          label: 'Nastavuje souhlas se zasíláním uživatelských dat souvisejících s reklamou společnosti Google.',
        },
        ad_personalization: {
          label: 'Nastavuje souhlas s personalizovanou reklamou.',
        },
      }
    },
  },

  language: {
    default: 'cs',
    autoDetect: 'document',
    translations: {
      cs: {
        consentModal: {
          title: 'Tento web používá cookies',
          description: `Používáme cookies pro správné fungování webu, analýzu návštěvnosti a cílení reklamy. Některé jsou nezbytné, ostatní potřebují váš souhlas. Více v <a href="${import.meta.env.BASE_URL}cookies/" target="_blank">zásadách cookies</a>.`,
          acceptAllBtn: 'Přijmout vše',
          acceptNecessaryBtn: 'Odmítnout vše',
          showPreferencesBtn: 'Podrobné nastavení',
        },
        preferencesModal: {
          title: 'Předvolby souborů cookies',
          acceptAllBtn: 'Přijmout vše',
          savePreferencesBtn: 'Uložit nastavení',
          closeIconLabel: 'Zavřít',
          sections: [
            {
              title: 'K čemu jsou vám cookies dobré 📢',
              description: 'Při návštěvě jakéhokoliv webu je téměř jisté, že stránka získá nebo uloží informace ve vašem prohlížeči, a to ve formě souborů cookies. Jsou to informace týkající se vás, vašich preferencí a zařízení, které používáte. Většinou slouží tyto soubory k vylepšování stránky, aby fungovala podle vašich očekávání.<br><br>Informace vás neidentifikují jako osobu, ale celkově pomohou přizpůsobovat web vašim potřebám. Respektujeme vaše právo na soukromí, a proto se můžete rozhodnout některé soubory cookies zakázat. Když kliknete na různé tituly, dozvíte se více a budete moci nastavení změnit. Nezapomínejte ale na to, že zablokováním některých souborů cookies můžete ovlivnit, jak stránka funguje a jaké služby jsou vám nabízeny.'
            },
            {
              title: 'Nezbytně nutné cookies',
              description: 'Tyto soubory cookies jsou nezbytné pro správné fungování webových stránek. Bez těchto cookies by web nefungoval správně.',
              linkedCategory: 'necessary'
            },
            {
              title: 'Výkonnostní a analytické soubory cookies',
              description: 'Analytické soubory cookies nám pomáhají vylepšovat naše webové stránky shromažďováním informací a podáváním zpráv o jeho používání.',
              linkedCategory: 'analytics'
            },
            {
              title: 'Soubory cookies pro reklamu a cílení',
              description: 'Tyto soubory cookies shromažďují informace o tom, jak web používáte, které stránky jste navštívili a na které odkazy jste klikli. Všechna data jsou anonymizována a nelze je použít k vaší identifikaci.',
              linkedCategory: 'advertising'
            },
            {
              title: `<a href="${import.meta.env.BASE_URL}cookies/" target="_blank">Více informací o cookies</a>`
            }
          ]
        }
      },
    }
  }
});
