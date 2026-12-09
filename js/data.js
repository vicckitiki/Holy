/* Dados estáticos do app */
window.D = {};

D.mysteries = {
  gozosos: { name: "Gozosos", days: [1, 6], color: "#3E6B4A", intro: "Contemplamos a alegria da vinda de Cristo ao mundo.", items: [
    { t: "A Anunciação do Anjo a Maria", ref: "Lc 1,26-38", fruit: "Humildade", med: "Maria diz sim sem ver o fim do caminho. Peço a graça de acolher o que Deus me pede hoje." },
    { t: "A Visitação de Maria a Isabel", ref: "Lc 1,39-56", fruit: "Caridade fraterna", med: "Quem leva Jesus no coração sai depressa para servir. A quem posso levar alegria hoje?" },
    { t: "O Nascimento de Jesus em Belém", ref: "Lc 2,1-20", fruit: "Desapego e pobreza de espírito", med: "Deus nasce pobre e simples. Peço o dom de encontrar riqueza no essencial." },
    { t: "A Apresentação de Jesus no Templo", ref: "Lc 2,22-38", fruit: "Pureza e obediência", med: "Maria e José entregam o Filho a Deus. O que posso oferecer ao Senhor hoje?" },
    { t: "A perda e o encontro de Jesus no Templo", ref: "Lc 2,41-52", fruit: "Alegria de encontrar Jesus", med: "Procurar Jesus com perseverança. Onde Ele me espera nesta jornada?" }] },
  luminosos: { name: "Luminosos", days: [4], color: "#B8923A", intro: "Contemplamos a vida pública de Jesus, luz do mundo.", items: [
    { t: "O Batismo de Jesus no Jordão", ref: "Mt 3,13-17", fruit: "Identidade de filho(a) amado(a)", med: "“Este é o meu Filho amado.” Renovo as promessas do meu batismo." },
    { t: "A revelação de Jesus nas Bodas de Caná", ref: "Jo 2,1-12", fruit: "Confiança na intercessão de Maria", med: "“Fazei tudo o que Ele vos disser.” O que Jesus me pede neste momento?" },
    { t: "O anúncio do Reino e o convite à conversão", ref: "Mc 1,14-15", fruit: "Conversão", med: "“Convertei-vos e crede no Evangelho.” Qual passo concreto posso dar hoje?" },
    { t: "A Transfiguração de Jesus", ref: "Mt 17,1-9", fruit: "Desejo de santidade", med: "“Escutai o Filho amado.” Subo ao monte da oração para ouvi-lo." },
    { t: "A instituição da Eucaristia", ref: "Mt 26,26-29; Lc 22,14-20", fruit: "Amor à Eucaristia", med: "Jesus se dá como alimento. Agradeço e desejo viver unido a Ele." }] },
  dolorosos: { name: "Dolorosos", days: [2, 5], color: "#6B1D2A", intro: "Contemplamos a paixão e a morte de Cristo por amor a nós.", items: [
    { t: "A agonia de Jesus no Horto das Oliveiras", ref: "Mt 26,36-46", fruit: "Dor pelos pecados e conformidade com a vontade de Deus", med: "Jesus reza em angústia e se entrega ao Pai. Aprendo a dizer: “Seja feita a tua vontade.”" },
    { t: "A flagelação de Jesus", ref: "Mt 27,26; Jo 19,1", fruit: "Pureza e mortificação", med: "O Inocente sofre pelos nossos pecados. Peço um coração puro e a coragem de renunciar ao que me afasta de Deus." },
    { t: "A coroação de espinhos", ref: "Mt 27,27-31", fruit: "Humildade e desprezo do orgulho", med: "O Rei é humilhado. Peço a graça de vencer a vaidade e o desejo de aparecer." },
    { t: "Jesus carrega a cruz até o Calvário", ref: "Lc 23,26-32", fruit: "Paciência nas cruzes", med: "Carrego minhas cruzes com Jesus e ajudo a carregar a dos outros." },
    { t: "A crucifixão e morte de Jesus", ref: "Lc 23,33-46; Jo 19,25-30", fruit: "Perdão e entrega", med: "“Pai, perdoa-lhes.” Aos pés da cruz, junto de Maria, entrego a Deus o que me pesa." }] },
  gloriosos: { name: "Gloriosos", days: [3, 0], color: "#6A3D9A", intro: "Contemplamos a vitória de Cristo e a glória que nos espera.", items: [
    { t: "A Ressurreição de Jesus", ref: "Mt 28,1-10", fruit: "Fé", med: "Cristo vive! Peço uma fé que vença o medo e a tristeza." },
    { t: "A Ascensão de Jesus ao Céu", ref: "At 1,6-11; Lc 24,50-53", fruit: "Esperança e desejo do céu", med: "Jesus vai ao Pai e nos prepara um lugar. Meu coração está voltado para o céu?" },
    { t: "A vinda do Espírito Santo em Pentecostes", ref: "At 2,1-13", fruit: "Amor ao Espírito Santo e zelo apostólico", med: "Peço os dons do Espírito: coragem, luz e alegria para a missão." },
    { t: "A Assunção de Maria ao Céu", ref: "Ap 12,1; Lc 1,48-49", fruit: "Graça de uma boa morte", med: "Maria, em corpo e alma na glória, é sinal do nosso destino. Peço a graça de viver e morrer em Deus." },
    { t: "A coroação de Maria como Rainha do Céu e da Terra", ref: "Ap 12,1", fruit: "Confiança em Maria e perseverança", med: "Maria, Rainha e Mãe, intercede por nós. Confio a ela minha família e minha vida." }] }
};
D.mysteryOfDay = function (d) {
  const wd = d.getDay();
  for (const k of Object.keys(D.mysteries)) if (D.mysteries[k].days.includes(wd)) return k;
  return "gozosos";
};

D.hours = [
  { id: "leituras", name: "Ofício das Leituras", latin: "Matutinum", time: "05:30", icon: "📖", when: "Qualquer hora do dia; costuma ser rezado de manhã cedo.",
    summary: "Oração de escuta: uma longa leitura da Bíblia e um texto dos Padres ou dos santos.",
    steps: ["Sinal da Cruz e invitatório (“Senhor, abri os meus lábios”) quando for a primeira oração do dia", "Hino", "Salmodia: três salmos ou cânticos, com antífonas", "Versículo", "Primeira leitura: trecho bíblico", "Responsório", "Segunda leitura: Padre da Igreja ou santo (veja o módulo 9)", "Responsório e Te Deum (domingos e festas)", "Oração do dia", "Conclusão e bênção"] },
  { id: "laudes", name: "Laudes", latin: "Oração da manhã", time: "06:30", icon: "🌅", when: "Pela manhã, ao amanhecer.",
    summary: "Louvor ao Senhor pela luz do novo dia e pela ressurreição de Cristo.",
    steps: ["Sinal da Cruz; “Senhor, abri os meus lábios” (e Salmo 94 se for a primeira oração)", "Hino de louvor", "Salmodia: um salmo de louvor, um cântico do Antigo Testamento e outro salmo de louvor", "Leitura breve", "Responsório breve", "Cântico evangélico: Benedictus (Lc 1,68-79)", "Preces: oferecimento do dia e pedidos", "Pai-Nosso", "Oração do dia", "Bênção: “O Senhor nos abençoe, nos livre de todo mal e nos conduza à vida eterna. Amém.”"] },
  { id: "terca", name: "Hora Média", latin: "Terça, Sexta e Noa", time: "12:00", icon: "☀️", when: "No meio da manhã (9h), ao meio-dia e à tarde (15h). Escolha uma.",
    summary: "Pausa breve de oração durante o trabalho, lembrando a hora da Paixão e de Pentecostes.",
    steps: ["Sinal da Cruz; “Vinde, ó Deus, em meu auxílio”", "Hino", "Salmodia: três salmos ou partes do Salmo 118 (119)", "Leitura breve", "Versículo", "Oração do dia", "“Bendigamos ao Senhor. Graças a Deus.”"] },
  { id: "vesperas", name: "Vésperas", latin: "Oração da tarde", time: "18:00", icon: "🌇", when: "Ao entardecer, ao fim do trabalho.",
    summary: "Ação de graças pelo dia e memória da entrega de Cristo, “sacrifício da tarde”.",
    steps: ["Sinal da Cruz; “Vinde, ó Deus, em meu auxílio”", "Hino", "Salmodia: dois salmos e um cântico do Novo Testamento", "Leitura breve", "Responsório breve", "Cântico evangélico: Magnificat (Lc 1,46-55)", "Preces: intercessões pela Igreja, pelo mundo, pelos doentes e pelos falecidos", "Pai-Nosso", "Oração do dia", "Bênção"] },
  { id: "completas", name: "Completas", latin: "Oração antes do repouso", time: "21:30", icon: "🌙", when: "Antes de dormir.",
    summary: "Última oração do dia: exame de consciência, entrega ao Pai e proteção durante a noite.",
    steps: ["Sinal da Cruz; “Vinde, ó Deus, em meu auxílio”", "Exame de consciência e Ato de Contrição", "Hino", "Salmodia: um ou dois salmos (como o Salmo 4, 90 ou 133)", "Leitura breve", "Responsório: “Em vossas mãos, Senhor, entrego o meu espírito”", "Cântico evangélico: Nunc Dimittis (Lc 2,29-32)", "Oração final", "Bênção: “O Senhor todo-poderoso nos conceda uma noite tranquila e um fim santo. Amém.”", "Antífona mariana (Salve Rainha, Regina Caeli ou outra)"] }
];

D.reminders = [
  { id: "laudes", label: "Laudes (oração da manhã)", time: "06:30", route: "#/orar/horas/laudes", body: "Hora de louvar o Senhor pelo novo dia." },
  { id: "angelus_m", label: "Angelus (manhã)", time: "06:00", route: "#/orar/oracoes", body: "Angelus: lembre a Encarnação do Senhor." },
  { id: "angelus_n", label: "Angelus (meio-dia)", time: "12:00", route: "#/orar/oracoes", body: "Meio-dia: reze o Angelus." },
  { id: "misericordia", label: "Hora da Misericórdia (15h)", time: "15:00", route: "#/orar/oracoes", body: "15h: Jesus, eu confio em vós." },
  { id: "vesperas", label: "Vésperas (oração da tarde)", time: "18:00", route: "#/orar/horas/vesperas", body: "Hora de agradecer pelo dia: Vésperas." },
  { id: "terco", label: "Santo Terço", time: "20:00", route: "#/orar/terco", body: "Hora do terço. Abra o terço guiado." },
  { id: "estudo", label: "Estudo do dia (curso)", time: "20:45", route: "#/curso", body: "Dedique alguns minutos ao estudo de hoje." },
  { id: "completas", label: "Completas (oração antes de dormir)", time: "21:30", route: "#/orar/horas/completas", body: "Hora de Completas e do exame de consciência." },
  { id: "leituras", label: "Ofício das Leituras", time: "05:30", route: "#/orar/horas/leituras", body: "Escuta da Palavra: Ofício das Leituras." }
];

D.exam = [
  ["Deus em primeiro lugar", ["Dediquei tempo a Deus na oração?", "Faltei à Missa por preguiça ou descuido?", "Confiei em superstições ou práticas contrárias à fé?"]],
  ["Palavras e respeito", ["Falei mal de Deus, da Igreja ou das coisas sagradas?", "Usei o nome de Deus sem respeito?"]],
  ["Família e próximo", ["Fui paciente com minha família?", "Guardei rancor ou ofendi alguém?", "Deixei de perdoar?"]],
  ["Vida e saúde", ["Fui violento em atos ou palavras?", "Cuidei do meu corpo e evitei vícios?"]],
  ["Pureza", ["Fui casto em pensamentos, olhares e atos?", "Consumi conteúdos que ferem a pureza?"]],
  ["Bens e justiça", ["Fui honesto no trabalho e no dinheiro?", "Ajudei os pobres e fui generoso?", "Fui invejoso ou avarento?"]],
  ["Verdade", ["Menti, exagerei ou fiz fofoca?", "Julguei os outros sem conhecer a história?"]],
  ["Deveres e missão", ["Cumpri meus deveres de estado (trabalho, estudo, casa)?", "Deixei de fazer o bem que podia?"]]
];

D.reflections = [
  ["Sl 23", "O Senhor é o pastor que conduz. Em que área da vida preciso confiar mais que Ele me guia?"],
  ["Mt 11,28", "Jesus convida os cansados a descansar nele. Que peso posso entregar hoje?"],
  ["Lc 10,38-42", "Marta e Maria: como equilibrar o fazer e o escutar?"],
  ["Jo 15,5", "Sem Cristo nada podemos fazer. Em que ponto tento agir sozinho?"],
  ["Mt 6,33", "Buscar primeiro o Reino. O que ocupa o primeiro lugar do meu dia?"],
  ["Fl 4,6-7", "Rezar em vez de se angustiar. Qual preocupação posso oferecer em oração?"],
  ["Lc 15,20", "O pai corre ao encontro do filho. Deixo Deus me abraçar?"],
  ["1Cor 13,4-7", "Caridade é paciente e serve. Onde posso ser mais paciente hoje?"],
  ["Mt 5,3-10", "As bem-aventuranças retratam Jesus. Qual delas é meu desafio?"],
  ["Rm 8,38-39", "Nada nos separa do amor de Deus. Peço que essa certeza me sustente."],
  ["Sl 51", "Pedir perdão é começar de novo. Que falta preciso entregar à misericórdia?"],
  ["Mc 4,35-41", "Jesus está no barco, mesmo quando parece dormir. Onde preciso de calma?"],
  ["Jo 6,35", "Jesus é o pão da vida. Que fome espiritual tenho hoje?"],
  ["Lc 1,38", "O “faça-se” de Maria. Posso dizer sim a algo que Deus pede?"],
  ["Tg 2,26", "A fé se prova nas obras. Que gesto concreto de amor posso fazer hoje?"],
  ["Mt 25,40", "Cristo nos pobres. A quem posso servir hoje?"],
  ["Sl 139", "Deus me conhece por inteiro. Posso me mostrar a Ele sem máscaras?"],
  ["Is 43,1", "Deus me chama pelo nome. Lembro que pertenço a Ele."],
  ["Lc 18,9-14", "O publicano reza com humildade. Que tom tem a minha oração?"],
  ["Jo 14,27", "Cristo deixa a sua paz. Que inquietação preciso entregar?"],
  ["Cl 3,12-14", "Revestir-se de misericórdia e bondade. Qual virtude vou praticar hoje?"],
  ["Mt 7,24-27", "Construir a vida sobre a rocha. O que sustenta minhas decisões?"],
  ["Lc 19,1-10", "Zaqueu acolhe Jesus. Que “árvore” preciso subir para vê-lo melhor?"],
  ["Sl 130", "Das profundezas clamo. Deus escuta quem o chama."],
  ["Jo 21,15-17", "“Tu sabes que te amo.” Que resposta darei hoje ao amor de Jesus?"],
  ["Gl 5,22-23", "Frutos do Espírito: qual deles posso cultivar hoje?"],
  ["Mt 14,22-33", "Pedro afunda quando olha o vento. Onde preciso fixar o olhar em Jesus?"],
  ["Lc 24,13-35", "Jesus caminha com os discípulos de Emaús. Reconheço sua presença no pão partido?"],
  ["Ef 6,10-17", "A armadura de Deus: fé, verdade, justiça, paz. Qual preciso vestir?"],
  ["Sl 121", "O Senhor guarda minha vida. Confio meu dia à sua proteção."],
  ["Ap 21,5", "“Eis que faço novas todas as coisas.” O que posso recomeçar com Deus?"]
];

D.feasts = [
  ["01-01", "Santa Maria, Mãe de Deus", "Solenidade"], ["02-02", "Apresentação do Senhor", "Festa"], ["02-11", "Nossa Senhora de Lourdes", "Memória facultativa"],
  ["03-19", "São José, esposo de Maria", "Solenidade"], ["03-25", "Anunciação do Senhor", "Solenidade"], ["05-13", "Nossa Senhora de Fátima", "Memória facultativa"],
  ["05-31", "Visitação de Nossa Senhora", "Festa"], ["06-13", "Santo Antônio de Pádua", "Memória"], ["06-24", "Natividade de São João Batista", "Solenidade"],
  ["06-29", "São Pedro e São Paulo", "Solenidade"], ["07-16", "Nossa Senhora do Carmo", "Memória facultativa"], ["07-31", "Santo Inácio de Loyola", "Memória"],
  ["08-06", "Transfiguração do Senhor", "Festa"], ["08-15", "Assunção de Nossa Senhora", "Solenidade"], ["08-28", "Santo Agostinho", "Memória"],
  ["09-08", "Natividade de Nossa Senhora", "Festa"], ["09-14", "Exaltação da Santa Cruz", "Festa"], ["09-15", "Nossa Senhora das Dores", "Memória"],
  ["09-29", "Santos Arcanjos Miguel, Gabriel e Rafael", "Festa"], ["10-01", "Santa Teresinha do Menino Jesus", "Memória"], ["10-04", "São Francisco de Assis", "Memória"],
  ["10-07", "Nossa Senhora do Rosário", "Memória"], ["10-12", "Nossa Senhora Aparecida, Padroeira do Brasil", "Solenidade no Brasil"], ["11-01", "Todos os Santos", "Solenidade"],
  ["11-02", "Fiéis Defuntos (Finados)", "Comemoração"], ["12-08", "Imaculada Conceição de Nossa Senhora", "Solenidade"], ["12-12", "Nossa Senhora de Guadalupe", "Festa nas Américas"], ["12-25", "Natal do Senhor", "Solenidade"]
];

D.bible = {
  at: [["Gn","Gênesis",50],["Ex","Êxodo",40],["Lv","Levítico",27],["Nm","Números",36],["Dt","Deuteronômio",34],["Js","Josué",24],["Jz","Juízes",21],["Rt","Rute",4],["1Sm","1 Samuel",31],["2Sm","2 Samuel",24],["1Rs","1 Reis",22],["2Rs","2 Reis",25],["1Cr","1 Crônicas",29],["2Cr","2 Crônicas",36],["Esd","Esdras",10],["Ne","Neemias",13],["Tb","Tobias",14],["Jt","Judite",16],["Est","Ester",10],["1Mc","1 Macabeus",16],["2Mc","2 Macabeus",15],["Jó","Jó",42],["Sl","Salmos",150],["Pr","Provérbios",31],["Ecl","Eclesiastes",12],["Ct","Cântico dos Cânticos",8],["Sb","Sabedoria",19],["Eclo","Eclesiástico",51],["Is","Isaías",66],["Jr","Jeremias",52],["Lm","Lamentações",5],["Br","Baruc",6],["Ez","Ezequiel",48],["Dn","Daniel",14],["Os","Oseias",14],["Jl","Joel",4],["Am","Amós",9],["Ab","Abdias",1],["Jn","Jonas",4],["Mq","Miqueias",7],["Na","Naum",3],["Hab","Habacuc",3],["Sf","Sofonias",3],["Ag","Ageu",2],["Zc","Zacarias",14],["Ml","Malaquias",3]],
  nt: [["Mt","Mateus",28],["Mc","Marcos",16],["Lc","Lucas",24],["Jo","João",21],["At","Atos dos Apóstolos",28],["Rm","Romanos",16],["1Cor","1 Coríntios",16],["2Cor","2 Coríntios",13],["Gl","Gálatas",6],["Ef","Efésios",6],["Fl","Filipenses",4],["Cl","Colossenses",4],["1Ts","1 Tessalonicenses",5],["2Ts","2 Tessalonicenses",3],["1Tm","1 Timóteo",6],["2Tm","2 Timóteo",4],["Tt","Tito",3],["Fm","Filêmon",1],["Hb","Hebreus",13],["Tg","Tiago",5],["1Pd","1 Pedro",5],["2Pd","2 Pedro",3],["1Jo","1 João",5],["2Jo","2 João",1],["3Jo","3 João",1],["Jd","Judas",1],["Ap","Apocalipse",22]]
};
D.biblePlans = [
  { id: "marcos", name: "Evangelho de Marcos", days: 16, books: ["Mc"] },
  { id: "evangelhos", name: "Os quatro Evangelhos", days: 45, books: ["Mt", "Mc", "Lc", "Jo"] },
  { id: "nt", name: "Novo Testamento", days: 90, books: "nt" },
  { id: "salmos", name: "Salmos", days: 75, books: ["Sl"] },
  { id: "atos_paulo", name: "Atos e cartas de Paulo", days: 40, books: ["At", "Rm", "1Cor", "2Cor", "Gl", "Ef", "Fl", "Cl", "1Ts", "2Ts", "1Tm", "2Tm", "Tt", "Fm"] },
  { id: "at", name: "Antigo Testamento", days: 270, books: "at" },
  { id: "tudo", name: "Bíblia toda em um ano", days: 365, books: "all" }
];

D.quizTitles = { hebraico: "Hebraico e aramaico", grego: "Grego do Novo Testamento", latim: "Expressões latinas", glossario: "Glossário geral" };
