import { createRoot } from "react-dom/client";
import "@fontsource/almarai/400.css";
import "@fontsource/almarai/700.css";
import "@fontsource/almarai/800.css";
import "./index.css";
import App from "./App.jsx";

const root = document.documentElement;
addEventListener("keydown", (e) => e.key === "Tab" && (root.dataset.keyboard = ""), true);
addEventListener("pointerdown", () => delete root.dataset.keyboard, true);

createRoot(document.getElementById("root")).render(<App />);
