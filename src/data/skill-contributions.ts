import type { Lang } from "@/i18n/dictionaries";
import { canonicalTechnology } from "@/lib/skill-usage";
import { projectSlug, type showcaseProjects } from "@/data/showcase-projects";

type Project = ReturnType<typeof showcaseProjects>[number];
type Contribution = Partial<Record<string, readonly [string, string]>>;

const contributions: Record<string, Contribution> = {
  lamma: {
    securitylayers: ["Save schemas and recovery handle malformed local game state. Pass-and-play screens conceal secrets between turns.", "La validation récupère les sauvegardes locales malformées. L’interface masque les secrets entre les tours."],
    reactnative: ["Built the Egyptian Arabic game catalog, Movies setup screens and round UI in React Native.", "Le catalogue arabe égyptien, les écrans de configuration et l’interface des manches utilisent React Native."],
    expo: ["Expo Router hosts the game catalog, guides and Movies routes.", "Expo Router dessert le catalogue, les guides et les routes du jeu Films."],
    typescript: ["TypeScript models Movies teams, turns, scoring and stored sessions.", "TypeScript modélise les équipes, les tours, les scores et les parties sauvegardées."],
    asyncstorage: ["AsyncStorage saves preferences, active Movies sessions and match history.", "AsyncStorage enregistre les préférences, les parties Films en cours et leur historique."],
  },
  raqib: {
    securitylayers: ["Server reads and mutations enforce sessions, roles, and access to individual records.", "Le serveur vérifie les sessions, les rôles et l’accès aux dossiers pour les lectures et les modifications."],
    next: ["App Router pages and API routes serve student attendance and professor grade workflows.", "Les pages App Router et les routes API desservent les présences étudiantes et la gestion des notes."],
    react: ["React renders the attendance console and the student attendance tutorial.", "React affiche la console de présence et le tutoriel destiné aux étudiants."],
    typescript: ["TypeScript implements attendance rules and grade calculations in the academic libraries.", "TypeScript implémente les règles de présence et le calcul des notes."],
  },
  "budi-portfolio": {
    securitylayers: ["Content Security Policy and same-origin mutation checks protect the site. Guestbook RLS exposes approved notes only.", "La politique de sécurité du contenu et le contrôle de l’origine protègent le site. Le mur rend publiques uniquement les notes approuvées."],
    next: ["The App Router serves the localized homepage and individual project case studies.", "L’App Router dessert la page d’accueil localisée et les études de cas."],
    react: ["React powers category filters, the keyboard-accessible Skills Museum, and service details.", "React gère les filtres de catégories, le musée des compétences accessible au clavier et les détails des services."],
    typescript: ["TypeScript connects the typed project and service records to the portfolio components.", "TypeScript relie les fiches typées des projets et services aux composants du portfolio."],
    supabase: ["Supabase supplies the portfolio projects, services and settings read by the server.", "Supabase fournit les projets, services et réglages du portfolio lus par le serveur."],
  },
  "al-sheikh": {
    securitylayers: ["Supabase row-level policies control which staff can read orders and access their own profiles.", "Les règles Supabase au niveau des lignes encadrent l’accès du personnel aux commandes et à son propre profil."],
  },
  "proj-budi-dental": {
    next: ["App Router pages organize appointments, patients and billing in the clinic dashboard.", "Les pages App Router organisent les rendez-vous, les patients et la facturation du tableau de bord."],
    react: ["React components provide appointment management and patient records.", "Les composants React gèrent les rendez-vous et les dossiers patients."],
    typescript: ["The TypeScript appointment hooks connect the interface to the appointment API.", "Les hooks TypeScript relient l’interface à l’API de rendez-vous."],
  },
};

export function skillContribution(project: Project, name: string, lang: Lang): string | undefined {
  return contributions[projectSlug(project)]?.[canonicalTechnology(name)]?.[lang === "fr" ? 1 : 0];
}
