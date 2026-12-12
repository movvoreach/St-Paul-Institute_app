<template>
  <div class="auth-page">
    <span class="auth-glow auth-glow--a" aria-hidden="true"></span>
    <span class="auth-glow auth-glow--b" aria-hidden="true"></span>

    <main class="auth-main">
      <section class="auth-card" aria-label="University account access">
        <router-link to="/" class="auth-logo" aria-label="St. Paul Institute home">
          <img src="/images/SPI-logo-landscape.png" alt="St. Paul Institute" />
        </router-link>
        <router-view />
      </section>
      <p class="auth-footer">© {{ year }} St. Paul Institute</p>
    </main>
  </div>
</template>

<script setup>
const year = new Date().getFullYear()
</script>

<style>
/* Shared by Login, Forgot password and Reset password. */
.auth-page {
  position: relative;
  min-height: 100vh;
  overflow: hidden;
  background: #f3f6fa;
  color: #0f172a;
  font-family: var(--font-sans);
}
.auth-glow { position: absolute; border-radius: 9999px; filter: blur(80px); pointer-events: none; }
.auth-glow--a { width: 520px; height: 520px; top: -220px; right: -160px; background: rgb(5 104 160 / 0.16); }
.auth-glow--b { width: 440px; height: 440px; bottom: -200px; left: -160px; background: rgb(12 30 91 / 0.12); }

.auth-main {
  position: relative;
  min-height: 100vh;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 40px 16px 24px;
}
.auth-card {
  width: 100%;
  max-width: 420px;
  padding: 36px 32px 28px;
  border: 1px solid #e6eaf0;
  border-radius: 20px;
  background: #fff;
  box-shadow: 0 1px 2px rgb(15 23 42 / 0.04), 0 24px 48px -24px rgb(15 23 42 / 0.18);
}
.auth-logo { display: flex; justify-content: center; margin-bottom: 24px; }
.auth-logo img { width: min(220px, 70%); height: auto; }
.auth-footer { margin-top: 24px; font-size: 12px; color: #94a3b8; }

.auth-heading { margin-bottom: 24px; text-align: center; }
.auth-heading h1 { font-size: 22px; font-weight: 700; color: #0f172a; }
.auth-heading p { margin-top: 6px; font-size: 14px; color: #64748b; }

/* ---- Form pieces (class names kept so every auth page shares them) ---- */
.login-form-wrap { width: 100%; }
.login-form { display: flex; flex-direction: column; gap: 16px; }
.login-label { display: block; margin-bottom: 6px; font-size: 14px; font-weight: 700; color: #334155; }
.login-field {
  height: 50px; display: flex; align-items: center; gap: 10px; padding: 0 14px;
  border: 1px solid #d5dbe3; border-radius: 12px; background: #fff;
  transition: border-color 150ms ease, box-shadow 150ms ease;
}
.login-field:focus-within { border-color: #0568a0; box-shadow: 0 0 0 3px rgb(5 104 160 / 0.15); }
.login-field.has-error { border-color: #dc2626; }
.login-field.has-error:focus-within { box-shadow: 0 0 0 3px rgb(220 38 38 / 0.12); }
.login-field-icon { width: 18px; height: 18px; flex: none; color: #94a3b8; }
.login-field:focus-within .login-field-icon { color: #0568a0; }
.login-field-divider { display: none; }
.login-field input {
  width: 100%; min-width: 0; height: 100%; border: 0; outline: 0; background: transparent;
  color: #0f172a; font: inherit; font-size: 15px;
}
.login-field input::placeholder { color: #94a3b8; opacity: 1; }
.login-field-toggle {
  flex: none; display: flex; align-items: center; justify-content: center; width: 32px; height: 32px;
  margin-right: -6px; border: 0; border-radius: 8px; background: transparent; color: #64748b; cursor: pointer;
}
.login-field-toggle:hover { background: #f1f5f9; color: #0568a0; }
.login-field-error { margin-top: 6px; color: #b91c1c; font-size: 13px; }

.login-row { display: flex; align-items: center; justify-content: space-between; gap: 12px; font-size: 14px; }
.login-remember { display: inline-flex; align-items: center; gap: 8px; color: #475569; cursor: pointer; }
.login-remember input { width: 16px; height: 16px; accent-color: #0568a0; }
.login-link { color: #0568a0; font-weight: 700; text-decoration: none; }
.login-link:hover { text-decoration: underline; }

.login-alert {
  display: flex; align-items: flex-start; gap: 10px; padding: 12px 14px;
  border: 1px solid #fecdd3; border-radius: 12px; background: #fff1f2; color: #be123c; font-size: 14px;
}
.login-alert--success { border-color: #a7f3d0; background: #ecfdf5; color: #047857; }

.login-submit {
  height: 50px; display: flex; align-items: center; justify-content: center; gap: 10px;
  margin-top: 4px; padding: 0 20px; border: 0; border-radius: 12px; background: #0568a0;
  color: #fff; font: inherit; font-size: 16px; font-weight: 700; cursor: pointer;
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
  margin: 24px auto 0; color: #0568a0; font-size: 14px; font-weight: 700; text-decoration: none;
}
.login-forgot:hover { text-decoration: underline; }

@media (max-width: 480px) {
  .auth-card { padding: 28px 20px 22px; border-radius: 16px; }
}
</style>
