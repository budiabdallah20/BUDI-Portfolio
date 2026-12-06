const media = "/images/projects/al-sheikh/";

export const alSheikh = {
  id: "proj-al-sheikh",
  slug: "al-sheikh",
  title: "AL SHEIKH — Smart Restaurant Platform",
  arabicName: "الشيخ",
  repository: "https://github.com/budiabdallah20/al-sheikh-restaurant",
  cover: media + "home.webp",
  phone: media + "mobile.webp",
  gallery: ["home", "menu", "checkout", "admin", "driver", "mobile"].map(screen => media + screen + ".webp"),
  stack: {
    languages: ["TypeScript", "JavaScript"],
    frameworks: ["Next.js", "React", "Tailwind CSS", "shadcn/ui"],
    data: ["Supabase", "PostgreSQL", "Prisma"],
    libraries: ["Zod", "Zustand", "GSAP"],
    tools: ["Node.js", "Git", "GitHub"],
  },
  en: {
    category: "Full-Stack Web Application",
    summary: "A smart restaurant platform connecting customers, restaurant staff and delivery couriers. Inspired by Al Sheikh’s heritage in Suez since 2001.",
    description: "I designed and developed the platform for a local Egyptian business, bringing its identity into a digital menu, checkout and restaurant operations. The goal is to carry each order from the customer’s first choice to delivery in one connected system.",
    role: "Full-stack design and engineering · Restaurant management and digital commerce",
    groups: [
      ["Customer experience", ["Restaurant homepage, browsable menu, product variants and offers", "Shopping cart, multi-step checkout, invoice view and order confirmation", "QR access and an order status page"]],
      ["Restaurant management", ["Admin workspace for the catalog, categories, pricing and offers", "Restaurant availability, order operations and daily stock", "Recorded expenses and financial reporting"]],
      ["Delivery operations", ["Courier workspace, assignment and delivery status updates", "Delivery workflow and customer ratings"]],
      ["Backend & security", ["PostgreSQL and Supabase with authentication, roles and row-level policies", "Server-side validation and realtime delivery updates"]],
    ],
    pending: "Driver earnings, profit analytics and live location tracking remain in development pending end-to-end verification. The features above were reviewed in the local development branch. The public repository currently opens on its initial foundation branch.",
  },
  fr: {
    category: "Application web full-stack",
    summary: "Une plateforme de restauration qui relie clients, personnel et livreurs. Elle s’inspire de l’histoire d’Al Sheikh à Suez depuis 2001.",
    description: "J’ai conçu et développé la plateforme pour une entreprise égyptienne locale, en transposant son identité dans le menu numérique, la commande et les outils de gestion. L’objectif est de suivre chaque commande, du premier choix à la livraison, dans un système unifié.",
    role: "Conception et développement full-stack · Gestion de restaurant et commerce numérique",
    groups: [
      ["Expérience client", ["Accueil, menu numérique, variantes et offres", "Panier, commande en plusieurs étapes, aperçu de la facture et confirmation", "Accès par QR code et suivi du statut de commande"]],
      ["Gestion du restaurant", ["Administration du catalogue, des catégories, des prix et des offres", "Disponibilité, gestion des commandes et stock quotidien", "Saisie des dépenses et rapports financiers"]],
      ["Livraison", ["Espace livreur, affectation et mise à jour des statuts", "Parcours de livraison et évaluations des clients"]],
      ["Infrastructure et sécurité", ["PostgreSQL et Supabase avec authentification, rôles et politiques par ligne", "Validation côté serveur et mises à jour de livraison en temps réel"]],
    ],
    pending: "Les revenus des livreurs, l’analyse des bénéfices et la localisation en direct restent en développement, en attente de vérifications de bout en bout. Les fonctionnalités ci-dessus ont été examinées dans la branche locale de développement. Le dépôt public s’ouvre actuellement sur la branche initiale.",
  },
  ar: {
    category: "تطبيق ويب متكامل",
    summary: "الشيخ هو مشروع رقمي متكامل لإدارة المطاعم والطلبات الإلكترونية، يربط بين العميل وإدارة المطعم ومندوب التوصيل داخل منظومة تقنية موحدة.",
    description: "استُلهم المشروع من تاريخ مطعم الشيخ في السويس منذ عام 2001. صممت وطورت المشروع باهتمام بتجربة المستخدم وسلامة البيانات، لتحويل تجربة المطعم التقليدية إلى تجربة رقمية متكاملة.",
    groups: [
      ["تجربة العميل", ["قائمة رقمية وعروض وسلة مشتريات", "إتمام الطلب على مراحل وعرض الفاتورة وتأكيد الطلب", "رمز QR ومتابعة حالة الطلب"]],
      ["إدارة المطعم", ["إدارة الأصناف والتصنيفات والأسعار والعروض", "إدارة الطلبات وتوفر المطعم والمخزون اليومي", "تسجيل المصروفات والتقارير المالية"]],
      ["التوصيل", ["لوحة المندوب وإسناد الطلبات وتحديث حالتها", "إدارة مراحل التوصيل وتقييمات العملاء"]],
      ["البنية الخلفية والأمان", ["مصادقة وصلاحيات حسب الدور وسياسات وصول على مستوى الصفوف", "تحقق على الخادم وتحديثات فورية لحالات التوصيل"]],
    ],
    pending: "لا يزال التحقق الشامل من أرباح المندوبين وتحليل الأرباح والتتبع الحي للموقع قيد التطوير. الميزات المعروضة من فرع التطوير المحلي، بينما الفرع الافتراضي في المستودع العام يحتوي على التأسيس الأولي.",
  },
} as const;
