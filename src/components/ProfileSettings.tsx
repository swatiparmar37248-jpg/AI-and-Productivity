import React, { useState } from "react";
import { useWorkspace } from "../context/WorkspaceContext";
import { 
  User, Settings, Award, Shield, Key, Download, Trash2, 
  Sparkles, Check, Globe, HelpCircle, Save, Bell 
} from "lucide-react";
import { motion } from "motion/react";

export const ProfileSettings: React.FC = () => {
  const { profile, settings, updateProfile, updateSettings, tasks, projects, goals } = useWorkspace();
  const [activeTab, setActiveTab] = useState<"profile" | "settings">("profile");

  // Profile Form States
  const [name, setName] = useState(profile.name);
  const [occupation, setOccupation] = useState(profile.occupation);
  const [experienceLevel, setExperienceLevel] = useState(profile.experienceLevel);
  const [skillsInput, setSkillsInput] = useState(profile.skills.join(", "));
  const [goalsInput, setGoalsInput] = useState(profile.goals.join(", "));

  // Settings Form States
  const [theme, setTheme] = useState(settings.theme);
  const [language, setLanguage] = useState(settings.language);
  const [notificationEnabled, setNotificationEnabled] = useState(settings.notificationEnabled);
  const [blocklistInput, setBlocklistInput] = useState(settings.blocklist.join(", "));

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    await updateProfile({
      name,
      occupation,
      experienceLevel,
      skills: skillsInput.split(",").map(s => s.trim()).filter(Boolean),
      goals: goalsInput.split(",").map(g => g.trim()).filter(Boolean)
    });
  };

  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    await updateSettings({
      theme,
      language,
      notificationEnabled,
      blocklist: blocklistInput.split(",").map(s => s.trim()).filter(Boolean)
    });
  };

  // Export complete workspace schema to JSON file
  const handleExportData = () => {
    const backupData = {
      profile,
      settings,
      tasks,
      projects,
      goals,
      exportedAt: new Date().toISOString()
    };

    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(backupData, null, 2));
    const downloadAnchor = document.createElement("a");
    downloadAnchor.setAttribute("href", dataStr);
    downloadAnchor.setAttribute("download", "flowmind-productivity-backup.json");
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
  };

  const handleDeleteAccount = () => {
    const confirm = window.confirm("Are you absolutely sure you want to delete your FlowMind AI Workspace? This action is irreversible and all synced Firestore data will be cleared.");
    if (confirm) {
      localStorage.clear();
      window.location.reload();
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
      {/* Side menu selection */}
      <div className="space-y-4">
        <div className="bg-slate-900/40 border border-slate-800 p-4 rounded-xl backdrop-blur-md space-y-2">
          <button
            onClick={() => setActiveTab("profile")}
            className={`w-full p-3 rounded-xl border text-xs font-semibold flex items-center gap-2.5 transition-all text-left ${
              activeTab === "profile" 
                ? "bg-indigo-600/10 border-indigo-600 text-indigo-300" 
                : "bg-slate-950/40 border-slate-850 text-slate-400 hover:border-slate-800"
            }`}
          >
            <User className="h-4 w-4" /> User Profile & Achievements
          </button>
          
          <button
            onClick={() => setActiveTab("settings")}
            className={`w-full p-3 rounded-xl border text-xs font-semibold flex items-center gap-2.5 transition-all text-left ${
              activeTab === "settings" 
                ? "bg-indigo-600/10 border-indigo-600 text-indigo-300" 
                : "bg-slate-950/40 border-slate-850 text-slate-400 hover:border-slate-800"
            }`}
          >
            <Settings className="h-4 w-4" /> Workspace Settings
          </button>
        </div>

        {/* Badges and milestones */}
        {activeTab === "profile" && (
          <div className="bg-slate-900/40 border border-slate-800 p-5 rounded-xl backdrop-blur-md space-y-4">
            <h4 className="text-[10px] font-bold uppercase text-slate-500 tracking-wider font-mono flex items-center gap-1.5">
              <Award className="h-4 w-4 text-indigo-400" /> UNLOCKED BADGES
            </h4>
            <div className="grid grid-cols-2 gap-2 text-[10px]">
              {profile.badges.map((badge, index) => (
                <div key={index} className="bg-slate-950/60 border border-slate-850 p-2.5 rounded-lg text-center flex flex-col items-center justify-center text-slate-300 font-semibold gap-1 group hover:border-indigo-600/40 transition-colors">
                  <span className="text-xl">🏆</span>
                  <span>{badge}</span>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Main Content Area */}
      <div className="lg:col-span-3">
        {activeTab === "profile" ? (
          <form onSubmit={handleSaveProfile} className="bg-slate-900/40 border border-slate-800 p-6 rounded-2xl backdrop-blur-md space-y-6">
            <div className="border-b border-slate-800 pb-4">
              <h3 className="text-lg font-bold text-slate-100 flex items-center gap-2">
                <User className="h-5 w-5 text-indigo-400" /> User Persona Settings
              </h3>
              <p className="text-slate-400 text-xs mt-1">Configure your professional credentials to help Gemini tailor productivity suggestions.</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-xs text-slate-300">
              <div className="space-y-1">
                <label className="text-slate-400 font-medium">Display Name</label>
                <input 
                  type="text"
                  required
                  value={name}
                  onChange={e => setName(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 p-2.5 rounded-lg text-slate-200 focus:outline-none focus:border-indigo-500"
                />
              </div>

              <div className="space-y-1">
                <label className="text-slate-400 font-medium">Occupation / Profession</label>
                <input 
                  type="text"
                  required
                  value={occupation}
                  onChange={e => setOccupation(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 p-2.5 rounded-lg text-slate-200 focus:outline-none focus:border-indigo-500"
                />
              </div>

              <div className="space-y-1">
                <label className="text-slate-400 font-medium">AI Expertise Index</label>
                <select 
                  value={experienceLevel}
                  onChange={e => setExperienceLevel(e.target.value as any)}
                  className="w-full bg-slate-950 border border-slate-800 p-2.5 rounded-lg text-slate-300 focus:outline-none focus:border-indigo-500"
                >
                  <option value="Beginner">Beginner (1st Sprints)</option>
                  <option value="Intermediate">Intermediate (Project Management)</option>
                  <option value="Advanced">Advanced (Full-stack architectures)</option>
                  <option value="Expert">Expert (Cognitive systems engineering)</option>
                </select>
              </div>

              <div className="space-y-1">
                <label className="text-slate-400 font-medium">Skills (comma-separated)</label>
                <input 
                  type="text"
                  value={skillsInput}
                  onChange={e => setSkillsInput(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 p-2.5 rounded-lg text-slate-200 focus:outline-none focus:border-indigo-500"
                />
              </div>
            </div>

            <div className="space-y-1 text-xs text-slate-300">
              <label className="text-slate-400 font-medium">Monthly Strategic Goals (comma-separated)</label>
              <textarea 
                value={goalsInput}
                onChange={e => setGoalsInput(e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 p-3 rounded-lg text-slate-200 focus:outline-none focus:border-indigo-500 h-16"
              />
            </div>

            <div className="flex justify-between items-center border-t border-slate-800 pt-5">
              <div className="flex gap-2">
                {profile.achievements.map((ach, idx) => (
                  <span key={idx} className="bg-indigo-600/10 border border-indigo-600/25 px-2 py-1 rounded text-[10px] text-indigo-400 font-mono font-bold">
                    🛡️ {ach}
                  </span>
                ))}
              </div>
              
              <button
                type="submit"
                className="bg-indigo-600 hover:bg-indigo-500 text-white font-medium text-xs px-5 py-2.5 rounded-lg transition-all flex items-center gap-1.5 shadow-lg"
              >
                <Save className="h-4 w-4" /> Save Profile
              </button>
            </div>
          </form>
        ) : (
          <form onSubmit={handleSaveSettings} className="bg-slate-900/40 border border-slate-800 p-6 rounded-2xl backdrop-blur-md space-y-6">
            <div className="border-b border-slate-800 pb-4">
              <h3 className="text-lg font-bold text-slate-100 flex items-center gap-2">
                <Settings className="h-5 w-5 text-indigo-400" /> Workspace Configurations
              </h3>
              <p className="text-slate-400 text-xs mt-1">Manage system configurations, notification relays, site blocker filters, and backups.</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-xs text-slate-300">
              <div className="space-y-1">
                <label className="text-slate-400 font-medium">Theme Setting</label>
                <select 
                  value={theme}
                  onChange={e => setTheme(e.target.value as any)}
                  className="w-full bg-slate-950 border border-slate-800 p-2.5 rounded-lg text-slate-300 focus:outline-none"
                >
                  <option value="dark">Cosmic Slate Dark Mode</option>
                  <option value="light">High-Contrast Light Mode</option>
                </select>
              </div>

              <div className="space-y-1">
                <label className="text-slate-400 font-medium">Workspace Localization</label>
                <select 
                  value={language}
                  onChange={e => setLanguage(e.target.value as any)}
                  className="w-full bg-slate-950 border border-slate-800 p-2.5 rounded-lg text-slate-300 focus:outline-none"
                >
                  <option value="en">English (US)</option>
                  <option value="es">Español (ES)</option>
                  <option value="de">Deutsch (DE)</option>
                  <option value="fr">Français (FR)</option>
                  <option value="ja">日本語 (JA)</option>
                </select>
              </div>

              <div className="flex items-center justify-between border border-slate-800 p-4 rounded-xl bg-slate-950/40">
                <div className="space-y-0.5 pr-2">
                  <span className="font-semibold text-slate-200 block">Toast Notifications</span>
                  <span className="text-[10px] text-slate-500">Relay immediate activity logs on-screen</span>
                </div>
                <input 
                  type="checkbox"
                  checked={notificationEnabled}
                  onChange={e => setNotificationEnabled(e.target.checked)}
                  className="h-4 w-4 bg-transparent accent-indigo-500 rounded border-slate-850 cursor-pointer"
                />
              </div>
            </div>

            <div className="space-y-1 text-xs text-slate-300">
              <label className="text-slate-400 font-medium">Focus Shield Blocked Sites (comma-separated)</label>
              <input 
                type="text"
                value={blocklistInput}
                onChange={e => setBlocklistInput(e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 p-2.5 rounded-lg text-slate-200 focus:outline-none"
              />
            </div>

            {/* Backups and destructive actions */}
            <div className="border-t border-slate-800 pt-6 space-y-4">
              <h4 className="text-xs font-semibold uppercase text-slate-500 tracking-wider font-mono">Workspace Utilities</h4>
              
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                {/* Export anchor */}
                <div className="border border-slate-800 p-4 rounded-xl bg-slate-950/40 flex justify-between items-center">
                  <div className="space-y-0.5">
                    <span className="font-semibold text-slate-200 block">Export Backup JSON</span>
                    <span className="text-[10px] text-slate-500">Download all local & Firestore indices</span>
                  </div>
                  <button 
                    type="button"
                    onClick={handleExportData}
                    className="p-2.5 bg-indigo-600 hover:bg-indigo-500 text-white rounded-lg transition-all"
                  >
                    <Download className="h-4 w-4" />
                  </button>
                </div>

                {/* Delete Account */}
                <div className="border border-red-500/10 p-4 rounded-xl bg-slate-950/40 flex justify-between items-center border-dashed">
                  <div className="space-y-0.5">
                    <span className="font-semibold text-red-400 block">Reset Workspace</span>
                    <span className="text-[10px] text-slate-500">Irreversibly delete synced states</span>
                  </div>
                  <button 
                    type="button"
                    onClick={handleDeleteAccount}
                    className="p-2.5 bg-red-600/10 hover:bg-red-600/20 text-red-400 rounded-lg transition-all border border-red-500/15"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            </div>

            <div className="flex justify-end border-t border-slate-800 pt-5">
              <button
                type="submit"
                className="bg-indigo-600 hover:bg-indigo-500 text-white font-medium text-xs px-5 py-2.5 rounded-lg transition-all flex items-center gap-1.5 shadow-lg"
              >
                <Save className="h-4 w-4" /> Save Settings
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};
