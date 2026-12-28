const defaultLang = "en";

export const ui = {
  en: {
    "nav.overview": "Overview",
    "nav.experience": "Experience",
    "nav.projects": "Projects",
    "nav.label": "Section navigation",
    "nav.skipToContent": "Skip to content",
    "lang.switchTitle": "Switch to Indonesian",
    "theme.toggle": "Toggle color theme",
    "theme.toLight": "Switch to Light Mode",
    "theme.toDark": "Switch to Dark Mode",
    "social.visitProfile": "Visit my {label} profile",
    "hero.upwork": "Upwork",
    "hero.viewCv": "View CV",
    "overview.current": "Current Role",
    "overview.experience": "Experience",
    "overview.location": "Location",
    "overview.yearsSuffix": "years",
    "experience.title": "Experience",
    "experience.present": "Present",
    "experience.details": "Key highlights",
    "experience.hideDetails": "Hide highlights",
    "projects.title": "Projects",
    "projects.subtitle":
      "Most client work is under NDA. Here are a few public and open-source projects I've built.",
    "projects.openSource": "Open Source",
    "projects.liveDemo": "Live",
    "projects.personal": "Personal project",
    "projects.moreOnGithub": "More on GitHub",
    "projects.viewProject": "View project: {name}",
    "footer.builtWith": "Built with Astro & Tailwind CSS",
    "footer.backToTop": "Back to top",
    "github.latestPush": "Latest push",
    "github.languages": "Public GitHub Languages",
    "github.updated": "Updated",
  },
  id: {
    "nav.overview": "Ringkasan",
    "nav.experience": "Pengalaman",
    "nav.projects": "Proyek",
    "nav.label": "Navigasi bagian",
    "nav.skipToContent": "Lewati ke konten",
    "lang.switchTitle": "Ganti ke Bahasa Inggris",
    "theme.toggle": "Ganti tema warna",
    "theme.toLight": "Ganti ke Mode Terang",
    "theme.toDark": "Ganti ke Mode Gelap",
    "social.visitProfile": "Kunjungi profil {label} saya",
    "hero.upwork": "Upwork",
    "hero.viewCv": "Lihat CV",
    "overview.current": "Posisi Saat Ini",
    "overview.experience": "Pengalaman",
    "overview.location": "Lokasi",
    "overview.yearsSuffix": "tahun",
    "experience.title": "Pengalaman",
    "experience.present": "Sekarang",
    "experience.details": "Detail pencapaian",
    "experience.hideDetails": "Sembunyikan",
    "projects.title": "Proyek",
    "projects.subtitle":
      "Proyek klien bersifat rahasia (NDA). Berikut adalah proyek publik dan open-source yang saya bangun.",
    "projects.openSource": "Open Source",
    "projects.liveDemo": "Live",
    "projects.personal": "Proyek Pribadi",
    "projects.moreOnGithub": "Lainnya di GitHub",
    "projects.viewProject": "Lihat proyek: {name}",
    "footer.builtWith": "Dibuat dengan Astro & Tailwind CSS",
    "footer.backToTop": "Kembali ke atas",
    "github.latestPush": "Pembaruan terbaru",
    "github.languages": "Bahasa di GitHub Publik",
    "github.updated": "Diperbarui",
  },
} as const;

export type Lang = keyof typeof ui;
export type UIKey = keyof (typeof ui)[typeof defaultLang];

export function useTranslations(lang: Lang) {
  return function t(key: UIKey) {
    return ui[lang][key] || ui[defaultLang][key];
  };
}
