import React from "react";
import "./Setting.css";
import "bootstrap/dist/css/bootstrap.min.css";
import { useTheme } from "../../ThemeContext/ThemeContext";

const Settings = () => {
  const { theme, setTheme } = useTheme();

  return (
    <div className="settings-container ">
      <main className="settings-main">
        <section className="settings-content">
          <div className="setting-item setting-item-appearance">
            <div className="item">
              <label>Appearance</label>
              <p>Choose light or dark theme for HRMS.</p>
            </div>

            <div className="theme-controls">
              <div className="theme-segment">
                <button
                  type="button"
                  className={`segment-btn ${theme === "light" ? "segment-btn-active" : ""}`}
                  onClick={() => setTheme("light")}
                >
                  Light
                </button>
                <button
                  type="button"
                  className={`segment-btn ${theme === "dark" ? "segment-btn-active" : ""}`}
                  onClick={() => setTheme("dark")}
                >
                  Dark
                </button>
              </div>
              <p className="theme-hint muted">
                Current: <strong>{theme === "dark" ? "Dark" : "Light"}</strong> mode
              </p>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
};

export default Settings;
