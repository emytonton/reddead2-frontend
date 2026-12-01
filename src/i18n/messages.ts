import type { components } from '@/api/schema'

export type Language = components['schemas']['SettingsOut']['language']
export type Category = components['schemas']['Category']
export type Chapter = components['schemas']['Chapter']

/** Famílias do índice: como o jogo agrupa as atividades rumo aos 100%. */
export const FAMILIES = {
  journey: ['mission', 'stranger_mission', 'bounty', 'treasure_hunt', 'gang_hideout', 'gang'],
  nature: ['animal', 'fish', 'plant', 'horse'],
  collections: ['cigarette_card', 'dreamcatcher', 'dinosaur_bone', 'rock_carving'],
  arsenal: ['weapon', 'equipment'],
  world: ['point_of_interest', 'challenge', 'completion_requirement'],
  people: ['character'],
} as const satisfies Record<string, readonly Category[]>

export type Family = keyof typeof FAMILIES

const pt = {
  app: {
    title: 'RDR2 Companion',
    fanNotice: 'Projeto de fã, sem fins lucrativos e sem vínculo com a Rockstar Games.',
    dataCredit: 'Textos e dados:',
    dataSource: 'Red Dead Wiki (CC BY-SA)',
    imageCredit: 'Imagens do jogo © Rockstar Games, via Red Dead Wiki.',
  },
  nav: {
    journal: 'Diário',
    index: 'Índice',
    characters: 'Personagens',
    settings: 'Configurações',
    signOut: 'Sair',
    signIn: 'Entrar',
    main: 'Navegação principal',
    close: 'Fechar o índice',
  },
  common: {
    loading: 'Carregando…',
    retry: 'Tentar de novo',
    error: 'Algo deu errado.',
    notFound: 'Trilha perdida.',
    notFoundHint: 'Essa página não existe ou mudou de lugar.',
    backHome: 'Voltar ao diário',
    cancel: 'Cancelar',
    stamp: 'Concluído',
  },
  families: {
    journey: 'Jornada',
    nature: 'Natureza',
    collections: 'Coleções',
    arsenal: 'Arsenal',
    world: 'Mundo',
    people: 'Gente do Oeste',
  } satisfies Record<Family, string>,
  familyBlurbs: {
    journey: 'Missões, estranhos, cartazes de procurado e os mapas que levam ao ouro.',
    nature: 'Tudo o que corre, nada, cresce ou carrega você pelas cinco regiões.',
    collections: 'Cartas, filtros dos sonhos, ossos e entalhes espalhados pelo mapa.',
    arsenal: 'As armas e o equipamento que fazem a vida na trilha.',
    world: 'Lugares estranhos, desafios de mestre e a lista oficial dos 100%.',
    people: 'A gangue Van der Linde e quem cruzou o caminho dela.',
  } satisfies Record<Family, string>,
  login: {
    heading: 'Registro de Entrada',
    signUpHeading: 'Nova Ficha',
    resetHeading: 'Recuperar Senha',
    stamp: 'Acesso restrito',
    sheet: 'Folha nº 1899 · Preencha com tinta legível',
    google: 'Entrar com Google',
    or: 'ou',
    email: 'E-mail',
    emailPlaceholder: 'seu.nome@telegrafo.com',
    password: 'Senha',
    showPassword: 'Mostrar senha',
    hidePassword: 'Esconder senha',
    remember: 'Lembrar de mim',
    forgot: 'Esqueci minha senha',
    signIn: 'Entrar',
    signUp: 'Criar conta',
    sendReset: 'Enviar link',
    resetIntro: 'Diga o e-mail da sua ficha e mandaremos um link para criar uma senha nova.',
    resetSent:
      'Se houver uma ficha com esse e-mail, o link para criar uma senha nova já está a caminho.',
    backToSignIn: 'Voltar para o registro',
    newHere: 'Novo por estas bandas?',
    toSignUp: 'Criar uma conta',
    haveAccount: 'Já tem ficha?',
    toSignIn: 'Entrar',
    checkEmail: 'Enviamos um link de confirmação para o seu e-mail.',
    errors: {
      invalid_credentials: 'E-mail ou senha incorretos.',
      email_not_confirmed: 'Confirme seu e-mail antes de entrar.',
      user_already_exists: 'Já existe uma conta com esse e-mail.',
      weak_password: 'Senha fraca. Use pelo menos 8 caracteres.',
      same_password: 'A senha nova precisa ser diferente da antiga.',
      over_email_send_rate_limit: 'Muitos e-mails em pouco tempo. Espere um pouco e tente de novo.',
      generic: 'Não foi possível entrar. Tente de novo.',
    },
  },
  reset: {
    heading: 'Senha Nova',
    intro: 'Escolha uma senha nova para a sua ficha. Use pelo menos 8 caracteres.',
    password: 'Senha nova',
    save: 'Salvar senha',
    invalid: 'Este link expirou ou já foi usado. Peça um novo na tela de entrada.',
    toLogin: 'Ir para a entrada',
  },
  legal: {
    links: 'Termos e privacidade',
    terms: 'Termos de uso',
    privacy: 'Privacidade',
    updated: 'Atualizado em 30 de novembro de 2026.',
    back: 'Voltar',
    contact: 'Abrir uma issue no GitHub',
    termsTitle: 'Termos de Uso',
    termsIntro:
      'O RDR2 Companion é um projeto de fã, pessoal, gratuito e sem fins lucrativos. Ao criar uma conta, você concorda com estes termos.',
    termsSections: [
      {
        title: 'Projeto de fã',
        body: 'Não temos vínculo com a Rockstar Games nem com a Take-Two Interactive. Red Dead Redemption e os nomes, personagens e imagens do jogo pertencem aos seus donos.',
      },
      {
        title: 'Uso permitido',
        body: 'O serviço é para uso pessoal, para acompanhar o seu progresso no jogo. Não tente acessar contas de outras pessoas, sobrecarregar ou atacar o serviço, nem usá-lo para fins comerciais.',
      },
      {
        title: 'Conteúdo e créditos',
        body: 'Textos e dados vêm da Red Dead Wiki (Fandom), sob a licença CC BY-SA, com link para a fonte em cada página. As imagens do jogo são da Rockstar Games e aparecem só como referência. Se você é titular de algum conteúdo e quer a remoção, abra uma issue no GitHub do projeto.',
      },
      {
        title: 'Sem garantia',
        body: 'O serviço é oferecido como está. As informações podem ter erros, e o site pode ficar fora do ar, mudar ou acabar sem aviso.',
      },
      {
        title: 'Sua conta',
        body: 'Você cuida da sua senha e do acesso à sua conta. Contas usadas para abuso podem ser encerradas.',
      },
      {
        title: 'Mudanças',
        body: 'Se estes termos mudarem de forma relevante, a nova versão aparece nesta página com a data atualizada.',
      },
    ],
    privacyTitle: 'Privacidade',
    privacyIntro:
      'Esta página explica quais dados pessoais o RDR2 Companion trata, para quê e quais são os seus direitos, conforme a Lei Geral de Proteção de Dados (Lei 13.709/2018).',
    privacySections: [
      {
        title: 'Quais dados',
        body: 'O e-mail e o identificador da sua conta (se você entrar com Google, o Google nos informa o seu e-mail e nome). O seu progresso (itens e etapas marcados), o capítulo atual e o idioma escolhido. Não coletamos localização, contatos nem dados de pagamento.',
      },
      {
        title: 'Para quê',
        body: 'Só para manter a sua conta e mostrar o seu progresso em qualquer aparelho. Não há anúncios, rastreadores de terceiros nem venda de dados. A base legal é a execução do serviço que você pediu ao criar a conta (LGPD, art. 7º, V).',
      },
      {
        title: 'Onde ficam',
        body: 'A conta fica no Supabase (autenticação e banco de dados, com servidores nos Estados Unidos) e o progresso, no banco da API do projeto. A senha nunca é guardada como texto: o Supabase guarda só uma versão cifrada (hash).',
      },
      {
        title: 'No seu navegador',
        body: 'O navegador guarda a sua sessão de login: no armazenamento local quando "Lembrar de mim" está marcado, ou só até fechar o navegador quando está desmarcado. Não usamos cookies de rastreamento.',
      },
      {
        title: 'Seus direitos',
        body: 'Em Configurações você pode exportar todos os seus dados (arquivo JSON) e excluir o seu progresso e as suas preferências a qualquer momento. Para apagar também o login ou fazer outro pedido sobre os seus dados, abra uma issue no GitHub do projeto.',
      },
    ],
  },
  dashboard: {
    eyebrow: 'Rumo aos 100%',
    guestCta: 'Entrar para salvar o progresso',
    guestNote: 'Explore à vontade. Para marcar o que já fez, entre na sua conta.',
    headline: 'Faltam {missing} marcos.',
    headlineDone: 'Jornada completa.',
    subline: '{done} de {total} concluídos · {percent}% da jornada',
    scrollCue: 'Role para abrir o livro-caixa',
    ledgerTitle: 'O livro-caixa',
    ledgerIntro: 'Cada linha é uma parte dos 100%. A tinta avança conforme você marca.',
    itemsOf: '{done} de {total}',
    stepsOf: '{done} de {total} etapas',
    stillMissing: 'Ainda faltam',
    nothingMissing: 'Nada faltando aqui.',
    seeAll: 'Abrir {category}',
    gangTitle: 'A gangue',
    gangIntro: 'Os rostos do acampamento Van der Linde, de Horseshoe Overlook a Beaver Hollow.',
    meetAll: 'Conhecer todos os personagens',
  },
  category: {
    filters: 'Filtros',
    search: 'Buscar',
    group: 'Grupo',
    allGroups: 'Todos',
    chapter: 'Capítulo',
    allChapters: 'Todos',
    status: 'Situação',
    statusAll: 'Todos',
    statusMissing: 'Faltando',
    statusDone: 'Concluídos',
    showing: 'Mostrando {shown} de {total}',
    countLine: '{done} de {total} concluídos',
    entries: '{total} registros',
    empty: 'Nada encontrado com esses filtros.',
    emptyHint: 'Tente outra busca ou volte a mostrar todos.',
    notFound: 'Categoria não encontrada.',
  },
  item: {
    back: 'Voltar',
    source: 'Fonte',
    region: 'Região',
    group: 'Grupo',
    chapter: 'Capítulo',
    completed: 'Concluído',
    pending: 'Pendente',
    optional: 'opcional',
    steps: 'No livro-caixa',
    countOf: 'de {total}',
    notFound: 'Item não encontrado.',
    givenBy: 'Quem pede',
    sameGroup: 'Do mesmo grupo',
    englishOnly: 'Texto da Red Dead Wiki, só disponível em inglês.',
    missions: 'Missões',
    gallery: 'Imagens',
    record: 'Ficha',
    textSource: 'Texto: Red Dead Wiki (CC BY-SA)',
    imageSource: 'Imagem: Red Dead Wiki',
    facts: {
      occupation: 'Ocupação',
      affiliations: 'Afiliações',
      location: 'Onde vive',
      family: 'Família',
      voice: 'Voz',
    },
  },
  settings: {
    heading: 'Configurações',
    intro: 'Seu registro no acampamento: onde você está na história e em que língua lê o guia.',
    chapter: 'Capítulo atual',
    chapterHint: 'Ajuda a evitar spoilers de partes que você ainda não jogou.',
    noChapter: 'Não informado',
    language: 'Idioma',
    save: 'Salvar',
    saved: 'Configurações salvas.',
    dataHeading: 'Seus dados',
    export: 'Exportar meus dados',
    exportHint: 'Baixa um arquivo JSON com seu progresso e suas configurações.',
    delete: 'Excluir meus dados',
    deleteHint:
      'Apaga todo o seu progresso e as configurações deste app. A conta de login continua existindo.',
    deleteConfirm: 'Tem certeza? Isso não pode ser desfeito.',
    deleteYes: 'Sim, excluir tudo',
    deleted: 'Seus dados foram excluídos.',
  },
  languages: { pt: 'Português', en: 'English' } satisfies Record<Language, string>,
  categories: {
    mission: 'Missões da história',
    stranger_mission: 'Estranhos',
    animal: 'Animais',
    fish: 'Peixes',
    plant: 'Plantas',
    challenge: 'Desafios',
    cigarette_card: 'Cartas de cigarro',
    dreamcatcher: 'Filtros dos sonhos',
    dinosaur_bone: 'Ossos de dinossauro',
    rock_carving: 'Entalhes',
    horse: 'Cavalos',
    weapon: 'Armas',
    equipment: 'Equipamentos',
    gang: 'Gangues',
    gang_hideout: 'Esconderijos',
    bounty: 'Recompensas',
    treasure_hunt: 'Caças ao tesouro',
    point_of_interest: 'Pontos de interesse',
    completion_requirement: 'Requisitos de 100%',
    character: 'Personagens',
  } satisfies Record<Category, string>,
  chapters: {
    'chapter-1': 'Capítulo 1',
    'chapter-2': 'Capítulo 2',
    'chapter-3': 'Capítulo 3',
    'chapter-4': 'Capítulo 4',
    'chapter-5': 'Capítulo 5',
    'chapter-6': 'Capítulo 6',
    'epilogue-1': 'Epílogo 1',
    'epilogue-2': 'Epílogo 2',
  } satisfies Record<Chapter, string>,
  tags: {
    optional: 'Opcional',
    honor: 'Honra',
    cutscene: 'Cena',
    legendary: 'Lendário',
    mission_specific: 'De missão',
    exclusive: 'Exclusivo',
    unverified: 'Não confirmado',
  } as Record<string, string | undefined>,
}

export type Messages = typeof pt

const en: Messages = {
  app: {
    title: 'RDR2 Companion',
    fanNotice: 'Non-commercial fan project, not affiliated with Rockstar Games.',
    dataCredit: 'Text and data:',
    dataSource: 'Red Dead Wiki (CC BY-SA)',
    imageCredit: 'Game images © Rockstar Games, via Red Dead Wiki.',
  },
  nav: {
    journal: 'Journal',
    index: 'Index',
    characters: 'Characters',
    settings: 'Settings',
    signOut: 'Sign out',
    signIn: 'Sign in',
    main: 'Main',
    close: 'Close the index',
  },
  common: {
    loading: 'Loading…',
    retry: 'Try again',
    error: 'Something went wrong.',
    notFound: 'Lost the trail.',
    notFoundHint: 'This page does not exist or has moved.',
    backHome: 'Back to the journal',
    cancel: 'Cancel',
    stamp: 'Done',
  },
  families: {
    journey: 'Journey',
    nature: 'Nature',
    collections: 'Collections',
    arsenal: 'Arsenal',
    world: 'World',
    people: 'Folks of the West',
  },
  familyBlurbs: {
    journey: 'Missions, strangers, wanted posters and the maps that lead to gold.',
    nature: 'Everything that runs, swims, grows or carries you across the five regions.',
    collections: 'Cards, dreamcatchers, bones and carvings scattered across the map.',
    arsenal: 'The guns and gear that make life on the trail.',
    world: 'Strange places, master challenges and the official 100% list.',
    people: 'The Van der Linde gang and everyone who crossed its path.',
  },
  login: {
    heading: 'Sign-in Ledger',
    signUpHeading: 'New Record',
    resetHeading: 'Recover Password',
    stamp: 'Restricted access',
    sheet: 'Sheet no. 1899 · Fill in with legible ink',
    google: 'Sign in with Google',
    or: 'or',
    email: 'Email',
    emailPlaceholder: 'your.name@telegraph.com',
    password: 'Password',
    showPassword: 'Show password',
    hidePassword: 'Hide password',
    remember: 'Remember me',
    forgot: 'Forgot my password',
    signIn: 'Sign in',
    signUp: 'Create account',
    sendReset: 'Send link',
    resetIntro: "Tell us your record's email and we'll send a link to choose a new password.",
    resetSent:
      'If a record exists with that email, the link to choose a new password is on its way.',
    backToSignIn: 'Back to sign in',
    newHere: 'New around these parts?',
    toSignUp: 'Create an account',
    haveAccount: 'Already have a record?',
    toSignIn: 'Sign in',
    checkEmail: 'We sent a confirmation link to your email.',
    errors: {
      invalid_credentials: 'Wrong email or password.',
      email_not_confirmed: 'Confirm your email before signing in.',
      user_already_exists: 'An account with this email already exists.',
      weak_password: 'Weak password. Use at least 8 characters.',
      same_password: 'The new password must be different from the old one.',
      over_email_send_rate_limit: 'Too many emails in a short time. Wait a bit and try again.',
      generic: 'Could not sign in. Try again.',
    },
  },
  reset: {
    heading: 'New Password',
    intro: 'Choose a new password for your record. Use at least 8 characters.',
    password: 'New password',
    save: 'Save password',
    invalid: 'This link has expired or was already used. Request a new one on the sign-in page.',
    toLogin: 'Go to sign in',
  },
  legal: {
    links: 'Terms and privacy',
    terms: 'Terms of use',
    privacy: 'Privacy',
    updated: 'Updated November 30, 2026.',
    back: 'Back',
    contact: 'Open an issue on GitHub',
    termsTitle: 'Terms of Use',
    termsIntro:
      'RDR2 Companion is a personal, free, non-commercial fan project. By creating an account, you agree to these terms.',
    termsSections: [
      {
        title: 'Fan project',
        body: 'We are not affiliated with Rockstar Games or Take-Two Interactive. Red Dead Redemption and the names, characters and images of the game belong to their owners.',
      },
      {
        title: 'Allowed use',
        body: "The service is for personal use, to track your progress in the game. Don't try to access other people's accounts, overload or attack the service, or use it commercially.",
      },
      {
        title: 'Content and credits',
        body: "Text and data come from the Red Dead Wiki (Fandom), under the CC BY-SA license, with a link to the source on each page. Game images belong to Rockstar Games and appear for reference only. If you own any content and want it removed, open an issue on the project's GitHub.",
      },
      {
        title: 'No warranty',
        body: 'The service is provided as is. Information may contain errors, and the site may go down, change or end without notice.',
      },
      {
        title: 'Your account',
        body: 'You are responsible for your password and access to your account. Accounts used for abuse may be closed.',
      },
      {
        title: 'Changes',
        body: 'If these terms change in a relevant way, the new version appears on this page with an updated date.',
      },
    ],
    privacyTitle: 'Privacy',
    privacyIntro:
      "This page explains which personal data RDR2 Companion handles, why, and what your rights are, under Brazil's General Data Protection Law (LGPD, Law 13,709/2018).",
    privacySections: [
      {
        title: 'Which data',
        body: "Your account's email and identifier (if you sign in with Google, Google shares your email and name). Your progress (marked items and steps), current chapter and chosen language. We don't collect location, contacts or payment data.",
      },
      {
        title: 'What for',
        body: 'Only to keep your account and show your progress on any device. No ads, third-party trackers or data sales. The legal basis is providing the service you asked for when creating the account (LGPD, art. 7, V).',
      },
      {
        title: 'Where it lives',
        body: "Your account is stored on Supabase (authentication and database, servers in the United States) and your progress in the project API's database. Your password is never stored as text: Supabase keeps only a hash.",
      },
      {
        title: 'In your browser',
        body: 'Your browser keeps your sign-in session: in local storage when "Remember me" is checked, or only until you close the browser when it is unchecked. We use no tracking cookies.',
      },
      {
        title: 'Your rights',
        body: "In Settings you can export all your data (JSON file) and delete your progress and preferences at any time. To also delete your sign-in or make any other request about your data, open an issue on the project's GitHub.",
      },
    ],
  },
  dashboard: {
    eyebrow: 'Toward 100%',
    guestCta: 'Sign in to save progress',
    guestNote: 'Explore freely. To mark what you have done, sign in to your account.',
    headline: '{missing} milestones to go.',
    headlineDone: 'Journey complete.',
    subline: '{done} of {total} done · {percent}% of the journey',
    scrollCue: 'Scroll to open the ledger',
    ledgerTitle: 'The ledger',
    ledgerIntro: 'Each line is a part of 100%. The ink moves as you mark things off.',
    itemsOf: '{done} of {total}',
    stepsOf: '{done} of {total} steps',
    stillMissing: 'Still missing',
    nothingMissing: 'Nothing missing here.',
    seeAll: 'Open {category}',
    gangTitle: 'The gang',
    gangIntro: 'The faces of the Van der Linde camp, from Horseshoe Overlook to Beaver Hollow.',
    meetAll: 'Meet every character',
  },
  category: {
    filters: 'Filters',
    search: 'Search',
    group: 'Group',
    allGroups: 'All',
    chapter: 'Chapter',
    allChapters: 'All',
    status: 'Status',
    statusAll: 'All',
    statusMissing: 'Missing',
    statusDone: 'Done',
    showing: 'Showing {shown} of {total}',
    countLine: '{done} of {total} done',
    entries: '{total} entries',
    empty: 'Nothing matches these filters.',
    emptyHint: 'Try another search or show everything again.',
    notFound: 'Category not found.',
  },
  item: {
    back: 'Back',
    source: 'Source',
    region: 'Region',
    group: 'Group',
    chapter: 'Chapter',
    completed: 'Done',
    pending: 'Pending',
    optional: 'optional',
    steps: 'In the ledger',
    countOf: 'of {total}',
    notFound: 'Item not found.',
    givenBy: 'Given by',
    sameGroup: 'Same group',
    englishOnly: 'Text from the Red Dead Wiki.',
    missions: 'Missions',
    gallery: 'Images',
    record: 'Record',
    textSource: 'Text: Red Dead Wiki (CC BY-SA)',
    imageSource: 'Image: Red Dead Wiki',
    facts: {
      occupation: 'Occupation',
      affiliations: 'Affiliations',
      location: 'Lives in',
      family: 'Family',
      voice: 'Voice',
    },
  },
  settings: {
    heading: 'Settings',
    intro: 'Your camp record: where you are in the story and which language you read the guide in.',
    chapter: 'Current chapter',
    chapterHint: 'Helps avoid spoilers for parts you have not played yet.',
    noChapter: 'Not set',
    language: 'Language',
    save: 'Save',
    saved: 'Settings saved.',
    dataHeading: 'Your data',
    export: 'Export my data',
    exportHint: 'Downloads a JSON file with your progress and settings.',
    delete: 'Delete my data',
    deleteHint:
      'Deletes all your progress and settings in this app. Your sign-in account still exists.',
    deleteConfirm: 'Are you sure? This cannot be undone.',
    deleteYes: 'Yes, delete everything',
    deleted: 'Your data was deleted.',
  },
  languages: pt.languages,
  categories: {
    mission: 'Story missions',
    stranger_mission: 'Strangers',
    animal: 'Animals',
    fish: 'Fish',
    plant: 'Plants',
    challenge: 'Challenges',
    cigarette_card: 'Cigarette cards',
    dreamcatcher: 'Dreamcatchers',
    dinosaur_bone: 'Dinosaur bones',
    rock_carving: 'Rock carvings',
    horse: 'Horses',
    weapon: 'Weapons',
    equipment: 'Equipment',
    gang: 'Gangs',
    gang_hideout: 'Gang hideouts',
    bounty: 'Bounties',
    treasure_hunt: 'Treasure hunts',
    point_of_interest: 'Points of interest',
    completion_requirement: '100% requirements',
    character: 'Characters',
  },
  chapters: {
    'chapter-1': 'Chapter 1',
    'chapter-2': 'Chapter 2',
    'chapter-3': 'Chapter 3',
    'chapter-4': 'Chapter 4',
    'chapter-5': 'Chapter 5',
    'chapter-6': 'Chapter 6',
    'epilogue-1': 'Epilogue 1',
    'epilogue-2': 'Epilogue 2',
  },
  tags: {
    optional: 'Optional',
    honor: 'Honor',
    cutscene: 'Cutscene',
    legendary: 'Legendary',
    mission_specific: 'Mission',
    exclusive: 'Exclusive',
    unverified: 'Unverified',
  },
}

export const messages: Record<Language, Messages> = { pt, en }
export const CATEGORIES = Object.keys(pt.categories) as Category[]
export const CHAPTERS = Object.keys(pt.chapters) as Chapter[]
export const FAMILY_KEYS = Object.keys(FAMILIES) as Family[]
/** Categorias só de enciclopédia (sem progresso). */
export const UNTRACKED: readonly Category[] = ['character']

export function familyOf(category: Category): Family {
  return FAMILY_KEYS.find((family) =>
    (FAMILIES[family] as readonly Category[]).includes(category),
  ) as Family
}

/** Troca `{chave}` pelos valores. */
export function format(template: string, values: Record<string, string | number>): string {
  return template.replace(/\{(\w+)\}/g, (match, key: string) =>
    key in values ? String(values[key]) : match,
  )
}

interface Named {
  name_en: string
  name_pt: string | null
}

/** Nome no idioma escolhido; sem tradução, cai no inglês. */
export function localName(entity: Named, language: Language): string {
  return language === 'pt' ? (entity.name_pt ?? entity.name_en) : entity.name_en
}

interface Described {
  description_en: string | null
  description_pt: string | null
}

/** Descrição no idioma (cai para o inglês quando não há tradução). */
export function localDescription(entity: Described, language: Language): string | null {
  return language === 'pt'
    ? (entity.description_pt ?? entity.description_en)
    : entity.description_en
}

/** Primeiro parágrafo da descrição, para listas. */
export function descriptionExcerpt(entity: Described, language: Language): string | null {
  return localDescription(entity, language)?.split(/\n{2,}/)[0] ?? null
}
