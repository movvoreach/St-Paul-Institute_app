<template>
  <!-- Same look as the admin sign-in page: drawing on the left, form on the right. -->
  <div class="auth-page">
    <div class="auth-scene" aria-hidden="true"><img src="/images/login-scene.svg" alt="" /></div>

    <main class="auth-panel">
      <div class="auth-top"><LanguageSwitcher /></div>
      <div class="auth-box">
        <router-link to="/" class="auth-brand">
          <img src="/images/spilogo.png" alt="" />
          <span>
            <span class="auth-school">{{ tr('St. Paul Institute', 'វិទ្យាស្ថាន សន្តប៉ូល') }}</span>
            <span class="auth-system">{{ tr('Online Learning Management System', 'ប្រព័ន្ធគ្រប់គ្រងការសិក្សាអនឡាញ') }}</span>
          </span>
        </router-link>
        <router-view />
      </div>
    </main>
  </div>
</template>

<script setup>
import LanguageSwitcher from '@/components/common/LanguageSwitcher.vue'
import { tr } from '@/utils/tr'
</script>

<style>
/* Shared by Login, Forgot password, Reset password and Change password. */
.auth-page {
  --auth-font: "Inter", "Kantumruy Pro", system-ui, "Segoe UI", sans-serif;
  display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
  min-height: 100vh; background: #fff; color: #10233a; color-scheme: light;
  font-family: var(--auth-font); line-height: 1.65;
}
.auth-scene {
  display: flex; align-items: center; justify-content: center; min-width: 0;
  margin: 16px 0 16px 16px; padding: 24px; border-radius: 8px;
  background: #1b67a9 url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='86.6' height='50'%3E%3Cpath d='M0 25L43.3 0L86.6 25L43.3 50Z' fill='none' stroke='%23fff' stroke-opacity='.1'/%3E%3C/svg%3E");
}
.auth-scene img { width: 100%; max-width: 800px; height: auto; max-height: calc(100vh - 80px); }

.auth-panel { display: flex; flex-direction: column; min-width: 0; padding: 28px 40px; }
.auth-top { display: flex; justify-content: flex-end; }
.auth-box { width: 100%; max-width: 420px; margin: auto; padding: 24px 0; }

.auth-brand { display: flex; align-items: center; justify-content: center; gap: 16px; margin-bottom: 32px; }
.auth-brand img { width: 76px; height: 76px; border-radius: 12px; }
.auth-school { display: block; color: #0568a0; font-family: "Moul", var(--auth-font); font-size: 1.3rem; line-height: 1.7; }
html[lang="en"] .auth-school { font-weight: 700; font-size: 1.4rem; line-height: 1.4; }
.auth-system { display: block; color: #526274; font-size: .95rem; line-height: 1.6; }

.auth-heading { margin-bottom: 22px; text-align: center; }
.auth-heading h1 { font-size: 20px; font-weight: 600; }
.auth-heading p { margin-top: 4px; font-size: 14px; color: #526274; }

/* ---- Form pieces (class names kept so every auth page shares them) ---- */
.login-form-wrap { width: 100%; }
.login-form { display: flex; flex-direction: column; gap: 16px; }
.login-label { display: block; margin-bottom: 6px; font-size: 14.5px; font-weight: 600; color: #10233a; }
.login-field {
  height: 48px; display: flex; align-items: center; gap: 10px; padding: 0 14px;
  border: 1px solid #cbd5df; border-radius: 8px; background: #fff;
  transition: border-color 150ms ease, box-shadow 150ms ease;
}
.login-field:hover { border-color: #94a3b3; }
.login-field:focus-within { border-color: #0568a0; box-shadow: 0 0 0 3px rgb(5 104 160 / 0.2); }
.login-field.has-error { border-color: #dc2626; }
.login-field.has-error:focus-within { box-shadow: 0 0 0 3px rgb(220 38 38 / 0.12); }
.login-field input {
  width: 100%; min-width: 0; height: 100%; border: 0; outline: 0; background: transparent;
  color: #0f172a; font: inherit; font-size: 16px;
}
.login-field input::placeholder { color: #64748b; opacity: 1; }
.login-field-toggle {
  flex: none; display: flex; align-items: center; justify-content: center; width: 32px; height: 32px;
  margin-right: -6px; border: 0; border-radius: 6px; background: transparent; color: #526274; cursor: pointer;
}
.login-field-toggle:hover { background: #f1f5f9; color: #0568a0; }
.login-field-error { margin-top: 6px; color: #b91c1c; font-size: 13px; }

.login-row { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 4px 16px; font-size: 14px; }
.login-remember { display: inline-flex; align-items: center; gap: 8px; color: #10233a; cursor: pointer; }
.login-remember input { width: 16px; height: 16px; accent-color: #0568a0; }
.login-link { color: #0568a0; font-weight: 500; text-decoration: none; }
.login-link:hover { text-decoration: underline; }

.login-alert {
  display: flex; align-items: flex-start; gap: 10px; padding: 12px 14px;
  border: 1px solid #fecdd3; border-radius: 8px; background: #fff1f2; color: #be123c; font-size: 14px;
}
.login-alert--success { border-color: #a7f3d0; background: #ecfdf5; color: #047857; }

.login-submit {
  min-height: 48px; display: flex; align-items: center; justify-content: center; gap: 10px;
  margin-top: 4px; padding: 0 20px; border: 0; border-radius: 8px; background: #0568a0;
  color: #fff; font: inherit; font-size: 16px; font-weight: 600; cursor: pointer;
  transition: background 150ms ease, transform 150ms ease;
}
.login-submit:hover:not(:disabled) { background: #045280; }
.login-submit:active:not(:disabled) { transform: translateY(1px); }
.login-submit:focus-visible { outline: 3px solid rgb(5 104 160 / 0.35); outline-offset: 2px; }
.login-submit:disabled { cursor: wait; opacity: .75; }
.login-spinner { width: 18px; height: 18px; border: 2px solid rgb(255 255 255 / 0.4); border-top-color: #fff; border-radius: 9999px; animation: login-spin 0.8s linear infinite; }
@keyframes login-spin { to { transform: rotate(360deg); } }

.login-forgot {
  width: fit-content; display: flex; align-items: center; justify-content: center; gap: 8px;
  margin: 24px auto 0; color: #0568a0; font-size: 14px; font-weight: 600; text-decoration: none;
}
.login-forgot:hover { text-decoration: underline; }

@media (max-width: 899.98px) {
  .auth-page { display: flex; flex-direction: column; }
  .auth-scene { display: none; }
  .auth-panel { flex: 1; padding: 16px 20px 28px; }
  .auth-box { margin: 0 auto; padding: 12px 0 0; }
  .auth-brand { margin-bottom: 24px; }
  .auth-brand img { width: 60px; height: 60px; }
}
</style>
