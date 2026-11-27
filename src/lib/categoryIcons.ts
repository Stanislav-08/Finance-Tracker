// Maps each category to one of the app's own icons in /public/icons.
const ICONS: Record<string, string> = {
  cat_salary: "wallet", cat_freelance: "business", cat_investments: "investment", cat_gifts_in: "family", cat_other_income: "other",
  cat_groceries: "major-purchase", cat_rent: "home", cat_transport: "car", cat_dining: "leisure", cat_shopping: "major-purchase",
  cat_entertainment: "leisure", cat_health: "health", cat_education: "education", cat_travel: "travel",
  cat_subscriptions: "calendar", cat_other_expense: "other",
  cat_snacks: "leisure", cat_games: "leisure", cat_clothes: "major-purchase",
};

export const catIcon = (id: string | null | undefined) => `/icons/${(id && ICONS[id]) || "other"}-icon.svg`;
