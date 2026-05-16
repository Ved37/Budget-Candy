"use client";

import { useState } from "react";
import { Badge, Body, H1, H2, H3 } from "@/components/common/Typography";

const currencyOptions = ["CAD", "USD", "EUR", "GBP"] as const;
const localeOptions = ["en-CA", "en-US", "fr-CA"] as const;

export default function SettingsPage() {
  const [profile, setProfile] = useState({
    fullName: "Candy Saver",
    email: "candy@budgetcandy.app",
    timezone: "America/Toronto",
  });
  const [notifications, setNotifications] = useState({
    weeklySummary: true,
    budgetAlerts: true,
    savingsReminders: false,
  });
  const [preferences, setPreferences] = useState({
    currency: "CAD",
    locale: "en-CA",
    colorMode: "Cotton Candy",
  });
  const [security, setSecurity] = useState({
    mfaEnabled: false,
    sessionTimeout: "30",
  });

  return (
    <div className="min-h-screen bg-linear-to-br from-pink-50 via-lavender-50 to-mint-50 p-4 sm:p-6 lg:p-8">
      <div className="max-w-5xl mx-auto">
        <div className="mb-8">
          <H1 className="mb-2">Settings & Profile</H1>
          <Body className="text-lavender-600">
            Manage your profile, notifications, and security preferences.
          </Body>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <section className="card">
            <div className="flex items-center justify-between mb-4">
              <H2>Profile</H2>
              <Badge variant="new">Active</Badge>
            </div>
            <div className="space-y-4">
              <div>
                <label htmlFor="profile-name">Full Name</label>
                <input
                  id="profile-name"
                  className="input-field mt-2"
                  value={profile.fullName}
                  onChange={(event) =>
                    setProfile((prev) => ({
                      ...prev,
                      fullName: event.target.value,
                    }))
                  }
                />
              </div>
              <div>
                <label htmlFor="profile-email">Email</label>
                <input
                  id="profile-email"
                  className="input-field mt-2"
                  value={profile.email}
                  onChange={(event) =>
                    setProfile((prev) => ({
                      ...prev,
                      email: event.target.value,
                    }))
                  }
                />
              </div>
              <div>
                <label htmlFor="profile-timezone">Timezone</label>
                <input
                  id="profile-timezone"
                  className="input-field mt-2"
                  value={profile.timezone}
                  onChange={(event) =>
                    setProfile((prev) => ({
                      ...prev,
                      timezone: event.target.value,
                    }))
                  }
                />
              </div>
              <button className="btn-primary" type="button">
                Save Profile
              </button>
            </div>
          </section>

          <section className="card">
            <H2 className="mb-4">Notifications</H2>
            <div className="space-y-3">
              <label className="flex items-center justify-between gap-3">
                <span>Weekly summary emails</span>
                <input
                  type="checkbox"
                  checked={notifications.weeklySummary}
                  onChange={(event) =>
                    setNotifications((prev) => ({
                      ...prev,
                      weeklySummary: event.target.checked,
                    }))
                  }
                />
              </label>
              <label className="flex items-center justify-between gap-3">
                <span>Budget overage alerts</span>
                <input
                  type="checkbox"
                  checked={notifications.budgetAlerts}
                  onChange={(event) =>
                    setNotifications((prev) => ({
                      ...prev,
                      budgetAlerts: event.target.checked,
                    }))
                  }
                />
              </label>
              <label className="flex items-center justify-between gap-3">
                <span>Savings goal nudges</span>
                <input
                  type="checkbox"
                  checked={notifications.savingsReminders}
                  onChange={(event) =>
                    setNotifications((prev) => ({
                      ...prev,
                      savingsReminders: event.target.checked,
                    }))
                  }
                />
              </label>
              <button className="btn-secondary" type="button">
                Update Notifications
              </button>
            </div>
          </section>

          <section className="card">
            <H2 className="mb-4">Currency & Locale</H2>
            <div className="space-y-4">
              <div>
                <label htmlFor="currency-select">Default Currency</label>
                <select
                  id="currency-select"
                  className="input-field mt-2"
                  value={preferences.currency}
                  onChange={(event) =>
                    setPreferences((prev) => ({
                      ...prev,
                      currency: event.target.value,
                    }))
                  }
                >
                  {currencyOptions.map((currency) => (
                    <option key={currency} value={currency}>
                      {currency}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label htmlFor="locale-select">Locale</label>
                <select
                  id="locale-select"
                  className="input-field mt-2"
                  value={preferences.locale}
                  onChange={(event) =>
                    setPreferences((prev) => ({
                      ...prev,
                      locale: event.target.value,
                    }))
                  }
                >
                  {localeOptions.map((locale) => (
                    <option key={locale} value={locale}>
                      {locale}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label htmlFor="color-mode">Theme</label>
                <input
                  id="color-mode"
                  className="input-field mt-2"
                  value={preferences.colorMode}
                  onChange={(event) =>
                    setPreferences((prev) => ({
                      ...prev,
                      colorMode: event.target.value,
                    }))
                  }
                />
              </div>
              <button className="btn-primary" type="button">
                Save Preferences
              </button>
            </div>
          </section>

          <section className="card">
            <H2 className="mb-4">Security</H2>
            <div className="space-y-4">
              <label className="flex items-center justify-between gap-3">
                <span>Enable multi-factor authentication</span>
                <input
                  type="checkbox"
                  checked={security.mfaEnabled}
                  onChange={(event) =>
                    setSecurity((prev) => ({
                      ...prev,
                      mfaEnabled: event.target.checked,
                    }))
                  }
                />
              </label>
              <div>
                <label htmlFor="session-timeout">
                  Session Timeout (minutes)
                </label>
                <input
                  id="session-timeout"
                  className="input-field mt-2"
                  type="number"
                  value={security.sessionTimeout}
                  onChange={(event) =>
                    setSecurity((prev) => ({
                      ...prev,
                      sessionTimeout: event.target.value,
                    }))
                  }
                />
              </div>
              <button className="btn-danger" type="button">
                Update Security
              </button>
            </div>
          </section>
        </div>

        <section className="card mt-6">
          <H2 className="mb-4">Connected Devices</H2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {["MacBook Pro", "iPhone 14", "Chrome Desktop"].map((device) => (
              <div
                key={device}
                className="rounded-2xl border border-pink-100 bg-pink-50/60 p-4"
              >
                <H3 className="mb-2">{device}</H3>
                <Body className="text-slate-600">
                  Last active:{" "}
                  {device === "MacBook Pro" ? "Today" : "2 days ago"}
                </Body>
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
