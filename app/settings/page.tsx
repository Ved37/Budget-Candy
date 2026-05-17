"use client";

import { useEffect, useState } from "react";
import { Badge, Body, H1, H2, H3 } from "@/components/common/Typography";
import { useAuthStore } from "@/lib/authStore";
import {
  createUserProfile,
  getUserProfile,
  updateUserProfile,
} from "@/lib/supabase";

const currencyOptions = ["CAD", "USD", "EUR", "GBP"] as const;
const dateFormatOptions = ["YYYY-MM-DD", "DD/MM/YYYY", "MM/DD/YYYY"] as const;
const employmentOptions = ["unemployed", "employed", "self-employed"] as const;

export default function SettingsPage() {
  const user = useAuthStore((state) => state.user);
  const [profile, setProfile] = useState({
    fullName: "",
    email: "",
    employmentStatus: "unemployed",
    currency: "CAD",
    dateFormat: "YYYY-MM-DD",
    firstDayOfWeek: 0,
  });
  const [notifications, setNotifications] = useState({
    weeklySummary: true,
    budgetAlerts: true,
    savingsReminders: false,
  });
  const [preferences, setPreferences] = useState({
    colorMode: "Cotton Candy",
  });
  const [security, setSecurity] = useState({
    mfaEnabled: false,
    sessionTimeout: "30",
  });
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);

  useEffect(() => {
    let isMounted = true;

    const loadProfile = async () => {
      if (!user) {
        if (isMounted) {
          setIsLoading(false);
        }
        return;
      }

      setIsLoading(true);
      setError(null);
      setMessage(null);

      try {
        const { data } = await getUserProfile(user.id);
        let profileData = data;

        if (!profileData) {
          const { data: created } = await createUserProfile(
            user.id,
            user.email ?? "",
            user.user_metadata?.full_name ?? "",
          );
          profileData = created ?? null;
        }

        if (!isMounted || !profileData) return;

        setProfile({
          fullName: profileData.full_name,
          email: profileData.email,
          employmentStatus: profileData.employment_status,
          currency: profileData.currency,
          dateFormat: profileData.date_format,
          firstDayOfWeek: profileData.first_day_of_week,
        });
      } catch (err: unknown) {
        const message =
          err instanceof Error
            ? err.message
            : "Unable to load profile settings from Supabase.";
        if (isMounted) setError(message);
      } finally {
        if (isMounted) setIsLoading(false);
      }
    };

    loadProfile();

    return () => {
      isMounted = false;
    };
  }, [user]);

  const handleSaveProfile = async () => {
    if (!user) return;

    setIsSaving(true);
    setError(null);
    setMessage(null);

    try {
      await updateUserProfile(user.id, {
        full_name: profile.fullName,
        email: profile.email,
        employment_status: profile.employmentStatus,
        currency: profile.currency,
        date_format: profile.dateFormat,
        first_day_of_week: profile.firstDayOfWeek,
      });

      setMessage("Profile settings saved.");
    } catch (err: unknown) {
      const message =
        err instanceof Error
          ? err.message
          : "Unable to update profile settings in Supabase.";
      setError(message);
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="min-h-screen bg-linear-to-br from-pink-50 via-lavender-50 to-mint-50 p-4 sm:p-6 lg:p-8">
      <div className="max-w-5xl mx-auto">
        <div className="mb-8">
          <H1 className="mb-2">Settings & Profile</H1>
          <Body className="text-lavender-600">
            Manage your profile, notifications, and security preferences.
          </Body>
        </div>

        {!user && (
          <div className="mb-6 rounded-2xl border-2 border-peach-200 bg-peach-50 p-4">
            <Body className="text-peach-700">
              Sign in to sync settings from Supabase.
            </Body>
          </div>
        )}

        {error && (
          <div className="mb-6 rounded-2xl border-2 border-peach-200 bg-peach-50 p-4">
            <Body className="text-peach-700">{error}</Body>
          </div>
        )}

        {message && (
          <div className="mb-6 rounded-2xl border-2 border-mint-200 bg-mint-50 p-4">
            <Body className="text-mint-700">{message}</Body>
          </div>
        )}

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
                  disabled={isLoading}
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
                  disabled={isLoading}
                />
              </div>
              <div>
                <label htmlFor="profile-employment">Employment Status</label>
                <select
                  id="profile-employment"
                  className="input-field mt-2"
                  value={profile.employmentStatus}
                  onChange={(event) =>
                    setProfile((prev) => ({
                      ...prev,
                      employmentStatus: event.target.value,
                    }))
                  }
                  disabled={isLoading}
                >
                  {employmentOptions.map((option) => (
                    <option key={option} value={option}>
                      {option}
                    </option>
                  ))}
                </select>
              </div>
              <button
                className="btn-primary"
                type="button"
                onClick={handleSaveProfile}
                disabled={isSaving || isLoading}
              >
                {isSaving ? "Saving..." : "Save Profile"}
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
                  value={profile.currency}
                  onChange={(event) =>
                    setProfile((prev) => ({
                      ...prev,
                      currency: event.target.value,
                    }))
                  }
                  disabled={isLoading}
                >
                  {currencyOptions.map((currency) => (
                    <option key={currency} value={currency}>
                      {currency}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label htmlFor="date-format">Date Format</label>
                <select
                  id="date-format"
                  className="input-field mt-2"
                  value={profile.dateFormat}
                  onChange={(event) =>
                    setProfile((prev) => ({
                      ...prev,
                      dateFormat: event.target.value,
                    }))
                  }
                  disabled={isLoading}
                >
                  {dateFormatOptions.map((format) => (
                    <option key={format} value={format}>
                      {format}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label htmlFor="first-day">First Day of Week</label>
                <select
                  id="first-day"
                  className="input-field mt-2"
                  value={profile.firstDayOfWeek}
                  onChange={(event) =>
                    setProfile((prev) => ({
                      ...prev,
                      firstDayOfWeek: Number(event.target.value),
                    }))
                  }
                  disabled={isLoading}
                >
                  <option value={0}>Sunday</option>
                  <option value={1}>Monday</option>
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
              <button
                className="btn-primary"
                type="button"
                onClick={handleSaveProfile}
                disabled={isSaving || isLoading}
              >
                {isSaving ? "Saving..." : "Save Preferences"}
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
