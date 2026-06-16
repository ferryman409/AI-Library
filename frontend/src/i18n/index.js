const translations = {
  en: {
    appName: 'AI Electronic Library',
    login: 'Login',
    register: 'Register',
    dashboard: 'Dashboard',
    books: 'Books',
    students: 'Students',
    schools: 'Schools',
    admins: 'Administrators',
    statistics: 'Statistics',
    leaderboard: 'Leaderboard',
    achievements: 'Achievements',
    settings: 'Settings',
    logout: 'Logout',
    search: 'Search',
    profile: 'Profile',
    reading: 'Reading',
    favorites: 'Favorites',
    notes: 'Notes',
    highlights: 'Highlights',
    aiAssistant: 'AI Assistant',
    myLibrary: 'My Library',
    personalCenter: 'Personal Center',
    totalStudents: 'Total Students',
    totalSchools: 'Total Schools',
    totalBooks: 'Total Books',
    totalAdmins: 'Total Admins',
    complianceRate: 'Compliance Rate',
    readingSessions: 'Reading Sessions',
    activeUsers: 'Active Users',
    totalReadingTime: 'Total Reading Time',
    bookReadingRate: 'Book Reading Rate',
    readingTrend: 'Reading Trend (60 days)',
    schoolComparison: 'School Comparison',
    categoryBreakdown: 'Category Reading Breakdown',
  },
  ms: {
    appName: 'Perpustakaan Elektronik AI',
    login: 'Log Masuk',
    register: 'Daftar',
    dashboard: 'Papan Pemuka',
    books: 'Buku',
    students: 'Pelajar',
    schools: 'Sekolah',
    admins: 'Pentadbir',
    statistics: 'Statistik',
    leaderboard: 'Papan Pendahulu',
    achievements: 'Pencapaian',
    settings: 'Tetapan',
    logout: 'Log Keluar',
    search: 'Cari',
    profile: 'Profil',
    reading: 'Membaca',
    favorites: 'Kegemaran',
    notes: 'Nota',
    highlights: 'Sorotan',
    aiAssistant: 'Pembantu AI',
    myLibrary: 'Perpustakaan Saya',
    personalCenter: 'Pusat Peribadi',
  },
  zh: {
    appName: 'AI 电子图书馆',
    login: '登录',
    register: '注册',
    dashboard: '仪表盘',
    books: '图书',
    students: '学生',
    schools: '学校',
    admins: '管理员',
    statistics: '数据统计',
    leaderboard: '排行榜',
    achievements: '成就',
    settings: '设置',
    logout: '退出登录',
    search: '搜索',
    profile: '个人信息',
    reading: '阅读',
    favorites: '收藏',
    notes: '笔记',
    highlights: '高亮',
    aiAssistant: 'AI 助手',
    myLibrary: '我的图书馆',
    personalCenter: '个人中心',
  },
  ta: {
    appName: 'AI மின்னணு நூலகம்',
    login: 'உள்நுழைய',
    register: 'பதிவு',
    dashboard: 'டாஷ்போர்டு',
    books: 'புத்தகங்கள்',
    students: 'மாணவர்கள்',
    schools: 'பள்ளிகள்',
    statistics: 'புள்ளிவிவரங்கள்',
    leaderboard: 'தலைவர் பலகை',
    settings: 'அமைப்புகள்',
    logout: 'வெளியேறு',
    search: 'தேடு',
  }
};

let currentLang = localStorage.getItem('lang') || 'en';

export function t(key) {
  return translations[currentLang]?.[key] || translations.en[key] || key;
}

export function setLang(lang) {
  currentLang = lang;
  localStorage.setItem('lang', lang);
}

export function getLang() {
  return currentLang;
}

export default translations;
