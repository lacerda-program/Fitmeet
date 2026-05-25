export interface AchievementCatalogItem {
  name: string;
  criterion: string;
  icon: string;
  hint: string;
}

export const ACHIEVEMENT_CATALOG: AchievementCatalogItem[] = [
  {
    name: "Primeiro Check-in",
    criterion: "Confirmou presença em uma atividade pela primeira vez",
    icon: "✅",
    hint: "Faça check-in em uma atividade",
  },
  {
    name: "Criador de Atividades",
    criterion: "Criou uma atividade pela primeira vez",
    icon: "🎯",
    hint: "Crie uma nova atividade",
  },
  {
    name: "Atividade Concluída",
    criterion: "Concluiu uma atividade pela primeira vez",
    icon: "🏁",
    hint: "Conclua uma atividade que você criou",
  },
  {
    name: "Subiu de Nível",
    criterion: "Subiu de nível pela primeira vez",
    icon: "⬆️",
    hint: "Acumule 100 XP para subir de nível",
  },
  {
    name: "Nova Foto",
    criterion: "Alterou a foto de perfil pela primeira vez",
    icon: "📸",
    hint: "Envie uma foto no seu perfil",
  },
];

export function getXpProgress(xp: number) {
  const xpInLevel = xp % 100;
  return {
    current: xpInLevel,
    max: 100,
    percent: (xpInLevel / 100) * 100,
  };
}
