import { createRouter, createWebHistory } from "vue-router";
import HomeView from "../views/HomeView.vue";
import EntryView from "../views/EntryView.vue";
import RecordsView from "../views/RecordsView.vue";
import StatsView from "../views/StatsView.vue";
import SettingsView from "../views/SettingsView.vue";

const routes = [
  { path: "/", name: "home", component: HomeView },
  { path: "/entry", name: "entry", component: EntryView },
  { path: "/entry/:id", name: "entry-edit", component: EntryView, props: true },
  { path: "/records", name: "records", component: RecordsView },
  { path: "/stats", name: "stats", component: StatsView },
  { path: "/settings", name: "settings", component: SettingsView }
];

const router = createRouter({
  history: createWebHistory(),
  routes,
  scrollBehavior() {
    return { top: 0 };
  }
});

export default router;
