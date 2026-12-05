import { useState } from "react";
import "./App.css";
import AtlasChat from "./components/AtlasChat";

// Paste your live ngrok URL here (no trailing slash)
const API_BASE_URL = "https://roping-compost-dividers.ngrok-free.dev";

export default function App() {
    return (
      <div>
        <AtlasChat />
      </div>
    );

}
